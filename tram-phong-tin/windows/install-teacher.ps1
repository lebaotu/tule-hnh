<#
.SYNOPSIS
  Trạm Điều Hành Phòng Tin (M2) — Bộ cài thử cho MÁY GIÁO VIÊN (Windows 10/11 64-bit).
.DESCRIPTION
  - Mặc định bind 127.0.0.1 (loopback). Chỉ bật LAN RFC1918 khi có đủ: -EnableLan -BindIp <RFC1918> -ConfirmLanOptIn.
  - Bắt buộc bật TLS nội bộ (sinh thuần bằng Node.js node:crypto, KHÔNG cần cài OpenSSL) + xác thực GV thật (scrypt).
  - Giữ tắt điều khiển OS thật (real_os_failsafe_verified=false) cho đến khi D xác minh tự mở khóa fail-safe ở mức OS trên Windows.
  - Tương thích Windows PowerShell 5.1+ (ghi JSON UTF-8 không BOM, dùng Push-Location đặt thư mục làm việc chuẩn).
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
  [switch]$ConfirmLanOptIn,
  [string[]]$AllowedLanCidrs = @(),
  [switch]$AcknowledgeRealOsFailsafeVerified
)

$ErrorActionPreference = "Stop"

function Write-Utf8NoBom([string]$Path, [string]$Content) {
  $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllText($Path, $Content, $utf8NoBom)
}

function Test-StrictPrivateRfc1918([string]$ip) {
  $parts = $ip.Split(".")
  if ($parts.Length -ne 4) { return $false }
  $nums = @()
  foreach ($p in $parts) {
    if ($p -notmatch '^(0|[1-9]\d{0,2})$') { return $false }
    $n = [int]$p
    if ($n -lt 0 -or $n -gt 255) { return $false }
    $nums += $n
  }
  $inRfc1918 = ($nums[0] -eq 10) -or ($nums[0] -eq 172 -and $nums[1] -ge 16 -and $nums[1] -le 31) -or ($nums[0] -eq 192 -and $nums[1] -eq 168)
  if (-not $inRfc1918) { return $false }
  if ($nums[3] -eq 0 -or $nums[3] -eq 255) { return $false }
  return $true
}

Write-Host "=== CÀI ĐẶT THỬ NGHIỆM M2 — MÁY GIÁO VIÊN (WINDOWS 10/11 64-BIT) ===" -ForegroundColor Cyan

# 1. Kiểm tra Node.js 20+ (không cần cài OpenSSL vì TLS sinh thuần bằng Node.js node:crypto)
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
  throw "Chưa cài Node.js 20/22 LTS 64-bit. Vui lòng cài Node.js trước khi chạy bộ cài thử."
}
$nodeVer = (& node -v).Trim()
Write-Host "[OK] Phát hiện Node.js $nodeVer (TLS nội bộ sinh thuần bằng Node.js, không phụ thuộc OpenSSL)"

# 2. Kiểm tra ranh giới mạng an toàn (loopback mặc định, không mở WAN)
$resolvedBind = "127.0.0.1"
$lanConfirmed = $false
$effectiveCidrs = $null
if ($EnableLan) {
  if (-not $ConfirmLanOptIn) {
    throw "Từ chối bật LAN: cần truyền thêm cờ -ConfirmLanOptIn để xác nhận giáo viên chủ động mở cổng trong mạng LAN nội bộ."
  }
  if (-not (Test-StrictPrivateRfc1918 $BindIp)) {
    throw "Từ chối địa chỉ '$BindIp': chỉ cho phép IPv4 LAN nội bộ RFC1918 hợp lệ (10.x / 172.16-31.x / 192.168.x, không .0/.255, không WAN/0.0.0.0)."
  }
  $resolvedBind = $BindIp
  $lanConfirmed = $true
  if ($AllowedLanCidrs.Count -gt 0) {
    $effectiveCidrs = $AllowedLanCidrs
  } else {
    $oct = $BindIp.Split(".")
    $effectiveCidrs = @("$($oct[0]).$($oct[1]).$($oct[2]).0/24")
  }
  Write-Host "[LAN OPT-IN] Đã xác nhận bật LAN nội bộ tại https://${resolvedBind}:${Port} (phạm vi CIDR: $($effectiveCidrs -join ', '))." -ForegroundColor Yellow
} else {
  Write-Host "[MẶC ĐỊNH AN TOÀN] Bind loopback https://127.0.0.1:${Port}"
}

