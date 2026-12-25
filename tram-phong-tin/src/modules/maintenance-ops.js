"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomId, sha256Hex } = require("../common/crypto");
const { createEnvelope, canonicalJson } = require("../common/schema");
const { stripUtf8Bom } = require("../common/network");
const { writeFileDurableSync } = require("./store-utils");

const REPO_ROOT = path.resolve(__dirname, "../../..");
const CONTRACT_001_REL_PATH = "001-quan-li-phong-tin/index.html";

const INCIDENT_STATUSES_001 = new Set(["cho", "dang", "xong"]);
const INCIDENT_TYPES_001 = new Set([
  "Chuột",
  "Bàn phím",
  "Màn hình",
  "Tai nghe",
  "Mạng",
  "Phần mềm",
  "Nguồn / cây máy",
  "Khác"
]);
const INCIDENT_LEVELS_001 = new Set(["Nhẹ", "Trung bình", "Nặng — không học được"]);
const SIMULATED_POWER_ACTIONS = new Set(["reboot_sim", "shutdown_sim"]);

function parseSemver(version) {
  const m = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(String(version || "").trim());
  if (!m) return null;
  return {
    major: Number(m[1]),
    minor: Number(m[2]),
    patch: Number(m[3]),
    prerelease: m[4] || null,
    raw: String(version).trim()
  };
}

function compareSemver(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) return null;
  if (pa.major !== pb.major) return pa.major > pb.major ? 1 : -1;
  if (pa.minor !== pb.minor) return pa.minor > pb.minor ? 1 : -1;
  if (pa.patch !== pb.patch) return pa.patch > pb.patch ? 1 : -1;
  if (pa.prerelease === pb.prerelease) return 0;
  if (pa.prerelease === null) return 1;
  if (pb.prerelease === null) return -1;
  const aa = pa.prerelease.split("."), bb = pb.prerelease.split(".");
  for (let i = 0; i < Math.max(aa.length, bb.length); i++) {
    if (aa[i] === undefined) return -1;
    if (bb[i] === undefined) return 1;
    if (aa[i] === bb[i]) continue;
    const an = /^\d+$/.test(aa[i]), bn = /^\d+$/.test(bb[i]);
    if (an && bn) return BigInt(aa[i]) < BigInt(bb[i]) ? -1 : 1;
    if (an !== bn) return an ? -1 : 1;
    return aa[i] < bb[i] ? -1 : 1;
  }
  return 0;
}

function deviceIdToMachineNumber(deviceId) {
  const m = /^M(\d{1,3})$/i.exec(String(deviceId || "").trim());
  return m ? Number(m[1]) : null;
}

/**
 * Read-only inspection of `001-quan-li-phong-tin/index.html` contract.
 * NEVER writes to or modifies 001. Does NOT depend on unverified PR #10.
 */
