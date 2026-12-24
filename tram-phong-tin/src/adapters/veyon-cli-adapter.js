"use strict";

const { execFile } = require("node:child_process");
const { promisify } = require("node:util");
const { ControlAdapter, ALLOWED_ADAPTER_ACTIONS } = require("./control-adapter");

const execFileAsync = promisify(execFile);

/**
 * VeyonCliAdapter — strictly uses free, open-source Veyon GPLv2 core CLI
 * (`veyon-cli` on Linux, `veyon-wcli.exe` on Windows).
 * NEVER uses commercial add-ons (Auvidus, Chat, Entra ID, Internet Access Control,
 * Network Discovery, Screen Recorder) and NEVER invokes a shell (prevents command injection).
 */
class VeyonCliAdapter extends ControlAdapter {
  constructor({ binaryPath = null, dryRun = true, allowedApps = {} } = {}) {
    super();
    this.binaryPath = binaryPath || (process.platform === "win32" ? "veyon-wcli.exe" : "veyon-cli");
    this.dryRun = dryRun;
    this.allowedApps = {
      "scratch-offline": process.platform === "win32"
        ? "C:\\Program Files\\Scratch 3\\Scratch 3.exe"
        : "/usr/bin/scratch3",
      ...allowedApps
    };
  }

  describe() {
    return {
      name: "veyon-cli-adapter",
      mode: this.dryRun ? "MÔ PHỎNG" : "VEYON_CLI_GPLV2",
      simulated: this.dryRun,
      badge: this.dryRun
        ? "VEYON CLI (DRY-RUN / MÔ PHỎNG — chưa nối máy thật)"
        : "VEYON CLI GPLv2 (Điều khiển LAN)",
      platform: process.platform,
      binary: this.binaryPath,
      license: "GNU GPLv2 (chỉ dùng lõi mở, không dùng add-on thương mại)",
      capabilities: [...ALLOWED_ADAPTER_ACTIONS],
      honest_limitations: [
        "Trên Linux cần gói veyon-master/veyon-service và libqca-qt5-2-plugins để hỗ trợ RSA CryptoCore.",
        "Trên Windows dùng veyon-wcli.exe (không bật cửa sổ console) cùng khóa RSA AuthKeys.",
        "Chưa kiểm chứng chiếu màn hình/điều khiển trực tiếp trên máy Windows phòng Tin thật ở mốc M1."
      ]
    };
  }

  /**
   * Maps safe internal action to exact GPLv2 veyon-cli argument array.
   */
  buildCliArgs(host, action, params = {}) {
    if (!/^[a-zA-Z0-9._:-]{1,128}$/.test(String(host || ""))) {
      throw new Error(`Invalid target host format: ${host}`);
    }
    switch (action) {
      case "lock":
        return ["feature", "start", host, "ScreenLock"];
      case "unlock":
        return ["feature", "stop", host, "ScreenLock"];
      case "focus_on":
        return ["feature", "start", host, "InputDevicesLock"];
      case "focus_off":
        return ["feature", "stop", host, "InputDevicesLock"];
      case "notice": {
        const text = String(params.message || "").slice(0, 240);
        return ["feature", "start", host, "TextMessage", JSON.stringify({ text })];
      }
      case "open_allowed_app": {
        const appPath = this.allowedApps[params.app_id];
        if (!appPath) {
          throw new Error(`Ứng dụng không có trong whitelist phòng: ${params.app_id}`);
        }
        return ["feature", "start", host, "StartApp", JSON.stringify({ applications: [appPath] })];
      }
      case "start_broadcast":
        return ["feature", "start", host, params.windowed ? "WindowDemo" : "FullScreenDemo"];
      case "stop_share":
        return ["feature", "stop", host, "FullScreenDemo"];
      case "request_support_view":
        return ["remoteaccess", "view", host];
      case "power_shutdown":
        return ["feature", "start", host, "PowerDownConfirmed"];
      default:
        throw new Error(`Unsupported Veyon CLI action: ${action}`);
    }
  }

  async probeLocalCli() {
    const started = Date.now();
    try {
      const env = { ...process.env, XDG_RUNTIME_DIR: process.env.XDG_RUNTIME_DIR || "/tmp/runtime-veyon-probe" };
      const [verRes, featRes, plugRes] = await Promise.all([
        execFileAsync(this.binaryPath, ["--version"], { timeout: 5000, env }),
        execFileAsync(this.binaryPath, ["feature", "list"], { timeout: 5000, env }),
        execFileAsync(this.binaryPath, ["plugin", "list"], { timeout: 5000, env })
      ]);
      const version = verRes.stdout.trim().split(/\r?\n/).pop();
      const features = featRes.stdout.trim().split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      const plugins = plugRes.stdout.trim().split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      return {
        available: true,
        platform: process.platform,
        binary: this.binaryPath,
        version,
        has_webapi_plugin: plugins.includes("WebAPI"),
        has_authkeys_plugin: plugins.includes("AuthKeys"),
        has_screenlock_feature: features.includes("ScreenLock"),
        has_demo_feature: features.includes("FullScreenDemo") && features.includes("WindowDemo"),
        feature_count: features.length,
        plugin_count: plugins.length,
        features,
        plugins,
        probe_duration_ms: Date.now() - started
      };
    } catch (err) {
      return {
        available: false,
        platform: process.platform,
        binary: this.binaryPath,
        error: err.message,
        probe_duration_ms: Date.now() - started
      };
    }
  }

  async healthCheck() {
    const probe = await this.probeLocalCli();
    return {
      ok: probe.available,
      mode: this.dryRun ? "MÔ PHỎNG" : "VEYON_CLI_GPLV2",
      simulated: this.dryRun,
      probe
    };
  }

  async executeAction({ action, targets = [], params = {} }) {
    if (!ALLOWED_ADAPTER_ACTIONS.has(action)) {
      return { ok: false, mode: this.dryRun ? "MÔ PHỎNG" : "VEYON_CLI_GPLV2", error: `Action not allowed: ${action}` };
    }
    const results = [];
    for (const t of targets) {
      const host = typeof t === "string" ? t : (t.host || "127.0.0.1");
      const deviceId = typeof t === "string" ? t : t.device_id;
      const args = this.buildCliArgs(host, action, params);
      if (this.dryRun) {
        results.push({
          device_id: deviceId,
          ok: true,
          simulated: true,
          adapter_mode: "MÔ PHỎNG",
          command_preview: [this.binaryPath, ...args]
        });
      } else {
        try {
          const { stdout } = await execFileAsync(this.binaryPath, args, { timeout: 8000 });
          results.push({
            device_id: deviceId,
            ok: true,
            simulated: false,
            adapter_mode: "VEYON_CLI_GPLV2",
            stdout: stdout.trim()
          });
        } catch (err) {
          results.push({
            device_id: deviceId,
            ok: false,
            simulated: false,
            adapter_mode: "VEYON_CLI_GPLV2",
            error: err.message
          });
        }
      }
    }
    return {
      ok: results.every((r) => r.ok),
      mode: this.dryRun ? "MÔ PHỎNG" : "VEYON_CLI_GPLV2",
      simulated: this.dryRun,
      results
    };
  }
}

module.exports = { VeyonCliAdapter };
