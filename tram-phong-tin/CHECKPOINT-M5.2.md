# Trạm Điều Hành Phòng Tin — M5.2 (tích hợp thử nghiệm, chưa thí điểm)

## Phạm vi
- Bản gốc M5.1 PR #19, head `12cf18fd645d01bdaebe86d5547535757b2bea3b`, giữ nguyên tệp exemplar, icon/logo/font và lõi. Thiết kế độc lập của nhà Lê Bảo Tú; không sao chép phần mềm bên ngoài.
- Cổng `scripts/m5-loopback.js`: 40 StudentAgent thực chạy trong **môi trường tổng hợp/loopback**, Hub HTTPS TLS với CA pinning, scrypt, ghép mã một lần; trình duyệt nối HTTP chỉ 127.0.0.1 vào gateway kiểm nguồn, danh sách endpoint cố định, Hub xác thực bên trong. Không Veyon/OS thật, WAN, quét mạng hoặc thiết bị trường.
- Trạm chính → Tiết học / Vận hành → 10 module. M5.2 mở nghiệp vụ 01 Tổng quan, 02 Dòng tiết & lời nhắc, 05 Kiểm tra/thi mẫu, 06 Trò chơi mẫu theo vai trò. Nhánh 03, 04, 07–10 **chưa tích hợp giao diện**: có tên, khóa và nhãn rõ. Sau này mở dần nghiệp vụ có API thật đã kiểm, không thêm nút ảo.
- Bản đồ 5 dãy × 8, đếm máy đủ điều kiện từ Hub, loại máy mất LAN, lỗi, thu hồi; lệnh nhắc ngắn duy nhất, ACK đúng ID/trạng thái/phiên. Không chụp màn hình, không khóa OS thật. Mã ghép lại vô hiệu hóa token cũ, không lưu token vào trình duyệt.
- Giáo viên xem phạm vi trước khi mở đề 3 câu hoặc tiếp sức 3 vòng. Học sinh nhìn đồng hồ Hub, nháp cục bộ với số thứ tự; không chấp nhận nháp cũ là thành công, đối chiếu hai nháp xung đột trước khi sửa/nộp; biên nhận thật từ Hub, thử lại giữ mã nộp. GV duyệt điểm quy tắc. Trò chơi khóa vòng/đáp án khi gửi, không tự chuyển vòng hoặc tự tính điểm.
- 3 chủ đề, 3 nền, chế độ nhẹ, sáng/tối, bảng đồ gọn, tương phản nút và input sửa riêng ở live.css; giữ Motion UI mẫu M5.1. Breadcrumb và nút quay về bản đồ, phạm vi lựa chọn không mất khi vào nhánh.

## Chạy thử tại một máy phát triển cô lập
Node.js 20/22+; không cần mạng, 0 dependency runtime mới. Dùng mật khẩu thử tự tạo, **không** dùng tài khoản/mật khẩu trường.
- macOS/Linux: đặt biến môi trường `M52_PASSWORD` (ít nhất 12 ký tự), rồi `npm run demo:m52`. Windows PowerShell đặt biến môi trường tương tự và chạy cùng script.
- Mở URL loopback mà terminal in ra (mặc định `http://127.0.0.1:4173/m5-live/index.html`). Chọn Giáo viên, tên mặc định `gv-thu-nghiem`, mật khẩu thử đã đặt. Học sinh thử ở cửa sổ khác, mã ghép một lần được GV cấp cho máy giả M01. Khi chạy kết thúc nhấn Ctrl+C, gateway xóa vault thử.
- 40 máy giả được seed, M22/M27 mất heartbeat, M35 thu hồi, M36 lỗi. Không sửa cấu hình LAN; tuyệt đối không bind gateway ra mạng. Để thử cả 40 online (vẫn giả), đặt `M52_ALL_ONLINE=1`. Không sử dụng tên học sinh hay hồ sơ thật.
- `npm run test:portable` từ checkout đầy đủ PR #19 (cần tệp tham chiếu 001, 002, Mạch Ngọc tại đúng đường dẫn, chỉ đọc); `npm run test:m52`. Kiểm hồi quy M5.2 có thêm `M52_CAPTURE_REPLAY=/path/temp.json` tùy chọn để ghi phản hồi tổng hợp đã loại mật khẩu/token, không chứa dữ liệu trường.
- Kiểm giao diện phát lại: `node src/console/m5-live/tests/build-replay.js /path/temp.json /path/temp-replay`. Phục vụ **tĩnh** thư mục dist trên máy thử cô lập, không công bố. Có banner phân biệt; kết quả UI phát lại không phải kiểm API thực. Gateway không bao giờ phục vụ script phát lại. Xóa fixture tạm khi xong.
- Browser E2E thật: `python src/console/m5-live/tests/browser.py` trong môi trường có Playwright và Chromium đã cài, chọn biến CHROMIUM đúng binary. Script mở Hub loopback thật (vẫn 40 máy giả). Chưa thực thi được tại máy cloud hiện tại vì binary Chromium cục bộ không có. Không cài/chạy thư viện lạ để vượt giới hạn.

