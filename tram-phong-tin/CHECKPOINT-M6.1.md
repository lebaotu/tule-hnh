# M6.1 · Giao/thu DOCX và phiếu chấm Word mẫu
Base PR #30, head 45990765916089ce4260435737470e7322aa3d5c.
## Phạm vi / giá trị
Trong 04 giáo viên chọn phiếu TXT trước đây hoặc Word. Một máy chỉ có một phiếu 7 điểm gắn cùng phiên lý thuyết 3 điểm; không nhân đôi điểm. Word dùng tệp OOXML ZIP thật, 1 phiếu đề và 8 mẫu (2 tiêu đề × 2 định dạng × 2 thứ tự) do generator stdlib tạo xác định; không chứa macro, liên kết ngoài, object nhúng hoặc dữ liệu HS thật. Không mở/giải nén tệp tùy ý. Chỉ nhận đúng bytes của 8 mẫu theo allowlist, xác minh SHA-256 cả khi nhận/nộp/xem/xuất. 
- HS nhận phiếu, kiểm hash, xác nhận chủ động (ACK tự động từ Agent không tính), tải phiếu, chọn 3 thuộc tính và quan sát bản xem trước hình thức; lưu nháp, mất LAN mô phỏng đóng băng bytes, thử lại nhận cùng biên nhận. Không phải Word editor thật.
- GV xem bản xem trước hình thức, dữ liệu định dạng và ba tiêu chí 3/2/2, tải DOCX đã kiểm toàn vẹn, điểm gợi ý chỉ dựa trên mẫu cố định đã kiểm XML; GV tự duyệt, không tự chấm bài thật. Chỉ duyệt sau lý thuyết; không ghi đè điểm đã duyệt; báo cáo 09 thống kê chính xác, phân biệt 0 thật/chưa duyệt, chặn xuất khi tệp hỏng.
## Nghiệm thu
- `python tests/m61-verify-docx.py`: 133 kiểm độc lập XML/ZIP, 9 tệp, đủ 8 tổ hợp duy nhất, không phụ thuộc LibreOffice/MS Word.
- `M61_CAPTURE_REPLAY=/tmp/m61-replay.json npm run test:m61`: 117 + 397 = 514 điều kiện API Hub vòng lặp, 40/40 nhận đúng, 40 receipts khác nhau, 40 retry không nhân bản, đủ 8 mẫu, điểm 1+7=8 và 0 thật so với 39 chưa chấm; tự động ACK chưa tính; sai SHA, tệp lạ, đối tượng sai, chấm trước LT, lỗi tệp và xuất bị chặn.
- Hồi quy M5.2 123; M5.3 434; M5.4 86; M5.5 97; M5.6 142; M5.7 249; M5.8 393; portable 71/71.
- `node src/console/m5-live/tests/build-replay61.js /tmp/m61-replay.json ../../lan-m61-qa`: 486 kiểm Chromium phát lại phản hồi đã ghi, 18 cấu hình 390/820/1366 × 3 palette × sáng/tối. Có preview đúng nội dung/định dạng, nút tải, nháp và điểm không điền sẵn. Không phải browser-to-Hub E2E. Không mở DOCX bằng Office; chưa thử Word thật/Windows trường/Safari.
## Giới hạn
Bench synthetic/loopback, không upload tùy ý, chưa có trình soạn Word/Scratch thật; chưa máy trường, không mạng/router/Google thật. Không merge main. M6.2 kế tiếp thử .sb3 mẫu cố định an toàn và tiêu chí riêng, sau đó quy trình 35 phút, báo cáo và chuẩn bị kiểm 2 máy tại trường.
