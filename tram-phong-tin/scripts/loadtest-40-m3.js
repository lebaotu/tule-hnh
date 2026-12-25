"use strict";

/**
 * 40-Student M3 Load & Scale Verification (HTTPS TLS + Synthetic Data):
 * - Simulates 40 students (M01-M40) over real HTTPS TLS (pure-Node Room CA) running:
 *   1. Module 05 Exam LAN: 40 simultaneous joins, 40 draft autosaves, 40 durable submissions,
 *      40 simultaneous duplicate retries (idempotent deduplication), teacher review & export.
 *   2. Module 06 LAN Games: 40 students playing ALL 3 modes (`individual_race`, `team_coop`,
 *      `class_quest`) across multi-round gameplay with 0 errors.
 * - Measures p50/p95/p99 latency, wall time, CPU, and Peak RSS RAM.
 * - Writes `evidence/loadtest-40-m3-report.json` and `.md`.
 */
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const https = require("node:https");
const { performance } = require("node:perf_hooks");

const { LanHubServer } = require("../src/server/lan-hub");
const { ensureInternalTlsMaterial } = require("../src/common/tls");

function percentile(values, p) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return Math.round(sorted[idx] * 100) / 100;
}

function summarize(values) {
  const avg = values.reduce((a, b) => a + b, 0) / Math.max(1, values.length);
  return {
    count: values.length,
    avg_ms: Math.round(avg * 100) / 100,
    p50_ms: percentile(values, 50),
    p95_ms: percentile(values, 95),
    p99_ms: percentile(values, 99),
    max_ms: Math.round(Math.max(...values, 0) * 100) / 100
  };
}

function httpsJson(urlStr, method, token, body, caPem, agent) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const payload = body !== null && body !== undefined ? Buffer.from(JSON.stringify(body), "utf8") : null;
    const headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (payload) headers["Content-Length"] = payload.length;
    const req = https.request(
      {
        protocol: u.protocol,
        hostname: u.hostname,
        port: u.port,
        path: u.pathname + u.search,
        method,
        headers,
        ca: caPem,
        rejectUnauthorized: true,
        agent
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const buf = Buffer.concat(chunks);
          let data = {};
          try {
            data = buf.length ? JSON.parse(buf.toString("utf8")) : {};
          } catch {
            data = {};
          }
          resolve({ status: res.statusCode, ok: res.statusCode >= 200 && res.statusCode < 300, data });
        });
      }
    );
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function timed(fn, arr) {
  const t0 = performance.now();
  const res = await fn();
  arr.push(performance.now() - t0);
  return res;
}

