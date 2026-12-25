"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const https = require("node:https");
const os = require("node:os");
const path = require("node:path");

const { LanHubServer } = require("../src/server/lan-hub");
const { StudentAgent } = require("../src/agent/student-agent");
const { ensureInternalTlsMaterial } = require("../src/common/tls");
const { validateEnvelope } = require("../src/common/schema");

function reqJson(urlStr, method, token = null, body = null, caPem = null) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const transport = u.protocol === "https:" ? https : http;
    const headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    const bodyBuffer = body !== null ? Buffer.from(JSON.stringify(body), "utf8") : null;
    if (bodyBuffer) headers["Content-Length"] = bodyBuffer.length;
    const opts = {
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      method,
      headers
    };
    if (u.protocol === "https:") {
      opts.rejectUnauthorized = true;
      if (caPem) opts.ca = caPem;
    }
    const req = transport.request(opts, (res) => {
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
    });
    req.on("error", reject);
    if (bodyBuffer) req.write(bodyBuffer);
    req.end();
  });
}

describe("Trạm Điều Hành Phòng Tin — M3 Checkpoint 2: Module 06 TRÒ CHƠI LAN 3 Cơ chế (Portable, dữ liệu giả)", () => {
  it("M3G-01: Cơ chế 1 (individual_race — Đấu cá nhân): vòng chơi, điểm chuẩn + tốc độ + chuỗi đúng, xử lý hòa tuyệt đối (is_tied), chống gửi trùng/đổi đáp án & mất mạng kết nối lại", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m3g-race-"));
    const tlsConfig = ensureInternalTlsMaterial({ tlsDir: path.join(tmpDir, "tls"), roomId: "ROOM-DEMO-01" });
    const hub = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir: path.join(tmpDir, "hub-data"),
      tlsConfig,
      realAuthEnabled: true,
      datasetKind: "synthetic"
    });
    hub.auth.upsertUser({ username: "gv-game", password: "GamePassword#2026", role: "admin" });
    const info = await hub.start();

    try {
      const login = await reqJson(
        `${info.url}/api/v1/auth/login`,
        "POST",
        null,
        { username: "gv-game", password: "GamePassword#2026", room_id: "ROOM-DEMO-01" },
        tlsConfig.caCertPem
      );
      const tok = login.data.token;

      async function pair(devId) {
        const enr = await reqJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", tok, { room_id: "ROOM-DEMO-01", device_id: devId }, tlsConfig.caCertPem);
        const ag = new StudentAgent({
          hubUrl: info.url,
          roomId: "ROOM-DEMO-01",
          deviceId: devId,
          caCertPem: tlsConfig.caCertPem,
          vaultDir: path.join(tmpDir, `v-${devId}`)
        });
        await ag.enroll(enr.data.enrollment_code);
        await ag.sendHeartbeat();
        return ag;
      }

      const agM01 = await pair("M01");
      const agM02 = await pair("M02");
      const agM03 = await pair("M03");
      const agM09 = await pair("M09"); // Out of scope (TO-2)

      // Teacher creates 2-round individual_race targeting TO-1 (M01..M08)
      const created = await reqJson(
        `${info.url}/api/v1/rooms/ROOM-DEMO-01/games`,
        "POST",
        tok,
        {
          mode: "individual_race",
          title: "Đường Đua Tốc Độ Mẫu",
          source_ref: "synthetic:demo-v1",
          question_ids: ["SYN-L3-001", "SYN-L3-002"], // correct answers: 0, 1
          round_count: 2,
          round_duration_sec: 30,
          target_scope: { mode: "group", group_id: "TO-1" }
        },
        tlsConfig.caCertPem
      );
      assert.equal(created.status, 201);
      const gameId = created.data.game_id;

      // Out-of-scope M09 denied (403)
      const m09Join = await agM09.joinGame(gameId);
      assert.equal(m09Join.status, 403);

      // M01, M02, M03 join
      await agM01.joinGame(gameId);
      await agM02.joinGame(gameId);
      await agM03.joinGame(gameId);

      // Start game -> round 0 active
      const started = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/games/${gameId}/start`, "POST", tok, {}, tlsConfig.caCertPem);
      assert.equal(started.status, 200);
      assert.equal(started.data.current_round_index, 0);

      // Student view MUST NOT leak answer_key / dapAn
      const meM01 = await agM01.getGameState(gameId);
      assert.equal(meM01.status, 200);
      assert.equal(JSON.stringify(meM01.data).includes("answer_key"), false);
      assert.equal(JSON.stringify(meM01.data).includes("dapAn"), false);

      // Round 0: M01 and M02 both answer RIGHT. Hub time controls rankings; exact tie is independently tested with a frozen Hub clock.
      // M03 drops offline during round 0 (no answer)
      await agM02.getGameState(gameId);
      const ans1 = await agM01.submitGameAnswer(gameId, 0, { clientAnswerId: "r0-m01", responseMs: 5000 });
      const ans2 = await agM02.submitGameAnswer(gameId, 0, { clientAnswerId: "r0-m02", responseMs: 5000 });
      assert.equal(ans1.status, 201);
      assert.equal(ans2.status, 201);
      assert.ok(ans1.data.points_awarded >= 100 && ans1.data.points_awarded <= 150);
      assert.ok(ans2.data.response_ms >= ans1.data.response_ms);

      // Idempotent duplicate retry with same clientAnswerId + same answer -> 200 deduplicated=true
      const dupAns = await agM01.submitGameAnswer(gameId, 0, { clientAnswerId: "r0-m01", responseMs: 5000 });
      assert.equal(dupAns.status, 200);
      assert.equal(dupAns.data.deduplicated, true);

      // Trying to change locked answer in same round -> 409 GAME_ANSWER_ALREADY_LOCKED
      const changeAns = await agM01.submitGameAnswer(gameId, 2, { clientAnswerId: "r0-m01-change" });
      assert.equal(changeAns.status, 409);
      assert.equal(changeAns.data.error_code, "GAME_ANSWER_ALREADY_LOCKED");

      // Advance to Round 1
      const adv = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/games/${gameId}/next-round`, "POST", tok, {}, tlsConfig.caCertPem);
      assert.equal(adv.status, 200);
      assert.equal(adv.data.transition, "next_round");

      // M03 reconnects during Round 1 -> sees Round 1 active cleanly & answers right!
      const m03Rejoin = await agM03.joinGame(gameId);
      assert.equal(m03Rejoin.status, 200);
      assert.equal(m03Rejoin.data.player.reconnect_count, 1);
      assert.equal(m03Rejoin.data.current_round.round_index, 1);

      // Round 1: refresh each visible question then answer. M03 has one correct answer, not two.
      await agM01.getGameState(gameId); await agM02.getGameState(gameId);
      await agM01.submitGameAnswer(gameId, 1, { responseMs: 4000 });
      await agM02.submitGameAnswer(gameId, 1, { responseMs: 4000 });
      await agM03.submitGameAnswer(gameId, 1, { responseMs: 6000 });

      const finished = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/games/${gameId}/next-round`, "POST", tok, {}, tlsConfig.caCertPem);
      assert.equal(finished.status, 200);
      assert.equal(finished.data.transition, "finished");

      const standings = finished.data.game.individual_standings;
      assert.equal(standings[0].rank, 1);
      assert.ok([1,2].includes(standings[1].rank));
      assert.equal(standings[0].correct_count, 2);
      assert.equal(standings[1].correct_count, 2);
      assert.equal(standings[2].rank, 3);
      assert.equal(standings[2].device_id, "M03");

      // Export envelope v1
      const exp = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/games/${gameId}/export`, "GET", tok, null, tlsConfig.caCertPem);
      assert.equal(exp.status, 200);
      assert.equal(validateEnvelope(exp.data).valid, true);

      agM01.stop();
      agM02.stop();
      agM03.stop();
      agM09.stop();
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M3G-02: Cơ chế 2 (team_coop — Đội hợp tác): thưởng đồng thuận đội (synergy), tự điều chỉnh mẫu số khi 1 thành viên mất mạng thật & lưu bền vững qua restart Hub", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m3g-team-"));
    const storageDir = path.join(tmpDir, "hub-data");
    const hub1 = new LanHubServer({
      host: "127.0.0.1",
      port: 0,
      storageDir,
      heartbeatTimeoutMs: 250,
      watchdogIntervalMs: 60,
      datasetKind: "synthetic"
    });
    const info1 = await hub1.start();

    const login = await reqJson(`${info1.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
    const tok = login.data.token;

    async function pair(devId) {
      const enr = await reqJson(`${info1.url}/api/v1/auth/enrollment-code`, "POST", tok, { room_id: "ROOM-DEMO-01", device_id: devId });
      const ag = new StudentAgent({ hubUrl: info1.url, roomId: "ROOM-DEMO-01", deviceId: devId, vaultDir: path.join(tmpDir, `v-${devId}`) });
      await ag.enroll(enr.data.enrollment_code);
      await ag.sendHeartbeat();
      return ag;
    }

    // Team TO-1: M01, M02, M03 (M03 will go genuinely OFFLINE!)
    // Team TO-2: M09, M10 (both stay online; M09 right, M10 wrong -> 50% accuracy, 0 synergy)
    const agM01 = await pair("M01");
    const agM02 = await pair("M02");
    const agM03 = await pair("M03");
    const agM09 = await pair("M09");
    const agM10 = await pair("M10");

    const created = await reqJson(`${info1.url}/api/v1/rooms/ROOM-DEMO-01/games`, "POST", tok, {
      mode: "team_coop",
      title: "Tiếp Sức Đồng Đội Tổ 1 vs Tổ 2",
      source_ref: "synthetic:demo-v1",
      question_ids: ["SYN-L3-001"],
      round_count: 1,
      round_duration_sec: 30,
      target_scope: { mode: "single", device_ids: ["M01", "M02", "M03", "M09", "M10"] }
    });
    assert.equal(created.status, 201);
    const gameId = created.data.game_id;

    await reqJson(`${info1.url}/api/v1/rooms/ROOM-DEMO-01/games/${gameId}/start`, "POST", tok, {});

    // Simulate real LAN disconnect for M03: stop heartbeats & let watchdog mark M03 offline while others keep online!
    await new Promise((r) => setTimeout(r, 320));
    await agM01.sendHeartbeat();
    await agM02.sendHeartbeat();
    await agM09.sendHeartbeat();
    await agM10.sendHeartbeat();
    await hub1.runWatchdogTick();

    // Active members of TO-1 (M01 & M02) both answer RIGHT (0) -> 2/2 = 100% + 50 Synergy = 150 pts!
    // TO-2 (M09 right, M10 wrong) -> 1/2 = 50% = 50 pts!
    await Promise.all([agM01,agM02,agM09,agM10].map(a=>a.getGameState(gameId)));
    await agM01.submitGameAnswer(gameId, 0, { responseMs: 2000 });
    await agM02.submitGameAnswer(gameId, 0, { responseMs: 2500 });
    await agM09.submitGameAnswer(gameId, 0, { responseMs: 2000 });
    await agM10.submitGameAnswer(gameId, 3, { responseMs: 2000 });

    const fin = await reqJson(`${info1.url}/api/v1/rooms/ROOM-DEMO-01/games/${gameId}/finish`, "POST", tok, {});
    assert.equal(fin.status, 200);

    const roundSummary = fin.data.game.rounds_history[0].round_summary;
    const to1Round = roundSummary.teams.find((t) => t.team_id === "TO-1");
    assert.deepEqual(to1Round.offline_excluded, ["M03"], "M03 mất mạng thật phải được loại khỏi mẫu số để không làm hỏng điểm đội!");
    assert.equal(to1Round.active_members, 2);
    assert.equal(to1Round.accuracy_pct, 100);
    assert.equal(to1Round.synergy_unlocked, true);
    assert.equal(to1Round.round_total, 150);

    const teamStandings = fin.data.game.team_standings;
    assert.equal(teamStandings[0].team_id, "TO-1");
    assert.equal(teamStandings[0].score, 150);
    assert.equal(teamStandings[1].team_id, "TO-2");
    assert.equal(teamStandings[1].score, 50);

    agM01.stop();
    agM02.stop();
    agM03.stop();
    agM09.stop();
    agM10.stop();
    await hub1.stop();

    // Restart Hub on SAME storageDir -> team game results MUST survive durably!
    const hub2 = new LanHubServer({ host: "127.0.0.1", port: 0, storageDir, datasetKind: "synthetic" });
    const info2 = await hub2.start();
    try {
      const login2 = await reqJson(`${info2.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const view2 = await reqJson(`${info2.url}/api/v1/rooms/ROOM-DEMO-01/games/${gameId}`, "GET", login2.data.token);
      assert.equal(view2.status, 200);
      assert.equal(view2.data.status, "finished");
      assert.equal(view2.data.team_standings[0].score, 150);
    } finally {
      await hub2.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("M3G-03: Cơ chế 3 (class_quest — Cả lớp cùng chinh phục): ngưỡng vượt trạm, kích hoạt Vòng Cứu Trợ khi hụt ngưỡng (tốn 1 khiên), chinh phục thành công sau cứu trợ & chống nghẽn khi máy rớt mạng", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tram-m3g-quest-"));
    const hub = new LanHubServer({ host: "127.0.0.1", port: 0, storageDir: path.join(tmpDir, "hub-data"), datasetKind: "synthetic" });
    const info = await hub.start();

    try {
      const login = await reqJson(`${info.url}/api/v1/auth/teacher-session`, "POST", null, { room_id: "ROOM-DEMO-01" });
      const tok = login.data.token;

      async function pair(devId) {
        const enr = await reqJson(`${info.url}/api/v1/auth/enrollment-code`, "POST", tok, { room_id: "ROOM-DEMO-01", device_id: devId });
        const ag = new StudentAgent({ hubUrl: info.url, roomId: "ROOM-DEMO-01", deviceId: devId, vaultDir: path.join(tmpDir, `v-${devId}`) });
        await ag.enroll(enr.data.enrollment_code);
        await ag.sendHeartbeat();
        return ag;
      }

      const agM01 = await pair("M01");
      const agM02 = await pair("M02");
      const agM03 = await pair("M03");

      // 2 stations + 1 rescue backup question, threshold 70%, 1 shield
      const created = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/games`, "POST", tok, {
        mode: "class_quest",
        title: "Cả Lớp Vượt Trạm Tin Học",
        source_ref: "synthetic:demo-v1",
        question_ids: ["SYN-L3-001", "SYN-L3-002", "SYN-L3-004"], // 0, 1, 0 (SYN-L3-004 used as rescue!)
        round_count: 2,
        round_duration_sec: 30,
        target_accuracy_pct: 70,
        class_shields: 1,
        target_scope: { mode: "single", device_ids: ["M01", "M02", "M03"] }
      });
      assert.equal(created.status, 201);
      const gameId = created.data.game_id;

      await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/games/${gameId}/start`, "POST", tok, {});

      // Station 0 first attempt: only 1/3 right (33.3% < 70%) -> MUST trigger Cooperative Rescue Round & spend 1 shield!
      await Promise.all([agM01,agM02,agM03].map(a=>a.getGameState(gameId)));
      await agM01.submitGameAnswer(gameId, 0);
      await agM02.submitGameAnswer(gameId, 2);
      await agM03.submitGameAnswer(gameId, 3);

      const rescueStep = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/games/${gameId}/next-round`, "POST", tok, {});
      assert.equal(rescueStep.status, 200);
      assert.equal(rescueStep.data.transition, "rescue_round_started");
      assert.equal(rescueStep.data.game.current_round.phase, "rescue_active");
      assert.equal(rescueStep.data.game.class_quest.shields_remaining, 0);

      // Station 0 Rescue Round (uses rescue question SYN-L3-004, correct answer 0): all 3 answer right (100% >= 70%) -> CONQUERED!
      await Promise.all([agM01,agM02,agM03].map(a=>a.getGameState(gameId)));
      await agM01.submitGameAnswer(gameId, 0);
      await agM02.submitGameAnswer(gameId, 0);
      await agM03.submitGameAnswer(gameId, 0);

      const toStation1 = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/games/${gameId}/next-round`, "POST", tok, {});
      assert.equal(toStation1.status, 200);
      assert.equal(toStation1.data.transition, "next_round");
      assert.equal(toStation1.data.game.class_quest.conquered_stations, 1);

      // Station 1 (SYN-L3-002, correct answer 1): 3/3 right -> ALL 2/2 stations conquered -> VICTORY!
      await Promise.all([agM01,agM02,agM03].map(a=>a.getGameState(gameId)));
      await agM01.submitGameAnswer(gameId, 1);
      await agM02.submitGameAnswer(gameId, 1);
      await agM03.submitGameAnswer(gameId, 1);

      const done = await reqJson(`${info.url}/api/v1/rooms/ROOM-DEMO-01/games/${gameId}/next-round`, "POST", tok, {});
      assert.equal(done.status, 200);
      assert.equal(done.data.transition, "finished");
      assert.equal(done.data.game.class_quest.conquered_stations, 2);
      assert.equal(done.data.game.class_quest.class_outcome, "victory");
      assert.equal(done.data.game.class_quest.class_xp > 0, true);

      agM01.stop();
      agM02.stop();
      agM03.stop();
    } finally {
      await hub.stop();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
