"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");

const { LanHubServer } = require("../src/server/lan-hub");
const { StudentAgent } = require("../src/agent/student-agent");
const { MockControlAdapter } = require("../src/adapters/mock-control-adapter");
const { sha256Hex } = require("../src/common/crypto");
const { createEnvelope } = require("../src/common/schema");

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

async function waitFor(predicate, timeoutMs = 4000, stepMs = 25) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await predicate()) return true;
    await wait(stepMs);
  }
  return false;
}

describe("Kiểm thử khắc phục 5 hạng mục nghiệm thu độc lập của D (M1 Hardening)", () => {
  it("D1: Lưu bền vững nguyên tệp + SHA-256 + biên nhận trên đĩa, tải lại đúng byte sau khởi động lại Hub, không xóa hàng đợi trước biên nhận bền vững & nộp song song khi reconnect", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-d1-"));
    const storageDir = path.join(tmpDir, "hub-data");
    const signingSecret = "synthetic-restart-test-signing-secret-only";

    let hub1 = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir,
      signingSecret,
      auditFilePath: path.join(tmpDir, "audit.jsonl"),
      datasetKind: "synthetic"
    });
    const info1 = await hub1.start();

    const login1 = await httpJson(`${info1.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
    const teacherToken1 = login1.data.token;

    // Enroll M01
    const enr = await httpJson(`${info1.url}/api/v1/auth/enrollment-code`, "POST", teacherToken1, {
      room_id: "ROOM-DEMO-01",
      device_id: "M01"
    });
    const agent = new StudentAgent({
      hubUrl: info1.url,
      roomId: "ROOM-DEMO-01",
      deviceId: "M01",
      vaultDir: path.join(tmpDir, "vault-M01"),
      heartbeatIntervalMs: 5000,
      failsafeTimeoutMs: 5000
    });
    await agent.enroll(enr.data.enrollment_code);

    // Distribute package to M01
    const pkgBytes = Buffer.from("PK\x03\x04SCRATCH_SB3_TEMPLATE_BYTES_0123456789", "binary");
    const pkgRes = await httpJson(`${info1.url}/api/v1/rooms/ROOM-DEMO-01/packages`, "POST", teacherToken1, {
      title: "Mẫu SB3 nhị phân",
      format: "sb3",
      filename: "mau-bai-1.sb3",
      content_base64: pkgBytes.toString("base64"),
      checksum_sha256: sha256Hex(pkgBytes),
      target_scope: { mode: "single", device_ids: ["M01"] }
    });
    assert.equal(pkgRes.status, 201);

    // 1. Offline save -> queue MUST retain item while offline (no premature delete!)
    agent.setNetworkOffline(true);
    const rawBinaryWork = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x00, 0xff, 0xaa, 0x55, ...Buffer.from("SB3-STUDENT-WORK-M01")]);
    const expectedSha = sha256Hex(rawBinaryWork);
    const saved = await agent.saveAndSubmitWork({
      packageId: pkgRes.data.package_id,
      sessionId: pkgRes.data.session_id,
      filename: "san-pham-m01.sb3",
      contentBuffer: rawBinaryWork
    });
    assert.equal(agent.readQueue().length, 1, "Hàng đợi phải giữ nguyên khi chưa có biên nhận bền vững");

    // Also test: if Hub runs WITHOUT durable storage, agent refuses to delete queue item!
    const nonDurableHub = new LanHubServer({ host: "127.0.0.1", port: 0, storageDir: null, datasetKind: "synthetic" });
    const ndInfo = await nonDurableHub.start();
    try {
      const ndLogin = await httpJson(`${ndInfo.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const ndEnr = await httpJson(`${ndInfo.url}/api/v1/auth/enrollment-code`, "POST", ndLogin.data.token, {
        room_id: "ROOM-DEMO-01",
        device_id: "M01"
      });
      const ndAgent = new StudentAgent({
        hubUrl: ndInfo.url,
        roomId: "ROOM-DEMO-01",
        deviceId: "M01",
        vaultDir: path.join(tmpDir, "vault-nd-M01")
      });
      await ndAgent.enroll(ndEnr.data.enrollment_code);
      const ndPkg = await httpJson(`${ndInfo.url}/api/v1/rooms/ROOM-DEMO-01/packages`, "POST", ndLogin.data.token, {
        title: "ND",
        format: "json",
        filename: "nd.json",
        content_base64: Buffer.from("{}").toString("base64"),
        checksum_sha256: sha256Hex("{}"),
        target_scope: { mode: "single", device_ids: ["M01"] }
      });
      const ndRes = await ndAgent.saveAndSubmitWork({
        packageId: ndPkg.data.package_id,
        sessionId: ndPkg.data.session_id,
        filename: "nd-sub.json",
        contentBuffer: Buffer.from("{\"ok\":1}")
      });
      assert.equal(ndRes.flush.remaining, 1, "Không được xóa hàng đợi nếu Hub không xác nhận durable=true");
      assert.equal(ndAgent.readQueue().length, 1);
      ndAgent.stop();
    } finally {
      await nonDurableHub.stop();
    }

    // 2. Reconnect & trigger CONCURRENT parallel flushOfflineQueue() + concurrent raw POST storm!
    agent.setNetworkOffline(false);
    const [f1, f2, rawRace] = await Promise.all([
      agent.flushOfflineQueue(),
      agent.flushOfflineQueue(),
      httpJson(`${info1.url}/api/v1/rooms/ROOM-DEMO-01/submissions`, "POST", agent.token, {
        client_submission_id: saved.client_submission_id,
        package_id: pkgRes.data.package_id,
        session_id: pkgRes.data.session_id,
        device_id: "M01",
        filename: "san-pham-m01.sb3",
        checksum_sha256: expectedSha,
        content_base64: rawBinaryWork.toString("base64"),
        saved_locally_at: new Date().toISOString(),
        offline_retry_count: 1
      })
    ]);
    assert.equal(agent.readQueue().length, 0, "Hàng đợi chỉ xóa sạch sau khi nhận biên nhận bền vững");
    assert.equal(f1.remaining, 0);
    assert.equal(f2.remaining, 0);
    assert.equal(rawRace.ok, true);
    const receiptId = rawRace.data.receipt_id;
    assert.equal(rawRace.data.durable, true);

    // 3. STOP Hub completely and RESTART a brand-new Hub on the SAME storageDir!
    agent.stop();
    await hub1.stop();

    const hub2 = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir,
      signingSecret,
      auditFilePath: path.join(tmpDir, "audit.jsonl"),
      datasetKind: "synthetic"
    });
    const info2 = await hub2.start();
    try {
      const login2 = await httpJson(`${info2.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const st2 = await httpJson(`${info2.url}/api/v1/rooms/ROOM-DEMO-01/state`, "GET", login2.data.token);
      assert.equal(st2.data.submissions.length, 1, "Sau khi khởi động lại Hub phải nạp lại đúng 1 biên nhận bền vững");
      assert.equal(st2.data.submissions[0].receipt_id, receiptId);
      assert.equal(st2.data.submissions[0].checksum_sha256, expectedSha);

      // Download raw binary submission from restarted Hub and verify exact byte-for-byte match!
      const dlRes = await fetch(`${info2.url}/api/v1/rooms/ROOM-DEMO-01/submissions/${receiptId}/download`, {
        headers: { Authorization: `Bearer ${login2.data.token}` }
      });
      assert.equal(dlRes.status, 200);
      assert.equal(dlRes.headers.get("x-checksum-sha256"), expectedSha);
      const downloadedBuf = Buffer.from(await dlRes.arrayBuffer());
      assert.deepEqual(downloadedBuf, rawBinaryWork, "Nội dung tải lại sau khi khởi động lại Hub phải trùng từng byte!");
    } finally {
      await hub2.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("D2: ACK chỉ chấp nhận máy trong danh sách phát; bài nộp kiểm đúng gói/phiên/máy; cùng client_submission_id khác nội dung trả 409 CONFLICT", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-d2-"));
    const hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir: path.join(tmpDir, "hub-data"),
      datasetKind: "synthetic"
    });
    const info = await hub.start();

    try {
      const login = await httpJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const teacherToken = login.data.token;

      async function regDevice(deviceId) {
        const c = await httpJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", teacherToken, {
          room_id: "ROOM-DEMO-01",
          device_id: deviceId
        });
        const r = await httpJson(`${info.url}/api/v1/devices/register`, "POST", null, {
          room_id: "ROOM-DEMO-01",
          device_id: deviceId,
          enrollment_code: c.data.enrollment_code
        });
        return r.data.token;
      }

      const tokM01 = await regDevice("M01");
      const tokM02 = await regDevice("M02");

      // Distribute package ONLY to M01
      const pkgBuf = Buffer.from("{\"bai\":1}", "utf8");
      const pkgSha = sha256Hex(pkgBuf);
      const pkg = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/packages`, "POST", teacherToken, {
        title: "Gói riêng M01",
        format: "json",
        filename: "rieng-m01.json",
        content_base64: pkgBuf.toString("base64"),
        checksum_sha256: pkgSha,
        target_scope: { mode: "single", device_ids: ["M01"] }
      });
      assert.equal(pkg.status, 201);

      // M02 NOT in target list -> ACK rejected 403!
      const badAck = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/packages/${pkg.data.package_id}/ack`, "POST", tokM02, {
        verified: true,
        checksum_sha256: pkgSha,
        session_id: pkg.data.session_id
      });
      assert.equal(badAck.status, 403);

      // M01 IN target list -> ACK succeeds 200!
      const okAck = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/packages/${pkg.data.package_id}/ack`, "POST", tokM01, {
        verified: true,
        checksum_sha256: pkgSha,
        session_id: pkg.data.session_id
      });
      assert.equal(okAck.status, 200);

      const contentA = Buffer.from("BAI_LAM_A_BAN_DAU", "utf8");
      const contentB = Buffer.from("BAI_LAM_B_KHAC_NOI_DUNG", "utf8");

      // M02 submitting for M01's package -> 403!
      const wrongTargetSub = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/submissions`, "POST", tokM02, {
        client_submission_id: "sub-wrong-target",
        package_id: pkg.data.package_id,
        session_id: pkg.data.session_id,
        device_id: "M02",
        filename: "m02.sb3",
        checksum_sha256: sha256Hex(contentA),
        content_base64: contentA.toString("base64")
      });
      assert.equal(wrongTargetSub.status, 403);

      // Non-existent package -> 404!
      const missingPkgSub = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/submissions`, "POST", tokM01, {
        client_submission_id: "sub-missing-pkg",
        package_id: "pkg-khong-ton-tai",
        session_id: pkg.data.session_id,
        device_id: "M01",
        filename: "m01.sb3",
        checksum_sha256: sha256Hex(contentA),
        content_base64: contentA.toString("base64")
      });
      assert.equal(missingPkgSub.status, 404);

      // Wrong session_id -> 409!
      const wrongSessionSub = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/submissions`, "POST", tokM01, {
        client_submission_id: "sub-wrong-session",
        package_id: pkg.data.package_id,
        session_id: "SES-ROOM-DEMO-01-999",
        device_id: "M01",
        filename: "m01.sb3",
        checksum_sha256: sha256Hex(contentA),
        content_base64: contentA.toString("base64")
      });
      assert.equal(wrongSessionSub.status, 409);

      // Valid submission A with id="sub-shared-01" -> 201 Created
      const subA = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/submissions`, "POST", tokM01, {
        client_submission_id: "sub-shared-01",
        package_id: pkg.data.package_id,
        session_id: pkg.data.session_id,
        device_id: "M01",
        filename: "m01.sb3",
        checksum_sha256: sha256Hex(contentA),
        content_base64: contentA.toString("base64")
      });
      assert.equal(subA.status, 201);

      // SAME client_submission_id="sub-shared-01" with DIFFERENT content B -> MUST return 409 CONFLICT, NOT old receipt!
      const conflictB = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/submissions`, "POST", tokM01, {
        client_submission_id: "sub-shared-01",
        package_id: pkg.data.package_id,
        session_id: pkg.data.session_id,
        device_id: "M01",
        filename: "m01.sb3",
        checksum_sha256: sha256Hex(contentB),
        content_base64: contentB.toString("base64")
      });
      assert.equal(conflictB.status, 409);
      assert.equal(conflictB.data.error_code, "SUBMISSION_ID_CONFLICT");
      assert.equal(conflictB.data.receipt_id, undefined, "Không được trả biên nhận cũ khi xung đột nội dung!");
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("D3: Thu hồi quyền đóng SSE đang mở + chặn lệnh kế tiếp; heartbeat 401/timeout mở khóa+bỏ focus+dừng chia sẻ; chuyển phiên giải phóng thực & vô hiệu token phiên cũ", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-d3-"));
    const adapter = new MockControlAdapter();
    const hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      adapter,
      storageDir: path.join(tmpDir, "hub-data"),
      datasetKind: "synthetic"
    });
    const info = await hub.start();

    try {
      const login1 = await httpJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, {
        room_id: "ROOM-DEMO-01",
        actor_id: "gv-main"
      });
      const teacherToken1 = login1.data.token;

      // Secondary teacher token with open SSE stream -> revoke MUST close active SSE stream & block next command
      const loginTemp = await httpJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, {
        room_id: "ROOM-DEMO-01",
        actor_id: "gv-temp"
      });
      let staffSseClosed = false;
      const u = new URL(`${info.url}/api/v1/rooms/ROOM-DEMO-01/events`);
      const staffSseReq = http.get(
        { hostname: u.hostname, port: u.port, path: u.pathname, headers: { Authorization: `Bearer ${loginTemp.data.token}` } },
        (res) => {
          res.on("end", () => { staffSseClosed = true; });
          res.on("close", () => { staffSseClosed = true; });
          res.resume();
        }
      );
      staffSseReq.on("error", () => { staffSseClosed = true; });
      await wait(120);

      const revStaff = await httpJson(`${info.url}/api/v1/auth/revoke`, "POST", teacherToken1, {
        room_id: "ROOM-DEMO-01",
        jti: loginTemp.data.jti
      });
      assert.equal(revStaff.status, 200);
      assert.equal(revStaff.data.closed_sse_streams >= 1, true);
      assert.equal(await waitFor(() => staffSseClosed, 2000), true, "Luồng SSE của token bị thu hồi phải bị đóng ngay");
      const nextCmd = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", loginTemp.data.token, {
        action: "notice",
        target_scope: { mode: "all" },
        params: { message: "Should fail" }
      });
      assert.equal(nextCmd.status, 401);

      // Enroll M01 & M02
      async function makeAgent(deviceId) {
        const c = await httpJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", teacherToken1, {
          room_id: "ROOM-DEMO-01",
          device_id: deviceId
        });
        const ag = new StudentAgent({
          hubUrl: info.url,
          roomId: "ROOM-DEMO-01",
          deviceId,
          vaultDir: path.join(tmpDir, `vault-${deviceId}`),
          heartbeatIntervalMs: 300,
          failsafeTimeoutMs: 600
        });
        await ag.enroll(c.data.enrollment_code);
        ag.startLoops();
        await ag.sendHeartbeat();
        assert.equal(await waitFor(() => ag.sseConnected, 2000), true);
        return ag;
      }

      const agM01 = await makeAgent("M01");
      const agM02 = await makeAgent("M02");

      // Apply focus_on + screenshare to BOTH M01 and M02
      await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken1, {
        action: "focus_on",
        target_scope: { mode: "single", device_ids: ["M01", "M02"] }
      });
      await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/screenshare/start`, "POST", teacherToken1, {
        mode: "broadcast_teacher",
        target_scope: { mode: "single", device_ids: ["M01", "M02"] },
        ttl_sec: 120
      });
      assert.equal(
        await waitFor(() => agM01.focusMode && Boolean(agM01.screenShareBanner) && agM02.focusMode && Boolean(agM02.screenShareBanner)),
        true
      );

      // Revoke M01 -> closes M01 SSE, heartbeat gets 401, M01 triggers full fail-safe (unlock + focus off + stop share)
      const revM01 = await httpJson(`${info.url}/api/v1/auth/revoke`, "POST", teacherToken1, {
        room_id: "ROOM-DEMO-01",
        device_id: "M01"
      });
      assert.equal(revM01.status, 200);
      assert.equal(revM01.data.closed_sse_streams >= 1, true);
      assert.equal(await waitFor(() => !agM01.sseConnected && !agM01.hasActiveRestrictions(), 2500), true);
      // Explicit heartbeat after revoke gets 401 and keeps restrictions cleared
      const hbAfterRevoke = await agM01.sendHeartbeat();
      assert.equal(hbAfterRevoke, false);
      assert.equal(agM01.lockState, "unlocked");
      assert.equal(agM01.focusMode, false);
      assert.equal(agM01.screenShareBanner, null);
      assert.equal(adapter.virtualState.get("M01").lock_state, "unlocked");
      assert.equal(adapter.virtualState.get("M01").screen_share_state, "idle");

      // Session switch on M02 -> releases M02 in Hub + Adapter + Agent AND invalidates teacherToken1!
      const sw = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/session/new`, "POST", teacherToken1, {
        class_name: "Lớp mẫu 5/B",
        lesson_title: "Tiết kế tiếp"
      });
      assert.equal(sw.status, 200);
      assert.notEqual(sw.data.session.session_id, sw.data.previous_session_id);
      assert.equal(
        await waitFor(() => agM02.lockState === "unlocked" && agM02.focusMode === false && agM02.screenShareBanner === null),
        true
      );
      assert.equal(adapter.virtualState.get("M02").lock_state, "unlocked");
      assert.equal(adapter.virtualState.get("M02").screen_share_state, "idle");

      // Old session teacherToken1 MUST be rejected with 403!
      const oldSessionCmd = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken1, {
        action: "notice",
        target_scope: { mode: "single", device_ids: ["M02"] },
        params: { message: "Old session attempt" }
      });
      assert.equal(oldSessionCmd.status, 403);

      // New session token works!
      const newSessionState = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/state`, "GET", sw.data.token);
      assert.equal(newSessionState.status, 200);

      agM01.stop();
      agM02.stop();

      // Heartbeat real HTTP timeout test (tarpit server that never replies -> agent triggers full fail-safe!)
      const tarpit = http.createServer(() => {
        // intentionally never respond to trigger AbortController timeout
      });
      await new Promise((r) => tarpit.listen(0, "127.0.0.1", r));
      const tAddr = tarpit.address();
      try {
        const agTimeout = new StudentAgent({
          hubUrl: `http://127.0.0.1:${tAddr.port}`,
          roomId: "ROOM-DEMO-01",
          deviceId: "M03",
          vaultDir: path.join(tmpDir, "vault-timeout"),
          heartbeatIntervalMs: 120,
          heartbeatRequestTimeoutMs: 100,
          failsafeTimeoutMs: 220
        });
        agTimeout.token = "dummy-token-for-timeout-test";
        agTimeout.lockState = "locked_screen";
        agTimeout.focusMode = true;
        agTimeout.screenShareBanner = "MINH BẠCH";
        agTimeout.screenShareState = "receiving_broadcast";
        agTimeout.lastHubContactMs = Date.now();
        agTimeout.startLoops();
        const releasedOnTimeout = await waitFor(
          () => agTimeout.lockState === "unlocked" && agTimeout.focusMode === false && agTimeout.screenShareBanner === null,
          2000,
          30
        );
        assert.equal(releasedOnTimeout, true);
        agTimeout.stop();
      } finally {
        tarpit.close();
      }
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("D4: Tách trạng thái mong muốn (desired) vs đã nhận (reported), có Command ACK và heartbeat cũ KHÔNG ghi đè trạng thái mới", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-d4-"));
    const hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir: path.join(tmpDir, "hub-data"),
      datasetKind: "synthetic"
    });
    const info = await hub.start();

    try {
      const login = await httpJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const teacherToken = login.data.token;
      const enr = await httpJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", teacherToken, {
        room_id: "ROOM-DEMO-01",
        device_id: "M01"
      });
      const agent = new StudentAgent({
        hubUrl: info.url,
        roomId: "ROOM-DEMO-01",
        deviceId: "M01",
        vaultDir: path.join(tmpDir, "vault-M01"),
        heartbeatIntervalMs: 5000
      });
      await agent.enroll(enr.data.enrollment_code);
      agent.connectSse();
      assert.equal(await waitFor(() => agent.sseConnected, 2000), true);
      await agent.sendHeartbeat(); // seq=1, applied_ver=0

      // Dispatch lock command (desired_state_version becomes 1)
      const cmdRes = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
        action: "lock",
        target_scope: { mode: "single", device_ids: ["M01"] }
      });
      assert.equal(cmdRes.status, 200);
      const lockVer = cmdRes.data.state_versions.M01;
      assert.equal(lockVer, 1);

      // Wait for explicit Command ACK to synchronize desired & reported state
      const synced = await waitFor(async () => {
        const st = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/state`, "GET", teacherToken);
        const m01 = st.data.devices.find((d) => d.device_id === "M01");
        return m01.applied_state_version === lockVer && m01.sync_status === "synced" && m01.reported_state.lock_state === "locked_screen";
      }, 2500);
      assert.equal(synced, true);

      // Inject an out-of-order STALE heartbeat (seq=1, applied_state_version=0, lock_state="unlocked")
      const staleHb = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/devices/M01/heartbeat`, "POST", agent.token, {
        heartbeat_seq: 1,
        applied_state_version: 0,
        status: "online",
        reported_state: { lock_state: "unlocked", focus_mode: false }
      });
      assert.equal(staleHb.status, 200);
      assert.equal(staleHb.data.stale_state_ignored, true);

      // Verify neither desired_state nor reported_state was overwritten!
      const stAfter = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/state`, "GET", teacherToken);
      const m01After = stAfter.data.devices.find((d) => d.device_id === "M01");
      assert.equal(m01After.desired_state.lock_state, "locked_screen");
      assert.equal(m01After.reported_state.lock_state, "locked_screen");
      assert.equal(m01After.lock_state, "locked_screen");

      agent.stop();
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("D5: Bootstrap mẫu bắt buộc loopback + synthetic; chặn LAN thực trước TLS/Auth; kiểm watermark bền vững & phạm vi phòng qua HTTP", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-d5-"));
    const storageDir = path.join(tmpDir, "hub-data");

    // 1. Refuse real LAN bind even if env ALLOW_LAN_BIND=1 when TLS/realAuth are not enabled
    const prevAllow = process.env.ALLOW_LAN_BIND;
    process.env.ALLOW_LAN_BIND = "1";
    try {
      assert.throws(() => new LanHubServer({ host: "192.168.10.5", port: 0 }), /Chặn bind địa chỉ/);
      assert.throws(() => new LanHubServer({ host: "10.0.0.5", port: 0 }), /Chặn bind địa chỉ/);
    } finally {
      if (prevAllow === undefined) delete process.env.ALLOW_LAN_BIND;
      else process.env.ALLOW_LAN_BIND = prevAllow;
    }

    // 2. Bootstrap teacher-session MUST be rejected (403) when datasetKind !== "synthetic"
    const prodHub = new LanHubServer({ host: "127.0.0.1", port: 0, datasetKind: "production" });
    const prodInfo = await prodHub.start();
    try {
      const bootProd = await httpJson(`${prodInfo.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      assert.equal(bootProd.status, 403);
    } finally {
      await prodHub.stop();
    }

    // 3. Bridge HTTP watermark + cross-room rejection + persistence across Hub restart
    const hub1 = new LanHubServer({ host: "127.0.0.1", port: 0, storageDir, datasetKind: "synthetic" });
    const info1 = await hub1.start();
    let pkt1;
    let pkt2;
    try {
      const login = await httpJson(`${info1.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const tok = login.data.token;
      pkt1 = (await httpJson(`${info1.url}/api/v1/rooms/ROOM-DEMO-01/bridges/export`, "POST", tok, { target: "mach-ngoc" })).data;
      pkt2 = (await httpJson(`${info1.url}/api/v1/rooms/ROOM-DEMO-01/bridges/export`, "POST", tok, { target: "mach-ngoc" })).data;

      // Ingest newer packet pkt2 first -> 200 OK
      const ok2 = await httpJson(`${info1.url}/api/v1/rooms/ROOM-DEMO-01/bridges/ingest-test`, "POST", tok, {
        stream_key: "mach-ngoc",
        packet: pkt2
      });
      assert.equal(ok2.status, 200);

      // Cross-room packet -> 403!
      const crossPkt = createEnvelope({ roomId: "ROOM-DEMO-02", datasetKind: "synthetic", seq: 99, payload: { x: 1 } });
      const badRoom = await httpJson(`${info1.url}/api/v1/rooms/ROOM-DEMO-01/bridges/ingest-test`, "POST", tok, {
        stream_key: "mach-ngoc",
        packet: crossPkt
      });
      assert.equal(badRoom.status, 403);
    } finally {
      await hub1.stop();
    }

    // Restart Hub on SAME storageDir -> persisted watermark MUST STILL reject older pkt1 (409)!
    const hub2 = new LanHubServer({ host: "127.0.0.1", port: 0, storageDir, datasetKind: "synthetic" });
    const info2 = await hub2.start();
    try {
      const login2 = await httpJson(`${info2.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const staleAfterRestart = await httpJson(`${info2.url}/api/v1/rooms/ROOM-DEMO-01/bridges/ingest-test`, "POST", login2.data.token, {
        stream_key: "mach-ngoc",
        packet: pkt1
      });
      assert.equal(staleAfterRestart.status, 409);
      assert.equal(staleAfterRestart.data.code, "STALE_PACKET_REJECTED");
    } finally {
      await hub2.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("D6: Thiết bị đã revoke bị chặn lock/focus/notice/chia sẻ TRƯỚC khi gọi adapter; nhóm/phòng bỏ qua máy revoked và giữ đúng phạm vi còn lại; thao tác giải phóng an toàn vẫn cho phép", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-d6-"));
    const adapter = new MockControlAdapter();
    const hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      adapter,
      storageDir: path.join(tmpDir, "hub-data"),
      datasetKind: "synthetic"
    });
    const info = await hub.start();

    try {
      const login = await httpJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const teacherToken = login.data.token;

      async function makeAgent(deviceId) {
        const c = await httpJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", teacherToken, {
          room_id: "ROOM-DEMO-01",
          device_id: deviceId
        });
        const ag = new StudentAgent({
          hubUrl: info.url,
          roomId: "ROOM-DEMO-01",
          deviceId,
          vaultDir: path.join(tmpDir, `vault-${deviceId}`),
          heartbeatIntervalMs: 5000
        });
        await ag.enroll(c.data.enrollment_code);
        ag.startLoops();
        await ag.sendHeartbeat();
        assert.equal(await waitFor(() => ag.sseConnected, 2000), true);
        return ag;
      }

      const agM01 = await makeAgent("M01");
      const agM02 = await makeAgent("M02");

      // Lock M01 first, then revoke M01 -> SSE closes, agent & adapter unlock
      await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
        action: "lock",
        target_scope: { mode: "single", device_ids: ["M01"] }
      });
      assert.equal(await waitFor(() => agM01.lockState === "locked_screen", 2000), true);

      const rev = await httpJson(`${info.url}/api/v1/auth/revoke`, "POST", teacherToken, {
        room_id: "ROOM-DEMO-01",
        device_id: "M01"
      });
      assert.equal(rev.status, 200);
      assert.equal(await waitFor(() => !agM01.sseConnected && agM01.lockState === "unlocked", 2000), true);
      assert.equal(adapter.virtualState.get("M01").lock_state, "unlocked");

      const callsBeforeBlocked = adapter.history.length;

      // Direct lock / focus_on / notice / screenshare on revoked M01 -> MUST BE REJECTED (403) WITHOUT calling adapter!
      for (const action of ["lock", "focus_on", "notice"]) {
        const res = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
          action,
          target_scope: { mode: "single", device_ids: ["M01"] },
          params: action === "notice" ? { message: "Blocked" } : {}
        });
        assert.equal(res.status, 403, `Hành động '${action}' lên M01 đã revoke phải bị chặn 403`);
        assert.equal(res.data.error_code, "DEVICE_REVOKED");
      }

      const shareRevoked = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/screenshare/start`, "POST", teacherToken, {
        mode: "broadcast_teacher",
        target_scope: { mode: "single", device_ids: ["M01"] },
        ttl_sec: 120
      });
      assert.equal(shareRevoked.status, 403);
      assert.equal(shareRevoked.data.error_code, "DEVICE_REVOKED");

      // Adapter MUST NOT have been called at all, and M01 adapter state MUST remain unlocked & idle!
      assert.equal(adapter.history.length, callsBeforeBlocked, "Adapter không được bị gọi khi lệnh lên máy revoked bị chặn");
      assert.equal(adapter.virtualState.get("M01").lock_state, "unlocked");
      assert.equal(adapter.virtualState.get("M01").focus_mode, false);
      assert.equal(adapter.virtualState.get("M01").screen_share_state, "idle");

      // Group command on TO-1 (contains revoked M01 + valid M02): skips M01, applies cleanly to M02!
      const grpFocus = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
        action: "focus_on",
        target_scope: { mode: "group", group_id: "TO-1" }
      });
      assert.equal(grpFocus.status, 200);
      assert.equal(grpFocus.data.targets.includes("M01"), false, "M01 đã revoke không được có trong targets");
      assert.equal(grpFocus.data.targets.includes("M02"), true, "M02 hợp lệ vẫn phải nhận lệnh nhóm");
      assert.deepEqual(grpFocus.data.skipped_revoked, ["M01"]);
      assert.equal(await waitFor(() => agM02.focusMode === true, 2000), true);
      assert.equal(adapter.virtualState.get("M01").lock_state, "unlocked");
      assert.equal(adapter.virtualState.get("M02").lock_state, "focus_mode");

      // Broadcast to 'all' skips M01 and shares cleanly to M02
      const shareAll = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/screenshare/start`, "POST", teacherToken, {
        mode: "broadcast_teacher",
        target_scope: { mode: "all" },
        ttl_sec: 120
      });
      assert.equal(shareAll.status, 200);
      assert.equal(shareAll.data.screenshare.targets.includes("M01"), false);
      assert.equal(shareAll.data.screenshare.targets.includes("M02"), true);
      assert.equal(adapter.virtualState.get("M01").screen_share_state, "idle");

      // Safe release actions (unlock / focus_off / screenshare stop) STILL allowed on revoked M01 or room when needed
      const safeUnlockM01 = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
        action: "unlock",
        target_scope: { mode: "single", device_ids: ["M01"] }
      });
      assert.equal(safeUnlockM01.status, 200);
      const safeStop = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/screenshare/stop`, "POST", teacherToken, {});
      assert.equal(safeStop.status, 200);

      agM01.stop();
      agM02.stop();
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("D7: Sau stage ket_thuc (phiên không active), chặn lock/focus/notice/chia sẻ/confirm TRƯỚC khi gọi adapter; vẫn cho phép unlock/focus_off/stop_share an toàn", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-d7-"));
    const adapter = new MockControlAdapter();
    const hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      adapter,
      storageDir: path.join(tmpDir, "hub-data"),
      datasetKind: "synthetic"
    });
    const info = await hub.start();

    try {
      const login = await httpJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const teacherToken = login.data.token;

      const c = await httpJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", teacherToken, {
        room_id: "ROOM-DEMO-01",
        device_id: "M02"
      });
      const agM02 = new StudentAgent({
        hubUrl: info.url,
        roomId: "ROOM-DEMO-01",
        deviceId: "M02",
        vaultDir: path.join(tmpDir, "vault-M02"),
        heartbeatIntervalMs: 5000
      });
      await agM02.enroll(c.data.enrollment_code);
      agM02.startLoops();
      await agM02.sendHeartbeat();
      assert.equal(await waitFor(() => agM02.sseConnected, 2000), true);

      // Move session to ket_thuc (session.active = false)
      const endRes = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/session/stage`, "POST", teacherToken, {
        stage: "ket_thuc"
      });
      assert.equal(endRes.status, 200);
      assert.equal(endRes.data.session.active, false);

      const callsBefore = adapter.history.length;

      // Attempting lock / focus_on / notice / power_shutdown / confirm / screenshare/start MUST return 409 SESSION_INACTIVE & NOT call adapter!
      for (const action of ["lock", "focus_on", "notice", "power_shutdown"]) {
        const res = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
          action,
          target_scope: { mode: "single", device_ids: ["M02"] },
          params: action === "notice" ? { message: "After class" } : {}
        });
        assert.equal(res.status, 409, `Hành động '${action}' sau ket_thuc phải bị chặn 409`);
        assert.equal(res.data.error_code, "SESSION_INACTIVE");
      }

      const confEnded = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands/confirm`, "POST", teacherToken, {
        action: "lock",
        target_scope: { mode: "all" }
      });
      assert.equal(confEnded.status, 409);
      assert.equal(confEnded.data.error_code, "SESSION_INACTIVE");

      const shareEnded = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/screenshare/start`, "POST", teacherToken, {
        mode: "broadcast_teacher",
        target_scope: { mode: "single", device_ids: ["M02"] },
        ttl_sec: 120
      });
      assert.equal(shareEnded.status, 409);
      assert.equal(shareEnded.data.error_code, "SESSION_INACTIVE");

      // Adapter MUST NOT have been called; adapter, Hub, and agent all stay unlocked & idle!
      assert.equal(adapter.history.length, callsBefore, "Adapter không được bị gọi khi phiên đã ket_thuc");
      assert.equal(adapter.virtualState.get("M02"), undefined);
      assert.equal(agM02.lockState, "unlocked");

      // Safe release actions (unlock, focus_off, screenshare/stop) STILL allowed when session is inactive!
      const safeUnlock = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
        action: "unlock",
        target_scope: { mode: "single", device_ids: ["M02"] }
      });
      assert.equal(safeUnlock.status, 200);
      const safeFocusOff = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
        action: "focus_off",
        target_scope: { mode: "single", device_ids: ["M02"] }
      });
      assert.equal(safeFocusOff.status, 200);
      const safeStopShare = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/screenshare/stop`, "POST", teacherToken, {});
      assert.equal(safeStopShare.status, 200);

      // Re-opening session restores normal control on M02 cleanly
      await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/session/stage`, "POST", teacherToken, { stage: "thuc_hanh" });
      const lockAgain = await httpJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
        action: "lock",
        target_scope: { mode: "single", device_ids: ["M02"] }
      });
      assert.equal(lockAgain.status, 200);
      assert.equal(await waitFor(() => agM02.lockState === "locked_screen", 2000), true);
      assert.equal(adapter.virtualState.get("M02").lock_state, "locked_screen");

      agM02.stop();
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
