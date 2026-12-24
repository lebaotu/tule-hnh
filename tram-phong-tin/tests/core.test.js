"use strict";

const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

const { LanHubServer } = require("../src/server/lan-hub");
const { StudentAgent } = require("../src/agent/student-agent");
const { MockControlAdapter } = require("../src/adapters/mock-control-adapter");
const { VeyonCliAdapter } = require("../src/adapters/veyon-cli-adapter");
const { sha256Hex } = require("../src/common/crypto");
const { createEnvelope, AntiStaleWatermarkGuard } = require("../src/common/schema");

async function httpJson(url, method, token = null, body = null) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitFor(predicate, timeoutMs = 3000, stepMs = 40) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await predicate()) return true;
    await wait(stepMs);
  }
  return false;
}

describe("Trạm Điều Hành Phòng Tin — Bộ kiểm thử tự động lõi M1", () => {
  let tmpDir;
  let auditFile;
  let hub;
  let hubUrl;
  let teacherToken;
  let teacherJti;
  let agentM01;
  let agentM02;
  let agentM09;
  const issuedSecrets = [];

  before(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-phong-tin-test-"));
    auditFile = path.join(tmpDir, "audit.jsonl");

    hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      adapter: new MockControlAdapter(),
      auditFilePath: auditFile,
      heartbeatTimeoutMs: 1200,
      watchdogIntervalMs: 250,
      datasetKind: "synthetic"
    });
    const info = await hub.start();
    hubUrl = info.url;

    const login = await httpJson(`${hubUrl}/api/v1/auth/teacher-session`, "POST", null, {
      room_id: "ROOM-DEMO-01",
      role: "teacher",
      actor_id: "gv-test-01",
      password: "FAKE_TEST_PASSWORD_DO_NOT_LOG_999"
    });
    assert.equal(login.status, 200);
    teacherToken = login.data.token;
    teacherJti = login.data.jti;
    issuedSecrets.push(teacherToken, "FAKE_TEST_PASSWORD_DO_NOT_LOG_999");

    // Enroll 3 isolated student agents: M01 (Tổ 1), M02 (Tổ 1), M09 (Tổ 2)
    async function spawnAgent(deviceId) {
      const codeRes = await httpJson(`${hubUrl}/api/v1/auth/enrollment-code`, "POST", teacherToken, {
        room_id: "ROOM-DEMO-01",
        device_id: deviceId
      });
      assert.equal(codeRes.status, 201);
      issuedSecrets.push(codeRes.data.enrollment_code);
      const agent = new StudentAgent({
        hubUrl,
        roomId: "ROOM-DEMO-01",
        deviceId,
        vaultDir: path.join(tmpDir, `vault-${deviceId}`),
        heartbeatIntervalMs: 400,
        failsafeTimeoutMs: 800
      });
      const reg = await agent.enroll(codeRes.data.enrollment_code);
      issuedSecrets.push(reg.token, reg.device_secret);
      agent.startLoops();
      await agent.sendHeartbeat();
      return { agent, enrollmentCode: codeRes.data.enrollment_code };
    }

    const r1 = await spawnAgent("M01");
    agentM01 = r1.agent;
    const r2 = await spawnAgent("M02");
    agentM02 = r2.agent;
    const r9 = await spawnAgent("M09");
    agentM09 = r9.agent;

    // Wait for SSE connections to settle
    await wait(150);
  });

  after(async () => {
    if (agentM01) agentM01.stop();
    if (agentM02) agentM02.stop();
    if (agentM09) agentM09.stop();
    if (hub) await hub.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("TC01: Đăng ký máy dùng mã 1 lần thành công và từ chối tái sử dụng / sai phòng", async () => {
    const codeRes = await httpJson(`${hubUrl}/api/v1/auth/enrollment-code`, "POST", teacherToken, {
      room_id: "ROOM-DEMO-01",
      device_id: "M03"
    });
    assert.equal(codeRes.status, 201);
    const code = codeRes.data.enrollment_code;
    issuedSecrets.push(code);

    // Wrong device_id rejected
    const wrongDev = await httpJson(`${hubUrl}/api/v1/devices/register`, "POST", null, {
      room_id: "ROOM-DEMO-01",
      device_id: "M04",
      enrollment_code: code
    });
    assert.equal(wrongDev.status, 403);

    // Valid device succeeds once
    const okReg = await httpJson(`${hubUrl}/api/v1/devices/register`, "POST", null, {
      room_id: "ROOM-DEMO-01",
      device_id: "M03",
      enrollment_code: code
    });
    assert.equal(okReg.status, 201);
    issuedSecrets.push(okReg.data.token, okReg.data.device_secret);

    // Reusing the exact same enrollment code is rejected
    const reuse = await httpJson(`${hubUrl}/api/v1/devices/register`, "POST", null, {
      room_id: "ROOM-DEMO-01",
      device_id: "M03",
      enrollment_code: code
    });
    assert.equal(reuse.status, 401);
  });

  it("TC02: Chọn chính xác 1 máy, nhóm (Tổ 1) và toàn phòng — không ảnh hưởng máy ngoài phạm vi", async () => {
    // Target ONLY M01
    const single = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
      action: "notice",
      target_scope: { mode: "single", device_ids: ["M01"] },
      params: { message: "Chỉ gửi riêng M01" }
    });
    assert.equal(single.status, 200);
    assert.deepEqual(single.data.targets, ["M01"]);
    const gotM01 = await waitFor(() => agentM01.lastNotice === "Chỉ gửi riêng M01");
    assert.equal(gotM01, true);
    assert.notEqual(agentM02.lastNotice, "Chỉ gửi riêng M01");
    assert.notEqual(agentM09.lastNotice, "Chỉ gửi riêng M01");

    // Target ONLY group TO-1 (M01..M08) — M09 in TO-2 must remain untouched
    const groupRes = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
      action: "notice",
      target_scope: { mode: "group", group_id: "TO-1" },
      params: { message: "Thông báo riêng Tổ 1" }
    });
    assert.equal(groupRes.status, 200);
    assert.equal(groupRes.data.targets.includes("M01"), true);
    assert.equal(groupRes.data.targets.includes("M02"), true);
    assert.equal(groupRes.data.targets.includes("M09"), false);

    const gotGroup = await waitFor(
      () => agentM01.lastNotice === "Thông báo riêng Tổ 1" && agentM02.lastNotice === "Thông báo riêng Tổ 1"
    );
    assert.equal(gotGroup, true);
    assert.notEqual(agentM09.lastNotice, "Thông báo riêng Tổ 1");
  });

  it("TC03: Phân phối gói học liệu SB3/JSON có SHA-256 checksum & từ chối gói sai checksum", async () => {
    const sb3Content = Buffer.from(JSON.stringify({ format: "sb3-mock", project: "MeoDiChuyen", blocks: 12 }), "utf8");
    const checksum = sha256Hex(sb3Content);

    // Corrupt checksum rejected
    const badPkg = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/packages`, "POST", teacherToken, {
      title: "Gói hỏng",
      format: "sb3",
      filename: "bai-tap.sb3",
      content_base64: sb3Content.toString("base64"),
      checksum_sha256: "0".repeat(64),
      target_scope: { mode: "single", device_ids: ["M01"] }
    });
    assert.equal(badPkg.status, 400);

    // Valid checksum accepted & verified by isolated agent M01
    const okPkg = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/packages`, "POST", teacherToken, {
      title: "Bài thực hành Scratch mẫu",
      format: "sb3",
      filename: "bai-tap-mau.sb3",
      content_base64: sb3Content.toString("base64"),
      checksum_sha256: checksum,
      target_scope: { mode: "single", device_ids: ["M01"] }
    });
    assert.equal(okPkg.status, 201);
    const pkgId = okPkg.data.package_id;

    const acked = await waitFor(async () => {
      const st = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/state`, "GET", teacherToken);
      const found = st.data.packages.find((p) => p.package_id === pkgId);
      return found && found.verified_count === 1;
    });
    assert.equal(acked, true);
    assert.equal(agentM01.receivedPackages.has(pkgId), true);
    assert.equal(fs.existsSync(agentM01.receivedPackages.get(pkgId).path), true);
  });

  it("TC04 & TC05: Lưu bài cục bộ khi mất mạng LAN, reconnect tự nộp có receipt & nộp lại không nhân bản", async () => {
    // Simulate LAN disconnect on agent M01
    agentM01.setNetworkOffline(true);

    const workPayload = Buffer.from(JSON.stringify({ student: "HS-Mẫu-01", score_self: "completed", blocks: 24 }), "utf8");
    const saveRes = await agentM01.saveAndSubmitWork({
      packageId: "pkg-offline-test",
      filename: "bai-lam-m01.sb3",
      contentBuffer: workPayload
    });

    // Must be saved locally on disk and queued because network is offline
    assert.equal(fs.existsSync(saveRes.local_path), true);
    assert.equal(saveRes.flush.uploaded.length, 0);
    assert.equal(saveRes.flush.remaining, 1);

    // Reconnect LAN and flush queue
    agentM01.setNetworkOffline(false);
    const flushed = await agentM01.flushOfflineQueue();
    assert.equal(flushed.remaining, 0);
    assert.equal(flushed.uploaded.length, 1);
    const firstReceipt = flushed.uploaded[0];
    assert.equal(firstReceipt.checksum_sha256, saveRes.checksum_sha256);
    assert.equal(firstReceipt.deduplicated, false);
    assert.equal(firstReceipt.offline_retry_count >= 1, true);

    // Re-send exact same client_submission_id (simulating dropped ACK retry) -> MUST NOT duplicate!
    const dupRetry = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/submissions`, "POST", agentM01.token, {
      client_submission_id: saveRes.client_submission_id,
      package_id: "pkg-offline-test",
      filename: "bai-lam-m01.sb3",
      checksum_sha256: saveRes.checksum_sha256,
      content_base64: workPayload.toString("base64"),
      saved_locally_at: new Date().toISOString(),
      offline_retry_count: 2
    });
    assert.equal(dupRetry.status, 200);
    assert.equal(dupRetry.data.deduplicated, true);
    assert.equal(dupRetry.data.receipt_id, firstReceipt.receipt_id);

    const st = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/state`, "GET", teacherToken);
    const m01Receipts = st.data.submissions.filter((s) => s.client_submission_id === saveRes.client_submission_id);
    assert.equal(m01Receipts.length, 1);
  });

  it("TC06: Từ chối ngoài quyền (RBAC), chéo phòng (cross-room), token thu hồi & chặn bind WAN", async () => {
    // 1. Student token trying to execute teacher command -> 403
    const stuCmd = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", agentM01.token, {
      action: "lock",
      target_scope: { mode: "single", device_ids: ["M02"] }
    });
    assert.equal(stuCmd.status, 403);

    // 2. Teacher token scoped to ROOM-DEMO-01 trying to read ROOM-DEMO-02 -> 403
    const crossRoom = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-02/state`, "GET", teacherToken);
    assert.equal(crossRoom.status, 403);

    // 3. Student M01 trying to impersonate M02 heartbeat -> 403
    const impersonate = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/devices/M02/heartbeat`, "POST", agentM01.token, {
      status: "online"
    });
    assert.equal(impersonate.status, 403);

    // 4. Revoked token rejected immediately -> 401
    const tempLogin = await httpJson(`${hubUrl}/api/v1/auth/teacher-session`, "POST", null, {
      room_id: "ROOM-DEMO-01",
      role: "teacher",
      actor_id: "gv-temp-revoke"
    });
    issuedSecrets.push(tempLogin.data.token);
    const revokeRes = await httpJson(`${hubUrl}/api/v1/auth/revoke`, "POST", teacherToken, {
      room_id: "ROOM-DEMO-01",
      jti: tempLogin.data.jti
    });
    assert.equal(revokeRes.status, 200);
    const afterRevoke = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/state`, "GET", tempLogin.data.token);
    assert.equal(afterRevoke.status, 401);

    // 5. Refuse unsafe public/WAN bind host
    assert.throws(() => new LanHubServer({ host: "0.0.0.0", port: 0 }), /Chặn bind địa chỉ không an toàn/);
  });

  it("TC07: Khóa hàng loạt và tắt máy yêu cầu xác nhận 2 bước (428 -> confirm token dùng 1 lần)", async () => {
    const scopeAll = { mode: "all" };
    // Without confirmation_token -> 428
    const denied = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
      action: "lock",
      target_scope: scopeAll
    });
    assert.equal(denied.status, 428);
    assert.equal(denied.data.requires_confirmation, true);

    // Step 1: obtain single-use confirmation token
    const conf = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/commands/confirm`, "POST", teacherToken, {
      action: "lock",
      target_scope: scopeAll
    });
    assert.equal(conf.status, 201);
    const cToken = conf.data.confirmation_token;

    // Step 2: execute bulk lock
    const locked = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
      action: "lock",
      target_scope: scopeAll,
      confirmation_token: cToken
    });
    assert.equal(locked.status, 200);
    const m01Locked = await waitFor(() => agentM01.lockState === "locked_screen");
    assert.equal(m01Locked, true);

    // Reusing same confirmation token is rejected
    const replay = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
      action: "lock",
      target_scope: scopeAll,
      confirmation_token: cToken
    });
    assert.equal(replay.status, 428);
  });

  it("TC08: Fail-safe mở khóa tự động khi kết thúc tiết học VÀ khi mất kết nối mạng LAN", async () => {
    // Part A: session ends (stage = ket_thuc) -> auto unlock locked machines
    const endRes = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/session/stage`, "POST", teacherToken, {
      stage: "ket_thuc"
    });
    assert.equal(endRes.status, 200);
    assert.equal(endRes.data.failsafeUnlocked.includes("M01"), true);
    const unlockedOnEnd = await waitFor(() => agentM01.lockState === "unlocked");
    assert.equal(unlockedOnEnd, true);

    // Re-open session to thuc_hanh, lock M02, then simulate network drop on M02 -> local fail-safe unlock triggers!
    await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/session/stage`, "POST", teacherToken, { stage: "thuc_hanh" });
    await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
      action: "lock",
      target_scope: { mode: "single", device_ids: ["M02"] }
    });
    assert.equal(await waitFor(() => agentM02.lockState === "locked_screen"), true);

    agentM02.setNetworkOffline(true);
    const localFailsafe = await waitFor(() => agentM02.lockState === "unlocked", 3000, 100);
    assert.equal(localFailsafe, true);
    agentM02.setNetworkOffline(false);
    await agentM02.sendHeartbeat();
  });

  it("TC09: Chia sẻ màn hình hiển thị thông báo minh bạch và dừng chia sẻ tức thì", async () => {
    const start = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/screenshare/start`, "POST", teacherToken, {
      mode: "support_view_timed",
      target_scope: { mode: "single", device_ids: ["M01"] },
      ttl_sec: 120
    });
    assert.equal(start.status, 200);
    assert.match(start.data.screenshare.banner_text, /MINH BẠCH/);
    assert.equal(await waitFor(() => Boolean(agentM01.screenShareBanner)), true);

    const stop = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/screenshare/stop`, "POST", teacherToken, {});
    assert.equal(stop.status, 200);
    assert.equal(await waitFor(() => agentM01.screenShareBanner === null), true);
  });

  it("TC10: Nhật ký kiểm toán (audit.jsonl) KHÔNG chứa bất kỳ bí mật/token/mật khẩu nào", async () => {
    const leakScan = hub.audit.scanForLeaks(issuedSecrets);
    assert.equal(leakScan.clean, true, `Phát hiện rò rỉ bí mật trong audit log: ${leakScan.leaks.join(", ")}`);
    const raw = hub.audit.readRawLog();
    assert.equal(raw.includes("[REDACTED]"), true);
  });

  it("TC11: Adapter mô phỏng gắn nhãn rõ MÔ PHỎNG; VeyonCliAdapter dựng lệnh GPLv2 sạch không shell", async () => {
    const health = await httpJson(`${hubUrl}/api/v1/health`, "GET");
    assert.equal(health.data.adapter.mode, "MÔ PHỎNG");
    assert.equal(health.data.adapter.simulated, true);

    const veyon = new VeyonCliAdapter({ dryRun: true });
    assert.deepEqual(veyon.buildCliArgs("192.168.10.11", "lock"), ["feature", "start", "192.168.10.11", "ScreenLock"]);
    assert.throws(() => veyon.buildCliArgs("127.0.0.1; rm -rf /", "lock"), /Invalid target host/);
  });

  it("TC12: Liên thông Mạch Ngọc / 001 có schema v1, chặn ghi đè gói cũ và tách dữ liệu mẫu/thật", async () => {
    const p1 = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/bridges/export`, "POST", teacherToken, {
      target: "mach-ngoc"
    });
    assert.equal(p1.status, 200);
    assert.equal(p1.data.version, "1.0.0");
    assert.equal(p1.data.room_id, "ROOM-DEMO-01");
    assert.equal(p1.data.dataset_kind, "synthetic");

    const p2 = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/bridges/export`, "POST", teacherToken, {
      target: "mach-ngoc"
    });
    assert.equal(p2.data.seq, p1.data.seq + 1);

    // Accept newer packet (p2) first, then try ingesting older packet (p1) -> MUST REJECT!
    const guard = new AntiStaleWatermarkGuard("synthetic");
    assert.equal(guard.accept("mach-ngoc", p2.data).ok, true);
    const staleRes = guard.accept("mach-ngoc", p1.data);
    assert.equal(staleRes.ok, false);
    assert.equal(staleRes.code, "STALE_PACKET_REJECTED");

    // Trying to mix production packet into synthetic guard (or vice versa) -> MUST REJECT!
    const prodPacket = createEnvelope({
      roomId: "ROOM-DEMO-01",
      datasetKind: "production",
      seq: 99,
      payload: { test: true }
    });
    const mixRes = guard.accept("mach-ngoc", prodPacket);
    assert.equal(mixRes.ok, false);
    assert.equal(mixRes.code, "DATASET_KIND_MISMATCH");
  });

  it("TC13: Tiến trình hệ điều hành độc lập (run-agent.js) kết nối qua loopback TCP thật", async () => {
    const codeRes = await httpJson(`${hubUrl}/api/v1/auth/enrollment-code`, "POST", teacherToken, {
      room_id: "ROOM-DEMO-01",
      device_id: "M05"
    });
    assert.equal(codeRes.status, 201);
    const child = spawn(process.execPath, [path.resolve(__dirname, "../src/agent/run-agent.js")], {
      env: {
        ...process.env,
        HUB_URL: hubUrl,
        ROOM_ID: "ROOM-DEMO-01",
        DEVICE_ID: "M05",
        ENROLLMENT_CODE: codeRes.data.enrollment_code,
        VAULT_DIR: path.join(tmpDir, "vault-M05-proc")
      },
      stdio: "pipe"
    });

    try {
      const online = await waitFor(async () => {
        const st = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/state`, "GET", teacherToken);
        const m05 = st.data.devices.find((d) => d.device_id === "M05");
        return m05 && m05.status === "online" && m05.runtime_mode === "isolated_agent_process";
      }, 4000, 100);
      assert.equal(online, true);
    } finally {
      child.kill("SIGTERM");
    }
  });
});
