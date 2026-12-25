# Báo cáo Thử tải M4 — 40 Client Đa phòng qua HTTPS TLS (Dữ liệu giả)

- **Thời điểm đo:** `2026-12-25T00:38:37.888Z`
- **Môi trường:** linux 6.18.65 · Node v22.23.5 · HTTPS TLSv1.2+ (Room CA) · Loopback `127.0.0.1` (**MÔ PHỎNG / SYNTHETIC**)
- **Phân bổ đa phòng:** `ROOM-DEMO-01` (24 máy) + `ROOM-DEMO-02` (16 máy) = **40/40 máy online**
- **Cổng an toàn:** Điều khiển OS thật **TẮT** · Tường lửa OS thật **TẮT** · Cloud/Classroom/Drive **MÔ PHỎNG 100%**

| Hạng mục M4 | Kết quả | Độ trễ / Thời gian |
|---|---|---|
| Ghép cặp 40 máy đa phòng HTTPS TLS | **40/40 PASS** | p95 **16.75 ms** |
| Heartbeat đồng thời 40 máy | **40/40 PASS** | p95 **123.26 ms** |
| Module 07 — Đánh giá chính sách Internet mô phỏng (40 lượt đồng thời) | **40/40 PASS** | p95 **29.8 ms** |
| Module 08 — Báo hỏng + Canary thí điểm -> xác minh -> mở rộng + Tổng quan đa phòng | **PASS** | **45.79 ms** |
| Module 09 — Đồng bộ 40 HS Mạch Ngọc (bảo toàn 0/thiếu/Miễn) + Chặn 40/40 bản cũ xuất lại | **40/40 insert · 40/40 skip stale** | **62.02 ms** |
| Module 10 — Sao lưu bền vững SHA-256 + Xem trước (Preview) | **PASS** | **24.83 ms** |

- **Tổng thời gian (Wall):** **1563.38 ms** · **CPU:** **738.01 ms** · **Peak RSS RAM:** **67.96 MB**
- **Kết luận:** **PASS**
