# CHECKPOINT M3 — Module 05 (Kiểm tra/Thi LAN) & Module 06 (Trò chơi LAN 3 Cơ chế)

> **Nhánh làm việc:** `an/tram-phong-tin-m3` (tách trực tiếp từ commit M2 đã được D chốt và duyệt `2c6c0cf7bb83a79a82cee275e4e9da3cc80f19fa` trên nhánh `codex/tram-phong-tin-m2-d-fix`).
> **Phạm vi sửa đổi:** 100% cô lập trong `tram-phong-tin/`. Giữ nguyên hoàn toàn **Draft PR #11**, **PR #12**, **PR #13**, `main`, `001-quan-li-phong-tin/`, `002-ngan-hang-cau-hoi/`, `mach-ngoc/` và mọi sản phẩm hiện hữu.
> **Ranh giới an toàn:** Không bật điều khiển OS thật (`real_os_failsafe_verified = false` giữ nguyên cho đến nghiệm thu Windows 2 máy); không cài lên máy trường; không mở WAN; không dùng VPS/Cloud; 100% kiểm thử chạy bằng dữ liệu giả (`synthetic`).

---

## 1. Bàn giao theo 2 Checkpoint M3

### Checkpoint 1 — Tham chiếu Kho Câu hỏi Read-Only & Module 05: KIỂM TRA / THI LAN (`68ab379a829a64ea02f055d24f7dcba8e2bde158`)

1. **Kiểm tra schema thực & Tham chiếu read-only kho `002` / `A/M1/D1` (KHÔNG sao chép ngân hàng gốc):**
   - Đã kiểm schema thực của `002-ngan-hang-cau-hoi/ngan-hang-cau-hoi.json` (`phienBan: "master-2026-12-14-v5.6"`, 1.233 câu, lớp 3–5, 3 mức `Nhận biết` / `Kết nối` / `Vận dụng`, 4 lựa chọn `luaChon`, `dapAn: 0..3`, `trangThai: "Đã duyệt"`).
   - [`src/modules/question-bank-ref.js`](./src/modules/question-bank-ref.js): Bộ đọc tham chiếu read-only (`GET /api/v1/question-banks`), chuẩn hóa `002`, gói `A/M1/D1` và bộ mẫu [`src/data/synthetic-bank.js`](./src/data/synthetic-bank.js) về hợp đồng `QuestionItemV1`; chặn trộn dữ liệu thật (`production`) vào phiên mẫu (`synthetic`) với `403 DATASET_KIND_ISOLATION`; tước sạch `answer_key`/`explanation` trước khi trả về máy HS.
2. **Động cơ thi LAN bền vững ([`src/modules/exam-engine.js`](./src/modules/exam-engine.js) + `LanHubServer` + `StudentAgent`):**
   - GV tạo phiên thi (`POST /exams`) theo phòng/phiên hoạt động, chọn nguồn đề/thời gian/ân hạn/phạm vi máy (tự chặn máy `revoked` ở `single` `403` và loại khỏi `group`/`all`).
   - HS vào thi (`POST /exams/:id/join`) bằng mã `exam_code` + token thiết bị trong phạm vi; nhận mã đề xáo trộn xác định (`variant_code`), đồng hồ đồng bộ Hub (`clock`) và **0 rò rỉ đáp án**.
   - Lưu nháp cục bộ (`vault/exams/<examId>-draft.json`) + đồng bộ Hub (`POST /autosave` có `draft_seq` đơn điệu) → sống sót qua rớt mạng, khởi động lại `StudentAgent` và khởi động lại Hub.
   - Nộp bài bền vững (`POST /submit`, `fsync` + atomic rename) kèm `receipt_id` & SHA-256: gửi lại cùng `client_submission_id` cùng nội dung → `200 deduplicated: true`; khác nội dung → **`409 EXAM_SUBMISSION_CONFLICT`**; nộp mới khi đã nộp → **`409 EXAM_ALREADY_SUBMITTED`**.
   - Hết giờ (timeout): chặn vào thi mới & nộp quá hạn sau ân hạn (`409`); đóng phiên thi (`POST /close`) tự chốt bản nháp gần nhất (`auto_finalized_on_timeout`) để không mất bài HS.
   - Chấm quy tắc xác định đủ 4 dạng (`mcq_single`, `mcq_multi`, `true_false`, `short_exact`; **`ai_auto_graded: false`**), mặc định `pending_teacher_review`, GV duyệt/điều chỉnh (`POST /review/:deviceId`) và xuất kết quả (`GET /export?format=json|csv`, `StandardEnvelopeV1`).
   - Tín hiệu rời trang (`POST /signals`): gắn chặt `advisory_only: true`, `auto_penalized: false`, `auto_cheating_verdict: false`; **chặn tuyệt đối** `keystroke`/`webcam`/`screenshot`/`audio` (`400 PRIVACY_VIOLATION_BLOCKED`).
