"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const https = require("node:https");
const os = require("node:os");
const path = require("node:path");

const { LanHubServer } = require("../src/server/lan-hub");
const { StudentAgent } = require("../src/agent/student-agent");
const { ensureInternalTlsMaterial } = require("../src/common/tls");

async function createTlsHub(tmpDir, opts = {}) {
  const storageDir = path.join(tmpDir, "hub-data");
  const tlsConfig = ensureInternalTlsMaterial({
    tlsDir: path.join(tmpDir, "certs"),
    bindHost: "127.0.0.1",
    roomId: "ROOM-DEMO-01"
  });
  const hub = new LanHubServer({
    host: "127.0.0.1",
    port: 0,
    storageDir,
    auditFilePath: path.join(tmpDir, "audit.jsonl"),
    tlsConfig,
    realAuthEnabled: true,
    datasetKind: "synthetic",
    heartbeatTimeoutMs: 6000,
    watchdogIntervalMs: 500,
    ...opts
  });
  const started = await hub.start();
  hub.baseUrl = started.url;
  return { hub, tlsConfig, storageDir };
}

function reqTls(baseUrl, ca, method, urlPath, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const u = new URL(`${baseUrl}${urlPath}`);
    const transport = u.protocol === "https:" ? https : http;
    const buf = body !== null && body !== undefined ? Buffer.from(JSON.stringify(body), "utf8") : null;
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (buf) {
      headers["Content-Type"] = "application/json; charset=utf-8";
      headers["Content-Length"] = buf.length;
    }
    const req = transport.request(
      {
        protocol: u.protocol,
        hostname: u.hostname,
        port: u.port,
        path: u.pathname + u.search,
        method,
        headers,
        ...(u.protocol === "https:" ? { rejectUnauthorized: true, ca } : {})
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          let data = null;
          try {
            data = text ? JSON.parse(text) : null;
          } catch {
            data = text;
          }
          resolve({ status: res.statusCode, data });
        });
      }
    );
    req.on("error", reject);
    if (buf) req.write(buf);
    req.end();
  });
}

