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
const { initTeacherFromConfig } = require("../src/server/init-teacher");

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

function runNodeSync(scriptPath, args = [], env = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [scriptPath, ...args], {
      env: { ...process.env, ...env },
      stdio: ["ignore", "pipe", "pipe"]
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (c) => { stdout += c.toString("utf8"); });
    child.stderr.on("data", (c) => { stderr += c.toString("utf8"); });
    child.on("close", (code) => resolve({ code, stdout, stderr }));
  });
}

describe("Trạm Điều Hành Phòng Tin — Bộ kiểm thử M2 Portable (Không phụ thuộc Veyon CLI / OpenSSL)", () => {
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
      const bootRes = await reqJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      assert.equal(bootRes.status, 403);
      assert.equal(bootRes.data.error_code, "BOOTSTRAP_DISABLED");

      const wrongRoom = await reqJson(`${info.url}/api/v1/auth/login`, "POST", null, {
        username: "gv-phong1",
        password: secretPw,
        room_id: "ROOM-DEMO-02"
      });
      assert.equal(wrongRoom.status, 403);
      assert.equal(wrongRoom.data.error_code, "ROOM_NOT_ASSIGNED");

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

  it("M2-02: TLS nội bộ thuần Node.js (không cần OpenSSL) hoạt động thật; chặn kết nối thiếu CA; ghép máy 1 lần & SSE qua HTTPS", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m2-tls-"));
    const tlsConfig = ensureInternalTlsMaterial({
      tlsDir: path.join(tmpDir, "tls"),
      roomId: "ROOM-DEMO-01",
      lanIps: ["192.168.50.10"]
    });
    assert.equal(tlsConfig.generator, "node-native-ecdsa-p256");
    assert.equal(tlsConfig.hubInfo.subject_alt_name.includes("127.0.0.1"), true);
    assert.equal(tlsConfig.hubInfo.subject_alt_name.includes("192.168.50.10"), true);

    const caX509 = new crypto.X509Certificate(tlsConfig.caCertPem);
    const hubX509 = new crypto.X509Certificate(tlsConfig.cert);
    assert.equal(hubX509.verify(caX509.publicKey), true);
    assert.equal(hubX509.checkIP("127.0.0.1"), "127.0.0.1");
    assert.equal(hubX509.checkIP("192.168.50.10"), "192.168.50.10");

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
      await assert.rejects(
        () => reqJson(`${info.url}/api/v1/health`, "GET", null, null, null),
        /self-signed|unable to verify|DEPTH_ZERO_SELF_SIGNED_CERT|SELF_SIGNED_CERT_IN_CHAIN|UNABLE_TO_VERIFY_LEAF_SIGNATURE/i
      );

      const tlsInfoRes = await reqJson(`${info.url}/api/v1/tls/info`, "GET", null, null, tlsConfig.caCertPem);
      assert.equal(tlsInfoRes.status, 200);
      assert.equal(tlsInfoRes.data.ca_fingerprint_sha256, tlsConfig.caInfo.fingerprint_sha256);
      assert.equal(JSON.stringify(tlsInfoRes.data).includes("PRIVATE KEY"), false);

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

  it("M2-03: Ranh giới mạng LAN opt-in 4 điều kiện (mặc định loopback, chặn LAN thiếu TLS/Auth/Confirm, tuyệt đối chặn WAN/0.0.0.0/broadcast)", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m2-lan-"));
    const tlsConfig = ensureInternalTlsMaterial({ tlsDir: path.join(tmpDir, "tls"), roomId: "ROOM-DEMO-01", lanIps: ["192.168.50.10"] });

    try {
      assert.equal(isSafeLanBindHost("192.168.50.10", { tlsConfig: null, realAuthEnabled: true, lanOptInConfirmed: true }), false);
      assert.equal(isSafeLanBindHost("192.168.50.10", { tlsConfig, realAuthEnabled: false, lanOptInConfirmed: true }), false);
      assert.equal(isSafeLanBindHost("192.168.50.10", { tlsConfig, realAuthEnabled: true, lanOptInConfirmed: false }), false);
      assert.equal(isSafeLanBindHost("0.0.0.0", { tlsConfig, realAuthEnabled: true, lanOptInConfirmed: true }), false);
      assert.equal(isSafeLanBindHost("8.8.8.8", { tlsConfig, realAuthEnabled: true, lanOptInConfirmed: true }), false);
      assert.equal(isSafeLanBindHost("192.168.50.255", { tlsConfig, realAuthEnabled: true, lanOptInConfirmed: true }), false);
      assert.equal(isSafeLanBindHost("192.168.999.10", { tlsConfig, realAuthEnabled: true, lanOptInConfirmed: true }), false);
      assert.equal(isSafeLanBindHost("192.168.50.10", { tlsConfig, realAuthEnabled: true, lanOptInConfirmed: true }), true);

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

        const wanRes = await reqJson(
          `${info.url}/api/v1/rooms/ROOM-DEMO-01/network-config`,
          "POST",
          tok,
          { bind_host: "203.0.113.10", lan_opt_in_confirmed: true },
          tlsConfig.caCertPem
        );
        assert.equal(wanRes.status, 400);

        const unconf = await reqJson(
          `${info.url}/api/v1/rooms/ROOM-DEMO-01/network-config`,
          "POST",
          tok,
          { bind_host: "192.168.50.10", lan_opt_in_confirmed: false },
          tlsConfig.caCertPem
        );
        assert.equal(unconf.status, 409);

        const badCidr = await reqJson(
          `${info.url}/api/v1/rooms/ROOM-DEMO-01/network-config`,
          "POST",
          tok,
          { bind_host: "192.168.50.10", lan_opt_in_confirmed: true, allowed_lan_cidrs: ["0.0.0.0/0"] },
          tlsConfig.caCertPem
        );
        assert.equal(badCidr.status, 400);
        assert.equal(badCidr.data.error_code, "INVALID_LAN_CIDR");

        const okLan = await reqJson(
          `${info.url}/api/v1/rooms/ROOM-DEMO-01/network-config`,
          "POST",
          tok,
          { bind_host: "192.168.50.10", lan_opt_in_confirmed: true, allowed_lan_cidrs: ["192.168.50.0/24"] },
          tlsConfig.caCertPem
        );
        assert.equal(okLan.status, 200);
        assert.equal(okLan.data.lan_opt_in_confirmed, true);
        assert.deepEqual(okLan.data.allowed_lan_cidrs, ["192.168.50.0/24"]);
        assert.equal(fs.existsSync(path.join(tmpDir, "hub-data", "network-config.json")), true);
      } finally {
        await hub.stop();
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M2-04 (Portable): VeyonCliAdapter dựng lệnh GPLv2 sạch theo đúng endpoint_host đã duyệt, minh bạch hỗ trợ và tách bạch DRY-RUN vs REAL", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m2-veyon-portable-"));
    const dryAdapter = new VeyonCliAdapter({ dryRun: true });
    assert.equal(dryAdapter.describe().mode, "VEYON_CLI_DRY_RUN");
    assert.equal(dryAdapter.describe().simulated, true);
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

      const lockRes = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", tok, {
        action: "lock",
        target_scope: { mode: "single", device_ids: ["M01"] }
      });
      assert.equal(lockRes.status, 200);
      assert.equal(lockRes.data.adapter_mode, "VEYON_CLI_DRY_RUN");
      assert.equal(lockRes.data.real_os_control, false);
      assert.deepEqual(lockRes.data.adapter_results[0].command_preview[0], [dryAdapter.binaryPath, "feature", "start", "192.168.50.101", "ScreenLock"]);

      const unlockRes = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", tok, {
        action: "unlock",
        target_scope: { mode: "single", device_ids: ["M01"] }
      });
      assert.equal(unlockRes.data.adapter_results[0].command_preview.length, 2);

      const supRes = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/screenshare/start`, "POST", tok, {
        mode: "support_view_timed",
        target_scope: { mode: "single", device_ids: ["M01"] },
        ttl_sec: 90
      });
      assert.equal(supRes.status, 200);
      assert.equal(supRes.data.real_os_control, false);
      const supportSteps = dryAdapter.buildCliSteps("192.168.50.101", "request_support_view", {});
      assert.equal(supportSteps[0][3], "TextMessage");
      assert.equal(supportSteps[1][0], "remoteaccess");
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

    const sb3Template = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), crypto.randomBytes(512 * 1024)]);
    const sb3Sha = sha256Hex(sb3Template);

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

    assert.equal(await waitFor(() => agM01.receivedPackages.has(pkgId), 4000), true);
    const savedPkg = agM01.receivedPackages.get(pkgId);
    assert.deepEqual(fs.readFileSync(savedPkg.path), sb3Template);

    const m02Dl = await agM02.requestRaw("GET", distRes.data.download_url);
    assert.equal(m02Dl.status, 403);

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
      assert.deepEqual(dl.buffer, studentWork);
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

  it("M2-07: Tiến trình OS độc lập (run-agent.js) ghép 1 lần (--enroll-only) qua HTTPS TLS và khởi động lại KHÔNG cần dùng lại mã ghép cũ", async () => {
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

      // Write student config WITH UTF-8 BOM to simulate Windows PowerShell 5.1 edge case!
      const vaultDir = path.join(tmpDir, "vault-M06");
      const studentCfgPath = path.join(tmpDir, "student-config.json");
      const cfgContent = "\uFEFF" + JSON.stringify({
        role: "student-agent",
        room_id: "ROOM-DEMO-01",
        device_id: "M06",
        hub_url: info.url,
        endpoint_host: "192.168.50.106",
        ca_cert_path: tlsConfig.caCertPath,
        vault_dir: vaultDir
      }, null, 2);
      fs.writeFileSync(studentCfgPath, cfgContent, "utf8");

      // Step 1: One-time enrollment during install (--enroll-only)
      const enrollRes = await runNodeSync(path.resolve(__dirname, "../src/agent/run-agent.js"), ["--enroll-only"], {
        STUDENT_CONFIG: studentCfgPath,
        ENROLLMENT_CODE: enr.data.enrollment_code
      });
      assert.equal(enrollRes.code, 0, `Enroll-only thất bại: ${enrollRes.stderr}`);

      // Verify raw pairing code is NEVER written into config or vault files!
      assert.equal(fs.readFileSync(studentCfgPath, "utf8").includes(enr.data.enrollment_code), false);
      const credsFile = path.join(vaultDir, "agent-credentials.json");
      assert.equal(fs.existsSync(credsFile), true);
      assert.equal(fs.readFileSync(credsFile, "utf8").includes(enr.data.enrollment_code), false);

      // Step 2: Start / restart student agent WITHOUT ENROLLMENT_CODE -> must reconnect cleanly!
      child = spawn(process.execPath, [path.resolve(__dirname, "../src/agent/run-agent.js")], {
        env: {
          ...process.env,
          STUDENT_CONFIG: studentCfgPath,
          ENROLLMENT_CODE: ""
        },
        stdio: "pipe"
      });

      const online = await waitFor(async () => {
        const st = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/state`, "GET", login.data.token, null, tlsConfig.caCertPem);
        const m06 = st.data.devices.find((d) => d.device_id === "M06");
        return m06 && m06.status === "online" && m06.endpoint_host === "192.168.50.106";
      }, 4500, 80);
      assert.equal(online, true, "Khởi động lại Student Agent phải tự nối lại bằng chứng thực đã lưu mà không cần mã ghép cũ!");
    } finally {
      if (child) child.kill("SIGTERM");
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M2-08: Bộ cài thử Windows 10/11 64-bit không dùng --cwd, ghi UTF-8 không BOM, không lưu mã ghép thô và giữ cổng an toàn OS", () => {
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
    const studentPs1 = fs.readFileSync(path.join(winDir, "install-student.ps1"), "utf8");
    const verifyPs1 = fs.readFileSync(path.join(winDir, "verify-2pc-windows.ps1"), "utf8");

    // Regression against D-Finding 3: ZERO `--cwd` flags in any PowerShell script!
    assert.equal(teacherPs1.includes("--cwd"), false, "install-teacher.ps1 không được gọi node --cwd");
    assert.equal(studentPs1.includes("--cwd"), false, "install-student.ps1 không được gọi node --cwd");
    assert.equal(verifyPs1.includes("--cwd"), false, "verify-2pc-windows.ps1 không được gọi node --cwd");

    // Must write UTF-8 without BOM for Windows PowerShell 5.1 compatibility
    assert.equal(teacherPs1.includes("UTF8Encoding($false)"), true);
    assert.equal(studentPs1.includes("UTF8Encoding($false)"), true);
    assert.equal(teacherPs1.includes("init-teacher.js"), true);
    assert.equal(teacherPs1.includes("ConfirmLanOptIn"), true);
    assert.equal(teacherPs1.includes("real_os_failsafe_verified"), true);

    // Must pair via --enroll-only and NEVER write raw $PairingCode into start-student-agent.cmd
    assert.equal(studentPs1.includes("--enroll-only"), true);
    assert.equal(studentPs1.includes("set ENROLLMENT_CODE=$PairingCode"), false, "Không được ghi mã ghép thô vào start-student-agent.cmd!");
  });

  // =========================================================================
  // REGRESSION TESTS FOR D'S 5 INDEPENDENT AUDIT FINDINGS ON PR #12 (a7ae570)
  // =========================================================================

  it("M2-R1 (Lỗi D1): Ràng buộc địa chỉ thiết bị do GV phê duyệt; chặn thiết bị tự đổi IP, trùng IP máy khác, IP WAN/Hub và ngoài dải CIDR LAN", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m2-r1-"));
    const hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir: path.join(tmpDir, "hub-data"),
      allowedLanCidrs: ["192.168.50.0/24"],
      datasetKind: "synthetic"
    });
    const info = await hub.start();

    try {
      const login = await reqJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const tok = login.data.token;

      // 1. Out-of-scope LAN subnet / WAN / hostname / broadcast MUST be rejected at enrollment-code issuance
      for (const badHost of ["8.8.8.8", "0.0.0.0", "192.168.99.101", "10.0.0.5", "192.168.50.255", "evil.local", "192.168.50.101:5900"]) {
        const res = await reqJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", tok, {
          room_id: "ROOM-DEMO-01",
          device_id: "M01",
          endpoint_host: badHost
        });
        assert.equal(res.status, 400, `Phải từ chối endpoint_host không hợp lệ/ngoài phạm vi '${badHost}'`);
      }

      // 2. Teacher approves M01 strictly at 192.168.50.101
      const enrM01 = await reqJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", tok, {
        room_id: "ROOM-DEMO-01",
        device_id: "M01",
        endpoint_host: "192.168.50.101"
      });
      assert.equal(enrM01.status, 201);

      // 3. Rogue student tries to override endpoint_host to 192.168.50.200 (redirecting control to another PC) -> MUST be rejected 403!
      const spoofRes = await reqJson(`${info.url}/api/v1/devices/register`, "POST", null, {
        room_id: "ROOM-DEMO-01",
        device_id: "M01",
        enrollment_code: enrM01.data.enrollment_code,
        endpoint_host: "192.168.50.200"
      });
      assert.equal(spoofRes.status, 403);
      assert.equal(spoofRes.data.error_code, "ENDPOINT_HOST_MISMATCH");

      // 4. Direct unit check: non-loopback source IP mismatch MUST also be rejected 403 SOURCE_IP_MISMATCH
      const srcMismatch = hub.auth.registerDevice({
        roomId: "ROOM-DEMO-01",
        deviceId: "M01",
        enrollmentCode: enrM01.data.enrollment_code,
        currentSessionId: login.data.session_id,
        sessionActive: true,
        endpointHost: "192.168.50.101",
        remoteAddress: "::ffff:192.168.50.200"
      });
      assert.equal(srcMismatch.ok, false);
      assert.equal(srcMismatch.status, 403);
      assert.equal(srcMismatch.error_code, "SOURCE_IP_MISMATCH");

      // 5. Legitimate registration with teacher-approved IP succeeds
      const okReg = await reqJson(`${info.url}/api/v1/devices/register`, "POST", null, {
        room_id: "ROOM-DEMO-01",
        device_id: "M01",
        enrollment_code: enrM01.data.enrollment_code,
        endpoint_host: "192.168.50.101"
      });
      assert.equal(okReg.status, 201);
      assert.equal(okReg.data.endpoint_host, "192.168.50.101");

      // 6. Heartbeat attempting to mutate endpoint_host MUST be ignored
      await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/devices/M01/heartbeat`, "POST", okReg.data.token, {
        heartbeat_seq: 1,
        endpoint_host: "192.168.50.222",
        status: "online"
      });
      const st = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/state`, "GET", tok);
      const m01 = st.data.devices.find((d) => d.device_id === "M01");
      assert.equal(m01.endpoint_host, "192.168.50.101");

      // 7. Assigning the same active IP 192.168.50.101 to M02 MUST be rejected 409 ENDPOINT_HOST_CONFLICT
      const dupRes = await reqJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", tok, {
        room_id: "ROOM-DEMO-01",
        device_id: "M02",
        endpoint_host: "192.168.50.101"
      });
      assert.equal(dupRes.status, 409);
      assert.equal(dupRes.data.error_code, "ENDPOINT_HOST_CONFLICT");
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M2-R2 (Lỗi D2): Thu hồi token bền vững sau khi Hub khởi động lại; ghép lại thiết bị vô hiệu mọi token cũ; mã ghép hết hiệu lực đúng phiên", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m2-r2-"));
    const storageDir = path.join(tmpDir, "hub-data");

    const hub1 = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir,
      realAuthEnabled: true,
      datasetKind: "synthetic"
    });
    hub1.auth.upsertUser({ username: "gv-r2", password: "RevokePassword#2026", role: "admin" });
    const info1 = await hub1.start();

    const login1 = await reqJson(`${info1.url}/api/v1/auth/login`, "POST", null, {
      username: "gv-r2",
      password: "RevokePassword#2026",
      room_id: "ROOM-DEMO-01"
    });
    const staffTok1 = login1.data.token;
    const staffJti1 = login1.data.jti;

    // Pair M01 -> tokenOld
    const enr1 = await reqJson(`${info1.url}/api/v1/auth/enrollment-code`, "POST", staffTok1, {
      room_id: "ROOM-DEMO-01",
      device_id: "M01"
    });
    const reg1 = await reqJson(`${info1.url}/api/v1/devices/register`, "POST", null, {
      room_id: "ROOM-DEMO-01",
      device_id: "M01",
      enrollment_code: enr1.data.enrollment_code
    });
    assert.equal(reg1.status, 201);
    const devTokOld = reg1.data.token;

    // Re-enroll M01 -> MUST immediately invalidate devTokOld (both live & persisted)
    const enr2 = await reqJson(`${info1.url}/api/v1/auth/enrollment-code`, "POST", staffTok1, {
      room_id: "ROOM-DEMO-01",
      device_id: "M01"
    });
    const reg2 = await reqJson(`${info1.url}/api/v1/devices/register`, "POST", null, {
      room_id: "ROOM-DEMO-01",
      device_id: "M01",
      enrollment_code: enr2.data.enrollment_code
    });
    assert.equal(reg2.status, 201);
    assert.equal(reg2.data.credential_version, 2);
    const devTokNew = reg2.data.token;

    const oldHbLive = await reqJson(`${info1.url}/api/v1/rooms/ROOM-DEMO-01/devices/M01/heartbeat`, "POST", devTokOld, { heartbeat_seq: 1 });
    assert.equal(oldHbLive.status, 401, "Token cũ của M01 phải bị vô hiệu ngay khi ghép lại!");
    const newHbLive = await reqJson(`${info1.url}/api/v1/rooms/ROOM-DEMO-01/devices/M01/heartbeat`, "POST", devTokNew, { heartbeat_seq: 1 });
    assert.equal(newHbLive.status, 200);

    // Session-bound enrollment code expiry: issue code for M02 in Session 1, then switch to Session 2
    const enrOldSession = await reqJson(`${info1.url}/api/v1/auth/enrollment-code`, "POST", staffTok1, {
      room_id: "ROOM-DEMO-01",
      device_id: "M02"
    });
    assert.equal(enrOldSession.status, 201);

    const switched = await reqJson(`${info1.url}/api/v1/rooms/ROOM-DEMO-01/session/new`, "POST", staffTok1, {
      class_name: "Lớp mẫu 5/B",
      lesson_title: "Tiết kế tiếp"
    });
    assert.equal(switched.status, 200);
    const staffTok2 = switched.data.token;

    const useOldSessionCode = await reqJson(`${info1.url}/api/v1/devices/register`, "POST", null, {
      room_id: "ROOM-DEMO-01",
      device_id: "M02",
      enrollment_code: enrOldSession.data.enrollment_code
    });
    assert.equal(useOldSessionCode.status, 401, "Mã ghép của phiên cũ phải hết hiệu lực sau khi chuyển phiên!");

    // Also test expiry on stage=ket_thuc
    const enrBeforeEnd = await reqJson(`${info1.url}/api/v1/auth/enrollment-code`, "POST", staffTok2, {
      room_id: "ROOM-DEMO-01",
      device_id: "M03"
    });
    assert.equal(enrBeforeEnd.status, 201);
    await reqJson(`${info1.url}/api/v1/rooms/ROOM-DEMO-01/session/stage`, "POST", staffTok2, { stage: "ket_thuc" });
    const useEndedCode = await reqJson(`${info1.url}/api/v1/devices/register`, "POST", null, {
      room_id: "ROOM-DEMO-01",
      device_id: "M03",
      enrollment_code: enrBeforeEnd.data.enrollment_code
    });
    assert.equal(useEndedCode.status, 401, "Mã ghép phải hết hiệu lực khi phiên kết thúc!");

    // Revoke staffTok1 explicitly, then RESTART Hub completely
    const revRes = await reqJson(`${info1.url}/api/v1/auth/revoke`, "POST", staffTok2, {
      room_id: "ROOM-DEMO-01",
      jti: staffJti1
    });
    assert.equal(revRes.status, 200);
    await hub1.stop();

    // Restart Hub on the SAME storageDir
    const hub2 = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir,
      realAuthEnabled: true,
      datasetKind: "synthetic"
    });
    const info2 = await hub2.start();
    try {
      // Revoked staff token MUST STILL be rejected (401) after Hub restart!
      const afterRestartStaff = await reqJson(`${info2.url}/api/v1/rooms/ROOM-DEMO-01/state`, "GET", staffTok1);
      assert.equal(afterRestartStaff.status, 401, "Token GV đã thu hồi phải tiếp tục bị từ chối sau khi Hub khởi động lại!");

      // Old device token invalidated by re-enrollment MUST STILL be rejected (401) after Hub restart!
      const afterRestartDevOld = await reqJson(`${info2.url}/api/v1/rooms/ROOM-DEMO-01/devices/M01/heartbeat`, "POST", devTokOld, { heartbeat_seq: 2 });
      assert.equal(afterRestartDevOld.status, 401, "Token HS cũ trước khi ghép lại phải tiếp tục bị từ chối sau restart Hub!");

      // Latest device token MUST STILL work after Hub restart!
      const afterRestartDevNew = await reqJson(`${info2.url}/api/v1/rooms/ROOM-DEMO-01/devices/M01/heartbeat`, "POST", devTokNew, { heartbeat_seq: 2 });
      assert.equal(afterRestartDevNew.status, 200);
    } finally {
      await hub2.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M2-R3 (Lỗi D3): Khởi tạo GV (init-teacher.js) đọc được JSON có UTF-8 BOM PowerShell 5.1 và sinh TLS nội bộ không cần OpenSSL", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m2-r3-"));
    try {
      const cfgPath = path.join(tmpDir, "teacher-config.json");
      const dataDir = path.join(tmpDir, "data");
      // Prepend UTF-8 BOM (EF BB BF) exactly like Windows PowerShell 5.1 Set-Content -Encoding UTF8
      const bomJson = "\uFEFF" + JSON.stringify({
        role: "teacher-hub",
        room_id: "ROOM-DEMO-01",
        bind_host: "127.0.0.1",
        port: 4780,
        tls_enabled: true,
        real_auth_enabled: true,
        lan_opt_in_confirmed: false,
        real_os_failsafe_verified: false,
        control_adapter: "mock",
        data_dir: dataDir,
        dataset_kind: "synthetic"
      }, null, 2);
      fs.writeFileSync(cfgPath, bomJson, "utf8");

      const res = initTeacherFromConfig({
        configPath: cfgPath,
        username: "gv-bom-test",
        password: "BomPassword#2026",
        role: "admin"
      });
      assert.equal(res.user.username, "gv-bom-test");
      assert.equal(res.tls_generator, "node-native-ecdsa-p256");
      assert.equal(fs.existsSync(res.ca_cert_path), true);
      assert.equal(fs.existsSync(path.join(dataDir, "hub-data", "users.json")), true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M2-R4 (Lỗi D4): StudentAgent báo trung thực fail-safe chỉ nội bộ; Hub & VeyonCliAdapter giữ TẮT điều khiển OS thật (503 REAL_OS_CONTROL_GATED) khi chưa xác minh fail-safe OS Windows", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m2-r4-"));
    const realAdapterDefault = new VeyonCliAdapter({ dryRun: false }); // realOsFailsafeVerified defaults to FALSE!
    assert.equal(realAdapterDefault.describe().real_os_control, false);
    assert.equal(realAdapterDefault.describe().real_os_control_gated, true);
    assert.equal(realAdapterDefault.describe().real_os_failsafe_verified, false);

    const hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      adapter: realAdapterDefault,
      storageDir: path.join(tmpDir, "hub-data"),
      datasetKind: "synthetic"
    });
    const info = await hub.start();

    try {
      const health = await reqJson(`${info.url}/api/v1/health`, "GET");
      assert.equal(health.data.real_os_failsafe_verified, false);
      assert.equal(health.data.real_os_control_enabled, false);

      const login = await reqJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const tok = login.data.token;
      const enr = await reqJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", tok, { room_id: "ROOM-DEMO-01", device_id: "M01" });

      const ag = new StudentAgent({
        hubUrl: info.url,
        roomId: "ROOM-DEMO-01",
        deviceId: "M01",
        vaultDir: path.join(tmpDir, "vault-M01")
      });
      await ag.enroll(enr.data.enrollment_code);

      // StudentAgent fail-safe MUST honestly report in_memory_state_only (NEVER claim OS unlock!)
      ag.lockState = "locked_screen";
      ag.triggerLocalFailsafe("test_disconnect");
      const lastFs = ag.eventsLog[ag.eventsLog.length - 1];
      assert.equal(lastFs.failsafe_scope, "in_memory_state_only");
      assert.equal(lastFs.real_os_failsafe_applied, false);
      assert.equal(lastFs.real_os_failsafe_verified, false);
      assert.equal(ag.reportedStateSnapshot().failsafe_scope, "in_memory_state_only");

      // Restrictive real-OS actions MUST be blocked with 503 REAL_OS_CONTROL_GATED BEFORE invoking Veyon CLI!
      const lockRes = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", tok, {
        action: "lock",
        target_scope: { mode: "single", device_ids: ["M01"] }
      });
      assert.equal(lockRes.status, 503);
      assert.equal(lockRes.data.error_code, "REAL_OS_CONTROL_GATED");
      assert.equal(lockRes.data.real_os_control, false);

      const focusRes = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", tok, {
        action: "focus_on",
        target_scope: { mode: "single", device_ids: ["M01"] }
      });
      assert.equal(focusRes.status, 503);
      assert.equal(focusRes.data.error_code, "REAL_OS_CONTROL_GATED");

      const confirmShutdown = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/commands/confirm`, "POST", tok, {
        action: "power_shutdown",
        target_scope: { mode: "single", device_ids: ["M01"] }
      });
      assert.equal(confirmShutdown.status, 503);
      assert.equal(confirmShutdown.data.error_code, "REAL_OS_CONTROL_GATED");

      const shareRes = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/screenshare/start`, "POST", tok, {
        mode: "broadcast_teacher",
        target_scope: { mode: "single", device_ids: ["M01"] }
      });
      assert.equal(shareRes.status, 503);
      assert.equal(shareRes.data.error_code, "REAL_OS_CONTROL_GATED");

      // Direct adapter call also enforces the gate
      const directLock = await realAdapterDefault.executeAction({
        action: "lock",
        targets: [{ device_id: "M01", host: "127.0.0.1" }]
      });
      assert.equal(directLock.ok, false);
      assert.equal(directLock.error_code, "REAL_OS_CONTROL_GATED");

      // Safe release (unlock / screenshare stop) MUST NOT be blocked by the gate!
      const stopShareRes = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/screenshare/stop`, "POST", tok, {});
      assert.equal(stopShareRes.status, 200);

      ag.stop();
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe("D final M2 portable gate", () => {
  it("M2-D5: test runner cannot accept empty or inconsistent TAP summaries", () => {
    const { parseNodeTestSummary, isValidSummary } = require("../scripts/run-tests");
    const tap = "# tests 3\n# suites 1\n# pass 2\n# fail 0\n# cancelled 0\n# skipped 1\n# todo 0\n";
    assert.equal(isValidSummary(parseNodeTestSummary(tap)), true);
    assert.equal(isValidSummary(parseNodeTestSummary(tap.replace("# tests 3", "# tests 0"))), false);
    assert.equal(isValidSummary(parseNodeTestSummary(tap.replace("# skipped 1", "# skipped 0"))), false);
    assert.equal(isValidSummary(parseNodeTestSummary(tap.replace("# todo 0", ""))), false);
    assert.equal(isValidSummary(parseNodeTestSummary("ℹ tests 31\nℹ pass 31\n")), false);
  });

  it("M2-D6: only isolated synthetic loopback may assign a loopback endpoint", () => {
    const { AuthManager } = require("../src/server/auth");
    const { validateApprovedDeviceEndpointHost } = require("../src/common/network");
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tram-d-m2-endpoint-"));
    const storageDir = path.join(tmp, "hub-data");
    try {
      const roomId = "ROOM-DEMO-01", deviceId = "M01";
      const isolated = new AuthManager({ storageDir, hubBindHost: "127.0.0.1" });
      const issued = isolated.issueEnrollmentCode({ roomId, deviceId, endpointHost: "127.0.0.1" });
      const paired = isolated.registerDevice({ roomId, deviceId, enrollmentCode: issued.enrollment_code });
      assert.equal(paired.ok, true);
      assert.equal(isolated.authenticateBearer("Bearer " + paired.token).ok, true);
      const lanHost = "192.168.50.10";
      const lan = new AuthManager({ storageDir, hubBindHost: lanHost, allowedLanCidrs: ["192.168.50.0/24"] });
      assert.throws(() => lan.issueEnrollmentCode({ roomId, deviceId, endpointHost: "127.0.0.1" }),
        e => e.error_code === "LOOPBACK_ENDPOINT_FORBIDDEN");
      assert.throws(() => lan.issueEnrollmentCode({ roomId, deviceId, endpointHost: lanHost }),
        e => e.error_code === "ENDPOINT_IS_HUB_HOST");
      assert.equal(lan.authenticateBearer("Bearer " + paired.token).ok, false);
      assert.equal(validateApprovedDeviceEndpointHost("127.0.0.1", { hubBindHost: "127.0.0.1", allowLoopbackEndpoint: false }).ok, false);
      const tlsConfig = ensureInternalTlsMaterial({ tlsDir: path.join(tmp, "tls"), lanIps: [lanHost] });
      // Construct the LAN policy without starting a listener or touching any physical LAN device.
      const hub = new LanHubServer({ host: lanHost, port: 0, storageDir, tlsConfig,
        realAuthEnabled: true, lanOptInConfirmed: true, datasetKind: "synthetic" });
      assert.deepEqual(hub.resolveAdapterTargets(roomId, ["M01", "M02"]), []);
      const denied = hub.guardControlTargets({ room: hub.store.getRoom(roomId),
        targetScope: { mode: "single", device_ids: ["M01"] } });
      assert.equal(denied.error_code, "DEVICE_ENDPOINT_NOT_APPROVED");
      const valid = hub.auth.issueEnrollmentCode({ roomId, deviceId, endpointHost: "192.168.50.11" });
      const registered = hub.auth.registerDevice({ roomId, deviceId, enrollmentCode: valid.enrollment_code,
        remoteAddress: "192.168.50.11" });
      assert.equal(registered.ok, true);
      assert.deepEqual(hub.resolveAdapterTargets(roomId, ["M01", "M02"]), [{ device_id: "M01", host: "192.168.50.11" }]);
      assert.equal(hub.auth.authenticateBearer("Bearer " + paired.token).ok, false);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
