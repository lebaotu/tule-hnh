# TEST-MATRIX — Ma trận kiểm thử & Bằng chứng M1 + M2 (Sau khắc phục 5 điểm D tái hiện)

> **Môi trường kiểm chứng:** Linux Ubuntu 24.04 VM cô lập (`Linux 6.18.65 x64`, 4 vCPU, Node.js `v22.23.5`, `veyon-cli 4.7.5`), TLS nội bộ ECDSA P-256 sinh thuần bằng Node.js (**0 phụ thuộc OpenSSL**, kiểm chéo `openssl verify: OK`), dữ liệu mẫu (`synthetic`), lưu trữ bền vững trên đĩa (`fsync` + atomic rename).
> **Tái chạy tự động:**
> - Toàn bộ có phân tách `PASS/SKIP/FAIL`: `cd tram-phong-tin && npm test`
> - Riêng bộ Portable (0 phụ thuộc Veyon CLI / OpenSSL): `npm run test:portable`
> - Riêng bộ Veyon OS: `npm run test:veyon`
> - Thử tải & kiểm tra Veyon: `npm run loadtest && npm run loadtest:large && npm run probe:veyon`

---

## 1. Ma trận kiểm thử tự động hồi quy (5 lượt liên tiếp = 165/165 PASS trên máy có Veyon CLI; 31 PASS / 2 SKIP / 0 FAIL khi thiếu Veyon CLI)

### 1.1. Bộ kiểm thử lõi M1 (`tests/core.test.js` — 12/12 PASS × 5, Portable)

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

### 1.2. Bộ kiểm thử hardening M1 theo nghiệm thu của D (`tests/hardening.test.js` — 7/7 PASS × 5, Portable)

| Mã TC | Hạng mục của D được kiểm chứng | Kết quả (5/5 lượt) |
|---|---|---|
| **D1** | Lưu nguyên tệp nhị phân + SHA-256 + biên nhận bền vững trên đĩa (`fsync` + atomic rename); **dừng hẳn và khởi động lại Hub** vẫn nạp lại đúng biên nhận và tải lại đúng từng byte; không xóa `offline-queue.json` trước khi nhận `durable: true`; thử nộp song song (`Promise.all`) khi reconnect không mất/không trùng | **PASS (5/5)** |
| **D2** | Package ACK từ chối `403` máy ngoài danh sách phát; bài nộp kiểm chặt đúng gói (`404`), đúng máy nhận gói (`403`), đúng phiên (`409`); cùng `client_submission_id` nhưng khác nội dung trả **`409 CONFLICT` (`SUBMISSION_ID_CONFLICT`)** | **PASS (5/5)** |
| **D3** | Thu hồi quyền (`revoke`) đóng ngay luồng SSE đang mở và chặn lệnh kế tiếp (`401`); heartbeat `401`/`403` và HTTP timeout thật tự mở khóa + bỏ focus + dừng chia sẻ; cả `ket_thuc` và `/session/new` đều giải phóng thực và vô hiệu hóa token phiên cũ (`403`) | **PASS (5/5)** |
| **D4** | Tách `desired_state` vs `reported_state`, có `POST /commands/:id/ack`; tiêm heartbeat cũ bị bỏ qua (`stale_state_ignored: true`) | **PASS (5/5)** |
| **D5** | Bootstrap mẫu bắt buộc loopback + `synthetic`; chặn bind LAN thực khi chưa đủ 4 điều kiện; watermark liên thông bền vững trên đĩa qua restart và chặn gói chéo phòng (`403`) | **PASS (5/5)** |
| **D6** | Thiết bị đã `revoke` (`M01`) bị chặn `lock`/`focus_on`/`notice`/`screenshare/start` (`403 DEVICE_REVOKED`) **TRƯỚC khi gọi adapter**; nhóm/phòng tự loại `M01` và giữ đúng phạm vi còn lại (`M02`) | **PASS (5/5)** |
| **D7** | Sau `stage = ket_thuc`, chặn `lock`/`focus_on`/`notice`/`power_shutdown`/`commands/confirm`/`screenshare/start` (`409 SESSION_INACTIVE`) **TRƯỚC khi gọi adapter**; vẫn cho phép giải phóng an toàn | **PASS (5/5)** |

