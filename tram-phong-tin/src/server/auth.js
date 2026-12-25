"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomId, randomSecret, signToken, verifyToken, sha256Hex, hashPassword, verifyPassword } = require("../common/crypto");
const {
  stripUtf8Bom,
  normalizeRemoteAddress,
  isLoopbackRemoteAddress,
  validateApprovedDeviceEndpointHost
} = require("../common/network");
const { writeFileDurableSync } = require("./store");

const MAX_FAILED_LOGINS = 5;
const LOCKOUT_MS = 60_000;

/**
 * AuthManager (M2 Hardened — D Audit fixes):
 * - Real teacher/admin authentication via scrypt password hashes + timing-safe verify
 *   + brute-force lockout + per-room allowed_rooms authorization.
 * - One-time pairing codes (enrollment_code) bound strictly to:
 *   (room_id, device_id, session_id, teacher-approved endpoint_host).
 *   * Student device CANNOT override endpoint_host during registration.
 *   * When pairing over real LAN (non-loopback socket), source IP MUST match approved endpoint_host.
 *   * Duplicate non-loopback endpoint_host across two active devices in the same room is rejected.
 *   * Codes automatically expire when the lesson session switches or ends.
 * - Durable persistence of:
 *   * users.json (scrypt hashes only)
 *   * devices-auth.json (including monotonic credential_version & revoked state)
 *   * revoked-tokens.json (revoked JTIs survive Hub restarts!)
 * - Re-enrolling a device bumps credential_version and revokes prior active JTI so ALL old
 *   device tokens become immediately invalid (both live and after Hub restart).
 */
class AuthManager {
  constructor({ signingSecret = null, storageDir = null, hubBindHost = "127.0.0.1", allowedLanCidrs = null, allowLoopbackEndpoint = true } = {}) {
    this.storageDir = storageDir ? path.resolve(storageDir) : null;
    this.hubBindHost = hubBindHost;
    this.allowLoopbackEndpoint = Boolean(allowLoopbackEndpoint);
    this.allowedLanCidrs = Array.isArray(allowedLanCidrs) ? [...allowedLanCidrs] : null;
    this.signingSecret = signingSecret || this._loadOrCreateSigningSecret() || randomSecret(32);
    this.users = new Map();
    this.loginFailures = new Map();
    this.enrollmentCodes = new Map();
    this.registeredDevices = new Map();
    this.revokedJtis = new Map(); // jti -> { revoked_at, reason }
    this.confirmations = new Map();

    if (this.storageDir) {
      fs.mkdirSync(this.storageDir, { recursive: true });
      this._loadPersistedAuth();
    }
  }

  setNetworkPolicy({ hubBindHost = this.hubBindHost, allowedLanCidrs = this.allowedLanCidrs } = {}) {
    this.hubBindHost = hubBindHost;
    this.allowedLanCidrs = Array.isArray(allowedLanCidrs) ? [...allowedLanCidrs] : null;
  }

  _loadOrCreateSigningSecret() {
    if (!this.storageDir) return null;
    const keyPath = path.join(this.storageDir, "hub-signing.key");
    if (fs.existsSync(keyPath)) {
      return stripUtf8Bom(fs.readFileSync(keyPath, "utf8")).trim();
    }
    const secret = randomSecret(32);
    writeFileDurableSync(keyPath, secret);
    try {
      fs.chmodSync(keyPath, 0o600);
    } catch {
      // ignore on platforms without POSIX chmod
    }
    return secret;
  }

  _usersFile() {
    return path.join(this.storageDir, "users.json");
  }

  _devicesFile() {
    return path.join(this.storageDir, "devices-auth.json");
  }

  _revokedTokensFile() {
    return path.join(this.storageDir, "revoked-tokens.json");
  }

  _persistUsers() {
    if (!this.storageDir) return;
    writeFileDurableSync(this._usersFile(), JSON.stringify([...this.users.values()], null, 2));
  }

