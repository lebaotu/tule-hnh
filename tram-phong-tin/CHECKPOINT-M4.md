# CHECKPOINT M4 — Bảo trì & Đa phòng (Module 08, 10) + Internet/Cloud Tùy chọn & Đồng bộ Mạch Ngọc (Module 07, 09)

> **Nhánh làm việc:** `an/tram-phong-tin-m4` (tách trực tiếp từ commit M3 đã được D chốt và duyệt `9501d1b04c5b7cd15cfc5ad33b06bd4416a15355` — PR #15).
> **Phạm vi sửa đổi:** 100% cô lập trong `tram-phong-tin/`. Giữ nguyên hoàn toàn **PR #11–#15**, `main`, `001-quan-li-phong-tin/`, `002-ngan-hang-cau-hoi/`, `003-so-danh-gia-tin-hoc/`, `mach-ngoc/` và mọi sản phẩm hiện hữu. Không phụ thuộc PR #10 chưa nghiệm thu.
> **Ranh giới an toàn:** Không bật điều khiển OS thật (`real_os_failsafe_verified = false`, `real_os_control_enabled = false`); không bật tường lửa OS thật (`real_os_firewall_executed = false`); tắt/khởi động chỉ mô phỏng có cảnh báo giữ bài; Cloud/Google Classroom/Drive là adapter giả lập 100% (`network_call_made = false`, không đăng nhập thật, không VPS, không WAN); 100% dữ liệu kiểm thử là dữ liệu giả (`synthetic`).

---

## 1. Bàn giao theo 2 Checkpoint M4

### Checkpoint 1 — Bảo trì & Vận hành Đa phòng (Module 08 & Module 10) (`7683a8ffd02b88d2b29e945480d6c392a22816e7`)

1. **Vận hành đa phòng & Phân quyền từng phòng ([`src/server/store.js`](./src/server/store.js), [`src/server/auth.js`](./src/server/auth.js), [`src/server/lan-hub.js`](./src/server/lan-hub.js)):**
   - Quản trị tạo/cấu hình phòng (`POST /api/v1/admin/rooms`, `PATCH /api/v1/admin/rooms/:roomId`, chế độ `light` / `balanced` / `high`), bền vững qua restart Hub (`rooms-registry.json`).
   - Phân quyền theo từng phòng (`PATCH /api/v1/admin/users/:username/rooms`): chặn đăng nhập phòng ngoài quyền (`403 ROOM_NOT_ASSIGNED`), chặn truy cập chéo phòng (`403 ROOM_ACCESS_DENIED`), thu hồi phòng có hiệu lực tức thì trên token đang hoạt động.
2. **Bảo trì, Báo hỏng nối hợp đồng `001` read-only & Tắt/Khởi động mô phỏng ([`src/modules/maintenance-ops.js`](./src/modules/maintenance-ops.js)):**
   - Đọc kiểm tra hợp đồng chính thức `001-quan-li-phong-tin/index.html` hoàn toàn read-only (`GET /api/v1/contracts/001`, `modified_001: false`, SHA-256 nguyên vẹn).
   - Phiếu báo hỏng & vòng đời `cho -> dang -> xong` kèm lịch sử chuyển trạng thái bất biến, xuất gói hợp đồng `001` (`GET /maintenance/export-001`), lưu đĩa bền vững `fsync` qua restart Hub.
   - Tắt/khởi động (`POST /maintenance/power-sim` với `reboot_sim`/`shutdown_sim`): gắn nhãn `SIMULATED_ONLY`, `real_os_power_executed: false`, yêu cầu xác nhận 2 bước và **chặn `409 UNSAVED_WORK_WARNING`** khi phát hiện máy đang thi/chơi hoặc còn hàng đợi chưa nộp bài.
3. **Cập nhật Canary giả lập có kiểm version/checksum & rollback:**
   - Đăng ký gói giả lập có SHA-256 & semver (`POST /maintenance/updates/packages`), chặn hạ cấp/cài trùng (`409 DOWNGRADE_OR_SAME_VERSION_BLOCKED`), thí điểm 1–5 máy canary trước, chặn mở rộng khi chưa xác minh hoặc lệch checksum (`422 CANARY_CHECKSUM_MISMATCH`, `409 CANARY_NOT_VERIFIED`), mở rộng có xác nhận tường minh (`confirm: true`), và hoàn nguyên (`rollback`) về đúng phiên bản cũ.
4. **Sao lưu / Xem trước / Khôi phục / Tự động Rollback ([`src/modules/backup-restore.js`](./src/modules/backup-restore.js)):**
   - Tạo snapshot SHA-256 bền vững (loại bỏ sạch `password_hash`, khóa ký và khóa riêng TLS — `secrets_excluded: true`), hỗ trợ xem trước diff (`POST /admin/backups/:id/preview`) không chạm dữ liệu sống.
   - Chặn bản sao lưu hỏng/bị sửa đổi (`422 BACKUP_CHECKSUM_MISMATCH`) với 0 ảnh hưởng dữ liệu sống; tự động tạo điểm hoàn nguyên `pre_restore_rollback` trước khi khôi phục và **tự động rollback toàn bộ bộ nhớ + đĩa** nếu lỗi xảy ra giữa chừng; hỗ trợ hoàn nguyên thủ công (`POST /admin/backups/rollback`).
- **Kết quả Checkpoint 1 (`7683a8f`):** `PORTABLE: 52 PASS | 0 SKIP | 0 FAIL` · `VEYON OS: 2 PASS | 0 SKIP | 0 FAIL` (**54/54 PASS**).

### Checkpoint 2 — Internet/Cloud Tùy chọn Mô phỏng, Đồng bộ Mạch Ngọc & Kiểm Schema Thực `A/M1/D1` (Module 07 & Module 09)

1. **Hoàn thiện kiểm schema nguồn `A/M1/D1` thực tế read-only ([`src/modules/question-bank-ref.js`](./src/modules/question-bank-ref.js)):**
   - Bổ sung `validateAM1D1Schema()` và `inspectAM1D1SourceFile()` đọc trực tiếp tệp JSON nguồn `A` (`tht-a`), `M1` (ma trận nhận biết), `D1` (`nhch002` / `soan-de-tin`) trên đĩa ở chế độ read-only (`copied: false`, tính `source_sha256`, chặn path traversal `403 PATH_OUTSIDE_ALLOWED_ROOT`, chặn schema lỗi `422 INVALID_AM1D1_SCHEMA`, chặn trộn `production` vào `synthetic` `403 DATASET_KIND_ISOLATION`).
   - Báo trung thực `status: "external_source_not_mounted"`, `available: false`, `file_verified: false` khi nguồn ngoài chưa được gắn tệp thực trong repo `tule-hnh` (không giả lập `available: true` như bản inline).
2. **Module 07 — Chính sách Internet tùy chọn mô phỏng & Cloud Connector giả lập ([`src/modules/internet-policy.js`](./src/modules/internet-policy.js)):**
   - Chính sách tài nguyên theo tiết (`lan_only` / `allowlist_only` / `guided_web`) hoàn toàn mô phỏng (`real_os_firewall_executed: false`, `lan_core_independent: true`); mất Internet không gián đoạn lõi LAN.
   - Adapter giả lập `mach_ngoc_sim`, `google_classroom_sim`, `google_drive_sim`, `cloud_sync_sim` (`simulated: true`, `network_call_made: false`, `real_oauth_used: false`).
3. **Module 09 — Đồng bộ Mạch Ngọc & Hàng đợi Offline Chống Ghi đè Bản cũ ([`src/modules/mach-ngoc-sync.js`](./src/modules/mach-ngoc-sync.js)):**
   - Kiểm chứng read-only trực tiếp hợp đồng chính thức `mach-ngoc/assets/data-core.js` (`GET /api/v1/contracts/mach-ngoc`: `schema: "tule-bo-nao"`, `schemaVersion: 1`, `modified_mach_ngoc: false`, `depends_on_pr10: false`).
   - Hàng đợi offline bền vững (`fsync` + atomic rename) có `idempotency_key` (trùng nội dung → `200 deduplicated`, khác nội dung → `409 SYNC_IDEMPOTENCY_CONFLICT`), `version`, `source`, `school_year`, `preview` trước khi `confirm` + `expected_checksum`, tự lập lịch retry (`retry_scheduled`) khi offline và sống sót qua khởi động lại Hub.
   - **Bảo toàn tuyệt đối 3 trạng thái `0` / `missing (null)` / `exempt (Miễn)`:** không ép `null` hay `Miễn` về `0`, không làm mất điểm `0` thật; giữ điểm cũ đã chấm nếu gói mới chỉ gửi ô trống trừ khi xác nhận riêng (`confirm_clear_scores: true`).
   - **Chống ghi đè quan sát mới bằng bản cũ DÙ XUẤT LẠI:** so sánh theo `observed_at` + `observation_revision` thực của từng quan sát (không phụ thuộc `exported_at` hay `idempotency_key` mới), nên gói cũ xuất lại vẫn bị chặn (`skipped_stale`).

---

## 2. Kết quả kiểm thử hồi quy toàn M1–M4 & Thử tải 40 Client Đa phòng HTTPS TLS

### 2.1. Hồi quy toàn bộ M1 + M2 + M3 + M4 (3 lượt liên tiếp + Kiểm cổng `SKIP` thiếu Veyon)

| Môi trường kiểm thử | PORTABLE SUITE (47 M1–M3 + 5 M4 Ops + 5 M4 Sync) | VEYON OS SUITE | VEYON OS GATE |
|---|---|---|---|
| **Linux VM cô lập (có `veyon-cli 4.7.5`, 3 lượt liên tiếp)** | **57 PASS \| 0 SKIP \| 0 FAIL** × 3 = **171/171 PASS** | **2 PASS \| 0 SKIP \| 0 FAIL** × 3 = **6/6 PASS** | `VERIFIED_ON_HOST_CLI_ONLY_WINDOWS_2PC_STILL_OPEN` |
| **Giả lập thiếu Veyon & OpenSSL (`PATH="/nonexistent"`)** | **57 PASS \| 0 SKIP \| 0 FAIL** | **0 PASS \| 2 SKIP \| 0 FAIL** | **`SKIPPED_MISSING_VEYON_CLI_GATE_OPEN`** |

### 2.2. Thử tải 40 Client Đa phòng M4 qua HTTPS TLS (`npm run loadtest:m4`)

Chi tiết tại [`evidence/loadtest-40-m4-report.json`](./evidence/loadtest-40-m4-report.json) và [`evidence/loadtest-40-m4-report.md`](./evidence/loadtest-40-m4-report.md):
- **Đa phòng:** `ROOM-DEMO-01` (24 máy) + `ROOM-DEMO-02` (16 máy) = **40/40 máy online** qua HTTPS TLS (Room CA):
  - Ghép cặp 40 máy: p95 **16.75 ms** · Heartbeat 40 máy: p95 **123.26 ms**.
  - Module 07 Đánh giá chính sách Internet mô phỏng (40 lượt đồng thời): **40/40 PASS**, p95 **29.80 ms**.
  - Module 08 Báo hỏng + Canary thí điểm/xác minh/mở rộng + Tổng quan đa phòng: **PASS** (**45.79 ms**).
  - Module 09 Đồng bộ 40 HS Mạch Ngọc (bảo toàn 0/thiếu/Miễn) + Chặn 40/40 bản cũ xuất lại: **40/40 insert · 40/40 skip stale** (**62.02 ms**).
  - Module 10 Sao lưu SHA-256 + Xem trước: **PASS** (**24.83 ms**).
- **Tài nguyên:** Tổng wall **1563.38 ms** · CPU **738.01 ms** · Peak RSS RAM **67.96 MB**.
- **Hồi quy tải M1/M2/M3:** `loadtest` (M1 40/40), `loadtest:large` (M2 40/40 HTTPS TLS tệp lớn), `loadtest:m3` (M3 40/40 thi + 240/240 lượt chơi HTTPS TLS) **đều PASS 100%**.

---

## 3. Phân loại trung thực & Giới hạn chưa kiểm (KHÔNG tuyên bố đã hoàn tất sản phẩm)

- **Đã kiểm trên Linux OS cô lập (dữ liệu giả `synthetic`):** 57 ca portable M1–M4 + 2 ca Veyon CLI thật, HTTPS TLS nội bộ thuần Node.js, lưu đĩa bền vững `fsync` qua restart Hub/Agent, kiểm read-only hợp đồng thực của `001`, `002`, `mach-ngoc` và tệp nguồn `A/M1/D1` trên đĩa.
- **MÔ PHỎNG:** Tắt/khởi động máy (`reboot_sim`/`shutdown_sim`), chính sách tài nguyên Internet theo tiết, cập nhật phần mềm canary, adapter Google Classroom / Google Drive / Cloud, và tải 40 client trên loopback `127.0.0.1`.
- **CHƯA KIỂM / CÒN MỞ (Cần bước tiếp theo riêng biệt):**
  1. **Điều khiển OS thật (`veyon-real`) vẫn TẮT** (`real_os_failsafe_verified = false`) cho đến khi D nghiệm thu 2 máy Windows 10/11 64-bit thực tế.
  2. **Giao diện HS làm bài/chơi và giao diện GV chính thức (M1–M4)** chưa hoàn thiện — thuộc phạm vi thiết kế mỹ thuật và tích hợp riêng với **M**; chưa kiểm E2E trên UI thực của HS/GV.
  3. **Mạng vật lý phòng Tin trường học (switch/dây mạng 40 máy thật)** và kết nối nguồn `A/M1/D1` thật ngoài repo (`tule68/tht-a`, `baotu-ai/soan-de-tin`) chưa chạy thực địa. Không cài lên máy trường, không mở WAN, không mua VPS/Cloud.
