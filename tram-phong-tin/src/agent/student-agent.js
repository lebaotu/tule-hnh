"use strict";

const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const https = require("node:https");
const { sha256Hex, randomId } = require("../common/crypto");
const { stripUtf8Bom } = require("../common/network");
const { writeFileDurableSync } = require("../server/store");

/**
 * Isolated StudentAgent (M2 Hardened — D Audit fixes):
 * - Works over BOTH plain HTTP (loopback M1 tests) and HTTPS TLS 1.2/1.3 with strict
 *   Internal Room CA certificate verification (`caCertPem`, rejectUnauthorized: true).
 * - Persists issued device token into `vaultDir/agent-credentials.json` so restarts reconnect
 *   cleanly WITHOUT reusing expired one-time pairing codes or keeping raw pairing codes on disk.
 * - Downloads large packages via raw binary stream (`download_url`) and verifies SHA-256.
 * - Uploads student submissions via raw binary stream (`/submissions/binary`), keeping
 *   `offline-queue.json` intact until durable receipt is confirmed.
 * - Honest fail-safe reporting: clearly distinguishes `in_memory_state_only` (default JS state
 *   release) from verified OS-level release (`osFailsafeDriver` + `realOsFailsafeVerified`).
 *   NEVER claims an in-memory state reset unlocked a real Windows OS lock!
 */
class StudentAgent {
  constructor({
    hubUrl,
    roomId = "ROOM-DEMO-01",
    deviceId = "M01",
    endpointHost = "127.0.0.1",
    vaultDir,
    caCertPem = null,
    caCertPath = null,
    runtimeMode = "isolated_agent_process",
    heartbeatIntervalMs = 2000,
    heartbeatRequestTimeoutMs = 2000,
    failsafeTimeoutMs = 5000,
    useBinaryUpload = true,
    osFailsafeDriver = null,
    realOsFailsafeVerified = false
  }) {
    this.hubUrl = hubUrl.replace(/\/+$/, "");
    this.isHttps = this.hubUrl.startsWith("https://");
    this.caCertPem = caCertPem || (caCertPath && fs.existsSync(caCertPath) ? fs.readFileSync(caCertPath, "utf8") : null);
    this.roomId = roomId;
    this.deviceId = deviceId;
    this.endpointHost = endpointHost;
    this.vaultDir = vaultDir;
    this.runtimeMode = runtimeMode;
    this.heartbeatIntervalMs = heartbeatIntervalMs;
    this.heartbeatRequestTimeoutMs = heartbeatRequestTimeoutMs;
    this.failsafeTimeoutMs = failsafeTimeoutMs;
    this.useBinaryUpload = Boolean(useBinaryUpload);
    this.osFailsafeDriver = typeof osFailsafeDriver === "function" ? osFailsafeDriver : null;
    this.realOsFailsafeVerified = Boolean(realOsFailsafeVerified && this.osFailsafeDriver);

    this.token = null;
    this.deviceSecret = null;
    this.credentialVersion = null;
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
    fs.mkdirSync(path.join(this.vaultDir, "exams"), { recursive: true });
    this.queueFile = path.join(this.vaultDir, "offline-queue.json");
    this.examQueueFile = path.join(this.vaultDir, "exam-queue.json");
    this.credentialsFile = path.join(this.vaultDir, "agent-credentials.json");
    if (!fs.existsSync(this.queueFile)) {
      writeFileDurableSync(this.queueFile, "[]");
    }
    if (!fs.existsSync(this.examQueueFile)) {
      writeFileDurableSync(this.examQueueFile, "[]");
    }
    this.examReceipts = new Map();
    this.examClockOffsetMs = 0;
    this._examFlushPromise = null;
  }

