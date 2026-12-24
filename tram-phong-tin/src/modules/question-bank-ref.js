"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { sha256Hex } = require("../common/crypto");
const { stripUtf8Bom } = require("../common/network");
const { SYNTHETIC_BANK_V1 } = require("../data/synthetic-bank");

/**
 * Read-Only Question Bank Reference Adapter (M3):
 * - NEVER duplicates or writes to original banks (`002-ngan-hang-cau-hoi`, `A/M1/D1`).
 * - Verifies actual schema of `002-ngan-hang-cau-hoi/ngan-hang-cau-hoi.json` before integration.
 * - Normalizes `002`, external `A/M1/D1` JSON packs, and `synthetic:demo-v1` into a single
 *   versioned contract (`QuestionItemV1`).
 * - Strictly enforces `stripAnswerKeyForStudent()` so answer keys NEVER leak to student payloads.
 */

const REPO_ROOT = path.resolve(__dirname, "../../..");
const BANK_002_REL_PATH = "002-ngan-hang-cau-hoi/ngan-hang-cau-hoi.json";

const LEVEL_NORMALIZATION = new Map([
  ["nhan biet", "Nhận biết"],
  ["m1", "Nhận biết"],
  ["nb", "Nhận biết"],
  ["ket noi", "Kết nối"],
  ["m2", "Kết nối"],
  ["thong hieu", "Kết nối"],
  ["th", "Kết nối"],
  ["van dung", "Vận dụng"],
  ["m3", "Vận dụng"],
  ["vd", "Vận dụng"],
  ["a", "Bảng A"],
  ["a1", "Bảng A1"],
  ["d1", "Mức D1"]
]);

function normalizeTextKey(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .trim()
    .toLowerCase();
}

function normalizeLevel(rawLevel) {
  const key = normalizeTextKey(rawLevel);
  return LEVEL_NORMALIZATION.get(key) || String(rawLevel || "Nhận biết").trim();
}

/**
 * Deterministic PRNG (Mulberry32) seeded from a SHA-256 hex digest.
 * Ensures reproducible per-student exam variants & option shuffles.
 */
function createSeededRng(seedStr) {
  const hex = sha256Hex(String(seedStr));
  let a = parseInt(hex.slice(0, 8), 16) >>> 0;
  return function nextFloat() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng(arr, rng) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Validates the real schema of `002-ngan-hang-cau-hoi/ngan-hang-cau-hoi.json`.
 */
function validateBank002Schema(raw) {
  const errors = [];
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { valid: false, errors: ["Gốc dữ liệu 002 phải là đối tượng JSON."] };
  }
  if (typeof raw.phienBan !== "string" || !raw.phienBan.trim()) {
    errors.push("Thiếu trường phienBan.");
  }
  if (!Array.isArray(raw.cauHoi) || raw.cauHoi.length === 0) {
    errors.push("Thiếu mảng cauHoi hoặc mảng rỗng.");
  } else {
    const sampleCount = Math.min(raw.cauHoi.length, 50);
    for (let i = 0; i < sampleCount; i++) {
      const q = raw.cauHoi[i];
      if (!q || typeof q.id !== "string" || typeof q.cauHoi !== "string") {
        errors.push(`Câu hỏi chỉ số ${i} thiếu id hoặc cauHoi.`);
        break;
      }
      const qType = q.type || "mcq_single";
      if (qType === "mcq_single") {
        if (!Array.isArray(q.luaChon) || q.luaChon.length < 2) {
          errors.push(`Câu hỏi ${q.id} thiếu luaChon (>= 2 lựa chọn).`);
          break;
        }
        if (!Number.isInteger(q.dapAn) || q.dapAn < 0 || q.dapAn >= q.luaChon.length) {
          errors.push(`Câu hỏi ${q.id} có dapAn không hợp lệ (${q.dapAn}).`);
          break;
        }
      }
    }
  }
  return {
    valid: errors.length === 0,
    errors,
    version: raw.phienBan || null,
    total_count: Array.isArray(raw.cauHoi) ? raw.cauHoi.length : 0,
    updated_at: raw.capNhat || null
  };
}

/**
 * Normalizes a question from `002`, `A/M1/D1` external packs, or `synthetic` bank
 * into canonical QuestionItemV1.
 */
