"use strict";

const crypto = require("node:crypto");

const SENSITIVE_KEY_RE = /(secret|token|password|passwd|auth|authorization|private[_-]?key|pem|credential|cookie|enrollment[_-]?code)/i;
const BEARER_RE = /\bBearer\s+[A-Za-z0-9._~+/-]+=*/gi;
const SIGNED_TOKEN_RE = /\b[A-Za-z0-9_-]{24,}\.[A-Za-z0-9_-]{32,}\b/g;

function sha256Hex(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), "utf8");
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function randomId(prefix = "id") {
  return `${prefix}-${crypto.randomBytes(6).toString("hex")}`;
}

function randomSecret(bytes = 32) {
  return crypto.randomBytes(bytes).toString("base64url");
}

function base64UrlEncode(input) {
  return Buffer.from(input, "utf8").toString("base64url");
}

function base64UrlDecode(input) {
  return Buffer.from(input, "base64url").toString("utf8");
}

function signToken(payload, secret, ttlSeconds = 3600) {
  const nowSec = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    jti: payload.jti || randomId("tok"),
    iat: nowSec,
    exp: nowSec + ttlSeconds
  };
  const body = base64UrlEncode(JSON.stringify(fullPayload));
  const sig = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  return {
    token: `${body}.${sig}`,
    payload: fullPayload
  };
}

function verifyToken(token, secret) {
  if (typeof token !== "string" || !token.includes(".")) {
    return { valid: false, reason: "MALFORMED_TOKEN" };
  }
  const parts = token.split(".");
  if (parts.length !== 2) {
    return { valid: false, reason: "MALFORMED_TOKEN" };
  }
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false, reason: "INVALID_SIGNATURE" };
  }
  let payload;
  try {
    payload = JSON.parse(base64UrlDecode(body));
  } catch {
    return { valid: false, reason: "INVALID_PAYLOAD" };
  }
  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== "number" || payload.exp < nowSec) {
    return { valid: false, reason: "TOKEN_EXPIRED" };
  }
  return { valid: true, payload };
}

function scrubString(text) {
  return String(text)
    .replace(BEARER_RE, "Bearer [REDACTED]")
    .replace(SIGNED_TOKEN_RE, "[REDACTED_TOKEN]");
}

function redactSecrets(value, depth = 0) {
  if (depth > 8) return "[TRUNCATED]";
  if (value === null || value === undefined) return value;
  if (typeof value === "string") return scrubString(value);
  if (typeof value !== "object") return value;
  if (Array.isArray(value)) {
    return value.map((item) => redactSecrets(item, depth + 1));
  }
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (SENSITIVE_KEY_RE.test(k)) {
      out[k] = "[REDACTED]";
    } else {
      out[k] = redactSecrets(v, depth + 1);
    }
  }
  return out;
}

function hashPassword(password) {
  const pw = String(password || "");
  if (pw.length < 8) {
    throw new Error("Mật khẩu giáo viên/quản trị phải dài tối thiểu 8 ký tự.");
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 }).toString("hex");
  return `scrypt$16384$8$1$${salt}$${derived}`;
}

function verifyPassword(password, storedHash) {
  if (typeof password !== "string" || typeof storedHash !== "string") return false;
  const parts = storedHash.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const N = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  const salt = parts[4];
  const expectedHex = parts[5];
  if (!Number.isFinite(N) || !Number.isFinite(r) || !Number.isFinite(p) || !salt || !expectedHex) return false;
  const actual = crypto.scryptSync(password, salt, 64, { N, r, p });
  const expected = Buffer.from(expectedHex, "hex");
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

module.exports = {
  sha256Hex,
  randomId,
  randomSecret,
  signToken,
  verifyToken,
  redactSecrets,
  scrubString,
  hashPassword,
  verifyPassword
};
