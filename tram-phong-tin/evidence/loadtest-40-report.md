# Báo cáo thử tải 40 Client mô phỏng — M1

- **Thời điểm chạy:** 2026-12-24T14:13:12.884Z
- **Môi trường:** Linux 6.18.65 (x64) · Node v22.23.5 · 4 vCPU
- **Phạm vi thực tế:** loopback 127.0.0.1 (isolated single-host VM) · 40 simulated_load_client (MÔ PHỎNG tải, không chạy trên switch/máy thật)
- **Kết quả tổng thể:** PASS (40/40 online, 40/40 bài nộp duy nhất, 40/40 chống trùng lặp)

## Bảng độ trễ (ms)

| Kịch bản | Số lượt | Trung bình | p50 | **p95** | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|
| `enrollment` | 40 | 2.16 | 1.49 | **5.5** | 7.18 | 7.18 |
| `heartbeat_40x10` | 400 | 30.65 | 26.97 | **58.63** | 69.06 | 71.28 |
| `commands_all40` | 12 | 1.74 | 1.59 | **2.94** | 2.94 | 2.94 |
| `package_ack_40` | 40 | 30.85 | 30.9 | **32.96** | 33.22 | 33.22 |
| `submission_32kb_40` | 40 | 62.82 | 62.93 | **64.75** | 65.09 | 65.09 |
| `idempotent_retry_40` | 40 | 43.02 | 42.05 | **45.66** | 45.78 | 45.78 |

## Tài nguyên tiến trình đo được

- **Tổng thời gian kịch bản:** 863.1 ms
- **CPU tiến trình (Hub + driver kiểm tải):** 1234.24 ms (143% trên 1 lõi)
- **RAM đỉnh (Peak RSS):** 102.18 MB

> **Ghi chú trung thực:** Số liệu trên đo LAN Hub + 40 client mô phỏng trên loopback Linux VM. Độ trễ mạng switch 100Mbps/1Gbps thực tế và tải truyền hình ảnh VNC (Veyon) cần đo bổ sung ở mốc M2 trên phòng máy Windows thật.