"use strict";

/**
 * Shared strict LAN/Loopback network validation helpers (M2 Hardening).
 * Guarantees:
 * - Strictly parses IPv4 dotted-quad octets (0..255, no malformed numbers or hostnames).
 * - Separates loopback (127.0.0.1 / ::1 / localhost) from strict private RFC1918 host IPs.
 * - Rejects WAN/public IPs, 0.0.0.0, broadcast/network IDs (.0/.255), link-local (169.254.x.x),
 *   CGNAT (100.64.x.x), multicast, and arbitrary hostnames/ports for device endpoints.
 * - Supports strict RFC1918 CIDR subnet scoping (e.g. 192.168.50.0/24).
 */

function stripUtf8Bom(text) {
  return String(text || "").replace(/^\uFEFF/, "");
}

function parseIpv4Octets(ip) {
  const s = String(ip || "").trim();
  const parts = s.split(".");
  if (parts.length !== 4) return null;
  const octets = [];
  for (const part of parts) {
    if (!/^(?:0|[1-9]\d{0,2})$/.test(part)) return null;
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    octets.push(n);
  }
  return octets;
}

function ipv4ToUint32(ip) {
  const o = parseIpv4Octets(ip);
  if (!o) return null;
  return (((o[0] << 24) >>> 0) + (o[1] << 16) + (o[2] << 8) + o[3]) >>> 0;
}

function normalizeRemoteAddress(addr) {
  const s = String(addr || "").trim();
  if (!s) return "";
  if (s.startsWith("::ffff:")) return s.slice(7);
  return s;
}

function isLoopbackHost(host) {
  const s = String(host || "").trim().toLowerCase();
  return s === "127.0.0.1" || s === "::1" || s === "localhost";
}

function isLoopbackRemoteAddress(addr) {
  const norm = normalizeRemoteAddress(addr);
  return norm === "127.0.0.1" || norm === "::1";
}

function isStrictRfc1918Ipv4(host) {
  const o = parseIpv4Octets(host);
  if (!o) return false;
  const [a, b, , d] = o;
  const inRfc1918 = a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
  if (!inRfc1918) return false;
  // Reject subnet ID (.0) and broadcast (.255) for single host endpoints
  if (d === 0 || d === 255) return false;
  return true;
}

function parseRfc1918Cidr(cidr) {
  const s = String(cidr || "").trim();
  const m = /^([^/]+)\/(\d{1,2})$/.exec(s);
  if (!m) return null;
  const o = parseIpv4Octets(m[1]);
  const prefix = Number(m[2]);
  if (!o || !Number.isInteger(prefix) || prefix < 16 || prefix > 30) return null;
  const [a, b] = o;
  const inRfc1918 = a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
  if (!inRfc1918) return null;
  // Ensure prefix does not overflow outside RFC1918 range
  if (a === 192 && b === 168 && prefix < 16) return null;
  if (a === 172 && prefix < 16) return null;
  const ipNum = ipv4ToUint32(m[1]);
  const mask = (0xffffffff << (32 - prefix)) >>> 0;
  const network = (ipNum & mask) >>> 0;
  return { cidr: s, network, mask, prefix };
}

function isIpv4InCidr(ip, cidr) {
  const parsed = typeof cidr === "string" ? parseRfc1918Cidr(cidr) : cidr;
  const ipNum = ipv4ToUint32(ip);
  if (!parsed || ipNum === null) return false;
  return ((ipNum & parsed.mask) >>> 0) === parsed.network;
}

function defaultAllowedLanCidrForHost(bindHost) {
  const o = parseIpv4Octets(bindHost);
  if (!o || !isStrictRfc1918Ipv4(bindHost)) return null;
  return `${o[0]}.${o[1]}.${o[2]}.0/24`;
}

/**
 * Validates a teacher-approved device endpoint_host against strict LAN scope:
 * - Only allows "127.0.0.1" for isolated synthetic loopback testing, OR a strict RFC1918 IPv4 host.
 * - Rejects WAN/public IPs, 0.0.0.0, hostnames, port suffixes, broadcast/network IDs.
 * - Rejects pointing a student device at the Teacher Hub's own non-loopback LAN IP.
 * - When allowedLanCidrs is non-empty (or Hub is bound to a LAN IP), enforces CIDR containment.
 */
function validateApprovedDeviceEndpointHost(
  endpointHost,
  { hubBindHost = "127.0.0.1", allowedLanCidrs = null, allowRfc1918WhenLoopback = true, allowLoopbackEndpoint = true } = {}
) {
  const host = String(endpointHost || "").trim();
  if (!host) {
    return { ok: false, error_code: "INVALID_ENDPOINT_HOST", error: "Thiếu địa chỉ endpoint_host cho thiết bị." };
  }
  if (host === "127.0.0.1") {
    if (!isLoopbackHost(hubBindHost) || !allowLoopbackEndpoint) {
      return {
        ok: false,
        error_code: "LOOPBACK_ENDPOINT_FORBIDDEN",
        error: "Địa chỉ loopback chỉ dùng cho mô phỏng cô lập; không được gán máy Giáo viên thành máy Học sinh."
      };
    }
    return { ok: true, host: "127.0.0.1" };
  }
  if (!isStrictRfc1918Ipv4(host)) {
    return {
      ok: false,
      error_code: "ENDPOINT_HOST_FORBIDDEN",
      error: `Từ chối địa chỉ thiết bị '${host}'. Chỉ cho phép 127.0.0.1 hoặc IPv4 LAN nội bộ RFC1918 hợp lệ (không tên miền, không cổng, không IP WAN/0.0.0.0/broadcast).`
    };
  }
  if (!isLoopbackHost(hubBindHost) && host === hubBindHost) {
    return {
      ok: false,
      error_code: "ENDPOINT_IS_HUB_HOST",
      error: `Từ chối gán thiết bị học sinh trùng địa chỉ IP máy chủ Giáo viên (${hubBindHost}).`
    };
  }

  let effectiveCidrs = Array.isArray(allowedLanCidrs) && allowedLanCidrs.length > 0 ? allowedLanCidrs : null;
  if (!effectiveCidrs && isStrictRfc1918Ipv4(hubBindHost)) {
    effectiveCidrs = [defaultAllowedLanCidrForHost(hubBindHost)];
  }

  if (effectiveCidrs) {
    const parsedCidrs = effectiveCidrs.map(parseRfc1918Cidr).filter(Boolean);
    if (parsedCidrs.length === 0 || !parsedCidrs.some((c) => isIpv4InCidr(host, c))) {
      return {
        ok: false,
        error_code: "ENDPOINT_OUT_OF_LAN_SCOPE",
        error: `Địa chỉ thiết bị '${host}' nằm ngoài dải mạng LAN được phép của phòng (${effectiveCidrs.join(", ")}).`
      };
    }
  } else if (!allowRfc1918WhenLoopback) {
    return {
      ok: false,
      error_code: "LAN_ENDPOINT_REQUIRES_SCOPE",
      error: `Hub đang ở chế độ chỉ loopback và chưa cấu hình dải LAN được phép cho '${host}'.`
    };
  }

  return { ok: true, host };
}

module.exports = {
  stripUtf8Bom,
  parseIpv4Octets,
  ipv4ToUint32,
  normalizeRemoteAddress,
  isLoopbackHost,
  isLoopbackRemoteAddress,
  isStrictRfc1918Ipv4,
  parseRfc1918Cidr,
  isIpv4InCidr,
  defaultAllowedLanCidrForHost,
  validateApprovedDeviceEndpointHost
};
