# Báo cáo thử tải 40 Client tệp SB3 lớn qua HTTPS TLS (M2)

- **Thời điểm chạy:** 2026-12-24T15:53:26.817Z
- **Môi trường:** Linux 6.18.65 (x64) · Node v22.23.5 · 4 vCPU
- **Kênh truyền:** HTTPS TLS 1.2/1.3 (Internal Room CA verified) trên loopback 127.0.0.1
- **Kết quả:** PASS (40/40 tải 2 MB khớp SHA-256, 40/40 nộp 1 MB ghi bền vững đĩa, 40/40 chống trùng)

## 1. Độ trễ đo được (ms)

| Kịch bản tệp lớn qua HTTPS TLS | Số lượt | TB | p50 | **p95** | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|
| `package_2mb_download_40_tls` | 40 | 1716.39 | 1521.99 | **3489.65** | 3591.12 | 3591.12 |
| `submission_1mb_durable_40_tls` | 40 | 2198.41 | 2198.62 | **2198.7** | 2198.95 | 2198.95 |
| `idempotent_retry_1mb_40_tls` | 40 | 695.53 | 695.54 | **695.81** | 695.84 | 695.84 |

## 2. Băng thông đo trên loopback & Dự kiến giới hạn băng thông phòng Tin 40 máy

- **Tải xuống 80 MB (40 × 2 MB SB3) qua TLS:** 3633.8 ms (22.02 MB/s)
- **Nộp lên bền vững 40 MB (40 × 1 MB SB3 + fsync) qua TLS:** 2204.41 ms (18.15 MB/s)
- **Peak RSS RAM:** 461.43 MB

| Hạ tầng switch máy Giáo viên (dự kiến) | Phát 2 MB × 40 máy (80 MB) | Thu 1 MB × 40 máy (40 MB) | Phát 10 MB × 40 máy (400 MB) | Khuyến nghị vận hành |
|---|---:|---:|---:|---|
| **100 Mbps (Fast Ethernet, ~9.4 MB/s thực tế)** | ~8.5 s | ~4.3 s | ~42.6 s | Giới hạn tệp <= 5 MB hoặc phát theo tổ khi chiếu Veyon |
| **1 Gbps (Gigabit Ethernet, ~94 MB/s thực tế)** | ~0.85 s | ~0.43 s | ~4.3 s | Dư băng thông cho 2–15 MB + chiếu màn hình Veyon |