async function main() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m3-load40-"));
  const tlsConfig = ensureInternalTlsMaterial({ tlsDir: path.join(tmpDir, "tls"), roomId: "ROOM-DEMO-01" });
  const keepAliveAgent = new https.Agent({ keepAlive: true, maxSockets: 64, ca: tlsConfig.caCertPem, rejectUnauthorized: true });

  const hub = new LanHubServer({
    host: "127.0.0.1",
    port: 0,
    storageDir: path.join(tmpDir, "hub-data"),
    auditFilePath: path.join(tmpDir, "audit.jsonl"),
    tlsConfig,
    realAuthEnabled: true,
    datasetKind: "synthetic"
  });
  hub.auth.upsertUser({ username: "gv-m3-load", password: "LoadM3Password#2026", role: "admin" });
  const info = await hub.start();

  const wallStart = performance.now();
  const cpuStart = process.cpuUsage();
  let peakRss = process.memoryUsage().rss;
  const sampleMem = () => {
    const rss = process.memoryUsage().rss;
    if (rss > peakRss) peakRss = rss;
  };

  try {
    const login = await httpsJson(
      `${info.url}/api/v1/auth/login`,
      "POST",
      null,
      { username: "gv-m3-load", password: "LoadM3Password#2026", room_id: "ROOM-DEMO-01" },
      tlsConfig.caCertPem,
      keepAliveAgent
    );
    const staffTok = login.data.token;

    // Enroll 40 simulated students M01..M40 over HTTPS TLS
    const students = [];
    for (let i = 1; i <= 40; i++) {
      const devId = `M${String(i).padStart(2, "0")}`;
      const enr = await httpsJson(
        `${info.url}/api/v1/auth/enrollment-code`,
        "POST",
        staffTok,
        { room_id: "ROOM-DEMO-01", device_id: devId },
        tlsConfig.caCertPem,
        keepAliveAgent
      );
      const reg = await httpsJson(
        `${info.url}/api/v1/devices/register`,
        "POST",
        null,
        { room_id: "ROOM-DEMO-01", device_id: devId, enrollment_code: enr.data.enrollment_code, runtime_mode: "simulated_load_client" },
        tlsConfig.caCertPem,
        keepAliveAgent
      );
      students.push({ deviceId: devId, token: reg.data.token, idx: i });
    }
    await Promise.all(
      students.map((s) =>
        httpsJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/devices/${s.deviceId}/heartbeat`, "POST", s.token, { heartbeat_seq: 1, status: "online" }, tlsConfig.caCertPem, keepAliveAgent)
      )
    );
    sampleMem();

    // --- PART 1: Module 05 Exam LAN (40 students simultaneous over HTTPS TLS) ---
    const examJoinMs = [];
    const examAutosaveMs = [];
    const examSubmitMs = [];
    const examRetryMs = [];

    const createdExam = await httpsJson(
      `${info.url}/api/v1/rooms/ROOM-DEMO-01/exams`,
      "POST",
      staffTok,
      {
        title: "Kiểm tra tải 40 HS — M3",
        source_ref: "synthetic:demo-v1",
        question_ids: ["SYN-L3-001", "SYN-L3-002", "SYN-L3-003", "SYN-L4-001", "SYN-L5-001"],
        shuffle_questions: true,
        shuffle_options: false,
        duration_sec: 600,
        exam_code: "LOAD-40",
        target_scope: { mode: "all" }
      },
      tlsConfig.caCertPem,
      keepAliveAgent
    );
    const examId = createdExam.data.exam_id;

    const joinResults = await Promise.all(
      students.map((s) =>
        timed(
          () => httpsJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/exams/${examId}/join`, "POST", s.token, { exam_code: "LOAD-40" }, tlsConfig.caCertPem, keepAliveAgent),
          examJoinMs
        )
      )
    );
    sampleMem();

    const autosaveResults = await Promise.all(
      students.map((s) =>
        timed(
          () => httpsJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/exams/${examId}/autosave`, "POST", s.token, {
            draft_seq: 1,
            answers: { "SYN-L3-001": 0, "SYN-L3-002": 1 }
          }, tlsConfig.caCertPem, keepAliveAgent),
          examAutosaveMs
        )
      )
    );

    const submitPayloadFor = (s) => ({
      client_submission_id: `load40-ex-${s.deviceId}`,
      answers: {
        "SYN-L3-001": 0,
        "SYN-L3-002": 1,
        "SYN-L3-003": s.idx % 2 === 0 ? 1 : 0,
        "SYN-L4-001": 1,
        "SYN-L5-001": 0
      }
    });

    const submitResults = await Promise.all(
      students.map((s) =>
        timed(
          () => httpsJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/exams/${examId}/submit`, "POST", s.token, submitPayloadFor(s), tlsConfig.caCertPem, keepAliveAgent),
          examSubmitMs
        )
      )
    );
    sampleMem();

    const retryResults = await Promise.all(
      students.map((s) =>
        timed(
          () => httpsJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/exams/${examId}/submit`, "POST", s.token, submitPayloadFor(s), tlsConfig.caCertPem, keepAliveAgent),
          examRetryMs
        )
      )
    );

    const examView = await httpsJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/exams/${examId}`, "GET", staffTok, null, tlsConfig.caCertPem, keepAliveAgent);

    // --- PART 2: Module 06 LAN Games (40 students across ALL 3 modes over HTTPS TLS) ---
    const gameAnswerMs = { individual_race: [], team_coop: [], class_quest: [] };
    const gameVerification = {};

    for (const mode of ["individual_race", "team_coop", "class_quest"]) {
      const gCreated = await httpsJson(
        `${info.url}/api/v1/rooms/ROOM-DEMO-01/games`,
        "POST",
        staffTok,
        {
          mode,
          source_ref: "synthetic:demo-v1",
          question_ids: ["SYN-L3-001", "SYN-L3-002", "SYN-L3-004"],
          round_count: 2,
          round_duration_sec: 30,
          target_accuracy_pct: 70,
          target_scope: { mode: "all" }
        },
        tlsConfig.caCertPem,
        keepAliveAgent
      );
      const gid = gCreated.data.game_id;
      await httpsJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/games/${gid}/start`, "POST", staffTok, {}, tlsConfig.caCertPem, keepAliveAgent);

      // Round 0 (answer 0 is correct)
      const r0Res = await Promise.all(
        students.map((s) =>
          timed(
            () => httpsJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/games/${gid}/answer`, "POST", s.token, {
              answer: s.idx <= 32 ? 0 : 2, // 80% accuracy (>= 70%)
              round_index: 0, phase: "active", client_answer_id: `r0-${mode}-${s.idx}`
            }, tlsConfig.caCertPem, keepAliveAgent),
            gameAnswerMs[mode]
          )
        )
      );
      await httpsJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/games/${gid}/next-round`, "POST", staffTok, {}, tlsConfig.caCertPem, keepAliveAgent);

      // Round 1 (answer 1 is correct)
      const r1Res = await Promise.all(
        students.map((s) =>
          timed(
            () => httpsJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/games/${gid}/answer`, "POST", s.token, {
              answer: s.idx <= 34 ? 1 : 3, // 85% accuracy (>= 70%)
              round_index: 1, phase: "active", client_answer_id: `r1-${mode}-${s.idx}`
            }, tlsConfig.caCertPem, keepAliveAgent),
            gameAnswerMs[mode]
          )
        )
      );
      const fin = await httpsJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/games/${gid}/next-round`, "POST", staffTok, {}, tlsConfig.caCertPem, keepAliveAgent);
      sampleMem();

      gameVerification[mode] = {
        answers_ok: r0Res.filter((r) => r.ok).length + r1Res.filter((r) => r.ok).length,
        expected_answers: 80,
        status: fin.data.game.status,
        top_summary: mode === "team_coop"
          ? fin.data.game.team_standings.slice(0, 2).map((t) => ({ team_id: t.team_id, score: t.score }))
          : mode === "class_quest"
            ? fin.data.game.class_quest
            : fin.data.game.individual_standings.slice(0, 2).map((p) => ({ device_id: p.device_id, score: p.score, rank: p.rank }))
      };
    }

    const totalWallMs = Math.round((performance.now() - wallStart) * 100) / 100;
    const cpuDelta = process.cpuUsage(cpuStart);
    const cpuMs = Math.round(((cpuDelta.user + cpuDelta.system) / 1000) * 100) / 100;

    const examVerified = {
      joined_ok: joinResults.filter((r) => r.ok).length,
      autosaved_ok: autosaveResults.filter((r) => r.ok).length,
      submitted_durable_ok: submitResults.filter((r) => r.ok && r.data.durable === true && r.data.receipt_id).length,
      retries_deduplicated_ok: retryResults.filter((r) => r.ok && r.data.deduplicated === true).length,
      hub_submitted_count: examView.data.summary.submitted_count
    };

    const allPassed =
      examVerified.joined_ok === 40 &&
      examVerified.autosaved_ok === 40 &&
      examVerified.submitted_durable_ok === 40 &&
      examVerified.retries_deduplicated_ok === 40 &&
      examVerified.hub_submitted_count === 40 &&
      Object.values(gameVerification).every((gv) => gv.answers_ok === 80 && gv.status === "finished");

    const report = {
      schema: "tram-phong-tin-loadtest-m3-v1",
      generated_at: new Date().toISOString(),
      environment: {
        os: `${os.type()} ${os.release()} (${os.arch()})`,
        node: process.version,
        cpu_cores: os.cpus().length,
        transport: "HTTPS TLS 1.2/1.3 (Room CA thuần Node.js) trên loopback 127.0.0.1",
        client_mode: "40 simulated_load_client (MÔ PHỎNG dữ liệu giả, không chạy trên máy trường)"
      },
      exam_verification: examVerified,
      game_verification: gameVerification,
      all_passed: allPassed,
      latency: {
        exam_join_40_tls: summarize(examJoinMs),
        exam_autosave_40_tls: summarize(examAutosaveMs),
        exam_submit_durable_40_tls: summarize(examSubmitMs),
        exam_retry_idempotent_40_tls: summarize(examRetryMs),
        game_individual_race_80_answers_tls: summarize(gameAnswerMs.individual_race),
        game_team_coop_80_answers_tls: summarize(gameAnswerMs.team_coop),
        game_class_quest_80_answers_tls: summarize(gameAnswerMs.class_quest)
      },
      resources: {
        total_wall_ms: totalWallMs,
        process_cpu_ms: cpuMs,
        peak_rss_mb: Math.round((peakRss / (1024 * 1024)) * 100) / 100
      }
    };

    const outDir = path.resolve(__dirname, "../evidence");
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "loadtest-40-m3-report.json"), JSON.stringify(report, null, 2), "utf8");

    const md = [
      "# Báo cáo Thử tải M3 — 40 Học sinh Thi LAN & Chơi 3 Cơ chế Trò chơi LAN (HTTPS TLS)",
      "",
      `- **Thời điểm:** ${report.generated_at}`,
      `- **Môi trường:** ${report.environment.os}, Node ${report.environment.node}, ${report.environment.transport}`,
      `- **Chế độ:** ${report.environment.client_mode}`,
      `- **Kết quả tổng thể:** ${report.all_passed ? "**ĐẠT (40/40 Thi LAN + 40/40 × 3 Cơ chế Trò chơi LAN, 0 lỗi)**" : "**KHÔNG ĐẠT**"}`,
      "",
      "## Độ trễ đo được (ms)",
      "",
      "| Kịch bản 40 HS qua HTTPS TLS | Số lượt | Trung bình | p50 | **p95** | Max |",
      "|---|---:|---:|---:|---:|---:|",
      `| Vào thi đồng thời 40 máy (\`exam_join_40_tls\`) | ${report.latency.exam_join_40_tls.count} | ${report.latency.exam_join_40_tls.avg_ms} | ${report.latency.exam_join_40_tls.p50_ms} | **${report.latency.exam_join_40_tls.p95_ms}** | ${report.latency.exam_join_40_tls.max_ms} |`,
      `| Tự lưu nháp đồng thời 40 máy (\`exam_autosave_40_tls\`) | ${report.latency.exam_autosave_40_tls.count} | ${report.latency.exam_autosave_40_tls.avg_ms} | ${report.latency.exam_autosave_40_tls.p50_ms} | **${report.latency.exam_autosave_40_tls.p95_ms}** | ${report.latency.exam_autosave_40_tls.max_ms} |`,
      `| Nộp bài thi bền vững \`fsync\` 40 máy (\`exam_submit_durable_40_tls\`) | ${report.latency.exam_submit_durable_40_tls.count} | ${report.latency.exam_submit_durable_40_tls.avg_ms} | ${report.latency.exam_submit_durable_40_tls.p50_ms} | **${report.latency.exam_submit_durable_40_tls.p95_ms}** | ${report.latency.exam_submit_durable_40_tls.max_ms} |`,
      `| Bão thử lại nộp bài trùng khóa 40 máy (\`exam_retry_idempotent_40_tls\`) | ${report.latency.exam_retry_idempotent_40_tls.count} | ${report.latency.exam_retry_idempotent_40_tls.avg_ms} | ${report.latency.exam_retry_idempotent_40_tls.p50_ms} | **${report.latency.exam_retry_idempotent_40_tls.p95_ms}** | ${report.latency.exam_retry_idempotent_40_tls.max_ms} |`,
      `| Trò chơi 1: Đấu cá nhân 40 HS × 2 vòng (\`individual_race\`) | ${report.latency.game_individual_race_80_answers_tls.count} | ${report.latency.game_individual_race_80_answers_tls.avg_ms} | ${report.latency.game_individual_race_80_answers_tls.p50_ms} | **${report.latency.game_individual_race_80_answers_tls.p95_ms}** | ${report.latency.game_individual_race_80_answers_tls.max_ms} |`,
      `| Trò chơi 2: Đội hợp tác 40 HS × 2 vòng (\`team_coop\`) | ${report.latency.game_team_coop_80_answers_tls.count} | ${report.latency.game_team_coop_80_answers_tls.avg_ms} | ${report.latency.game_team_coop_80_answers_tls.p50_ms} | **${report.latency.game_team_coop_80_answers_tls.p95_ms}** | ${report.latency.game_team_coop_80_answers_tls.max_ms} |`,
      `| Trò chơi 3: Cả lớp vượt trạm 40 HS × 2 vòng (\`class_quest\`) | ${report.latency.game_class_quest_80_answers_tls.count} | ${report.latency.game_class_quest_80_answers_tls.avg_ms} | ${report.latency.game_class_quest_80_answers_tls.p50_ms} | **${report.latency.game_class_quest_80_answers_tls.p95_ms}** | ${report.latency.game_class_quest_80_answers_tls.max_ms} |`,
      "",
      `- **Tài nguyên đo được:** Tổng thời gian ${report.resources.total_wall_ms} ms · CPU tiến trình ${report.resources.process_cpu_ms} ms · Peak RSS RAM **${report.resources.peak_rss_mb} MB**.`
    ].join("\n") + "\n";

    fs.writeFileSync(path.join(outDir, "loadtest-40-m3-report.md"), md, "utf8");
    console.log(JSON.stringify(report, null, 2));
    if (!allPassed) process.exitCode = 1;
  } finally {
    keepAliveAgent.destroy();
    await hub.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error("[LOADTEST-40-M3] Lỗi:", err);
  process.exit(1);
});
