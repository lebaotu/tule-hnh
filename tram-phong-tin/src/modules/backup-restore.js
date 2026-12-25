"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomId, sha256Hex } = require("../common/crypto");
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

    if (this.storageDir) {
      fs.mkdirSync(this._dir(), { recursive: true });
      this._loadFromDisk();
    }
  }

  _dir() {
    return path.join(this.storageDir, "backups");
  }

  _backupFile(backupId) {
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
        const parsed = JSON.parse(stripUtf8Bom(fs.readFileSync(path.join(dir, f), "utf8")));
        if (parsed && parsed.backup_id) {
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
        session: JSON.parse(JSON.stringify(room.session))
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

    return {
      rooms,
      rbac_assignments: rbacAssignments,
      maintenance: maintenance ? maintenance.exportSnapshotState() : null,
      exams: examsList,
      games: gamesList,
      internet_policy: internetPolicy ? internetPolicy.exportSnapshotState() : null,
      mach_ngoc_sync: machNgocSync ? machNgocSync.exportSnapshotState() : null
    };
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
    if (this.storageDir) {
      const file = this._backupFile(backupId);
      if (fs.existsSync(file)) {
        try {
          const parsed = JSON.parse(stripUtf8Bom(fs.readFileSync(file, "utf8")));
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

  previewRestore({ backupId = null, backupData = null, components }) {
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
      } else {
        room.name = rMeta.name;
        room.layout.name = rMeta.name;
      }
      room.performance_mode = rMeta.performance_mode || "balanced";
      room.sessionSeq = rMeta.sessionSeq || room.sessionSeq;
      if (rMeta.session) room.session = JSON.parse(JSON.stringify(rMeta.session));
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

    // Simulated mid-apply failure hook (for deterministic rollback verification in synthetic/test mode)
    if (simulateApplyFailure && this.datasetKind === "synthetic") {
      throw Object.assign(new Error("Lỗi giả lập giữa chừng khi đang áp dụng khôi phục (kích hoạt tự động rollback)."), {
        error_code: "SIMULATED_RESTORE_APPLY_FAILURE"
      });
    }

    // 3. Maintenance state
    if (maintenance && payload.maintenance) {
      maintenance.importSnapshotState(payload.maintenance, { persist: true });
    }

    // 4. Exams & Games (re-hydrate Map fields cleanly)
    if (exams && Array.isArray(payload.exams)) {
      exams.exams = new Map();
      for (const e of payload.exams) {
        if (e && e.exam_id) {
          const copy = JSON.parse(JSON.stringify(e));
          copy.attempts = new Map(Array.isArray(copy.attempts) ? copy.attempts : []);
          exams.exams.set(copy.exam_id, copy);
          if (typeof exams._persistExam === "function") exams._persistExam(copy);
        }
      }
    }
    if (games && Array.isArray(payload.games)) {
      games.games = new Map();
      for (const g of payload.games) {
        if (g && g.game_id) {
          const copy = JSON.parse(JSON.stringify(g));
          copy.players = new Map(Array.isArray(copy.players) ? copy.players : []);
          copy.teams = new Map(Array.isArray(copy.teams) ? copy.teams : []);
          games.games.set(copy.game_id, copy);
          if (typeof games._persistGame === "function") games._persistGame(copy);
        }
      }
    }

    // 5. Internet Policy & Mạch Ngọc Sync
    if (internetPolicy && payload.internet_policy) {
      internetPolicy.importSnapshotState(payload.internet_policy, { persist: true });
    }
    if (machNgocSync && payload.mach_ngoc_sync) {
      machNgocSync.importSnapshotState(payload.mach_ngoc_sync, { persist: true });
    }
  }

  restoreBackup({
    backupId = null,
    backupData = null,
    confirm = false,
    expectedChecksum = null,
    actorId = "admin",
    simulateApplyFailure = false,
    components
  }) {
    if (!confirm) {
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
      this._applyPayload(rollbackPoint.payload, { ...components, simulateApplyFailure: false });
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

  rollbackToSnapshot({ rollbackBackupId = null, confirm = false, actorId = "admin", components }) {
    const targetId = rollbackBackupId || this.lastRollbackId;
    if (!targetId) {
      return { ok: false, status: 404, error_code: "NO_ROLLBACK_POINT", error: "Chưa có điểm hoàn nguyên nào." };
    }
    const resolved = this.resolveBackupObject({ backupId: targetId });
    if (!resolved.ok) return resolved;
    return this.restoreBackup({
      backupId: targetId,
      confirm,
      expectedChecksum: resolved.backup.checksum_sha256,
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