function normalizeQuestionItem(raw, sourceRef = "synthetic:demo-v1") {
  if (!raw || typeof raw !== "object") {
    throw new Error("Câu hỏi không hợp lệ.");
  }
  const id = String(raw.id || "").trim();
  const prompt = String(raw.cauHoi || raw.prompt || raw.stem || raw.question || "").trim();
  if (!id || !prompt) {
    throw new Error(`Câu hỏi thiếu id hoặc nội dung (${id || "unknown"}).`);
  }

  const options = Array.isArray(raw.luaChon)
    ? raw.luaChon.map((x) => String(x))
    : Array.isArray(raw.options)
      ? raw.options.map((x) => String(x))
      : Array.isArray(raw.choices)
        ? raw.choices.map((x) => String(x))
        : [];

  let type = String(raw.type || "").trim();
  const rawAns = raw.dapAn !== undefined ? raw.dapAn : (raw.answer_key !== undefined ? raw.answer_key : raw.correct_answer);
  if (!type) {
    if (typeof rawAns === "boolean") type = "true_false";
    else if (Array.isArray(rawAns) && rawAns.every((v) => Number.isInteger(v))) type = "mcq_multi";
    else if (Array.isArray(rawAns) && rawAns.every((v) => typeof v === "string")) type = "short_exact";
    else if (typeof rawAns === "string" && options.length === 0) type = "short_exact";
    else type = "mcq_single";
  }

  let answerKey;
  if (type === "mcq_single") {
    const idx = Number(rawAns);
    if (!Number.isInteger(idx) || idx < 0 || idx >= options.length) {
      throw new Error(`Câu hỏi mcq_single '${id}' có đáp án ngoài phạm vi lựa chọn.`);
    }
    answerKey = idx;
  } else if (type === "mcq_multi") {
    const arr = Array.isArray(rawAns) ? [...new Set(rawAns.map(Number))].sort((a, b) => a - b) : [];
    if (arr.length === 0 || arr.some((idx) => !Number.isInteger(idx) || idx < 0 || idx >= options.length)) {
      throw new Error(`Câu hỏi mcq_multi '${id}' có tập đáp án không hợp lệ.`);
    }
    answerKey = arr;
  } else if (type === "true_false") {
    if (typeof rawAns === "boolean") answerKey = rawAns;
    else if (rawAns === 0 || String(rawAns).toLowerCase() === "true") answerKey = true;
    else if (rawAns === 1 || String(rawAns).toLowerCase() === "false") answerKey = false;
    else throw new Error(`Câu hỏi true_false '${id}' có đáp án không hợp lệ.`);
  } else if (type === "short_exact") {
    const accepted = Array.isArray(rawAns) ? rawAns.map((x) => String(x).trim()).filter(Boolean) : [String(rawAns || "").trim()].filter(Boolean);
    if (accepted.length === 0) {
      throw new Error(`Câu hỏi short_exact '${id}' thiếu đáp án chuẩn.`);
    }
    answerKey = accepted;
  } else {
    throw new Error(`Loại câu hỏi '${type}' không được hỗ trợ chấm quy tắc.`);
  }

  return {
    id,
    source_ref: sourceRef,
    grade: Number.isInteger(Number(raw.lop || raw.grade)) ? Number(raw.lop || raw.grade) : null,
    topic: String(raw.chuDe || raw.topic || "").trim(),
    lesson: String(raw.bai || raw.lesson || "").trim(),
    requirement: String(raw.yeuCau || raw.requirement || "").trim(),
    level: normalizeLevel(raw.mucDo || raw.level || raw.tier || "Nhận biết"),
    type,
    prompt,
    options: type === "true_false" && options.length === 0 ? ["Đúng", "Sai"] : options,
    answer_key: answerKey,
    explanation: String(raw.giaiThich || raw.explanation || "").trim(),
    points: Number.isFinite(Number(raw.points)) && Number(raw.points) > 0 ? Number(raw.points) : 1,
    origin_source: String(raw.nguon || raw.origin_source || sourceRef).trim(),
    review_state: String(raw.trangThai || "Đã duyệt").trim()
  };
}

/**
 * Strictly strips answer_key and explanation before sending questions to any student.
 */
function stripAnswerKeyForStudent(question) {
  return {
    id: question.id,
    source_ref: question.source_ref,
    grade: question.grade,
    topic: question.topic,
    lesson: question.lesson,
    level: question.level,
    type: question.type,
    prompt: question.prompt,
    options: Array.isArray(question.options) ? [...question.options] : [],
    points: question.points
  };
}

/**
 * Inspects available read-only question bank references WITHOUT duplicating original banks.
 */