### 1.3. Bộ kiểm thử M2 Portable & Hồi quy 5 điểm D (`tests/m2.test.js` — 12/12 PASS × 5, 0 phụ thuộc Veyon/OpenSSL)

| Mã TC | Hạng mục M2 / Hồi quy D được kiểm chứng | Phân loại | Kết quả (5/5 lượt) |
|---|---|---|---|
| **M2-01** | Xác thực GV thật (`scrypt` + random salt), phân quyền `allowed_rooms` (`403`), khóa tạm brute-force (`429`), tắt bootstrap mẫu (`403`), 0 mật khẩu thô trong `users.json` & `audit.jsonl` | Real OS crypto + disk | **PASS (5/5)** |
| **M2-02** | Sinh Room CA & Server Cert ECDSA P-256 **thuần Node.js** (0 OpenSSL), kiểm `X509Certificate.verify` & `checkIP`, chạy HTTPS TLS thật, chặn client thiếu CA, ghép máy & SSE qua HTTPS | Real OS (`node:crypto` + `node:https`) | **PASS (5/5)** |
| **M2-03** | Ranh giới mạng LAN opt-in 4 điều kiện: mặc định loopback; chặn RFC1918 thiếu TLS/Auth/Confirm; chặn WAN/`0.0.0.0`/broadcast/malformed IP và CIDR `0.0.0.0/0` | Unit + HTTP guard | **PASS (5/5)** |
| **M2-04** | `VeyonCliAdapter` (Portable): dựng lệnh GPLv2 sạch đúng `endpoint_host` đã duyệt, gửi `TextMessage` trước `remoteaccess view`, tách bạch DRY-RUN (`simulated: true, real_os_control: false`) | Portable adapter test | **PASS (5/5)** |
| **M2-05** | Phát & thu tệp `.sb3` nhị phân nguyên bytes (512 KB) qua HTTPS TLS thuần Node.js, chặn máy ngoài danh sách tải (`403`), offline → reconnect → restart Hub khớp từng byte | Real OS (`node:https` + `fsync`) | **PASS (5/5)** |
| **M2-06** | Giới hạn kích thước tệp (`413 PAYLOAD_TOO_LARGE`) cho cả phát gói và thu bài nhị phân | HTTP API enforcement | **PASS (5/5)** |
| **M2-07** | Tiến trình OS độc lập `run-agent.js` đọc JSON có UTF-8 BOM, ghép 1 lần `--enroll-only` qua HTTPS TLS, **không lưu mã ghép thô**, khởi động lại tự nối lại bằng chứng thực bền vững | Real Linux OS process + TLS | **PASS (5/5)** |
| **M2-08** | Xác minh bộ cài thử Windows 10/11 64-bit: **0 cờ `--cwd`**, ghi UTF-8 không BOM (`UTF8Encoding($false)`), dùng `init-teacher.js` & `--enroll-only`, **0 mã ghép thô trong `.cmd`**, giữ cổng an toàn OS | Static & hygiene check | **PASS (5/5)** |
| **M2-R1** | **Hồi quy D1:** Chặn thiết bị tự đổi `endpoint_host` (`403 ENDPOINT_HOST_MISMATCH`), chặn sai source IP LAN (`403 SOURCE_IP_MISMATCH`), chặn trùng IP máy khác (`409 ENDPOINT_HOST_CONFLICT`), chặn WAN/broadcast/ngoài dải CIDR (`400`), heartbeat không đổi được `endpoint_host` | Security regression | **PASS (5/5)** |
| **M2-R2** | **Hồi quy D2:** Token đã thu hồi vẫn bị từ chối `401` **sau khi khởi động lại Hub** (`revoked-tokens.json`); ghép lại thiết bị vô hiệu ngay mọi token cũ (cả trực tiếp lẫn sau restart qua `credential_version`); mã ghép hết hiệu lực khi chuyển phiên (`/session/new`) và khi `ket_thuc` | Persistence & session regression | **PASS (5/5)** |
| **M2-R3** | **Hồi quy D3:** `init-teacher.js` đọc thành công cấu hình JSON có **UTF-8 BOM PowerShell 5.1** và sinh TLS nội bộ thuần Node.js (không cần OpenSSL) | Installer portability regression | **PASS (5/5)** |
| **M2-R4** | **Hồi quy D4:** `StudentAgent` báo trung thực `failsafe_scope: "in_memory_state_only"`, `real_os_failsafe_applied: false`; Hub & `VeyonCliAdapter` mặc định chặn `lock`/`focus_on`/`power_shutdown`/`screenshare/start` trên `veyon-real` bằng **`503 REAL_OS_CONTROL_GATED`** khi `real_os_failsafe_verified=false` trong khi vẫn cho phép `unlock`/`stop_share` an toàn | Real-OS fail-safe gate regression | **PASS (5/5)** |

