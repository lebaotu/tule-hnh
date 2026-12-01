# 004 — Kho Học Liệu Số · Kho Học Liệu Ánh Sao (địa chỉ VIP)

Kho học liệu số đa môn cho giáo viên tiểu học: chọn Môn → Lớp → Chủ đề → Bài là có ngay ngân hàng câu hỏi bám SGK Kết nối tri thức để dạy trong tiết (Trình chiếu, Luyện tập nhanh, Hồ sơ bài học), kèm trò chơi theo bài. Tổng kho: 7 môn, 1.044 bài, 11.184 câu hỏi — đây là "bộ não" dữ liệu nuôi các sản phẩm 005, 006 và 007 của nhà. Cổng khoá mã truy cập dùng chung mã nhà (trong tệp chỉ lưu bản băm SHA-256); công tắc `KHOA_BAT` trong mã — bản nộp thi đặt `false` là gỡ khoá.

**Tác giả:** Lê Bảo Tú — Giáo viên Tin học, Trường Tiểu học Huỳnh Ngọc Huệ.
**Bản trực tuyến (địa chỉ VIP, từ v1.4.2):** https://lebaotu.github.io/tule-hnh/kho-hoc-lieu-anh-sao/
**Địa chỉ cũ:** https://lebaotu.github.io/tule-hnh/004-kho-hoc-lieu-so/ — đóng băng ở bản v1.4.1, không còn cập nhật.

## Kiến trúc
- Tệp `index.html` (~4,76 MB) đi cùng 3 tệp chunk đặt cạnh: `bia.js` (ảnh bìa các môn/trò chơi), `bo-nao.js` (tranh nền cổng khoá "Bộ não tri thức"), `nen-chao.js` (tranh nền màn chào "Cây não tri thức"). Thiếu chunk nào thì phần tương ứng tự lùi về nền dự phòng, app vẫn chạy bình thường.
- Chạy trực tuyến tại địa chỉ VIP, hoặc chép cả thư mục ra USB mở bằng trình duyệt là chạy offline ở phòng Tin (kiểm mã bằng bản băm hoạt động cả khi không có mạng, có fallback JavaScript thuần cho `file://`).
- Từ v1.4.2, thư mục này là nơi phát hành DUY NHẤT của sản phẩm 004.

## Nhật ký cập nhật
- **01/12/2026 — v1.4.3:** sửa địa chỉ tải gói môn mặc định sang thư mục VIP này; rút gọn mục Thông tin trong Quản trị kho (dòng cập nhật một câu + đoạn giới thiệu hai câu); bỏ mục "Ảnh bìa môn và bài", thay bằng dải banner trang trí dùng tranh "Cây não tri thức" (thiếu chunk `nen-chao.js` thì tự lùi về dải chuyển màu navy–vàng). Dữ liệu và cổng khoá giữ nguyên từng byte so với v1.4.2 — đã kiểm toán đối chiếu MD5.
- **01/12/2026 — v1.4.2 (lên địa chỉ VIP):** màn chào có nền mới — tranh "Cây não tri thức" (cây vàng phát sáng hình bộ não trong thư viện trường, học sinh áo trắng khăn quàng đỏ quây quanh) làm lớp nền sau thẻ chào, có lớp phủ sáng/tối theo chế độ giao diện để chữ luôn đọc rõ; tranh nạp qua chunk riêng `nen-chao.js`, thiếu tệp thì màn chào trở về nền trơn như cũ. Sản phẩm chuyển nhà sang địa chỉ VIP `kho-hoc-lieu-anh-sao` (đứng cạnh Thư viện Ánh Sao của 007 và Xưởng Game Ánh Sao của 006); địa chỉ 004 cũ giữ nguyên bản v1.4.1. Dữ liệu và cổng khoá giữ nguyên 100% so với v1.4.1.
- **01/12/2026 — v1.4.1 (ở địa chỉ cũ):** thêm cổng khoá mã nhà chuẩn nhà (màn chào trước, bấm "Vào kho học liệu" mới hiện cổng; 6 ô chấm tuyệt đối; mắt theo trạng thái; mở khoá chỉ trong phiên) với tranh nền "Bộ não tri thức" phát sáng; tách ảnh bìa sang chunk `bia.js` và tranh bộ não sang chunk `bo-nao.js` để tệp index dưới trần đẩy. Toàn bộ dữ liệu (kể cả lời giải thích 1.125 câu Tin và cổng liên kết mở thẳng bài của MG) giữ nguyên từng byte so với v1.4.0 — đã kiểm toán đối chiếu MD5.
