# M6.2 · Giao/thu Scratch SB3 và phiếu chấm mẫu
Base PR #31 head 2a8120d2d39cc4786a8dd73b5ab230f0743fba04.
## Phạm vi
Trong 04 GV chọn TXT/Word/Scratch, mỗi máy một bài thực hành 7 điểm theo phiên lý thuyết 3 điểm. 1 starter + 8 SB3 mẫu (4/3 lần lặp × 20/10 bước × 90°/45°), tài sản SVG nguyên bản, project.json gồm cờ xanh, khởi tạo, vòng lặp, bước và quay; không extension, âm thanh, I/O ngoài, code tùy ý. Mô hình: x ban đầu −120, y=0, hướng 90°, 4×20 => x=−40, quay phải 90° sau vòng lặp => hướng 180°. 
HS nhận đúng SB3, xác nhận chủ động, chọn ba giá trị; sa bàn xem trước, tua về đầu/bước tới và hiển thị tọa độ/hướng. Mất LAN mô phỏng giữ bản nộp, retry cùng bytes/biên nhận. GV xem khối mẫu và đường đi, tải tệp nguyên vẹn, xem gợi ý 3+2+2 theo tiêu chí độc lập, tự duyệt sau lý thuyết. 09 thống kê TXT/Word/Scratch chung, không cộng trùng, số 0 không biến thành thiếu. Không tự chấm project Scratch thật.
## Kiểm chứng
- `python tests/m62-verify-scratch.py`: 531 kiểm ZIP/JSON, MD5 assets, cấu trúc graph/opcode, mô hình tọa độ với oracle độc lập; 9 tệp. Không chạy Scratch VM; chưa thử mở trong Scratch thật.
- `M62_CAPTURE_REPLAY=/tmp/m62-replay.json npm run test:m62`: 557 kiểm API (122+397+38), 40/40 nhận và 40 receipts riêng, 40 retry không nhân bản, 8 mẫu thực sự khác bytes; từ chối DOCX dù SHA đúng trong phiếu SB3, scope và double-grade; true zero/corruption; lớp hỗn hợp 2 duyệt/1 thiếu, tổng đúng.
- Chromium fixture replay 558 điều kiện 18 cấu hình, 390/820/1366 × 3 palette × sáng/tối. Verify trạng thái trước/sau quay, reset/bước cuối, tọa độ, receipt, rubric chưa điền sẵn. `node src/console/m5-live/tests/build-replay62.js /tmp/m62-replay.json ../../lan-m62-qa`; hồi quy Word 486 điều kiện qua 18 cấu hình từ phản hồi M61 mới ghi. Không browser-to-Hub E2E.
- API regression 123 M52, 434 M53, 86 M54, 97 M55, 142 M56, 249 M57, 393 M58, 514 M61; 133 OOXML; portable 71/71.
## Giới hạn
Mô phỏng có tệp thật đã kiểm cấu trúc; chưa nghiệm thu Scratch/Office/Windows phòng Tin, không upload tùy ý, không can thiệp OS/router/WAN, chưa kết nối Google, chưa gộp main. M6.3 tiếp theo: quy trình đầy đủ kiểm tra 35 phút, bảng tiến độ và phê duyệt/export nhất quán, tách thời gian chấm khỏi tiết thi, sau đó Web quản trị riêng và chuẩn bị kiểm hai máy thật.
