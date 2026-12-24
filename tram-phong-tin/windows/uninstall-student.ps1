<#
.SYNOPSIS
  Gỡ bỏ sạch bản cài thử MÁY HỌC SINH (Windows 10/11 64-bit).
#>
[CmdletBinding()]
param(
  [string]$InstallDir = "$env:LOCALAPPDATA\TramPhongTin\Student",
  [switch]$RemoveData
)

$ErrorActionPreference = "Stop"
Write-Host "=== GỠ BỎ BẢN CÀI THỬ — MÁY HỌC SINH ===" -ForegroundColor Cyan

# Dừng tiến trình Student Agent thuộc thư mục cài thử này trước khi xóa tệp
try {
  $procs = Get-CimInstance Win32_Process -Filter "Name='node.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.CommandLine -and $_.CommandLine.IndexOf($InstallDir, [System.StringComparison]::OrdinalIgnoreCase) -ge 0 }
  foreach ($p in $procs) {
    Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
    Write-Host "[OK] Đã dừng tiến trình Student Agent thử nghiệm (PID $($p.ProcessId))."
  }
} catch {
  Write-Host "[THÔNG TIN] Không phát hiện tiến trình Student Agent đang chạy."
}

if (Test-Path $InstallDir) {
  if ($RemoveData) {
    Remove-Item -Path $InstallDir -Recurse -Force
    Write-Host "[OK] Đã xóa sạch toàn bộ thư mục cài đặt và vault học sinh: $InstallDir" -ForegroundColor Green
  } else {
    foreach ($sub in @("app", "start-student-agent.cmd", "student-config.json", "ca-cert.pem")) {
      $p = Join-Path $InstallDir $sub
      if (Test-Path $p) { Remove-Item -Path $p -Recurse -Force }
    }
    Write-Host "[OK] Đã gỡ Student Agent (giữ lại thư mục vault bài làm cục bộ; truyền -RemoveData để xóa sạch)." -ForegroundColor Green
  }
} else {
  Write-Host "[THÔNG TIN] Không tìm thấy thư mục $InstallDir."
}
