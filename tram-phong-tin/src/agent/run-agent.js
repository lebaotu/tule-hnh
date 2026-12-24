"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { StudentAgent } = require("./student-agent");
const { stripUtf8Bom } = require("../common/network");

async function main() {
  const args = new Set(process.argv.slice(2));
  const enrollOnly = args.has("--enroll-only");

  const cfgPath = process.env.STUDENT_CONFIG || null;
  const fileCfg = cfgPath && fs.existsSync(cfgPath)
    ? JSON.parse(stripUtf8Bom(fs.readFileSync(cfgPath, "utf8")))
    : {};

  const hubUrl = process.env.HUB_URL || fileCfg.hub_url || "http://127.0.0.1:4780";
  const roomId = process.env.ROOM_ID || fileCfg.room_id || "ROOM-DEMO-01";
  const deviceId = process.env.DEVICE_ID || fileCfg.device_id || "M01";
  const endpointHost = process.env.ENDPOINT_HOST || fileCfg.endpoint_host || "127.0.0.1";
  // Security rule: NEVER read raw one-time enrollment_code from persistent config files!
  const enrollmentCode = process.env.ENROLLMENT_CODE || null;
  const caCertPath = process.env.CA_CERT_PATH || fileCfg.ca_cert_path || null;
  const vaultDir = process.env.VAULT_DIR || fileCfg.vault_dir || path.resolve(__dirname, `../../.runtime/vault-${deviceId}`);

  const agent = new StudentAgent({
    hubUrl,
    roomId,
    deviceId,
    endpointHost,
    caCertPath,
    vaultDir,
    runtimeMode: "isolated_agent_process"
  });

  if (enrollOnly) {
    if (!enrollmentCode) {
      console.error("[STUDENT-AGENT] --enroll-only yêu cầu biến môi trường ENROLLMENT_CODE (mã ghép dùng 1 lần).");
      process.exit(1);
    }
    await agent.enroll(enrollmentCode);
    console.log(`[STUDENT-AGENT] ${deviceId} đã ghép nối 1 lần và lưu chứng thực bền vững tại ${vaultDir} (KHÔNG lưu mã ghép thô).`);
    process.exit(0);
  }

  // On normal startup/restart: reuse persisted device token if available (no expired pairing code needed!)
  if (enrollmentCode) {
    await agent.enroll(enrollmentCode);
  } else if (agent.loadPersistedCredentials()) {
    console.log(`[STUDENT-AGENT] ${deviceId} nạp chứng thực đã ghép từ ${vaultDir} (không cần dùng lại mã ghép 1 lần).`);
  } else {
    console.error("[STUDENT-AGENT] Chưa có chứng thực đã ghép và thiếu ENROLLMENT_CODE. Hãy ghép máy 1 lần trước.");
    process.exit(1);
  }

  agent.startLoops();
  const hbOk = await agent.sendHeartbeat();
  if (!hbOk && agent.authRevoked) {
    agent.stop();
    console.error(`[STUDENT-AGENT] ${deviceId} bị từ chối xác thực (đã thu hồi hoặc ghép lại); cần mã ghép mới từ giáo viên.`);
    process.exit(2);
  }
  console.log(`[STUDENT-AGENT] ${deviceId} đang hoạt động tới ${hubUrl} (TLS_CA=${Boolean(caCertPath)}, failsafe=in_memory_state_only)`);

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
