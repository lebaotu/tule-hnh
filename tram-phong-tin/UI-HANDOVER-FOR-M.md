# UI-HANDOVER-FOR-M — Hợp đồng cấu trúc giao diện cho M sở hữu thiết kế chính thức

> **Nguyên tắc phối hợp:** Giao diện hiện có trong `src/console/` chỉ là **khung chức năng tạm thời** của An để kiểm định lõi M1/M2 trên API thật. **M là chủ sở hữu thiết kế chính thức, bộ nhận diện đồ họa riêng, palette & bộ font tiếng Việt** (không sao chép LabManager hay ứng dụng đại trà; giữ nguyên 001/Mạch Ngọc).

## 1. Hai trụ cột nhận diện & hợp đồng dữ liệu từ `GET /api/v1/rooms/:roomId/state`

1. **Bản đồ lớp học sống (`layout` + `devices[]`):**
   - Bố cục vật lý: `layout.columns` (5 dãy), `layout.rows_per_column` (8 máy/dãy), `layout.aisles_after_columns` (`[1, 3]`), `layout.front_landmarks` (`teacher_desk`, `board_projector`, `door`).
   - Trạng thái thực từng máy (`devices[i]`):
     - `status`: `online` | `offline` | `error`
     - `revoked`: `boolean` (máy bị thu hồi quyền — hiển thị rõ và không cho khóa/chiếu)
     - `desired_state` vs `reported_state` + `sync_status` (`synced` | `pending_ack` | `failsafe_override`)
     - `screen_share_state` + `screen_share_banner` (bắt buộc hiển thị minh bạch)
     - `submitted_count` + `offline_queue_depth`
2. **Dòng tiết học (`lesson_stages[]` + `session`):**
   - 6 chặng cố định: `vao_lop` → `huong_dan` → `thuc_hanh` → `ho_tro` → `nop_bai` → `ket_thuc`.
   - Khi `session.stage === "ket_thuc"` (`session.active === false`): mọi nút khóa/focus/chiếu chuyển sang trạng thái khóa an toàn, chỉ giữ thao tác giải phóng an toàn hoặc bắt đầu phiên mới (`POST /session/new`).

## 2. Nhãn minh bạch bắt buộc trên giao diện chính thức
- **Nhãn chế độ Adapter (`adapter.mode`, `adapter.real_os_control`):**
  - `MÔ PHỎNG` (`MockControlAdapter`)
  - `VEYON_CLI_DRY_RUN` (`VeyonCliAdapter` dryRun=true — ghi rõ không điều khiển OS thật)
  - `VEYON_CLI_GPLV2` (`VeyonCliAdapter` dryRun=false — điều khiển OS thật)
- **Nhãn kênh mạng & bảo mật (`tls.tls_enabled`, `real_auth_enabled`, `dataset_kind`):** phân biệt tuyệt đối dữ liệu `synthetic` (mẫu) vs `production` (thật), loopback vs LAN TLS.
- **Cổng an toàn UI:** hộp xác nhận 2 bước cho khóa hàng loạt/tắt máy, thanh cảnh báo chia sẻ màn hình minh bạch có nút Dừng tức thì.

## 3. Yêu cầu viewport & chế độ cho bản thiết kế chính thức của M
- Responsive sáng/tối: **390 px**, **820 px**, **1280 px** và máy phòng Tin Windows **1366×768 / 1920×1080**.
- **3 chế độ hiệu năng:** Nhẹ (tắt blur/bóng/animation cho máy phòng Tin cấu hình thấp), Cân bằng, Cao.
- **Chế độ in / preview trắng** sạch cho biên bản giao/thu bài và nhật ký tiết học.
- **Bản đồ 10 module:** giữ trọn cấu trúc 10 module trong [`contracts/modules-map.json`](./contracts/modules-map.json) (LAN là lõi offline; Internet/Cloud chỉ là mở rộng tùy chọn qua API đồng bộ ở M4).
