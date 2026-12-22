# Soạn sáng kiến đầy đủ

Mở `index.html`. Trong Cài đặt → AI viết bài, nhập khoá Gemini của mình và kiểm tra khoá. Sau đó chỉ cần nhập tên đề tài rồi bấm **Soạn sáng kiến đầy đủ**. Kiểm tra thông tin mặc định trong **Thông tin thêm** trước khi gửi nếu cần đổi tác giả, đơn vị, môn hoặc năm học.

- Viết tự động cần mạng và gọi nhiều lượt, có thể phát sinh chi phí hoặc chạm giới hạn của tài khoản. Khi báo không tìm thấy mô hình, chọn mô hình khác trong Cài đặt.
- Dùng trên máy riêng. Khoá mặc định lưu trong phiên của tab. Các trang cùng nguồn có thể truy cập bộ nhớ trình duyệt. Chỉ chọn ghi nhớ nếu tin cậy các trang đó. Nút **Xoá khoá** xoá khoá lưu lâu dài và khoá phiên ở tab này.
- Đây là công cụ cho giáo viên. Đề tài, thông tin tác giả, ghi chú và nội dung các phần viết được gửi trực tiếp đến Gemini khi viết hoặc viết lại. Ở bậc miễn phí Google có thể dùng dữ liệu để cải thiện sản phẩm. Không đưa tên học sinh, thông tin riêng tư hay tài liệu mật vào bài.
- Mở **Chi tiết** để xem số từ, gồm cả chữ trong bảng. **Dừng** giữ phần đã xong. Sau khi mở lại, chọn **Tiếp tục bản nháp cũ** rồi **Tiếp tục viết**. Một bản trước khi soạn đề tài mới có thể tải ở màn chào. Nên tải JSON riêng cho từng đề tài.
- Xem lại từng đoạn, bấm vào ô bảng để sửa, duyệt khi đã kiểm chứng. Dòng đỏ và nhãn tô vàng cần kiểm tra. Rà soát tự động có thể bỏ sót dữ kiện hoặc đánh dấu cả số hợp lệ. Độ dài không bảo đảm chất lượng hay số trang. Đơn, mục thông tin thực tế, lời cam đoan và vị trí ký dùng khuôn cố định. Kiểm tra thẩm quyền tiếp nhận và các xác nhận trước khi nộp.

## Không có khoá

Trong **Dùng cách dán qua ChatGPT/Gemini**, chép yêu cầu, gửi cho trợ lý và dán nối các phần trả lời theo thứ tự. Giữ các tiêu đề dạng `## 6.4. Số liệu ban đầu`, bảng Markdown có dấu | hai bên, dòng `* Biện pháp 1. …` và `Hình 1. …`. **Dựng bài và tạo Word** vẫn xuất được khi còn thiếu mục. Việc chép, dán, sửa và xuất tệp chạy tại máy. Chỉ dịch vụ AI cần mạng.

## Bảo trì

Chạy `node sync.mjs` trong thư mục này sau khi sửa draft.mjs, word.mjs, writer.mjs hoặc compose.mjs. Commit cả index.html để bản tải về không cần cài đặt. Các mô-đun chủ đề cũ phục vụ luồng nâng cao và kiểm thử tương thích.

Chạy `node test-writer.mjs`, `node test-oneclick.mjs`, `node test-interview-samples.mjs`. Với Playwright và Chromium, chạy `node test-browser.cjs` (biến CHROMIUM chỉ đường dẫn trình duyệt, TEST_FILE=1 để mở trực tiếp nếu trình duyệt cho phép). Đối số tuỳ chọn là thư mục ảnh có sẵn. Kiểm thử dùng phản hồi giả lập, không cần khoá.
