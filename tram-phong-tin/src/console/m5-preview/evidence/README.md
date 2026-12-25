# Kết quả kiểm định M5.1 — 25/12/2026

Cơ sở M: 342c41fcadf64cc55aff5209c4e6470f1faf7458. Bản HTML nghiệm thu SHA-256 19f705b1f363d0052693f37687b1bc207faa247b5463b43e18158ee6162dffa1. Tất cả thiết bị, phiên, biên nhận và điểm đều là dữ liệu giả; không có mạng LAN vật lý/OS/API thật.

| Hạng mục | Kết quả | Chứng cứ |
|---|---|---|
| 3 mẫu × 5 viewport (390×844, 820×1180, 1280×800, 1366×768, 1920×1080) × sáng/tối | 30/30 PASS; không tràn ngang trang, chữ/nút trạng thái không cắt theo đo scrollWidth, không JS error/request HTTP(S) | [layout.json](layout.json) |
| Bản đồ gọn | 40/40 máy cùng khung ở 1280/1366/1920 cả hai giao diện; 2 lối đi. 18/18 tổ hợp 3 màu × 2 theme × 3 hiệu năng tại 1366×768 | [gv-1366-dark.jpg](gv-1366-dark.jpg) |
| Font | Baloo 2 nhúng offline đã loaded trong mọi viewport, 79/79 chữ có dấu trong mã có glyph; original TTF weight 400–800, OFL | layout.json + Baloo2-OFL.txt |
| Hiệu năng và in | Light/reduced motion tắt vệt sáng; print nền #fff, chữ phụ #333, vệt sáng invisible | layout.json |
| Thao tác GV | 41/41 tổng ca tương tác, gồm ACK 1 máy online, offline/thu hồi/lỗi, dãy theo anchor, all40 36 ACK + 4 loại, hủy ACK khi đổi scope, reset alert, thu/mở detail, map gọn/mở | [behavior.json](behavior.json), [teacher-all-ack.jpg](teacher-all-ack.jpg) |
| Thao tác HS | Mất LAN không receipt; chọn/đổi đáp án, reload giữ nháp, nối lại nộp, khóa sửa và nộp lặp, reload receipt, phiên mới ID khác, hết giờ, bộ nhớ lỗi không tuyên bố đã lưu bền vững | [student-receipt.jpg](student-receipt.jpg), [hs-390-light.jpg](hs-390-light.jpg) |
| Trò chơi | Vòng 4–6, chọn/gửi/khóa, đúng +100 giả, sai giảm khiên, không chấm lặp, mở vòng mới và hoàn tất | [game-finished.jpg](game-finished.jpg) |
| Lõi M4 | 71/71 PASS với Node 24 | [portable.txt](portable.txt) |
| Veyon, LAN thật, Windows thật, dữ liệu thật, API/Hub thật | SKIP — chưa nghiệm thu ngoài mô phỏng | Cần kiểm trên 2 máy được phép sau khảo sát |
| 7 module khác | Chưa triển khai exemplar, nút khóa kèm lý do | Không tuyên bố hoàn thiện sản phẩm |

Ảnh giáo viên lấy nguyên khung 1366×768; ảnh nhận biên nhận/trò chơi là full-page sau hành động để xem toàn kết quả. Các tệp JSON được sinh từ smoke test Playwright Chromium thực, không sửa trạng thái app để làm đẹp kết quả; riêng test đồng hồ dùng browser clock để tiến thời gian, test localStorage lỗi mô phỏng bằng lỗi trình duyệt. Font chính xác lấy từ tule68 của thầy, không request nguồn ngoài. Không lưu dữ liệu cá nhân thật.
