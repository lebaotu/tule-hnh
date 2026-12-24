# CHECKPOINT BÀN GIAO M0/M1 (Cập nhật khắc phục 5 hạng mục nghiệm thu của D)

> **Người thực hiện:** An (Kiến trúc kỹ thuật & Lõi chức năng)
> **Người kiểm định & duyệt:** Thầy Tú (Chủ dự án), D (Kiểm định độc lập lõi), M (Chủ trì đồ họa & UI/UX)
> **Nhánh Git:** `an/tram-phong-tin-m0-m1` (cô lập 100% trong `tram-phong-tin/`, KHÔNG gộp `main`) · **Draft PR #11**

---

## 1. Tóm tắt 5 hạng mục khắc phục theo nghiệm thu độc lập của D

1. **Lưu bền vững trên đĩa + tải lại sau khởi động lại Hub + hàng đợi an toàn khi reconnect song song:**
   - `ClassroomStore` (`src/server/store.js`) ghi nguyên tệp bài nộp nhị phân, gói học liệu và tệp biên nhận JSON bền vững bằng ghi nguyên tử `writeFileDurableSync` (temp file + `fsync` + `rename`) trước khi trả `201 Created` (`durable: true`).
   - Bổ sung endpoint tải lại tệp có kiểm toàn vẹn SHA-256 (`GET /api/v1/rooms/:roomId/submissions/:receiptId/download`).
   - `StudentAgent` (`src/agent/student-agent.js`) tuyệt đối không xóa mục khỏi `offline-queue.json` trước khi nhận biên nhận `durable: true` khớp SHA-256; tuần tự hóa các lượt `flushOfflineQueue()` gọi song song khi reconnect (được kiểm trong `D1`).
2. **Ràng buộc chặt ACK & bài nộp theo danh sách phát/gói/phiên/máy + từ chối xung đột `409`:**
   - `POST /packages/:id/ack` từ chối `403` mọi máy không nằm trong `target_device_ids` và `409` khi lệch phiên.
   - `POST /submissions` kiểm bắt buộc `package_id` tồn tại (`404`), đúng máy được phát (`403`), đúng phiên (`409`); cùng `client_submission_id` nhưng khác nội dung/SHA-256/gói/tên tệp trả **`409 CONFLICT` (`SUBMISSION_ID_CONFLICT`)**, không trả biên nhận cũ (được kiểm trong `D2`).
3. **Thu hồi quyền đóng SSE ngay + fail-safe toàn diện (khóa + focus + chia sẻ) khi 401/403/timeout/kết thúc tiết/chuyển phiên:**
   - `POST /auth/revoke` gọi `closeMatchingSseClients(...)` đóng ngay các kết nối SSE đang mở, chặn lệnh kế tiếp (`401`), đồng thời giải phóng an toàn trên Hub + ControlAdapter.
   - `StudentAgent` xử lý heartbeat `401`/`403` và HTTP timeout thật (`AbortController`) như mất quyền/mất kết nối: tự mở khóa, bỏ focus và dừng chia sẻ màn hình.
   - Bổ sung chuyển phiên (`POST /rooms/:roomId/session/new`): giải phóng thực ở Hub + ControlAdapter + Agent và vô hiệu hóa token giáo viên của phiên cũ (`403`) (được kiểm trong `D3`).
4. **Loại bỏ hoàn toàn race TC08 + tách `desired_state` vs `reported_state` + Command ACK + chống heartbeat cũ ghi đè:**
   - Mỗi thiết bị tách riêng `desired_state` (`desired_state_version`) và `reported_state` (`applied_state_version`), kèm `POST /commands/:id/ack` và `heartbeat_seq` tăng đơn điệu.
   - Heartbeat cũ (`heartbeat_seq` / `applied_state_version` thấp hơn) bị bỏ qua (`stale_state_ignored: true`), không bao giờ ghi đè trạng thái mới (được kiểm trong `D4` + chạy lặp 5/5 lần TC08 đều PASS).
5. **Khóa chặt bootstrap mẫu (loopback + synthetic), chặn LAN thực trước TLS/Auth, phạm vi phòng/phiên & watermark bền vững:**
   - `isSafeLanBindHost` khóa cứng chỉ cho loopback ở M1 (từ chối `192.168.x.x`/`10.x.x.x`/`0.0.0.0` ngay cả khi đặt `ALLOW_LAN_BIND=1` nếu chưa có TLS + xác thực thật).
   - `POST /auth/teacher-session` từ chối `403` nếu không phải loopback hoặc `dataset_kind !== "synthetic"`.
   - Watermark liên thông Mạch Ngọc/001 lưu bền vững trên đĩa qua restart và chặn gói chéo phòng (`403`) (được kiểm trong `D5`).

---

## 2. Kết quả chạy kiểm chứng sau sửa lỗi

- **Lặp 5 lần liên tiếp bộ test đầy đủ (`npm test`):** **5/5 lần PASS · 17/17 ca mỗi lần (tổng 85/85 PASS, 0 FAIL, 0 flaky/race)** — chi tiết tại [`TEST-MATRIX.md`](./TEST-MATRIX.md).
- **Thử tải 40 client có ghi bền vững đĩa (`npm run loadtest`):** **PASS 40/40** (`durable_submissions_verified: 40`, `duplicate_retries_deduplicated: 40`, `0` lỗi) — p95 heartbeat `80.03 ms`, p95 lệnh 40 máy `3.90 ms`, p95 nộp bài 32 KB ghi `fsync` đồng thời 40 máy `667.75 ms`, p95 bão retry `56.58 ms`, Peak RSS RAM `101.58 MB` ([`evidence/loadtest-40-report.md`](./evidence/loadtest-40-report.md)).
- **Giao diện M1:** giữ nguyên giao diện tạm tối giản hiện tại để M thiết kế chính thức ở giai đoạn sau; không tiêu quota cho tính năng M2 trước khi D nghiệm thu lõi M1.
- **Lưu ý trung thực:** Cả An và D **chưa kiểm chứng Veyon thật trên Windows** (vẫn nằm ở mốc M2 sau khi D duyệt M1).