# 3. Cổng an toàn fail-safe OS: giữ tắt điều khiển OS thật khi chưa xác minh trên Windows
$realOsFailsafeVerified = $false
if ($Adapter -eq "veyon-real") {
  if (-not $AcknowledgeRealOsFailsafeVerified) {
    Write-Host "[AN TOÀN FAIL-SAFE] Đang giữ real_os_failsafe_verified=false: các lệnh khóa/hạn chế/chia sẻ OS thật sẽ bị chặn (503 REAL_OS_CONTROL_GATED) cho đến khi D xác minh cơ chế tự mở khóa OS trên Windows." -ForegroundColor Yellow
  } else {
    $realOsFailsafeVerified = $true
  }
}

# 4. Kiểm tra Veyon Core GPLv2 nếu chọn adapter veyon-*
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

# 5. Nhập mật khẩu giáo viên thật (không lưu plaintext vào file cấu hình)
$secPw = Read-Host "Nhập mật khẩu tài khoản giáo viên '$TeacherUser' (>= 8 ký tự)" -AsSecureString
$bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPw)
$plainPw = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
[System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
if ($plainPw.Length -lt 8) {
  throw "Mật khẩu phải dài tối thiểu 8 ký tự."
}

# 6. Sao chép mã nguồn vào thư mục cài cô lập
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$appDir = Join-Path $InstallDir "app"
$dataDir = Join-Path $InstallDir "data"
New-Item -ItemType Directory -Force -Path $appDir, $dataDir | Out-Null

foreach ($item in @("package.json", "src", "contracts")) {
  Copy-Item -Path (Join-Path $repoRoot $item) -Destination (Join-Path $appDir $item) -Recurse -Force
}

# 7. Ghi tệp cấu hình giáo viên UTF-8 KHÔNG BOM (tương thích PowerShell 5.1 + Node JSON.parse)
$cfgPath = Join-Path $InstallDir "teacher-config.json"
$cfgObj = [ordered]@{
  role = "teacher-hub"
  room_id = $RoomId
  bind_host = $resolvedBind
  allowed_lan_cidrs = $effectiveCidrs
  port = $Port
  tls_enabled = $true
  real_auth_enabled = $true
  lan_opt_in_confirmed = $lanConfirmed
  real_os_failsafe_verified = $realOsFailsafeVerified
  control_adapter = $Adapter
  veyon_binary = $veyonBin
  data_dir = $dataDir
  dataset_kind = "synthetic"
}
$cfgJson = $cfgObj | ConvertTo-Json -Depth 4
Write-Utf8NoBom -Path $cfgPath -Content $cfgJson

# 8. Khởi tạo tài khoản scrypt + cặp khóa TLS nội bộ bằng script chuẩn (đặt đúng thư mục làm việc bằng Push-Location)
$env:TEACHER_CONFIG = $cfgPath
$env:INIT_TEACHER_USER = $TeacherUser
$env:INIT_TEACHER_PASSWORD = $plainPw
Push-Location $appDir
try {
  & node "src\server\init-teacher.js"
  if ($LASTEXITCODE -ne 0) {
    throw "Khởi tạo tài khoản GV / khóa TLS thất bại (exit code $LASTEXITCODE)."
  }
} finally {
  Pop-Location
  $plainPw = $null
  Remove-Item Env:INIT_TEACHER_PASSWORD -ErrorAction SilentlyContinue
  Remove-Item Env:INIT_TEACHER_USER -ErrorAction SilentlyContinue
  Remove-Item Env:TEACHER_CONFIG -ErrorAction SilentlyContinue
}

# 9. Tạo script khởi chạy chuẩn (chuyển đúng thư mục làm việc trước khi gọi node)
$startCmd = @"
@echo off
setlocal
set "TEACHER_CONFIG=$cfgPath"
cd /d "$appDir"
node "src\server\index.js"
endlocal
"@
Write-Utf8NoBom -Path (Join-Path $InstallDir "start-teacher-hub.cmd") -Content $startCmd

if ($lanConfirmed) {
  Write-Host "[LƯU Ý TƯỜNG LỬA] Khi chạy trên mạng LAN cô lập, chỉ mở cổng TCP $Port cho hồ sơ mạng Private (LocalSubnet):" -ForegroundColor Yellow
  Write-Host "  New-NetFirewallRule -DisplayName 'TramPhongTin-LAN-Hub' -Direction Inbound -Protocol TCP -LocalPort $Port -Profile Private -RemoteAddress LocalSubnet -Action Allow"
}

Write-Host "`n[HOÀN TẤT] Chạy '$InstallDir\start-teacher-hub.cmd' để khởi động Trạm Giáo viên." -ForegroundColor Green
Write-Host "Chứng chỉ CA để chép sang máy HS ghép nối: $dataDir\tls\ca-cert.pem" -ForegroundColor Green