### 1.4. Bộ kiểm thử M3 Portable — Module 05 Thi LAN (`tests/m3-exam.test.js` — 6/6 PASS × 3) & Module 06 Trò chơi LAN (`tests/m3-games.test.js` — 3/3 PASS × 3)

| Mã TC | Hạng mục M3 được kiểm chứng | Kết quả (3/3 lượt) |
|---|---|---|
| **M3E-01** | Kiểm chứng schema thực `002-ngan-hang-cau-hoi/ngan-hang-cau-hoi.json` (read-only, 0 sao chép), chuẩn hóa gói `A/M1/D1`, chặn trộn `production` vào phiên `synthetic` (`403`) | **PASS (3/3)** |
| **M3E-02** | Tạo phiên thi qua HTTPS TLS + Auth thật, chặn máy `revoked` ở `single` (`403`), tự loại máy `revoked` ở `group`, chặn máy ngoài tổ & sai mã `exam_code` (`403`), **0 lộ `answer_key`/`dapAn`/`explanation`**, đồng hồ Hub đồng bộ | **PASS (3/3)** |
| **M3E-03** | Lưu nháp cục bộ offline → restart `StudentAgent` giữ nguyên nháp → reconnect đồng bộ → nộp bài offline qua `exam-queue.json` → nhận `receipt_id` bền vững → retry trùng (`deduplicated: true`) + xung đột nội dung (`409 EXAM_SUBMISSION_CONFLICT`) + nộp lần 2 (`409`) + bền vững qua restart Hub | **PASS (3/3)** |
| **M3E-04** | Chấm quy tắc xác định đủ 4 dạng (`mcq_single`, `mcq_multi`, `true_false`, `short_exact`; `ai_auto_graded: false`), GV duyệt & điều chỉnh điểm, xuất JSON Envelope v1 hợp lệ & CSV | **PASS (3/3)** |
| **M3E-05** | Tín hiệu rời trang chỉ tham khảo (`advisory_only: true`, `auto_penalized: false`), không trừ điểm; chặn tuyệt đối `keystroke`/`webcam`/`screenshot`/`audio` (`400 PRIVACY_VIOLATION_BLOCKED`) | **PASS (3/3)** |
| **M3E-06** | Hết giờ (`timeout`) chặn vào thi mới & nộp quá hạn sau ân hạn (`409`); đóng phiên thi tự chốt bản nháp gần nhất (`auto_finalized_on_timeout`) có biên nhận bền vững | **PASS (3/3)** |
| **M3G-01** | Cơ chế 1 (`individual_race` — Đấu cá nhân): vòng chơi, điểm chuẩn + tốc độ + chuỗi đúng, hòa tuyệt đối (`is_tied: true`), chống đổi đáp án (`409`), mất mạng & nối lại vòng sau, xuất Envelope v1 | **PASS (3/3)** |
| **M3G-02** | Cơ chế 2 (`team_coop` — Đội hợp tác): thưởng đồng thuận đội (`synergy_unlocked`), tự loại máy mất mạng thật khỏi mẫu số (`offline_excluded`) & bền vững qua khởi động lại Hub | **PASS (3/3)** |
| **M3G-03** | Cơ chế 3 (`class_quest` — Cả lớp vượt trạm): ngưỡng vượt trạm, kích hoạt Vòng Cứu Trợ hợp tác (tốn 1 khiên) khi hụt ngưỡng, chinh phục thành công sau cứu trợ (`victory`) | **PASS (3/3)** |

