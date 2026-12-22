# Hoạt động dạy học Tin học 3–5

Trang chiếu và phiếu in cho tiết Tin học, bám kế hoạch dạy học trong `js/ke-hoach.js`.

Mở `index.html` trực tiếp trên máy. Trang không cần mạng.

Phông chữ và logo nằm trong thư mục này. Kho gốc chưa có file logo và file phông, nên bản trong `hddh` là bản chép để trang mở được khi không có mạng.

Chọn lớp, tuần, bài, giai đoạn. Bấm Chiếu để đưa một hoạt động lên hết màn hình. Chữ và ô bấm lớn theo cỡ màn. Bấm Đưa vào tiết rồi Chiếu tiết để đi một mạch và xem tổng số phút. Đánh dấu chỉ lưu trên máy này.

Mỗi hoạt động có một hình SVG trong `hinh/thu-vien.js`. Dạng đoán hình lấy hình từ dữ liệu của hoạt động.

Phiếu in khổ A4, nền trắng, đúng dạng hoạt động. Phiếu học sinh và phiếu đáp án mỗi loại một trang. Nút In đáp án là bản dành cho thầy.

Chạy kiểm tra:

```
node kiem-tra.mjs
```

Bộ kiểm tra mở Chrome ở 1366×768 và ở 390px. Với mỗi hoạt động mẫu, bộ thử ca sai, ca đúng, làm lại, hiện rồi ẩn đáp án. Chỗ điền của L4-T05-01 còn thử một thứ tự khác vẫn được tính đúng. Sau đó bộ xuất 20 phiếu trên Chrome và 20 phiếu trên WebKit. Mỗi phiếu một trang A4, chữ thường 12pt và tiêu đề 16pt.

Chặng 1 có 10 hoạt động mẫu, đang chờ thầy xem. Dạng màn chiếu đã dựng đủ 12; hai dạng Thử thách theo tổ và Vẽ hoặc kể chuyện chưa gắn vào tiết mẫu. Chưa soạn lô tiếp theo.
