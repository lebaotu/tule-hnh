# Trạm Điều Hành Phòng Tin (Tên tạm) — M4 Bảo trì, Đa phòng, Internet Tùy chọn & Đồng bộ Mạch Ngọc

> **Phạm vi nhánh:** `an/tram-phong-tin-m4` (tách từ mốc M3 đã được D duyệt `9501d1b` — PR #15). Hoàn toàn cô lập trong thư mục `tram-phong-tin/`. Giữ nguyên **PR #11–#15**, `main`, `mach-ngoc`, `001-quan-li-phong-tin`, `002-ngan-hang-cau-hoi`, `003-so-danh-gia-tin-hoc` và mọi sản phẩm hiện hữu của `lebaotu/tule-hnh`.
> **An toàn công khai:** 100% dữ liệu kiểm thử là **dữ liệu mẫu (`synthetic`)**, mặc định chỉ chạy trên loopback `127.0.0.1`, điều khiển OS thật và tường lửa OS thật giữ **TẮT** (`real_os_failsafe_verified = false`, `real_os_firewall_executed = false`); Cloud/Google Classroom/Drive mô phỏng 100%. Không cài lên máy trường, không WAN, không VPS/Cloud.

---

## 1. Tầm nhìn sản phẩm

**Trạm Điều Hành Phòng Tin** là hệ điều hành lớp học **lấy mạng LAN làm lõi** (Internet chỉ là phần mở rộng tùy chọn), quy mô **40 máy/phòng** (`M01`–`M40`), dự phòng mở rộng **nhiều phòng, nhiều giáo viên**, vận hành ổn định ngay cả khi phòng Tin mất Internet hoàn toàn.

Hai điểm nhận diện cốt lõi của trải nghiệm điều hành (M chủ trì đồ họa & UI/UX chính thức):
1. **Bản đồ lớp học sống (Live Classroom Map):** Sơ đồ đúng vị trí vật lý phòng Tin (Bàn GV – Bảng/Máy chiếu – Cửa vào; 5 dãy dọc × 8 máy, 2 lối đi), phản ánh trạng thái thực từng máy theo thời gian thực.
2. **Dòng tiết học (Lesson Flow):** Thanh điều phối xuyên suốt 6 chặng của một tiết học: *Vào lớp → Hướng dẫn → Thực hành → Hỗ trợ → Nộp bài → Kết thúc* (kèm cơ chế **mở khóa fail-safe tự động** khi kết thúc tiết, thu hồi quyền hoặc mất kết nối).

---

## 2. Tài liệu kiến trúc, bộ cài thử & bàn giao M4

| Tài liệu / Thư mục | Nội dung |
|---|---|
| [`CHECKPOINT-M4.md`](./CHECKPOINT-M4.md) | Hồ sơ bàn giao chính thức M4: Checkpoint 1 (Module 08 Bảo trì 001 read-only, Canary, nguồn mô phỏng giữ bài & Module 10 Đa phòng/RBAC/Backup-Rollback) và Checkpoint 2 (Module 07 Internet/Cloud mô phỏng, Module 09 Đồng bộ Mạch Ngọc chống ghi đè bản cũ & kiểm schema nguồn `A/M1/D1` thực tế read-only). |
| [`CHECKPOINT-M3.md`](./CHECKPOINT-M3.md) | Hồ sơ bàn giao M3 (Module 05 Thi LAN + Module 06 Trò chơi LAN 3 cơ chế, đã được D chốt tại `9501d1b`). |
| [`TEST-MATRIX.md`](./TEST-MATRIX.md) | Ma trận kiểm thử tự động **57 portable + 2 Veyon OS** (báo rõ `PASS/SKIP/FAIL`), thử tải 40 client M1/M2/M3/M4 và danh mục giới hạn trung thực. |
| [`UI-HANDOVER-FOR-M.md`](./UI-HANDOVER-FOR-M.md) | Hợp đồng trạng thái, API M1–M4 bàn giao cho M chủ trì thiết kế đồ họa & UI GV/HS chính thức. |
| [`windows/README-WINDOWS.md`](./windows/README-WINDOWS.md) | Bộ cài thử & gỡ sạch Windows 10/11 64-bit tách máy GV/HS (0 phụ thuộc OpenSSL, 0 BOM PowerShell 5.1) và kịch bản nghiệm thu 2 máy cho D ([`windows/TEST-2-WINDOWS-PC.md`](./windows/TEST-2-WINDOWS-PC.md)). |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) & [`ROADMAP.md`](./ROADMAP.md) | Kiến trúc 6 lớp, bản đồ 10 module, Threat Model và lộ trình phân kỳ M0 → M5. |
| [`contracts/schema-v1.json`](./contracts/schema-v1.json) & [`contracts/modules-map.json`](./contracts/modules-map.json) | Hợp đồng dữ liệu JSON Schema v1 và bản đồ 10 module lớn. |

---

## 3. Chạy thử & Tái chạy kiểm thử tự động (Node.js 20/22+, 0 thư viện ngoài)