## Cổng nghiệm thu 02/01
- 71/71 test portable trên lõi cũ, ba tệp hợp đồng tham chiếu chính xác hash lấy read-only từ head #19; không thêm tệp tham chiếu vào diff. 
- 123 kiểm ở `tests/m5-loopback.test.js`: 40 máy, 36/36 đủ điều kiện ACK đúng ID/version; ghép một lần và token cũ bị từ chối, vai trò bất hợp lệ, scope sai/thu hồi, truy vấn ngoài allowlist bị chặn; M22 hồi heartbeat, M27 vẫn offline; nháp cùng seq xung đột, nháp cũ không ghi đè, vào lại đúng bản, receipt bền vững và chống trùng, GV duyệt; 3 vòng thật tính trên Hub, HS không được chuyển vòng; thử kết thúc tiết, không truy cập log mật khẩu/token/mã ghép.
- UI Chromium dùng **phản hồi phát lại** từ bộ test trên: 768 điều kiện pass trên 30 tổ hợp 390/820/1280/1366/1920 × 3 chủ đề × sáng/tối, bao gồm màu chữ trường nhập, cỡ nút chạm, bản đồ đủ, nhánh con mở/đóng, phạm vi khi trở lại, luồng học sinh, xung đột nháp; không tuyên bố LAN thật/Windows thực tế.
- Chưa chạy trình duyệt nối API trực tiếp (script có sẵn). Chưa đo 40 máy vật lý, switch/router, Mạng/Veyon, Safari/iPad/iPhone thật. Chưa merge main.

## Thực địa tuần tới (thầy tự thao tác, không điều khiển từ xa)
1. Chọn hai máy Windows thử riêng, nguồn và dây còn tốt, đã được nhà trường cho phép kiểm. Không dùng học sinh thật, không đóng chương trình người khác.
2. Cắm mỗi cáp vào một cổng **LAN** của DrayTek Vigor2927, xem đèn link hai máy; không cắm WAN/quang, không reset router hay thay IP, không đổi VLAN, DNS, DHCP, firewall, không bật remote access.
3. Trên mỗi máy, xem `ipconfig` ở card Ethernet đang dùng, kiểm tra cùng mạng nội bộ. Chỉ ping đúng địa chỉ riêng của máy thử còn lại (không quét dải). Nếu không thấy nhau, ghi tình trạng link và báo D; không tắt firewall hay thay cấu hình vì có thể ảnh hưởng mạng trường.
4. Khi cả hai máy nhìn thấy nhau, chụp thông tin trạng thái đã che dữ liệu riêng, xác nhận lại với D về phạm vi test. Trước hết kiểm chương trình loopback tại một máy, sau đó mới lên kế hoạch test truyền/nhận gói **tổng hợp** qua LAN được cấp phép theo cổng an toàn M2. Gateway M5.2 không được dùng làm server LAN thật.
5. Chưa kiểm thiết bị thật thì kết quả vẫn là bản thử. Không phát hành cho lớp/chèn dữ liệu cá nhân cho đến khi thầy và D nghiệm thu phạm vi, RBAC, xác thực, thu hồi, mất mạng, rollback và nhật ký.

## Cột mốc kế tiếp
Tách nhánh con chức năng cho các nghiệp vụ còn thiếu: trước hết 04 Giao/Thu bài giả lập và 08 Bảo trì giả lập (chỉ hợp đồng 001 read-only). Sau đó 09 Báo cáo/Liên thông, 10 Cài đặt/Phân quyền an toàn, 03/07 chỉ thử mô hình/điều kiện đã duyệt. Mỗi nhánh có định danh, trạng thái, kiểm tính năng và đường quay lại riêng; không sao chép giao diện ngoài. M5.2 là điểm kỹ thuật, không là nghiệm thu toàn bộ sản phẩm.
