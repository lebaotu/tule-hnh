# Kịch bản nghiệm thu 2 máy Windows 10/11 64-bit cho D (M2)

> **Mục tiêu:** Để D kiểm định độc lập **TLS nội bộ thuần Node.js trên LAN thật**, **ghép máy dùng 1 lần gắn địa chỉ GV phê duyệt**, **khởi động lại máy HS không dùng lại mã ghép cũ**, **cổng an toàn fail-safe OS**, **phát/thu tệp SB3 nhị phân**, và **gỡ cài đặt sạch** trên **2 máy Windows 10/11 64-bit cô lập** (1 Máy GV + 1 Máy HS) — KHÔNG dùng máy trường khi chưa được phê duyệt.

## 1. Chuẩn bị 2 máy thử nghiệm (IP mẫu giả định)
- **Máy GV (PC-GV):** Windows 10/11 64-bit (PowerShell 5.1+), IP LAN thử nghiệm ví dụ `192.168.50.10`, chỉ cần Node.js 20/22 LTS (**không cần cài OpenSSL**); cài thêm Veyon 4.11.x (lõi GPLv2, không add-on) khi kiểm phần Veyon.
- **Máy HS (PC-HS, gán mã `M01`):** Windows 10/11 64-bit, IP LAN thử nghiệm ví dụ `192.168.50.101`, Node.js 20/22 LTS và *(tùy chọn)* **Veyon Service** (bỏ chọn Veyon Master).
- Nối 2 máy vào cùng switch thử nghiệm cô lập (ngắt Internet để kiểm chứng hoạt động 100% LAN offline).

## 2. Thiết lập cặp khóa RSA Veyon (GPLv2 — khi kiểm phần Veyon)
1. Trên **PC-GV**: mở PowerShell Admin chạy:
   ```powershell
   & "C:\Program Files\Veyon\veyon-cli.exe" authkeys create teacher
   & "C:\Program Files\Veyon\veyon-cli.exe" authkeys export teacher/public C:\Temp\teacher_public_key.pem
   ```
2. Chép `teacher_public_key.pem` sang **PC-HS**, nạp bằng:
   ```powershell
   & "C:\Program Files\Veyon\veyon-cli.exe" authkeys import teacher/public C:\Temp\teacher_public_key.pem
   & "C:\Program Files\Veyon\veyon-cli.exe" config set Authentication/Method 1
   & "C:\Program Files\Veyon\veyon-cli.exe" service restart
   ```

## 3. Các ca kiểm định bắt buộc cho D (9 ca)

| Ca | Thao tác thực hiện trên 2 máy Windows | Tiêu chí đạt (PASS) |
|---|---|---|
| **W01 — Cài GV & Chặn bootstrap** | Cài `install-teacher.ps1 -RoomId ROOM-DEMO-01 -EnableLan -BindIp 192.168.50.10 -ConfirmLanOptIn -Adapter veyon-real`, khởi chạy `start-teacher-hub.cmd`. | Không cần OpenSSL; `teacher-config.json` không BOM; Hub chạy HTTPS TLS 1.2/1.3; `/auth/teacher-session` trả `403`; `/auth/login` trả `200`; mặc định `real_os_failsafe_verified=false` chặn `lock` OS thật với `503 REAL_OS_CONTROL_GATED`. |
| **W02 — Ghép máy HS qua TLS pin & Khởi động lại sạch** | GV sinh mã ghép 1 lần cho `M01` (`endpoint_host=192.168.50.101`). Chép `ca-cert.pem` sang PC-HS. Cài `install-student.ps1` rồi chạy `start-student-agent.cmd`, dừng và khởi động lại `start-student-agent.cmd`. | `start-student-agent.cmd` & `student-config.json` **không chứa mã ghép thô**; PC-HS xác minh CA thành công; **khởi động lại PC-HS kết nối bình thường mà không cần dùng lại mã ghép cũ**; đổi `endpoint_host` trái phép bị chặn `403`. |
| **W03 — Bền vững thu hồi & Ghép lại vô hiệu token cũ** | Thu hồi token/thiết bị `M01`, **khởi động lại Hub**, thử gọi lại bằng token cũ; sau đó ghép lại `M01` bằng mã mới. | Token đã thu hồi vẫn bị từ chối `401` sau restart Hub; sau ghép lại, toàn bộ token cũ bị vô hiệu ngay lập tức; mã ghép của phiên cũ bị từ chối sau `/session/new` hoặc `ket_thuc`. |
| **W04 — Khóa cổng điều khiển OS thật khi chưa xác minh fail-safe OS** | Với cấu hình mặc định (`real_os_failsafe_verified=false`), gửi `lock` / `focus_on` / `screenshare/start` trên `veyon-real`, sau đó gửi `unlock` / `stop_share`. | Lệnh khóa/hạn chế/chia sẻ bị chặn `503 REAL_OS_CONTROL_GATED` (`real_os_control: false`); lệnh giải phóng an toàn (`unlock`/`stop_share`) vẫn hoạt động. |
| **W05 — Chỉ bật Veyon thật sau khi D xác minh fail-safe OS** | Chỉ trong phòng thí nghiệm 2 máy của D: xác minh cơ chế tự giải phóng `ScreenLock`/`InputDevicesLock` khi rút dây mạng trên PC-HS trước khi cấp cờ `-AcknowledgeRealOsFailsafeVerified`. | Ghi nhận rõ kết quả thực tế (đạt/chưa đạt) — tuyệt đối không coi trạng thái nội bộ JS là đã mở khóa màn hình Windows thật. |
| **W06 — Phát & Thu tệp `.sb3` thật (2–5 MB)** | GV phát tệp `.sb3` mẫu qua `/packages/binary`; PC-HS tải về, xác minh SHA-256, rút dây mạng lưu bài cục bộ, cắm lại dây mạng để tự nộp qua `/submissions/binary`. | Biên nhận `durable: true` trên đĩa PC-GV; khởi động lại Hub vẫn tải lại được tệp `.sb3` khớp từng byte SHA-256; gửi tệp vượt giới hạn bị chặn `413`. |
| **W07 — Kiểm tra nhật ký sạch bí mật** | Quét tệp `data\audit.jsonl` trên PC-GV. | **0 mật khẩu, 0 token, 0 mã ghép, 0 private key** xuất hiện trong log (`[REDACTED]`). |
| **W08 — Gỡ cài đặt sạch** | Chạy `uninstall-student.ps1 -RemoveData` trên PC-HS và `uninstall-teacher.ps1 -RemoveData` trên PC-GV (khi tiến trình đang chạy). | Tự dừng tiến trình `node.exe` của bản cài thử, xóa sạch thư mục cài đặt, khóa thử nghiệm và quy tắc tường lửa. |
| **W09 — Kiểm tra PowerShell 5.1 BOM & Working Directory** | Chạy từ thư mục bất kỳ (ví dụ `C:\`) gọi `start-teacher-hub.cmd` và `start-student-agent.cmd`. | Khởi chạy đúng đường dẫn, đọc JSON thành công trên Windows PowerShell 5.1, exit code `0`. |

## 4. Chạy script hỗ trợ kiểm tra nhanh
Trên PC-GV sau khi chạy Hub, D có thể chạy:
```powershell
.\verify-2pc-windows.ps1 -HubUrl "https://192.168.50.10:4780" -RoomId "ROOM-DEMO-01" -TeacherUser "gv-thu-nghiem" -CaCertPath "$env:LOCALAPPDATA\TramPhongTin\Teacher\data\tls\ca-cert.pem"
```
