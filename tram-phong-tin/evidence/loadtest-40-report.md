# Báo cáo thử tải 40 Client mô phỏng — M1

- **Thời điểm chạy:** 2026-12-24T15:34:07.308Z
- **Môi trường:** Linux 6.18.65 (x64) · Node v22.23.5 · 4 vCPU
- **Phạm vi thực tế:** loopback 127.0.0.1 (isolated single-host VM) · 40 simulated_load_client (MÔ PHỎNG tải, không chạy trên switch/máy thật)
- **Kết quả tổng thể:** PASS (40/40 online, 40/40 bài nộp duy nhất, 40/40 chống trùng lặp)

## Bảng độ trễ (ms)

| Kịch bản | Số lượt | Trung bình | p50 | **p95** | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|
| `enrollment` | 40 | 7.56 | 6.75 | **10.76** | 20.75 | 20.75 |
| `heartbeat_40x10` | 400 | 35.51 | 30.16 | **66.36** | 74.6 | 78.76 |
| `commands_all40` | 12 | 2.01 | 1.74 | **4.26** | 4.26 | 4.26 |
| `package_ack_40` | 40 | 213.73 | 213.85 | **216.69** | 216.81 | 216.81 |
| `submission_32kb_40` | 40 | 606.7 | 606.07 | **610.08** | 610.17 | 610.17 |
| `idempotent_retry_40` | 40 | 59.97 | 58.29 | **63.1** | 63.19 | 63.19 |

## Tài nguyên tiến trình đo được

- **Tổng thời gian kịch bản:** 1921.27 ms
- **CPU tiến trình (Hub + driver kiểm tải):** 1391.12 ms (72.41% trên 1 lõi)
- **RAM đỉnh (Peak RSS):** 102.34 MB

> **Ghi chú trung thực:** Số liệu trên đo LAN Hub + 40 client mô phỏng trên loopback Linux VM. Độ trễ mạng switch 100Mbps/1Gbps thực tế và tải truyền hình ảnh VNC (Veyon) cần đo bổ sung ở mốc M2 trên phòng máy Windows thật.