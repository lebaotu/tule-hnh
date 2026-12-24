# ARCHITECTURE — Trạm Điều Hành Phòng Tin (v1 / M0–M1)

> **Phạm vi tài liệu:** Kiến trúc kỹ thuật đầy đủ cho 10 module lớn theo tầm nhìn *Hệ điều hành lớp học lấy LAN làm lõi*, kết hợp kiểm chứng thực tế cho mốc **M0 (Khảo sát & Thiết kế)** và **M1 (POC lõi + tải 40 client)**.
> **An toàn công khai:** Mọi ví dụ, mã phòng (`ROOM-DEMO-01`), mã máy (`M01`–`M40`), địa chỉ loopback (`127.0.0.1`) và danh sách học sinh trong kho này đều là **dữ liệu giả (synthetic)**. Không chứa IP trường, tài khoản thật, khóa thật hay hồ sơ học sinh thật.

---

## 1. Khảo sát hệ sinh thái hiện hữu (`lebaotu/tule-hnh`)

Trước khi thiết kế, đã khảo sát toàn bộ kho `lebaotu/tule-hnh` (không chỉnh sửa bất kỳ sản phẩm nào):

| Sản phẩm hiện hữu | Vai trò trong hệ sinh thái | Hợp đồng / Điểm nối với Trạm Điều Hành Phòng Tin |
|---|---|---|
| `001-quan-li-phong-tin` | Quản lí cơ sở vật chất phòng Tin 40 máy (sơ đồ 5 dãy dọc × 8 máy, sự cố, nhật ký tiết dạy, kiểm kê, mượn–trả, checklist mở–đóng phòng). Offline + Apps Script. | **Tái sử dụng bố cục vật lý** (Bàn GV – Bảng/máy chiếu – Cửa vào; 5 dãy × 8 máy `01–08`, `09–16` ghép `17–24`, `25–32` ghép `33–40`, 2 lối đi) và **đồng bộ 1 chiều/2 chiều có duyệt** cho sự cố máy (`incidents`) & nhật ký tiết dạy (`lessons`) qua gói chuẩn có `version`/`room_id`/`device_id`/`time`. |
| `mach-ngoc` (`assets/data-core.js`) | Bộ Não Dữ Liệu Số (`schema: "tule-bo-nao"`, `schemaVersion: 1`, hỗ trợ chuẩn hoá `schoolYear` `YYYY-YYYY`, 8 chủ đề Tin học, fingerprinting chống trùng). | **Không nhân bản kho điểm.** Trạm chỉ xuất gói kết quả hoạt động/kiểm tra có đầy đủ `version`, `source`, `room_id`, `device_id`, `session_id`, `school_year`, `time`, `dataset_kind` (`synthetic`/`production`) và `seq` chống ghi đè ngược. |
| `002-ngan-hang-cau-hoi` & `kho-cau-hoi` | Ngân hàng câu hỏi Tin học 3–5 (`1.233+` câu hỏi định dạng JSON chuẩn, có `lop`, `bai`, `mucDo`, `luaChon`, `dapAn`, `trangThai: "Đã duyệt"`). | **Đọc tham chiếu (read-only reference)** cho Module 5 (Kiểm tra/Thi) và Module 6 (Trò chơi LAN); không sao chép cứng toàn bộ ngân hàng vào lõi điều hành. |
| `kho-hoc-lieu-anh-sao`, `xuong-game-anh-sao`, `005-hanh-trinh-tri-thuc`, `007-truyen-tri-thuc`, `009-ngan-ha-lop-em` | Học liệu đa môn, trò chơi lớp học, sinh hoạt lớp (offline-first). | Tái sử dụng ngân hàng nội dung và ý tưởng tổ chức hoạt động nội bộ của thầy Tú ở M3; không sao chép trò chơi của bên thứ ba. |

---

## 2. Đánh giá kiến trúc điều khiển máy: Veyon (GPLv2) vs Tự viết toàn bộ

### 2.1. Dữ liệu xác minh từ tài liệu chính thức Veyon (`docs.veyon.io`, v4.11.x / Ubuntu 4.7.5)

