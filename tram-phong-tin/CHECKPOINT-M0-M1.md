# CHECKPOINT BÀN GIAO M0/M1 — Trạm Điều Hành Phòng Tin

> **Người thực hiện:** An (Kiến trúc kỹ thuật & Lõi chức năng)
> **Người kiểm định & duyệt:** Thầy Tú (Chủ dự án), D (Kiểm định độc lập lõi), M (Chủ trì đồ họa & UI/UX)
> **Nhánh Git:** `an/tram-phong-tin-m0-m1` (tạo từ `main` tại commit `45eb8ce`) · **Chỉ mở Draft PR, không tự gộp `main`.**

---

## 1. Phạm vi thay đổi & Phạm vi giữ nguyên

- **Phạm vi thêm mới:** 100% nằm gọn trong thư mục mới `tram-phong-tin/`.
- **Phạm vi giữ nguyên tuyệt đối (0 dòng sửa):** `main`, `001-quan-li-phong-tin/`, `mach-ngoc/`, `002-ngan-hang-cau-hoi/`, `003-so-danh-gia-tin-hoc/`, `kho-hoc-lieu-anh-sao/`, `xuong-game-anh-sao/`, `005-hanh-trinh-tri-thuc/`, `007-truyen-tri-thuc/`, `009-ngan-ha-lop-em/`, `so-theo-doi/`, `README.md` gốc và mọi thư mục hiện hữu khác.
- **Bảo mật kho công khai:** 100% dữ liệu trong PR là **dữ liệu mẫu (`synthetic`)**, chỉ dùng địa chỉ `127.0.0.1`, tên mẫu `HS-Mẫu-01..40`, mã phòng `ROOM-DEMO-01/02`. Không chứa IP trường, khóa thật, mật khẩu thật hay hồ sơ học sinh thật.

---

## 2. Sơ đồ, Hợp đồng & Kiến trúc bàn giao (M0)

- **Kiến trúc 6 lớp & So sánh Veyon GPLv2 vs Tự viết:** [`ARCHITECTURE.md`](./ARCHITECTURE.md)
  - Chốt **Hybrid Adapter**: tận dụng lõi mở **Veyon GPLv2** (0 đồng, không dùng 6 add-on thương mại) cho tầng truyền màn hình/khóa OS qua `VeyonCliAdapter`, tách biệt hoàn toàn với `LAN Hub` + `Student Agent` đảm nhiệm nghiệp vụ sư phạm.
- **Bản đồ 10 module lớn (đủ nhánh chức năng, trạng thái, scope bảo mật):** [`contracts/modules-map.json`](./contracts/modules-map.json)
- **Hợp đồng dữ liệu có phiên bản v1:** [`contracts/schema-v1.json`](./contracts/schema-v1.json)
  - Mọi gói liên thông Mạch Ngọc & 001 đều có đủ `version`, `source`, `room_id`, `device_id`, `session_id`, `school_year`, `time`, `dataset_kind`, `seq`, `checksum_sha256` kèm cơ chế `AntiStaleWatermarkGuard` chống ghi đè ngược và chặn trộn dữ liệu mẫu/thật.
- **Lộ trình phân kỳ M0–M5:** [`ROADMAP.md`](./ROADMAP.md)

---

## 3. Kết quả kiểm thử & Đo tải 40 Client (M1)

Chi tiết xem tại [`TEST-MATRIX.md`](./TEST-MATRIX.md):

- **Kiểm thử tự động hồi quy (`npm test`):** **12/12 PASS, 0 FAIL** (đăng ký 1 lần, chọn chính xác 1/tổ/toàn phòng, gửi gói SB3/JSON SHA-256, thu bài có receipt, lưu bài offline + reconnect nộp lại không nhân bản, chặn ngoài quyền/chéo phòng/token thu hồi/bind WAN, xác nhận 2 bước khóa hàng loạt, fail-safe mở khóa khi hết tiết & mất mạng, chia sẻ màn hình minh bạch + dừng tức thì, nhật ký kiểm toán 0 rò rỉ bí mật, kiểm tra `MÔ PHỎNG` rõ ràng, chống ghi đè gói cũ, tiến trình OS độc lập `run-agent.js` kết nối loopback TCP thật).
- **Thử tải 40 client mô phỏng (`npm run loadtest`):** **PASS 40/40** (`evidence/loadtest-40-report.json`):
  - Enrollment p95: **5.50 ms** · Heartbeat (40×10 = 400 req) p95: **58.63 ms** · Broadcast command 40 máy p95: **2.94 ms** · Package 64KB ACK (40 máy) p95: **32.96 ms** · Nộp bài 32KB đồng thời 40 máy p95: **64.75 ms** · Bão gửi lại trùng khóa 40 máy p95: **45.66 ms** (`40/40` deduplicated, `0` nhân bản).
  - Peak RSS RAM: **102.18 MB** (trên Linux VM 4 vCPU, Node v22.23.5).
