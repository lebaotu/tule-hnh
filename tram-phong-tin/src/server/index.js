"use strict";

const path = require("node:path");
const { LanHubServer } = require("./lan-hub");
const { MockControlAdapter } = require("../adapters/mock-control-adapter");
const { VeyonCliAdapter } = require("../adapters/veyon-cli-adapter");

async function main() {
  const host = process.env.HOST || "127.0.0.1";
  const port = Number(process.env.PORT || 4780);
  const adapterKind = process.env.CONTROL_ADAPTER || "mock";
  const adapter = adapterKind === "veyon-dryrun"
    ? new VeyonCliAdapter({ dryRun: true })
    : new MockControlAdapter();

  const runtimeRoot = path.resolve(__dirname, "../../.runtime");
  const auditFilePath = path.join(runtimeRoot, "audit.jsonl");
  const storageDir = path.join(runtimeRoot, "hub-data");
  const hub = new LanHubServer({ host, port, adapter, auditFilePath, storageDir, datasetKind: "synthetic" });
  const info = await hub.start();
  console.log(`[LAN-HUB] Đang chạy tại ${info.url}`);
  console.log(`[LAN-HUB] Adapter: ${adapter.describe().badge}`);
  console.log(`[LAN-HUB] Kho bền vững: ${storageDir} · Nhật ký đã lọc bí mật: ${auditFilePath}`);

  process.on("SIGINT", async () => {
    await hub.stop();
    process.exit(0);
  });
}

if (require.main === module) {
  main().catch((err) => {
    console.error("[LAN-HUB] Lỗi khởi động:", err.message);
    process.exit(1);
  });
}