- **Lõi Veyon (Open Source — GNU GPLv2):** Miễn phí hoàn toàn, không vendor lock-in, chạy trực tiếp trên LAN Windows & Linux (không phụ thuộc cloud). Gồm:
  - `Veyon Service` / `Veyon Server` trên máy học sinh (tích hợp sẵn VNC server nội bộ nghe trên `localhost`, cổng dịch vụ mặc định TCP `11100`, demo server `11400`, feature manager `11200`).
  - `Veyon Master` trên máy giáo viên (xem lưới màn hình, xem/điều khiển từ xa, chiếu màn hình GV hoặc 1 máy HS toàn màn hình/cửa sổ, khóa màn hình `ScreenLock`, khóa bàn phím/chuột `InputDevicesLock`, gửi thông báo `TextMessage`, mở ứng dụng `StartApp`, mở website `OpenWebsite`, chuyển tệp `FileTransfer`, bật/tắt/khởi động lại máy `PowerOn`/`Reboot`/`PowerDown`).
  - **Xác thực khóa RSA (`authkeys`):** Máy GV giữ private key, máy HS chỉ giữ public key — bảo mật tốt hơn nhiều so với mật khẩu dùng chung.
  - **`veyon-cli` (`veyon-wcli` trên Windows):** Điều khiển lệnh trực tiếp không cần mở GUI (`feature start/stop`, `authkeys`, `config`, `networkobjects`, `power`, `remoteaccess`, `service`, `webapi`).
  - **Plugin `WebAPI` (có trong lõi GPLv2 từ Veyon 4.5+, cải tiến TLS 1.3 & lọc bí mật log từ 4.11.5–4.11.6):** Cung cấp REST API qua HTTP/HTTPS (cổng mặc định `11080`) để lấy `framebuffer` (thumbnail màn hình), gọi `feature/<UUID>`, truy vấn phiên người dùng, chạy được ở chế độ local hoặc proxy (`veyon-cli webapi runserver`).
- **6 Add-on thương mại (KHÔNG mua, KHÔNG phụ thuộc):** Theo `veyon.io/en/addons/`, chỉ 6 add-on sau thu phí bản quyền (demo 5 phút nếu không có license): *Auvidus* (âm thanh/webcam/USB), *Chat*, *Entra ID Connector*, *Internet Access Control*, *Network Discovery*, *Screen Recorder*. **Dự án tuyệt đối KHÔNG dùng bất kỳ add-on thương mại nào** (chỉ dùng lõi GPLv2 và tự quản lý danh sách máy/nhắn tin/chính sách tập trung qua LAN Hub).

### 2.2. Bảng so sánh phương án

| Tiêu chí | Tận dụng Veyon Core (GPLv2) qua Adapter (Khuyến nghị) | Tự viết toàn bộ từ đầu (Screen stream + OS hook + Auth) |
|---|---|---|
| Độ tin cậy truyền hình ảnh & điều khiển Windows/Linux | **Cao** (20+ năm thực chiến, tối ưu VNC/demo đa luồng, hỗ trợ X11/Wayland/Windows UAC) | **Rủi ro lớn** (dễ lag mạng 40 máy, lỗi UAC/Secure Desktop trên Windows, lỗi driver đồ họa) |
| Chi phí & Bản quyền | **0 đ** (chỉ dùng lõi GPLv2; giao tiếp out-of-process qua CLI/WebAPI nên sạch ranh giới bản quyền) | 0 đ bản quyền nhưng tốn hàng nghìn giờ bảo trì |
| Kiểm soát giáo dục (Sơ đồ sống, Dòng tiết học, Thu bài receipt, Thi LAN, Mạch Ngọc/001) | Veyon không có sẵn → **LAN Hub + Student Agent của Trạm đảm nhiệm** | Tự viết toàn bộ |
| Khả năng thay thế về sau | **Cao** nhờ lớp `ControlAdapter` trừu tượng (có thể thêm adapter khác mà không đổi lõi lớp học) | Tự ràng buộc vào mã riêng |

**Quyết định kiến trúc (ADR-001):** Áp dụng mô hình **Hybrid Adapter** — **KHÔNG** viết lại công cụ truyền màn hình/VNC/khóa OS. Giao các tác vụ tầng hệ điều hành (chiếu màn hình, xem/điều khiển từ xa có thông báo, khóa màn hình/chuột phím, mở app whitelist, nguồn máy) cho `VeyonCliAdapter` (lõi GPLv2 thuần, không add-on thương mại), và xây dựng **LAN Hub + Student Agent** nhẹ, độc lập cho toàn bộ nghiệp vụ sư phạm (bản đồ lớp sống, dòng tiết học, giao/thu bài SHA-256 + receipt + offline queue, thi LAN, trò chơi LAN, phân quyền/audit, liên thông Mạch Ngọc & 001).

