"use strict";

const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { sha256Hex, randomId } = require("../common/crypto");

/**
 * Isolated StudentAgent — represents an independent OS-side student endpoint process
 * (never relies on a student browser tab staying open).
 *
 * Key guarantees:
 * - Enrolls with one-time enrollment code -> stores scoped device token.
 * - Verifies SHA-256 checksum on every received material package before saving locally.
 * - Saves student work to local disk + persistent offline-queue.json when LAN drops.
 * - Automatically retries on reconnect using the same client_submission_id (idempotent, zero duplicates).
 * - Enforces local fail-safe unlock if hub heartbeat fails or session ends.
 */
class StudentAgent {
  constructor({
    hubUrl,
    roomId = "ROOM-DEMO-01",
    deviceId = "M01",
    vaultDir,
    runtimeMode = "isolated_agent_process",
    heartbeatIntervalMs = 2000,
    failsafeTimeoutMs = 5000
  }) {
    this.hubUrl = hubUrl.replace(/\/+$/, "");
    this.roomId = roomId;
    this.deviceId = deviceId;
    this.vaultDir = vaultDir;
    this.runtimeMode = runtimeMode;
    this.heartbeatIntervalMs = heartbeatIntervalMs;
    this.failsafeTimeoutMs = failsafeTimeoutMs;

    this.token = null;
    this.deviceSecret = null;
    this.lockState = "unlocked";
    this.focusMode = false;
    this.lastNotice = null;
    this.activeApp = null;
    this.screenShareBanner = null;
    this.receivedPackages = new Map();
    this.receipts = new Map();
    this.eventsLog = [];

    this.simulatedNetworkDown = false;
    this.lastHubContactMs = 0;
    this.heartbeatTimer = null;
    this.sseReq = null;

    fs.mkdirSync(this.vaultDir, { recursive: true });
    fs.mkdirSync(path.join(this.vaultDir, "packages"), { recursive: true });
    fs.mkdirSync(path.join(this.vaultDir, "submissions"), { recursive: true });
    this.queueFile = path.join(this.vaultDir, "offline-queue.json");
    if (!fs.existsSync(this.queueFile)) {
      fs.writeFileSync(this.queueFile, "[]", "utf8");
    }
  }

  readQueue() {
    try {
      return JSON.parse(fs.readFileSync(this.queueFile, "utf8"));
    } catch {
      return [];
    }
  }

  writeQueue(items) {
    fs.writeFileSync(this.queueFile, JSON.stringify(items, null, 2), "utf8");
  }

