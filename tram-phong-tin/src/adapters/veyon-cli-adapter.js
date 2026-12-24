"use strict";

const { execFile } = require("node:child_process");
const { promisify } = require("node:util");
const { ControlAdapter, ALLOWED_ADAPTER_ACTIONS } = require("./control-adapter");

const execFileAsync = promisify(execFile);

const HOST_RE = /^[a-zA-Z0-9._:-]{1,128}$/;
const MIN_VEYON_VERSION = [4, 5, 0];

function parseSemver(raw) {
  const m = /(\d+)\.(\d+)(?:\.(\d+))?/.exec(String(raw || ""));
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3] || 0)];
}

function isVersionAtLeast(ver, minVer) {
  if (!ver) return false;
  for (let i = 0; i < 3; i++) {
    if (ver[i] > minVer[i]) return true;
    if (ver[i] < minVer[i]) return false;
  }
  return true;
}

/**
 * VeyonCliAdapter (M2) — strictly uses free, open-source Veyon GPLv2 Core CLI
 * (`veyon-cli` on Linux, `veyon-wcli.exe` on Windows).
 *
 * Guarantees:
 * - ZERO commercial add-ons (no Auvidus, Chat, Entra ID, Internet Access Control,
 *   Network Discovery, or Screen Recorder).
 * - ZERO shell interpolation (always execFile with validated argument arrays).
 * - NEVER reports dry-run as real OS control:
 *   * dryRun=true  -> mode="VEYON_CLI_DRY_RUN", simulated=true, real_os_control=false
 *   * dryRun=false -> mode="VEYON_CLI_GPLV2",   simulated=false, real_os_control=true (ONLY if exit code 0)
 * - Fail-safe unlock stops BOTH ScreenLock and InputDevicesLock.
 * - Transparent support sends explicit TextMessage notice before view/control.
 */
class VeyonCliAdapter extends ControlAdapter {
  constructor({ binaryPath = null, dryRun = true, allowedApps = {}, commandTimeoutMs = 6000 } = {}) {
    super();
    this.binaryPath = binaryPath || (process.platform === "win32" ? "veyon-wcli.exe" : "veyon-cli");
    this.dryRun = Boolean(dryRun);
    this.commandTimeoutMs = commandTimeoutMs;
    this.allowedApps = {
      "scratch-offline": process.platform === "win32"
        ? "C:\\Program Files\\Scratch 3\\Scratch 3.exe"
        : "/usr/bin/scratch3",
      ...allowedApps
    };
    this.history = [];
    this.lastVerifiedProbe = null;
  }

  describe() {
    return {
      name: "veyon-cli-adapter",
      mode: this.dryRun ? "VEYON_CLI_DRY_RUN" : "VEYON_CLI_GPLV2",
      simulated: this.dryRun,
      real_os_control: !this.dryRun,
      badge: this.dryRun
        ? "VEYON CLI DRY-RUN (MÔ PHỎNG — Không điều khiển OS thật)"
        : "VEYON CLI GPLv2 (Điều khiển OS qua LAN)",
      platform: process.platform,
      binary: this.binaryPath,
      license: "GNU GPLv2 (chỉ dùng lõi mở miễn phí, 0 add-on thương mại)",
      min_supported_version: MIN_VEYON_VERSION.join("."),
      detected_version: this.lastVerifiedProbe ? this.lastVerifiedProbe.version : null,
      capabilities: [...ALLOWED_ADAPTER_ACTIONS],
      honest_limitations: [
        "Chế độ dryRun=true tuyệt đối không được coi là điều khiển OS thật.",
        "Trên Linux Ubuntu 24.04 cần cài kèm libqca-qt5-2-plugins để hỗ trợ RSA CryptoCore.",
        "Trên Windows 10/11 dùng veyon-wcli.exe cùng cặp khóa RSA AuthKeys; cần D nghiệm thu thực tế trên 2 máy Windows (xem windows/TEST-2-WINDOWS-PC.md)."
      ]
    };
  }

