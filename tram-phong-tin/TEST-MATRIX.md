# TEST-MATRIX — Ma trận kiểm thử & Bằng chứng M0/M1 (Sau khắc phục 5 hạng mục nghiệm thu của D)

> **Môi trường kiểm chứng:** Linux Ubuntu 24.04 VM cô lập (`Linux 6.18.65 x64`, 4 vCPU, Node.js `v22.23.5`), mạng loopback `127.0.0.1`, dữ liệu mẫu (`synthetic`), lưu trữ bền vững trên đĩa (`fsync` + atomic rename).
> **Tái chạy tự động:** `cd tram-phong-tin && npm test && npm run loadtest && npm run probe:veyon`.

---

## 1. Ma trận kiểm thử tự động hồi quy (`tests/core.test.js` + `tests/hardening.test.js` — 19/19 PASS × 5 lần liên tiếp = 95/95, 0 lỗi, 0 race)

### 1.1. Bộ kiểm thử lõi gốc (`tests/core.test.js` — 12/12 PASS)

| Mã TC | Nhóm chức năng / Bảo mật | Phạm vi thực tế | Kết quả (5/5 lần chạy) |
|---|---|---|---|
| **TC01** | Đăng ký máy dùng mã 1 lần (`enrollment_code`) & từ chối tái sử dụng / sai `device_id` | API thật trên `127.0.0.1` | **PASS (5/5)** |
| **TC02** | Định tuyến chính xác: 1 máy (`M01`), nhóm (`Tổ 1`), toàn phòng — có Command ACK, không ảnh hưởng `M02`/`M09` ngoài phạm vi | `LanHubServer` + 3 `StudentAgent` | **PASS (5/5)** |
| **TC03** | Phân phối gói học liệu SB3/JSON có SHA-256 + xác minh & lưu cục bộ phía agent + từ chối checksum hỏng (`400`) | End-to-end TCP/SSE + đĩa cục bộ | **PASS (5/5)** |
| **TC04 & TC05** | Lưu bài cục bộ khi mất mạng LAN → reconnect tự nộp bền vững (`durable: true`) có `receipt_id` & SHA-256 → gửi lại trùng `client_submission_id` trả `deduplicated: true`, không nhân bản | `StudentAgent` cắt mạng + đĩa bền vững | **PASS (5/5)** |
| **TC06** | Từ chối ngoài quyền: HS gọi lệnh GV (`403`), GV phòng 1 đọc phòng 2 (`403`), `M01` giả mạo `M02` (`403`), token đã thu hồi (`401`), chặn bind `0.0.0.0` và `192.168.1.20` | RBAC + Scope + Revoke + Loopback-only guard | **PASS (5/5)** |
| **TC07** | Khóa hàng loạt & tắt máy yêu cầu xác nhận 2 bước (`428` nếu thiếu → `confirmation_token` dùng 1 lần → replay bị chặn) | 2-step confirmation gate | **PASS (5/5)** |
| **TC08** | Mở khóa + bỏ focus + dừng chia sẻ fail-safe tự động khi kết thúc tiết (`ket_thuc`) VÀ khi mất mạng LAN (xác nhận trên Hub + Adapter + Agent, loại bỏ hoàn toàn race) | Deterministic failsafeTimer + Command ACK | **PASS (5/5)** |
| **TC09** | Chia sẻ màn hình gắn cờ thông báo `MINH BẠCH` tới máy nhận và xóa tức thì khi bấm Dừng chia sẻ | SSE real-time banner | **PASS (5/5)** |
| **TC10** | Quét tự động tệp nhật ký kiểm toán (`audit.jsonl`): **0 bí mật/token/mật khẩu/mã đăng ký** lọt ra, có `[REDACTED]` | Quét tệp JSONL thật trên đĩa | **PASS (5/5)** |
| **TC11** | `MockControlAdapter` luôn trả `mode: "MÔ PHỎNG"`, `simulated: true`; `VeyonCliAdapter` dựng lệnh `execFile` không shell và chặn host injection | Unit + API health | **PASS (5/5)** |
| **TC12** | Liên thông Mạch Ngọc / 001: gói v1 đủ 11 trường chuẩn; `AntiStaleWatermarkGuard` chặn gói `seq` cũ và chặn trộn `synthetic`/`production` | Schema validator + Watermark guard | **PASS (5/5)** |
| **TC13** | Tiến trình hệ điều hành độc lập (`src/agent/run-agent.js`) khởi chạy qua `child_process.spawn`, đăng ký & kết nối TCP thật tới `LanHubServer` | Real Linux OS child process | **PASS (5/5)** |

