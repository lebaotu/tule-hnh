"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomId, sha256Hex } = require("../common/crypto");
const { canonicalJson, createEnvelope } = require("../common/schema");
const { stripUtf8Bom } = require("../common/network");
const { writeFileDurableSync } = require("../server/store");
const {
  loadQuestionsFromReference,
  stripAnswerKeyForStudent,
  gradeSingleAnswer
} = require("./question-bank-ref");

/**
 * Module 06 — TRÒ CHƠI LAN Engine (M3):
 * Reuses the exact same read-only Question Bank Reference adapter (002 / A-M1-D1 / synthetic).
 * Implements 3 genuinely distinct real-time LAN classroom mechanics (ZERO fake button demos):
 *   1. `individual_race` ("Đấu cá nhân — Đường Đua Tốc Độ"):
 *      Per-student timed rounds with base + speed + streak scoring, deterministic tie-breaker
 *      chain, exact tie labeling (`is_tied: true`), and seamless disconnect/reconnect sync.
 *   2. `team_coop` ("Đội hợp tác — Tiếp Sức Đồng Đội"):
 *      Team rounds mapped to classroom groups (`TO-1`..`TO-5` or custom), team accuracy +
 *      synergy/consensus bonus, and dynamic active-member denominator so an offline student PC
 *      never deadlocks or unfairly zeroes out their team.
 *   3. `class_quest` ("Cả lớp cùng chinh phục — Cả Lớp Vượt Trạm"):
 *      Shared classroom stations with mastery threshold (`target_accuracy_pct`), class shields,
 *      cooperative rescue retry round when a station falls short, dynamic active-connected
 *      denominator on disconnect, and collective class verdict + contribution tracking.
 */

const GAME_MODES = {
  individual_race: {
    id: "individual_race",
    label: "Đấu cá nhân — Đường Đua Tốc Độ",
    summary: "Mỗi học sinh tự trả lời từng vòng, tính điểm chuẩn + thưởng tốc độ + chuỗi đúng liên tiếp, phân hạng hòa minh bạch."
  },
  team_coop: {
    id: "team_coop",
    label: "Đội hợp tác — Tiếp Sức Đồng Đội",
    summary: "Chia đội theo tổ (TO-1..TO-5 hoặc tùy chỉnh); tính tỷ lệ chính xác của thành viên đang hoạt động + thưởng đồng thuận đội."
  },
  class_quest: {
    id: "class_quest",
    label: "Cả lớp cùng chinh phục — Cả Lớp Vượt Trạm",
    summary: "Cả lớp chung mục tiêu vượt các trạm kiến thức (đạt ngưỡng % đúng của máy online); có khiên bảo vệ và vòng cứu trợ hợp tác."
  }
};

class LanGameEngine {
  constructor({ storageDir = null, datasetKind = "synthetic", schoolYear = "2026-2027" } = {}) {
    this.storageDir = storageDir ? path.resolve(storageDir) : null;
    this.datasetKind = datasetKind;
    this.schoolYear = schoolYear;
    this.games = new Map(); // game_id -> game
    this.exportSeq = 0;

    if (this.storageDir) {
      this.gamesDir = path.join(this.storageDir, "games");
      fs.mkdirSync(this.gamesDir, { recursive: true });
      this._loadFromDisk();
    } else {
      this.gamesDir = null;
    }
  }

  _gameFile(gameId) {
    return path.join(this.gamesDir, `${gameId}.json`);
  }

  _persistGame(game) {
    if (!this.gamesDir) return;
    const serializable = {
      ...game,
      players: [...game.players.entries()],
      teams: [...game.teams.entries()]
    };
    writeFileDurableSync(this._gameFile(game.game_id), JSON.stringify(serializable, null, 2));
  }

  _loadFromDisk() {
    if (!this.gamesDir || !fs.existsSync(this.gamesDir)) return;
    for (const file of fs.readdirSync(this.gamesDir)) {
      if (!file.endsWith(".json")) continue;
      try {
        const raw = JSON.parse(stripUtf8Bom(fs.readFileSync(path.join(this.gamesDir, file), "utf8")));
        if (raw && raw.game_id) {
          raw.players = new Map(Array.isArray(raw.players) ? raw.players : []);
          raw.teams = new Map(Array.isArray(raw.teams) ? raw.teams : []);
          this.games.set(raw.game_id, raw);
        }
      } catch {
        // ignore
      }
    }
  }

  getGame(roomId, gameId) {
    const g = this.games.get(gameId);
    if (!g || g.room_id !== roomId) return null;
    return g;
  }

