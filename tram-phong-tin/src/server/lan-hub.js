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

function isSafeLanBindHost(host) {
  if (host === "127.0.0.1" || host === "::1" || host === "localhost") return true;
  if (process.env.ALLOW_LAN_BIND === "1") {
    return /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);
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
    heartbeatTimeoutMs = 8000,
    watchdogIntervalMs = 1000,
    datasetKind = "synthetic"
  } = {}) {
    if (!isSafeLanBindHost(host)) {
      throw new Error(
        `Chặn bind địa chỉ không an toàn '${host}'. Chỉ cho phép 127.0.0.1 (hoặc LAN RFC1918 khi đặt ALLOW_LAN_BIND=1). Không mở cổng điều khiển ra Internet.`
      );
    }
    this.host = host;
    this.port = port;
    this.adapter = adapter || new MockControlAdapter();
    this.auth = new AuthManager();
    this.store = new ClassroomStore({ datasetKind });
    this.audit = new AuditLogger({ filePath: auditFilePath });
    this.heartbeatTimeoutMs = heartbeatTimeoutMs;
    this.watchdogIntervalMs = watchdogIntervalMs;

    this.sseClients = new Set(); // { res, roomId, role, deviceId }
    this.server = http.createServer((req, res) => this.handleRequest(req, res));
    this.watchdogTimer = null;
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

  runWatchdogTick() {
    const now = Date.now();
    for (const room of this.store.rooms.values()) {
      let changed = false;
      for (const dev of room.devices.values()) {
        if (dev.status === "online" && dev.last_seen_ms > 0 && now - dev.last_seen_ms > this.heartbeatTimeoutMs) {
          dev.status = "offline";
          changed = true;
          if (dev.lock_state !== "unlocked" || dev.focus_mode) {
            dev.lock_state = "unlocked";
            dev.focus_mode = false;
            this.audit.record({
              roomId: room.room_id,
              sessionId: room.session.session_id,
              actorRole: "system",
              actorId: "watchdog",
              action: "failsafe_unlock_disconnect",
              targets: [dev.device_id],
              outcome: "failsafe_triggered",
              adapterMode: this.adapter.describe().mode,
              detail: `Tự động mở khóa fail-safe cho ${dev.device_id} do quá hạn heartbeat (${this.heartbeatTimeoutMs}ms).`
            });
          }
        }
      }
      // Auto-expire transparent screenshare sessions
      if (room.screenshare.active && room.screenshare.expires_at && now > Date.parse(room.screenshare.expires_at)) {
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
          dev.screen_share_state = "idle";
          dev.screen_share_banner = null;
        }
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
        this.watchdogTimer = setInterval(() => this.runWatchdogTick(), this.watchdogIntervalMs);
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
    for (const client of this.sseClients) {
      try {
        client.res.end();
      } catch {
        // ignore
      }
    }
    this.sseClients.clear();
    return new Promise((resolve) => {
      this.server.close(() => resolve());
    });
  }

  requireAuth(req, res, { roles = ["teacher", "admin", "student"], roomId = null, deviceId = null } = {}) {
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
      // Static Teacher Console UI
      if (req.method === "GET" && !pathname.startsWith("/api/")) {
        return this.serveConsoleStatic(req, res, pathname);
      }

      // 1. Health & Adapter Descriptor
      if (req.method === "GET" && pathname === "/api/v1/health") {
        return sendJson(res, 200, {
          ok: true,
          service: "tram-phong-tin-lan-hub",
          version: "0.1.0-m1",
          dataset_kind: this.store.datasetKind,
          bind_host: this.host,
          adapter: this.adapter.describe()
        });
      }

      // 2. Local M1 POC teacher/admin bootstrap session (synthetic loopback only)
      if (req.method === "POST" && pathname === "/api/v1/auth/teacher-session") {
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
          detail: "Khởi tạo phiên điều hành cục bộ M1 (dữ liệu mẫu).",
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
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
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
          agentVersion: body.agent_version || "0.1.0-m1",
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
          agentVersion: body.agent_version || "0.1.0-m1",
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

      // 5. Revoke token or device immediately
      if (req.method === "POST" && pathname === "/api/v1/auth/revoke") {
        const body = await readJsonBody(req);
        const roomId = body.room_id || "ROOM-DEMO-01";
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        if (body.jti) this.auth.revokeToken(body.jti);
        if (body.device_id) {
          this.auth.revokeDevice(roomId, body.device_id);
          const room = this.store.getRoom(roomId);
          const dev = room && room.devices.get(body.device_id);
          if (dev) dev.status = "offline";
        }
        this.audit.record({
          roomId,
          sessionId: principal.session_id,
          actorRole: principal.role,
          actorId: principal.actor_id,
          action: "auth_revoke",
          targets: body.device_id ? [body.device_id] : [],
          outcome: "allowed",
          adapterMode: "CORE_LAN",
          detail: `Thu hồi quyền ${body.device_id || body.jti || "phiên"}.`
        });
        return sendJson(res, 200, { ok: true, revoked: true });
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
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const snapshot = this.store.getRoomSnapshot(roomId, this.adapter.describe(), this.audit.recent(30, roomId));
        return sendJson(res, 200, snapshot);
      }

      // 7. SSE realtime stream (Teacher Console & Student Agents)
      if (req.method === "GET" && subPath === "/events") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin", "student"], roomId });
        if (!principal) return;
        res.writeHead(200, {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive"
        });
        res.write(`event: connected\ndata: ${JSON.stringify({ room_id: roomId, role: principal.role, actor_id: principal.actor_id })}\n\n`);
        const client = {
          res,
          roomId,
          role: principal.role,
          deviceId: principal.device_id || null
        };
        this.sseClients.add(client);
        req.on("close", () => {
          this.sseClients.delete(client);
        });
        return;
      }

      // 8. Advance/set Dòng tiết học stage (ket_thuc triggers fail-safe unlock + stop-share)
      if (req.method === "POST" && subPath === "/session/stage") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const result = this.store.setLessonStage(roomId, body.stage);
        if (!result.ok) return sendJson(res, 400, { error: result.error });

        if (result.failsafeUnlocked.length > 0) {
          await this.adapter.executeAction({
            action: "unlock",
            targets: result.failsafeUnlocked,
            params: { reason: "session_ended_failsafe" }
          });
          this.broadcastEvent(
            roomId,
            "command",
            {
              command_id: randomId("cmd"),
              action: "unlock",
              reason: "session_ended_failsafe",
              adapter_mode: this.adapter.describe().mode,
              simulated: this.adapter.describe().simulated
            },
            { onlyDeviceIds: result.failsafeUnlocked }
          );
          this.audit.record({
            roomId,
            sessionId: room.session.session_id,
            actorRole: "system",
            actorId: "session_failsafe",
            action: "failsafe_unlock_session_end",
            targets: result.failsafeUnlocked,
            outcome: "failsafe_triggered",
            adapterMode: this.adapter.describe().mode,
            detail: `Tự động mở khóa fail-safe ${result.failsafeUnlocked.length} máy khi kết thúc tiết học.`
          });
        }
        if (result.stoppedShare) {
          this.broadcastEvent(roomId, "screenshare_stopped", { reason: "session_ended" });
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

      // 9. Student device heartbeat
      const hbMatch = /^\/devices\/([^/]+)\/heartbeat$/.exec(subPath);
      if (req.method === "POST" && hbMatch) {
        const deviceId = decodeURIComponent(hbMatch[1]);
        const principal = this.requireAuth(req, res, { roles: ["student"], roomId, deviceId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const dev = this.store.recordHeartbeat(roomId, deviceId, body);
        if (!dev) return sendJson(res, 404, { error: "Thiết bị không tồn tại." });
        return sendJson(res, 200, {
          ok: true,
          server_time: new Date().toISOString(),
          session_active: room.session.active,
          session_stage: room.session.stage,
          desired_lock_state: dev.lock_state,
          screenshare: room.screenshare.active && room.screenshare.targets.includes(deviceId)
            ? { active: true, banner_text: room.screenshare.banner_text, mode: room.screenshare.mode }
            : { active: false }
        });
      }

      // 10. Step-1 confirmation for bulk lock / power_shutdown / overwrite
      if (req.method === "POST" && subPath === "/commands/confirm") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const targets = this.store.resolveTargets(room, body.target_scope);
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
        return sendJson(res, 201, { ...conf, target_count: targets.length });
      }

      // 11. Dispatch targeted classroom command (single / group / all)
      if (req.method === "POST" && subPath === "/commands") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const action = body.action;
        const targets = this.store.resolveTargets(room, body.target_scope);
        if (targets.length === 0) {
          return sendJson(res, 400, { error: "Không có máy mục tiêu nào khớp phạm vi đã chọn." });
        }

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

        const targetIds = targets.map((d) => d.device_id);
        for (const dev of targets) {
          if (action === "lock") dev.lock_state = "locked_screen";
          if (action === "unlock") {
            dev.lock_state = "unlocked";
            dev.focus_mode = false;
          }
          if (action === "focus_on") {
            dev.focus_mode = true;
            dev.lock_state = "focus_mode";
          }
          if (action === "focus_off") {
            dev.focus_mode = false;
            if (dev.lock_state === "focus_mode") dev.lock_state = "unlocked";
          }
          if (action === "notice") dev.last_notice = String((body.params && body.params.message) || "").slice(0, 240);
          if (action === "open_allowed_app") dev.active_app = String((body.params && body.params.app_id) || "scratch-offline");
        }

        const commandId = randomId("cmd");
        this.broadcastEvent(
          roomId,
          "command",
          {
            command_id: commandId,
            action,
            params: body.params || {},
            targets: targetIds,
            adapter_mode: adapterRes.mode,
            simulated: adapterRes.simulated,
            issued_at: new Date().toISOString()
          },
          { onlyDeviceIds: targetIds }
        );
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
          detail: `Gửi lệnh '${action}' tới ${targetIds.length} máy (${targetKey}).`
        });

        return sendJson(res, 200, {
          ok: adapterRes.ok,
          command_id: commandId,
          action,
          targets: targetIds,
          adapter_mode: adapterRes.mode,
          simulated: adapterRes.simulated,
          adapter_results: adapterRes.results
        });
      }

      // 12. Transparent screen-share start & immediate stop
      if (req.method === "POST" && subPath === "/screenshare/start") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const mode = body.mode || "broadcast_teacher"; // broadcast_teacher | broadcast_student | support_view_timed
        const targets = this.store.resolveTargets(room, body.target_scope || { mode: "all" });
        if (targets.length === 0) return sendJson(res, 400, { error: "Không có máy nhận chia sẻ." });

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
          dev.screen_share_state = mode === "support_view_timed" ? "viewing_by_teacher" : "receiving_broadcast";
          dev.screen_share_banner = bannerText;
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
          adapter_mode: adapterRes.mode,
          simulated: adapterRes.simulated
        });
      }

      if (req.method === "POST" && subPath === "/screenshare/stop") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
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
          dev.screen_share_state = "idle";
          dev.screen_share_banner = null;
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
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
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
          title: pkg.title,
          format: pkg.format,
          filename: pkg.filename,
          size_bytes: pkg.size_bytes,
          checksum_sha256: pkg.checksum_sha256,
          target_device_ids: pkg.target_device_ids,
          created_at: pkg.created_at
        });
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
          actualChecksum: body.checksum_sha256
        });
        if (!ack.ok) return sendJson(res, ack.status, { error: ack.error });
        this.broadcastEvent(roomId, "state_changed", { reason: "package_ack", package_id: packageId, device_id: principal.device_id }, { onlyStaff: true });
        return sendJson(res, 200, ack.delivery);
      }

      // 15. Student submission upload with idempotent receipt & SHA-256 verification
      if (req.method === "POST" && subPath === "/submissions") {
        const principal = this.requireAuth(req, res, { roles: ["student"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const resSub = this.store.recordSubmission(roomId, {
          clientSubmissionId: body.client_submission_id,
          packageId: body.package_id,
          deviceId: principal.device_id,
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
          return sendJson(res, resSub.status, { error: resSub.error });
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
          detail: `Biên nhận ${resSub.receipt.receipt_id} (${resSub.receipt.filename}, sha256=${resSub.receipt.checksum_sha256.slice(0, 12)}…, retry=${resSub.receipt.offline_retry_count}, dedup=${resSub.receipt.deduplicated}).`
        });
        this.broadcastEvent(roomId, "state_changed", { reason: "submission", receipt: resSub.receipt }, { onlyStaff: true });
        return sendJson(res, resSub.status, resSub.receipt);
      }

      // 16. Bridge export & anti-stale-overwrite verification for Mạch Ngọc / 001
      if (req.method === "POST" && subPath === "/bridges/export") {
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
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
        const principal = this.requireAuth(req, res, { roles: ["teacher", "admin"], roomId });
        if (!principal) return;
        const body = await readJsonBody(req);
        const decision = this.store.bridgeGuard.accept(body.stream_key || "default", body.packet);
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
          return sendJson(res, 409, decision);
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

module.exports = { LanHubServer, isSafeLanBindHost };
