"use strict";

const path = require("node:path");
const { StudentAgent } = require("./student-agent");

async function main() {
  const hubUrl = process.env.HUB_URL || "http://127.0.0.1:4780";
  const roomId = process.env.ROOM_ID || "ROOM-DEMO-01";
  const deviceId = process.env.DEVICE_ID || "M01";
  const enrollmentCode = process.env.ENROLLMENT_CODE;
  const vaultDir = process.env.VAULT_DIR || path.resolve(__dirname, `../../.runtime/vault-${deviceId}`);

  if (!enrollmentCode) {
    console.error("[STUDENT-AGENT] Thiếu biến môi trường ENROLLMENT_CODE.");
    process.exit(1);
  }

  const agent = new StudentAgent({
    hubUrl,
    roomId,
    deviceId,
    vaultDir,
    runtimeMode: "isolated_agent_process"
  });

  await agent.enroll(enrollmentCode);
  agent.startLoops();
  await agent.sendHeartbeat();
  console.log(`[STUDENT-AGENT] ${deviceId} đã kết nối tới ${hubUrl} (vault: ${vaultDir})`);

  process.on("SIGTERM", () => {
    agent.stop();
    process.exit(0);
  });
  process.on("SIGINT", () => {
    agent.stop();
    process.exit(0);
  });
}

if (require.main === module) {
  main().catch((err) => {
    console.error("[STUDENT-AGENT] Lỗi:", err.message);
    process.exit(1);
  });
}