function inspectAvailableQuestionBanks({ repoRoot = REPO_ROOT } = {}) {
  const catalogs = [
    {
      source_ref: "synthetic:demo-v1",
      label: "Bộ câu hỏi mẫu tổng hợp (Synthetic M3 — dùng cho test & demo công khai)",
      dataset_kind: "synthetic",
      read_only: true,
      copied: false,
      available: true,
      schema_valid: true,
      version: SYNTHETIC_BANK_V1.phienBan,
      total_questions: SYNTHETIC_BANK_V1.cauHoi.length,
      grades: [...new Set(SYNTHETIC_BANK_V1.cauHoi.map((q) => q.lop))].sort(),
      levels: [...new Set(SYNTHETIC_BANK_V1.cauHoi.map((q) => q.mucDo))]
    }
  ];

  const path002 = path.resolve(repoRoot, BANK_002_REL_PATH);
  if (fs.existsSync(path002)) {
    try {
      const rawText = stripUtf8Bom(fs.readFileSync(path002, "utf8"));
      const parsed = JSON.parse(rawText);
      const check = validateBank002Schema(parsed);
      catalogs.push({
        source_ref: "repo:002-ngan-hang-cau-hoi",
        label: "Tham chiếu read-only Kho 002 — Ngân hàng câu hỏi Tin học 3–5 (KHÔNG sao chép)",
        dataset_kind: "production",
        read_only: true,
        copied: false,
        available: true,
        schema_valid: check.valid,
        schema_errors: check.errors,
        version: check.version,
        source_sha256: sha256Hex(rawText),
        total_questions: check.total_count,
        updated_at: check.updated_at,
        grades: [...new Set((parsed.cauHoi || []).map((q) => q.lop))].sort(),
        levels: [...new Set((parsed.cauHoi || []).map((q) => q.mucDo))]
      });
    } catch (err) {
      catalogs.push({
        source_ref: "repo:002-ngan-hang-cau-hoi",
        label: "Tham chiếu read-only Kho 002",
        dataset_kind: "production",
        read_only: true,
        copied: false,
        available: false,
        schema_valid: false,
        schema_errors: [err.message]
      });
    }
  }

  catalogs.push({
    source_ref: "ref:a-m1-d1",
    label: "Hợp đồng tham chiếu đề A / M1 / D1 (nạp gói JSON chuẩn read-only khi tổ chức thi/trò chơi)",
    dataset_kind: "configurable",
    read_only: true,
    copied: false,
    available: true,
    schema_valid: true,
    supported_types: ["mcq_single", "mcq_multi", "true_false", "short_exact"]
  });

  return catalogs;
}

/**
 * Loads and filters questions from a validated read-only reference.
 * Enforces dataset_kind separation unless caller explicitly opts in.
 */
function loadQuestionsFromReference({
  sourceRef = "synthetic:demo-v1",
  externalQuestions = null,
  filters = {},
  questionIds = null,
  count = null,
  seed = "default-seed",
  datasetKind = "synthetic",
  repoRoot = REPO_ROOT
} = {}) {
  let rawItems = [];
  let resolvedVersion = "1.0.0";
  let sourceDatasetKind = "synthetic";
  let sourceSha = null;

  if (sourceRef === "synthetic:demo-v1") {
    rawItems = SYNTHETIC_BANK_V1.cauHoi;
    resolvedVersion = SYNTHETIC_BANK_V1.phienBan;
    sourceDatasetKind = "synthetic";
    sourceSha = sha256Hex(JSON.stringify(SYNTHETIC_BANK_V1.cauHoi.map((q) => q.id)));
  } else if (sourceRef === "repo:002-ngan-hang-cau-hoi") {
    if (datasetKind === "synthetic" && !filters.allow_readonly_prod_ref_in_test) {
      throw Object.assign(
        new Error("Không trộn dữ liệu thật từ kho 002 vào phiên synthetic trừ khi đọc tham chiếu cấu trúc có tường minh."),
        { status: 403, error_code: "DATASET_KIND_ISOLATION" }
      );
    }
    const path002 = path.resolve(repoRoot, BANK_002_REL_PATH);
    if (!fs.existsSync(path002)) {
      throw Object.assign(new Error("Không tìm thấy tệp tham chiếu kho 002."), { status: 404, error_code: "BANK_NOT_FOUND" });
    }
    const rawText = stripUtf8Bom(fs.readFileSync(path002, "utf8"));
    const parsed = JSON.parse(rawText);
    const check = validateBank002Schema(parsed);
    if (!check.valid) {
      throw Object.assign(new Error(`Schema kho 002 không hợp lệ: ${check.errors.join("; ")}`), {
        status: 422,
        error_code: "INVALID_BANK_SCHEMA"
      });
    }
    rawItems = parsed.cauHoi;
    resolvedVersion = check.version;
    sourceDatasetKind = "production";
    sourceSha = sha256Hex(rawText);
  } else if (sourceRef.startsWith("ref:a-m1-d1") || sourceRef.startsWith("synthetic:inline")) {
    if (!Array.isArray(externalQuestions) || externalQuestions.length === 0) {
      throw Object.assign(new Error(`Nguồn '${sourceRef}' yêu cầu danh sách câu hỏi tham chiếu hợp lệ.`), {
        status: 400,
        error_code: "EMPTY_EXTERNAL_BANK"
      });
    }
    rawItems = externalQuestions;
    resolvedVersion = "external-pack-v1";
    sourceDatasetKind = sourceRef.startsWith("synthetic:") ? "synthetic" : datasetKind;
    sourceSha = sha256Hex(JSON.stringify(externalQuestions.map((q) => q && q.id)));
  } else {
    throw Object.assign(new Error(`Nguồn ngân hàng câu hỏi không được hỗ trợ: '${sourceRef}'.`), {
      status: 400,
      error_code: "UNSUPPORTED_BANK_REF"
    });
  }

  let normalized = rawItems.map((item) => normalizeQuestionItem(item, sourceRef));

  if (Array.isArray(questionIds) && questionIds.length > 0) {
    const byId = new Map(normalized.map((q) => [q.id, q]));
    const picked = [];
    for (const qid of questionIds) {
      const found = byId.get(qid);
      if (!found) {
        throw Object.assign(new Error(`Không tìm thấy mã câu hỏi '${qid}' trong nguồn '${sourceRef}'.`), {
          status: 404,
          error_code: "QUESTION_NOT_FOUND"
        });
      }
      picked.push(found);
    }
    normalized = picked;
  } else {
    if (filters.grade !== undefined && filters.grade !== null && filters.grade !== "") {
      const g = Number(filters.grade);
      normalized = normalized.filter((q) => q.grade === g);
    }
    if (filters.level) {
      const lvl = normalizeLevel(filters.level);
      normalized = normalized.filter((q) => q.level === lvl);
    }
    if (filters.type) {
      normalized = normalized.filter((q) => q.type === filters.type);
    }
    if (filters.topic) {
      const tKey = normalizeTextKey(filters.topic);
      normalized = normalized.filter((q) => normalizeTextKey(q.topic).includes(tKey));
    }
    if (filters.only_approved !== false) {
      normalized = normalized.filter((q) => !q.review_state || q.review_state === "Đã duyệt");
    }
    if (Number.isInteger(count) && count > 0 && count < normalized.length) {
      const rng = createSeededRng(seed);
      normalized = shuffleWithRng(normalized, rng).slice(0, count);
    }
  }

  if (normalized.length === 0) {
    throw Object.assign(new Error("Không có câu hỏi nào khớp điều kiện chọn đề/trò chơi."), {
      status: 400,
      error_code: "NO_MATCHING_QUESTIONS"
    });
  }

  return {
    source_ref: sourceRef,
    source_version: resolvedVersion,
    source_dataset_kind: sourceDatasetKind,
    source_sha256: sourceSha,
    read_only_reference: true,
    questions: normalized
  };
}

