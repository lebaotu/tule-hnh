# Báo cáo thử tải 40 Client mô phỏng — M1

- **Thời điểm chạy:** 2026-12-25T00:04:09.003Z
- **Môi trường:** Linux 6.18.64 (x64) · Node v24.24.0 · 9 vCPU
- **Phạm vi thực tế:** loopback 127.0.0.1 (isolated single-host VM) · 40 simulated_load_client (MÔ PHỎNG tải, không chạy trên switch/máy thật)
- **Kết quả tổng thể:** PASS (40/40 online, 40/40 bài nộp duy nhất, 40/40 chống trùng lặp)

## Bảng độ trễ (ms)

| Kịch bản | Số lượt | Trung bình | p50 | **p95** | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|
| `enrollment` | 40 | 2.45 | 1.77 | **4.41** | 7.82 | 7.82 |
| `heartbeat_40x10` | 400 | 23.28 | 19.84 | **41.13** | 50.86 | 52.09 |
| `commands_all40` | 12 | 2.46 | 1.83 | **5.1** | 5.1 | 5.1 |
| `package_ack_40` | 40 | 30.29 | 30.15 | **31.29** | 31.56 | 31.56 |
| `submission_32kb_40` | 40 | 54.44 | 54.52 | **55.59** | 56.17 | 56.17 |
| `idempotent_retry_40` | 40 | 114.5 | 114.14 | **116.97** | 117.13 | 117.13 |

## Tài nguyên tiến trình đo được

- **Tổng thời gian kịch bản:** 841.6 ms
- **CPU tiến trình (Hub + driver kiểm tải):** 1268.54 ms (150.73% trên 1 lõi)
- **RAM đỉnh (Peak RSS):** 124.39 MB

> **Ghi chú trung thực:** Số liệu trên đo LAN Hub + 40 client mô phỏng trên loopback Linux VM. Độ trễ mạng switch 100Mbps/1Gbps thực tế và tải truyền hình ảnh VNC (Veyon) cần đo bổ sung ở mốc M2 trên phòng máy Windows thật.