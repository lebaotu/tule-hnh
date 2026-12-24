"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

const { LanHubServer } = require("../src/server/lan-hub");
const { MockControlAdapter } = require("../src/adapters/mock-control-adapter");
const { sha256Hex, randomId } = require("../src/common/crypto");

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return Number(sorted[idx].toFixed(2));
}

function summarize(latencies) {
  const s = [...latencies].sort((a, b) => a - b);
  const avg = s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0;
  return {
    count: s.length,
    avg_ms: Number(avg.toFixed(2)),
    p50_ms: percentile(s, 50),
    p95_ms: percentile(s, 95),
    p99_ms: percentile(s, 99),
    max_ms: s.length ? Number(s[s.length - 1].toFixed(2)) : 0
  };
}

async function httpJson(url, method, token = null, body = null) {
  const t0 = performance.now();
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data, latencyMs: performance.now() - t0 };
}

async function runLoadTest() {
  const CLIENT_COUNT = 40;
  const HEARTBEAT_ROUNDS = 10;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-loadtest-"));
  const auditFile = path.join(tmpDir, "loadtest-audit.jsonl");

  const hub = new LanHubServer({
    host: "127.0.0.1",
    port: 0,
    adapter: new MockControlAdapter(),
    auditFilePath: auditFile,
    storageDir: path.join(tmpDir, "hub-data"),
    heartbeatTimeoutMs: 15_000,
    datasetKind: "synthetic"
  });

  const info = await hub.start();
  const hubUrl = info.url;
  const cpuStart = process.cpuUsage();
  const wallStart = performance.now();
  let peakRssBytes = process.memoryUsage().rss;
  const sampleMem = () => {
    const rss = process.memoryUsage().rss;
    if (rss > peakRssBytes) peakRssBytes = rss;
  };

  const login = await httpJson(`${hubUrl}/api/v1/auth/teacher-session`, "POST", null, {
    room_id: "ROOM-DEMO-01",
    role: "teacher",
    actor_id: "gv-loadtest-01"
  });
  const teacherToken = login.data.token;

  // 1. Register 40 simulated clients (M01..M40)
  const enrollLatencies = [];
  const clients = [];
  for (let i = 1; i <= CLIENT_COUNT; i++) {
    const deviceId = `M${String(i).padStart(2, "0")}`;
    const cRes = await httpJson(`${hubUrl}/api/v1/auth/enrollment-code`, "POST", teacherToken, {
      room_id: "ROOM-DEMO-01",
      device_id: deviceId
    });
    const rRes = await httpJson(`${hubUrl}/api/v1/devices/register`, "POST", null, {
      room_id: "ROOM-DEMO-01",
      device_id: deviceId,
      enrollment_code: cRes.data.enrollment_code,
      runtime_mode: "simulated_load_client"
    });
    enrollLatencies.push(rRes.latencyMs);
    clients.push({ deviceId, token: rRes.data.token, hbSeq: 0 });
  }
  sampleMem();

  // 2. Concurrent heartbeat bursts (10 rounds x 40 clients = 400 heartbeats)
  const hbLatencies = [];
  let hbErrors = 0;
  for (let round = 0; round < HEARTBEAT_ROUNDS; round++) {
    const results = await Promise.all(
      clients.map((c) => {
        c.hbSeq += 1;
        return httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/devices/${c.deviceId}/heartbeat`, "POST", c.token, {
          heartbeat_seq: c.hbSeq,
          status: "online",
          lock_state: "unlocked",
          runtime_mode: "simulated_load_client"
        });
      })
    );
    for (const r of results) {
      hbLatencies.push(r.latencyMs);
      if (!r.ok) hbErrors++;
    }
    sampleMem();
  }

  // 3. Broadcast commands (notice, 2-step bulk lock, unlock) across all 40 clients
  const cmdLatencies = [];
  for (let i = 0; i < 10; i++) {
    const nRes = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
      action: "notice",
      target_scope: { mode: "all" },
      params: { message: `Thông báo kiểm tải vòng ${i + 1}` }
    });
    cmdLatencies.push(nRes.latencyMs);
  }
  const conf = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/commands/confirm`, "POST", teacherToken, {
    action: "lock",
    target_scope: { mode: "all" }
  });
  const lockAll = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
    action: "lock",
    target_scope: { mode: "all" },
    confirmation_token: conf.data.confirmation_token
  });
  cmdLatencies.push(lockAll.latencyMs);
  const unlockAll = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/commands`, "POST", teacherToken, {
    action: "unlock",
    target_scope: { mode: "all" }
  });
  cmdLatencies.push(unlockAll.latencyMs);
  sampleMem();

  // 4. Distribute a 64 KB simulated SB3 package + 40 concurrent ACKs
  const pkgBuf = Buffer.alloc(64 * 1024, "S");
  const pkgSha = sha256Hex(pkgBuf);
  const pkgRes = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/packages`, "POST", teacherToken, {
    title: "Gói SB3 mô phỏng 64KB",
    format: "sb3",
    filename: "du-an-mau-64kb.sb3",
    content_base64: pkgBuf.toString("base64"),
    checksum_sha256: pkgSha,
    target_scope: { mode: "all" }
  });
  const ackLatencies = [];
  const ackResults = await Promise.all(
    clients.map((c) =>
      httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/packages/${pkgRes.data.package_id}/ack`, "POST", c.token, {
        verified: true,
        checksum_sha256: pkgSha,
        session_id: pkgRes.data.session_id
      })
    )
  );
  for (const r of ackResults) ackLatencies.push(r.latencyMs);
  sampleMem();

  // 5. 40 concurrent durable student submissions (32 KB each, fsync to disk) + 40 concurrent duplicate retries
  const subLatencies = [];
  const dedupLatencies = [];
  let subErrors = 0;
  let durableVerified = 0;
  let dedupVerified = 0;

  const submissionPayloads = clients.map((c) => {
    const buf = Buffer.from(`SUBMISSION-${c.deviceId}-` + "X".repeat(32 * 1024), "utf8");
    return {
      client: c,
      body: {
        client_submission_id: randomId(`load-${c.deviceId}`),
        package_id: pkgRes.data.package_id,
        session_id: pkgRes.data.session_id,
        device_id: c.deviceId,
        filename: `${c.deviceId}-bai-nop.sb3`,
        checksum_sha256: sha256Hex(buf),
        content_base64: buf.toString("base64"),
        saved_locally_at: new Date().toISOString(),
        offline_retry_count: 0
      }
    };
  });

  const subResults = await Promise.all(
    submissionPayloads.map((item) =>
      httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/submissions`, "POST", item.client.token, item.body)
    )
  );
  for (const r of subResults) {
    subLatencies.push(r.latencyMs);
    if (!r.ok || r.status !== 201) subErrors++;
    if (r.ok && r.data && r.data.durable === true) durableVerified++;
  }

  // Concurrent duplicate retry storm
  const dupResults = await Promise.all(
    submissionPayloads.map((item) =>
      httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/submissions`, "POST", item.client.token, {
        ...item.body,
        offline_retry_count: 1
      })
    )
  );
  for (const r of dupResults) {
    dedupLatencies.push(r.latencyMs);
    if (r.ok && r.status === 200 && r.data.deduplicated === true) dedupVerified++;
  }
  sampleMem();

  const finalState = await httpJson(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/state`, "GET", teacherToken);
  const wallMs = performance.now() - wallStart;
  const cpuDelta = process.cpuUsage(cpuStart);
  const cpuTotalMs = (cpuDelta.user + cpuDelta.system) / 1000;
  const cpuUtilizationPct = Number(((cpuTotalMs / wallMs) * 100).toFixed(2));
  const peakRssMb = Number((peakRssBytes / (1024 * 1024)).toFixed(2));

  const report = {
    schema: "tram-phong-tin-loadtest-v1",
    generated_at: new Date().toISOString(),
    environment: {
      os: `${os.type()} ${os.release()} (${os.arch()})`,
      node: process.version,
      cpu_cores: os.cpus().length,
      network_mode: "loopback 127.0.0.1 (isolated single-host VM)",
      client_mode: "40 simulated_load_client (MÔ PHỎNG tải, không chạy trên switch/máy thật)"
    },
    workload: {
      clients: CLIENT_COUNT,
      heartbeat_requests: CLIENT_COUNT * HEARTBEAT_ROUNDS,
      commands_dispatched: cmdLatencies.length,
      package_size_bytes: pkgBuf.length,
      submissions_sent: CLIENT_COUNT,
      duplicate_retries_sent: CLIENT_COUNT
    },
    verification: {
      online_clients: finalState.data.summary.online,
      unique_submissions_stored: finalState.data.summary.submissions,
      durable_submissions_verified: durableVerified,
      heartbeat_errors: hbErrors,
      submission_errors: subErrors,
      duplicate_retries_deduplicated: dedupVerified,
      all_passed:
        finalState.data.summary.online === CLIENT_COUNT &&
        finalState.data.summary.submissions === CLIENT_COUNT &&
        durableVerified === CLIENT_COUNT &&
        hbErrors === 0 &&
        subErrors === 0 &&
        dedupVerified === CLIENT_COUNT
    },
    latency: {
      enrollment: summarize(enrollLatencies),
      heartbeat_40x10: summarize(hbLatencies),
      commands_all40: summarize(cmdLatencies),
      package_ack_40: summarize(ackLatencies),
      submission_32kb_40: summarize(subLatencies),
      idempotent_retry_40: summarize(dedupLatencies)
    },
    resources: {
      total_wall_ms: Number(wallMs.toFixed(2)),
      process_cpu_ms: Number(cpuTotalMs.toFixed(2)),
      process_cpu_pct_of_single_core: cpuUtilizationPct,
      peak_rss_mb: peakRssMb
    }
  };

  await hub.stop();
  fs.rmSync(tmpDir, { recursive: true, force: true });

  const outDir = path.resolve(__dirname, "../evidence");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "loadtest-40-report.json"), JSON.stringify(report, null, 2), "utf8");

  const md = [
    "# Báo cáo thử tải 40 Client mô phỏng — M1",
    "",
    `- **Thời điểm chạy:** ${report.generated_at}`,
    `- **Môi trường:** ${report.environment.os} · Node ${report.environment.node} · ${report.environment.cpu_cores} vCPU`,
    `- **Phạm vi thực tế:** ${report.environment.network_mode} · ${report.environment.client_mode}`,
    `- **Kết quả tổng thể:** ${report.verification.all_passed ? "PASS (40/40 online, 40/40 bài nộp duy nhất, 40/40 chống trùng lặp)" : "FAIL"}`,
    "",
    "## Bảng độ trễ (ms)",
    "",
    "| Kịch bản | Số lượt | Trung bình | p50 | **p95** | p99 | Max |",
    "|---|---:|---:|---:|---:|---:|---:|",
    ...Object.entries(report.latency).map(
      ([k, v]) => `| \`${k}\` | ${v.count} | ${v.avg_ms} | ${v.p50_ms} | **${v.p95_ms}** | ${v.p99_ms} | ${v.max_ms} |`
    ),
    "",
    "## Tài nguyên tiến trình đo được",
    "",
    `- **Tổng thời gian kịch bản:** ${report.resources.total_wall_ms} ms`,
    `- **CPU tiến trình (Hub + driver kiểm tải):** ${report.resources.process_cpu_ms} ms (${report.resources.process_cpu_pct_of_single_core}% trên 1 lõi)`,
    `- **RAM đỉnh (Peak RSS):** ${report.resources.peak_rss_mb} MB`,
    "",
    "> **Ghi chú trung thực:** Số liệu trên đo LAN Hub + 40 client mô phỏng trên loopback Linux VM. Độ trễ mạng switch 100Mbps/1Gbps thực tế và tải truyền hình ảnh VNC (Veyon) cần đo bổ sung ở mốc M2 trên phòng máy Windows thật."
  ].join("\n");
  fs.writeFileSync(path.join(outDir, "loadtest-40-report.md"), md, "utf8");

  console.log(JSON.stringify(report, null, 2));
  if (!report.verification.all_passed) {
    process.exit(1);
  }
}

runLoadTest().catch((err) => {
  console.error("[LOADTEST] Lỗi:", err);
  process.exit(1);
});
