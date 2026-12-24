# ROADMAP — Lộ trình phát triển Trạm Điều Hành Phòng Tin

> **Nguyên tắc phân kỳ:** Không dồn tất cả tính năng cùng lúc. Hoàn thiện và nghiệm thu chặt lõi M0/M1 trước; chỉ mở rộng sang M2–M5 sau khi **D kiểm định độc lập lõi**, **M duyệt ngôn ngữ đồ họa & bản thiết kế UI/UX**, và **Thầy Tú phê duyệt**.

| Mốc | Phạm vi & Mục tiêu | Phụ thuộc / Cổng duyệt | Trạng thái |
|---|---|---|---|
| **M0 — Khảo sát & Kiến trúc** | Khảo sát `lebaotu/tule-hnh`, đánh giá Veyon GPLv2 vs tự viết, thiết kế 10 module, `schema-v1.json`, `modules-map.json`, threat model, tiêu chí nghiệm thu. | Không chạm sản phẩm hiện hữu | **Đã duyệt (D & Thầy Tú — `ef75db4`)** |
| **M1 — POC Lõi LAN & Thử tải 40 máy** | LAN Hub + Student Agent cô lập (`M01–M03`) + 40 client mô phỏng tải; xác thực máy/phiên, định tuyến 1/nhóm/all, giao học liệu SHA-256, thu bài receipt & offline retry idempotent, fail-safe unlock, adapter guards, audit lọc bí mật, giao diện tạm có Bản đồ lớp sống & Dòng tiết học. | Draft PR #11 (`an/tram-phong-tin-m0-m1`) giữ nguyên làm mốc chuẩn | **Đã duyệt (D — 95/95 test, 40/40 tải, `ef75db4`)** |
| **M2 — Bản kỹ thuật LAN cài thử Windows, TLS/Auth thật & Veyon GPLv2** | Xác thực GV thật (`scrypt`), ghép máy 1 lần ràng buộc IP/phiên, TLS thuần Node.js (0 OpenSSL), ranh giới LAN opt-in 4 điều kiện, cổng an toàn fail-safe OS, bộ cài thử Windows 10/11, truyền/thu SB3 nguyên bytes + thử tải 40 máy tệp lớn qua HTTPS TLS, tách bộ test portable/Veyon. | Draft PR #12/#13 giữ nguyên | **Đã chốt & duyệt lõi (D — `2c6c0cf`, 33 portable + 40/40 tải)** |
| **M3 — Kiểm tra/Thi LAN & Trò chơi LAN (Module 05 & 06)** | Tham chiếu read-only kho `002` và hợp đồng `A/M1/D1` (không sao chép kho gốc); Module 05 Thi LAN (đồng hồ Hub, lưu nháp offline/restart, nộp bài bền vững chống trùng, chấm quy tắc + GV duyệt, tín hiệu rời trang chỉ tham khảo, 0 keylogger/webcam, xuất JSON/CSV); Module 06 Trò chơi LAN 3 cơ chế thực (`individual_race`, `team_coop`, `class_quest`) có xử lý hòa và mất mạng thật; thử tải 40 HS HTTPS TLS; khung UI tạm & bàn giao M. | D kiểm định độc lập Draft PR M3 trước M4; M sở hữu UI chính thức | **Hoàn tất bản kỹ thuật (Draft PR M3 — Chờ D kiểm định)** |
| **M4 — Bảo trì, Internet tùy chọn & Liên thông hệ sinh thái (Module 7, 8, 9, 10)** | Theo dõi sức khỏe máy, báo hỏng nối `001-quan-li-phong-tin`, cập nhật canary có xác nhận, tắt/khởi động cảnh báo giữ bài; chính sách tài nguyên Internet whitelist tùy chọn & đồng bộ Google Classroom/Drive khi có mạng; đồng bộ có kiểm duyệt sang `Mạch Ngọc` (không ghi đè ngược); sao lưu/khôi phục đa phòng. | Nghiệm thu M3 độc lập của D + mẫu UI từ M | Kế hoạch |
| **M5 — Thí điểm thực địa & Mở rộng đa phòng** | Triển khai thí điểm 1 phòng 40 máy (chế độ Nhẹ/Cân bằng/Cao), đo thực tế mạng switch trường, hoàn thiện quy trình vận hành đa phòng & đa giáo viên, bàn giao hướng dẫn vận hành cho nhà trường. | Thầy Tú & D ký duyệt triển khai thực địa | Kế hoạch |

## Phân công phối hợp theo vai trò

- **An (Chủ trì kỹ thuật & chức năng):** Kiến trúc 6 lớp, hợp đồng dữ liệu v1, lõi LAN Hub, Student Agent, Control Adapter (Veyon GPLv2 / Mock), tự động hóa kiểm thử & đo tải.
- **D (Kiểm định độc lập):** Đọc/kiểm chứng `ARCHITECTURE.md`, chạy lại toàn bộ bộ test tự động & tải 40 client độc lập, rà soát threat model/RBAC/audit, đồng duyệt UI trước khi mở rộng.
- **M (Chủ trì đồ họa & UI/UX):** Dựa trên cấu trúc chức năng thật ở M1 và bản sắc hệ sinh thái `tule-hnh` (không sao chép LabManager hay ứng dụng ngoài), thiết kế bản đồ lớp học sống + dòng tiết học + hệ thống màu/font/icon riêng cho đủ viewport 390/820/1280/1366/1920 sáng/tối và chế độ Nhẹ.
- **Thầy Tú (Chủ dự án):** Khảo sát mạng dây/switch thực tế của phòng Tin, phê duyệt mẫu UI và quyết định các mốc mở rộng thí điểm.
