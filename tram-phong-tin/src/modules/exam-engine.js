"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomId, sha256Hex } = require("../common/crypto");
const { canonicalJson, createEnvelope } = require("../common/schema");
const { stripUtf8Bom } = require("../common/network");
const { writeFileDurableSync } = require("../server/store");
const {
  createSeededRng,
  shuffleWithRng,
  loadQuestionsFromReference,
  stripAnswerKeyForStudent,
  gradeSingleAnswer
} = require("./question-bank-ref");

/**
 * Module 05 — KIỂM TRA / THI LAN Engine (M3):
 * - Teacher creates room/session-scoped exam with read-only question bank reference,
 *   duration, grace window, target scope, shuffle rules, and join code (`exam_code`).
 * - Students join with matching exam_code & device token, receiving deterministic shuffled
 *   variant (`variant_code`), Hub-synchronized clock, and ZERO answer keys!
 * - Autosaves drafts durably on Hub (monotonic `draft_seq` prevents stale overwrites).
 * - Advisory-only tab-leave / focus-loss signals (`advisory_only: true`, `auto_penalized: false`);
 *   STRICTLY blocks surveillance payloads (keystroke, webcam, screenshot, audio).
 * - Durable, idempotent exam submission (`fsync` + atomic rename) with receipt_id & SHA-256;
 *   same `client_submission_id` + same answers -> deduplicated; different answers -> 409 CONFLICT.
 * - Rule-based deterministic grading (ZERO AI auto-grading) + Teacher review/approval + JSON/CSV export.
 */

const ALLOWED_ADVISORY_SIGNALS = new Set(["tab_hidden", "window_blur", "fullscreen_exit", "reconnect", "visibility_return"]);
const FORBIDDEN_SURVEILLANCE_TERMS = ["keystroke", "keylog", "webcam", "camera", "screenshot", "screen_capture", "microphone", "audio"];

