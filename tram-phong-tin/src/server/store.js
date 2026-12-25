"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomId, sha256Hex } = require("../common/crypto");
const { createEnvelope, AntiStaleWatermarkGuard } = require("../common/schema");

const LESSON_STAGES = [
  { id: "vao_lop", label: "Vào lớp", order: 1, hint: "Điểm danh máy, kiểm tra sẵn sàng M01–M40" },
  { id: "huong_dan", label: "Hướng dẫn", order: 2, hint: "Thu hút chú ý, chiếu mẫu hoặc gửi hướng dẫn" },
  { id: "thuc_hanh", label: "Thực hành", order: 3, hint: "Phát gói học liệu SB3/JSON, HS thực hành trên máy" },
  { id: "ho_tro", label: "Hỗ trợ", order: 4, hint: "Xem màn hình chọn / hỗ trợ minh bạch theo yêu cầu" },
  { id: "nop_bai", label: "Nộp bài", order: 5, hint: "Thu bài có biên nhận receipt + kiểm tra SHA-256" },
  { id: "ket_thuc", label: "Kết thúc", order: 6, hint: "Tự động mở khóa fail-safe, dừng chia sẻ, xuất tổng kết" }
];

const SYNTHETIC_STUDENT_ALIASES = Array.from({ length: 40 }, (_, i) => `HS-Mẫu-${String(i + 1).padStart(2, "0")}`);

function sanitizeFilename(name, fallback = "tep.bin") {
  const base = path.basename(String(name || fallback)).replace(/[^a-zA-Z0-9._-]/g, "_");
  return base.slice(0, 120) || fallback;
}

/**
 * Atomic, fsync-backed write so files & receipts survive process restart cleanly.
 */
