"use strict";

const { ControlAdapter, ALLOWED_ADAPTER_ACTIONS } = require("./control-adapter");

/**
 * Explicit MÔ PHỎNG adapter for M1 POC and automated CI tests.
 * Never claims to control a real OS screen or hardware device.
 */
class MockControlAdapter extends ControlAdapter {
  constructor() {
    super();
    this.virtualState = new Map();
    this.history = [];
  }

  describe() {
    return {
      name: "mock-control-adapter",
      mode: "MÔ PHỎNG",
      simulated: true,
      badge: "MÔ PHỎNG — Không điều khiển OS thật",
      platform: process.platform,
      capabilities: [...ALLOWED_ADAPTER_ACTIONS],
      honest_limitations: [
        "Adapter đang chạy ở chế độ MÔ PHỎNG trong tiến trình cô lập (127.0.0.1).",
        "Không khóa màn hình thật, không chiếu VNC thật và không tắt máy thật."
      ]
    };
  }

  async healthCheck() {
    return {
      ok: true,
      mode: "MÔ PHỎNG",
      simulated: true,
      tracked_devices: this.virtualState.size
    };
  }

  async executeAction({ action, targets = [], params = {} }) {
    if (!ALLOWED_ADAPTER_ACTIONS.has(action)) {
      return {
        ok: false,
        mode: "MÔ PHỎNG",
        simulated: true,
        error: `Hành động không nằm trong danh sách cho phép: ${action}`
      };
    }
    const now = new Date().toISOString();
    const results = targets.map((t) => {
      const deviceId = typeof t === "string" ? t : t.device_id;
      const cur = this.virtualState.get(deviceId) || {
        lock_state: "unlocked",
        focus_mode: false,
        screen_share_state: "idle",
        last_notice: null,
        last_app: null
      };
      if (action === "lock") cur.lock_state = "locked_screen";
      if (action === "unlock") {
        cur.lock_state = "unlocked";
        cur.focus_mode = false;
      }
      if (action === "focus_on") {
        cur.focus_mode = true;
        cur.lock_state = "focus_mode";
      }
      if (action === "focus_off") {
        cur.focus_mode = false;
        if (cur.lock_state === "focus_mode") cur.lock_state = "unlocked";
      }
      if (action === "notice") cur.last_notice = String(params.message || "").slice(0, 240);
      if (action === "open_allowed_app") cur.last_app = String(params.app_id || "scratch-offline");
      if (action === "start_broadcast") cur.screen_share_state = "receiving_broadcast";
      if (action === "request_support_view") cur.screen_share_state = "viewing_by_teacher";
      if (action === "stop_share") cur.screen_share_state = "idle";

      this.virtualState.set(deviceId, cur);
      return {
        device_id: deviceId,
        ok: true,
        simulated: true,
        adapter_mode: "MÔ PHỎNG",
        virtual_state: { ...cur },
        executed_at: now
      };
    });

    this.history.push({ action, count: results.length, executed_at: now, mode: "MÔ PHỎNG" });
    return {
      ok: true,
      mode: "MÔ PHỎNG",
      simulated: true,
      results
    };
  }
}

module.exports = { MockControlAdapter };
