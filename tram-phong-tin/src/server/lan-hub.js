"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { URL } = require("node:url");

const { AuditLogger } = require("../common/audit");
const { AuthManager } = require("./auth");
const { ClassroomStore } = require("./store");
const { MockControlAdapter } = require("../adapters/mock-control-adapter");
const { randomId } = require("../common/crypto");

const CONSOLE_DIR = path.resolve(__dirname, "../console");
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

const SAFE_RELEASE_COMMAND_ACTIONS = new Set(["unlock", "focus_off"]);

function isLoopbackHost(host) {
  return host === "127.0.0.1" || host === "::1" || host === "localhost";
}

function isLoopbackRemoteAddress(addr) {
  if (!addr) return false;
  return addr === "127.0.0.1" || addr === "::1" || addr === "::ffff:127.0.0.1";
}

/**
 * M1 security boundary:
 * - Loopback (127.0.0.1 / ::1 / localhost) is allowed for isolated POC testing.
 * - Real LAN RFC1918 binding is BLOCKED until BOTH TLS (tlsConfig) AND real authentication
 *   (realAuthEnabled) are configured (M2 gate).
 * - Public / WAN / 0.0.0.0 binding is ALWAYS rejected.
 */
function isSafeLanBindHost(host, { tlsConfig = null, realAuthEnabled = false } = {}) {
  if (isLoopbackHost(host)) return true;
  const isRfc1918 = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(String(host || ""));
  if (isRfc1918 && tlsConfig && realAuthEnabled) {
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

function readJsonBody(req, maxBytes = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(Object.assign(new Error("Payload vượt quá giới hạn cho phép."), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(Object.assign(new Error("JSON không hợp lệ."), { status: 400 }));
      }
    });
    req.on("error", reject);
  });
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
    realAuthEnabled = false
  } = {}) {
    if (!isSafeLanBindHost(host, { tlsConfig, realAuthEnabled })) {
      throw new Error(
        `Chặn bind địa chỉ '${host}'. Mốc M1 chỉ cho phép loopback (127.0.0.1); chưa cho mở LAN thực trước khi có xác thực thật và TLS/mTLS.`
      );
    }
    this.host = host;
    this.port = port;
    this.tlsConfig = tlsConfig;
    this.realAuthEnabled = Boolean(realAuthEnabled);
    this.adapter = adapter || new MockControlAdapter();
    this.auth = new AuthManager({ signingSecret });
    this.store = new ClassroomStore({ datasetKind, storageDir });
    this.audit = new AuditLogger({ filePath: auditFilePath });
    this.heartbeatTimeoutMs = heartbeatTimeoutMs;
    this.watchdogIntervalMs = watchdogIntervalMs;

    this.sseClients = new Set(); // { req, res, roomId, role, deviceId, jti, sessionId }
    this.server = http.createServer((req, res) => this.handleRequest(req, res));
    this.watchdogTimer = null;
  }

  /**
   * Server-side guard evaluated BEFORE invoking ControlAdapter or mutating state:
   * - Safe release actions (unlock, focus_off, stop_share) remain allowed even when
   *   session is inactive or targeting revoked devices.
   * - All other control/focus/share actions are BLOCKED if session is inactive (409)
   *   or targeting revoked device(s) explicitly (403), and automatically exclude
   *   revoked devices from group/all scopes while preserving remaining eligible targets.
   */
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

  /**
   * Immediately closes and tears down active SSE connections matching a revoked jti,
   * revoked (roomId, deviceId), or superseded sessionId.
   */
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
          await this.adapter.executeAction({
            action: "unlock",
            targets: rel.affected,
            params: { reason: "heartbeat_timeout_failsafe" }
          });
          await this.adapter.executeAction({
            action: "stop_share",
            targets: rel.affected,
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
        await this.adapter.executeAction({ action: "stop_share", targets: prevTargets });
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
        resolve({ host: this.host, port: this.port, url: `http://${this.host}:${this.port}` });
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
      const parsed = new URL(req.url, `http://${this.host}:${this.port}`);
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
    if (roomId && p.role !== "admin" && p.room_id !== roomId) {
      this.audit.record({
        roomId,
        sessionId: p.session_id || null,
        actorRole: p.role,
        actorId: p.actor_id,
        action: `${req.method} ${req.url.split("?")[0]}`,
        outcome: "denied",
        adapterMode: "CORE_LAN",
        detail: `Chặn truy cập chéo phòng: token thuộc '${p.room_id}', yêu cầu phòng '${roomId}'.`
      });
      sendJson(res, 403, { error: "Truy cập ngoài phạm vi phòng được cấp quyền (cross-room denied)." });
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
    const parsed = new URL(req.url, `http://${this.host}:${this.port}`);
    const pathname = parsed.pathname;

    try {
      if (req.method === "GET" && !pathname.startsWith("/api/")) {
        return this.serveConsoleStatic(req, res, pathname);
      }

      // 1. Health & Adapter Descriptor
      if (req.method === "GET" && pathname === "/api/v1/health") {
        return sendJson(res, 200, {
          ok: true,
          service: "tram-phong-tin-lan-hub",
          version: "0.1.1-m1",
          dataset_kind: this.store.datasetKind,
          bind_host: this.host,
          durable_storage: Boolean(this.store.storageDir),
          adapter: this.adapter.describe()
        });
      }

      // 2. Sample bootstrap session — STRICTLY restricted to loopback + synthetic ONLY!
      if (req.method === "POST" && pathname === "/api/v1/auth/teacher-session") {
        const remoteOk = isLoopbackRemoteAddress(req.socket && req.socket.remoteAddress);
        const hostOk = isLoopbackHost(this.host);
        const syntheticOk = this.store.datasetKind === "synthetic";
        if (!remoteOk || !hostOk || !syntheticOk) {
          this.audit.record({
            roomId: "ROOM-DEMO-01",
            actorRole: "system",
            actorId: "bootstrap-guard",
            action: "teacher_session_bootstrap",
            outcome: "denied",
            adapterMode: "CORE_LAN",
            detail: `Chặn bootstrap mẫu: yêu cầu bắt buộc loopback + synthetic (hostOk=${hostOk}, remoteOk=${remoteOk}, syntheticOk=${syntheticOk}).`
          });
          return sendJson(res, 403, {
            error: "Bootstrap mẫu chỉ được phép trên loopback (127.0.0.1) với dữ liệu synthetic."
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
          detail: "Khởi tạo phiên điều hành cục bộ M1 (loopback + synthetic).",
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

      // 3. Issue one-time enrollment code for a student device
      if (req.method === "POST" && pathname === "/api/v1/auth/enrollment-code") {
        const body = await readJsonBody(req);
        const roomId = body.room_id || "ROOM-DEMO-01";
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const room = this.store.getRoom(roomId);
        if (!room || !room.devices.has(body.device_id)) {
          return sendJson(res, 404, { error: "Không tìm thấy mã máy trong sơ đồ phòng." });
        }
        const issued = this.auth.issueEnrollmentCode({ roomId, deviceId: body.device_id });
        this.audit.record({
          roomId,
          sessionId: principal.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "issue_enrollment_code",
          targets: [body.device_id],
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Cấp mã đăng ký dùng 1 lần cho ${body.device_id}.`,
          meta: { enrollment_code: issued.enrollment_code }
        });
        return sendJson(res, 201, issued);
      }

      // 4. Register student device using one-time enrollment code
      if (req.method === "POST" && pathname === "/api/v1/devices/register") {
        const body = await readJsonBody(req);
        const result = this.auth.registerDevice({
          roomId: body.room_id,
          deviceId: body.device_id,
          enrollmentCode: body.enrollment_code,
          agentVersion: body.agent_version || "0.1.1-m1",
          runtimeMode: body.runtime_mode || "isolated_agent_process"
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
          return sendJson(res, result.status, { error: result.error });
        }
        this.store.markRegistered(result.room_id, result.device_id, {
          agentVersion: body.agent_version || "0.1.1-m1",
          runtimeMode: body.runtime_mode || "isolated_agent_process"
        });
        this.audit.record({
          roomId: result.room_id,
          actorRole: "student",
          actorId: result.device_id,
          action: "device_register",
          targets: [result.device_id],
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Đăng ký máy ${result.device_id} thành công (${body.runtime_mode || "isolated_agent_process"}).`,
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
              await this.adapter.executeAction({ action: "unlock", targets: safetyReleased });
              await this.adapter.executeAction({ action: "stop_share", targets: safetyReleased });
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

      // Room-scoped routes: /api/v1/rooms/:roomId/...
      const roomMatch = /^\/api\/v1\/rooms\/([^/]+)(\/.*)?$/.exec(pathname);
      if (!roomMatch) {
        return sendJson(res, 404, { error: "Endpoint không tồn tại." });
      }
      const roomId = decodeURIComponent(roomMatch[1]);
      const subPath = roomMatch[2] || "";
      const room = this.store.getRoom(roomId);
      if (!room) return sendJson(res, 404, { error: `Không tìm thấy phòng '${roomId}'.` });

      // 6. Live room state snapshot
      if (req.method === "GET" && subPath === "/state") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const snapshot = this.store.getRoomSnapshot(roomId, this.adapter.describe(), this.audit.recent(30, roomId));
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

      // 8. Advance/set Dòng tiết học stage (ket_thuc triggers full fail-safe unlock + focus off + stop share)
      if (req.method === "POST" && subPath === "/session/stage") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        const result = this.store.setLessonStage(roomId, body.stage);
        if (!result.ok) return sendJson(res, 400, { error: result.error });

        if (result.failsafeUnlocked.length > 0 || result.stoppedShare) {
          const releaseTargets = result.failsafeUnlocked.length > 0
            ? result.failsafeUnlocked
            : [...room.devices.values()].filter((d) => d.status === "online").map((d) => d.device_id);
          await this.adapter.executeAction({
            action: "unlock",
            targets: releaseTargets,
            params: { reason: "session_ended_failsafe" }
          });
          await this.adapter.executeAction({
            action: "stop_share",
            targets: releaseTargets,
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

      // 8b. Switch / start a brand-new lesson session (full fail-safe release + rotate session scope!)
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

        const releaseTargets = switched.failsafeUnlocked.length > 0
          ? switched.failsafeUnlocked
          : [...room.devices.values()].filter((d) => d.status === "online").map((d) => d.device_id);

        if (releaseTargets.length > 0) {
          await this.adapter.executeAction({ action: "unlock", targets: releaseTargets, params: { reason: "session_switched" } });
          await this.adapter.executeAction({ action: "stop_share", targets: releaseTargets, params: { reason: "session_switched" } });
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

        // Close old-session staff SSE connections so stale session viewers cannot keep listening
        this.closeMatchingSseClients({
          roomId,
          oldSessionId: switched.previous_session_id,
          reason: "session_switched"
        });

        // Issue a fresh staff token bound to the new session_id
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
          detail: `Chuyển phiên ${switched.previous_session_id} -> ${switched.session.session_id}, tự động mở khóa/bỏ focus/dừng chia sẻ ${releaseTargets.length} máy.`,
          meta: { token: newSigned.token }
        });

        return sendJson(res, 200, {
          ...switched,
          token: newSigned.token,
          jti: newSigned.payload.jti
        });
      }

      // 9. Student device heartbeat (protected against stale heartbeat overwriting newer state)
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
          targets: targets.map((d) => ({ device_id: d.device_id, host: "127.0.0.1" })),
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
          adapter_results: adapterRes.results
        });
      }

      // 12. Transparent screen-share start & immediate stop
      if (req.method === "POST" && subPath === "/screenshare/start") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        const mode = body.mode || "broadcast_teacher";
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
          action: mode === "support_view_timed" ? "request_support_view" : "start_broadcast",
          targets: targetIds,
          params: { mode }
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
          simulated: adapterRes.simulated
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
        const adapterRes = await this.adapter.executeAction({ action: "stop_share", targets: prevTargets });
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

      // 13. Distribute material package (SB3 / JSON) with SHA-256
      if (req.method === "POST" && subPath === "/packages") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId, requireSessionMatch: true });
        if (!principal) return;
        const body = await readJsonBody(req);
        const created = this.store.createPackage(roomId, {
          title: body.title,
          format: body.format,
          filename: body.filename,
          contentBase64: body.content_base64,
          checksumSha256: body.checksum_sha256,
          targetScope: body.target_scope
        });
        if (!created.ok) return sendJson(res, created.status, { error: created.error });

        const pkg = created.pkg;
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
          target_device_ids: pkg.target_device_ids,
          created_at: pkg.created_at
        });
      }

      // 14. Student ACK of received package checksum (STRICT target-list + session check)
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

      // 15. Student submission upload with durable storage, strict package/session/device check & conflict rejection
      if (req.method === "POST" && subPath === "/submissions") {
        const principal = this.requireAuth(req, res, { roles: ["student"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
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
          offlineRetryCount: body.offline_retry_count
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

      // 15b. Inspect durable receipt metadata or download raw submission bytes from disk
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
      return sendJson(res, err.status || 500, { error: err.message || "Lỗi máy chủ nội bộ." });
    }
  }
}

module.exports = { LanHubServer, isSafeLanBindHost, isLoopbackHost };