### 1.5. Bộ kiểm thử tích hợp Veyon OS riêng biệt (`tests/veyon-os.test.js` — Tách khỏi Portable)

| Mã TC | Mục tiêu | Trên máy có `veyon-cli 4.7.5` | Trên môi trường thiếu `veyon-cli` (`PATH="/nonexistent"`) |
|---|---|---|---|
| **VO-01** | Xác minh nhị phân `veyon-cli` GPLv2 (>= 4.5.0), đủ tính năng lõi & 0 add-on thương mại | **PASS (3/3)** | **SKIP** (`VEYON OS GATE: SKIPPED_MISSING_VEYON_CLI_GATE_OPEN`) |
| **VO-02** | Gọi `veyon-cli` thật tới cổng đóng `127.0.0.1:19999` báo lỗi trung thực (`ok=false, real_os_control=false`) | **PASS (3/3)** | **SKIP** (`VEYON OS GATE: SKIPPED_MISSING_VEYON_CLI_GATE_OPEN`) |

---

## 2. Kết quả thử tải 40 Client mô phỏng (M1/M2 Cơ bản, M2 Tệp lớn HTTPS TLS & M3 Thi + 3 Trò chơi LAN HTTPS TLS)

### 2.0. Thử tải M3 — 40 học sinh Thi LAN & Chơi 3 Cơ chế Trò chơi LAN (`scripts/loadtest-40-m3.js`)
Chi tiết tại [`evidence/loadtest-40-m3-report.json`](./evidence/loadtest-40-m3-report.json) và [`evidence/loadtest-40-m3-report.md`](./evidence/loadtest-40-m3-report.md):
- **Thi LAN 40 HS (HTTPS TLS):** `40/40` vào thi (p95 **270.92 ms**), `40/40` tự lưu nháp (p95 **290.37 ms**), `40/40` nộp bền vững `fsync` (p95 **387.03 ms**), `40/40` retry trùng khóa chống trùng (p95 **26.07 ms**).
- **3 Cơ chế Trò chơi LAN 40 HS × 2 vòng (HTTPS TLS):** `individual_race` **80/80 OK** (p95 **394.77 ms**), `team_coop` **80/80 OK** (p95 **407.26 ms**), `class_quest` **80/80 OK** (p95 **403.57 ms**, `victory` 2/2 trạm).
- **Tài nguyên:** Tổng wall **3487.02 ms**, CPU **1280.84 ms**, Peak RSS RAM **77.98 MB**.

### 2.1. Thử tải 40 client cơ bản (`scripts/loadtest-40.js`)
Chi tiết tại [`evidence/loadtest-40-report.json`](./evidence/loadtest-40-report.json) và [`evidence/loadtest-40-report.md`](./evidence/loadtest-40-report.md):
- `40/40` máy đăng ký & trực tuyến (`0` lỗi trên 400 heartbeat), `40/40` bài nộp 32 KB ghi bền vững (`fsync`), `40/40` retry trùng khóa được chống trùng.
- Độ trễ p95: Đăng ký **11.26 ms**, Heartbeat 40×10 **70.03 ms**, Lệnh toàn phòng **5.03 ms**, Xác nhận gói 64 KB **234.76 ms**, Nộp 32 KB `fsync` **658.21 ms**, Retry trùng khóa **65.79 ms**.
- Tài nguyên: tổng **2024.33 ms**, Peak RSS RAM **101.74 MB**, CPU tiến trình **1514.48 ms** (74.81% của 1 lõi).

