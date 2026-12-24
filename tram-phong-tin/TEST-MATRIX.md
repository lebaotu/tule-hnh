# TEST-MATRIX — Ma trận kiểm thử & Bằng chứng M1 + M2

> **Môi trường kiểm chứng:** Linux Ubuntu 24.04 VM cô lập (`Linux 6.18.65 x64`, 4 vCPU, Node.js `v22.23.5`, OpenSSL `3.0.13`, `veyon-cli 4.7.5`), mạng loopback `127.0.0.1` (HTTP + HTTPS TLS 1.2/1.3 với Room CA nội bộ), dữ liệu mẫu (`synthetic`), lưu trữ bền vững trên đĩa (`fsync` + atomic rename).
> **Tái chạy tự động:** `cd tram-phong-tin && npm test && npm run loadtest && npm run loadtest:large && npm run probe:veyon`.

---

## 1. Ma trận kiểm thử tự động hồi quy (`tests/core.test.js` + `tests/hardening.test.js` + `tests/m2.test.js` — 27/27 PASS × 5 lượt liên tiếp = 135/135, 0 lỗi, 0 race)

### 1.1. Bộ kiểm thử lõi M1 (`tests/core.test.js` — 12/12 PASS × 5)

| Mã TC | Nhóm chức năng / Bảo mật | Phạm vi thực tế | Kết quả (5/5 lượt) |
|---|---|---|---|
| **TC01** | Đăng ký máy dùng mã 1 lần (`enrollment_code`) & từ chối tái sử dụng / sai `device_id` | API thật trên `127.0.0.1` | **PASS (5/5)** |
| **TC02** | Định tuyến chính xác: 1 máy (`M01`), nhóm (`Tổ 1`), toàn phòng — có Command ACK, không ảnh hưởng `M02`/`M09` ngoài phạm vi | `LanHubServer` + 3 `StudentAgent` | **PASS (5/5)** |
| **TC03** | Phân phối gói học liệu SB3/JSON có SHA-256 + xác minh & lưu cục bộ phía agent + từ chối checksum hỏng (`400`) | End-to-end TCP/SSE + đĩa cục bộ | **PASS (5/5)** |
| **TC04 & TC05** | Lưu bài cục bộ khi mất mạng LAN → reconnect tự nộp bền vững (`durable: true`) có `receipt_id` & SHA-256 → gửi lại trùng `client_submission_id` trả `deduplicated: true`, không nhân bản | `StudentAgent` cắt mạng + đĩa bền vững | **PASS (5/5)** |
| **TC06** | Từ chối ngoài quyền: HS gọi lệnh GV (`403`), GV phòng 1 đọc phòng 2 (`403`), `M01` giả mạo `M02` (`403`), token đã thu hồi (`401`), chặn bind `0.0.0.0` và `192.168.1.20` (khi chưa đủ 4 điều kiện LAN) | RBAC + Scope + Revoke + Network Guard | **PASS (5/5)** |
| **TC07** | Khóa hàng loạt & tắt máy yêu cầu xác nhận 2 bước (`428` nếu thiếu → `confirmation_token` dùng 1 lần → replay bị chặn) | 2-step confirmation gate | **PASS (5/5)** |
| **TC08** | Mở khóa + bỏ focus + dừng chia sẻ fail-safe tự động khi kết thúc tiết (`ket_thuc`) VÀ khi mất mạng LAN (xác nhận trên Hub + Adapter + Agent, loại bỏ hoàn toàn race) | Deterministic failsafeTimer + Command ACK | **PASS (5/5)** |
| **TC09** | Chia sẻ màn hình gắn cờ thông báo `MINH BẠCH` tới máy nhận và xóa tức thì khi bấm Dừng chia sẻ | SSE real-time banner | **PASS (5/5)** |
| **TC10** | Quét tự động tệp nhật ký kiểm toán (`audit.jsonl`): **0 bí mật/token/mật khẩu/mã đăng ký** lọt ra, có `[REDACTED]` | Quét tệp JSONL thật trên đĩa | **PASS (5/5)** |
| **TC11** | `MockControlAdapter` luôn trả `mode: "MÔ PHỎNG"`, `simulated: true`; `VeyonCliAdapter` dựng lệnh `execFile` không shell và chặn host injection | Unit + API health | **PASS (5/5)** |
| **TC12** | Liên thông Mạch Ngọc / 001: gói v1 đủ 11 trường chuẩn; `AntiStaleWatermarkGuard` chặn gói `seq` cũ và chặn trộn `synthetic`/`production` | Schema validator + Watermark guard | **PASS (5/5)** |
| **TC13** | Tiến trình hệ điều hành độc lập (`src/agent/run-agent.js`) khởi chạy qua `child_process.spawn`, đăng ký & kết nối TCP thật tới `LanHubServer` | Real Linux OS child process | **PASS (5/5)** |

