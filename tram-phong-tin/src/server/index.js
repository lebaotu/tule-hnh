"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { LanHubServer, isPrivateRfc1918Host } = require("./lan-hub");
const { MockControlAdapter } = require("../adapters/mock-control-adapter");
const { VeyonCliAdapter } = require("../adapters/veyon-cli-adapter");
const { ensureInternalTlsMaterial } = require("../common/tls");
const { stripUtf8Bom } = require("../common/network");

function loadConfigFile(configPath) {
  if (!configPath || !fs.existsSync(configPath)) return {};
  return JSON.parse(stripUtf8Bom(fs.readFileSync(configPath, "utf8")));
}

async function main() {
  const cfgPath = process.env.TEACHER_CONFIG || null;
  const fileCfg = loadConfigFile(cfgPath);

  const host = process.env.HOST || fileCfg.bind_host || "127.0.0.1";
  const port = Number(process.env.PORT || fileCfg.port || 4780);
  const roomId = process.env.ROOM_ID || fileCfg.room_id || "ROOM-DEMO-01";
  const adapterKind = process.env.CONTROL_ADAPTER || fileCfg.control_adapter || "mock";
  const realAuthEnabled = process.env.REAL_AUTH === "1" || Boolean(fileCfg.real_auth_enabled);
  const lanOptInConfirmed = process.env.LAN_OPT_IN_CONFIRMED === "1" || Boolean(fileCfg.lan_opt_in_confirmed);
  const realOsFailsafeVerified =
    process.env.REAL_OS_FAILSAFE_VERIFIED === "1" || Boolean(fileCfg.real_os_failsafe_verified);
  const allowedLanCidrs = Array.isArray(fileCfg.allowed_lan_cidrs) ? fileCfg.allowed_lan_cidrs : null;
  const tlsEnabled = process.env.TLS_ENABLED === "1" || Boolean(fileCfg.tls_enabled) || isPrivateRfc1918Host(host);

  const runtimeRoot = process.env.DATA_DIR || fileCfg.data_dir || path.resolve(__dirname, "../../.runtime");
  const auditFilePath = path.join(runtimeRoot, "audit.jsonl");
  const storageDir = path.join(runtimeRoot, "hub-data");
  const tlsDir = path.join(runtimeRoot, "tls");

  let adapter;
  if (adapterKind === "veyon-real") {
    adapter = new VeyonCliAdapter({
      dryRun: false,
      realOsFailsafeVerified,
      binaryPath: fileCfg.veyon_binary || null
    });
  } else if (adapterKind === "veyon-dryrun") {
    adapter = new VeyonCliAdapter({ dryRun: true, binaryPath: fileCfg.veyon_binary || null });
  } else {
    adapter = new MockControlAdapter();
  }

  let tlsConfig = null;
  if (tlsEnabled) {
    tlsConfig = ensureInternalTlsMaterial({
      tlsDir,
      roomId,
      lanIps: isPrivateRfc1918Host(host) ? [host] : []
    });
  }

  const hub = new LanHubServer({
    host,
    port,
    adapter,
    auditFilePath,
    storageDir,
    tlsConfig,
    realAuthEnabled,
    lanOptInConfirmed,
    allowedLanCidrs,
    realOsFailsafeVerified,
    datasetKind: fileCfg.dataset_kind || "synthetic"
  });

  if (process.env.INIT_TEACHER_USER && process.env.INIT_TEACHER_PASSWORD) {
    hub.auth.upsertUser({
      username: process.env.INIT_TEACHER_USER,
      password: process.env.INIT_TEACHER_PASSWORD,
      role: process.env.INIT_TEACHER_ROLE || "teacher",
      allowedRooms: [roomId]
    });
  }

  const info = await hub.start();
  console.log(
    `[LAN-HUB] Đang chạy tại ${info.url} (TLS=${info.tls_enabled}, RealAuth=${realAuthEnabled}, LANOptIn=${lanOptInConfirmed}, RealOsFailsafeVerified=${realOsFailsafeVerified})`
  );
  if (info.ca_fingerprint_sha256) {
    console.log(`[LAN-HUB] CA SHA-256 Pin: ${info.ca_fingerprint_sha256}`);
  }
  console.log(`[LAN-HUB] Adapter: ${adapter.describe().badge}`);
  console.log(`[LAN-HUB] Kho bền vững: ${storageDir} · Nhật ký đã lọc bí mật: ${auditFilePath}`);

  const shutdown = async () => {
    await hub.stop();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

if (require.main === module) {
  main().catch((err) => {
    console.error("[LAN-HUB] Lỗi khởi động:", err.message);
    process.exit(1);
  });
}

module.exports = { loadConfigFile };
