# 006 — Xưởng Game Tri Thức · Xưởng Game Ánh Sao (địa chỉ VIP)

Sảnh 15 vỏ trò chơi tri thức cho lớp học tiểu học, chơi trên nền ngân hàng câu hỏi của sản phẩm 004: chọn Môn → Lớp → Chủ đề → Bài, chọn vỏ game (Kéo co, Leo núi, Đua thuyền rồng, Vòng quay, Mở ô kho báu, Bingo, Ai là triệu phú, Đua điểm tổ, Rồng rắn lên mây, Cờ cá ngựa, Phòng Thoát Hiểm, Nhảy dây, Đập niêu đất, Ô ăn quan, Giành Cờ Tri Thức), 3 chế độ Cả lớp / Đối kháng tổ / Tiếp sức, tổng kết phiên theo mức độ TT27. Cổng khoá mã truy cập dùng chung mã nhà (trong tệp chỉ lưu bản băm SHA-256); công tắc `KHOA_BAT` trong mã — bản nộp thi đặt `false` là gỡ khoá.

**Tác giả:** Lê Bảo Tú — Giáo viên Tin học, Trường Tiểu học Huỳnh Ngọc Huệ.
**Bản trực tuyến (địa chỉ VIP, từ v1.10.4):** https://lebaotu.github.io/tule-hnh/xuong-game-anh-sao/
**Địa chỉ cũ:** https://lebaotu.github.io/tule-hnh/006-xuong-game-tri-thuc/ — đóng băng ở bản v1.10.3, không còn cập nhật.

## Kiến trúc
- Một tệp HTML duy nhất tự chứa (~4,6 MB): mọi ảnh, nhạc WebAudio, dữ liệu câu hỏi đều nhúng trong tệp. Chạy trực tuyến tại địa chỉ VIP, hoặc chép tệp `index.html` ra USB mở bằng trình duyệt là chạy offline ở phòng Tin (kiểm mã bằng bản băm hoạt động cả khi không có mạng, có fallback JavaScript thuần cho `file://`).
- Từ v1.10.4, thư mục này là nơi phát hành DUY NHẤT của sản phẩm 006.

## Nhật ký cập nhật
- **01/12/2026 — v1.10.4 (lên địa chỉ VIP):** ba chỉnh cuối ở cổng khoá theo góp ý của thầy sau khi xem lại bản ghi hình buổi dùng thử: (1) số trong 6 ô mã ẩn TUYỆT ĐỐI — gõ tới đâu ô hiện dấu chấm tròn tới đó ngay lập tức, không còn hiện thoáng số như bản trước; chỉ nút con mắt mới hiện số khi cần kiểm tra; (2) biểu tượng con mắt đổi sang kiểu theo trạng thái: đang ẩn mã là hình mắt gạch, đang hiện mã là hình mắt mở; (3) bỏ dòng ghi chú nhỏ dưới thẻ khoá cho gọn. Sản phẩm chuyển nhà sang địa chỉ VIP `xuong-game-anh-sao` (đứng cạnh Thư viện Ánh Sao của 007); địa chỉ 006 cũ giữ nguyên bản v1.10.3.
