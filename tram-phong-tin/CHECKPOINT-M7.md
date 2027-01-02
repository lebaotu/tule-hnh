# M7 · Web quản trị thử độc lập

Nối PR33 `511afb42f8e6d77467502266bfe699840d3ef772`. Chưa merge/main/deploy. Web **mock cục bộ** dùng dữ liệu tổng hợp và danh mục giả. Không chạy Google Apps Script, không truy cập Google/Internet/máy trường. Không điều khiển máy thật.

- `scripts/m7-web.js` máy chủ riêng chỉ 127.0.0.1, tài khoản Web thử riêng (scrypt), token opaque 30 phút, login giới hạn, scope role khác Hub; token Hub/HS bị từ chối, token Web không gọi Hub, không route máy/command. `scripts/m7-demo.js` khởi động hai dịch vụ riêng, hai mật khẩu thử khác nhau. Web chỉ đọc đúng gói M54 xác nhận gần nhất qua file nội bộ cố định, không đường dẫn upload/URL tùy ý. Kho Web riêng atomic + checksum; restart đọc lại đúng, corrupt chặn.
- `src/web-admin/model.js` lịch minh họa 5 ngày, 6 tiết, 2 phòng mẫu, 3 lớp và 2 GV giả. Chặn xung đột phòng/lớp/GV, GV chỉ sửa lịch mình; admin được xử lý phiếu bảo trì mẫu theo thứ tự mở→đang→đóng. Không liên quan tình trạng/điều khiển thiết bị thật.
- 16 câu hỏi mẫu nguyên từ synthetic-bank: khối 3 có 5, khối 4 có 5, khối 5 có 6; lọc khối/chủ đề, xem đáp án, lưu danh sách đọc theo vai trò, không sửa nguồn hay phát đề.
- Báo cáo chỉ nhận gói M54 đúng schema/hashes/nguồn đã xác nhận, phiên bản tăng, số liệu đúng ràng buộc, không nhận tên máy, tệp, biên nhận, điểm cá nhân hoặc token; gói cũ/có thêm field/giả mạo/dữ liệu lỗi bị chặn. Bản đã lưu không bị ghi đè nếu nguồn hỏng. Gói room và exam đều thử trên real synthetic Hub. Mọi thao tác thay đổi có preview hash theo actor, revision, xác nhận, chống lặp; không có Google hay liên thông thực.
- Giao diện riêng Visual+ Ledger, ba bảng màu Lam mực (mặc định), Ngọc lá, Đất nung sáng/tối, font Baloo 2 offline, logo nguyên asset HNH, thanh chọn và panel motion riêng, giảm chuyển động. `src/web-admin/DESIGN.md`.

## Chạy thử cục bộ (chỉ dữ liệu giả, không cài thư viện)
Node 20/22+ đã có sẵn, tại thư mục tram-phong-tin. `npm run test:m7` kiểm tự động. `npm run demo:web` Web đơn lẻ (chưa có gói LAN), với biến môi trường M7_PASSWORD tự đặt riêng >=12 ký tự, user gv-web-mau. `npm run demo:m7` dùng biến M52_PASSWORD và M7_PASSWORD khác nhau (không mật khẩu trường); mở các URL loopback in ra từ terminal, mặc định LAN 4173 / Web 4175. Tên GV Hub gv-thu-nghiem, Web gv-web-mau. Từ 09 ở Hub, xác nhận xuất và nạp gói Web mẫu M54, ở Web nhánh Tổng hợp làm mới -> xem trước -> xác nhận nhận. Đóng tiến trình ngừng cả hai, dọn sandbox; không cấu hình router, tường lửa hoặc tai khoản mạng. Chưa thử Windows, Mac, iPad hay iPhone thật.

## Kiểm chứng
- `M7_CAPTURE_REPLAY=/tmp/m7-replay.json npm run test:m7`: 170 điều kiện API qua: xác thực tách riêng, chặn 3 loại xung đột lịch + phạm vi GV, xác nhận revision cũ, idempotent, role admin, bảo toàn nguồn 16 câu và mẫu bộ lọc, tệp gói M54 chính xác từ Hub 40 Agent giả, gói phòng và gói thi đã duyệt 1/2, source stale/tamper/hash/restart/expiry, logo gốc trong HTML, không lộ điểm từng em. Nguồn bridge nguyên byte sau kiểm.
- `node src/web-admin/tests/build-replay.js /tmp/m7-replay.json <qa-dir>` tạo bộ kiểm phát lại phản hồi rõ nhãn; 594/594 kiểm (33/config) Chromium 18 cấu hình 390/820/1366 × 3 chủ đề × sáng/tối, luồng GV đặt lịch/xung đột/đọc câu/nhận gói, admin nhận & đóng phiếu, contrast tab active, vùng chạm, không tràn. Đây là replay, không browser-to-server E2E hoặc máy thật.
- Hồi quy thêm M52, M53, M54, M55, M56, M57, M58, M61, M62, M63, portable. Không cài thêm dependency.

## Tiếp theo
Gói chạy thử offline, tài liệu triển khai có kiểm sha/nguồn, bản mô phỏng riêng mới cho thầy trải nghiệm và checklist thử **2 máy trường** do thầy chủ động, không thực thi mạng từ Web này. Chỉ sau đó đánh giá tiếp phần app Windows và mạng thật; hiện chưa phải app cài đặt hoàn chỉnh, chưa có kết nối Apps Script thật, không công bố là sản phẩm triển khai chính thức.
