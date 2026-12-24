"use strict";

/**
 * Abstract ControlAdapter contract separating classroom orchestration
 * from OS-level endpoint control (Veyon GPLv2 vs explicit MÔ PHỎNG mock).
 */
class ControlAdapter {
  describe() {
    throw new Error("describe() must be implemented by subclass");
  }

  async executeAction(/* { action, targets, params } */) {
    throw new Error("executeAction() must be implemented by subclass");
  }

  async healthCheck() {
    throw new Error("healthCheck() must be implemented by subclass");
  }
}

const ALLOWED_ADAPTER_ACTIONS = new Set([
  "notice",
  "lock",
  "unlock",
  "focus_on",
  "focus_off",
  "open_allowed_app",
  "start_broadcast",
  "stop_share",
  "request_support_view",
  "power_shutdown"
]);

module.exports = {
  ControlAdapter,
  ALLOWED_ADAPTER_ACTIONS
};