### 1.2. Bộ kiểm thử hardening M1 theo nghiệm thu của D (`tests/hardening.test.js` — 7/7 PASS × 5)

| Mã TC | Hạng mục của D được kiểm chứng | Kết quả (5/5 lượt) |
|---|---|---|
| **D1** | Lưu nguyên tệp nhị phân + SHA-256 + biên nhận bền vững trên đĩa (`fsync` + atomic rename); **dừng hẳn và khởi động lại Hub** vẫn nạp lại đúng biên nhận và tải lại đúng từng byte qua `GET /submissions/:receiptId/download`; không xóa `offline-queue.json` nếu chưa nhận `durable: true`; thử nộp song song (`Promise.all`) khi reconnect không mất/không trùng | **PASS (5/5)** |
| **D2** | Package ACK từ chối `403` máy ngoài danh sách phát; bài nộp kiểm chặt đúng gói (`404`), đúng máy nhận gói (`403`), đúng phiên (`409`); cùng `client_submission_id` nhưng khác nội dung trả **`409 CONFLICT` (`SUBMISSION_ID_CONFLICT`)**, không trả biên nhận cũ | **PASS (5/5)** |
| **D3** | Thu hồi quyền (`revoke`) đóng ngay luồng SSE đang mở (`closed_sse_streams >= 1`) và chặn lệnh kế tiếp (`401`); heartbeat `401`/`403` và HTTP timeout thật (tarpit server) tự mở khóa + bỏ focus + dừng chia sẻ; cả kết thúc tiết (`ket_thuc`) và chuyển phiên (`/session/new`) đều giải phóng thực ở Hub + Adapter + Agent và vô hiệu hóa token phiên cũ (`403`) | **PASS (5/5)** |
| **D4** | Tách `desired_state` (kèm `desired_state_version`) và `reported_state` (kèm `applied_state_version`), có `POST /commands/:id/ack`; tiêm heartbeat cũ (`heartbeat_seq` / `applied_state_version` thấp hơn) bị bỏ qua (`stale_state_ignored: true`), không ghi đè trạng thái mới | **PASS (5/5)** |
| **D5** | Bootstrap mẫu (`/api/v1/auth/teacher-session`) bắt buộc loopback + `synthetic` (trả `403` khi `datasetKind === "production"`); chặn bind LAN thực khi chưa có TLS + Auth + Confirm; watermark liên thông bền vững trên đĩa qua restart và chặn gói chéo phòng (`403`) | **PASS (5/5)** |
| **D6** | Thiết bị đã `revoke` (`M01`) bị chặn `lock`/`focus_on`/`notice`/`screenshare/start` (`403 DEVICE_REVOKED`) **TRƯỚC khi gọi adapter**; nhóm/phòng tự loại `M01` (`skipped_revoked`) và giữ đúng phạm vi còn lại (`M02`); thao tác giải phóng an toàn vẫn cho phép | **PASS (5/5)** |
| **D7** | Sau `stage = ket_thuc` (`session.active = false`), chặn `lock`/`focus_on`/`notice`/`power_shutdown`/`commands/confirm`/`screenshare/start` (`409 SESSION_INACTIVE`) **TRƯỚC khi gọi adapter**; vẫn cho phép `unlock`/`focus_off`/`screenshare/stop` an toàn | **PASS (5/5)** |

### 1.3. Bộ kiểm thử mới M2 (`tests/m2.test.js` — 8/8 PASS × 5)

