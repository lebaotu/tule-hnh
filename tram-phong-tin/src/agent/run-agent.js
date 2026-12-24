"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { StudentAgent } = require("./student-agent");

async function main() {
  const cfgPath = process.env.STUDENT_CONFIG || null;
  const fileCfg = cfgPath && fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, "utf8")) : {};

  const hubUrl = process.env.HUB_URL || fileCfg.hub_url || "http://127.0.0.1:4780";
  const roomId = process.env.ROOM_ID || fileCfg.room_id || "ROOM-DEMO-01";
  const deviceId = process.env.DEVICE_ID || fileCfg.device_id || "M01";
  const endpointHost = process.env.ENDPOINT_HOST || fileCfg.endpoint_host || "127.0.0.1";
  const enrollmentCode = process.env.ENROLLMENT_CODE || fileCfg.enrollment_code;
  const caCertPath = process.env.CA_CERT_PATH || fileCfg.ca_cert_path || null;
  const vaultDir = process.env.VAULT_DIR || fileCfg.vault_dir || path.resolve(__dirname, `../../.runtime/vault-${deviceId}`);

  if (!enrollmentCode) {
    console.error("[STUDENT-AGENT] Thiếu mã ghép máy dùng 1 lần (ENROLLMENT_CODE).");
    process.exit(1);
  }

  const agent = new StudentAgent({
    hubUrl,
    roomId,
    deviceId,
    endpointHost,
    caCertPath,
    vaultDir,
    runtimeMode: "isolated_agent_process"
  });

  await agent.enroll(enrollmentCode);
  agent.startLoops();
  await agent.sendHeartbeat();
  console.log(`[STUDENT-AGENT] ${deviceId} đã ghép nối thành công tới ${hubUrl} (TLS_CA=${Boolean(caCertPath)}, vault=${vaultDir})`);

  const shutdown = () => {
    agent.stop();
    process.exit(0);
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

if (require.main === module) {
  main().catch((err) => {
    console.error("[STUDENT-AGENT] Lỗi:", err.message);
    process.exit(1);
  });
}
