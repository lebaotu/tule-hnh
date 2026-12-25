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
