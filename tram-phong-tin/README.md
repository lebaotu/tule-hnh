# Trạm Điều Hành Phòng Tin (Tên tạm) — M2 Bản Kỹ Thuật LAN Cài Thử Windows

> **Phạm vi nhánh:** `an/tram-phong-tin-m2` (tách từ mốc M1 đã được D duyệt `ef75db4`). Hoàn toàn cô lập trong thư mục `tram-phong-tin/`. Giữ nguyên **Draft PR #11** (`an/tram-phong-tin-m0-m1`), `main`, `mach-ngoc`, `001-quan-li-phong-tin` và mọi sản phẩm hiện hữu của `lebaotu/tule-hnh`.
> **An toàn công khai:** 100% dữ liệu trong thư mục này là **dữ liệu mẫu (`synthetic`)**, mặc định chỉ chạy trên loopback `127.0.0.1`. Chỉ bật LAN RFC1918 khi giáo viên cấu hình & xác nhận cùng TLS nội bộ và xác thực GV thật. Không có IP thật, tài khoản trường, khóa thật hay hồ sơ học sinh thật.

---

## 1. Tầm nhìn sản phẩm

**Trạm Điều Hành Phòng Tin** là hệ điều hành lớp học **lấy mạng LAN làm lõi** (Internet chỉ là phần mở rộng tùy chọn), quy mô **40 máy/phòng** (`M01`–`M40`), dự phòng mở rộng **nhiều phòng, nhiều giáo viên**, vận hành ổn định ngay cả khi phòng Tin mất Internet hoàn toàn.

Hai điểm nhận diện cốt lõi của trải nghiệm điều hành (M chủ trì đồ họa & UI/UX chính thức):
1. **Bản đồ lớp học sống (Live Classroom Map):** Sơ đồ đúng vị trí vật lý phòng Tin (Bàn GV – Bảng/Máy chiếu – Cửa vào; 5 dãy dọc × 8 máy, 2 lối đi), phản ánh trạng thái thực từng máy theo thời gian thực.
2. **Dòng tiết học (Lesson Flow):** Thanh điều phối xuyên suốt 6 chặng của một tiết học: *Vào lớp → Hướng dẫn → Thực hành → Hỗ trợ → Nộp bài → Kết thúc* (kèm cơ chế **mở khóa fail-safe tự động** khi kết thúc tiết, thu hồi quyền hoặc mất kết nối).

---

## 2. Tài liệu kiến trúc, bộ cài thử & bàn giao M2

| Tài liệu / Thư mục | Nội dung |
|---|---|
| [`CHECKPOINT-M2.md`](./CHECKPOINT-M2.md) | Hồ sơ bàn giao chính thức M2 (Checkpoint 1: Auth/TLS/LAN/Veyon GPLv2; Checkpoint 2: Windows installer + SB3 nguyên bytes + tải 40 máy tệp lớn + dự báo băng thông). |
| [`TEST-MATRIX.md`](./TEST-MATRIX.md) | Ma trận kiểm thử tự động 27/27 ca (19 M1 + 8 M2) × 5 lượt = 135/135 PASS, kết quả tải 40 client cơ bản & tệp lớn HTTPS TLS, bằng chứng `veyon-cli` và danh mục **điều chưa kiểm**. |
| [`windows/README-WINDOWS.md`](./windows/README-WINDOWS.md) | Bộ cài thử & gỡ sạch Windows 10/11 64-bit tách máy GV/HS (`install-teacher.ps1`, `install-student.ps1`, `config-templates/`) và kịch bản nghiệm thu 2 máy cho D ([`windows/TEST-2-WINDOWS-PC.md`](./windows/TEST-2-WINDOWS-PC.md)). |
| [`UI-HANDOVER-FOR-M.md`](./UI-HANDOVER-FOR-M.md) | Hợp đồng trạng thái, API và cấu trúc màn hình bàn giao cho M chủ trì thiết kế đồ họa chính thức. |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Khảo sát hệ sinh thái, so sánh Veyon GPLv2 vs tự viết, kiến trúc 6 lớp, bản đồ 10 module, Threat Model & tiêu chí nghiệm thu. |
| [`ROADMAP.md`](./ROADMAP.md) | Lộ trình phân kỳ M0 → M5 và phân công phối hợp An / D / M / Thầy Tú. |
| [`contracts/schema-v1.json`](./contracts/schema-v1.json) & [`contracts/modules-map.json`](./contracts/modules-map.json) | Hợp đồng dữ liệu JSON Schema v1 và bản đồ 10 module lớn. |