### 1.2. Bộ kiểm thử khắc phục các hạng mục nghiệm thu của D (`tests/hardening.test.js` — 7/7 PASS)

| Mã TC | Hạng mục của D được kiểm chứng | Kết quả (5/5 lần chạy) |
|---|---|---|
| **D1** | Lưu nguyên tệp nhị phân + SHA-256 + biên nhận bền vững trên đĩa (`fsync` + atomic rename); **dừng hẳn và khởi động lại Hub** vẫn nạp lại đúng biên nhận và tải lại đúng từng byte qua `GET /submissions/:receiptId/download`; không xóa `offline-queue.json` nếu chưa nhận `durable: true`; thử nộp song song (`Promise.all`) khi reconnect không mất/không trùng | **PASS (5/5)** |
| **D2** | Package ACK từ chối `403` máy ngoài danh sách phát; bài nộp kiểm chặt đúng gói (`404`), đúng máy nhận gói (`403`), đúng phiên (`409`); cùng `client_submission_id` nhưng khác nội dung trả **`409 CONFLICT` (`SUBMISSION_ID_CONFLICT`)**, không trả biên nhận cũ | **PASS (5/5)** |
| **D3** | Thu hồi quyền (`revoke`) đóng ngay luồng SSE đang mở (`closed_sse_streams >= 1`) và chặn lệnh kế tiếp (`401`); heartbeat `401`/`403` và HTTP timeout thật (tarpit server) tự mở khóa + bỏ focus + dừng chia sẻ; cả kết thúc tiết (`ket_thuc`) và chuyển phiên (`/session/new`) đều giải phóng thực ở Hub + Adapter + Agent và vô hiệu hóa token phiên cũ (`403`) | **PASS (5/5)** |
| **D4** | Tách `desired_state` (kèm `desired_state_version`) và `reported_state` (kèm `applied_state_version`), có `POST /commands/:id/ack`; tiêm heartbeat cũ (`heartbeat_seq` / `applied_state_version` thấp hơn) bị bỏ qua (`stale_state_ignored: true`), không ghi đè trạng thái mới | **PASS (5/5)** |
| **D5** | Bootstrap mẫu (`/api/v1/auth/teacher-session`) bắt buộc loopback + `synthetic` (trả `403` khi `datasetKind === "production"`); chặn bind LAN thực (`192.168.x.x`, `10.x.x.x`) ngay cả khi đặt `ALLOW_LAN_BIND=1` vì chưa có TLS + auth thật; watermark liên thông bền vững trên đĩa qua restart và chặn gói chéo phòng (`403`) | **PASS (5/5)** |
| **D6** | Thiết bị đã `revoke` (`M01`) bị chặn `lock`/`focus_on`/`notice`/`screenshare/start` (`403 DEVICE_REVOKED`) **TRƯỚC khi gọi adapter** (`adapter.history.length` không tăng, trạng thái adapter giữ nguyên `unlocked`/`idle`); lệnh nhóm/phòng tự loại `M01` (`skipped_revoked`) và áp dụng đúng cho máy hợp lệ còn lại (`M02`); thao tác giải phóng an toàn (`unlock`/`focus_off`/`screenshare/stop`) vẫn được phép | **PASS (5/5)** |
| **D7** | Sau `stage = ket_thuc` (`session.active = false`), chặn `lock`/`focus_on`/`notice`/`power_shutdown`/`commands/confirm`/`screenshare/start` (`409 SESSION_INACTIVE`) **TRƯỚC khi gọi adapter** (adapter & agent đều giữ `unlocked`/`idle`); vẫn cho phép `unlock`/`focus_off`/`screenshare/stop` an toàn và mở lại bình thường khi kích hoạt lại phiên | **PASS (5/5)** |

