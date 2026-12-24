# CHECKPOINT M2 — Bản Kỹ Thuật LAN Cài Thử Windows (Sau Khắc Phục 5 Điểm Nghiệm Thu Độc Lập Của D)

> **Nhánh làm việc:** `an/tram-phong-tin-m2` (tách trực tiếp từ commit M1 đã được D duyệt `ef75db4a1924f15ead298aa4d206dfefacaa7798`).
> **Phạm vi sửa đổi:** 100% cô lập trong `tram-phong-tin/`. Giữ nguyên hoàn toàn **Draft PR #11** (`an/tram-phong-tin-m0-m1`), `main`, `001-quan-li-phong-tin/`, `mach-ngoc/` và mọi sản phẩm hiện hữu.
> **Mục tiêu nghiệm thu:** D kiểm định lại độc lập trên Draft PR #12 trước khi sang M3; M sử dụng [`UI-HANDOVER-FOR-M.md`](./UI-HANDOVER-FOR-M.md) để chủ trì thiết kế đồ họa & UI/UX chính thức.

---

## 1. Khắc phục trọn vẹn 5 điểm D tái hiện trên PR #12 (`a7ae570`)

| # | Điểm D tái hiện | Khắc phục kỹ thuật đã triển khai | Kiểm chứng hồi quy |
|---|---|---|---|
| **1** | Ràng buộc địa chỉ thiết bị (`endpoint_host`) với đăng ký do GV phê duyệt; chặn tự đổi IP/điều hướng máy khác & giới hạn nghiêm phạm vi LAN | Thêm [`src/common/network.js`](./src/common/network.js) kiểm chặt IPv4 RFC1918 (chặn WAN, `0.0.0.0`, `.0`/`.255`, tên miền, cổng phụ, trùng IP máy chủ GV) & dải `allowed_lan_cidrs` (`/16../30`). `AuthManager.registerDevice` **cấm thiết bị ghi đè `endpoint_host`** (`403 ENDPOINT_HOST_MISMATCH`), kiểm `remoteAddress === approvedHost` khi kết nối LAN thật (`403 SOURCE_IP_MISMATCH`), chặn trùng IP với máy đang hoạt động khác (`409 ENDPOINT_HOST_CONFLICT`), và `heartbeat` không được phép đổi `endpoint_host`. | **`M2-R1`** (5/5 PASS) |
| **2** | Thu hồi token phải còn hiệu lực sau khởi động lại Hub; ghép lại thiết bị vô hiệu mọi token cũ; mã ghép hết hiệu lực đúng phiên | [`src/server/auth.js`](./src/server/auth.js) ghi bền vững `revoked-tokens.json` (`fsync`) để token đã thu hồi vẫn bị chặn `401` sau restart Hub; thêm `credential_version` (`cv`) tăng đơn điệu lưu trong `devices-auth.json` + thu hồi `active_jti` cũ & đóng SSE cũ ngay khi ghép lại; mã ghép `ENR-...` gắn chặt `session_id` và tự hủy khi `stage=ket_thuc` hoặc `/session/new`. | **`M2-R2`** (5/5 PASS) |
| **3** | `node --cwd` (exit 9), working directory, JSON BOM PowerShell 5.1, phụ thuộc OpenSSL, cài/gỡ sạch, khởi động lại HS không dùng lại mã ghép cũ, không giữ mã ghép thô trong file chạy | 1) Sinh chứng chỉ TLS nội bộ ECDSA P-256 **thuần Node.js (`node:crypto`)** trong [`src/common/tls.js`](./src/common/tls.js) — **0 phụ thuộc OpenSSL** (đã kiểm chéo `openssl verify: OK`).<br>2) Xóa sạch `--cwd`, tách [`src/server/init-teacher.js`](./src/server/init-teacher.js) & [`scripts/verify-hub.js`](./scripts/verify-hub.js) gọi qua `Push-Location` + kiểm `$LASTEXITCODE`.<br>3) PowerShell ghi JSON bằng `UTF8Encoding($false)` (0 BOM) + Node strip BOM phòng thủ.<br>4) `install-student.ps1` ghép 1 lần qua `--enroll-only` lưu chứng thực tại `vault/agent-credentials.json`, **không lưu mã ghép thô** vào `.cmd` hay `student-config.json`; khởi động lại HS tự nối lại không cần mã ghép cũ; `uninstall-*.ps1` dừng tiến trình đang chạy trước khi xóa. | **`M2-07`**, **`M2-08`**, **`M2-R3`** (5/5 PASS) |
| **4** | Fail-safe phải bảo vệ người dùng thật; giữ tắt điều khiển OS thật khi chưa xác minh trên Windows; không coi trạng thái mô phỏng là thành công thực tế | `StudentAgent` gắn nhãn trung thực `failsafe_scope: "in_memory_state_only"`, `real_os_failsafe_applied: false`, `real_os_failsafe_verified: false`. Mặc định `real_os_failsafe_verified=false` trên cả `LanHubServer`, `VeyonCliAdapter` và `install-teacher.ps1`: mọi lệnh khóa/hạn chế/tắt máy/chia sẻ OS thật bị chặn **`503 REAL_OS_CONTROL_GATED`** (`real_os_control: false`) TRƯỚC khi gọi `veyon-cli`, trong khi lệnh giải phóng an toàn (`unlock`, `focus_off`, `stop_share`) vẫn luôn được phép. | **`M2-R4`** (5/5 PASS) |
| **5** | Tách test phụ thuộc Veyon khỏi suite portable, báo rõ `PASS/SKIP/FAIL`, không giả kết quả hay bỏ gate | Tách [`tests/m2.test.js`](./tests/m2.test.js) thành 100% portable (0 phụ thuộc Veyon CLI/OpenSSL) và [`tests/veyon-os.test.js`](./tests/veyon-os.test.js) riêng biệt; runner [`scripts/run-tests.js`](./scripts/run-tests.js) báo tách bạch `PASS / SKIP / FAIL` và trạng thái `VEYON OS GATE` (`SKIPPED_MISSING_VEYON_CLI_GATE_OPEN` khi thiếu `veyon-cli`, tuyệt đối không giả PASS). | Đã kiểm cả môi trường đủ `veyon-cli` lẫn `PATH="/nonexistent"` |

