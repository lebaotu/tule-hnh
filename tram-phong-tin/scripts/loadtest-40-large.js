"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const https = require("node:https");
const os = require("node:os");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

const { LanHubServer } = require("../src/server/lan-hub");
const { MockControlAdapter } = require("../src/adapters/mock-control-adapter");
const { ensureInternalTlsMaterial } = require("../src/common/tls");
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

function httpsReq(urlStr, { method = "GET", headers = {}, bodyBuffer = null, agent }) {
  const t0 = performance.now();
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const h = { ...headers };
    if (bodyBuffer) h["Content-Length"] = bodyBuffer.length;
    const req = https.request(
      {
        hostname: u.hostname,
        port: u.port,
        path: u.pathname + u.search,
        method,
        headers: h,
        agent
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const buffer = Buffer.concat(chunks);
          let data = {};
          try {
            data = buffer.length ? JSON.parse(buffer.toString("utf8")) : {};
          } catch {
            data = {};
          }
          resolve({
            status: res.statusCode,
            ok: res.statusCode >= 200 && res.statusCode < 300,
            buffer,
            data,
            latencyMs: performance.now() - t0
          });
        });
      }
    );
    req.on("error", reject);
    if (bodyBuffer) req.write(bodyBuffer);
    req.end();
  });
}

