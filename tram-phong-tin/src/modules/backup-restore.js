"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomId, randomSecret, sha256Hex } = require("../common/crypto");
const { canonicalJson } = require("../common/schema");
const { stripUtf8Bom } = require("../common/network");
const { writeFileDurableSync } = require("./store-utils");

const BACKUP_SCHEMA = "tram-phong-tin-backup";
const BACKUP_VERSION = "1.0.0";

/**
 * Module 10 — Backup / Preview / Checksum / Confirmed Restore / Automatic Rollback (M4):
 * - Captures multi-room configuration, performance modes, maintenance incidents/canary state,
 *   exams, games, internet policy, sync outbox/ledger, and non-secret RBAC room assignments.
 * - NEVER exports raw signing secrets, TLS private keys, or password hashes.
 * - Preview validates schema, dataset_kind isolation, SHA-256 checksum & diff counts WITHOUT mutating live state.
 * - Restore requires explicit confirmation + expected_checksum, creates a pre-restore rollback point,
 *   and automatically rolls back both memory & disk state if apply fails mid-way.
 */
class BackupRestoreManager {
  constructor({ storageDir = null, datasetKind = "synthetic", schoolYear = "2026-2027" } = {}) {
    this.storageDir = storageDir ? path.resolve(storageDir) : null;
    this.datasetKind = datasetKind;
    this.schoolYear = schoolYear;
    this.backups = new Map(); // backup_id -> full backup object
    this.lastRollbackId = null;
    this.previews = new Map();

    if (this.storageDir) {
      fs.mkdirSync(this._dir(), { recursive: true });
      this._loadFromDisk();
    }
  }

  _dir() {
    return path.join(this.storageDir, "backups");
  }

  _backupFile(backupId) {
    if (!/^(BKP|RBK)-[0-9a-f]{12}$/.test(backupId)) throw new Error("Invalid backup id");
    return path.join(this._dir(), `${backupId}.json`);
  }

  _persistBackup(backupObj) {
    if (!this.storageDir) return;
    writeFileDurableSync(this._backupFile(backupObj.backup_id), JSON.stringify(backupObj, null, 2));
  }

