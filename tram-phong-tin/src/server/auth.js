"use strict";

const { randomId, randomSecret, signToken, verifyToken, sha256Hex } = require("../common/crypto");

/**
 * AuthManager handles per-device enrollment, per-session teacher/admin/student tokens,
 * instant revocation, room/device scope enforcement, and 2-step confirmation tokens
 * for destructive or class-wide actions (bulk lock, power shutdown, overwrite).
 */
class AuthManager {
  constructor({ signingSecret = null } = {}) {
    this.signingSecret = signingSecret || randomSecret(32);
    this.enrollmentCodes = new Map(); // code -> { room_id, device_id, expires_at, used }
    this.registeredDevices = new Map(); // `${room_id}:${device_id}` -> { device_secret_hash, registered_at, revoked }
    this.revokedJtis = new Set();
    this.confirmations = new Map(); // confirm_token -> { actor_id, room_id, action, target_key, expires_at, used }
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

  issueEnrollmentCode({ roomId, deviceId, ttlSeconds = 600 }) {
    const code = `ENR-${randomSecret(12)}`;
    this.enrollmentCodes.set(code, {
      room_id: roomId,
      device_id: deviceId,
      expires_at: Date.now() + ttlSeconds * 1000,
      used: false
    });
    return { enrollment_code: code, room_id: roomId, device_id: deviceId, expires_in_sec: ttlSeconds };
  }

  registerDevice({ roomId, deviceId, enrollmentCode, agentVersion = "0.1.0-m1", runtimeMode = "isolated_agent_process" }) {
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

    const deviceSecret = randomSecret(24);
    const key = `${roomId}:${deviceId}`;
    this.registeredDevices.set(key, {
      room_id: roomId,
      device_id: deviceId,
      device_secret_hash: sha256Hex(deviceSecret),
      agent_version: agentVersion,
      runtime_mode: runtimeMode,
      registered_at: new Date().toISOString(),
      revoked: false
    });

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
      device_secret: deviceSecret,
      token: signed.token,
      jti: signed.payload.jti,
      expires_at: new Date(signed.payload.exp * 1000).toISOString()
    };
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
