"use strict";

/**
 * Dedicated verification script invoked by windows/verify-2pc-windows.ps1.
 * Eliminates `node -e ... --cwd` and safely verifies HTTPS TLS, bootstrap block,
 * real scrypt login, real-OS fail-safe gate status, and Veyon CLI availability.
 */
const fs = require("node:fs");
const http = require("node:http");
const https = require("node:https");
const { VeyonCliAdapter } = require("../src/adapters/veyon-cli-adapter");

function reqJson(urlStr, method, body, token, caPem) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const transport = u.protocol === "https:" ? https : http;
    const payload = body ? Buffer.from(JSON.stringify(body), "utf8") : null;
    const headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (payload) headers["Content-Length"] = payload.length;
    const opts = { protocol: u.protocol, hostname: u.hostname, port: u.port, path: u.pathname, method, headers };
    if (u.protocol === "https:") {
      opts.ca = caPem;
      opts.rejectUnauthorized = true;
    }
    const req = transport.request(opts, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        let data = {};
        try {
          data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        } catch {
          data = {};
        }
        resolve({ status: res.statusCode, data });
      });
    });
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function main() {
  const caPem = fs.readFileSync(process.env.VERIFY_CA, "utf8");
  const hub = String(process.env.VERIFY_HUB_URL || "https://127.0.0.1:4780").replace(/\/+$/, "");
  const roomId = process.env.VERIFY_ROOM_ID || "ROOM-DEMO-01";

  const health = await reqJson(`${hub}/api/v1/health`, "GET", null, null, caPem);
  console.log("[1] Health HTTPS TLS:", health.status, JSON.stringify({
    protocol: health.data.protocol,
    tls: health.data.tls && health.data.tls.tls_enabled,
    real_auth: health.data.real_auth_enabled,
    real_os_failsafe_verified: health.data.real_os_failsafe_verified,
    real_os_control_enabled: health.data.real_os_control_enabled,
    adapter_mode: health.data.adapter && health.data.adapter.mode
  }));

  const boot = await reqJson(`${hub}/api/v1/auth/teacher-session`, "POST", { room_id: roomId }, null, caPem);
  console.log("[2] Chặn bootstrap mẫu (kỳ vọng 403):", boot.status, boot.data.error_code || "");

  const login = await reqJson(
    `${hub}/api/v1/auth/login`,
    "POST",
    {
      username: process.env.VERIFY_USER,
      password: process.env.VERIFY_PASS,
      room_id: roomId
    },
    null,
    caPem
  );
  console.log("[3] Đăng nhập GV thật (kỳ vọng 200):", login.status, login.data.actor_id || login.data.error);

  const veyon = new VeyonCliAdapter({ dryRun: true });
  const probe = await veyon.probeLocalCli();
  console.log("[4] Kiểm tra Veyon CLI:", JSON.stringify({
    available: probe.available,
    version: probe.version || null,
    version_supported: probe.version_supported
  }));

  if (health.status !== 200 || boot.status !== 403 || login.status !== 200) {
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error("[VERIFY-HUB] Lỗi:", err.message);
    process.exit(1);
  });
}
