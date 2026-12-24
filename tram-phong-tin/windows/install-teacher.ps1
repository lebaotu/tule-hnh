<#
.SYNOPSIS
  Trạm Điều Hành Phòng Tin (M2) — Bộ cài thử cho MÁY GIÁO VIÊN (Windows 10/11 64-bit).
.DESCRIPTION
  - Mặc định bind 127.0.0.1 (loopback). Chỉ bật LAN RFC1918 khi có đủ: -EnableLan -BindIp <RFC1918> -ConfirmLanOptIn.
  - Bắt buộc bật TLS nội bộ + xác thực giáo viên thật (mật khẩu nhập trực tiếp, lưu băm scrypt, không lưu plaintext).
  - KHÔNG tự chạy trên máy trường; dễ dàng gỡ sạch bằng uninstall-teacher.ps1.
#>
[CmdletBinding()]
param(
  [string]$InstallDir = "$env:LOCALAPPDATA\TramPhongTin\Teacher",
  [string]$RoomId = "ROOM-DEMO-01",
  [int]$Port = 4780,
  [ValidateSet("mock", "veyon-dryrun", "veyon-real")]
  [string]$Adapter = "mock",
  [string]$TeacherUser = "gv-thu-nghiem",
  [switch]$EnableLan,
  [string]$BindIp = "127.0.0.1",
  [switch]$ConfirmLanOptIn
)

$ErrorActionPreference = "Stop"

function Test-PrivateRfc1918([string]$ip) {
  return $ip -match '^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)\d{1,3}(\.\d{1,3}){1,2}$'
}

Write-Host "=== CÀI ĐẶT THỬ NGHIỆM M2 — MÁY GIÁO VIÊN (WINDOWS 10/11 64-BIT) ===" -ForegroundColor Cyan

# 1. Kiểm tra Node.js 20+
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
  throw "Chưa cài Node.js 20/22 LTS 64-bit. Vui lòng cài Node.js trước khi chạy bộ cài thử."
}
$nodeVer = (& node -v).Trim()
Write-Host "[OK] Phát hiện Node.js $nodeVer"

# 2. Kiểm tra ranh giới mạng an toàn (loopback mặc định, không mở WAN)
$resolvedBind = "127.0.0.1"
$lanConfirmed = $false
if ($EnableLan) {
  if (-not $ConfirmLanOptIn) {
    throw "Từ chối bật LAN: cần truyền thêm cờ -ConfirmLanOptIn để xác nhận giáo viên chủ động mở cổng trong mạng LAN nội bộ."
  }
  if (-not (Test-PrivateRfc1918 $BindIp)) {
    throw "Từ chối địa chỉ '$BindIp': chỉ cho phép IP LAN nội bộ RFC1918 (10.x / 172.16-31.x / 192.168.x), tuyệt đối không mở ra WAN/0.0.0.0."
  }
  $resolvedBind = $BindIp
  $lanConfirmed = $true
  Write-Host "[LAN OPT-IN] Đã xác nhận bật LAN nội bộ tại https://${resolvedBind}:${Port} (chỉ dùng với TLS + Auth thật)." -ForegroundColor Yellow
} else {
  Write-Host "[MẶC ĐỊNH AN TOÀN] Bind loopback https://127.0.0.1:${Port}"
}

# 3. Kiểm tra Veyon Core GPLv2 nếu chọn adapter veyon-real
$veyonBin = $null
if ($Adapter -eq "veyon-real" -or $Adapter -eq "veyon-dryrun") {
  $candidates = @(
    "C:\Program Files\Veyon\veyon-wcli.exe",
    "C:\Program Files\Veyon\veyon-cli.exe"
  )
  foreach ($c in $candidates) {
    if (Test-Path $c) { $veyonBin = $c; break }
  }
  if ($Adapter -eq "veyon-real" -and -not $veyonBin) {
    throw "Đã chọn -Adapter veyon-real nhưng không tìm thấy veyon-wcli.exe tại C:\Program Files\Veyon\. Hãy cài lõi mở Veyon GPLv2 trước."
  }
  if ($veyonBin) {
    $vVer = (& $veyonBin --version 2>&1)
    Write-Host "[OK] Phát hiện Veyon CLI: $veyonBin ($vVer)"
  }
}