---

## 3. Kiến trúc 6 lớp tách biệt (Không phụ thuộc trình duyệt đơn thuần)

```mermaid
flowchart TB
    subgraph TC["1. Teacher Console (Web UI / Desktop Wrapper)"]
        MAP["Bản đồ lớp học sống (M01–M40)"]
        FLOW["Dòng tiết học (6 chặng)"]
        OPS["Điều hành · Giao/Thu bài · Thi · Trò chơi · Audit"]
    end

    subgraph HUB["2. LAN Hub Service (127.0.0.1 / Lab LAN Only)"]
        AUTH["Auth & RBAC · Per-device/Session Token · Revoke · 2-Step Confirm"]
        STATE["Room & Session Engine (Multi-room, Multi-teacher)"]
        PKG["Material Package & Idempotent Submission Store (SHA-256 + Receipt)"]
        SSE["Realtime Event Bus (SSE / Local TCP)"]
        AUDIT["Redacted Append-Only Audit Log (JSONL)"]
    end

    subgraph ADP["3. Control Adapter Layer (Modular)"]
        IFACE["ControlAdapter Interface"]
        VEYON["VeyonCliAdapter (GPLv2 Core: veyon-cli / WebAPI localhost)"]
        MOCK["MockControlAdapter (Gắn nhãn rõ MÔ PHỎNG)"]
    end

    subgraph CLIENT["4. Student Agent (Tiến trình độc lập trên từng máy M01–M40)"]
        REG["Device Auth + Heartbeat"]
        LOCAL["Local Offline Vault (Tự lưu bài + Queue thử lại)"]
        SAFE["Local Fail-Safe Unlock (Mất mạng / Hết tiết)"]
        BANNER["Transparent Screen-Share Indicator"]
    end

    subgraph BRIDGES["5. Offline & Optional Online Bridges"]
        MN["Mạch Ngọc Bridge (Schema v1 + Anti-Stale Guard)"]
        R001["001 Phòng Tin Bridge (Sự cố / Nhật ký tiết)"]
        BANK["Kho đề 002 / A-M1-D1 (Read-Only Reference)"]
        CLOUD["Google Classroom / Drive (Tùy chọn khi có mạng)"]
    end

    TC <-->|HTTP/SSE LAN| HUB
    HUB --> IFACE
    IFACE --> VEYON
    IFACE --> MOCK
    HUB <-->|Authenticated LAN TCP/HTTP| CLIENT
    VEYON -.->|Veyon Protocol / RSA Keys| CLIENT
    HUB <--> BRIDGES
```

### Nguyên tắc tách biệt bắt buộc
1. **Teacher Console** chỉ là giao diện điều phối và hiển thị trạng thái thật từ `LAN Hub`; không có quyền gọi trực tiếp hệ điều hành máy học sinh.
2. **LAN Hub Service** giữ nguồn chân lý (source of truth) của phiên tiết học, kiểm tra quyền/scope, ép xác nhận 2 bước với lệnh nhạy cảm, kiểm tra SHA-256, cấp `receipt_id` chống trùng lặp, và ghi `audit.jsonl` đã lọc bí mật.
3. **Student Agent** là tiến trình chạy độc lập (không phụ thuộc trình duyệt học sinh đang mở hay đóng), giữ bộ đệm lưu cục bộ khi rớt mạng LAN và tự kích hoạt **fail-safe mở khóa** nếu quá ngưỡng mất heartbeat hoặc phiên kết thúc.
4. **Control Adapter** cô lập toàn bộ lệnh tầng OS. Ở M1, `MockControlAdapter` luôn gắn nhãn tường minh `MÔ PHỎNG` trên cả API và giao diện; `VeyonCliAdapter` sẵn sàng cấu trúc lệnh GPLv2 và đã kiểm chứng thực tế `veyon-cli` trên Linux VM cô lập (xem `TEST-MATRIX.md`).

---

## 4. Bản đồ 10 Module lớn & Luồng dữ liệu

Chi tiết dạng máy đọc xem tại [`contracts/modules-map.json`](./contracts/modules-map.json) và [`contracts/schema-v1.json`](./contracts/schema-v1.json).

