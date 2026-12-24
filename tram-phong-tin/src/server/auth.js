"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomId, randomSecret, signToken, verifyToken, sha256Hex, hashPassword, verifyPassword } = require("../common/crypto");
const { writeFileDurableSync } = require("./store");

const MAX_FAILED_LOGINS = 5;
const LOCKOUT_MS = 60_000;

/**
 * AuthManager (M2 hardened):
 * - Real teacher/admin authentication via scrypt password hashes + timing-safe verify
 *   + brute-force lockout + per-room allowed_rooms authorization.
 * - One-time pairing codes (enrollment_code) bound strictly to (room_id, device_id)
 *   plus optional registered endpoint_host for Veyon GPLv2 adapter mapping.
 * - Durable persistence of users & device auth/revocation records when storageDir is set.
 * - Instant token & device revocation + 2-step confirmation tokens.
 */
class AuthManager {
  constructor({ signingSecret = null, storageDir = null } = {}) {
    this.storageDir = storageDir ? path.resolve(storageDir) : null;
    this.signingSecret = signingSecret || this._loadOrCreateSigningSecret() || randomSecret(32);
    this.users = new Map(); // username -> { username, role, display_name, allowed_rooms, password_hash, created_at }
    this.loginFailures = new Map(); // username -> { count, locked_until }
    this.enrollmentCodes = new Map(); // code -> { room_id, device_id, endpoint_host, expires_at, used }
    this.registeredDevices = new Map(); // `${room_id}:${device_id}` -> { device_secret_hash, endpoint_host, registered_at, revoked }
    this.revokedJtis = new Set();
    this.confirmations = new Map();

    if (this.storageDir) {
      fs.mkdirSync(this.storageDir, { recursive: true });
      this._loadPersistedAuth();
    }
  }

  _loadOrCreateSigningSecret() {
    if (!this.storageDir) return null;
    const keyPath = path.join(this.storageDir, "hub-signing.key");
    if (fs.existsSync(keyPath)) {
      return fs.readFileSync(keyPath, "utf8").trim();
    }
    const secret = randomSecret(32);
    writeFileDurableSync(keyPath, secret);
    return secret;
  }

  _usersFile() {
    return path.join(this.storageDir, "users.json");
  }

  _devicesFile() {
    return path.join(this.storageDir, "devices-auth.json");
  }

  _persistUsers() {
    if (!this.storageDir) return;
    writeFileDurableSync(this._usersFile(), JSON.stringify([...this.users.values()], null, 2));
  }

  _persistDevices() {
    if (!this.storageDir) return;
    writeFileDurableSync(this._devicesFile(), JSON.stringify([...this.registeredDevices.entries()], null, 2));
  }

  _loadPersistedAuth() {
    if (fs.existsSync(this._usersFile())) {
      try {
        const list = JSON.parse(fs.readFileSync(this._usersFile(), "utf8"));
        for (const u of list) {
          if (u && u.username && u.password_hash) this.users.set(u.username, u);
        }
      } catch {
        // ignore
      }
    }
    if (fs.existsSync(this._devicesFile())) {
      try {
        const entries = JSON.parse(fs.readFileSync(this._devicesFile(), "utf8"));
        for (const [k, v] of entries) {
          if (k && v) this.registeredDevices.set(k, v);
        }
      } catch {
        // ignore
      }
    }
  }

  /**
   * Provisions a real teacher or admin account with scrypt-hashed password and room scope.
   */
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

    // Clear failure streak on valid credentials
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

  issueEnrollmentCode({ roomId, deviceId, endpointHost = "127.0.0.1", ttlSeconds = 600 }) {
    if (endpointHost && !/^[a-zA-Z0-9._:-]{1,128}$/.test(String(endpointHost))) {
      throw new Error("Địa chỉ endpoint_host không hợp lệ.");
    }
    const code = `ENR-${randomSecret(12)}`;
    this.enrollmentCodes.set(code, {
      room_id: roomId,
      device_id: deviceId,
      endpoint_host: String(endpointHost || "127.0.0.1"),
      expires_at: Date.now() + ttlSeconds * 1000,
      used: false
    });
    return {
      enrollment_code: code,
      room_id: roomId,
      device_id: deviceId,
      endpoint_host: String(endpointHost || "127.0.0.1"),
      expires_in_sec: ttlSeconds
    };
  }

  registerDevice({ roomId, deviceId, enrollmentCode, agentVersion = "0.2.0-m2", runtimeMode = "isolated_agent_process", endpointHost = null }) {
    const rec = this.enrollmentCodes.get(enrollmentCode);
    if (!rec) {
      return { ok: false, status: 401, error: "Mã đăng ký máy không tồn tại." };
    }
    if (rec.used) {
      return { ok: false, status: 401, error: "Mã đăng ký máy đã được sử dụng." };
    }
    if (Date.now() > rec.expires_at) {
      return { ok: false, status: 401, error: "Mã đăng ký máy đã hết hạn." };
    }
    if (rec.room_id !== roomId || rec.device_id !== deviceId) {
      return { ok: false, status: 403, error: "Mã đăng ký không khớp mã phòng hoặc mã máy." };
    }
    rec.used = true;

    const resolvedHost = endpointHost && /^[a-zA-Z0-9._:-]{1,128}$/.test(String(endpointHost))
      ? String(endpointHost)
      : (rec.endpoint_host || "127.0.0.1");

    const deviceSecret = randomSecret(24);
    const key = `${roomId}:${deviceId}`;
    this.registeredDevices.set(key, {
      room_id: roomId,
      device_id: deviceId,
      device_secret_hash: sha256Hex(deviceSecret),
      endpoint_host: resolvedHost,
      agent_version: agentVersion,
      runtime_mode: runtimeMode,
      registered_at: new Date().toISOString(),
      revoked: false
    });
    this._persistDevices();

    const signed = signToken(
      {
        role: "student",
        actor_id: deviceId,
        room_id: roomId,
        device_id: deviceId,
        runtime_mode: runtimeMode
      },
      this.signingSecret,
      14400
    );

    return {
      ok: true,
      device_id: deviceId,
      room_id: roomId,
      endpoint_host: resolvedHost,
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
    }
    return { ok: true, principal: res.payload };
  }

  revokeToken(jti) {
    if (jti) this.revokedJtis.add(jti);
  }

  revokeDevice(roomId, deviceId) {
    const key = `${roomId}:${deviceId}`;
    const reg = this.registeredDevices.get(key);
    if (reg) {
      reg.revoked = true;
    } else {
      this.registeredDevices.set(key, {
        room_id: roomId,
        device_id: deviceId,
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