  savePersistedCredentials(enrollData) {
    const record = {
      room_id: this.roomId,
      device_id: this.deviceId,
      hub_url: this.hubUrl,
      endpoint_host: enrollData.endpoint_host || this.endpointHost,
      token: enrollData.token,
      device_secret: enrollData.device_secret || null,
      jti: enrollData.jti || null,
      credential_version: enrollData.credential_version || 1,
      expires_at: enrollData.expires_at || null,
      enrolled_at: new Date().toISOString()
    };
    writeFileDurableSync(this.credentialsFile, JSON.stringify(record, null, 2));
    try {
      fs.chmodSync(this.credentialsFile, 0o600);
    } catch {
      // ignore on platforms without POSIX chmod
    }
  }

  loadPersistedCredentials() {
    if (!fs.existsSync(this.credentialsFile)) return false;
    try {
      const rec = JSON.parse(stripUtf8Bom(fs.readFileSync(this.credentialsFile, "utf8")));
      if (!rec || !rec.token || rec.room_id !== this.roomId || rec.device_id !== this.deviceId) {
        return false;
      }
      this.token = rec.token;
      this.deviceSecret = rec.device_secret || null;
      this.endpointHost = rec.endpoint_host || this.endpointHost;
      this.credentialVersion = rec.credential_version || null;
      this.authRevoked = false;
      this.lastHubContactMs = Date.now();
      return true;
    } catch {
      return false;
    }
  }

