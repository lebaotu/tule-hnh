# M5.6 — 10 · Phân quyền & Kho sao lưu thử tách biệt

Phòng thử 40 máy loopback, không mạng trường, không OS thật. Đây không phải cổng khôi phục dữ liệu chính thức.

## Quyết định thiết kế

- Giữ nguyên M4 BackupRestoreManager và các API admin. Chúng có thể thay thế dữ liệu phòng/ứng dụng trong Hub; không đưa vào giao diện giáo viên thử. M5.6 sử dụng kho tổng hợp riêng, không tải tệp tùy ý và không ghi vào phòng đang học.
- Xác thực Hub + kiểm quyền/phạm vi phòng qua /state. Chỉ giáo viên/admin trong phòng thử; học sinh bị từ chối. Hiện quyền rõ ràng; không sửa RBAC, tài khoản hoặc mật khẩu.
- Chụp snapshot đồng bộ từ báo cáo M5.4, lấy tổng hợp đã kiểm biên nhận, điểm 0 thật khác chưa nộp/chưa duyệt. Mảng lịch sử phiếu synthetic có mã máy giả, loại, trạng thái, thời điểm; không sao lưu mô tả tự do, thông tin cá nhân, câu trả lời, tệp gốc, mã biên nhận, token, khóa hoặc dữ liệu xác thực.
- Xem trước → xác nhận đúng SHA và người dùng đã xem trước (hết hạn 5 phút) → bản sao JSON version 1/seq. Không nhận bản cũ hay gói tự tính SHA ngoài phiên phát hành. Dữ liệu lỗi bị chặn. Lần tạo trùng snapshot không nhân bản.
- Xem trước khôi phục có trước/sau và khóa phiên bản kho đích; xác nhận → ghi bền file JSON riêng bằng ghi/fsync/rename. Gói sai, thay đổi hoặc cũ bị từ chối; lặp lại không tạo bản thừa. Không chạm trạng thái gốc, kể cả khi phiếu thật của mô phỏng đã tiến chặng sau lúc chụp. Ghi audit nghiệp vụ riêng.
- UI nhánh 10: quyền/phạm vi, chọn phiên, tạo bản sao, so sánh trước/sau, kho thử. Mỗi hành động cần nút/checkbox rõ ràng; khi logout xóa dữ liệu màn hình. Kiến trúc/các module đã nghiệm thu giữ nguyên; 03, 07 chưa mở.

## Kiểm chứng

`M56_CAPTURE_REPLAY=/tmp/m56-replay.json npm run test:m56` — 142 điều kiện API thực chạy với Hub TLS/40 máy giả. Bản sao số 1 chưa có thống kê thi; bản sao số 2 có điểm 0 đã duyệt, một bài chưa duyệt và một chưa nộp, 1 phiếu sự cố. Khôi phục bản sao có phiếu Chờ vào kho riêng khi phiếu gốc đã Đang xử lý: hai bản độc lập, điểm và trạng thái gốc giữ nguyên. Thử thiếu xác nhận, khác tài khoản, SHA giả, bản cũ, preview stale, học sinh, scope, file bền, audit. Không gọi admin restore, không dữ liệu riêng.

`node src/console/m5-live/tests/build-replay56.js /tmp/m56-replay.json ../../lan-m56-qa` — build QA riêng từ phản hồi synthetic đã che token; không đóng gói fixture vào app chính. Chrome phát lại 378 điều kiện / 18 cấu hình (390, 820, 1366 × 3 bảng màu × sáng/tối). Không phải browser-to-Hub. Chưa kiểm Windows thật, Safari/iPhone thật, LAN trường hay backup dữ liệu thật.

Tiếp theo 03 trình chiếu nội dung học liệu cố định và yêu cầu trợ giúp có xác nhận trong bench; không thu màn hình học sinh, không điều khiển OS. 07 chỉ thiết kế/chạy chính sách mẫu cô lập. Sau đó tăng chiều sâu giáo dục và xây gói cài đặt thử an toàn; thử LAN thực địa chỉ trên hai máy được thầy cho phép.
