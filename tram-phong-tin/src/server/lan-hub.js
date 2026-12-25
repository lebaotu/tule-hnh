"use strict";

const http = require("node:http");
const https = require("node:https");
const fs = require("node:fs");
const path = require("node:path");
const { URL } = require("node:url");

const { AuditLogger } = require("../common/audit");
const { AuthManager } = require("./auth");
const { ClassroomStore, writeFileDurableSync } = require("./store");
const { MockControlAdapter } = require("../adapters/mock-control-adapter");
const { randomId } = require("../common/crypto");
const { inspectCert } = require("../common/tls");
const { ExamEngine } = require("../modules/exam-engine");
const { LanGameEngine, GAME_MODES } = require("../modules/game-engine");
const { MaintenanceOpsEngine } = require("../modules/maintenance-ops");
const { BackupRestoreManager } = require("../modules/backup-restore");
const { InternetPolicyEngine } = require("../modules/internet-policy");
const { MachNgocSyncEngine } = require("../modules/mach-ngoc-sync");
const { inspectAvailableQuestionBanks, inspectAM1D1SourceFile } = require("../modules/question-bank-ref");
const {
  stripUtf8Bom,
  isLoopbackHost,
  isLoopbackRemoteAddress,
  isStrictRfc1918Ipv4,
  parseRfc1918Cidr,
  defaultAllowedLanCidrForHost
} = require("../common/network");

const CONSOLE_DIR = path.resolve(__dirname, "../console");
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

const SAFE_RELEASE_COMMAND_ACTIONS = new Set(["unlock", "focus_off"]);
const RESTRICTIVE_HUB_ACTIONS = new Set(["lock", "focus_on", "power_shutdown", "start_broadcast", "request_support_view"]);
const DEFAULT_MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB realistic SB3/JSON cap

function isPrivateRfc1918Host(host) {
  return isStrictRfc1918Ipv4(host);
}

/**
 * M2 security boundary:
 * - Loopback (127.0.0.1 / ::1 / localhost) is default and always allowed.
 * - Real private LAN RFC1918 IP is allowed ONLY when ALL THREE are satisfied:
 *   (1) valid internal TLS cert & key (`tlsConfig.cert` & `tlsConfig.key`),
 *   (2) real teacher authentication enabled (`realAuthEnabled === true`),
 *   (3) explicit teacher LAN opt-in confirmation (`lanOptInConfirmed === true`).
 * - Public / WAN / 0.0.0.0 / broadcast / malformed IP binding is ALWAYS rejected.
 */
