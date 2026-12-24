"use strict";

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

const SYNTHETIC_STUDENT_ALIASES = [
  "HS-Mẫu-01", "HS-Mẫu-02", "HS-Mẫu-03", "HS-Mẫu-04", "HS-Mẫu-05",
  "HS-Mẫu-06", "HS-Mẫu-07", "HS-Mẫu-08", "HS-Mẫu-09", "HS-Mẫu-10",
  "HS-Mẫu-11", "HS-Mẫu-12", "HS-Mẫu-13", "HS-Mẫu-14", "HS-Mẫu-15",
  "HS-Mẫu-16", "HS-Mẫu-17", "HS-Mẫu-18", "HS-Mẫu-19", "HS-Mẫu-20",
  "HS-Mẫu-21", "HS-Mẫu-22", "HS-Mẫu-23", "HS-Mẫu-24", "HS-Mẫu-25",
  "HS-Mẫu-26", "HS-Mẫu-27", "HS-Mẫu-28", "HS-Mẫu-29", "HS-Mẫu-30",
  "HS-Mẫu-31", "HS-Mẫu-32", "HS-Mẫu-33", "HS-Mẫu-34", "HS-Mẫu-35",
  "HS-Mẫu-36", "HS-Mẫu-37", "HS-Mẫu-38", "HS-Mẫu-39", "HS-Mẫu-40"
];