| Mã TC | Hạng mục M2 được kiểm chứng | Phân loại bằng chứng | Kết quả (5/5 lượt) |
|---|---|---|---|
| **M2-01** | Xác thực GV thật (`scrypt` + random salt), phân quyền theo `allowed_rooms` (`403`), khóa tạm brute-force sau 5 lần sai (`429`), khóa cứng bootstrap mẫu (`403 BOOTSTRAP_DISABLED`), xác nhận **0 mật khẩu thô** trong `users.json` và `audit.jsonl` | Real OS crypto + disk persistence | **PASS (5/5)** |
| **M2-02** | Sinh Room CA nội bộ & Server Cert (`openssl` ECDSA P-256), chạy Hub qua **HTTPS TLS 1.2/1.3 thật**, từ chối client không ghim CA, ghép máy dùng mã 1 lần kèm `endpoint_host` và nhận lệnh SSE qua HTTPS | Real Linux OS (`openssl` + `node:https`) | **PASS (5/5)** |
| **M2-03** | Ranh giới mạng LAN opt-in 4 điều kiện: mặc định loopback; chặn RFC1918 thiếu TLS/Auth/Confirm; chỉ cho phép RFC1918 khi đủ cả 4; tuyệt đối chặn `0.0.0.0`, `::`, IP WAN công cộng (cả khởi động lẫn API `network-config`) | Unit + HTTP API guard | **PASS (5/5)** |
| **M2-04** | `VeyonCliAdapter` (GPLv2 thuần): tách bạch `VEYON_CLI_DRY_RUN` (`simulated: true, real_os_control: false`) vs `VEYON_CLI_GPLV2`; ánh xạ đúng `endpoint_host` từng máy; gửi `TextMessage` minh bạch trước `remoteaccess view`; gọi `veyon-cli` thật tới cổng đóng báo lỗi trung thực `ok: false, real_os_control: false` | Real Linux OS (`veyon-cli 4.7.5`) + Dry-run check | **PASS (5/5)** |
| **M2-05** | Phát & thu tệp `.sb3` nhị phân nguyên bytes (512 KB) qua **HTTPS TLS**: kiểm SHA-256 hai chiều, chặn máy ngoài danh sách tải (`403`), lưu offline khi rớt mạng → reconnect tự nộp bền vững → **khởi động lại Hub** vẫn tải lại khớp từng byte | Real Linux OS (`node:https` + `fsync` disk) | **PASS (5/5)** |
| **M2-06** | Kiểm soát giới hạn kích thước tệp (`maxPackageBytes`, `maxSubmissionBytes`): trả đúng **`413 PAYLOAD_TOO_LARGE`** cho cả phát gói và thu bài nhị phân | HTTP API enforcement | **PASS (5/5)** |
| **M2-07** | Tiến trình OS độc lập (`src/agent/run-agent.js`) khởi chạy qua `child_process.spawn` kết nối **HTTPS TLS thật** với chứng chỉ Room CA pin và nhận heartbeat/SSE | Real Linux OS child process + TLS | **PASS (5/5)** |
| **M2-08** | Xác minh đầy đủ bộ cài thử & tháo gỡ Windows 10/11 64-bit (`windows/`), tài liệu nghiệm thu 2 máy cho D, cấu hình mẫu sạch không chứa bí mật/IP thật, và tài liệu `UI-HANDOVER-FOR-M.md` | Static & hygiene verification | **PASS (5/5)** |

---

## 2. Kết quả thử tải 40 Client mô phỏng (Cơ bản & Tệp lớn HTTPS TLS)

### 2.1. Thử tải 40 client cơ bản (`scripts/loadtest-40.js`)
Chi tiết tại [`evidence/loadtest-40-report.json`](./evidence/loadtest-40-report.json) và [`evidence/loadtest-40-report.md`](./evidence/loadtest-40-report.md):
- `40/40` máy đăng ký & trực tuyến (`0` lỗi trên 400 heartbeat), `40/40` bài nộp 32 KB ghi bền vững (`fsync`), `40/40` retry trùng khóa được chống trùng.
- Độ trễ p95: Đăng ký **10.76 ms**, Heartbeat 40×10 **66.36 ms**, Lệnh toàn phòng **4.26 ms**, Xác nhận gói 64 KB **216.69 ms**, Nộp 32 KB `fsync` **610.08 ms**, Retry trùng khóa **63.10 ms**.
- Tài nguyên: tổng **1921.27 ms**, Peak RSS RAM **102.34 MB**, CPU tiến trình **1391.12 ms** (72.41% của 1 lõi).

