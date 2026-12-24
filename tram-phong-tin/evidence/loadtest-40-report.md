# Báo cáo thử tải 40 Client mô phỏng — M1

- **Thời điểm chạy:** 2026-12-24T14:46:55.755Z
- **Môi trường:** Linux 6.18.65 (x64) · Node v22.23.5 · 4 vCPU
- **Phạm vi thực tế:** loopback 127.0.0.1 (isolated single-host VM) · 40 simulated_load_client (MÔ PHỎNG tải, không chạy trên switch/máy thật)
- **Kết quả tổng thể:** PASS (40/40 online, 40/40 bài nộp duy nhất, 40/40 chống trùng lặp)

## Bảng độ trễ (ms)

| Kịch bản | Số lượt | Trung bình | p50 | **p95** | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|
| `enrollment` | 40 | 1.76 | 1.45 | **3.36** | 4.97 | 4.97 |
| `heartbeat_40x10` | 400 | 38.89 | 33.72 | **80.03** | 92.17 | 94.72 |
| `commands_all40` | 12 | 1.93 | 1.7 | **3.9** | 3.9 | 3.9 |
| `package_ack_40` | 40 | 225.83 | 226 | **228.66** | 228.95 | 228.95 |
| `submission_32kb_40` | 40 | 663.21 | 660.87 | **667.75** | 668.1 | 668.1 |
| `idempotent_retry_40` | 40 | 53.11 | 55.27 | **56.58** | 56.87 | 56.87 |

## Tài nguyên tiến trình đo được

- **Tổng thời gian kịch bản:** 1774.03 ms
- **CPU tiến trình (Hub + driver kiểm tải):** 1439.67 ms (81.15% trên 1 lõi)
- **RAM đỉnh (Peak RSS):** 101.58 MB

> **Ghi chú trung thực:** Số liệu trên đo LAN Hub + 40 client mô phỏng trên loopback Linux VM. Độ trễ mạng switch 100Mbps/1Gbps thực tế và tải truyền hình ảnh VNC (Veyon) cần đo bổ sung ở mốc M2 trên phòng máy Windows thật.