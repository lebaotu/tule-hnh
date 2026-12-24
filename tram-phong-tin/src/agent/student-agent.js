"use strict";

const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { sha256Hex, randomId } = require("../common/crypto");
const { writeFileDurableSync } = require("../server/store");

/**
 * Isolated StudentAgent — represents an independent OS-side student endpoint process
 * (never relies on a student browser tab staying open).
 *
 * Hardened M1 guarantees:
 * - Enrolls with one-time enrollment code -> stores scoped device token.
 * - Verifies SHA-256 checksum on every received material package before saving locally.
 * - Saves student work to local disk + atomic offline-queue.json BEFORE upload.
 * - NEVER deletes a queue item until Hub confirms durable receipt with matching SHA-256.
 * - Serializes concurrent flushOfflineQueue() calls cleanly on reconnect (no lost/duplicate items).
 * - Sends explicit Command ACK with monotonic state_version & heartbeat_seq.
 * - Treats heartbeat 401/403/timeout, SSE revoked, session end, or session switch as immediate
 *   or timeout fail-safe: unlocks, clears focus mode, and stops screen sharing safely.
 */
class StudentAgent {
  constructor({
    hubUrl,
    roomId = "ROOM-DEMO-01",
    deviceId = "M01",
    vaultDir,
    runtimeMode = "isolated_agent_process",
    heartbeatIntervalMs = 2000,
    heartbeatRequestTimeoutMs = 2000,
    failsafeTimeoutMs = 5000
  }) {
    this.hubUrl = hubUrl.replace(/\/+$/, "");
    this.roomId = roomId;
    this.deviceId = deviceId;
    this.vaultDir = vaultDir;
    this.runtimeMode = runtimeMode;
    this.heartbeatIntervalMs = heartbeatIntervalMs;
    this.heartbeatRequestTimeoutMs = heartbeatRequestTimeoutMs;
    this.failsafeTimeoutMs = failsafeTimeoutMs;

    this.token = null;
    this.deviceSecret = null;
    this.currentSessionId = null;
    this.authRevoked = false;

    this.lockState = "unlocked";
    this.focusMode = false;
    this.screenShareState = "idle";
    this.screenShareBanner = null;
    this.lastNotice = null;
    this.activeApp = null;

    this.appliedStateVersion = 0;
    this.heartbeatSeq = 0;
    this.receivedPackages = new Map();
    this.receipts = new Map();
    this.eventsLog = [];

    this.simulatedNetworkDown = false;
    this.lastHubContactMs = 0;
    this.heartbeatTimer = null;
    this.failsafeTimer = null;
    this.sseReq = null;
    this.sseConnected = false;
    this.sseClosedCount = 0;
    this._flushPromise = null;

    fs.mkdirSync(this.vaultDir, { recursive: true });
    fs.mkdirSync(path.join(this.vaultDir, "packages"), { recursive: true });
    fs.mkdirSync(path.join(this.vaultDir, "submissions"), { recursive: true });
    this.queueFile = path.join(this.vaultDir, "offline-queue.json");
    if (!fs.existsSync(this.queueFile)) {
      writeFileDurableSync(this.queueFile, "[]");
    }
  }

  reportedStateSnapshot() {
    return {
      lock_state: this.lockState,
      focus_mode: this.focusMode,
      screen_share_state: this.screenShareState,
      screen_share_banner: this.screenShareBanner,
      last_notice: this.lastNotice,
      active_app: this.activeApp
    };
  }

  hasActiveRestrictions() {
    return (
      this.lockState !== "unlocked" ||
      this.focusMode ||
      this.screenShareState !== "idle" ||
      Boolean(this.screenShareBanner)
    );
  }

