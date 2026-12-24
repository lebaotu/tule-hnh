"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const IPV4_RE = /^(?:\d{1,3}\.){3}\d{1,3}$/;

/**
 * Internal LAN TLS & Key Manager (M2).
 * - Generates an isolated internal Root CA + Hub TLS Server Certificate with SANs
 *   (always 127.0.0.1 + localhost, plus optional private RFC1918 LAN IP when teacher opts in).
 * - Uses execFileSync("openssl", ...) with ZERO shell interpolation.
 * - Stores private keys with 0o600 permissions inside the isolated tlsDir (never committed).
 */
function computeCertFingerprintSha256(certPem) {
  const x509 = new crypto.X509Certificate(certPem);
  return x509.fingerprint256.replace(/:/g, "").toLowerCase();
}

function inspectCert(certPem) {
  const x509 = new crypto.X509Certificate(certPem);
  return {
    subject: x509.subject,
    issuer: x509.issuer,
    valid_from: x509.validFrom,
    valid_to: x509.validTo,
    fingerprint_sha256: x509.fingerprint256.replace(/:/g, "").toLowerCase(),
    subject_alt_name: x509.subjectAltName || ""
  };
}

function buildSanList(lanIps = []) {
  const entries = ["DNS:localhost", "IP:127.0.0.1"];
  for (const ip of lanIps) {
    const s = String(ip || "").trim();
    if (IPV4_RE.test(s) && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(s)) {
      if (!entries.includes(`IP:${s}`)) entries.push(`IP:${s}`);
    }
  }
  return entries.join(",");
}

function ensureInternalTlsMaterial({ tlsDir, roomId = "ROOM-DEMO-01", lanIps = [], days = 365, forceRotate = false }) {
  if (!tlsDir) throw new Error("tlsDir là bắt buộc khi khởi tạo khóa TLS nội bộ.");
  fs.mkdirSync(tlsDir, { recursive: true, mode: 0o700 });

  const caKeyPath = path.join(tlsDir, "ca-key.pem");
  const caCertPath = path.join(tlsDir, "ca-cert.pem");
  const hubKeyPath = path.join(tlsDir, "hub-key.pem");
  const hubCertPath = path.join(tlsDir, "hub-cert.pem");
  const csrPath = path.join(tlsDir, "hub.csr");
  const extPath = path.join(tlsDir, "hub-ext.cnf");

  const alreadyExists =
    !forceRotate &&
    fs.existsSync(caKeyPath) &&
    fs.existsSync(caCertPath) &&
    fs.existsSync(hubKeyPath) &&
    fs.existsSync(hubCertPath);

  if (!alreadyExists) {
    // 1. Internal Room CA (ECDSA P-256 — fast, compact, TLS 1.3 native)
    execFileSync("openssl", ["ecparam", "-name", "prime256v1", "-genkey", "-noout", "-out", caKeyPath], { stdio: "pipe" });
    fs.chmodSync(caKeyPath, 0o600);
    execFileSync(
      "openssl",
      [
        "req",
        "-x509",
        "-new",
        "-nodes",
        "-key",
        caKeyPath,
        "-sha256",
        "-days",
        String(days),
        "-subj",
        `/CN=TramPhongTin-Internal-CA-${roomId}/O=TramPhongTin-LAN-Only`,
        "-addext",
        "basicConstraints=critical,CA:TRUE,pathlen:0",
        "-addext",
        "keyUsage=critical,keyCertSign,cRLSign",
        "-out",
        caCertPath
      ],
      { stdio: "pipe" }
    );

    // 2. Hub Server Key + CSR + Signed Leaf Cert with SANs
    execFileSync("openssl", ["ecparam", "-name", "prime256v1", "-genkey", "-noout", "-out", hubKeyPath], { stdio: "pipe" });
    fs.chmodSync(hubKeyPath, 0o600);
    execFileSync(
      "openssl",
      [
        "req",
        "-new",
        "-key",
        hubKeyPath,
        "-subj",
        `/CN=tram-phong-tin-hub-${roomId}/O=TramPhongTin-LAN-Only`,
        "-out",
        csrPath
      ],
      { stdio: "pipe" }
    );

    const sanValue = buildSanList(lanIps);
    fs.writeFileSync(
      extPath,
      [
        "basicConstraints=CA:FALSE",
        "keyUsage=critical,digitalSignature,keyEncipherment",
        "extendedKeyUsage=serverAuth",
        `subjectAltName=${sanValue}`
      ].join("\n") + "\n",
      "utf8"
    );

    execFileSync(
      "openssl",
      [
        "x509",
        "-req",
        "-in",
        csrPath,
        "-CA",
        caCertPath,
        "-CAkey",
        caKeyPath,
        "-CAcreateserial",
        "-out",
        hubCertPath,
        "-days",
        String(days),
        "-sha256",
        "-extfile",
        extPath
      ],
      { stdio: "pipe" }
    );

    // Clean temporary CSR & ext config
    for (const p of [csrPath, extPath]) {
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
  }

  const caCertPem = fs.readFileSync(caCertPath, "utf8");
  const hubCertPem = fs.readFileSync(hubCertPath, "utf8");
  const hubKeyPem = fs.readFileSync(hubKeyPath, "utf8");

  return {
    tlsDir,
    caCertPath,
    hubCertPath,
    hubKeyPath,
    caCertPem,
    cert: hubCertPem,
    key: hubKeyPem,
    caInfo: inspectCert(caCertPem),
    hubInfo: inspectCert(hubCertPem)
  };
}

module.exports = {
  ensureInternalTlsMaterial,
  computeCertFingerprintSha256,
  inspectCert,
  buildSanList
};
