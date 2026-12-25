# D — Rà soát độc lập M3, 25/12/2026

Nền An [PR #14](https://github.com/lebaotu/tule-hnh/pull/14), `4d5d3bc5d782eb4c8291302c146a2e704da48567`. Nhánh D riêng, chỉ thư mục tram-phong-tin, không gộp main. Thầy duyệt D sửa 5 lỗi ngày 25/12 lúc 07:00 ICT.

## Nghiệm thu 5 lỗi biên

| Ca | Trước sửa (D tái hiện) | Sau sửa |
|---|---|---|
| 1 | Bản nháp cùng seq khác nội dung trả 200, ghi đè | 409; retry cùng nội dung 200; seq cũ bỏ qua; seq không hợp lệ 400; Hub giữ bản mới |
| 2 | Nộp quá ân hạn 201 nếu khai thời gian cũ | 409 bất kể giờ client; trong ân hạn bản chưa có xác thực Hub chờ duyệt; nháp Hub không bị sửa sau giờ |
| 3 | Đáp án hết vòng vẫn 201, điểm tốc độ lấy số do client khai | 409 khi hết giờ; điểm & hòa dựa đồng hồ Hub, ID retry không thay đổi điểm |
| 4 | Gửi lại ID của vòng trước sang vòng mới vẫn 201 | Bắt buộc round_index/phase/client_answer_id, chặn replay khác vòng/chặng/nội dung; retry đúng chỉ nhận biên nhận cũ; kiểm cả vòng cứu trợ và restart |
| 5 | Kết thúc tiết 200 nhưng lưu nháp/nộp/trả lời vẫn 200/201/201 | Kết thúc/đổi tiết chốt từ nháp Hub, dừng game, chặn tác vụ/tiết cũ; GV vẫn xem lịch sử; OS gate tắt |

Cập nhật thêm màn hình GV tạm escape tiêu đề/mã khi hiển thị; StudentAgent biết round/phase đang thấy (không tự lấy câu mới khi gửi đáp án cũ), khôi phục nháp Hub mới hơn khi vào lại. Không bổ sung quyền điều khiển máy.

## Hồi quy độc lập

- `npm test`: Node 20.20.2, 22.24.0, 24.24.0, mỗi phiên bản 3 lượt; **47 PASS / 0 FAIL / 0 SKIP portable mỗi lượt = 423/423**. Tất cả 5 ca D mới chạy bên cạnh 42 ca M1/M2/M3 cũ; 18 ca Veyon OS SKIP vì không có CLI.
- M3 tải HTTPS TLS 40 máy giả: 40/40 vào thi, 40/40 autosave, 40/40 nộp bền vững, 40/40 retry; ba game mỗi game 80/80 câu trả lời, tổng 240/240. p95 nộp 109.60ms, Peak RSS 86.95 MB. [Báo cáo](loadtest-40-m3-report.md).
- Hồi quy M1 tải 40/40, 400 heartbeat; M2 tải 80MB & thu 40MB 40/40 khớp SHA, durable, dedup. [Tải M1](loadtest-40-report.md), [tệp lớn M2](loadtest-40-large-report.md).
- Toàn bộ kiểm trên Linux cô lập, loopback HTTPS với Room CA thật nhưng client/dữ liệu giả; không dùng hệ thống của trường.

## Giới hạn và bàn giao

Lõi logic M3 được nghiệm thu trong phạm vi mô phỏng. Không tuyên bố sản phẩm hoàn chỉnh: chưa thử switch và Windows 2 máy thực tế, điều khiển OS thật **vẫn tắt**. Panel GV tạm và API HS hoạt động, giao diện HS làm bài/chơi và quy trình GV đầy đủ còn cần nối/thiết kế với M, test từ đầu đến cuối trên giao diện thật. Kho 002 xác minh schema thực read-only; A/M1/D1 hiện kiểm gói mẫu chuẩn hóa, chưa kết nối xác minh schema nguồn thực. Phần ghép dữ liệu thật cần hoàn thiện trước triển khai, không nhập danh sách/điểm thật ở đây. M4 có thể phát triển trên nền lõi đã kiểm, không bỏ các giới hạn này; không mở WAN, Cloud/VPS vẫn tùy chọn. Duy trì lớp bảo vệ M2.