function inspect001Contract({ repoRoot = REPO_ROOT } = {}) {
  const filePath = path.resolve(repoRoot, CONTRACT_001_REL_PATH);
  if (!fs.existsSync(filePath)) {
    return {
      source_ref: "repo:001-quan-li-phong-tin",
      read_only: true,
      available: false,
      schema_valid: false,
      errors: ["Không tìm thấy tệp 001-quan-li-phong-tin/index.html."]
    };
  }
  const raw = fs.readFileSync(filePath, "utf8");
  const markers = {
    has_machines_collection: /\bmachines\s*:\s*machines\b/.test(raw),
    has_incidents_collection: /\bincidents\s*:\s*\[/.test(raw),
    has_incident_statuses: raw.includes('status:"cho"') && raw.includes('status:"dang"') && raw.includes('status:"xong"'),
    has_machine_statuses: raw.includes('status:"ok"') && raw.includes('"issue"') && raw.includes('"repair"') && raw.includes('"off"'),
    has_40_seat_layout: /for\(var i=1;i<=40;i\+\+\)/.test(raw)
  };
  const errors = [];
  if (!markers.has_machines_collection) errors.push("Thiếu cấu trúc machines trong 001.");
  if (!markers.has_incidents_collection) errors.push("Thiếu cấu trúc incidents trong 001.");
  if (!markers.has_incident_statuses) errors.push("Thiếu tập trạng thái sự cố cho/dang/xong trong 001.");
  if (!markers.has_machine_statuses) errors.push("Thiếu tập trạng thái máy ok/issue/repair/off trong 001.");

  return {
    source_ref: "repo:001-quan-li-phong-tin",
    contract_version: "001-v1.4.6-readonly",
    read_only: true,
    modified_001: false,
    available: true,
    schema_valid: errors.length === 0,
    errors,
    source_sha256: sha256Hex(raw),
    markers,
    incident_schema_fields: ["id", "machineId", "type", "desc", "level", "status", "cost", "created", "doneDate"],
    status_enum: ["cho", "dang", "xong"],
    level_enum: [...INCIDENT_LEVELS_001],
    type_enum: [...INCIDENT_TYPES_001]
  };
}

/**
 * Module 08 (Bảo trì) & Canary Update Engine (M4):
 * - Durable incident tracking with 001 read-only contract mapping & immutable status history.
 * - Simulated-only power actions (`reboot_sim`, `shutdown_sim`) with mandatory unsaved-work warning
 *   guard; NEVER triggers real OS power commands.
 * - Simulated Canary software update pipeline: register artifact (version + SHA-256) ->
 *   pilot canary rollout -> verify canary health/version/checksum -> confirm room promotion OR rollback.
 */
class MaintenanceOpsEngine {
  constructor({ storageDir = null, datasetKind = "synthetic", schoolYear = "2026-2027", repoRoot = REPO_ROOT, isDeviceRevoked = () => false } = {}) {
    this.storageDir = storageDir ? path.resolve(storageDir) : null;
    this.datasetKind = datasetKind;
    this.schoolYear = schoolYear;
    this.repoRoot = repoRoot;
    this.isDeviceRevoked = isDeviceRevoked;
    this.incidents = new Map(); // incident_id -> record
    this.powerLogs = []; // simulated power audit events
    this.updatePackages = new Map(); // package_id -> simulated release metadata
    this.rollouts = new Map(); // rollout_id -> canary rollout record
    this.deviceVersions = new Map(); // `${roomId}::${deviceId}` -> { current_version, previous_version, updated_at, channel }

    if (this.storageDir) {
      fs.mkdirSync(this._dir(), { recursive: true });
      this._loadFromDisk();
    }
  }

  _dir() {
    return path.join(this.storageDir, "maintenance");
  }

  _stateFile() {
    return path.join(this._dir(), "maintenance-state.json");
  }

  _persist() {
    if (!this.storageDir) return;
    const data = this.exportSnapshotState();
    writeFileDurableSync(this._stateFile(), JSON.stringify(data, null, 2));
  }

  _loadFromDisk() {
    const file = this._stateFile();
    if (!fs.existsSync(file)) return;
    try {
      const parsed = JSON.parse(stripUtf8Bom(fs.readFileSync(file, "utf8")));
      this.importSnapshotState(parsed, { persist: false });
    } catch {
      // ignore corrupted optional bootstrap cache
    }
  }

  exportSnapshotState() {
    return {
      schema: "tram-phong-tin-maintenance-v1",
      dataset_kind: this.datasetKind,
      school_year: this.schoolYear,
      incidents: [...this.incidents.values()],
      power_logs: [...this.powerLogs],
      update_packages: [...this.updatePackages.values()],
      rollouts: [...this.rollouts.values()],
      device_versions: Object.fromEntries(this.deviceVersions.entries())
    };
  }

  importSnapshotState(snapshot, { persist = true } = {}) {
    if (!snapshot || typeof snapshot !== "object") {
      throw new Error("Dữ liệu trạng thái bảo trì không hợp lệ.");
    }
    this.incidents = new Map();
    for (const inc of Array.isArray(snapshot.incidents) ? snapshot.incidents : []) {
      if (inc && inc.incident_id) this.incidents.set(inc.incident_id, JSON.parse(JSON.stringify(inc)));
    }
    this.powerLogs = Array.isArray(snapshot.power_logs) ? JSON.parse(JSON.stringify(snapshot.power_logs)) : [];
    this.updatePackages = new Map();
    for (const pkg of Array.isArray(snapshot.update_packages) ? snapshot.update_packages : []) {
      if (pkg && pkg.package_id) this.updatePackages.set(pkg.package_id, JSON.parse(JSON.stringify(pkg)));
    }
    this.rollouts = new Map();
    for (const r of Array.isArray(snapshot.rollouts) ? snapshot.rollouts : []) {
      if (r && r.rollout_id) this.rollouts.set(r.rollout_id, JSON.parse(JSON.stringify(r)));
    }
    this.deviceVersions = new Map();
    if (snapshot.device_versions && typeof snapshot.device_versions === "object") {
      for (const [k, v] of Object.entries(snapshot.device_versions)) {
        this.deviceVersions.set(k, JSON.parse(JSON.stringify(v)));
      }
    }
    if (persist) this._persist();
  }

  inspect001Contract() {
    return inspect001Contract({ repoRoot: this.repoRoot });
  }

  // --- Incident Reporting & History (001 read-only compatible) ---
  createIncident({
    roomId,
    deviceId,
    sessionId = null,
    type = "Khác",
    description,
    level = "Trung bình",
    reportedBy = "teacher"
  }) {
    const cleanType = String(type || "Khác").trim();
    if (!INCIDENT_TYPES_001.has(cleanType)) {
      return {
        ok: false,
        status: 400,
        error_code: "INVALID_INCIDENT_TYPE",
        error: `Loại sự cố '${cleanType}' không thuộc danh mục hợp đồng 001.`
      };
    }
    const cleanLevel = String(level || "Trung bình").trim();
    if (!INCIDENT_LEVELS_001.has(cleanLevel)) {
      return {
        ok: false,
        status: 400,
        error_code: "INVALID_INCIDENT_LEVEL",
        error: `Mức độ sự cố '${cleanLevel}' không hợp lệ (Nhẹ / Trung bình / Nặng — không học được).`
      };
    }
    const desc = String(description || "").trim();
    if (desc.length < 3 || desc.length > 500) {
      return {
        ok: false,
        status: 400,
        error_code: "INVALID_INCIDENT_DESCRIPTION",
        error: "Mô tả sự cố phải dài 3–500 ký tự."
      };
    }
    const now = new Date().toISOString();
    const incidentId = randomId("INC");
    const machineNum = deviceIdToMachineNumber(deviceId);
    const record = {
      incident_id: incidentId,
      room_id: roomId,
      device_id: deviceId,
      machine_number_001: machineNum,
      session_id: sessionId,
      school_year: this.schoolYear,
      dataset_kind: this.datasetKind,
      type: cleanType,
      description: desc,
      level: cleanLevel,
      status: "cho",
      cost: 0,
      created_at: now,
      created_date_001: now.slice(0, 10),
      done_date_001: "",
      reported_by: reportedBy,
      contract_001_readonly: true,
      history: [
        {
          at: now,
          actor: reportedBy,
          from_status: null,
          to_status: "cho",
          note: "Tiếp nhận báo hỏng mới."
        }
      ]
    };
    this.incidents.set(incidentId, record);
    this._persist();
    return { ok: true, status: 201, incident: record };
  }

  updateIncident({ roomId, incidentId, status = null, cost = null, note = "", actorId = "teacher" }) {
    const inc = this.incidents.get(incidentId);
    if (!inc || inc.room_id !== roomId) {
      return { ok: false, status: 404, error_code: "INCIDENT_NOT_FOUND", error: "Không tìm thấy phiếu sự cố trong phòng này." };
    }
    const now = new Date().toISOString();
    const prevStatus = inc.status;
    let nextStatus = prevStatus;
    if (status !== null && status !== undefined) {
      const s = String(status).trim();
      if (!INCIDENT_STATUSES_001.has(s)) {
        return { ok: false, status: 400, error_code: "INVALID_INCIDENT_STATUS", error: "Trạng thái sự cố chỉ nhận 'cho', 'dang', hoặc 'xong'." };
      }
      nextStatus = s;
    }
    if (cost !== null && cost !== undefined) {
      const c = Number(cost);
      if (!Number.isFinite(c) || c < 0) {
        return { ok: false, status: 400, error_code: "INVALID_INCIDENT_COST", error: "Chi phí sửa chữa phải là số không âm." };
      }
      inc.cost = Math.round(c);
    }
    inc.status = nextStatus;
    inc.updated_at = now;
    if (nextStatus === "xong") {
      inc.done_date_001 = now.slice(0, 10);
    } else if (prevStatus === "xong" && nextStatus !== "xong") {
      inc.done_date_001 = "";
    }
    inc.history.push({
      at: now,
      actor: actorId,
      from_status: prevStatus,
      to_status: nextStatus,
      cost: inc.cost,
      note: String(note || "").trim().slice(0, 300) || `Cập nhật trạng thái ${prevStatus} -> ${nextStatus}`
    });
    this._persist();
    return { ok: true, status: 200, incident: inc };
  }

  listIncidents(roomId, { deviceId = null, status = null } = {}) {
    let list = [...this.incidents.values()].filter((i) => i.room_id === roomId);
    if (deviceId) list = list.filter((i) => i.device_id === deviceId);
    if (status) list = list.filter((i) => i.status === status);
    return list.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  }

  openIncidentCountByDevice(roomId) {
    const map = new Map();
    for (const inc of this.incidents.values()) {
      if (inc.room_id === roomId && inc.status !== "xong") {
        map.set(inc.device_id, (map.get(inc.device_id) || 0) + 1);
      }
    }
    return map;
  }

  /**
   * Exports room incidents in read-only 001-compatible contract envelope
   * WITHOUT writing to or modifying 001-quan-li-phong-tin/.
   */
  export001ContractPayload({ roomId, sessionId = null, seq = 1 }) {
    const contractCheck = this.inspect001Contract();
    const roomIncidents = this.listIncidents(roomId);
    const records001 = roomIncidents.map((inc) => ({
      id: inc.incident_id,
      machineId: inc.machine_number_001,
      device_id: inc.device_id,
      type: inc.type,
      desc: inc.description,
      level: inc.level,
      status: inc.status,
      cost: inc.cost,
      created: inc.created_date_001,
      doneDate: inc.done_date_001
    }));
    const envelope = createEnvelope({
      productCode: "tram-phong-tin",
      component: "module-08-maintenance",
      roomId,
      deviceId: "HUB",
      sessionId,
      schoolYear: this.schoolYear,
      datasetKind: this.datasetKind,
      seq,
      payload: {
        target_contract: "001-quan-li-phong-tin",
        read_only_contract_verified: contractCheck.schema_valid,
        contract_001_sha256: contractCheck.source_sha256 || null,
        total_incidents: records001.length,
        open_incidents: records001.filter((x) => x.status !== "xong").length,
        incidents_001: records001
      }
    });
    return { envelope, contract_check: contractCheck };
  }

  // --- Device Health & Telemetry Summary ---
  buildRoomHealthSummary(room, { exams = null, games = null } = {}) {
    const openMap = this.openIncidentCountByDevice(room.room_id);
    const activeExams = exams
      ? [...exams.exams.values()].filter((e) => e.room_id === room.room_id && e.status === "active")
      : [];
    const activeGames = games
      ? [...games.games.values()].filter((g) => g.room_id === room.room_id && g.status !== "finished")
      : [];

    const devices = [];
    let onlineCount = 0;
    let offlineCount = 0;
    let faultCount = 0;
    let unsavedRiskCount = 0;

    for (const d of room.devices.values()) {
      const openIncidents = openMap.get(d.device_id) || 0;
      const verRec = this.deviceVersions.get(`${room.room_id}::${d.device_id}`);
      const effectiveVersion = (verRec && verRec.current_version) || d.agent_version || "0.3.0-m3";
      const hasExamDraftRisk = activeExams.some((e) => {
        const att = e.attempts && typeof e.attempts.get === "function" ? e.attempts.get(d.device_id) : null;
        return Boolean(att && att.status !== "submitted");
      });
      const hasQueueRisk = Number(d.offline_queue_depth || 0) > 0;
      const hasUnsavedWorkRisk = hasExamDraftRisk || hasQueueRisk || activeGames.length > 0;

      if (d.status === "online") onlineCount++;
      else offlineCount++;
      if (openIncidents > 0) faultCount++;
      if (hasUnsavedWorkRisk && d.status === "online") unsavedRiskCount++;

      devices.push({
        device_id: d.device_id,
        label: d.label,
        group_id: d.group_id,
        status: d.status,
        revoked: Boolean(d.revoked),
        last_seen: d.last_seen,
        software_version: effectiveVersion,
        open_incidents: openIncidents,
        health_status: openIncidents > 0 ? "fault" : d.status === "online" ? "healthy" : "offline",
        offline_queue_depth: Number(d.offline_queue_depth || 0),
        has_unsaved_work_risk: hasUnsavedWorkRisk
      });
    }

    return {
      room_id: room.room_id,
      room_name: room.name,
      performance_mode: room.performance_mode || "balanced",
      session_active: Boolean(room.session && room.session.active),
      session_id: room.session ? room.session.session_id : null,
      counts: {
        total: devices.length,
        online: onlineCount,
        offline: offlineCount,
        fault: faultCount,
        unsaved_work_risk: unsavedRiskCount,
        open_incidents: this.listIncidents(room.room_id).filter((i) => i.status !== "xong").length
      },
      active_exams_count: activeExams.length,
      active_games_count: activeGames.length,
      real_os_power_enabled: false,
      devices
    };
  }

  // --- Simulated-Only Power Actions with Unsaved-Work Preservation Guard ---
  executeSimulatedPowerAction({
    room,
    action,
    targetDeviceIds = [],
    acknowledgeUnsavedWorkWarning = false,
    actorId = "teacher",
    exams = null,
    games = null
  }) {
    if (!SIMULATED_POWER_ACTIONS.has(action)) {
      return {
        ok: false,
        status: 400,
        error_code: "INVALID_POWER_ACTION",
        error: "Hành động nguồn mô phỏng chỉ hỗ trợ 'reboot_sim' hoặc 'shutdown_sim'. Không mở lệnh nguồn OS thật."
      };
    }
    if (!Array.isArray(targetDeviceIds) || targetDeviceIds.length === 0) {
      return {
        ok: false,
        status: 400,
        error_code: "EMPTY_POWER_TARGETS",
        error: "Cần chọn ít nhất một thiết bị hợp lệ cho thao tác mô phỏng."
      };
    }

    const health = this.buildRoomHealthSummary(room, { exams, games });
    const byId = new Map(health.devices.map((d) => [d.device_id, d]));
    const atRisk = [];
    for (const id of targetDeviceIds) {
      const d = byId.get(id);
      if (d && d.has_unsaved_work_risk) {
        atRisk.push({
          device_id: id,
          offline_queue_depth: d.offline_queue_depth,
          active_exams_count: health.active_exams_count,
          active_games_count: health.active_games_count
        });
      }
    }

    if (atRisk.length > 0 && !acknowledgeUnsavedWorkWarning) {
      return {
        ok: false,
        status: 409,
        error_code: "UNSAVED_WORK_WARNING",
        error: `Cảnh báo giữ bài: phát hiện ${atRisk.length} máy đang có bài thi/trò chơi hoặc hàng đợi chưa nộp xong. Hãy lưu/chốt bài trước hoặc xác nhận tường minh 'acknowledge_unsaved_work_warning: true'.`,
        at_risk_devices: atRisk,
        simulated: true,
        real_os_power_executed: false
      };
    }

    const now = new Date().toISOString();
    const event = {
      power_event_id: randomId("PWR"),
      room_id: room.room_id,
      action,
      target_devices: [...targetDeviceIds],
      at_risk_devices_acknowledged: atRisk.map((x) => x.device_id),
      warning_displayed: atRisk.length > 0,
      simulated: true,
      simulation_badge: "MÔ PHỎNG — KHÔNG TẮT/KHỞI ĐỘNG OS THẬT",
      real_os_power_executed: false,
      actor_id: actorId,
      executed_at: now
    };
    this.powerLogs.push(event);
    if (this.powerLogs.length > 200) this.powerLogs.shift();
    this._persist();
    return { ok: true, status: 200, event };
  }

  // --- Canary Software Update Pipeline (Simulated Artifacts + Version & Checksum Verification) ---
  registerSimulatedUpdatePackage({
    version,
    minCompatibleVersion = "0.1.0",
    channel = "canary",
    simulatedContent = null,
    expectedSha256 = null,
    releaseNotes = "",
    registeredBy = "admin"
  }) {
    if (!parseSemver(version)) {
      return {
        ok: false,
        status: 400,
        error_code: "INVALID_SEMVER",
        error: `Phiên bản '${version}' không đúng chuẩn semver (x.y.z).`
      };
    }
    if (!parseSemver(minCompatibleVersion)) {
      return {
        ok: false,
        status: 400,
        error_code: "INVALID_MIN_VERSION",
        error: `Phiên bản tương thích tối thiểu '${minCompatibleVersion}' không hợp lệ.`
      };
    }
    const payloadStr =
      simulatedContent !== null && simulatedContent !== undefined
        ? String(simulatedContent)
        : `SIMULATED_AGENT_PACKAGE::v${version}::${channel}`;
    const computedSha = sha256Hex(payloadStr);
    if (expectedSha256 && String(expectedSha256).trim().toLowerCase() !== computedSha) {
      return {
        ok: false,
        status: 422,
        error_code: "PACKAGE_CHECKSUM_MISMATCH",
        error: "SHA-256 gói cập nhật giả lập không khớp nội dung khai báo."
      };
    }

    const pkgId = randomId("UPD");
    const record = {
      package_id: pkgId,
      version: String(version).trim(),
      min_compatible_version: String(minCompatibleVersion).trim(),
      channel: String(channel || "canary").trim(),
      sha256: computedSha,
      size_bytes: Buffer.byteLength(payloadStr, "utf8"),
      release_notes: String(releaseNotes || "").trim().slice(0, 400),
      simulated_artifact: true,
      real_os_installer_executed: false,
      registered_by: registeredBy,
      registered_at: new Date().toISOString()
    };
    this.updatePackages.set(pkgId, record);
    this._persist();
    return { ok: true, status: 201, package: record };
  }

  _currentDeviceVersion(room, did) {
    const dev = room.devices.get(did);
    const tracked = this.deviceVersions.get(`${room.room_id}::${did}`)?.current_version;
    const actual = dev?.agent_version;
    if (tracked && actual && compareSemver(actual, tracked) > 0) return actual;
    return tracked || actual || "0.3.0-m3";
  }

  _validateUpgrade(room, did, pkg) {
    const dev = room.devices.get(did);
    if (!dev || dev.revoked || this.isDeviceRevoked(room.room_id,did)) return { ok: false, status: 404, error_code: "DEVICE_NOT_FOUND", error: "Máy không tồn tại hoặc đã thu hồi." };
    const version = this._currentDeviceVersion(room, did);
    const min = compareSemver(version, pkg.min_compatible_version);
    const up = compareSemver(pkg.version, version);
    if (min === null || up === null || min < 0) return { ok: false, status: 409, error_code: "INCOMPATIBLE_BASE_VERSION", error: "Phiên bản cơ sở không tương thích." };
    if (up <= 0) return { ok: false, status: 409, error_code: "DOWNGRADE_OR_SAME_VERSION_BLOCKED", error: "Chặn hạ cấp hoặc cài trùng phiên bản." };
    return { ok: true, version };
  }

  startCanaryRollout({ room, packageId, pilotDeviceIds = [], startedBy = "admin" }) {
    const pkg = this.updatePackages.get(packageId);
    if (!pkg) {
      return { ok: false, status: 404, error_code: "UPDATE_PACKAGE_NOT_FOUND", error: "Không tìm thấy gói cập nhật giả lập." };
    }
    const pilots = [...new Set(Array.isArray(pilotDeviceIds) ? pilotDeviceIds : [])];
    if (pilots.length === 0 || pilots.length > 5) {
      return {
        ok: false,
        status: 400,
        error_code: "INVALID_CANARY_PILOT_SIZE",
        error: "Thí điểm canary bắt buộc chọn từ 1 đến 5 máy trước khi mở rộng toàn phòng."
      };
    }

    const deviceSnapshots = Object.create(null);
    for (const did of pilots) {
      const check = this._validateUpgrade(room, did, pkg);
      if (!check.ok) return check;
      const existingVer = check.version;
      deviceSnapshots[did] = {
        device_id: did,
        previous_version: existingVer,
        target_version: pkg.version,
        stage: "canary_staged",
        checksum_verified: false,
        health_ok: null,
        updated_at: null
      };
    }

    const rolloutId = randomId("CAN");
    const now = new Date().toISOString();
    const rollout = {
      rollout_id: rolloutId,
      room_id: room.room_id,
      package_id: pkg.package_id,
      target_version: pkg.version,
      expected_sha256: pkg.sha256,
      status: "canary_in_progress",
      simulated: true,
      real_os_installer_executed: false,
      pilot_device_ids: pilots,
      promoted_device_ids: [],
      devices: deviceSnapshots,
      started_by: startedBy,
      started_at: now,
      history: [{ at: now, actor: startedBy, event: "canary_started", pilots }]
    };
    this.rollouts.set(rolloutId, rollout);
    this._persist();
    return { ok: true, status: 201, rollout };
  }

  verifyCanaryDevice({ room, rolloutId, deviceId, reportedSha256, reportedVersion, healthOk = true, actorId = "admin" }) {
    const rollout = this.rollouts.get(rolloutId);
    if (!rollout || rollout.room_id !== room.room_id) {
      return { ok: false, status: 404, error_code: "ROLLOUT_NOT_FOUND", error: "Không tìm thấy đợt cập nhật canary trong phòng." };
    }
    if (rollout.status !== "canary_in_progress" || !rollout.pilot_device_ids.includes(deviceId)) {
      return { ok: false, status: 409, error_code: "CANARY_PHASE_INVALID", error: "Không nhận xác minh ngoài pha canary đang diễn ra." };
    }
    const devEntry = rollout.devices[deviceId];
    if (!devEntry || devEntry.stage !== "canary_staged") {
      return { ok: false, status: 400, error_code: "NOT_A_CANARY_DEVICE", error: `Máy '${deviceId}' không thuộc nhóm thí điểm của đợt này.` };
    }

    const pkg = this.updatePackages.get(rollout.package_id);
    const upgrade = pkg && this._validateUpgrade(room, deviceId, pkg);
    if (!upgrade?.ok || upgrade.version !== devEntry.previous_version) {
      return { ok: false, status: 409, error_code: "CANARY_BASE_CHANGED", error: "Máy đã đổi phiên bản hoặc quyền kể từ lúc thí điểm." };
    }
    const now = new Date().toISOString();
    const checksumOk = String(reportedSha256 || "").trim().toLowerCase() === rollout.expected_sha256;
    const versionOk = String(reportedVersion || "").trim() === rollout.target_version;
    devEntry.checksum_verified = checksumOk;
    devEntry.health_ok = Boolean(healthOk);
    devEntry.updated_at = now;

    if (!checksumOk || !versionOk || !healthOk) {
      devEntry.stage = "canary_failed";
      rollout.status = "canary_failed";
      rollout.history.push({
        at: now,
        actor: actorId,
        event: "canary_verification_failed",
        device_id: deviceId,
        checksum_ok: checksumOk,
        version_ok: versionOk,
        health_ok: Boolean(healthOk)
      });
      this._persist();
      return {
        ok: false,
        status: 422,
        error_code: !checksumOk ? "CANARY_CHECKSUM_MISMATCH" : !versionOk ? "CANARY_VERSION_MISMATCH" : "CANARY_HEALTH_FAILED",
        error: `Xác minh canary thất bại trên máy '${deviceId}' — chặn mở rộng toàn phòng.`,
        rollout
      };
    }

    devEntry.stage = "canary_verified";
    this.deviceVersions.set(`${room.room_id}::${deviceId}`, {
      current_version: rollout.target_version,
      previous_version: devEntry.previous_version,
      updated_at: now,
      rollout_id: rolloutId,
      channel: "canary_sim"
    });
    const devObj = room.devices.get(deviceId);
    if (devObj) devObj.agent_version = rollout.target_version;

    const allPilotsVerified = rollout.pilot_device_ids.every(
      (pid) => rollout.devices[pid] && rollout.devices[pid].stage === "canary_verified"
    );
    if (allPilotsVerified) {
      rollout.status = "canary_verified";
    }
    rollout.history.push({
      at: now,
      actor: actorId,
      event: "canary_device_verified",
      device_id: deviceId,
      version: rollout.target_version
    });
    this._persist();
    return { ok: true, status: 200, rollout };
  }

  promoteCanaryRollout({ room, rolloutId, waveDeviceIds = [], confirm = false, actorId = "admin" }) {
    const rollout = this.rollouts.get(rolloutId);
    if (!rollout || rollout.room_id !== room.room_id) {
      return { ok: false, status: 404, error_code: "ROLLOUT_NOT_FOUND", error: "Không tìm thấy đợt cập nhật canary." };
    }
    if (confirm !== true) {
      return {
        ok: false,
        status: 400,
        error_code: "CONFIRMATION_REQUIRED",
        error: "Mở rộng đợt cập nhật canary sang các máy khác bắt buộc có xác nhận tường minh (confirm: true)."
      };
    }
    if (rollout.status !== "canary_verified") {
      return {
        ok: false,
        status: 409,
        error_code: "CANARY_NOT_VERIFIED",
        error: `Không thể mở rộng khi canary chưa đạt xác minh (trạng thái hiện tại: '${rollout.status}').`
      };
    }
    const pkg = this.updatePackages.get(rollout.package_id);
    if (!pkg || !Array.isArray(waveDeviceIds)) return { ok: false, status: 400, error_code: "INVALID_WAVE" };
    // All-or-nothing: reject unknown/pilot/revoked/incompatible targets before changing any device.
    const targets = waveDeviceIds.length ? [...new Set(waveDeviceIds)] : [...room.devices.keys()].filter(id => !rollout.pilot_device_ids.includes(id));
    if (!targets.length || targets.some(id => rollout.pilot_device_ids.includes(id))) return { ok: false, status: 400, error_code: "INVALID_WAVE" };
    for (const id of rollout.pilot_device_ids) {
      const tracked = this.deviceVersions.get(`${room.room_id}::${id}`);
      if (!room.devices.has(id) || room.devices.get(id).revoked || this.isDeviceRevoked(room.room_id,id) || tracked?.rollout_id !== rolloutId || this._currentDeviceVersion(room,id) !== rollout.target_version) {
        return { ok: false, status: 409, error_code: "CANARY_BASE_CHANGED" };
      }
    }
    const versions = new Map();
    for (const id of targets) {
      const checked = this._validateUpgrade(room,id,pkg);
      if (!checked.ok) return checked;
      versions.set(id, checked.version);
    }
    const now = new Date().toISOString();
    for (const did of targets) {
      const devObj = room.devices.get(did);
      const key = `${room.room_id}::${did}`;
      const prevVer = versions.get(did);
      rollout.devices[did] = {
        device_id: did,
        previous_version: prevVer,
        target_version: rollout.target_version,
        stage: "promoted_sim",
        checksum_verified: true,
        health_ok: true,
        updated_at: now
      };
      this.deviceVersions.set(key, {
        current_version: rollout.target_version,
        previous_version: prevVer,
        updated_at: now,
        rollout_id: rolloutId,
        channel: "promoted_sim"
      });
      if (devObj) devObj.agent_version = rollout.target_version;
    }
    rollout.promoted_device_ids = [...new Set([...rollout.promoted_device_ids, ...targets])];
    rollout.status = "promoted_sim";
    rollout.history.push({ at: now, actor: actorId, event: "canary_promoted", count: targets.length });
    this._persist();
    return { ok: true, status: 200, rollout };
  }

  rollbackCanaryRollout({ room, rolloutId, actorId = "admin", reason = "Quản trị hoàn nguyên canary" }) {
    const rollout = this.rollouts.get(rolloutId);
    if (!rollout || rollout.room_id !== room.room_id) {
      return { ok: false, status: 404, error_code: "ROLLOUT_NOT_FOUND", error: "Không tìm thấy đợt cập nhật canary." };
    }
    if (rollout.status === "rolled_back") return { ok: false, status: 409, error_code: "CANARY_PHASE_INVALID" };
    const now = new Date().toISOString();
    const rolledBackDevices = [];
    const skippedDevices = [];
    for (const [did, entry] of Object.entries(rollout.devices)) {
      const key = `${room.room_id}::${did}`;
      const current = this.deviceVersions.get(key);
      const devObj = room.devices.get(did);
      if (!devObj || devObj.revoked || this.isDeviceRevoked(room.room_id,did) || current?.rollout_id !== rolloutId || this._currentDeviceVersion(room,did) !== entry.target_version || !["canary_verified","promoted_sim"].includes(entry.stage)) {
        skippedDevices.push(did);
        continue;
      }
      const prevVer = entry.previous_version;
      this.deviceVersions.set(key, {
        current_version: prevVer,
        previous_version: entry.target_version,
        updated_at: now,
        channel: "rolled_back_sim"
      });
      devObj.agent_version = prevVer;
      entry.stage = "rolled_back";
      entry.updated_at = now;
      rolledBackDevices.push({ device_id: did, restored_version: prevVer });
    }
    rollout.status = "rolled_back";
    rollout.history.push({ at: now, actor: actorId, event: "canary_rolled_back", reason, count: rolledBackDevices.length });
    this._persist();
    return { ok: true, status: 200, rollout, rolled_back_devices: rolledBackDevices, skipped_devices: skippedDevices };
  }
}

module.exports = {
  MaintenanceOpsEngine,
  inspect001Contract,
  parseSemver,
  compareSemver,
  INCIDENT_STATUSES_001,
  INCIDENT_TYPES_001,
  INCIDENT_LEVELS_001,
  SIMULATED_POWER_ACTIONS
};
