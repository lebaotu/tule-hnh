"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { parseIpv4Octets, isStrictRfc1918Ipv4 } = require("./network");

/**
 * Pure Node.js Internal LAN TLS & Key Manager (M2 Hardened — ZERO external OpenSSL dependency).
 * - Uses Node.js built-in `node:crypto` (ECDSA P-256 + SHA-256) and minimal RFC 5280 ASN.1 DER
 *   encoding to generate an isolated Internal Room CA + Hub TLS Server Certificate with SANs
 *   (always DNS:localhost + IP:127.0.0.1, plus optional strict RFC1918 LAN IP).
 * - Works out-of-the-box on fresh Windows 10/11 64-bit, Linux, and macOS with Node.js 20/22+ only.
 * - Immediately validates generated certificates with `new crypto.X509Certificate(...)` and verifies
 *   signature chain `hubCert.verify(caCert.publicKey)`.
 */

// --- Minimal RFC 5280 ASN.1 DER encoder ---

function derLength(len) {
  if (len < 0x80) return Buffer.from([len]);
  const bytes = [];
  let n = len;
  while (n > 0) {
    bytes.unshift(n & 0xff);
    n >>>= 8;
  }
  return Buffer.from([0x80 | bytes.length, ...bytes]);
}

function derTag(tag, contentBuf) {
  const buf = Buffer.isBuffer(contentBuf) ? contentBuf : Buffer.concat(contentBuf);
  return Buffer.concat([Buffer.from([tag]), derLength(buf.length), buf]);
}

function derSequence(items) {
  return derTag(0x30, items);
}

function derSet(items) {
  return derTag(0x31, items);
}

function derContext(num, contentBuf, constructed = true) {
  const tag = (constructed ? 0xa0 : 0x80) | num;
  return derTag(tag, contentBuf);
}

function derInteger(bufOrInt) {
  let buf;
  if (typeof bufOrInt === "number") {
    if (bufOrInt === 0) {
      buf = Buffer.from([0]);
    } else {
      const arr = [];
      let n = bufOrInt;
      while (n > 0) {
        arr.unshift(n & 0xff);
        n >>>= 8;
      }
      buf = Buffer.from(arr);
    }
  } else {
    buf = Buffer.from(bufOrInt);
    while (buf.length > 1 && buf[0] === 0 && (buf[1] & 0x80) === 0) {
      buf = buf.subarray(1);
    }
  }
  if (buf[0] & 0x80) {
    buf = Buffer.concat([Buffer.from([0x00]), buf]);
  }
  return derTag(0x02, buf);
}

function derBitString(buf, unusedBits = 0) {
  return derTag(0x03, Buffer.concat([Buffer.from([unusedBits]), buf]));
}

function derOctetString(buf) {
  return derTag(0x04, buf);
}

function derBoolean(val) {
  return Buffer.from([0x01, 0x01, val ? 0xff : 0x00]);
}

function derOid(oidStr) {
  const parts = oidStr.split(".").map(Number);
  const out = [parts[0] * 40 + parts[1]];
  for (let i = 2; i < parts.length; i++) {
    let v = parts[i];
    if (v === 0) {
      out.push(0);
      continue;
    }
    const enc = [];
    while (v > 0) {
      enc.unshift(v & 0x7f);
      v >>>= 7;
    }
    for (let j = 0; j < enc.length - 1; j++) enc[j] |= 0x80;
    out.push(...enc);
  }
  return derTag(0x06, Buffer.from(out));
}

function derUtf8String(str) {
  return derTag(0x0c, Buffer.from(String(str), "utf8"));
}

function derTime(date) {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mi = String(date.getUTCMinutes()).padStart(2, "0");
  const ss = String(date.getUTCSeconds()).padStart(2, "0");
  if (yyyy >= 1950 && yyyy < 2050) {
    const yy = String(yyyy).slice(-2);
    return derTag(0x17, Buffer.from(`${yy}${mm}${dd}${hh}${mi}${ss}Z`, "ascii"));
  }
  return derTag(0x18, Buffer.from(`${yyyy}${mm}${dd}${hh}${mi}${ss}Z`, "ascii"));
}