  listGamesForRoom(roomId) {
    return [...this.games.values()]
      .filter((g) => g.room_id === roomId)
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .map((g) => this.getTeacherSnapshot(g));
  }

  createGame({
    roomId,
    sessionId,
    createdBy,
    mode = "individual_race",
    title = null,
    sourceRef = "synthetic:demo-v1",
    externalQuestions = null,
    questionIds = null,
    filters = {},
    roundCount = 3,
    roundDurationSec = 30,
    targetAccuracyPct = 70,
    classShields = 2,
    targetDevices = [], // [{ device_id, group_id, group_label, student_alias }]
    customTeams = null // optional { teamId: [device_ids] }
  }) {
    if (!GAME_MODES[mode]) {
      return {
        ok: false,
        status: 400,
        error_code: "UNSUPPORTED_GAME_MODE",
        error: `Cơ chế trò chơi không hợp lệ: '${mode}'. Hỗ trợ: individual_race, team_coop, class_quest.`
      };
    }
    if (!Array.isArray(targetDevices) || targetDevices.length === 0) {
      return { ok: false, status: 400, error_code: "NO_TARGETS", error: "Chưa chọn máy học sinh tham gia trò chơi." };
    }

    const roundsWanted = Math.max(1, Math.min(20, Number(roundCount) || 3));
    const roundSec = Math.max(5, Math.min(300, Number(roundDurationSec) || 30));
    const gameId = randomId("gam");

    // For class_quest, reserve extra backup questions for rescue rounds (up to classShields)
    const rescueReserve = mode === "class_quest" ? Math.max(0, Math.min(5, Number(classShields) || 2)) : 0;
    const totalQuestionsNeeded = questionIds ? null : roundsWanted + rescueReserve;

    let loaded;
    try {
      loaded = loadQuestionsFromReference({
        sourceRef,
        externalQuestions,
        questionIds,
        filters,
        count: totalQuestionsNeeded,
        seed: `${gameId}:${roomId}:${sessionId}`,
        datasetKind: this.datasetKind
      });
    } catch (err) {
      return {
        ok: false,
        status: err.status || 400,
        error_code: err.error_code || "BANK_LOAD_FAILED",
        error: err.message
      };
    }

    const mainQuestions = loaded.questions.slice(0, roundsWanted);
    const rescuePool = loaded.questions.slice(roundsWanted);

    const teams = new Map();
    const deviceTeamMap = new Map();
    if (mode === "team_coop") {
      if (customTeams && typeof customTeams === "object") {
        for (const [tid, members] of Object.entries(customTeams)) {
          const validMembers = (Array.isArray(members) ? members : []).filter((d) =>
            targetDevices.some((td) => td.device_id === d)
          );
          if (validMembers.length === 0) continue;
          teams.set(tid, {
            team_id: tid,
            label: tid,
            member_ids: [...new Set(validMembers)],
            score: 0,
            full_accuracy_rounds: 0,
            synergy_bonuses: 0,
            total_response_ms: 0,
            answered_entries: 0
          });
          for (const d of validMembers) deviceTeamMap.set(d, tid);
        }
      }
      // Assign any remaining target devices by classroom group_id (TO-1..TO-5)
      for (const dev of targetDevices) {
        if (deviceTeamMap.has(dev.device_id)) continue;
        const tid = dev.group_id || "TO-1";
        if (!teams.has(tid)) {
          teams.set(tid, {
            team_id: tid,
            label: dev.group_label || tid,
            member_ids: [],
            score: 0,
            full_accuracy_rounds: 0,
            synergy_bonuses: 0,
            total_response_ms: 0,
            answered_entries: 0
          });
        }
        teams.get(tid).member_ids.push(dev.device_id);
        deviceTeamMap.set(dev.device_id, tid);
      }
    }

    const rounds = mainQuestions.map((q, idx) => ({
      round_index: idx,
      station_name: mode === "class_quest" ? `Trạm ${idx + 1}: ${q.topic || q.lesson || "Chinh phục"}` : `Vòng ${idx + 1}`,
      question: q,
      rescue_question: rescuePool[idx] || rescuePool[0] || q,
      phase: "pending", // pending | active | rescue_active | scored
      rescue_used: false,
      started_at: null,
      ends_at: null,
      answers: {}, // key `${phase}:${device_id}` -> { device_id, answer, correct, points_awarded, response_ms, client_answer_id, answer_sha, at }
      round_summary: null
    }));

    const game = {
      schema: "tram-phong-tin-game-v1",
      game_id: gameId,
      room_id: roomId,
      session_id: sessionId,
      mode,
      mode_label: GAME_MODES[mode].label,
      title: String(title || GAME_MODES[mode].label).slice(0, 120),
      created_by: createdBy,
      created_at: new Date().toISOString(),
      status: "lobby", // lobby | running | finished
      started_at: null,
      finished_at: null,
      dataset_kind: this.datasetKind,
      source_ref: loaded.source_ref,
      source_version: loaded.source_version,
      read_only_bank_reference: true,
      round_duration_sec: roundSec,
      current_round_index: -1,
      target_device_ids: targetDevices.map((d) => d.device_id),
      device_roster: targetDevices.map((d) => ({
        device_id: d.device_id,
        student_alias: d.student_alias || `HS-${d.device_id}`,
        group_id: d.group_id || "TO-1",
        team_id: deviceTeamMap.get(d.device_id) || null
      })),
      players: new Map(), // device_id -> { device_id, student_alias, team_id, joined_at, reconnect_count, score, correct_count, answered_count, streak, max_streak, total_response_ms }
      teams,
      class_quest: mode === "class_quest"
        ? {
            target_accuracy_pct: Math.max(30, Math.min(100, Number(targetAccuracyPct) || 70)),
            initial_shields: Math.max(0, Math.min(5, Number(classShields) || 2)),
            shields_remaining: Math.max(0, Math.min(5, Number(classShields) || 2)),
            conquered_stations: 0,
            failed_stations: 0,
            total_stations: rounds.length,
            class_xp: 0,
            class_outcome: "in_progress" // in_progress | victory | partial_victory | needs_review
          }
        : null,
      rounds
    };

    this.games.set(gameId, game);
    this._persistGame(game);
    return { ok: true, status: 201, game };
  }

