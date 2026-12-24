<#
.SYNOPSIS
  Gỡ bỏ sạch bản cài thử MÁY GIÁO VIÊN (Windows 10/11 64-bit).
#>
[CmdletBinding()]
param(
  [string]$InstallDir = "$env:LOCALAPPDATA\TramPhongTin\Teacher",
  [switch]$RemoveData
)

$ErrorActionPreference = "Stop"
Write-Host "=== GỠ BỎ BẢN CÀI THỬ — MÁY GIÁO VIÊN ===" -ForegroundColor Cyan

# Xóa quy tắc tường lửa thử nghiệm nếu có (bỏ qua nếu không đủ quyền admin)
try {
  Get-NetFirewallRule -DisplayName "TramPhongTin-LAN-Hub" -ErrorAction SilentlyContinue | Remove-NetFirewallRule -ErrorAction SilentlyContinue
  Write-Host "[OK] Đã xóa quy tắc tường lửa TramPhongTin-LAN-Hub (nếu tồn tại)."
} catch {
  Write-Host "[THÔNG TIN] Không cần/không có quyền xóa quy tắc tường lửa hệ thống."
}

if (Test-Path $InstallDir) {
  if ($RemoveData) {
    Remove-Item -Path $InstallDir -Recurse -Force
    Write-Host "[OK] Đã xóa toàn bộ thư mục cài đặt và dữ liệu thử nghiệm: $InstallDir" -ForegroundColor Green
  } else {
    foreach ($sub in @("app", "start-teacher-hub.cmd", "teacher-config.json")) {
      $p = Join-Path $InstallDir $sub
      if (Test-Path $p) { Remove-Item -Path $p -Recurse -Force }
    }
    Write-Host "[OK] Đã gỡ ứng dụng (giữ lại thư mục data/ để sao lưu; truyền -RemoveData để xóa sạch)." -ForegroundColor Green
  }
} else {
  Write-Host "[THÔNG TIN] Không tìm thấy thư mục $InstallDir."
}
