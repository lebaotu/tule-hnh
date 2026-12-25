# Trạm Phòng Tin · Checkpoint M5.1

Mẫu tương tác riêng của M, dựng từ SHA `9b817259b4178b73c5e7598a8a6b9aa7263be679` trên nhánh `muse/tram-phong-tin-m5-ui`.

## Phạm vi

- Chỉ thêm `src/console/m5-preview/`; không sửa core, API, console tạm, 001, MG hoặc Mạch Ngọc.
- Dữ liệu giả, ghi rõ **MÔ PHỎNG**; không gọi API, không mở OS thật, không điều khiển qua WAN.
- Bản đồ 10 module theo `contracts/modules-map.json`.
- Ba màn exemplar:
  1. Tổng quan điều hành giáo viên: bản đồ 5 dãy × 8 máy, 2 lối đi, bàn GV, bảng/máy chiếu, cửa; dòng tiết học 35 phút gồm 6 chặng; chọn 1 máy/dãy/tất cả; ACK, offline, lỗi, thu hồi; nút OS/WAN bị khóa kèm lý do.
  2. Học sinh làm bài: giờ Hub, lưu nháp cục bộ/đồng bộ, mô phỏng mất LAN, biên nhận, điểm chờ GV duyệt, tín hiệu rời trang chỉ tham khảo.
  3. Trò chơi LAN Tiếp Sức Đồng Đội: trạm, khiên, vòng cứu trợ, bảng tổ, máy mất mạng/thu hồi, Hub tính điểm.
- Sáng/tối/tự động; Nhẹ/Cân bằng/Cao; responsive 390/820/1280/1366/1920; in nền trắng.

## Mở mẫu

Mở trực tiếp `index.html` bằng trình duyệt, hoặc phục vụ thư mục tĩnh. Tham số kiểm tra tùy chọn: `?screen=teacher|student|game&theme=light|dark|auto&perf=light|balanced|high`.

## Chưa kiểm ở checkpoint này

- Chưa nối API thật; D/An nối và kiểm lại lõi sau khi thầy duyệt exemplar.
- Chưa kiểm hai máy Windows thật, Veyon/OS thật, LAN vật lý, máy yếu phòng Tin hoặc dữ liệu thật.
- Bố trí 5 dãy × 8 là bố trí tham chiếu; cần thầy xác nhận sơ đồ phòng thật trước khi cấu hình chính thức.

## Quyết định cần thầy/D duyệt

1. Duyệt nhận diện “Mạch tiết học” navy–teal và ba màn exemplar này trước khi nhân rộng 10 module.
2. Xác nhận bố trí vật lý thật của phòng (số dãy, lối đi, bàn GV, bảng/máy chiếu, cửa) để thay bố trí tham chiếu.

## Cập nhật exemplar v2 (thầy duyệt 25/12/2026)

- Logo trường thật ở góc trái kèm đúng hai dòng trường; Baloo 2 toàn giao diện.
- Ngăn trái 01–10 dáng lá nhà mình; nút/tab/đáp án chọn gradient nhấn phủ góc dưới phải, mặt bóng, vệt sáng 2,8 giây, nhấn lún lò xo; không Glass Liquid, nền đặc nhẹ.
- Chủ đề Ubuntu cam · Fluent xanh dương · Lá non xanh lá; nền Giấy ô li · Thước kẻ · Viễn thông; sáng/tối/tự động bằng biểu tượng tròn, avatar ngoài cùng; nền tối hạ bão hòa, không sặc sỡ.
- Giữ nguyên bản đồ 5 dãy × 8, dòng tiết 6 chặng, ACK/offline/thu hồi, giờ Hub, lưu nháp, điểm chờ duyệt và lý do khóa nút; vẫn mô phỏng, chưa nối API/OS thật.

## Cập nhật v3 — tinh chỉnh theo D (25/12/2026)
- Giữ nhận diện v2 thầy duyệt (logo thật, ngăn trái dáng lá, nút gradient vệt sáng, Ubuntu/Fluent/Lá non, nền 3 loại, không Glass Liquid).
- Màn GV có chế độ **Bản đồ gọn** (mặc định ở khổ ≥1181px): thu gọn tiêu đề/KPI/dòng 35 phút, đủ 40 máy trong một khung ở 1366×768 và 1920×1080, không cuộn dọc để xem bản đồ. Nút bật/tắt Bản đồ gọn và Thu/Mở panel chi tiết.
- Bản đồ vẽ rõ 2 lối đi sau dãy 1 và dãy 3, nhãn sơ đồ phòng thực; bố trí tham chiếu 5×8, cấu hình lại sau khảo sát phòng thật.
- Trạng thái máy luôn chữ + ký hiệu + màu; nút nổi chữ trắng tương phản rõ ở sáng/tối; in luôn chữ tối trên nền trắng kể cả chữ phụ.
- Đã chụp kiểm 390/820/1280/1366/1920 sáng/tối, Nhẹ/Cân bằng/Cao. Chưa nối API, chưa merge main, chưa nhân rộng 10 module — chờ D duyệt một lượt cuối.