- **Kiểm chứng `veyon-cli` cô lập trên Linux VM (`npm run probe:veyon`):** **PASS** (`evidence/veyon-probe-evidence.json`) — xác nhận trực tiếp `veyon-cli 4.7.5` GPLv2 với 34 tính năng & 26 plugin miễn phí (gồm `AuthKeys`, `WebAPI`, `ScreenLock`, `FullScreenDemo`, `DesktopAccessDialog`), không dùng add-on thương mại.

---

## 4. Ảnh màn hình bằng chứng (100% dữ liệu giả, API thật)

### 4.1. Giao diện sáng 1366 px — Bản đồ lớp học sống (5 dãy × 8 máy, 2 lối đi) + Dòng tiết học + Gói SHA-256 + Biên nhận + Audit lọc bí mật
![M1 Teacher Console Light 1366px](./evidence/screenshots/m1-console-light-1366.png)

### 4.2. Giao diện tối 1366 px — Banner chia sẻ màn hình minh bạch (có nút Dừng ngay) + Hộp xác nhận 2 bước khóa hàng loạt
![M1 Teacher Console Dark Safety 1366px](./evidence/screenshots/m1-console-dark-safety-1366.png)

### 4.3. Kiểm tra bố cục di động 390 px
![M1 Teacher Console Mobile 390px](./evidence/screenshots/m1-console-mobile-390.png)

---

## 5. Điều CHƯA kiểm chứng (cần làm ở M2)

1. Chưa chạy thử trên máy **Windows 10/11 thật** (`veyon-wcli.exe`, Windows Firewall, UAC, độ phân giải 1366/1920 thật).
2. Chưa kiểm chứng **chiếu màn hình / xem VNC thật** qua Veyon giữa 2 máy vật lý (M1 mới kiểm chứng CLI/plugin trên Linux VM cô lập và chạy tầng điều khiển qua `MockControlAdapter` gắn nhãn rõ `MÔ PHỎNG`).
3. Chưa đo băng thông/độ trễ trên **dây mạng và switch vật lý phòng Tin** (đặc biệt khi broadcast hình ảnh hoặc phát gói SB3 lớn 5–20 MB tới 40 máy).
4. Chưa kích hoạt **TLS/mTLS nội bộ LAN** (đã thiết kế sẵn trong Threat Model, triển khai ở M2 khi có mạng thử thật).
5. Chưa có **bộ đồ họa & nhận diện chính thức do M thiết kế** (giao diện M1 là bản chức năng tạm để kiểm lõi và làm nền bố cục cho M).

---

## 6. Quyết định cần Thầy Tú, D và M chốt trước khi sang M2

1. **Thầy Tú (Khảo sát hạ tầng ngày mai):**
   - Xác nhận tốc độ switch phòng Tin (100Mbps hay 1Gbps), mô hình cấp IP (DHCP hay tĩnh theo máy `M01–M40`), hệ điều hành cụ thể trên máy GV & máy HS (Windows 10/11 64-bit?).
   - Xác nhận quyết định **dùng Veyon Core GPLv2 (0 đ, không add-on thương mại)** làm lớp điều khiển màn hình/OS phía dưới `VeyonCliAdapter`.
   - Phê duyệt hướng trải nghiệm hai trụ cột: **Bản đồ lớp học sống (5×8)** + **Dòng tiết học (6 chặng)**.
2. **D (Kiểm định độc lập lõi M1):**
   - Chạy lại độc lập `npm test`, `npm run loadtest`, `npm run probe:veyon` trên máy kiểm định và xác nhận tiêu chí an toàn (RBAC, 2-step confirm, fail-safe unlock, 0 bí mật trong audit, idempotent receipt, chống ghi đè gói cũ).
3. **M (Chủ trì UI/UX & Đồ họa):**
   - Duyệt cấu trúc thông tin của Bản đồ lớp học sống & Dòng tiết học từ bản M1, sau đó thiết kế ngôn ngữ đồ họa riêng (không sao chép LabManager/app ngoài), đồng bộ palette/font tiếng Việt cho đủ 390/820/1280/1366/1920px sáng/tối + chế độ Nhẹ + chế độ in trắng trước khi mở rộng M2.
