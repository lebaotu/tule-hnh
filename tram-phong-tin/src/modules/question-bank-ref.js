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
 * Validates real A / M1 / D1 pack schemas read-only (ZERO copying, ZERO writes).
 * Supported source kinds:
 * - "A"  (Tin học trẻ Bảng A / tht-a): metadata (pack_kind/ungDung/version) + cauHoi/questions/problems
 * - "M1" (Ma trận Mức 1 / Nhận biết): metadata + cauHoi/questions with valid level/mucDo & answers
 * - "D1" (Bộ đề D1 / nhch002 / soan-de-tin): metadata (maDe/exam_code + lop/grade) + cauHoi/questions
 */
function validateAM1D1Schema(raw, expectedKind = null) {
  const errors = [];
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { valid: false, errors: ["Gốc tệp A/M1/D1 phải là đối tượng JSON."], detected_kind: null, total_count: 0 };
  }

  const rawKind = String(raw.pack_kind || raw.source_kind || raw.kind || "").trim().toUpperCase();
  const appTag = String(raw.ungDung || raw.app || "").trim().toLowerCase();
  let detectedKind = rawKind;
  if (!detectedKind) {
    if (appTag === "nhch002" || raw.maDe || raw.exam_code) detectedKind = "D1";
    else if (appTag === "tht-a" || raw.bang === "A" || raw.bang === "A1") detectedKind = "A";
    else if (raw.maTran || raw.matrix_level === "M1") detectedKind = "M1";
  }

  if (!["A", "M1", "D1"].includes(detectedKind)) {
    errors.push("Không nhận diện được loại nguồn hợp lệ (phải là A, M1 hoặc D1).");
  }
  if (expectedKind && detectedKind && String(expectedKind).toUpperCase() !== detectedKind) {
    errors.push(`Loại nguồn thực tế '${detectedKind}' không khớp loại yêu cầu '${String(expectedKind).toUpperCase()}'.`);
  }

  const version = String(raw.phienBan || raw.version || "").trim();
  if (!version) errors.push("Thiếu trường phiên bản (phienBan hoặc version).");

  if (detectedKind === "D1") {
    const examCode = String(raw.maDe || raw.exam_code || "").trim();
    if (!examCode) errors.push("Nguồn D1 (bộ đề) bắt buộc có maDe hoặc exam_code.");
  }

  const items = Array.isArray(raw.cauHoi)
    ? raw.cauHoi
    : Array.isArray(raw.questions)
      ? raw.questions
      : Array.isArray(raw.problems)
        ? raw.problems
        : null;

  if (!items || items.length === 0) {
    errors.push("Thiếu danh sách câu hỏi (cauHoi / questions / problems) hoặc danh sách rỗng.");
  } else {
    const seenIds = new Set();
    const checkCount = Math.min(items.length, 200);
    for (let i = 0; i < checkCount; i++) {
      const q = items[i];
      if (!q || typeof q !== "object") {
        errors.push(`Phần tử câu hỏi #${i} không phải đối tượng.`);
        break;
      }
      const qid = String(q.id || "").trim();
      if (!qid) {
        errors.push(`Phần tử câu hỏi #${i} thiếu mã id.`);
        break;
      }
      if (seenIds.has(qid)) {
        errors.push(`Trùng mã câu hỏi '${qid}' trong nguồn ${detectedKind || "A/M1/D1"}.`);
        break;
      }
      seenIds.add(qid);
      try {
        normalizeQuestionItem(q, `file:${detectedKind || "AM1D1"}`);
      } catch (err) {
        errors.push(`Câu hỏi '${qid}' sai hợp đồng: ${err.message}`);
        break;
      }
    }
  }

  const dsKind = raw.dataset_kind === "synthetic" ? "synthetic" : "production";

  return {
    valid: errors.length === 0,
    errors,
    detected_kind: detectedKind || null,
    version: version || null,
    exam_code: raw.maDe || raw.exam_code || null,
    dataset_kind: dsKind,
    total_count: items ? items.length : 0
  };
}

/**
 * Inspects a real A/M1/D1 JSON file on disk strictly READ-ONLY (no copy, no write).
 * Optionally constrains filePath inside `allowedRoot` to block path traversal.
 */
