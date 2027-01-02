# Trạm Phòng Tin · M6.3 – Quy trình tiết kiểm tra & sổ điểm lớp

Nối PR32 `ca18ffda4d14e5dc1a0b378daed3645e3d4b6f07`. Bản thử 100% dữ liệu synthetic trên Hub HTTPS loopback, 40 StudentAgent giả. Không mở LAN trường, dùng Word/Scratch thật, Google hay OS thật. Chưa gộp main.

## Hành trình tiết kiểm tra
- 0–5 phút: chuẩn bị, chọn phạm vi máy đủ điều kiện, phát đề.
- 5–15: làm lý thuyết, lưu nháp, đối chiếu biên nhận.
- 15–30: phân loại phiếu TXT/Word/Scratch, nhận phiếu, làm bài và nộp tệp.
- 30–35: đối chiếu từng mã máy/biên nhận, ghi nhận thiếu hoặc cần xem lại, đóng tiết.
- Sau tiết: GV chấm lý thuyết và thực hành trong các nhánh 05/04, tổng hợp đúng các hồ sơ đã duyệt, xác nhận CSV nội bộ. Học sinh không nhận được sổ cả lớp.

**Đây là kế hoạch 35 phút**, không đo một tiết 35 phút hay chạy đồng hồ thay đổi giả. Đồng hồ Hub mẫu lý thuyết hiện là 300 giây + 30 giây ân hạn. M6.3 không thay thời gian/thẩm quyền; dùng thời gian thật ngắn của test và đóng tiết chủ động, core tự chốt bản nháp đã lưu, không tạo điểm tự động cho máy chưa tham gia. GV vẫn chấm sau khi đóng tiết, HS không nộp thêm. Thực tế cần duyệt kịch bản/phân bổ thời lượng và nghiệm thu trong trường.

## Chức năng
- `scripts/m63-class.js`: teacher/admin scope kiểm lại bằng Hub state. Từ exam thực + shared practice ledger + kiểm bytes file/hash/receipt. 40 hàng theo mã máy giả; đối chiếu trạng thái theo phạm vi, loại bài, thiếu phiếu, transport ACK vs người học xác nhận, bản nháp, nộp, chờ duyệt, đã duyệt, tự chốt bản nháp, invalid; chỉ có mã biên nhận và điểm đã duyệt, không chứa tên, lời giải, tệp hay token.
- TXT cũ vẫn giữ giao thức M5.3; nay lưu cả xác nhận chủ động của HS TXT để sổ phân biệt transport-only, không đếm giả ra người đọc. Word/Scratch giữ bắt buộc ACK riêng.
- Kiểm đúng ánh xạ điểm lý thuyết, receipt, rubric 3/2/2, tổng điểm. Hồ sơ không toàn vẹn hoặc thay đổi duyệt lý thuyết chặn xuất. Điểm 0 thật vẫn là 0; thiếu/thực hành chưa duyệt không được điền 0. Mỗi mã chỉ một tổng.
- Snapshot xem trước SHA-256 không chứa thời điểm heartbeat/đồng hồ biến thiên; kiểm lại trước xuất. Chỉ sau đóng tiết, không có lỗi toàn vẹn và có hồ sơ đã duyệt. Chỉ mã máy và điểm đã duyệt/biên nhận xuất CSV; scope phòng/tiết/đề và SHA CSV; lặp đúng SHA trả cùng bản, một dấu audit. Không đồng bộ CSV cá nhân qua Web; gói tổng hợp M5.4 vẫn độc lập.
- 09 > chọn phiên > Mở sổ theo dõi 35 phút: thẻ timeline, số liệu và lọc cả lớp, hai nút chuyển 05/04, đối chiếu mã biên nhận, xác nhận xuất, 3 chủ đề × sáng/tối × 390/820/1366. Không tạo UI giám sát máy thật.

## Bằng chứng kiểm
`M63_CAPTURE_REPLAY=/tmp/m63-replay.json npm run test:m63`: PASS 395 assertion. 40 máy thật trong sandbox, 36 trong đề, 4 ngoài; 24 lý thuyết nộp chủ động, 5 bản nháp tự chốt khi đóng tiết, 21 tệp toàn vẹn, 21 đủ hai biên nhận, 15 thiếu, fixture gồm TXT/Word/Scratch; mất heartbeat M25 rồi kết nối lại và gửi đúng bytes, gửi lại không nhân bản; sau đóng tiết 16 điểm đã duyệt gồm một điểm 0, 20 chưa duyệt/chưa đủ, CSV đúng 16 dòng dữ liệu. Tệp bị sửa và điểm lý thuyết đổi -> chặn xuất kể cả bản xem trước mới. HS không xem sổ cả lớp hoặc nộp thêm sau kết thúc.

`node src/console/m5-live/tests/build-replay63.js /tmp/m63-replay.json <QA-dir>`: Chromium 576/576 điều kiện 18 cấu hình (32/config), ghi từ phản hồi API synthetic thực, replay **không phải** browser E2E nối Hub; tải CSV kiểm trigger cục bộ, bytes kiểm API. Sửa lỗi phạm vi hàm UI phát hiện trong kiểm đầu và selector test trùng bản đồ. Tất cả 18 cấu hình PASS. Hồi quy M52 124, M53 434, M54 86, M55 97, M56 142, M57 249, M58 393, M61 514 + OOXML 133, M62 557 + SB3 531, portable 71/71. Không cài thư viện.

## Tiếp theo
Web quản trị độc lập mẫu cục bộ (lịch phòng, thiết bị, ngân hàng mẫu và tổng hợp đã duyệt): chỉ dữ liệu synthetic/aggregate từ gói đối chiếu M5.4; không Google account/Apps Script thật. Sau đó chuẩn bị bộ chạy thử ngoại tuyến có kiểm nguồn/phạm vi, không tự cài hay mở mạng, checklist nghiệm thu hai máy do thầy thực hiện. Máy trường, LAN, Office, Scratch VM chưa nghiệm thu, chưa phát hành.
