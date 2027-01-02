# Phiếu nghiệm thu bước đầu — 2 máy Windows (CHƯA THỰC HIỆN)

Mục đích của lần lên trường đầu tiên: xác định **hai máy được phép sử dụng có kết nối LAN nội bộ được không**, trước khi tiến tới thử nghiệm phần mềm. Chưa tác động mạng trường, chưa cài phần mềm, chưa kết nối Google.

## A. Chuẩn bị và quan sát
- [ ] Thầy chọn đúng 2 máy được trường cho phép thử, đánh dấu PC-A (GV dự kiến), PC-B (HS dự kiến); chưa dùng bài/hồ sơ học sinh.
- [ ] Hai dây Ethernet RJ45 đã biết hoạt động, mỗi dây riêng. Không dùng dây quang.
- [ ] DrayTek Vigor2927: kiểm tra nhãn cổng LAN còn trống thực tế; không rút dây đang phục vụ phòng/thiết bị khác, không dùng WAN/DSL. Nếu không chắc cổng nào là LAN trống, dừng và chụp mặt cổng (che thông tin riêng).
- [ ] Nối một dây từ PC-A vào một cổng LAN trống; dây kia từ PC-B vào cổng LAN trống khác. Không reset, đổi cấu hình router, đổi VLAN, IP, DNS hay tường lửa.
- [ ] Kiểm biểu tượng Ethernet/đèn link của hai máy và hai cổng, ghi **có link/chưa có link**. Nếu không lên link, không thử cài phần mềm: kiểm đúng đầu cắm hoặc đổi sang dây dự phòng đã biết tốt, rồi dừng nếu vẫn chưa có link.

## B. Chỉ kiểm tra trạng thái, không quét mạng
- [ ] Trên mỗi Windows, mở Settings → Network & Internet → Ethernet; xem trạng thái kết nối và thông tin IPv4/subnet được cấp (không đổi).
- [ ] So sánh IPv4/subnet ngay tại chỗ; nếu 169.254.x.x, hai mạng khác nhau, thiếu thông tin hoặc bị chính sách trường chặn, dừng và báo D tình trạng, không tự đặt IP.
- [ ] Nếu hai máy cùng mạng nội bộ và thầy có quyền thử, có thể kiểm **đúng một IP PC-B đã biết** từ PC-A bằng chức năng kiểm kết nối thông thường. Không quét dải IP, không bật firewall rule, không thay cấu hình. Ping không phản hồi **không chứng minh dây hỏng**, có thể do chính sách Windows; dừng và báo D nếu chưa rõ.
- [ ] Chụp ảnh đèn link và màn Ethernet đã che IP/địa chỉ MAC khi chia sẻ ra ngoài; trong chat riêng có thể gửi trạng thái/subnet đã che phần định danh. Ghi máy A/B, có link, cùng subnet?, thử kết nối kết quả gì (nếu được phép). Không chụp màn học sinh hoặc dữ liệu trường.

## C. Phần mềm — chỉ sau khi bước A/B đạt & thầy duyệt
- [ ] Trên một máy Windows có Node 20/22+ sẵn, kiểm ZIP và chạy self-test loopback. Gói này **không kết nối máy B**.
- [ ] D và thầy thống nhất phạm vi thử software 2 máy riêng, chọn dữ liệu giả, cơ chế xác thực/quyền/cleanup. Chỉ chuẩn bị một bản thử LAN được duyệt riêng sau kiểm kết nối.
- [ ] Thử nhận/lưu/nộp tệp giáo dục giả, ngắt nối lại, biên nhận duy nhất, xem điểm 0 khác chưa nộp; dùng Word/Scratch thật trên máy được phép khi có kế hoạch kiểm chứng.
- [ ] Chưa bật khóa màn hình/chia sẻ/camera/điều khiển OS, Internet thật, Google Apps Script hoặc cài trên cả lớp. Chưa đưa vào kiểm tra chính thức đến khi có nghiệm thu thực địa và duyệt của trường.

**Kết luận lần đầu:** □ Hai máy có link & cùng mạng · □ Chưa đủ bằng chứng · □ Cần kiểm kỹ thuật tại chỗ.
