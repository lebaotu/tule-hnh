"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomId, randomSecret, sha256Hex } = require("../common/crypto");
const { canonicalJson } = require("../common/schema");
const { stripUtf8Bom } = require("../common/network");
const { writeFileDurableSync } = require("./store-utils");

const REPO_ROOT = path.resolve(__dirname, "../../..");
const MACH_NGOC_CORE_REL_PATH = "mach-ngoc/assets/data-core.js";
const SCHOOL_YEAR_RE = /^(\d{4})-(\d{4})$/;
const ALLOWED_SYNC_TARGETS = new Set(["mach_ngoc_sim", "google_classroom_sim", "google_drive_sim", "cloud_sync_sim"]);

function validateSchoolYear(raw) {
  const s = String(raw || "").trim();
  const m = SCHOOL_YEAR_RE.exec(s);
  if (!m) return { valid: false, value: null };
  const y1 = Number(m[1]);
  const y2 = Number(m[2]);
  if (y2 !== y1 + 1 || y1 < 2000 || y1 > 2100) return { valid: false, value: null };
  return { valid: true, value: `${y1}-${y2}` };
}

function normalizeTextKey(v) {
  return String(v == null ? "" : v)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .trim()
    .toLowerCase();
}

/**
 * Strictly preserves 3 distinct semantics matching official Mạch Ngọc (`data-core.js`) & `003`:
 *   1. Genuine zero (`0` / `"0"`) -> status="scored", score10=0, score100=0, exempt=false
 *   2. Missing / empty (`null` / `undefined` / `""` / `"missing"` / `"trống"`) -> status="missing", score10=null, score100=null, exempt=false
 *   3. Exempt (`"MIEN"` / `"Miễn"` / `"exempt"` / exempt=true) -> status="exempt", score10=null, score100=null, exempt=true
 * NEVER coerces missing or exempt to 0, and NEVER drops genuine 0.
 */
function normalizeObservationScore(rawObs) {
  if (!rawObs || typeof rawObs !== "object") {
    return { ok: false, error: "Bản ghi quan sát không hợp lệ." };
  }
  const rawScore = rawObs.score10 !== undefined ? rawObs.score10 : rawObs.diem10 !== undefined ? rawObs.diem10 : rawObs.score;
  const rawStatus = normalizeTextKey(rawObs.status || rawObs.muc || "");
  const isExplicitExempt =
    rawObs.exempt === true ||
    rawObs.mien === true ||
    rawStatus === "mien" ||
    rawStatus === "exempt" ||
    (typeof rawScore === "string" && ["mien", "m", "exempt"].includes(normalizeTextKey(rawScore)));

  const numericInput = typeof rawScore === "number" || (typeof rawScore === "string" && rawScore.trim() !== "" && Number.isFinite(Number(rawScore.replace(",","."))));
  if ((isExplicitExempt || rawStatus === "missing") && numericInput) return {ok:false,error:"Mâu thuẫn trạng thái miễn/thiếu với điểm số."};
  if (rawScore !== null && rawScore !== undefined && !["number","string"].includes(typeof rawScore)) return {ok:false,error:"Kiểu điểm không hợp lệ."};
  if (isExplicitExempt) {
    return {
      ok: true,
      status: "exempt",
      score10: null,
      score100: null,
      exempt: true,
      level_code: "MIEN"
    };
  }

  if (
    rawScore === null ||
    rawScore === undefined ||
    rawStatus === "missing" ||
    (typeof rawScore === "string" &&
      ["", "-", "—", "–", "trong", "chuaco", "chuacham", "missing", "null", "na"].includes(normalizeTextKey(rawScore)))
  ) {
    return {
      ok: true,
      status: "missing",
      score10: null,
      score100: null,
      exempt: false,
      level_code: rawObs.level_code || rawObs.muc || null
    };
  }

  if (typeof rawScore === "boolean") {
    return { ok: false, error: "Giá trị điểm không hợp lệ (boolean)." };
  }
  const scale = Number(rawObs.scale) === 100 ? 100 : 10;
  const num = typeof rawScore === "number" ? rawScore : Number(String(rawScore).trim().replace(",", "."));
  if (!Number.isFinite(num) || num < 0 || num > scale) {
    return { ok: false, error: `Điểm '${rawScore}' nằm ngoài thang hợp lệ 0–${scale}.` };
  }
  const score10 = scale === 100 ? Math.round((num / 10) * 100) / 100 : Math.round(num * 100) / 100;
  const score100 = scale === 100 ? Math.round(num * 10) / 10 : Math.round(score10 * 10 * 10) / 10;
  return {
    ok: true,
    status: "scored",
    score10,
    score100,
    exempt: false,
    level_code: rawObs.level_code || rawObs.muc || (score10 >= 9 ? "HTT" : score10 >= 5 ? "HT" : "CHT")
  };
}

