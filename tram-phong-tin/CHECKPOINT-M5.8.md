# M5.8 — 07 · Internet tùy chọn (mô hình thử)

Đã nối đủ 10 tuyến nghiệp vụ vào **trạm thử synthetic**, không đồng nghĩa 10 module chạy thực tế tại trường.

## Ý nghĩa và giới hạn
- Nhánh 07 là mô hình phân loại 6 tình huống cố định (LAN, Scratch offline, học liệu đã duyệt, tìm hiểu theo câu hỏi, ngoài tiết, tệp chưa rõ nguồn). Ba preset: LAN thuần / học liệu đã chọn / tìm hiểu có hướng dẫn. Luôn giữ LAN/offline; không mở hay chặn trang thật, không kiểm Internet, không gọi bất kỳ connector ngoài mạng, không chạm OS/tường lửa/DNS/router.
- Không nhận URL, chương trình, đường dẫn hoặc lệnh tùy ý. M4 InternetPolicyEngine chỉ xem trạng thái; mô hình nằm trong ledger JSON tách biệt, không gọi update/evaluate của M4, không thay đổi dữ liệu phòng/thi.
- GV xác thực chọn máy giả đủ điều kiện, 5/10/15 phút, xem trước 6 kết quả dự kiến, SHA khóa actor/phiên/chặng/scope/revision, xác nhận. Mỗi bản ghi phiên bản và thời hạn; retry trả lại đúng bản cũ không gia hạn; phiếu stale, sai vai trò, sai máy, hết hạn bị từ chối. Chỉ một mô hình hiện hành; bản mới thay mô hình cũ. Hết hạn hoặc đóng tiết trả mặc định LAN thuần khi đọc/đánh giá, không sửa mạng. Hàng đợi lịch sử 100 bản thử có giới hạn, audit.
- HS chỉ xem mô hình của mình hoặc mặc định LAN thuần nếu ngoài phạm vi, thử lựa chọn tình huống bằng nút riêng. Không thấy danh sách máy, lịch sử, quyền sửa mô hình. Không ghi lịch sử truy cập trang của HS (chỉ verdict tức thời cho case mẫu).
- UI 07 có thẻ trạng thái lúc làm mới, chọn preset+phạm vi, preview/xác nhận, kiểm tình huống, nhật ký GV; học sinh có màn nhỏ hơn. Dùng CSS/JS hiện có, nhận diện và 3 chủ đề sáng/tối giữ nguyên. Cổng an toàn thật: chỉ synthetic TLS/loopback, không thay đổi mạng/hardware.

## Bằng chứng
`M58_CAPTURE_REPLAY=/tmp/m58-replay.json npm run test:m58` — 393 điều kiện API thực, 40 máy giả, 36 đủ điều kiện xem mô hình, 3×6 ma trận verdict, khác vai trò/actor, ngoài phạm vi, stale, thời hạn preview, hết hạn mô hình và đóng tiết, phản hồi lặp không gia hạn. Clock chỉ tiêm trong test qua tham số chạy Hub, không có API chỉnh đồng hồ. Trong lúc mô hình hoạt động tạo/ghép phiên thi thực trong Hub; snapshot attempt và toàn bộ trạng thái M4 internet engine không đổi bởi mô hình. Lưu ledger/audit; không gọi mạng thật.

`node src/console/m5-live/tests/build-replay58.js /tmp/m58-replay.json ../../lan-m58-qa` — 432 điều kiện Chrome phát lại phản hồi synthetic đã che token trên 18 cấu hình; GV xem trước/lưu, HS đánh giá và khi làm mới thấy hết hạn, LAN vẫn cho phép. Không phải browser-to-Hub; chưa kiểm Windows, Safari hoặc mạng trường thật. 

Hồi quy M52–M57 và portable kiểm lại. Không sửa main. Đích tới tiếp theo: tăng chiều sâu số hóa thực hành Word/Scratch với bộ fixture vô hại có rubric, quy trình 35 phút, phục hồi mất kết nối và chấm/xuất; demo Web độc lập, gói cài thử và nghiệm thu hai máy được thầy bố trí. Không coi mô phỏng là cài đặt đã hoạt động tại trường.
