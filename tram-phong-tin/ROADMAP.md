# ROADMAP — Lộ trình phát triển Trạm Điều Hành Phòng Tin

> **Nguyên tắc phân kỳ:** Không dồn tất cả tính năng cùng lúc. Hoàn thiện và nghiệm thu chặt lõi M0/M1 trước; chỉ mở rộng sang M2–M5 sau khi **D kiểm định độc lập lõi**, **M duyệt ngôn ngữ đồ họa & bản thiết kế UI/UX**, và **Thầy Tú phê duyệt**.

| Mốc | Phạm vi & Mục tiêu | Phụ thuộc / Cổng duyệt | Trạng thái |
|---|---|---|---|
| **M0 — Khảo sát & Kiến trúc** | Khảo sát `lebaotu/tule-hnh`, đánh giá Veyon GPLv2 vs tự viết, thiết kế 10 module, `schema-v1.json`, `modules-map.json`, threat model, tiêu chí nghiệm thu. | Không chạm sản phẩm hiện hữu | **Hoàn tất (Chờ Thầy & D duyệt)** |
| **M1 — POC Lõi LAN & Thử tải 40 máy** | LAN Hub + Student Agent cô lập (`M01–M03`) + 40 client mô phỏng tải; xác thực máy/phiên, định tuyến 1/nhóm/all, giao học liệu SHA-256, thu bài receipt & offline retry idempotent, fail-safe unlock, 2-step confirm, audit lọc bí mật, giao diện tạm có Bản đồ lớp sống & Dòng tiết học, đo p95/CPU/RAM, kiểm chứng `veyon-cli` cô lập trên Linux VM. | D kiểm định lõi + test matrix; M xem khung bố cục để thiết kế UI chính thức | **Hoàn tất POC (Draft PR)** |
| **M2 — Adapter Veyon thực tế & Thiết kế UI chính thức** | Kết nối `VeyonCliAdapter` / `WebAPI` (TLS 1.3 localhost) trên máy Windows phòng Tin thử nghiệm (2–3 máy thật trước, sau đó canary 1 dãy); kiểm tra thực tế chiếu GV/HS, xem/hỗ trợ có thông báo minh bạch & dừng chia sẻ. M hoàn thiện bộ nhận diện riêng, tiếng Việt chuẩn, minh chứng responsive 390/820/1280px sáng/tối + Windows 1366/1920 + chế độ Nhẹ + chế độ in trắng. | Thầy khảo sát hạ tầng mạng/switch thực tế + M & Thầy duyệt mẫu UI | Kế hoạch |
| **M3 — Kiểm tra/Thi LAN & Trò chơi LAN (Module 5 & 6)** | Nối tham chiếu read-only kho đề `002-ngan-hang-cau-hoi` và kho A/M1/D1; phiên thi mã đề, đồng hồ đồng bộ LAN, tự lưu, chấm quy tắc + GV duyệt; cảnh báo rời trang chỉ là tín hiệu tham khảo; Trò chơi LAN tái sử dụng ngân hàng câu hỏi & ý tưởng nội bộ thầy Tú. | Nghiệm thu M2 ổn định trên mạng thật | Kế hoạch |
| **M4 — Bảo trì, Internet tùy chọn & Liên thông hệ sinh thái (Module 7, 8, 9, 10)** | Theo dõi sức khỏe máy, báo hỏng nối `001-quan-li-phong-tin`, cập nhật canary có xác nhận, tắt/khởi động cảnh báo giữ bài; chính sách tài nguyên Internet whitelist tùy chọn & đồng bộ Google Classroom/Drive khi có mạng; đồng bộ có kiểm duyệt sang `Mạch Ngọc` (không ghi đè ngược); sao lưu/khôi phục đa phòng. | Nghiệm thu M3 + kiểm thử an toàn dữ liệu thật/mẫu | Kế hoạch |
| **M5 — Thí điểm thực địa & Mở rộng đa phòng** | Triển khai thí điểm 1 phòng 40 máy (chế độ Nhẹ/Cân bằng/Cao), đo thực tế mạng switch trường, hoàn thiện quy trình vận hành đa phòng & đa giáo viên, bàn giao hướng dẫn vận hành cho nhà trường. | Thầy Tú & D ký duyệt triển khai thực địa | Kế hoạch |

## Phân công phối hợp theo vai trò

- **An (Chủ trì kỹ thuật & chức năng):** Kiến trúc 6 lớp, hợp đồng dữ liệu v1, lõi LAN Hub, Student Agent, Control Adapter (Veyon GPLv2 / Mock), tự động hóa kiểm thử & đo tải.
- **D (Kiểm định độc lập):** Đọc/kiểm chứng `ARCHITECTURE.md`, chạy lại toàn bộ bộ test tự động & tải 40 client độc lập, rà soát threat model/RBAC/audit, đồng duyệt UI trước khi mở rộng.
- **M (Chủ trì đồ họa & UI/UX):** Dựa trên cấu trúc chức năng thật ở M1 và bản sắc hệ sinh thái `tule-hnh` (không sao chép LabManager hay ứng dụng ngoài), thiết kế bản đồ lớp học sống + dòng tiết học + hệ thống màu/font/icon riêng cho đủ viewport 390/820/1280/1366/1920 sáng/tối và chế độ Nhẹ.
- **Thầy Tú (Chủ dự án):** Khảo sát mạng dây/switch thực tế của phòng Tin, phê duyệt mẫu UI và quyết định các mốc mở rộng thí điểm.