---

## 2. Kết quả kiểm thử tự động & Thử tải 40 client (Sau khắc phục)

### 2.1. Kiểm thử tự động lặp lại 5 lượt liên tiếp (`npm test`)

- **Trên máy Linux VM cô lập (có `veyon-cli 4.7.5`):**
  - `PORTABLE SUITE` (`core.test.js` 12 + `hardening.test.js` 7 + `m2.test.js` 12): **31 PASS | 0 SKIP | 0 FAIL** × 5 lượt = **155/155 PASS**
  - `VEYON OS SUITE` (`veyon-os.test.js`): **2 PASS | 0 SKIP | 0 FAIL** × 5 lượt = **10/10 PASS**
  - Tổng 5 lượt: **165/165 PASS (0 fail, 0 race)** · `VEYON OS GATE: VERIFIED_ON_HOST_CLI_ONLY_WINDOWS_2PC_STILL_OPEN`
- **Kiểm chứng giả lập môi trường không có `veyon-cli` & không có `openssl` (`PATH="/nonexistent"`):**
  - `PORTABLE SUITE`: **31 PASS | 0 SKIP | 0 FAIL**
  - `VEYON OS SUITE`: **0 PASS | 2 SKIP | 0 FAIL**
  - `VEYON OS GATE`: **`SKIPPED_MISSING_VEYON_CLI_GATE_OPEN`** (báo SKIP trung thực, không giả PASS, không bỏ gate).
- **Kiểm chéo chứng chỉ X.509v3 sinh thuần Node.js bằng OpenSSL:** `openssl verify -CAfile ca-cert.pem hub-cert.pem` → **`OK`**.

### 2.2. Thử tải 40 client cơ bản & tệp lớn qua HTTPS TLS (chứng chỉ thuần Node.js)

| Kịch bản thử tải | Tải công việc | Kết quả xác minh | p95 (ms) | Thông lượng loopback | Peak RSS RAM |
|---|---|---|---:|---:|---:|
| Cơ bản (`npm run loadtest`) | 40 máy, 400 heartbeat, gói 64 KB, nộp bền vững 32 KB × 40 + 40 retry | **40/40 PASS**, 0 lỗi | Heartbeat: **70.03** · Nộp 32 KB `fsync`: **658.21** · Retry: **65.79** | Tổng wall 2.02 s | **101.74 MB** |
| **Tệp lớn HTTPS TLS** (`npm run loadtest:large`) | 40 máy qua **HTTPS TLS thuần Node.js (Room CA)**: tải **2 MB SB3 × 40 (80 MB)** + nộp bền vững **1 MB SB3 × 40 (40 MB `fsync`)** + 40 retry 1 MB | **40/40 SHA-256 khớp**, **40/40 bền vững**, **40/40 chống trùng** | Tải 2 MB TLS: **3489.65** · Nộp 1 MB `fsync` TLS: **2198.70** · Retry 1 MB: **695.81** | Tải 80 MB: **22.02 MB/s** (3.63 s) · Nộp 40 MB `fsync`: **18.15 MB/s** (2.20 s) | **461.43 MB** (gộp Hub + 40 client cùng tiến trình) |

