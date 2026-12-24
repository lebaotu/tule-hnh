# Trạm Điều Hành Phòng Tin (Tên tạm) — M0/M1 POC

> **Phạm vi nhánh:** `an/tram-phong-tin-m0-m1` · Hoàn toàn cô lập trong thư mục `tram-phong-tin/`. Không chỉnh sửa `main`, `mach-ngoc`, `001-quan-li-phong-tin` hay bất kỳ sản phẩm hiện hữu nào của `lebaotu/tule-hnh`.
> **An toàn công khai:** 100% dữ liệu trong thư mục này là **dữ liệu mẫu (synthetic)** chạy trên loopback `127.0.0.1`. Không có IP thật, tài khoản trường, khóa thật hay hồ sơ học sinh thật.

---

## 1. Tầm nhìn sản phẩm

**Trạm Điều Hành Phòng Tin** là hệ điều hành lớp học **lấy mạng LAN làm lõi** (Internet chỉ là phần mở rộng tùy chọn), quy mô **40 máy/phòng** (`M01`–`M40`), dự phòng mở rộng **nhiều phòng, nhiều giáo viên**, vận hành ổn định ngay cả khi phòng Tin mất Internet hoàn toàn.

Hai điểm nhận diện cốt lõi của trải nghiệm điều hành:
1. **Bản đồ lớp học sống (Live Classroom Map):** Sơ đồ đúng vị trí vật lý phòng Tin (Bàn GV – Bảng/Máy chiếu – Cửa vào; 5 dãy dọc × 8 máy, 2 lối đi), phản ánh trạng thái thực từng máy theo thời gian thực.
2. **Dòng tiết học (Lesson Flow):** Thanh điều phối xuyên suốt 6 chặng của một tiết học: *Vào lớp → Hướng dẫn → Thực hành → Hỗ trợ → Nộp bài → Kết thúc* (kèm cơ chế **mở khóa fail-safe tự động** khi kết thúc tiết hoặc mất kết nối).

---

## 2. Tài liệu kiến trúc & bàn giao M0/M1

| Tài liệu | Nội dung |
|---|---|
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Khảo sát hệ sinh thái, so sánh Veyon GPLv2 vs tự viết, kiến trúc 6 lớp, bản đồ 10 module, sơ đồ luồng dữ liệu, Threat Model & tiêu chí nghiệm thu. |
| [`ROADMAP.md`](./ROADMAP.md) | Lộ trình phân kỳ M0 → M5, phân công phối hợp An / D / M / Thầy Tú và cổng duyệt trước khi mở rộng. |
| [`TEST-MATRIX.md`](./TEST-MATRIX.md) | Ma trận kiểm thử tự động 12/12 ca (TC01–TC13), báo cáo thử tải 40 client (p95, CPU, RAM), bằng chứng kiểm chứng `veyon-cli` Linux VM cô lập và danh mục **điều chưa kiểm**. |
| [`CHECKPOINT-M0-M1.md`](./CHECKPOINT-M0-M1.md) | Hồ sơ bàn giao chính thức M0/M1 kèm ảnh chụp màn hình và danh sách quyết định cần Thầy Tú / D / M. |
| [`contracts/schema-v1.json`](./contracts/schema-v1.json) | Hợp đồng dữ liệu JSON Schema v1 có `version`, `source`, `room_id`, `device_id`, `session_id`, `school_year`, `time`, `dataset_kind`. |
| [`contracts/modules-map.json`](./contracts/modules-map.json) | Danh mục 10 module lớn kèm nhánh chức năng, trạng thái sở hữu và phạm vi phân quyền. |

---

## 3. Chạy thử & Tái chạy kiểm thử tự động (Node.js 20/22+, 0 thư viện ngoài)

```bash
cd tram-phong-tin

# 1. Chạy toàn bộ bộ kiểm thử tự động hồi quy lõi M1 (12/12 ca kiểm thử)
npm test

# 2. Chạy bài thử tải 40 client mô phỏng trên 127.0.0.1 (xuất evidence/loadtest-40-report.*)
npm run loadtest

# 3. Kiểm chứng cục bộ Veyon CLI GPLv2 (chỉ đọc, không quét mạng, không đụng cấu hình hệ thống)
npm run probe:veyon

# 4. Chạy bản demo POC (1 LAN Hub + 3 tiến trình HS cô lập M01–M03 + 35 client mô phỏng trên 127.0.0.1:4780)
npm run demo
```

---

## 4. Trạng thái trung thực M1 (Thật vs MÔ PHỎNG)

| Thành phần | Trạng thái tại M1 | Ghi chú trung thực |
|---|---|---|
| Lõi `LAN Hub` (`src/server/lan-hub.js`) | **Chạy thật** (HTTP + SSE trên `127.0.0.1`) | Xác thực HMAC-SHA256, RBAC, cô lập chéo phòng, thu hồi token, xác nhận 2 bước, audit lọc bí mật. |
| `Student Agent` (`src/agent/student-agent.js`) | **Chạy thật** (tiến trình OS cô lập `M01–M03`) | Lưu cục bộ vào đĩa khi rớt mạng, tự thử lại idempotent khi reconnect, tự mở khóa fail-safe. |
| Tầng điều khiển OS (`MockControlAdapter`) | **MÔ PHỎNG** (gắn nhãn rõ trên API & UI) | Chưa khóa/chiếu màn hình Windows thật trong M1. |
| Adapter `VeyonCliAdapter` (GPLv2 core) | **Đã kiểm chứng CLI cô lập trên Linux VM** (`veyon-cli 4.7.5`) | Đã xác nhận 34 tính năng & 26 plugin miễn phí (gồm `WebAPI`, `AuthKeys`, `ScreenLock`, `FullScreenDemo`). Chưa thử truyền màn hình thực trên máy Windows phòng Tin. |
| Thử tải 40 client (`scripts/loadtest-40.js`) | **40 client mô phỏng** trên loopback `127.0.0.1` | Đo p50/p95/p99, CPU%, peak RSS RAM; chưa đo trên switch vật lý phòng Tin. |