  _activeQuestionForRound(round) {
    return round.phase === "rescue_active" ? round.rescue_question : round.question;
  }

  _roundClock(round, nowMs = Date.now()) {
    if (!round || !round.started_at || !round.ends_at) {
      return { server_now: new Date(nowMs).toISOString(), remaining_ms: 0, expired: true };
    }
    const endsMs = Date.parse(round.ends_at);
    return {
      server_now: new Date(nowMs).toISOString(),
      started_at: round.started_at,
      ends_at: round.ends_at,
      remaining_ms: Math.max(0, endsMs - nowMs),
      expired: nowMs >= endsMs
    };
  }

  joinGame({ roomId, gameId, deviceId }) {
    const game = this.getGame(roomId, gameId);
    if (!game) return { ok: false, status: 404, error_code: "GAME_NOT_FOUND", error: "Không tìm thấy phiên trò chơi." };
    if (!game.target_device_ids.includes(deviceId)) {
      return { ok: false, status: 403, error_code: "GAME_DEVICE_OUT_OF_SCOPE", error: `Máy ${deviceId} không nằm trong danh sách tham gia trò chơi.` };
    }

    const rosterEntry = game.device_roster.find((r) => r.device_id === deviceId);
    let player = game.players.get(deviceId);
    if (!player) {
      player = {
        device_id: deviceId,
        student_alias: (rosterEntry && rosterEntry.student_alias) || `HS-${deviceId}`,
        team_id: (rosterEntry && rosterEntry.team_id) || null,
        joined_at: new Date().toISOString(),
        reconnect_count: 0,
        score: 0,
        correct_count: 0,
        answered_count: 0,
        streak: 0,
        max_streak: 0,
        total_response_ms: 0
      };
      game.players.set(deviceId, player);
    } else {
      player.reconnect_count += 1;
    }

    this._persistGame(game);
    return { ok: true, status: 200, view: this.getStudentView(game, deviceId) };
  }

  startGame({ roomId, gameId }) {
    const game = this.getGame(roomId, gameId);
    if (!game) return { ok: false, status: 404, error_code: "GAME_NOT_FOUND", error: "Không tìm thấy phiên trò chơi." };
    if (game.status === "finished") {
      return { ok: false, status: 409, error_code: "GAME_ALREADY_FINISHED", error: "Trò chơi đã kết thúc." };
    }
    if (game.status === "running") {
      return { ok: true, status: 200, game: this.getTeacherSnapshot(game) };
    }

    const nowMs = Date.now();
    game.status = "running";
    game.started_at = new Date(nowMs).toISOString();
    game.current_round_index = 0;
    const r0 = game.rounds[0];
    r0.phase = "active";
    r0.started_at = new Date(nowMs).toISOString();
    r0.ends_at = new Date(nowMs + game.round_duration_sec * 1000).toISOString();

    this._persistGame(game);
    return { ok: true, status: 200, game: this.getTeacherSnapshot(game) };
  }