## Cập nhật điểm nhấn chặng/máy
Chặng đã xong, máy chờ ACK/hỗ trợ và máy lỗi dùng cùng mặt bóng, gradient phủ góc dưới phải và vệt sáng lướt 2,8 giây lệch pha; màu trạng thái vẫn phân biệt rõ. Hiệu ứng tắt ở mức Nhẹ, giảm chuyển động và bản in.

## M5.1 — D kiểm và chốt logic mẫu sau bàn giao M

Cơ sở chính xác: commit M 342c41fcadf64cc55aff5209c4e6470f1faf7458 (tree bcff2d6d2e8b3f8eb9f375737482d348bec14aa8). Giữ 3 bảng màu, 3 nền, góc lá, điểm nhấn M, 2 lối đi, Bản đồ gọn và panel thu/mở. Không sửa lõi, API, console cũ, 001, MG hoặc Mạch Ngọc; không gộp main.

- **Giáo viên:** số liệu từ fixture 40 máy; phạm vi gửi có 36 đủ điều kiện, 2 mất LAN, 1 thu hồi, 1 lỗi. ACK là giả lập có đợi 650ms, phạm vi/phiên thao tác riêng, hủy kết quả cũ khi đổi phạm vi, không báo thành công cho máy bị loại. M14 cập nhật nhãn khi ACK. KPI biên nhận 32/40 khác ACK; 37/40 nối Hub giả (máy lỗi vẫn có thể nối, 2 offline và 1 thu hồi không được nối). Mọi nút thao tác OS/WAN vẫn khóa.
- **Học sinh:** 1 câu mẫu độc lập, lựa chọn/nháp/biên nhận lưu cục bộ theo key dành riêng M5.1, không chứa dữ liệu thật. Mất LAN mô phỏng không cấp biên nhận; nối lại mới nộp; khóa đáp án sau nộp hoặc hết giờ. Tải lại giữ trạng thái, một biên nhận giả duy nhất trong mỗi phiên. Phiên mẫu mới chỉ mở sau khi chốt/hết giờ, ID giả không trùng. Nếu trình duyệt từ chối đọc/ghi, chỉ dùng bộ nhớ phiên và nói rõ không bảo đảm lưu khi tải lại. Đồng hồ chỉ là mô phỏng, không phải đồng hồ Hub.
- **Trò chơi:** bắt đầu từ vòng 4 trên 6 của dữ liệu ví dụ, 3 câu mẫu, chọn/gửi/khóa lượt/mở vòng tiếp/kết thúc. Điểm giả +100 khi đúng, giảm khiên khi sai; chống gửi trùng, bảng tổ lấy phạm vi từ fixture. Không tự nhận là chấm điểm thi thật hoặc đồng bộ Hub thật.
- **Điều hướng:** 01/05/06 chạy đúng màn, các module còn lại có lý do khóa riêng, chưa nhân rộng. Tham số URL và tùy chọn giao diện giới hạn trong giá trị hợp lệ.
- **Font:** Baloo 2 Việt variable 400–800, nhúng bytes nguyên gốc từ tài nguyên đang dùng ở tht-d1 trong lebaotu/tule68 tại main 55e5140c9d14cfbd953118a96bc4c9138edbb80c. SHA256 4e3ebfdef65d2afbd8d6690cd7c070e12129c2274a3b59c6516ab51de1c2ce6e. License SIL OFL 1.1 kèm Baloo2-OFL.txt. Không tải font từ mạng; 79/79 chữ tiếng Việt có dấu trong mã giao diện có glyph. Giữ logo trường đã nhúng sẵn.
- **Mở thử:** mở index.html trực tiếp trên trình duyệt máy tính, không cần Internet. Đây là mẫu giao diện HTML dùng dữ liệu giả; chưa phải bộ cài GV/HS hoặc sản phẩm có kết nối LAN. Xem [minh chứng](evidence/README.md). Để chạy kiểm thử từ thư mục tram-phong-tin, cần Python + Playwright và Chromium, đặt biến CHROMIUM theo đường dẫn Chromium; chạy python src/console/m5-preview/tests/behavior.py và python src/console/m5-preview/tests/layout.py; lõi npm run test:portable. Có thể đặt M5_EVIDENCE_DIR để chọn thư mục kết quả.