/**
 * Deterministic rule-based grader for a single normalized question.
 * ZERO AI auto-grading.
 */
function gradeSingleAnswer(question, studentAnswer) {
  const maxPoints = question.points || 1;
  if (studentAnswer === undefined || studentAnswer === null || studentAnswer === "") {
    return { correct: false, earned_points: 0, max_points: maxPoints, unanswered: true };
  }

  if (question.type === "mcq_single") {
    const chosen = Number(studentAnswer);
    const correct = Number.isInteger(chosen) && chosen === question.answer_key;
    return { correct, earned_points: correct ? maxPoints : 0, max_points: maxPoints, unanswered: false };
  }

  if (question.type === "mcq_multi") {
    const arr = Array.isArray(studentAnswer)
      ? [...new Set(studentAnswer.map(Number).filter(Number.isInteger))].sort((a, b) => a - b)
      : [];
    const expected = [...question.answer_key].sort((a, b) => a - b);
    const correct = arr.length === expected.length && arr.every((v, i) => v === expected[i]);
    return { correct, earned_points: correct ? maxPoints : 0, max_points: maxPoints, unanswered: arr.length === 0 };
  }

  if (question.type === "true_false") {
    let val = studentAnswer;
    if (val === 0 || String(val).toLowerCase() === "true") val = true;
    else if (val === 1 || String(val).toLowerCase() === "false") val = false;
    const correct = typeof val === "boolean" && val === question.answer_key;
    return { correct, earned_points: correct ? maxPoints : 0, max_points: maxPoints, unanswered: false };
  }

  if (question.type === "short_exact") {
    const normStudent = normalizeTextKey(studentAnswer);
    const correct = question.answer_key.some((acc) => normalizeTextKey(acc) === normStudent);
    return { correct, earned_points: correct ? maxPoints : 0, max_points: maxPoints, unanswered: normStudent === "" };
  }

  return { correct: false, earned_points: 0, max_points: maxPoints, unanswered: false };
}

module.exports = {
  REPO_ROOT,
  BANK_002_REL_PATH,
  normalizeLevel,
  normalizeTextKey,
  createSeededRng,
  shuffleWithRng,
  validateBank002Schema,
  normalizeQuestionItem,
  stripAnswerKeyForStudent,
  inspectAvailableQuestionBanks,
  loadQuestionsFromReference,
  gradeSingleAnswer
};
