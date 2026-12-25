"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomId } = require("../common/crypto");
const { stripUtf8Bom } = require("../common/network");
const { writeFileDurableSync } = require("./store-utils");

const ALLOWED_PROFILES = new Set(["lan_only", "allowlist_only", "guided_web"]);
const ALLOWED_CONNECTORS = new Set(["mach_ngoc_sim", "google_classroom_sim", "google_drive_sim", "cloud_sync_sim"]);
const ALLOWED_CONNECTOR_MODES = new Set(["online", "offline", "transient_error"]);

function normalizeAllowedUrl(rawUrl) {
  const s = String(rawUrl || "").trim();
  if (!s) return null;
  try {
    const u = new URL(s);
    if ((u.protocol !== "https:" && u.protocol !== "http:") || u.username || u.password) return null;
    return {
      url: u.toString(),
      hostname: u.hostname.toLowerCase(),
      origin: u.origin,
      pathname: u.pathname,
      search: u.search
    };
  } catch {
    return null;
  }
}

/**
 * Module 07 — Optional Internet Policy & Simulated Cloud Connectors (M4):
 * - LAN is strictly the offline-first core (`lan_core_independent: true`).
 * - Per-session resource allowlist & focus profiles run strictly at SIMULATED policy level
 *   (`real_os_firewall_executed: false`).
 * - Google Classroom / Google Drive / Cloud adapters are 100% simulated fixtures
 *   (`simulated: true`, `network_call_made: false`, zero real OAuth/login/VPS).
 */
class InternetPolicyEngine {
  constructor({ storageDir = null, datasetKind = "synthetic" } = {}) {
    this.storageDir = storageDir ? path.resolve(storageDir) : null;
    this.datasetKind = datasetKind;
    this.roomPolicies = new Map(); // roomId -> policy object
    this.connectors = new Map(); // JSON tuple [roomId, connectorId] -> independent simulated state

    if (this.storageDir) {
      fs.mkdirSync(this._dir(), { recursive: true });
      this._loadFromDisk();
    }
  }

  _dir() {
    return path.join(this.storageDir, "internet");
  }

