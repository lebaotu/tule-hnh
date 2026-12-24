"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const https = require("node:https");
const os = require("node:os");
const path = require("node:path");

const { LanHubServer } = require("../src/server/lan-hub");
const { StudentAgent } = require("../src/agent/student-agent");
const { ensureInternalTlsMaterial } = require("../src/common/tls");
const { validateEnvelope } = require("../src/common/schema");
const { inspectAvailableQuestionBanks, loadQuestionsFromReference } = require("../src/modules/question-bank-ref");

function reqRaw(urlStr, { method = "GET", headers = {}, bodyBuffer = null, caPem = null } = {}) {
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
      opts.rejectUnauthorized = true;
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

describe("Trạm Điều Hành Phòng Tin — M3 Checkpoint 1: Module 05 KIỂM TRA / THI LAN (Portable, dữ liệu giả)", () => {
  it("M3E-01: Tham chiếu read-only kho 002 (xác minh schema thực, không sao chép) & chuẩn hóa gói đề A/M1/D1, chặn trộn synthetic/production", () => {
    const catalogs = inspectAvailableQuestionBanks();
    const syn = catalogs.find((c) => c.source_ref === "synthetic:demo-v1");
    assert.equal(Boolean(syn && syn.available && syn.schema_valid && syn.dataset_kind === "synthetic"), true);

    const bank002 = catalogs.find((c) => c.source_ref === "repo:002-ngan-hang-cau-hoi");
    assert.equal(Boolean(bank002), true, "Phải phát hiện kho tham chiếu read-only 002 trong repo");
    assert.equal(bank002.read_only, true);
    assert.equal(bank002.copied, false);
    assert.equal(bank002.schema_valid, true, `Schema 002 phải hợp lệ: ${(bank002.schema_errors || []).join("; ")}`);
    assert.equal(bank002.total_questions > 1000, true);

    // Blocking mixing production 002 into synthetic session without explicit flag
    assert.throws(
      () => loadQuestionsFromReference({ sourceRef: "repo:002-ngan-hang-cau-hoi", datasetKind: "synthetic" }),
      /Không trộn dữ liệu thật/
    );

    // Normalizing external A/M1/D1 format (synthetic sample pack)
    const am1d1Sample = [
      {
        id: "SYN-A1-01",
        stem: "[MẪU A1] Kết quả của phép cộng 2 + 3 là bao nhiêu?",
        options: ["4", "5", "6", "7"],
        correct_answer: 1,
        tier: "A1",
        grade: 5,
        points: 2
      },
      {
        id: "SYN-M1-02",
        question: "[MẪU M1] Phím Space dùng để tạo dấu cách?",
        type: "true_false",
        answer_key: true,
        level: "M1",
        points: 1
      }
    ];
    const loadedPack = loadQuestionsFromReference({
      sourceRef: "synthetic:inline-a-m1-d1",
      externalQuestions: am1d1Sample,
      datasetKind: "synthetic"
    });
    assert.equal(loadedPack.questions.length, 2);
    assert.equal(loadedPack.questions[0].level, "Bảng A1");
    assert.equal(loadedPack.questions[1].level, "Nhận biết");
    assert.equal(loadedPack.questions[1].type, "true_false");
  });

  it("M3E-02: Tạo phiên thi qua HTTPS TLS + Auth thật, kiểm tra phạm vi/mã vào thi, KHÔNG lộ đáp án tới HS, đồng hồ đồng bộ Hub & chặn ngoài quyền", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m3e-tls-"));
    const tlsConfig = ensureInternalTlsMaterial({ tlsDir: path.join(tmpDir, "tls"), roomId: "ROOM-DEMO-01" });
    const hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir: path.join(tmpDir, "hub-data"),
      tlsConfig,
      realAuthEnabled: true,
      datasetKind: "synthetic"
    });
    hub.auth.upsertUser({ username: "gv-thi1", password: "ExamPassword#2026", role: "teacher", allowedRooms: ["ROOM-DEMO-01"] });
    const info = await hub.start();

    try {
      const login = await reqJson(
        `${info.url}/api/v1/auth/login`,
        "POST",
        null,
        { username: "gv-thi1", password: "ExamPassword#2026", room_id: "ROOM-DEMO-01" },
        tlsConfig.caCertPem
      );
      assert.equal(login.status, 200);
      const tok = login.data.token;

      // Pair M01, M02, M03; revoke M03 before creating exam
      async function pair(devId) {
        const enr = await reqJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", tok, { room_id: "ROOM-DEMO-01", device_id: devId }, tlsConfig.caCertPem);
        const ag = new StudentAgent({
          hubUrl: info.url,
          roomId: "ROOM-DEMO-01",
          deviceId: devId,
          caCertPem: tlsConfig.caCertPem,
          vaultDir: path.join(tmpDir, `vault-${devId}`)
        });
        await ag.enroll(enr.data.enrollment_code);
        return ag;
      }

      const agM01 = await pair("M01");
      const agM09 = await pair("M09"); // TO-2 (outside TO-1)
      const agM03 = await pair("M03"); // TO-1 (will be revoked)
      await reqJson(`${info.url}/api/v1/auth/revoke`, "POST", tok, { room_id: "ROOM-DEMO-01", device_id: "M03" }, tlsConfig.caCertPem);

      // Student cannot create exam (403)
      const stuCreate = await agM01.apiCall("POST", "/api/v1/rooms/ROOM-DEMO-01/exams", { title: "Hack" });
      assert.equal(stuCreate.status, 403);

      // Explicitly targeting revoked M03 in single mode MUST be rejected (403 DEVICE_REVOKED)
      const revSingle = await reqJson(
        `${info.url}/api/v1/rooms/ROOM-DEMO-01/exams`,
        "POST",
        tok,
        {
          title: "Kiểm tra máy revoked",
          source_ref: "synthetic:demo-v1",
          question_count: 3,
          duration_sec: 300,
          target_scope: { mode: "single", device_ids: ["M03"] }
        },
        tlsConfig.caCertPem
      );
      assert.equal(revSingle.status, 403);
      assert.equal(revSingle.data.error_code, "DEVICE_REVOKED");

      // Teacher creates exam targeting group TO-1 (M01..M08): revoked M03 MUST be skipped!
      const created = await reqJson(
        `${info.url}/api/v1/rooms/ROOM-DEMO-01/exams`,
        "POST",
        tok,
        {
          title: "Kiểm tra Tin học Mẫu — M3",
          source_ref: "synthetic:demo-v1",
          question_count: 5,
          duration_sec: 300,
          exam_code: "TIN4A-2026",
          target_scope: { mode: "group", group_id: "TO-1" }
        },
        tlsConfig.caCertPem
      );
      assert.equal(created.status, 201);
      assert.deepEqual(created.data.skipped_revoked, ["M03"]);
      const examId = created.data.exam_id;

      // M09 (in TO-2, out of scope) -> 403
      const m09Join = await agM09.joinExam(examId, "TIN4A-2026");
      assert.equal(m09Join.status, 403);
      assert.equal(m09Join.data.error_code, "EXAM_DEVICE_OUT_OF_SCOPE");

      // M01 with wrong exam_code -> 403
      const badCode = await agM01.joinExam(examId, "SAI-MA");
      assert.equal(badCode.status, 403);
      assert.equal(badCode.data.error_code, "INVALID_EXAM_CODE");

      // M01 with valid exam_code -> 200, synchronized clock, ZERO answer key leaked!
      const okJoin = await agM01.joinExam(examId, "TIN4A-2026");
      assert.equal(okJoin.status, 200);
      assert.equal(okJoin.data.questions.length, 5);
      assert.equal(okJoin.data.clock.remaining_ms > 200_000, true);
      const rawPaperStr = JSON.stringify(okJoin.data);
      assert.equal(rawPaperStr.includes("answer_key"), false, "Tuyệt đối KHÔNG lộ answer_key tới máy học sinh!");
      assert.equal(rawPaperStr.includes("dapAn"), false);
      assert.equal(rawPaperStr.includes("explanation"), false);

      // Cross-room read denied (teacher only assigned to ROOM-DEMO-01)
      const crossRoom = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-02/exams`, "GET", tok, null, tlsConfig.caCertPem);
      assert.equal(crossRoom.status, 403);

      agM01.stop();
      agM09.stop();
      agM03.stop();
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M3E-03: Lưu nháp cục bộ khi rớt mạng -> restart StudentAgent -> reconnect đồng bộ -> nộp bài offline chống trùng + xung đột 409 + bền vững sau khởi động lại Hub", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m3e-persist-"));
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
    hub1.auth.upsertUser({ username: "gv-persist", password: "PersistPassword#2026", role: "admin" });
    const info1 = await hub1.start();

    const login1 = await reqJson(
      `${info1.url}/api/v1/auth/login`,
      "POST",
      null,
      { username: "gv-persist", password: "PersistPassword#2026", room_id: "ROOM-DEMO-01" },
      tlsConfig.caCertPem
    );
    const tok1 = login1.data.token;
    const enr = await reqJson(`${info1.url}/api/v1/auth/enrollment-code`, "POST", tok1, { room_id: "ROOM-DEMO-01", device_id: "M01" }, tlsConfig.caCertPem);

    const vaultM01 = path.join(tmpDir, "vault-M01");
    const ag1 = new StudentAgent({
      hubUrl: info1.url,
      roomId: "ROOM-DEMO-01",
      deviceId: "M01",
      caCertPem: tlsConfig.caCertPem,
      vaultDir: vaultM01
    });
    await ag1.enroll(enr.data.enrollment_code);

    const created = await reqJson(
      `${info1.url}/api/v1/rooms/ROOM-DEMO-01/exams`,
      "POST",
      tok1,
      {
        title: "Thi bền vững mất mạng",
        source_ref: "synthetic:demo-v1",
        question_ids: ["SYN-L3-001", "SYN-L3-002", "SYN-L3-003"],
        shuffle_questions: false,
        shuffle_options: false,
        duration_sec: 300,
        exam_code: "BEN-VUNG",
        target_scope: { mode: "single", device_ids: ["M01"] }
      },
      tlsConfig.caCertPem
    );
    const examId = created.data.exam_id;

    const joined = await ag1.joinExam(examId, "BEN-VUNG");
    assert.equal(joined.status, 200);

    // Go offline, save draft locally
    ag1.setNetworkOffline(true);
    const offlineDraft = await ag1.syncExamDraft(examId, { "SYN-L3-001": 0, "SYN-L3-002": 1 });
    assert.equal(offlineDraft.offline_saved, true);
    ag1.stop();

    // Restart StudentAgent from same vaultDir (NO re-enrollment needed!)
    const ag2 = new StudentAgent({
      hubUrl: info1.url,
      roomId: "ROOM-DEMO-01",
      deviceId: "M01",
      caCertPem: tlsConfig.caCertPem,
      vaultDir: vaultM01
    });
    assert.equal(ag2.loadPersistedCredentials(), true);
    const restoredLocal = ag2.loadLocalExamDraft(examId);
    assert.deepEqual(restoredLocal.answers, { "SYN-L3-001": 0, "SYN-L3-002": 1 });

    // Reconnect and sync draft + rejoin exam
    const syncRes = await ag2.syncExamDraft(examId);
    assert.equal(syncRes.ok, true);
    assert.equal(syncRes.data.saved_count, 2);

    const rejoinRes = await ag2.joinExam(examId, "BEN-VUNG");
    assert.equal(rejoinRes.status, 200);
    assert.equal(rejoinRes.data.reconnect_count, 1);
    assert.deepEqual(rejoinRes.data.draft_answers, { "SYN-L3-001": 0, "SYN-L3-002": 1 });

    // Submit while OFFLINE -> stays in exam-queue.json until Hub returns durable receipt
    ag2.setNetworkOffline(true);
    const finalAnswers = { "SYN-L3-001": 0, "SYN-L3-002": 1, "SYN-L3-003": 1 };
    const subId = "exsub-m01-idempotent";
    const offSub = await ag2.submitExamWork({ examId, answers: finalAnswers, clientSubmissionId: subId });
    assert.equal(offSub.flush.remaining, 1);
    assert.equal(ag2.readExamQueue().length, 1);

    // Reconnect -> heartbeat automatically flushes exam queue
    ag2.setNetworkOffline(false);
    await ag2.sendHeartbeat();
    assert.equal(ag2.readExamQueue().length, 0);
    const receipt = ag2.examReceipts.get(subId);
    assert.equal(Boolean(receipt && receipt.durable && receipt.receipt_id), true);

    // Duplicate retry with identical submission_id & answers -> 200 deduplicated=true
    const dupRetry = await ag2.apiCall("POST", `/api/v1/rooms/ROOM-DEMO-01/exams/${examId}/submit`, {
      client_submission_id: subId,
      answers: finalAnswers
    });
    assert.equal(dupRetry.status, 200);
    assert.equal(dupRetry.data.deduplicated, true);
    assert.equal(dupRetry.data.receipt_id, receipt.receipt_id);

    // Tampered retry with SAME client_submission_id but DIFFERENT answers -> 409 CONFLICT!
    const conflictRetry = await ag2.apiCall("POST", `/api/v1/rooms/ROOM-DEMO-01/exams/${examId}/submit`, {
      client_submission_id: subId,
      answers: { "SYN-L3-001": 3, "SYN-L3-002": 3, "SYN-L3-003": 3 }
    });
    assert.equal(conflictRetry.status, 409);
    assert.equal(conflictRetry.data.error_code, "EXAM_SUBMISSION_CONFLICT");

    // Brand-new submission attempt after already submitted -> 409 ALREADY_SUBMITTED!
    const secondAttempt = await ag2.apiCall("POST", `/api/v1/rooms/ROOM-DEMO-01/exams/${examId}/submit`, {
      client_submission_id: "exsub-m01-second",
      answers: finalAnswers
    });
    assert.equal(secondAttempt.status, 409);
    assert.equal(secondAttempt.data.error_code, "EXAM_ALREADY_SUBMITTED");

    ag2.stop();
    await hub1.stop();

    // Restart Hub completely on SAME storageDir -> exam, receipt, and score MUST persist!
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
        { username: "gv-persist", password: "PersistPassword#2026", room_id: "ROOM-DEMO-01" },
        tlsConfig.caCertPem
      );
      const exView = await reqJson(`${info2.url}/api/v1/rooms/ROOM-DEMO-01/exams/${examId}`, "GET", login2.data.token, null, tlsConfig.caCertPem);
      assert.equal(exView.status, 200);
      assert.equal(exView.data.summary.submitted_count, 1);
      const m01Row = exView.data.attempts.find((a) => a.device_id === "M01");
      assert.equal(m01Row.receipt_id, receipt.receipt_id);
      assert.equal(m01Row.auto_score, 3);
      assert.equal(m01Row.max_score, 3);
    } finally {
      await hub2.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M3E-04: Chấm quy tắc xác định đủ 4 dạng câu hỏi (mcq_single/mcq_multi/true_false/short_exact), GV duyệt & xuất kết quả JSON Envelope v1 + CSV", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m3e-grade-"));
    const hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir: path.join(tmpDir, "hub-data"),
      datasetKind: "synthetic"
    });
    const info = await hub.start();

    try {
      const login = await reqJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const tok = login.data.token;

      async function pair(devId) {
        const enr = await reqJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", tok, { room_id: "ROOM-DEMO-01", device_id: devId });
        const ag = new StudentAgent({ hubUrl: info.url, roomId: "ROOM-DEMO-01", deviceId: devId, vaultDir: path.join(tmpDir, `v-${devId}`) });
        await ag.enroll(enr.data.enrollment_code);
        return ag;
      }

      const agM01 = await pair("M01");
      const agM02 = await pair("M02");

      const created = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/exams`, "POST", tok, {
        title: "Kiểm tra đủ 4 dạng chấm quy tắc",
        period: "CKHKI",
        source_ref: "synthetic:demo-v1",
        question_ids: ["SYN-L3-001", "SYN-RULE-TF-001", "SYN-RULE-MULTI-001", "SYN-RULE-SHORT-001"],
        shuffle_questions: false,
        shuffle_options: false,
        duration_sec: 300,
        exam_code: "RULE-4D",
        target_scope: { mode: "single", device_ids: ["M01", "M02"] }
      });
      assert.equal(created.status, 201);
      const examId = created.data.exam_id;

      await agM01.joinExam(examId, "RULE-4D");
      await agM02.joinExam(examId, "RULE-4D");

      // M01 answers ALL 4 correctly (including uppercase whitespace short_exact "  SB3 ")
      await agM01.submitExamWork({
        examId,
        answers: {
          "SYN-L3-001": 0,
          "SYN-RULE-TF-001": true,
          "SYN-RULE-MULTI-001": [1, 0],
          "SYN-RULE-SHORT-001": "  SB3 "
        }
      });

      // M02 gets 1 right, 3 wrong
      await agM02.submitExamWork({
        examId,
        answers: {
          "SYN-L3-001": 2,
          "SYN-RULE-TF-001": true,
          "SYN-RULE-MULTI-001": [0],
          "SYN-RULE-SHORT-001": "docx"
        }
      });

      // Teacher reviews M01 (approved, 0 adj) and M02 (approved, +0.5 manual adjustment with note)
      const rev1 = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/exams/${examId}/review/M01`, "POST", tok, {
        review_status: "approved",
        teacher_note: "Làm bài chính xác cả 4 dạng."
      });
      assert.equal(rev1.status, 200);
      assert.equal(rev1.data.grading.grading_method, "deterministic_rule_based");
      assert.equal(rev1.data.grading.ai_auto_graded, false);
      assert.equal(rev1.data.grading.auto_score, 4);
      assert.equal(rev1.data.review.final_score, 4);

      const rev2 = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/exams/${examId}/review/M02`, "POST", tok, {
        review_status: "approved",
        manual_adjustment: 0.5,
        teacher_note: "Cộng 0.5 điểm khuyến khích trình bày."
      });
      assert.equal(rev2.status, 200);
      assert.equal(rev2.data.grading.auto_score, 1);
      assert.equal(rev2.data.review.final_score, 1.5);

      // Export JSON Envelope v1
      const expJson = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/exams/${examId}/export?format=json`, "GET", tok);
      assert.equal(expJson.status, 200);
      assert.equal(validateEnvelope(expJson.data).valid, true);
      assert.equal(expJson.data.dataset_kind, "synthetic");
      assert.equal(expJson.data.payload.ai_auto_graded, false);
      assert.equal(expJson.data.payload.results.length, 2);

      // Export CSV
      const expCsv = await reqRaw(`${info.url}/api/v1/rooms/ROOM-DEMO-01/exams/${examId}/export?format=csv`, {
        method: "GET",
        headers: { Authorization: `Bearer ${tok}` }
      });
      assert.equal(expCsv.status, 200);
      const csvText = expCsv.buffer.toString("utf8");
      assert.equal(csvText.includes("exam_id,room_id,session_id"), true);
      assert.equal(csvText.includes("M01"), true);
      assert.equal(csvText.includes("M02"), true);

      agM01.stop();
      agM02.stop();
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M3E-05: Tín hiệu rời trang chỉ tham khảo (KHÔNG tự phạt/kết luận gian lận) & chặn tuyệt đối keystroke/webcam/screenshot", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m3e-privacy-"));
    const hub = new LanHubServer({ host: "127.0.0.1", port: 0, storageDir: path.join(tmpDir, "hub-data"), datasetKind: "synthetic" });
    const info = await hub.start();

    try {
      const login = await reqJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const tok = login.data.token;
      const enr = await reqJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", tok, { room_id: "ROOM-DEMO-01", device_id: "M01" });
      const ag = new StudentAgent({ hubUrl: info.url, roomId: "ROOM-DEMO-01", deviceId: "M01", vaultDir: path.join(tmpDir, "v-M01") });
      await ag.enroll(enr.data.enrollment_code);

      const created = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/exams`, "POST", tok, {
        title: "Thi kiểm tra quyền riêng tư",
        source_ref: "synthetic:demo-v1",
        question_ids: ["SYN-L3-001"],
        shuffle_options: false,
        duration_sec: 300,
        exam_code: "PRIV-01",
        target_scope: { mode: "single", device_ids: ["M01"] }
      });
      const examId = created.data.exam_id;
      await ag.joinExam(examId, "PRIV-01");

      // Benign advisory signal allowed
      const sigOk = await ag.sendExamAdvisorySignal(examId, "tab_hidden", "HS tạm chuyển cửa sổ 3 giây");
      assert.equal(sigOk.status, 201);
      assert.equal(sigOk.data.signal.advisory_only, true);
      assert.equal(sigOk.data.signal.auto_penalized, false);
      assert.equal(sigOk.data.signal.auto_cheating_verdict, false);

      // Surveillance payloads MUST be blocked (400 PRIVACY_VIOLATION_BLOCKED)
      for (const bad of ["keystroke", "webcam_frame", "silent_screenshot", "microphone_audio"]) {
        const blocked = await ag.sendExamAdvisorySignal(examId, bad, "forbidden");
        assert.equal(blocked.status, 400);
        assert.equal(blocked.data.error_code, "PRIVACY_VIOLATION_BLOCKED");
      }

      // Student still gets full 1/1 score (no automatic penalty from tab_hidden!)
      await ag.submitExamWork({ examId, answers: { "SYN-L3-001": 0 } });
      const detail = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/exams/${examId}`, "GET", tok);
      const m01 = detail.data.attempts.find((a) => a.device_id === "M01");
      assert.equal(m01.auto_score, 1);
      assert.equal(m01.advisory_signal_count, 1);
      assert.equal(m01.review_status, "pending_teacher_review");

      ag.stop();
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M3E-06: Hết giờ (timeout) chặn vào thi mới, chặn nộp quá hạn sau ân hạn, và tự chốt bản nháp gần nhất khi đóng phiên thi", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m3e-timeout-"));
    const hub = new LanHubServer({ host: "127.0.0.1", port: 0, storageDir: path.join(tmpDir, "hub-data"), datasetKind: "synthetic" });
    const info = await hub.start();

    try {
      const login = await reqJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const tok = login.data.token;

      async function pair(devId) {
        const enr = await reqJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", tok, { room_id: "ROOM-DEMO-01", device_id: devId });
        const ag = new StudentAgent({ hubUrl: info.url, roomId: "ROOM-DEMO-01", deviceId: devId, vaultDir: path.join(tmpDir, `v-${devId}`) });
        await ag.enroll(enr.data.enrollment_code);
        return ag;
      }

      const agM01 = await pair("M01");
      const agM02 = await pair("M02");

      // 1-second exam with 0s grace to test real timeout cleanly & fast
      const created = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/exams`, "POST", tok, {
        title: "Thi kiểm tra timeout",
        source_ref: "synthetic:demo-v1",
        question_ids: ["SYN-L3-001", "SYN-L3-002"],
        shuffle_questions: false,
        shuffle_options: false,
        duration_sec: 1,
        grace_sec: 0,
        exam_code: "TIME-1S",
        target_scope: { mode: "single", device_ids: ["M01", "M02"] }
      });
      const examId = created.data.exam_id;

      // M01 joins and saves draft BEFORE timeout
      await agM01.joinExam(examId, "TIME-1S");
      await agM01.syncExamDraft(examId, { "SYN-L3-001": 0, "SYN-L3-002": 1 });

      // Wait for real Hub clock expiration (> 1150ms)
      await wait(1150);

      // Clock reports time_expired=true, remaining_ms=0
      const clk = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/exams/${examId}/clock`, "GET", tok);
      assert.equal(clk.data.time_expired, true);
      assert.equal(clk.data.remaining_ms, 0);

      // M02 tries to join AFTER timeout -> 409
      const lateJoin = await agM02.joinExam(examId, "TIME-1S");
      assert.equal(lateJoin.status, 409);

      // M01 tries fresh submission saved AFTER deadline -> 409 EXAM_DEADLINE_PASSED
      const lateSubmit = await agM01.apiCall("POST", `/api/v1/rooms/ROOM-DEMO-01/exams/${examId}/submit`, {
        client_submission_id: "late-sub",
        answers: { "SYN-L3-001": 0, "SYN-L3-002": 1 },
        saved_locally_at: new Date().toISOString()
      });
      assert.equal(lateSubmit.status, 409);
      assert.equal(lateSubmit.data.error_code, "EXAM_DEADLINE_PASSED");

      // Teacher closes exam -> M01's saved draft is auto-finalized durably so zero work is lost!
      const closed = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/exams/${examId}/close`, "POST", tok, { reason: "timeout_close" });
      assert.equal(closed.status, 200);
      assert.deepEqual(closed.data.auto_finalized_devices, ["M01"]);
      const m01Row = closed.data.exam.attempts.find((a) => a.device_id === "M01");
      assert.equal(m01Row.status, "auto_finalized_on_timeout");
      assert.equal(m01Row.auto_score, 2);
      assert.equal(Boolean(m01Row.receipt_id), true);

      agM01.stop();
      agM02.stop();
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