function writeFileDurableSync(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`;
  const fd = fs.openSync(tmpPath, "w", 0o600);
  try {
    if (Buffer.isBuffer(data)) {
      fs.writeSync(fd, data, 0, data.length, 0);
    } else {
      const buf = Buffer.from(String(data), "utf8");
      fs.writeSync(fd, buf, 0, buf.length, 0);
    }
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmpPath, filePath);
}

function buildRoomLayout(roomId, name, capacity = 40) {
  // Mirrors 5 vertical columns x 8 seats classroom layout:
  // Col 1 (M01-M08) | Aisle 1 | Col 2 (M09-M16) + Col 3 (M17-M24) | Aisle 2 | Col 4 (M25-M32) + Col 5 (M33-M40)
  const seats = [];
  const rowsPerCol = 8;
  const cols = Math.ceil(capacity / rowsPerCol);
  for (let i = 1; i <= capacity; i++) {
    const col = Math.floor((i - 1) / rowsPerCol) + 1;
    const row = ((i - 1) % rowsPerCol) + 1;
    const deviceId = `M${String(i).padStart(2, "0")}`;
    seats.push({
      device_id: deviceId,
      label: `Máy ${String(i).padStart(2, "0")}`,
      col,
      row,
      group_id: `TO-${col}`,
      group_label: `Tổ ${col}`
    });
  }
  return {
    room_id: roomId,
    name,
    capacity,
    columns: cols,
    rows_per_column: rowsPerCol,
    aisles_after_columns: [1, 3],
    front_landmarks: ["teacher_desk", "board_projector", "door"],
    seats
  };
}

function defaultDeviceState() {
  return {
    lock_state: "unlocked",
    focus_mode: false,
    screen_share_state: "idle",
    screen_share_banner: null,
    last_notice: null,
    active_app: null
  };
}

class ClassroomStore {
  constructor({ datasetKind = "synthetic", schoolYear = "2026-2027", storageDir = null } = {}) {
    this.datasetKind = datasetKind;
    this.schoolYear = schoolYear;
    this.storageDir = storageDir ? path.resolve(storageDir) : null;
    this.rooms = new Map();
    this.bridgeGuard = new AntiStaleWatermarkGuard(datasetKind);
    this.bridgeExportSeq = new Map();

    // Seed two isolated synthetic rooms to prove multi-room support & cross-room isolation
    this.createRoom("ROOM-DEMO-01", "Phòng Tin 01 (Dữ liệu mẫu)", 40);
    this.createRoom("ROOM-DEMO-02", "Phòng Tin 02 (Dự phòng đa phòng — Mẫu)", 24);

    if (this.storageDir) {
      fs.mkdirSync(this.storageDir, { recursive: true });
      this.loadFromDisk();
    }
  }

  createRoom(roomId, name, capacity = 40) {
    const layout = buildRoomLayout(roomId, name, capacity);
    const devices = new Map();
    for (let idx = 0; idx < layout.seats.length; idx++) {
      const seat = layout.seats[idx];
      devices.set(seat.device_id, {
        device_id: seat.device_id,
        label: seat.label,
        room_id: roomId,
        col: seat.col,
        row: seat.row,
        group_id: seat.group_id,
        group_label: seat.group_label,
        status: "offline",
        registered: false,
        revoked: false,
        endpoint_host: null,
        runtime_mode: "unregistered",
        simulated: true,
        // Separated Desired State (Hub command plane) vs Reported State (Agent ACK/heartbeat plane)
        desired_state: defaultDeviceState(),
        desired_state_version: 0,
        reported_state: defaultDeviceState(),
        applied_state_version: 0,
        last_heartbeat_seq: 0,
        reported_at: null,
        sync_status: "synced",
        // Top-level convenience fields reflect authoritative desired/applied state clearly
        lock_state: "unlocked",
        focus_mode: false,
        screen_share_state: "idle",
        screen_share_banner: null,
        last_notice: null,
        active_app: null,
        student_alias: SYNTHETIC_STUDENT_ALIASES[idx] || `HS-Mẫu-${idx + 1}`,
        last_seen: null,
        last_seen_ms: 0,
        agent_version: null,
        offline_queue_depth: 0,
        submitted_count: 0
      });
    }

    const room = {
      room_id: roomId,
      name,
      performance_mode: "balanced",
      layout,
      devices,
      sessionSeq: 1,
      session: {
        session_id: `SES-${roomId}-001`,
        class_name: "Lớp mẫu 4/A",
        lesson_title: "Bài mẫu: Lập trình kéo thả Scratch & nộp sản phẩm LAN",
        teacher_id: "gv-demo-01",
        stage: "vao_lop",
        started_at: new Date().toISOString(),
        ended_at: null,
        active: true
      },
      screenshare: {
        active: false,
        mode: null,
        source_device_id: null,
        targets: [],
        banner_text: null,
        started_at: null,
        expires_at: null
      },
      packages: new Map(),
      deliveries: new Map(),
      commandAcks: new Map(), // command_id -> Map<device_id, ack>
      submissionsByClientId: new Map(), // client_submission_id -> { receipt, storage_relpath }
      submissionsByReceiptId: new Map(), // receipt_id -> { receipt, storage_relpath }
      submissionsList: [],
      incidents: []
    };

    this.rooms.set(roomId, room);
    return room;
  }

  registerRoom({ roomId, name, capacity = 40, performanceMode = "balanced" }) {
    const cleanId = String(roomId || "").trim().toUpperCase();
    if (!/^ROOM-[A-Z0-9_-]{2,32}$/.test(cleanId)) {
      throw Object.assign(new Error("Mã phòng phải theo dạng ROOM-XXX (chữ in hoa, số, _, -)."), {
        status: 400,
        error_code: "INVALID_ROOM_ID"
      });
    }
    if (this.rooms.has(cleanId)) {
      throw Object.assign(new Error(`Phòng '${cleanId}' đã tồn tại.`), { status: 409, error_code: "ROOM_ALREADY_EXISTS" });
    }
    const cap = Number(capacity);
    if (!Number.isInteger(cap) || cap < 1 || cap > 60) {
      throw Object.assign(new Error("Sức chứa phòng phải là số nguyên từ 1 đến 60 máy."), {
        status: 400,
        error_code: "INVALID_ROOM_CAPACITY"
      });
    }
    const mode = String(performanceMode || "balanced").trim();
    if (!["light", "balanced", "high"].includes(mode)) {
      throw Object.assign(new Error("Chế độ hiệu năng chỉ nhận light, balanced hoặc high."), {
        status: 400,
        error_code: "INVALID_PERFORMANCE_MODE"
      });
    }
    const room = this.createRoom(cleanId, String(name || cleanId).trim().slice(0, 100), cap);
    room.performance_mode = mode;
    this.persistRoomsRegistry();
    this.persistRoomIndex(room);
    return room;
  }

  updateRoomConfig(roomId, { name = null, performanceMode = null } = {}) {
    const room = this.rooms.get(roomId);
    if (!room) {
      throw Object.assign(new Error(`Không tìm thấy phòng '${roomId}'.`), { status: 404, error_code: "ROOM_NOT_FOUND" });
    }
    if (name !== null && name !== undefined) {
      const cleanName = String(name).trim().slice(0, 100);
      if (!cleanName) throw Object.assign(new Error("Tên phòng không được để trống."), { status: 400 });
      room.name = cleanName;
      room.layout.name = cleanName;
    }
    if (performanceMode !== null && performanceMode !== undefined) {
      const mode = String(performanceMode).trim();
      if (!["light", "balanced", "high"].includes(mode)) {
        throw Object.assign(new Error("Chế độ hiệu năng chỉ nhận light, balanced hoặc high."), {
          status: 400,
          error_code: "INVALID_PERFORMANCE_MODE"
        });
      }
      room.performance_mode = mode;
    }
    this.persistRoomsRegistry();
    this.persistRoomIndex(room);
    return room;
  }

  listRooms(allowedRoomIds = null) {
    const allowAll = !allowedRoomIds || allowedRoomIds.includes("*");
    const allowSet = allowAll ? null : new Set(allowedRoomIds);
    const out = [];
    for (const room of this.rooms.values()) {
      if (allowSet && !allowSet.has(room.room_id)) continue;
      let online = 0;
      for (const d of room.devices.values()) {
        if (d.status === "online") online++;
      }
      out.push({
        room_id: room.room_id,
        name: room.name,
        capacity: room.layout.capacity,
        performance_mode: room.performance_mode || "balanced",
        online_devices: online,
        session: {
          session_id: room.session.session_id,
          class_name: room.session.class_name,
          stage: room.session.stage,
          active: room.session.active
        }
      });
    }
    return out;
  }

  // --- Durable persistence helpers ---
  roomDiskDir(roomId) {
    return path.join(this.storageDir, "rooms", roomId);
  }

  roomsRegistryFilePath() {
    return path.join(this.storageDir, "rooms-registry.json");
  }

  persistRoomsRegistry() {
    if (!this.storageDir) return;
    const entries = [...this.rooms.values()].map((r) => ({
      room_id: r.room_id,
      name: r.name,
      capacity: r.layout.capacity,
      performance_mode: r.performance_mode || "balanced"
    }));
    writeFileDurableSync(this.roomsRegistryFilePath(), JSON.stringify({ schema: "tram-phong-tin-rooms-v1", rooms: entries }, null, 2));
  }

  watermarksFilePath() {
    return path.join(this.storageDir, "bridge-watermarks.json");
  }

  persistWatermarks() {
    if (!this.storageDir) return;
    const obj = {
      export_seq: Object.fromEntries(this.bridgeExportSeq.entries()),
      watermarks: Object.fromEntries(this.bridgeGuard.watermarks.entries())
    };
    writeFileDurableSync(this.watermarksFilePath(), JSON.stringify(obj, null, 2));
  }

  persistRoomIndex(room) {
    if (!this.storageDir) return;
    const packagesMeta = [...room.packages.values()].map((p) => {
      const copy = { ...p };
      delete copy.content_base64; // raw bytes live in packages/<id>.bin
      const deliv = room.deliveries.get(p.package_id);
      copy.deliveries = deliv ? [...deliv.values()] : [];
      return copy;
    });
    const idx = {
      schema: "tram-phong-tin-room-store-v1",
      room_id: room.room_id,
      name: room.name,
      performance_mode: room.performance_mode || "balanced",
      sessionSeq: room.sessionSeq,
      session: room.session,
      packages: packagesMeta,
      receipt_ids: room.submissionsList.map((r) => r.receipt_id),
      updated_at: new Date().toISOString()
    };
    writeFileDurableSync(path.join(this.roomDiskDir(room.room_id), "room-index.json"), JSON.stringify(idx, null, 2));
  }

  loadFromDisk() {
    if (!this.storageDir) return;

    // 0. Load persisted custom rooms & performance modes
    const regPath = this.roomsRegistryFilePath();
    if (fs.existsSync(regPath)) {
      try {
        const reg = JSON.parse(fs.readFileSync(regPath, "utf8"));
        if (reg && Array.isArray(reg.rooms)) {
          for (const meta of reg.rooms) {
            if (!meta || !meta.room_id) continue;
            let room = this.rooms.get(meta.room_id);
            if (!room) {
              room = this.createRoom(meta.room_id, meta.name || meta.room_id, meta.capacity || 40);
            } else if (meta.name) {
              room.name = meta.name;
              room.layout.name = meta.name;
            }
            if (meta.performance_mode) room.performance_mode = meta.performance_mode;
          }
        }
      } catch {
        // ignore corrupted registry bootstrap
      }
    }

    // 1. Load bridge watermarks
    const wmPath = this.watermarksFilePath();
    if (fs.existsSync(wmPath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(wmPath, "utf8"));
        if (parsed.export_seq && typeof parsed.export_seq === "object") {
          for (const [k, v] of Object.entries(parsed.export_seq)) {
            this.bridgeExportSeq.set(k, v);
          }
        }
        if (parsed.watermarks && typeof parsed.watermarks === "object") {
          for (const [k, v] of Object.entries(parsed.watermarks)) {
            this.bridgeGuard.watermarks.set(k, v);
          }
        }
      } catch {
        // ignore corrupted watermark bootstrap
      }
    }

    // 2. Load each persisted room's session, packages, receipts, and verify raw files exist
    for (const room of this.rooms.values()) {
      const rDir = this.roomDiskDir(room.room_id);
      const idxPath = path.join(rDir, "room-index.json");
      if (fs.existsSync(idxPath)) {
        try {
          const idx = JSON.parse(fs.readFileSync(idxPath, "utf8"));
          if (idx.name) {
            room.name = idx.name;
            room.layout.name = idx.name;
          }
          if (idx.performance_mode) room.performance_mode = idx.performance_mode;
          if (idx.session && idx.session.session_id) {
            room.session = idx.session;
            room.sessionSeq = Number(idx.sessionSeq) || room.sessionSeq;
          }
          if (Array.isArray(idx.packages)) {
            for (const pm of idx.packages) {
              const binPath = path.join(rDir, "packages", `${pm.package_id}.bin`);
              let contentBase64 = "";
              if (fs.existsSync(binPath)) {
                contentBase64 = fs.readFileSync(binPath).toString("base64");
              }
              const pkg = {
                package_id: pm.package_id,
                room_id: pm.room_id,
                session_id: pm.session_id,
                title: pm.title,
                format: pm.format,
                filename: pm.filename,
                size_bytes: pm.size_bytes,
                checksum_sha256: pm.checksum_sha256,
                content_base64: contentBase64,
                target_device_ids: pm.target_device_ids || [],
                created_at: pm.created_at
              };
              room.packages.set(pkg.package_id, pkg);
              const dMap = new Map();
              for (const d of pm.deliveries || []) {
                dMap.set(d.device_id, d);
              }
              room.deliveries.set(pkg.package_id, dMap);
            }
          }
        } catch {
          // ignore
        }
      }

      // Load individual durable receipt files
      const receiptsDir = path.join(rDir, "receipts");
      if (fs.existsSync(receiptsDir)) {
        const files = fs.readdirSync(receiptsDir).filter((f) => f.endsWith(".json")).sort();
        for (const f of files) {
          try {
            const rec = JSON.parse(fs.readFileSync(path.join(receiptsDir, f), "utf8"));
            if (!rec || !rec.receipt || !rec.receipt.receipt_id || !rec.storage_relpath) continue;
            const rawPath = path.join(this.storageDir, rec.storage_relpath);
            if (!fs.existsSync(rawPath)) continue;
            const rawBytes = fs.readFileSync(rawPath);
            if (sha256Hex(rawBytes) !== rec.receipt.checksum_sha256) continue;

            const record = { receipt: rec.receipt, storage_relpath: rec.storage_relpath };
            room.submissionsByClientId.set(rec.receipt.client_submission_id, record);
            room.submissionsByReceiptId.set(rec.receipt.receipt_id, record);
            room.submissionsList.push(rec.receipt);

            const dev = room.devices.get(rec.receipt.device_id);
            if (dev) dev.submitted_count += 1;
          } catch {
            // ignore corrupted receipt file
          }
        }
        room.submissionsList.sort((a, b) => String(a.received_at).localeCompare(String(b.received_at)));
      }
    }
  }

  getRoom(roomId) {
    return this.rooms.get(roomId) || null;
  }

  resolveTargets(room, targetScope) {
    if (!targetScope || typeof targetScope !== "object") return [];
    const devices = [...room.devices.values()];
    if (targetScope.mode === "single") {
      const ids = Array.isArray(targetScope.device_ids)
        ? targetScope.device_ids
        : (targetScope.device_id ? [targetScope.device_id] : []);
      return ids.map((id) => room.devices.get(id)).filter(Boolean);
    }
    if (targetScope.mode === "group") {
      return devices.filter((d) => d.group_id === targetScope.group_id);
    }
    if (targetScope.mode === "all") {
      return devices.filter((d) => d.status === "online" || targetScope.include_offline);
    }
    return [];
  }

  syncDeviceViewFields(dev) {
    // Expose reported state once synced/failsafe_override, otherwise show desired with explicit sync_status
    const source = dev.sync_status === "failsafe_override" ? dev.reported_state : dev.desired_state;
    dev.lock_state = source.lock_state;
    dev.focus_mode = source.focus_mode;
    dev.screen_share_state = source.screen_share_state;
    dev.screen_share_banner = source.screen_share_banner;
    dev.last_notice = source.last_notice;
    dev.active_app = source.active_app;
  }

  applyDesiredMutation(dev, mutator) {
    mutator(dev.desired_state);
    dev.desired_state_version += 1;
    dev.sync_status = dev.applied_state_version === dev.desired_state_version ? "synced" : "pending_ack";
    this.syncDeviceViewFields(dev);
    return dev.desired_state_version;
  }

  markRegistered(roomId, deviceId, { agentVersion, runtimeMode, endpointHost = null }) {
    const room = this.getRoom(roomId);
    if (!room) return null;
    const dev = room.devices.get(deviceId);
    if (!dev) return null;
    dev.registered = true;
    dev.revoked = false;
    if (endpointHost) dev.endpoint_host = endpointHost;
    dev.agent_version = agentVersion;
    dev.runtime_mode = runtimeMode;
    dev.simulated = runtimeMode !== "veyon_endpoint";
    dev.status = "online";
    dev.last_seen = new Date().toISOString();
    dev.last_seen_ms = Date.now();
    dev.last_heartbeat_seq = 0;
    return dev;
  }

  markRevoked(roomId, deviceId) {
    const room = this.getRoom(roomId);
    if (!room) return null;
    const dev = room.devices.get(deviceId);
    if (!dev) return null;
    dev.revoked = true;
    dev.status = "offline";
    return dev;
  }

  /**
   * Records explicit Command ACK from a StudentAgent.
   * Rejects stale state_version ACKs so older ACKs never overwrite newer reported state.
   */
  recordCommandAck(roomId, commandId, deviceId, { stateVersion, applied = true, reportedState = {} }) {
    const room = this.getRoom(roomId);
    if (!room) return { ok: false, status: 404, error: "Không tìm thấy phòng." };
    const dev = room.devices.get(deviceId);
    if (!dev) return { ok: false, status: 404, error: "Không tìm thấy thiết bị." };

    const ver = Number(stateVersion);
    if (!Number.isInteger(ver) || ver < 0) {
      return { ok: false, status: 400, error: "Thiếu state_version hợp lệ trong command ACK." };
    }
    const stale = ver < dev.applied_state_version;
    if (!stale) {
      dev.applied_state_version = ver;
      dev.reported_state = {
        ...dev.reported_state,
        ...(typeof reportedState.lock_state === "string" ? { lock_state: reportedState.lock_state } : {}),
        ...(typeof reportedState.focus_mode === "boolean" ? { focus_mode: reportedState.focus_mode } : {}),
        ...(typeof reportedState.screen_share_state === "string" ? { screen_share_state: reportedState.screen_share_state } : {}),
        ...("screen_share_banner" in reportedState ? { screen_share_banner: reportedState.screen_share_banner } : {}),
        ...("last_notice" in reportedState ? { last_notice: reportedState.last_notice } : {}),
        ...("active_app" in reportedState ? { active_app: reportedState.active_app } : {})
      };
      dev.reported_at = new Date().toISOString();
      dev.sync_status = dev.applied_state_version >= dev.desired_state_version ? "synced" : "pending_ack";
      this.syncDeviceViewFields(dev);
    }

    if (!room.commandAcks.has(commandId)) room.commandAcks.set(commandId, new Map());
    const ackEntry = {
      command_id: commandId,
      device_id: deviceId,
      state_version: ver,
      applied: Boolean(applied),
      stale_ignored: stale,
      acked_at: new Date().toISOString()
    };
    room.commandAcks.get(commandId).set(deviceId, ackEntry);
    return { ok: true, ack: ackEntry, device: dev };
  }

  /**
   * Records periodic heartbeat from a StudentAgent.
   * NEVER overwrites desired_state with reported state, and ignores stale heartbeats
   * whose heartbeat_seq or applied_state_version is older than what Hub already accepted.
   */
  recordHeartbeat(roomId, deviceId, payload = {}) {
    const room = this.getRoom(roomId);
    if (!room) return null;
    const dev = room.devices.get(deviceId);
    if (!dev) return null;

    const incomingSeq = Number.isInteger(payload.heartbeat_seq) ? payload.heartbeat_seq : null;
    const incomingAppliedVer = Number.isInteger(payload.applied_state_version) ? payload.applied_state_version : null;

    // Ignore out-of-order stale heartbeat completely for state mutation
    const isStaleSeq = incomingSeq !== null && incomingSeq <= dev.last_heartbeat_seq;
    const isStaleVersion = incomingAppliedVer !== null && incomingAppliedVer < dev.applied_state_version;

    if (!isStaleSeq) {
      if (incomingSeq !== null) dev.last_heartbeat_seq = incomingSeq;
      dev.status = payload.status === "error" ? "error" : "online";
      dev.last_seen = new Date().toISOString();
      dev.last_seen_ms = Date.now();
      if (typeof payload.offline_queue_depth === "number") dev.offline_queue_depth = payload.offline_queue_depth;
      if (typeof payload.runtime_mode === "string") {
        dev.runtime_mode = payload.runtime_mode;
        dev.simulated = payload.runtime_mode !== "veyon_endpoint";
      }
    }

    let staleStateIgnored = false;
    if (isStaleSeq || isStaleVersion) {
      staleStateIgnored = true;
    } else {
      const rep = payload.reported_state && typeof payload.reported_state === "object" ? payload.reported_state : payload;
      if (incomingAppliedVer !== null && incomingAppliedVer > dev.applied_state_version) {
        dev.applied_state_version = incomingAppliedVer;
      }
      // Only update reported_state (NEVER desired_state!)
      if (typeof rep.lock_state === "string") dev.reported_state.lock_state = rep.lock_state;
      if (typeof rep.focus_mode === "boolean") dev.reported_state.focus_mode = rep.focus_mode;
      if (typeof rep.screen_share_state === "string") dev.reported_state.screen_share_state = rep.screen_share_state;
      if ("screen_share_banner" in rep) dev.reported_state.screen_share_banner = rep.screen_share_banner;
      dev.reported_at = new Date().toISOString();

      if (payload.failsafe_triggered) {
        dev.sync_status = "failsafe_override";
      } else if (dev.applied_state_version >= dev.desired_state_version) {
        dev.sync_status = "synced";
      } else {
        dev.sync_status = "pending_ack";
      }
      this.syncDeviceViewFields(dev);
    }

    return { dev, staleStateIgnored };
  }

  /**
   * Releases lock, focus mode, and screen share on specified devices (or all in room).
   */
  releaseSafetyState(room, deviceIds = null) {
    const affected = [];
    const targetSet = deviceIds ? new Set(deviceIds) : null;
    for (const dev of room.devices.values()) {
      if (targetSet && !targetSet.has(dev.device_id)) continue;
      const hadLockOrFocus =
        dev.desired_state.lock_state !== "unlocked" ||
        dev.desired_state.focus_mode ||
        dev.reported_state.lock_state !== "unlocked" ||
        dev.reported_state.focus_mode;
      const hadShare =
        dev.desired_state.screen_share_state !== "idle" ||
        Boolean(dev.desired_state.screen_share_banner) ||
        dev.reported_state.screen_share_state !== "idle";
      if (hadLockOrFocus || hadShare) {
        this.applyDesiredMutation(dev, (d) => {
          d.lock_state = "unlocked";
          d.focus_mode = false;
          d.screen_share_state = "idle";
          d.screen_share_banner = null;
        });
        affected.push(dev.device_id);
      }
    }

    let stoppedShare = false;
    if (room.screenshare.active) {
      if (!targetSet) {
        room.screenshare = {
          active: false,
          mode: null,
          source_device_id: null,
          targets: [],
          banner_text: null,
          started_at: null,
          expires_at: null
        };
        stoppedShare = true;
      } else {
        room.screenshare.targets = room.screenshare.targets.filter((id) => !targetSet.has(id));
        if (room.screenshare.targets.length === 0) {
          room.screenshare = {
            active: false,
            mode: null,
            source_device_id: null,
            targets: [],
            banner_text: null,
            started_at: null,
            expires_at: null
          };
          stoppedShare = true;
        }
      }
    }
    return { affected, stoppedShare };
  }

  setLessonStage(roomId, stageId) {
    const room = this.getRoom(roomId);
    if (!room) return { ok: false, error: "Không tìm thấy phòng." };
    const valid = LESSON_STAGES.find((s) => s.id === stageId);
    if (!valid) return { ok: false, error: `Chặng dòng tiết học không hợp lệ: ${stageId}` };

    room.session.stage = stageId;
    let failsafeUnlocked = [];
    let stoppedShare = false;

    if (stageId === "ket_thuc") {
      room.session.active = false;
      room.session.ended_at = new Date().toISOString();
      const rel = this.releaseSafetyState(room, null);
      failsafeUnlocked = rel.affected;
      stoppedShare = rel.stoppedShare;
    } else {
      room.session.active = true;
      room.session.ended_at = null;
    }

    this.persistRoomIndex(room);
    return { ok: true, session: { ...room.session }, failsafeUnlocked, stoppedShare };
  }

  /**
   * Transitions room to a brand-new lesson session (new session_id), triggering full fail-safe
   * cleanup (unlock, clear focus, stop share) for the previous session.
   */
  startNewSession(roomId, { className, lessonTitle, teacherId }) {
    const room = this.getRoom(roomId);
    if (!room) return { ok: false, error: "Không tìm thấy phòng." };

    const previousSessionId = room.session.session_id;
    const rel = this.releaseSafetyState(room, null);

    room.sessionSeq += 1;
    room.session = {
      session_id: `SES-${roomId}-${String(room.sessionSeq).padStart(3, "0")}`,
      class_name: String(className || room.session.class_name).slice(0, 64),
      lesson_title: String(lessonTitle || `Tiết mẫu #${room.sessionSeq}`).slice(0, 140),
      teacher_id: String(teacherId || room.session.teacher_id).slice(0, 48),
      stage: "vao_lop",
      started_at: new Date().toISOString(),
      ended_at: null,
      active: true
    };

    this.persistRoomIndex(room);
    return {
      ok: true,
      previous_session_id: previousSessionId,
      session: { ...room.session },
      failsafeUnlocked: rel.affected,
      stoppedShare: rel.stoppedShare
    };
  }

  createPackage(roomId, { title, format, filename, contentBase64 = null, contentBuffer = null, checksumSha256, targetScope, maxBytes = 15 * 1024 * 1024 }) {
    const room = this.getRoom(roomId);
    if (!room) return { ok: false, status: 404, error: "Không tìm thấy phòng." };
    const buf = Buffer.isBuffer(contentBuffer) ? contentBuffer : Buffer.from(String(contentBase64 || ""), "base64");
    if (buf.length === 0) {
      return { ok: false, status: 400, error: "Nội dung gói học liệu rỗng." };
    }
    if (buf.length > maxBytes) {
      return {
        ok: false,
        status: 413,
        error_code: "PAYLOAD_TOO_LARGE",
        error: `Kích thước gói học liệu (${buf.length} bytes) vượt giới hạn cho phép (${maxBytes} bytes).`
      };
    }
    const actualChecksum = sha256Hex(buf);
    if (checksumSha256 && checksumSha256 !== actualChecksum) {
      return {
        ok: false,
        status: 400,
        error: `Sai mã kiểm toàn vẹn SHA-256 (nhận ${checksumSha256}, thực tế ${actualChecksum}).`
      };
    }

    const targets = this.resolveTargets(room, targetScope || { mode: "all" }).filter((d) => !d.revoked);
    if (targets.length === 0) {
      return { ok: false, status: 400, error: "Không có máy mục tiêu hợp lệ nào khớp phạm vi phát gói." };
    }

    const pkgId = randomId("pkg");
    const safeFilename = sanitizeFilename(filename, "hoc-lieu.json");
    const keepInlineBase64 = buf.length <= 256 * 1024;
    const pkg = {
      package_id: pkgId,
      room_id: roomId,
      session_id: room.session.session_id,
      title: String(title || safeFilename),
      format: format || "json",
      filename: safeFilename,
      size_bytes: buf.length,
      checksum_sha256: actualChecksum,
      content_base64: keepInlineBase64 ? buf.toString("base64") : null,
      raw_fallback: this.storageDir ? null : buf,
      target_device_ids: targets.map((d) => d.device_id),
      created_at: new Date().toISOString()
    };

    if (this.storageDir) {
      writeFileDurableSync(path.join(this.roomDiskDir(roomId), "packages", `${pkgId}.bin`), buf);
    }

    room.packages.set(pkg.package_id, pkg);
    const deliveryMap = new Map();
    for (const dev of targets) {
      deliveryMap.set(dev.device_id, {
        device_id: dev.device_id,
        status: "dispatched",
        checksum_verified: false,
        acked_at: null
      });
    }
    room.deliveries.set(pkg.package_id, deliveryMap);
    this.persistRoomIndex(room);
    return { ok: true, pkg };
  }

  readPackageContent(roomId, packageId) {
    const room = this.getRoom(roomId);
    if (!room) return { ok: false, status: 404, error: "Không tìm thấy phòng." };
    const pkg = room.packages.get(packageId);
    if (!pkg) return { ok: false, status: 404, error: `Không tìm thấy gói học liệu '${packageId}'.` };

    let bytes;
    if (this.storageDir) {
      const binPath = path.join(this.roomDiskDir(roomId), "packages", `${packageId}.bin`);
      if (!fs.existsSync(binPath)) {
        return { ok: false, status: 500, error: "Tệp gói học liệu không tồn tại trên đĩa." };
      }
      bytes = fs.readFileSync(binPath);
    } else if (pkg.raw_fallback) {
      bytes = pkg.raw_fallback;
    } else if (pkg.content_base64) {
      bytes = Buffer.from(pkg.content_base64, "base64");
    } else {
      return { ok: false, status: 500, error: "Không đọc được nội dung gói học liệu." };
    }

    const actual = sha256Hex(bytes);
    if (actual !== pkg.checksum_sha256) {
      return { ok: false, status: 500, error: "Sai lệch SHA-256 khi đọc gói học liệu từ đĩa." };
    }
    return { ok: true, pkg, bytes };
  }

  /**
   * Strict package ACK: ONLY accepts devices explicitly in pkg.target_device_ids
   * AND only for the matching active session_id.
   */
  ackPackage(roomId, packageId, deviceId, { verified, actualChecksum, sessionId = null }) {
    const room = this.getRoom(roomId);
    if (!room) return { ok: false, status: 404, error: "Không tìm thấy phòng." };
    const pkg = room.packages.get(packageId);
    if (!pkg) return { ok: false, status: 404, error: "Không tìm thấy gói học liệu." };

    if (pkg.session_id !== room.session.session_id) {
      return { ok: false, status: 409, error: "Gói học liệu thuộc phiên cũ, không khớp phiên hiện tại." };
    }
    if (sessionId && sessionId !== pkg.session_id) {
      return { ok: false, status: 409, error: "session_id trong ACK không khớp phiên của gói học liệu." };
    }

    const deliveryMap = room.deliveries.get(packageId);
    if (!deliveryMap || !deliveryMap.has(deviceId)) {
      return {
        ok: false,
        status: 403,
        error: `Máy '${deviceId}' không nằm trong danh sách phát của gói '${packageId}'.`
      };
    }

    const okChecksum = Boolean(verified) && actualChecksum === pkg.checksum_sha256;
    const entry = {
      device_id: deviceId,
      status: okChecksum ? "received_verified" : "checksum_failed",
      checksum_verified: okChecksum,
      acked_at: new Date().toISOString()
    };
    deliveryMap.set(deviceId, entry);
    this.persistRoomIndex(room);
    return { ok: true, delivery: entry };
  }

  /**
   * Durable, strictly validated, idempotent submission receiver:
   * - Accepts raw contentBuffer OR contentBase64 with explicit maxBytes size limit (413).
   * - Requires existing package_id in room, matching active session_id, and device_id in pkg.target_device_ids.
   * - Verifies SHA-256 checksum of raw payload.
   * - If client_submission_id already exists:
   *   * Wrong device -> 403
   *   * Different content/checksum/package/session/filename -> 409 CONFLICT (NEVER returns old receipt!)
   *   * Identical metadata + checksum -> 200 OK with deduplicated: true
   * - Persists raw binary file AND durable receipt JSON atomically (fsync + rename) BEFORE returning 201.
   */
  recordSubmission(roomId, {
    clientSubmissionId,
    packageId,
    sessionId = null,
    deviceId,
    bodyDeviceId = null,
    filename,
    contentBase64 = null,
    contentBuffer = null,
    checksumSha256,
    savedLocallyAt,
    offlineRetryCount = 0,
    maxBytes = 15 * 1024 * 1024
  }) {
    const room = this.getRoom(roomId);
    if (!room) return { ok: false, status: 404, error: "Không tìm thấy phòng." };
    if (!clientSubmissionId || typeof clientSubmissionId !== "string") {
      return { ok: false, status: 400, error: "Thiếu client_submission_id để chống trùng bài nộp." };
    }
    if (bodyDeviceId && bodyDeviceId !== deviceId) {
      return { ok: false, status: 403, error: "device_id trong bài nộp không khớp thiết bị đã xác thực." };
    }
    if (!packageId || typeof packageId !== "string") {
      return { ok: false, status: 400, error: "Thiếu package_id hợp lệ của gói học liệu." };
    }
    const pkg = room.packages.get(packageId);
    if (!pkg) {
      return { ok: false, status: 404, error: `Gói học liệu '${packageId}' không tồn tại trong phòng '${roomId}'.` };
    }
    if (!pkg.target_device_ids.includes(deviceId)) {
      return {
        ok: false,
        status: 403,
        error: `Máy '${deviceId}' không nằm trong danh sách phát của gói '${packageId}'.`
      };
    }

    const effectiveSessionId = sessionId || pkg.session_id;
    if (effectiveSessionId !== pkg.session_id || effectiveSessionId !== room.session.session_id) {
      return {
        ok: false,
        status: 409,
        error: `Phiên bài nộp ('${effectiveSessionId}') không khớp gói ('${pkg.session_id}') hoặc phiên hiện tại ('${room.session.session_id}').`
      };
    }

    const buf = Buffer.isBuffer(contentBuffer) ? contentBuffer : Buffer.from(String(contentBase64 || ""), "base64");
    if (buf.length === 0) {
      return { ok: false, status: 400, error: "Nội dung bài nộp rỗng." };
    }
    if (buf.length > maxBytes) {
      return {
        ok: false,
        status: 413,
        error_code: "PAYLOAD_TOO_LARGE",
        error: `Kích thước bài nộp (${buf.length} bytes) vượt giới hạn cho phép (${maxBytes} bytes).`
      };
    }
    const actualChecksum = sha256Hex(buf);
    if (!checksumSha256 || checksumSha256 !== actualChecksum) {
      return {
        ok: false,
        status: 400,
        error: `Sai SHA-256 bài nộp (khai báo ${checksumSha256}, thực tế ${actualChecksum}).`
      };
    }

    const safeFilename = sanitizeFilename(filename, "bai-nop.bin");

    // Check idempotency / conflict on client_submission_id AFTER validating payload integrity!
    const existing = room.submissionsByClientId.get(clientSubmissionId);
    if (existing) {
      const r = existing.receipt;
      if (r.device_id !== deviceId) {
        return { ok: false, status: 403, error: "client_submission_id thuộc thiết bị khác." };
      }
      const sameContent =
        r.checksum_sha256 === actualChecksum &&
        r.package_id === packageId &&
        r.session_id === effectiveSessionId &&
        r.filename === safeFilename &&
        r.size_bytes === buf.length;
      if (!sameContent) {
        return {
          ok: false,
          status: 409,
          error_code: "SUBMISSION_ID_CONFLICT",
          error: `Xung đột client_submission_id '${clientSubmissionId}': nội dung hoặc siêu dữ liệu khác với bài nộp đã lưu.`
        };
      }
      return {
        ok: true,
        status: 200,
        receipt: { ...r, deduplicated: true }
      };
    }

    const receiptId = randomId("rcp");
    const receivedAt = new Date().toISOString();
    const storageRelPath = path.join("rooms", roomId, "submissions", `${receiptId}__${safeFilename}`);

    const receipt = {
      receipt_id: receiptId,
      client_submission_id: clientSubmissionId,
      room_id: roomId,
      session_id: effectiveSessionId,
      device_id: deviceId,
      package_id: packageId,
      filename: safeFilename,
      checksum_sha256: actualChecksum,
      size_bytes: buf.length,
      saved_locally_at: savedLocallyAt || receivedAt,
      received_at: receivedAt,
      offline_retry_count: Number(offlineRetryCount) || 0,
      durable: Boolean(this.storageDir),
      deduplicated: false
    };

    // Persist raw binary file AND receipt record durably BEFORE acknowledging!
    if (this.storageDir) {
      writeFileDurableSync(path.join(this.storageDir, storageRelPath), buf);
      writeFileDurableSync(
        path.join(this.roomDiskDir(roomId), "receipts", `${receiptId}.json`),
        JSON.stringify({ receipt, storage_relpath: storageRelPath }, null, 2)
      );
    }

    const record = { receipt, storage_relpath: storageRelPath, raw_fallback: this.storageDir ? null : buf };
    room.submissionsByClientId.set(clientSubmissionId, record);
    room.submissionsByReceiptId.set(receiptId, record);
    room.submissionsList.push(receipt);

    const dev = room.devices.get(deviceId);
    if (dev) dev.submitted_count += 1;

    this.persistRoomIndex(room);
    return { ok: true, status: 201, receipt };
  }

  /**
   * Reads persisted submission bytes from disk and verifies SHA-256 integrity before serving.
   */
  readSubmissionContent(roomId, receiptId) {
    const room = this.getRoom(roomId);
    if (!room) return { ok: false, status: 404, error: "Không tìm thấy phòng." };
    const record = room.submissionsByReceiptId.get(receiptId);
    if (!record) return { ok: false, status: 404, error: `Không tìm thấy biên nhận '${receiptId}'.` };

    let bytes;
    if (this.storageDir) {
      const fullPath = path.join(this.storageDir, record.storage_relpath);
      if (!fs.existsSync(fullPath)) {
        return { ok: false, status: 500, error: "Tệp bài nộp bền vững không tồn tại trên đĩa." };
      }
      bytes = fs.readFileSync(fullPath);
    } else {
      bytes = record.raw_fallback;
    }

    const actual = sha256Hex(bytes);
    if (actual !== record.receipt.checksum_sha256) {
      return { ok: false, status: 500, error: "Phát hiện sai lệch toàn vẹn SHA-256 khi đọc tệp từ đĩa." };
    }
    return { ok: true, receipt: record.receipt, bytes };
  }

  exportBridgePacket(roomId, targetBridge = "mach-ngoc") {
    const room = this.getRoom(roomId);
    if (!room) return null;
    const seqKey = `${roomId}:${targetBridge}`;
    const nextSeq = (this.bridgeExportSeq.get(seqKey) || 0) + 1;
    this.bridgeExportSeq.set(seqKey, nextSeq);
    this.persistWatermarks();

    const devices = [...room.devices.values()];
    const payload = targetBridge === "001-quan-li-phong-tin"
      ? {
          bridge_target: "001-quan-li-phong-tin",
          note: "Chỉ đồng bộ trạng thái thiết bị & nhật ký tiết; không ghi đè kho kiểm kê gốc.",
          online_count: devices.filter((d) => d.status === "online").length,
          error_count: devices.filter((d) => d.status === "error").length,
          lesson: {
            class_name: room.session.class_name,
            lesson_title: room.session.lesson_title,
            stage: room.session.stage
          },
          incidents: room.incidents
        }
      : {
          bridge_target: "mach-ngoc",
          note: "Chỉ tham chiếu phiên học và số biên nhận nộp bài; không nhân bản kho đề/kho điểm.",
          class_name: room.session.class_name,
          lesson_title: room.session.lesson_title,
          submissions_count: room.submissionsList.length,
          receipt_refs: room.submissionsList.map((r) => ({
            receipt_id: r.receipt_id,
            device_id: r.device_id,
            package_id: r.package_id,
            checksum_sha256: r.checksum_sha256,
            received_at: r.received_at
          }))
        };

    return createEnvelope({
      productCode: "tram-phong-tin",
      component: "bridge-exporter",
      instanceId: "lan-hub-m1",
      roomId,
      deviceId: "HUB",
      sessionId: room.session.session_id,
      schoolYear: this.schoolYear,
      datasetKind: this.datasetKind,
      seq: nextSeq,
      payload
    });
  }

  ingestBridgePacket(roomId, streamKey, packet) {
    if (!packet || packet.room_id !== roomId) {
      return {
        ok: false,
        status: 403,
        code: "CROSS_ROOM_PACKET_REJECTED",
        message: `Gói liên thông thuộc phòng '${packet && packet.room_id}', không khớp phòng '${roomId}'.`
      };
    }
    const decision = this.bridgeGuard.accept(streamKey, packet);
    if (!decision.ok) {
      return { ...decision, status: 409 };
    }
    this.persistWatermarks();
    return { ...decision, status: 200 };
  }

  getRoomSnapshot(roomId, adapterDescriptor, recentAudit = []) {
    const room = this.getRoom(roomId);
    if (!room) return null;
    const devices = [...room.devices.values()];
    const packages = [...room.packages.values()].map((p) => {
      const deliv = room.deliveries.get(p.package_id);
      const list = deliv ? [...deliv.values()] : [];
      return {
        package_id: p.package_id,
        session_id: p.session_id,
        title: p.title,
        format: p.format,
        filename: p.filename,
        size_bytes: p.size_bytes,
        checksum_sha256: p.checksum_sha256,
        created_at: p.created_at,
        target_count: p.target_device_ids.length,
        verified_count: list.filter((x) => x.checksum_verified).length,
        deliveries: list
      };
    });

    return {
      dataset_kind: this.datasetKind,
      school_year: this.schoolYear,
      room_id: room.room_id,
      room_name: room.name,
      available_rooms: [...this.rooms.values()].map((r) => ({ room_id: r.room_id, name: r.name, capacity: r.layout.capacity })),
      adapter: adapterDescriptor,
      layout: room.layout,
      lesson_stages: LESSON_STAGES,
      session: { ...room.session },
      screenshare: { ...room.screenshare },
      summary: {
        total: devices.length,
        online: devices.filter((d) => d.status === "online").length,
        offline: devices.filter((d) => d.status === "offline").length,
        error: devices.filter((d) => d.status === "error").length,
        locked: devices.filter((d) => d.lock_state !== "unlocked").length,
        real_isolated_agents: devices.filter((d) => d.status === "online" && d.runtime_mode === "isolated_agent_process").length,
        simulated_clients: devices.filter((d) => d.status === "online" && d.runtime_mode === "simulated_load_client").length,
        submissions: room.submissionsList.length
      },
      devices,
      packages,
      submissions: room.submissionsList.slice(-60).reverse(),
      recent_audit: recentAudit
    };
  }
}

module.exports = {
  ClassroomStore,
  LESSON_STAGES,
  buildRoomLayout,
  writeFileDurableSync
};
