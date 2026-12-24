# Báo cáo thử tải 40 Client mô phỏng — M1

- **Thời điểm chạy:** 2026-12-24T14:57:48.852Z
- **Môi trường:** Linux 6.18.65 (x64) · Node v22.23.5 · 4 vCPU
- **Phạm vi thực tế:** loopback 127.0.0.1 (isolated single-host VM) · 40 simulated_load_client (MÔ PHỎNG tải, không chạy trên switch/máy thật)
- **Kết quả tổng thể:** PASS (40/40 online, 40/40 bài nộp duy nhất, 40/40 chống trùng lặp)

## Bảng độ trễ (ms)

| Kịch bản | Số lượt | Trung bình | p50 | **p95** | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|
| `enrollment` | 40 | 1.91 | 1.51 | **3.7** | 5.61 | 5.61 |
| `heartbeat_40x10` | 400 | 36.83 | 34.59 | **58.99** | 66.86 | 69.03 |
| `commands_all40` | 12 | 2.29 | 2.08 | **4.75** | 4.75 | 4.75 |
| `package_ack_40` | 40 | 246.86 | 247.13 | **251.6** | 252.4 | 252.4 |
| `submission_32kb_40` | 40 | 724.29 | 721.94 | **729.69** | 730.05 | 730.05 |
| `idempotent_retry_40` | 40 | 59.59 | 57.12 | **63.09** | 63.54 | 63.54 |

## Tài nguyên tiến trình đo được

- **Tổng thời gian kịch bản:** 1870.98 ms
- **CPU tiến trình (Hub + driver kiểm tải):** 1453.58 ms (77.69% trên 1 lõi)
- **RAM đỉnh (Peak RSS):** 102.31 MB

> **Ghi chú trung thực:** Số liệu trên đo LAN Hub + 40 client mô phỏng trên loopback Linux VM. Độ trễ mạng switch 100Mbps/1Gbps thực tế và tải truyền hình ảnh VNC (Veyon) cần đo bổ sung ở mốc M2 trên phòng máy Windows thật.