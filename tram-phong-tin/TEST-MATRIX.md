# TEST-MATRIX — Ma trận kiểm thử & Bằng chứng M0/M1

> **Môi trường kiểm chứng:** Linux Ubuntu 24.04 VM cô lập (`Linux 6.18.65 x64`, 4 vCPU, Node.js `v22.23.5`), mạng loopback `127.0.0.1`, dữ liệu mẫu (`synthetic`).
> **Tái chạy tự động:** `cd tram-phong-tin && npm test && npm run loadtest && npm run probe:veyon`.

---

## 1. Ma trận kiểm thử tự động hồi quy (`tests/core.test.js` — 12/12 PASS)

| Mã TC | Nhóm chức năng / Bảo mật | Phạm vi thực tế | Kết quả | Thời gian |
|---|---|---|---|---:|
| **TC01** | Đăng ký máy dùng mã 1 lần (`enrollment_code`) & từ chối tái sử dụng / sai `device_id` | API thật trên `127.0.0.1` | **PASS** | ~20 ms |
| **TC02** | Định tuyến chính xác: 1 máy (`M01`), nhóm (`Tổ 1`), toàn phòng — không ảnh hưởng `M02`/`M09` ngoài phạm vi | `LanHubServer` + 3 `StudentAgent` | **PASS** | ~45 ms |
| **TC03** | Phân phối gói học liệu SB3/JSON có SHA-256 + xác minh & lưu cục bộ phía agent + từ chối checksum hỏng (`400`) | End-to-end TCP/SSE + đĩa cục bộ | **PASS** | ~65 ms |
| **TC04 & TC05** | Lưu bài cục bộ khi mất mạng LAN → reconnect tự nộp có `receipt_id` & SHA-256 → gửi lại trùng `client_submission_id` trả `deduplicated: true`, không nhân bản | `StudentAgent` cắt mạng giả lập + đĩa cục bộ | **PASS** | ~80 ms |
| **TC06** | Từ chối ngoài quyền: HS gọi lệnh GV (`403`), GV phòng 1 đọc phòng 2 (`403`), `M01` giả mạo `M02` (`403`), token đã thu hồi (`401`), chặn bind `0.0.0.0` | RBAC + Scope + Revoke + Host guard | **PASS** | ~25 ms |
| **TC07** | Khóa hàng loạt & tắt máy yêu cầu xác nhận 2 bước (`428` nếu thiếu → `confirmation_token` dùng 1 lần → replay bị chặn) | 2-step confirmation gate | **PASS** | ~50 ms |
| **TC08** | Mở khóa fail-safe tự động khi kết thúc tiết (`stage = ket_thuc`) VÀ khi mất kết nối mạng LAN (timeout cục bộ) | Hub session end + Agent local fail-safe | **PASS** | 1198 ms |
| **TC09** | Chia sẻ màn hình gắn cờ thông báo `MINH BẠCH` tới máy nhận và xóa tức thì khi bấm Dừng chia sẻ | SSE real-time banner | **PASS** | 91 ms |
| **TC10** | Quét tự động toàn bộ tệp nhật ký kiểm toán (`audit.jsonl`): **0 bí mật/token/mật khẩu/mã đăng ký** lọt ra, xác nhận có `[REDACTED]` | Quét tệp JSONL thật trên đĩa | **PASS** | 1.2 ms |
| **TC11** | `MockControlAdapter` luôn trả `mode: "MÔ PHỎNG"`, `simulated: true`; `VeyonCliAdapter` dựng lệnh `execFile` không shell và chặn host injection | Unit + API health | **PASS** | 3.7 ms |
| **TC12** | Liên thông Mạch Ngọc / 001: gói v1 đủ 11 trường chuẩn; `AntiStaleWatermarkGuard` chặn gói `seq` cũ (`STALE_PACKET_REJECTED`) và chặn trộn `synthetic`/`production` (`DATASET_KIND_MISMATCH`) | Schema validator + Watermark guard | **PASS** | 5.8 ms |
| **TC13** | Tiến trình hệ điều hành độc lập (`src/agent/run-agent.js`) khởi chạy qua `child_process.spawn`, đăng ký & kết nối TCP thật tới `LanHubServer` | Real Linux OS child process | **PASS** | 215 ms |

---

## 2. Kết quả thử tải 40 Client mô phỏng (`scripts/loadtest-40.js`)

Chi tiết đầy đủ lưu tại [`evidence/loadtest-40-report.json`](./evidence/loadtest-40-report.json) và [`evidence/loadtest-40-report.md`](./evidence/loadtest-40-report.md).

- **Điều kiện chạy:** 40 client mô phỏng (`M01–M40`) chạy đồng thời trên loopback `127.0.0.1` (Linux VM 4 vCPU, Node `v22.23.5`).
- **Xác minh đúng đắn dưới tải:**
  - `40/40` máy đăng ký và trực tuyến (`0` lỗi heartbeat trên 400 lượt).
  - `40/40` bài nộp 32 KB đồng thời hợp lệ SHA-256, tạo đúng `40` bản ghi duy nhất (`0` lỗi).
  - `40/40` lượt gửi lại trùng khóa đồng thời (retry storm) được chống trùng lặp (`deduplicated: true`, không nhân bản).