/**
 * Read-only verification of the official `mach-ngoc/assets/data-core.js` contract on disk.
 * NEVER modifies `mach-ngoc/` and does NOT depend on unverified PR #10.
 */
function inspectMachNgocContract({ repoRoot = REPO_ROOT } = {}) {
  const filePath = path.resolve(repoRoot, MACH_NGOC_CORE_REL_PATH);
  if (!fs.existsSync(filePath)) {
    return {
      source_ref: "repo:mach-ngoc",
      read_only: true,
      available: false,
      schema_valid: false,
      errors: ["Không tìm thấy mach-ngoc/assets/data-core.js."]
    };
  }
  const raw = fs.readFileSync(filePath, "utf8");
  let loaded = null;
  let loadError = null;
  try {
    loaded = require(filePath);
  } catch (err) {
    loadError = err.message;
  }

  const errors = [];
  if (loadError) errors.push(`Không đọc được module Mạch Ngọc: ${loadError}`);
  if (loaded) {
    if (loaded.SCHEMA_NAME !== "tule-bo-nao") errors.push("SCHEMA_NAME khác 'tule-bo-nao'.");
    if (loaded.SUPPORTED_SCHEMA_VERSION !== 1) errors.push("SUPPORTED_SCHEMA_VERSION khác 1.");
    if (!loaded.SUMMARY_LEVELS || loaded.SUMMARY_LEVELS.MIEN !== "Miễn") errors.push("Thiếu mức MIEN trong Mạch Ngọc.");
    if (typeof loaded.parseScoreCell !== "function") {
      errors.push("Thiếu parseScoreCell trong Mạch Ngọc.");
    } else {
      const z = loaded.parseScoreCell(0, 10);
      const m = loaded.parseScoreCell(null, 10);
      const ex = loaded.parseScoreCell("Miễn", 10);
      if (z.kind !== "score" || z.value !== 0) errors.push("parseScoreCell không bảo toàn điểm 0.");
      if (m.kind !== "empty" || m.value !== null) errors.push("parseScoreCell không bảo toàn ô trống.");
      if (ex.kind !== "exempt" || ex.exempt !== true || ex.value !== null) errors.push("parseScoreCell không bảo toàn Miễn.");
    }
  }

  return {
    source_ref: "repo:mach-ngoc",
    read_only: true,
    modified_mach_ngoc: false,
    depends_on_pr10: false,
    available: true,
    schema_valid: errors.length === 0,
    errors,
    source_sha256: sha256Hex(raw),
    schema_name: loaded ? loaded.SCHEMA_NAME : null,
    supported_schema_version: loaded ? loaded.SUPPORTED_SCHEMA_VERSION : null,
    core_version: loaded ? loaded.CORE_VERSION : null,
    summary_levels: loaded && loaded.SUMMARY_LEVELS ? Object.keys(loaded.SUMMARY_LEVELS) : []
  };
}

