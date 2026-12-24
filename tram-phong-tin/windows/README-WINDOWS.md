# Bộ cài thử Windows 10/11 64-bit (Tách riêng Máy Giáo viên & Máy Học sinh)

> **Cảnh báo an toàn phạm vi M2:**
> - Đây là **bộ cài thử kỹ thuật** để D và Thầy Tú nghiệm thu trên **2 máy Windows thử nghiệm cô lập** (1 máy GV + 1 máy HS).
> - **KHÔNG tự động cài hay chạy trên máy phòng Tin thật của trường** trước khi D nghiệm thu xong M2 và Thầy Tú phê duyệt.
> - Mặc định máy Giáo viên chỉ chạy trên `127.0.0.1` (loopback). Chỉ mở sang địa chỉ LAN nội bộ (`192.168.x.x` / `10.x.x.x` / `172.16–31.x.x`) khi giáo viên chủ động cấu hình và xác nhận đủ 4 điều kiện: **IP RFC1918 hợp lệ + TLS nội bộ + Xác thực GV thật (`scrypt`) + Xác nhận bật LAN**.
> - **Cổng an toàn fail-safe OS:** Mặc định `real_os_failsafe_verified = false` — mọi lệnh khóa/hạn chế/tắt máy/chia sẻ OS thật bị chặn (`503 REAL_OS_CONTROL_GATED`) cho đến khi D xác minh cơ chế tự mở khóa fail-safe ở mức hệ điều hành trên Windows thật.

## 1. Yêu cầu môi trường Windows 10/11 64-bit

- **Máy Giáo viên (Teacher PC):**
  - Windows 10/11 64-bit, Windows PowerShell 5.1+ hoặc PowerShell 7+
  - Node.js 20 LTS hoặc 22 LTS (64-bit) — **KHÔNG cần cài OpenSSL** (Room CA & chứng chỉ TLS nội bộ ECDSA P-256 được sinh thuần bằng `node:crypto`)
  - *(Tùy chọn cho kiểm thử Veyon)* **Veyon 4.11.x (bản lõi GPLv2 miễn phí từ veyon.io)** — chỉ cài thành phần lõi, **KHÔNG cài/mua 6 add-on thương mại**
- **Máy Học sinh (Student PC):**
  - Windows 10/11 64-bit, Node.js 20/22 LTS (64-bit)
  - *(Tùy chọn cho kiểm thử Veyon)* **Veyon Service (bỏ chọn Veyon Master khi cài)** + nạp `teacher_public_key.pem` từ máy GV

## 2. Cài đặt thử nghiệm & Gỡ bỏ sạch

### Máy Giáo viên (chạy PowerShell trong thư mục `tram-phong-tin/windows`)

```powershell
# 1. Cài mặc định an toàn (loopback 127.0.0.1 + TLS thuần Node.js + tài khoản GV thật + mock adapter)
.\install-teacher.ps1 -RoomId "ROOM-DEMO-01"

# 2. (Thử nghiệm 2 máy trên LAN cô lập — mặc định vẫn giữ cổng an toàn real_os_failsafe_verified=false)
.\install-teacher.ps1 -RoomId "ROOM-DEMO-01" -EnableLan -BindIp "192.168.50.10" -ConfirmLanOptIn -Adapter "veyon-dryrun"

# Gỡ bỏ sạch (dừng tiến trình đang chạy, xóa cấu hình/khóa/quy tắc tường lửa thử nghiệm)
.\uninstall-teacher.ps1 -RemoveData
```

### Máy Học sinh (tách biệt hoàn toàn với máy GV)

```powershell
# Cài & ghép máy 1 lần bằng mã dùng một lần (ENR-...) và chứng chỉ CA nội bộ (ca-cert.pem).
# Lưu ý: Mã ghép được tiêu thụ ngay lúc cài (--enroll-only) và TUYỆT ĐỐI KHÔNG lưu vào student-config.json hay start-student-agent.cmd.
# Các lần khởi động lại sau chỉ cần chạy start-student-agent.cmd (tự dùng chứng thực đã lưu trong vault).
.\install-student.ps1 `
  -RoomId "ROOM-DEMO-01" `
  -DeviceId "M01" `
  -HubUrl "https://192.168.50.10:4780" `
  -EndpointHost "192.168.50.101" `
  -PairingCode "ENR-THAY-MA-1-LAN" `
  -CaCertPath "C:\Temp\ca-cert.pem"

# Gỡ bỏ sạch (dừng tiến trình đang chạy và xóa sạch)
.\uninstall-student.ps1 -RemoveData
```

## 3. Tài liệu kiểm định 2 máy Windows cho D

- Quy trình nghiệm thu chi tiết từng bước: [`TEST-2-WINDOWS-PC.md`](./TEST-2-WINDOWS-PC.md)
- Script kiểm tra tự động phía máy GV: [`verify-2pc-windows.ps1`](./verify-2pc-windows.ps1)
- Mẫu cấu hình (100% dữ liệu giả, UTF-8 không BOM): [`config-templates/`](./config-templates/)