### 2.2. Thử tải 40 client tệp lớn SB3 qua HTTPS TLS (`scripts/loadtest-40-large.js`)
Chi tiết tại [`evidence/loadtest-40-large-report.json`](./evidence/loadtest-40-large-report.json) và [`evidence/loadtest-40-large-report.md`](./evidence/loadtest-40-large-report.md):
- **Môi trường:** 40 client mô phỏng trên loopback `127.0.0.1` qua **HTTPS TLS 1.2/1.3 thật (chứng chỉ Room CA thuần Node.js)**.
- **Xác minh:** `40/40` tải gói SB3 **2 MB** (tổng **80 MB**) khớp SHA-256; `40/40` nộp bài SB3 **1 MB** đồng thời ghi bền vững `fsync` (tổng **40 MB**); `40/40` retry 1 MB trùng khóa được chống trùng.

| Kịch bản tải tệp lớn HTTPS TLS | Số lượt | Trung bình (ms) | p50 (ms) | **p95 (ms)** | Max (ms) | Thông lượng loopback |
|---|---:|---:|---:|---:|---:|---:|
| Tải gói 2 MB SB3 × 40 máy qua HTTPS TLS (80 MB) | 40 | 1716.39 | 1521.99 | **3489.65** | 3591.12 | **22.02 MB/s** (wall 3.63 s) |
| Nộp bài 1 MB SB3 × 40 máy `fsync` qua HTTPS TLS (40 MB) | 40 | 2198.41 | 2198.62 | **2198.70** | 2198.95 | **18.15 MB/s** (wall 2.20 s) |
| Bão thử lại trùng khóa 1 MB × 40 máy qua HTTPS TLS | 40 | 695.53 | 695.54 | **695.81** | 695.84 | — |

- **Tài nguyên đo được (Hub + 40 client giữ bộ đệm trong cùng 1 tiến trình):** Tổng wall **7.71 s**, Peak RSS RAM **461.43 MB**, CPU **7211.44 ms**.
- **Dự kiến giới hạn băng thông phòng Tin 40 máy (hiệu suất dây ~75%):**
  - Uplink máy GV **100 Mbps** (~9.4 MB/s): phát 2 MB → 40 máy ~**8.5s**, thu 1 MB × 40 máy ~**4.3s**, phát 10 MB → 40 máy ~**42.6s** → khuyến nghị giữ tệp ≤ 5 MB hoặc phát theo tổ khi chiếu Veyon.
  - Uplink máy GV **1 Gbps** (~94 MB/s): phát 2 MB → 40 máy ~**0.85s**, thu 1 MB × 40 máy ~**0.43s**, phát 10 MB → 40 máy ~**4.3s**.

---

## 3. Bằng chứng kiểm chứng Veyon Core GPLv2 trên Linux OS thật (`scripts/probe-veyon.js`)

Chi tiết tại [`evidence/veyon-probe-evidence.json`](./evidence/veyon-probe-evidence.json):
- Xác minh nhị phân thật `veyon-cli 4.7.5` GPLv2 (>= 4.5.0) trên Ubuntu 24.04 VM cô lập: 34 tính năng & 26 plugin miễn phí, **0 add-on thương mại**.
- Xác minh cổng an toàn mặc định (`realOsFailsafeVerified=false`) chặn lệnh `lock` với **`503 REAL_OS_CONTROL_GATED`**.
- Xác minh kiểm tra trung thực (`dryRun=false` tới `127.0.0.1:19999`): trả `ok: false, real_os_control: false`.

---

## 4. Điều CHƯA kiểm chứng ở M2 (Trung thực, chờ D nghiệm thu 2 máy Windows thật)