  submitAnswer({ roomId, gameId, deviceId, answer, clientAnswerId = null, roundIndex, phase }) {
    const game = this.getGame(roomId, gameId);
    if (!game) return { ok: false, status: 404, error_code: "GAME_NOT_FOUND", error: "Không tìm thấy phiên trò chơi." };
    if (!game.target_device_ids.includes(deviceId)) {
      return { ok: false, status: 403, error_code: "GAME_DEVICE_OUT_OF_SCOPE", error: "Máy không thuộc phạm vi trò chơi." };
    }
    if (!Number.isSafeInteger(roundIndex) || roundIndex < 0 || !["active", "rescue_active"].includes(phase)
        || typeof clientAnswerId !== "string" || !clientAnswerId.trim() || clientAnswerId.length > 200) {
      return { ok: false, status: 400, error_code: "GAME_ANSWER_IDENTITY_REQUIRED", error: "Cần mã lượt gửi, số vòng và chặng chơi đang hiển thị." };
    }
    const ansSha = sha256Hex(canonicalJson(answer));
    // An idempotency key belongs to ONE round and phase, including after round advance/restart.
    for (const previousRound of game.rounds) {
      for (const previous of Object.values(previousRound.answers)) {
        if (previous.device_id !== deviceId || previous.client_answer_id !== clientAnswerId) continue;
        if (previousRound.round_index !== roundIndex || previous.phase !== phase || previous.answer_sha !== ansSha) {
          return { ok: false, status: 409, error_code: "GAME_ANSWER_REPLAY_CONFLICT", error: "Mã lượt gửi đã dùng cho vòng/chặng hoặc đáp án khác." };
        }
        return { ok: true, status: 200, result: { deduplicated: true, round_index: roundIndex,
          phase, device_id: deviceId, accepted: true, correct: previous.correct,
          points_awarded: previous.points_awarded, player_score: previous.player_score_after ?? null,
          streak: previous.streak_after ?? null, response_ms: previous.response_ms } };
      }
    }
    if (game.status !== "running" || game.current_round_index < 0) {
      return { ok: false, status: 409, error_code: "GAME_NOT_RUNNING", error: "Trò chơi chưa bắt đầu hoặc đã kết thúc." };
    }
    const round = game.rounds[game.current_round_index];
    if (!round || round.round_index !== roundIndex || round.phase !== phase) {
      return { ok: false, status: 409, error_code: "GAME_ROUND_STALE", error: "Vòng/chặng đã đổi; cập nhật lại màn hình trước khi trả lời." };
    }
    const nowMs = Date.now();
    const startedMs = Date.parse(round.started_at);
    const durationMs = game.round_duration_sec * 1000;
    if (this._roundClock(round, nowMs).expired || !Number.isFinite(startedMs) || nowMs < startedMs) {
      return { ok: false, status: 409, error_code: "GAME_ROUND_EXPIRED", error: "Vòng chơi đã hết giờ trên Hub." };
    }
    if (!game.players.has(deviceId)) this.joinGame({ roomId, gameId, deviceId });
    const player = game.players.get(deviceId);
    const ansKey = `${round.phase}:${deviceId}`;
    if (round.answers[ansKey]) {
      return { ok: false, status: 409, error_code: "GAME_ANSWER_ALREADY_LOCKED", error: "Máy đã gửi đáp án cho vòng này; không thể sửa lại." };
    }
    // Score and tie-break are determined exclusively by server receive time.
    const computedElapsed = Math.max(1, Math.min(durationMs, nowMs - startedMs));

    const activeQ = this._activeQuestionForRound(round);
    const graded = gradeSingleAnswer(activeQ, answer);
    let pointsAwarded = 0;

    if (game.mode === "individual_race") {
      if (graded.correct) {
        player.streak += 1;
        player.max_streak = Math.max(player.max_streak, player.streak);
        const speedRatio = Math.max(0, (durationMs - computedElapsed) / durationMs);
        const speedBonus = Math.round(speedRatio * 50);
        const streakBonus = Math.min(player.streak - 1, 5) * 15;
        pointsAwarded = 100 + speedBonus + streakBonus;
        player.score += pointsAwarded;
        player.correct_count += 1;
      } else {
        player.streak = 0;
      }
    } else if (game.mode === "team_coop") {
      if (graded.correct) {
        player.streak += 1;
        player.max_streak = Math.max(player.max_streak, player.streak);
        player.correct_count += 1;
        pointsAwarded = 100; // individual contribution marker; team synergy scored at round close!
        player.score += pointsAwarded;
      } else {
        player.streak = 0;
      }
    } else if (game.mode === "class_quest") {
      if (graded.correct) {
        player.streak += 1;
        player.max_streak = Math.max(player.max_streak, player.streak);
        player.correct_count += 1;
        pointsAwarded = round.phase === "rescue_active" ? 75 : 100;
        player.score += pointsAwarded;
      } else {
        player.streak = 0;
      }
    }

    player.answered_count += 1;
    player.total_response_ms += computedElapsed;

    round.answers[ansKey] = {
      device_id: deviceId,
      team_id: player.team_id,
      phase: round.phase,
      client_answer_id: clientAnswerId || randomId("gans"),
      answer_sha: ansSha,
      correct: graded.correct,
      points_awarded: pointsAwarded,
      response_ms: computedElapsed,
      player_score_after: player.score,
      streak_after: player.streak,
      answered_at: new Date(nowMs).toISOString()
    };

    this._persistGame(game);
    return {
      ok: true,
      status: 201,
      result: {
        deduplicated: false,
        round_index: round.round_index,
        phase: round.phase,
        device_id: deviceId,
        accepted: true,
        correct: graded.correct,
        points_awarded: pointsAwarded,
        player_score: player.score,
        streak: player.streak,
        response_ms: computedElapsed
      }
    };
  }

