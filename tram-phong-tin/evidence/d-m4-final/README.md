# Nghiệm thu lõi kỹ thuật M4 — D, 25/12/2026

Nền chính xác An PR16 head `0baf8c54a05bd1fb633f0cf1ddb2e590275e2a74`. Nhánh riêng D, chỉ thư mục tram-phong-tin; giữ nguyên minh chứng An.

## Sửa các lỗi tái hiện độc lập

1. **Sao lưu/khôi phục:** Duyệt bằng token một lần có hạn, gắn người dùng/backup ID/checksum/trạng thái sống/lựa chọn. Không nhận confirm dạng chuỗi, path ID/symlink sai, cấu hình hoặc mã thi/trò chơi không hợp lệ. Khôi phục bản ghi thi/trò chơi đã chốt bằng Map và tệp JSON; xóa tệp bản ghi lỗi thời sau khi ghi đủ tệp đích, rollback tự động nếu lỗi được bắt. Kiểm sau restart cả restore và rollback; mô phỏng lỗi sau ghi các module, xác minh phục hồi dữ liệu cả trên đĩa. Giữ phiên hiện tại, không khôi phục token/phiên cũ, phòng tạo lại không kích hoạt. Chặn khôi phục khi còn thi/chơi/chia sẻ/khóa/queue chưa lưu hoặc gỡ phòng có bài/thiết bị; chặn đổi sức chứa và quay lui ledger/outbox. Đây **không phải** backup toàn bộ tệp SB3/dữ liệu học sinh; không hứa atomic toàn bộ khi mất điện/kill đột ngột. Chỉ kiểm lỗi apply được bắt và restart sau khi kết thúc.
2. **Canary:** xác minh đúng pha, nguồn phiên bản không thay đổi, từ chối thiết bị đã thu hồi kể cả registry bền vững; wave kiểm toàn bộ mục tiêu trước khi ghi (không tự lọc bỏ máy hay hạ cấp). Rollback chỉ phiên bản thuộc đúng rollout đang nắm quyền, không hạ phiên mới hơn. Kết quả chỉ mô phỏng; không cài/chạy installer.
3. **Internet:** policy theo room + phiên đang hoạt động, mặc định LAN-only sau kết thúc/phiên mới; URL phải cùng origin và đúng ranh giới path, chặn credentials và encoded separator. Adapter mô phỏng và receipt tách từng room; migration không dùng lại global mode cũ. Máy HS đã xác thực room nhận đúng policy hiện hành. Không giao tiếp WAN/OS thật.
4. **Đồng bộ Mạch Ngọc:** checksum ràng buộc đích; idempotency và ledger key tuple không va chạm delimiter; gói trùng quan sát/mâu thuẫn điểm và trạng thái bị từ chối. Xem trước + token gắn người xác nhận, clear-score, baseline ledger. Baseline thay đổi trước confirm/flush yêu cầu xem lại; không ghi đè điểm mới bằng điểm cũ. Retry lưu lịch bền vững, chờ hoặc thủ công force_retry rõ ràng; 0/thiếu/miễn riêng. Dữ liệu hoàn toàn synthetic, không đăng nhập cloud.
5. **Nguồn A/M1/D1:** kiểm root thực canonical và tệp thường có kích thước giới hạn; chặn symlink ngoài root, sử dụng chính JSON đã kiểm thay vì đọc lại. Không cho client chọn root; chỉ fixture giả, nguồn thật chưa được gắn/kiểm.

## Test thực

- 57 ca portable gốc + 14 ca biên độc lập mới mỗi lượt. Node 20.20.2 / 22.24.0 / 24.24.0 × 3 lượt: **639/639 PASS**, 0 fail, 0 portable skip. Veyon OS 18 SKIP vì không cài CLI; Windows hai máy thực vẫn chưa kiểm.
- 40 client M1: 40 receipt durable và 40 dedup; M2: 40 download SHA256, 40 receipt, 40 dedup; M3: 40 thi/nộp và 240/240 game (3 chế độ ×80); M4: 24+16 TLS, 40/40 evaluate, 40 insert và 40 stale skipped; backup+preview PASS. Report JSON/MD và ma trận test trong thư mục này. Lượt đầu M4 eval 20/40 do token HS scope phòng không chứa session_id; D sửa đúng nguyên tắc xác thực hiện hành và chạy lại đủ gate.
- Không triển khai trường, không điều khiển OS thật, không mở LAN ngoài môi trường giả, không gộp main. Windows thực địa, tối ưu máy cũ, UI giáo viên/học sinh hoàn chỉnh và tích hợp dữ liệu thật vẫn cần nghiệm thu riêng. 001 tạm giữ adapter read-only; Sổ tay Phòng Tin số của MG chỉ nối khi MG bàn giao.

## Handoff cho M
Sau khi D duyệt lõi, M thiết kế UI theo brief Mạch tiết học (bản đồ lớp học sống + dòng tiết học) và mục UI-HANDOVER-FOR-M.md đã cập nhật contract preview_token. Không giả nút làm việc thực khi chỉ mô phỏng. D kiểm mẫu trước khi nhân rộng.
