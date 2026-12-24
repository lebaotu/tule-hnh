"use strict";

const { sha256Hex } = require("./crypto");

const PACKET_SCHEMA = "tram-phong-tin-packet";
const PACKET_VERSION = "1.0.0";
const ROOM_ID_RE = /^ROOM-[A-Z0-9_-]{2,32}$/;
const SCHOOL_YEAR_RE = /^20\d{2}-20\d{2}$/;
const ALLOWED_DATASET_KINDS = new Set(["synthetic", "production"]);

function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(",")}}`;
}

function createEnvelope({
  productCode = "tram-phong-tin",
  component = "lan-hub",
  instanceId = "hub-local-01",
  roomId,
  deviceId = "HUB",
  sessionId = null,
  schoolYear = "2026-2027",
  time = new Date().toISOString(),
  datasetKind = "synthetic",
  seq = 1,
  payload = {}
}) {
  const checksum = sha256Hex(canonicalJson(payload));
  const packet = {
    schema: PACKET_SCHEMA,
    version: PACKET_VERSION,
    source: {
      product_code: productCode,
      component,
      instance_id: instanceId
    },
    room_id: roomId,
    device_id: deviceId,
    session_id: sessionId,
    school_year: schoolYear,
    time,
    dataset_kind: datasetKind,
    seq,
    checksum_sha256: checksum,
    payload
  };
  const check = validateEnvelope(packet);
  if (!check.valid) {
    throw new Error(`Invalid envelope: ${check.errors.join("; ")}`);
  }
  return packet;
}

function validateEnvelope(packet) {
  const errors = [];
  if (!packet || typeof packet !== "object") {
    return { valid: false, errors: ["Packet must be an object"] };
  }
  if (packet.schema !== PACKET_SCHEMA) errors.push("Unsupported schema");
  if (typeof packet.version !== "string" || !/^1\.\d+\.\d+$/.test(packet.version)) {
    errors.push("Unsupported version (expected 1.x.y)");
  }
  if (!packet.source || !packet.source.product_code || !packet.source.component || !packet.source.instance_id) {
    errors.push("Missing source metadata");
  }
  if (typeof packet.room_id !== "string" || !ROOM_ID_RE.test(packet.room_id)) {
    errors.push("Invalid room_id");
  }
  if (!("device_id" in packet)) errors.push("Missing device_id");
  if (!("session_id" in packet)) errors.push("Missing session_id");
  if (typeof packet.school_year !== "string" || !SCHOOL_YEAR_RE.test(packet.school_year)) {
    errors.push("Invalid school_year (expected YYYY-YYYY)");
  }
  if (typeof packet.time !== "string" || Number.isNaN(Date.parse(packet.time))) {
    errors.push("Invalid ISO time");
  }
  if (!ALLOWED_DATASET_KINDS.has(packet.dataset_kind)) {
    errors.push("dataset_kind must be synthetic or production");
  }
  if (!Number.isInteger(packet.seq) || packet.seq < 1) {
    errors.push("seq must be a positive integer");
  }
  if (!packet.payload || typeof packet.payload !== "object") {
    errors.push("payload must be an object");
  } else if (packet.checksum_sha256) {
    const expected = sha256Hex(canonicalJson(packet.payload));
    if (expected !== packet.checksum_sha256) {
      errors.push("checksum_sha256 mismatch");
    }
  } else {
    errors.push("Missing checksum_sha256");
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Guards against overwriting newer data with stale packets and blocks mixing
 * synthetic demo data into production datasets (and vice versa).
 */
class AntiStaleWatermarkGuard {
  constructor(expectedDatasetKind = "synthetic") {
    this.expectedDatasetKind = expectedDatasetKind;
    this.watermarks = new Map();
  }

  accept(streamKey, packet) {
    const check = validateEnvelope(packet);
    if (!check.valid) {
      return { ok: false, code: "INVALID_ENVELOPE", errors: check.errors };
    }
    if (packet.dataset_kind !== this.expectedDatasetKind) {
      return {
        ok: false,
        code: "DATASET_KIND_MISMATCH",
        message: `Từ chối trộn dữ liệu: đích yêu cầu '${this.expectedDatasetKind}', gói gửi '${packet.dataset_kind}'.`
      };
    }
    const key = `${packet.room_id}::${streamKey}`;
    const prev = this.watermarks.get(key);
    const incomingTimeMs = Date.parse(packet.time);
    if (prev) {
      if (packet.seq <= prev.seq) {
        return {
          ok: false,
          code: "STALE_PACKET_REJECTED",
          message: `Từ chối gói cũ (seq ${packet.seq} <= watermark ${prev.seq}) để tránh ghi đè dữ liệu mới.`
        };
      }
      if (incomingTimeMs < prev.timeMs) {
        return {
          ok: false,
          code: "STALE_TIMESTAMP_REJECTED",
          message: `Từ chối gói có thời điểm cũ hơn dữ liệu hiện tại (${packet.time} < ${prev.time}).`
        };
      }
    }
    this.watermarks.set(key, {
      seq: packet.seq,
      time: packet.time,
      timeMs: incomingTimeMs,
      checksum: packet.checksum_sha256
    });
    return { ok: true, watermark: this.watermarks.get(key) };
  }
}

module.exports = {
  PACKET_SCHEMA,
  PACKET_VERSION,
  canonicalJson,
  createEnvelope,
  validateEnvelope,
  AntiStaleWatermarkGuard
};
