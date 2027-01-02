# Sổ quản trị Web · Visual+ Ledger

## Nhận diện
Sổ tuần có lề gọn: trang giấy kỹ thuật, thẻ số liệu gáy màu, biểu tượng lịch kết nối. Không sao chép giao diện phần mềm quản lý phòng Tin. Logo HNH và Baloo 2 kế thừa nguyên asset đã duyệt (không tái tạo, dùng cùng giấy phép Baloo2-OFL). Tên hiển thị chỉ là Sổ quản trị phòng Tin số, không gắn nhãn Visual+/phiên bản lên màn học.

| Chủ đề | Màu chính sáng | Nền sáng | Màu chính tối | Nền tối |
|--|--|--|--|--|
| Lam mực (mặc định) | #344e9c | #edf1fb | #a6baff | #111827 |
| Ngọc lá | #176849 | #eaf4ee | #a4ecc2 | #10241d |
| Đất nung | #994027 | #f8efe9 | #ffc2a9 | #2b1c1b |

Toàn bộ token nền/thẻ/chữ/viền/nút chính/trạng thái ở style.css. SVG 24×24 nét 1.9 đầu tròn, nút 46×46. Header 2 dòng trường, thẻ tác giả 2 dòng căn giữa max 430px. Lưới tuần 5 cột trên desktop, 2 tablet, 1 trên máy nhỏ; 4 tab 2×2 ở mobile. Nút vào sổ gọn, không sát cạnh. Font offline. Không tải ngoài.

## Motion UI · Sổ giấy
Thanh chỉ mục trượt xuất hiện khi đổi nhánh; panel như đưa tờ ghi chú lên khỏi bìa (translate Y 5px + opacity, 250ms); nút phản hồi lò xo scale 0.965 khi nhấn. Dữ liệu và biểu tượng lịch ổn định, không xoay/bob vô nghĩa, không che chữ. Xem trước đúng thao tác, vùng xác nhận cuộn theo người dùng khi chủ động bấm, không tự chuyển mạch đọc. Thay đổi chỉ transform/opacity, reduced-motion loại animation/transition và cuộn mượt. Không tuyên bố FPS máy yếu khi chưa đo thật.

## Trải nghiệm và ràng buộc
Lịch tuần, thiết bị, học liệu, tổng hợp là bốn nhánh có dữ liệu và hành động thật trong Web **mẫu**. Luôn phân biệt gói chưa nhập / đã nhận, 0 thật / chưa có gói; không theo dõi máy trực tiếp. Các hành động thay đổi cần xem trước chính xác và xác nhận; trạng thái rõ, phân quyền GV/quản trị, thao tác bằng bàn phím, focus-visible và nút đủ chạm. Không dùng tài khoản trường. Tách Web khỏi Hub, không có API điều khiển phòng Tin qua Web. Chỉ sau khi thầy duyệt thiết kế + nghiệm thu, mới đánh giá phương án Apps Script và phân quyền thực tế (chưa triển khai).
