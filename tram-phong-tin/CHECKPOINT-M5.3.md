# M5.3 · Luồng Giao/Thu thực hành số + phiếu điểm
Ngày 02/01/2027, ICT. Nền exact PR24 `d7bfd21342b75a886e50af831f63e906b35dbfdf`. Trường Tiểu học Huỳnh Ngọc Huệ · Lê Bảo Tú, Giáo viên Tin học. Bản thử nghiệm riêng trong môi trường loopback. Chưa gộp main.

## Mục tiêu học kỳ II
Kiểm tra không giấy trong tiết 35 phút: máy sẵn sàng → phát đề → HS làm lý thuyết và thực hành → thu bài có biên nhận → GV đối chiếu cuối tiết, có thể chấm sau tiết → duyệt kết quả → xuất bảng điểm. Kịch bản mẫu độc lập (không nối Hub): https://tram-phong-tin-tiet-kiem-tra.sinceredragonfly11.chatgpt.site .

## Phần thực sự làm được
- Nhánh 04 Giao & Thu bài có vai GV / HS, breadcrumb và đường về bản đồ, đối chiếu phiên lý thuyết. Giữ 01/02/05/06.
- Giáo viên xác thực, chọn một tập con máy online giả thuộc đúng phiên thi mẫu 3 câu, phát **một phiếu cố định** qua API packages chính gốc. Không chấp nhận đường dẫn, tệp đính kèm tùy ý hoặc nội dung khác fixture. Chặn phát trùng / ngoài phạm vi / chưa đăng nhập / máy đã thu hồi; tuần tự hóa thao tác 04.
- Học sinh bản thử nhận byte TXT cố định, tính SHA-256 trong trình duyệt, ACK, chọn 3 nội dung (không mặc định đáp án), tạo byte TXT UTF-8 và giữ cục bộ khi giả lập mất LAN. Nộp khóa bản nháp để gửi lại chính xác; 8 tổ hợp nội dung được allowlist, giới hạn tải nhỏ, tên tệp cố định. Không cấp biên nhận cục bộ thay Hub. Hub lưu tệp và biên nhận bền vững, idempotent theo phiên/gói/máy; xung đột bytes bị chặn, kiểm SHA-256 trước ghi và đọc.
- Giáo viên xem tệp dưới dạng text, không HTML, tải bản thử; rubrics 3+2+2 điểm thực hành thủ công (không tuyên bố chấm SB3/Word); chỉ duyệt khi đã có biên nhận lý thuyết 3 điểm được GV duyệt. Giữ liên kết hai biên nhận, điểm chính xác (vd test 1+7=8), không tự ghi đè kết quả đã duyệt. Ledger synthetic ghi atomic/fsync bằng helper repo; CSV chỉ các hàng được duyệt, đối chiếu lại điểm lý thuyết và toàn vẹn tệp. Ledger chỉ sống trong sandbox loopback, xóa khi đóng bench; chưa kiểm restart production.
- Không thêm dependency, không mở OS / mạng trường / WAN, không thu thông tin HS thật.

## Kiểm chứng
- `npm run test:m53`: 2 test cases, 98 + 336 = 434 khẳng định đạt; 40 máy giả thực sự kết nối Hub TLS, 40 ACK đúng hash, 40 biên nhận riêng trên đĩa, 40 retry cùng biên nhận; xử lý corrupt bytes fail-closed, sai scope, mã chưa xác thực, thu hồi, grading ngoài giới hạn, trùng đồng thời, export chưa duyệt rỗng. Chỉ một ca đi trọn quy trình tổng điểm; các máy load thử không giả lập điểm.
- `npm run test:m52`: 124 khẳng định đạt, 40 máy giả, 36 ACK; thi/game giữ nguyên.
- `npm run test:portable`: 71/71 test.
- Giao diện Chromium thông qua harness phát lại response synthetic thật đã ghi, 342/342 điều kiện, 18 cấu hình = 390/820/1366 × 3 palette × ngày/đêm; 19 điều kiện mỗi cấu hình gồm mở đúng 04 theo vai, crumb, chọn nội dung, mất LAN giữ nháp không receipt, nối lại gửi lại, tệp xem chữ rõ, rubric, 8/10, vùng chạm và không tràn ngang. Không phải kiểm browser nối vào Hub (local Chromium executable chưa có), chưa đo FPS, Safari / iPhone / Windows thật chưa thử.
- Tái tạo replay: `M53_CAPTURE_REPLAY=/tmp/m53-replay.json npm run test:m53`, `node src/console/m5-live/tests/build-replay53.js /tmp/m53-replay.json <thu-muc-qa>`. Fixture chỉ dữ liệu synthetic redacted, tuyệt đối không phát hành hay nhầm với thực tế.

## Sau M5.3
Bổ sung quy trình thực hành Scratch .sb3 hoặc Word .docx có mẫu/rubric chính thức do GV duyệt; không tự tuyên bố chấm chính thức. Cần tách lớp nhận artifact theo allowlist, chống file nguy hiểm, phân quyền xem/tải, kiểm bộ nhớ, lưu giữ và xóa dữ liệu, backup/restore, phiên hành chính thực tế. Chưa mở upload tùy ý. Bảo trì 08 (tình huống synthetic) và báo cáo 09 tiếp tục sau. Kiểm 2 Windows tại trường: chỉ nối 2 cổng LAN DrayTek được phép, không reset/cấu hình/chạm cáp quang; không điều khiển OS khi chưa xác thực và nghiệm thu.

## Phương án song chế độ — thầy đề xuất 19:13 ICT
Một sản phẩm, hai chế độ: App LAN (máy GV chủ cục bộ, máy HS client nhẹ, kiểm tra offline); Web quản trị từ xa bằng Google Apps Script (đề xuất, **chưa nối Google**), nhánh lịch phòng, thiết bị, ngân hàng đề và báo cáo đã được GV duyệt. Tách dữ liệu: tuyệt đối không biến web thành cổng điều khiển thiết bị LAN từ Internet; app độc lập khi mất internet. Thiết kế gói đồng bộ có phiên bản, scope, checksum, idempotency và màn xác nhận; chỉ dữ liệu được phép, ưu tiên tổng hợp/ẩn danh, không đồng bộ bài làm học sinh/điểm thật lên Google khi chưa được trường và thầy duyệt. Chưa tạo deployment, tài khoản, bảng tính, khóa hoặc API Google; không động Google Cloud/billing. Cần bản mẫu Web read-only dùng fixture synthetic để thầy duyệt trước; switch/hub tính sau.