test("M4O-01: Đa phòng bền vững qua restart & phân quyền từng phòng nghiêm ngặt (chặn chéo phòng và thu hồi phòng tức thì)", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tpt-m4o-01-"));
  let hub1 = null;
  let hub2 = null;
  try {
    const setup = await createTlsHub(tmpDir);
    hub1 = setup.hub;
    const ca = setup.tlsConfig.caCertPem;

    hub1.auth.upsertUser({ username: "admin.m4", password: "AdminM4#Strong99", role: "admin", displayName: "Quản trị Mẫu" });
    hub1.auth.upsertUser({
      username: "gv.r1",
      password: "GvR1#Strong99",
      role: "teacher",
      displayName: "GV Phòng 1",
      allowedRooms: ["ROOM-DEMO-01"]
    });
    hub1.auth.upsertUser({
      username: "gv.r3",
      password: "GvR3#Strong99",
      role: "teacher",
      displayName: "GV Phòng 3",
      allowedRooms: ["ROOM-LAB-03"]
    });

    const loginAdmin = await reqTls(hub1.baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "admin.m4",
      password: "AdminM4#Strong99",
      room_id: "ROOM-DEMO-01"
    });
    assert.equal(loginAdmin.status, 200);
    const adminToken = loginAdmin.data.token;

    // Admin creates ROOM-LAB-03 in light mode
    const createRoom = await reqTls(
      hub1.baseUrl,
      ca,
      "POST",
      "/api/v1/admin/rooms",
      { room_id: "ROOM-LAB-03", name: "Phòng Tin 03 (Mẫu Nhẹ)", capacity: 16, performance_mode: "light" },
      adminToken
    );
    assert.equal(createRoom.status, 201);
    assert.equal(createRoom.data.performance_mode, "light");

    // gv.r1 login to ROOM-DEMO-01 OK, but login to ROOM-LAB-03 denied (403)
    const gv1LoginOk = await reqTls(hub1.baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "gv.r1",
      password: "GvR1#Strong99",
      room_id: "ROOM-DEMO-01"
    });
    assert.equal(gv1LoginOk.status, 200);
    const gv1Token = gv1LoginOk.data.token;

    const gv1LoginDenied = await reqTls(hub1.baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "gv.r1",
      password: "GvR1#Strong99",
      room_id: "ROOM-LAB-03"
    });
    assert.equal(gv1LoginDenied.status, 403);
    assert.equal(gv1LoginDenied.data.error_code, "ROOM_NOT_ASSIGNED");

    // gv.r1 sees ONLY ROOM-DEMO-01 in /api/v1/rooms and is blocked on ROOM-LAB-03 routes
    const gv1Rooms = await reqTls(hub1.baseUrl, ca, "GET", "/api/v1/rooms", null, gv1Token);
    assert.equal(gv1Rooms.status, 200);
    assert.deepEqual(gv1Rooms.data.rooms.map((r) => r.room_id), ["ROOM-DEMO-01"]);

    const crossRoomHealth = await reqTls(hub1.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-LAB-03/maintenance/health", null, gv1Token);
    assert.equal(crossRoomHealth.status, 403);
    assert.equal(crossRoomHealth.data.error_code, "ROOM_ACCESS_DENIED");

    // Non-admin blocked from /api/v1/admin/overview
    const nonAdminOverview = await reqTls(hub1.baseUrl, ca, "GET", "/api/v1/admin/overview", null, gv1Token);
    assert.equal(nonAdminOverview.status, 403);

    // Admin revokes ROOM-DEMO-01 from gv.r1 -> live token immediately denied!
    const revokeRoom = await reqTls(
      hub1.baseUrl,
      ca,
      "PATCH",
      "/api/v1/admin/users/gv.r1/rooms",
      { allowed_rooms: [] },
      adminToken
    );
    assert.equal(revokeRoom.status, 200);
    const gv1AfterRevoke = await reqTls(hub1.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/maintenance/health", null, gv1Token);
    assert.equal(gv1AfterRevoke.status, 403);

    // Admin overview sees all 3 rooms
    const overview = await reqTls(hub1.baseUrl, ca, "GET", "/api/v1/admin/overview", null, adminToken);
    assert.equal(overview.status, 200);
    assert.equal(overview.data.total_rooms, 3);

    // Restart Hub -> ROOM-LAB-03 & performance_mode survive cleanly
    await hub1.stop();
    hub1 = null;
    const setup2 = await createTlsHub(tmpDir);
    hub2 = setup2.hub;
    const loginAdmin2 = await reqTls(hub2.baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "admin.m4",
      password: "AdminM4#Strong99",
      room_id: "ROOM-LAB-03"
    });
    assert.equal(loginAdmin2.status, 200);
    const roomsAfter = await reqTls(hub2.baseUrl, ca, "GET", "/api/v1/rooms", null, loginAdmin2.data.token);
    const lab3 = roomsAfter.data.rooms.find((r) => r.room_id === "ROOM-LAB-03");
    assert.ok(lab3);
    assert.equal(lab3.performance_mode, "light");
    assert.equal(lab3.capacity, 16);
  } finally {
    if (hub1) await hub1.stop();
    if (hub2) await hub2.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("M4O-02: Bảo trì nối hợp đồng 001 read-only, vòng đời báo hỏng + lịch sử sự cố bền vững qua restart Hub", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tpt-m4o-02-"));
  let hub1 = null;
  let hub2 = null;
  try {
    const setup = await createTlsHub(tmpDir);
    hub1 = setup.hub;
    const ca = setup.tlsConfig.caCertPem;

    hub1.auth.upsertUser({
      username: "gv.bt",
      password: "GvBt#Strong99",
      role: "teacher",
      allowedRooms: ["ROOM-DEMO-01"]
    });
    const login = await reqTls(hub1.baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "gv.bt",
      password: "GvBt#Strong99",
      room_id: "ROOM-DEMO-01"
    });
    const token = login.data.token;

    // Inspect real 001 contract read-only
    const c001 = await reqTls(hub1.baseUrl, ca, "GET", "/api/v1/contracts/001", null, token);
    assert.equal(c001.status, 200);
    assert.equal(c001.data.read_only, true);
    assert.equal(c001.data.modified_001, false);
    assert.equal(c001.data.schema_valid, true);
    assert.ok(c001.data.source_sha256 && c001.data.source_sha256.length === 64);

    // Create incident on M07
    const incCreate = await reqTls(
      hub1.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/maintenance/incidents",
      { device_id: "M07", type: "Chuột", description: "Chuột giả lập mất tín hiệu USB", level: "Trung bình" },
      token
    );
    assert.equal(incCreate.status, 201);
    const incId = incCreate.data.incident_id;
    assert.equal(incCreate.data.machine_number_001, 7);
    assert.equal(incCreate.data.status, "cho");

    // Health reflects 1 fault device
    const health1 = await reqTls(hub1.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/maintenance/health", null, token);
    assert.equal(health1.data.counts.fault, 1);

    // Transition cho -> dang -> xong
    const p1 = await reqTls(
      hub1.baseUrl,
      ca,
      "PATCH",
      `/api/v1/rooms/ROOM-DEMO-01/maintenance/incidents/${incId}`,
      { status: "dang", note: "Đang kiểm tra cổng USB" },
      token
    );
    assert.equal(p1.status, 200);
    const p2 = await reqTls(
      hub1.baseUrl,
      ca,
      "PATCH",
      `/api/v1/rooms/ROOM-DEMO-01/maintenance/incidents/${incId}`,
      { status: "xong", cost: 45000, note: "Đã thay chuột dự phòng" },
      token
    );
    assert.equal(p2.status, 200);
    assert.equal(p2.data.history.length, 3);
    assert.equal(p2.data.cost, 45000);
    assert.ok(p2.data.done_date_001);

    // Export read-only 001 envelope
    const exp = await reqTls(hub1.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/maintenance/export-001", null, token);
    assert.equal(exp.status, 200);
    assert.equal(exp.data.envelope.payload.read_only_contract_verified, true);
    assert.equal(exp.data.envelope.payload.incidents_001.length, 1);
    assert.equal(exp.data.envelope.payload.incidents_001[0].machineId, 7);
    assert.equal(exp.data.envelope.payload.incidents_001[0].status, "xong");

    // Restart Hub -> incident & history survive on disk
    await hub1.stop();
    hub1 = null;
    const setup2 = await createTlsHub(tmpDir);
    hub2 = setup2.hub;
    const login2 = await reqTls(hub2.baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "gv.bt",
      password: "GvBt#Strong99",
      room_id: "ROOM-DEMO-01"
    });
    const listAfter = await reqTls(hub2.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/maintenance/incidents", null, login2.data.token);
    assert.equal(listAfter.status, 200);
    assert.equal(listAfter.data.incidents.length, 1);
    assert.equal(listAfter.data.incidents[0].history.length, 3);
  } finally {
    if (hub1) await hub1.stop();
    if (hub2) await hub2.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("M4O-03: Tắt/khởi động chỉ mô phỏng có cảnh báo giữ bài khi đang thi & giữ tắt cổng OS thật", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tpt-m4o-03-"));
  let hub = null;
  let agent = null;
  try {
    const setup = await createTlsHub(tmpDir);
    hub = setup.hub;
    const ca = setup.tlsConfig.caCertPem;

    hub.auth.upsertUser({
      username: "gv.pwr",
      password: "GvPwr#Strong99",
      role: "teacher",
      allowedRooms: ["ROOM-DEMO-01"]
    });
    const login = await reqTls(hub.baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "gv.pwr",
      password: "GvPwr#Strong99",
      room_id: "ROOM-DEMO-01"
    });
    const token = login.data.token;

    // Pair M01 & start an active exam so M01 has unsaved work risk
    const codeRes = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/auth/enrollment-code",
      { room_id: "ROOM-DEMO-01", device_id: "M01", endpoint_host: "127.0.0.1" },
      token
    );
    agent = new StudentAgent({
      hubUrl: hub.baseUrl,
      roomId: "ROOM-DEMO-01",
      deviceId: "M01",
      caCertPem: ca,
      vaultDir: path.join(tmpDir, "vault-m01")
    });
    await agent.enroll(codeRes.data.enrollment_code);
    await agent.sendHeartbeat();

    const examRes = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/exams",
      { title: "Thi giả lập kiểm cảnh báo nguồn", source_ref: "synthetic:demo-v1", question_count: 3, duration_sec: 300 },
      token
    );
    assert.equal(examRes.status, 201);
    await agent.joinExam(examRes.data.exam_id, examRes.data.exam_code);

    // Request 2-step confirm token for shutdown_sim
    const scope = { mode: "single", device_ids: ["M01"] };
    const c1 = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/commands/confirm",
      { action: "shutdown_sim", target_scope: scope },
      token
    );
    assert.equal(c1.status, 201);

    // Without acknowledging unsaved work warning -> 409 UNSAVED_WORK_WARNING
    const blocked = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/maintenance/power-sim",
      { action: "shutdown_sim", target_scope: scope, confirmation_token: c1.data.confirmation_token },
      token
    );
    assert.equal(blocked.status, 409);
    assert.equal(blocked.data.error_code, "UNSAVED_WORK_WARNING");
    assert.equal(blocked.data.real_os_power_executed, false);
    assert.equal(blocked.data.at_risk_devices.length, 1);

    // With explicit acknowledgment + fresh confirm token -> succeeds strictly as SIMULATED_ONLY
    const c2 = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/commands/confirm",
      { action: "shutdown_sim", target_scope: scope },
      token
    );
    const allowed = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/maintenance/power-sim",
      {
        action: "shutdown_sim",
        target_scope: scope,
        confirmation_token: c2.data.confirmation_token,
        acknowledge_unsaved_work_warning: true
      },
      token
    );
    assert.equal(allowed.status, 200);
    assert.equal(allowed.data.event.simulated, true);
    assert.equal(allowed.data.event.real_os_power_executed, false);
    assert.equal(allowed.data.event.warning_displayed, true);

    const health = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/health");
    assert.equal(health.data.real_os_control_enabled, false);
    assert.equal(health.data.real_os_failsafe_verified, false);
  } finally {
    if (agent) await agent.stop();
    if (hub) await hub.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("M4O-04: Cập nhật Canary giả lập — kiểm version/chặn hạ cấp/chặn checksum lỗi/xác minh thí điểm -> mở rộng có xác nhận -> rollback", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tpt-m4o-04-"));
  let hub = null;
  try {
    const setup = await createTlsHub(tmpDir);
    hub = setup.hub;
    const ca = setup.tlsConfig.caCertPem;

    hub.auth.upsertUser({ username: "admin.can", password: "AdminCan#99", role: "admin" });
    const login = await reqTls(hub.baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "admin.can",
      password: "AdminCan#99",
      room_id: "ROOM-DEMO-01"
    });
    const token = login.data.token;

    // 1. Corrupt expected_sha256 rejected
    const badPkg = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/packages",
      { version: "0.4.0", simulated_content: "SIM-PKG-040", expected_sha256: "0".repeat(64) },
      token
    );
    assert.equal(badPkg.status, 422);
    assert.equal(badPkg.data.error_code, "PACKAGE_CHECKSUM_MISMATCH");

    // 2. Downgrade blocked
    const oldPkg = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/packages",
      { version: "0.2.0", simulated_content: "SIM-PKG-020" },
      token
    );
    assert.equal(oldPkg.status, 201);
    const downgrade = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/canary",
      { package_id: oldPkg.data.package.package_id, pilot_device_ids: ["M01"] },
      token
    );
    assert.equal(downgrade.status, 409);
    assert.equal(downgrade.data.error_code, "DOWNGRADE_OR_SAME_VERSION_BLOCKED");

    // 3. Valid package -> start canary -> verify corrupt checksum fails & blocks promote
    const pkg1 = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/packages",
      { version: "0.4.0", simulated_content: "SIM-PKG-040-REAL" },
      token
    );
    assert.equal(pkg1.status, 201);
    const rBad = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/canary",
      { package_id: pkg1.data.package.package_id, pilot_device_ids: ["M01", "M02"] },
      token
    );
    assert.equal(rBad.status, 201);

    const failVerify = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      `/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/canary/${rBad.data.rollout.rollout_id}/verify`,
      { device_id: "M01", reported_sha256: "f".repeat(64), reported_version: "0.4.0" },
      token
    );
    assert.equal(failVerify.status, 422);
    assert.equal(failVerify.data.error_code, "CANARY_CHECKSUM_MISMATCH");

    const blockedPromote = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      `/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/canary/${rBad.data.rollout.rollout_id}/promote`,
      { wave_device_ids: ["M03", "M04"], confirm: true },
      token
    );
    assert.equal(blockedPromote.status, 409);
    assert.equal(blockedPromote.data.error_code, "CANARY_NOT_VERIFIED");

    // 4. Clean canary rollout -> verify both pilots -> promote wave -> rollback
    const pkg2 = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/packages",
      { version: "0.4.1", simulated_content: "SIM-PKG-041-CLEAN" },
      token
    );
    const rOk = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/canary",
      { package_id: pkg2.data.package.package_id, pilot_device_ids: ["M01", "M02"] },
      token
    );
    const rid = rOk.data.rollout.rollout_id;
    for (const pid of ["M01", "M02"]) {
      const v = await reqTls(
        hub.baseUrl,
        ca,
        "POST",
        `/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/canary/${rid}/verify`,
        { device_id: pid, reported_sha256: pkg2.data.package.sha256, reported_version: "0.4.1", health_ok: true },
        token
      );
      assert.equal(v.status, 200);
    }

    // Promote requires confirm: true
    const noConfirm = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      `/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/canary/${rid}/promote`,
      { wave_device_ids: ["M03", "M04"], confirm: false },
      token
    );
    assert.equal(noConfirm.status, 400);

    const promoted = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      `/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/canary/${rid}/promote`,
      { wave_device_ids: ["M03", "M04"], confirm: true },
      token
    );
    assert.equal(promoted.status, 200);
    assert.equal(promoted.data.rollout.status, "promoted_sim");

    const healthMid = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/maintenance/health", null, token);
    assert.equal(healthMid.data.devices.find((d) => d.device_id === "M03").software_version, "0.4.1");

    // Rollback restores previous version
    const rb = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      `/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/canary/${rid}/rollback`,
      { reason: "Kiểm thử rollback" },
      token
    );
    assert.equal(rb.status, 200);
    assert.equal(rb.data.rollout.status, "rolled_back");
    const healthAfter = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/maintenance/health", null, token);
    assert.equal(healthAfter.data.devices.find((d) => d.device_id === "M03").software_version, "0.3.0-m3");
  } finally {
    if (hub) await hub.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("M4O-05: Sao lưu có preview/checksum, chặn bản hỏng, tự động rollback khi lỗi giữa chừng & hoàn nguyên thủ công", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tpt-m4o-05-"));
  let hub = null;
  try {
    const setup = await createTlsHub(tmpDir);
    hub = setup.hub;
    const ca = setup.tlsConfig.caCertPem;

    hub.auth.upsertUser({ username: "admin.bkp", password: "AdminBkp#99", role: "admin" });
    const login = await reqTls(hub.baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "admin.bkp",
      password: "AdminBkp#99",
      room_id: "ROOM-DEMO-01"
    });
    const token = login.data.token;

    // Create initial incident & snapshot BKP-1
    await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/maintenance/incidents",
      { device_id: "M01", type: "Bàn phím", description: "Kẹt phím Enter mẫu", level: "Nhẹ" },
      token
    );
    const bkp1Res = await reqTls(hub.baseUrl, ca, "POST", "/api/v1/admin/backups", { label: "Mốc trước thay đổi" }, token);
    assert.equal(bkp1Res.status, 201);
    const bkp1 = bkp1Res.data;
    assert.equal(bkp1.secrets_excluded, true);
    assert.ok(!JSON.stringify(bkp1).includes("password_hash"));

    // Mutate state: add ROOM-TEMP-99 and a 2nd incident
    await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/admin/rooms",
      { room_id: "ROOM-TEMP-99", name: "Phòng Tạm 99", capacity: 10 },
      token
    );
    await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/maintenance/incidents",
      { device_id: "M02", type: "Mạng", description: "Lỏng dây LAN mẫu", level: "Trung bình" },
      token
    );

    // 1. Preview shows exact diff without mutating live state
    const prev = await reqTls(hub.baseUrl, ca, "POST", `/api/v1/admin/backups/${bkp1.backup_id}/preview`, {}, token);
    assert.equal(prev.status, 200);
    assert.equal(prev.data.checksum_valid, true);
    assert.deepEqual(prev.data.diff.removed_rooms, ["ROOM-TEMP-99"]);
    assert.equal(prev.data.diff.incidents_before, 2);
    assert.equal(prev.data.diff.incidents_after, 1);

    // 2. Corrupt/tampered backup rejected (422) with zero live state corruption
    const tampered = JSON.parse(JSON.stringify(bkp1));
    tampered.payload.rooms[0].name = "ĐÃ BỊ SỬA LÉN";
    const badRestore = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/admin/backups/restore",
      { backup_data: tampered, confirm: true, expected_checksum: tampered.checksum_sha256 },
      token
    );
    assert.equal(badRestore.status, 422);
    assert.equal(badRestore.data.error_code, "BACKUP_CHECKSUM_MISMATCH");

    // 3. Simulated mid-apply failure triggers automatic transactional rollback!
    const failurePreview = await reqTls(hub.baseUrl,ca,"POST",`/api/v1/admin/backups/${bkp1.backup_id}/preview`,{simulate_apply_failure:true},token);
    assert.equal(failurePreview.status,200);
    const failedRestore = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      `/api/v1/admin/backups/${bkp1.backup_id}/restore`,
      { confirm: true, expected_checksum: bkp1.checksum_sha256, preview_token: failurePreview.data.preview_token, simulate_apply_failure: true },
      token
    );
    assert.equal(failedRestore.status, 500);
    assert.equal(failedRestore.data.rolled_back, true);

    // Verify ROOM-TEMP-99 and 2 incidents are 100% preserved after auto-rollback
    const roomsStill = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/rooms", null, token);
    assert.ok(roomsStill.data.rooms.some((r) => r.room_id === "ROOM-TEMP-99"));
    const incStill = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/maintenance/incidents", null, token);
    assert.equal(incStill.data.incidents.length, 2);

    // 4. Clean confirmed restore succeeds & removes ROOM-TEMP-99, returning to 1 incident
    const cleanPreview = await reqTls(hub.baseUrl,ca,"POST",`/api/v1/admin/backups/${bkp1.backup_id}/preview`,{},token);
    assert.equal(cleanPreview.status,200);
    const okRestore = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      `/api/v1/admin/backups/${bkp1.backup_id}/restore`,
      { confirm: true, expected_checksum: bkp1.checksum_sha256, preview_token: cleanPreview.data.preview_token },
      token
    );
    assert.equal(okRestore.status, 200);
    assert.ok(okRestore.data.rollback_backup_id);

    const roomsRestored = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/rooms", null, token);
    assert.ok(!roomsRestored.data.rooms.some((r) => r.room_id === "ROOM-TEMP-99"));
    const incRestored = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/maintenance/incidents", null, token);
    assert.equal(incRestored.data.incidents.length, 1);

    // 5. Explicit rollback restores ROOM-TEMP-99 and both incidents!
    const rbPreview = await reqTls(hub.baseUrl,ca,"POST",`/api/v1/admin/backups/${okRestore.data.rollback_backup_id}/preview`,{},token);
    assert.equal(rbPreview.status,200);
    const explicitRb = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/admin/backups/rollback",
      { rollback_backup_id: okRestore.data.rollback_backup_id, confirm: true, expected_checksum: rbPreview.data.checksum_sha256, preview_token: rbPreview.data.preview_token },
      token
    );
    assert.equal(explicitRb.status, 200);
    const roomsAfterRb = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/rooms", null, token);
    assert.ok(roomsAfterRb.data.rooms.some((r) => r.room_id === "ROOM-TEMP-99"));
    const incAfterRb = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/maintenance/incidents", null, token);
    assert.equal(incAfterRb.data.incidents.length, 2);
  } finally {
    if (hub) await hub.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
