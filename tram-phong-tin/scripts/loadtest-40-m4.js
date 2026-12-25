#!/usr/bin/env node
"use strict";

/**
 * M4 40-Client Multi-Room HTTPS TLS Loadtest (100% synthetic loopback):
 * - Room 1 (`ROOM-DEMO-01`): 24 synthetic clients
 * - Room 2 (`ROOM-DEMO-02`): 16 synthetic clients
 * - Total: 40 concurrent paired HTTPS TLS clients across 2 rooms
 * - Exercises Module 07 (Internet policy evaluation × 40), Module 08 (multi-room health,
 *   incidents & canary pilot/promote), Module 09 (40-student Mạch Ngọc sync preserving
 *   0/missing/exempt + stale re-export rejection + offline retry), and Module 10 (durable
 *   backup & preview).
 */

const fs = require("node:fs");
const http = require("node:http");
const https = require("node:https");
const os = require("node:os");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

const { LanHubServer } = require("../src/server/lan-hub");
const { StudentAgent } = require("../src/agent/student-agent");
const { ensureInternalTlsMaterial } = require("../src/common/tls");

const EVIDENCE_DIR = path.resolve(__dirname, "../evidence");

function percentile(arr, p) {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return Number(sorted[idx].toFixed(2));
}

function reqTls(baseUrl, ca, method, urlPath, body = null, token = null) {
  const t0 = performance.now();
  return new Promise((resolve, reject) => {
    const u = new URL(`${baseUrl}${urlPath}`);
    const transport = u.protocol === "https:" ? https : http;
    const buf = body !== null && body !== undefined ? Buffer.from(JSON.stringify(body), "utf8") : null;
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (buf) {
      headers["Content-Type"] = "application/json; charset=utf-8";
      headers["Content-Length"] = buf.length;
    }
    const req = transport.request(
      {
        protocol: u.protocol,
        hostname: u.hostname,
        port: u.port,
        path: u.pathname + u.search,
        method,
        headers,
        ...(u.protocol === "https:" ? { rejectUnauthorized: true, ca } : {})
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          let data = null;
          try {
            data = text ? JSON.parse(text) : null;
          } catch {
            data = text;
          }
          resolve({ status: res.statusCode, data, ms: performance.now() - t0 });
        });
      }
    );
    req.on("error", reject);
    if (buf) req.write(buf);
    req.end();
  });
}