### 2.3. Dự kiến giới hạn băng thông phòng Tin 40 máy (Ước tính lý thuyết, hiệu suất dây ~75%)

| Hạ tầng uplink máy GV | Băng thông hiệu dụng | Phát gói 2 MB → 40 máy (80 MB) | Thu bài 1 MB × 40 máy (40 MB) | Phát gói 10 MB → 40 máy (400 MB) | Khuyến nghị vận hành |
|---|---:|---:|---:|---:|---|
| **Fast Ethernet 100 Mbps** | ~9.4 MB/s | ~8.5 giây | ~4.3 giây | ~42.6 giây | Giữ tệp `.sb3` ≤ **5 MB** hoặc phát theo từng tổ khi đồng thời chiếu Veyon. |
| **Gigabit Ethernet 1 Gbps** | ~94 MB/s | ~0.85 giây | ~0.43 giây | ~4.3 giây | Thoải mái phát/thu gói 2–10 MB cho 40 máy và dư băng thông cho chiếu màn hình. |

---

## 3. Phân loại bằng chứng trung thực (OS THẬT vs MÔ PHỎNG vs CHƯA KIỂM)

| Phân loại | Hạng mục đã kiểm / phạm vi chính xác | Tệp bằng chứng |
|---|---|---|
| **KIỂM TRÊN OS THẬT (Linux Ubuntu 24.04 VM cô lập)** | 1. Sinh cặp khóa/chứng chỉ ECDSA P-256 thuần Node.js (0 OpenSSL), kiểm chéo `openssl verify: OK`, chạy HTTPS TLS 1.2/1.3 thật với CA pinning.<br>2. Nhị phân thật `veyon-cli 4.7.5` GPLv2: 34 tính năng & 26 plugin miễn phí, 0 add-on thương mại; cổng an toàn chặn `lock` mặc định (`503 REAL_OS_CONTROL_GATED`); thực thi thật tới cổng đóng `127.0.0.1:19999` trả `ok: false, real_os_control: false`.<br>3. Tiến trình OS độc lập `run-agent.js` đọc JSON có UTF-8 BOM, ghép 1 lần `--enroll-only` qua HTTPS TLS, khởi động lại không cần mã ghép cũ (`M2-07`).<br>4. Lưu bền vững `revoked-tokens.json`, `devices-auth.json`, tệp nhị phân SB3 + biên nhận (`fsync`) qua khởi động lại Hub (`M2-05`, `M2-R2`). | [`evidence/veyon-probe-evidence.json`](./evidence/veyon-probe-evidence.json), `tests/m2.test.js`, `tests/veyon-os.test.js` |
| **MÔ PHỎNG** | 1. Thử tải 40 client (`loadtest-40.js`, `loadtest-40-large.js`) chạy trên loopback `127.0.0.1`.<br>2. `MockControlAdapter`, `VEYON_CLI_DRY_RUN` và `StudentAgent` (`failsafe_scope: "in_memory_state_only"`) chỉ thao tác trạng thái nội bộ/mô phỏng — **KHÔNG được coi là điều khiển hay mở khóa OS thật**.<br>3. Toàn bộ dữ liệu phòng/máy/tài khoản đều là `synthetic`. | [`evidence/loadtest-40-report.md`](./evidence/loadtest-40-report.md), [`evidence/loadtest-40-large-report.md`](./evidence/loadtest-40-large-report.md) |
| **CHƯA KIỂM (Cổng nghiệm thu 2 máy Windows cho D)** | 1. **Chưa chạy cài đặt/gỡ cài đặt PowerShell 5.1 & `veyon-wcli.exe` trên 2 máy Windows 10/11 64-bit vật lý.**<br>2. **Chưa xác minh fail-safe tự mở khóa ở mức OS trên Windows thật** → cố ý giữ tắt điều khiển OS thật (`real_os_failsafe_verified=false`) cho đến khi D nghiệm thu trên 2 máy test ([`windows/TEST-2-WINDOWS-PC.md`](./windows/TEST-2-WINDOWS-PC.md)).<br>3. **Chưa đo trên switch vật lý trường** và **chưa có giao diện chính thức từ M** ([`UI-HANDOVER-FOR-M.md`](./UI-HANDOVER-FOR-M.md)). | [`windows/TEST-2-WINDOWS-PC.md`](./windows/TEST-2-WINDOWS-PC.md), [`UI-HANDOVER-FOR-M.md`](./UI-HANDOVER-FOR-M.md) |
