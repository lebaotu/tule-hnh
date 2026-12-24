"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const https = require("node:https");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

const { LanHubServer, isSafeLanBindHost } = require("../src/server/lan-hub");
const { StudentAgent } = require("../src/agent/student-agent");
const { VeyonCliAdapter } = require("../src/adapters/veyon-cli-adapter");
const { ensureInternalTlsMaterial } = require("../src/common/tls");
const { sha256Hex } = require("../src/common/crypto");

function reqRaw(urlStr, { method = "GET", headers = {}, bodyBuffer = null, caPem = null, rejectUnauthorized = true } = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const transport = u.protocol === "https:" ? https : http;
    const h = { ...headers };
    if (bodyBuffer) h["Content-Length"] = bodyBuffer.length;
    const opts = {
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      method,
      headers: h
    };
    if (u.protocol === "https:") {
      opts.rejectUnauthorized = rejectUnauthorized;
      if (caPem) opts.ca = caPem;
    }
    const req = transport.request(opts, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        const buffer = Buffer.concat(chunks);
        let data = {};
        try {
          data = buffer.length ? JSON.parse(buffer.toString("utf8")) : {};
        } catch {
          data = {};
        }
        resolve({ status: res.statusCode, ok: res.statusCode >= 200 && res.statusCode < 300, headers: res.headers, buffer, data });
      });
    });
    req.on("error", reject);
    if (bodyBuffer) req.write(bodyBuffer);
    req.end();
  });
}

function reqJson(urlStr, method, token = null, body = null, caPem = null) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const bodyBuffer = body !== null ? Buffer.from(JSON.stringify(body), "utf8") : null;
  return reqRaw(urlStr, { method, headers, bodyBuffer, caPem });
}

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitFor(predicate, timeoutMs = 5000, stepMs = 30) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await predicate()) return true;
    await wait(stepMs);
  }
  return false;
}

