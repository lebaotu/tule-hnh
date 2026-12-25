(() => {
  "use strict";

  const state = {
    token: null,
    roomId: "ROOM-DEMO-01",
    snapshot: null,
    scopeMode: "all", // all | group | single
    selectedGroup: null,
    selectedDevices: new Set(),
    pendingConfirm: null,
    sse: null
  };

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add("hidden"), 3400);
  }

  async function api(method, path, body = null) {
    const headers = { "Content-Type": "application/json" };
    if (state.token) headers.Authorization = `Bearer ${state.token}`;
    const res = await fetch(path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, ok: res.ok, data };
  }

  function currentTargetScope() {
    if (state.scopeMode === "single" && state.selectedDevices.size > 0) {
      return { mode: "single", device_ids: [...state.selectedDevices] };
    }
    if (state.scopeMode === "group" && state.selectedGroup) {
      return { mode: "group", group_id: state.selectedGroup };
    }
    return { mode: "all" };
  }

  function updateScopeLabel() {
    const pill = $("scopePill");
    if (state.scopeMode === "single" && state.selectedDevices.size > 0) {
      const list = [...state.selectedDevices].sort();
      pill.textContent = `Phạm vi: ${list.length} máy (${list.slice(0, 4).join(", ")}${list.length > 4 ? "…" : ""})`;
    } else if (state.scopeMode === "group" && state.selectedGroup) {
      pill.textContent = `Phạm vi: ${state.selectedGroup.replace("TO-", "Tổ ")}`;
    } else {
      pill.textContent = "Phạm vi: Tất cả máy online";
    }
  }

  function renderAll() {
    const snap = state.snapshot;
    if (!snap) return;

    // Environment & honest MÔ PHỎNG badge
    $("adapterBadge").textContent = snap.adapter.mode;
    $("envDetail").textContent =
      `${snap.adapter.badge} · Dữ liệu: ${snap.dataset_kind === "synthetic" ? "MẪU (synthetic)" : "THẬT"} · Phòng ${snap.room_id} · Năm học ${snap.school_year}`;
    $("sessionSubtitle").textContent =
      `${snap.session.class_name} — ${snap.session.lesson_title} (Phiên ${snap.session.session_id})`;

    // Room dropdown
    const roomSelect = $("roomSelect");
    if (roomSelect.options.length !== snap.available_rooms.length) {
      roomSelect.innerHTML = "";
      for (const r of snap.available_rooms) {
        const opt = document.createElement("option");
        opt.value = r.room_id;
        opt.textContent = `${r.room_id} · ${r.name}`;
        roomSelect.appendChild(opt);
      }
    }
    roomSelect.value = snap.room_id;

    // KPIs
    $("kpiOnline").textContent = `${snap.summary.online}/${snap.summary.total}`;
    $("kpiAgents").textContent = String(snap.summary.real_isolated_agents);
    $("kpiSim").textContent = String(snap.summary.simulated_clients);
    $("kpiLocked").textContent = String(snap.summary.locked);
    $("kpiSub").textContent = String(snap.summary.submissions);

    // Dòng tiết học
    const flowEl = $("flowSteps");
    flowEl.innerHTML = "";
    const activeStage = snap.lesson_stages.find((s) => s.id === snap.session.stage);
    if (activeStage) $("flowHint").textContent = `${activeStage.label}: ${activeStage.hint}`;
    for (const st of snap.lesson_stages) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "flow-step" + (st.id === snap.session.stage ? " active" : (activeStage && st.order < activeStage.order ? " done" : ""));
      btn.innerHTML = `<span class="step-num">${st.order}</span><span>${st.label}</span>`;
      btn.onclick = () => changeLessonStage(st.id);
      li.appendChild(btn);
      flowEl.appendChild(li);
    }

    // Transparent screen-share banner
    const shareBanner = $("shareBanner");
    if (snap.screenshare && snap.screenshare.active) {
      shareBanner.classList.remove("hidden");
      $("shareBannerText").textContent = `${snap.screenshare.banner_text} · Đang gửi tới ${snap.screenshare.targets.length} máy.`;
    } else {
      shareBanner.classList.add("hidden");
    }

    // Bản đồ lớp học sống (5 vertical columns x 8 seats + 2 aisles)
    const floor = $("roomFloor");
    floor.innerHTML = "";
    const byCol = new Map();
    for (const dev of snap.devices) {
      if (!byCol.has(dev.col)) byCol.set(dev.col, []);
      byCol.get(dev.col).push(dev);
    }
    const cols = snap.layout.columns;
    const aislesAfter = new Set(snap.layout.aisles_after_columns || []);
    for (let c = 1; c <= cols; c++) {
      const colDiv = document.createElement("div");
      colDiv.className = "col-lane";
      const header = document.createElement("div");
      header.className = "col-header";
      header.textContent = `Dãy ${c} · Tổ ${c}`;
      colDiv.appendChild(header);

      const seats = (byCol.get(c) || []).sort((a, b) => a.row - b.row);
      for (const dev of seats) {
        const btn = document.createElement("button");
        btn.type = "button";
        const classes = ["seat", dev.status];
        if (dev.runtime_mode === "isolated_agent_process") classes.push("isolated");
        if (dev.lock_state !== "unlocked") classes.push("locked");
        if (dev.screen_share_state !== "idle") classes.push("sharing");
        if (state.selectedDevices.has(dev.device_id)) classes.push("selected");
        btn.className = classes.join(" ");

        const badges = [];
        if (dev.runtime_mode === "isolated_agent_process") {
          badges.push(`<span class="mini-tag real" title="Tiến trình HS cô lập thật">THẬT</span>`);
        } else if (dev.status === "online") {
          badges.push(`<span class="mini-tag" title="Client mô phỏng tải">MP</span>`);
        }
        if (dev.lock_state !== "unlocked") {
          badges.push(`<span class="mini-tag lock">${dev.lock_state === "focus_mode" ? "TT" : "KHÓA"}</span>`);
        }
        if (dev.submitted_count > 0) {
          badges.push(`<span class="mini-tag rcp">NỘP ${dev.submitted_count}</span>`);
        }

        const subLine = dev.last_notice
          ? `TB: ${dev.last_notice}`
          : (dev.active_app ? `App: ${dev.active_app}` : dev.student_alias);

        btn.innerHTML = `
          <div class="seat-top">
            <span class="seat-id">${dev.device_id}</span>
            <span class="seat-badges">${badges.join("")}</span>
          </div>
          <div class="seat-sub">${escapeHtml(subLine)}</div>
        `;
        btn.onclick = () => toggleSelectSeat(dev.device_id);
        colDiv.appendChild(btn);
      }
      floor.appendChild(colDiv);

      if (aislesAfter.has(c) && c < cols) {
        const aisle = document.createElement("div");
        aisle.className = "aisle";
        aisle.textContent = "LỐI ĐI";
        floor.appendChild(aisle);
      }
    }

    // Packages list
    const pkgList = $("packagesList");
    if (snap.packages.length === 0) {
      pkgList.innerHTML = `<p class="muted">Chưa có gói học liệu nào được phát trong phiên.</p>`;
    } else {
      pkgList.innerHTML = snap.packages.slice().reverse().map((p) => `
        <div class="item-row">
          <strong>${escapeHtml(p.filename)}</strong> (${p.size_bytes} B) · Xác nhận SHA-256: <strong>${p.verified_count}/${p.target_count}</strong><br>
          <code>sha256: ${p.checksum_sha256.slice(0, 20)}…</code>
        </div>
      `).join("");
    }

    // Submissions receipt list (with direct verified download button)
    const subList = $("submissionsList");
    if (snap.submissions.length === 0) {
      subList.innerHTML = `<p class="muted">Chưa có bài nộp nào.</p>`;
    } else {
      subList.innerHTML = snap.submissions.slice(0, 12).map((s) => `
        <div class="item-row">
          <strong>${escapeHtml(s.device_id)}</strong> · ${escapeHtml(s.filename)} (${s.size_bytes} B) · Biên nhận <code>${escapeHtml(s.receipt_id)}</code>
          <a href="/api/v1/rooms/${encodeURIComponent(snap.room_id)}/submissions/${encodeURIComponent(s.receipt_id)}/download?token=${encodeURIComponent(state.token || "")}" download="${escapeHtml(s.filename)}" style="margin-left:6px;font-weight:700;color:var(--accent)">Tải tệp</a><br>
          <code>sha256: ${s.checksum_sha256.slice(0, 16)}…</code> · Bền vững: ${s.durable ? "Đĩa" : "RAM"} · Thử lại offline: ${s.offline_retry_count}
        </div>
      `).join("");
    }

    // Audit log (redacted)
    const auditEl = $("auditList");
    auditEl.innerHTML = snap.recent_audit.slice(0, 15).map((a) => `
      <div class="audit-row ${escapeHtml(a.outcome)}">
        <strong>[${escapeHtml(a.adapter_mode)}]</strong> ${escapeHtml(a.action)} · ${escapeHtml(a.outcome)}<br>
        <span>${escapeHtml(a.detail)}</span>
      </div>
    `).join("");

    updateScopeLabel();
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function toggleSelectSeat(deviceId) {
    state.scopeMode = "single";
    state.selectedGroup = null;
    if (state.selectedDevices.has(deviceId)) state.selectedDevices.delete(deviceId);
    else state.selectedDevices.add(deviceId);
    if (state.selectedDevices.size === 0) state.scopeMode = "all";
    syncQuickSelectButtons();
    renderAll();
  }

  function syncQuickSelectButtons() {
    document.querySelectorAll("#quickSelect .btn-chip").forEach((btn) => {
      btn.classList.remove("active");
      if (state.scopeMode === "all" && btn.dataset.scope === "all") btn.classList.add("active");
      if (state.scopeMode === "group" && btn.dataset.group === state.selectedGroup) btn.classList.add("active");
    });
  }

  async function refreshState() {
    const res = await api("GET", `/api/v1/rooms/${encodeURIComponent(state.roomId)}/state`);
    if (res.ok) {
      state.snapshot = res.data;
      renderAll();
    }
  }

  function connectSse() {
    if (state.sse) state.sse.close();
    const url = `/api/v1/rooms/${encodeURIComponent(state.roomId)}/events?token=${encodeURIComponent(state.token)}`;
    const es = new EventSource(url);
    es.addEventListener("state_changed", () => refreshState());
    es.addEventListener("screenshare_stopped", () => refreshState());
    state.sse = es;
  }

  async function changeLessonStage(stageId) {
    const res = await api("POST", `/api/v1/rooms/${encodeURIComponent(state.roomId)}/session/stage`, { stage: stageId });
    if (res.ok) {
      showToast(stageId === "ket_thuc" ? "Đã kết thúc tiết và tự động mở khóa fail-safe!" : `Đã chuyển chặng: ${stageId}`);
      await refreshState();
    } else {
      showToast(res.data.error || "Không chuyển được chặng.");
    }
  }

  async function dispatchCommand(action, params = {}, confirmationToken = null) {
    const targetScope = currentTargetScope();
    const res = await api("POST", `/api/v1/rooms/${encodeURIComponent(state.roomId)}/commands`, {
      action,
      target_scope: targetScope,
      params,
      confirmation_token: confirmationToken
    });
    if (res.status === 428 && res.data.requires_confirmation) {
      const conf = await api("POST", `/api/v1/rooms/${encodeURIComponent(state.roomId)}/commands/confirm`, {
        action,
        target_scope: targetScope
      });
      if (conf.ok) {
        state.pendingConfirm = { action, params, token: conf.data.confirmation_token };
        $("confirmWarning").textContent = conf.data.warning;
        $("confirmBox").classList.remove("hidden");
      }
      return;
    }
    if (res.ok) {
      showToast(`Đã gửi '${action}' tới ${res.data.targets.length} máy [${res.data.adapter_mode}]`);
      await refreshState();
    } else {
      showToast(res.data.error || "Lỗi thực thi lệnh.");
    }
  }

  async function sha256HexBytes(arrayBuffer) {
    const hashBuf = await crypto.subtle.digest("SHA-256", arrayBuffer);
    return [...new Uint8Array(hashBuf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function distributePackageBinaryOrSample() {
    const fileInput = $("pkgFileInput");
    const file = fileInput && fileInput.files && fileInput.files[0];
    let rawBytes;
    let filename;
    let format;
    if (file) {
      rawBytes = await file.arrayBuffer();
      filename = file.name;
      format = filename.toLowerCase().endsWith(".sb3") ? "sb3" : "json";
    } else {
      const sampleJson = JSON.stringify({
        project: "scratch-bai-tap-mau-m2",
        dataset_kind: "synthetic",
        lesson: "Chuyển động nhân vật Mèo",
        created_at: new Date().toISOString()
      }, null, 2);
      rawBytes = new TextEncoder().encode(sampleJson).buffer;
      filename = "bai-thuc-hanh-mau.json";
      format = "json";
    }

    const checksum = await sha256HexBytes(rawBytes);
    const res = await fetch(`/api/v1/rooms/${encodeURIComponent(state.roomId)}/packages/binary`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${state.token}`,
        "Content-Type": "application/octet-stream",
        "X-Filename": encodeURIComponent(filename),
        "X-Title": encodeURIComponent(filename),
        "X-Format": format,
        "X-Checksum-SHA256": checksum,
        "X-Target-Scope-Json": JSON.stringify(currentTargetScope())
      },
      body: rawBytes
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      showToast(`Đã phát gói nguyên bytes '${data.filename}' (${data.size_bytes} B, SHA-256) tới ${data.target_device_ids.length} máy.`);
      if (fileInput) fileInput.value = "";
      await refreshState();
    } else {
      showToast(data.error || "Không phát được gói.");
    }
  }

  async function bootstrap() {
    const health = await api("GET", "/api/v1/health");
    if (health.ok && health.data.real_auth_enabled) {
      $("loginModal").classList.remove("hidden");
      return;
    }
    const login = await api("POST", "/api/v1/auth/teacher-session", {
      room_id: state.roomId,
      role: "teacher",
      actor_id: "gv-demo-01"
    });
    if (!login.ok) {
      $("loginModal").classList.remove("hidden");
      return;
    }
    state.token = login.data.token;
    await refreshState();
    connectSse();
  }

  $("btnLoginSubmit").onclick = async () => {
    const username = $("loginUser").value.trim();
    const password = $("loginPass").value;
    const res = await api("POST", "/api/v1/auth/login", { username, password, room_id: state.roomId });
    if (!res.ok) {
      $("loginErr").textContent = res.data.error || "Đăng nhập thất bại.";
      return;
    }
    $("loginErr").textContent = "";
    $("loginPass").value = "";
    $("loginModal").classList.add("hidden");
    state.token = res.data.token;
    await refreshState();
    connectSse();
  };

  $("btnGenPairing").onclick = async () => {
    const devId = $("pairDeviceId").value.trim().toUpperCase();
    const epHost = $("pairEndpointHost").value.trim() || "127.0.0.1";
    const res = await api("POST", "/api/v1/auth/enrollment-code", {
      room_id: state.roomId,
      device_id: devId,
      endpoint_host: epHost
    });
    if (res.ok) {
      $("pairingResult").textContent = `Mã ghép 1 lần cho ${res.data.device_id} (${res.data.endpoint_host}): ${res.data.enrollment_code}`;
      showToast(`Đã cấp mã ghép 1 lần cho ${res.data.device_id}.`);
      await refreshState();
    } else {
      showToast(res.data.error || "Không cấp được mã ghép.");
    }
  };

  // Bind UI controls
  $("roomSelect").onchange = async (e) => {
    state.roomId = e.target.value;
    state.selectedDevices.clear();
    state.scopeMode = "all";
    await bootstrap();
  };
  $("themeToggle").onclick = () => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  };
  $("perfToggle").onclick = () => {
    const root = document.documentElement;
    const next = root.dataset.perf === "light" ? "balanced" : "light";
    root.dataset.perf = next;
    $("perfToggle").textContent = next === "light" ? "Chế độ: Nhẹ" : "Chế độ: Cân bằng";
  };

  document.querySelectorAll("#quickSelect .btn-chip").forEach((btn) => {
    if (btn.id === "btnClearSelect") return;
    btn.onclick = () => {
      state.selectedDevices.clear();
      if (btn.dataset.scope === "all") {
        state.scopeMode = "all";
        state.selectedGroup = null;
      } else if (btn.dataset.group) {
        state.scopeMode = "group";
        state.selectedGroup = btn.dataset.group;
      }
      syncQuickSelectButtons();
      renderAll();
    };
  });
  $("btnClearSelect").onclick = () => {
    state.selectedDevices.clear();
    state.scopeMode = "all";
    state.selectedGroup = null;
    syncQuickSelectButtons();
    renderAll();
  };

  $("btnNotice").onclick = () => dispatchCommand("notice", { message: $("noticeText").value });
  $("btnLock").onclick = () => dispatchCommand("lock");
  $("btnUnlock").onclick = () => dispatchCommand("unlock");
  $("btnFocusOn").onclick = () => dispatchCommand("focus_on");
  $("btnOpenScratch").onclick = () => dispatchCommand("open_allowed_app", { app_id: "scratch-offline" });
  $("btnBroadcast").onclick = async () => {
    const res = await api("POST", `/api/v1/rooms/${encodeURIComponent(state.roomId)}/screenshare/start`, {
      mode: "broadcast_teacher",
      target_scope: currentTargetScope(),
      ttl_sec: 180
    });
    if (res.ok) {
      showToast("Đã bật chiếu GV minh bạch (có cờ hiển thị trên máy HS).");
      await refreshState();
    } else {
      showToast(res.data.error || "Không bật được chia sẻ.");
    }
  };
  $("btnStopShareNow").onclick = async () => {
    const res = await api("POST", `/api/v1/rooms/${encodeURIComponent(state.roomId)}/screenshare/stop`, {});
    if (res.ok) {
      showToast("Đã dừng chia sẻ màn hình tức thì.");
      await refreshState();
    }
  };

  const m3Text = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  async function refreshM3Panels() {
    if (!state.token) return;
    const [exRes, gmRes] = await Promise.all([
      api("GET", `/api/v1/rooms/${encodeURIComponent(state.roomId)}/exams`),
      api("GET", `/api/v1/rooms/${encodeURIComponent(state.roomId)}/games`)
    ]);
    const exBox = $("examsList");
    if (exBox && exRes.ok) {
      const list = exRes.data.exams || [];
      if (list.length === 0) {
        exBox.innerHTML = `<p class="muted">Chưa có phiên thi LAN nào trong phòng.</p>`;
      } else {
        exBox.innerHTML = list.slice(0, 5).map((e) => `
          <div class="list-item">
            <strong>${m3Text(e.title)}</strong> [${m3Text(e.status)}] · Mã vào: <code>${m3Text(e.exam_code)}</code><br>
            <span class="muted">Vào: ${e.summary.joined_count}/${e.summary.target_count} · Nộp: ${e.summary.submitted_count} · Duyệt: ${e.summary.approved_count} · Tín hiệu tham khảo: ${e.summary.total_advisory_signals} · Còn: ${Math.ceil((e.clock.remaining_ms || 0) / 1000)}s</span>
          </div>
        `).join("");
      }
    }
    const gmBox = $("gamesList");
    if (gmBox && gmRes.ok) {
      const list = gmRes.data.games || [];
      if (list.length === 0) {
        gmBox.innerHTML = `<p class="muted">Chưa có trò chơi LAN nào.</p>`;
      } else {
        gmBox.innerHTML = list.slice(0, 5).map((g) => {
          const extra = g.mode === "class_quest" && g.class_quest
            ? ` · Trạm: ${g.class_quest.conquered_stations}/${g.class_quest.total_stations} · Khiên: ${g.class_quest.shields_remaining}`
            : g.mode === "team_coop"
              ? ` · Đội: ${(g.team_standings || []).length}`
              : ` · Người chơi: ${g.joined_count}`;
          return `
            <div class="list-item">
              <strong>${m3Text(g.title)}</strong> [${m3Text(g.status)}] · Vòng ${g.current_round_index + 1}/${g.total_rounds}${extra}
              <div style="margin-top:4px;display:flex;gap:6px">
                ${g.status === "lobby" ? `<button type="button" class="btn-chip" data-gstart="${m3Text(g.game_id)}">Bắt đầu</button>` : ""}
                ${g.status === "running" ? `<button type="button" class="btn-chip" data-gnext="${m3Text(g.game_id)}">Vòng kế</button><button type="button" class="btn-chip" data-gfin="${m3Text(g.game_id)}">Kết thúc</button>` : ""}
              </div>
            </div>
          `;
        }).join("");
        gmBox.querySelectorAll("[data-gstart]").forEach((b) => {
          b.onclick = async () => {
            await api("POST", `/api/v1/rooms/${encodeURIComponent(state.roomId)}/games/${encodeURIComponent(b.dataset.gstart)}/start`, {});
            await refreshM3Panels();
          };
        });
        gmBox.querySelectorAll("[data-gnext]").forEach((b) => {
          b.onclick = async () => {
            await api("POST", `/api/v1/rooms/${encodeURIComponent(state.roomId)}/games/${encodeURIComponent(b.dataset.gnext)}/next-round`, {});
            await refreshM3Panels();
          };
        });
        gmBox.querySelectorAll("[data-gfin]").forEach((b) => {
          b.onclick = async () => {
            await api("POST", `/api/v1/rooms/${encodeURIComponent(state.roomId)}/games/${encodeURIComponent(b.dataset.gfin)}/finish`, {});
            await refreshM3Panels();
          };
        });
      }
    }
  }

  if ($("btnCreateExam")) {
    $("btnCreateExam").onclick = async () => {
      const title = ($("examTitleInput") && $("examTitleInput").value.trim()) || "Kiểm tra Tin học Mẫu";
      const dur = Number(($("examDurInput") && $("examDurInput").value) || 300);
      const res = await api("POST", `/api/v1/rooms/${encodeURIComponent(state.roomId)}/exams`, {
        title,
        source_ref: "synthetic:demo-v1",
        question_count: 5,
        duration_sec: dur,
        target_scope: currentTargetScope()
      });
      if (res.ok) {
        showToast(`Đã mở phiên thi '${res.data.title}' — Mã vào: ${res.data.exam_code}`);
        await refreshM3Panels();
      } else {
        showToast(res.data.error || "Không tạo được phiên thi.");
      }
    };
  }

  if ($("btnCreateGame")) {
    $("btnCreateGame").onclick = async () => {
      const mode = ($("gameModeSelect") && $("gameModeSelect").value) || "individual_race";
      const res = await api("POST", `/api/v1/rooms/${encodeURIComponent(state.roomId)}/games`, {
        mode,
        source_ref: "synthetic:demo-v1",
        round_count: 3,
        round_duration_sec: 30,
        target_scope: currentTargetScope()
      });
      if (res.ok) {
        showToast(`Đã tạo trò chơi '${res.data.title}' (${res.data.mode})`);
        await refreshM3Panels();
      } else {
        showToast(res.data.error || "Không tạo được trò chơi.");
      }
    };
  }

  $("btnConfirmExecute").onclick = async () => {
    if (!state.pendingConfirm) return;
    const { action, params, token } = state.pendingConfirm;
    state.pendingConfirm = null;
    $("confirmBox").classList.add("hidden");
    await dispatchCommand(action, params, token);
  };
  $("btnConfirmCancel").onclick = () => {
    state.pendingConfirm = null;
    $("confirmBox").classList.add("hidden");
  };

  $("btnDistributePkg").onclick = distributePackageBinaryOrSample;
  $("btnExportBridge").onclick = async () => {
    const res = await api("POST", `/api/v1/rooms/${encodeURIComponent(state.roomId)}/bridges/export`, {
      target: "mach-ngoc"
    });
    if (res.ok) {
      showToast(`Đã xuất gói Mạch Ngọc v${res.data.version} · seq=${res.data.seq} · dataset=${res.data.dataset_kind}`);
      await refreshState();
    }
  };

  bootstrap().then(() => refreshM3Panels());
})();
