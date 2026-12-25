# Báo cáo Thử tải M3 — 40 Học sinh Thi LAN & Chơi 3 Cơ chế Trò chơi LAN (HTTPS TLS)

- **Thời điểm:** 2026-12-25T01:28:03.394Z
- **Môi trường:** Linux 6.18.64 (x64), Node v24.24.0, HTTPS TLS 1.2/1.3 (Room CA thuần Node.js) trên loopback 127.0.0.1
- **Chế độ:** 40 simulated_load_client (MÔ PHỎNG dữ liệu giả, không chạy trên máy trường)
- **Kết quả tổng thể:** **ĐẠT (40/40 Thi LAN + 40/40 × 3 Cơ chế Trò chơi LAN, 0 lỗi)**

## Độ trễ đo được (ms)

| Kịch bản 40 HS qua HTTPS TLS | Số lượt | Trung bình | p50 | **p95** | Max |
|---|---:|---:|---:|---:|---:|
| Vào thi đồng thời 40 máy (`exam_join_40_tls`) | 40 | 160.39 | 160.06 | **162.98** | 163.17 |
| Tự lưu nháp đồng thời 40 máy (`exam_autosave_40_tls`) | 40 | 477.98 | 477.82 | **479.48** | 479.63 |
| Nộp bài thi bền vững `fsync` 40 máy (`exam_submit_durable_40_tls`) | 40 | 510.18 | 510.46 | **510.77** | 510.78 |
| Bão thử lại nộp bài trùng khóa 40 máy (`exam_retry_idempotent_40_tls`) | 40 | 18.58 | 18.6 | **18.92** | 18.99 |
| Trò chơi 1: Đấu cá nhân 40 HS × 2 vòng (`individual_race`) | 80 | 95.75 | 88.02 | **115.96** | 116.07 |
| Trò chơi 2: Đội hợp tác 40 HS × 2 vòng (`team_coop`) | 80 | 103.52 | 70.37 | **139.24** | 139.24 |
| Trò chơi 3: Cả lớp vượt trạm 40 HS × 2 vòng (`class_quest`) | 80 | 201.45 | 121.42 | **285** | 285.11 |

- **Tài nguyên đo được:** Tổng thời gian 3052.78 ms · CPU tiến trình 3248.18 ms · Peak RSS RAM **92.31 MB**.
