<#
.SYNOPSIS
  Trạm Điều Hành Phòng Tin (M2) — Bộ cài thử cho MÁY HỌC SINH (Windows 10/11 64-bit).
.DESCRIPTION
  - Tách biệt hoàn toàn với máy Giáo viên.
  - Ghép máy bằng mã dùng một lần (ENR-...) và chứng chỉ CA nội bộ (ca-cert.pem) để xác minh TLS.
  - Dễ gỡ bỏ hoàn toàn bằng uninstall-student.ps1.
#>
[CmdletBinding()]
param(
  [string]$InstallDir = "$env:LOCALAPPDATA\TramPhongTin\Student",
  [Parameter(Mandatory = $true)][string]$RoomId,
  [Parameter(Mandatory = $true)][string]$DeviceId,
  [Parameter(Mandatory = $true)][string]$HubUrl,
  [Parameter(Mandatory = $true)][string]$PairingCode,
  [string]$EndpointHost = "127.0.0.1",
  [string]$CaCertPath = ""
)

$ErrorActionPreference = "Stop"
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
$cfgObj | ConvertTo-Json -Depth 4 | Set-Content -Path $cfgPath -Encoding UTF8

$startCmd = @"
@echo off
set STUDENT_CONFIG=$cfgPath
set ENROLLMENT_CODE=%1
if "%ENROLLMENT_CODE%"=="" set ENROLLMENT_CODE=$PairingCode
cd /d "$appDir"
node src\agent\run-agent.js
"@
Set-Content -Path (Join-Path $InstallDir "start-student-agent.cmd") -Value $startCmd -Encoding ASCII

Write-Host "[HOÀN TẤT] Đã cài bản thử Máy Học sinh ($DeviceId) tại $InstallDir" -ForegroundColor Green
Write-Host "Chạy '$InstallDir\start-student-agent.cmd' để ghép nối tới $HubUrl (mã ghép dùng 1 lần)." -ForegroundColor Green