1. **Chưa chạy cài đặt/gỡ cài đặt và `veyon-wcli.exe` trên 2 máy Windows 10/11 64-bit vật lý** (Windows Firewall, UAC/Secure Desktop, chiếu & xem hỗ trợ VNC thực tế qua mạng LAN thật). Kịch bản kiểm tra sẵn sàng tại [`windows/TEST-2-WINDOWS-PC.md`](./windows/TEST-2-WINDOWS-PC.md) và [`windows/verify-2pc-windows.ps1`](./windows/verify-2pc-windows.ps1).
2. **Chưa xác minh fail-safe tự mở khóa ở mức OS trên Windows thật** → mặc định giữ tắt điều khiển OS thật (`real_os_failsafe_verified=false`) để bảo vệ người dùng thật.
3. **Chưa đo thực tế trên switch & dây mạng vật lý của phòng Tin** (con số băng thông 100 Mbps / 1 Gbps mới là dự báo từ thử tải loopback TLS).
4. **Giao diện hiện tại vẫn là bản tạm đủ dùng** để kiểm chức năng; thiết kế đồ họa chính thức thuộc quyền chủ trì của M ([`UI-HANDOVER-FOR-M.md`](./UI-HANDOVER-FOR-M.md)).


## 3. Rà soát độc lập D M3 (25/12)

Giữ kết quả checkpoint An ở trên làm bằng chứng lịch sử. Bộ kiểm mới bổ sung `tests/m3-boundary.test.js` vào portable suite; phép thử hòa tuyệt đối từ đồng hồ Hub cố định chuyển sang ca D-M3-03 (không còn giả lập giờ phản hồi do client khai). Các ca:
- D-M3-01: thứ tự nháp; retry giống nội dung; xung đột cùng seq; giá trị seq không hợp lệ; hết giờ không ghi đè.
- D-M3-02: đồng hồ sau restart; thời gian cục bộ không đáng tin; chỉ trong ân hạn có thể nhận chưa xác thực và chờ GV duyệt; quá hạn từ chối.
- D-M3-03: thời gian Hub, hòa chính xác, hết vòng, retry và replay qua vòng mới/sau restart.
- D-M3-04: replay qua phase cứu trợ cùng số vòng.
- D-M3-05: HTTPS kết thúc/đổi tiết, đóng thi/game, giữ bài và không nhận tác vụ tiết cũ; cổng OS vẫn tắt.

Xem kết quả và giới hạn tại [evidence/d-m3-final/README.md](evidence/d-m3-final/README.md).

---

## 5. Bộ kiểm thử & Thử tải M4 (Module 07, 08, 09, 10 — Portable + HTTPS TLS 40 Client Đa phòng)

### 5.1. Ma trận kiểm thử M4 (`tests/m4-ops.test.js` — 5/5 PASS & `tests/m4-sync.test.js` — 5/5 PASS; Tổng Portable = 57/57 × 3 = 171/171 PASS)

