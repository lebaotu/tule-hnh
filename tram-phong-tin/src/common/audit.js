"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomId, redactSecrets, scrubString } = require("./crypto");

class AuditLogger {
  constructor({ filePath = null, maxMemoryEntries = 300 } = {}) {
    this.filePath = filePath;
    this.maxMemoryEntries = maxMemoryEntries;
    this.entries = [];
    if (this.filePath) {
      fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    }
  }

  record({
    roomId = "ROOM-DEMO-01",
    sessionId = null,
    actorRole = "system",
    actorId = "system",
    action,
    targets = [],
    outcome = "allowed",
    adapterMode = "CORE_LAN",
    detail = "",
    meta = null
  }) {
    const entry = {
      event_id: randomId("aud"),
      time: new Date().toISOString(),
      room_id: roomId,
      session_id: sessionId,
      actor_role: actorRole,
      actor_id: scrubString(actorId),
      action: scrubString(action),
      targets: Array.isArray(targets) ? targets.map((t) => scrubString(t)) : [],
      outcome,
      adapter_mode: adapterMode,
      redacted: true,
      detail: scrubString(detail)
    };
    if (meta && typeof meta === "object") {
      entry.meta = redactSecrets(meta);
    }

    this.entries.push(entry);
    if (this.entries.length > this.maxMemoryEntries) {
      this.entries.shift();
    }
    if (this.filePath) {
      fs.appendFileSync(this.filePath, `${JSON.stringify(entry)}\n`, "utf8");
    }
    return entry;
  }

  recent(limit = 50, roomId = null) {
    const list = roomId ? this.entries.filter((e) => e.room_id === roomId) : this.entries;
    return list.slice(-limit).reverse();
  }

  readRawLog() {
    if (!this.filePath || !fs.existsSync(this.filePath)) {
      return this.entries.map((e) => JSON.stringify(e)).join("\n");
    }
    return fs.readFileSync(this.filePath, "utf8");
  }

  scanForLeaks(forbiddenSubstrings = []) {
    const raw = this.readRawLog();
    const leaks = [];
    for (const secret of forbiddenSubstrings) {
      if (secret && raw.includes(secret)) {
        leaks.push(secret.slice(0, 6) + "...");
      }
    }
    return { clean: leaks.length === 0, leaks };
  }
}

module.exports = { AuditLogger };