  _persistDevices() {
    if (!this.storageDir) return;
    writeFileDurableSync(this._devicesFile(), JSON.stringify([...this.registeredDevices.entries()], null, 2));
  }

  _persistRevokedTokens() {
    if (!this.storageDir) return;
    writeFileDurableSync(this._revokedTokensFile(), JSON.stringify([...this.revokedJtis.entries()], null, 2));
  }

  _loadPersistedAuth() {
    if (fs.existsSync(this._usersFile())) {
      try {
        const list = JSON.parse(stripUtf8Bom(fs.readFileSync(this._usersFile(), "utf8")));
        for (const u of list) {
          if (u && u.username && u.password_hash) this.users.set(u.username, u);
        }
      } catch {
        // ignore corrupt optional cache
      }
    }
    if (fs.existsSync(this._devicesFile())) {
      try {
        const entries = JSON.parse(stripUtf8Bom(fs.readFileSync(this._devicesFile(), "utf8")));
        for (const [k, v] of entries) {
          if (k && v) {
            if (typeof v.credential_version !== "number") v.credential_version = 1;
            this.registeredDevices.set(k, v);
          }
        }
      } catch {
        // ignore
      }
    }
    if (fs.existsSync(this._revokedTokensFile())) {
      try {
        const entries = JSON.parse(stripUtf8Bom(fs.readFileSync(this._revokedTokensFile(), "utf8")));
        for (const entry of entries) {
          if (Array.isArray(entry) && entry[0]) {
            this.revokedJtis.set(entry[0], entry[1] || { revoked_at: new Date().toISOString() });
          } else if (typeof entry === "string") {
            this.revokedJtis.set(entry, { revoked_at: new Date().toISOString() });
          }
        }
      } catch {
        // ignore
      }
    }
  }

