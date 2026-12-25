# Báo cáo thử tải 40 Client mô phỏng — M1

- **Thời điểm chạy:** 2026-12-25T01:27:54.205Z
- **Môi trường:** Linux 6.18.64 (x64) · Node v24.24.0 · 9 vCPU
- **Phạm vi thực tế:** loopback 127.0.0.1 (isolated single-host VM) · 40 simulated_load_client (MÔ PHỎNG tải, không chạy trên switch/máy thật)
- **Kết quả tổng thể:** PASS (40/40 online, 40/40 bài nộp duy nhất, 40/40 chống trùng lặp)

## Bảng độ trễ (ms)

| Kịch bản | Số lượt | Trung bình | p50 | **p95** | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|
| `enrollment` | 40 | 3.65 | 2.63 | **8.81** | 12.51 | 12.51 |
| `heartbeat_40x10` | 400 | 35.69 | 26.43 | **84.15** | 117.42 | 118.54 |
| `commands_all40` | 12 | 3.93 | 3.36 | **9.83** | 9.83 | 9.83 |
| `package_ack_40` | 40 | 40.28 | 39.82 | **42.65** | 43.11 | 43.11 |
| `submission_32kb_40` | 40 | 58.85 | 58.76 | **63.83** | 64.36 | 64.36 |
| `idempotent_retry_40` | 40 | 54.53 | 54.79 | **56.73** | 57.79 | 57.79 |

## Tài nguyên tiến trình đo được

- **Tổng thời gian kịch bản:** 1070.5 ms
- **CPU tiến trình (Hub + driver kiểm tải):** 1585.85 ms (148.14% trên 1 lõi)
- **RAM đỉnh (Peak RSS):** 126.37 MB

> **Ghi chú trung thực:** Số liệu trên đo LAN Hub + 40 client mô phỏng trên loopback Linux VM. Độ trễ mạng switch 100Mbps/1Gbps thực tế và tải truyền hình ảnh VNC (Veyon) cần đo bổ sung ở mốc M2 trên phòng máy Windows thật.