function isSafeLanBindHost(host, { tlsConfig = null, realAuthEnabled = false, lanOptInConfirmed = false } = {}) {
  if (isLoopbackHost(host)) return true;
  const hasValidTls = Boolean(tlsConfig && tlsConfig.cert && tlsConfig.key);
  if (isStrictRfc1918Ipv4(host) && hasValidTls && realAuthEnabled === true && lanOptInConfirmed === true) {
    return true;
  }
  return false;
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function readRawBody(req, maxBytes = DEFAULT_MAX_FILE_BYTES) {
  return new Promise((resolve, reject) => {
    let total = 0;
    let exceeded = false;
    const chunks = [];
    req.on("data", (chunk) => {
      if (exceeded) return;
      total += chunk.length;
      if (total > maxBytes) {
        exceeded = true;
        reject(
          Object.assign(new Error(`Kích thước dữ liệu (${total} bytes) vượt giới hạn cho phép (${maxBytes} bytes).`), {
            status: 413,
            error_code: "PAYLOAD_TOO_LARGE"
          })
        );
        req.resume();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (exceeded) return;
      resolve(Buffer.concat(chunks));
    });
    req.on("error", (err) => {
      if (!exceeded) reject(err);
    });
  });
}

async function readJsonBody(req, maxBytes = 2 * 1024 * 1024) {
  const buf = await readRawBody(req, maxBytes);
  if (buf.length === 0) return {};
  try {
    return JSON.parse(stripUtf8Bom(buf.toString("utf8")));
  } catch {
    throw Object.assign(new Error("JSON không hợp lệ."), { status: 400 });
  }
}

function makeTargetKey(targetScope) {
  if (!targetScope || typeof targetScope !== "object") return "none";
  if (targetScope.mode === "all") return "all";
  if (targetScope.mode === "group") return `group:${targetScope.group_id || ""}`;
  const ids = Array.isArray(targetScope.device_ids)
    ? [...targetScope.device_ids].sort()
    : (targetScope.device_id ? [targetScope.device_id] : []);
  return `single:${ids.join(",")}`;
}

class LanHubServer {
  constructor({
    host = "127.0.0.1",
    port = 0,
    adapter = null,
    auditFilePath = null,
    storageDir = null,
    signingSecret = null,
    heartbeatTimeoutMs = 8000,
    watchdogIntervalMs = 1000,
    datasetKind = "synthetic",
    tlsConfig = null,
    realAuthEnabled = false,
    lanOptInConfirmed = false,
    allowedLanCidrs = null,
    realOsFailsafeVerified = false,
    maxPackageBytes = DEFAULT_MAX_FILE_BYTES,
    maxSubmissionBytes = DEFAULT_MAX_FILE_BYTES,
    am1d1Sources = null,
    am1d1AllowedRoot = null
  } = {}) {
    if (!isSafeLanBindHost(host, { tlsConfig, realAuthEnabled, lanOptInConfirmed })) {
      throw new Error(
        `Chặn bind địa chỉ '${host}'. Mặc định chỉ cho phép loopback (127.0.0.1); muốn bật LAN nội bộ (RFC1918) bắt buộc phải có đủ: TLS nội bộ + xác thực GV thật + xác nhận cấu hình LAN từ giáo viên. Không bao giờ mở ra WAN/0.0.0.0.`
      );
    }

    let validatedCidrs = null;
    if (Array.isArray(allowedLanCidrs) && allowedLanCidrs.length > 0) {
      validatedCidrs = [];
      for (const cidr of allowedLanCidrs) {
        const parsed = parseRfc1918Cidr(cidr);
        if (!parsed) {
          throw new Error(`Dải CIDR LAN không hợp lệ hoặc ngoài RFC1918 (/16../30): '${cidr}'.`);
        }
        validatedCidrs.push(parsed.cidr);
      }
    } else if (isStrictRfc1918Ipv4(host)) {
      validatedCidrs = [defaultAllowedLanCidrForHost(host)];
    }

    this.host = host;
    this.port = port;
    this.tlsConfig = tlsConfig && tlsConfig.cert && tlsConfig.key ? tlsConfig : null;
    this.protocol = this.tlsConfig ? "https" : "http";
    this.realAuthEnabled = Boolean(realAuthEnabled);
    this.lanOptInConfirmed = Boolean(lanOptInConfirmed);
    this.allowedLanCidrs = validatedCidrs;
    this.realOsFailsafeVerified = Boolean(realOsFailsafeVerified);
    this.maxPackageBytes = maxPackageBytes;
    this.maxSubmissionBytes = maxSubmissionBytes;
    this.am1d1Sources = Array.isArray(am1d1Sources) ? am1d1Sources : null;
    this.am1d1AllowedRoot = am1d1AllowedRoot ? path.resolve(am1d1AllowedRoot) : null;

    this.adapter = adapter || new MockControlAdapter();
    this.auth = new AuthManager({
      signingSecret,
      storageDir,
      hubBindHost: this.host,
      allowedLanCidrs: this.allowedLanCidrs,
      allowLoopbackEndpoint: datasetKind === "synthetic" && isLoopbackHost(this.host)
    });
    this.store = new ClassroomStore({ datasetKind, storageDir });
    this.exams = new ExamEngine({ storageDir, datasetKind });
    this.games = new LanGameEngine({ storageDir, datasetKind });
    this.maintenance = new MaintenanceOpsEngine({ storageDir, datasetKind, schoolYear: this.store.schoolYear, isDeviceRevoked: (roomId,deviceId)=>this.auth.isDeviceRevoked(roomId,deviceId) });
    this.backups = new BackupRestoreManager({ storageDir, datasetKind, schoolYear: this.store.schoolYear });
    this.internetPolicy = new InternetPolicyEngine({ storageDir, datasetKind });
    this.machNgocSync = new MachNgocSyncEngine({ storageDir, datasetKind, schoolYear: this.store.schoolYear });
    this.audit = new AuditLogger({ filePath: auditFilePath });
    this.heartbeatTimeoutMs = heartbeatTimeoutMs;
    this.watchdogIntervalMs = watchdogIntervalMs;
    this.networkConfigPath = storageDir ? path.join(path.resolve(storageDir), "network-config.json") : null;

    this.sseClients = new Set();
    const requestHandler = (req, res) => this.handleRequest(req, res);
    this.server = this.tlsConfig
      ? https.createServer(
          {
            key: this.tlsConfig.key,
            cert: this.tlsConfig.cert,
            minVersion: "TLSv1.2"
          },
          requestHandler
        )
      : http.createServer(requestHandler);
    this.watchdogTimer = null;
  }

  checkRealOsControlGate(action) {
    if (!RESTRICTIVE_HUB_ACTIONS.has(action)) return { allowed: true };
    const desc = this.adapter.describe();
    if (desc.simulated) return { allowed: true };
    const verified = Boolean(this.realOsFailsafeVerified && desc.real_os_failsafe_verified);
    if (!verified) {
      return {
        allowed: false,
        status: 503,
        error_code: "REAL_OS_CONTROL_GATED",
        error:
          "Đang giữ tắt chức năng điều khiển OS thật (lock/focus/shutdown/chia sẻ) vì chưa xác minh fail-safe tự mở khóa ở mức hệ điều hành trên Windows thật. Chỉ cho phép lệnh giải phóng an toàn hoặc chế độ mô phỏng/dry-run."
      };
    }
    return { allowed: true };
  }

  getTlsPublicInfo() {
    if (!this.tlsConfig) {
      return {
        tls_enabled: false,
        protocol: "http",
        ca_fingerprint_sha256: null,
        hub_cert: null
      };
    }
    const caInfo = this.tlsConfig.caInfo || (this.tlsConfig.caCertPem ? inspectCert(this.tlsConfig.caCertPem) : null);
    const hubInfo = this.tlsConfig.hubInfo || inspectCert(this.tlsConfig.cert);
    return {
      tls_enabled: true,
      protocol: "https",
      min_tls_version: "TLSv1.2 (ưu tiên TLSv1.3)",
      ca_fingerprint_sha256: caInfo ? caInfo.fingerprint_sha256 : null,
      hub_cert: hubInfo
    };
  }

  resolveAdapterTargets(roomId, deviceObjectsOrIds) {
    const simulation = this.auth.allowLoopbackEndpoint && isLoopbackHost(this.host);
    return deviceObjectsOrIds.flatMap((item) => {
      const deviceId = typeof item === "string" ? item : item.device_id;
      // On physical LAN only use an approved registration. In particular, never
      // turn a missing/stale target into the teacher's own loopback address.
      const approvedHost = this.auth.getDeviceEndpointHost(roomId, deviceId);
      const host = approvedHost || (simulation ? "127.0.0.1" : null);
      if (!host || !this.auth.validateEndpoint(host).ok) return [];
      return [{ device_id: deviceId, host }];
    });
  }

  guardControlTargets({ room, targetScope, isSafeRelease = false }) {
    if (!isSafeRelease && (!room.session.active || room.session.stage === "ket_thuc")) {
      return {
        ok: false,
        status: 409,
        error_code: "SESSION_INACTIVE",
        error: "Phiên tiết học đã kết thúc hoặc chưa hoạt động; chặn lệnh điều khiển/focus/chia sẻ (chỉ cho phép mở khóa/bỏ focus/dừng chia sẻ an toàn)."
      };
    }

    const rawTargets = this.store.resolveTargets(room, targetScope);
    if (rawTargets.length === 0) {
      return {
        ok: false,
        status: 400,
        error_code: "NO_TARGETS",
        error: "Không có máy mục tiêu nào khớp phạm vi đã chọn."
      };
    }

    if (isSafeRelease) {
      return { ok: true, targets: rawTargets, skippedRevoked: [] };
    }
    // Real LAN cannot dispatch to an unregistered/invalid target. Safe releases
    // still clear local state, with the adapter target list filtered separately.
    if ((!this.auth.allowLoopbackEndpoint || !isLoopbackHost(this.host)) &&
        this.resolveAdapterTargets(room.room_id, rawTargets).length !== rawTargets.length) {
      return {
        ok: false, status: 403, error_code: "DEVICE_ENDPOINT_NOT_APPROVED",
        error: "Có máy chưa được ghép đúng địa chỉ LAN; chỉ chọn các máy đã được giáo viên phê duyệt."
      };
    }

    const revokedTargets = [];
    const eligibleTargets = [];
    for (const dev of rawTargets) {
      if (dev.revoked || this.auth.isDeviceRevoked(room.room_id, dev.device_id)) {
        revokedTargets.push(dev);
      } else {
        eligibleTargets.push(dev);
      }
    }

    if (targetScope && targetScope.mode === "single" && revokedTargets.length > 0) {
      return {
        ok: false,
        status: 403,
        error_code: "DEVICE_REVOKED",
        revoked_devices: revokedTargets.map((d) => d.device_id),
        error: `Thiết bị đã bị thu hồi quyền (revoked): ${revokedTargets.map((d) => d.device_id).join(", ")}; chặn lệnh điều khiển/focus/chia sẻ.`
      };
    }

    if (eligibleTargets.length === 0) {
      return {
        ok: false,
        status: 403,
        error_code: "DEVICE_REVOKED",
        revoked_devices: revokedTargets.map((d) => d.device_id),
        error: "Tất cả thiết bị trong phạm vi mục tiêu đều đã bị thu hồi quyền (revoked)."
      };
    }

    return {
      ok: true,
      targets: eligibleTargets,
      skippedRevoked: revokedTargets.map((d) => d.device_id)
    };
  }

  broadcastEvent(roomId, eventName, data, { onlyDeviceIds = null, onlyStaff = false } = {}) {
    const payload = `event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const client of this.sseClients) {
      if (client.roomId !== roomId) continue;
      if (onlyStaff && client.role === "student") continue;
      if (onlyDeviceIds && client.role === "student" && !onlyDeviceIds.includes(client.deviceId)) {
        continue;
      }
      try {
        client.res.write(payload);
      } catch {
        this.sseClients.delete(client);
      }
    }
  }

  closeMatchingSseClients({ jti = null, roomId = null, deviceId = null, oldSessionId = null, reason = "revoked" }) {
    let closedCount = 0;
    for (const client of [...this.sseClients]) {
      const matchJti = jti && client.jti === jti;
      const matchDevice = roomId && deviceId && client.roomId === roomId && client.deviceId === deviceId;
      const matchOldSession =
        roomId && oldSessionId && client.roomId === roomId && client.role !== "student" && client.sessionId === oldSessionId;

      if (matchJti || matchDevice || matchOldSession) {
        try {
          client.res.write(`event: revoked\ndata: ${JSON.stringify({ reason })}\n\n`);
          client.res.end();
        } catch {
          // ignore
        }
        try {
          if (client.res.socket && !client.res.socket.destroyed) {
            client.res.socket.destroy();
          }
        } catch {
          // ignore
        }
        this.sseClients.delete(client);
        closedCount += 1;
      }
    }
    return closedCount;
  }

  async runWatchdogTick() {
    const now = Date.now();
    for (const room of this.store.rooms.values()) {
      let changed = false;
      const timedOutDevices = [];
      for (const dev of room.devices.values()) {
        if (dev.status === "online" && dev.last_seen_ms > 0 && now - dev.last_seen_ms > this.heartbeatTimeoutMs) {
          dev.status = "offline";
          changed = true;
          timedOutDevices.push(dev.device_id);
        }
      }

      if (timedOutDevices.length > 0) {
        const rel = this.store.releaseSafetyState(room, timedOutDevices);
        if (rel.affected.length > 0) {
          const adapterTargets = this.resolveAdapterTargets(room.room_id, rel.affected);
          await this.adapter.executeAction({
            action: "unlock",
            targets: adapterTargets,
            params: { reason: "heartbeat_timeout_failsafe" }
          });
          await this.adapter.executeAction({
            action: "stop_share",
            targets: adapterTargets,
            params: { reason: "heartbeat_timeout_failsafe" }
          });
          this.audit.record({
            roomId: room.room_id,
            sessionId: room.session.session_id,
            actorRole: "system",
            actorId: "watchdog",
            action: "failsafe_release_disconnect",
            targets: rel.affected,
            outcome: "failsafe_triggered",
            adapterMode: this.adapter.describe().mode,
            detail: `Tự động mở khóa, bỏ focus & dừng chia sẻ cho ${rel.affected.join(", ")} do quá hạn heartbeat (${this.heartbeatTimeoutMs}ms).`
          });
        }
      }

      if (room.screenshare.active && room.screenshare.expires_at && now > Date.parse(room.screenshare.expires_at)) {
        const prevTargets = [...room.screenshare.targets];
        this.store.releaseSafetyState(room, prevTargets);
        await this.adapter.executeAction({
          action: "stop_share",
          targets: this.resolveAdapterTargets(room.room_id, prevTargets)
        });
        changed = true;
        this.broadcastEvent(room.room_id, "screenshare_stopped", { reason: "ttl_expired" });
      }
      if (changed) {
        this.broadcastEvent(room.room_id, "state_changed", { reason: "watchdog" }, { onlyStaff: true });
      }
    }
  }

  start() {
    return new Promise((resolve, reject) => {
      this.server.once("error", reject);
      this.server.listen(this.port, this.host, () => {
        const addr = this.server.address();
        this.port = addr.port;
        this.watchdogTimer = setInterval(() => {
          this.runWatchdogTick().catch(() => {});
        }, this.watchdogIntervalMs);
        this.watchdogTimer.unref();
        const tlsInfo = this.getTlsPublicInfo();
        resolve({
          host: this.host,
          port: this.port,
          protocol: this.protocol,
          url: `${this.protocol}://${this.host}:${this.port}`,
          tls_enabled: tlsInfo.tls_enabled,
          ca_fingerprint_sha256: tlsInfo.ca_fingerprint_sha256
        });
      });
    });
  }

  stop() {
    if (this.watchdogTimer) {
      clearInterval(this.watchdogTimer);
      this.watchdogTimer = null;
    }
    for (const client of [...this.sseClients]) {
      try {
        client.res.end();
        if (client.res.socket && !client.res.socket.destroyed) client.res.socket.destroy();
      } catch {
        // ignore
      }
    }
    this.sseClients.clear();
    return new Promise((resolve) => {
      this.server.close(() => resolve());
    });
  }

  requireAuth(
    req,
    res,
    { roles = ["teacher", "admin", "student"], roomId = null, deviceId = null, requireSessionMatch = false } = {}
  ) {
    let authHeader = req.headers.authorization;
    if (!authHeader) {
      const parsed = new URL(req.url, `${this.protocol}://${this.host}:${this.port}`);
      const qToken = parsed.searchParams.get("token");
      if (qToken) authHeader = `Bearer ${qToken}`;
    }
    const check = this.auth.authenticateBearer(authHeader);
    if (!check.ok) {
      this.audit.record({
        roomId: roomId || "ROOM-DEMO-01",
        actorRole: "system",
        actorId: "unauthenticated",
        action: `${req.method} ${req.url.split("?")[0]}`,
        outcome: "denied",
        adapterMode: "CORE_LAN",
        detail: check.error
      });
      sendJson(res, check.status, { error: check.error });
      return null;
    }
    const p = check.principal;
    if (!roles.includes(p.role)) {
      this.audit.record({
        roomId: roomId || p.room_id,
        sessionId: p.session_id || null,
        actorRole: p.role,
        actorId: p.actor_id,
        action: `${req.method} ${req.url.split("?")[0]}`,
        outcome: "denied",
        adapterMode: "CORE_LAN",
        detail: `Vai trò '${p.role}' không đủ quyền thực hiện tác vụ này.`
      });
      sendJson(res, 403, { error: "Không đủ quyền thực hiện tác vụ này (RBAC denied)." });
      return null;
    }
    if (roomId && p.role !== "admin" && !this.auth.isUserAllowedInRoom(p, roomId)) {
      this.audit.record({
        roomId,
        sessionId: p.session_id || null,
        actorRole: p.role,
        actorId: p.actor_id,
        action: `${req.method} ${req.url.split("?")[0]}`,
        outcome: "denied",
        adapterMode: "CORE_LAN",
        detail: `Chặn truy cập chéo/ngoài phạm vi phòng: tài khoản '${p.actor_id}' (token '${p.room_id}'), yêu cầu phòng '${roomId}'.`
      });
      sendJson(res, 403, { error_code: "ROOM_ACCESS_DENIED", error: "Truy cập ngoài phạm vi phòng được cấp quyền (cross-room denied)." });
      return null;
    }
    if (requireSessionMatch && roomId && p.role === "teacher") {
      const room = this.store.getRoom(roomId);
      if (room && p.session_id !== room.session.session_id) {
        this.audit.record({
          roomId,
          sessionId: p.session_id || null,
          actorRole: p.role,
          actorId: p.actor_id,
          action: `${req.method} ${req.url.split("?")[0]}`,
          outcome: "denied",
          adapterMode: "CORE_LAN",
          detail: `Chặn token phiên cũ: token thuộc '${p.session_id}', phiên hiện tại '${room.session.session_id}'.`
        });
        sendJson(res, 403, { error: "Token thuộc phiên học khác/đã kết thúc (session scope mismatch)." });
        return null;
      }
    }
    if (deviceId && p.role === "student" && p.device_id !== deviceId) {
      this.audit.record({
        roomId: roomId || p.room_id,
        actorRole: p.role,
        actorId: p.actor_id,
        action: `${req.method} ${req.url.split("?")[0]}`,
        outcome: "denied",
        adapterMode: "CORE_LAN",
        detail: `Chặn giả mạo thiết bị: token thuộc '${p.device_id}', yêu cầu '${deviceId}'.`
      });
      sendJson(res, 403, { error: "Không được phép thao tác thay thiết bị khác." });
      return null;
    }
    return p;
  }

  m3SessionActive(room, activity) {
    return Boolean(room && activity && room.session.active && room.session.stage !== "ket_thuc"
      && room.session.session_id === activity.session_id);
  }

  requireM3Session(res, room, activity) {
    if (!activity) {
      sendJson(res, 404, { error: "Không tìm thấy hoạt động LAN." });
      return false;
    }
    if (!this.m3SessionActive(room, activity)) {
      sendJson(res, 409, { error_code: "M3_SESSION_INACTIVE", error: "Hoạt động không thuộc tiết học đang diễn ra." });
      return false;
    }
    return true;
  }

  closeM3Session(room, sessionId, actorId, reason) {
    const rid = room.room_id;
    for (const exam of this.exams.exams.values()) {
      if (exam.room_id === rid && exam.session_id === sessionId && exam.status === "active") {
        this.exams.closeExam({ roomId: rid, examId: exam.exam_id, closedBy: actorId, reason });
      }
    }
    const onlineIds = [...room.devices.values()].filter(d => d.status === "online" && !this.auth.isDeviceRevoked(rid, d.device_id)).map(d => d.device_id);
    for (const game of this.games.games.values()) {
      if (game.room_id === rid && game.session_id === sessionId && game.status !== "finished") {
        this.games.finishGame({ roomId: rid, gameId: game.game_id, onlineDeviceIds: onlineIds });
      }
    }
  }

  serveConsoleStatic(req, res, pathname) {
    const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    const safePath = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, "");
    const fullPath = path.join(CONSOLE_DIR, safePath);
    if (!fullPath.startsWith(CONSOLE_DIR) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
      return sendJson(res, 404, { error: "Không tìm thấy tài nguyên." });
    }
    const ext = path.extname(fullPath);
    const content = fs.readFileSync(fullPath);
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Content-Length": content.length,
      "Cache-Control": "no-store"
    });
    res.end(content);
  }

  async handleRequest(req, res) {
    const parsed = new URL(req.url, `${this.protocol}://${this.host}:${this.port}`);
    const pathname = parsed.pathname;

    try {
      if (req.method === "GET" && !pathname.startsWith("/api/")) {
        return this.serveConsoleStatic(req, res, pathname);
      }

      // 1. Health, Auth Mode, TLS & Adapter Descriptor
      if (req.method === "GET" && pathname === "/api/v1/health") {
        const adapterDesc = this.adapter.describe();
        return sendJson(res, 200, {
          ok: true,
          service: "tram-phong-tin-lan-hub",
          version: "0.4.0-m4",
          dataset_kind: this.store.datasetKind,
          bind_host: this.host,
          allowed_lan_cidrs: this.allowedLanCidrs,
          protocol: this.protocol,
          real_auth_enabled: this.realAuthEnabled,
          lan_opt_in_confirmed: this.lanOptInConfirmed,
          real_os_failsafe_verified: this.realOsFailsafeVerified,
          real_os_control_enabled: Boolean(!adapterDesc.simulated && this.realOsFailsafeVerified && adapterDesc.real_os_failsafe_verified),
          durable_storage: Boolean(this.store.storageDir),
          simulated_cloud_only: true,
          real_os_firewall_executed: false,
          modules_active: [
            "M01",
            "M02",
            "M03",
            "M04",
            "M05_EXAM_LAN",
            "M06_LAN_GAMES",
            "M07_INTERNET_OPTIONAL_SIM",
            "M08_MAINTENANCE",
            "M09_MACH_NGOC_SYNC",
            "M10_MULTIROOM_GOVERNANCE"
          ],
          game_modes: Object.keys(GAME_MODES),
          limits: {
            max_package_bytes: this.maxPackageBytes,
            max_submission_bytes: this.maxSubmissionBytes
          },
          tls: this.getTlsPublicInfo(),
          adapter: adapterDesc
        });
      }

      // 1c. Read-only Question Bank Reference Catalog (NEVER duplicates original 002 / A-M1-D1 banks)
      if (req.method === "GET" && pathname === "/api/v1/question-banks") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"] });
        if (!principal) return;
        return sendJson(res, 200, {
          read_only: true,
          dataset_kind: this.store.datasetKind,
          banks: inspectAvailableQuestionBanks({ am1d1Sources: this.am1d1AllowedRoot ? this.am1d1Sources : null, allowedRoot: this.am1d1AllowedRoot })
        });
      }

      if (req.method === "POST" && pathname === "/api/v1/question-banks/inspect-am1d1") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"] });
        if (!principal) return;
        const body = await readJsonBody(req);
        if (!this.am1d1AllowedRoot) {
          return sendJson(res, 403, {
            error_code: "AM1D1_ROOT_NOT_CONFIGURED",
            error: "Chưa cấu hình thư mục nguồn read-only am1d1AllowedRoot trên Hub để kiểm tệp A/M1/D1."
          });
        }
        const inspected = inspectAM1D1SourceFile(body.file_path, {
          expectedKind: body.expected_kind || null,
          allowedRoot: this.am1d1AllowedRoot
        });
        return sendJson(res, inspected.status || (inspected.ok ? 200 : 422), inspected);
      }

      // 1d. Read-only 001 & Mạch Ngọc contract inspections (NEVER modify 001 / 002 / 003 / Mạch Ngọc)
      if (req.method === "GET" && pathname === "/api/v1/contracts/001") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"] });
        if (!principal) return;
        return sendJson(res, 200, this.maintenance.inspect001Contract());
      }

      if (req.method === "GET" && pathname === "/api/v1/contracts/mach-ngoc") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"] });
        if (!principal) return;
        return sendJson(res, 200, this.machNgocSync.inspectMachNgocContract());
      }

      // 1b. Public TLS info & CA cert (never exposes private keys!)
      if (req.method === "GET" && pathname === "/api/v1/tls/info") {
        return sendJson(res, 200, this.getTlsPublicInfo());
      }
      if (req.method === "GET" && pathname === "/api/v1/tls/ca-cert") {
        if (!this.tlsConfig || !this.tlsConfig.caCertPem) {
          return sendJson(res, 404, { error: "TLS nội bộ chưa được bật trên Hub này." });
        }
        const pem = Buffer.from(this.tlsConfig.caCertPem, "utf8");
        res.writeHead(200, {
          "Content-Type": "application/x-pem-file; charset=utf-8",
          "Content-Length": pem.length,
          "Cache-Control": "no-store"
        });
        res.end(pem);
        return;
      }

      // 2a. Real Teacher/Admin scrypt Login (M2)
      if (req.method === "POST" && pathname === "/api/v1/auth/login") {
        const body = await readJsonBody(req);
        const roomId = body.room_id || "ROOM-DEMO-01";
        const room = this.store.getRoom(roomId);
        if (!room) return sendJson(res, 404, { error: "Không tìm thấy phòng." });

        const loginRes = this.auth.authenticateUserLogin({
          username: body.username,
          password: body.password,
          roomId,
          sessionId: room.session.session_id
        });
        if (!loginRes.ok) {
          this.audit.record({
            roomId,
            sessionId: room.session.session_id,
            actorRole: "system",
            actorId: String(body.username || "unknown"),
            action: "auth_login",
            outcome: "denied",
            adapterMode: "CORE_LAN",
            detail: loginRes.error,
            meta: { password: body.password || null }
          });
          return sendJson(res, loginRes.status, { error: loginRes.error, error_code: loginRes.error_code });
        }

        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: loginRes.role,
          actorId: loginRes.actor_id,
          action: "auth_login",
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Đăng nhập giáo viên/quản trị thành công vào phòng ${roomId}.`,
          meta: { token: loginRes.token, password: body.password || null }
        });
        return sendJson(res, 200, {
          role: loginRes.role,
          actor_id: loginRes.actor_id,
          display_name: loginRes.display_name,
          room_id: loginRes.room_id,
          session_id: loginRes.session_id,
          jti: loginRes.jti,
          token: loginRes.token,
          dataset_kind: this.store.datasetKind
        });
      }

      // 2b. Sample bootstrap session — STRICTLY disabled when realAuthEnabled=true, non-loopback, or non-synthetic!
      if (req.method === "POST" && pathname === "/api/v1/auth/teacher-session") {
        const remoteOk = isLoopbackRemoteAddress(req.socket && req.socket.remoteAddress);
        const hostOk = isLoopbackHost(this.host);
        const syntheticOk = this.store.datasetKind === "synthetic";
        const bootstrapAllowed = remoteOk && hostOk && syntheticOk && !this.realAuthEnabled;
        if (!bootstrapAllowed) {
          this.audit.record({
            roomId: "ROOM-DEMO-01",
            actorRole: "system",
            actorId: "bootstrap-guard",
            action: "teacher_session_bootstrap",
            outcome: "denied",
            adapterMode: "CORE_LAN",
            detail: `Chặn bootstrap mẫu (realAuth=${this.realAuthEnabled}, hostOk=${hostOk}, remoteOk=${remoteOk}, syntheticOk=${syntheticOk}).`
          });
          return sendJson(res, 403, {
            error_code: "BOOTSTRAP_DISABLED",
            error: "Bootstrap mẫu bị tắt khi bật xác thực giáo viên thật hoặc ngoài loopback+synthetic. Hãy dùng /api/v1/auth/login."
          });
        }

        const body = await readJsonBody(req);
        const roomId = body.room_id || "ROOM-DEMO-01";
        const room = this.store.getRoom(roomId);
        if (!room) return sendJson(res, 404, { error: "Không tìm thấy phòng." });
        const role = body.role === "admin" ? "admin" : "teacher";
        const actorId = String(body.actor_id || (role === "admin" ? "admin-demo-01" : "gv-demo-01")).slice(0, 48);
        const signed = this.auth.issueStaffToken({
          role,
          actorId,
          roomId,
          sessionId: room.session.session_id
        });
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: role,
          actorId,
          action: "teacher_session_login",
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: "Khởi tạo phiên điều hành cục bộ mẫu (loopback + synthetic).",
          meta: { token: signed.token, password: body.password || null }
        });
        return sendJson(res, 200, {
          role,
          actor_id: actorId,
          room_id: roomId,
          session_id: room.session.session_id,
          jti: signed.payload.jti,
          token: signed.token,
          dataset_kind: this.store.datasetKind
        });
      }

      // 3. Issue one-time pairing / enrollment code for a student device (session-scoped + teacher-approved endpoint_host)
      if (req.method === "POST" && pathname === "/api/v1/auth/enrollment-code") {
        const body = await readJsonBody(req);
        const roomId = body.room_id || "ROOM-DEMO-01";
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const room = this.store.getRoom(roomId);
        if (!room || !room.devices.has(body.device_id)) {
          return sendJson(res, 404, { error: "Không tìm thấy mã máy trong sơ đồ phòng." });
        }
        if (!room.session.active || room.session.stage === "ket_thuc") {
          return sendJson(res, 409, {
            error_code: "SESSION_INACTIVE",
            error: "Phiên tiết học đã kết thúc hoặc chưa hoạt động; không thể cấp mã ghép máy mới."
          });
        }
        let issued;
        try {
          issued = this.auth.issueEnrollmentCode({
            roomId,
            deviceId: body.device_id,
            sessionId: room.session.session_id,
            endpointHost: body.endpoint_host || "127.0.0.1",
            approvedBy: principal.actor_id
          });
        } catch (err) {
          this.audit.record({
            roomId,
            sessionId: principal.session_id,
            actorRole: principal.role,
            actorId: principal.actor_id,
            action: "issue_enrollment_code",
            targets: [body.device_id],
            outcome: "denied",
            adapterMode: "CORE_LAN",
            detail: err.message
          });
          return sendJson(res, err.status || 400, {
            error: err.message,
            ...(err.error_code ? { error_code: err.error_code } : {})
          });
        }
        this.audit.record({
          roomId,
          sessionId: principal.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "issue_enrollment_code",
          targets: [body.device_id],
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Cấp mã ghép máy dùng 1 lần cho ${body.device_id} (session=${room.session.session_id}, endpoint=${issued.endpoint_host}).`,
          meta: { enrollment_code: issued.enrollment_code }
        });
        return sendJson(res, 201, issued);
      }

      // 4. Register / pair student device using one-time enrollment code (strict teacher-approved endpoint + session check)
      if (req.method === "POST" && pathname === "/api/v1/devices/register") {
        const body = await readJsonBody(req);
        const targetRoom = this.store.getRoom(body.room_id);
        const result = this.auth.registerDevice({
          roomId: body.room_id,
          deviceId: body.device_id,
          enrollmentCode: body.enrollment_code,
          currentSessionId: targetRoom ? targetRoom.session.session_id : null,
          sessionActive: targetRoom ? (targetRoom.session.active && targetRoom.session.stage !== "ket_thuc") : false,
          agentVersion: body.agent_version || "0.2.0-m2",
          runtimeMode: body.runtime_mode || "isolated_agent_process",
          endpointHost: body.endpoint_host !== undefined ? body.endpoint_host : null,
          remoteAddress: req.socket && req.socket.remoteAddress
        });
        if (!result.ok) {
          this.audit.record({
            roomId: body.room_id || "ROOM-DEMO-01",
            actorRole: "student",
            actorId: body.device_id || "unknown",
            action: "device_register",
            outcome: "denied",
            adapterMode: "CORE_LAN",
            detail: result.error,
            meta: { enrollment_code: body.enrollment_code }
          });
          return sendJson(res, result.status, {
            error: result.error,
            ...(result.error_code ? { error_code: result.error_code } : {})
          });
        }
        if (result.previous_jti_revoked) {
          this.closeMatchingSseClients({
            jti: result.previous_jti_revoked,
            roomId: result.room_id,
            deviceId: result.device_id,
            reason: "device_re_enrolled"
          });
        }
        this.store.markRegistered(result.room_id, result.device_id, {
          agentVersion: body.agent_version || "0.2.0-m2",
          runtimeMode: body.runtime_mode || "isolated_agent_process",
          endpointHost: result.endpoint_host
        });
        this.audit.record({
          roomId: result.room_id,
          actorRole: "student",
          actorId: result.device_id,
          action: "device_register",
          targets: [result.device_id],
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Ghép máy ${result.device_id} thành công (endpoint=${result.endpoint_host}, cv=${result.credential_version}, mode=${body.runtime_mode || "isolated_agent_process"}).`,
          meta: { device_secret: result.device_secret, token: result.token }
        });
        this.broadcastEvent(result.room_id, "state_changed", { reason: "device_registered", device_id: result.device_id }, { onlyStaff: true });
        return sendJson(res, 201, result);
      }

      // 5. Revoke token or device immediately + close active SSE streams + safe release
      if (req.method === "POST" && pathname === "/api/v1/auth/revoke") {
        const body = await readJsonBody(req);
        const roomId = body.room_id || "ROOM-DEMO-01";
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        if (body.jti) this.auth.revokeToken(body.jti);

        let safetyReleased = [];
        if (body.device_id) {
          this.auth.revokeDevice(roomId, body.device_id);
          const room = this.store.getRoom(roomId);
          if (room) {
            const rel = this.store.releaseSafetyState(room, [body.device_id]);
            safetyReleased = rel.affected;
            if (safetyReleased.length > 0) {
              const adapterTargets = this.resolveAdapterTargets(roomId, safetyReleased);
              await this.adapter.executeAction({ action: "unlock", targets: adapterTargets });
              await this.adapter.executeAction({ action: "stop_share", targets: adapterTargets });
            }
            this.store.markRevoked(roomId, body.device_id);
          }
        }

        const closedStreams = this.closeMatchingSseClients({
          jti: body.jti || null,
          roomId,
          deviceId: body.device_id || null,
          reason: "auth_revoked"
        });

        this.audit.record({
          roomId,
          sessionId: principal.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "auth_revoke",
          targets: body.device_id ? [body.device_id] : [],
          outcome: "allowed",
          adapterMode: this.adapter.describe().mode,
          detail: `Thu hồi quyền ${body.device_id || body.jti || "phiên"} (đóng ${closedStreams} luồng SSE, mở khóa/dừng chia sẻ ${safetyReleased.length} máy).`
        });
        this.broadcastEvent(roomId, "state_changed", { reason: "auth_revoke" }, { onlyStaff: true });
        return sendJson(res, 200, { ok: true, revoked: true, closed_sse_streams: closedStreams, safety_released: safetyReleased });
      }

      // 5a. Multi-room list (scoped strictly to principal's allowed rooms)
      if (req.method === "GET" && pathname === "/api/v1/rooms") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"] });
        if (!principal) return;
        const allowed = this.auth.getAllowedRoomsForPrincipal(principal);
        return sendJson(res, 200, { rooms: this.store.listRooms(allowed) });
      }

      // 5b. Admin Multi-Room Governance, Per-Room RBAC & Durable Backup/Restore/Rollback (Module 10)
      if (req.method === "GET" && pathname === "/api/v1/admin/overview") {
        const principal = this.requireAuth(req, res, { roles: ["admin"] });
        if (!principal) return;
        const rooms = [...this.store.rooms.values()].map((r) =>
          this.maintenance.buildRoomHealthSummary(r, { exams: this.exams, games: this.games })
        );
        return sendJson(res, 200, {
          actor_id: principal.actor_id,
          total_rooms: rooms.length,
          rooms
        });
      }

      if (req.method === "POST" && pathname === "/api/v1/admin/rooms") {
        const principal = this.requireAuth(req, res, { roles: ["admin"] });
        if (!principal) return;
        const body = await readJsonBody(req);
        const created = this.store.registerRoom({
          roomId: body.room_id,
          name: body.name,
          capacity: body.capacity || 40,
          performanceMode: body.performance_mode || "balanced"
        });
        this.audit.record({
          roomId: created.room_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "admin:create_room",
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Tạo phòng mới '${created.room_id}' (${created.layout.capacity} máy, mode=${created.performance_mode}).`
        });
        return sendJson(res, 201, {
          room_id: created.room_id,
          name: created.name,
          capacity: created.layout.capacity,
          performance_mode: created.performance_mode,
          session_id: created.session.session_id
        });
      }

      const adminRoomMatch = /^\/api\/v1\/admin\/rooms\/([^/]+)$/.exec(pathname);
      if (req.method === "PATCH" && adminRoomMatch) {
        const principal = this.requireAuth(req, res, { roles: ["admin"] });
        if (!principal) return;
        const targetRoomId = decodeURIComponent(adminRoomMatch[1]);
        const body = await readJsonBody(req);
        const updated = this.store.updateRoomConfig(targetRoomId, {
          name: body.name,
          performanceMode: body.performance_mode
        });
        this.audit.record({
          roomId: updated.room_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "admin:update_room",
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Cập nhật phòng '${updated.room_id}' (name='${updated.name}', mode=${updated.performance_mode}).`
        });
        return sendJson(res, 200, {
          room_id: updated.room_id,
          name: updated.name,
          capacity: updated.layout.capacity,
          performance_mode: updated.performance_mode
        });
      }

      if (req.method === "GET" && pathname === "/api/v1/admin/users") {
        const principal = this.requireAuth(req, res, { roles: ["admin"] });
        if (!principal) return;
        return sendJson(res, 200, { users: this.auth.listUsers() });
      }

      const adminUserRoomsMatch = /^\/api\/v1\/admin\/users\/([^/]+)\/rooms$/.exec(pathname);
      if (req.method === "PATCH" && adminUserRoomsMatch) {
        const principal = this.requireAuth(req, res, { roles: ["admin"] });
        if (!principal) return;
        const uname = decodeURIComponent(adminUserRoomsMatch[1]);
        const body = await readJsonBody(req);
        const resUpd = this.auth.updateUserRooms(uname, body.allowed_rooms);
        if (!resUpd.ok) return sendJson(res, resUpd.status, { error: resUpd.error, error_code: resUpd.error_code });
        this.audit.record({
          roomId: "ROOM-DEMO-01",
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "admin:update_user_rooms",
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Cập nhật phân quyền phòng cho '${uname}': [${resUpd.user.allowed_rooms.join(", ")}].`
        });
        return sendJson(res, 200, resUpd.user);
      }

      if (req.method === "GET" && pathname === "/api/v1/admin/backups") {
        const principal = this.requireAuth(req, res, { roles: ["admin"] });
        if (!principal) return;
        return sendJson(res, 200, {
          backups: this.backups.listBackups(),
          last_rollback_id: this.backups.lastRollbackId
        });
      }

      if (req.method === "POST" && pathname === "/api/v1/admin/backups") {
        const principal = this.requireAuth(req, res, { roles: ["admin"] });
        if (!principal) return;
        const body = await readJsonBody(req);
        const bkp = this.backups.createBackup({
          label: body.label || "Sao lưu quản trị M4",
          createdBy: principal.actor_id,
          components: {
            store: this.store,
            auth: this.auth,
            maintenance: this.maintenance,
            exams: this.exams,
            games: this.games,
            internetPolicy: this.internetPolicy,
            machNgocSync: this.machNgocSync
          }
        });
        this.audit.record({
          roomId: "ROOM-DEMO-01",
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "admin:backup_create",
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Tạo bản sao lưu '${bkp.backup_id}' SHA=${bkp.checksum_sha256.slice(0, 12)} (secrets_excluded=true).`
        });
        return sendJson(res, 201, bkp);
      }

      if (req.method === "POST" && pathname === "/api/v1/admin/backups/preview") {
        const principal = this.requireAuth(req, res, { roles: ["admin"] });
        if (!principal) return;
        const body = await readJsonBody(req);
        const prev = this.backups.previewRestore({
          backupId: body.backup_id || null,
          backupData: body.backup_data || null,
          actorId: principal.actor_id,
          simulateApplyFailure: body.simulate_apply_failure === true,
          components: {
            store: this.store,
            auth: this.auth,
            maintenance: this.maintenance,
            exams: this.exams,
            games: this.games,
            internetPolicy: this.internetPolicy,
            machNgocSync: this.machNgocSync
          }
        });
        return sendJson(res, prev.status, prev);
      }

      const bkpPreviewMatch = /^\/api\/v1\/admin\/backups\/([^/]+)\/preview$/.exec(pathname);
      if (req.method === "POST" && bkpPreviewMatch) {
        const principal = this.requireAuth(req, res, { roles: ["admin"] });
        if (!principal) return;
        const backupId = decodeURIComponent(bkpPreviewMatch[1]);
        const body = await readJsonBody(req);
        const prev = this.backups.previewRestore({
          backupId,
          actorId: principal.actor_id,
          simulateApplyFailure: body.simulate_apply_failure === true,
          components: {
            store: this.store,
            auth: this.auth,
            maintenance: this.maintenance,
            exams: this.exams,
            games: this.games,
            internetPolicy: this.internetPolicy,
            machNgocSync: this.machNgocSync
          }
        });
        return sendJson(res, prev.status, prev);
      }

      if (req.method === "POST" && pathname === "/api/v1/admin/backups/restore") {
        const principal = this.requireAuth(req, res, { roles: ["admin"] });
        if (!principal) return;
        const body = await readJsonBody(req);
        const resRestore = this.backups.restoreBackup({
          backupId: body.backup_id || null,
          backupData: body.backup_data || null,
          confirm: body.confirm === true,
          expectedChecksum: body.expected_checksum || null,
          previewToken: body.preview_token || null,
          actorId: principal.actor_id,
          simulateApplyFailure: body.simulate_apply_failure === true,
          components: {
            store: this.store,
            auth: this.auth,
            maintenance: this.maintenance,
            exams: this.exams,
            games: this.games,
            internetPolicy: this.internetPolicy,
            machNgocSync: this.machNgocSync
          }
        });
        this.audit.record({
          roomId: "ROOM-DEMO-01",
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "admin:backup_restore",
          outcome: resRestore.ok ? "allowed" : "denied",
          adapterMode: "CORE_LAN",
          detail: resRestore.ok
            ? `Khôi phục '${resRestore.restored_backup_id}' thành công (điểm rollback '${resRestore.rollback_backup_id}').`
            : `Khôi phục thất bại/từ chối (${resRestore.error_code}): ${resRestore.error}`
        });
        return sendJson(res, resRestore.status, resRestore);
      }

      const bkpRestoreMatch = /^\/api\/v1\/admin\/backups\/([^/]+)\/restore$/.exec(pathname);
      if (req.method === "POST" && bkpRestoreMatch) {
        const principal = this.requireAuth(req, res, { roles: ["admin"] });
        if (!principal) return;
        const backupId = decodeURIComponent(bkpRestoreMatch[1]);
        const body = await readJsonBody(req);
        const resRestore = this.backups.restoreBackup({
          backupId,
          confirm: body.confirm === true,
          expectedChecksum: body.expected_checksum || null,
          previewToken: body.preview_token || null,
          actorId: principal.actor_id,
          simulateApplyFailure: body.simulate_apply_failure === true,
          components: {
            store: this.store,
            auth: this.auth,
            maintenance: this.maintenance,
            exams: this.exams,
            games: this.games,
            internetPolicy: this.internetPolicy,
            machNgocSync: this.machNgocSync
          }
        });
        this.audit.record({
          roomId: "ROOM-DEMO-01",
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "admin:backup_restore",
          outcome: resRestore.ok ? "allowed" : "denied",
          adapterMode: "CORE_LAN",
          detail: resRestore.ok
            ? `Khôi phục '${backupId}' thành công (rollback='${resRestore.rollback_backup_id}').`
            : `Khôi phục '${backupId}' thất bại/từ chối (${resRestore.error_code}).`
        });
        return sendJson(res, resRestore.status, resRestore);
      }

      if (req.method === "POST" && pathname === "/api/v1/admin/backups/rollback") {
        const principal = this.requireAuth(req, res, { roles: ["admin"] });
        if (!principal) return;
        const body = await readJsonBody(req);
        const rb = this.backups.rollbackToSnapshot({
          rollbackBackupId: body.rollback_backup_id || null,
          confirm: body.confirm === true,
          expectedChecksum: body.expected_checksum || null,
          previewToken: body.preview_token || null,
          actorId: principal.actor_id,
          components: {
            store: this.store,
            auth: this.auth,
            maintenance: this.maintenance,
            exams: this.exams,
            games: this.games,
            internetPolicy: this.internetPolicy,
            machNgocSync: this.machNgocSync
          }
        });
        return sendJson(res, rb.status, rb);
      }

      // Room-scoped routes: /api/v1/rooms/:roomId/...
      const roomMatch = /^\/api\/v1\/rooms\/([^/]+)(\/.*)?$/.exec(pathname);
      if (!roomMatch) {
        return sendJson(res, 404, { error: "Endpoint không tồn tại." });
      }
      const roomId = decodeURIComponent(roomMatch[1]);
      const subPath = roomMatch[2] || "";
      const room = this.store.getRoom(roomId);
      if (!room) return sendJson(res, 404, { error: `Không tìm thấy phòng '${roomId}'.` });

      // 5b. Room Network Config (explicit teacher LAN opt-in confirmation record)
      if (req.method === "GET" && subPath === "/network-config") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        let saved = null;
        if (this.networkConfigPath && fs.existsSync(this.networkConfigPath)) {
          try {
            saved = JSON.parse(stripUtf8Bom(fs.readFileSync(this.networkConfigPath, "utf8")));
          } catch {
            saved = null;
          }
        }
        return sendJson(res, 200, {
          active_bind_host: this.host,
          allowed_lan_cidrs: this.allowedLanCidrs,
          protocol: this.protocol,
          tls_enabled: Boolean(this.tlsConfig),
          real_auth_enabled: this.realAuthEnabled,
          lan_opt_in_confirmed: this.lanOptInConfirmed,
          saved_config: saved
        });
      }

      if (req.method === "POST" && subPath === "/network-config") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        const desiredHost = String(body.bind_host || "127.0.0.1").trim();
        const confirmed = Boolean(body.lan_opt_in_confirmed);
        if (!isLoopbackHost(desiredHost) && !isPrivateRfc1918Host(desiredHost)) {
          return sendJson(res, 400, {
            error_code: "WAN_BIND_FORBIDDEN",
            error: `Từ chối địa chỉ '${desiredHost}'. Chỉ cho phép 127.0.0.1 hoặc IP mạng LAN nội bộ (RFC1918). Không mở ra WAN/Internet.`
          });
        }
        if (isPrivateRfc1918Host(desiredHost) && (!confirmed || !this.tlsConfig || !this.realAuthEnabled)) {
          return sendJson(res, 409, {
            error_code: "LAN_PREREQUISITES_NOT_MET",
            error: "Bật LAN yêu cầu đồng thời: TLS nội bộ + xác thực GV thật + xác nhận lan_opt_in_confirmed=true từ giáo viên."
          });
        }
        let nextCidrs = isPrivateRfc1918Host(desiredHost) ? [defaultAllowedLanCidrForHost(desiredHost)] : null;
        if (Array.isArray(body.allowed_lan_cidrs) && body.allowed_lan_cidrs.length > 0) {
          nextCidrs = [];
          for (const c of body.allowed_lan_cidrs) {
            const parsedCidr = parseRfc1918Cidr(c);
            if (!parsedCidr) {
              return sendJson(res, 400, {
                error_code: "INVALID_LAN_CIDR",
                error: `Dải CIDR '${c}' không hợp lệ hoặc nằm ngoài RFC1918 (/16../30).`
              });
            }
            nextCidrs.push(parsedCidr.cidr);
          }
        }
        const cfg = {
          room_id: roomId,
          bind_host: desiredHost,
          allowed_lan_cidrs: nextCidrs,
          lan_opt_in_confirmed: confirmed,
          confirmed_by: principal.actor_id,
          confirmed_at: new Date().toISOString(),
          requires_restart: desiredHost !== this.host
        };
        if (this.networkConfigPath) {
          writeFileDurableSync(this.networkConfigPath, JSON.stringify(cfg, null, 2));
        }
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "network_config_update",
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Cấu hình mạng phòng: bind_host=${desiredHost}, lan_opt_in_confirmed=${confirmed}, cidrs=${(nextCidrs || []).join(",") || "loopback"}.`
        });
        return sendJson(res, 200, cfg);
      }

      // 6. Live room state snapshot
      if (req.method === "GET" && subPath === "/state") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const snapshot = this.store.getRoomSnapshot(roomId, this.adapter.describe(), this.audit.recent(30, roomId));
        snapshot.tls = this.getTlsPublicInfo();
        snapshot.real_auth_enabled = this.realAuthEnabled;
        snapshot.real_os_failsafe_verified = this.realOsFailsafeVerified;
        snapshot.allowed_lan_cidrs = this.allowedLanCidrs;
        snapshot.limits = { max_package_bytes: this.maxPackageBytes, max_submission_bytes: this.maxSubmissionBytes };
        return sendJson(res, 200, snapshot);
      }

      // 7. SSE realtime stream (Teacher Console & Student Agents)
      if (req.method === "GET" && subPath === "/events") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin", "student"], roomId, requireSessionMatch: true });
        if (!principal) return;
        res.writeHead(200, {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive"
        });
        res.write(`event: connected\ndata: ${JSON.stringify({ room_id: roomId, role: principal.role, actor_id: principal.actor_id, session_id: room.session.session_id })}\n\n`);
        const client = {
          req,
          res,
          roomId,
          role: principal.role,
          deviceId: principal.device_id || null,
          jti: principal.jti,
          sessionId: principal.session_id || null
        };
        this.sseClients.add(client);
        req.on("close", () => {
          this.sseClients.delete(client);
        });
        return;
      }

      // 8. Advance/set Dòng tiết học stage
      if (req.method === "POST" && subPath === "/session/stage") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        const result = this.store.setLessonStage(roomId, body.stage);
        if (!result.ok) return sendJson(res, 400, { error: result.error });

        if (body.stage === "ket_thuc") {
          this.closeM3Session(room, room.session.session_id, principal.actor_id, "session_ended");
          this.auth.invalidateEnrollmentCodesForRoom(roomId, {
            sessionId: room.session.session_id,
            reason: "session_ended"
          });
        }

        if (result.failsafeUnlocked.length > 0 || result.stoppedShare) {
          const releaseTargets = result.failsafeUnlocked.length > 0
            ? result.failsafeUnlocked
            : [...room.devices.values()].filter((d) => d.status === "online").map((d) => d.device_id);
          const adapterTargets = this.resolveAdapterTargets(roomId, releaseTargets);
          await this.adapter.executeAction({
            action: "unlock",
            targets: adapterTargets,
            params: { reason: "session_ended_failsafe" }
          });
          await this.adapter.executeAction({
            action: "stop_share",
            targets: adapterTargets,
            params: { reason: "session_ended_failsafe" }
          });
          for (const devId of releaseTargets) {
            const dev = room.devices.get(devId);
            this.broadcastEvent(
              roomId,
              "command",
              {
                command_id: randomId("cmd"),
                action: "unlock",
                state_version: dev ? dev.desired_state_version : 0,
                reason: "session_ended_failsafe",
                adapter_mode: this.adapter.describe().mode,
                simulated: this.adapter.describe().simulated
              },
              { onlyDeviceIds: [devId] }
            );
          }
          this.broadcastEvent(roomId, "screenshare_stopped", { reason: "session_ended" });
          this.broadcastEvent(roomId, "session_ended", { session_id: room.session.session_id });
          this.audit.record({
            roomId,
            sessionId: room.session.session_id,
            actorRole: "system",
            actorId: "session_failsafe",
            action: "failsafe_release_session_end",
            targets: releaseTargets,
            outcome: "failsafe_triggered",
            adapterMode: this.adapter.describe().mode,
            detail: `Tự động mở khóa, bỏ focus & dừng chia sẻ cho ${releaseTargets.length} máy khi kết thúc tiết học.`
          });
        }
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "lesson_stage_change",
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Chuyển Dòng tiết học sang chặng '${body.stage}'.`
        });
        this.broadcastEvent(roomId, "state_changed", { reason: "lesson_stage", stage: body.stage }, { onlyStaff: true });
        return sendJson(res, 200, result);
      }

      // 8b. Switch / start a brand-new lesson session
      if (req.method === "POST" && subPath === "/session/new") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        const switched = this.store.startNewSession(roomId, {
          className: body.class_name,
          lessonTitle: body.lesson_title,
          teacherId: principal.actor_id
        });
        if (!switched.ok) return sendJson(res, 400, { error: switched.error });

        this.closeM3Session(room, switched.previous_session_id, principal.actor_id, "session_switched");
        // Immediately invalidate all unused enrollment codes from the previous session!
        this.auth.invalidateEnrollmentCodesForRoom(roomId, {
          sessionId: switched.previous_session_id,
          reason: "session_switched"
        });

        const releaseTargets = switched.failsafeUnlocked.length > 0
          ? switched.failsafeUnlocked
          : [...room.devices.values()].filter((d) => d.status === "online").map((d) => d.device_id);

        if (releaseTargets.length > 0) {
          const adapterTargets = this.resolveAdapterTargets(roomId, releaseTargets);
          await this.adapter.executeAction({ action: "unlock", targets: adapterTargets, params: { reason: "session_switched" } });
          await this.adapter.executeAction({ action: "stop_share", targets: adapterTargets, params: { reason: "session_switched" } });
          for (const devId of releaseTargets) {
            const dev = room.devices.get(devId);
            this.broadcastEvent(
              roomId,
              "command",
              {
                command_id: randomId("cmd"),
                action: "unlock",
                state_version: dev ? dev.desired_state_version : 0,
                reason: "session_switched",
                adapter_mode: this.adapter.describe().mode,
                simulated: this.adapter.describe().simulated
              },
              { onlyDeviceIds: [devId] }
            );
          }
        }
        this.broadcastEvent(roomId, "screenshare_stopped", { reason: "session_switched" });
        this.broadcastEvent(roomId, "session_switched", {
          previous_session_id: switched.previous_session_id,
          new_session_id: switched.session.session_id
        });

        this.closeMatchingSseClients({
          roomId,
          oldSessionId: switched.previous_session_id,
          reason: "session_switched"
        });

        const newSigned = this.auth.issueStaffToken({
          role: principal.role,
          actorId: principal.actor_id,
          roomId,
          sessionId: switched.session.session_id
        });

        this.audit.record({
          roomId,
          sessionId: switched.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "session_switched",
          targets: releaseTargets,
          outcome: "allowed",
          adapterMode: this.adapter.describe().mode,
          detail: `Chuyển phiên ${switched.previous_session_id} -> ${switched.session.session_id}, tự động mở khóa/bỏ focus/dừng chia sẻ ${releaseTargets.length} máy & vô hiệu hóa mã ghép phiên cũ.`,
          meta: { token: newSigned.token }
        });

        return sendJson(res, 200, {
          ...switched,
          token: newSigned.token,
          jti: newSigned.payload.jti
        });
      }

      // 9. Student device heartbeat
      const hbMatch = /^\/devices\/([^/]+)\/heartbeat$/.exec(subPath);
      if (req.method === "POST" && hbMatch) {
        const deviceId = decodeURIComponent(hbMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["student"], roomId, deviceId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const rec = this.store.recordHeartbeat(roomId, deviceId, body);
        if (!rec) return sendJson(res, 404, { error: "Thiết bị không tồn tại." });
        const { dev, staleStateIgnored } = rec;
        return sendJson(res, 200, {
          ok: true,
          server_time: new Date().toISOString(),
          session_id: room.session.session_id,
          session_active: room.session.active,
          session_stage: room.session.stage,
          desired_state: { ...dev.desired_state },
          desired_state_version: dev.desired_state_version,
          applied_state_version: dev.applied_state_version,
          sync_status: dev.sync_status,
          stale_state_ignored: staleStateIgnored,
          screenshare: room.screenshare.active && room.screenshare.targets.includes(deviceId)
            ? { active: true, banner_text: room.screenshare.banner_text, mode: room.screenshare.mode }
            : { active: false }
        });
      }

      // 9b. Explicit Command ACK from StudentAgent
      const cmdAckMatch = /^\/commands\/([^/]+)\/ack$/.exec(subPath);
      if (req.method === "POST" && cmdAckMatch) {
        const commandId = decodeURIComponent(cmdAckMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["student"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const ackRes = this.store.recordCommandAck(roomId, commandId, principal.device_id, {
          stateVersion: body.state_version,
          applied: body.applied !== false,
          reportedState: body.reported_state || {}
        });
        if (!ackRes.ok) return sendJson(res, ackRes.status, { error: ackRes.error });
        this.broadcastEvent(roomId, "state_changed", { reason: "command_ack", command_id: commandId, device_id: principal.device_id }, { onlyStaff: true });
        return sendJson(res, 200, ackRes.ack);
      }

      // 10. Step-1 confirmation for bulk lock / power_shutdown / overwrite
      if (req.method === "POST" && subPath === "/commands/confirm") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        const osGate = this.checkRealOsControlGate(body.action);
        if (!osGate.allowed) {
          this.audit.record({
            roomId,
            sessionId: room.session.session_id,
            actorRole: principal.role,
            actorId: principal.actor_id,
            action: `command_confirm:${body.action}`,
            outcome: "denied",
            adapterMode: this.adapter.describe().mode,
            detail: osGate.error
          });
          return sendJson(res, osGate.status, {
            ok: false,
            error_code: osGate.error_code,
            error: osGate.error,
            real_os_control: false,
            real_os_failsafe_verified: false
          });
        }
        const isSafeRelease = SAFE_RELEASE_COMMAND_ACTIONS.has(body.action);
        const guard = this.guardControlTargets({ room, targetScope: body.target_scope, isSafeRelease });
        if (!guard.ok) {
          this.audit.record({
            roomId,
            sessionId: room.session.session_id,
            actorRole: principal.role,
            actorId: principal.actor_id,
            action: `command_confirm:${body.action}`,
            targets: guard.revoked_devices || [],
            outcome: "denied",
            adapterMode: this.adapter.describe().mode,
            detail: guard.error
          });
          return sendJson(res, guard.status, {
            error: guard.error,
            error_code: guard.error_code,
            ...(guard.revoked_devices ? { revoked_devices: guard.revoked_devices } : {})
          });
        }

        const targets = guard.targets;
        const targetKey = makeTargetKey(body.target_scope);
        const warning = body.action === "power_shutdown"
          ? `CẢNH BÁO GIỮ BÀI: Bạn sắp tắt ${targets.length} máy. Hãy đảm bảo học sinh đã lưu/nộp bài trước khi xác nhận.`
          : `Xác nhận thao tác hàng loạt '${body.action}' lên ${targets.length} máy trong ${room.name}.`;
        const conf = this.auth.createConfirmation({
          actorId: principal.actor_id,
          roomId,
          action: body.action,
          targetKey,
          warningMessage: warning
        });
        return sendJson(res, 201, {
          ...conf,
          target_count: targets.length,
          ...(guard.skippedRevoked.length > 0 ? { skipped_revoked: guard.skippedRevoked } : {})
        });
      }

      // 11. Dispatch targeted classroom command (single / group / all)
      if (req.method === "POST" && subPath === "/commands") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        const action = body.action;
        const osGate = this.checkRealOsControlGate(action);
        if (!osGate.allowed) {
          this.audit.record({
            roomId,
            sessionId: room.session.session_id,
            actorRole: principal.role,
            actorId: principal.actor_id,
            action: `command:${action}`,
            outcome: "denied",
            adapterMode: this.adapter.describe().mode,
            detail: osGate.error
          });
          return sendJson(res, osGate.status, {
            ok: false,
            error_code: osGate.error_code,
            error: osGate.error,
            real_os_control: false,
            real_os_failsafe_verified: false
          });
        }
        const isSafeRelease = SAFE_RELEASE_COMMAND_ACTIONS.has(action);
        const guard = this.guardControlTargets({ room, targetScope: body.target_scope, isSafeRelease });
        if (!guard.ok) {
          this.audit.record({
            roomId,
            sessionId: room.session.session_id,
            actorRole: principal.role,
            actorId: principal.actor_id,
            action: `command:${action}`,
            targets: guard.revoked_devices || [],
            outcome: "denied",
            adapterMode: this.adapter.describe().mode,
            detail: guard.error
          });
          return sendJson(res, guard.status, {
            error: guard.error,
            error_code: guard.error_code,
            ...(guard.revoked_devices ? { revoked_devices: guard.revoked_devices } : {})
          });
        }
        const targets = guard.targets;

        const targetKey = makeTargetKey(body.target_scope);
        const needsTwoStepConfirm =
          action === "power_shutdown" ||
          (action === "lock" && (body.target_scope.mode === "all" || targets.length >= 2));

        if (needsTwoStepConfirm) {
          const confCheck = this.auth.consumeConfirmation({
            confirmationToken: body.confirmation_token,
            actorId: principal.actor_id,
            roomId,
            action,
            targetKey
          });
          if (!confCheck.ok) {
            this.audit.record({
              roomId,
              sessionId: room.session.session_id,
              actorRole: principal.role,
              actorId: principal.actor_id,
              action: `command:${action}`,
              targets: targets.map((d) => d.device_id),
              outcome: "denied",
              adapterMode: this.adapter.describe().mode,
              detail: confCheck.error
            });
            return sendJson(res, 428, {
              error: confCheck.error,
              requires_confirmation: true,
              target_count: targets.length
            });
          }
        }

        const adapterRes = await this.adapter.executeAction({
          action,
          targets: this.resolveAdapterTargets(roomId, targets),
          params: body.params || {}
        });

        const commandId = randomId("cmd");
        const targetIds = targets.map((d) => d.device_id);
        const stateVersions = {};

        for (const dev of targets) {
          const ver = this.store.applyDesiredMutation(dev, (desired) => {
            if (action === "lock") desired.lock_state = "locked_screen";
            if (action === "unlock") {
              desired.lock_state = "unlocked";
              desired.focus_mode = false;
            }
            if (action === "focus_on") {
              desired.focus_mode = true;
              desired.lock_state = "focus_mode";
            }
            if (action === "focus_off") {
              desired.focus_mode = false;
              if (desired.lock_state === "focus_mode") desired.lock_state = "unlocked";
            }
            if (action === "notice") desired.last_notice = String((body.params && body.params.message) || "").slice(0, 240);
            if (action === "open_allowed_app") desired.active_app = String((body.params && body.params.app_id) || "scratch-offline");
          });
          stateVersions[dev.device_id] = ver;

          this.broadcastEvent(
            roomId,
            "command",
            {
              command_id: commandId,
              action,
              state_version: ver,
              params: body.params || {},
              targets: [dev.device_id],
              adapter_mode: adapterRes.mode,
              simulated: adapterRes.simulated,
              issued_at: new Date().toISOString()
            },
            { onlyDeviceIds: [dev.device_id] }
          );
        }

        this.broadcastEvent(roomId, "state_changed", { reason: "command", action, targets: targetIds }, { onlyStaff: true });

        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: `command:${action}`,
          targets: targetIds,
          outcome: adapterRes.ok ? "allowed" : "failed",
          adapterMode: adapterRes.mode,
          detail: `Gửi lệnh '${action}' tới ${targetIds.length} máy (${targetKey})${guard.skippedRevoked.length ? `; bỏ qua máy revoked: ${guard.skippedRevoked.join(",")}` : ""}.`
        });

        return sendJson(res, 200, {
          ok: adapterRes.ok,
          command_id: commandId,
          action,
          targets: targetIds,
          skipped_revoked: guard.skippedRevoked,
          state_versions: stateVersions,
          adapter_mode: adapterRes.mode,
          simulated: adapterRes.simulated,
          real_os_control: Boolean(adapterRes.real_os_control),
          real_os_failsafe_verified: this.realOsFailsafeVerified,
          adapter_results: adapterRes.results
        });
      }

      // 12. Transparent screen-share start & immediate stop
      if (req.method === "POST" && subPath === "/screenshare/start") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        const mode = body.mode || "broadcast_teacher";
        const shareAction = mode === "support_view_timed" ? "request_support_view" : "start_broadcast";
        const osGate = this.checkRealOsControlGate(shareAction);
        if (!osGate.allowed) {
          this.audit.record({
            roomId,
            sessionId: room.session.session_id,
            actorRole: principal.role,
            actorId: principal.actor_id,
            action: `screenshare:${mode}`,
            outcome: "denied",
            adapterMode: this.adapter.describe().mode,
            detail: osGate.error
          });
          return sendJson(res, osGate.status, {
            ok: false,
            error_code: osGate.error_code,
            error: osGate.error,
            real_os_control: false,
            real_os_failsafe_verified: false
          });
        }
        const guard = this.guardControlTargets({
          room,
          targetScope: body.target_scope || { mode: "all" },
          isSafeRelease: false
        });
        if (!guard.ok) {
          this.audit.record({
            roomId,
            sessionId: room.session.session_id,
            actorRole: principal.role,
            actorId: principal.actor_id,
            action: `screenshare:${mode}`,
            targets: guard.revoked_devices || [],
            outcome: "denied",
            adapterMode: this.adapter.describe().mode,
            detail: guard.error
          });
          return sendJson(res, guard.status, {
            error: guard.error,
            error_code: guard.error_code,
            ...(guard.revoked_devices ? { revoked_devices: guard.revoked_devices } : {})
          });
        }
        const targets = guard.targets;

        const ttlSec = Math.min(Math.max(Number(body.ttl_sec) || 300, 15), 1800);
        const now = Date.now();
        const bannerText = mode === "support_view_timed"
          ? `MINH BẠCH: Giáo viên đang xem hỗ trợ màn hình (giới hạn ${ttlSec}s · không ghi hình).`
          : `MINH BẠCH: Đang trình chiếu lớp học từ ${body.source_device_id || "Máy Giáo viên"} (${this.adapter.describe().mode}).`;

        const targetIds = targets.map((d) => d.device_id);
        room.screenshare = {
          active: true,
          mode,
          source_device_id: body.source_device_id || "TEACHER",
          targets: targetIds,
          banner_text: bannerText,
          started_at: new Date(now).toISOString(),
          expires_at: new Date(now + ttlSec * 1000).toISOString()
        };
        for (const dev of targets) {
          this.store.applyDesiredMutation(dev, (d) => {
            d.screen_share_state = mode === "support_view_timed" ? "viewing_by_teacher" : "receiving_broadcast";
            d.screen_share_banner = bannerText;
          });
        }
        const adapterRes = await this.adapter.executeAction({
          action: shareAction,
          targets: this.resolveAdapterTargets(roomId, targetIds),
          params: { mode, notice: bannerText }
        });
        this.broadcastEvent(roomId, "screenshare_started", room.screenshare, { onlyDeviceIds: targetIds });
        this.broadcastEvent(roomId, "state_changed", { reason: "screenshare_started" }, { onlyStaff: true });
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: `screenshare:${mode}`,
          targets: targetIds,
          outcome: "allowed",
          adapterMode: adapterRes.mode,
          detail: `Bắt đầu chia sẻ minh bạch (${mode}, TTL ${ttlSec}s, không ghi hình).`
        });
        return sendJson(res, 200, {
          ok: true,
          screenshare: room.screenshare,
          skipped_revoked: guard.skippedRevoked,
          adapter_mode: adapterRes.mode,
          simulated: adapterRes.simulated,
          real_os_control: Boolean(adapterRes.real_os_control),
          real_os_failsafe_verified: this.realOsFailsafeVerified
        });
      }

      if (req.method === "POST" && subPath === "/screenshare/stop") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const prevTargets = [...room.screenshare.targets];
        room.screenshare = {
          active: false,
          mode: null,
          source_device_id: null,
          targets: [],
          banner_text: null,
          started_at: null,
          expires_at: null
        };
        for (const dev of room.devices.values()) {
          if (dev.desired_state.screen_share_state !== "idle" || dev.desired_state.screen_share_banner) {
            this.store.applyDesiredMutation(dev, (d) => {
              d.screen_share_state = "idle";
              d.screen_share_banner = null;
            });
          }
        }
        const adapterRes = await this.adapter.executeAction({
          action: "stop_share",
          targets: this.resolveAdapterTargets(roomId, prevTargets)
        });
        this.broadcastEvent(roomId, "screenshare_stopped", { stopped_by: principal.actor_id });
        this.broadcastEvent(roomId, "state_changed", { reason: "screenshare_stopped" }, { onlyStaff: true });
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "screenshare:stop",
          targets: prevTargets,
          outcome: "allowed",
          adapterMode: adapterRes.mode,
          detail: "Dừng chia sẻ màn hình tức thì."
        });
        return sendJson(res, 200, { ok: true, screenshare: room.screenshare });
      }

      // 13a. Distribute material package via RAW BINARY stream (M2 — zero base64 overhead, supports large .sb3/.json)
      if (req.method === "POST" && subPath === "/packages/binary") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const rawBuf = await readRawBody(req, this.maxPackageBytes);
        let targetScope = { mode: "all" };
        if (req.headers["x-target-scope-json"]) {
          try {
            targetScope = JSON.parse(String(req.headers["x-target-scope-json"]));
          } catch {
            return sendJson(res, 400, { error: "Header x-target-scope-json không phải JSON hợp lệ." });
          }
        }
        const filename = decodeURIComponent(String(req.headers["x-filename"] || "hoc-lieu.sb3"));
        const title = decodeURIComponent(String(req.headers["x-title"] || filename));
        const format = String(req.headers["x-format"] || (filename.endsWith(".sb3") ? "sb3" : "json"));
        const checksumSha256 = req.headers["x-checksum-sha256"] ? String(req.headers["x-checksum-sha256"]) : null;

        const created = this.store.createPackage(roomId, {
          title,
          format,
          filename,
          contentBuffer: rawBuf,
          checksumSha256,
          targetScope,
          maxBytes: this.maxPackageBytes
        });
        if (!created.ok) return sendJson(res, created.status, { error: created.error, error_code: created.error_code });

        const pkg = created.pkg;
        const downloadUrl = `/api/v1/rooms/${encodeURIComponent(roomId)}/packages/${encodeURIComponent(pkg.package_id)}/download`;
        this.broadcastEvent(
          roomId,
          "package_distributed",
          {
            package_id: pkg.package_id,
            session_id: pkg.session_id,
            title: pkg.title,
            format: pkg.format,
            filename: pkg.filename,
            size_bytes: pkg.size_bytes,
            checksum_sha256: pkg.checksum_sha256,
            download_url: downloadUrl,
            created_at: pkg.created_at
          },
          { onlyDeviceIds: pkg.target_device_ids }
        );
        this.broadcastEvent(roomId, "state_changed", { reason: "package_distributed", package_id: pkg.package_id }, { onlyStaff: true });
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "package:distribute_binary",
          targets: pkg.target_device_ids,
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Phát gói nhị phân '${pkg.filename}' (${pkg.size_bytes}B, sha256=${pkg.checksum_sha256.slice(0, 12)}…) tới ${pkg.target_device_ids.length} máy.`
        });
        return sendJson(res, 201, {
          package_id: pkg.package_id,
          session_id: pkg.session_id,
          title: pkg.title,
          format: pkg.format,
          filename: pkg.filename,
          size_bytes: pkg.size_bytes,
          checksum_sha256: pkg.checksum_sha256,
          download_url: downloadUrl,
          target_device_ids: pkg.target_device_ids,
          created_at: pkg.created_at
        });
      }

      // 13b. Distribute material package (JSON base64 — M1 compatible)
      if (req.method === "POST" && subPath === "/packages") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req, Math.ceil(this.maxPackageBytes * 1.4));
        const created = this.store.createPackage(roomId, {
          title: body.title,
          format: body.format,
          filename: body.filename,
          contentBase64: body.content_base64,
          checksumSha256: body.checksum_sha256,
          targetScope: body.target_scope,
          maxBytes: this.maxPackageBytes
        });
        if (!created.ok) return sendJson(res, created.status, { error: created.error, error_code: created.error_code });

        const pkg = created.pkg;
        const downloadUrl = `/api/v1/rooms/${encodeURIComponent(roomId)}/packages/${encodeURIComponent(pkg.package_id)}/download`;
        this.broadcastEvent(
          roomId,
          "package_distributed",
          {
            package_id: pkg.package_id,
            session_id: pkg.session_id,
            title: pkg.title,
            format: pkg.format,
            filename: pkg.filename,
            size_bytes: pkg.size_bytes,
            checksum_sha256: pkg.checksum_sha256,
            content_base64: pkg.content_base64,
            download_url: downloadUrl,
            created_at: pkg.created_at
          },
          { onlyDeviceIds: pkg.target_device_ids }
        );
        this.broadcastEvent(roomId, "state_changed", { reason: "package_distributed", package_id: pkg.package_id }, { onlyStaff: true });
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "package:distribute",
          targets: pkg.target_device_ids,
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Phát gói '${pkg.filename}' (${pkg.size_bytes}B, sha256=${pkg.checksum_sha256.slice(0, 12)}…) tới ${pkg.target_device_ids.length} máy.`
        });
        return sendJson(res, 201, {
          package_id: pkg.package_id,
          session_id: pkg.session_id,
          title: pkg.title,
          format: pkg.format,
          filename: pkg.filename,
          size_bytes: pkg.size_bytes,
          checksum_sha256: pkg.checksum_sha256,
          download_url: downloadUrl,
          target_device_ids: pkg.target_device_ids,
          created_at: pkg.created_at
        });
      }

      // 13c. Download raw package bytes (students in target_device_ids OR teacher/admin)
      const pkgDlMatch = /^\/packages\/([^/]+)\/download$/.exec(subPath);
      if (req.method === "GET" && pkgDlMatch) {
        const packageId = decodeURIComponent(pkgDlMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin", "student"], roomId });
        if (!principal) return;
        const readRes = this.store.readPackageContent(roomId, packageId);
        if (!readRes.ok) return sendJson(res, readRes.status, { error: readRes.error });
        if (principal.role === "student" && !readRes.pkg.target_device_ids.includes(principal.device_id)) {
          return sendJson(res, 403, { error: "Máy không nằm trong danh sách phát của gói học liệu này." });
        }
        res.writeHead(200, {
          "Content-Type": "application/octet-stream",
          "Content-Length": readRes.bytes.length,
          "Content-Disposition": `attachment; filename="${readRes.pkg.filename}"`,
          "X-Package-Id": readRes.pkg.package_id,
          "X-Checksum-SHA256": readRes.pkg.checksum_sha256,
          "Cache-Control": "no-store"
        });
        res.end(readRes.bytes);
        return;
      }

      // 14. Student ACK of received package checksum
      const ackMatch = /^\/packages\/([^/]+)\/ack$/.exec(subPath);
      if (req.method === "POST" && ackMatch) {
        const packageId = decodeURIComponent(ackMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["student"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const ack = this.store.ackPackage(roomId, packageId, principal.device_id, {
          verified: body.verified,
          actualChecksum: body.checksum_sha256,
          sessionId: body.session_id || null
        });
        if (!ack.ok) {
          this.audit.record({
            roomId,
            sessionId: room.session.session_id,
            actorRole: "student",
            actorId: principal.device_id,
            action: "package:ack",
            targets: [principal.device_id],
            outcome: "denied",
            adapterMode: "CORE_LAN",
            detail: ack.error
          });
          return sendJson(res, ack.status, { error: ack.error });
        }
        this.broadcastEvent(roomId, "state_changed", { reason: "package_ack", package_id: packageId, device_id: principal.device_id }, { onlyStaff: true });
        return sendJson(res, 200, ack.delivery);
      }

      // 15a. Student raw binary submission upload (M2 — zero base64 overhead, strict size limit 413)
      if (req.method === "POST" && subPath === "/submissions/binary") {
        const principal = this.requireAuth(req, res, { roles: ["student"], roomId });
        if (!principal) return;
        const rawBuf = await readRawBody(req, this.maxSubmissionBytes);
        const resSub = this.store.recordSubmission(roomId, {
          clientSubmissionId: req.headers["x-client-submission-id"] ? String(req.headers["x-client-submission-id"]) : null,
          packageId: req.headers["x-package-id"] ? String(req.headers["x-package-id"]) : null,
          sessionId: req.headers["x-session-id"] ? String(req.headers["x-session-id"]) : null,
          deviceId: principal.device_id,
          bodyDeviceId: req.headers["x-device-id"] ? String(req.headers["x-device-id"]) : null,
          filename: decodeURIComponent(String(req.headers["x-filename"] || "bai-nop.sb3")),
          contentBuffer: rawBuf,
          checksumSha256: req.headers["x-checksum-sha256"] ? String(req.headers["x-checksum-sha256"]) : null,
          savedLocallyAt: req.headers["x-saved-locally-at"] ? String(req.headers["x-saved-locally-at"]) : null,
          offlineRetryCount: Number(req.headers["x-offline-retry-count"] || 0),
          maxBytes: this.maxSubmissionBytes
        });
        if (!resSub.ok) {
          this.audit.record({
            roomId,
            sessionId: room.session.session_id,
            actorRole: "student",
            actorId: principal.device_id,
            action: "submission:upload_binary",
            outcome: "denied",
            adapterMode: "CORE_LAN",
            detail: resSub.error
          });
          return sendJson(res, resSub.status, {
            error: resSub.error,
            ...(resSub.error_code ? { error_code: resSub.error_code } : {})
          });
        }
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: "student",
          actorId: principal.device_id,
          action: resSub.receipt.deduplicated ? "submission:deduplicated_retry" : "submission:received_binary",
          targets: [principal.device_id],
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Biên nhận ${resSub.receipt.receipt_id} (${resSub.receipt.filename}, ${resSub.receipt.size_bytes}B, sha256=${resSub.receipt.checksum_sha256.slice(0, 12)}…, durable=${resSub.receipt.durable}, retry=${resSub.receipt.offline_retry_count}, dedup=${resSub.receipt.deduplicated}).`
        });
        this.broadcastEvent(roomId, "state_changed", { reason: "submission", receipt: resSub.receipt }, { onlyStaff: true });
        return sendJson(res, resSub.status, resSub.receipt);
      }

      // 15b. Student JSON base64 submission upload (M1 compatible)
      if (req.method === "POST" && subPath === "/submissions") {
        const principal = this.requireAuth(req, res, { roles: ["student"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req, Math.ceil(this.maxSubmissionBytes * 1.4));
        const resSub = this.store.recordSubmission(roomId, {
          clientSubmissionId: body.client_submission_id,
          packageId: body.package_id,
          sessionId: body.session_id || null,
          deviceId: principal.device_id,
          bodyDeviceId: body.device_id || null,
          filename: body.filename,
          contentBase64: body.content_base64,
          checksumSha256: body.checksum_sha256,
          savedLocallyAt: body.saved_locally_at,
          offlineRetryCount: body.offline_retry_count,
          maxBytes: this.maxSubmissionBytes
        });
        if (!resSub.ok) {
          this.audit.record({
            roomId,
            sessionId: room.session.session_id,
            actorRole: "student",
            actorId: principal.device_id,
            action: "submission:upload",
            outcome: "denied",
            adapterMode: "CORE_LAN",
            detail: resSub.error
          });
          return sendJson(res, resSub.status, {
            error: resSub.error,
            ...(resSub.error_code ? { error_code: resSub.error_code } : {})
          });
        }
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: "student",
          actorId: principal.device_id,
          action: resSub.receipt.deduplicated ? "submission:deduplicated_retry" : "submission:received",
          targets: [principal.device_id],
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Biên nhận ${resSub.receipt.receipt_id} (${resSub.receipt.filename}, sha256=${resSub.receipt.checksum_sha256.slice(0, 12)}…, durable=${resSub.receipt.durable}, retry=${resSub.receipt.offline_retry_count}, dedup=${resSub.receipt.deduplicated}).`
        });
        this.broadcastEvent(roomId, "state_changed", { reason: "submission", receipt: resSub.receipt }, { onlyStaff: true });
        return sendJson(res, resSub.status, resSub.receipt);
      }

      // 15c. Inspect durable receipt metadata or download raw submission bytes from disk
      const dlMatch = /^\/submissions\/([^/]+)\/download$/.exec(subPath);
      if (req.method === "GET" && dlMatch) {
        const receiptId = decodeURIComponent(dlMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const readRes = this.store.readSubmissionContent(roomId, receiptId);
        if (!readRes.ok) return sendJson(res, readRes.status, { error: readRes.error });
        res.writeHead(200, {
          "Content-Type": "application/octet-stream",
          "Content-Length": readRes.bytes.length,
          "Content-Disposition": `attachment; filename="${readRes.receipt.filename}"`,
          "X-Receipt-Id": readRes.receipt.receipt_id,
          "X-Checksum-SHA256": readRes.receipt.checksum_sha256,
          "Cache-Control": "no-store"
        });
        res.end(readRes.bytes);
        return;
      }

      const rcpMatch = /^\/submissions\/([^/]+)$/.exec(subPath);
      if (req.method === "GET" && rcpMatch) {
        const receiptId = decodeURIComponent(rcpMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const readRes = this.store.readSubmissionContent(roomId, receiptId);
        if (!readRes.ok) return sendJson(res, readRes.status, { error: readRes.error });
        return sendJson(res, 200, { receipt: readRes.receipt, verified_on_disk: true });
      }

      // 15d. Module 05 — KIỂM TRA / THI LAN routes
      if (req.method === "GET" && subPath === "/exams") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        return sendJson(res, 200, { room_id: roomId, exams: this.exams.listExamsForRoom(roomId) });
      }

      if (req.method === "POST" && subPath === "/exams") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        const guard = this.guardControlTargets({
          room,
          targetScope: body.target_scope || { mode: "all" },
          isSafeRelease: false
        });
        if (!guard.ok) {
          return sendJson(res, guard.status, {
            error: guard.error,
            error_code: guard.error_code,
            ...(guard.revoked_devices ? { revoked_devices: guard.revoked_devices } : {})
          });
        }
        const created = this.exams.createExam({
          roomId,
          sessionId: room.session.session_id,
          createdBy: principal.actor_id,
          title: body.title,
          period: body.period,
          sourceRef: body.source_ref || "synthetic:demo-v1",
          externalQuestions: body.external_questions || null,
          questionIds: body.question_ids || null,
          filters: body.filters || {},
          questionCount: body.question_count,
          durationSec: body.duration_sec,
          graceSec: body.grace_sec,
          examCode: body.exam_code,
          shuffleQuestions: body.shuffle_questions !== false,
          shuffleOptions: body.shuffle_options !== false,
          passPercent: body.pass_percent,
          targetDeviceIds: guard.targets.map((d) => d.device_id)
        });
        if (!created.ok) {
          return sendJson(res, created.status, { error: created.error, error_code: created.error_code });
        }
        const summary = this.exams.summarizeExamForTeacher(created.exam);
        this.broadcastEvent(
          roomId,
          "exam_created",
          {
            exam_id: created.exam.exam_id,
            title: created.exam.title,
            session_id: created.exam.session_id,
            duration_sec: created.exam.duration_sec,
            ends_at: created.exam.ends_at
          },
          { onlyDeviceIds: created.exam.target_device_ids }
        );
        this.broadcastEvent(roomId, "state_changed", { reason: "exam_created", exam_id: created.exam.exam_id }, { onlyStaff: true });
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "exam:create",
          targets: created.exam.target_device_ids,
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Tạo phiên thi '${created.exam.title}' (${created.exam.exam_id}, nguồn=${created.exam.source_ref}, ${created.exam.questions.length} câu, ${created.exam.duration_sec}s) cho ${created.exam.target_device_ids.length} máy.`
        });
        return sendJson(res, 201, {
          ...summary,
          skipped_revoked: guard.skippedRevoked
        });
      }

      const examDetailMatch = /^\/exams\/([^/]+)$/.exec(subPath);
      if (req.method === "GET" && examDetailMatch) {
        const examId = decodeURIComponent(examDetailMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const ex = this.exams.getExam(roomId, examId);
        if (!ex) return sendJson(res, 404, { error: "Không tìm thấy phiên kiểm tra." });
        return sendJson(res, 200, this.exams.summarizeExamForTeacher(ex));
      }

      const examClockMatch = /^\/exams\/([^/]+)\/clock$/.exec(subPath);
      if (req.method === "GET" && examClockMatch) {
        const examId = decodeURIComponent(examClockMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin", "student"], roomId });
        if (!principal) return;
        const ex = this.exams.getExam(roomId, examId);
        if (!ex) return sendJson(res, 404, { error: "Không tìm thấy phiên kiểm tra." });
        if (principal.role === "student" && !this.requireM3Session(res, room, ex)) return;
        if (principal.role === "student" && !ex.target_device_ids.includes(principal.device_id)) {
          return sendJson(res, 403, { error: "Máy không thuộc phạm vi phiên kiểm tra này." });
        }
        return sendJson(res, 200, this.exams.computeClock(ex));
      }

      const examJoinMatch = /^\/exams\/([^/]+)\/join$/.exec(subPath);
      if (req.method === "POST" && examJoinMatch) {
        const examId = decodeURIComponent(examJoinMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["student"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        if (!this.requireM3Session(res, room, this.exams.getExam(roomId, examId))) return;
        const dev = room.devices.get(principal.device_id);
        const resJoin = this.exams.joinExam({
          roomId,
          examId,
          deviceId: principal.device_id,
          studentAlias: dev ? dev.student_alias : null,
          examCode: body.exam_code
        });
        if (!resJoin.ok) {
          this.audit.record({
            roomId,
            sessionId: room.session.session_id,
            actorRole: "student",
            actorId: principal.device_id,
            action: "exam:join",
            outcome: "denied",
            adapterMode: "CORE_LAN",
            detail: resJoin.error
          });
          return sendJson(res, resJoin.status, { error: resJoin.error, error_code: resJoin.error_code });
        }
        this.broadcastEvent(roomId, "state_changed", { reason: "exam_joined", exam_id: examId, device_id: principal.device_id }, { onlyStaff: true });
        return sendJson(res, 200, resJoin.paper);
      }

      const examAutosaveMatch = /^\/exams\/([^/]+)\/autosave$/.exec(subPath);
      if (req.method === "POST" && examAutosaveMatch) {
        const examId = decodeURIComponent(examAutosaveMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["student"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        if (!this.requireM3Session(res, room, this.exams.getExam(roomId, examId))) return;
        const resDraft = this.exams.saveDraft({
          roomId,
          examId,
          deviceId: principal.device_id,
          answers: body.answers,
          draftSeq: body.draft_seq,
          savedLocallyAt: body.saved_locally_at
        });
        if (!resDraft.ok) return sendJson(res, resDraft.status, { error: resDraft.error, error_code: resDraft.error_code });
        return sendJson(res, 200, resDraft);
      }

      const examSignalMatch = /^\/exams\/([^/]+)\/signals$/.exec(subPath);
      if (req.method === "POST" && examSignalMatch) {
        const examId = decodeURIComponent(examSignalMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["student"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        if (!this.requireM3Session(res, room, this.exams.getExam(roomId, examId))) return;
        const resSig = this.exams.recordAdvisorySignal({
          roomId,
          examId,
          deviceId: principal.device_id,
          signalType: body.signal_type,
          detail: body.detail
        });
        if (!resSig.ok) return sendJson(res, resSig.status, { error: resSig.error, error_code: resSig.error_code });
        this.broadcastEvent(
          roomId,
          "exam_signal_advisory",
          { exam_id: examId, device_id: principal.device_id, signal: resSig.signal },
          { onlyStaff: true }
        );
        return sendJson(res, 201, resSig);
      }

      const examSubmitMatch = /^\/exams\/([^/]+)\/submit$/.exec(subPath);
      if (req.method === "POST" && examSubmitMatch) {
        const examId = decodeURIComponent(examSubmitMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["student"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const exam = this.exams.getExam(roomId, examId);
        if (!exam) return sendJson(res, 404, { error: "Không tìm thấy phiên kiểm tra." });
        if (exam.session_id !== room.session.session_id) return sendJson(res, 409, { error_code: "M3_SESSION_INACTIVE", error: "Phiên thi thuộc tiết học khác." });
        const resSub = this.exams.submitExam({
          roomId,
          examId,
          deviceId: principal.device_id,
          clientSubmissionId: body.client_submission_id,
          answers: body.answers,
          savedLocallyAt: body.saved_locally_at,
          offlineRetryCount: body.offline_retry_count,
          allowNewSubmission: this.m3SessionActive(room, exam)
        });
        if (!resSub.ok) {
          this.audit.record({
            roomId,
            sessionId: room.session.session_id,
            actorRole: "student",
            actorId: principal.device_id,
            action: "exam:submit",
            outcome: "denied",
            adapterMode: "CORE_LAN",
            detail: resSub.error
          });
          return sendJson(res, resSub.status, { error: resSub.error, error_code: resSub.error_code });
        }
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: "student",
          actorId: principal.device_id,
          action: resSub.receipt.deduplicated ? "exam:submit_deduplicated" : "exam:submit",
          targets: [principal.device_id],
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Nộp bài thi ${examId} (receipt=${resSub.receipt.receipt_id}, timing=${resSub.receipt.timing_status}, durable=${resSub.receipt.durable}, dedup=${resSub.receipt.deduplicated}).`
        });
        this.broadcastEvent(roomId, "exam_submission_received", { exam_id: examId, receipt: resSub.receipt }, { onlyStaff: true });
        return sendJson(res, resSub.status, resSub.receipt);
      }

      const examCloseMatch = /^\/exams\/([^/]+)\/close$/.exec(subPath);
      if (req.method === "POST" && examCloseMatch) {
        const examId = decodeURIComponent(examCloseMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        const closed = this.exams.closeExam({
          roomId,
          examId,
          closedBy: principal.actor_id,
          reason: body.reason || "teacher_closed"
        });
        if (!closed.ok) return sendJson(res, closed.status, { error: closed.error, error_code: closed.error_code });
        this.broadcastEvent(roomId, "exam_closed", { exam_id: examId, auto_finalized: closed.auto_finalized_devices });
        this.broadcastEvent(roomId, "state_changed", { reason: "exam_closed", exam_id: examId }, { onlyStaff: true });
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "exam:close",
          targets: closed.auto_finalized_devices,
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Đóng phiên thi ${examId}; tự chốt ${closed.auto_finalized_devices.length} bản nháp chưa nộp.`
        });
        return sendJson(res, 200, closed);
      }

      const examReviewMatch = /^\/exams\/([^/]+)\/review\/([^/]+)$/.exec(subPath);
      if (req.method === "POST" && examReviewMatch) {
        const examId = decodeURIComponent(examReviewMatch[1]);
        const targetDeviceId = decodeURIComponent(examReviewMatch[2]);
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const reviewed = this.exams.reviewAttempt({
          roomId,
          examId,
          deviceId: targetDeviceId,
          reviewedBy: principal.actor_id,
          reviewStatus: body.review_status || "approved",
          manualAdjustment: body.manual_adjustment || 0,
          teacherNote: body.teacher_note || ""
        });
        if (!reviewed.ok) return sendJson(res, reviewed.status, { error: reviewed.error, error_code: reviewed.error_code });
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "exam:review",
          targets: [targetDeviceId],
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `GV duyệt bài thi ${examId} của ${targetDeviceId}: status=${reviewed.review.review_status}, final_score=${reviewed.review.final_score}.`
        });
        this.broadcastEvent(roomId, "state_changed", { reason: "exam_reviewed", exam_id: examId, device_id: targetDeviceId }, { onlyStaff: true });
        return sendJson(res, 200, reviewed);
      }

      const examExportMatch = /^\/exams\/([^/]+)\/export$/.exec(subPath);
      if (req.method === "GET" && examExportMatch) {
        const examId = decodeURIComponent(examExportMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const format = String(parsed.searchParams.get("format") || "json").toLowerCase();
        const exported = this.exams.exportExamResults({
          roomId,
          examId,
          format,
          exportedBy: principal.actor_id
        });
        if (!exported.ok) return sendJson(res, exported.status, { error: exported.error, error_code: exported.error_code });
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: `exam:export_${format}`,
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Xuất kết quả phiên thi ${examId} định dạng ${format}.`
        });
        if (format === "csv") {
          const buf = Buffer.from(exported.body, "utf8");
          res.writeHead(200, {
            "Content-Type": exported.contentType,
            "Content-Length": buf.length,
            "Content-Disposition": `attachment; filename="${examId}-results.csv"`,
            "Cache-Control": "no-store"
          });
          res.end(buf);
          return;
        }
        return sendJson(res, 200, exported.envelope);
      }

      // 15e. Module 06 — TRÒ CHƠI LAN (3 cơ chế thực: individual_race, team_coop, class_quest)
      if (req.method === "GET" && subPath === "/games") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        return sendJson(res, 200, {
          room_id: roomId,
          modes: Object.values(GAME_MODES),
          games: this.games.listGamesForRoom(roomId)
        });
      }

      if (req.method === "POST" && subPath === "/games") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        const guard = this.guardControlTargets({
          room,
          targetScope: body.target_scope || { mode: "all" },
          isSafeRelease: false
        });
        if (!guard.ok) {
          return sendJson(res, guard.status, {
            error: guard.error,
            error_code: guard.error_code,
            ...(guard.revoked_devices ? { revoked_devices: guard.revoked_devices } : {})
          });
        }
        const created = this.games.createGame({
          roomId,
          sessionId: room.session.session_id,
          createdBy: principal.actor_id,
          mode: body.mode || "individual_race",
          title: body.title,
          sourceRef: body.source_ref || "synthetic:demo-v1",
          externalQuestions: body.external_questions || null,
          questionIds: body.question_ids || null,
          filters: body.filters || {},
          roundCount: body.round_count,
          roundDurationSec: body.round_duration_sec,
          targetAccuracyPct: body.target_accuracy_pct,
          classShields: body.class_shields,
          targetDevices: guard.targets,
          customTeams: body.custom_teams || null
        });
        if (!created.ok) {
          return sendJson(res, created.status, { error: created.error, error_code: created.error_code });
        }
        const snap = this.games.getTeacherSnapshot(created.game);
        this.broadcastEvent(
          roomId,
          "game_created",
          {
            game_id: created.game.game_id,
            mode: created.game.mode,
            mode_label: created.game.mode_label,
            title: created.game.title
          },
          { onlyDeviceIds: created.game.target_device_ids }
        );
        this.broadcastEvent(roomId, "state_changed", { reason: "game_created", game_id: created.game.game_id }, { onlyStaff: true });
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "game:create",
          targets: created.game.target_device_ids,
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Tạo trò chơi LAN '${created.game.title}' (${created.game.mode}, ${created.game.rounds.length} vòng, nguồn=${created.game.source_ref}) cho ${created.game.target_device_ids.length} máy.`
        });
        return sendJson(res, 201, { ...snap, skipped_revoked: guard.skippedRevoked });
      }

      const gameDetailMatch = /^\/games\/([^/]+)$/.exec(subPath);
      if (req.method === "GET" && gameDetailMatch) {
        const gameId = decodeURIComponent(gameDetailMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const g = this.games.getGame(roomId, gameId);
        if (!g) return sendJson(res, 404, { error: "Không tìm thấy phiên trò chơi." });
        return sendJson(res, 200, this.games.getTeacherSnapshot(g));
      }

      const gameStartMatch = /^\/games\/([^/]+)\/start$/.exec(subPath);
      if (req.method === "POST" && gameStartMatch) {
        const gameId = decodeURIComponent(gameStartMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        if (!this.requireM3Session(res, room, this.games.getGame(roomId, gameId))) return;
        const started = this.games.startGame({ roomId, gameId });
        if (!started.ok) return sendJson(res, started.status, { error: started.error, error_code: started.error_code });
        this.broadcastEvent(roomId, "game_started", { game_id: gameId, round_index: 0 });
        this.broadcastEvent(roomId, "state_changed", { reason: "game_started", game_id: gameId }, { onlyStaff: true });
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "game:start",
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Bắt đầu trò chơi LAN ${gameId}.`
        });
        return sendJson(res, 200, started.game);
      }

      const gameNextMatch = /^\/games\/([^/]+)\/next-round$/.exec(subPath);
      if (req.method === "POST" && gameNextMatch) {
        const gameId = decodeURIComponent(gameNextMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        if (!this.requireM3Session(res, room, this.games.getGame(roomId, gameId))) return;
        const onlineIds = [...room.devices.values()]
          .filter((d) => d.status === "online" && !d.revoked)
          .map((d) => d.device_id);
        const adv = this.games.advanceRound({ roomId, gameId, onlineDeviceIds: onlineIds });
        if (!adv.ok) return sendJson(res, adv.status, { error: adv.error, error_code: adv.error_code });
        this.broadcastEvent(roomId, "game_round", {
          game_id: gameId,
          transition: adv.transition,
          round_index: adv.game.current_round_index
        });
        this.broadcastEvent(roomId, "state_changed", { reason: "game_round", game_id: gameId, transition: adv.transition }, { onlyStaff: true });
        return sendJson(res, 200, adv);
      }

      const gameFinishMatch = /^\/games\/([^/]+)\/finish$/.exec(subPath);
      if (req.method === "POST" && gameFinishMatch) {
        const gameId = decodeURIComponent(gameFinishMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        if (!this.requireM3Session(res, room, this.games.getGame(roomId, gameId))) return;
        const onlineIds = [...room.devices.values()]
          .filter((d) => d.status === "online" && !d.revoked)
          .map((d) => d.device_id);
        const fin = this.games.finishGame({ roomId, gameId, onlineDeviceIds: onlineIds });
        if (!fin.ok) return sendJson(res, fin.status, { error: fin.error, error_code: fin.error_code });
        this.broadcastEvent(roomId, "game_finished", { game_id: gameId });
        this.broadcastEvent(roomId, "state_changed", { reason: "game_finished", game_id: gameId }, { onlyStaff: true });
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "game:finish",
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Kết thúc trò chơi LAN ${gameId} (${fin.game.mode}).`
        });
        return sendJson(res, 200, fin);
      }

      const gameJoinMatch = /^\/games\/([^/]+)\/join$/.exec(subPath);
      if (req.method === "POST" && gameJoinMatch) {
        const gameId = decodeURIComponent(gameJoinMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["student"], roomId });
        if (!principal) return;
        if (!this.requireM3Session(res, room, this.games.getGame(roomId, gameId))) return;
        const joined = this.games.joinGame({ roomId, gameId, deviceId: principal.device_id });
        if (!joined.ok) return sendJson(res, joined.status, { error: joined.error, error_code: joined.error_code });
        this.broadcastEvent(roomId, "state_changed", { reason: "game_joined", game_id: gameId, device_id: principal.device_id }, { onlyStaff: true });
        return sendJson(res, 200, joined.view);
      }

      const gameMeMatch = /^\/games\/([^/]+)\/me$/.exec(subPath);
      if (req.method === "GET" && gameMeMatch) {
        const gameId = decodeURIComponent(gameMeMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["student"], roomId });
        if (!principal) return;
        if (!this.requireM3Session(res, room, this.games.getGame(roomId, gameId))) return;
        const g = this.games.getGame(roomId, gameId);
        if (!g) return sendJson(res, 404, { error: "Không tìm thấy phiên trò chơi." });
        if (!g.target_device_ids.includes(principal.device_id)) {
          return sendJson(res, 403, { error: "Máy không thuộc phạm vi trò chơi này." });
        }
        return sendJson(res, 200, this.games.getStudentView(g, principal.device_id));
      }

      const gameAnsMatch = /^\/games\/([^/]+)\/answer$/.exec(subPath);
      if (req.method === "POST" && gameAnsMatch) {
        const gameId = decodeURIComponent(gameAnsMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["student"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        if (!this.requireM3Session(res, room, this.games.getGame(roomId, gameId))) return;
        const ansRes = this.games.submitAnswer({
          roomId,
          gameId,
          deviceId: principal.device_id,
          answer: body.answer,
          clientAnswerId: body.client_answer_id || null,
          roundIndex: body.round_index,
          phase: body.phase
        });
        if (!ansRes.ok) return sendJson(res, ansRes.status, { error: ansRes.error, error_code: ansRes.error_code });
        this.broadcastEvent(
          roomId,
          "game_score_update",
          { game_id: gameId, device_id: principal.device_id, round_index: ansRes.result.round_index },
          { onlyStaff: true }
        );
        return sendJson(res, ansRes.status, ansRes.result);
      }

      const gameExportMatch = /^\/games\/([^/]+)\/export$/.exec(subPath);
      if (req.method === "GET" && gameExportMatch) {
        const gameId = decodeURIComponent(gameExportMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const exp = this.games.exportGameResults({ roomId, gameId, exportedBy: principal.actor_id });
        if (!exp.ok) return sendJson(res, exp.status, { error: exp.error, error_code: exp.error_code });
        return sendJson(res, 200, exp.envelope);
      }

      // 15c. Module 08 — Maintenance, Read-Only 001 Incidents, Simulated Power Guard & Canary Updates
      if (req.method === "GET" && subPath === "/maintenance/health") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        return sendJson(res, 200, this.maintenance.buildRoomHealthSummary(room, { exams: this.exams, games: this.games }));
      }

      if (req.method === "GET" && subPath === "/maintenance/incidents") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const deviceId = parsed.searchParams.get("device_id") || null;
        const status = parsed.searchParams.get("status") || null;
        return sendJson(res, 200, {
          room_id: roomId,
          incidents: this.maintenance.listIncidents(roomId, { deviceId, status })
        });
      }

      if (req.method === "POST" && subPath === "/maintenance/incidents") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        if (!body.device_id || !room.devices.has(body.device_id)) {
          return sendJson(res, 404, { error_code: "DEVICE_NOT_FOUND", error: `Không tìm thấy máy '${body.device_id || ""}' trong phòng '${roomId}'.` });
        }
        const created = this.maintenance.createIncident({
          roomId,
          deviceId: body.device_id,
          sessionId: room.session ? room.session.session_id : null,
          type: body.type,
          description: body.description,
          level: body.level,
          reportedBy: principal.actor_id
        });
        if (!created.ok) return sendJson(res, created.status, created);
        this.audit.record({
          roomId,
          sessionId: room.session ? room.session.session_id : null,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "maintenance:incident_create",
          targets: [body.device_id],
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Ghi nhận sự cố '${created.incident.incident_id}' (${created.incident.type} — ${created.incident.level}) trên ${body.device_id}.`
        });
        return sendJson(res, 201, created.incident);
      }

      const incPatchMatch = /^\/maintenance\/incidents\/([^/]+)$/.exec(subPath);
      if (req.method === "PATCH" && incPatchMatch) {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const incidentId = decodeURIComponent(incPatchMatch[1]);
        const body = await readJsonBody(req);
        const updated = this.maintenance.updateIncident({
          roomId,
          incidentId,
          status: body.status !== undefined ? body.status : null,
          cost: body.cost !== undefined ? body.cost : null,
          note: body.note || "",
          actorId: principal.actor_id
        });
        if (!updated.ok) return sendJson(res, updated.status, updated);
        this.audit.record({
          roomId,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "maintenance:incident_update",
          targets: [updated.incident.device_id],
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Cập nhật sự cố '${incidentId}' -> trạng thái '${updated.incident.status}', chi phí=${updated.incident.cost}.`
        });
        return sendJson(res, 200, updated.incident);
      }

      if (req.method === "GET" && subPath === "/maintenance/export-001") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const seqKey = `${roomId}::001-maintenance`;
        const nextSeq = (this.store.bridgeExportSeq.get(seqKey) || 0) + 1;
        this.store.bridgeExportSeq.set(seqKey, nextSeq);
        this.store.persistWatermarks();
        const exported = this.maintenance.export001ContractPayload({
          roomId,
          sessionId: room.session ? room.session.session_id : null,
          seq: nextSeq
        });
        return sendJson(res, 200, exported);
      }

      if (req.method === "POST" && subPath === "/maintenance/power-sim") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        const targetScope = body.target_scope || { mode: "single", device_ids: body.device_ids || [] };
        const targetDevices = this.store.resolveTargets(room, targetScope).filter((d) => !d.revoked);
        if (targetDevices.length === 0) {
          return sendJson(res, 400, { error: "Không có thiết bị hợp lệ nào khớp phạm vi thao tác nguồn mô phỏng." });
        }
        const targetDeviceIds = targetDevices.map((d) => d.device_id);
        const confToken = body.confirmation_token || body.confirm_token;
        const confCheck = this.auth.consumeConfirmation({
          confirmationToken: confToken,
          actorId: principal.actor_id,
          roomId,
          action: body.action,
          targetKey: makeTargetKey(targetScope)
        });
        if (!confCheck.ok) {
          return sendJson(res, 400, { error_code: "CONFIRMATION_REQUIRED", error: confCheck.error });
        }
        const powerRes = this.maintenance.executeSimulatedPowerAction({
          room,
          action: body.action,
          targetDeviceIds,
          acknowledgeUnsavedWorkWarning: Boolean(body.acknowledge_unsaved_work_warning),
          actorId: principal.actor_id,
          exams: this.exams,
          games: this.games
        });
        this.audit.record({
          roomId,
          sessionId: room.session ? room.session.session_id : null,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: `maintenance:${body.action}`,
          targets: targetDeviceIds,
          outcome: powerRes.ok ? "allowed" : "denied",
          adapterMode: "SIMULATED_ONLY",
          detail: powerRes.ok
            ? `Thao tác nguồn MÔ PHỎNG '${body.action}' cho ${targetDeviceIds.length} máy (KHÔNG tắt/khởi động OS thật).`
            : `${powerRes.error_code}: ${powerRes.error}`
        });
        return sendJson(res, powerRes.status, powerRes);
      }

      if (req.method === "GET" && subPath === "/maintenance/updates/packages") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        return sendJson(res, 200, {
          packages: [...this.maintenance.updatePackages.values()],
          rollouts: [...this.maintenance.rollouts.values()].filter((r) => r.room_id === roomId)
        });
      }

      if (req.method === "POST" && subPath === "/maintenance/updates/packages") {
        const principal = this.requireAuth(req, res, { roles: ["admin"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const reg = this.maintenance.registerSimulatedUpdatePackage({
          version: body.version,
          minCompatibleVersion: body.min_compatible_version || "0.1.0",
          channel: body.channel || "canary",
          simulatedContent: body.simulated_content,
          expectedSha256: body.expected_sha256 || null,
          releaseNotes: body.release_notes || "",
          registeredBy: principal.actor_id
        });
        return sendJson(res, reg.status, reg);
      }

      if (req.method === "POST" && subPath === "/maintenance/updates/canary") {
        const principal = this.requireAuth(req, res, { roles: ["admin"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const startRes = this.maintenance.startCanaryRollout({
          room,
          packageId: body.package_id,
          pilotDeviceIds: body.pilot_device_ids,
          startedBy: principal.actor_id
        });
        return sendJson(res, startRes.status, startRes);
      }

      const canaryActionMatch = /^\/maintenance\/updates\/canary\/([^/]+)\/(verify|promote|rollback)$/.exec(subPath);
      if (req.method === "POST" && canaryActionMatch) {
        const principal = this.requireAuth(req, res, { roles: ["admin"], roomId });
        if (!principal) return;
        const rolloutId = decodeURIComponent(canaryActionMatch[1]);
        const op = canaryActionMatch[2];
        const body = await readJsonBody(req);
        let out;
        if (op === "verify") {
          out = this.maintenance.verifyCanaryDevice({
            room,
            rolloutId,
            deviceId: body.device_id,
            reportedSha256: body.reported_sha256,
            reportedVersion: body.reported_version,
            healthOk: body.health_ok === undefined || body.health_ok === true,
            actorId: principal.actor_id
          });
        } else if (op === "promote") {
          out = this.maintenance.promoteCanaryRollout({
            room,
            rolloutId,
            waveDeviceIds: body.wave_device_ids === undefined ? [] : body.wave_device_ids,
            confirm: body.confirm === true,
            actorId: principal.actor_id
          });
        } else {
          out = this.maintenance.rollbackCanaryRollout({
            room,
            rolloutId,
            actorId: principal.actor_id,
            reason: body.reason || "Hoàn nguyên canary theo yêu cầu quản trị"
          });
        }
        return sendJson(res, out.status, out);
      }

      // 15d. Module 07 — Optional Internet Policy (SIMULATED) & Simulated Cloud Connectors
      if (req.method === "GET" && subPath === "/internet/policy") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        return sendJson(res, 200, this.internetPolicy.getRoomPolicy(roomId, room.session?.active && room.session.stage !== "ket_thuc" ? room.session.session_id : null));
      }

      if (req.method === "PUT" && subPath === "/internet/policy") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        if (!room.session?.active || room.session.stage === "ket_thuc") return sendJson(res, 409, { error_code: "SESSION_INACTIVE" });
        const upd = this.internetPolicy.updateRoomPolicy({
          roomId,
          sessionId: room.session ? room.session.session_id : null,
          internetAvailable: body.internet_available === true,
          focusProfile: body.focus_profile || "lan_only",
          allowedResources: body.allowed_resources || [],
          updatedBy: principal.actor_id
        });
        if (!upd.ok) return sendJson(res, upd.status, upd);
        this.audit.record({
          roomId,
          sessionId: room.session ? room.session.session_id : null,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "internet:policy_update",
          outcome: "allowed",
          adapterMode: "SIMULATED_ONLY",
          detail: `Cập nhật chính sách Internet MÔ PHỎNG (${upd.policy.focus_profile}, internet=${upd.policy.internet_available}, allowlist=${upd.policy.allowed_resources.length}).`
        });
        return sendJson(res, 200, upd.policy);
      }

      if (req.method === "POST" && subPath === "/internet/evaluate") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin", "student"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const sessionId = room.session?.active && room.session.stage !== "ket_thuc" && (principal.role !== "teacher" || principal.session_id === room.session.session_id) ? room.session.session_id : null;
        const verdict = this.internetPolicy.evaluateResourceAccess({ roomId, sessionId, url: body.url });
        return sendJson(res, 200, verdict);
      }

      if (req.method === "GET" && subPath === "/internet/connectors") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        return sendJson(res, 200, { connectors: this.internetPolicy.listConnectors(roomId), simulated: true, network_call_made: false });
      }

      const connPatchMatch = /^\/internet\/connectors\/([^/]+)$/.exec(subPath);
      if (req.method === "PATCH" && connPatchMatch) {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const connectorId = decodeURIComponent(connPatchMatch[1]);
        const body = await readJsonBody(req);
        const upd = this.internetPolicy.setConnectorMode({ roomId, connectorId, mode: body.mode });
        if (!upd.ok) return sendJson(res, upd.status, upd);
        return sendJson(res, 200, upd.connector);
      }

      // 15e. Module 09 — Durable Offline Sync Outbox (Mạch Ngọc & Simulated Cloud, Anti-Stale-Overwrite, 0/Missing/Exempt)
      if (req.method === "GET" && subPath === "/sync/outbox") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        return sendJson(res, 200, { room_id: roomId, outbox: this.machNgocSync.listOutbox(roomId) });
      }

      if (req.method === "POST" && subPath === "/sync/enqueue") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const enq = this.machNgocSync.enqueuePackage({
          roomId,
          sessionId: room.session ? room.session.session_id : null,
          target: body.target || "mach_ngoc_sim",
          idempotencyKey: body.idempotency_key,
          schoolYear: body.school_year || this.store.schoolYear,
          source: body.source || null,
          datasetKind: body.dataset_kind || this.store.datasetKind,
          exportedAt: body.exported_at || new Date().toISOString(),
          observations: body.observations || [],
          actorId: principal.actor_id
        });
        if (!enq.ok) return sendJson(res, enq.status, enq);
        this.audit.record({
          roomId,
          sessionId: room.session ? room.session.session_id : null,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "sync:enqueue",
          outcome: "allowed",
          adapterMode: "SIMULATED_ONLY",
          detail: `Đưa gói '${enq.item.item_id}' vào hàng đợi '${enq.item.target}' (dedup=${Boolean(enq.deduplicated)}, obs=${enq.item.summary.total_observations}).`
        });
        return sendJson(res, enq.status, enq);
      }

      const syncItemActionMatch = /^\/sync\/outbox\/([^/]+)\/(preview|confirm)$/.exec(subPath);
      if (req.method === "POST" && syncItemActionMatch) {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const itemId = decodeURIComponent(syncItemActionMatch[1]);
        const op = syncItemActionMatch[2];
        const body = await readJsonBody(req);
        const out =
          op === "preview"
            ? this.machNgocSync.previewOutboxItem({
                roomId,
                itemId,
                confirmClearScores: body.confirm_clear_scores === true,
                actorId: principal.actor_id
              })
            : this.machNgocSync.confirmOutboxItem({
                roomId,
                itemId,
                confirm: body.confirm === true,
                expectedChecksum: body.expected_checksum || null,
                previewToken: body.preview_token || null,
                confirmClearScores: body.confirm_clear_scores === true,
                actorId: principal.actor_id
              });
        return sendJson(res, out.status, out);
      }

      if (req.method === "POST" && subPath === "/sync/flush") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const flushed = this.machNgocSync.flushOutbox({
          roomId,
          target: body.target || null,
          internetPolicy: this.internetPolicy,
          actorId: principal.actor_id,
          forceRetry: body.force_retry === true
        });
        this.audit.record({
          roomId,
          sessionId: room.session ? room.session.session_id : null,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "sync:flush",
          outcome: "allowed",
          adapterMode: "SIMULATED_ONLY",
          detail: `Đẩy hàng đợi đồng bộ: synced=${flushed.flushed_count}, retry_scheduled=${flushed.retry_scheduled_count}.`
        });
        return sendJson(res, flushed.status, flushed);
      }

      if (req.method === "GET" && subPath === "/sync/ledger") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const target = parsed.searchParams.get("target") || null;
        const schoolYear = parsed.searchParams.get("school_year") || null;
        return sendJson(res, 200, {
          room_id: roomId,
          entries: this.machNgocSync.listLedger(roomId, { target, schoolYear })
        });
      }

      // 16. Bridge export & anti-stale-overwrite verification for Mạch Ngọc / 001
      if (req.method === "POST" && subPath === "/bridges/export") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        const packet = this.store.exportBridgePacket(roomId, body.target || "mach-ngoc");
        this.audit.record({
          roomId,
          sessionId: room.session.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "bridge:export",
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Xuất gói liên thông '${body.target || "mach-ngoc"}' v${packet.version} seq=${packet.seq} (${packet.dataset_kind}).`
        });
        return sendJson(res, 200, packet);
      }

      if (req.method === "POST" && subPath === "/bridges/ingest-test") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        const decision = this.store.ingestBridgePacket(roomId, body.stream_key || "default", body.packet);
        if (!decision.ok) {
          this.audit.record({
            roomId,
            sessionId: room.session.session_id,
            actorRole: principal.role,
            actorId: principal.actor_id,
            action: "bridge:ingest_rejected",
            outcome: "denied",
            adapterMode: "CORE_LAN",
            detail: `${decision.code}: ${decision.message || (decision.errors || []).join("; ")}`
          });
          return sendJson(res, decision.status || 409, decision);
        }
        return sendJson(res, 200, decision);
      }

      // 17. Read redacted audit log
      if (req.method === "GET" && subPath === "/audit") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const limit = Math.min(Number(parsed.searchParams.get("limit")) || 50, 200);
        return sendJson(res, 200, { entries: this.audit.recent(limit, roomId) });
      }

      return sendJson(res, 404, { error: "Endpoint không tồn tại." });
    } catch (err) {
      return sendJson(res, err.status || 500, {
        error: err.message || "Lỗi máy chủ nội bộ.",
        ...(err.error_code ? { error_code: err.error_code } : {})
      });
    }
  }
}

module.exports = { LanHubServer, isSafeLanBindHost, isLoopbackHost, isPrivateRfc1918Host, DEFAULT_MAX_FILE_BYTES };
