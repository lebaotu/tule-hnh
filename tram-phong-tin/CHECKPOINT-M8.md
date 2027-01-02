# M8 · Gói trải nghiệm ngoại tuyến và sảnh trình diễn riêng

Base runtime PR34 `516d22ba680260d1928ab577b3311fbd420c882b` (không thay mã runtime). Không merge/main/Pages, không cài đặt máy trường hoặc Google, không mở LAN thật.

## Gói offline có thể kiểm lại
- `release/build-bench.py`: allowlist 53 tệp được kiểm SHA-256 + manifest, ZIP 54 entry, ASCII paths, không root tuyệt đối, không symlink, không credential/state/token/TLS private key, không node_modules, không source thực 001/002/Mạch Ngọc, không installer Windows/agent CLI/Veyon thật. Runtime chỉ mock adapter, bind loopback trong launcher.
- `release/CHAY-THU.js` là launcher đóng gói; chỉ Node 20/22+ sẵn có, không cài phụ thuộc. `--check` đối chiếu toàn bộ cây tệp; `--self-test` tạo 40 Agent giả nội bộ + Hub TLS + Web riêng, chặn đường ngoài phạm vi, dùng 2 mật khẩu thử ngẫu nhiên; gói M54 one-way có 40 máy; cleanup. Gõ `node CHAY-THU.js` mở 2 URL loopback và tài khoản thử khác nhau, Ctrl+C dừng. Không chạy installer/agent OS thật.
- `HUONG-DAN.md`, `CHECKLIST-HAI-MAY.md`: quy trình thực hành, giới hạn thật, checklist 2 PC (2 dây LAN vào cổng LAN trống DrayTek; chỉ quan sát link/subnet, không reset/config/firewall/scan; D chưa kết nối); trước khi dùng trường, cần duyệt riêng. Vì không mang nguồn 001, export 001 bị chặn có chủ ý. Điểm/phiếu tại đây đều giả.

Kết quả ZIP: 448560 bytes, SHA-256 `94b8d71eb404cdffe4c1cdf1769ea577d9d553976b0d51a2068cf4243200b92f`. Build hai lần nguyên byte; 53 SHA khớp. Thử sửa một tệp → từ chối. Giải nén vào thư mục mới: 34 điều kiện self-test đạt (40 máy, 6 module route, M54 import và Web token isolation, deny lock và giữ notice safe, cleanup), M6.3 395 và M7 170 assertion từ ZIP đạt. Tổng 599 assertion từ gói giải nén; chưa chạy trên Windows/Mac thật.

## Bản trải nghiệm online riêng tư
[Trạm Phòng Tin Số](https://tram-phong-tin-so-trai-nghiem.sinceredragonfly11.chatgpt.site) chủ sở hữu riêng. Sảnh dẫn vào 10 nhánh nghiệp vụ LAN (phát lại phản hồi đã ghi từ synthetic API từng nhánh; chỉ kịch bản giới hạn, không backend Hub), 4 nhánh Web quản trị mẫu, mô phỏng xuyên suốt một tiết kiểm tra 35 phút (kế hoạch). Có hướng dẫn vai GV/HS/quản trị mẫu tự điền fixture; không nhập tài khoản trường; ví dụ bảo trì, gửi thẻ học liệu, Scratch, sổ đối chiếu, Web lịch và nhận báo cáo, lưu nháp, game. Tài nguyên HNH và font gốc, bố cục riêng responsive. Cảnh báo phát lại/dữ liệu giả hiện ở từng nhánh. 138 điều kiện trình duyệt đạt trên 3 độ rộng gồm landing + mở tất cả 10 nhánh/Web, vai trò, chính xác mẫu Scratch, 3 câu LT, game, sổ 36 máy. Các thao tác chi tiết đã kiểm ở từng mốc M52–M7. Không có kết nối máy trường; không phải app vận hành trực tiếp.

## Nghiệm thu còn thiếu
Dừng phát triển mô phỏng tại checkpoint này. Đợi Thầy Tú trải nghiệm, kiểm 2 máy được phép ở trường. Còn phải nghiệm thu Windows thực, mạng thật, native agent, Word/Scratch thật, bảo mật và Apps Script trước khi phát hành. Không tuyên bố đã thay chấm giấy trong trường cho tới khi quy trình thực tế đạt.