function derRdnName({ commonName, organization }) {
  const rdns = [];
  if (organization) {
    rdns.push(derSet([derSequence([derOid("2.5.4.10"), derUtf8String(organization)])]));
  }
  if (commonName) {
    rdns.push(derSet([derSequence([derOid("2.5.4.3"), derUtf8String(commonName)])]));
  }
  return derSequence(rdns);
}

function derExtension(oid, critical, valueDer) {
  const items = [derOid(oid)];
  if (critical) items.push(derBoolean(true));
  items.push(derOctetString(valueDer));
  return derSequence(items);
}

function extractSubjectKeyId(spkiDer) {
  // Hash the SPKI DER (compact RFC 5280 compliant 20-byte SKI)
  return crypto.createHash("sha256").update(spkiDer).digest().subarray(0, 20);
}

function derToPem(derBuf, label) {
  const b64 = derBuf.toString("base64");
  const lines = [];
  for (let i = 0; i < b64.length; i += 64) {
    lines.push(b64.slice(i, i + 64));
  }
  return `-----BEGIN ${label}-----\n${lines.join("\n")}\n-----END ${label}-----\n`;
}

function signX509Certificate({
  subjectName,
  issuerName,
  subjectPublicKey,
  issuerPrivateKey,
  days = 365,
  extensions = []
}) {
  const serial = crypto.randomBytes(16);
  serial[0] = (serial[0] & 0x7f) | 0x01; // positive non-zero 128-bit serial

  const notBefore = new Date(Date.now() - 5 * 60 * 1000); // 5-min clock skew tolerance
  const notAfter = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const sigAlg = derSequence([derOid("1.2.840.10045.4.3.2")]); // ecdsa-with-SHA256
  const spkiDer = subjectPublicKey.export({ type: "spki", format: "der" });

  const tbsItems = [
    derContext(0, derInteger(2), true), // v3
    derInteger(serial),
    sigAlg,
    issuerName,
    derSequence([derTime(notBefore), derTime(notAfter)]),
    subjectName,
    spkiDer
  ];
  if (extensions.length > 0) {
    tbsItems.push(derContext(3, derSequence(extensions), true));
  }
  const tbsDer = derSequence(tbsItems);
  const signatureDer = crypto.sign("sha256", tbsDer, issuerPrivateKey);
  const certDer = derSequence([tbsDer, sigAlg, derBitString(signatureDer, 0)]);
  return derToPem(certDer, "CERTIFICATE");
}

function buildSanExtensionValue(lanIps = []) {
  const generalNames = [
    derContext(2, Buffer.from("localhost", "ascii"), false), // dNSName
    derContext(7, Buffer.from([127, 0, 0, 1]), false) // iPAddress 127.0.0.1
  ];
  const seen = new Set(["127.0.0.1"]);
  for (const ip of lanIps) {
    const s = String(ip || "").trim();
    if (!seen.has(s) && isStrictRfc1918Ipv4(s)) {
      const octets = parseIpv4Octets(s);
      if (octets) {
        seen.add(s);
        generalNames.push(derContext(7, Buffer.from(octets), false));
      }
    }
  }
  return derSequence(generalNames);
}

function buildSanList(lanIps = []) {
  const entries = ["DNS:localhost", "IP:127.0.0.1"];
  for (const ip of lanIps) {
    const s = String(ip || "").trim();
    if (isStrictRfc1918Ipv4(s) && !entries.includes(`IP:${s}`)) {
      entries.push(`IP:${s}`);
    }
  }
  return entries.join(",");
}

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

