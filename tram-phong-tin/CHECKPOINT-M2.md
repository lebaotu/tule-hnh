# CHECKPOINT M2 — Bản Kỹ Thuật LAN Cài Thử Windows (Tách Rõ Máy GV / Máy HS)

> **Nhánh làm việc:** `an/tram-phong-tin-m2` (tách trực tiếp từ commit M1 đã được D duyệt `ef75db4a1924f15ead298aa4d206dfefacaa7798`).
> **Phạm vi sửa đổi:** 100% cô lập trong `tram-phong-tin/`. Giữ nguyên hoàn toàn **Draft PR #11** (`an/tram-phong-tin-m0-m1`), `main`, `001-quan-li-phong-tin/`, `mach-ngoc/` và mọi sản phẩm hiện hữu.
> **Mục tiêu nghiệm thu:** D kiểm định độc lập trước khi sang M3; M sử dụng [`UI-HANDOVER-FOR-M.md`](./UI-HANDOVER-FOR-M.md) để chủ trì thiết kế đồ họa & UI/UX chính thức.

---

## 1. Tóm tắt bàn giao theo 2 Checkpoint M2

### Checkpoint 1 — Xác thực GV thật, TLS nội bộ, Ranh giới mạng LAN & Adapter Veyon Core GPLv2

1. **Xác thực giáo viên thật (`scrypt`) & Phân quyền theo phòng/phiên/máy:**
   - [`src/common/crypto.js`](./src/common/crypto.js): Hàm băm mật khẩu `hashPassword` (`crypto.scryptSync` + 16-byte random salt) và `verifyPassword` (`timingSafeEqual`).
   - [`src/server/auth.js`](./src/server/auth.js): Đăng nhập `POST /api/v1/auth/login`, khóa tạm 60s sau 5 lần sai (`429 ACCOUNT_LOCKED`), kiểm chặt phạm vi phòng `allowed_rooms` (`403 ROOM_FORBIDDEN`), ghép máy dùng mã 1 lần (`ENR-...`) gắn cố định `endpoint_host`, lưu bền vững `users.json`, `devices-auth.json`, `hub-signing.key`.
   - Khi bật chế độ xác thực thật (`realAuthEnabled: true`), endpoint bootstrap mẫu M1 (`POST /api/v1/auth/teacher-session`) tự động bị khóa (`403 BOOTSTRAP_DISABLED`). Quét nhật ký kiểm toán (`audit.jsonl`) và tệp trên đĩa xác nhận **0 mật khẩu thô / token / khóa** bị lộ.
2. **TLS nội bộ & Quản lý khóa (Internal Room CA):**
   - [`src/common/tls.js`](./src/common/tls.js): Khởi tạo Room CA nội bộ (ECDSA P-256) và chứng chỉ máy chủ Hub kèm SAN (`localhost`, `127.0.0.1`, tùy chọn IP LAN RFC1918), quyền tệp khóa riêng `0o600`, cấp công khai `GET /api/v1/tls/info` (SHA-256 fingerprint) và `GET /api/v1/tls/ca-cert` (PEM) để máy HS ghim chứng chỉ CA (`caCertPem`, `rejectUnauthorized: true`).
   - [`src/server/lan-hub.js`](./src/server/lan-hub.js): Hỗ trợ native HTTPS (`node:https`, `minVersion: "TLSv1.2"`).
3. **Ranh giới mạng LAN opt-in 4 điều kiện (An toàn mặc định):**
   - Mặc định bind **`127.0.0.1` (loopback)**.
   - Chỉ cho phép bind IP LAN nội bộ RFC1918 (`10.x.x.x`, `172.16-31.x.x`, `192.168.x.x`) khi thỏa **đồng thời đủ 4 điều kiện**: (a) IP thuộc RFC1918, (b) đã bật **TLS nội bộ**, (c) đã bật **xác thực GV thật**, và (d) **giáo viên đã cấu hình & xác nhận bật LAN** (`lanOptInConfirmed: true`).
   - Tuyệt đối chặn **`0.0.0.0`**, **`::`**, và **mọi IP WAN công cộng** ở cả lúc khởi động Hub lẫn API `POST /api/v1/rooms/:roomId/network-config`.
