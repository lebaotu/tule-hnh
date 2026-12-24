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

  const auditFilePath = path.resolve(__dirname, "../../.runtime/audit.jsonl");
  const hub = new LanHubServer({ host, port, adapter, auditFilePath });
  const info = await hub.start();
  console.log(`[LAN-HUB] Đang chạy tại ${info.url}`);
  console.log(`[LAN-HUB] Adapter: ${adapter.describe().badge}`);
  console.log(`[LAN-HUB] Dữ liệu: synthetic (MẪU) · Nhật ký đã lọc bí mật: ${auditFilePath}`);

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