  /**
   * Builds exact GPLv2 veyon-cli argument array(s) for a single action on a validated host.
   * Returns a single args array for buildCliArgs (backwards compatible) or multiple steps
   * via buildCliSteps for compound fail-safe / transparent actions.
   */
  buildCliArgs(host, action, params = {}) {
    if (!HOST_RE.test(String(host || ""))) {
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

  buildCliSteps(host, action, params = {}) {
    if (action === "unlock") {
      // Fail-safe unlock stops BOTH ScreenLock and InputDevicesLock
      return [
        this.buildCliArgs(host, "unlock", params),
        ["feature", "stop", host, "InputDevicesLock"]
      ];
    }
    if (action === "stop_share") {
      return [
        ["feature", "stop", host, "FullScreenDemo"],
        ["feature", "stop", host, "WindowDemo"]
      ];
    }
    if (action === "request_support_view") {
      // Mandatory transparent notification before remote view
      const notice = String(
        params.notice || "MINH BẠCH: Giáo viên đang kết nối xem hỗ trợ màn hình (có thông báo, không ghi hình)."
      ).slice(0, 240);
      return [
        ["feature", "start", host, "TextMessage", JSON.stringify({ text: notice })],
        ["remoteaccess", "view", host]
      ];
    }
    return [this.buildCliArgs(host, action, params)];
  }

  async probeLocalCli() {
    const started = Date.now();
    const env = { ...process.env, XDG_RUNTIME_DIR: process.env.XDG_RUNTIME_DIR || "/tmp/runtime-veyon-probe" };
    try {
      const [verRes, helpRes, featRes, plugRes] = await Promise.all([
        execFileAsync(this.binaryPath, ["--version"], { timeout: 5000, env }),
        execFileAsync(this.binaryPath, ["help"], { timeout: 5000, env }),
        execFileAsync(this.binaryPath, ["feature", "list"], { timeout: 5000, env }),
        execFileAsync(this.binaryPath, ["plugin", "list"], { timeout: 5000, env })
      ]);
      const version = verRes.stdout.trim().split(/\r?\n/).pop();
      const parsedVer = parseSemver(version);
      const versionOk = isVersionAtLeast(parsedVer, MIN_VEYON_VERSION);
      const features = featRes.stdout.trim().split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      const plugins = plugRes.stdout.trim().split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      const cliModules = helpRes.stdout
        .split(/\r?\n/)
        .map((line) => /^\s+([a-z0-9_-]+)\s+-/.exec(line))
        .filter(Boolean)
        .map((m) => m[1]);

      const probe = {
        available: true,
        platform: process.platform,
        binary: this.binaryPath,
        version,
        version_supported: versionOk,
        min_supported_version: MIN_VEYON_VERSION.join("."),
        cli_modules: cliModules,
        has_webapi_plugin: plugins.includes("WebAPI"),
        has_authkeys_plugin: plugins.includes("AuthKeys"),
        has_desktop_access_dialog: plugins.includes("DesktopAccessDialog"),
        has_screenlock_feature: features.includes("ScreenLock") && features.includes("InputDevicesLock"),
        has_demo_feature: features.includes("FullScreenDemo") && features.includes("WindowDemo"),
        has_text_message: features.includes("TextMessage"),
        commercial_addons_used: false,
        feature_count: features.length,
        plugin_count: plugins.length,
        features,
        plugins,
        probe_duration_ms: Date.now() - started
      };
      this.lastVerifiedProbe = probe;
      return probe;
    } catch (err) {
      return {
        available: false,
        platform: process.platform,
        binary: this.binaryPath,
        version_supported: false,
        error: err.message,
        probe_duration_ms: Date.now() - started
      };
    }
  }

  async healthCheck() {
    const probe = await this.probeLocalCli();
    return {
      ok: probe.available && probe.version_supported,
      mode: this.dryRun ? "VEYON_CLI_DRY_RUN" : "VEYON_CLI_GPLV2",
      simulated: this.dryRun,
      real_os_control: !this.dryRun && probe.available && probe.version_supported,
      probe
    };
  }

  async executeAction({ action, targets = [], params = {} }) {
    const mode = this.dryRun ? "VEYON_CLI_DRY_RUN" : "VEYON_CLI_GPLV2";
    if (!ALLOWED_ADAPTER_ACTIONS.has(action)) {
      return { ok: false, mode, simulated: this.dryRun, real_os_control: false, error: `Action not allowed: ${action}` };
    }

    const env = { ...process.env, XDG_RUNTIME_DIR: process.env.XDG_RUNTIME_DIR || "/tmp/runtime-veyon-probe" };
    const results = [];
    for (const t of targets) {
      const deviceId = typeof t === "string" ? t : t.device_id;
      const host = typeof t === "string" ? null : t.host;
      if (!host || !HOST_RE.test(String(host))) {
        results.push({
          device_id: deviceId,
          ok: false,
          simulated: this.dryRun,
          real_os_control_executed: false,
          adapter_mode: mode,
          error: `Thiếu hoặc sai địa chỉ endpoint_host đã đăng ký cho máy '${deviceId}'.`
        });
        continue;
      }

      let steps;
      try {
        steps = this.buildCliSteps(host, action, params);
      } catch (err) {
        results.push({
          device_id: deviceId,
          host,
          ok: false,
          simulated: this.dryRun,
          real_os_control_executed: false,
          adapter_mode: mode,
          error: err.message
        });
        continue;
      }

      if (this.dryRun) {
        results.push({
          device_id: deviceId,
          host,
          ok: true,
          simulated: true,
          real_os_control_executed: false,
          adapter_mode: mode,
          command_preview: steps.map((args) => [this.binaryPath, ...args])
        });
      } else {
        const stepOutputs = [];
        let allOk = true;
        let lastErr = null;
        for (const args of steps) {
          try {
            const { stdout, stderr } = await execFileAsync(this.binaryPath, args, {
              timeout: this.commandTimeoutMs,
              env
            });
            stepOutputs.push({ args, exit_code: 0, stdout: stdout.trim(), stderr: stderr.trim() });
          } catch (err) {
            allOk = false;
            lastErr = err.stderr ? `${err.message} (${String(err.stderr).trim()})` : err.message;
            stepOutputs.push({ args, exit_code: err.code || 1, error: lastErr });
            break;
          }
        }
        results.push({
          device_id: deviceId,
          host,
          ok: allOk,
          simulated: false,
          real_os_control_executed: allOk,
          adapter_mode: mode,
          steps: stepOutputs,
          ...(lastErr ? { error: lastErr } : {})
        });
      }
    }

    const summary = {
      ok: results.length > 0 && results.every((r) => r.ok),
      mode,
      simulated: this.dryRun,
      real_os_control: !this.dryRun && results.length > 0 && results.every((r) => r.real_os_control_executed),
      results
    };
    this.history.push({ action, mode, simulated: this.dryRun, count: results.length, ok: summary.ok, at: new Date().toISOString() });
    return summary;
  }
}

module.exports = { VeyonCliAdapter, parseSemver, isVersionAtLeast };