  _loadFromDisk() {
    const dir = this._dir();
    if (!fs.existsSync(dir)) return;
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith(".json")) continue;
      try {
        if (!fs.lstatSync(path.join(dir,f)).isFile()) continue;
        const parsed = JSON.parse(stripUtf8Bom(fs.readFileSync(path.join(dir, f), "utf8")));
        if (parsed && /^(BKP|RBK)-[0-9a-f]{12}$/.test(parsed.backup_id) && f === parsed.backup_id + ".json" && !fs.lstatSync(path.join(dir,f)).isSymbolicLink()) {
          this.backups.set(parsed.backup_id, parsed);
          if (parsed.kind === "pre_restore_rollback") {
            if (!this.lastRollbackId || parsed.created_at > (this.backups.get(this.lastRollbackId)?.created_at || "")) {
              this.lastRollbackId = parsed.backup_id;
            }
          }
        }
      } catch {
        // leave corrupt disk files untouched so verification can detect them if requested
      }
    }
  }

  capturePayload({ store, auth, maintenance, exams, games, internetPolicy = null, machNgocSync = null }) {
    const rooms = [];
    for (const room of store.rooms.values()) {
      rooms.push({
        room_id: room.room_id,
        name: room.name,
        capacity: room.layout.capacity,
        performance_mode: room.performance_mode || "balanced",
        sessionSeq: room.sessionSeq,
        session: JSON.parse(JSON.stringify(room.session)),
        protected_refs: {
          packages: [...room.packages.values()].map(p=>[p.package_id,p.checksum_sha256]),
          receipts: room.submissionsList.map(r=>[r.receipt_id,r.checksum_sha256]),
          devices: [...room.devices.values()].filter(d=>d.registered || d.revoked || d.status === "online" || d.offline_queue_depth).map(d=>[d.device_id,!!d.registered,!!d.revoked,d.status,d.offline_queue_depth])
        }
      });
    }

    // Non-secret RBAC room assignments only (NO password_hash, NO signingSecret, NO TLS keys!)
    const rbacAssignments = [];
    if (auth && auth.users) {
      for (const u of auth.users.values()) {
        rbacAssignments.push({
          username: u.username,
          role: u.role,
          display_name: u.display_name,
          allowed_rooms: [...(u.allowed_rooms || [])]
        });
      }
    }

    const examsList = exams
      ? [...exams.exams.values()].map((e) => {
          const copy = JSON.parse(JSON.stringify({ ...e, attempts: e.attempts instanceof Map ? [...e.attempts.entries()] : e.attempts || [] }));
          return copy;
        })
      : [];
    const gamesList = games
      ? [...games.games.values()].map((g) => {
          const copy = JSON.parse(
            JSON.stringify({
              ...g,
              players: g.players instanceof Map ? [...g.players.entries()] : g.players || [],
              teams: g.teams instanceof Map ? [...g.teams.entries()] : g.teams || []
            })
          );
          return copy;
        })
      : [];

    return JSON.parse(JSON.stringify({
      rooms,
      rbac_assignments: rbacAssignments,
      maintenance: maintenance ? maintenance.exportSnapshotState() : null,
      exams: examsList,
      games: gamesList,
      internet_policy: internetPolicy ? internetPolicy.exportSnapshotState() : null,
      mach_ngoc_sync: machNgocSync ? machNgocSync.exportSnapshotState() : null
    }));
  }

  createBackup({
    label = "Sao lưu thủ công",
    kind = "manual",
    createdBy = "admin",
    components
  }) {
    const backupId = randomId(kind === "pre_restore_rollback" ? "RBK" : "BKP");
    const payload = this.capturePayload(components);
    const checksum = sha256Hex(canonicalJson(payload));
    const record = {
      schema: BACKUP_SCHEMA,
      version: BACKUP_VERSION,
      backup_id: backupId,
      kind,
      label: String(label || "Sao lưu").slice(0, 160),
      dataset_kind: this.datasetKind,
      school_year: this.schoolYear,
      secrets_excluded: true,
      created_by: createdBy,
      created_at: new Date().toISOString(),
      checksum_sha256: checksum,
      summary: {
        rooms: payload.rooms.length,
        rbac_users: payload.rbac_assignments.length,
        incidents: payload.maintenance ? payload.maintenance.incidents.length : 0,
        canary_rollouts: payload.maintenance ? payload.maintenance.rollouts.length : 0,
        exams: payload.exams.length,
        games: payload.games.length,
        sync_outbox: payload.mach_ngoc_sync ? payload.mach_ngoc_sync.outbox.length : 0
      },
      payload
    };
    this.backups.set(backupId, record);
    if (kind === "pre_restore_rollback") this.lastRollbackId = backupId;
    this._persistBackup(record);
    return record;
  }

  listBackups() {
    return [...this.backups.values()]
      .map((b) => ({
        backup_id: b.backup_id,
        kind: b.kind,
        label: b.label,
        version: b.version,
        dataset_kind: b.dataset_kind,
        school_year: b.school_year,
        created_by: b.created_by,
        created_at: b.created_at,
        checksum_sha256: b.checksum_sha256,
        secrets_excluded: b.secrets_excluded,
        summary: b.summary
      }))
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  }

  /**
   * Reads a backup either from an inline object or by backupId (re-reading from disk if storageDir exists
   * so on-disk tampering is always caught!).
   */
  resolveBackupObject({ backupId = null, backupData = null }) {
    if (backupData && typeof backupData === "object") {
      return { ok: true, backup: backupData, source: "inline" };
    }
    if (!backupId) {
      return { ok: false, status: 400, error_code: "BACKUP_ID_REQUIRED", error: "Cần cung cấp backup_id hoặc dữ liệu bản sao lưu." };
    }
    if (!/^(BKP|RBK)-[0-9a-f]{12}$/.test(backupId)) return {ok:false,status:400,error_code:"INVALID_BACKUP_ID"};
    if (this.storageDir) {
      const file = this._backupFile(backupId);
      if (fs.existsSync(file)) {
        try {
          if (!fs.lstatSync(file).isFile() || fs.realpathSync(file) !== path.join(fs.realpathSync(this._dir()), path.basename(file))) return {ok:false,status:403,error_code:"INVALID_BACKUP_PATH"};
          const parsed = JSON.parse(stripUtf8Bom(fs.readFileSync(file, "utf8")));
          if (parsed.backup_id !== backupId) return {ok:false,status:422,error_code:"BACKUP_ID_MISMATCH"};
          return { ok: true, backup: parsed, source: "disk" };
        } catch (err) {
          return {
            ok: false,
            status: 422,
            error_code: "BACKUP_CORRUPT_JSON",
            error: `Tệp sao lưu '${backupId}' trên đĩa bị hỏng JSON: ${err.message}`
          };
        }
      }
    }
    const mem = this.backups.get(backupId);
    if (!mem) {
      return { ok: false, status: 404, error_code: "BACKUP_NOT_FOUND", error: `Không tìm thấy bản sao lưu '${backupId}'.` };
    }
    return { ok: true, backup: mem, source: "memory" };
  }

  validateBackup(backup) {
    const errors = [];
    if (!backup || typeof backup !== "object" || Array.isArray(backup)) {
      return { valid: false, error_code: "BACKUP_INVALID_STRUCTURE", errors: ["Bản sao lưu phải là đối tượng JSON."] };
    }
    if (backup.schema !== BACKUP_SCHEMA) {
      errors.push(`Schema sao lưu không hỗ trợ ('${backup.schema || "missing"}').`);
    }
    if (typeof backup.version !== "string" || !/^1\.\d+\.\d+$/.test(backup.version)) {
      errors.push(`Phiên bản sao lưu không tương thích ('${backup.version || "missing"}').`);
    }
    if (backup.dataset_kind !== this.datasetKind) {
      errors.push(`Không được khôi phục bản sao lưu '${backup.dataset_kind}' vào môi trường '${this.datasetKind}'.`);
    }
    if (!backup.payload || typeof backup.payload !== "object" || !Array.isArray(backup.payload.rooms)) {
      errors.push("Thiếu payload hợp lệ hoặc danh sách phòng trong bản sao lưu.");
    }
    if (!backup.checksum_sha256 || typeof backup.checksum_sha256 !== "string") {
      errors.push("Thiếu mã kiểm tra checksum_sha256.");
    } else if (backup.payload && typeof backup.payload === "object") {
      const actualSha = sha256Hex(canonicalJson(backup.payload));
      if (actualSha !== backup.checksum_sha256) {
        return {
          valid: false,
          error_code: "BACKUP_CHECKSUM_MISMATCH",
          errors: [
            `Checksum SHA-256 không khớp (tính được ${actualSha.slice(0, 12)}..., khai báo ${backup.checksum_sha256.slice(0, 12)}...). Bản sao lưu có thể đã bị hỏng hoặc sửa đổi.`
          ],
          computed_checksum: actualSha
        };
      }
    }
    if (backup.school_year !== this.schoolYear) errors.push("Năm học bản sao lưu không khớp.");
    if (!/^(BKP|RBK)-[0-9a-f]{12}$/.test(backup.backup_id)) errors.push("Mã bản sao lưu không hợp lệ.");
    const p = backup.payload;
    if (p && Array.isArray(p.rooms)) {
      const ids = new Set();
      for (const room of p.rooms) {
        if (!room || !/^ROOM-[A-Z0-9_-]{2,32}$/.test(room.room_id) || ids.has(room.room_id) ||
            !Number.isInteger(room.capacity) || room.capacity < 1 || room.capacity > 60 ||
            !["light","balanced","high"].includes(room.performance_mode) || typeof room.name !== "string") {
          errors.push("Cấu hình phòng không hợp lệ hoặc bị trùng."); break;
        }
        ids.add(room.room_id);
      }
      for (const [list,key,prefix,mapFields] of [[p.exams,"exam_id","exm",["attempts"]],[p.games,"game_id","gam",["players","teams"]]]) {
        const seen = new Set();
        if (!Array.isArray(list)) { errors.push("Thiếu danh sách thi/trò chơi."); continue; }
        for (const record of list) {
          if (!record || !new RegExp("^"+prefix+"-[0-9a-f]{12}$").test(record[key]) || seen.has(record[key]) || !ids.has(record.room_id) ||
              !mapFields.every(field=>Array.isArray(record[field]) && record[field].every(entry=>Array.isArray(entry)&&entry.length===2))) {
            errors.push("Bản ghi thi/trò chơi không hợp lệ hoặc trùng."); break;
          }
          seen.add(record[key]);
        }
      }
      if (!Array.isArray(p.rbac_assignments) || !p.rbac_assignments.every(a=>a&&typeof a.username==="string"&&Array.isArray(a.allowed_rooms))) errors.push("RBAC không hợp lệ.");
    }
    // Reject any leaked raw secret fields
    const serialized = JSON.stringify(backup.payload || {});
    if (/password_hash|BEGIN PRIVATE KEY|signingSecret/i.test(serialized)) {
      errors.push("Phát hiện trường bí mật nhạy cảm không được phép nằm trong bản sao lưu.");
    }
    return {
      valid: errors.length === 0,
      error_code: errors.length === 0 ? null : "BACKUP_VALIDATION_FAILED",
      errors,
      computed_checksum: backup.checksum_sha256
    };
  }

  previewRestore({ backupId = null, backupData = null, actorId = "admin", simulateApplyFailure = false, components }) {
    const resolved = this.resolveBackupObject({ backupId, backupData });
    if (!resolved.ok) return resolved;
    const backup = resolved.backup;
    const validation = this.validateBackup(backup);
    if (!validation.valid) {
      return {
        ok: false,
        status: 422,
        error_code: validation.error_code,
        error: validation.errors.join(" "),
        errors: validation.errors,
        preview_only: true
      };
    }

    const current = this.capturePayload(components);
    const target = backup.payload;
    const guard = this._checkRestoreSafety(target,components);
    if (!guard.ok) return {...guard,preview_only:true};
    const previewToken = randomSecret(24);
    this.previews.set(previewToken, {backupId: backup.backup_id, checksum:backup.checksum_sha256, actorId, liveSha:sha256Hex(canonicalJson(current)), simulateApplyFailure:simulateApplyFailure===true,expires:Date.now()+5*60*1000});
    for (const [key,value] of this.previews) if (value.expires < Date.now() || this.previews.size > 100) this.previews.delete(key);
    const currentRoomIds = new Set(current.rooms.map((r) => r.room_id));
    const targetRoomIds = new Set(target.rooms.map((r) => r.room_id));
    const addedRooms = [...targetRoomIds].filter((id) => !currentRoomIds.has(id));
    const removedRooms = [...currentRoomIds].filter((id) => !targetRoomIds.has(id));

    return {
      ok: true,
      status: 200,
      preview_only: true,
      backup_id: backup.backup_id,
      label: backup.label,
      version: backup.version,
      dataset_kind: backup.dataset_kind,
      checksum_sha256: backup.checksum_sha256,
      checksum_valid: true,
      preview_token: previewToken,
      scope: "configuration_and_module_records_only; preserves live room session, raw packages, submissions and authentication",
      diff: {
        rooms_before: current.rooms.length,
        rooms_after: target.rooms.length,
        added_rooms: addedRooms,
        removed_rooms: removedRooms,
        incidents_before: current.maintenance ? current.maintenance.incidents.length : 0,
        incidents_after: target.maintenance ? target.maintenance.incidents.length : 0,
        exams_before: current.exams.length,
        exams_after: target.exams.length,
        games_before: current.games.length,
        games_after: target.games.length,
        sync_outbox_before: current.mach_ngoc_sync ? current.mach_ngoc_sync.outbox.length : 0,
        sync_outbox_after: target.mach_ngoc_sync ? target.mach_ngoc_sync.outbox.length : 0
      },
      warnings: removedRooms.length > 0
        ? [`Khôi phục sẽ gỡ ${removedRooms.length} phòng không có trong bản sao lưu: ${removedRooms.join(", ")}.`]
        : []
    };
  }

  _checkRestoreSafety(payload,{store,auth,exams,games,machNgocSync}) {
    const targetIds=new Set(payload.rooms.map(r=>r.room_id));
    for (const room of store.rooms.values()) {
      if(room.screenshare?.active || [...room.devices.values()].some(d=>d.offline_queue_depth>0 || d.lock_state==="locked" || d.focus_mode)) return {ok:false,status:409,error_code:"RESTORE_ACTIVE_WORK",error:"Chốt chia sẻ, mở quyền học tập và nộp bài đang chờ trước khi khôi phục."};
      const target=payload.rooms.find(r=>r.room_id===room.room_id);
      if (!target && (["ROOM-DEMO-01","ROOM-DEMO-02"].includes(room.room_id) || room.packages.size || room.submissionsList.length || [...(auth?.registeredDevices.values()||[])].some(d=>d.room_id===room.room_id) ||
          [...room.devices.values()].some(d=>d.registered||d.revoked||d.status==="online"||d.offline_queue_depth))) {
        return {ok:false,status:409,error_code:"RESTORE_ROOM_DATA_PROTECTED",error:"Không gỡ phòng có dữ liệu/nền phòng/thiết bị đã ghép."};
      }
      if (target && target.capacity!==room.layout.capacity) return {ok:false,status:409,error_code:"RESTORE_CAPACITY_CHANGE_UNSUPPORTED",error:"Không tự thay sức chứa phòng."};
    }
    if ([...(exams?.exams.values()||[])].some(e=>e.status!=="closed") || [...(games?.games.values()||[])].some(g=>g.status!=="finished") ||
        payload.exams.some(e=>e.status!=="closed") || payload.games.some(g=>g.status!=="finished")) return {ok:false,status:409,error_code:"RESTORE_ACTIVE_WORK",error:"Chốt thi/trò chơi trước khi khôi phục; không mở lại phiên cũ."};
    for(const room of payload.rooms) if(!store.rooms.has(room.room_id)&&store.storageDir) {
      const dir=store.roomDiskDir(room.room_id);
      for(const sub of ["packages","receipts","submissions"]) if(fs.existsSync(path.join(dir,sub))&&fs.readdirSync(path.join(dir,sub)).length)
        return {ok:false,status:409,error_code:"RESTORE_ROOM_DATA_PROTECTED",error:"Phòng có tệp bài làm lưu trên đĩa; cần xử lý riêng."};
    }
    if (machNgocSync) {
      // Backups may archive configuration but cannot erase newer synced grades or pending packages.
      const targetSync=payload.mach_ngoc_sync || {};
      const targetLedger=new Map(Object.values(targetSync.ledger || {}).map(v=>[JSON.stringify([v.target,v.school_year,v.room_id,v.student_key,v.assessment_id]),v]));
      for(const v of machNgocSync.ledger.values()) {
        const other=targetLedger.get(JSON.stringify([v.target,v.school_year,v.room_id,v.student_key,v.assessment_id]));
        if(!other || canonicalJson(v)!==canonicalJson(other)) return {ok:false,status:409,error_code:"RESTORE_SYNC_LEDGER_PROTECTED",error:"Không quay lui sổ điểm đã đồng bộ; cần xử lý riêng."};
      }
      const targetOutbox=new Map((targetSync.outbox||[]).map(v=>[v.item_id,v]));
      for(const v of machNgocSync.outbox.values()) if(!targetOutbox.has(v.item_id)||canonicalJson(v)!==canonicalJson(targetOutbox.get(v.item_id))) return {ok:false,status:409,error_code:"RESTORE_SYNC_OUTBOX_PROTECTED",error:"Không xóa hoặc quay lui gói đồng bộ đang lưu; cần xử lý riêng."};
    }
    return {ok:true};
  }

  _replaceActivityRecords(engine, records, key, prefix, fields, directory, persistMethod) {
    if (!engine) return;
    const next = new Map(records.map(record=>{
      const copy=JSON.parse(JSON.stringify(record));
      for(const field of fields) copy[field]=new Map(copy[field]);
      return [copy[key],copy];
    }));
    // Write all desired records first, then remove obsolete known activity files.
    for(const record of next.values()) engine[persistMethod](record);
    if(directory && fs.existsSync(directory)) {
      const allowed=new RegExp("^"+prefix+"-[0-9a-f]{12}\\.json$");
      for(const name of fs.readdirSync(directory)) if(allowed.test(name)&&!next.has(name.slice(0,-5))) {
        const file=path.join(directory,name);
        if(!fs.lstatSync(file).isFile()) throw new Error("Unexpected activity record type");
        fs.unlinkSync(file);
      }
    }
    engine[key==="exam_id"?"exams":"games"]=next;
  }

  _applyPayload(payload, { store, auth, maintenance, exams, games, internetPolicy, machNgocSync, simulateApplyFailure = false }) {
    // 1. Rooms & room configs
    const nextRoomIds = new Set(payload.rooms.map((r) => r.room_id));
    for (const existingId of [...store.rooms.keys()]) {
      if (!nextRoomIds.has(existingId)) {
        store.rooms.delete(existingId);
      }
    }
    for (const rMeta of payload.rooms) {
      let room = store.rooms.get(rMeta.room_id);
      if (!room) {
        room = store.createRoom(rMeta.room_id, rMeta.name, rMeta.capacity || 40);
        // Restored metadata never reactivates a previously issued session token.
        room.session = {...room.session,session_id:randomId("SES-RESTORED"),active:false,stage:"ket_thuc",ended_at:new Date().toISOString()};
      } else {
        room.name = rMeta.name;
        room.layout.name = rMeta.name;
      }
      room.performance_mode = rMeta.performance_mode || "balanced";
      room.sessionSeq = Math.max(room.sessionSeq, Number(rMeta.sessionSeq)||1);
      store.persistRoomIndex(room);
    }
    if (typeof store.persistRoomsRegistry === "function") {
      store.persistRoomsRegistry();
    }

    // 2. Non-secret RBAC room assignments (preserve existing password hashes!)
    if (auth && Array.isArray(payload.rbac_assignments)) {
      for (const assign of payload.rbac_assignments) {
        const user = auth.users.get(assign.username);
        if (user) {
          user.allowed_rooms = user.role === "admin" ? ["*"] : [...new Set(assign.allowed_rooms || [])];
          if (assign.display_name) user.display_name = assign.display_name;
        }
      }
      if (typeof auth._persistUsers === "function") auth._persistUsers();
    }

    // 3. Maintenance state
    if (maintenance && payload.maintenance) {
      maintenance.importSnapshotState(payload.maintenance, { persist: true });
    }

    // 4. Restore exact archived records on memory AND disk.
    this._replaceActivityRecords(exams,payload.exams,"exam_id","exm",["attempts"],exams?.examsDir,"_persistExam");
    this._replaceActivityRecords(games,payload.games,"game_id","gam",["players","teams"],games?.gamesDir,"_persistGame");

    // 5. Internet Policy & Mạch Ngọc Sync
    if (internetPolicy && payload.internet_policy) {
      internetPolicy.importSnapshotState(payload.internet_policy, { persist: true });
    }
    if (machNgocSync && payload.mach_ngoc_sync) {
      machNgocSync.importSnapshotState(payload.mach_ngoc_sync, { persist: true });
    }
    // Simulated mid-apply failure hook (for deterministic rollback verification in synthetic/test mode)
    if (simulateApplyFailure && this.datasetKind === "synthetic") {
      throw Object.assign(new Error("Lỗi giả lập sau khi ghi các mô-đun trong lúc áp dụng khôi phục (kích hoạt tự động rollback)."), {
        error_code: "SIMULATED_RESTORE_APPLY_FAILURE"
      });
    }

  }

  restoreBackup({
    backupId = null,
    backupData = null,
    confirm = false,
    expectedChecksum = null,
    previewToken = null,
    actorId = "admin",
    simulateApplyFailure = false,
    components
  }) {
    if (confirm !== true) {
      return {
        ok: false,
        status: 400,
        error_code: "CONFIRMATION_REQUIRED",
        error: "Khôi phục sao lưu bắt buộc có xác nhận tường minh (confirm: true) sau khi xem trước."
      };
    }
    const resolved = this.resolveBackupObject({ backupId, backupData });
    if (!resolved.ok) return resolved;
    const backup = resolved.backup;
    const validation = this.validateBackup(backup);
    if (!validation.valid) {
      return {
        ok: false,
        status: 422,
        error_code: validation.error_code,
        error: validation.errors.join(" "),
        errors: validation.errors,
        live_state_modified: false
      };
    }
    if (!expectedChecksum || String(expectedChecksum).trim().toLowerCase() !== backup.checksum_sha256) {
      return {
        ok: false,
        status: 409,
        error_code: "EXPECTED_CHECKSUM_MISMATCH",
        error: "Mã xác nhận expected_checksum không khớp checksum_sha256 của bản sao lưu đã xem trước.",
        live_state_modified: false
      };
    }

    const preview = this.previews.get(previewToken);
    if (!preview || preview.backupId !== backup.backup_id || preview.checksum !== backup.checksum_sha256 ||
        preview.actorId !== actorId || preview.expires < Date.now() || preview.simulateApplyFailure !== (simulateApplyFailure===true) ||
        preview.liveSha !== sha256Hex(canonicalJson(this.capturePayload(components)))) {
      return {ok:false,status:409,error_code:"BACKUP_PREVIEW_REQUIRED_OR_STALE",live_state_modified:false,error:"Xem trước lại đúng bản sao lưu và lựa chọn trên dữ liệu hiện tại."};
    }
    const guard=this._checkRestoreSafety(backup.payload,components);
    if(!guard.ok) return guard;
    this.previews.delete(previewToken);
    const oldRooms = new Map(components.store.rooms);
    const oldState = this.capturePayload(components);
    // Automatically capture a durable pre-restore rollback point before ANY mutation
    const rollbackPoint = this.createBackup({
      label: `Điểm hoàn nguyên trước khi khôi phục ${backup.backup_id}`,
      kind: "pre_restore_rollback",
      createdBy: actorId,
      components
    });

    try {
      this._applyPayload(backup.payload, { ...components, simulateApplyFailure });
      return {
        ok: true,
        status: 200,
        restored_backup_id: backup.backup_id,
        checksum_sha256: backup.checksum_sha256,
        rollback_backup_id: rollbackPoint.backup_id,
        restored_at: new Date().toISOString()
      };
    } catch (err) {
      // Automatic transactional rollback back to pre-restore state
      try {
        components.store.rooms = oldRooms;
        for(const meta of oldState.rooms) {
          const room = oldRooms.get(meta.room_id);
          if(room) {room.session = meta.session; room.sessionSeq=meta.sessionSeq;}
        }
        this._applyPayload(rollbackPoint.payload, { ...components, simulateApplyFailure: false });
      } catch(rollbackErr) {
        return {ok:false,status:500,error_code:"RESTORE_ROLLBACK_FAILED",rolled_back:false,rollback_backup_id:rollbackPoint.backup_id,error:"Khôi phục lỗi; tự hoàn nguyên chưa thành công. Giữ bản sao lưu, cần kiểm tra lưu trữ."};
      }
      return {
        ok: false,
        status: 500,
        error_code: err.error_code || "RESTORE_FAILED_ROLLED_BACK",
        error: `Khôi phục thất bại (${err.message}). Hệ thống đã tự động hoàn nguyên nguyên trạng về điểm '${rollbackPoint.backup_id}'.`,
        rolled_back: true,
        rollback_backup_id: rollbackPoint.backup_id
      };
    }
  }

  rollbackToSnapshot({ rollbackBackupId = null, confirm = false, expectedChecksum = null, previewToken = null, actorId = "admin", components }) {
    const targetId = rollbackBackupId || this.lastRollbackId;
    if (!targetId) {
      return { ok: false, status: 404, error_code: "NO_ROLLBACK_POINT", error: "Chưa có điểm hoàn nguyên nào." };
    }
    const resolved = this.resolveBackupObject({ backupId: targetId });
    if (!resolved.ok) return resolved;
    return this.restoreBackup({
      backupId: targetId,
      confirm,
      expectedChecksum,
      previewToken,
      actorId,
      components
    });
  }
}

module.exports = {
  BackupRestoreManager,
  BACKUP_SCHEMA,
  BACKUP_VERSION
};