---

## 2. Kết quả thử tải 40 Client mô phỏng có ghi bền vững đĩa (`scripts/loadtest-40.js`)

Chi tiết đầy đủ lưu tại [`evidence/loadtest-40-report.json`](./evidence/loadtest-40-report.json) và [`evidence/loadtest-40-report.md`](./evidence/loadtest-40-report.md).

- **Điều kiện chạy:** 40 client mô phỏng (`M01–M40`) trên loopback `127.0.0.1` (Linux VM 4 vCPU, Node `v22.23.5`), **bật ghi bền vững trên đĩa (`fsync` + atomic rename)** cho gói học liệu, bài nộp 32 KB và biên nhận.
- **Xác minh đúng đắn dưới tải:**
  - `40/40` máy đăng ký và trực tuyến (`0` lỗi trên 400 lượt heartbeat).
  - `40/40` bài nộp 32 KB đồng thời ghi bền vững (`durable_submissions_verified: 40`), `0` lỗi.
  - `40/40` lượt bão thử lại trùng khóa đồng thời được chống trùng (`deduplicated: true`, không nhân bản).

| Kịch bản tải | Số lượt | Trung bình (ms) | p50 (ms) | **p95 (ms)** | p99 (ms) | Max (ms) |
|---|---:|---:|---:|---:|---:|---:|
| Đăng ký 40 máy (`enrollment`) | 40 | 1.91 | 1.51 | **3.70** | 5.61 | 5.61 |
| Heartbeat đồng thời 40 máy × 10 vòng | 400 | 36.83 | 34.59 | **58.99** | 66.86 | 69.03 |
| Gửi lệnh toàn phòng 40 máy (`commands_all40`) | 12 | 2.29 | 2.08 | **4.75** | 4.75 | 4.75 |
| Xác nhận gói học liệu 64 KB có ghi đĩa (`package_ack_40`) | 40 | 246.86 | 247.13 | **251.60** | 252.40 | 252.40 |
| Nộp bài 32 KB đồng thời 40 máy có `fsync` đĩa (`submission_32kb_40`) | 40 | 724.29 | 721.94 | **729.69** | 730.05 | 730.05 |
| Bão thử lại trùng khóa 40 máy (`idempotent_retry_40`) | 40 | 59.59 | 57.12 | **63.09** | 63.54 | 63.54 |

- **Tài nguyên đo được (Hub + driver tạo tải 40 client):**
  - Tổng thời gian kịch bản: **1870.98 ms**
  - Peak RSS RAM: **102.31 MB**
  - CPU tiến trình: **1453.58 ms** (77.69% trên 1 lõi).

---

## 3. Bằng chứng kiểm chứng Veyon trong Linux VM cô lập (`scripts/probe-veyon.js`)

Chi tiết lưu tại [`evidence/veyon-probe-evidence.json`](./evidence/veyon-probe-evidence.json) — đã kiểm chứng nhị phân `veyon-cli 4.7.5` GPLv2 trên Ubuntu 24.04 VM cô lập (34 tính năng & 26 plugin miễn phí, không dùng add-on thương mại).

---

## 4. Điều CHƯA kiểm chứng ở M1 (Trung thực, chờ M2 sau khi D duyệt M1)

1. **Cả An và D đều CHƯA kiểm chứng Veyon thật trên Windows 10/11** (`veyon-wcli.exe`, Windows Firewall, UAC/Secure Desktop, chiếu & điều khiển màn hình VNC thật trên máy vật lý).
2. **Chưa đo trên dây mạng & switch vật lý của phòng Tin** (độ trễ switch thật, phát gói SB3 lớn 5–20 MB và broadcast hình ảnh 40 máy).
3. **Chưa mở LAN thực / chưa triển khai TLS/mTLS nội bộ & xác thực giáo viên thật** (M1 cố ý khóa cứng loopback-only cho đến khi M2 hoàn tất TLS + xác thực thật).
4. **Giữ giao diện M1 tạm:** M sẽ thiết kế giao diện chính thức và đồ họa riêng sau khi D nghiệm thu lõi M1.
