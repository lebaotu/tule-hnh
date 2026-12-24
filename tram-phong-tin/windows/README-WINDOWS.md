# Bộ cài thử Windows 10/11 64-bit (Tách riêng Máy Giáo viên & Máy Học sinh)

> **Cảnh báo an toàn phạm vi M2:**
> - Đây là **bộ cài thử kỹ thuật** để D và Thầy Tú nghiệm thu trên **2 máy Windows thử nghiệm cô lập** (1 máy GV + 1 máy HS).
> - **KHÔNG tự động cài hay chạy trên máy phòng Tin thật của trường** trước khi D nghiệm thu xong M2 và Thầy Tú phê duyệt.
> - Mặc định máy Giáo viên chỉ chạy trên `127.0.0.1` (loopback). Chỉ mở sang địa chỉ LAN nội bộ (`192.168.x.x` / `10.x.x.x` / `172.16–31.x.x`) khi giáo viên chủ động cấu hình và xác nhận đủ 3 điều kiện: **TLS nội bộ + Xác thực GV thật (`scrypt`) + Xác nhận bật LAN**.

## 1. Yêu cầu môi trường Windows 10/11 64-bit

- **Máy Giáo viên (Teacher PC):**
  - Windows 10/11 64-bit, PowerShell 5.1+ hoặc PowerShell 7+
  - Node.js 20 LTS hoặc 22 LTS (64-bit)
  - OpenSSL (có sẵn trong Git for Windows hoặc OpenSSL Win64) để sinh khóa CA & chứng chỉ TLS nội bộ
  - *(Tùy chọn cho điều khiển OS thật)* **Veyon 4.11.x (bản lõi GPLv2 miễn phí từ veyon.io)** — chỉ cài thành phần lõi, **KHÔNG cài/mua 6 add-on thương mại**
- **Máy Học sinh (Student PC):**
  - Windows 10/11 64-bit, Node.js 20/22 LTS (64-bit)
  - *(Tùy chọn cho điều khiển OS thật)* **Veyon Service (bỏ chọn Veyon Master khi cài)** + nạp `teacher_public_key.pem` từ máy GV

## 2. Cài đặt thử nghiệm & Gỡ bỏ sạch

### Máy Giáo viên (chạy PowerShell trong thư mục `tram-phong-tin/windows`)

```powershell
# 1. Cài mặc định an toàn (chỉ loopback 127.0.0.1 + TLS nội bộ + tài khoản GV thật)
.\install-teacher.ps1 -RoomId "ROOM-DEMO-01"

# 2. (Chỉ khi đã sẵn sàng thử 2 máy trên LAN cô lập — bắt buộc xác nhận tường minh)
.\install-teacher.ps1 -RoomId "ROOM-DEMO-01" -EnableLan -BindIp "192.168.50.10" -ConfirmLanOptIn -Adapter "veyon-real"

# Gỡ bỏ sạch (dừng tiến trình, xóa cấu hình/khóa/quy tắc tường lửa thử nghiệm)
.\uninstall-teacher.ps1 -RemoveData
```

### Máy Học sinh (tách biệt hoàn toàn với máy GV)

```powershell
# Cài & ghép máy bằng mã dùng một lần (ENR-...) và chứng chỉ CA nội bộ (ca-cert.pem)
.\install-student.ps1 `
  -RoomId "ROOM-DEMO-01" `
  -DeviceId "M01" `
  -HubUrl "https://192.168.50.10:4780" `
  -EndpointHost "192.168.50.101" `
  -PairingCode "ENR-THAY-MA-1-LAN" `
  -CaCertPath "C:\Temp\ca-cert.pem"

# Gỡ bỏ sạch
.\uninstall-student.ps1 -RemoveData
```

## 3. Tài liệu kiểm định 2 máy Windows cho D

- Quy trình nghiệm thu chi tiết từng bước: [`TEST-2-WINDOWS-PC.md`](./TEST-2-WINDOWS-PC.md)
- Script kiểm tra tự động phía máy GV (kiểm HTTPS TLS, auth thật, cặp khóa/CLI Veyon, phát/thu SB3, fail-safe): [`verify-2pc-windows.ps1`](./verify-2pc-windows.ps1)
- Mẫu cấu hình (100% dữ liệu giả): [`config-templates/`](./config-templates/)