4. **Adapter Veyon Core GPLv2 thuần (0 add-on thương mại):**
   - [`src/adapters/veyon-cli-adapter.js`](./src/adapters/veyon-cli-adapter.js): Xác minh phiên bản `veyon-cli >= 4.5.0`, ánh xạ đúng `endpoint_host` từng máy, hỗ trợ minh bạch (gửi `TextMessage` báo trước khi mở `remoteaccess view`), mở khóa fail-safe kép (`ScreenLock` + `InputDevicesLock`), dừng chia sẻ kép (`FullScreenDemo` + `WindowDemo`).
   - Tách bạch nghiêm ngặt: chế độ **`VEYON_CLI_DRY_RUN`** luôn gắn `simulated: true, real_os_control: false`; chế độ **`VEYON_CLI_GPLV2`** chỉ gắn `real_os_control: true` khi lệnh thật trả về exit code `0` (nếu endpoint không có Veyon Server sẽ báo lỗi thật `ok: false, real_os_control: false`, tuyệt đối không giả lập thành công).

### Checkpoint 2 — Bộ cài thử Windows 10/11 64-bit, Truyền/Thu SB3/JSON nguyên bytes, Thử tải 40 máy tệp lớn & Khung UI cho M

1. **Bộ cài thử Windows 10/11 64-bit tách rõ máy GV / máy HS (Dễ tháo gỡ, không tự chạy trên máy trường):**
   - [`windows/README-WINDOWS.md`](./windows/README-WINDOWS.md): Hướng dẫn cài thử cô lập trên 2 máy test và cam kết an toàn.
   - [`windows/install-teacher.ps1`](./windows/install-teacher.ps1) & [`windows/uninstall-teacher.ps1`](./windows/uninstall-teacher.ps1): Cài đặt LAN Hub + sinh CA/TLS nội bộ + cấu hình tài khoản GV + mở Firewall chỉ đúng subnet LAN (khi opt-in), tháo gỡ sạch có tùy chọn giữ/xóa dữ liệu.
   - [`windows/install-student.ps1`](./windows/install-student.ps1) & [`windows/uninstall-student.ps1`](./windows/uninstall-student.ps1): Cài Student Agent, nhập mã ghép 1 lần `ENR-...`, ghim chứng chỉ Room CA, gỡ sạch hoàn toàn.
   - [`windows/config-templates/`](./windows/config-templates/): Mẫu cấu hình JSON sạch (`teacher-room.example.json`, `student-agent.example.json`, `veyon-gplv2-policy.json`) — 100% dữ liệu giả, không chứa IP thật hay khóa bí mật.
   - [`windows/TEST-2-WINDOWS-PC.md`](./windows/TEST-2-WINDOWS-PC.md) & [`windows/verify-2pc-windows.ps1`](./windows/verify-2pc-windows.ps1): Kịch bản và script nghiệm thu 2 máy Windows (1 GV + 1 HS) để D kiểm chứng thực địa.
2. **Phát & thu tệp `.sb3` / `.json` nhị phân nguyên bytes qua HTTPS TLS:**
   - Endpoints nhị phân trực tiếp: `POST /api/v1/rooms/:roomId/packages/binary`, `GET /api/v1/rooms/:roomId/packages/:packageId/download`, `POST /api/v1/rooms/:roomId/submissions/binary` (kèm `GET /submissions/:receiptId/download`).
   - Bảo toàn nguyên từng byte (`Buffer` trực tiếp, kiểm SHA-256 hai chiều, chặn máy ngoài danh sách tải `403`, giới hạn kích thước tệp `413 PAYLOAD_TOO_LARGE`, hàng đợi offline khi mất mạng + tự nộp lại khi reconnect + giữ nguyên biên nhận sau khởi động lại Hub).
3. **Bản đồ 10 module, LAN-first offline & Bàn giao cấu trúc UI cho M:**
   - Giữ nguyên bản đồ 10 module ([`contracts/modules-map.json`](./contracts/modules-map.json)) và hợp đồng dữ liệu v1 ([`contracts/schema-v1.json`](./contracts/schema-v1.json)); lõi chạy hoàn toàn offline trên LAN, dự phòng nhánh tích hợp Internet/Cloud tùy chọn ở M4.
   - Giao diện M2 tạm ([`src/console/index.html`](./src/console/index.html), [`src/console/app.js`](./src/console/app.js)) bổ sung đăng nhập GV thật, cấp mã ghép 1 lần, chọn tệp `.sb3`/`.json` thực tế và tải biên nhận; mọi thiết kế đồ họa chính thức (Bản đồ lớp học sống + Dòng tiết học, không sao chép LabManager) bàn giao qua [`UI-HANDOVER-FOR-M.md`](./UI-HANDOVER-FOR-M.md).