  triggerLocalFailsafe(reason) {
    const hadRestrictions = this.hasActiveRestrictions();
    this.lockState = "unlocked";
    this.focusMode = false;
    this.screenShareState = "idle";
    this.screenShareBanner = null;
    if (hadRestrictions || reason.includes("auth") || reason.includes("revoked")) {
      this.eventsLog.push({
        type: "failsafe_local_release",
        reason,
        at: new Date().toISOString()
      });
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
    writeFileDurableSync(this.queueFile, JSON.stringify(items, null, 2));
  }

  async apiCall(method, apiPath, body = null, { timeoutMs = 4000 } = {}) {
    if (this.simulatedNetworkDown) {
      throw new Error("LAN_OFFLINE_SIMULATED");
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    timer.unref();
    try {
      const headers = { "Content-Type": "application/json" };
      if (this.token) headers.Authorization = `Bearer ${this.token}`;
      const res = await fetch(`${this.hubUrl}${apiPath}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal
      });
      const data = await res.json().catch(() => ({}));
      return { status: res.status, ok: res.ok, data };
    } finally {
      clearTimeout(timer);
    }
  }

  async enroll(enrollmentCode) {
    const res = await this.apiCall("POST", "/api/v1/devices/register", {
      room_id: this.roomId,
      device_id: this.deviceId,
      enrollment_code: enrollmentCode,
      agent_version: "0.1.1-m1",
      runtime_mode: this.runtimeMode
    });
    if (!res.ok) {
      throw new Error(`Đăng ký thiết bị ${this.deviceId} thất bại (${res.status}): ${res.data.error}`);
    }
    this.token = res.data.token;
    this.deviceSecret = res.data.device_secret;
    this.authRevoked = false;
    this.lastHubContactMs = Date.now();
    return res.data;
  }

  closeSse() {
    if (this.sseReq) {
      try {
        this.sseReq.destroy();
      } catch {
        // ignore
      }
      this.sseReq = null;
    }
    this.sseConnected = false;
  }

  connectSse() {
    if (this.sseReq || !this.token || this.simulatedNetworkDown || this.authRevoked) return;
    const u = new URL(`${this.hubUrl}/api/v1/rooms/${encodeURIComponent(this.roomId)}/events`);
    const req = http.get(
      {
        hostname: u.hostname,
        port: u.port,
        path: u.pathname + u.search,
        headers: { Authorization: `Bearer ${this.token}` }
      },
      (res) => {
        if (res.statusCode === 401 || res.statusCode === 403) {
          this.authRevoked = true;
          this.sseConnected = false;
          this.sseClosedCount += 1;
          this.sseReq = null;
          this.triggerLocalFailsafe(`sse_auth_denied_${res.statusCode}`);
          res.resume();
          return;
        }
        this.sseConnected = true;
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
        const onClosed = () => {
          this.sseConnected = false;
          this.sseClosedCount += 1;
          this.sseReq = null;
        };
        res.on("end", onClosed);
        res.on("close", onClosed);
      }
    );
    req.on("error", () => {
      this.sseConnected = false;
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

    if (eventName === "connected" && payload.session_id) {
      this.currentSessionId = payload.session_id;
    } else if (eventName === "command") {
      this.applyCommand(payload).catch(() => {});
    } else if (eventName === "package_distributed") {
      this.handleIncomingPackage(payload).catch(() => {});
    } else if (eventName === "screenshare_started") {
      this.screenShareBanner = payload.banner_text || "Đang chia sẻ màn hình";
      this.screenShareState = payload.mode === "support_view_timed" ? "viewing_by_teacher" : "receiving_broadcast";
      this.eventsLog.push({ type: "screenshare_started", banner: this.screenShareBanner, at: new Date().toISOString() });
    } else if (eventName === "screenshare_stopped") {
      this.screenShareBanner = null;
      this.screenShareState = "idle";
      this.eventsLog.push({ type: "screenshare_stopped", at: new Date().toISOString() });
    } else if (eventName === "session_ended") {
      this.triggerLocalFailsafe("session_ended_event");
    } else if (eventName === "session_switched") {
      this.currentSessionId = payload.new_session_id || this.currentSessionId;
      this.triggerLocalFailsafe("session_switched_event");
    } else if (eventName === "revoked") {
      this.authRevoked = true;
      this.triggerLocalFailsafe("sse_revoked_event");
      this.closeSse();
    }
  }

  async applyCommand(cmd) {
    const incomingVer = typeof cmd.state_version === "number" ? cmd.state_version : null;
    if (incomingVer !== null && incomingVer < this.appliedStateVersion) {
      return; // Ignore stale out-of-order command
    }

    const action = cmd.action;
    if (action === "lock") this.lockState = "locked_screen";
    else if (action === "unlock") {
      this.lockState = "unlocked";
      this.focusMode = false;
      if (cmd.reason && (cmd.reason.includes("session") || cmd.reason.includes("failsafe"))) {
        this.screenShareBanner = null;
        this.screenShareState = "idle";
      }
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

    if (incomingVer !== null) {
      this.appliedStateVersion = Math.max(this.appliedStateVersion, incomingVer);
    }

    this.eventsLog.push({
      type: "command",
      action,
      command_id: cmd.command_id,
      state_version: this.appliedStateVersion,
      at: new Date().toISOString()
    });

    // Send explicit Command ACK back to Hub so desired vs reported state stays synchronized
    if (cmd.command_id && !this.simulatedNetworkDown && !this.authRevoked) {
      try {
        await this.apiCall(
          "POST",
          `/api/v1/rooms/${encodeURIComponent(this.roomId)}/commands/${encodeURIComponent(cmd.command_id)}/ack`,
          {
            state_version: this.appliedStateVersion,
            applied: true,
            reported_state: this.reportedStateSnapshot()
          }
        );
      } catch {
        // Reconciled via next heartbeat if transient drop
      }
    }
  }

  async handleIncomingPackage(pkg) {
    const buf = Buffer.from(String(pkg.content_base64 || ""), "base64");
    const actualChecksum = sha256Hex(buf);
    const verified = actualChecksum === pkg.checksum_sha256;
    if (verified) {
      const targetPath = path.join(this.vaultDir, "packages", `${pkg.package_id}_${path.basename(pkg.filename)}`);
      writeFileDurableSync(targetPath, buf);
      this.receivedPackages.set(pkg.package_id, {
        package_id: pkg.package_id,
        session_id: pkg.session_id || this.currentSessionId,
        filename: pkg.filename,
        path: targetPath,
        checksum_sha256: actualChecksum,
        verified: true
      });
    }
    await this.apiCall("POST", `/api/v1/rooms/${encodeURIComponent(this.roomId)}/packages/${encodeURIComponent(pkg.package_id)}/ack`, {
      verified,
      checksum_sha256: actualChecksum,
      session_id: pkg.session_id || this.currentSessionId
    });
  }

  /**
   * Saves student work to local disk FIRST (offline-safe, atomic), enqueues for
   * idempotent submission, and tries immediate delivery if online.
   */
  async saveAndSubmitWork({ packageId, sessionId = null, filename, contentBuffer, clientSubmissionId = null }) {
    const buf = Buffer.isBuffer(contentBuffer) ? contentBuffer : Buffer.from(String(contentBuffer), "utf8");
    const checksum = sha256Hex(buf);
    const subId = clientSubmissionId || randomId(`sub-${this.deviceId.toLowerCase()}`);
    const savedAt = new Date().toISOString();
    const pkgMeta = this.receivedPackages.get(packageId);
    const resolvedSessionId = sessionId || (pkgMeta && pkgMeta.session_id) || this.currentSessionId;

    const localPath = path.join(this.vaultDir, "submissions", `${subId}_${path.basename(filename)}`);
    writeFileDurableSync(localPath, buf);

    const queue = this.readQueue();
    queue.push({
      client_submission_id: subId,
      package_id: packageId,
      session_id: resolvedSessionId,
      filename: path.basename(filename),
      local_path: localPath,
      checksum_sha256: checksum,
      saved_locally_at: savedAt,
      retry_count: 0
    });
    this.writeQueue(queue);

    const flushResult = await this.flushOfflineQueue();
    return {
      client_submission_id: subId,
      local_path: localPath,
      checksum_sha256: checksum,
      flush: flushResult
    };
  }

  /**
   * Serialized, durable-receipt-gated queue flush:
   * - Concurrent calls share the active flush cycle safely (no race on offline-queue.json).
   * - ONLY removes an entry after Hub returns durable: true + receipt_id + matching SHA-256.
   */
  async flushOfflineQueue() {
    if (this._flushPromise) {
      return this._flushPromise;
    }
    this._flushPromise = this._doFlushOfflineQueue().finally(() => {
      this._flushPromise = null;
    });
    return this._flushPromise;
  }

  async _doFlushOfflineQueue() {
    const initialQueue = this.readQueue();
    if (initialQueue.length === 0) return { uploaded: [], remaining: 0 };

    const confirmedIds = new Set();
    const retryIncrements = new Map();
    const uploaded = [];

    for (const item of initialQueue) {
      try {
        const buf = fs.readFileSync(item.local_path);
        const res = await this.apiCall("POST", `/api/v1/rooms/${encodeURIComponent(this.roomId)}/submissions`, {
          client_submission_id: item.client_submission_id,
          package_id: item.package_id,
          session_id: item.session_id || this.currentSessionId,
          device_id: this.deviceId,
          filename: item.filename,
          checksum_sha256: item.checksum_sha256,
          content_base64: buf.toString("base64"),
          saved_locally_at: item.saved_locally_at,
          offline_retry_count: item.retry_count
        });
        const durableOk =
          res.ok &&
          res.data &&
          typeof res.data.receipt_id === "string" &&
          res.data.durable === true &&
          res.data.checksum_sha256 === item.checksum_sha256;
        if (durableOk) {
          this.receipts.set(item.client_submission_id, res.data);
          confirmedIds.add(item.client_submission_id);
          uploaded.push(res.data);
        } else {
          retryIncrements.set(item.client_submission_id, item.retry_count + 1);
        }
      } catch {
        retryIncrements.set(item.client_submission_id, item.retry_count + 1);
      }
    }

    // Re-read current queue before writing so items added concurrently during flush are preserved!
    const latestQueue = this.readQueue();
    const nextQueue = [];
    for (const entry of latestQueue) {
      if (confirmedIds.has(entry.client_submission_id)) continue;
      if (retryIncrements.has(entry.client_submission_id)) {
        entry.retry_count = retryIncrements.get(entry.client_submission_id);
      }
      nextQueue.push(entry);
    }
    this.writeQueue(nextQueue);
    return { uploaded, remaining: nextQueue.length };
  }

  checkLocalFailsafeTimeout() {
    if (
      this.hasActiveRestrictions() &&
      this.lastHubContactMs > 0 &&
      Date.now() - this.lastHubContactMs >= this.failsafeTimeoutMs
    ) {
      this.triggerLocalFailsafe("hub_disconnect_timeout");
      return true;
    }
    return false;
  }

  async sendHeartbeat() {
    this.heartbeatSeq += 1;
    const seq = this.heartbeatSeq;
    try {
      const res = await this.apiCall(
        "POST",
        `/api/v1/rooms/${encodeURIComponent(this.roomId)}/devices/${encodeURIComponent(this.deviceId)}/heartbeat`,
        {
          heartbeat_seq: seq,
          applied_state_version: this.appliedStateVersion,
          status: "online",
          runtime_mode: this.runtimeMode,
          offline_queue_depth: this.readQueue().length,
          reported_state: this.reportedStateSnapshot()
        },
        { timeoutMs: this.heartbeatRequestTimeoutMs }
      );

      if (res.status === 401 || res.status === 403) {
        this.authRevoked = true;
        this.closeSse();
        this.triggerLocalFailsafe(`heartbeat_auth_denied_${res.status}`);
        return false;
      }

      if (res.ok) {
        this.lastHubContactMs = Date.now();
        if (res.data.session_id) {
          if (this.currentSessionId && this.currentSessionId !== res.data.session_id) {
            this.triggerLocalFailsafe("heartbeat_session_switched");
          }
          this.currentSessionId = res.data.session_id;
        }
        if (!res.data.session_active) {
          this.triggerLocalFailsafe("heartbeat_session_inactive");
        }
        if (res.data.screenshare && !res.data.screenshare.active && this.screenShareBanner) {
          this.screenShareBanner = null;
          this.screenShareState = "idle";
        }
        // Reconcile if Hub has a newer desired_state_version than agent applied
        if (
          typeof res.data.desired_state_version === "number" &&
          res.data.desired_state_version > this.appliedStateVersion &&
          res.data.desired_state
        ) {
          this.lockState = res.data.desired_state.lock_state || "unlocked";
          this.focusMode = Boolean(res.data.desired_state.focus_mode);
          this.screenShareState = res.data.desired_state.screen_share_state || "idle";
          this.screenShareBanner = res.data.desired_state.screen_share_banner || null;
          this.appliedStateVersion = res.data.desired_state_version;
        }
        if (this.readQueue().length > 0) {
          await this.flushOfflineQueue();
        }
        return true;
      }
    } catch {
      this.checkLocalFailsafeTimeout();
    }
    return false;
  }

  setNetworkOffline(offline) {
    this.simulatedNetworkDown = Boolean(offline);
    if (this.simulatedNetworkDown) {
      this.closeSse();
    } else if (!this.authRevoked) {
      this.connectSse();
    }
  }

  startLoops() {
    this.connectSse();
    this.heartbeatTimer = setInterval(() => {
      this.sendHeartbeat().catch(() => {});
    }, this.heartbeatIntervalMs);
    this.heartbeatTimer.unref();

    const fsCheckMs = Math.max(50, Math.min(200, Math.floor(this.failsafeTimeoutMs / 4)));
    this.failsafeTimer = setInterval(() => {
      this.checkLocalFailsafeTimeout();
    }, fsCheckMs);
    this.failsafeTimer.unref();
  }

  stop() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.failsafeTimer) {
      clearInterval(this.failsafeTimer);
      this.failsafeTimer = null;
    }
    this.closeSse();
  }
}

module.exports = { StudentAgent };