---

## 3. Chạy thử & Tái chạy kiểm thử tự động (Node.js 20/22+, 0 thư viện ngoài)

```bash
cd tram-phong-tin

# 1. Chạy toàn bộ bộ kiểm thử hồi quy M1 (19) + M2 (8) = 27 ca kiểm thử
npm test

# 2. Chạy thử tải 40 client cơ bản (HTTP loopback, ghi bền vững fsync)
npm run loadtest

# 3. Chạy thử tải 40 client tệp lớn SB3 qua HTTPS TLS (2 MB tải × 40 + 1 MB nộp fsync × 40)
npm run loadtest:large

# 4. Kiểm chứng cục bộ Veyon CLI GPLv2 (chỉ đọc + kiểm tra trung thực dryRun=false trên cổng đóng)
npm run probe:veyon

# 5. Chạy bản demo POC cục bộ trên 127.0.0.1:4780
npm run demo
```

---

## 4. Trạng thái trung thực M2 (OS thật vs MÔ PHỎNG vs CHƯA KIỂM)

| Thành phần | Trạng thái tại M2 | Ghi chú trung thực |
|---|---|---|
| Lõi `LAN Hub` + Auth `scrypt` + TLS nội bộ (`src/server/lan-hub.js`, `src/common/tls.js`) | **Chạy thật trên Linux OS** (`node:https` + `openssl 3.0.13`) | Xác thực GV thật, khóa brute-force, ghép máy 1 lần, ranh giới LAN 4 điều kiện (mặc định loopback, chặn WAN), phát/thu tệp nhị phân SB3/JSON bền vững (`fsync`). |
| `Student Agent` (`src/agent/student-agent.js`, `run-agent.js`) | **Chạy thật trên Linux OS** (tiến trình độc lập qua HTTPS TLS) | Ghim chứng chỉ Room CA, tải/nộp tệp nguyên bytes kiểm SHA-256, hàng đợi offline & reconnect idempotent, fail-safe mở khóa/bỏ focus/dừng chia sẻ. |
| Adapter `VeyonCliAdapter` (GPLv2 thuần) | **Đã kiểm chứng `veyon-cli 4.7.5` thật trên Linux VM** | 34 tính năng & 26 plugin miễn phí, 0 add-on thương mại; tách bạch `VEYON_CLI_DRY_RUN` (`simulated: true`) vs `VEYON_CLI_GPLV2` (báo lỗi thật khi không có Veyon Server). |
| Thử tải 40 client (`loadtest-40.js`, `loadtest-40-large.js`) | **40 client MÔ PHỎNG** trên loopback `127.0.0.1` | Đã đo 80 MB tải + 40 MB nộp `fsync` qua HTTPS TLS + dự báo băng thông 100 Mbps / 1 Gbps; chưa đo trên switch vật lý phòng Tin. |
| Bộ cài thử Windows 10/11 64-bit & chiếu VNC 2 máy (`windows/`) | **CHƯA KIỂM trên Windows thật** | Đã chuẩn bị bộ cài/gỡ sạch PowerShell và kịch bản [`windows/TEST-2-WINDOWS-PC.md`](./windows/TEST-2-WINDOWS-PC.md) để D nghiệm thu trên 2 máy Windows cô lập. |