---

## 2. Kết quả kiểm thử tự động & Thử tải 40 client

### 2.1. Hồi quy M1 (19 test) + Kiểm thử mới M2 (8 test) — Lặp 5 lượt liên tiếp

- Lệnh tái chạy: `for i in 1 2 3 4 5; do npm --prefix tram-phong-tin test || exit 1; done`
- Kết quả: **27/27 PASS × 5 lượt = 135/135 PASS (0 fail, 0 flaky, 0 race)**:
  - `tests/core.test.js`: 12/12 PASS × 5
  - `tests/hardening.test.js`: 7/7 PASS × 5
  - `tests/m2.test.js`: 8/8 PASS × 5 (`M2-01` đến `M2-08`)

### 2.2. Thử tải 40 client cơ bản & tệp lớn qua HTTPS TLS

| Kịch bản thử tải | Tải công việc | Kết quả xác minh | p95 (ms) | Thông lượng loopback | Peak RSS RAM |
|---|---|---|---:|---:|---:|
| Cơ bản (`npm run loadtest`) | 40 máy, 400 heartbeat, gói 64 KB, nộp bền vững 32 KB × 40 + 40 retry | **40/40 PASS**, 0 lỗi | Heartbeat: **66.36** · Nộp 32 KB `fsync`: **610.08** · Retry: **63.10** | Tổng thời gian 1.92 s | **102.34 MB** |
| **Tệp lớn HTTPS TLS** (`npm run loadtest:large`) | 40 máy qua **HTTPS TLS (Room CA)**: tải **2 MB SB3 × 40 (80 MB)** + nộp bền vững **1 MB SB3 × 40 (40 MB `fsync`)** + 40 retry 1 MB | **40/40 SHA-256 khớp**, **40/40 bền vững**, **40/40 chống trùng** | Tải 2 MB TLS: **3637.86** · Nộp 1 MB `fsync` TLS: **2525.67** · Retry 1 MB: **320.92** | Tải 80 MB: **21.19 MB/s** (3.77 s) · Nộp 40 MB `fsync`: **15.79 MB/s** (2.53 s) | **461.23 MB** (gộp Hub + 40 client trong 1 tiến trình) |

### 2.3. Dự kiến giới hạn băng thông phòng Tin 40 máy (Từ `evidence/loadtest-40-large-report.json`)

> Lưu ý trung thực: Đây là ước tính kỹ thuật dựa trên băng thông dây lý thuyết (hiệu suất thực tế ~75%), cần xác nhận lại khi đo trên switch thật của phòng Tin.

| Hạ tầng uplink máy GV | Băng thông hiệu dụng ước tính | Phát gói 2 MB → 40 máy (80 MB) | Thu bài 1 MB × 40 máy (40 MB) | Phát gói 10 MB → 40 máy (400 MB) | Khuyến nghị vận hành |
|---|---:|---:|---:|---:|---|
| **Fast Ethernet 100 Mbps** | ~9.4 MB/s | ~8.5 giây | ~4.3 giây | ~42.6 giây | Giữ tệp `.sb3` ≤ **5 MB** hoặc phát theo từng tổ (8–10 máy/đợt) nếu đang đồng thời chiếu màn hình Veyon. |
| **Gigabit Ethernet 1 Gbps** | ~94 MB/s | ~0.85 giây | ~0.43 giây | ~4.3 giây | Thoải mái phát/thu gói 2–10 MB cho cả 40 máy trong vài giây và dư băng thông cho chiếu màn hình Veyon. |

---

## 3. Phân loại bằng chứng trung thực (MÔ PHỎNG vs OS THẬT vs CHƯA KIỂM)

