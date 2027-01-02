# TRẠM PHÒNG TIN SỐ
**Trường Tiểu học Huỳnh Ngọc Huệ · Lê Bảo Tú · Bản thử ngoại tuyến M8**

Đây là gói **chạy thử trên một máy** bằng dữ liệu giả: 40 máy học sinh mô phỏng, Hub nội bộ có TLS và xác thực thử, Web quản trị cục bộ độc lập. Không phải bộ cài Windows, không điều khiển máy thật, không mở cổng LAN/WAN, không cài dịch vụ, không chạm Google. Đừng dùng tên, bài làm, tài khoản, mật khẩu hoặc hồ sơ học sinh thật.

## 1. Chạy thử
Trên MacBook hoặc Windows **đã có Node.js 20/22+**, giải nén ZIP vào thư mục mới (toàn bộ cây thư mục đi cùng nhau).

1. Mở Terminal (macOS) hoặc PowerShell (Windows) **trong thư mục có tệp CHAY-THU.js**.
2. Gõ `node --version`. Nếu không có Node hoặc dưới 20, dừng và báo D; gói không tự tải/cài Node.
3. Kiểm nguyên vẹn:

   ```text
   node CHAY-THU.js --check
   ```

4. Kiểm tự động (tùy chọn, dùng 40 Agent giả nội bộ):

   ```text
   node CHAY-THU.js --self-test
   ```

5. Mở chương trình:

   ```text
   node CHAY-THU.js
   ```

Chờ Terminal hiện **LAN mẫu**, **Web mẫu** và 2 mật khẩu ngẫu nhiên riêng từng lần chạy. Mở hai địa chỉ `http://127.0.0.1:...` được in ra **trên chính máy đang chạy**. Dùng tên/mật khẩu thử trên Terminal, không dùng tài khoản trường. Không tự mở cổng hay truy cập từ máy khác. Không cần npm install, OpenSSL ngoài hoặc Internet. Nếu báo lỗi hoặc trình duyệt/máy yêu cầu mở tường lửa: dừng, không thay đổi cấu hình.

Để kết thúc, trở lại Terminal và nhấn **Ctrl+C**. Chương trình dừng máy chủ/Agent giả và dọn thư mục tạm của lần chạy; dữ liệu thử không được lưu làm hồ sơ trường. Nếu tắt đột ngột thì báo D để kiểm lại, không tự xóa thư mục không rõ. Các mật khẩu thử hết hiệu lực khi chương trình ngừng.

## 2. Kịch bản cho thầy trải nghiệm
| Nhánh LAN mẫu | Làm thử |
|---|---|
| 01 · Bản đồ | Đăng nhập GV; chọn vài máy giả, thấy tình trạng |
| 02 · Điều hành | Gửi lời nhắc ngắn cho đúng nhóm đã chọn; đối chiếu ACK |
| 03 · Hướng dẫn | Chọn học liệu mẫu và theo dõi yêu cầu hỗ trợ tự nguyện |
| 04 · Giao & Thu | Phát phiếu TXT, Word/DOCX hoặc Scratch/SB3 mẫu; xác nhận nhận, nộp tệp mẫu, duyệt bằng rubric |
| 05 · Thi LAN | Mở đề giả 3 câu, lưu nháp, nộp; GV duyệt |
| 06 · Trò chơi | Tạo vòng chơi mẫu, tham gia và chuyển vòng |
| 07 · Internet tùy chọn | Thử mô hình phân loại, thời hạn; **không chặn/mở Internet thật** |
| 08 · Bảo trì | Tạo và chuyển phiếu sự cố giả từ Chờ → Đang → Xong |
| 09 · Báo cáo | Chọn phiên thi, xem sổ theo dõi lớp và duyệt/xuất đúng hồ sơ |
| 10 · Sao lưu | Xem quyền mẫu, thử archive vào kho riêng; **không ghi đè bài thi thật** |

Bài thực hành là **biến thể tệp mẫu cố định**, không phải trình Office/Scratch chạy thật. Phần giáo viên điều khiển máy, chặn mạng, chia sẻ màn hình và truy cập bên ngoài không được bật. Gói offline độc lập không mang nguồn 001/002/Mạch Ngọc: nghiệp vụ phiếu mẫu hoạt động, nhưng xuất theo hợp đồng 001 sẽ bị chặn do thiếu nguồn đã xác minh. Không tự tải nguồn khác để mở khóa.

### Một tiết kiểm tra 35 phút — kịch bản
- 0–5 phút chuẩn bị, chọn phạm vi.
- 5–15 phút lý thuyết; lưu nháp, biên nhận.
- 15–30 phút thực hành, nộp tệp.
- 30–35 phút đối chiếu đủ hai biên nhận, ghi thiếu, đóng tiết.
- Sau tiết: duyệt LT/TH và xuất sổ điểm. Điểm 0 thật khác hồ sơ chưa nộp/chưa chấm. Chỉ xuất hồ sơ đã duyệt.

**Đây là phân bổ kế hoạch; đồng hồ đề mẫu hiện 5 phút + ân hạn 30 giây. Chưa chạy tiết thật 35 phút.** Tất cả vẫn là mẫu để thầy nghiệm thu.

### Web mẫu độc lập
Ở Hub, nhánh 09 → xem báo cáo → xác nhận xuất và nạp gói tổng hợp Web mẫu; ở Web → Tổng hợp → Làm mới sổ → Xem trước nhận gói → Xác nhận. Web chỉ nhận số lượng tổng hợp, không nhận danh sách máy, bài làm, điểm mỗi em hay tài khoản Hub. Thử đặt lịch và xung đột phòng/giáo viên/lớp, xem phiếu mẫu, lọc 16 câu hỏi giả theo khối 3–5. Không tải dữ liệu Google.

## 3. Còn thiếu gì trước khi dùng trong trường?
Thử thách còn lại: Windows thật, hai thiết bị LAN thật, Word và Scratch thật, quy trình bài kiểm tra học kỳ II theo yêu cầu của trường, nghiệm thu quyền riêng tư và độ bền, phương án app cài đặt và Web Apps Script. Gói này không chứa bộ cài/adapter OS thật hoặc mã cấu hình firewall. Không chạy bộ cài cũ trong repository. Xem CHECKLIST-HAI-MAY.md trước khi thử kết nối.