- **Kết quả Checkpoint 1 (`68ab379`):** `PORTABLE: 39 PASS | 0 SKIP | 0 FAIL` · `VEYON OS: 2 PASS | 0 SKIP | 0 FAIL` (Tổng 41/41 PASS).

### Checkpoint 2 — Module 06: TRÒ CHƠI LAN 3 Cơ chế thực, Giao diện tạm & Hồi quy Toàn M3

1. **3 Cơ chế trò chơi LAN thực khác nhau ([`src/modules/game-engine.js`](./src/modules/game-engine.js) — tái sử dụng ngân hàng câu hỏi, không chép game ngoài):**
   - **Cơ chế 1 — Đấu cá nhân (`individual_race` — Đường Đua Tốc Độ):** Điểm cơ bản + thưởng tốc độ theo đồng hồ Hub + thưởng chuỗi đúng (`streak`), phân hạng rõ `score -> correct_count -> total_response_ms` và gắn nhãn đồng hạng thật (`is_tied: true`), chống gửi trùng/sửa đáp án (`409 GAME_ANSWER_ALREADY_LOCKED`), hỗ trợ mất mạng & nối lại vòng hiện tại (`GET /games/:id/me`).
   - **Cơ chế 2 — Đội hợp tác (`team_coop` — Tiếp Sức Đồng Đội):** Chia đội theo tổ (`TO-1`..`TO-5` hoặc tùy chỉnh), tính tỷ lệ chính xác đội + thưởng đồng thuận (`synergy_unlocked: +50`), **tự động điều chỉnh mẫu số theo thành viên đang online khi 1 máy rớt mạng thật** (`offline_excluded`) để không làm nghẽn hay oan điểm đội, lưu bền vững qua restart Hub.
   - **Cơ chế 3 — Cả lớp cùng chinh phục (`class_quest` — Cả Lớp Vượt Trạm):** Cả lớp chung mục tiêu vượt các trạm kiến thức (`target_accuracy_pct` trên tập máy online), có thanh khiên (`shields_remaining`) và **Vòng Cứu Trợ hợp tác (`rescue_active`)** dùng câu hỏi dự phòng khi hụt ngưỡng, kết thúc rõ `victory` / `partial_victory` / `needs_review`.
2. **Giao diện tạm & Bàn giao UI cho M:**
   - Bổ sung 2 thẻ quản trị tạm thời có nối API thật trong [`src/console/index.html`](./src/console/index.html) & [`src/console/app.js`](./src/console/app.js) (không có nút giả).
   - Cập nhật hợp đồng trạng thái M3 vào [`UI-HANDOVER-FOR-M.md`](./UI-HANDOVER-FOR-M.md) để M chủ trì thiết kế đồ họa chính thức.

---

## 2. Kết quả kiểm thử hồi quy toàn M3 & Thử tải 40 học sinh HTTPS TLS

