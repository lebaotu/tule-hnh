# Kịch bản nghiệm thu 2 máy Windows 10/11 64-bit cho D (M2)

> **Mục tiêu:** Để D kiểm định độc lập **điều khiển Veyon Core GPLv2 thật**, **TLS nội bộ trên LAN thật**, **ghép máy dùng 1 lần**, **phát/thu tệp SB3 nhị phân**, **fail-safe khi rút dây mạng**, và **gỡ cài đặt sạch** trên **2 máy Windows 10/11 64-bit cô lập** (1 Máy GV + 1 Máy HS) — KHÔNG dùng máy trường khi chưa được phê duyệt.

## 1. Chuẩn bị 2 máy thử nghiệm (IP mẫu giả định)
- **Máy GV (PC-GV):** Windows 10/11 64-bit, IP LAN thử nghiệm ví dụ `192.168.50.10`, đã cài Node.js 20/22 LTS, OpenSSL, Veyon 4.11.x (lõi GPLv2, không add-on).
- **Máy HS (PC-HS, gán mã `M01`):** Windows 10/11 64-bit, IP LAN thử nghiệm ví dụ `192.168.50.101`, đã cài Node.js 20/22 LTS và **Veyon Service** (bỏ chọn Veyon Master).
- Nối 2 máy vào cùng switch thử nghiệm cô lập (ngắt Internet để kiểm chứng hoạt động 100% LAN offline).

## 2. Thiết lập cặp khóa RSA Veyon (GPLv2)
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

## 3. Các ca kiểm định bắt buộc cho D (8 ca)

| Ca | Thao tác thực hiện trên 2 máy Windows | Tiêu chí đạt (PASS) |
|---|---|---|
| **W01 — Cài GV & Chặn bootstrap** | Cài `install-teacher.ps1 -RoomId ROOM-DEMO-01 -EnableLan -BindIp 192.168.50.10 -ConfirmLanOptIn -Adapter veyon-real`, khởi chạy `start-teacher-hub.cmd`. | Hub chạy HTTPS TLS 1.2/1.3; `POST /api/v1/auth/teacher-session` trả `403`; `POST /api/v1/auth/login` đăng nhập thành công bằng mật khẩu thật; sai mật khẩu 5 lần bị khóa tạm `429`. |
| **W02 — Ghép máy HS qua TLS pin** | GV sinh mã ghép 1 lần cho `M01` (`endpoint_host=192.168.50.101`). Chép `ca-cert.pem` sang PC-HS. Cài `install-student.ps1` và chạy `start-student-agent.cmd`. | PC-HS xác minh chứng chỉ CA thành công (nếu thiếu/sai `ca-cert.pem` phải từ chối kết nối TLS); tái sử dụng mã ghép bị từ chối `401`. |
| **W03 — Khóa/Mở khóa Veyon thật** | Từ GV gửi `POST /commands` `lock` tới `M01`, sau đó `unlock`. | Màn hình PC-HS khóa thật qua `veyon-wcli.exe` (`real_os_control: true`), `reported_state` ACK khớp; `unlock` mở lại cả `ScreenLock` & `InputDevicesLock`. |
| **W04 — Hỗ trợ minh bạch & Chiếu GV** | GV bật `screenshare/start` (`support_view_timed` và `broadcast_teacher`), sau đó bấm `screenshare/stop`. | PC-HS hiện thông báo minh bạch (`TextMessage` + cờ trạng thái); bấm dừng chia sẻ lập tức tắt `FullScreenDemo`/`WindowDemo`. |
| **W05 — Fail-safe rút dây mạng / kết thúc tiết / thu hồi** | Đang khóa + chia sẻ `M01`, thử lần lượt: (a) rút dây mạng PC-HS; (b) chuyển `ket_thuc`; (c) thu hồi quyền `M01`. | (a) Sau timeout, agent tự mở khóa cục bộ & watchdog Hub mở khóa; (b) `ket_thuc` mở khóa + dừng chia sẻ + chặn lệnh `lock` mới (`409`); (c) `revoke` đóng SSE, chặn lệnh mới (`403`), adapter không bị gọi lại. |
| **W06 — Phát & Thu tệp `.sb3` thật (2–5 MB)** | GV phát tệp `.sb3` mẫu qua `/packages/binary`; PC-HS tải về, xác minh SHA-256, rút dây mạng lưu bài cục bộ, cắm lại dây mạng để tự nộp qua `/submissions/binary`. | Biên nhận `durable: true` trên đĩa PC-GV; khởi động lại Hub vẫn tải lại được tệp `.sb3` khớp từng byte SHA-256; gửi tệp vượt giới hạn bị chặn `413`. |
| **W07 — Kiểm tra nhật ký sạch bí mật** | Quét tệp `data\audit.jsonl` trên PC-GV. | **0 mật khẩu, 0 token, 0 mã ghép, 0 private key** xuất hiện trong log (`[REDACTED]`). |
| **W08 — Gỡ cài đặt sạch** | Chạy `uninstall-student.ps1 -RemoveData` trên PC-HS và `uninstall-teacher.ps1 -RemoveData` trên PC-GV. | Xóa sạch thư mục cài đặt, khóa thử nghiệm và quy tắc tường lửa; không để lại tiến trình chạy ngầm. |

## 4. Chạy script hỗ trợ kiểm tra nhanh
Trên PC-GV sau khi chạy Hub và ghép PC-HS (`M01`), D có thể chạy:
```powershell
.\verify-2pc-windows.ps1 -HubUrl "https://192.168.50.10:4780" -RoomId "ROOM-DEMO-01" -TeacherUser "gv-thu-nghiem" -CaCertPath "$env:LOCALAPPDATA\TramPhongTin\Teacher\data\tls\ca-cert.pem"
```