describe("Trạm Điều Hành Phòng Tin — Bộ kiểm thử M2 (Auth thật, TLS nội bộ, Veyon GPLv2, SB3 nguyên bytes)", () => {
  it("M2-01: Xác thực GV thật (scrypt), phân quyền theo phòng, khóa tạm brute-force, tắt bootstrap mẫu và 0 lộ mật khẩu trong đĩa/audit", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m2-auth-"));
    const storageDir = path.join(tmpDir, "hub-data");
    const auditFile = path.join(tmpDir, "audit.jsonl");

    const hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir,
      auditFilePath: auditFile,
      realAuthEnabled: true,
      datasetKind: "synthetic"
    });
    const secretPw = "MatKhauThuNghiem#2026";
    hub.auth.upsertUser({
      username: "gv-phong1",
      password: secretPw,
      role: "teacher",
      displayName: "Giáo viên Mẫu 01",
      allowedRooms: ["ROOM-DEMO-01"]
    });
    const info = await hub.start();

    try {
      // Sample bootstrap MUST be disabled (403) when realAuthEnabled=true!
      const bootRes = await reqJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      assert.equal(bootRes.status, 403);
      assert.equal(bootRes.data.error_code, "BOOTSTRAP_DISABLED");

      // Valid credentials into unassigned room -> 403 ROOM_NOT_ASSIGNED
      const wrongRoom = await reqJson(`${info.url}/api/v1/auth/login`, "POST", null, {
        username: "gv-phong1",
        password: secretPw,
        room_id: "ROOM-DEMO-02"
      });
      assert.equal(wrongRoom.status, 403);
      assert.equal(wrongRoom.data.error_code, "ROOM_NOT_ASSIGNED");

      // Valid credentials into assigned room -> 200 OK
      const okLogin = await reqJson(`${info.url}/api/v1/auth/login`, "POST", null, {
        username: "gv-phong1",
        password: secretPw,
        room_id: "ROOM-DEMO-01"
      });
      assert.equal(okLogin.status, 200);
      assert.equal(okLogin.data.role, "teacher");
      assert.equal(okLogin.data.room_id, "ROOM-DEMO-01");

      const st = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/state`, "GET", okLogin.data.token);
      assert.equal(st.status, 200);
      assert.equal(st.data.real_auth_enabled, true);

      // 5 consecutive wrong passwords -> locked out (429) on 6th attempt
      for (let i = 0; i < 5; i++) {
        const bad = await reqJson(`${info.url}/api/v1/auth/login`, "POST", null, {
          username: "gv-phong1",
          password: "SaiMatKhau123",
          room_id: "ROOM-DEMO-01"
        });
        assert.equal(bad.status, 401);
      }
      const lockedOut = await reqJson(`${info.url}/api/v1/auth/login`, "POST", null, {
        username: "gv-phong1",
        password: secretPw,
        room_id: "ROOM-DEMO-01"
      });
      assert.equal(lockedOut.status, 429);
      assert.equal(lockedOut.data.error_code, "AUTH_RATE_LIMITED");

      // Verify persisted users.json has scrypt hash (no plaintext) & audit.jsonl leaks 0 secrets
      const usersRaw = fs.readFileSync(path.join(storageDir, "users.json"), "utf8");
      assert.equal(usersRaw.includes("scrypt$"), true);
      assert.equal(usersRaw.includes(secretPw), false);
      const leakScan = hub.audit.scanForLeaks([secretPw, "SaiMatKhau123", okLogin.data.token]);
      assert.equal(leakScan.clean, true);
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M2-02: TLS nội bộ (HTTPS CA/Server cert) hoạt động thật; chặn kết nối không có CA tin cậy; ghép máy 1 lần & SSE qua HTTPS", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m2-tls-"));
    const tlsConfig = ensureInternalTlsMaterial({
      tlsDir: path.join(tmpDir, "tls"),
      roomId: "ROOM-DEMO-01",
      lanIps: ["192.168.50.10"]
    });
    assert.equal(tlsConfig.hubInfo.subject_alt_name.includes("127.0.0.1"), true);
    assert.equal(tlsConfig.hubInfo.subject_alt_name.includes("192.168.50.10"), true);

    const hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir: path.join(tmpDir, "hub-data"),
      tlsConfig,
      realAuthEnabled: true,
      datasetKind: "synthetic"
    });
    hub.auth.upsertUser({ username: "gv-tls", password: "TlsPassword#2026", role: "admin" });
    const info = await hub.start();
    assert.equal(info.protocol, "https");
    assert.equal(info.tls_enabled, true);

    try {
      // Untrusted client WITHOUT caCertPem MUST fail TLS verification!
      await assert.rejects(
        () => reqJson(`${info.url}/api/v1/health`, "GET", null, null, null),
        /self-signed|unable to verify|DEPTH_ZERO_SELF_SIGNED_CERT|SELF_SIGNED_CERT_IN_CHAIN/i
      );

      // Trusted client WITH caCertPem succeeds & sees public fingerprint only
      const tlsInfoRes = await reqJson(`${info.url}/api/v1/tls/info`, "GET", null, null, tlsConfig.caCertPem);
      assert.equal(tlsInfoRes.status, 200);
      assert.equal(tlsInfoRes.data.ca_fingerprint_sha256, tlsConfig.caInfo.fingerprint_sha256);
      assert.equal(JSON.stringify(tlsInfoRes.data).includes("PRIVATE KEY"), false);

      // Teacher login over HTTPS + pair StudentAgent over HTTPS with CA cert
      const login = await reqJson(
        `${info.url}/api/v1/auth/login`,
        "POST",
        null,
        { username: "gv-tls", password: "TlsPassword#2026", room_id: "ROOM-DEMO-01" },
        tlsConfig.caCertPem
      );
      assert.equal(login.status, 200);

      const enr = await reqJson(
        `${info.url}/api/v1/auth/enrollment-code`,
        "POST",
        login.data.token,
        { room_id: "ROOM-DEMO-01", device_id: "M01", endpoint_host: "192.168.50.101" },
        tlsConfig.caCertPem
      );
      assert.equal(enr.status, 201);

      const ag = new StudentAgent({
        hubUrl: info.url,
        roomId: "ROOM-DEMO-01",
        deviceId: "M01",
        endpointHost: "192.168.50.101",
        caCertPem: tlsConfig.caCertPem,
        vaultDir: path.join(tmpDir, "vault-M01"),
        heartbeatIntervalMs: 4000
      });
      await ag.enroll(enr.data.enrollment_code);
      ag.startLoops();
      await ag.sendHeartbeat();
      assert.equal(await waitFor(() => ag.sseConnected, 3000), true, "SSE qua HTTPS với CA pin phải kết nối thành công");

      await reqJson(
        `${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`,
        "POST",
        login.data.token,
        { action: "notice", target_scope: { mode: "single", device_ids: ["M01"] }, params: { message: "Xin chào TLS!" } },
        tlsConfig.caCertPem
      );
      assert.equal(await waitFor(() => ag.lastNotice === "Xin chào TLS!", 2500), true);
      ag.stop();
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M2-03: Ranh giới mạng LAN opt-in 4 điều kiện (mặc định loopback, chặn LAN thiếu TLS/Auth/Confirm, tuyệt đối chặn WAN/0.0.0.0)", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m2-lan-"));
    const tlsConfig = ensureInternalTlsMaterial({ tlsDir: path.join(tmpDir, "tls"), roomId: "ROOM-DEMO-01", lanIps: ["192.168.50.10"] });

    try {
      // Missing any one prerequisite MUST fail!
      assert.equal(isSafeLanBindHost("192.168.50.10", { tlsConfig: null, realAuthEnabled: true, lanOptInConfirmed: true }), false);
      assert.equal(isSafeLanBindHost("192.168.50.10", { tlsConfig, realAuthEnabled: false, lanOptInConfirmed: true }), false);
      assert.equal(isSafeLanBindHost("192.168.50.10", { tlsConfig, realAuthEnabled: true, lanOptInConfirmed: false }), false);
      // WAN / 0.0.0.0 MUST ALWAYS fail even with all 3 flags!
      assert.equal(isSafeLanBindHost("0.0.0.0", { tlsConfig, realAuthEnabled: true, lanOptInConfirmed: true }), false);
      assert.equal(isSafeLanBindHost("8.8.8.8", { tlsConfig, realAuthEnabled: true, lanOptInConfirmed: true }), false);
      // Private RFC1918 + TLS + realAuth + explicit teacher confirmation -> allowed!
      assert.equal(isSafeLanBindHost("192.168.50.10", { tlsConfig, realAuthEnabled: true, lanOptInConfirmed: true }), true);

      // Network config API test on HTTPS + realAuth Hub
      const hub = new LanHubServer({
        host: "127.0.0.1",
        port: 0,
        storageDir: path.join(tmpDir, "hub-data"),
        tlsConfig,
        realAuthEnabled: true,
        datasetKind: "synthetic"
      });
      hub.auth.upsertUser({ username: "gv-net", password: "NetPassword#2026", role: "admin" });
      const info = await hub.start();
      try {
        const login = await reqJson(
          `${info.url}/api/v1/auth/login`,
          "POST",
          null,
          { username: "gv-net", password: "NetPassword#2026", room_id: "ROOM-DEMO-01" },
          tlsConfig.caCertPem
        );
        const tok = login.data.token;

        // WAN IP rejected 400
        const wanRes = await reqJson(
          `${info.url}/api/v1/rooms/ROOM-DEMO-01/network-config`,
          "POST",
          tok,
          { bind_host: "203.0.113.10", lan_opt_in_confirmed: true },
          tlsConfig.caCertPem
        );
        assert.equal(wanRes.status, 400);

        // LAN without confirmation rejected 409
        const unconf = await reqJson(
          `${info.url}/api/v1/rooms/ROOM-DEMO-01/network-config`,
          "POST",
          tok,
          { bind_host: "192.168.50.10", lan_opt_in_confirmed: false },
          tlsConfig.caCertPem
        );
        assert.equal(unconf.status, 409);

        // LAN WITH explicit confirmation saved cleanly
        const okLan = await reqJson(
          `${info.url}/api/v1/rooms/ROOM-DEMO-01/network-config`,
          "POST",
          tok,
          { bind_host: "192.168.50.10", lan_opt_in_confirmed: true },
          tlsConfig.caCertPem
        );
        assert.equal(okLan.status, 200);
        assert.equal(okLan.data.lan_opt_in_confirmed, true);
        assert.equal(fs.existsSync(path.join(tmpDir, "hub-data", "network-config.json")), true);
      } finally {
        await hub.stop();
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M2-04: VeyonCliAdapter (GPLv2 thuần) tách bạch DRY-RUN vs REAL, ánh xạ đúng endpoint_host từng máy, hỗ trợ minh bạch & báo lỗi thật khi không có Veyon Server", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m2-veyon-"));
    const dryAdapter = new VeyonCliAdapter({ dryRun: true });
    const probe = await dryAdapter.probeLocalCli();
    assert.equal(probe.available, true);
    assert.equal(probe.version_supported, true);
    assert.equal(probe.commercial_addons_used, false);
    assert.equal(dryAdapter.describe().mode, "VEYON_CLI_DRY_RUN");
    assert.equal(dryAdapter.describe().real_os_control, false, "DRY-RUN tuyệt đối không được khai là điều khiển OS thật");

    const hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      adapter: dryAdapter,
      storageDir: path.join(tmpDir, "hub-data"),
      datasetKind: "synthetic"
    });
    const info = await hub.start();
    try {
      const login = await reqJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const tok = login.data.token;
      const enr = await reqJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", tok, {
        room_id: "ROOM-DEMO-01",
        device_id: "M01",
        endpoint_host: "192.168.50.101"
      });
      await reqJson(`${info.url}/api/v1/devices/register`, "POST", null, {
        room_id: "ROOM-DEMO-01",
        device_id: "M01",
        enrollment_code: enr.data.enrollment_code
      });

      // Dispatch lock -> must target registered endpoint_host 192.168.50.101, NOT hardcoded 127.0.0.1!
      const lockRes = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", tok, {
        action: "lock",
        target_scope: { mode: "single", device_ids: ["M01"] }
      });
      assert.equal(lockRes.status, 200);
      assert.equal(lockRes.data.adapter_mode, "VEYON_CLI_DRY_RUN");
      assert.equal(lockRes.data.real_os_control, false);
      assert.deepEqual(lockRes.data.adapter_results[0].command_preview[0], ["veyon-cli", "feature", "start", "192.168.50.101", "ScreenLock"]);

      // Fail-safe unlock stops BOTH ScreenLock & InputDevicesLock
      const unlockRes = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", tok, {
        action: "unlock",
        target_scope: { mode: "single", device_ids: ["M01"] }
      });
      assert.equal(unlockRes.data.adapter_results[0].command_preview.length, 2);

      // Transparent support view sends TextMessage notice first
      const supRes = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/screenshare/start`, "POST", tok, {
        mode: "support_view_timed",
        target_scope: { mode: "single", device_ids: ["M01"] },
        ttl_sec: 90
      });
      assert.equal(supRes.status, 200);
      assert.equal(supRes.data.real_os_control, false);

      // Real non-dry-run adapter against unreachable loopback port honestly reports ok=false
      const realAdapter = new VeyonCliAdapter({ dryRun: false, commandTimeoutMs: 2500 });
      const realAttempt = await realAdapter.executeAction({
        action: "lock",
        targets: [{ device_id: "M01", host: "127.0.0.1:19999" }]
      });
      assert.equal(realAttempt.ok, false);
      assert.equal(realAttempt.real_os_control, false);
      assert.equal(realAttempt.mode, "VEYON_CLI_GPLV2");
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M2-05: Phát & thu tệp SB3 nhị phân nguyên bytes (512 KB) qua HTTPS TLS, chặn máy ngoài danh sách tải, lưu offline -> reconnect -> khởi động lại Hub vẫn khớp từng byte", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m2-sb3-"));
    const storageDir = path.join(tmpDir, "hub-data");
    const tlsConfig = ensureInternalTlsMaterial({ tlsDir: path.join(tmpDir, "tls"), roomId: "ROOM-DEMO-01" });

    const hub1 = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir,
      tlsConfig,
      realAuthEnabled: true,
      datasetKind: "synthetic"
    });
    hub1.auth.upsertUser({ username: "gv-sb3", password: "Sb3Password#2026", role: "admin" });
    const info1 = await hub1.start();

    const login1 = await reqJson(
      `${info1.url}/api/v1/auth/login`,
      "POST",
      null,
      { username: "gv-sb3", password: "Sb3Password#2026", room_id: "ROOM-DEMO-01" },
      tlsConfig.caCertPem
    );
    const tok1 = login1.data.token;

    async function pairAgent(devId) {
      const enr = await reqJson(
        `${info1.url}/api/v1/auth/enrollment-code`,
        "POST",
        tok1,
        { room_id: "ROOM-DEMO-01", device_id: devId },
        tlsConfig.caCertPem
      );
      const ag = new StudentAgent({
        hubUrl: info1.url,
        roomId: "ROOM-DEMO-01",
        deviceId: devId,
        caCertPem: tlsConfig.caCertPem,
        vaultDir: path.join(tmpDir, `vault-${devId}`),
        heartbeatIntervalMs: 5000
      });
      await ag.enroll(enr.data.enrollment_code);
      ag.startLoops();
      await ag.sendHeartbeat();
      assert.equal(await waitFor(() => ag.sseConnected, 3000), true);
      return ag;
    }

    const agM01 = await pairAgent("M01");
    const agM02 = await pairAgent("M02");

    // Create 512 KB synthetic binary .sb3 (ZIP header + cryptographic random bytes)
    const sb3Template = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), crypto.randomBytes(512 * 1024)]);
    const sb3Sha = sha256Hex(sb3Template);

    // Distribute raw binary ONLY to M01
    const distRes = await reqRaw(`${info1.url}/api/v1/rooms/ROOM-DEMO-01/packages/binary`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${tok1}`,
        "Content-Type": "application/octet-stream",
        "X-Filename": encodeURIComponent("du-an-512kb.sb3"),
        "X-Title": encodeURIComponent("Dự án Scratch 512KB"),
        "X-Format": "sb3",
        "X-Checksum-SHA256": sb3Sha,
        "X-Target-Scope-Json": JSON.stringify({ mode: "single", device_ids: ["M01"] })
      },
      bodyBuffer: sb3Template,
      caPem: tlsConfig.caCertPem
    });
    assert.equal(distRes.status, 201);
    const pkgId = distRes.data.package_id;

    // Wait for M01 to download raw binary via download_url, verify SHA-256, and ACK
    assert.equal(await waitFor(() => agM01.receivedPackages.has(pkgId), 4000), true);
    const savedPkg = agM01.receivedPackages.get(pkgId);
    assert.deepEqual(fs.readFileSync(savedPkg.path), sb3Template, "Tệp .sb3 tải xuống trên máy M01 phải trùng từng byte!");

    // M02 (not in target list) MUST be forbidden (403) from downloading M01's package!
    const m02Dl = await agM02.requestRaw("GET", distRes.data.download_url);
    assert.equal(m02Dl.status, 403);

    // M01 goes offline, creates 512 KB binary submission, reconnects, uploads via /submissions/binary
    agM01.setNetworkOffline(true);
    const studentWork = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), crypto.randomBytes(512 * 1024)]);
    const workSha = sha256Hex(studentWork);
    const subSave = await agM01.saveAndSubmitWork({
      packageId: pkgId,
      sessionId: distRes.data.session_id,
      filename: "m01-bai-nop-512kb.sb3",
      contentBuffer: studentWork
    });
    assert.equal(subSave.flush.remaining, 1);

    agM01.setNetworkOffline(false);
    const flushed = await agM01.flushOfflineQueue();
    assert.equal(flushed.remaining, 0);
    assert.equal(flushed.uploaded.length, 1);
    const receiptId = flushed.uploaded[0].receipt_id;
    assert.equal(flushed.uploaded[0].durable, true);

    agM01.stop();
    agM02.stop();
    await hub1.stop();

    // Restart Hub over HTTPS on same storageDir -> download & verify exact 512 KB bytes!
    const hub2 = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir,
      tlsConfig,
      realAuthEnabled: true,
      datasetKind: "synthetic"
    });
    const info2 = await hub2.start();
    try {
      const login2 = await reqJson(
        `${info2.url}/api/v1/auth/login`,
        "POST",
        null,
        { username: "gv-sb3", password: "Sb3Password#2026", room_id: "ROOM-DEMO-01" },
        tlsConfig.caCertPem
      );
      const dl = await reqRaw(`${info2.url}/api/v1/rooms/ROOM-DEMO-01/submissions/${receiptId}/download`, {
        method: "GET",
        headers: { Authorization: `Bearer ${login2.data.token}` },
        caPem: tlsConfig.caCertPem
      });
      assert.equal(dl.status, 200);
      assert.equal(dl.headers["x-checksum-sha256"], workSha);
      assert.deepEqual(dl.buffer, studentWork, "Tệp .sb3 512 KB sau khởi động lại Hub phải trùng từng byte!");
    } finally {
      await hub2.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M2-06: Giới hạn kích thước tệp (413 PAYLOAD_TOO_LARGE) cho cả phát gói và thu bài", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m2-limit-"));
    const hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir: path.join(tmpDir, "hub-data"),
      maxPackageBytes: 64 * 1024,
      maxSubmissionBytes: 64 * 1024,
      datasetKind: "synthetic"
    });
    const info = await hub.start();

    try {
      const login = await reqJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const tok = login.data.token;
      const enr = await reqJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", tok, { room_id: "ROOM-DEMO-01", device_id: "M01" });
      const ag = new StudentAgent({ hubUrl: info.url, roomId: "ROOM-DEMO-01", deviceId: "M01", vaultDir: path.join(tmpDir, "v-M01") });
      await ag.enroll(enr.data.enrollment_code);

      // Oversized 96 KB package -> 413
      const bigPkg = Buffer.alloc(96 * 1024, 0x41);
      const bigPkgRes = await reqRaw(`${info.url}/api/v1/rooms/ROOM-DEMO-01/packages/binary`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tok}`,
          "Content-Type": "application/octet-stream",
          "X-Filename": "qua-lon.sb3",
          "X-Checksum-SHA256": sha256Hex(bigPkg),
          "X-Target-Scope-Json": JSON.stringify({ mode: "single", device_ids: ["M01"] })
        },
        bodyBuffer: bigPkg
      });
      assert.equal(bigPkgRes.status, 413);
      assert.equal(bigPkgRes.data.error_code, "PAYLOAD_TOO_LARGE");

      // Valid small 1 KB package
      const smallPkg = Buffer.alloc(1024, 0x42);
      const okPkg = await reqRaw(`${info.url}/api/v1/rooms/ROOM-DEMO-01/packages/binary`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tok}`,
          "Content-Type": "application/octet-stream",
          "X-Filename": "vua-du.sb3",
          "X-Checksum-SHA256": sha256Hex(smallPkg),
          "X-Target-Scope-Json": JSON.stringify({ mode: "single", device_ids: ["M01"] })
        },
        bodyBuffer: smallPkg
      });
      assert.equal(okPkg.status, 201);

      // Oversized 96 KB submission -> 413
      const bigSub = Buffer.alloc(96 * 1024, 0x43);
      const bigSubRes = await ag.requestRaw("POST", "/api/v1/rooms/ROOM-DEMO-01/submissions/binary", {
        headers: {
          "Content-Type": "application/octet-stream",
          "X-Client-Submission-Id": "sub-too-large",
          "X-Package-Id": okPkg.data.package_id,
          "X-Session-Id": okPkg.data.session_id,
          "X-Device-Id": "M01",
          "X-Filename": "qua-lon.sb3",
          "X-Checksum-SHA256": sha256Hex(bigSub)
        },
        bodyBuffer: bigSub
      });
      assert.equal(bigSubRes.status, 413);
      ag.stop();
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M2-07: Tiến trình OS độc lập (run-agent.js) kết nối qua HTTPS TLS với chứng chỉ CA pin", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m2-proc-"));
    const tlsConfig = ensureInternalTlsMaterial({ tlsDir: path.join(tmpDir, "tls"), roomId: "ROOM-DEMO-01" });
    const hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir: path.join(tmpDir, "hub-data"),
      tlsConfig,
      realAuthEnabled: true,
      datasetKind: "synthetic"
    });
    hub.auth.upsertUser({ username: "gv-proc", password: "ProcPassword#2026", role: "admin" });
    const info = await hub.start();

    let child;
    try {
      const login = await reqJson(
        `${info.url}/api/v1/auth/login`,
        "POST",
        null,
        { username: "gv-proc", password: "ProcPassword#2026", room_id: "ROOM-DEMO-01" },
        tlsConfig.caCertPem
      );
      const enr = await reqJson(
        `${info.url}/api/v1/auth/enrollment-code`,
        "POST",
        login.data.token,
        { room_id: "ROOM-DEMO-01", device_id: "M06", endpoint_host: "192.168.50.106" },
        tlsConfig.caCertPem
      );

      child = spawn(process.execPath, [path.resolve(__dirname, "../src/agent/run-agent.js")], {
        env: {
          ...process.env,
          HUB_URL: info.url,
          ROOM_ID: "ROOM-DEMO-01",
          DEVICE_ID: "M06",
          ENDPOINT_HOST: "192.168.50.106",
          ENROLLMENT_CODE: enr.data.enrollment_code,
          CA_CERT_PATH: tlsConfig.caCertPath,
          VAULT_DIR: path.join(tmpDir, "vault-M06")
        },
        stdio: "pipe"
      });

      const online = await waitFor(async () => {
        const st = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/state`, "GET", login.data.token, null, tlsConfig.caCertPem);
        const m06 = st.data.devices.find((d) => d.device_id === "M06");
        return m06 && m06.status === "online" && m06.endpoint_host === "192.168.50.106";
      }, 4500, 80);
      assert.equal(online, true);
    } finally {
      if (child) child.kill("SIGTERM");
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M2-08: Bộ cài thử Windows 10/11 64-bit và tài liệu nghiệm thu 2 máy cho D đầy đủ, giữ ranh giới an toàn", () => {
    const winDir = path.resolve(__dirname, "../windows");
    const requiredFiles = [
      "README-WINDOWS.md",
      "install-teacher.ps1",
      "uninstall-teacher.ps1",
      "install-student.ps1",
      "uninstall-student.ps1",
      "TEST-2-WINDOWS-PC.md",
      "verify-2pc-windows.ps1",
      "config-templates/teacher-room.example.json",
      "config-templates/student-agent.example.json",
      "config-templates/veyon-gplv2-policy.json"
    ];
    for (const f of requiredFiles) {
      assert.equal(fs.existsSync(path.join(winDir, f)), true, `Thiếu tệp Windows: ${f}`);
    }
    const teacherPs1 = fs.readFileSync(path.join(winDir, "install-teacher.ps1"), "utf8");
    assert.equal(teacherPs1.includes("ConfirmLanOptIn"), true);
    assert.equal(teacherPs1.includes("127.0.0.1"), true);
    const studentPs1 = fs.readFileSync(path.join(winDir, "install-student.ps1"), "utf8");
    assert.equal(studentPs1.includes("CaCertPath"), true);
    assert.equal(studentPs1.includes("PairingCode"), true);
  });
});