  _scoreCurrentRound(game, onlineDeviceIds = null) {
    const round = game.rounds[game.current_round_index];
    if (!round || round.phase === "scored") return { action: "already_scored" };

    const activeOnlineSet = onlineDeviceIds ? new Set(onlineDeviceIds) : null;
    const phaseKeyPrefix = `${round.phase}:`;
    const phaseAnswers = Object.values(round.answers).filter((a) => a.phase === round.phase);

    if (game.mode === "team_coop") {
      const teamBreakdown = [];
      for (const team of game.teams.values()) {
        // Active participants = members currently online OR who submitted an answer this round.
        // Disconnected offline PCs do NOT penalize or deadlock the team!
        const teamAnswers = phaseAnswers.filter((a) => team.member_ids.includes(a.device_id));
        const activeMembers = team.member_ids.filter((id) => {
          const answered = teamAnswers.some((a) => a.device_id === id);
          if (answered) return true;
          if (activeOnlineSet) return activeOnlineSet.has(id);
          return game.players.has(id);
        });
        const activeCount = activeMembers.length;
        const offlineExcluded = team.member_ids.filter((id) => !activeMembers.includes(id));
        const correctCount = teamAnswers.filter((a) => a.correct).length;
        const accuracy = activeCount > 0 ? correctCount / activeCount : 0;
        const basePoints = Math.round(accuracy * 100);
        let synergyBonus = 0;
        let synergyUnlocked = false;
        if (activeCount >= 2 && accuracy === 1) {
          synergyBonus = 50;
          synergyUnlocked = true;
          team.synergy_bonuses += 1;
        } else if (activeCount >= 2 && accuracy >= 0.75) {
          synergyBonus = 25;
        }
        const roundTotal = basePoints + synergyBonus;
        team.score += roundTotal;
        if (accuracy === 1 && activeCount > 0) team.full_accuracy_rounds += 1;
        for (const a of teamAnswers) {
          team.total_response_ms += a.response_ms;
          team.answered_entries += 1;
        }
        teamBreakdown.push({
          team_id: team.team_id,
          active_members: activeCount,
          offline_excluded: offlineExcluded,
          answered_count: teamAnswers.length,
          correct_count: correctCount,
          accuracy_pct: Math.round(accuracy * 1000) / 10,
          base_points: basePoints,
          synergy_bonus: synergyBonus,
          synergy_unlocked: synergyUnlocked,
          round_total: roundTotal,
          cumulative_score: team.score
        });
      }
      round.round_summary = {
        mode: "team_coop",
        scored_at: new Date().toISOString(),
        teams: teamBreakdown
      };
      round.phase = "scored";
      return { action: "scored", summary: round.round_summary };
    }

    if (game.mode === "class_quest") {
      const cq = game.class_quest;
      const activeParticipants = game.target_device_ids.filter((id) => {
        if (phaseAnswers.some((a) => a.device_id === id)) return true;
        if (activeOnlineSet) return activeOnlineSet.has(id);
        return game.players.has(id);
      });
      const activeCount = Math.max(1, activeParticipants.length);
      const offlineExcludedCount = game.target_device_ids.length - activeParticipants.length;
      const correctCount = phaseAnswers.filter((a) => a.correct).length;
      const accuracyPct = Math.round((correctCount / activeCount) * 1000) / 10;
      const passed = accuracyPct >= cq.target_accuracy_pct;

      if (passed) {
        cq.conquered_stations += 1;
        cq.class_xp += round.phase === "rescue_active" ? 150 : 200;
        round.round_summary = {
          mode: "class_quest",
          station_status: "conquered",
          via_rescue: round.phase === "rescue_active",
          active_participants: activeParticipants.length,
          offline_excluded_count: offlineExcludedCount,
          correct_count: correctCount,
          accuracy_pct: accuracyPct,
          target_accuracy_pct: cq.target_accuracy_pct,
          shields_remaining: cq.shields_remaining,
          scored_at: new Date().toISOString()
        };
        round.phase = "scored";
        return { action: "station_conquered", summary: round.round_summary };
      }

      // Station fell short -> trigger Cooperative Rescue Round if rescue unused & shield available!
      if (!round.rescue_used && cq.shields_remaining > 0) {
        round.rescue_used = true;
        cq.shields_remaining -= 1;
        const nowMs = Date.now();
        round.phase = "rescue_active";
        round.started_at = new Date(nowMs).toISOString();
        round.ends_at = new Date(nowMs + game.round_duration_sec * 1000).toISOString();
        round.round_summary = {
          mode: "class_quest",
          station_status: "rescue_triggered",
          first_attempt_accuracy_pct: accuracyPct,
          target_accuracy_pct: cq.target_accuracy_pct,
          shields_remaining: cq.shields_remaining,
          note: "Chưa đạt ngưỡng vượt trạm — kích hoạt Vòng Cứu Trợ hợp tác cho cả lớp!"
        };
        return { action: "rescue_triggered", summary: round.round_summary };
      }

      cq.failed_stations += 1;
      round.round_summary = {
        mode: "class_quest",
        station_status: "failed_station",
        active_participants: activeParticipants.length,
        offline_excluded_count: offlineExcludedCount,
        correct_count: correctCount,
        accuracy_pct: accuracyPct,
        target_accuracy_pct: cq.target_accuracy_pct,
        shields_remaining: cq.shields_remaining,
        scored_at: new Date().toISOString()
      };
      round.phase = "scored";
      return { action: "station_failed", summary: round.round_summary };
    }

    // individual_race
    const correctCount = phaseAnswers.filter((a) => a.correct).length;
    round.round_summary = {
      mode: "individual_race",
      answered_count: phaseAnswers.length,
      correct_count: correctCount,
      accuracy_pct: phaseAnswers.length > 0 ? Math.round((correctCount / phaseAnswers.length) * 1000) / 10 : 0,
      scored_at: new Date().toISOString()
    };
    round.phase = "scored";
    return { action: "scored", summary: round.round_summary };
  }