/**
 * Module 09 — Mạch Ngọc & Optional Cloud Durable Offline Sync Engine (M4):
 * - Durable offline outbox (`storageDir/sync/sync-state.json`, fsync + atomic rename).
 * - Idempotency key deduplication & conflict detection (`409 SYNC_IDEMPOTENCY_CONFLICT`).
 * - Preview & explicit confirm before flushing to simulated target.
 * - Strict 0 / missing / exempt preservation (ZERO coercion).
 * - Ironclad per-observation anti-stale-overwrite (`observed_at` + `observation_revision`):
 *   even if an older observation is RE-EXPORTED later with a new timestamp/package/seq,
 *   it NEVER overwrites a newer observation in the target ledger!
 */
class MachNgocSyncEngine {
  constructor({ storageDir = null, datasetKind = "synthetic", schoolYear = "2026-2027", repoRoot = REPO_ROOT } = {}) {
    this.storageDir = storageDir ? path.resolve(storageDir) : null;
    this.datasetKind = datasetKind;
    this.schoolYear = schoolYear;
    this.repoRoot = repoRoot;
    this.outbox = new Map(); // item_id -> outbox record
    this.idempotencyIndex = new Map(); // `${roomId}::${idempotencyKey}` -> item_id
    this.ledger = new Map(); // `${target}::${school_year}|${room_id}|${student_key}|${assessment_id}` -> latest observation
    this.syncAudit = [];
    this.previews = new Map();

    if (this.storageDir) {
      fs.mkdirSync(this._dir(), { recursive: true });
      this._loadFromDisk();
    }
  }

  _dir() {
    return path.join(this.storageDir, "sync");
  }

  _stateFile() {
    return path.join(this._dir(), "sync-state.json");
  }

  _persist() {
    if (!this.storageDir) return;
    writeFileDurableSync(this._stateFile(), JSON.stringify(this.exportSnapshotState(), null, 2));
  }

  _loadFromDisk() {
    const file = this._stateFile();
    if (!fs.existsSync(file)) return;
    try {
      const parsed = JSON.parse(stripUtf8Bom(fs.readFileSync(file, "utf8")));
      this.importSnapshotState(parsed, { persist: false });
    } catch {
      // ignore corrupted optional cache
    }
  }

  exportSnapshotState() {
    return {
      schema: "tram-phong-tin-sync-v1",
      dataset_kind: this.datasetKind,
      school_year: this.schoolYear,
      outbox: [...this.outbox.values()],
      idempotency_index: Object.fromEntries(this.idempotencyIndex.entries()),
      ledger: Object.fromEntries(this.ledger.entries()),
      sync_audit: [...this.syncAudit]
    };
  }

  importSnapshotState(snapshot, { persist = true } = {}) {
    if (!snapshot || typeof snapshot !== "object") return;
    this.outbox = new Map();
    for (const item of Array.isArray(snapshot.outbox) ? snapshot.outbox : []) {
      if (item && item.item_id) this.outbox.set(item.item_id, JSON.parse(JSON.stringify(item)));
    }
    this.idempotencyIndex = new Map();
    for (const item of this.outbox.values()) {
      this.idempotencyIndex.set(JSON.stringify([item.room_id,item.idempotency_key]),item.item_id);
      if (["confirmed_ready","retry_scheduled"].includes(item.status) && !item.confirmed_ledger_sha256) item.status = "queued_pending_confirm";
    }
    this.previews.clear();
    this.ledger = new Map();
    if (snapshot.ledger && typeof snapshot.ledger === "object") {
      for (const [k, v] of Object.entries(snapshot.ledger)) {
        if (v && v.target && v.school_year && v.room_id && v.student_key && v.assessment_id) this.ledger.set(this._obsLedgerKey(v.target,v.school_year,v.room_id,v.student_key,v.assessment_id), JSON.parse(JSON.stringify(v)));
      }
    }
    this.syncAudit = Array.isArray(snapshot.sync_audit) ? JSON.parse(JSON.stringify(snapshot.sync_audit)) : [];
    if (persist) this._persist();
  }