function inspectAM1D1SourceFile(filePath, { expectedKind = null, allowedRoot = null, includeParsed = false } = {}) {
  if (!filePath || typeof filePath !== "string") {
    return {
      ok: false,
      status: 400,
      error_code: "SOURCE_PATH_REQUIRED",
      error: "Cần cung cấp đường dẫn tệp nguồn A/M1/D1 thực tế."
    };
  }
  let absPath = path.resolve(filePath);
  if (allowedRoot) {
    const rootAbs = path.resolve(allowedRoot);
    const rel = path.relative(rootAbs, absPath);
    if (rel === ".." || rel.startsWith(".." + path.sep) || path.isAbsolute(rel)) {
      return {
        ok: false,
        status: 403,
        error_code: "PATH_OUTSIDE_ALLOWED_ROOT",
        error: "Chặn truy cập đường dẫn ngoài thư mục nguồn read-only được phép."
      };
    }
  }
  if (!fs.existsSync(absPath)) {
    return {
      ok: false,
      status: 404,
      error_code: "AM1D1_SOURCE_NOT_FOUND",
      error: `Không tìm thấy tệp nguồn A/M1/D1 tại '${path.basename(absPath)}'.`
    };
  }
  let rawText;
  let parsed;
  let fd;
  try {
    absPath = fs.realpathSync(absPath);
    if (allowedRoot) {
      const rootReal = fs.realpathSync(allowedRoot);
      const relReal = path.relative(rootReal, absPath);
      if (relReal === ".." || relReal.startsWith(".." + path.sep) || path.isAbsolute(relReal)) {
        return { ok: false, status: 403, error_code: "PATH_OUTSIDE_ALLOWED_ROOT", error: "Đường dẫn thực nằm ngoài thư mục nguồn được phép." };
      }
    }
    fd = fs.openSync(absPath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0) | (fs.constants.O_NONBLOCK || 0));
    const stat = fs.fstatSync(fd);
    if (!stat.isFile() || stat.size > 32 * 1024 * 1024) return { ok: false, status: 400, error_code: "NOT_A_FILE", error: "Nguồn phải là tệp JSON thông thường, tối đa 32 MB." };
    if (fs.realpathSync(absPath) !== absPath) return { ok: false, status: 403, error_code: "PATH_OUTSIDE_ALLOWED_ROOT" };
    rawText = stripUtf8Bom(fs.readFileSync(fd, "utf8"));
    parsed = JSON.parse(rawText);
  } catch (err) {
    return {
      ok: false,
      status: 422,
      error_code: "AM1D1_INVALID_JSON",
      error: "Không đọc được tệp JSON nguồn hợp lệ."
    };
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }

  const check = validateAM1D1Schema(parsed, expectedKind);
  const sha = sha256Hex(rawText);
  const rawItems = Array.isArray(parsed.cauHoi)
    ? parsed.cauHoi
    : Array.isArray(parsed.questions)
      ? parsed.questions
      : Array.isArray(parsed.problems)
        ? parsed.problems
        : [];

  return {
    ...(includeParsed ? { parsed } : {}),
    ok: check.valid,
    status: check.valid ? 200 : 422,
    error_code: check.valid ? null : "INVALID_AM1D1_SCHEMA",
    error: check.valid ? null : check.errors.join("; "),
    source_ref: `ref:a-m1-d1:${(check.detected_kind || expectedKind || "unknown").toLowerCase()}`,
    file_name: path.basename(absPath),
    read_only: true,
    copied: false,
    file_verified: check.valid,
    schema_valid: check.valid,
    schema_errors: check.errors,
    detected_kind: check.detected_kind,
    version: check.version,
    exam_code: check.exam_code,
    dataset_kind: check.dataset_kind,
    source_sha256: sha,
    total_questions: check.total_count,
    grades: [...new Set(rawItems.map((q) => Number(q && (q.lop || q.grade))).filter(Number.isInteger))].sort(),
    levels: [...new Set(rawItems.map((q) => normalizeLevel((q && (q.mucDo || q.level || q.tier)) || "Nhận biết")))]
  };
}

/**
 * Inspects available read-only question bank references WITHOUT duplicating original banks.
 * Honestly reports real on-disk verification status for 002 and A/M1/D1 sources.
 */
