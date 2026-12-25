# Báo cáo Thử tải M4 — 40 Client Đa phòng qua HTTPS TLS (Dữ liệu giả)

- **Thời điểm đo:** `2026-12-25T01:28:05.391Z`
- **Môi trường:** linux 6.18.64 · Node v24.24.0 · HTTPS TLSv1.2+ (Room CA) · Loopback `127.0.0.1` (**MÔ PHỎNG / SYNTHETIC**)
- **Phân bổ đa phòng:** `ROOM-DEMO-01` (24 máy) + `ROOM-DEMO-02` (16 máy) = **40/40 máy online**
- **Cổng an toàn:** Điều khiển OS thật **TẮT** · Tường lửa OS thật **TẮT** · Cloud/Classroom/Drive **MÔ PHỎNG 100%**

| Hạng mục M4 | Kết quả | Độ trễ / Thời gian |
|---|---|---|
| Ghép cặp 40 máy đa phòng HTTPS TLS | **40/40 PASS** | p95 **6.04 ms** |
| Heartbeat đồng thời 40 máy | **40/40 PASS** | p95 **160.44 ms** |
| Module 07 — Đánh giá chính sách Internet mô phỏng (40 lượt đồng thời) | **40/40 PASS** | p95 **36.25 ms** |
| Module 08 — Báo hỏng + Canary thí điểm -> xác minh -> mở rộng + Tổng quan đa phòng | **PASS** | **40.43 ms** |
| Module 09 — Đồng bộ 40 HS Mạch Ngọc (bảo toàn 0/thiếu/Miễn) + Chặn 40/40 bản cũ xuất lại | **40/40 insert · 40/40 skip stale** | **68.62 ms** |
| Module 10 — Sao lưu bền vững SHA-256 + Xem trước (Preview) | **PASS** | **178.76 ms** |

- **Tổng thời gian (Wall):** **907.78 ms** · **CPU:** **1100.41 ms** · **Peak RSS RAM:** **76.35 MB**
- **Kết luận:** **PASS**