function ensureInternalTlsMaterial({ tlsDir, roomId = "ROOM-DEMO-01", lanIps = [], days = 365, forceRotate = false }) {
  if (!tlsDir) throw new Error("tlsDir là bắt buộc khi khởi tạo khóa TLS nội bộ.");
  fs.mkdirSync(tlsDir, { recursive: true, mode: 0o700 });

  const caKeyPath = path.join(tlsDir, "ca-key.pem");
  const caCertPath = path.join(tlsDir, "ca-cert.pem");
  const hubKeyPath = path.join(tlsDir, "hub-key.pem");
  const hubCertPath = path.join(tlsDir, "hub-cert.pem");

  const alreadyExists =
    !forceRotate &&
    fs.existsSync(caKeyPath) &&
    fs.existsSync(caCertPath) &&
    fs.existsSync(hubKeyPath) &&
    fs.existsSync(hubCertPath);

  if (!alreadyExists) {
    // 1. Internal Room CA (ECDSA P-256 — pure Node.js node:crypto, ZERO OpenSSL CLI needed)
    const caPair = crypto.generateKeyPairSync("ec", { namedCurve: "prime256v1" });
    const caSubject = derRdnName({
      commonName: `TramPhongTin-Internal-CA-${roomId}`,
      organization: "TramPhongTin-LAN-Only"
    });
    const caSki = extractSubjectKeyId(caPair.publicKey.export({ type: "spki", format: "der" }));
    const caCertPem = signX509Certificate({
      subjectName: caSubject,
      issuerName: caSubject,
      subjectPublicKey: caPair.publicKey,
      issuerPrivateKey: caPair.privateKey,
      days,
      extensions: [
        // BasicConstraints: CA:TRUE, pathLenConstraint:0
        derExtension("2.5.29.19", true, derSequence([derBoolean(true), derInteger(0)])),
        // KeyUsage: keyCertSign (bit 5) + cRLSign (bit 6) => 0x06, 1 unused bit
        derExtension("2.5.29.15", true, derBitString(Buffer.from([0x06]), 1)),
        // SubjectKeyIdentifier
        derExtension("2.5.29.14", false, derOctetString(caSki))
      ]
    });

    // 2. Hub Server Key + Signed Leaf Cert with SANs (localhost, 127.0.0.1, optional RFC1918 LAN IPs)
    const hubPair = crypto.generateKeyPairSync("ec", { namedCurve: "prime256v1" });
    const hubSubject = derRdnName({
      commonName: `tram-phong-tin-hub-${roomId}`,
      organization: "TramPhongTin-LAN-Only"
    });
    const hubSki = extractSubjectKeyId(hubPair.publicKey.export({ type: "spki", format: "der" }));
    const hubCertPem = signX509Certificate({
      subjectName: hubSubject,
      issuerName: caSubject,
      subjectPublicKey: hubPair.publicKey,
      issuerPrivateKey: caPair.privateKey,
      days,
      extensions: [
        // BasicConstraints: CA:FALSE
        derExtension("2.5.29.19", true, derSequence([])),
        // KeyUsage: digitalSignature (bit 0) => 0x80, 7 unused bits
        derExtension("2.5.29.15", true, derBitString(Buffer.from([0x80]), 7)),
        // ExtendedKeyUsage: serverAuth (1.3.6.1.5.5.7.3.1)
        derExtension("2.5.29.37", false, derSequence([derOid("1.3.6.1.5.5.7.3.1")])),
        // SubjectAltName
        derExtension("2.5.29.17", false, buildSanExtensionValue(lanIps)),
        // SubjectKeyIdentifier
        derExtension("2.5.29.14", false, derOctetString(hubSki)),
        // AuthorityKeyIdentifier: keyIdentifier [0]
        derExtension("2.5.29.35", false, derSequence([derContext(0, caSki, false)]))
      ]
    });

    // Self-verify generated X.509 chain immediately using Node's native X509Certificate
    const caX509 = new crypto.X509Certificate(caCertPem);
    const hubX509 = new crypto.X509Certificate(hubCertPem);
    if (!hubX509.verify(caX509.publicKey)) {
      throw new Error("Xác minh chuỗi chứng chỉ TLS nội bộ thất bại.");
    }

    const caKeyPem = caPair.privateKey.export({ type: "pkcs8", format: "pem" });
    const hubKeyPem = hubPair.privateKey.export({ type: "pkcs8", format: "pem" });

    fs.writeFileSync(caKeyPath, caKeyPem, { encoding: "utf8", mode: 0o600 });
    fs.writeFileSync(caCertPath, caCertPem, { encoding: "utf8", mode: 0o644 });
    fs.writeFileSync(hubKeyPath, hubKeyPem, { encoding: "utf8", mode: 0o600 });
    fs.writeFileSync(hubCertPath, hubCertPem, { encoding: "utf8", mode: 0o644 });
    try {
      fs.chmodSync(caKeyPath, 0o600);
      fs.chmodSync(hubKeyPath, 0o600);
    } catch {
      // ignore on Windows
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
    generator: "node-native-ecdsa-p256",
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
