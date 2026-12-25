"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const https = require("node:https");
const os = require("node:os");
const path = require("node:path");

const { LanHubServer } = require("../src/server/lan-hub");
const { ensureInternalTlsMaterial } = require("../src/common/tls");
const { sha256Hex } = require("../src/common/crypto");
const {
  inspectAvailableQuestionBanks,
  inspectAM1D1SourceFile,
  loadQuestionsFromReference
} = require("../src/modules/question-bank-ref");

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

test("M4S-01: Kiểm schema nguồn A/M1/D1 thực tế read-only từ tệp trên đĩa (không sao chép, chặn path traversal & schema lỗi, báo trung thực khi chưa gắn)", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tpt-m4s-01-"));
  let hub = null;
  try {
    // 1. When no external A/M1/D1 files are mounted, catalog honestly reports external_source_not_mounted
    const defaultCatalogs = inspectAvailableQuestionBanks();
    const unmounted = defaultCatalogs.find((c) => c.source_ref === "ref:a-m1-d1");
    assert.ok(unmounted);
    assert.equal(unmounted.available, false);
    assert.equal(unmounted.file_verified, false);
    assert.equal(unmounted.status, "external_source_not_mounted");

    // 2. Create real read-only A, M1, D1 fixture files on disk (100% synthetic items)
    const srcDir = path.join(tmpDir, "am1d1-readonly");
    fs.mkdirSync(srcDir, { recursive: true });
    const fileA = path.join(srcDir, "pack-A.json");
    const fileM1 = path.join(srcDir, "pack-M1.json");
    const fileD1 = path.join(srcDir, "pack-D1.json");
    const fileBad = path.join(srcDir, "pack-D1-bad.json");
    const outsideFile = path.join(tmpDir, "outside.json");

    const packA = {
      pack_kind: "A",
      ungDung: "tht-a",
      phienBan: "1.0.0-sim",
      dataset_kind: "synthetic",
      problems: [
        { id: "SYN-THT-A-01", cauHoi: "[MẪU A] Biểu thức 2 * (3 + 4) bằng bao nhiêu?", luaChon: ["10", "14", "16", "12"], dapAn: 1, lop: 5, mucDo: "A1" }
      ]
    };
    const packM1 = {
      pack_kind: "M1",
      phienBan: "1.0.0-sim",
      dataset_kind: "synthetic",
      maTran: { M1: 1 },
      cauHoi: [
        { id: "SYN-M1-01", cauHoi: "[MẪU M1] Bàn phím là thiết bị nhập thông tin?", type: "true_false", dapAn: true, lop: 3, mucDo: "M1" }
      ]
    };
    const packD1Prod = {
      ungDung: "nhch002",
      phienBan: "1.0",
      maDe: "TIN4-CKI-D1-SIM",
      dataset_kind: "production",
      cauHoi: [
        { id: "SYN-D1-01", cauHoi: "[MẪU D1] Phím tắt Ctrl+S dùng để làm gì?", luaChon: ["Lưu tệp", "In tệp", "Mở tệp", "Đóng tệp"], dapAn: 0, lop: 4, mucDo: "Nhận biết" }
      ]
    };
    const packBadD1 = {
      pack_kind: "D1",
      phienBan: "1.0",
      // Missing maDe & out-of-range answer
      cauHoi: [{ id: "BAD-01", cauHoi: "Câu lỗi", luaChon: ["A", "B"], dapAn: 5 }]
    };

    fs.writeFileSync(fileA, JSON.stringify(packA, null, 2));
    fs.writeFileSync(fileM1, JSON.stringify(packM1, null, 2));
    fs.writeFileSync(fileD1, JSON.stringify(packD1Prod, null, 2));
    fs.writeFileSync(fileBad, JSON.stringify(packBadD1, null, 2));
    fs.writeFileSync(outsideFile, JSON.stringify(packA, null, 2));

    const shaBeforeA = sha256Hex(fs.readFileSync(fileA, "utf8"));

    // 3. Direct read-only file inspections pass for A, M1, D1 and reject bad D1 & path traversal
    const chkA = inspectAM1D1SourceFile(fileA, { expectedKind: "A", allowedRoot: srcDir });
    assert.equal(chkA.ok, true);
    assert.equal(chkA.detected_kind, "A");
    assert.equal(chkA.read_only, true);
    assert.equal(chkA.copied, false);
    assert.equal(chkA.source_sha256, shaBeforeA);

    const chkM1 = inspectAM1D1SourceFile(fileM1, { expectedKind: "M1", allowedRoot: srcDir });
    assert.equal(chkM1.ok, true);
    assert.equal(chkM1.detected_kind, "M1");

    const chkD1 = inspectAM1D1SourceFile(fileD1, { expectedKind: "D1", allowedRoot: srcDir });
    assert.equal(chkD1.ok, true);
    assert.equal(chkD1.detected_kind, "D1");
    assert.equal(chkD1.exam_code, "TIN4-CKI-D1-SIM");

    const chkBad = inspectAM1D1SourceFile(fileBad, { expectedKind: "D1", allowedRoot: srcDir });
    assert.equal(chkBad.ok, false);
    assert.equal(chkBad.error_code, "INVALID_AM1D1_SCHEMA");
    assert.ok(chkBad.schema_errors.length >= 2);

    const chkTraversal = inspectAM1D1SourceFile(outsideFile, { allowedRoot: srcDir });
    assert.equal(chkTraversal.ok, false);
    assert.equal(chkTraversal.status, 403);
    assert.equal(chkTraversal.error_code, "PATH_OUTSIDE_ALLOWED_ROOT");

    // 4. Dataset isolation blocks loading production D1 file into synthetic session
    assert.throws(
      () => loadQuestionsFromReference({ sourceRef: "ref:a-m1-d1:d1", sourceFilePath: fileD1, expectedKind: "D1", datasetKind: "synthetic" }),
      /Không trộn dữ liệu thật/
    );

    // 5. Loading synthetic A file read-only works & leaves source file byte-identical
    const loadedA = loadQuestionsFromReference({
      sourceRef: "ref:a-m1-d1:a",
      sourceFilePath: fileA,
      expectedKind: "A",
      allowedRoot: srcDir,
      datasetKind: "synthetic"
    });
    assert.equal(loadedA.read_only_reference, true);
    assert.equal(loadedA.questions.length, 1);
    assert.equal(loadedA.questions[0].level, "Bảng A1");
    assert.equal(sha256Hex(fs.readFileSync(fileA, "utf8")), shaBeforeA);

    // 6. Verify via HTTPS Hub API
    const setup = await createTlsHub(tmpDir, {
      am1d1Sources: [
        { kind: "A", filePath: fileA },
        { kind: "M1", filePath: fileM1 },
        { kind: "D1", filePath: fileD1 }
      ],
      am1d1AllowedRoot: srcDir
    });
    hub = setup.hub;
    const ca = setup.tlsConfig.caCertPem;
    hub.auth.upsertUser({ username: "gv.ref", password: "GvRef#Strong99", role: "teacher", allowedRooms: ["ROOM-DEMO-01"] });
    const login = await reqTls(hub.baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "gv.ref",
      password: "GvRef#Strong99",
      room_id: "ROOM-DEMO-01"
    });
    const token = login.data.token;

    const banksRes = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/question-banks", null, token);
    assert.equal(banksRes.status, 200);
    assert.ok(banksRes.data.banks.some((b) => b.source_ref === "ref:a-m1-d1:a" && b.file_verified === true));
    assert.ok(banksRes.data.banks.some((b) => b.source_ref === "ref:a-m1-d1:m1" && b.file_verified === true));
    assert.ok(banksRes.data.banks.some((b) => b.source_ref === "ref:a-m1-d1:d1" && b.file_verified === true));

    const apiTrav = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/question-banks/inspect-am1d1",
      { file_path: outsideFile },
      token
    );
    assert.equal(apiTrav.status, 403);
    assert.equal(apiTrav.data.error_code, "PATH_OUTSIDE_ALLOWED_ROOT");
  } finally {
    if (hub) await hub.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("M4S-02: Chính sách Internet tùy chọn mô phỏng theo tiết & Adapter Google Classroom/Drive/Cloud giả lập (không mở tường lửa OS, không mạng thật)", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tpt-m4s-02-"));
  let hub = null;
  try {
    const setup = await createTlsHub(tmpDir);
    hub = setup.hub;
    const ca = setup.tlsConfig.caCertPem;

    hub.auth.upsertUser({ username: "gv.net", password: "GvNet#Strong99", role: "teacher", allowedRooms: ["ROOM-DEMO-01"] });
    const login = await reqTls(hub.baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "gv.net",
      password: "GvNet#Strong99",
      room_id: "ROOM-DEMO-01"
    });
    const token = login.data.token;

    // Default policy is lan_only & offline-first
    const defPol = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/internet/policy", null, token);
    assert.equal(defPol.status, 200);
    assert.equal(defPol.data.focus_profile, "lan_only");
    assert.equal(defPol.data.real_os_firewall_executed, false);
    assert.equal(defPol.data.lan_core_independent, true);

    const evalOffline = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/internet/evaluate",
      { url: "https://hoclieu.example.edu.vn/bai-1" },
      token
    );
    assert.equal(evalOffline.data.allowed, false);
    assert.equal(evalOffline.data.reason_code, "LAN_ONLY_OFFLINE_CORE");

    // Enable allowlist_only simulated session policy
    const updPol = await reqTls(
      hub.baseUrl,
      ca,
      "PUT",
      "/api/v1/rooms/ROOM-DEMO-01/internet/policy",
      {
        internet_available: true,
        focus_profile: "allowlist_only",
        allowed_resources: [{ title: "Học liệu Tin học mẫu", url: "https://hoclieu.example.edu.vn/tin-4" }]
      },
      token
    );
    assert.equal(updPol.status, 200);
    assert.equal(updPol.data.simulated, true);
    assert.equal(updPol.data.real_os_firewall_executed, false);

    const evalOk = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/internet/evaluate",
      { url: "https://hoclieu.example.edu.vn/tin-4/bai-3" },
      token
    );
    assert.equal(evalOk.data.allowed, true);
    assert.equal(evalOk.data.reason_code, "ALLOWLIST_MATCHED");

    const evalBlocked = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/internet/evaluate",
      { url: "https://video-khong-phep.example.com/watch" },
      token
    );
    assert.equal(evalBlocked.data.allowed, false);
    assert.equal(evalBlocked.data.reason_code, "NOT_IN_SESSION_ALLOWLIST");

    // Simulated cloud connectors strictly report simulated=true, network_call_made=false, real_oauth_used=false
    const conns = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/internet/connectors", null, token);
    assert.equal(conns.status, 200);
    assert.equal(conns.data.simulated, true);
    assert.equal(conns.data.network_call_made, false);
    assert.ok(conns.data.connectors.some((c) => c.connector_id === "google_classroom_sim" && c.real_oauth_used === false));
    assert.ok(conns.data.connectors.some((c) => c.connector_id === "google_drive_sim" && c.network_call_made === false));
  } finally {
    if (hub) await hub.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("M4S-03: Hợp đồng Mạch Ngọc read-only (không phụ thuộc PR10), bảo toàn nghiêm ngặt điểm 0 / thiếu (null) / Miễn & chống trùng/xung đột idempotency", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tpt-m4s-03-"));
  let hub = null;
  try {
    const setup = await createTlsHub(tmpDir);
    hub = setup.hub;
    const ca = setup.tlsConfig.caCertPem;

    hub.auth.upsertUser({ username: "gv.mn", password: "GvMn#Strong99", role: "teacher", allowedRooms: ["ROOM-DEMO-01"] });
    const login = await reqTls(hub.baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "gv.mn",
      password: "GvMn#Strong99",
      room_id: "ROOM-DEMO-01"
    });
    const token = login.data.token;

    // 1. Inspect real mach-ngoc contract read-only
    const mnContract = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/contracts/mach-ngoc", null, token);
    assert.equal(mnContract.status, 200);
    assert.equal(mnContract.data.read_only, true);
    assert.equal(mnContract.data.modified_mach_ngoc, false);
    assert.equal(mnContract.data.depends_on_pr10, false);
    assert.equal(mnContract.data.schema_valid, true);
    assert.equal(mnContract.data.schema_name, "tule-bo-nao");

    // 2. Reject mixing production into synthetic Hub
    const badDs = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/sync/enqueue",
      {
        target: "mach_ngoc_sim",
        idempotency_key: "IDEM-MIX-01",
        school_year: "2026-2027",
        dataset_kind: "production",
        observations: [{ student_key: "SIM-01", assessment_id: "CKHKI-01", observed_at: "2026-12-24T08:00:00Z", score10: 8 }]
      },
      token
    );
    assert.equal(badDs.status, 403);
    assert.equal(badDs.data.error_code, "DATASET_KIND_ISOLATION");

    // 3. Enqueue package containing exact 0, missing (null), exempt (Miễn), and normal score
    const pkgPayload = {
      target: "mach_ngoc_sim",
      idempotency_key: "IDEM-SEMANTICS-01",
      school_year: "2026-2027",
      observations: [
        { student_key: "SIM-ZERO", assessment_id: "CKHKI-TIN4", observed_at: "2026-12-24T08:00:00Z", score10: 0 },
        { student_key: "SIM-MISSING", assessment_id: "CKHKI-TIN4", observed_at: "2026-12-24T08:00:00Z", score10: null },
        { student_key: "SIM-EXEMPT", assessment_id: "CKHKI-TIN4", observed_at: "2026-12-24T08:00:00Z", score10: "Miễn" },
        { student_key: "SIM-NORMAL", assessment_id: "CKHKI-TIN4", observed_at: "2026-12-24T08:00:00Z", score10: 8.5 }
      ]
    };
    const enq1 = await reqTls(hub.baseUrl, ca, "POST", "/api/v1/rooms/ROOM-DEMO-01/sync/enqueue", pkgPayload, token);
    assert.equal(enq1.status, 201);
    const item = enq1.data.item;
    assert.equal(item.summary.zero_scores, 1);
    assert.equal(item.summary.missing_scores, 1);
    assert.equal(item.summary.exempt_scores, 1);

    // Same idempotency_key + same content -> 200 deduplicated
    const enqDup = await reqTls(hub.baseUrl, ca, "POST", "/api/v1/rooms/ROOM-DEMO-01/sync/enqueue", pkgPayload, token);
    assert.equal(enqDup.status, 200);
    assert.equal(enqDup.data.deduplicated, true);

    // Same idempotency_key + DIFFERENT content -> 409 conflict
    const enqConflict = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/sync/enqueue",
      {
        ...pkgPayload,
        observations: [{ student_key: "SIM-ZERO", assessment_id: "CKHKI-TIN4", observed_at: "2026-12-24T08:00:00Z", score10: 5 }]
      },
      token
    );
    assert.equal(enqConflict.status, 409);
    assert.equal(enqConflict.data.error_code, "SYNC_IDEMPOTENCY_CONFLICT");

    // Preview -> Confirm -> Flush
    const prev = await reqTls(hub.baseUrl, ca, "POST", `/api/v1/rooms/ROOM-DEMO-01/sync/outbox/${item.item_id}/preview`, {}, token);
    assert.equal(prev.status, 200);
    assert.equal(prev.data.counts.will_insert, 4);
    assert.equal(prev.data.counts.preserved_zero_count, 1);
    assert.equal(prev.data.counts.preserved_missing_count, 1);
    assert.equal(prev.data.counts.preserved_exempt_count, 1);

    // Confirm with wrong checksum rejected
    const badConf = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      `/api/v1/rooms/ROOM-DEMO-01/sync/outbox/${item.item_id}/confirm`,
      { confirm: true, expected_checksum: "0".repeat(64) },
      token
    );
    assert.equal(badConf.status, 409);

    const okConf = await reqTls(
      hub.baseUrl,
      ca,
      "POST",
      `/api/v1/rooms/ROOM-DEMO-01/sync/outbox/${item.item_id}/confirm`,
      { confirm: true, expected_checksum: item.checksum_sha256, preview_token: prev.data.preview_token },
      token
    );
    assert.equal(okConf.status, 200);

    const flush = await reqTls(hub.baseUrl, ca, "POST", "/api/v1/rooms/ROOM-DEMO-01/sync/flush", { target: "mach_ngoc_sim" }, token);
    assert.equal(flush.status, 200);
    assert.equal(flush.data.flushed_count, 1);

    // Verify ledger preserves exact 0, missing=null (not 0), exempt=true (not 0)
    const ledger = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/sync/ledger?target=mach_ngoc_sim", null, token);
    const byStu = new Map(ledger.data.entries.map((e) => [e.student_key, e]));

    assert.equal(byStu.get("SIM-ZERO").status, "scored");
    assert.equal(byStu.get("SIM-ZERO").score10, 0);
    assert.equal(byStu.get("SIM-ZERO").exempt, false);

    assert.equal(byStu.get("SIM-MISSING").status, "missing");
    assert.equal(byStu.get("SIM-MISSING").score10, null);
    assert.equal(byStu.get("SIM-MISSING").exempt, false);

    assert.equal(byStu.get("SIM-EXEMPT").status, "exempt");
    assert.equal(byStu.get("SIM-EXEMPT").score10, null);
    assert.equal(byStu.get("SIM-EXEMPT").exempt, true);
    assert.equal(byStu.get("SIM-EXEMPT").level_code, "MIEN");
  } finally {
    if (hub) await hub.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("M4S-04: Chống ghi đè quan sát mới bằng bản cũ DÙ XUẤT LẠI gói mới (new exported_at + new idempotency_key) & giữ điểm thật khi thiếu ô điểm", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tpt-m4s-04-"));
  let hub = null;
  try {
    const setup = await createTlsHub(tmpDir);
    hub = setup.hub;
    const ca = setup.tlsConfig.caCertPem;

    hub.auth.upsertUser({ username: "gv.stale", password: "GvStale#99", role: "teacher", allowedRooms: ["ROOM-DEMO-01"] });
    const login = await reqTls(hub.baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "gv.stale",
      password: "GvStale#99",
      room_id: "ROOM-DEMO-01"
    });
    const token = login.data.token;

    async function enqueueConfirmFlush(body, confirmClearScores = false) {
      const enq = await reqTls(hub.baseUrl, ca, "POST", "/api/v1/rooms/ROOM-DEMO-01/sync/enqueue", body, token);
      assert.equal(enq.status, 201);
      const item = enq.data.item;
      const prev = await reqTls(
        hub.baseUrl,
        ca,
        "POST",
        `/api/v1/rooms/ROOM-DEMO-01/sync/outbox/${item.item_id}/preview`,
        { confirm_clear_scores: confirmClearScores },
        token
      );
      const conf = await reqTls(
        hub.baseUrl,
        ca,
        "POST",
        `/api/v1/rooms/ROOM-DEMO-01/sync/outbox/${item.item_id}/confirm`,
        { confirm: true, expected_checksum: item.checksum_sha256, preview_token: prev.data.preview_token, confirm_clear_scores: confirmClearScores },
        token
      );
      assert.equal(conf.status, 200);
      const fl = await reqTls(hub.baseUrl, ca, "POST", "/api/v1/rooms/ROOM-DEMO-01/sync/flush", { target: "mach_ngoc_sim" }, token);
      assert.equal(fl.status, 200);
      return { prev: prev.data, flush: fl.data.results[0] };
    }

    // Step 1: Sync newer observation (2026-12-24, score=9)
    await enqueueConfirmFlush({
      target: "mach_ngoc_sim",
      idempotency_key: "IDEM-NEW-OBS",
      school_year: "2026-2027",
      exported_at: "2026-12-24T09:05:00Z",
      observations: [
        { student_key: "SIM-HS-01", assessment_id: "CKHKI", observed_at: "2026-12-24T09:00:00Z", observation_revision: 2, score10: 9 }
      ]
    });

    // Step 2: RE-EXPORT an OLDER observation (observed_at=2026-12-20, score=6) with a NEWER exported_at (2026-12-25) & NEW idempotency_key!
    const staleRes = await enqueueConfirmFlush({
      target: "mach_ngoc_sim",
      idempotency_key: "IDEM-REEXPORT-STALE-PACKAGE",
      school_year: "2026-2027",
      exported_at: "2026-12-25T15:00:00Z",
      observations: [
        { student_key: "SIM-HS-01", assessment_id: "CKHKI", observed_at: "2026-12-20T08:00:00Z", observation_revision: 1, score10: 6 }
      ]
    });
    assert.equal(staleRes.prev.counts.will_skip_stale, 1);
    assert.equal(staleRes.flush.report.skipped_stale, 1);

    // Ledger MUST STILL hold score=9!
    let ledger = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/sync/ledger?target=mach_ngoc_sim", null, token);
    assert.equal(ledger.data.entries[0].score10, 9);

    // Step 3: Newer observation with missing score (null) without confirm_clear_scores preserves score=9 (Mạch Ngọc T22)
    const missingRes = await enqueueConfirmFlush({
      target: "mach_ngoc_sim",
      idempotency_key: "IDEM-MISSING-PRESERVE",
      school_year: "2026-2027",
      observations: [
        { student_key: "SIM-HS-01", assessment_id: "CKHKI", observed_at: "2026-12-25T10:00:00Z", observation_revision: 3, score10: null, level_code: "HTT" }
      ]
    });
    assert.equal(missingRes.flush.report.preserved_existing_score, 1);
    ledger = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/sync/ledger?target=mach_ngoc_sim", null, token);
    assert.equal(ledger.data.entries[0].score10, 9);
    assert.equal(ledger.data.entries[0].level_code, "HTT");

    // Step 4: Explicit newer Exempt ("Miễn") transitions cleanly to exempt (score10=null, exempt=true)
    await enqueueConfirmFlush({
      target: "mach_ngoc_sim",
      idempotency_key: "IDEM-EXEMPT-TRANSITION",
      school_year: "2026-2027",
      observations: [
        { student_key: "SIM-HS-01", assessment_id: "CKHKI", observed_at: "2026-12-26T10:00:00Z", observation_revision: 4, score10: "Miễn" }
      ]
    });
    ledger = await reqTls(hub.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/sync/ledger?target=mach_ngoc_sim", null, token);
    assert.equal(ledger.data.entries[0].status, "exempt");
    assert.equal(ledger.data.entries[0].score10, null);
    assert.equal(ledger.data.entries[0].exempt, true);
  } finally {
    if (hub) await hub.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("M4S-05: Hàng đợi đồng bộ offline chịu rớt mạng & khởi động lại Hub (Google Classroom mô phỏng offline -> restart -> online -> flush không trùng)", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tpt-m4s-05-"));
  let hub1 = null;
  let hub2 = null;
  try {
    const setup1 = await createTlsHub(tmpDir);
    hub1 = setup1.hub;
    const ca = setup1.tlsConfig.caCertPem;

    hub1.auth.upsertUser({ username: "gv.off", password: "GvOff#Strong99", role: "teacher", allowedRooms: ["ROOM-DEMO-01"] });
    const login1 = await reqTls(hub1.baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "gv.off",
      password: "GvOff#Strong99",
      room_id: "ROOM-DEMO-01"
    });
    const token1 = login1.data.token;

    // Ensure google_classroom_sim is offline (simulated)
    await reqTls(
      hub1.baseUrl,
      ca,
      "PATCH",
      "/api/v1/rooms/ROOM-DEMO-01/internet/connectors/google_classroom_sim",
      { mode: "offline" },
      token1
    );

    const enq = await reqTls(
      hub1.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/sync/enqueue",
      {
        target: "google_classroom_sim",
        idempotency_key: "IDEM-OFFLINE-GCLASS-01",
        school_year: "2026-2027",
        observations: [
          { student_key: "SIM-GC-01", assessment_id: "BAI-04", observed_at: "2026-12-24T10:00:00Z", score10: 10 },
          { student_key: "SIM-GC-02", assessment_id: "BAI-04", observed_at: "2026-12-24T10:00:00Z", score10: 0 }
        ]
      },
      token1
    );
    assert.equal(enq.status, 201);
    const item = enq.data.item;

    const previewOffline = await reqTls(hub1.baseUrl,ca,"POST",`/api/v1/rooms/ROOM-DEMO-01/sync/outbox/${item.item_id}/preview`,{},token1);
    assert.equal(previewOffline.status,200);
    await reqTls(
      hub1.baseUrl,
      ca,
      "POST",
      `/api/v1/rooms/ROOM-DEMO-01/sync/outbox/${item.item_id}/confirm`,
      { confirm: true, expected_checksum: item.checksum_sha256, preview_token: previewOffline.data.preview_token },
      token1
    );

    // Flush while offline -> retry_scheduled durably on disk!
    const flushOffline = await reqTls(
      hub1.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/sync/flush",
      { target: "google_classroom_sim" },
      token1
    );
    assert.equal(flushOffline.status, 200);
    assert.equal(flushOffline.data.flushed_count, 0);
    assert.equal(flushOffline.data.retry_scheduled_count, 1);
    assert.equal(flushOffline.data.results[0].error_code, "SIMULATED_OFFLINE");

    // Restart Hub completely
    await hub1.stop();
    hub1 = null;
    const setup2 = await createTlsHub(tmpDir);
    hub2 = setup2.hub;

    const login2 = await reqTls(hub2.baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "gv.off",
      password: "GvOff#Strong99",
      room_id: "ROOM-DEMO-01"
    });
    const token2 = login2.data.token;

    // Outbox item survived restart in retry_scheduled state
    const outboxAfter = await reqTls(hub2.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/sync/outbox", null, token2);
    assert.equal(outboxAfter.data.outbox.length, 1);
    assert.equal(outboxAfter.data.outbox[0].status, "retry_scheduled");
    assert.equal(outboxAfter.data.outbox[0].attempts, 1);

    // Bring simulated connector online -> flush succeeds cleanly
    await reqTls(
      hub2.baseUrl,
      ca,
      "PATCH",
      "/api/v1/rooms/ROOM-DEMO-01/internet/connectors/google_classroom_sim",
      { mode: "online" },
      token2
    );
    const flushOnline = await reqTls(
      hub2.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/sync/flush",
      { target: "google_classroom_sim", force_retry: true },
      token2
    );
    assert.equal(flushOnline.status, 200);
    assert.equal(flushOnline.data.flushed_count, 1);

    // Second flush is idempotent (0 duplicate syncs)
    const flushAgain = await reqTls(
      hub2.baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/sync/flush",
      { target: "google_classroom_sim" },
      token2
    );
    assert.equal(flushAgain.data.flushed_count, 0);

    const ledger = await reqTls(hub2.baseUrl, ca, "GET", "/api/v1/rooms/ROOM-DEMO-01/sync/ledger?target=google_classroom_sim", null, token2);
    assert.equal(ledger.data.entries.length, 2);
  } finally {
    if (hub1) await hub1.stop();
    if (hub2) await hub2.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
