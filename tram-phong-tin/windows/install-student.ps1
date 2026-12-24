<#
.SYNOPSIS
  Trạm Điều Hành Phòng Tin (M2) — Bộ cài thử cho MÁY HỌC SINH (Windows 10/11 64-bit).
.DESCRIPTION
  - Tách biệt hoàn toàn với máy Giáo viên.
  - Ghép máy 1 lần ngay lúc cài bằng mã dùng một lần (ENR-...) và chứng chỉ CA nội bộ (ca-cert.pem),
    lưu chứng thực thiết bị bền vững trong vault để các lần khởi động lại KHÔNG cần dùng lại mã ghép đã hết hiệu lực.
  - TUYỆT ĐỐI KHÔNG ghi mã ghép thô vào student-config.json hay start-student-agent.cmd.
  - Ghi JSON UTF-8 không BOM (tương thích Windows PowerShell 5.1+).
  - Dễ gỡ bỏ hoàn toàn bằng uninstall-student.ps1.
#>
[CmdletBinding()]
param(
  [string]$InstallDir = "$env:LOCALAPPDATA\TramPhongTin\Student",
  [Parameter(Mandatory = $true)][string]$RoomId,
  [Parameter(Mandatory = $true)][string]$DeviceId,
  [Parameter(Mandatory = $true)][string]$HubUrl,
  [string]$PairingCode = "",
  [string]$EndpointHost = "127.0.0.1",
  [string]$CaCertPath = "",
  [switch]$DeferInitialPair
)

$ErrorActionPreference = "Stop"

function Write-Utf8NoBom([string]$Path, [string]$Content) {
  $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllText($Path, $Content, $utf8NoBom)
}

Write-Host "=== CÀI ĐẶT THỬ NGHIỆM M2 — MÁY HỌC SINH ($DeviceId) ===" -ForegroundColor Cyan

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw "Chưa cài Node.js 20/22 LTS 64-bit."
}
if ($DeviceId -notmatch '^M\d{2}$') {
  throw "DeviceId phải có dạng M01..M40."
}
if ($HubUrl.StartsWith("https://") -and (-not $CaCertPath -or -not (Test-Path $CaCertPath))) {
  throw "Kết nối HTTPS bắt buộc cung cấp -CaCertPath trỏ tới tệp ca-cert.pem xuất từ máy Giáo viên (không tắt kiểm tra chứng chỉ)."
}
if (-not $DeferInitialPair -and [string]::IsNullOrWhiteSpace($PairingCode)) {
  $PairingCode = (Read-Host "Nhập mã ghép máy dùng 1 lần (ENR-...) do Giáo viên cấp").Trim()
  if ([string]::IsNullOrWhiteSpace($PairingCode)) {
    throw "Thiếu mã ghép máy dùng 1 lần (hoặc truyền -DeferInitialPair nếu chưa bật máy Giáo viên)."
  }
}

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$appDir = Join-Path $InstallDir "app"
$vaultDir = Join-Path $InstallDir "vault-$DeviceId"
New-Item -ItemType Directory -Force -Path $appDir, $vaultDir | Out-Null

foreach ($item in @("package.json", "src")) {
  Copy-Item -Path (Join-Path $repoRoot $item) -Destination (Join-Path $appDir $item) -Recurse -Force
}

$copiedCa = $null
if ($CaCertPath -and (Test-Path $CaCertPath)) {
  $copiedCa = Join-Path $InstallDir "ca-cert.pem"
  Copy-Item -Path $CaCertPath -Destination $copiedCa -Force
}

# Ghi student-config.json UTF-8 KHÔNG BOM và TUYỆT ĐỐI KHÔNG chứa mã ghép thô
$cfgPath = Join-Path $InstallDir "student-config.json"
$cfgObj = [ordered]@{
  role = "student-agent"
  room_id = $RoomId
  device_id = $DeviceId
  hub_url = $HubUrl
  endpoint_host = $EndpointHost
  ca_cert_path = $copiedCa
  vault_dir = $vaultDir
}
Write-Utf8NoBom -Path $cfgPath -Content ($cfgObj | ConvertTo-Json -Depth 4)

# Ghép máy 1 lần ngay lúc cài để lưu chứng thực thiết bị vào vaultDir/agent-credentials.json
if (-not $DeferInitialPair) {
  $env:STUDENT_CONFIG = $cfgPath
  $env:ENROLLMENT_CODE = $PairingCode
  Push-Location $appDir
  try {
    & node "src\agent\run-agent.js" --enroll-only
    if ($LASTEXITCODE -ne 0) {
      throw "Ghép máy học sinh $DeviceId thất bại (exit code $LASTEXITCODE). Kiểm tra Hub đang chạy, mã ghép còn hiệu lực và đúng địa chỉ GV phê duyệt."
    }
  } finally {
    Pop-Location
    $PairingCode = $null
    Remove-Item Env:ENROLLMENT_CODE -ErrorAction SilentlyContinue
    Remove-Item Env:STUDENT_CONFIG -ErrorAction SilentlyContinue
  }
}

# Script khởi chạy TUYỆT ĐỐI KHÔNG giữ mã ghép thô; khởi động lại tự nạp chứng thực đã ghép trong vault.
# Chỉ khi cần ghép lại (truyền đối số %1) mới dùng biến tạm ENROLLMENT_CODE trong phiên tiến trình đó.
$startCmd = @"
@echo off
setlocal
set "STUDENT_CONFIG=$cfgPath"
if not "%~1"=="" set "ENROLLMENT_CODE=%~1"
cd /d "$appDir"
node "src\agent\run-agent.js"
endlocal
"@
Write-Utf8NoBom -Path (Join-Path $InstallDir "start-student-agent.cmd") -Content $startCmd

Write-Host "[HOÀN TẤT] Đã cài bản thử Máy Học sinh ($DeviceId) tại $InstallDir" -ForegroundColor Green
Write-Host "Chạy '$InstallDir\start-student-agent.cmd' để chạy / khởi động lại (không cần dùng lại mã ghép cũ)." -ForegroundColor Green
