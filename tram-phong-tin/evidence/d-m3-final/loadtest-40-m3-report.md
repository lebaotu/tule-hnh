# Báo cáo Thử tải M3 — 40 Học sinh Thi LAN & Chơi 3 Cơ chế Trò chơi LAN (HTTPS TLS)

- **Thời điểm:** 2026-12-25T00:04:07.647Z
- **Môi trường:** Linux 6.18.64 (x64), Node v24.24.0, HTTPS TLS 1.2/1.3 (Room CA thuần Node.js) trên loopback 127.0.0.1
- **Chế độ:** 40 simulated_load_client (MÔ PHỎNG dữ liệu giả, không chạy trên máy trường)
- **Kết quả tổng thể:** **ĐẠT (40/40 Thi LAN + 40/40 × 3 Cơ chế Trò chơi LAN, 0 lỗi)**

## Độ trễ đo được (ms)

| Kịch bản 40 HS qua HTTPS TLS | Số lượt | Trung bình | p50 | **p95** | Max |
|---|---:|---:|---:|---:|---:|
| Vào thi đồng thời 40 máy (`exam_join_40_tls`) | 40 | 55.24 | 55.29 | **57.89** | 58.09 |
| Tự lưu nháp đồng thời 40 máy (`exam_autosave_40_tls`) | 40 | 92.71 | 92.67 | **93.75** | 93.89 |
| Nộp bài thi bền vững `fsync` 40 máy (`exam_submit_durable_40_tls`) | 40 | 109.46 | 109.46 | **109.6** | 109.67 |
| Bão thử lại nộp bài trùng khóa 40 máy (`exam_retry_idempotent_40_tls`) | 40 | 20.72 | 20.98 | **21.28** | 21.32 |
| Trò chơi 1: Đấu cá nhân 40 HS × 2 vòng (`individual_race`) | 80 | 34.64 | 31.87 | **38.39** | 38.98 |
| Trò chơi 2: Đội hợp tác 40 HS × 2 vòng (`team_coop`) | 80 | 34.31 | 31.24 | **38.89** | 39.18 |
| Trò chơi 3: Cả lớp vượt trạm 40 HS × 2 vòng (`class_quest`) | 80 | 43.05 | 38.78 | **48.23** | 48.71 |

- **Tài nguyên đo được:** Tổng thời gian 987.32 ms · CPU tiến trình 1165.75 ms · Peak RSS RAM **86.95 MB**.