function buildRoomLayout(roomId, name, capacity = 40) {
  // Mirrors the exact physical 5 vertical columns x 8 seats classroom layout from 001-quan-li-phong-tin:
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

class ClassroomStore {
  constructor({ datasetKind = "synthetic", schoolYear = "2026-2027" } = {}) {
    this.datasetKind = datasetKind;
    this.schoolYear = schoolYear;
    this.rooms = new Map();
    this.bridgeGuard = new AntiStaleWatermarkGuard(datasetKind);
    this.bridgeExportSeq = new Map();

    // Seed two isolated synthetic rooms to prove multi-room support & cross-room isolation
    this.createRoom("ROOM-DEMO-01", "Phòng Tin 01 (Dữ liệu mẫu)", 40);
    this.createRoom("ROOM-DEMO-02", "Phòng Tin 02 (Dự phòng đa phòng — Mẫu)", 24);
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
        runtime_mode: "unregistered",
        simulated: true,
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
      layout,
      devices,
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
      packages: new Map(), // package_id -> pkg
      deliveries: new Map(), // package_id -> Map<device_id, { status, checksum_verified, acked_at }>
      submissionsByClientId: new Map(), // client_submission_id -> { receipt, submission }
      submissionsList: [],
      incidents: []
    };

    this.rooms.set(roomId, room);
    return room;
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

  markRegistered(roomId, deviceId, { agentVersion, runtimeMode }) {
    const room = this.getRoom(roomId);
    if (!room) return null;
    const dev = room.devices.get(deviceId);
    if (!dev) return null;
    dev.registered = true;
    dev.agent_version = agentVersion;
    dev.runtime_mode = runtimeMode;
    dev.simulated = runtimeMode !== "veyon_endpoint";
    dev.status = "online";
    dev.last_seen = new Date().toISOString();
    dev.last_seen_ms = Date.now();
    return dev;
  }

  recordHeartbeat(roomId, deviceId, payload = {}) {
    const room = this.getRoom(roomId);
    if (!room) return null;
    const dev = room.devices.get(deviceId);
    if (!dev) return null;
    dev.status = payload.status === "error" ? "error" : "online";
    dev.last_seen = new Date().toISOString();
    dev.last_seen_ms = Date.now();
    if (typeof payload.lock_state === "string") dev.lock_state = payload.lock_state;
    if (typeof payload.offline_queue_depth === "number") dev.offline_queue_depth = payload.offline_queue_depth;
    if (typeof payload.runtime_mode === "string") {
      dev.runtime_mode = payload.runtime_mode;
      dev.simulated = payload.runtime_mode !== "veyon_endpoint";
    }
    return dev;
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
      for (const dev of room.devices.values()) {
        if (dev.lock_state !== "unlocked" || dev.focus_mode) {
          dev.lock_state = "unlocked";
          dev.focus_mode = false;
          failsafeUnlocked.push(dev.device_id);
        }
        dev.screen_share_state = "idle";
        dev.screen_share_banner = null;
      }
      if (room.screenshare.active) {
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
    } else {
      room.session.active = true;
      room.session.ended_at = null;
    }

    return { ok: true, session: { ...room.session }, failsafeUnlocked, stoppedShare };
  }

  createPackage(roomId, { title, format, filename, contentBase64, checksumSha256, targetScope }) {
    const room = this.getRoom(roomId);
    if (!room) return { ok: false, status: 404, error: "Không tìm thấy phòng." };
    const buf = Buffer.from(String(contentBase64 || ""), "base64");
    if (buf.length === 0) {
      return { ok: false, status: 400, error: "Nội dung gói học liệu rỗng." };
    }
    const actualChecksum = sha256Hex(buf);
    if (checksumSha256 && checksumSha256 !== actualChecksum) {
      return {
        ok: false,
        status: 400,
        error: `Sai mã kiểm toàn vẹn SHA-256 (nhận ${checksumSha256}, thực tế ${actualChecksum}).`
      };
    }

    const targets = this.resolveTargets(room, targetScope || { mode: "all" });
    const pkg = {
      package_id: randomId("pkg"),
      room_id: roomId,
      session_id: room.session.session_id,
      title: String(title || filename),
      format: format || "json",
      filename: String(filename || "hoc-lieu.json"),
      size_bytes: buf.length,
      checksum_sha256: actualChecksum,
      content_base64: buf.toString("base64"),
      target_device_ids: targets.map((d) => d.device_id),
      created_at: new Date().toISOString()
    };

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
    return { ok: true, pkg };
  }

  ackPackage(roomId, packageId, deviceId, { verified, actualChecksum }) {
    const room = this.getRoom(roomId);
    if (!room) return { ok: false, status: 404, error: "Không tìm thấy phòng." };
    const pkg = room.packages.get(packageId);
    if (!pkg) return { ok: false, status: 404, error: "Không tìm thấy gói học liệu." };
    const deliveryMap = room.deliveries.get(packageId);
    if (!deliveryMap) return { ok: false, status: 404, error: "Thiếu trạng thái phân phối." };

    const okChecksum = Boolean(verified) && actualChecksum === pkg.checksum_sha256;
    const entry = {
      device_id: deviceId,
      status: okChecksum ? "received_verified" : "checksum_failed",
      checksum_verified: okChecksum,
      acked_at: new Date().toISOString()
    };
    deliveryMap.set(deviceId, entry);
    return { ok: true, delivery: entry };
  }

  recordSubmission(roomId, {
    clientSubmissionId,
    packageId,
    deviceId,
    filename,
    contentBase64,
    checksumSha256,
    savedLocallyAt,
    offlineRetryCount = 0
  }) {
    const room = this.getRoom(roomId);
    if (!room) return { ok: false, status: 404, error: "Không tìm thấy phòng." };
    if (!clientSubmissionId || typeof clientSubmissionId !== "string") {
      return { ok: false, status: 400, error: "Thiếu client_submission_id để chống trùng bài nộp." };
    }

    // Idempotent deduplication: if the exact client_submission_id was already accepted, return the original receipt!
    const existing = room.submissionsByClientId.get(clientSubmissionId);
    if (existing) {
      if (existing.submission.device_id !== deviceId) {
        return { ok: false, status: 403, error: "client_submission_id thuộc thiết bị khác." };
      }
      return {
        ok: true,
        status: 200,
        receipt: { ...existing.receipt, deduplicated: true }
      };
    }

    const buf = Buffer.from(String(contentBase64 || ""), "base64");
    if (buf.length === 0) {
      return { ok: false, status: 400, error: "Nội dung bài nộp rỗng." };
    }
    const actualChecksum = sha256Hex(buf);
    if (!checksumSha256 || checksumSha256 !== actualChecksum) {
      return {
        ok: false,
        status: 400,
        error: `Sai SHA-256 bài nộp (khai báo ${checksumSha256}, thực tế ${actualChecksum}).`
      };
    }

    const receivedAt = new Date().toISOString();
    const receipt = {
      receipt_id: randomId("rcp"),
      client_submission_id: clientSubmissionId,
      room_id: roomId,
      session_id: room.session.session_id,
      device_id: deviceId,
      package_id: packageId || "unlinked",
      filename: String(filename || "bai-nop.json"),
      checksum_sha256: actualChecksum,
      size_bytes: buf.length,
      saved_locally_at: savedLocallyAt || receivedAt,
      received_at: receivedAt,
      offline_retry_count: Number(offlineRetryCount) || 0,
      deduplicated: false
    };

    const record = {
      receipt,
      submission: {
        device_id: deviceId,
        filename: receipt.filename,
        size_bytes: buf.length,
        checksum_sha256: actualChecksum
      }
    };
    room.submissionsByClientId.set(clientSubmissionId, record);
    room.submissionsList.push(receipt);

    const dev = room.devices.get(deviceId);
    if (dev) dev.submitted_count += 1;

    return { ok: true, status: 201, receipt };
  }

  exportBridgePacket(roomId, targetBridge = "mach-ngoc") {
    const room = this.getRoom(roomId);
    if (!room) return null;
    const seqKey = `${roomId}:${targetBridge}`;
    const nextSeq = (this.bridgeExportSeq.get(seqKey) || 0) + 1;
    this.bridgeExportSeq.set(seqKey, nextSeq);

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

  getRoomSnapshot(roomId, adapterDescriptor, recentAudit = []) {
    const room = this.getRoom(roomId);
    if (!room) return null;
    const devices = [...room.devices.values()];
    const packages = [...room.packages.values()].map((p) => {
      const deliv = room.deliveries.get(p.package_id);
      const list = deliv ? [...deliv.values()] : [];
      return {
        package_id: p.package_id,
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
  buildRoomLayout
};