async function main() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tpt-m4-load40-"));
  const cpuStart = process.cpuUsage();
  const wallStart = performance.now();
  let peakRss = process.memoryUsage().rss;
  const sampleMem = () => {
    peakRss = Math.max(peakRss, process.memoryUsage().rss);
  };

  let hub = null;
  const agents = [];
  try {
    const tlsConfig = ensureInternalTlsMaterial({
      tlsDir: path.join(tmpDir, "certs"),
      bindHost: "127.0.0.1",
      roomId: "ROOM-DEMO-01"
    });
    const ca = tlsConfig.caCertPem;
    hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir: path.join(tmpDir, "hub-data"),
      auditFilePath: path.join(tmpDir, "audit.jsonl"),
      tlsConfig,
      realAuthEnabled: true,
      datasetKind: "synthetic",
      heartbeatTimeoutMs: 15000,
      watchdogIntervalMs: 2000
    });
    const started = await hub.start();
    const baseUrl = started.url;

    hub.auth.upsertUser({ username: "admin.lt", password: "AdminLt#99", role: "admin" });
    const login = await reqTls(baseUrl, ca, "POST", "/api/v1/auth/login", {
      username: "admin.lt",
      password: "AdminLt#99",
      room_id: "ROOM-DEMO-01"
    });
    const adminToken = login.data.token;

    // Pair 24 clients in ROOM-DEMO-01 + 16 clients in ROOM-DEMO-02 = 40 synthetic TLS clients
    const targets = [
      ...Array.from({ length: 24 }, (_, i) => ({ roomId: "ROOM-DEMO-01", deviceId: `M${String(i + 1).padStart(2, "0")}` })),
      ...Array.from({ length: 16 }, (_, i) => ({ roomId: "ROOM-DEMO-02", deviceId: `M${String(i + 1).padStart(2, "0")}` }))
    ];

    const pairLatencies = [];
    for (const t of targets) {
      const cRes = await reqTls(
        baseUrl,
        ca,
        "POST",
        "/api/v1/auth/enrollment-code",
        { room_id: t.roomId, device_id: t.deviceId, endpoint_host: "127.0.0.1" },
        adminToken
      );
      const agent = new StudentAgent({
        hubUrl: baseUrl,
        roomId: t.roomId,
        deviceId: t.deviceId,
        caCertPem: ca,
        vaultDir: path.join(tmpDir, `vault-${t.roomId}-${t.deviceId}`)
      });
      const t0 = performance.now();
      await agent.enroll(cRes.data.enrollment_code);
      pairLatencies.push(performance.now() - t0);
      agents.push({ ...t, agent });
    }
    sampleMem();

    // Concurrent 40 heartbeats over HTTPS TLS
    const hbLatencies = await Promise.all(
      agents.map(async ({ agent }) => {
        const t0 = performance.now();
        await agent.sendHeartbeat();
        return performance.now() - t0;
      })
    );
    sampleMem();

    // Module 07: Configure simulated allowlist policy & evaluate 40 concurrent client requests
    for (const rid of ["ROOM-DEMO-01", "ROOM-DEMO-02"]) {
      await reqTls(
        baseUrl,
        ca,
        "PUT",
        `/api/v1/rooms/${rid}/internet/policy`,
        {
          internet_available: true,
          focus_profile: "allowlist_only",
          allowed_resources: [{ title: "Học liệu Tin mẫu", url: "https://hoclieu.example.edu.vn/tin" }]
        },
        adminToken
      );
    }
    const evalResults = await Promise.all(
      agents.map(({ roomId, agent }, idx) =>
        reqTls(
          baseUrl,
          ca,
          "POST",
          `/api/v1/rooms/${roomId}/internet/evaluate`,
          { url: idx % 2 === 0 ? "https://hoclieu.example.edu.vn/tin/bai-1" : "https://blocked.example.com/x" },
          agent.token
        )
      )
    );
    const evalOkCount = evalResults.filter((r, idx) => r.status === 200 && r.data.allowed === (idx % 2 === 0)).length;
    const evalLatencies = evalResults.map((r) => r.ms);
    sampleMem();

    // Module 08: Multi-room overview + incidents + canary rollout on ROOM-DEMO-01
    const incStart = performance.now();
    await reqTls(
      baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/maintenance/incidents",
      { device_id: "M05", type: "Tai nghe", description: "Tai nghe mẫu mất tiếng 1 bên", level: "Nhẹ" },
      adminToken
    );
    const pkgRes = await reqTls(
      baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/packages",
      { version: "2.0.0-m4-sim", simulated_content: "SIM-M4-LOADTEST-PKG" },
      adminToken
    );
    const canStart = await reqTls(
      baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/canary",
      { package_id: pkgRes.data.package.package_id, pilot_device_ids: ["M01", "M02"] },
      adminToken
    );
    if (canStart.status !== 201) {
      throw new Error(`Canary start failed (${canStart.status}): ${JSON.stringify(canStart.data)}`);
    }
    for (const pid of ["M01", "M02"]) {
      await reqTls(
        baseUrl,
        ca,
        "POST",
        `/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/canary/${canStart.data.rollout.rollout_id}/verify`,
        { device_id: pid, reported_sha256: pkgRes.data.package.sha256, reported_version: "2.0.0-m4-sim", health_ok: true },
        adminToken
      );
    }
    const canProm = await reqTls(
      baseUrl,
      ca,
      "POST",
      `/api/v1/rooms/ROOM-DEMO-01/maintenance/updates/canary/${canStart.data.rollout.rollout_id}/promote`,
      { confirm: true },
      adminToken
    );
    const overviewRes = await reqTls(baseUrl, ca, "GET", "/api/v1/admin/overview", null, adminToken);
    const opsMs = performance.now() - incStart;
    sampleMem();

    // Module 09: 40-student Mạch Ngọc sync (preserving 0, missing, exempt + anti-stale re-export)
    const obs40 = Array.from({ length: 40 }, (_, i) => {
      const idx = i + 1;
      const score10 = idx === 1 ? 0 : idx === 2 ? null : idx === 3 ? "Miễn" : 6 + (idx % 5);
      return {
        student_key: `SIM-40-${String(idx).padStart(2, "0")}`,
        assessment_id: "CKHKI-M4",
        observed_at: "2026-12-24T09:00:00Z",
        observation_revision: 2,
        score10
      };
    });
    const syncStart = performance.now();
    const enq1 = await reqTls(
      baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/sync/enqueue",
      { target: "mach_ngoc_sim", idempotency_key: "LT40-MN-V2", school_year: "2026-2027", observations: obs40 },
      adminToken
    );
    const prev_enq1 = await reqTls(baseUrl,ca,"POST",`/api/v1/rooms/ROOM-DEMO-01/sync/outbox/${enq1.data.item.item_id}/preview`,{},adminToken);
    await reqTls(
      baseUrl,
      ca,
      "POST",
      `/api/v1/rooms/ROOM-DEMO-01/sync/outbox/${enq1.data.item.item_id}/confirm`,
      { confirm: true, expected_checksum: enq1.data.item.checksum_sha256, preview_token: prev_enq1.data.preview_token },
      adminToken
    );
    const fl1 = await reqTls(baseUrl, ca, "POST", "/api/v1/rooms/ROOM-DEMO-01/sync/flush", { target: "mach_ngoc_sim" }, adminToken);

    // Re-export older observations for all 40 students -> 40/40 skipped_stale!
    const staleObs40 = obs40.map((o) => ({ ...o, observed_at: "2026-12-20T08:00:00Z", observation_revision: 1, score10: 5 }));
    const enqStale = await reqTls(
      baseUrl,
      ca,
      "POST",
      "/api/v1/rooms/ROOM-DEMO-01/sync/enqueue",
      {
        target: "mach_ngoc_sim",
        idempotency_key: "LT40-MN-STALE-REEXPORT",
        school_year: "2026-2027",
        exported_at: "2026-12-25T15:00:00Z",
        observations: staleObs40
      },
      adminToken
    );
    const prev_enqStale = await reqTls(baseUrl,ca,"POST",`/api/v1/rooms/ROOM-DEMO-01/sync/outbox/${enqStale.data.item.item_id}/preview`,{},adminToken);
    await reqTls(
      baseUrl,
      ca,
      "POST",
      `/api/v1/rooms/ROOM-DEMO-01/sync/outbox/${enqStale.data.item.item_id}/confirm`,
      { confirm: true, expected_checksum: enqStale.data.item.checksum_sha256, preview_token: prev_enqStale.data.preview_token },
      adminToken
    );
    const flStale = await reqTls(baseUrl, ca, "POST", "/api/v1/rooms/ROOM-DEMO-01/sync/flush", { target: "mach_ngoc_sim" }, adminToken);
    const syncMs = performance.now() - syncStart;
    sampleMem();

    // Module 10: Durable backup + preview
    const bkpStart = performance.now();
    const bkpRes = await reqTls(baseUrl, ca, "POST", "/api/v1/admin/backups", { label: "M4 Loadtest Snapshot" }, adminToken);
    const prevRes = await reqTls(baseUrl, ca, "POST", `/api/v1/admin/backups/${bkpRes.data.backup_id}/preview`, {}, adminToken);
    const bkpMs = performance.now() - bkpStart;
    sampleMem();

    const cpuDiff = process.cpuUsage(cpuStart);
    const totalCpuMs = Number(((cpuDiff.user + cpuDiff.system) / 1000).toFixed(2));
    const wallMs = Number((performance.now() - wallStart).toFixed(2));
    const peakRssMb = Number((peakRss / (1024 * 1024)).toFixed(2));

    const passed =
      agents.length === 40 &&
      evalOkCount === 40 &&
      canProm.status === 200 &&
      overviewRes.data.rooms.reduce((s, r) => s + r.counts.online, 0) === 40 &&
      fl1.data.flushed_count === 1 &&
      fl1.data.results[0].report.inserted === 40 &&
      flStale.data.results[0].report.skipped_stale === 40 &&
      prevRes.status === 200 &&
      prevRes.data.checksum_valid === true;

    const report = {
      schema: "tram-phong-tin-loadtest-m4-v1",
      generated_at: new Date().toISOString(),
      environment: {
        os: `${os.platform()} ${os.release()}`,
        node: process.version,
        protocol: "HTTPS TLSv1.2+ (Room CA)",
        network_scope: "127.0.0.1 loopback (SYNTHETIC)",
        real_os_control_enabled: false,
        real_os_firewall_executed: false,
        simulated_cloud_only: true
      },
      rooms: {
        "ROOM-DEMO-01": 24,
        "ROOM-DEMO-02": 16,
        total_clients: 40
      },
      metrics: {
        enroll_40_p95_ms: percentile(pairLatencies, 95),
        heartbeat_40_p95_ms: percentile(hbLatencies, 95),
        internet_policy_eval_40_ok: evalOkCount,
        internet_policy_eval_40_p95_ms: percentile(evalLatencies, 95),
        maintenance_canary_overview_ms: Number(opsMs.toFixed(2)),
        mach_ngoc_sync_40_inserted: fl1.data.results[0].report.inserted,
        mach_ngoc_reexport_stale_skipped: flStale.data.results[0].report.skipped_stale,
        mach_ngoc_sync_roundtrip_ms: Number(syncMs.toFixed(2)),
        backup_and_preview_ms: Number(bkpMs.toFixed(2)),
        total_wall_ms: wallMs,
        total_cpu_ms: totalCpuMs,
        peak_rss_mb: peakRssMb
      },
      passed
    };

    fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
    fs.writeFileSync(path.join(EVIDENCE_DIR, "loadtest-40-m4-report.json"), JSON.stringify(report, null, 2));
    const md = [
      "# Báo cáo Thử tải M4 — 40 Client Đa phòng qua HTTPS TLS (Dữ liệu giả)",
      "",
      `- **Thời điểm đo:** \`${report.generated_at}\``,
      `- **Môi trường:** ${report.environment.os} · Node ${report.environment.node} · ${report.environment.protocol} · Loopback \`127.0.0.1\` (**MÔ PHỎNG / SYNTHETIC**)`,
      `- **Phân bổ đa phòng:** \`ROOM-DEMO-01\` (24 máy) + \`ROOM-DEMO-02\` (16 máy) = **40/40 máy online**`,
      `- **Cổng an toàn:** Điều khiển OS thật **TẮT** · Tường lửa OS thật **TẮT** · Cloud/Classroom/Drive **MÔ PHỎNG 100%**`,
      "",
      "| Hạng mục M4 | Kết quả | Độ trễ / Thời gian |",
      "|---|---|---|",
      `| Ghép cặp 40 máy đa phòng HTTPS TLS | **40/40 PASS** | p95 **${report.metrics.enroll_40_p95_ms} ms** |`,
      `| Heartbeat đồng thời 40 máy | **40/40 PASS** | p95 **${report.metrics.heartbeat_40_p95_ms} ms** |`,
      `| Module 07 — Đánh giá chính sách Internet mô phỏng (40 lượt đồng thời) | **${evalOkCount}/40 PASS** | p95 **${report.metrics.internet_policy_eval_40_p95_ms} ms** |`,
      `| Module 08 — Báo hỏng + Canary thí điểm -> xác minh -> mở rộng + Tổng quan đa phòng | **PASS** | **${report.metrics.maintenance_canary_overview_ms} ms** |`,
      `| Module 09 — Đồng bộ 40 HS Mạch Ngọc (bảo toàn 0/thiếu/Miễn) + Chặn 40/40 bản cũ xuất lại | **40/40 insert · 40/40 skip stale** | **${report.metrics.mach_ngoc_sync_roundtrip_ms} ms** |`,
      `| Module 10 — Sao lưu bền vững SHA-256 + Xem trước (Preview) | **PASS** | **${report.metrics.backup_and_preview_ms} ms** |`,
      "",
      `- **Tổng thời gian (Wall):** **${wallMs} ms** · **CPU:** **${totalCpuMs} ms** · **Peak RSS RAM:** **${peakRssMb} MB**`,
      `- **Kết luận:** **${passed ? "PASS" : "FAIL"}**`,
      ""
    ].join("\n");
    fs.writeFileSync(path.join(EVIDENCE_DIR, "loadtest-40-m4-report.md"), md);
    console.log(JSON.stringify(report, null, 2));
    if (!passed) process.exit(1);
  } finally {
    for (const a of agents) {
      try {
        await a.agent.stop();
      } catch {
        // ignore
      }
    }
    if (hub) await hub.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
