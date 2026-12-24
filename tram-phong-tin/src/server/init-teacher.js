"use strict";

/**
 * Dedicated teacher initialization CLI invoked by windows/install-teacher.ps1.
 * Avoids inline `node -e` and invalid `--cwd` flags; handles UTF-8 BOM safely and
 * uses pure-Node TLS generation (zero OpenSSL dependency).
 */
const fs = require("node:fs");
const path = require("node:path");
const { ensureInternalTlsMaterial } = require("../common/tls");
const { stripUtf8Bom, isStrictRfc1918Ipv4 } = require("../common/network");
const { AuthManager } = require("./auth");

function initTeacherFromConfig({ configPath, username, password, role = "admin" }) {
  if (!configPath || !fs.existsSync(configPath)) {
    throw new Error(`Không tìm thấy tệp cấu hình giáo viên: ${configPath}`);
  }
  if (!username || !password) {
    throw new Error("Thiếu tài khoản hoặc mật khẩu giáo viên khi khởi tạo.");
  }
  const cfg = JSON.parse(stripUtf8Bom(fs.readFileSync(configPath, "utf8")));
  const dataDir = cfg.data_dir || path.join(path.dirname(configPath), "data");
  const lanIps = isStrictRfc1918Ipv4(cfg.bind_host) ? [cfg.bind_host] : [];

  const tls = ensureInternalTlsMaterial({
    tlsDir: path.join(dataDir, "tls"),
    roomId: cfg.room_id || "ROOM-DEMO-01",
    lanIps
  });

  const auth = new AuthManager({
    storageDir: path.join(dataDir, "hub-data"),
    hubBindHost: cfg.bind_host || "127.0.0.1",
    allowedLanCidrs: Array.isArray(cfg.allowed_lan_cidrs) ? cfg.allowed_lan_cidrs : null
  });
  const user = auth.upsertUser({
    username,
    password,
    role,
    allowedRooms: [cfg.room_id || "ROOM-DEMO-01"]
  });

  return {
    user,
    ca_cert_path: tls.caCertPath,
    ca_fingerprint_sha256: tls.caInfo.fingerprint_sha256,
    tls_generator: tls.generator
  };
}

if (require.main === module) {
  try {
    const res = initTeacherFromConfig({
      configPath: process.env.TEACHER_CONFIG,
      username: process.env.INIT_TEACHER_USER,
      password: process.env.INIT_TEACHER_PASSWORD,
      role: process.env.INIT_TEACHER_ROLE || "admin"
    });
    console.log(`[OK] Khởi tạo tài khoản scrypt (${res.user.username}) và TLS nội bộ (${res.tls_generator}) thành công.`);
    console.log(`[OK] CA Certificate: ${res.ca_cert_path}`);
    console.log(`[OK] CA SHA-256 Pin: ${res.ca_fingerprint_sha256}`);
  } catch (err) {
    console.error("[INIT-TEACHER] Lỗi:", err.message);
    process.exit(1);
  }
}

module.exports = { initTeacherFromConfig };