  upsertUser({ username, password, role = "teacher", displayName = null, allowedRooms = ["ROOM-DEMO-01"] }) {
    const uname = String(username || "").trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,40}$/.test(uname)) {
      throw new Error("Tên đăng nhập phải dài 3–40 ký tự (chỉ gồm a-z, 0-9, ., _, -).");
    }
    if (role !== "teacher" && role !== "admin") {
      throw new Error("Vai trò chỉ được là 'teacher' hoặc 'admin'.");
    }
    const record = {
      username: uname,
      role,
      display_name: String(displayName || uname).slice(0, 80),
      allowed_rooms: role === "admin" ? ["*"] : [...new Set(allowedRooms)],
      password_hash: hashPassword(password),
      created_at: new Date().toISOString()
    };
    this.users.set(uname, record);
    this._persistUsers();
    return {
      username: record.username,
      role: record.role,
      display_name: record.display_name,
      allowed_rooms: record.allowed_rooms
    };
  }

  listUsers() {
    return [...this.users.values()].map((u) => ({
      username: u.username,
      role: u.role,
      display_name: u.display_name,
      allowed_rooms: [...(u.allowed_rooms || [])],
      created_at: u.created_at
    }));
  }

  updateUserRooms(username, allowedRooms) {
    const uname = String(username || "").trim().toLowerCase();
    const user = this.users.get(uname);
    if (!user) {
      return { ok: false, status: 404, error_code: "USER_NOT_FOUND", error: `Không tìm thấy tài khoản '${uname}'.` };
    }
    if (user.role === "admin") {
      user.allowed_rooms = ["*"];
    } else {
      const rooms = Array.isArray(allowedRooms)
        ? [...new Set(allowedRooms.map((r) => String(r || "").trim().toUpperCase()).filter(Boolean))]
        : [];
      user.allowed_rooms = rooms;
    }
    this._persistUsers();
    return {
      ok: true,
      status: 200,
      user: {
        username: user.username,
        role: user.role,
        display_name: user.display_name,
        allowed_rooms: [...user.allowed_rooms]
      }
    };
  }

  isUserAllowedInRoom(principal, roomId) {
    if (!principal) return false;
    if (principal.role === "admin") return true;
    const uname = String(principal.actor_id || "").trim().toLowerCase();
    const user = this.users.get(uname);
    if (user && user.role !== "admin") {
      if (!user.allowed_rooms.includes("*") && !user.allowed_rooms.includes(roomId)) {
        return false;
      }
    }
    return principal.room_id === roomId;
  }

  getAllowedRoomsForPrincipal(principal) {
    if (!principal) return [];
    if (principal.role === "admin") return ["*"];
    const uname = String(principal.actor_id || "").trim().toLowerCase();
    const user = this.users.get(uname);
    if (user) return [...(user.allowed_rooms || [])];
    return principal.room_id ? [principal.room_id] : [];
  }

  authenticateUserLogin({ username, password, roomId, sessionId }) {
    const uname = String(username || "").trim().toLowerCase();
    const failState = this.loginFailures.get(uname);
    if (failState && failState.locked_until && Date.now() < failState.locked_until) {
      const waitSec = Math.ceil((failState.locked_until - Date.now()) / 1000);
      return {
        ok: false,
        status: 429,
        error_code: "AUTH_RATE_LIMITED",
        error: `Tài khoản tạm khóa do nhập sai nhiều lần. Vui lòng thử lại sau ${waitSec} giây.`
      };
    }

    const user = this.users.get(uname);
    if (!user || !verifyPassword(String(password || ""), user.password_hash)) {
      const nextCount = (failState ? failState.count : 0) + 1;
      const lockedUntil = nextCount >= MAX_FAILED_LOGINS ? Date.now() + LOCKOUT_MS : 0;
      this.loginFailures.set(uname, { count: nextCount, locked_until: lockedUntil });
      return {
        ok: false,
        status: 401,
        error_code: "INVALID_CREDENTIALS",
        error: "Sai tên đăng nhập hoặc mật khẩu."
      };
    }

    this.loginFailures.delete(uname);

    if (user.role !== "admin" && !user.allowed_rooms.includes("*") && !user.allowed_rooms.includes(roomId)) {
      return {
        ok: false,
        status: 403,
        error_code: "ROOM_NOT_ASSIGNED",
        error: `Tài khoản '${uname}' không được phân quyền điều hành phòng '${roomId}'.`
      };
    }

    const signed = this.issueStaffToken({
      role: user.role,
      actorId: user.username,
      roomId,
      sessionId
    });

    return {
      ok: true,
      role: user.role,
      actor_id: user.username,
      display_name: user.display_name,
      room_id: roomId,
      session_id: sessionId,
      jti: signed.payload.jti,
      token: signed.token
    };
  }

  issueStaffToken({ role = "teacher", actorId = "gv-demo-01", roomId = "ROOM-DEMO-01", sessionId = "SES-DEMO-01", ttlSeconds = 7200 }) {
    if (role !== "teacher" && role !== "admin") {
      throw new Error("Invalid staff role");
    }
    return signToken(
      { role, actor_id: actorId, room_id: roomId, session_id: sessionId },
      this.signingSecret,
      ttlSeconds
    );
  }

  _findEndpointConflict(roomId, deviceId, approvedHost) {
    if (!approvedHost || approvedHost === "127.0.0.1") return null;
    for (const reg of this.registeredDevices.values()) {
      if (reg.room_id === roomId && reg.device_id !== deviceId && !reg.revoked && reg.endpoint_host === approvedHost) {
        return reg.device_id;
      }
    }
    return null;
  }

  validateEndpoint(endpointHost) {
    return validateApprovedDeviceEndpointHost(endpointHost, {
      hubBindHost: this.hubBindHost,
      allowedLanCidrs: this.allowedLanCidrs,
      allowLoopbackEndpoint: this.allowLoopbackEndpoint
    });
  }

  issueEnrollmentCode({
    roomId,
    deviceId,
    sessionId = null,
    endpointHost = "127.0.0.1",
    ttlSeconds = 600,
    approvedBy = "teacher"
  }) {
    const check = this.validateEndpoint(endpointHost);
    if (!check.ok) {
      const err = new Error(check.error);
      err.status = 400;
      err.error_code = check.error_code;
      throw err;
    }

    const conflictDev = this._findEndpointConflict(roomId, deviceId, check.host);
    if (conflictDev) {
      const err = new Error(
        `Địa chỉ '${check.host}' đang thuộc máy '${conflictDev}' trong phòng '${roomId}'. Không được gán trùng IP cho '${deviceId}' (hãy thu hồi máy cũ trước nếu thay thế).`
      );
      err.status = 409;
      err.error_code = "ENDPOINT_HOST_CONFLICT";
      throw err;
    }

    const code = `ENR-${randomSecret(12)}`;
    this.enrollmentCodes.set(code, {
      room_id: roomId,
      device_id: deviceId,
      session_id: sessionId || null,
      endpoint_host: check.host,
      approved_by: approvedBy,
      expires_at: Date.now() + ttlSeconds * 1000,
      used: false,
      invalidated: false
    });
    return {
      enrollment_code: code,
      room_id: roomId,
      device_id: deviceId,
      session_id: sessionId || null,
      endpoint_host: check.host,
      expires_in_sec: ttlSeconds
    };
  }

  invalidateEnrollmentCodesForRoom(roomId, { sessionId = null, reason = "session_ended" } = {}) {
    let count = 0;
    for (const rec of this.enrollmentCodes.values()) {
      if (rec.room_id !== roomId) continue;
      if (sessionId && rec.session_id && rec.session_id !== sessionId) continue;
      if (!rec.used && !rec.invalidated) {
        rec.invalidated = true;
        rec.invalidated_reason = reason;
        count += 1;
      }
    }
    return count;
  }

  registerDevice({
    roomId,
    deviceId,
    enrollmentCode,
    currentSessionId = null,
    sessionActive = true,
    agentVersion = "0.2.0-m2",
    runtimeMode = "isolated_agent_process",
    endpointHost = null,
    remoteAddress = null
  }) {
    const rec = this.enrollmentCodes.get(enrollmentCode);
    if (!rec) {
      return { ok: false, status: 401, error_code: "ENROLLMENT_NOT_FOUND", error: "Mã đăng ký máy không tồn tại." };
    }
    if (rec.used) {
      return { ok: false, status: 401, error_code: "ENROLLMENT_ALREADY_USED", error: "Mã đăng ký máy đã được sử dụng." };
    }
    if (rec.invalidated) {
      return {
        ok: false,
        status: 401,
        error_code: "ENROLLMENT_SESSION_EXPIRED",
        error: "Mã ghép máy đã hết hiệu lực do phiên học kết thúc hoặc đã chuyển phiên mới."
      };
    }
    if (Date.now() > rec.expires_at) {
      return { ok: false, status: 401, error_code: "ENROLLMENT_EXPIRED", error: "Mã đăng ký máy đã hết hạn." };
    }
    if (sessionActive === false) {
      return {
        ok: false,
        status: 409,
        error_code: "ENROLLMENT_SESSION_INACTIVE",
        error: "Phiên tiết học hiện không hoạt động; không thể ghép máy bằng mã cũ."
      };
    }
    if (rec.session_id && currentSessionId && rec.session_id !== currentSessionId) {
      return {
        ok: false,
        status: 401,
        error_code: "ENROLLMENT_SESSION_MISMATCH",
        error: "Mã ghép máy thuộc phiên tiết học cũ và đã hết hiệu lực."
      };
    }
    if (rec.room_id !== roomId || rec.device_id !== deviceId) {
      return { ok: false, status: 403, error_code: "ENROLLMENT_SCOPE_MISMATCH", error: "Mã đăng ký không khớp mã phòng hoặc mã máy." };
    }

    // Strict Teacher-Approved Endpoint Binding:
    // Student device can NEVER change or redirect endpoint_host away from what teacher approved!
    const approvedHost = rec.endpoint_host || "127.0.0.1";
    const approvedCheck = this.validateEndpoint(approvedHost);
    if (!approvedCheck.ok) {
      return { ok: false, status: 403, error_code: approvedCheck.error_code, error: approvedCheck.error };
    }

    if (endpointHost !== null && endpointHost !== undefined && String(endpointHost).trim() !== "") {
      const requestedHost = String(endpointHost).trim();
      if (requestedHost !== approvedHost) {
        return {
          ok: false,
          status: 403,
          error_code: "ENDPOINT_HOST_MISMATCH",
          error: `Thiết bị không được tự thay đổi địa chỉ (yêu cầu '${requestedHost}' khác địa chỉ GV đã phê duyệt '${approvedHost}').`
        };
      }
    }

    // When registering over a real non-loopback LAN connection, require source IP == approvedHost
    const normRemote = normalizeRemoteAddress(remoteAddress);
    if (normRemote && !isLoopbackRemoteAddress(normRemote) && approvedHost !== "127.0.0.1" && normRemote !== approvedHost) {
      return {
        ok: false,
        status: 403,
        error_code: "SOURCE_IP_MISMATCH",
        error: `Kết nối đến từ IP '${normRemote}' không khớp địa chỉ '${approvedHost}' mà giáo viên đã phê duyệt cho ${deviceId}.`
      };
    }

    // Re-check conflict in case another device took this IP before pairing completed
    const conflictDev = this._findEndpointConflict(roomId, deviceId, approvedHost);
    if (conflictDev) {
      return {
        ok: false,
        status: 409,
        error_code: "ENDPOINT_HOST_CONFLICT",
        error: `Địa chỉ '${approvedHost}' đang được gán cho máy '${conflictDev}'.`
      };
    }

    rec.used = true;

    const key = `${roomId}:${deviceId}`;
    const prev = this.registeredDevices.get(key);
    const nextCredentialVersion = ((prev && typeof prev.credential_version === "number") ? prev.credential_version : 0) + 1;

    // Immediately revoke any previously active JTI on re-enrollment (durable on disk)
    const previousJti = prev && prev.active_jti ? prev.active_jti : null;
    if (previousJti) {
      this.revokedJtis.set(previousJti, {
        revoked_at: new Date().toISOString(),
        reason: "device_re_enrolled"
      });
      this._persistRevokedTokens();
    }

    const deviceSecret = randomSecret(24);
    const signed = signToken(
      {
        role: "student",
        actor_id: deviceId,
        room_id: roomId,
        device_id: deviceId,
        cv: nextCredentialVersion,
        runtime_mode: runtimeMode
      },
      this.signingSecret,
      14400
    );

    this.registeredDevices.set(key, {
      room_id: roomId,
      device_id: deviceId,
      device_secret_hash: sha256Hex(deviceSecret),
      endpoint_host: approvedHost,
      approved_by: rec.approved_by || "teacher",
      credential_version: nextCredentialVersion,
      active_jti: signed.payload.jti,
      agent_version: agentVersion,
      runtime_mode: runtimeMode,
      registered_at: new Date().toISOString(),
      revoked: false
    });
    this._persistDevices();

    return {
      ok: true,
      device_id: deviceId,
      room_id: roomId,
      endpoint_host: approvedHost,
      credential_version: nextCredentialVersion,
      previous_jti_revoked: previousJti,
      device_secret: deviceSecret,
      token: signed.token,
      jti: signed.payload.jti,
      expires_at: new Date(signed.payload.exp * 1000).toISOString()
    };
  }

  getDeviceEndpointHost(roomId, deviceId) {
    const reg = this.registeredDevices.get(`${roomId}:${deviceId}`);
    return (reg && reg.endpoint_host) || null;
  }

  authenticateBearer(authHeader) {
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return { ok: false, status: 401, error: "Thiếu tiêu đề xác thực Bearer." };
    }
    const token = authHeader.slice(7).trim();
    const res = verifyToken(token, this.signingSecret);
    if (!res.valid) {
      return { ok: false, status: 401, error: `Token không hợp lệ (${res.reason}).` };
    }
    if (this.revokedJtis.has(res.payload.jti)) {
      return { ok: false, status: 401, error: "Phiên/token đã bị thu hồi (revoked)." };
    }
    if (res.payload.role === "student") {
      const reg = this.registeredDevices.get(`${res.payload.room_id}:${res.payload.device_id}`);
      if (!reg || reg.revoked) {
        return { ok: false, status: 401, error: "Thiết bị chưa đăng ký hoặc đã bị thu hồi quyền." };
      }
      // Previously persisted simulation credentials cannot be reused on physical LAN.
      if (!this.validateEndpoint(reg.endpoint_host || "127.0.0.1").ok) {
        return { ok: false, status: 401, error: "Địa chỉ máy đã ghép không còn thuộc phạm vi mạng an toàn; cần GV ghép lại." };
      }
      const expectedCv = typeof reg.credential_version === "number" ? reg.credential_version : 1;
      if (res.payload.cv !== expectedCv) {
        return {
          ok: false,
          status: 401,
          error: "Token thiết bị cũ đã bị vô hiệu do ghép nối lại hoặc thu hồi quyền."
        };
      }
    }
    return { ok: true, principal: res.payload };
  }

  revokeToken(jti, reason = "manual_revoke") {
    if (!jti) return;
    this.revokedJtis.set(jti, {
      revoked_at: new Date().toISOString(),
      reason
    });
    this._persistRevokedTokens();
  }

  revokeDevice(roomId, deviceId) {
    const key = `${roomId}:${deviceId}`;
    const reg = this.registeredDevices.get(key);
    if (reg) {
      reg.revoked = true;
      reg.revoked_at = new Date().toISOString();
      reg.credential_version = ((typeof reg.credential_version === "number" ? reg.credential_version : 1) + 1);
      if (reg.active_jti) {
        this.revokedJtis.set(reg.active_jti, {
          revoked_at: reg.revoked_at,
          reason: "device_revoked"
        });
        this._persistRevokedTokens();
      }
    } else {
      this.registeredDevices.set(key, {
        room_id: roomId,
        device_id: deviceId,
        credential_version: 2,
        revoked: true,
        revoked_at: new Date().toISOString()
      });
    }
    this._persistDevices();
  }

  isDeviceRevoked(roomId, deviceId) {
    const reg = this.registeredDevices.get(`${roomId}:${deviceId}`);
    return Boolean(reg && reg.revoked);
  }

  createConfirmation({ actorId, roomId, action, targetKey, warningMessage = "" }) {
    const confirmationToken = randomId("cfm");
    this.confirmations.set(confirmationToken, {
      actor_id: actorId,
      room_id: roomId,
      action,
      target_key: targetKey,
      warning: warningMessage,
      expires_at: Date.now() + 60_000,
      used: false
    });
    return {
      confirmation_token: confirmationToken,
      action,
      target_key: targetKey,
      warning: warningMessage,
      expires_in_sec: 60
    };
  }

  consumeConfirmation({ confirmationToken, actorId, roomId, action, targetKey }) {
    if (!confirmationToken) {
      return { ok: false, error: "Tác vụ nhạy cảm (khóa hàng loạt / tắt máy / ghi đè) yêu cầu xác nhận 2 bước." };
    }
    const rec = this.confirmations.get(confirmationToken);
    if (!rec) return { ok: false, error: "Mã xác nhận 2 bước không tồn tại." };
    if (rec.used) return { ok: false, error: "Mã xác nhận 2 bước đã được sử dụng." };
    if (Date.now() > rec.expires_at) return { ok: false, error: "Mã xác nhận 2 bước đã hết hạn." };
    if (rec.actor_id !== actorId || rec.room_id !== roomId || rec.action !== action || rec.target_key !== targetKey) {
      return { ok: false, error: "Mã xác nhận 2 bước không khớp hành động hoặc phạm vi máy." };
    }
    rec.used = true;
    return { ok: true };
  }
}

module.exports = { AuthManager };