  advanceRound({ roomId, gameId, onlineDeviceIds = null }) {
    const game = this.getGame(roomId, gameId);
    if (!game) return { ok: false, status: 404, error_code: "GAME_NOT_FOUND", error: "Không tìm thấy phiên trò chơi." };
    if (game.status !== "running") {
      return { ok: false, status: 409, error_code: "GAME_NOT_RUNNING", error: "Trò chơi chưa chạy hoặc đã kết thúc." };
    }

    const roundOutcome = this._scoreCurrentRound(game, onlineDeviceIds);
    if (roundOutcome.action === "rescue_triggered") {
      this._persistGame(game);
      return {
        ok: true,
        status: 200,
        transition: "rescue_round_started",
        round_outcome: roundOutcome,
        game: this.getTeacherSnapshot(game)
      };
    }

    if (game.current_round_index + 1 < game.rounds.length) {
      game.current_round_index += 1;
      const nextR = game.rounds[game.current_round_index];
      const nowMs = Date.now();
      nextR.phase = "active";
      nextR.started_at = new Date(nowMs).toISOString();
      nextR.ends_at = new Date(nowMs + game.round_duration_sec * 1000).toISOString();
      this._persistGame(game);
      return {
        ok: true,
        status: 200,
        transition: "next_round",
        round_outcome: roundOutcome,
        game: this.getTeacherSnapshot(game)
      };
    }

    // No more rounds -> finalize game cleanly!
    return this.finishGame({ roomId, gameId, onlineDeviceIds, alreadyScoredCurrent: true });
  }