  async apiCall(method, apiPath, body = null) {
    if (this.simulatedNetworkDown) {
      throw new Error("LAN_OFFLINE_SIMULATED");
    }
    const headers = { "Content-Type": "application/json" };
    if (this.token) headers.Authorization = `Bearer ${this.token}`;
    const res = await fetch(`${this.hubUrl}${apiPath}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, ok: res.ok, data };
  }

  async enroll(enrollmentCode) {
    const res = await this.apiCall("POST", "/api/v1/devices/register", {
      room_id: this.roomId,
      device_id: this.deviceId,
      enrollment_code: enrollmentCode,
      agent_version: "0.1.0-m1",
      runtime_mode: this.runtimeMode
    });
    if (!res.ok) {
      throw new Error(`Đăng ký thiết bị ${this.deviceId} thất bại (${res.status}): ${res.data.error}`);
    }
    this.token = res.data.token;
    this.deviceSecret = res.data.device_secret;
    this.lastHubContactMs = Date.now();
    return res.data;
  }

  connectSse() {
    if (this.sseReq || !this.token || this.simulatedNetworkDown) return;
    const u = new URL(`${this.hubUrl}/api/v1/rooms/${encodeURIComponent(this.roomId)}/events`);
    const req = http.get(
      {
        hostname: u.hostname,
        port: u.port,
        path: u.pathname + u.search,
        headers: { Authorization: `Bearer ${this.token}` }
      },
      (res) => {
        let buffer = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          if (this.simulatedNetworkDown) return;
          this.lastHubContactMs = Date.now();
          buffer += chunk;
          let idx;
          while ((idx = buffer.indexOf("\n\n")) !== -1) {
            const rawEvent = buffer.slice(0, idx);
            buffer = buffer.slice(idx + 2);
            this.handleRawSseEvent(rawEvent);
          }
        });
        res.on("end", () => {
          this.sseReq = null;
        });
      }
    );
    req.on("error", () => {
      this.sseReq = null;
    });
    this.sseReq = req;
  }

  handleRawSseEvent(rawEvent) {
    let eventName = "message";
    const dataLines = [];
    for (const line of rawEvent.split(/\r?\n/)) {
      if (line.startsWith("event:")) eventName = line.slice(6).trim();
      else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
    }
    if (dataLines.length === 0) return;
    let payload;
    try {
      payload = JSON.parse(dataLines.join("\n"));
    } catch {
      return;
    }

    if (eventName === "command") {
      this.applyCommand(payload);
    } else if (eventName === "package_distributed") {
      this.handleIncomingPackage(payload).catch(() => {});
    } else if (eventName === "screenshare_started") {
      this.screenShareBanner = payload.banner_text || "Đang chia sẻ màn hình";
      this.eventsLog.push({ type: "screenshare_started", banner: this.screenShareBanner, at: new Date().toISOString() });
    } else if (eventName === "screenshare_stopped") {
      this.screenShareBanner = null;
      this.eventsLog.push({ type: "screenshare_stopped", at: new Date().toISOString() });
    }
  }

  applyCommand(cmd) {
    const action = cmd.action;
    if (action === "lock") this.lockState = "locked_screen";
    else if (action === "unlock") {
      this.lockState = "unlocked";
      this.focusMode = false;
    } else if (action === "focus_on") {
      this.focusMode = true;
      this.lockState = "focus_mode";
    } else if (action === "focus_off") {
      this.focusMode = false;
      if (this.lockState === "focus_mode") this.lockState = "unlocked";
    } else if (action === "notice") {
      this.lastNotice = (cmd.params && cmd.params.message) || "";
    } else if (action === "open_allowed_app") {
      this.activeApp = (cmd.params && cmd.params.app_id) || "scratch-offline";
    }
    this.eventsLog.push({ type: "command", action, command_id: cmd.command_id, at: new Date().toISOString() });
  }

  async handleIncomingPackage(pkg) {
    const buf = Buffer.from(String(pkg.content_base64 || ""), "base64");
    const actualChecksum = sha256Hex(buf);
    const verified = actualChecksum === pkg.checksum_sha256;
    if (verified) {
      const targetPath = path.join(this.vaultDir, "packages", `${pkg.package_id}_${path.basename(pkg.filename)}`);
      fs.writeFileSync(targetPath, buf);
      this.receivedPackages.set(pkg.package_id, {
        package_id: pkg.package_id,
        filename: pkg.filename,
        path: targetPath,
        checksum_sha256: actualChecksum,
        verified: true
      });
    }
    await this.apiCall("POST", `/api/v1/rooms/${encodeURIComponent(this.roomId)}/packages/${encodeURIComponent(pkg.package_id)}/ack`, {
      verified,
      checksum_sha256: actualChecksum
    });
  }

  /**
   * Saves student work to local disk FIRST (offline-safe), enqueues for idempotent submission,
   * and tries immediate delivery if online.
   */
  async saveAndSubmitWork({ packageId, filename, contentBuffer }) {
    const buf = Buffer.isBuffer(contentBuffer) ? contentBuffer : Buffer.from(String(contentBuffer), "utf8");
    const checksum = sha256Hex(buf);
    const clientSubmissionId = randomId(`sub-${this.deviceId.toLowerCase()}`);
    const savedAt = new Date().toISOString();

    const localPath = path.join(this.vaultDir, "submissions", `${clientSubmissionId}_${path.basename(filename)}`);
    fs.writeFileSync(localPath, buf);

    const queue = this.readQueue();
    queue.push({
      client_submission_id: clientSubmissionId,
      package_id: packageId,
      filename: path.basename(filename),
      local_path: localPath,
      checksum_sha256: checksum,
      saved_locally_at: savedAt,
      retry_count: 0
    });
    this.writeQueue(queue);

    const flushResult = await this.flushOfflineQueue();
    return {
      client_submission_id: clientSubmissionId,
      local_path: localPath,
      checksum_sha256: checksum,
      flush: flushResult
    };
  }

  async flushOfflineQueue() {
    const queue = this.readQueue();
    if (queue.length === 0) return { uploaded: [], remaining: 0 };

    const remaining = [];
    const uploaded = [];
    for (const item of queue) {
      try {
        const buf = fs.readFileSync(item.local_path);
        const res = await this.apiCall("POST", `/api/v1/rooms/${encodeURIComponent(this.roomId)}/submissions`, {
          client_submission_id: item.client_submission_id,
          package_id: item.package_id,
          filename: item.filename,
          checksum_sha256: item.checksum_sha256,
          content_base64: buf.toString("base64"),
          saved_locally_at: item.saved_locally_at,
          offline_retry_count: item.retry_count
        });
        if (res.ok && res.data && res.data.receipt_id) {
          this.receipts.set(item.client_submission_id, res.data);
          uploaded.push(res.data);
        } else {
          item.retry_count += 1;
          remaining.push(item);
        }
      } catch {
        item.retry_count += 1;
        remaining.push(item);
      }
    }
    this.writeQueue(remaining);
    return { uploaded, remaining: remaining.length };
  }

  async sendHeartbeat() {
    try {
      const res = await this.apiCall(
        "POST",
        `/api/v1/rooms/${encodeURIComponent(this.roomId)}/devices/${encodeURIComponent(this.deviceId)}/heartbeat`,
        {
          status: "online",
          lock_state: this.lockState,
          runtime_mode: this.runtimeMode,
          offline_queue_depth: this.readQueue().length
        }
      );
      if (res.ok) {
        this.lastHubContactMs = Date.now();
        if (!res.data.session_active && this.lockState !== "unlocked") {
          this.lockState = "unlocked";
          this.focusMode = false;
          this.eventsLog.push({ type: "failsafe_local_unlock", reason: "session_inactive", at: new Date().toISOString() });
        }
        if (this.readQueue().length > 0) {
          await this.flushOfflineQueue();
        }
        return true;
      }
    } catch {
      // Offline — enforce local fail-safe unlock after failsafeTimeoutMs!
      if (this.lockState !== "unlocked" && Date.now() - this.lastHubContactMs >= this.failsafeTimeoutMs) {
        this.lockState = "unlocked";
        this.focusMode = false;
        this.eventsLog.push({ type: "failsafe_local_unlock", reason: "hub_disconnect_timeout", at: new Date().toISOString() });
      }
    }
    return false;
  }

  setNetworkOffline(offline) {
    this.simulatedNetworkDown = Boolean(offline);
    if (this.simulatedNetworkDown && this.sseReq) {
      this.sseReq.destroy();
      this.sseReq = null;
    } else if (!this.simulatedNetworkDown) {
      this.connectSse();
    }
  }

  startLoops() {
    this.connectSse();
    this.heartbeatTimer = setInterval(() => {
      this.sendHeartbeat().catch(() => {});
    }, this.heartbeatIntervalMs);
    this.heartbeatTimer.unref();
  }

  stop() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.sseReq) {
      this.sseReq.destroy();
      this.sseReq = null;
    }
  }
}

module.exports = { StudentAgent };