  inspectMachNgocContract() {
    return inspectMachNgocContract({ repoRoot: this.repoRoot });
  }

  _obsLedgerKey(target, schoolYear, roomId, studentKey, assessmentId) {
    return JSON.stringify([target,schoolYear,roomId,studentKey,assessmentId]);
  }

  enqueuePackage({
    roomId,
    sessionId = null,
    target = "mach_ngoc_sim",
    idempotencyKey,
    schoolYear = this.schoolYear,
    source = null,
    datasetKind = this.datasetKind,
    exportedAt = new Date().toISOString(),
    observations = [],
    actorId = "teacher"
  }) {
    if (!ALLOWED_SYNC_TARGETS.has(target)) {
      return { ok: false, status: 400, error_code: "UNSUPPORTED_SYNC_TARGET", error: `Đích đồng bộ '${target}' không được hỗ trợ.` };
    }
    if (datasetKind !== this.datasetKind) {
      return {
        ok: false,
        status: 403,
        error_code: "DATASET_KIND_ISOLATION",
        error: `Chặn trộn dữ liệu: Hub đang ở chế độ '${this.datasetKind}', không nhận gói '${datasetKind}'.`
      };
    }
    const sy = validateSchoolYear(schoolYear);
    if (!sy.valid) {
      return { ok: false, status: 400, error_code: "INVALID_SCHOOL_YEAR", error: `Năm học '${schoolYear}' không hợp lệ (định dạng YYYY-YYYY liền kề).` };
    }
    const cleanKey = String(idempotencyKey || "").trim();
    if (cleanKey.length < 4 || cleanKey.length > 120) {
      return { ok: false, status: 400, error_code: "INVALID_IDEMPOTENCY_KEY", error: "Cần cung cấp idempotency_key dài 4–120 ký tự." };
    }
    if (!Array.isArray(observations) || observations.length === 0) {
      return { ok: false, status: 400, error_code: "EMPTY_OBSERVATIONS", error: "Gói đồng bộ phải chứa ít nhất 1 quan sát." };
    }

    const normalizedObs = [];
    const seenObs = new Set();
    for (let i = 0; i < observations.length; i++) {
      const raw = observations[i];
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {ok:false,status:400,error_code:"INVALID_OBSERVATION_KEY"};
      const studentKey = String(raw.student_key || raw.device_id || raw.ma || "").trim();
      const assessmentId = String(raw.assessment_id || raw.exam_id || raw.period_id || "").trim();
      const observedAt = String(raw.observed_at || "").trim();
      const observedMs = Date.parse(observedAt);
      const rev = raw.observation_revision === undefined ? 1 : Number(raw.observation_revision);

      if (!studentKey || !assessmentId) {
        return { ok: false, status: 400, error_code: "INVALID_OBSERVATION_KEY", error: `Quan sát thứ ${i + 1} thiếu student_key hoặc assessment_id.` };
      }
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(observedAt) || Number.isNaN(observedMs)) {
        return { ok: false, status: 400, error_code: "INVALID_OBSERVED_AT", error: `Quan sát '${studentKey}/${assessmentId}' thiếu thời điểm quan sát observed_at (ISO).` };
      }
      if (!Number.isSafeInteger(rev) || rev < 1) {
        return { ok: false, status: 400, error_code: "INVALID_OBSERVATION_REVISION", error: "observation_revision phải là số nguyên dương." };
      }
      const obsKey = JSON.stringify([studentKey,assessmentId]);
      if (seenObs.has(obsKey)) return {ok:false,status:409,error_code:"DUPLICATE_OBSERVATION",error:"Một gói chỉ được có một quan sát cho mỗi học sinh/bài."};
      seenObs.add(obsKey);
      const sc = normalizeObservationScore(raw);
      if (!sc.ok) {
        return { ok: false, status: 400, error_code: "INVALID_OBSERVATION_SCORE", error: `Quan sát '${studentKey}': ${sc.error}` };
      }
      normalizedObs.push({
        student_key: studentKey,
        student_alias: String(raw.student_alias || studentKey).slice(0, 80),
        class_name: String(raw.class_name || "4/1").trim(),
        assessment_id: assessmentId,
        period_id: String(raw.period_id || "CKHKI").trim(),
        observed_at: new Date(observedMs).toISOString(),
        observed_at_ms: observedMs,
        observation_revision: rev,
        status: sc.status,
        score10: sc.score10,
        score100: sc.score100,
        exempt: sc.exempt,
        level_code: sc.level_code,
        source_origin: String(raw.source_origin || (source && source.product_code) || "tram-phong-tin").trim()
      });
    }

