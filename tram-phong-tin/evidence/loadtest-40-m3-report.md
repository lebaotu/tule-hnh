# Báo cáo Thử tải M3 — 40 Học sinh Thi LAN & Chơi 3 Cơ chế Trò chơi LAN (HTTPS TLS)

- **Thời điểm:** 2026-12-24T23:51:56.743Z
- **Môi trường:** Linux 6.18.65 (x64), Node v22.23.5, HTTPS TLS 1.2/1.3 (Room CA thuần Node.js) trên loopback 127.0.0.1
- **Chế độ:** 40 simulated_load_client (MÔ PHỎNG dữ liệu giả, không chạy trên máy trường)
- **Kết quả tổng thể:** **ĐẠT (40/40 Thi LAN + 40/40 × 3 Cơ chế Trò chơi LAN, 0 lỗi)**

## Độ trễ đo được (ms)

| Kịch bản 40 HS qua HTTPS TLS | Số lượt | Trung bình | p50 | **p95** | Max |
|---|---:|---:|---:|---:|---:|
| Vào thi đồng thời 40 máy (`exam_join_40_tls`) | 40 | 269.18 | 269.09 | **270.92** | 271.22 |
| Tự lưu nháp đồng thời 40 máy (`exam_autosave_40_tls`) | 40 | 289.64 | 289.71 | **290.37** | 290.5 |
| Nộp bài thi bền vững `fsync` 40 máy (`exam_submit_durable_40_tls`) | 40 | 386.1 | 386.19 | **387.03** | 387.12 |
| Bão thử lại nộp bài trùng khóa 40 máy (`exam_retry_idempotent_40_tls`) | 40 | 24.01 | 23.57 | **26.07** | 26.44 |
| Trò chơi 1: Đấu cá nhân 40 HS × 2 vòng (`individual_race`) | 80 | 309.62 | 227.17 | **394.77** | 394.98 |
| Trò chơi 2: Đội hợp tác 40 HS × 2 vòng (`team_coop`) | 80 | 319.2 | 231.95 | **407.26** | 407.42 |
| Trò chơi 3: Cả lớp vượt trạm 40 HS × 2 vòng (`class_quest`) | 80 | 303.11 | 203.81 | **403.57** | 403.69 |

- **Tài nguyên đo được:** Tổng thời gian 3487.02 ms · CPU tiến trình 1280.84 ms · Peak RSS RAM **77.98 MB**.
