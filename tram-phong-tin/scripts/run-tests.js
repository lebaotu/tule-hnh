"use strict";

/**
 * Unified Test Runner (M2 Hardened — D Audit Finding 5):
 * - Runs Portable Suite (`core.test.js`, `hardening.test.js`, `m2.test.js`) separately from
 *   Veyon OS Integration Suite (`veyon-os.test.js`).
 * - Reports explicit PASS / SKIP / FAIL counts for each suite and overall Veyon OS gate status.
 * - NEVER fakes PASS when Veyon CLI is missing; fails immediately if ANY test fails OR if
 *   ANY portable test is skipped.
 */
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");

function parseNodeTestSummary(output) {
  const pick = (key) => {
    const m = new RegExp(`^#\\s+${key}\\s+(\\d+)`, "m").exec(output);
    return m ? Number(m[1]) : 0;
  };
  return {
    tests: pick("tests"),
    pass: pick("pass"),
    fail: pick("fail"),
    skipped: pick("skipped"),
    cancelled: pick("cancelled")
  };
}

function runSuite(label, testFiles) {
  const args = ["--test", ...testFiles];
  const res = spawnSync(process.execPath, args, {
    cwd: ROOT,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"]
  });
  const combined = `${res.stdout || ""}\n${res.stderr || ""}`;
  process.stdout.write(res.stdout || "");
  if (res.stderr) process.stderr.write(res.stderr);
  const summary = parseNodeTestSummary(combined);
  return {
    label,
    exitCode: res.status === null ? 1 : res.status,
    ...summary
  };
}

function main() {
  const portableFiles = ["tests/core.test.js", "tests/hardening.test.js", "tests/m2.test.js"];
  const veyonFiles = ["tests/veyon-os.test.js"];

  console.log("=== [1/2] PORTABLE SUITE (Không phụ thuộc Veyon CLI / OpenSSL) ===");
  const portable = runSuite("PORTABLE", portableFiles);

  console.log("\n=== [2/2] VEYON OS INTEGRATION SUITE (Phụ thuộc nhị phân veyon-cli/veyon-wcli) ===");
  const veyon = runSuite("VEYON_OS", veyonFiles);

  const veyonGateStatus =
    veyon.fail > 0
      ? "FAILED"
      : veyon.skipped > 0
        ? "SKIPPED_MISSING_VEYON_CLI_GATE_OPEN"
        : veyon.pass > 0
          ? "VERIFIED_ON_HOST_CLI_ONLY_WINDOWS_2PC_STILL_OPEN"
          : "UNKNOWN";

  const totalPass = portable.pass + veyon.pass;
  const totalSkip = portable.skipped + veyon.skipped;
  const totalFail = portable.fail + veyon.fail;

  console.log("\n==============================================================");
  console.log("TỔNG HỢP KẾT QUẢ KIỂM THỬ (PASS / SKIP / FAIL — TRUNG THỰC)");
  console.log("--------------------------------------------------------------");
  console.log(`PORTABLE SUITE : PASS=${portable.pass} | SKIP=${portable.skipped} | FAIL=${portable.fail} (total=${portable.tests})`);
  console.log(`VEYON OS SUITE : PASS=${veyon.pass} | SKIP=${veyon.skipped} | FAIL=${veyon.fail} (total=${veyon.tests})`);
  console.log(`TỔNG CỘNG      : PASS=${totalPass} | SKIP=${totalSkip} | FAIL=${totalFail}`);
  console.log(`VEYON OS GATE  : ${veyonGateStatus}`);
  console.log("==============================================================");

  if (portable.exitCode !== 0 || portable.fail > 0 || portable.skipped > 0) {
    console.error("[FAIL] Portable suite có lỗi hoặc bị skip không hợp lệ.");
    process.exit(1);
  }
  if (veyon.exitCode !== 0 || veyon.fail > 0) {
    console.error("[FAIL] Veyon OS integration suite thất bại.");
    process.exit(1);
  }
}

main();