  reportedStateSnapshot() {
    return {
      lock_state: this.lockState,
      focus_mode: this.focusMode,
      screen_share_state: this.screenShareState,
      screen_share_banner: this.screenShareBanner,
      last_notice: this.lastNotice,
      active_app: this.activeApp,
      failsafe_scope: this.realOsFailsafeVerified ? "os_driver_verified" : "in_memory_state_only",
      real_os_failsafe_verified: this.realOsFailsafeVerified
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

    let realOsApplied = false;
    let osDriverError = null;
    if (this.osFailsafeDriver) {
      try {
        const res = this.osFailsafeDriver({ reason, device_id: this.deviceId, room_id: this.roomId });
        realOsApplied = Boolean(res && res.ok === true && this.realOsFailsafeVerified);
      } catch (err) {
        osDriverError = err.message;
      }
    }

    if (hadRestrictions || reason.includes("auth") || reason.includes("revoked")) {
      this.eventsLog.push({
        type: "failsafe_local_release",
        reason,
        failsafe_scope: realOsApplied ? "os_driver_verified" : "in_memory_state_only",
        real_os_failsafe_applied: realOsApplied,
        real_os_failsafe_verified: this.realOsFailsafeVerified,
        ...(osDriverError ? { os_driver_error: osDriverError } : {}),
        at: new Date().toISOString()
      });
    }
  }

  readQueue() {
    try {
      return JSON.parse(stripUtf8Bom(fs.readFileSync(this.queueFile, "utf8")));
    } catch {
      return [];
    }
  }

  writeQueue(items) {
    writeFileDurableSync(this.queueFile, JSON.stringify(items, null, 2));
  }

  requestRaw(method, apiPath, { headers = {}, bodyBuffer = null, timeoutMs = 8000 } = {}) {
    if (this.simulatedNetworkDown) {
      return Promise.reject(new Error("LAN_OFFLINE_SIMULATED"));
    }
    return new Promise((resolve, reject) => {
      const u = new URL(`${this.hubUrl}${apiPath}`);
      const transport = u.protocol === "https:" ? https : http;
      const reqHeaders = { ...headers };
      if (this.token && !reqHeaders.Authorization) {
        reqHeaders.Authorization = `Bearer ${this.token}`;
      }
      if (bodyBuffer) {
        reqHeaders["Content-Length"] = bodyBuffer.length;
      }

      const options = {
        protocol: u.protocol,
        hostname: u.hostname,
        port: u.port,
        path: u.pathname + u.search,
        method,
        headers: reqHeaders,
        timeout: timeoutMs
      };
      if (u.protocol === "https:") {
        options.rejectUnauthorized = true;
        if (this.caCertPem) options.ca = this.caCertPem;
      }

      const req = transport.request(options, (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const buf = Buffer.concat(chunks);
          resolve({
            status: res.statusCode,
            ok: res.statusCode >= 200 && res.statusCode < 300,
            headers: res.headers,
            buffer: buf
          });
        });
      });

      req.on("timeout", () => {
        req.destroy(new Error("REQUEST_TIMEOUT"));
      });
      req.on("error", reject);

      if (bodyBuffer) req.write(bodyBuffer);
      req.end();
    });
  }

  async apiCall(method, apiPath, body = null, { timeoutMs = 4000 } = {}) {
    const bodyBuffer = body !== null ? Buffer.from(JSON.stringify(body), "utf8") : null;
    const raw = await this.requestRaw(method, apiPath, {
      headers: { "Content-Type": "application/json" },
      bodyBuffer,
      timeoutMs
    });
    let data = {};
    try {
      data = raw.buffer.length ? JSON.parse(raw.buffer.toString("utf8")) : {};
    } catch {
      data = {};
    }
    return { status: raw.status, ok: raw.ok, data };
  }

  async enroll(enrollmentCode) {
    const res = await this.apiCall("POST", "/api/v1/devices/register", {
      room_id: this.roomId,
      device_id: this.deviceId,
      enrollment_code: enrollmentCode,
      endpoint_host: this.endpointHost,
      agent_version: "0.2.0-m2",
      runtime_mode: this.runtimeMode
    });
    if (!res.ok) {
      throw new Error(`Đăng ký thiết bị ${this.deviceId} thất bại (${res.status}): ${res.data.error}`);
    }
    this.token = res.data.token;
    this.deviceSecret = res.data.device_secret;
    this.endpointHost = res.data.endpoint_host || this.endpointHost;
    this.credentialVersion = res.data.credential_version || 1;
    this.authRevoked = false;
    this.lastHubContactMs = Date.now();
    this.savePersistedCredentials(res.data);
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
    const transport = u.protocol === "https:" ? https : http;
    const options = {
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      headers: { Authorization: `Bearer ${this.token}` }
    };
    if (u.protocol === "https:") {
      options.rejectUnauthorized = true;
      if (this.caCertPem) options.ca = this.caCertPem;
    }

    const req = transport.get(options, (res) => {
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
    });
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
      return;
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
        // Reconciled via next heartbeat
      }
    }
  }

  async handleIncomingPackage(pkg) {
    let buf;
    if (pkg.content_base64) {
      buf = Buffer.from(String(pkg.content_base64), "base64");
    } else if (pkg.download_url) {
      const dl = await this.requestRaw("GET", pkg.download_url, { timeoutMs: 15_000 });
      if (!dl.ok) return;
      buf = dl.buffer;
    } else {
      return;
    }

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
        size_bytes: buf.length,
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

  async flushOfflineQueue() {
    if (this._flushPromise) {
      return this._flushPromise;
    }
    this._flushPromise = this._doFlushOfflineQueue().finally(() => {
      this._flushPromise = null;
    });
    return this._flushPromise;
  }

  async _uploadQueueItem(item, buf) {
    if (this.useBinaryUpload) {
      const raw = await this.requestRaw("POST", `/api/v1/rooms/${encodeURIComponent(this.roomId)}/submissions/binary`, {
        headers: {
          "Content-Type": "application/octet-stream",
          "X-Client-Submission-Id": item.client_submission_id,
          "X-Package-Id": item.package_id,
          "X-Session-Id": item.session_id || this.currentSessionId || "",
          "X-Device-Id": this.deviceId,
          "X-Filename": encodeURIComponent(item.filename),
          "X-Checksum-SHA256": item.checksum_sha256,
          "X-Saved-Locally-At": item.saved_locally_at,
          "X-Offline-Retry-Count": String(item.retry_count)
        },
        bodyBuffer: buf,
        timeoutMs: 15_000
      });
      let data = {};
      try {
        data = raw.buffer.length ? JSON.parse(raw.buffer.toString("utf8")) : {};
      } catch {
        data = {};
      }
      return { status: raw.status, ok: raw.ok, data };
    }
    return this.apiCall("POST", `/api/v1/rooms/${encodeURIComponent(this.roomId)}/submissions`, {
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
        const res = await this._uploadQueueItem(item, buf);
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
        if (this.readExamQueue().length > 0) {
          await this.flushExamQueue();
        }
        return true;
      }
    } catch {
      this.checkLocalFailsafeTimeout();
    }
    return false;
  }

  // --- Module 05: Exam LAN client methods (local draft + Hub clock + offline queue) ---

  _examDraftFile(examId) {
    return path.join(this.vaultDir, "exams", `${examId}-draft.json`);
  }

  readExamQueue() {
    try {
      return JSON.parse(stripUtf8Bom(fs.readFileSync(this.examQueueFile, "utf8")));
    } catch {
      return [];
    }
  }

  writeExamQueue(items) {
    writeFileDurableSync(this.examQueueFile, JSON.stringify(items, null, 2));
  }

  loadLocalExamDraft(examId) {
    const f = this._examDraftFile(examId);
    if (!fs.existsSync(f)) return null;
    try {
      return JSON.parse(stripUtf8Bom(fs.readFileSync(f, "utf8")));
    } catch {
      return null;
    }
  }

  saveLocalExamDraft(examId, answers) {
    const prev = this.loadLocalExamDraft(examId);
    const nextSeq = (prev && typeof prev.draft_seq === "number" ? prev.draft_seq : 0) + 1;
    const record = {
      exam_id: examId,
      device_id: this.deviceId,
      draft_seq: nextSeq,
      answers: { ...(answers || {}) },
      saved_locally_at: new Date().toISOString()
    };
    writeFileDurableSync(this._examDraftFile(examId), JSON.stringify(record, null, 2));
    return record;
  }

  async joinExam(examId, examCode) {
    const res = await this.apiCall("POST", `/api/v1/rooms/${encodeURIComponent(this.roomId)}/exams/${encodeURIComponent(examId)}/join`, {
      exam_code: examCode
    });
    if (res.ok && res.data && res.data.clock && typeof res.data.clock.server_now_ms === "number") {
      this.examClockOffsetMs = res.data.clock.server_now_ms - Date.now();
      const local = this.loadLocalExamDraft(examId);
      if (Number.isSafeInteger(res.data.draft_seq) && res.data.draft_seq > (local?.draft_seq ?? 0)) {
        // Restore the Hub's newer durable draft so a fresh client cannot restart the sequence at 1.
        writeFileDurableSync(this._examDraftFile(examId), JSON.stringify({
          exam_id: examId, device_id: this.deviceId, draft_seq: res.data.draft_seq,
          answers: res.data.draft_answers || {}, saved_locally_at: res.data.clock.server_now
        }, null, 2));
      }
    }
    return res;
  }

  async syncExamDraft(examId, answers = null) {
    const local = answers !== null ? this.saveLocalExamDraft(examId, answers) : this.loadLocalExamDraft(examId);
    if (!local) return { ok: false, error: "Chưa có bản nháp cục bộ." };
    try {
      const res = await this.apiCall("POST", `/api/v1/rooms/${encodeURIComponent(this.roomId)}/exams/${encodeURIComponent(examId)}/autosave`, {
        answers: local.answers,
        draft_seq: local.draft_seq,
        saved_locally_at: local.saved_locally_at
      });
      if (res.ok && res.data && res.data.clock && typeof res.data.clock.server_now_ms === "number") {
        this.examClockOffsetMs = res.data.clock.server_now_ms - Date.now();
      }
      return { ...res, local };
    } catch (err) {
      return { ok: false, offline_saved: true, local, error: err.message };
    }
  }

  async sendExamAdvisorySignal(examId, signalType, detail = "") {
    return this.apiCall("POST", `/api/v1/rooms/${encodeURIComponent(this.roomId)}/exams/${encodeURIComponent(examId)}/signals`, {
      signal_type: signalType,
      detail
    });
  }

  async submitExamWork({ examId, answers, clientSubmissionId = null }) {
    const local = this.saveLocalExamDraft(examId, answers);
    const subId = clientSubmissionId || randomId(`exsub-${this.deviceId.toLowerCase()}`);
    const queue = this.readExamQueue();
    queue.push({
      client_submission_id: subId,
      exam_id: examId,
      answers: local.answers,
      saved_locally_at: local.saved_locally_at,
      retry_count: 0
    });
    this.writeExamQueue(queue);
    const flush = await this.flushExamQueue();
    return { client_submission_id: subId, saved_locally_at: local.saved_locally_at, flush };
  }

  async flushExamQueue() {
    if (this._examFlushPromise) return this._examFlushPromise;
    this._examFlushPromise = this._doFlushExamQueue().finally(() => {
      this._examFlushPromise = null;
    });
    return this._examFlushPromise;
  }

  async _doFlushExamQueue() {
    const initial = this.readExamQueue();
    if (initial.length === 0) return { uploaded: [], remaining: 0 };

    const confirmed = new Set();
    const retryMap = new Map();
    const uploaded = [];

    for (const item of initial) {
      try {
        const res = await this.apiCall(
          "POST",
          `/api/v1/rooms/${encodeURIComponent(this.roomId)}/exams/${encodeURIComponent(item.exam_id)}/submit`,
          {
            client_submission_id: item.client_submission_id,
            answers: item.answers,
            saved_locally_at: item.saved_locally_at,
            offline_retry_count: item.retry_count
          },
          { timeoutMs: 10_000 }
        );
        const durableOk = res.ok && res.data && typeof res.data.receipt_id === "string" && res.data.durable === true;
        if (durableOk) {
          this.examReceipts.set(item.client_submission_id, res.data);
          confirmed.add(item.client_submission_id);
          uploaded.push(res.data);
        } else {
          retryMap.set(item.client_submission_id, item.retry_count + 1);
        }
      } catch {
        retryMap.set(item.client_submission_id, item.retry_count + 1);
      }
    }

    const latest = this.readExamQueue();
    const next = [];
    for (const entry of latest) {
      if (confirmed.has(entry.client_submission_id)) continue;
      if (retryMap.has(entry.client_submission_id)) entry.retry_count = retryMap.get(entry.client_submission_id);
      next.push(entry);
    }
    this.writeExamQueue(next);
    return { uploaded, remaining: next.length };
  }

  // --- Module 06: LAN Game client methods ---

  rememberGameRound(gameId, res) {
    this.gameRoundViews ||= new Map();
    if (res.ok && res.data?.current_round) {
      const r = res.data.current_round;
      this.gameRoundViews.set(gameId, { roundIndex: r.round_index, phase: r.phase });
    } else if (res.ok) this.gameRoundViews.delete(gameId);
    return res;
  }

  async joinGame(gameId) {
    return this.rememberGameRound(gameId, await this.apiCall("POST", `/api/v1/rooms/${encodeURIComponent(this.roomId)}/games/${encodeURIComponent(gameId)}/join`, {}));
  }

  async getGameState(gameId) {
    return this.rememberGameRound(gameId, await this.apiCall("GET", `/api/v1/rooms/${encodeURIComponent(this.roomId)}/games/${encodeURIComponent(gameId)}/me`));
  }

  async submitGameAnswer(gameId, answer, { clientAnswerId = null, roundIndex, phase } = {}) {
    // Submit the identity the student actually saw; do NOT silently fetch a newer question.
    const visible = this.gameRoundViews?.get(gameId);
    const rid = roundIndex ?? visible?.roundIndex, rphase = phase ?? visible?.phase;
    if (!Number.isSafeInteger(rid) || !rphase) return { ok: false, status: 400, data: { error_code: "GAME_ANSWER_IDENTITY_REQUIRED", error: "Mở vòng chơi hiện tại trước khi trả lời." } };
    return this.apiCall("POST", `/api/v1/rooms/${encodeURIComponent(this.roomId)}/games/${encodeURIComponent(gameId)}/answer`, {
      answer,
      client_answer_id: clientAnswerId || randomId(`ga-${this.deviceId.toLowerCase()}`),
      round_index: rid, phase: rphase
    });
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