| Mã TC | Hạng mục M4 được kiểm chứng | Kết quả (3/3 lượt) |
|---|---|---|
| **M4O-01** | Đa phòng bền vững qua restart Hub (`rooms-registry.json`, `light/balanced/high`) & phân quyền từng phòng nghiêm ngặt (chặn đăng nhập phòng ngoài quyền `403`, chặn truy cập chéo phòng `403`, thu hồi phòng có hiệu lực tức thì) | **PASS (3/3)** |
| **M4O-02** | Kiểm hợp đồng `001-quan-li-phong-tin/index.html` read-only (`modified_001: false`), vòng đời báo hỏng `cho -> dang -> xong` + lịch sử bất biến, xuất gói hợp đồng `001`, bền vững qua restart Hub | **PASS (3/3)** |
| **M4O-03** | Tắt/khởi động chỉ mô phỏng (`shutdown_sim`/`reboot_sim`, `real_os_power_executed: false`) có chặn cảnh báo giữ bài (`409 UNSAVED_WORK_WARNING`) khi đang thi & giữ tắt cổng OS thật | **PASS (3/3)** |
| **M4O-04** | Cập nhật Canary giả lập: kiểm SHA-256 gói (`422`), chặn hạ cấp (`409`), chặn mở rộng khi canary lỗi/chưa xác minh (`422`/`409`), xác minh thí điểm → mở rộng có xác nhận → rollback về đúng bản cũ | **PASS (3/3)** |
| **M4O-05** | Sao lưu bền vững SHA-256 (loại bỏ bí mật `secrets_excluded: true`), xem trước diff không chạm dữ liệu sống, chặn bản sao lưu hỏng/sửa lén (`422`), tự động rollback khi lỗi giữa chừng & hoàn nguyên thủ công | **PASS (3/3)** |
| **M4S-01** | Kiểm schema nguồn `A/M1/D1` thực tế read-only từ tệp trên đĩa (`A`/`tht-a`, `M1`, `D1`/`nhch002`), báo trung thực `external_source_not_mounted` khi chưa gắn, chặn schema lỗi (`422`), chặn path traversal (`403`), chặn trộn `production` vào `synthetic` (`403`), 0 sao chép | **PASS (3/3)** |
| **M4S-02** | Chính sách Internet tùy chọn theo tiết mô phỏng (`lan_only`/`allowlist_only`, `real_os_firewall_executed: false`, LAN lõi độc lập) & adapter Google Classroom/Drive/Cloud giả lập (`network_call_made: false`, `real_oauth_used: false`) | **PASS (3/3)** |
| **M4S-03** | Kiểm hợp đồng chính thức `mach-ngoc/assets/data-core.js` read-only (`depends_on_pr10: false`, `modified_mach_ngoc: false`), bảo toàn tuyệt đối điểm `0` / thiếu (`null`) / `Miễn` (`exempt`), idempotency dedup (`200`) & xung đột (`409`) | **PASS (3/3)** |
| **M4S-04** | Chống ghi đè quan sát mới bằng bản cũ **DÙ XUẤT LẠI gói mới** (`exported_at` mới + `idempotency_key` mới vẫn `skipped_stale`), giữ điểm đã chấm khi ô trống trừ khi bật `confirm_clear_scores`, chuyển đúng sang `Miễn` khi có quan sát mới | **PASS (3/3)** |
| **M4S-05** | Hàng đợi đồng bộ offline chịu rớt mạng (`SIMULATED_OFFLINE` → `retry_scheduled`) & khởi động lại Hub, kết nối lại tự đẩy thành công 100% và chạy lại không nhân bản | **PASS (3/3)** |

### 5.2. Tổng hợp cổng `PASS / SKIP / FAIL` tại M4 (HEAD)
- **Linux VM có `veyon-cli 4.7.5` (3 lượt liên tiếp):** `PORTABLE: 57 PASS | 0 SKIP | 0 FAIL` × 3 = **171/171 PASS** · `VEYON OS: 2 PASS | 0 SKIP | 0 FAIL` × 3 = **6/6 PASS** · Gate: `VERIFIED_ON_HOST_CLI_ONLY_WINDOWS_2PC_STILL_OPEN`.
- **Môi trường thiếu Veyon CLI & OpenSSL (`PATH="/nonexistent"`):** `PORTABLE: 57 PASS | 0 SKIP | 0 FAIL` · `VEYON OS: 0 PASS | 2 SKIP | 0 FAIL` · Gate: `SKIPPED_MISSING_VEYON_CLI_GATE_OPEN`.
- **Thử tải 40 client đa phòng M4 HTTPS TLS (`npm run loadtest:m4`):** `ROOM-DEMO-01` (24 máy) + `ROOM-DEMO-02` (16 máy) = **40/40 PASS**; ghép máy p95 **16.75 ms**, heartbeat p95 **123.26 ms**, đánh giá chính sách Internet mô phỏng 40/40 p95 **29.80 ms**, bảo trì+canary+overview **45.79 ms**, đồng bộ Mạch Ngọc 40/40 insert + 40/40 chặn bản cũ xuất lại **62.02 ms**, backup+preview **24.83 ms**; tổng wall **1563.38 ms**, CPU **738.01 ms**, Peak RSS **67.96 MB**.