### 4.1. Luồng Giao/Thu bài tin cậy khi mất mạng LAN

```mermaid
sequenceDiagram
    participant T as Teacher Console
    participant H as LAN Hub
    participant A as Student Agent (M01)
    participant D as Local Disk (M01)

    T->>H: POST /api/v1/packages (SB3/JSON + SHA-256)
    H->>A: SSE package_distributed (package_id, checksum)
    A->>A: Xác minh SHA-256 gói nhận được
    A->>D: Lưu gói học liệu vào local vault
    A->>H: POST /api/v1/packages/:id/ack (verified=true)

    Note over H,A: Mạng LAN bị ngắt tạm thời
    A->>D: Lưu bài làm HS + sinh client_submission_id + SHA-256
    A->>D: Đưa vào hàng đợi retry cục bộ (offline_queue)

    Note over H,A: Mạng LAN kết nối lại
    A->>H: POST /api/v1/submissions (attempt #1, client_submission_id=X)
    H->>H: Xác minh SHA-256 + lưu bài + cấp receipt_id=RCP-001
    H-->>A: 201 Created { receipt_id: RCP-001, deduplicated: false }

    Note over A,H: Nếu gói phản hồi bị rơi và Agent gửi lại cùng client_submission_id=X
    A->>H: POST /api/v1/submissions (attempt #2, client_submission_id=X)
    H->>H: Phát hiện trùng khóa idempotency → KHÔNG tạo bản sao
    H-->>A: 200 OK { receipt_id: RCP-001, deduplicated: true }
```

### 4.2. Liên thông Mạch Ngọc & 001 Quản lí phòng Tin (Chống ghi đè ngược)

- Mọi gói trao đổi đều dùng `StandardEnvelopeV1` với đủ 11 trường bắt buộc: `schema`, `version`, `source`, `room_id`, `device_id`, `session_id`, `school_year`, `time`, `dataset_kind` (`"synthetic"` | `"production"`), `seq`, `payload`, kèm `checksum_sha256`.
- **Không nhân bản kho đề/kho điểm:** Chỉ xuất tham chiếu (`bank_ref_id`, `question_id`) và tổng hợp phiên theo `session_id`.
- **Chống ghi đè dữ liệu mới bằng gói cũ:** Bộ tiếp nhận kiểm tra watermark `(room_id, stream_key) -> (last_seq, last_time)`. Nếu `incoming.seq <= last_seq` hoặc `incoming.time < last_time`, gói cũ bị **từ chối rõ ràng (`STALE_PACKET_REJECTED`)** và ghi nhật ký.
- **Tách dữ liệu mẫu / thật:** Gói `dataset_kind: "synthetic"` bị chặn tuyệt đối nếu nạp vào kho `production` (và ngược lại cảnh báo trộn nguồn).

---

## 5. Mô hình đe dọa & Kiểm soát bảo mật (Threat Model)