```bash
cd tram-phong-tin

# 1. Chạy toàn bộ bộ kiểm thử (57 portable + 2 Veyon OS, báo rõ PASS / SKIP / FAIL & trạng thái GATE)
npm test

# 2. Chạy riêng từng cụm kiểm thử
npm run test:portable
npm run test:m4:ops
npm run test:m4:sync
npm run test:veyon

# 3. Chạy 4 bài thử tải 40 client (M1 cơ bản, M2 tệp lớn HTTPS TLS, M3 Thi+3 Game, M4 Đa phòng+Mạch Ngọc)
npm run loadtest
npm run loadtest:large
npm run loadtest:m3
npm run loadtest:m4

# 4. Kiểm chứng cục bộ Veyon CLI GPLv2
npm run probe:veyon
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


### Cập nhật D — M3 chốt 5 lỗi biên (25/12)
Hợp đồng M3 bổ sung số thứ tự nháp nghiêm ngặt, deadline Hub và round/phase/id bắt buộc cho câu trả lời trò chơi. Kết thúc hoặc đổi tiết cũng đóng thi và trò chơi. Không sử dụng `response_ms` client để tính điểm; không coi thời gian lưu cục bộ là chứng minh nộp trước hạn. Xem [báo cáo D](evidence/d-m3-final/README.md) và [hợp đồng UI](UI-HANDOVER-FOR-M.md). Giữ OS thật tắt đến khi nghiệm thu Windows.

### M5.2 — Trạm thử tương tác tổng hợp (01/02/05/06)
Bản thử mới kế thừa màn M5.1, nối gateway loopback cô lập với Hub TLS thật và 40 máy giả. Chỉ dữ liệu tổng hợp, không điều khiển OS/router/mạng trường. Xem [CHECKPOINT-M5.2](./CHECKPOINT-M5.2.md) để chạy, kiểm cổng và chuẩn bị hai máy Windows. Chưa phát hành/merge main; các module còn khóa sẽ mở theo nhánh nghiệp vụ sau.

### M5.3 · Giao/thu thực hành và phiếu điểm số (thử cô lập)
Chạy cùng cổng `npm run demo:m52` với tài khoản thử riêng, chọn nhánh 04 sau khi đăng nhập. Phát phiếu TXT tổng hợp cố định gắn một phiên thi 3 câu; máy học sinh nhận, kiểm SHA-256, chọn nội dung mẫu, lưu bản nộp và thử gửi lại khi mất LAN mô phỏng. Hub lưu tệp, biên nhận chống trùng; giáo viên xem TXT dạng văn bản, duyệt lý thuyết trước rồi xác nhận 3 tiêu chí thực hành (3+2+2), xuất CSV các kết quả đã duyệt. Không nhận tệp tùy ý, không dữ liệu học sinh thật, không thiết bị thật. Kiểm `npm run test:m53`. Xem CHECKPOINT-M5.3.md về phạm vi và bằng chứng.

### M5.4 · Bản tin phòng Tin & Web quản trị mẫu
Nhánh 09 chỉ dành cho GV. Báo cáo phòng/phiên kiểm tra lấy từ trạng thái Hub cô lập, phân biệt chưa nộp/chưa duyệt/điểm 0 thật, kiểm toàn vẹn tệp thực hành. Xem trước và xác nhận gói JSON tổng hợp, có checksum và phiên bản, thử nạp vào đích Web cục bộ. Không đưa mã máy, điểm từng em, tệp, tên người dùng, token hay mã biên nhận vào gói. Chưa kết nối Google Apps Script hoặc hệ thống trường. Chạy `npm run test:m54`; xem CHECKPOINT-M5.4.md.

### M5.5 · Hồ sơ thiết bị và phiếu sự cố
Nhánh 08 GV: hồ sơ 40 máy thử từ Hub, tách kết nối với tình trạng phiếu, chọn tình huống mẫu và xác nhận, theo vòng đời Chờ → Đang xử lý → Đã xử lý, lịch sử và lọc trạng thái. Không chẩn đoán/sửa/điều khiển OS. Kiểm hợp đồng 001 chỉ đọc, xem trước và tạo gói JSON mẫu tải xuống, không sửa hoặc nhập vào 001. `npm run test:m55`, xem CHECKPOINT-M5.5.md.

### M5.6 — Phân quyền & sao lưu thử
Nhánh 10 đọc vai trò/phạm vi xác thực và lưu dữ liệu tổng hợp synthetic vào kho thử tách biệt; xem trước và xác nhận SHA-256, khôi phục không ghi đè Hub. Không sao lưu bài làm, bí mật hay thông tin học sinh. Xem [CHECKPOINT-M5.6.md](CHECKPOINT-M5.6.md); chạy `npm run test:m56`. Không phải backup khôi phục hệ thống thật.

### M5.7 — Hướng dẫn và hỗ trợ
Nhánh 03 gửi thẻ học liệu TXT mẫu tới máy giả đã chọn bằng package Hub, đếm xác nhận riêng của HS (khác ACK tự động của Agent). Yêu cầu hỗ trợ chủ động và vòng đời chờ/tiếp nhận/hoàn tất, không chia sẻ/thu màn hình hay điều khiển thiết bị. Xem [CHECKPOINT-M5.7.md](CHECKPOINT-M5.7.md); `npm run test:m57`.

### M5.8 — Internet tùy chọn (mô hình)
Nhánh 07 mô phỏng 6 tình huống học tập với 3 preset và phạm vi/thời hạn có xác nhận; không cấu hình Internet hoặc OS, không thu thập lịch sử truy cập. Hết thời hạn / đóng tiết về mô hình LAN thuần. Xem [CHECKPOINT-M5.8.md](CHECKPOINT-M5.8.md); `npm run test:m58`. Đủ 10 tuyến thử, chưa nghiệm thu triển khai tại trường.