| Phân loại | Hạng mục đã thực hiện / phạm vi chính xác | Tệp bằng chứng |
|---|---|---|
| **KIỂM TRÊN OS THẬT (Linux Ubuntu 24.04 VM cô lập)** | 1. Nhị phân thật `veyon-cli 4.7.5` GPLv2 (>= 4.5.0): xác minh 34 tính năng & 26 plugin miễn phí (`AuthKeys`, `WebAPI`, `ScreenLock`, `InputDevicesLock`, `FullScreenDemo`, `WindowDemo`, `TextMessage`, `DesktopAccessDialog`), **0 add-on thương mại**.<br>2. Gọi `veyon-cli` thật (`dryRun=false`) tới cổng đóng `127.0.0.1:19999` trả `ok: false, real_os_control: false` (không giả lập thành công).<br>3. Sinh cặp khóa/chứng chỉ ECDSA P-256 Room CA & Server Cert bằng `openssl 3.0.13` thật; truyền tải HTTPS TLS 1.2/1.3 thật qua `node:https` với CA pinning.<br>4. Chạy tiến trình OS độc lập `src/agent/run-agent.js` qua `child_process.spawn` kết nối HTTPS TLS thật (`M2-07`) và HTTP loopback (`TC13`).<br>5. Lưu tệp nhị phân SB3 + biên nhận trên hệ thống tệp thật với `fsync` + atomic rename, dừng và khởi động lại Hub vẫn đọc khớp từng byte. | [`evidence/veyon-probe-evidence.json`](./evidence/veyon-probe-evidence.json), `tests/m2.test.js` (`M2-02`, `M2-04`, `M2-05`, `M2-07`) |
| **MÔ PHỎNG** | 1. Thử tải 40 client (`loadtest-40.js`, `loadtest-40-large.js`) chạy 40 client mô phỏng trên loopback `127.0.0.1` trong cùng VM.<br>2. `MockControlAdapter` và `VEYON_CLI_DRY_RUN` luôn gắn cờ `simulated: true, real_os_control: false`, dùng cho kiểm thử hồi quy và giao diện thử nghiệm.<br>3. Toàn bộ tài khoản GV mẫu, phòng mẫu (`phong-tin-01`, `M01–M40`), tệp SB3/JSON trong test đều là dữ liệu tổng hợp (`synthetic`). | [`evidence/loadtest-40-report.md`](./evidence/loadtest-40-report.md), [`evidence/loadtest-40-large-report.md`](./evidence/loadtest-40-large-report.md) |
| **CHƯA KIỂM (Cần D nghiệm thu thực địa)** | 1. **Chưa cài đặt & chạy bộ cài PowerShell trên 2 máy Windows 10/11 64-bit thật** (`install-teacher.ps1`, `install-student.ps1`, `veyon-wcli.exe`, Windows Firewall, UAC/Secure Desktop).<br>2. **Chưa kiểm chiếu màn hình / xem hỗ trợ VNC thật giữa 2 máy Windows qua LAN vật lý** (đã chuẩn bị sẵn [`windows/TEST-2-WINDOWS-PC.md`](./windows/TEST-2-WINDOWS-PC.md) và [`windows/verify-2pc-windows.ps1`](./windows/verify-2pc-windows.ps1) cho D).<br>3. **Chưa đo thực tế trên switch & dây mạng trường học** (khuyến nghị đo trước khi quyết định giới hạn kích cỡ tệp SB3 mặc định cho phòng Tin).<br>4. **Chưa có thiết kế UI chính thức từ M** (giao diện M2 là bản tạm có cấu trúc để kiểm chức năng). | [`windows/TEST-2-WINDOWS-PC.md`](./windows/TEST-2-WINDOWS-PC.md), [`UI-HANDOVER-FOR-M.md`](./UI-HANDOVER-FOR-M.md) |

---

## 4. Hạng mục cần D & M & Thầy Tú xác nhận trước M3

1. **D (Kiểm định độc lập):**
   - Chạy lại độc lập `npm test`, `npm run loadtest`, `npm run loadtest:large`, `npm run probe:veyon` trên nhánh `an/tram-phong-tin-m2`.
   - Khi có 2 máy Windows 10/11 64-bit cô lập, chạy kịch bản [`windows/TEST-2-WINDOWS-PC.md`](./windows/TEST-2-WINDOWS-PC.md) + `verify-2pc-windows.ps1` để xác nhận cài/gỡ sạch, TLS LAN, Veyon thật (khóa/mở khóa, chiếu minh bạch, hỗ trợ có thông báo, fail-safe mất dây mạng) và truyền/thu tệp SB3 thật.
2. **M (Đồ họa & UI/UX):**
   - Nhận [`UI-HANDOVER-FOR-M.md`](./UI-HANDOVER-FOR-M.md) để thiết kế giao diện chính thức cho Bản đồ lớp học sống + Dòng tiết học (390/820/1280px sáng/tối + Windows 1366/1920 + chế độ Nhẹ + chế độ in trắng).
3. **Thầy Tú:**
   - Sau khảo sát hạ tầng phòng Tin (uplink 100 Mbps hay 1 Gbps), chốt giới hạn kích thước tệp SB3 mặc định và thời điểm cho phép D thí điểm trên 2 máy thử nghiệm.
