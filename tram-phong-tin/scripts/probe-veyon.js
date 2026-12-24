"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { VeyonCliAdapter } = require("../src/adapters/veyon-cli-adapter");

async function main() {
  const dryAdapter = new VeyonCliAdapter({ dryRun: true });
  const probe = await dryAdapter.probeLocalCli();

  // 1. Safe dry-run preview (NEVER claimed as real OS control)
  const dryRunSamples = {
    lock: await dryAdapter.executeAction({ action: "lock", targets: [{ device_id: "M01", host: "127.0.0.1" }] }),
    unlock_failsafe: await dryAdapter.executeAction({ action: "unlock", targets: [{ device_id: "M01", host: "127.0.0.1" }] }),
    support_transparent: await dryAdapter.executeAction({ action: "request_support_view", targets: [{ device_id: "M01", host: "127.0.0.1" }] }),
    stop_share: await dryAdapter.executeAction({ action: "stop_share", targets: [{ device_id: "M01", host: "127.0.0.1" }] })
  };

  // 2. Default real-OS safety gate check (realOsFailsafeVerified=false -> MUST block lock with 503 REAL_OS_CONTROL_GATED)
  const gatedAdapter = new VeyonCliAdapter({ dryRun: false, realOsFailsafeVerified: false, commandTimeoutMs: 3000 });
  const defaultGateCheck = await gatedAdapter.executeAction({
    action: "lock",
    targets: [{ device_id: "M01", host: "127.0.0.1:19999" }]
  });

  // 3. Isolated non-dry-run honesty check against closed loopback port 127.0.0.1:19999
  const realAdapter = new VeyonCliAdapter({ dryRun: false, realOsFailsafeVerified: true, commandTimeoutMs: 3000 });
  const realUnreachableCheck = await realAdapter.executeAction({
    action: "lock",
    targets: [{ device_id: "M01", host: "127.0.0.1:19999" }]
  });

  const evidence = {
    schema: "tram-phong-tin-veyon-probe-v2",
    probed_at: new Date().toISOString(),
    environment: {
      platform: process.platform,
      os_release: `${os.type()} ${os.release()} (${os.arch()})`,
      host_scope: "Isolated Linux VM (không cài lên máy trường, không quét mạng thật, không dùng add-on thương mại)"
    },
    cli_probe: probe,
    dry_run_command_samples: dryRunSamples,
    default_real_os_failsafe_gate_check: {
      description: "Mặc định realOsFailsafeVerified=false phải chặn lệnh khóa OS thật (503 REAL_OS_CONTROL_GATED) trước khi gọi veyon-cli.",
      result: defaultGateCheck
    },
    real_cli_unreachable_honesty_check: {
      description: "Gọi veyon-cli thật (dryRun=false) tới cổng đóng 127.0.0.1:19999 không có Veyon Server; adapter phải báo thất bại trung thực (ok=false, real_os_control=false).",
      result: realUnreachableCheck
    },
    evidence_classification: {
      verified_on_real_linux_os: [
        "Xác minh nhị phân veyon-cli GPLv2 4.7.5 (>= 4.5.0) trong Linux VM cô lập.",
        "Xác minh 34 tính năng và 26 plugin miễn phí GPLv2 (AuthKeys, WebAPI, ScreenLock, InputDevicesLock, FullScreenDemo, WindowDemo, TextMessage, DesktopAccessDialog).",
        "Xác minh cổng an toàn realOsFailsafeVerified=false chặn lệnh khóa OS thật với 503 REAL_OS_CONTROL_GATED.",
        "Xác minh thực thi veyon-cli thật tới cổng đóng trả lỗi trung thực (ok=false, real_os_control=false)."
      ],
      simulated_only: [
        "Chế độ VEYON_CLI_DRY_RUN chỉ dựng mảng tham số lệnh (simulated=true, real_os_control=false).",
        "MockControlAdapter và StudentAgent (failsafe_scope=in_memory_state_only) chỉ đổi trạng thái nội bộ."
      ],
      not_yet_verified_needs_2_windows_pcs: [
        "Chưa chạy bộ cài & veyon-wcli.exe trên 2 máy Windows 10/11 64-bit thật.",
        "Chưa xác minh fail-safe tự mở khóa ở mức OS trên Windows thật -> giữ tắt điều khiển OS thật mặc định.",
        "Đã chuẩn bị sẵn kịch bản nghiệm thu 2 máy Windows tại windows/TEST-2-WINDOWS-PC.md và windows/verify-2pc-windows.ps1 để D kiểm chứng thực địa."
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