| Kịch bản tải | Số lượt | Trung bình (ms) | p50 (ms) | **p95 (ms)** | p99 (ms) | Max (ms) |
|---|---:|---:|---:|---:|---:|---:|
| Đăng ký 40 máy (`enrollment`) | 40 | 2.16 | 1.49 | **5.50** | 7.18 | 7.18 |
| Heartbeat đồng thời 40 máy × 10 vòng | 400 | 30.65 | 26.97 | **58.63** | 69.06 | 71.28 |
| Gửi lệnh toàn phòng 40 máy (`commands_all40`) | 12 | 1.74 | 1.59 | **2.94** | 2.94 | 2.94 |
| Xác nhận gói học liệu 64 KB (`package_ack_40`) | 40 | 30.85 | 30.90 | **32.96** | 33.22 | 33.22 |
| Nộp bài 32 KB đồng thời 40 máy (`submission_32kb_40`) | 40 | 62.82 | 62.93 | **64.75** | 65.09 | 65.09 |
| Bão thử lại trùng khóa 40 máy (`idempotent_retry_40`) | 40 | 43.02 | 42.05 | **45.66** | 45.78 | 45.78 |

- **Tài nguyên đo được (gồm cả LAN Hub + tiến trình tạo tải 40 client):**
  - Tổng thời gian kịch bản: **863.10 ms**
  - Peak RSS RAM: **102.18 MB**
  - CPU tiến trình: **1234.24 ms** (~143% trên 1 lõi trong đợt burst <1 giây trên máy 4 vCPU).

---

## 3. Bằng chứng kiểm chứng Veyon trong Linux VM cô lập (`scripts/probe-veyon.js`)

Chi tiết lưu tại [`evidence/veyon-probe-evidence.json`](./evidence/veyon-probe-evidence.json).

- **Đã kiểm chứng thực tế trên Linux Ubuntu 24.04 VM (KHÔNG cài lên máy trường, KHÔNG quét mạng thật, KHÔNG dùng add-on thương mại):**
  - Phiên bản nhị phân `veyon-cli`: **`4.7.5`** (gói nguồn mở Debian/Ubuntu GPLv2; không bật `veyon.service` toàn hệ thống).
  - Phát hiện kỹ thuật thực tế: trên Ubuntu 24.04 cần cài kèm `libqca-qt5-2-plugins` để `CryptoCore` hỗ trợ RSA (nếu thiếu sẽ thoát lỗi `RSA not supported`).
  - Xác nhận trực tiếp **34 tính năng** và **26 plugin** miễn phí trong lõi GPLv2, bao gồm: `AuthKeys`, `WebAPI`, `ScreenLock`, `InputDevicesLock`, `FullScreenDemo`, `WindowDemo`, `ShareUserScreenFullScreen`, `StartApp`, `OpenWebsite`, `FileTransfer`, `TextMessage`, `RemoteView`, `RemoteControl`, `DesktopAccessDialog`.
  - Xác nhận bằng chứng `VeyonCliAdapter` sinh tham số CLI an toàn dạng mảng (`execFile`, không qua shell) và gắn nhãn `MÔ PHỎNG` ở chế độ dry-run.

---

## 4. Điều CHƯA kiểm chứng ở M1 (Trung thực, chuyển sang M2)

1. **Chưa kiểm trên máy Windows thật (Windows 10/11 phòng Tin):** chưa kiểm `veyon-wcli.exe`, quyền UAC/Secure Desktop, tường lửa Windows Defender Firewall, và hiệu năng hiển thị 1366×768 / 1920×1080 trên máy phòng Tin thực tế.
2. **Chưa kiểm truyền màn hình & điều khiển VNC thật (Veyon Master ↔ Veyon Service):** môi trường VM không có 2 máy Windows/desktop vật lý nối switch; toàn bộ lệnh tầng OS trong POC M1 chạy qua `MockControlAdapter` có gắn nhãn rõ `MÔ PHỎNG`.
3. **Chưa kiểm trên hạ tầng dây mạng / switch vật lý của phòng Tin** (độ trễ LAN thật, băng thông phát đồng thời 40 máy gói SB3 lớn 5–20 MB, broadcast màn hình 40 máy trên switch 100Mbps vs 1Gbps).
4. **Chưa triển khai TLS/mTLS nội bộ LAN** (đã thiết kế trong `ARCHITECTURE.md`, sẽ kích hoạt cùng chứng chỉ LAN nội bộ ở M2 khi có mạng thử thật).
5. **Chưa hoàn thiện UI mỹ thuật chính thức & chế độ in trắng:** giao diện M1 chỉ là khung kiểm chức năng có trạng thái thật; M sẽ thiết kế đồ họa riêng và kiểm duyệt đủ viewport 390/820/1280/1366/1920 sáng/tối + chế độ Nhẹ ở M2.