async function runLargeFileLoadTest() {
  const CLIENT_COUNT = 40;
  const PKG_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB realistic Scratch .sb3 package (40x = 80 MB egress)
  const SUB_SIZE_BYTES = 1 * 1024 * 1024; // 1 MB realistic Scratch .sb3 submission (40x = 40 MB durable fsync ingress)

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-loadtest-large-"));
  const tlsConfig = ensureInternalTlsMaterial({ tlsDir: path.join(tmpDir, "tls"), roomId: "ROOM-DEMO-01" });
  const tlsAgent = new https.Agent({ ca: tlsConfig.caCertPem, keepAlive: true, maxSockets: 64 });

  const hub = new LanHubServer({
    host: "127.0.0.1",
    port: 0,
    adapter: new MockControlAdapter(),
    auditFilePath: path.join(tmpDir, "audit.jsonl"),
    storageDir: path.join(tmpDir, "hub-data"),
    tlsConfig,
    realAuthEnabled: true,
    heartbeatTimeoutMs: 30_000,
    datasetKind: "synthetic"
  });
  hub.auth.upsertUser({ username: "gv-load", password: "LoadTestPassword#2026", role: "admin" });

  const info = await hub.start();
  const hubUrl = info.url;
  const cpuStart = process.cpuUsage();
  const wallStart = performance.now();
  let peakRssBytes = process.memoryUsage().rss;
  const sampleMem = () => {
    const rss = process.memoryUsage().rss;
    if (rss > peakRssBytes) peakRssBytes = rss;
  };

  const login = await httpsReq(`${hubUrl}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    bodyBuffer: Buffer.from(JSON.stringify({ username: "gv-load", password: "LoadTestPassword#2026", room_id: "ROOM-DEMO-01" })),
    agent: tlsAgent
  });
  const teacherToken = login.data.token;

  // 1. Pair 40 simulated clients over HTTPS TLS
  const clients = [];
  for (let i = 1; i <= CLIENT_COUNT; i++) {
    const deviceId = `M${String(i).padStart(2, "0")}`;
    const enr = await httpsReq(`${hubUrl}/api/v1/auth/enrollment-code`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${teacherToken}` },
      bodyBuffer: Buffer.from(JSON.stringify({ room_id: "ROOM-DEMO-01", device_id: deviceId })),
      agent: tlsAgent
    });
    const reg = await httpsReq(`${hubUrl}/api/v1/devices/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      bodyBuffer: Buffer.from(
        JSON.stringify({
          room_id: "ROOM-DEMO-01",
          device_id: deviceId,
          enrollment_code: enr.data.enrollment_code,
          runtime_mode: "simulated_load_client"
        })
      ),
      agent: tlsAgent
    });
    clients.push({ deviceId, token: reg.data.token });
  }
  sampleMem();

  // 2. Upload 2 MB binary .sb3 package + 40 concurrent HTTPS downloads + 40 ACKs
  const pkgBuf = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), crypto.randomBytes(PKG_SIZE_BYTES - 4)]);
  const pkgSha = sha256Hex(pkgBuf);
  const pkgUpload = await httpsReq(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/packages/binary`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${teacherToken}`,
      "Content-Type": "application/octet-stream",
      "X-Filename": "du-an-thuc-hanh-2mb.sb3",
      "X-Format": "sb3",
      "X-Checksum-SHA256": pkgSha,
      "X-Target-Scope-Json": JSON.stringify({ mode: "all" })
    },
    bodyBuffer: pkgBuf,
    agent: tlsAgent
  });

  const dlStart = performance.now();
  const dlResults = await Promise.all(
    clients.map((c) =>
      httpsReq(`${hubUrl}${pkgUpload.data.download_url}`, {
        method: "GET",
        headers: { Authorization: `Bearer ${c.token}` },
        agent: tlsAgent
      })
    )
  );
  const dlWallMs = performance.now() - dlStart;
  let dlChecksumOk = 0;
  for (const r of dlResults) {
    if (r.ok && r.buffer.length === PKG_SIZE_BYTES && sha256Hex(r.buffer) === pkgSha) dlChecksumOk++;
  }
  sampleMem();

  // 3. 40 concurrent 1 MB raw binary durable submissions (fsync to disk) + 40 concurrent retries
  const baseSubPayload = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), crypto.randomBytes(SUB_SIZE_BYTES - 4)]);
  const subItems = clients.map((c, idx) => {
    const uniqueBuf = Buffer.from(baseSubPayload);
    uniqueBuf.writeUInt32BE(idx + 1, 4); // distinct binary payload per student
    return {
      client: c,
      subId: randomId(`lg-${c.deviceId}`),
      buf: uniqueBuf,
      sha: sha256Hex(uniqueBuf)
    };
  });

  const subStart = performance.now();
  const subResults = await Promise.all(
    subItems.map((it) =>
      httpsReq(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/submissions/binary`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${it.client.token}`,
          "Content-Type": "application/octet-stream",
          "X-Client-Submission-Id": it.subId,
          "X-Package-Id": pkgUpload.data.package_id,
          "X-Session-Id": pkgUpload.data.session_id,
          "X-Device-Id": it.client.deviceId,
          "X-Filename": `${it.client.deviceId}-bai-nop-1mb.sb3`,
          "X-Checksum-SHA256": it.sha,
          "X-Saved-Locally-At": new Date().toISOString(),
          "X-Offline-Retry-Count": "0"
        },
        bodyBuffer: it.buf,
        agent: tlsAgent
      })
    )
  );
  const subWallMs = performance.now() - subStart;
  let durableSubOk = 0;
  for (const r of subResults) {
    if (r.status === 201 && r.data && r.data.durable === true) durableSubOk++;
  }
  sampleMem();

  // 40 concurrent idempotent retries
  const dupResults = await Promise.all(
    subItems.map((it) =>
      httpsReq(`${hubUrl}/api/v1/rooms/ROOM-DEMO-01/submissions/binary`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${it.client.token}`,
          "Content-Type": "application/octet-stream",
          "X-Client-Submission-Id": it.subId,
          "X-Package-Id": pkgUpload.data.package_id,
          "X-Session-Id": pkgUpload.data.session_id,
          "X-Device-Id": it.client.deviceId,
          "X-Filename": `${it.client.deviceId}-bai-nop-1mb.sb3`,
          "X-Checksum-SHA256": it.sha,
          "X-Saved-Locally-At": new Date().toISOString(),
          "X-Offline-Retry-Count": "1"
        },
        bodyBuffer: it.buf,
        agent: tlsAgent
      })
    )
  );
  let dedupOk = 0;
  for (const r of dupResults) {
    if (r.status === 200 && r.data && r.data.deduplicated === true) dedupOk++;
  }

  const wallMs = performance.now() - wallStart;
  const cpuDelta = process.cpuUsage(cpuStart);
  const cpuTotalMs = (cpuDelta.user + cpuDelta.system) / 1000;
  const peakRssMb = Number((peakRssBytes / (1024 * 1024)).toFixed(2));

  const totalDownloadMb = (CLIENT_COUNT * PKG_SIZE_BYTES) / (1024 * 1024);
  const totalUploadMb = (CLIENT_COUNT * SUB_SIZE_BYTES) / (1024 * 1024);

  const report = {
    schema: "tram-phong-tin-loadtest-large-v2",
    generated_at: new Date().toISOString(),
    environment: {
      os: `${os.type()} ${os.release()} (${os.arch()})`,
      node: process.version,
      cpu_cores: os.cpus().length,
      transport: "HTTPS TLS 1.2/1.3 (Internal Room CA verified) trên loopback 127.0.0.1",
      client_mode: "40 simulated_load_client (MÔ PHỎNG tải, không chạy trên switch vật lý)"
    },
    workload: {
      clients: CLIENT_COUNT,
      package_sb3_size_mb: 2,
      total_egress_download_mb: totalDownloadMb,
      submission_sb3_size_mb: 1,
      total_ingress_durable_mb: totalUploadMb
    },
    verification: {
      downloads_sha256_verified: dlChecksumOk,
      durable_submissions_verified: durableSubOk,
      duplicate_retries_deduplicated: dedupOk,
      all_passed: dlChecksumOk === CLIENT_COUNT && durableSubOk === CLIENT_COUNT && dedupOk === CLIENT_COUNT
    },
    latency: {
      package_2mb_download_40_tls: summarize(dlResults.map((r) => r.latencyMs)),
      submission_1mb_durable_40_tls: summarize(subResults.map((r) => r.latencyMs)),
      idempotent_retry_1mb_40_tls: summarize(dupResults.map((r) => r.latencyMs))
    },
    throughput_loopback: {
      download_80mb_wall_ms: Number(dlWallMs.toFixed(2)),
      download_mb_per_sec: Number((totalDownloadMb / (dlWallMs / 1000)).toFixed(2)),
      upload_durable_40mb_wall_ms: Number(subWallMs.toFixed(2)),
      upload_durable_mb_per_sec: Number((totalUploadMb / (subWallMs / 1000)).toFixed(2))
    },
    school_lan_bandwidth_projection: {
      note: "Ước tính lý thuyết cho phòng Tin 40 máy (hiệu suất thực tế ~75% băng thông dây); cần xác nhận lại khi đo trên switch thật của trường.",
      fast_ethernet_100mbps_teacher_uplink: {
        effective_mb_per_sec: 9.4,
        distribute_2mb_to_40_pcs_est_sec: Number((totalDownloadMb / 9.4).toFixed(1)),
        collect_1mb_from_40_pcs_est_sec: Number((totalUploadMb / 9.4).toFixed(1)),
        distribute_10mb_to_40_pcs_est_sec: Number(((40 * 10) / 9.4).toFixed(1)),
        recommendation: "Nếu uplink máy GV là 100 Mbps, nên giữ tệp SB3 <= 5 MB hoặc phát theo từng tổ để tránh nghẽn khi đồng thời chiếu Veyon."
      },
      gigabit_1000mbps_teacher_uplink: {
        effective_mb_per_sec: 94.0,
        distribute_2mb_to_40_pcs_est_sec: Number((totalDownloadMb / 94.0).toFixed(2)),
        collect_1mb_from_40_pcs_est_sec: Number((totalUploadMb / 94.0).toFixed(2)),
        distribute_10mb_to_40_pcs_est_sec: Number(((40 * 10) / 94.0).toFixed(1)),
        recommendation: "Với uplink máy GV 1 Gbps, phân phối/thu 40 máy gói 2–10 MB hoàn tất trong vài giây và dư băng thông cho chiếu màn hình Veyon."
      }
    },
    resources: {
      total_wall_ms: Number(wallMs.toFixed(2)),
      process_cpu_ms: Number(cpuTotalMs.toFixed(2)),
      peak_rss_mb: peakRssMb
    }
  };

  tlsAgent.destroy();
  await hub.stop();
  fs.rmSync(tmpDir, { recursive: true, force: true });

  const outDir = path.resolve(__dirname, "../evidence");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "loadtest-40-large-report.json"), JSON.stringify(report, null, 2), "utf8");

  const md = [
    "# Báo cáo thử tải 40 Client tệp SB3 lớn qua HTTPS TLS (M2)",
    "",
    `- **Thời điểm chạy:** ${report.generated_at}`,
    `- **Môi trường:** ${report.environment.os} · Node ${report.environment.node} · ${report.environment.cpu_cores} vCPU`,
    `- **Kênh truyền:** ${report.environment.transport}`,
    `- **Kết quả:** ${report.verification.all_passed ? "PASS (40/40 tải 2 MB khớp SHA-256, 40/40 nộp 1 MB ghi bền vững đĩa, 40/40 chống trùng)" : "FAIL"}`,
    "",
    "## 1. Độ trễ đo được (ms)",
    "",
    "| Kịch bản tệp lớn qua HTTPS TLS | Số lượt | TB | p50 | **p95** | p99 | Max |",
    "|---|---:|---:|---:|---:|---:|---:|",
    ...Object.entries(report.latency).map(
      ([k, v]) => `| \`${k}\` | ${v.count} | ${v.avg_ms} | ${v.p50_ms} | **${v.p95_ms}** | ${v.p99_ms} | ${v.max_ms} |`
    ),
    "",
    "## 2. Băng thông đo trên loopback & Dự kiến giới hạn băng thông phòng Tin 40 máy",
    "",
    `- **Tải xuống 80 MB (40 × 2 MB SB3) qua TLS:** ${report.throughput_loopback.download_80mb_wall_ms} ms (${report.throughput_loopback.download_mb_per_sec} MB/s)`,
    `- **Nộp lên bền vững 40 MB (40 × 1 MB SB3 + fsync) qua TLS:** ${report.throughput_loopback.upload_durable_40mb_wall_ms} ms (${report.throughput_loopback.upload_durable_mb_per_sec} MB/s)`,
    `- **Peak RSS RAM:** ${report.resources.peak_rss_mb} MB`,
    "",
    "| Hạ tầng switch máy Giáo viên (dự kiến) | Phát 2 MB × 40 máy (80 MB) | Thu 1 MB × 40 máy (40 MB) | Phát 10 MB × 40 máy (400 MB) | Khuyến nghị vận hành |",
    "|---|---:|---:|---:|---|",
    `| **100 Mbps (Fast Ethernet, ~9.4 MB/s thực tế)** | ~${report.school_lan_bandwidth_projection.fast_ethernet_100mbps_teacher_uplink.distribute_2mb_to_40_pcs_est_sec} s | ~${report.school_lan_bandwidth_projection.fast_ethernet_100mbps_teacher_uplink.collect_1mb_from_40_pcs_est_sec} s | ~${report.school_lan_bandwidth_projection.fast_ethernet_100mbps_teacher_uplink.distribute_10mb_to_40_pcs_est_sec} s | Giới hạn tệp <= 5 MB hoặc phát theo tổ khi chiếu Veyon |`,
    `| **1 Gbps (Gigabit Ethernet, ~94 MB/s thực tế)** | ~${report.school_lan_bandwidth_projection.gigabit_1000mbps_teacher_uplink.distribute_2mb_to_40_pcs_est_sec} s | ~${report.school_lan_bandwidth_projection.gigabit_1000mbps_teacher_uplink.collect_1mb_from_40_pcs_est_sec} s | ~${report.school_lan_bandwidth_projection.gigabit_1000mbps_teacher_uplink.distribute_10mb_to_40_pcs_est_sec} s | Dư băng thông cho 2–15 MB + chiếu màn hình Veyon |`
  ].join("\n");
  fs.writeFileSync(path.join(outDir, "loadtest-40-large-report.md"), md, "utf8");

  console.log(JSON.stringify(report, null, 2));
  if (!report.verification.all_passed) process.exit(1);
}

runLargeFileLoadTest().catch((err) => {
  console.error("[LOADTEST-LARGE] Lỗi:", err);
  process.exit(1);
});