function csvEscape(v) {
  const s = String(v === null || v === undefined ? "" : v);
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

class ExamEngine {
  constructor({ storageDir = null, datasetKind = "synthetic", schoolYear = "2026-2027" } = {}) {
    this.storageDir = storageDir ? path.resolve(storageDir) : null;
    this.datasetKind = datasetKind;
    this.schoolYear = schoolYear;
    this.exams = new Map(); // exam_id -> exam object
    this.exportSeq = 0;

    if (this.storageDir) {
      this.examsDir = path.join(this.storageDir, "exams");
      fs.mkdirSync(this.examsDir, { recursive: true });
      this._loadFromDisk();
    } else {
      this.examsDir = null;
    }
  }

  _examFile(examId) {
    return path.join(this.examsDir, `${examId}.json`);
  }

  _persistExam(exam) {
    if (!this.examsDir) return;
    const serializable = {
      ...exam,
      attempts: [...exam.attempts.entries()]
    };
    writeFileDurableSync(this._examFile(exam.exam_id), JSON.stringify(serializable, null, 2));
  }

  _loadFromDisk() {
    if (!this.examsDir || !fs.existsSync(this.examsDir)) return;
    for (const file of fs.readdirSync(this.examsDir)) {
      if (!file.endsWith(".json")) continue;
      try {
        const raw = JSON.parse(stripUtf8Bom(fs.readFileSync(path.join(this.examsDir, file), "utf8")));
        if (raw && raw.exam_id) {
          raw.attempts = new Map(Array.isArray(raw.attempts) ? raw.attempts : []);
          this.exams.set(raw.exam_id, raw);
        }
      } catch {
        // ignore unreadable corrupt temp
      }
    }
  }

  getExam(roomId, examId) {
    const ex = this.exams.get(examId);
    if (!ex || ex.room_id !== roomId) return null;
    return ex;
  }

  listExamsForRoom(roomId) {
    return [...this.exams.values()]
      .filter((e) => e.room_id === roomId)
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .map((e) => this.summarizeExamForTeacher(e));
  }

  computeClock(exam, nowMs = Date.now()) {
    const startedMs = Date.parse(exam.started_at);
    const endsMs = Date.parse(exam.ends_at);
    const graceEndsMs = Date.parse(exam.grace_ends_at);
    const remainingMs = Math.max(0, endsMs - nowMs);
    const graceRemainingMs = Math.max(0, graceEndsMs - nowMs);
    const timeExpired = nowMs >= endsMs;
    const graceExpired = nowMs > graceEndsMs;
    return {
      server_now: new Date(nowMs).toISOString(),
      server_now_ms: nowMs,
      started_at: exam.started_at,
      ends_at: exam.ends_at,
      grace_ends_at: exam.grace_ends_at,
      duration_sec: exam.duration_sec,
      grace_sec: exam.grace_sec,
      remaining_ms: exam.status === "closed" ? 0 : remainingMs,
      grace_remaining_ms: exam.status === "closed" ? 0 : graceRemainingMs,
      time_expired: exam.status === "closed" ? true : timeExpired,
      grace_expired: exam.status === "closed" ? true : graceExpired,
      status: exam.status,
      elapsed_ms: Math.max(0, nowMs - startedMs)
    };
  }

  createExam({
    roomId,
    sessionId,
    createdBy,
    title = "Bài kiểm tra LAN",
    period = "GHKI",
    sourceRef = "synthetic:demo-v1",
    externalQuestions = null,
    questionIds = null,
    filters = {},
    questionCount = 8,
    durationSec = 900,
    graceSec = 30,
    examCode = null,
    shuffleQuestions = true,
    shuffleOptions = true,
    passPercent = 50,
    targetDeviceIds = []
  }) {
    if (!Array.isArray(targetDeviceIds) || targetDeviceIds.length === 0) {
      return { ok: false, status: 400, error_code: "NO_TARGETS", error: "Chưa chọn máy học sinh tham gia phiên thi." };
    }
    const dur = Math.max(1, Math.min(7200, Number(durationSec) || 900));
    const grace = Math.max(0, Math.min(300, Number(graceSec ?? 30)));
    const examId = randomId("exm");
    const code = String(examCode || `EXM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`).trim().toUpperCase();

    let loaded;
    try {
      loaded = loadQuestionsFromReference({
        sourceRef,
        externalQuestions,
        questionIds,
        filters,
        count: questionIds ? null : Number(questionCount) || 8,
        seed: `${examId}:${roomId}:${sessionId}`,
        datasetKind: this.datasetKind
      });
    } catch (err) {
      return {
        ok: false,
        status: err.status || 400,
        error_code: err.error_code || "BANK_LOAD_FAILED",
        error: err.message
      };
    }

    const nowMs = Date.now();
    const exam = {
      schema: "tram-phong-tin-exam-v1",
      exam_id: examId,
      room_id: roomId,
      session_id: sessionId,
      title: String(title || "Bài kiểm tra LAN").slice(0, 120),
      period: String(period || "GHKI").toUpperCase(),
      exam_code: code,
      created_by: createdBy,
      created_at: new Date(nowMs).toISOString(),
      started_at: new Date(nowMs).toISOString(),
      ends_at: new Date(nowMs + dur * 1000).toISOString(),
      grace_ends_at: new Date(nowMs + (dur + grace) * 1000).toISOString(),
      duration_sec: dur,
      grace_sec: grace,
      status: "active",
      closed_at: null,
      dataset_kind: this.datasetKind,
      source_ref: loaded.source_ref,
      source_version: loaded.source_version,
      source_sha256: loaded.source_sha256,
      read_only_bank_reference: true,
      shuffle_questions: Boolean(shuffleQuestions),
      shuffle_options: Boolean(shuffleOptions),
      pass_percent: Number(passPercent) || 50,
      target_device_ids: [...new Set(targetDeviceIds)],
      questions: loaded.questions,
      max_score: loaded.questions.reduce((acc, q) => acc + (q.points || 1), 0),
      privacy_policy: {
        tab_leave_advisory_only: true,
        auto_penalize_on_tab_leave: false,
        keystroke_logging: false,
        webcam_recording: false,
        ai_auto_grading: false
      },
      attempts: new Map() // device_id -> attempt
    };

    this.exams.set(examId, exam);
    this._persistExam(exam);
    return { ok: true, status: 201, exam };
  }

  _buildStudentVariant(exam, deviceId) {
    const rng = createSeededRng(`${exam.exam_id}:${deviceId}:variant`);
    const orderedQs = exam.shuffle_questions ? shuffleWithRng(exam.questions, rng) : [...exam.questions];
    const variantCode = `MD-${sha256Hex(`${exam.exam_id}:${deviceId}`).slice(0, 6).toUpperCase()}`;

    const studentQuestions = [];
    const optionMaps = {}; // question_id -> array mapping studentIdx -> canonicalIdx

    for (const q of orderedQs) {
      const sanitized = stripAnswerKeyForStudent(q);
      if (exam.shuffle_options && (q.type === "mcq_single" || q.type === "mcq_multi") && sanitized.options.length > 1) {
        const indices = sanitized.options.map((_, i) => i);
        const perm = shuffleWithRng(indices, rng);
        sanitized.options = perm.map((origIdx) => q.options[origIdx]);
        optionMaps[q.id] = perm;
      } else {
        optionMaps[q.id] = sanitized.options.map((_, i) => i);
      }
      studentQuestions.push(sanitized);
    }

    return { variantCode, studentQuestions, optionMaps };
  }

  joinExam({ roomId, examId, deviceId, studentAlias = null, examCode = "" }) {
    const exam = this.getExam(roomId, examId);
    if (!exam) return { ok: false, status: 404, error_code: "EXAM_NOT_FOUND", error: "Không tìm thấy phiên kiểm tra." };
    if (!exam.target_device_ids.includes(deviceId)) {
      return { ok: false, status: 403, error_code: "EXAM_DEVICE_OUT_OF_SCOPE", error: `Máy ${deviceId} không thuộc phạm vi phiên kiểm tra này.` };
    }
    const providedCode = String(examCode || "").trim().toUpperCase();
    if (providedCode !== exam.exam_code) {
      return { ok: false, status: 403, error_code: "INVALID_EXAM_CODE", error: "Mã vào phòng thi (exam_code) không chính xác." };
    }

    let attempt = exam.attempts.get(deviceId);
    const clock = this.computeClock(exam);

    if (!attempt) {
      if (exam.status !== "active" || clock.time_expired) {
        return { ok: false, status: 409, error_code: "EXAM_NOT_ACCEPTING_NEW_JOIN", error: "Phiên thi đã hết giờ hoặc đã đóng." };
      }
      const { variantCode, studentQuestions, optionMaps } = this._buildStudentVariant(exam, deviceId);
      attempt = {
        attempt_id: randomId("att"),
        exam_id: exam.exam_id,
        room_id: roomId,
        session_id: exam.session_id,
        device_id: deviceId,
        student_alias: studentAlias || `HS-${deviceId}`,
        variant_code: variantCode,
        joined_at: clock.server_now,
        reconnect_count: 0,
        option_maps: optionMaps,
        student_questions: studentQuestions,
        draft_seq: 0,
        draft_answers: {},
        draft_saved_at: null,
        advisory_signals: [],
        status: "in_progress", // in_progress | submitted | auto_finalized_on_timeout
        submitted_at: null,
        client_submission_id: null,
        answers_sha256: null,
        submitted_answers: null,
        timing_status: null,
        receipt: null,
        grading: null,
        review: {
          review_status: "not_submitted", // not_submitted | pending_teacher_review | approved | needs_followup
          reviewed_by: null,
          reviewed_at: null,
          manual_adjustment: 0,
          final_score: null,
          teacher_note: ""
        }
      };
      exam.attempts.set(deviceId, attempt);
      this._persistExam(exam);
    } else {
      attempt.reconnect_count += 1;
      this._persistExam(exam);
    }

    return {
      ok: true,
      status: 200,
      paper: {
        attempt_id: attempt.attempt_id,
        exam_id: exam.exam_id,
        room_id: exam.room_id,
        session_id: exam.session_id,
        title: exam.title,
        variant_code: attempt.variant_code,
        device_id: deviceId,
        status: attempt.status,
        reconnect_count: attempt.reconnect_count,
        clock,
        questions: attempt.student_questions, // STRICTLY sanitized, ZERO answer_key!
        draft_seq: attempt.draft_seq,
        draft_answers: { ...attempt.draft_answers },
        receipt: attempt.receipt,
        privacy_policy: exam.privacy_policy
      }
    };
  }

  saveDraft({ roomId, examId, deviceId, answers = {}, draftSeq = null, savedLocallyAt = null }) {
    const exam = this.getExam(roomId, examId);
    if (!exam) return { ok: false, status: 404, error_code: "EXAM_NOT_FOUND", error: "Không tìm thấy phiên kiểm tra." };
    const attempt = exam.attempts.get(deviceId);
    if (!attempt) return { ok: false, status: 403, error_code: "EXAM_NOT_JOINED", error: "Máy chưa tham gia phiên kiểm tra này." };
    if (attempt.status !== "in_progress") {
      return { ok: false, status: 409, error_code: "EXAM_ALREADY_FINALIZED", error: "Bài thi đã nộp/chốt, không thể lưu nháp thêm." };
    }
    const clock = this.computeClock(exam);
    if (exam.status !== "active" || clock.time_expired) {
      return { ok: false, status: 409, error_code: "EXAM_TIME_EXPIRED", error: "Đã hết giờ làm bài; không thể ghi đè bản nháp đã lưu trên Hub." };
    }

    const incomingSeq = draftSeq;
    if (!Number.isSafeInteger(incomingSeq) || incomingSeq < 1) {
      return { ok: false, status: 400, error_code: "INVALID_DRAFT_SEQ", error: "draft_seq phải là số nguyên dương." };
    }
    const nextAnswers = answers && typeof answers === "object" && !Array.isArray(answers) ? { ...answers } : {};
    if (incomingSeq === attempt.draft_seq) {
      if (canonicalJson(nextAnswers) !== canonicalJson(attempt.draft_answers)) {
        return { ok: false, status: 409, error_code: "EXAM_DRAFT_SEQ_CONFLICT", error: "Bản nháp cùng số thứ tự nhưng khác nội dung; không ghi đè." };
      }
      return { ok: true, status: 200, deduplicated: true, draft_seq: attempt.draft_seq, clock };
    }
    if (incomingSeq < attempt.draft_seq) {
      return {
        ok: true,
        status: 200,
        stale_draft_ignored: true,
        draft_seq: attempt.draft_seq,
        clock
      };
    }

    attempt.draft_seq = incomingSeq;
    attempt.draft_answers = nextAnswers;
    attempt.draft_saved_at = clock.server_now;
    attempt.draft_client_timestamp = savedLocallyAt || null;
    this._persistExam(exam);

    return {
      ok: true,
      status: 200,
      stale_draft_ignored: false,
      draft_seq: attempt.draft_seq,
      saved_count: Object.keys(attempt.draft_answers).length,
      clock
    };
  }

  recordAdvisorySignal({ roomId, examId, deviceId, signalType, detail = "" }) {
    const exam = this.getExam(roomId, examId);
    if (!exam) return { ok: false, status: 404, error_code: "EXAM_NOT_FOUND", error: "Không tìm thấy phiên kiểm tra." };
    const attempt = exam.attempts.get(deviceId);
    if (!attempt) return { ok: false, status: 403, error_code: "EXAM_NOT_JOINED", error: "Máy chưa tham gia phiên kiểm tra này." };

    const rawType = String(signalType || "").trim().toLowerCase();
    const rawDetail = String(detail || "");
    const combinedLower = `${rawType} ${rawDetail.toLowerCase()}`;
    if (FORBIDDEN_SURVEILLANCE_TERMS.some((term) => combinedLower.includes(term))) {
      return {
        ok: false,
        status: 400,
        error_code: "PRIVACY_VIOLATION_BLOCKED",
        error: "Tuyệt đối cấm thu thập bàn phím, webcam, âm thanh hoặc chụp màn hình âm thầm."
      };
    }
    if (!ALLOWED_ADVISORY_SIGNALS.has(rawType)) {
      return {
        ok: false,
        status: 400,
        error_code: "UNSUPPORTED_SIGNAL_TYPE",
        error: `Loại tín hiệu tham khảo không hợp lệ: '${rawType}'.`
      };
    }

    const sig = {
      signal_id: randomId("sig"),
      device_id: deviceId,
      signal_type: rawType,
      detail: rawDetail.slice(0, 160),
      recorded_at: new Date().toISOString(),
      advisory_only: true,
      auto_penalized: false,
      auto_cheating_verdict: false,
      policy_note: "Chỉ là tín hiệu tham khảo cho giáo viên xem xét, KHÔNG mặc định gian lận."
    };
    attempt.advisory_signals.push(sig);
    this._persistExam(exam);

    return {
      ok: true,
      status: 201,
      signal: sig,
      total_advisory_signals: attempt.advisory_signals.length
    };
  }

  _mapStudentAnswersToCanonical(exam, attempt, rawAnswers) {
    const canonical = {};
    const safeAnswers = rawAnswers && typeof rawAnswers === "object" ? rawAnswers : {};
    for (const q of exam.questions) {
      const val = safeAnswers[q.id];
      if (val === undefined || val === null || val === "") continue;
      const optMap = attempt.option_maps && attempt.option_maps[q.id];
      if (q.type === "mcq_single" && Array.isArray(optMap)) {
        const idx = Number(val);
        canonical[q.id] = Number.isInteger(idx) && idx >= 0 && idx < optMap.length ? optMap[idx] : val;
      } else if (q.type === "mcq_multi" && Array.isArray(optMap) && Array.isArray(val)) {
        canonical[q.id] = val
          .map((idx) => (Number.isInteger(Number(idx)) && optMap[Number(idx)] !== undefined ? optMap[Number(idx)] : idx))
          .sort((a, b) => a - b);
      } else {
        canonical[q.id] = val;
      }
    }
    return canonical;
  }

  _gradeAttemptDeterministic(exam, attempt, canonicalAnswers) {
    let earned = 0;
    let correctCount = 0;
    let answeredCount = 0;
    const perQuestion = [];
    const byLevel = {};

    for (const q of exam.questions) {
      const ans = canonicalAnswers[q.id];
      const res = gradeSingleAnswer(q, ans);
      earned += res.earned_points;
      if (res.correct) correctCount += 1;
      if (!res.unanswered) answeredCount += 1;

      if (!byLevel[q.level]) byLevel[q.level] = { total: 0, correct: 0 };
      byLevel[q.level].total += 1;
      if (res.correct) byLevel[q.level].correct += 1;

      perQuestion.push({
        question_id: q.id,
        type: q.type,
        level: q.level,
        student_answer_canonical: ans === undefined ? null : ans,
        correct: res.correct,
        unanswered: res.unanswered,
        earned_points: res.earned_points,
        max_points: res.max_points
      });
    }

    const maxScore = exam.max_score || exam.questions.length;
    const percent = maxScore > 0 ? Math.round((earned / maxScore) * 1000) / 10 : 0;
    const score10 = maxScore > 0 ? Math.round((earned / maxScore) * 100) / 10 : 0;

    return {
      grading_method: "deterministic_rule_based",
      ai_auto_graded: false,
      auto_score: Math.round(earned * 100) / 100,
      max_score: maxScore,
      score_scale_10: score10,
      percent,
      passed_rule_threshold: percent >= exam.pass_percent,
      correct_count: correctCount,
      answered_count: answeredCount,
      total_questions: exam.questions.length,
      by_level: byLevel,
      per_question: perQuestion
    };
  }

  submitExam({
    roomId,
    examId,
    deviceId,
    clientSubmissionId,
    answers = {},
    savedLocallyAt = null,
    offlineRetryCount = 0,
    allowNewSubmission = true
  }) {
    const exam = this.getExam(roomId, examId);
    if (!exam) return { ok: false, status: 404, error_code: "EXAM_NOT_FOUND", error: "Không tìm thấy phiên kiểm tra." };
    const attempt = exam.attempts.get(deviceId);
    if (!attempt) return { ok: false, status: 403, error_code: "EXAM_NOT_JOINED", error: "Máy chưa tham gia phiên kiểm tra này." };
    if (!clientSubmissionId || typeof clientSubmissionId !== "string") {
      return { ok: false, status: 400, error_code: "MISSING_SUBMISSION_ID", error: "Thiếu client_submission_id để chống trùng lặp." };
    }

    const canonicalAnswers = this._mapStudentAnswersToCanonical(exam, attempt, answers);
    const answersSha = sha256Hex(canonicalJson(canonicalAnswers));

    // Idempotent retry check (works even if exam was closed after initial submission!)
    if (attempt.client_submission_id && attempt.client_submission_id === clientSubmissionId) {
      if (attempt.answers_sha256 !== answersSha) {
        return {
          ok: false,
          status: 409,
          error_code: "EXAM_SUBMISSION_CONFLICT",
          error: "Xung đột nộp bài thi: trùng client_submission_id nhưng nội dung bài làm khác."
        };
      }
      return {
        ok: true,
        status: 200,
        receipt: {
          ...attempt.receipt,
          deduplicated: true
        }
      };
    }

    if (!allowNewSubmission) {
      return { ok: false, status: 409, error_code: "M3_SESSION_INACTIVE", error: "Tiết học đã kết thúc; chỉ có thể tra biên nhận nộp trước đó." };
    }
    if (attempt.status !== "in_progress") {
      return {
        ok: false,
        status: 409,
        error_code: "EXAM_ALREADY_SUBMITTED",
        error: "Học sinh đã nộp bài hoặc bài thi đã được chốt trước đó."
      };
    }

    const nowMs = Date.now();
    const clock = this.computeClock(exam, nowMs);
    if (exam.status !== "active") {
      return { ok: false, status: 409, error_code: "EXAM_CLOSED", error: "Phiên thi đã đóng, không nhận bài nộp mới." };
    }

    let timingStatus = "on_time";
    if (clock.grace_expired) {
      return {
        ok: false, status: 409, error_code: "EXAM_DEADLINE_PASSED",
        error: "Đã quá thời gian nộp bài (vượt qua thời gian ân hạn)."
      };
    }
    if (clock.time_expired) {
      // Client time is advisory; only an immutable Hub-received draft is verifiable.
      const knownDraft = attempt.draft_saved_at && Date.parse(attempt.draft_saved_at) <= Date.parse(exam.ends_at)
        && sha256Hex(canonicalJson(this._mapStudentAnswersToCanonical(exam, attempt, attempt.draft_answers))) === answersSha;
      timingStatus = knownDraft ? "grace_verified_hub_draft" : "grace_unverified_teacher_review";
    }

    const grading = this._gradeAttemptDeterministic(exam, attempt, canonicalAnswers);
    const receiptId = randomId("exrcp");
    const receipt = {
      receipt_id: receiptId,
      exam_id: exam.exam_id,
      room_id: roomId,
      session_id: exam.session_id,
      device_id: deviceId,
      variant_code: attempt.variant_code,
      client_submission_id: clientSubmissionId,
      answers_sha256: answersSha,
      answered_count: grading.answered_count,
      total_questions: grading.total_questions,
      timing_status: timingStatus,
      saved_locally_at: savedLocallyAt || clock.server_now,
      received_at: clock.server_now,
      offline_retry_count: Number(offlineRetryCount) || 0,
      durable: Boolean(this.examsDir),
      deduplicated: false,
      review_status: "pending_teacher_review"
    };

    attempt.status = "submitted";
    attempt.submitted_at = clock.server_now;
    attempt.client_submission_id = clientSubmissionId;
    attempt.answers_sha256 = answersSha;
    attempt.submitted_answers = canonicalAnswers;
    attempt.timing_status = timingStatus;
    attempt.receipt = receipt;
    attempt.grading = grading;
    attempt.review = {
      review_status: "pending_teacher_review",
      reviewed_by: null,
      reviewed_at: null,
      manual_adjustment: 0,
      final_score: grading.auto_score,
      teacher_note: ""
    };

    this._persistExam(exam);
    return { ok: true, status: 201, receipt };
  }

  closeExam({ roomId, examId, closedBy = "teacher", reason = "teacher_closed" }) {
    const exam = this.getExam(roomId, examId);
    if (!exam) return { ok: false, status: 404, error_code: "EXAM_NOT_FOUND", error: "Không tìm thấy phiên kiểm tra." };

    if (exam.status === "closed") return { ok: true, status: 200, exam: this.summarizeExamForTeacher(exam), auto_finalized_devices: [] };
    const nowIso = new Date().toISOString();
    exam.status = "closed";
    exam.closed_at = nowIso;
    exam.closed_by = closedBy;
    exam.close_reason = reason;

    const autoFinalizedDevices = [];
    for (const attempt of exam.attempts.values()) {
      if (attempt.status === "in_progress") {
        const canonicalAnswers = this._mapStudentAnswersToCanonical(exam, attempt, attempt.draft_answers || {});
        const answersSha = sha256Hex(canonicalJson(canonicalAnswers));
        const grading = this._gradeAttemptDeterministic(exam, attempt, canonicalAnswers);
        const receiptId = randomId("exrcp");
        const autoSubId = `auto-timeout-${attempt.device_id}-${exam.exam_id}`;
        attempt.status = "auto_finalized_on_timeout";
        attempt.submitted_at = nowIso;
        attempt.client_submission_id = autoSubId;
        attempt.answers_sha256 = answersSha;
        attempt.submitted_answers = canonicalAnswers;
        attempt.timing_status = "auto_finalized_on_timeout";
        attempt.receipt = {
          receipt_id: receiptId,
          exam_id: exam.exam_id,
          room_id: roomId,
          session_id: exam.session_id,
          device_id: attempt.device_id,
          variant_code: attempt.variant_code,
          client_submission_id: autoSubId,
          answers_sha256: answersSha,
          answered_count: grading.answered_count,
          total_questions: grading.total_questions,
          timing_status: "auto_finalized_on_timeout",
          saved_locally_at: attempt.draft_saved_at || nowIso,
          received_at: nowIso,
          offline_retry_count: 0,
          durable: Boolean(this.examsDir),
          deduplicated: false,
          review_status: "pending_teacher_review"
        };
        attempt.grading = grading;
        attempt.review = {
          review_status: "pending_teacher_review",
          reviewed_by: null,
          reviewed_at: null,
          manual_adjustment: 0,
          final_score: grading.auto_score,
          teacher_note: "Tự động chốt từ bản nháp gần nhất khi kết thúc/hết giờ phiên thi."
        };
        autoFinalizedDevices.push(attempt.device_id);
      }
    }

    this._persistExam(exam);
    return {
      ok: true,
      status: 200,
      exam: this.summarizeExamForTeacher(exam),
      auto_finalized_devices: autoFinalizedDevices
    };
  }

  reviewAttempt({ roomId, examId, deviceId, reviewedBy, reviewStatus = "approved", manualAdjustment = 0, teacherNote = "" }) {
    const exam = this.getExam(roomId, examId);
    if (!exam) return { ok: false, status: 404, error_code: "EXAM_NOT_FOUND", error: "Không tìm thấy phiên kiểm tra." };
    const attempt = exam.attempts.get(deviceId);
    if (!attempt || !attempt.grading) {
      return { ok: false, status: 404, error_code: "ATTEMPT_NOT_SUBMITTED", error: "Chưa có bài nộp để duyệt cho thiết bị này." };
    }
    if (!["approved", "needs_followup", "pending_teacher_review"].includes(reviewStatus)) {
      return { ok: false, status: 400, error_code: "INVALID_REVIEW_STATUS", error: "Trạng thái duyệt không hợp lệ." };
    }

    const adj = Number(manualAdjustment) || 0;
    const rawFinal = attempt.grading.auto_score + adj;
    const clampedFinal = Math.max(0, Math.min(exam.max_score, Math.round(rawFinal * 100) / 100));

    attempt.review = {
      review_status: reviewStatus,
      reviewed_by: reviewedBy,
      reviewed_at: new Date().toISOString(),
      manual_adjustment: adj,
      final_score: clampedFinal,
      teacher_note: String(teacherNote || "").slice(0, 300)
    };
    if (attempt.receipt) {
      attempt.receipt.review_status = reviewStatus;
    }

    this._persistExam(exam);
    return {
      ok: true,
      status: 200,
      device_id: deviceId,
      grading: attempt.grading,
      review: attempt.review,
      advisory_signals: attempt.advisory_signals
    };
  }

  summarizeExamForTeacher(exam) {
    const clock = this.computeClock(exam);
    const attemptsList = [];
    let submittedCount = 0;
    let approvedCount = 0;
    let totalSignals = 0;

    for (const devId of exam.target_device_ids) {
      const a = exam.attempts.get(devId);
      if (!a) {
        attemptsList.push({
          device_id: devId,
          status: "not_joined",
          variant_code: null,
          draft_answered_count: 0,
          advisory_signal_count: 0,
          auto_score: null,
          final_score: null,
          max_score: exam.max_score,
          review_status: "not_submitted",
          receipt_id: null
        });
      } else {
        if (a.status === "submitted" || a.status === "auto_finalized_on_timeout") submittedCount += 1;
        if (a.review && a.review.review_status === "approved") approvedCount += 1;
        totalSignals += a.advisory_signals.length;
        attemptsList.push({
          device_id: devId,
          student_alias: a.student_alias,
          attempt_id: a.attempt_id,
          status: a.status,
          variant_code: a.variant_code,
          joined_at: a.joined_at,
          reconnect_count: a.reconnect_count,
          draft_seq: a.draft_seq,
          draft_answered_count: Object.keys(a.draft_answers || {}).length,
          advisory_signal_count: a.advisory_signals.length,
          advisory_signals: a.advisory_signals,
          timing_status: a.timing_status,
          submitted_at: a.submitted_at,
          receipt_id: a.receipt ? a.receipt.receipt_id : null,
          answers_sha256: a.answers_sha256,
          auto_score: a.grading ? a.grading.auto_score : null,
          score_scale_10: a.grading ? a.grading.score_scale_10 : null,
          percent: a.grading ? a.grading.percent : null,
          final_score: a.review ? a.review.final_score : null,
          max_score: exam.max_score,
          review_status: a.review ? a.review.review_status : "not_submitted",
          teacher_note: a.review ? a.review.teacher_note : ""
        });
      }
    }

    return {
      exam_id: exam.exam_id,
      room_id: exam.room_id,
      session_id: exam.session_id,
      title: exam.title,
      period: exam.period,
      exam_code: exam.exam_code,
      status: exam.status,
      dataset_kind: exam.dataset_kind,
      source_ref: exam.source_ref,
      source_version: exam.source_version,
      read_only_bank_reference: exam.read_only_bank_reference,
      question_count: exam.questions.length,
      max_score: exam.max_score,
      clock,
      privacy_policy: exam.privacy_policy,
      summary: {
        target_count: exam.target_device_ids.length,
        joined_count: exam.attempts.size,
        submitted_count: submittedCount,
        approved_count: approvedCount,
        total_advisory_signals: totalSignals
      },
      attempts: attemptsList
    };
  }

  exportExamResults({ roomId, examId, format = "json", exportedBy = "teacher" }) {
    const exam = this.getExam(roomId, examId);
    if (!exam) return { ok: false, status: 404, error_code: "EXAM_NOT_FOUND", error: "Không tìm thấy phiên kiểm tra." };

    const view = this.summarizeExamForTeacher(exam);
    if (format === "csv") {
      const headers = [
        "exam_id",
        "room_id",
        "session_id",
        "dataset_kind",
        "device_id",
        "student_alias",
        "variant_code",
        "status",
        "timing_status",
        "auto_score",
        "final_score",
        "max_score",
        "score_scale_10",
        "advisory_signal_count",
        "review_status",
        "receipt_id",
        "submitted_at",
        "teacher_note"
      ];
      const rows = [headers.join(",")];
      for (const a of view.attempts) {
        rows.push(
          [
            exam.exam_id,
            exam.room_id,
            exam.session_id,
            exam.dataset_kind,
            a.device_id,
            a.student_alias || "",
            a.variant_code || "",
            a.status,
            a.timing_status || "",
            a.auto_score ?? "",
            a.final_score ?? "",
            a.max_score,
            a.score_scale_10 ?? "",
            a.advisory_signal_count,
            a.review_status,
            a.receipt_id || "",
            a.submitted_at || "",
            a.teacher_note || ""
          ]
            .map(csvEscape)
            .join(",")
        );
      }
      return { ok: true, status: 200, contentType: "text/csv; charset=utf-8", body: rows.join("\n") + "\n" };
    }

    this.exportSeq += 1;
    const envelope = createEnvelope({
      productCode: "tram-phong-tin",
      component: "bridge-exporter",
      roomId: exam.room_id,
      deviceId: "HUB",
      sessionId: exam.session_id,
      schoolYear: this.schoolYear,
      datasetKind: this.datasetKind,
      seq: this.exportSeq,
      payload: {
        packet_type: "exam_results_export_v1",
        exported_by: exportedBy,
        exam_id: exam.exam_id,
        title: exam.title,
        period: exam.period,
        source_bank_ref: exam.source_ref,
        source_bank_version: exam.source_version,
        source_bank_sha256: exam.source_sha256,
        read_only_bank_reference: true,
        grading_method: "deterministic_rule_based",
        ai_auto_graded: false,
        privacy_policy: exam.privacy_policy,
        summary: view.summary,
        results: view.attempts
      }
    });
    return { ok: true, status: 200, contentType: "application/json; charset=utf-8", envelope };
  }
}

module.exports = { ExamEngine, ALLOWED_ADVISORY_SIGNALS };
