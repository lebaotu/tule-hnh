# M5.7 — 03 · Hướng dẫn & Hỗ trợ học sinh

Mô-đun 03 trong phòng thử 40 máy synthetic loopback. Đây là gửi thẻ học liệu hướng dẫn và yêu cầu giúp đỡ do HS chủ động gửi; **chưa phải phản chiếu/chia sẻ màn hình hoặc điều khiển máy**.

## Quy trình & phạm vi
- GV chọn một trong 3 thẻ học liệu nhỏ (Scratch tọa độ/tuần tự, Python vòng lặp, tệp/thư mục), có bước và câu hỏi. Chọn máy giả đủ điều kiện hoặc cả nhóm. Xem trước SHA, chặng, phạm vi, actor và xác nhận; stale/role sai/máy không đủ điều kiện bị từ chối.
- Tạo package thực trong Hub từ bytes TXT cố định, kiểm hash khi mở. Không URL ngoài, tệp tùy ý, lệnh OS; không ảnh màn hình. Mã phiếu/phiên rõ ràng, gửi lại cùng mẫu/phạm vi không nhân bản.
- Phân biệt **máy xác minh đã nhận bytes** và **HS chủ động mở, xác nhận**. Agent có thể tự ACK package khi nhận tự động, không tính thành HS xác nhận. Hub receipt SHA đúng + ledger explicit ACK mới hiển thị HS đã nhận. HS chỉ xem phiếu được giao; không xem danh sách máy khác.
- HS chọn nhu cầu hỗ trợ từ 4 nhóm, xác nhận. Mỗi máy tối đa một phiếu mở; client ID retries idempotent, không cho dùng lại với nội dung khác. GV tiếp nhận rồi hoàn tất có SHA revision và xác nhận; giờ lịch sử, không nhảy bước. Không tự kết luận HS gặp lỗi hoặc thu thập hoạt động. Ghi durable JSON + audit, HS chỉ xem yêu cầu mình. Sau đóng tiết chặn thao tác mới.
- UI nhánh 03 riêng hai vai trò, thẻ có nội dung học và nút phản hồi, chỉ dùng CSS/JS, không framework/asset mới. Ba bảng màu sáng/tối, vùng chọn 46px, giảm chuyển động. Không thay đổi các module cũ hoặc main.

## Bằng chứng
- `M57_CAPTURE_REPLAY=/tmp/m57-replay.json npm run test:m57`: 249 điều kiện API thực trên Hub TLS 40 máy giả; 36 máy hợp lệ xác minh bytes và ACK chủ động riêng; M22/M27 mất LAN, M35 thu hồi, M36 lỗi không được phát. Kiểm khác GV, thiếu confirm, sai phạm vi, mã sai, chưa mở, HS không xem/ACK bài của bạn; ACK transport của M02 không tính thành HS ACK; trùng/race phiếu, chuyển nhảy, stale, đóng tiết, file ledger/audit.
- `node src/console/m5-live/tests/build-replay57.js /tmp/m57-replay.json ../../lan-m57-qa`: Chrome phát lại phản hồi synthetic đã che token, 486 điều kiện qua 18 cấu hình (390/820/1366 × 3 bảng màu × sáng/tối). Kiểm GV gửi → HS đọc và xác nhận → HS yêu cầu → GV tiếp nhận/hoàn tất → HS thấy kết quả. Không phải browser-to-Hub trực tiếp.
- Hồi quy M52 123, M53 434, M54 86, M55 97, M56 142; portable 71/71. Không kiểm Windows/Safari/máy thật hoặc LAN trường.

Tiếp theo 07 chỉ mô phỏng quy tắc Internet/app trong hệ thống thử, không thay cấu hình mạng hoặc OS. Sau 10 nhánh tiếp tục chiều sâu tiết kiểm tra, bản cài đặt thử, kịch bản và nghiệm thu hai máy trường; chưa tuyên bố hoàn tất triển khai thực tế.
