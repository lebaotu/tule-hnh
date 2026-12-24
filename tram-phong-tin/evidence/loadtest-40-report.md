# Báo cáo thử tải 40 Client mô phỏng — M1

- **Thời điểm chạy:** 2026-12-24T23:51:59.067Z
- **Môi trường:** Linux 6.18.65 (x64) · Node v22.23.5 · 4 vCPU
- **Phạm vi thực tế:** loopback 127.0.0.1 (isolated single-host VM) · 40 simulated_load_client (MÔ PHỎNG tải, không chạy trên switch/máy thật)
- **Kết quả tổng thể:** PASS (40/40 online, 40/40 bài nộp duy nhất, 40/40 chống trùng lặp)

## Bảng độ trễ (ms)

| Kịch bản | Số lượt | Trung bình | p50 | **p95** | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|
| `enrollment` | 40 | 6.36 | 5.76 | **9.25** | 12.65 | 12.65 |
| `heartbeat_40x10` | 400 | 31.82 | 28.04 | **58.35** | 63.55 | 65.12 |
| `commands_all40` | 12 | 2.38 | 1.97 | **5.25** | 5.25 | 5.25 |
| `package_ack_40` | 40 | 193.43 | 193.46 | **196.56** | 197.07 | 197.07 |
| `submission_32kb_40` | 40 | 865.8 | 865.74 | **867.5** | 867.77 | 867.77 |
| `idempotent_retry_40` | 40 | 61.86 | 62.24 | **63.72** | 63.98 | 63.98 |

## Tài nguyên tiến trình đo được

- **Tổng thời gian kịch bản:** 2026.63 ms
- **CPU tiến trình (Hub + driver kiểm tải):** 1276.48 ms (62.99% trên 1 lõi)
- **RAM đỉnh (Peak RSS):** 110.53 MB

> **Ghi chú trung thực:** Số liệu trên đo LAN Hub + 40 client mô phỏng trên loopback Linux VM. Độ trễ mạng switch 100Mbps/1Gbps thực tế và tải truyền hình ảnh VNC (Veyon) cần đo bổ sung ở mốc M2 trên phòng máy Windows thật.