# 4. Nhập mật khẩu giáo viên thật (không lưu plaintext vào file cấu hình)
$secPw = Read-Host "Nhập mật khẩu tài khoản giáo viên '$TeacherUser' (>= 8 ký tự)" -AsSecureString
$bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPw)
$plainPw = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
[System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
if ($plainPw.Length -lt 8) {
  throw "Mật khẩu phải dài tối thiểu 8 ký tự."
}

# 5. Sao chép mã nguồn vào thư mục cài cô lập
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$appDir = Join-Path $InstallDir "app"
$dataDir = Join-Path $InstallDir "data"
New-Item -ItemType Directory -Force -Path $appDir, $dataDir | Out-Null

foreach ($item in @("package.json", "src", "contracts")) {
  Copy-Item -Path (Join-Path $repoRoot $item) -Destination (Join-Path $appDir $item) -Recurse -Force
}

# 6. Ghi tệp cấu hình giáo viên (KHÔNG chứa mật khẩu)
$cfgPath = Join-Path $InstallDir "teacher-config.json"
$cfgObj = [ordered]@{
  role = "teacher-hub"
  room_id = $RoomId
  bind_host = $resolvedBind
  port = $Port
  tls_enabled = $true
  real_auth_enabled = $true
  lan_opt_in_confirmed = $lanConfirmed
  control_adapter = $Adapter
  veyon_binary = $veyonBin
  data_dir = $dataDir
  dataset_kind = "synthetic"
}
$cfgObj | ConvertTo-Json -Depth 4 | Set-Content -Path $cfgPath -Encoding UTF8

# 7. Khởi tạo tài khoản scrypt + cặp khóa TLS nội bộ ngay lúc cài
$env:TEACHER_CONFIG = $cfgPath
$env:INIT_TEACHER_USER = $TeacherUser
$env:INIT_TEACHER_PASSWORD = $plainPw
& node -e "
const path = require('node:path');
const fs = require('node:fs');
const { ensureInternalTlsMaterial } = require('./src/common/tls');
const { AuthManager } = require('./src/server/auth');
const cfg = JSON.parse(fs.readFileSync(process.env.TEACHER_CONFIG, 'utf8'));
const tls = ensureInternalTlsMaterial({
  tlsDir: path.join(cfg.data_dir, 'tls'),
  roomId: cfg.room_id,
  lanIps: cfg.bind_host !== '127.0.0.1' ? [cfg.bind_host] : []
});
const auth = new AuthManager({ storageDir: path.join(cfg.data_dir, 'hub-data') });
auth.upsertUser({
  username: process.env.INIT_TEACHER_USER,
  password: process.env.INIT_TEACHER_PASSWORD,
  role: 'admin',
  allowedRooms: [cfg.room_id]
});
console.log('[OK] Khởi tạo tài khoản scrypt và TLS nội bộ thành công.');
console.log('[OK] CA Certificate: ' + tls.caCertPath);
console.log('[OK] CA SHA-256 Pin: ' + tls.caInfo.fingerprint_sha256);
" --cwd $appDir
$plainPw = $null
Remove-Item Env:INIT_TEACHER_PASSWORD -ErrorAction SilentlyContinue

# 8. Tạo script khởi chạy & gỡ bỏ thuận tiện
$startCmd = @"
@echo off
set TEACHER_CONFIG=$cfgPath
cd /d "$appDir"
node src\server\index.js
"@
Set-Content -Path (Join-Path $InstallDir "start-teacher-hub.cmd") -Value $startCmd -Encoding ASCII

if ($lanConfirmed) {
  Write-Host "[LƯU Ý TƯỜNG LỬA] Khi chạy trên mạng LAN cô lập, chỉ mở cổng TCP $Port cho hồ sơ mạng Private (LocalSubnet):" -ForegroundColor Yellow
  Write-Host "  New-NetFirewallRule -DisplayName 'TramPhongTin-LAN-Hub' -Direction Inbound -Protocol TCP -LocalPort $Port -Profile Private -RemoteAddress LocalSubnet -Action Allow"
}

Write-Host "`n[HOÀN TẤT] Chạy '$InstallDir\start-teacher-hub.cmd' để khởi động Trạm Giáo viên." -ForegroundColor Green
Write-Host "Chứng chỉ CA để chép sang máy HS ghép nối: $dataDir\tls\ca-cert.pem" -ForegroundColor Green
