# Báo cáo thử tải 40 Client mô phỏng — M1

- **Thời điểm chạy:** 2026-12-25T00:38:40.229Z
- **Môi trường:** Linux 6.18.65 (x64) · Node v22.23.5 · 4 vCPU
- **Phạm vi thực tế:** loopback 127.0.0.1 (isolated single-host VM) · 40 simulated_load_client (MÔ PHỎNG tải, không chạy trên switch/máy thật)
- **Kết quả tổng thể:** PASS (40/40 online, 40/40 bài nộp duy nhất, 40/40 chống trùng lặp)

## Bảng độ trễ (ms)

| Kịch bản | Số lượt | Trung bình | p50 | **p95** | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|
| `enrollment` | 40 | 8.04 | 7.5 | **10.92** | 13.33 | 13.33 |
| `heartbeat_40x10` | 400 | 34.68 | 31.88 | **58.27** | 65.94 | 68.62 |
| `commands_all40` | 12 | 2.97 | 1.95 | **11.12** | 11.12 | 11.12 |
| `package_ack_40` | 40 | 245.74 | 245.82 | **248.68** | 248.94 | 248.94 |
| `submission_32kb_40` | 40 | 648.29 | 648.28 | **649.77** | 650.2 | 650.2 |
| `idempotent_retry_40` | 40 | 55.93 | 56.72 | **57.75** | 58.08 | 58.08 |

## Tài nguyên tiến trình đo được

- **Tổng thời gian kịch bản:** 2000.18 ms
- **CPU tiến trình (Hub + driver kiểm tải):** 1411.98 ms (70.59% trên 1 lõi)
- **RAM đỉnh (Peak RSS):** 113.98 MB

> **Ghi chú trung thực:** Số liệu trên đo LAN Hub + 40 client mô phỏng trên loopback Linux VM. Độ trễ mạng switch 100Mbps/1Gbps thực tế và tải truyền hình ảnh VNC (Veyon) cần đo bổ sung ở mốc M2 trên phòng máy Windows thật.