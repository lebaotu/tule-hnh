"use strict";

/**
 * Dedicated Veyon OS Integration Test Suite (separated from portable suite).
 * - NEVER fakes PASS when `veyon-cli` / `veyon-wcli.exe` is missing on the host.
 * - Uses native `t.skip(...)` so the test runner reports explicit SKIP and keeps
 *   the Veyon OS verification gate visibly OPEN when the binary is absent.
 */
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { VeyonCliAdapter } = require("../src/adapters/veyon-cli-adapter");

describe("Trạm Điều Hành Phòng Tin — Bộ kiểm thử tích hợp Veyon CLI trên OS thật (không nằm trong suite portable)", () => {
  it("VO-01: Xác minh nhị phân veyon-cli GPLv2 thật (>= 4.5.0), đủ tính năng lõi & 0 add-on thương mại", async (t) => {
    const adapter = new VeyonCliAdapter({ dryRun: true });
    const probe = await adapter.probeLocalCli();
    if (!probe.available) {
      t.skip(
        `Máy kiểm thử chưa cài ${adapter.binaryPath} (${probe.error || "ENOENT"}) — KHÔNG coi là PASS; cổng kiểm định Veyon OS vẫn đang mở.`
      );
      return;
    }
    assert.equal(probe.version_supported, true, `Phiên bản Veyon (${probe.version}) phải >= ${probe.min_supported_version}`);
    assert.equal(probe.commercial_addons_used, false);
    assert.equal(probe.has_authkeys_plugin, true);
    assert.equal(probe.has_screenlock_feature, true);
    assert.equal(probe.has_demo_feature, true);
    assert.equal(probe.has_text_message, true);
  });

  it("VO-02: Gọi veyon-cli thật tới cổng loopback đóng (127.0.0.1:19999) báo lỗi trung thực (ok=false, real_os_control=false)", async (t) => {
    const probeAdapter = new VeyonCliAdapter({ dryRun: true });
    const probe = await probeAdapter.probeLocalCli();
    if (!probe.available) {
      t.skip(
        `Máy kiểm thử chưa cài ${probeAdapter.binaryPath} — bỏ qua kiểm tra thực thi thật (KHÔNG giả lập PASS).`
      );
      return;
    }
    const realAdapter = new VeyonCliAdapter({
      dryRun: false,
      realOsFailsafeVerified: true,
      commandTimeoutMs: 2500
    });
    const res = await realAdapter.executeAction({
      action: "lock",
      targets: [{ device_id: "M01", host: "127.0.0.1:19999" }]
    });
    assert.equal(res.mode, "VEYON_CLI_GPLV2");
    assert.equal(res.ok, false);
    assert.equal(res.real_os_control, false);
  });
});
