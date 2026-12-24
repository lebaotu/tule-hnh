<#
.SYNOPSIS
  Script hỗ trợ D kiểm chứng nhanh trên máy Giáo viên Windows 10/11 64-bit (M2).
.DESCRIPTION
  Kiểm tra:
  1. Health HTTPS TLS + chế độ adapter (không coi dry-run là thật).
  2. Chặn bootstrap mẫu (/api/v1/auth/teacher-session -> 403).
  3. Đăng nhập giáo viên thật (/api/v1/auth/login -> 200).
  4. Kiểm chứng nhị phân veyon-wcli.exe / veyon-cli.exe (nếu đã cài).
#>
[CmdletBinding()]
param(
  [string]$HubUrl = "https://127.0.0.1:4780",
  [string]$RoomId = "ROOM-DEMO-01",
  [string]$TeacherUser = "gv-thu-nghiem",
  [Parameter(Mandatory = $true)][string]$CaCertPath
)

$ErrorActionPreference = "Stop"
if (-not (Test-Path $CaCertPath)) {
  throw "Không tìm thấy tệp chứng chỉ CA: $CaCertPath"
}

$secPw = Read-Host "Nhập mật khẩu tài khoản '$TeacherUser'" -AsSecureString
$bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPw)
$plainPw = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
[System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$env:VERIFY_HUB_URL = $HubUrl
$env:VERIFY_ROOM_ID = $RoomId
$env:VERIFY_USER = $TeacherUser
$env:VERIFY_PASS = $plainPw
$env:VERIFY_CA = $CaCertPath

try {
  & node -e "
const fs = require('node:fs');
const https = require('node:https');
const http = require('node:http');
const { VeyonCliAdapter } = require('./src/adapters/veyon-cli-adapter');

function reqJson(urlStr, method, body, token, caPem) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const transport = u.protocol === 'https:' ? https : http;
    const payload = body ? Buffer.from(JSON.stringify(body), 'utf8') : null;
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    if (payload) headers['Content-Length'] = payload.length;
    const opts = { protocol: u.protocol, hostname: u.hostname, port: u.port, path: u.pathname, method, headers };
    if (u.protocol === 'https:') { opts.ca = caPem; opts.rejectUnauthorized = true; }
    const req = transport.request(opts, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        let data = {};
        try { data = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch {}
        resolve({ status: res.statusCode, data });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

(async () => {
  const caPem = fs.readFileSync(process.env.VERIFY_CA, 'utf8');
  const hub = process.env.VERIFY_HUB_URL.replace(/\/+$/, '');
  const health = await reqJson(hub + '/api/v1/health', 'GET', null, null, caPem);
  console.log('[1] Health HTTPS TLS:', health.status, JSON.stringify({
    protocol: health.data.protocol,
    tls: health.data.tls && health.data.tls.tls_enabled,
    real_auth: health.data.real_auth_enabled,
    adapter_mode: health.data.adapter && health.data.adapter.mode,
    real_os_control: health.data.adapter && health.data.adapter.real_os_control
  }));

  const boot = await reqJson(hub + '/api/v1/auth/teacher-session', 'POST', { room_id: process.env.VERIFY_ROOM_ID }, null, caPem);
  console.log('[2] Chặn bootstrap mẫu (kỳ vọng 403):', boot.status, boot.data.error_code || '');

  const login = await reqJson(hub + '/api/v1/auth/login', 'POST', {
    username: process.env.VERIFY_USER,
    password: process.env.VERIFY_PASS,
    room_id: process.env.VERIFY_ROOM_ID
  }, null, caPem);
  console.log('[3] Đăng nhập GV thật (kỳ vọng 200):', login.status, login.data.actor_id || login.data.error);

  const veyon = new VeyonCliAdapter({ dryRun: true });
  const probe = await veyon.probeLocalCli();
  console.log('[4] Kiểm tra Veyon CLI Windows:', JSON.stringify({
    available: probe.available,
    version: probe.version || null,
    version_supported: probe.version_supported
  }));
})().catch((e) => { console.error(e); process.exit(1); });
" --cwd $repoRoot
} finally {
  $plainPw = $null
  Remove-Item Env:VERIFY_PASS -ErrorAction SilentlyContinue
}
