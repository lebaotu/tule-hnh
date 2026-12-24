# Báo cáo thử tải 40 Client mô phỏng — M1

- **Thời điểm chạy:** 2026-12-24T15:53:18.627Z
- **Môi trường:** Linux 6.18.65 (x64) · Node v22.23.5 · 4 vCPU
- **Phạm vi thực tế:** loopback 127.0.0.1 (isolated single-host VM) · 40 simulated_load_client (MÔ PHỎNG tải, không chạy trên switch/máy thật)
- **Kết quả tổng thể:** PASS (40/40 online, 40/40 bài nộp duy nhất, 40/40 chống trùng lặp)

## Bảng độ trễ (ms)

| Kịch bản | Số lượt | Trung bình | p50 | **p95** | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|
| `enrollment` | 40 | 7.66 | 7.15 | **11.26** | 11.98 | 11.98 |
| `heartbeat_40x10` | 400 | 37.44 | 32 | **70.03** | 77.97 | 80.3 |
| `commands_all40` | 12 | 2.34 | 2 | **5.03** | 5.03 | 5.03 |
| `package_ack_40` | 40 | 230.1 | 230.7 | **234.76** | 235.05 | 235.05 |
| `submission_32kb_40` | 40 | 654.56 | 653.66 | **658.21** | 658.3 | 658.3 |
| `idempotent_retry_40` | 40 | 61.91 | 59.1 | **65.79** | 66.28 | 66.28 |

## Tài nguyên tiến trình đo được

- **Tổng thời gian kịch bản:** 2024.33 ms
- **CPU tiến trình (Hub + driver kiểm tải):** 1514.48 ms (74.81% trên 1 lõi)
- **RAM đỉnh (Peak RSS):** 101.74 MB

> **Ghi chú trung thực:** Số liệu trên đo LAN Hub + 40 client mô phỏng trên loopback Linux VM. Độ trễ mạng switch 100Mbps/1Gbps thực tế và tải truyền hình ảnh VNC (Veyon) cần đo bổ sung ở mốc M2 trên phòng máy Windows thật.