function inspectAvailableQuestionBanks({ repoRoot = REPO_ROOT, am1d1Sources = null, allowedRoot = null } = {}) {
  const catalogs = [
    {
      source_ref: "synthetic:demo-v1",
      label: "Bộ câu hỏi mẫu tổng hợp (Synthetic M3/M4 — dùng cho test & demo công khai)",
      dataset_kind: "synthetic",
      read_only: true,
      copied: false,
      available: true,
      file_verified: true,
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
        file_verified: true,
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
        file_verified: false,
        schema_valid: false,
        schema_errors: [err.message]
      });
    }
  }

  // Real read-only A/M1/D1 file sources (if explicitly mounted/configured; NEVER faked when absent)
  const configuredSources = Array.isArray(am1d1Sources) ? am1d1Sources : [];
  if (configuredSources.length > 0) {
    for (const src of configuredSources) {
      const filePath = typeof src === "string" ? src : src && src.filePath;
      const expectedKind = typeof src === "object" && src ? src.kind || null : null;
      const inspected = inspectAM1D1SourceFile(filePath, { expectedKind, allowedRoot });
      catalogs.push({
        source_ref: inspected.source_ref || `ref:a-m1-d1:${String(expectedKind || "file").toLowerCase()}`,
        label: `Tham chiếu read-only nguồn thực ${inspected.detected_kind || expectedKind || "A/M1/D1"} (${inspected.file_name || "file"})`,
        dataset_kind: inspected.dataset_kind || "production",
        read_only: true,
        copied: false,
        available: Boolean(inspected.ok),
        file_verified: Boolean(inspected.file_verified),
        status: inspected.ok ? "verified_readonly_file" : "schema_invalid_or_missing",
        schema_valid: Boolean(inspected.schema_valid),
        schema_errors: inspected.schema_errors || (inspected.error ? [inspected.error] : []),
        detected_kind: inspected.detected_kind || expectedKind,
        version: inspected.version || null,
        source_sha256: inspected.source_sha256 || null,
        total_questions: inspected.total_questions || 0,
        grades: inspected.grades || [],
        levels: inspected.levels || []
      });
    }
  } else {
    catalogs.push({
      source_ref: "ref:a-m1-d1",
      label: "Nguồn ngoài A / M1 / D1 (tule68/tht-a, baotu-ai/soan-de-tin — chưa gắn tệp thực trong repo tule-hnh)",
      dataset_kind: "production",
      read_only: true,
      copied: false,
      available: false,
      file_verified: false,
      status: "external_source_not_mounted",
      schema_valid: false,
      schema_errors: ["Chưa gắn đường dẫn tệp nguồn A/M1/D1 thực tế (chỉ kích hoạt sau khi kiểm schema read-only trên đĩa)."],
      supported_kinds: ["A", "M1", "D1"],
      supported_types: ["mcq_single", "mcq_multi", "true_false", "short_exact"]
    });
  }

  return catalogs;
}

/**
 * Loads and filters questions from a validated read-only reference.
 * Enforces dataset_kind separation unless caller explicitly opts in.
 */
function loadQuestionsFromReference({
  sourceRef = "synthetic:demo-v1",
  externalQuestions = null,
  sourceFilePath = null,
  expectedKind = null,
  allowedRoot = null,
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
  } else if (sourceRef.startsWith("ref:a-m1-d1") && sourceFilePath) {
    const inspected = inspectAM1D1SourceFile(sourceFilePath, { expectedKind, allowedRoot, includeParsed: true });
    if (!inspected.ok) {
      throw Object.assign(new Error(inspected.error || "Schema tệp A/M1/D1 không hợp lệ."), {
        status: inspected.status || 422,
        error_code: inspected.error_code || "INVALID_AM1D1_SCHEMA"
      });
    }
    if (inspected.dataset_kind === "production" && datasetKind === "synthetic" && !filters.allow_readonly_prod_ref_in_test) {
      throw Object.assign(
        new Error("Không trộn dữ liệu thật từ tệp A/M1/D1 vào phiên synthetic."),
        { status: 403, error_code: "DATASET_KIND_ISOLATION" }
      );
    }
    const parsed = inspected.parsed;
    rawItems = Array.isArray(parsed.cauHoi)
      ? parsed.cauHoi
      : Array.isArray(parsed.questions)
        ? parsed.questions
        : parsed.problems;
    resolvedVersion = inspected.version;
    sourceDatasetKind = inspected.dataset_kind;
    sourceSha = inspected.source_sha256;
  } else if (sourceRef.startsWith("ref:a-m1-d1") || sourceRef.startsWith("synthetic:inline")) {
    if (!Array.isArray(externalQuestions) || externalQuestions.length === 0) {
      throw Object.assign(new Error(`Nguồn '${sourceRef}' yêu cầu tệp nguồn thực (sourceFilePath) hoặc danh sách câu hỏi hợp lệ.`), {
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
  validateAM1D1Schema,
  inspectAM1D1SourceFile,
  normalizeQuestionItem,
  stripAnswerKeyForStudent,
  inspectAvailableQuestionBanks,
  loadQuestionsFromReference,
  gradeSingleAnswer
};
