# Báo cáo Thử tải M3 — 40 Học sinh Thi LAN & Chơi 3 Cơ chế Trò chơi LAN (HTTPS TLS)

- **Thời điểm:** 2026-12-25T00:38:55.071Z
- **Môi trường:** Linux 6.18.65 (x64), Node v22.23.5, HTTPS TLS 1.2/1.3 (Room CA thuần Node.js) trên loopback 127.0.0.1
- **Chế độ:** 40 simulated_load_client (MÔ PHỎNG dữ liệu giả, không chạy trên máy trường)
- **Kết quả tổng thể:** **ĐẠT (40/40 Thi LAN + 40/40 × 3 Cơ chế Trò chơi LAN, 0 lỗi)**

## Độ trễ đo được (ms)

| Kịch bản 40 HS qua HTTPS TLS | Số lượt | Trung bình | p50 | **p95** | Max |
|---|---:|---:|---:|---:|---:|
| Vào thi đồng thời 40 máy (`exam_join_40_tls`) | 40 | 308.55 | 308.32 | **311.7** | 312 |
| Tự lưu nháp đồng thời 40 máy (`exam_autosave_40_tls`) | 40 | 390.65 | 390.68 | **391.21** | 391.25 |
| Nộp bài thi bền vững `fsync` 40 máy (`exam_submit_durable_40_tls`) | 40 | 943.55 | 943.54 | **944.73** | 944.83 |
| Bão thử lại nộp bài trùng khóa 40 máy (`exam_retry_idempotent_40_tls`) | 40 | 27.73 | 27.77 | **28.49** | 28.51 |
| Trò chơi 1: Đấu cá nhân 40 HS × 2 vòng (`individual_race`) | 80 | 379.84 | 247.75 | **513.44** | 513.49 |
| Trò chơi 2: Đội hợp tác 40 HS × 2 vòng (`team_coop`) | 80 | 388.57 | 267.82 | **510.73** | 512.13 |
| Trò chơi 3: Cả lớp vượt trạm 40 HS × 2 vòng (`class_quest`) | 80 | 326.73 | 232.6 | **421.84** | 421.9 |

- **Tài nguyên đo được:** Tổng thời gian 4697.8 ms · CPU tiến trình 1516.66 ms · Peak RSS RAM **77.63 MB**.