### 2.1. Hồi quy toàn bộ M1 + M2 + M3 (3 lượt liên tiếp + Kiểm tra cổng SKIP thiếu Veyon)

| Môi trường kiểm thử | PORTABLE SUITE (33 M1/M2 + 6 Exam + 3 Game) | VEYON OS SUITE | VEYON OS GATE |
|---|---|---|---|
| **Linux VM cô lập (có `veyon-cli 4.7.5`, 3 lượt liên tiếp)** | **42 PASS \| 0 SKIP \| 0 FAIL** × 3 = **126/126 PASS** | **2 PASS \| 0 SKIP \| 0 FAIL** × 3 = **6/6 PASS** | `VERIFIED_ON_HOST_CLI_ONLY_WINDOWS_2PC_STILL_OPEN` |
| **Giả lập thiếu Veyon & OpenSSL (`PATH="/nonexistent"`)** | **42 PASS \| 0 SKIP \| 0 FAIL** | **0 PASS \| 2 SKIP \| 0 FAIL** | **`SKIPPED_MISSING_VEYON_CLI_GATE_OPEN`** |

### 2.2. Thử tải 40 học sinh M3 qua HTTPS TLS (`npm run loadtest:m3`)

Chi tiết tại [`evidence/loadtest-40-m3-report.json`](./evidence/loadtest-40-m3-report.json) và [`evidence/loadtest-40-m3-report.md`](./evidence/loadtest-40-m3-report.md):
- **Module 05 Thi LAN (40 HS đồng thời qua HTTPS TLS):** `40/40` vào thi (p95 **270.92 ms**), `40/40` tự lưu nháp (p95 **290.37 ms**), `40/40` nộp bền vững `fsync` (p95 **387.03 ms**), `40/40` bão retry trùng khóa chống trùng (p95 **26.07 ms**).
- **Module 06 Trò chơi LAN (40 HS × 2 vòng = 80 lượt trả lời / cơ chế qua HTTPS TLS):**
  - `individual_race`: **80/80 OK**, p95 **394.77 ms**
  - `team_coop`: **80/80 OK**, p95 **407.26 ms**
  - `class_quest`: **80/80 OK**, p95 **403.57 ms**, kết quả `victory` (`2/2` trạm, `400` XP)
- **Tài nguyên đo được:** Tổng wall **3.49 s** · CPU **1280.84 ms** · Peak RSS RAM **77.98 MB**.
- **Hồi quy tải M1/M2:** `npm run loadtest` (40/40 PASS) & `npm run loadtest:large` (40/40 HTTPS TLS 80 MB tải + 40 MB nộp `fsync` PASS) giữ nguyên 100%.

---

## 3. Phân loại bằng chứng trung thực & Giới hạn còn lại

- **KIỂM TRÊN OS THẬT (Linux VM cô lập):** Toàn bộ 42 ca portable + 2 ca Veyon CLI thật, HTTPS TLS thuần Node.js, lưu đĩa bền vững `fsync` qua restart Hub/Agent, đọc kiểm tra schema thực `002-ngan-hang-cau-hoi/ngan-hang-cau-hoi.json` (read-only, 0 sao chép).
- **MÔ PHỎNG:** Thử tải 40 HS thi & chơi trên loopback `127.0.0.1`; toàn bộ câu hỏi/tài khoản trong kiểm thử đều là dữ liệu giả (`synthetic`).
- **GIỚI HẠN / CHƯA KIỂM (Giữ nguyên cổng nghiệm thu):**
  1. Điều khiển OS thật (`veyon-real`) **vẫn giữ TẮT** (`real_os_failsafe_verified = false`) cho đến khi D nghiệm thu trên 2 máy Windows 10/11 64-bit thật.
  2. Chưa đo trên switch vật lý trường học và chưa có giao diện chính thức do M thiết kế.
  3. Chưa triển khai M4 (Bảo trì, Internet tùy chọn, đồng bộ Cloud/Mạch Ngọc 2 chiều).
