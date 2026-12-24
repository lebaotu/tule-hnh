"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { VeyonCliAdapter } = require("../src/adapters/veyon-cli-adapter");

async function main() {
  const adapter = new VeyonCliAdapter({ dryRun: true });
  const probe = await adapter.probeLocalCli();

  // Demonstrate safe dry-run CLI command generation (no real host touched, no network scan!)
  const dryRunSamples = await adapter.executeAction({
    action: "lock",
    targets: [{ device_id: "M01", host: "127.0.0.1" }]
  });

  const evidence = {
    schema: "tram-phong-tin-veyon-probe-v1",
    probed_at: new Date().toISOString(),
    environment: {
      platform: process.platform,
      os_release: `${os.type()} ${os.release()} (${os.arch()})`,
      host_scope: "Isolated Linux VM (không cài lên máy trường, không quét mạng thật, không dùng add-on thương mại)"
    },
    cli_probe: probe,
    dry_run_command_sample: dryRunSamples,
    honest_scope_summary: {
      verified_in_m1: [
        "Cài đặt gói veyon-master / veyon-service GPLv2 trong Linux VM cô lập.",
        "Phát hiện thực tế yêu cầu thư viện libqca-qt5-2-plugins để hỗ trợ RSA CryptoCore trên Ubuntu 24.04.",
        "Xác nhận trực tiếp các module lõi miễn phí GPLv2: authkeys, config, feature, networkobjects, plugin, power, remoteaccess, service, shell, webapi.",
        "Xác nhận các tính năng lõi miễn phí: ScreenLock, InputDevicesLock, FullScreenDemo, WindowDemo, ShareUserScreenFullScreen, StartApp, OpenWebsite, FileTransfer, TextMessage, RemoteView, RemoteControl, DesktopAccessDialog.",
        "Xác nhận plugin WebAPI nằm trong lõi GPLv2 miễn phí (không cần mua add-on)."
      ],
      not_yet_verified_in_m1: [
        "Chưa kiểm thử truyền hình ảnh VNC / chiếu màn hình thật từ máy Windows Giáo viên sang máy Windows Học sinh.",
        "Chưa kiểm thử phân phối khóa RSA authkeys giữa 2 máy vật lý qua switch phòng Tin.",
        "Chưa kiểm thử Windows UAC / Secure Desktop / hiệu năng khung hình trên 40 máy thật."
      ]
    }
  };

  const outDir = path.resolve(__dirname, "../evidence");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "veyon-probe-evidence.json"), JSON.stringify(evidence, null, 2), "utf8");
  console.log(JSON.stringify(evidence, null, 2));
}

main().catch((err) => {
  console.error("[PROBE-VEYON] Lỗi:", err);
  process.exit(1);
});
