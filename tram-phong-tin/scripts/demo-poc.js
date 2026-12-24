"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

const { LanHubServer } = require("../src/server/lan-hub");
const { MockControlAdapter } = require("../src/adapters/mock-control-adapter");
const { sha256Hex, randomId } = require("../src/common/crypto");

async function httpJson(url, method, token = null, body = null) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: res.status, ok: res.ok, data: await res.json().catch(() => ({})) };
}

/**
 * Starts a complete isolated M1 POC on 127.0.0.1:
 * - 1 LAN Hub + Teacher Console UI
 * - 3 REAL isolated student agent OS processes (M01, M02, M03)
 * - 35 simulated clients (M04..M38) online, leaving M39–M40 offline for realistic classroom state
 * - Seeds 1 distributed SB3/JSON package + 2 real verified receipts (synthetic data only)
 */
async function main() {
  const port = Number(process.env.PORT || 4780);
  const runtimeDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-demo-poc-"));
  const auditFile = path.join(runtimeDir, "audit.jsonl");

  const hub = new LanHubServer({
    host: "127.0.0.1",
    port,
    adapter: new MockControlAdapter(),
    auditFilePath: auditFile,
    storageDir: path.join(runtimeDir, "hub-data"),
    heartbeatTimeoutMs: 60_000,
    datasetKind: "synthetic"
  });

  const info = await hub.start();
  const hubUrl = info.url;

  const login = await httpJson(`${hubUrl}/api/v1/auth/teacher-session`, "POST", null, {
    room_id: "ROOM-DEMO-01",
    role: "teacher",
    actor_id: "gv-demo-01"
  });
  const teacherToken = login.data.token;

  // Launch 3 REAL isolated student OS processes: M01, M02, M03
  const children = [];
  for (const deviceId of ["M01", "M02", "M03"]) {
    const enr = await httpJson(`${hubUrl}/api/v1/auth/enrollment-code`, "POST", teacherToken, {
      room_id: "ROOM-DEMO-01",
      device_id: deviceId
    });
    const child = spawn(process.execPath, [path.resolve(__dirname, "../src/agent/run-agent.js")], {
      env: {
        ...process.env,
        HUB_URL: hubUrl,
        ROOM_ID: "ROOM-DEMO-01",
        DEVICE_ID: deviceId,
        ENROLLMENT_CODE: enr.data.enrollment_code,
        VAULT_DIR: path.join(runtimeDir, `vault-${deviceId}`)
      },
      stdio: "ignore"
    });
    children.push(child);
  }

  // Register 35 simulated clients (M04..M38); keep M39 & M40 offline so map shows offline state clearly
  const simTokens = new Map();
  for (let i = 4; i <= 38; i++) {
    const deviceId = `M${String(i).padStart(2, "0")}`;
    const enr = await httpJson(`${hubUrl}/api/v1/auth/enrollment-code`, "POST", teacherToken, {
      room_id: "ROOM-DEMO-01",
      device_id: deviceId
    });
    const reg = await httpJson(`${hubUrl}/api/v1/devices/register`, "POST", null, {
      room_id: "ROOM-DEMO-01",
      device_id: deviceId,
      enrollment_code: enr.data.enrollment_code,
      runtime_mode: "simulated_load_client"
    });
    simTokens.set(deviceId, reg.data.token);
  }

  // Wait briefly for M01..M03 child processes to finish enrollment + SSE
  await new Promise((r) => setTimeout(r, 700));

  // Advance lesson flow to 'thuc_hanh' & distribute a real sample package + record 2 sample submissions
  await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/session/stage`, "POST", teacherToken, {
    stage: "thuc_hanh"
  });
  const pkgBuf = Buffer.from(
    JSON.stringify({ lesson: "Scratch mẫu M1", tasks: ["Di chuyển 10 bước", "Phát âm thanh"], dataset_kind: "synthetic" }, null, 2),
    "utf8"
  );
  const pkgRes = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/packages`, "POST", teacherToken, {
    title: "Bài thực hành mẫu Scratch (JSON)",
    format: "json",
    filename: "bai-thuc-hanh-scratch-mau.json",
    content_base64: pkgBuf.toString("base64"),
    checksum_sha256: sha256Hex(pkgBuf),
    target_scope: { mode: "all" }
  });

  // Simulated ACK & 2 synthetic submissions from M04 and M10
  for (const [devId, tok] of simTokens.entries()) {
    await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/packages/${pkgRes.data.package_id}/ack`, "POST", tok, {
      verified: true,
      checksum_sha256: pkgRes.data.checksum_sha256,
      session_id: pkgRes.data.session_id
    });
    if (devId === "M04" || devId === "M10") {
      const subBuf = Buffer.from(JSON.stringify({ device: devId, status: "done", synthetic: true }), "utf8");
      await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/submissions`, "POST", tok, {
        client_submission_id: randomId(`demo-${devId}`),
        package_id: pkgRes.data.package_id,
        session_id: pkgRes.data.session_id,
        device_id: devId,
        filename: `${devId}-san-pham-mau.sb3`,
        checksum_sha256: sha256Hex(subBuf),
        content_base64: subBuf.toString("base64"),
        saved_locally_at: new Date().toISOString(),
        offline_retry_count: devId === "M10" ? 1 : 0
      });
    }
  }

  // Put M09 into focus_mode to show live lock/focus visual state on the classroom map
  await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
    action: "focus_on",
    target_scope: { mode: "single", device_ids: ["M09"] }
  });

  console.log(`[DEMO-POC] Teacher Console sẵn sàng tại ${hubUrl}`);
  console.log(`[DEMO-POC] 3 tiến trình HS cô lập thật (M01–M03) + 35 client mô phỏng (M04–M38) + 2 máy offline (M39–M40).`);

  // Keep simulated clients alive with periodic heartbeat
  const hbInterval = setInterval(async () => {
    for (const [devId, tok] of simTokens.entries()) {
      await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/devices/${devId}/heartbeat`, "POST", tok, {
        status: "online",
        runtime_mode: "simulated_load_client"
      }).catch(() => {});
    }
  }, 15_000);
  hbInterval.unref();

  const cleanup = async () => {
    clearInterval(hbInterval);
    for (const ch of children) ch.kill("SIGTERM");
    await hub.stop();
    fs.rmSync(runtimeDir, { recursive: true, force: true });
    process.exit(0);
  };
  process.on("SIGINT", cleanup);
  process.on("SIGTERM", cleanup);
}

main().catch((err) => {
  console.error("[DEMO-POC] Lỗi:", err);
  process.exit(1);
});