  _stateFile() {
    return path.join(this._dir(), "policy-state.json");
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
      schema: "tram-phong-tin-internet-policy-v1",
      dataset_kind: this.datasetKind,
      room_policies: Object.fromEntries(this.roomPolicies.entries()),
      connectors: Object.fromEntries(this.connectors.entries())
    };
  }

  importSnapshotState(snapshot, { persist = true } = {}) {
    if (!snapshot || typeof snapshot !== "object") return;
    this.roomPolicies = new Map();
    if (snapshot.room_policies && typeof snapshot.room_policies === "object") {
      for (const [k, v] of Object.entries(snapshot.room_policies)) {
        this.roomPolicies.set(k, JSON.parse(JSON.stringify(v)));
      }
    }
    this.connectors = new Map();
    if (snapshot.connectors && typeof snapshot.connectors === "object") {
      for (const [k, v] of Object.entries(snapshot.connectors)) {
        // Legacy global mode never leaks across rooms. Preserve per-room delivery receipts only.
        if (ALLOWED_CONNECTORS.has(k)) {
          for (const d of Array.isArray(v?.deliveries) ? v.deliveries : []) {
            if (d.room_id) this._connector(d.room_id, k).deliveries.push(d);
          }
          continue;
        }
        try {
          const [roomId, connectorId] = JSON.parse(k);
          if (typeof roomId === "string" && roomId && ALLOWED_CONNECTORS.has(connectorId)) {
            const conn = this._connector(roomId, connectorId);
            if (ALLOWED_CONNECTOR_MODES.has(v.mode)) conn.mode = v.mode;
            conn.updated_at = v.updated_at;
            conn.deliveries = (Array.isArray(v.deliveries) ? v.deliveries : []).filter(d => d.room_id === roomId);
          }
        } catch { /* invalid persisted key */ }
      }
    }
    if (persist) this._persist();
  }

  getRoomPolicy(roomId, sessionId = null) {
    const existing = this.roomPolicies.get(roomId);
    if (existing && sessionId && existing.session_id === sessionId) return existing;
    return {
      room_id: roomId,
      session_id: sessionId,
      internet_available: false,
      focus_profile: "lan_only",
      allowed_resources: [],
      simulated: true,
      real_os_firewall_executed: false,
      lan_core_independent: true,
      updated_at: null,
      updated_by: null
    };
  }

  updateRoomPolicy({
    roomId,
    sessionId = null,
    internetAvailable = false,
    focusProfile = "lan_only",
    allowedResources = [],
    updatedBy = "teacher"
  }) {
    if (!sessionId) return { ok: false, status: 409, error_code: "SESSION_REQUIRED", error: "Cần phiên học đang hoạt động." };
    const prof = String(focusProfile || "lan_only").trim();
    if (!ALLOWED_PROFILES.has(prof)) {
      return {
        ok: false,
        status: 400,
        error_code: "INVALID_FOCUS_PROFILE",
        error: "Chính sách Internet mô phỏng chỉ nhận: lan_only, allowlist_only, guided_web."
      };
    }

    const normalizedList = [];
    for (const item of Array.isArray(allowedResources) ? allowedResources : []) {
      const parsed = normalizeAllowedUrl(typeof item === "string" ? item : item && item.url);
      if (!parsed) {
        return {
          ok: false,
          status: 400,
          error_code: "INVALID_RESOURCE_URL",
          error: "Tài nguyên được phép phải là URL http/https hợp lệ."
        };
      }
      normalizedList.push({
        resource_id: randomId("RES"),
        title: String((item && item.title) || parsed.hostname).trim().slice(0, 120),
        url: parsed.url,
        hostname: parsed.hostname,
        category: String((item && item.category) || "hoc-lieu").trim().slice(0, 40)
      });
    }

    const policy = {
      room_id: roomId,
      session_id: sessionId,
      internet_available: Boolean(internetAvailable),
      focus_profile: prof,
      allowed_resources: normalizedList,
      simulated: true,
      simulation_badge: "MÔ PHỎNG CHÍNH SÁCH — KHÔNG ĐỤNG TƯỜNG LỬA OS THẬT",
      real_os_firewall_executed: false,
      lan_core_independent: true,
      updated_at: new Date().toISOString(),
      updated_by: updatedBy
    };
    this.roomPolicies.set(roomId, policy);
    this._persist();
    return { ok: true, status: 200, policy };
  }

  evaluateResourceAccess({ roomId, sessionId = null, url }) {
    const policy = this.getRoomPolicy(roomId, sessionId);
    const parsed = normalizeAllowedUrl(url);
    if (!parsed) {
      return {
        allowed: false,
        reason_code: "INVALID_URL",
        simulated: true,
        real_os_firewall_executed: false
      };
    }
    if (!policy.internet_available || policy.focus_profile === "lan_only") {
      return {
        allowed: false,
        reason_code: "LAN_ONLY_OFFLINE_CORE",
        message: "Chế độ LAN thuần / không có Internet: tài nguyên web ngoài tạm chặn, lõi LAN vẫn hoạt động bình thường.",
        simulated: true,
        real_os_firewall_executed: false,
        lan_core_independent: true
      };
    }
    const matched = policy.allowed_resources.find((r) => {
      const allowed = normalizeAllowedUrl(r.url);
      if (!allowed || allowed.origin !== parsed.origin) return false;
      // A path matches itself or a child segment, never a sibling prefix.
      // Reject encoded path separators/dots to avoid ambiguous normalization.
      if (/%(?:2f|5c|2e)/i.test(parsed.pathname) || /%(?:2f|5c|2e)/i.test(allowed.pathname)) return false;
      const prefix = allowed.pathname.replace(/\/$/, "");
      if (allowed.search) return parsed.pathname === allowed.pathname && parsed.search === allowed.search;
      return parsed.pathname === allowed.pathname || parsed.pathname.startsWith(prefix + "/");
    });
    if (policy.focus_profile === "allowlist_only" && !matched) {
      return {
        allowed: false,
        reason_code: "NOT_IN_SESSION_ALLOWLIST",
        message: `Địa chỉ '${parsed.hostname}' không nằm trong danh sách tài nguyên được phép của tiết học.`,
        simulated: true,
        real_os_firewall_executed: false
      };
    }
    return {
      allowed: true,
      reason_code: matched ? "ALLOWLIST_MATCHED" : "GUIDED_WEB_ALLOWED",
      matched_resource: matched || null,
      simulated: true,
      real_os_firewall_executed: false
    };
  }

  _connector(roomId, connectorId) {
    if (!roomId || !ALLOWED_CONNECTORS.has(connectorId)) return null;
    const key = JSON.stringify([roomId, connectorId]);
    if (!this.connectors.has(key)) this.connectors.set(key, {
      connector_id: connectorId, room_id: roomId,
      mode: connectorId === "mach_ngoc_sim" ? "online" : "offline",
      simulated: true, network_call_made: false, real_oauth_used: false, deliveries: []
    });
    return this.connectors.get(key);
  }

  setConnectorMode({ roomId, connectorId, mode }) {
    if (!roomId) return { ok: false, status: 400, error_code: "ROOM_REQUIRED" };
    if (!ALLOWED_CONNECTORS.has(connectorId)) {
      return {
        ok: false,
        status: 400,
        error_code: "UNKNOWN_SIMULATED_CONNECTOR",
        error: `Adapter mô phỏng '${connectorId}' không tồn tại.`
      };
    }
    if (!ALLOWED_CONNECTOR_MODES.has(mode)) {
      return {
        ok: false,
        status: 400,
        error_code: "INVALID_CONNECTOR_MODE",
        error: "Trạng thái kết nối mô phỏng chỉ nhận: online, offline, transient_error."
      };
    }
    const conn = this._connector(roomId, connectorId);
    conn.mode = mode;
    conn.updated_at = new Date().toISOString();
    this._persist();
    return { ok: true, status: 200, connector: this.getConnectorPublic(roomId, connectorId) };
  }

  getConnectorPublic(roomId, connectorId) {
    const conn = this._connector(roomId, connectorId);
    if (!conn) return null;
    return {
      connector_id: conn.connector_id,
      mode: conn.mode,
      simulated: true,
      network_call_made: false,
      real_oauth_used: false,
      delivered_count: conn.deliveries.length,
      updated_at: conn.updated_at || null
    };
  }

  listConnectors(roomId) {
    return [...ALLOWED_CONNECTORS].map((id) => this.getConnectorPublic(roomId, id));
  }

  /**
   * Simulates delivering a sanitized sync payload to a simulated external adapter
   * (Google Classroom / Google Drive / Mạch Ngọc / Cloud). NEVER makes real network calls.
   */
  simulateDeliver(connectorId, { roomId, packageId, checksum, summary }) {
    const conn = this._connector(roomId, connectorId);
    if (!conn) {
      return { ok: false, retryable: false, error_code: "UNKNOWN_CONNECTOR", error: `Không có adapter '${connectorId}'.` };
    }
    if (conn.mode === "offline") {
      return {
        ok: false,
        retryable: true,
        error_code: "SIMULATED_OFFLINE",
        error: `Adapter '${connectorId}' đang ở trạng thái MÔ PHỎNG NGOẠI TUYẾN — giữ nguyên trong hàng đợi chờ thử lại, không ảnh hưởng LAN.`,
        simulated: true,
        network_call_made: false
      };
    }
    if (conn.mode === "transient_error") {
      return {
        ok: false,
        retryable: true,
        error_code: "SIMULATED_TRANSIENT_FAILURE",
        error: `Adapter '${connectorId}' gặp lỗi tạm thời (mô phỏng) — lên lịch thử lại an toàn.`,
        simulated: true,
        network_call_made: false
      };
    }
    // Idempotent check inside simulated connector
    const dup = conn.deliveries.find((d) => d.package_id === packageId && d.checksum === checksum);
    if (dup) {
      return {
        ok: true,
        deduplicated: true,
        delivery_id: dup.delivery_id,
        simulated: true,
        network_call_made: false
      };
    }
    const delivery = {
      delivery_id: randomId("SIMDLV"),
      connector_id: connectorId,
      room_id: roomId,
      package_id: packageId,
      checksum,
      summary,
      delivered_at: new Date().toISOString(),
      simulated: true,
      network_call_made: false
    };
    conn.deliveries.push(delivery);
    if (conn.deliveries.length > 500) conn.deliveries.shift();
    this._persist();
    return {
      ok: true,
      deduplicated: false,
      delivery_id: delivery.delivery_id,
      simulated: true,
      network_call_made: false
    };
  }
}

module.exports = {
  InternetPolicyEngine,
  ALLOWED_PROFILES,
  ALLOWED_CONNECTORS,
  ALLOWED_CONNECTOR_MODES
};