| Mã | Mối đe dọa | Biện pháp kiểm soát kỹ thuật | Trạng thái M1 |
|---|---|---|---|
| **T1** | Học sinh hoặc máy lạ gọi API giáo viên (khóa lớp, xem màn hình, chấm bài) | Xác thực từng thiết bị/phiên bằng token ký HMAC-SHA256 mang `role`, `room_id`, `session_id`, `device_id`; kiểm tra RBAC + scope chặt trên mọi endpoint. | Đã thực thi & kiểm thử (TC06) |
| **T2** | Máy ở Phòng A gửi lệnh sang Phòng B (cross-room) | Ràng buộc `token.room_id === request.room_id`; từ chối `403 FORBIDDEN` khi lệch phòng. | Đã thực thi & kiểm thử (TC06) |
| **T3** | Token/thiết bị bị lộ hoặc thu hồi quyền giáo viên | Danh sách thu hồi tức thì (`revoked_tokens` / `revoked_devices`) kiểm tra trên mỗi request. | Đã thực thi & kiểm thử (TC06) |
| **T4** | Giáo viên bấm nhầm "Khóa toàn lớp" hoặc "Tắt máy" | Cổng xác nhận 2 bước: bước 1 cấp `confirmation_token` ngắn hạn (60 giây) ghi rõ phạm vi + cảnh báo giữ bài chưa nộp; bước 2 mới cho phép thực thi. | Đã thực thi & kiểm thử (TC07) |
| **T5** | Máy học sinh bị kẹt khóa màn hình khi mất mạng LAN hoặc hết tiết | **Fail-safe unlock kép:** (a) LAN Hub tự mở khóa tất cả máy khi kết thúc phiên; (b) Student Agent tự mở khóa cục bộ sau thời gian quá hạn mất heartbeat. | Đã thực thi & kiểm thử (TC08) |
| **T6** | Lộ mật khẩu, token hoặc secret trong nhật ký kiểm toán | Bộ ghi `audit.js` lọc tự động mọi khóa nhạy cảm (`token`, `secret`, `password`, `authorization`, `key`, `pem`, chuỗi bearer) trước khi ghi JSONL. | Đã thực thi & kiểm thử (TC10) |
| **T7** | Lạm dụng giám sát âm thầm / ngoài giờ / ghi hình trái phép | Chính sách cứng trong kiến trúc: KHÔNG ghi bàn phím, KHÔNG bật webcam, KHÔNG thu mật khẩu, mặc định KHÔNG ghi hình; mọi phiên xem/chiếu màn hình bắt buộc phát cờ thông báo minh bạch + nút Dừng chia sẻ; không hoạt động ngoài phiên tiết học. | Đã thực thi hợp đồng & cờ trạng thái (TC09) |
| **T8** | Cổng điều khiển bị lộ ra Internet công cộng | LAN Hub mặc định chỉ bind `127.0.0.1` trong POC và chỉ cho phép dải mạng LAN nội bộ (`10.x`, `172.16–31.x`, `192.168.x`, `127.0.0.1`) khi triển khai thật; không mở cổng ra WAN/Internet. Khi triển khai thật dùng TLS/mTLS nội bộ LAN. | Đã kiểm soát bind host mặc định `127.0.0.1` |
| **T9** | AI tự ý khóa máy, chấm điểm hay điều khiển lớp | Cấm ở tầng kiến trúc: mọi lệnh điều hành & chấm điểm cuối đều đòi hỏi thao tác/xác nhận của chủ thể con người (`teacher`/`admin`). | Thiết kế cố định |

---

## 6. Tiêu chí nghiệm thu M0 & M1

### M0 (Khảo sát & Thiết kế)
- [x] Khảo sát toàn bộ repo `lebaotu/tule-hnh` không sửa bất kỳ tệp nào ngoài `tram-phong-tin/`.
- [x] Khảo sát tài liệu chính thức Veyon (GPLv2 vs 6 add-on thương mại) và chốt quyết định kiến trúc adapter.
- [x] Hoàn thiện `README.md`, `ARCHITECTURE.md`, `ROADMAP.md`, `TEST-MATRIX.md`, `contracts/schema-v1.json`, `contracts/modules-map.json`.
- [x] Threat model đầy đủ + hợp đồng liên thông Mạch Ngọc & 001 chống ghi đè ngược.

### M1 (POC lõi + Tải 40 client)
- [x] LAN Hub + 3 tiến trình Student Agent cô lập thật (`M01`, `M02`, `M03`) + 37 client mô phỏng cho kiểm thử tải 40 máy trên loopback `127.0.0.1`.
- [x] Kiểm thử tự động 12 nhóm test case (đăng ký/xác thực, chọn chính xác 1/nhóm/tất cả, gửi gói SB3/JSON SHA-256, thu bài receipt, lưu offline & reconnect không nhân bản, từ chối ngoài quyền/lệch phòng/token thu hồi, xác nhận 2 bước khóa hàng loạt/tắt máy, fail-safe unlock, minh bạch chia sẻ màn hình, audit không lộ bí mật, nhãn `MÔ PHỎNG` rõ ràng, chống ghi đè gói cũ).
- [x] Kiểm chứng `veyon-cli` trong Linux VM cô lập (ghi rõ giới hạn chưa thử máy Windows thật & màn hình thật).
- [x] Đo tải 40 client mô phỏng (p50/p95/p99 latency, CPU%, RAM MB) và lưu báo cáo định kỳ tái chạy được.
- [x] Giao diện tạm M1 có **Bản đồ lớp học sống** (5×8) + **Dòng tiết học** (6 chặng) nối API thật, không nút giả, có ảnh chụp màn hình bằng chứng (dữ liệu giả).