### 2.2. Thử tải 40 client tệp lớn SB3 qua HTTPS TLS (`scripts/loadtest-40-large.js`)
Chi tiết tại [`evidence/loadtest-40-large-report.json`](./evidence/loadtest-40-large-report.json) và [`evidence/loadtest-40-large-report.md`](./evidence/loadtest-40-large-report.md):
- **Môi trường:** 40 client mô phỏng trên loopback `127.0.0.1` qua **HTTPS TLS 1.2/1.3 thật (xác minh Room CA nội bộ)**.
- **Xác minh:** `40/40` tải gói SB3 **2 MB** (tổng **80 MB**) khớp SHA-256; `40/40` nộp bài SB3 **1 MB** đồng thời ghi bền vững `fsync` (tổng **40 MB**); `40/40` retry 1 MB trùng khóa được chống trùng.

| Kịch bản tải tệp lớn HTTPS TLS | Số lượt | Trung bình (ms) | p50 (ms) | **p95 (ms)** | Max (ms) | Thông lượng loopback |
|---|---:|---:|---:|---:|---:|---:|
| Tải gói 2 MB SB3 × 40 máy qua HTTPS TLS (80 MB) | 40 | 1802.42 | 1536.25 | **3637.86** | 3742.97 | **21.19 MB/s** (wall 3.77 s) |
| Nộp bài 1 MB SB3 × 40 máy `fsync` qua HTTPS TLS (40 MB) | 40 | 2524.31 | 2524.49 | **2525.67** | 2527.25 | **15.79 MB/s** (wall 2.53 s) |
| Bão thử lại trùng khóa 1 MB × 40 máy qua HTTPS TLS | 40 | 318.66 | 320.48 | **320.92** | 321.09 | — |

- **Tài nguyên đo được (Hub + 40 client giữ bộ đệm trong cùng 1 tiến trình):** Tổng wall **7.81 s**, Peak RSS RAM **461.23 MB**, CPU **7198.36 ms**.
- **Dự kiến giới hạn băng thông phòng Tin 40 máy (hiệu suất dây ~75%):**
  - Uplink máy GV **100 Mbps** (~9.4 MB/s): phát 2 MB → 40 máy ~**8.5s**, thu 1 MB × 40 máy ~**4.3s**, phát 10 MB → 40 máy ~**42.6s** → khuyến nghị giữ tệp ≤ 5 MB hoặc phát theo tổ khi chiếu Veyon.
  - Uplink máy GV **1 Gbps** (~94 MB/s): phát 2 MB → 40 máy ~**0.85s**, thu 1 MB × 40 máy ~**0.43s**, phát 10 MB → 40 máy ~**4.3s**.

---

## 3. Bằng chứng kiểm chứng Veyon Core GPLv2 trên Linux OS thật (`scripts/probe-veyon.js`)

Chi tiết tại [`evidence/veyon-probe-evidence.json`](./evidence/veyon-probe-evidence.json):
- Xác minh nhị phân thật `veyon-cli 4.7.5` GPLv2 (>= 4.5.0) trên Ubuntu 24.04 VM cô lập: 34 tính năng & 26 plugin miễn phí, **0 add-on thương mại**.
- Xác minh kiểm tra trung thực (`dryRun=false` tới `127.0.0.1:19999`): trả `ok: false, real_os_control: false`, chứng minh không bao giờ coi dry-run hay lệnh thất bại là điều khiển thật.

---

## 4. Điều CHƯA kiểm chứng ở M2 (Trung thực, chờ D nghiệm thu 2 máy Windows thật)

1. **Chưa chạy cài đặt/gỡ cài đặt và `veyon-wcli.exe` trên 2 máy Windows 10/11 64-bit vật lý** (Windows Firewall, UAC/Secure Desktop, chiếu & xem hỗ trợ VNC thực tế qua mạng LAN thật). Kịch bản kiểm tra sẵn sàng tại [`windows/TEST-2-WINDOWS-PC.md`](./windows/TEST-2-WINDOWS-PC.md) và [`windows/verify-2pc-windows.ps1`](./windows/verify-2pc-windows.ps1).
2. **Chưa đo thực tế trên switch & dây mạng vật lý của phòng Tin** (con số băng thông 100 Mbps / 1 Gbps mới là dự báo từ thử tải loopback TLS).
3. **Giao diện hiện tại vẫn là bản tạm đủ dùng** để kiểm chức năng; thiết kế đồ họa chính thức thuộc quyền chủ trì của M ([`UI-HANDOVER-FOR-M.md`](./UI-HANDOVER-FOR-M.md)).