    const payloadBody = {
      schema: "tule-bo-nao",
      schemaVersion: 1,
      tram_envelope_version: "1.0.0",
      source: {
        productCode: (source && source.productCode) || "tram-phong-tin",
        productName: (source && source.productName) || "Trạm Điều Hành Phòng Tin",
        productVersion: (source && source.productVersion) || "0.4.0-m4",
        room_id: roomId,
        session_id: sessionId
      },
      target,
      datasetType: "student-scores",
      dataset_kind: datasetKind,
      schoolYear: sy.value,
      room_id: roomId,
      observations: normalizedObs
    };
    const contentChecksum = sha256Hex(canonicalJson(payloadBody));

    const idemKey = JSON.stringify([roomId,cleanKey]);
    const existingId = this.idempotencyIndex.get(idemKey);
    if (existingId) {
      const existing = this.outbox.get(existingId);
      if (existing) {
        if (existing.target === target && (existing.checksum_sha256 === contentChecksum || (!existing.payload.target && sha256Hex(canonicalJson({...existing.payload,target})) === contentChecksum))) {
          return { ok: true, status: 200, deduplicated: true, item: existing };
        }
        return {
          ok: false,
          status: 409,
          error_code: "SYNC_IDEMPOTENCY_CONFLICT",
          error: `Khóa idempotency_key '${cleanKey}' đã tồn tại nhưng nội dung/checksum khác với gói cũ.`
        };
      }
    }

    const itemId = randomId("SYN");
    const now = new Date().toISOString();
    const record = {
      item_id: itemId,
      room_id: roomId,
      session_id: sessionId,
      target,
      idempotency_key: cleanKey,
      school_year: sy.value,
      dataset_kind: datasetKind,
      exported_at: Number.isNaN(Date.parse(exportedAt)) ? now : new Date(exportedAt).toISOString(),
      created_at: now,
      created_by: actorId,
      status: "queued_pending_confirm",
      confirm_clear_scores: false,
      attempts: 0,
      last_attempt_at: null,
      next_retry_at: null,
      last_error: null,
      checksum_sha256: contentChecksum,
      summary: {
        total_observations: normalizedObs.length,
        zero_scores: normalizedObs.filter((o) => o.status === "scored" && o.score10 === 0).length,
        missing_scores: normalizedObs.filter((o) => o.status === "missing").length,
        exempt_scores: normalizedObs.filter((o) => o.status === "exempt").length
      },
      payload: payloadBody,
      last_flush_report: null
    };

