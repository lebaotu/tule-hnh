# Xưởng Sáng Kiến — soạn từ một tên đề tài (bản thử offline)

## Luồng chính
Mở **index.html** bằng trình duyệt, nhập tên đề tài, bấm **Soạn sáng kiến · Tải Word**. Mỗi lần nhấn tạo một bản nháp mới, không hỏi phỏng vấn, không yêu cầu duyệt từng bước. Tác giả có thể tải JSON để mở trong công cụ soạn nâng cao, hoặc sửa nội dung trong Word. Luồng nâng cao và bản nháp trước đó vẫn giữ nguyên. Metadata tác giả lấy từ bản nháp cũ nếu đã nhập, không gắn mặc định tên tác giả ứng dụng vào hồ sơ mới. Không đưa dữ liệu thực nghiệm của đề tài trước sang đề tài mới.

## Nội dung
Tạo nội dung theo kho chủ đề Tin học tiểu học soạn sẵn; đây **không phải mô hình AI sinh tự do** hoặc dịch vụ trực tuyến. Đề tài chưa khớp chủ đề dùng phương án dự kiến theo khung chung và được thông báo rõ. Mỗi mục có đoạn văn, biện pháp, quy trình và tiêu chí thực hiện cụ thể. Word có bìa, Mẫu 01, Mẫu 03 đủ 11 mục chính/34 mục, bảng và phụ lục theo khuôn. Chỉ số, ngày áp dụng, minh chứng, xác nhận chưa biết giữ nhãn đỏ/vàng; nội dung do máy soạn chưa được duyệt vẫn có màu đỏ. Phải kiểm chứng và thay thông tin thật trước khi nộp.

## Nguồn / kiểm tra
- `topic-bank.mjs`: kho văn bản và bộ nhận diện chủ đề.
- `python-detail.mjs`, `scratch-detail.mjs`, `digital-detail.mjs`, `logic-detail.mjs`: nội dung mở rộng cho các nhóm trọng điểm Bảng A/Python, Scratch, an toàn số và Toán Logic/M1.
- `oneclick.mjs`: logic tạo bản nháp từ tên, phụ thuộc các hàm `createDraft`, `normalizeDraft`, `chooseTopic`, `CHECKS` và kho nội dung (có trong index).
- `index.html`: nhúng các nguồn trên, không tải module ngoài; mở trực tiếp khi ngắt mạng. Khi sửa nguồn cần đồng bộ phần nhúng tương ứng.
- `node test-oneclick.mjs /tmp/bang-a.docx`: kiểm 5 tiêu đề, số mục và bảng, tiêu đề, nhãn, JSON, entries OOXML, tạo .docx Bảng A để kiểm bản in. Độ dài đo theo từ tách khoảng trắng; số trang phụ thuộc Word và minh chứng, không cam kết số trang nếu chưa render.

- `python-extra.mjs`, `scratch-extra.mjs`, `digital-extra.mjs`, `logic-extra.mjs`: minh họa quy trình tiết học, nhiệm vụ, kiểm thử và rubric. `topic-examples.mjs`: bảng minh họa có dữ kiện đề bài giả lập và tiêu chí, không phải số liệu học sinh.

## Độ sâu bản thử
Bảng A/Python, Scratch, an toàn số và M1/Toán Logic có bộ nội dung chuyên sâu. 9 nhóm còn lại tạo bản nháp ngắn hơn; tiêu đề ngoài kho được xác định rõ là bản dự kiến. Chưa cam kết mọi đề tài đạt 29–39 trang. Không dùng số trang giả hoặc kéo giãn định dạng để tăng độ dài.