  finishGame({ roomId, gameId, onlineDeviceIds = null, alreadyScoredCurrent = false }) {
    const game = this.getGame(roomId, gameId);
    if (!game) return { ok: false, status: 404, error_code: "GAME_NOT_FOUND", error: "Không tìm thấy phiên trò chơi." };

    if (game.status === "finished") return { ok: true, status: 200, transition: "finished", game: this.getTeacherSnapshot(game) };

    if (!alreadyScoredCurrent && game.status === "running" && game.current_round_index >= 0) {
      const cur = game.rounds[game.current_round_index];
      if (cur && (cur.phase === "active" || cur.phase === "rescue_active")) {
        // Force final scoring without triggering new rescue when teacher explicitly finishes
        cur.rescue_used = true;
        this._scoreCurrentRound(game, onlineDeviceIds);
      }
    }

    game.status = "finished";
    game.finished_at = new Date().toISOString();

    if (game.mode === "class_quest" && game.class_quest) {
      const cq = game.class_quest;
      if (cq.conquered_stations === cq.total_stations) {
        cq.class_outcome = "victory";
      } else if (cq.conquered_stations >= Math.ceil(cq.total_stations / 2)) {
        cq.class_outcome = "partial_victory";
      } else {
        cq.class_outcome = "needs_review";
      }
    }

    this._persistGame(game);
    return {
      ok: true,
      status: 200,
      transition: "finished",
      game: this.getTeacherSnapshot(game)
    };
  }

