# D nghiệm thu cuối M2 — 24/12/2026

Nền chính xác: d33e2eae71e45a33af02ad50007d9797d55e648d (An, draft PR #12). Nhánh D riêng, không sửa PR #11/#12 hoặc main.

## Hai điểm đã chốt

- Runner ép TAP trên Node 20/22/24; thiếu bất kỳ số đếm nào, tổng 0, tổng bất nhất hay portable bị skip/cancel/todo đều FAIL. Hồi quy M2-D5.
- Loopback chỉ được gán máy HS trong mô phỏng cô lập trên loopback; LAN từ chối loopback, địa chỉ Hub, endpoint ngoài phạm vi. Token từng ghép mô phỏng không còn hợp lệ sau chuyển LAN; không suy diễn endpoint thiếu thành 127.0.0.1, không gọi adapter tới mục tiêu chưa được phê duyệt. Hồi quy M2-D6 chỉ kiểm chính sách trong tiến trình, không tạo listener LAN thật. D giữ cổng điều khiển OS thật bị khóa, giải phóng an toàn còn nguyên.

## Kết quả độc lập

| Node | 5 lần portable | OS suite |
|---|---:|---:|
| v20.20.2 | 165/165 PASS | 10 SKIP |
| v22.24.0 | 165/165 PASS | 10 SKIP |
| v24.24.0 | 165/165 PASS | 10 SKIP |

495/495 portable, 0 fail/skip; 30 OS SKIP do thiếu Veyon CLI, không coi là PASS. Mỗi lượt đều 33/33 portable, 2 OS SKIP, exit 0 và VEYON OS GATE: SKIPPED_MISSING_VEYON_CLI_GATE_OPEN. Có 2 test bổ sung ngoài suite 31 của An.

Load 40/40 loopback: heartbeat/submission 0 lỗi, 40 biên nhận bền vững, 40 retry chống trùng; large HTTPS 40 tải 2 MB SB3 (80 MB), 40 nộp 1 MB SB3 (40 MB), 40 SHA-256 khớp, 40 durable, 40 retry chống trùng. JSON đo độc lập trong thư mục này.

## Phạm vi nghiệm thu

D duyệt **lõi M2 cô lập để tiếp tục phát triển M3**, không duyệt triển khai thực tế. Chưa chạy PowerShell trên Windows thật, chưa thử 2 máy Veyon/Windows, chưa đo switch trường học; chế độ điều khiển OS thật vẫn bị chặn cho tới kiểm chứng an toàn trên thiết bị test có phép. Không dùng dữ liệu thật, không cài lên máy trường. Dùng nhánh D chính xác làm nền M3, tiếp tục thử mô phỏng, M phụ trách giao diện chính thức. Không merge main.

## Tóm tắt 15 lần chạy

~~~text
Node 20 lượt 1: PORTABLE SUITE : PASS=33 | SKIP=0 | FAIL=0 (total=33) VEYON OS SUITE : PASS=0 | SKIP=2 | FAIL=0 (total=2) VEYON OS GATE  : SKIPPED_MISSING_VEYON_CLI_GATE_OPEN 
Node 20 lượt 2: PORTABLE SUITE : PASS=33 | SKIP=0 | FAIL=0 (total=33) VEYON OS SUITE : PASS=0 | SKIP=2 | FAIL=0 (total=2) VEYON OS GATE  : SKIPPED_MISSING_VEYON_CLI_GATE_OPEN 
Node 20 lượt 3: PORTABLE SUITE : PASS=33 | SKIP=0 | FAIL=0 (total=33) VEYON OS SUITE : PASS=0 | SKIP=2 | FAIL=0 (total=2) VEYON OS GATE  : SKIPPED_MISSING_VEYON_CLI_GATE_OPEN 
Node 20 lượt 4: PORTABLE SUITE : PASS=33 | SKIP=0 | FAIL=0 (total=33) VEYON OS SUITE : PASS=0 | SKIP=2 | FAIL=0 (total=2) VEYON OS GATE  : SKIPPED_MISSING_VEYON_CLI_GATE_OPEN 
Node 20 lượt 5: PORTABLE SUITE : PASS=33 | SKIP=0 | FAIL=0 (total=33) VEYON OS SUITE : PASS=0 | SKIP=2 | FAIL=0 (total=2) VEYON OS GATE  : SKIPPED_MISSING_VEYON_CLI_GATE_OPEN 
Node 22 lượt 1: PORTABLE SUITE : PASS=33 | SKIP=0 | FAIL=0 (total=33) VEYON OS SUITE : PASS=0 | SKIP=2 | FAIL=0 (total=2) VEYON OS GATE  : SKIPPED_MISSING_VEYON_CLI_GATE_OPEN 
Node 22 lượt 2: PORTABLE SUITE : PASS=33 | SKIP=0 | FAIL=0 (total=33) VEYON OS SUITE : PASS=0 | SKIP=2 | FAIL=0 (total=2) VEYON OS GATE  : SKIPPED_MISSING_VEYON_CLI_GATE_OPEN 
Node 22 lượt 3: PORTABLE SUITE : PASS=33 | SKIP=0 | FAIL=0 (total=33) VEYON OS SUITE : PASS=0 | SKIP=2 | FAIL=0 (total=2) VEYON OS GATE  : SKIPPED_MISSING_VEYON_CLI_GATE_OPEN 
Node 22 lượt 4: PORTABLE SUITE : PASS=33 | SKIP=0 | FAIL=0 (total=33) VEYON OS SUITE : PASS=0 | SKIP=2 | FAIL=0 (total=2) VEYON OS GATE  : SKIPPED_MISSING_VEYON_CLI_GATE_OPEN 
Node 22 lượt 5: PORTABLE SUITE : PASS=33 | SKIP=0 | FAIL=0 (total=33) VEYON OS SUITE : PASS=0 | SKIP=2 | FAIL=0 (total=2) VEYON OS GATE  : SKIPPED_MISSING_VEYON_CLI_GATE_OPEN 
Node 24 lượt 1: PORTABLE SUITE : PASS=33 | SKIP=0 | FAIL=0 (total=33) VEYON OS SUITE : PASS=0 | SKIP=2 | FAIL=0 (total=2) VEYON OS GATE  : SKIPPED_MISSING_VEYON_CLI_GATE_OPEN 
Node 24 lượt 2: PORTABLE SUITE : PASS=33 | SKIP=0 | FAIL=0 (total=33) VEYON OS SUITE : PASS=0 | SKIP=2 | FAIL=0 (total=2) VEYON OS GATE  : SKIPPED_MISSING_VEYON_CLI_GATE_OPEN 
Node 24 lượt 3: PORTABLE SUITE : PASS=33 | SKIP=0 | FAIL=0 (total=33) VEYON OS SUITE : PASS=0 | SKIP=2 | FAIL=0 (total=2) VEYON OS GATE  : SKIPPED_MISSING_VEYON_CLI_GATE_OPEN 
Node 24 lượt 4: PORTABLE SUITE : PASS=33 | SKIP=0 | FAIL=0 (total=33) VEYON OS SUITE : PASS=0 | SKIP=2 | FAIL=0 (total=2) VEYON OS GATE  : SKIPPED_MISSING_VEYON_CLI_GATE_OPEN 
Node 24 lượt 5: PORTABLE SUITE : PASS=33 | SKIP=0 | FAIL=0 (total=33) VEYON OS SUITE : PASS=0 | SKIP=2 | FAIL=0 (total=2) VEYON OS GATE  : SKIPPED_MISSING_VEYON_CLI_GATE_OPEN 
~~~