    this.outbox.set(itemId, record);
    this.idempotencyIndex.set(idemKey, itemId);
    this._persist();
    return { ok: true, status: 201, deduplicated: false, item: record };
  }

  _classifyObservation(target, schoolYear, roomId, obs, { confirmClearScores = false } = {}) {
    const key = this._obsLedgerKey(target, schoolYear, roomId, obs.student_key, obs.assessment_id);
    const cur = this.ledger.get(key);
    if (!cur) {
      return { action: "insert", key, current: null };
    }
    // Ironclad anti-stale-overwrite: compare ACTUAL observed_at + observation_revision (NOT exported_at!)
    if (
      obs.observed_at_ms < cur.observed_at_ms ||
      (obs.observed_at_ms === cur.observed_at_ms && obs.observation_revision <= cur.observation_revision)
    ) {
      return {
        action: "skip_stale",
        key,
        current: cur,
        reason: `Quan sát gửi tới (${obs.observed_at} rev=${obs.observation_revision}) không mới hơn dữ liệu hiện có (${cur.observed_at} rev=${cur.observation_revision}).`
      };
    }
    // Preserve existing real score when incoming observation is missing/empty unless explicitly confirmed (Mạch Ngọc T22)
    if (cur.status === "scored" && obs.status === "missing" && !confirmClearScores) {
      return {
        action: "preserve_existing_score",
        key,
        current: cur,
        reason: "Bản ghi mới có ô điểm trống — giữ nguyên điểm thật trước đó vì chưa bật confirm_clear_scores."
      };
    }
    return { action: "update", key, current: cur };
  }

  _ledgerSha(item) {
    return sha256Hex(canonicalJson(item.payload.observations.map(obs => {
      const key = this._obsLedgerKey(item.target,item.school_year,item.room_id,obs.student_key,obs.assessment_id);
      return [key,this.ledger.get(key) || null];
    })));
  }

  previewOutboxItem({ roomId, itemId, confirmClearScores = false, actorId = "teacher" }) {
    const item = this.outbox.get(itemId);
    if (!item || item.room_id !== roomId) {
      return { ok: false, status: 404, error_code: "SYNC_ITEM_NOT_FOUND", error: "Không tìm thấy gói đồng bộ trong hàng đợi phòng này." };
    }
    if (item.status === "synced") return {ok:false,status:409,error_code:"ALREADY_SYNCED"};
    const token = randomSecret(24);
    const ledgerSha = this._ledgerSha(item);
    this.previews.set(itemId, { token, actorId, ledgerSha, checksum: item.checksum_sha256, clear: confirmClearScores === true, expires: Date.now()+5*60*1000 });
    const counts = {
      will_insert: 0,
      will_update: 0,
      will_skip_stale: 0,
      will_preserve_existing_score: 0,
      preserved_zero_count: 0,
      preserved_missing_count: 0,
      preserved_exempt_count: 0
    };
    const decisions = [];
    for (const obs of item.payload.observations) {
      const c = this._classifyObservation(item.target, item.school_year, roomId, obs, { confirmClearScores });
      if (c.action === "insert") counts.will_insert++;
      else if (c.action === "update") counts.will_update++;
      else if (c.action === "skip_stale") counts.will_skip_stale++;
      else if (c.action === "preserve_existing_score") counts.will_preserve_existing_score++;

      if (obs.status === "scored" && obs.score10 === 0) counts.preserved_zero_count++;
      if (obs.status === "missing") counts.preserved_missing_count++;
      if (obs.status === "exempt") counts.preserved_exempt_count++;

      decisions.push({
        student_key: obs.student_key,
        assessment_id: obs.assessment_id,
        observed_at: obs.observed_at,
        observation_revision: obs.observation_revision,
        incoming_status: obs.status,
        incoming_score10: obs.score10,
        incoming_exempt: obs.exempt,
        decision: c.action,
        ...(c.reason ? { reason: c.reason } : {})
      });
    }
    return {
      ok: true,
      status: 200,
      preview_only: true,
      item_id: item.item_id,
      target: item.target,
      school_year: item.school_year,
      checksum_sha256: item.checksum_sha256,
      preview_token: token,
      confirm_clear_scores: confirmClearScores === true,
      status_current: item.status,
      counts,
      decisions
    };
  }

  confirmOutboxItem({ roomId, itemId, confirm = false, expectedChecksum = null, previewToken = null, confirmClearScores = false, actorId = "teacher" }) {
    const item = this.outbox.get(itemId);
    if (!item || item.room_id !== roomId) {
      return { ok: false, status: 404, error_code: "SYNC_ITEM_NOT_FOUND", error: "Không tìm thấy gói đồng bộ trong hàng đợi." };
    }
    if (confirm !== true) {
      return { ok: false, status: 400, error_code: "CONFIRMATION_REQUIRED", error: "Cần xác nhận tường minh (confirm: true) sau khi xem trước gói đồng bộ." };
    }
    if (!expectedChecksum || String(expectedChecksum).trim().toLowerCase() !== item.checksum_sha256) {
      return { ok: false, status: 409, error_code: "SYNC_CHECKSUM_MISMATCH", error: "expected_checksum không khớp gói đồng bộ đã xem trước." };
    }
    if (item.status === "synced") {
      return { ok: true, status: 200, already_synced: true, item };
    }
    const preview = this.previews.get(itemId);
    if (!preview || preview.token !== previewToken || preview.actorId !== actorId || preview.expires < Date.now() ||
        preview.checksum !== item.checksum_sha256 || preview.ledgerSha !== this._ledgerSha(item) || preview.clear !== (confirmClearScores === true)) {
      return { ok:false,status:409,error_code:"SYNC_PREVIEW_REQUIRED_OR_STALE",error:"Phải xem trước đúng gói, cùng người xác nhận và lựa chọn, trên dữ liệu hiện tại." };
    }
    this.previews.delete(itemId);
    item.status = "confirmed_ready";
    item.confirm_clear_scores = confirmClearScores === true;
    item.confirmed_ledger_sha256 = preview.ledgerSha;
    item.confirmed_by = actorId;
    item.confirmed_at = new Date().toISOString();
    this._persist();
    return { ok: true, status: 200, item };
  }

  flushOutbox({ roomId, target = null, internetPolicy = null, actorId = "teacher", forceRetry = false }) {
    const candidates = [...this.outbox.values()]
      .filter((it) => it.room_id === roomId && (!target || it.target === target))
      .filter((it) => it.status === "confirmed_ready" || it.status === "retry_scheduled")
      .sort((a, b) => (a.created_at < b.created_at ? -1 : 1));

    const results = [];
    for (const item of candidates) {
      if (item.confirmed_ledger_sha256 !== this._ledgerSha(item)) {
        item.status = "queued_pending_confirm";
        item.confirmed_ledger_sha256 = null;
        item.next_retry_at = null;
        results.push({item_id:item.item_id,target:item.target,outcome:"preview_required",error_code:"SYNC_PREVIEW_STALE"});
        continue;
      }
      if (item.status === "retry_scheduled" && forceRetry !== true && Date.parse(item.next_retry_at)>Date.now()) {
        results.push({item_id:item.item_id,target:item.target,outcome:"retry_waiting",next_retry_at:item.next_retry_at});
        continue;
      }
      const now = new Date().toISOString();
      item.attempts += 1;
      item.last_attempt_at = now;

      // Check simulated connector availability (offline / transient error -> keep durably queued!)
      if (internetPolicy) {
        const dlv = internetPolicy.simulateDeliver(item.target, {
          roomId,
          packageId: item.item_id,
          checksum: item.checksum_sha256,
          summary: item.summary
        });
        if (!dlv.ok) {
          const backoffMs = Math.min(60_000, 1000 * Math.pow(2, item.attempts - 1));
          item.status = "retry_scheduled";
          item.last_error = `${dlv.error_code}: ${dlv.error}`;
          item.next_retry_at = new Date(Date.now() + backoffMs).toISOString();
          results.push({
            item_id: item.item_id,
            target: item.target,
            outcome: "retry_scheduled",
            attempts: item.attempts,
            error_code: dlv.error_code,
            error: dlv.error,
            next_retry_at: item.next_retry_at,
            simulated: true,
            network_call_made: false
          });
          continue;
        }
      }

      // Apply observations to target ledger with anti-stale-overwrite protection
      const report = {
        inserted: 0,
        updated: 0,
        skipped_stale: 0,
        preserved_existing_score: 0,
        decisions: []
      };

      for (const obs of item.payload.observations) {
        const c = this._classifyObservation(item.target, item.school_year, roomId, obs, {
          confirmClearScores: item.confirm_clear_scores
        });
        if (c.action === "skip_stale") {
          report.skipped_stale++;
          report.decisions.push({ student_key: obs.student_key, assessment_id: obs.assessment_id, outcome: "skipped_stale", reason: c.reason });
          continue;
        }
        if (c.action === "preserve_existing_score") {
          report.preserved_existing_score++;
          const merged = {
            ...c.current,
            observed_at: obs.observed_at,
            observed_at_ms: obs.observed_at_ms,
            observation_revision: obs.observation_revision,
            level_code: obs.level_code || c.current.level_code,
            last_package_id: item.item_id
          };
          this.ledger.set(c.key, merged);
          report.decisions.push({ student_key: obs.student_key, assessment_id: obs.assessment_id, outcome: "preserved_existing_score" });
          continue;
        }
        const entry = {
          target: item.target,
          school_year: item.school_year,
          room_id: roomId,
          student_key: obs.student_key,
          student_alias: obs.student_alias,
          class_name: obs.class_name,
          assessment_id: obs.assessment_id,
          period_id: obs.period_id,
          observed_at: obs.observed_at,
          observed_at_ms: obs.observed_at_ms,
          observation_revision: obs.observation_revision,
          status: obs.status,
          score10: obs.score10,
          score100: obs.score100,
          exempt: obs.exempt,
          level_code: obs.level_code,
          source_origin: obs.source_origin,
          last_package_id: item.item_id,
          last_checksum: item.checksum_sha256,
          synced_at: now
        };
        this.ledger.set(c.key, entry);
        if (c.action === "insert") report.inserted++;
        else report.updated++;
        report.decisions.push({ student_key: obs.student_key, assessment_id: obs.assessment_id, outcome: c.action });
      }

      item.status = "synced";
      item.synced_at = now;
      item.last_error = null;
      item.next_retry_at = null;
      item.last_flush_report = report;

      this.syncAudit.push({
        at: now,
        actor: actorId,
        room_id: roomId,
        item_id: item.item_id,
        target: item.target,
        checksum: item.checksum_sha256,
        inserted: report.inserted,
        updated: report.updated,
        skipped_stale: report.skipped_stale
      });
      if (this.syncAudit.length > 300) this.syncAudit.shift();

      results.push({
        item_id: item.item_id,
        target: item.target,
        outcome: "synced",
        attempts: item.attempts,
        report,
        simulated: true,
        network_call_made: false
      });
    }

    this._persist();
    return {
      ok: true,
      status: 200,
      flushed_count: results.filter((r) => r.outcome === "synced").length,
      retry_scheduled_count: results.filter((r) => r.outcome === "retry_scheduled").length,
      preview_required_count: results.filter(r=>r.outcome==="preview_required").length,
      retry_waiting_count: results.filter(r=>r.outcome==="retry_waiting").length,
      results
    };
  }

  listOutbox(roomId) {
    return [...this.outbox.values()]
      .filter((it) => it.room_id === roomId)
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  }

  listLedger(roomId, { target = null, schoolYear = null } = {}) {
    let items = [...this.ledger.values()].filter((e) => e.room_id === roomId);
    if (target) items = items.filter((e) => e.target === target);
    if (schoolYear) items = items.filter((e) => e.school_year === schoolYear);
    return items;
  }
}

module.exports = {
  MachNgocSyncEngine,
  inspectMachNgocContract,
  normalizeObservationScore,
  validateSchoolYear,
  ALLOWED_SYNC_TARGETS
};