  computeIndividualStandings(game) {
    const list = [...game.players.values()].map((p) => ({ ...p }));
    list.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.correct_count !== a.correct_count) return b.correct_count - a.correct_count;
      if (a.total_response_ms !== b.total_response_ms) return a.total_response_ms - b.total_response_ms;
      return a.device_id.localeCompare(b.device_id);
    });

    const ranked = [];
    for (let i = 0; i < list.length; i++) {
      const cur = list[i];
      const prev = i > 0 ? ranked[i - 1] : null;
      const exactTieWithPrev =
        prev &&
        prev.score === cur.score &&
        prev.correct_count === cur.correct_count &&
        prev.total_response_ms === cur.total_response_ms;

      const scoreTieBrokenBy =
        prev && prev.score === cur.score && !exactTieWithPrev
          ? (prev.correct_count !== cur.correct_count ? "correct_count" : "total_response_ms")
          : null;

      const rank = exactTieWithPrev ? prev.rank : i + 1;
      if (exactTieWithPrev) prev.is_tied = true;

      ranked.push({
        rank,
        is_tied: Boolean(exactTieWithPrev),
        tie_broken_by: scoreTieBrokenBy,
        device_id: cur.device_id,
        student_alias: cur.student_alias,
        team_id: cur.team_id,
        score: cur.score,
        correct_count: cur.correct_count,
        answered_count: cur.answered_count,
        streak: cur.streak,
        max_streak: cur.max_streak,
        total_response_ms: cur.total_response_ms,
        reconnect_count: cur.reconnect_count
      });
    }
    return ranked;
  }

  computeTeamStandings(game) {
    const list = [...game.teams.values()].map((t) => ({
      ...t,
      avg_response_ms: t.answered_entries > 0 ? Math.round(t.total_response_ms / t.answered_entries) : Number.MAX_SAFE_INTEGER
    }));
    list.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.full_accuracy_rounds !== a.full_accuracy_rounds) return b.full_accuracy_rounds - a.full_accuracy_rounds;
      if (a.avg_response_ms !== b.avg_response_ms) return a.avg_response_ms - b.avg_response_ms;
      return a.team_id.localeCompare(b.team_id);
    });

    const ranked = [];
    for (let i = 0; i < list.length; i++) {
      const cur = list[i];
      const prev = i > 0 ? ranked[i - 1] : null;
      const exactTieWithPrev =
        prev &&
        prev.score === cur.score &&
        prev.full_accuracy_rounds === cur.full_accuracy_rounds &&
        prev.avg_response_ms === cur.avg_response_ms;

      const rank = exactTieWithPrev ? prev.rank : i + 1;
      if (exactTieWithPrev) prev.is_tied = true;

      ranked.push({
        rank,
        is_tied: Boolean(exactTieWithPrev),
        team_id: cur.team_id,
        label: cur.label,
        member_ids: cur.member_ids,
        score: cur.score,
        full_accuracy_rounds: cur.full_accuracy_rounds,
        synergy_bonuses: cur.synergy_bonuses,
        avg_response_ms: cur.answered_entries > 0 ? cur.avg_response_ms : null
      });
    }
    return ranked;
  }

  getStudentView(game, deviceId) {
    const player = game.players.get(deviceId) || null;
    const curRound = game.current_round_index >= 0 ? game.rounds[game.current_round_index] : null;
    const activeQ = curRound ? this._activeQuestionForRound(curRound) : null;
    const ansKey = curRound ? `${curRound.phase}:${deviceId}` : null;
    const alreadyAnswered = Boolean(curRound && ansKey && curRound.answers[ansKey]);

    return {
      game_id: game.game_id,
      room_id: game.room_id,
      session_id: game.session_id,
      mode: game.mode,
      mode_label: game.mode_label,
      title: game.title,
      status: game.status,
      total_rounds: game.rounds.length,
      current_round_index: game.current_round_index,
      player: player
        ? {
            device_id: player.device_id,
            team_id: player.team_id,
            score: player.score,
            correct_count: player.correct_count,
            streak: player.streak,
            reconnect_count: player.reconnect_count
          }
        : null,
      current_round: curRound && (curRound.phase === "active" || curRound.phase === "rescue_active")
        ? {
            round_index: curRound.round_index,
            station_name: curRound.station_name,
            phase: curRound.phase,
            already_answered: alreadyAnswered,
            clock: this._roundClock(curRound),
            question: stripAnswerKeyForStudent(activeQ) // STRICTLY sanitized — ZERO answer_key!
          }
        : null,
      class_quest: game.class_quest ? { ...game.class_quest } : null
    };
  }

  getTeacherSnapshot(game) {
    const curRound = game.current_round_index >= 0 ? game.rounds[game.current_round_index] : null;
    const activeQ = curRound ? this._activeQuestionForRound(curRound) : null;
    const individualStandings = this.computeIndividualStandings(game);
    const teamStandings = game.mode === "team_coop" ? this.computeTeamStandings(game) : [];

    return {
      game_id: game.game_id,
      room_id: game.room_id,
      session_id: game.session_id,
      mode: game.mode,
      mode_label: game.mode_label,
      title: game.title,
      status: game.status,
      dataset_kind: game.dataset_kind,
      source_ref: game.source_ref,
      source_version: game.source_version,
      read_only_bank_reference: game.read_only_bank_reference,
      total_rounds: game.rounds.length,
      current_round_index: game.current_round_index,
      round_duration_sec: game.round_duration_sec,
      target_count: game.target_device_ids.length,
      joined_count: game.players.size,
      current_round: curRound
        ? {
            round_index: curRound.round_index,
            station_name: curRound.station_name,
            phase: curRound.phase,
            rescue_used: curRound.rescue_used,
            answered_in_phase: Object.values(curRound.answers).filter((a) => a.phase === curRound.phase).length,
            clock: this._roundClock(curRound),
            question_id: activeQ ? activeQ.id : null,
            prompt: activeQ ? activeQ.prompt : null,
            round_summary: curRound.round_summary
          }
        : null,
      rounds_history: game.rounds.map((r) => ({
        round_index: r.round_index,
        station_name: r.station_name,
        phase: r.phase,
        rescue_used: r.rescue_used,
        round_summary: r.round_summary
      })),
      individual_standings: individualStandings,
      team_standings: teamStandings,
      class_quest: game.class_quest ? { ...game.class_quest } : null
    };
  }

  exportGameResults({ roomId, gameId, exportedBy = "teacher" }) {
    const game = this.getGame(roomId, gameId);
    if (!game) return { ok: false, status: 404, error_code: "GAME_NOT_FOUND", error: "Không tìm thấy phiên trò chơi." };

    this.exportSeq += 1;
    const snap = this.getTeacherSnapshot(game);
    const envelope = createEnvelope({
      productCode: "tram-phong-tin",
      component: "bridge-exporter",
      roomId: game.room_id,
      deviceId: "HUB",
      sessionId: game.session_id,
      schoolYear: this.schoolYear,
      datasetKind: this.datasetKind,
      seq: this.exportSeq,
      payload: {
        packet_type: "lan_game_results_export_v1",
        exported_by: exportedBy,
        game_id: game.game_id,
        mode: game.mode,
        title: game.title,
        status: game.status,
        source_bank_ref: game.source_ref,
        source_bank_version: game.source_version,
        read_only_bank_reference: true,
        individual_standings: snap.individual_standings,
        team_standings: snap.team_standings,
        class_quest: snap.class_quest,
        rounds_history: snap.rounds_history
      }
    });
    return { ok: true, status: 200, envelope };
  }
}

module.exports = { LanGameEngine, GAME_MODES };
