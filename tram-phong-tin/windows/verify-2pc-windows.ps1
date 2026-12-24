<#
.SYNOPSIS
  Script hỗ trợ D kiểm chứng nhanh trên máy Giáo viên Windows 10/11 64-bit (M2).
.DESCRIPTION
  Kiểm tra:
  1. Health HTTPS TLS + trạng thái cổng an toàn fail-safe OS (không coi mô phỏng/dry-run là thật).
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

Push-Location $repoRoot
try {
  & node "scripts\verify-hub.js"
  if ($LASTEXITCODE -ne 0) {
    throw "Kiểm chứng Hub thất bại (exit code $LASTEXITCODE)."
  }
} finally {
  Pop-Location
  $plainPw = $null
  Remove-Item Env:VERIFY_PASS -ErrorAction SilentlyContinue
  Remove-Item Env:VERIFY_USER -ErrorAction SilentlyContinue
  Remove-Item Env:VERIFY_HUB_URL -ErrorAction SilentlyContinue
  Remove-Item Env:VERIFY_ROOM_ID -ErrorAction SilentlyContinue
  Remove-Item Env:VERIFY_CA -ErrorAction SilentlyContinue
}
