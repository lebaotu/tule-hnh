"use strict";

const fs = require("node:fs");
const path = require("node:path");

/**
 * Shared atomic, fsync-backed file writer so all M1-M4 modules avoid circular imports.
 */
function writeFileDurableSync(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`;
  const fd = fs.openSync(tmpPath, "w", 0o600);
  try {
    if (Buffer.isBuffer(data)) {
      fs.writeSync(fd, data, 0, data.length, 0);
    } else {
      const buf = Buffer.from(String(data), "utf8");
      fs.writeSync(fd, buf, 0, buf.length, 0);
    }
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmpPath, filePath);
}

module.exports = { writeFileDurableSync };
