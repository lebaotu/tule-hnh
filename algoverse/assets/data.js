/* ALGOVERSE — dữ liệu 8 miền/48 nút (giai đoạn 1: sâu 18 nút miền 1-3) */
window.ALG_DATA = {
 "domains": [
  {
   "id": 1,
   "name": "Tư duy thuật toán",
   "tag": "Nơi mọi chương trình bắt đầu",
   "color": "#0e9f6e",
   "desc": "Bài toán, bước đi, rẽ nhánh, vòng lặp, biến, hàm và gỡ lỗi: bộ khung tư duy để giải mọi bài toán, từ bài tư duy đến code thi Tin học trẻ.",
   "status": "sau",
   "nodes": [
    {
     "code": "1.1",
     "exercises": [
      {
       "hint": "Chỉ một phép nhân: số lượng × đơn giá.",
       "level": "Dễ",
       "task": "Viết các bước tính tiền mua 5 quyển vở giá 6 000 đồng, rồi viết chương trình Python in kết quả."
      },
      {
       "hint": "Dùng lại cách làm bài mẫu, thêm bước thứ ba cho cục tẩy.",
       "level": "Trung bình",
       "task": "Mua 4 quyển vở giá 7 000 đồng, 3 cây bút giá 5 000 đồng và 2 cục tẩy giá 3 000 đồng. Viết thuật toán và chương trình tính tổng tiền."
      },
      {
       "hint": "So sánh với bảng từng bước: số lượng của món nào được nhân với đơn giá của món nào?",
       "level": "Nâng cao",
       "task": "Một bạn tính tiền bài mẫu như sau: (3 + 2) × (7 000 + 5 000) = 60 000. Chỉ ra bạn sai ở bước nào và giải thích vì sao."
      },
      {
       "hint": "Đặt tong = 0, lặp qua từng món và cộng so_luong × don_gia vào tong (kiến thức nút 1.3 và 1.4).",
       "level": "Chuyên sâu",
       "task": "Viết chương trình nhận danh sách các món (số lượng, đơn giá) bất kì và tính tổng tiền bằng vòng lặp, không viết riêng từng món."
      }
     ],
     "goal": "Hiểu thuật toán là một dãy bước rõ ràng, đúng thứ tự, có điểm bắt đầu và điểm kết thúc, biến dữ liệu vào thành kết quả ra.",
     "grades": [
      3,
      4,
      5
     ],
     "links": [
      "1.2",
      "1.3",
      "1.6"
     ],
     "misconception": {
      "right": "Thuật toán gồm nhiều bước nối tiếp nhau: nhận dữ liệu vào, xử lí theo thứ tự, rồi đưa kết quả ra. Công thức chỉ là một bước trong dãy bước đó.",
      "wrong": "Thuật toán là công thức toán duy nhất, viết một phép tính là xong."
     },
     "predict": {
      "answer": 1,
      "explain": "Mỗi món có đơn giá riêng nên phải nhân số lượng với đúng đơn giá của món đó trước, sau đó mới cộng hai thành tiền.",
      "options": [
       "Cộng 3 + 2 rồi nhân với 7 000",
       "Nhân tiền từng món: 3 × 7 000 và 2 × 5 000",
       "In hóa đơn trước rồi tính sau"
      ],
      "q": "Muốn tính tiền 3 quyển vở giá 7 000 đồng và 2 cây bút giá 5 000 đồng, bước nào phải làm trước khi cộng tổng?"
     },
     "sample": {
      "formula": "tong = so_vo × gia_vo + so_but × gia_but = 3 × 7 000 + 2 × 5 000 = 31 000 (đồng). Nhân trước, cộng sau vì mỗi phép nhân gắn số lượng với đúng đơn giá của món đó.",
      "frames": [
       {
        "caption": "Bốn dữ kiện ban đầu: số lượng và đơn giá của từng món.",
        "hi": [
         0,
         1,
         2,
         3
        ],
        "items": [
         "3 vở",
         "7 000 đ/vở",
         "2 bút",
         "5 000 đ/bút"
        ],
        "label": "Hình A — Dữ liệu vào",
        "type": "chips"
       },
       {
        "caption": "Bước 1: tiền vở = 3 × 7 000 = 21 000 đồng. Tiền bút chưa tính.",
        "hi": [
         0
        ],
        "items": [
         21000,
         0
        ],
        "label": "Hình B — Tính tiền vở",
        "type": "bars"
       },
       {
        "caption": "Bước 2: tiền bút = 2 × 5 000 = 10 000 đồng.",
        "hi": [
         1
        ],
        "items": [
         21000,
         10000
        ],
        "label": "Hình C — Tính tiền bút",
        "type": "bars"
       },
       {
        "caption": "Bước 3: cộng hai thành tiền được 31 000 đồng rồi in kết quả.",
        "hi": [
         2
        ],
        "items": [
         21000,
         10000,
         31000
        ],
        "label": "Hình Z — Tổng tiền",
        "type": "bars"
       }
      ],
      "input": "so_vo = 3, gia_vo = 7000, so_but = 2, gia_but = 5000",
      "output": "31000",
      "problem": "Mua 3 quyển vở, mỗi quyển 7 000 đồng và 2 cây bút, mỗi cây 5 000 đồng. Tính tổng số tiền phải trả.",
      "proof": "Kiểm tra bằng cách cộng từng món: vở hết 7 000 + 7 000 + 7 000 = 21 000 đồng; bút hết 5 000 + 5 000 = 10 000 đồng. Tổng 21 000 + 10 000 = 31 000 đồng, khớp với công thức. Nếu cộng số lượng trước (3 + 2 = 5) rồi nhân một đơn giá thì mất thông tin hai đơn giá khác nhau nên sai.",
      "pseudo": "ĐỌC so_vo, gia_vo, so_but, gia_but\ntien_vo ← so_vo × gia_vo\ntien_but ← so_but × gia_but\ntong ← tien_vo + tien_but\nIN tong",
      "python": "so_vo = 3\ngia_vo = 7000\nso_but = 2\ngia_but = 5000\ntien_vo = so_vo * gia_vo\ntien_but = so_but * gia_but\ntong = tien_vo + tien_but\nprint(tong)",
      "scratch": "Khi bấm cờ xanh → đặt [so_vo] thành (3) → đặt [gia_vo] thành (7000) → đặt [so_but] thành (2) → đặt [gia_but] thành (5000) → đặt [tien_vo] thành ((so_vo) * (gia_vo)) → đặt [tien_but] thành ((so_but) * (gia_but)) → đặt [tong] thành ((tien_vo) + (tien_but)) → nói (tong) trong 2 giây.",
      "table": {
       "head": [
        "Bước",
        "Việc làm",
        "Giá trị thu được"
       ],
       "rows": [
        [
         "1",
         "tien_vo = 3 × 7000",
         "21000"
        ],
        [
         "2",
         "tien_but = 2 × 5000",
         "10000"
        ],
        [
         "3",
         "tong = 21000 + 10000",
         "31000"
        ],
        [
         "4",
         "In tong",
         "31000"
        ]
       ]
      },
      "variant": "Thêm món thứ ba: mua thêm 4 cục tẩy giá 3 000 đồng. Chỉ cần thêm một bước nhân và cộng vào tổng: 31 000 + 4 × 3 000 = 43 000 đồng. Thuật toán giữ nguyên cấu trúc, chỉ dài thêm một bước."
     },
     "scenario": "Em vào hiệu sách mua vở và bút. Máy tính tiền không đoán mò: nó đọc số lượng, đọc đơn giá, nhân từng món, cộng lại rồi mới in hóa đơn. Đổi thứ tự các bước, kết quả có thể sai hoặc không tính được.",
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A yêu cầu đọc đề, xác định dữ liệu vào/ra và viết các bước xử lí theo đúng thứ tự bằng Python."
      },
      {
       "bang": "D1",
       "why": "Trong Scratch, chương trình cũng là dãy khối lệnh xếp đúng thứ tự từ trên xuống dưới."
      }
     ],
     "title": "Bài toán và bước đi",
     "model": "stepsOrder",
     "status": "sau"
    },
    {
     "code": "1.2",
     "exercises": [
      {
       "hint": "Số chẵn chia hết cho 2: dùng phép chia lấy dư so % 2 == 0.",
       "level": "Dễ",
       "task": "Viết chương trình kiểm tra một số có phải số chẵn hay không và in kết quả."
      },
      {
       "hint": "Chèn điều kiện mới đúng vị trí trong dãy ngưỡng giảm dần.",
       "level": "Trung bình",
       "task": "Viết chương trình xếp loại theo bài mẫu nhưng thêm mức Xuất sắc (≥ 9,5) và Cần cố gắng (< 5). Thử với các điểm 9,7; 9; 7; 5,5; 4."
      },
      {
       "hint": "Thử điểm 9 và lần theo từng điều kiện như bảng trong bài mẫu.",
       "level": "Nâng cao",
       "task": "Một bạn viết điều kiện theo thứ tự ≥ 6,5 trước, ≥ 8 sau. Tìm một điểm làm chương trình của bạn cho kết quả sai và giải thích."
      },
      {
       "hint": "So sánh từng cặp; chia trường hợp theo số nào lớn hơn hoặc bằng các số còn lại.",
       "level": "Chuyên sâu",
       "task": "Viết chương trình nhận ba số và in số lớn nhất mà không dùng hàm max, chỉ dùng điều kiện rẽ nhánh. Chứng minh chương trình đúng với mọi trường hợp, kể cả khi có hai số bằng nhau."
      }
     ],
     "goal": "Dùng điều kiện đúng/sai để chương trình chọn một trong các hướng đi khác nhau, và hiểu thứ tự kiểm tra điều kiện quyết định kết quả.",
     "grades": [
      4,
      5
     ],
     "links": [
      "1.1",
      "1.3",
      "1.6"
     ],
     "misconception": {
      "right": "Nếu kiểm tra điểm ≥ 6,5 trước, học sinh 9 điểm sẽ bị xếp Khá ngay và không bao giờ tới được nhánh Giỏi. Điều kiện chặt hơn (ngưỡng cao hơn) phải kiểm tra trước.",
      "wrong": "Thứ tự các điều kiện không quan trọng, viết điều kiện nào trước cũng ra kết quả như nhau."
     },
     "predict": {
      "answer": 0,
      "explain": "Trong cấu trúc nếu – nếu không thì, chỉ một nhánh được chạy: nhánh đầu tiên có điều kiện đúng. Điểm 9 thỏa điều kiện ≥ 8 nên kết quả là Giỏi.",
      "options": [
       "Giỏi, vì điều kiện đầu tiên đã đúng nên chương trình dừng rẽ nhánh tại đó",
       "Khá, vì 9 cũng lớn hơn 6,5",
       "Cả Giỏi và Khá cùng lúc"
      ],
      "q": "Điểm là 9. Chương trình kiểm tra lần lượt: nếu điểm ≥ 8 thì Giỏi; nếu không, nếu điểm ≥ 6,5 thì Khá; còn lại Đạt. Kết quả là gì?"
     },
     "sample": {
      "formula": "Xếp loại theo khoảng: [8; 10] → Giỏi, [6,5; 8) → Khá, [0; 6,5) → Đạt. Ba khoảng rời nhau và phủ kín thang điểm 0–10 nên mỗi điểm thuộc đúng một loại.",
      "frames": [
       {
        "caption": "Dữ liệu vào duy nhất là điểm số 9.",
        "hi": [
         0
        ],
        "items": [
         "điểm = 9"
        ],
        "label": "Hình A — Điểm vào",
        "type": "chips"
       },
       {
        "caption": "Điều kiện đầu tiên đúng, chương trình đi vào nhánh Giỏi.",
        "hi": [
         1,
         2
        ],
        "items": [
         "9 ≥ 8 ?",
         "ĐÚNG",
         "Giỏi"
        ],
        "label": "Hình B — Hỏi câu thứ nhất",
        "type": "flow"
       },
       {
        "caption": "Đã chọn một nhánh thì các điều kiện phía sau không được kiểm tra nữa.",
        "hi": [
         1
        ],
        "items": [
         "9 ≥ 6,5 ?",
         "không hỏi nữa",
         "Đạt: không tới"
        ],
        "label": "Hình C — Các nhánh còn lại bị bỏ qua",
        "type": "flow"
       },
       {
        "caption": "In xếp loại: Giỏi.",
        "hi": [
         0
        ],
        "items": [
         "Giỏi"
        ],
        "label": "Hình Z — Kết quả",
        "type": "chips"
       }
      ],
      "input": "diem = 9",
      "output": "Giỏi",
      "problem": "Cho điểm số của một học sinh. Xếp loại: điểm ≥ 8 là Giỏi; 6,5 ≤ điểm < 8 là Khá; điểm < 6,5 là Đạt. Với điểm 9, in xếp loại.",
      "proof": "Vì các khoảng không chồng lấp và không để hở, mọi điểm hợp lệ có đúng một xếp loại. Kiểm tra ngưỡng từ cao xuống thấp bảo đảm điểm 9 rơi vào khoảng đầu tiên [8; 10]. Nếu đảo thứ tự, điểm 9 thỏa điều kiện ≥ 6,5 trước nên bị xếp Khá, trái với quy định — vậy thứ tự kiểm tra là một phần của thuật toán.",
      "pseudo": "ĐỌC diem\nNẾU diem ≥ 8 THÌ\n    IN \"Giỏi\"\nNẾU KHÔNG, NẾU diem ≥ 6,5 THÌ\n    IN \"Khá\"\nCÒN LẠI\n    IN \"Đạt\"",
      "python": "diem = 9\nif diem >= 8:\n    print(\"Giỏi\")\nelif diem >= 6.5:\n    print(\"Khá\")\nelse:\n    print(\"Đạt\")",
      "scratch": "Khi bấm cờ xanh → đặt [diem] thành (9) → nếu <(diem) > (7,9)> thì nói (Giỏi) nếu không thì: nếu <(diem) > (6,4)> thì nói (Khá) nếu không thì nói (Đạt). (Scratch không có khối ≥ nên dùng > 7,9 tương đương ≥ 8 với điểm một chữ số thập phân.)",
      "table": {
       "head": [
        "Điểm",
        "9 ≥ 8? (theo từng trường hợp)",
        "Kết quả"
       ],
       "rows": [
        [
         "9",
         "9 ≥ 8 đúng",
         "Giỏi"
        ],
        [
         "7",
         "7 ≥ 8 sai; 7 ≥ 6,5 đúng",
         "Khá"
        ],
        [
         "5",
         "5 ≥ 8 sai; 5 ≥ 6,5 sai",
         "Đạt"
        ],
        [
         "8",
         "8 ≥ 8 đúng (bằng ngưỡng vẫn tính)",
         "Giỏi"
        ],
        [
         "6,5",
         "6,5 ≥ 8 sai; 6,5 ≥ 6,5 đúng",
         "Khá"
        ]
       ]
      },
      "variant": "Thêm mức Xuất sắc cho điểm ≥ 9,5: chèn điều kiện mới lên trước điều kiện ≥ 8. Điểm 9 khi đó không đạt 9,5 nên rơi xuống nhánh Giỏi như cũ."
     },
     "scenario": "Cô giáo xếp loại học tập theo điểm: từ 8 trở lên là Giỏi, từ 6,5 trở lên là Khá, còn lại là Đạt. Máy tính làm đúng như vậy bằng các câu hỏi đúng/sai xếp theo thứ tự từ cao xuống thấp.",
     "tht": [
      {
       "bang": "A",
       "why": "Bài bảng A thường có điều kiện phân loại, so sánh và chọn đáp án theo ngưỡng bằng if/elif/else."
      },
      {
       "bang": "M1",
       "why": "Rẽ nhánh rèn tư duy logic đúng/sai và chia trường hợp, nền của chứng minh theo trường hợp trong toán."
      },
      {
       "bang": "D1",
       "why": "Scratch dùng khối 'nếu ... thì ... nếu không thì' để nhân vật phản ứng khác nhau theo tình huống trong trò chơi."
      }
     ],
     "title": "Điều kiện rẽ nhánh",
     "model": "branch",
     "status": "sau"
    },
    {
     "code": "1.3",
     "exercises": [
      {
       "hint": "Đặt tong = 0, lặp i từ 1 tới 10, mỗi lượt tong = tong + i.",
       "level": "Dễ",
       "task": "Dùng vòng lặp tính tổng 1 + 2 + 3 + ... + 10 và in kết quả."
      },
      {
       "hint": "Đếm số hạng trước: dãy có 8 số, số cuối a = 128 nên đáp án phải là 255.",
       "level": "Trung bình",
       "task": "Tính tổng 1 + 2 + 4 + ... + 128 bằng vòng lặp, rồi kiểm tra lại bằng công thức 2a − 1 với a là số cuối."
      },
      {
       "hint": "Đặt S là tổng cần tìm; xét 3S − S = 2S, các số ở giữa triệt tiêu, còn lại 2187 − 1.",
       "level": "Nâng cao",
       "task": "Không chạy máy, hãy tính 1 + 3 + 9 + 27 + ... + 729 bằng cách nhân tổng với 3 rồi trừ đi, giống cách chứng minh 2S − S trong bài mẫu."
      },
      {
       "hint": "Dùng while tong <= 1000000; mỗi lượt số hạng gấp đôi nên tổng tăng nhanh và chắc chắn vượt ngưỡng sau hữu hạn bước (20 số hạng đầu cho tổng 2^20 − 1 = 1 048 575).",
       "level": "Chuyên sâu",
       "task": "Viết chương trình tính 1 + 2 + 4 + ... tới khi tổng vượt quá 1 000 000, in số hạng cuối và tổng. Giải thích vì sao vòng lặp chắc chắn dừng."
      }
     ],
     "goal": "Dùng vòng lặp để lặp lại một việc nhiều lần với quy luật rõ ràng, biết biến đếm và điều kiện dừng, và khám phá sức mạnh của dãy gấp đôi.",
     "grades": [
      4,
      5
     ],
     "links": [
      "1.1",
      "1.4",
      "1.5"
     ],
     "misconception": {
      "right": "n là số lượng số hạng (ở đây có 10 số: 1, 2, 4, ..., 512) nên S = 2^10 − 1 = 1023. Nếu gọi a là số cuối (a = 512) thì công thức viết theo a là S = 2a − 1 = 2 × 512 − 1 = 1023. Hai công thức cho cùng kết quả vì a = 2^(n−1).",
      "wrong": "Trong công thức S = 2^n − 1, n là số cuối cùng của dãy (512)."
     },
     "predict": {
      "answer": 1,
      "explain": "Tổng thiếu đúng 1 nữa là tròn 1024 (khối gấp đôi tiếp theo), nên S = 1024 − 1 = 1023.",
      "options": [
       "1024",
       "1023",
       "1536"
      ],
      "q": "Tổng S = 1 + 2 + 4 + 8 + ... + 512 bằng bao nhiêu?"
     },
     "sample": {
      "formula": "S = 1 + 2 + 4 + ... + 512 = 1023. Hai cách viết: theo số cuối a = 512 thì S = 2a − 1 = 2 × 512 − 1 = 1023; theo số lượng số hạng n = 10 thì S = 2^n − 1 = 2^10 − 1 = 1024 − 1 = 1023.",
      "frames": [
       {
        "caption": "Mười khối, khối sau gấp đôi khối trước; khối lớn nhất là 512.",
        "hi": [
         9
        ],
        "items": [
         1,
         2,
         4,
         8,
         16,
         32,
         64,
         128,
         256,
         512
        ],
        "label": "Hình A — Các khối gấp đôi",
        "type": "blocks"
       },
       {
        "caption": "Cộng dồn từng khối: tổng luôn kém khối tiếp theo đúng 1 (3 kém 4, 7 kém 8, 15 kém 16, 31 kém 32).",
        "hi": [
         3
        ],
        "items": [
         "1+2=3",
         "3+4=7",
         "7+8=15",
         "15+16=31"
        ],
        "label": "Hình B — Xếp chồng lấp đầy dần",
        "type": "blocks"
       },
       {
        "caption": "Sau khi cộng tới 256, tổng là 511; cộng thêm 512 được 1023 — vẫn thiếu 1 để thành 1024.",
        "hi": [
         2
        ],
        "items": [
         511,
         512,
         "còn thiếu 1"
        ],
        "label": "Hình C — Gần đầy khối 1024",
        "type": "blocks"
       },
       {
        "caption": "Toàn bộ tổng 1023 cộng thêm đúng 1 sẽ lấp đầy khối 1024, tức gấp đôi khối cuối 512.",
        "hi": [
         0,
         1
        ],
        "items": [
         1023,
         1,
         1024
        ],
        "label": "Hình Z — Thiếu 1 thành 1024",
        "type": "blocks"
       }
      ],
      "input": "Dãy 10 số: 1, 2, 4, 8, 16, 32, 64, 128, 256, 512",
      "output": "1023",
      "problem": "Tính tổng S = 1 + 2 + 4 + 8 + 16 + 32 + 64 + 128 + 256 + 512, trong đó mỗi số gấp đôi số đứng trước.",
      "proof": "Nhân đôi tổng: 2S = 2 + 4 + 8 + ... + 512 + 1024. Lấy 2S trừ S, các số ở giữa (2, 4, ..., 512) xuất hiện ở cả hai dòng nên triệt tiêu hết, chỉ còn lại 2S − S = 1024 − 1, tức S = 1023. Cách nhìn khối lấp đầy cho cùng kết luận: tổng luôn thiếu 1 để bằng khối gấp đôi tiếp theo.",
      "pseudo": "S ← 0\nso ← 1\nLẶP 10 LẦN:\n    S ← S + so\n    so ← so × 2\nIN S",
      "python": "S = 0\nso = 1\nfor i in range(10):\n    S = S + so\n    so = so * 2\nprint(S)",
      "scratch": "Khi bấm cờ xanh → đặt [S] thành (0) → đặt [so] thành (1) → lặp lại (10) lần: đặt [S] thành ((S) + (so)); đặt [so] thành ((so) * (2)) → hết lặp → nói (S) trong 2 giây.",
      "table": {
       "head": [
        "Lượt lặp",
        "Số cộng thêm",
        "Tổng S sau lượt"
       ],
       "rows": [
        [
         "1",
         "1",
         "1"
        ],
        [
         "2",
         "2",
         "3"
        ],
        [
         "3",
         "4",
         "7"
        ],
        [
         "4",
         "8",
         "15"
        ],
        [
         "5",
         "16",
         "31"
        ],
        [
         "6",
         "32",
         "63"
        ],
        [
         "7",
         "64",
         "127"
        ],
        [
         "8",
         "128",
         "255"
        ],
        [
         "9",
         "256",
         "511"
        ],
        [
         "10",
         "512",
         "1023"
        ]
       ]
      },
      "variant": "Kéo dài dãy thêm một số nữa: S' = 1 + 2 + ... + 512 + 1024 = 2 × 1024 − 1 = 2047, cũng bằng 2^11 − 1 vì lúc này có 11 số hạng. Chỉ cần đổi số lần lặp từ 10 thành 11."
     },
     "scenario": "Ngày đầu em để dành 1 nghìn đồng, mỗi ngày sau gấp đôi ngày trước: 1, 2, 4, 8, ... Chỉ sau 10 ngày, số tiền để dành đã hơn một triệu đồng. Vòng lặp giúp máy cộng dồn từng ngày mà không cần viết 10 phép cộng riêng lẻ.",
     "tht": [
      {
       "bang": "A",
       "why": "Vòng lặp for/while cộng dồn và nhân dồn là dạng bài cốt lõi của bảng A."
      },
      {
       "bang": "M1",
       "why": "Chứng minh 2S − S và phân biệt 2a − 1 với 2^n − 1 là tư duy toán – logic và chứng minh của bảng M1."
      },
      {
       "bang": "D1",
       "why": "Khối 'lặp lại' trong Scratch giúp nhân vật di chuyển, vẽ hình và đếm điểm trong trò chơi."
      }
     ],
     "title": "Vòng lặp",
     "model": "loopGeo",
     "status": "sau"
    },
    {
     "code": "1.4",
     "exercises": [
      {
       "hint": "Mỗi lệnh dùng giá trị hiện tại của x: 5 → 6 → 12.",
       "level": "Dễ",
       "task": "Cho x = 5. Chạy lần lượt x = x + 1 rồi x = x * 2. x cuối cùng bằng bao nhiêu? Viết chương trình kiểm tra."
      },
      {
       "hint": "Áp dụng đúng ba bước của bài mẫu.",
       "level": "Trung bình",
       "task": "Hoán đổi giá trị của hai biến p = 12 và q = 20 bằng biến tạm, in kết quả trước và sau khi hoán đổi."
      },
      {
       "hint": "Dùng chính a = 7, b = 3 và bảng theo dõi từng lệnh.",
       "level": "Nâng cao",
       "task": "Một bạn hoán đổi bằng hai lệnh a = b; b = a và khẳng định đúng. Đưa ra một ví dụ số chứng tỏ bạn sai, và giải thích giá trị nào bị mất ở lệnh nào."
      },
      {
       "hint": "Cất a vào tam trước, rồi chép ngược chiều vòng: a nhận c, c nhận b, b nhận tam.",
       "level": "Chuyên sâu",
       "task": "Hoán đổi vòng tròn ba biến a = 1, b = 2, c = 3 thành a = 3, b = 1, c = 2 chỉ với một biến tạm. Viết chương trình và bảng theo dõi từng lệnh để chứng minh đúng."
      }
     ],
     "goal": "Hiểu biến là ô nhớ có tên chứa một giá trị tại một thời điểm; gán giá trị mới sẽ ghi đè giá trị cũ, nên cần biến tạm khi muốn giữ lại giá trị sắp bị ghi đè.",
     "grades": [
      4,
      5
     ],
     "links": [
      "1.1",
      "1.3",
      "1.6"
     ],
     "misconception": {
      "right": "Trong chương trình, a = b là lệnh gán: lấy giá trị hiện tại của b chép vào ô nhớ a, xóa giá trị cũ của a. Muốn hoán đổi phải cất giá trị cũ vào biến tạm trước khi ghi đè.",
      "wrong": "Dấu = trong chương trình nghĩa là hai vế bằng nhau như trong toán, nên a = b và b = a là hoán đổi."
     },
     "predict": {
      "answer": 1,
      "explain": "Lệnh a = b ghi đè a thành 3, giá trị 7 biến mất. Sau đó b = a lấy giá trị mới của a là 3 nên cả hai đều bằng 3.",
      "options": [
       "a = 3, b = 7 (đã hoán đổi)",
       "a = 3, b = 3 (giá trị 7 bị mất)",
       "a = 7, b = 7"
      ],
      "q": "a = 7, b = 3. Chạy hai lệnh a = b rồi b = a. Cuối cùng a và b bằng bao nhiêu?"
     },
     "sample": {
      "formula": "Hoán đổi ba bước: tam = a; a = b; b = tam. Sau ba bước, a chứa giá trị cũ của b và b chứa giá trị cũ của a; tổng a + b không đổi (7 + 3 = 3 + 7 = 10).",
      "frames": [
       {
        "caption": "Ô a chứa 7, ô b chứa 3, ô tạm đang trống.",
        "hi": [
         0,
         1
        ],
        "items": [
         "a = 7",
         "b = 3",
         "tam = trống"
        ],
        "label": "Hình A — Hai ô nhớ ban đầu",
        "type": "chips"
       },
       {
        "caption": "tam = a: chép 7 sang ô tạm để giữ lại trước khi a bị ghi đè.",
        "hi": [
         2
        ],
        "items": [
         "a = 7",
         "b = 3",
         "tam = 7"
        ],
        "label": "Hình B — Cất a vào ô tạm",
        "type": "chips"
       },
       {
        "caption": "a = b: a nhận 3. Giá trị 7 vẫn an toàn trong ô tạm.",
        "hi": [
         0
        ],
        "items": [
         "a = 3",
         "b = 3",
         "tam = 7"
        ],
        "label": "Hình C — Chép b sang a",
        "type": "chips"
       },
       {
        "caption": "b = tam: b nhận 7. Hoán đổi hoàn tất: a = 3, b = 7.",
        "hi": [
         0,
         1
        ],
        "items": [
         "a = 3",
         "b = 7",
         "tam = 7"
        ],
        "label": "Hình Z — Trả giá trị tạm về b",
        "type": "chips"
       }
      ],
      "input": "a = 7, b = 3",
      "output": "a = 3, b = 7",
      "problem": "Cho a = 7 và b = 3. Hoán đổi giá trị của a và b bằng một biến tạm, rồi in a và b.",
      "proof": "Lần theo từng lệnh: ban đầu (a, b) = (7, 3). Sau tam = a, tam = 7. Sau a = b, a = 3 trong khi 7 vẫn còn ở tam. Sau b = tam, b = 7. Không giá trị nào bị mất vì mỗi giá trị đều được chép đi trước khi ô chứa nó bị ghi đè — đó là lí do biến tạm là bắt buộc.",
      "pseudo": "a ← 7\nb ← 3\ntam ← a\na ← b\nb ← tam\nIN a, b",
      "python": "a = 7\nb = 3\ntam = a\na = b\nb = tam\nprint(f\"a = {a}, b = {b}\")",
      "scratch": "Khi bấm cờ xanh → đặt [a] thành (7) → đặt [b] thành (3) → đặt [tam] thành (a) → đặt [a] thành (b) → đặt [b] thành (tam) → nói (kết hợp (kết hợp (a = ) (a)) (kết hợp (, b = ) (b))) trong 2 giây.",
      "table": {
       "head": [
        "Lệnh vừa chạy",
        "a",
        "b",
        "tam"
       ],
       "rows": [
        [
         "(ban đầu)",
         "7",
         "3",
         "trống"
        ],
        [
         "tam = a",
         "7",
         "3",
         "7"
        ],
        [
         "a = b",
         "3",
         "3",
         "7"
        ],
        [
         "b = tam",
         "3",
         "7",
         "7"
        ]
       ]
      },
      "variant": "Hoán đổi ba biến vòng tròn a → b → c → a vẫn chỉ cần một biến tạm: tam = a; a = c; c = b; b = tam. Thứ tự chép phải đi ngược chiều vòng để không ghi đè giá trị chưa kịp cất."
     },
     "scenario": "Hai cốc nước cam và nước chanh muốn đổi chỗ cho nhau mà không trộn lẫn: cần một cốc trống thứ ba làm chỗ chứa tạm. Biến trong máy tính cũng vậy — muốn hoán đổi hai giá trị phải nhờ một biến tạm.",
     "tht": [
      {
       "bang": "A",
       "why": "Theo dõi giá trị biến qua từng lệnh gán là kĩ năng đọc chương trình và tìm lỗi cơ bản của bảng A."
      },
      {
       "bang": "D1",
       "why": "Scratch dùng biến để lưu điểm, mạng sống và thời gian; hoán đổi cần biến tạm cũng xuất hiện khi đổi vai nhân vật."
      }
     ],
     "title": "Biến và bộ nhớ tạm",
     "model": "swapVar",
     "status": "sau"
    },
    {
     "code": "1.5",
     "exercises": [
      {
       "hint": "Chu vi = (dai + rong) × 2, kết quả phải là 16.",
       "level": "Dễ",
       "task": "Viết hàm chu_vi(dai, rong) trả về chu vi hình chữ nhật và gọi hàm với dài 5, rộng 3."
      },
      {
       "hint": "Đặt tong = 0, mỗi lượt cộng dien_tich(dai, rong) vào tong (nút 1.3).",
       "level": "Trung bình",
       "task": "Dùng hàm dien_tich trong bài mẫu tính tổng diện tích ba tấm bìa 5 × 3, 4 × 6 và 2 × 7 bằng vòng lặp qua danh sách các tấm."
      },
      {
       "hint": "Đưa cấu trúc if/elif/else vào trong hàm và dùng return thay cho print.",
       "level": "Nâng cao",
       "task": "Viết hàm xep_loai(diem) trả về xếp loại Giỏi/Khá/Đạt như nút 1.2, rồi gọi hàm cho các điểm 9; 7; 5 và in kết quả."
      },
      {
       "hint": "Trong hàm đặt vòng lặp cộng dồn; chứng minh dùng cách 2S − S đã học.",
       "level": "Chuyên sâu",
       "task": "Viết hàm tong_gap_doi(n) trả về tổng 1 + 2 + 4 + ... gồm n số hạng (nút 1.3). Kiểm tra tong_gap_doi(10) = 1023 và giải thích vì sao kết quả luôn bằng 2^n − 1."
      }
     ],
     "goal": "Đóng gói một việc lặp lại thành hàm có tên, có dữ liệu vào (tham số) và kết quả trả về, để dùng lại nhiều lần mà chỉ viết một lần.",
     "grades": [
      5
     ],
     "links": [
      "1.1",
      "1.3",
      "1.6"
     ],
     "misconception": {
      "right": "Định nghĩa hàm chỉ là dạy máy cách làm; hàm chỉ chạy khi được gọi. Tham số là chỗ trống nhận giá trị mới ở mỗi lần gọi.",
      "wrong": "Hàm chỉ chạy một lần khi định nghĩa, và tham số là giá trị cố định viết sẵn trong hàm."
     },
     "predict": {
      "answer": 0,
      "explain": "Mỗi lần gọi, tham số nhận giá trị mới: 5 × 3 = 15 và 4 × 6 = 24. Cùng một hàm, dữ liệu vào khác nhau cho kết quả khác nhau.",
      "options": [
       "15 và 24",
       "8 và 10",
       "15 và 15"
      ],
      "q": "Hàm dien_tich(dai, rong) trả về dai × rong. Gọi dien_tich(5, 3) và dien_tich(4, 6) cho kết quả nào?"
     },
     "sample": {
      "formula": "dien_tich(dai, rong) = dai × rong. Tổng = dien_tich(5, 3) + dien_tich(4, 6) = 15 + 24 = 39 (đơn vị diện tích).",
      "frames": [
       {
        "caption": "Định nghĩa hàm một lần: nhận dài và rộng, trả về tích của chúng.",
        "hi": [
         0
        ],
        "items": [
         "dien_tich(dai, rong)",
         "trả về dai × rong"
        ],
        "label": "Hình A — Dạy máy việc nhỏ",
        "type": "flow"
       },
       {
        "caption": "dien_tich(5, 3) = 5 × 3 = 15.",
        "hi": [
         0
        ],
        "items": [
         15,
         0
        ],
        "label": "Hình B — Gọi lần thứ nhất",
        "type": "bars"
       },
       {
        "caption": "dien_tich(4, 6) = 4 × 6 = 24. Cùng hàm, số mới.",
        "hi": [
         1
        ],
        "items": [
         15,
         24
        ],
        "label": "Hình C — Gọi lần thứ hai",
        "type": "bars"
       },
       {
        "caption": "Tổng diện tích = 15 + 24 = 39.",
        "hi": [
         2
        ],
        "items": [
         15,
         24,
         39
        ],
        "label": "Hình Z — Cộng tổng",
        "type": "bars"
       }
      ],
      "input": "Tấm 1: dài 5, rộng 3. Tấm 2: dài 4, rộng 6.",
      "output": "39",
      "problem": "Viết hàm tính diện tích hình chữ nhật. Dùng hàm tính diện tích tấm bìa 5 × 3 và tấm bìa 4 × 6, rồi in tổng diện tích hai tấm.",
      "proof": "Diện tích hình chữ nhật bằng số ô vuông đơn vị xếp vừa trong hình: 5 cột × 3 hàng = 15 ô; 4 cột × 6 hàng = 24 ô. Hàm chỉ đóng gói đúng phép nhân đó, nên mỗi lần gọi cho kết quả bằng diện tích thật. Viết một lần, gọi hai lần: nếu công thức cần sửa, chỉ sửa một chỗ trong hàm.",
      "pseudo": "HÀM dien_tich(dai, rong):\n    TRẢ VỀ dai × rong\ntong ← dien_tich(5, 3) + dien_tich(4, 6)\nIN tong",
      "python": "def dien_tich(dai, rong):\n    return dai * rong\n\ntong = dien_tich(5, 3) + dien_tich(4, 6)\nprint(tong)",
      "scratch": "Tạo khối lệnh mới tên [dien_tich] với hai đầu vào số (dai) và (rong): bên trong đặt [ket_qua] thành ((dai) * (rong)). Chương trình chính: khi bấm cờ xanh → gọi khối dien_tich với (5) và (3), đặt [s1] thành (ket_qua) → gọi khối dien_tich với (4) và (6), đặt [s2] thành (ket_qua) → nói ((s1) + (s2)) trong 2 giây. (Scratch không trả về giá trị trực tiếp nên dùng biến ket_qua để nhận kết quả.)",
      "table": {
       "head": [
        "Lần gọi",
        "dai",
        "rong",
        "Kết quả trả về"
       ],
       "rows": [
        [
         "dien_tich(5, 3)",
         "5",
         "3",
         "15"
        ],
        [
         "dien_tich(4, 6)",
         "4",
         "6",
         "24"
        ],
        [
         "Tổng",
         "—",
         "—",
         "39"
        ]
       ]
      },
      "variant": "Thêm tấm bìa thứ ba 2 × 7: tong = dien_tich(5, 3) + dien_tich(4, 6) + dien_tich(2, 7) = 39 + 14 = 53. Không cần viết lại công thức, chỉ gọi hàm thêm một lần."
     },
     "scenario": "Cô giáo cần tính diện tích nhiều tấm bìa hình chữ nhật khác nhau. Thay vì viết lại phép nhân dài × rộng cho từng tấm, em dạy máy một việc nhỏ tên là dien_tich rồi gọi nó mỗi khi cần.",
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A dùng hàm để tách bài toán lớn thành việc nhỏ, tránh lặp code và dễ kiểm tra từng phần."
      },
      {
       "bang": "D1",
       "why": "Scratch có khối 'tạo khối lệnh của riêng em' — chính là hàm — để nhân vật thực hiện một hành động dùng lại nhiều lần."
      }
     ],
     "title": "Hàm: việc nhỏ dùng lại",
     "model": "funcReuse",
     "status": "sau"
    },
    {
     "code": "1.6",
     "exercises": [
      {
       "hint": "Hình vuông có 4 cạnh bằng nhau: 5 × 4 = 20.",
       "level": "Dễ",
       "task": "Chương trình tính chu vi hình vuông cạnh 5 bằng lệnh chu_vi = 5 * 3. Kết quả sai ở đâu? Sửa lại và in kết quả đúng."
      },
      {
       "hint": "Thử đúng điểm 8 như bảng ở nút 1.2; điều kiện đúng là diem >= 8.",
       "level": "Trung bình",
       "task": "Chương trình xếp loại dùng điều kiện diem > 8 cho mức Giỏi nên học sinh 8 điểm bị xếp Khá. Tìm lỗi bằng một trường hợp biên và sửa lại."
      },
      {
       "hint": "range(10) cho các số 0 tới 9; muốn tới 10 phải dùng range(1, 11).",
       "level": "Nâng cao",
       "task": "Chương trình cộng 1 + 2 + ... + 10 dùng vòng lặp range(10) nên chỉ cộng tới 9 và ra 45. Lần theo từng lượt lặp, chỉ ra lượt bị thiếu và sửa thành kết quả đúng 55."
      },
      {
       "hint": "trung_binh = sum(danh_sach) / len(danh_sach); kết quả phải nằm giữa điểm nhỏ nhất và lớn nhất.",
       "level": "Chuyên sâu",
       "task": "Viết chương trình tính trung bình của một danh sách điểm bất kì, tự đếm số lượng điểm bằng len để không bao giờ chia sai số lượng. Thử với [6, 9, 12] và [8, 8, 8, 8], kiểm tra tính hợp lí của từng kết quả."
      }
     ],
     "goal": "Tìm lỗi bằng cách chạy thử từng bước với số liệu cụ thể, so sánh giá trị thật với giá trị mong đợi, và kiểm tra tính hợp lí của kết quả.",
     "grades": [
      4,
      5
     ],
     "links": [
      "1.1",
      "1.2",
      "1.4"
     ],
     "misconception": {
      "right": "Máy chỉ báo lỗi cú pháp; lỗi logic (sai công thức, sai điều kiện) vẫn chạy êm mà cho kết quả sai. Chỉ kiểm tra bằng số liệu mẫu và tính hợp lí mới phát hiện được.",
      "wrong": "Chương trình chạy không báo lỗi nghĩa là chương trình đúng."
     },
     "predict": {
      "answer": 1,
      "explain": "Trung bình của các số luôn nằm giữa số nhỏ nhất và số lớn nhất. 13,5 > 12 nên chắc chắn có lỗi — ở đây là chia cho 2 thay vì chia cho 3 (số lượng điểm).",
      "options": [
       "Vì 13,5 là số thập phân",
       "Vì điểm trung bình không thể lớn hơn điểm cao nhất là 12",
       "Vì tổng 27 là số lẻ"
      ],
      "q": "Ba điểm là 6, 9, 12. Chương trình tính (6 + 9 + 12) / 2 = 13,5. Vì sao chắc chắn kết quả này sai?"
     },
     "sample": {
      "formula": "Điểm trung bình = (diem1 + diem2 + diem3) / 3 = (6 + 9 + 12) / 3 = 27 / 3 = 9. Số chia phải bằng số lượng điểm, ở đây là 3 chứ không phải 2.",
      "frames": [
       {
        "caption": "Ba điểm: 6, 9 và 12. Trung bình phải nằm giữa 6 và 12.",
        "hi": [
         0,
         1,
         2
        ],
        "items": [
         6,
         9,
         12
        ],
        "label": "Hình A — Ba điểm vào",
        "type": "bars"
       },
       {
        "caption": "Bước cộng đúng: tong = 6 + 9 + 12 = 27.",
        "hi": [
         3
        ],
        "items": [
         6,
         9,
         12,
         27
        ],
        "label": "Hình B — Cộng tổng",
        "type": "bars"
       },
       {
        "caption": "Chia cho 2 cho kết quả lớn hơn điểm cao nhất — lỗi nằm ở số chia.",
        "hi": [
         1,
         2
        ],
        "items": [
         "27 / 2 = 13,5",
         "13,5 > 12: vô lí!",
         "chia cho 2 là sai"
        ],
        "label": "Hình C — Chỗ sai lộ diện",
        "type": "flow"
       },
       {
        "caption": "Sửa thành 27 / 3 = 9. Kết quả 9 nằm giữa 6 và 12, hợp lí.",
        "hi": [
         3
        ],
        "items": [
         6,
         9,
         12,
         9
        ],
        "label": "Hình Z — Sửa và kiểm tra lại",
        "type": "bars"
       }
      ],
      "input": "diem1 = 6, diem2 = 9, diem3 = 12",
      "output": "9.0",
      "problem": "Chương trình tính điểm trung bình của ba điểm 6, 9, 12 nhưng chia tổng cho 2 nên ra 13,5. Tìm lỗi, sửa lại và in điểm trung bình đúng.",
      "proof": "Trung bình cộng của các số luôn nằm giữa số nhỏ nhất và số lớn nhất: nếu mọi điểm đều ≤ 12 thì tổng ≤ 36, chia cho 3 được ≤ 12; tương tự trung bình ≥ 6. Kết quả 13,5 vi phạm giới hạn trên nên chắc chắn sai. Sau khi sửa, 9 thỏa 6 ≤ 9 ≤ 12 và kiểm tra ngược 9 × 3 = 27 đúng bằng tổng.",
      "pseudo": "ĐỌC diem1, diem2, diem3\ntong ← diem1 + diem2 + diem3\ntrung_binh ← tong / 3\nIN trung_binh",
      "python": "diem1 = 6\ndiem2 = 9\ndiem3 = 12\ntong = diem1 + diem2 + diem3\ntrung_binh = tong / 3\nprint(trung_binh)",
      "scratch": "Khi bấm cờ xanh → đặt [diem1] thành (6) → đặt [diem2] thành (9) → đặt [diem3] thành (12) → đặt [tong] thành (((diem1) + (diem2)) + (diem3)) → đặt [trung_binh] thành ((tong) / (3)) → nói (trung_binh) trong 2 giây. (Bản lỗi chia cho 2; sửa số chia thành 3.)",
      "table": {
       "head": [
        "Bước",
        "Lệnh",
        "Giá trị",
        "Nhận xét"
       ],
       "rows": [
        [
         "1",
         "tong = 6 + 9 + 12",
         "27",
         "Đúng"
        ],
        [
         "2",
         "trung_binh = tong / 2",
         "13,5",
         "Sai: lớn hơn điểm cao nhất 12"
        ],
        [
         "3",
         "Sửa: trung_binh = tong / 3",
         "9,0",
         "Đúng: nằm giữa 6 và 12"
        ],
        [
         "4",
         "Kiểm tra ngược: 9 × 3",
         "27",
         "Khớp với tổng"
        ]
       ]
      },
      "variant": "Với bốn điểm 6, 9, 12, 9: tổng = 36, trung bình = 36 / 4 = 9. Số chia luôn bằng số lượng điểm — đây chính là chỗ dễ sai khi thêm hoặc bớt dữ liệu."
     },
     "scenario": "Chương trình tính điểm trung bình cho ra 13,5 trong khi thang điểm chỉ tới 10. Kết quả vô lí là dấu hiệu có lỗi. Gỡ lỗi không phải đoán mò: em lần theo từng lệnh, ghi lại giá trị sau mỗi bước để tìm đúng chỗ sai.",
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A chấm bằng nhiều bộ dữ liệu thử; biết tự kiểm tra và gỡ lỗi từng bước quyết định bài đúng hay sai."
      },
      {
       "bang": "M1",
       "why": "Kiểm tra tính hợp lí (trung bình nằm giữa min và max) là tư duy toán để phát hiện đáp án vô lí."
      },
      {
       "bang": "D1",
       "why": "Khi nhân vật Scratch hành động lạ, cách sửa là chạy từng khối lệnh và quan sát biến thay đổi sau mỗi khối."
      }
     ],
     "title": "Gỡ lỗi từng bước",
     "model": "debugStep",
     "status": "sau"
    }
   ]
  },
  {
   "id": 2,
   "name": "Sắp xếp",
   "tag": "Đưa mọi thứ vào đúng chỗ",
   "color": "#e11d48",
   "desc": "Nổi bọt, chọn, chèn, trộn, chia trục và đua sắp xếp: nhìn thấy chi phí của từng cách sắp xếp lớn lên theo dữ liệu.",
   "status": "sau",
   "nodes": [
    {
     "code": "2.1",
     "title": "Nổi bọt — phần tử lớn nhất nổi lên cuối",
     "grades": [
      3,
      4,
      5
     ],
     "goal": "Hiểu cách so sánh hai phần tử kề nhau và đổi chỗ khi sai thứ tự; sau mỗi lượt, phần tử lớn nhất còn lại chắc chắn nằm ở cuối đoạn chưa sắp xếp.",
     "scenario": "Tám bạn cầm thẻ số 5, 2, 8, 1, 7, 3, 6, 4 đứng thành hàng. Chỉ được đổi chỗ hai bạn đứng cạnh nhau khi bạn bên trái cầm số lớn hơn bạn bên phải. Làm sao để cả hàng tăng dần mà không ai phải nhảy cóc?",
     "predict": {
      "q": "Sau lượt quét đầu tiên từ trái sang phải, số nào chắc chắn đã ở đúng vị trí cuối cùng?",
      "options": [
       "Số 1, vì nó nhỏ nhất nên chạy về đầu",
       "Số 8, vì mỗi lần so sánh nó đều thắng và dịch phải một bước",
       "Số 5, vì nó đứng đầu hàng"
      ],
      "answer": 1,
      "explain": "8 lớn hơn mọi số kề nó, nên mỗi lần được so sánh nó lại đổi chỗ sang phải một bước và không bao giờ bị đẩy ngược lại. Sau một lượt quét, 8 nằm ở cuối. Số 1 chỉ dịch trái tối đa một bước trong một lượt."
     },
     "misconception": {
      "wrong": "Số nhỏ nhất sẽ về đầu hàng ngay sau lượt đầu tiên.",
      "right": "Trong một lượt quét trái→phải, một số nhỏ chỉ dịch trái được một vị trí (vì sau khi đổi chỗ, lượt quét đã đi qua nó), trong khi số lớn nhất dịch phải liên tục tới cuối. Muốn 1 từ vị trí thứ tư về đầu cần ba lượt."
     },
     "links": [
      "2.2",
      "2.3",
      "2.6"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Hai vòng lặp lồng nhau và phép đổi chỗ là bài luyện tư duy/code Python điển hình: đếm số lần so sánh bằng công thức tổng 7+6+...+1."
      },
      {
       "bang": "D1",
       "why": "Dựng hoạt cảnh cột số đổi chỗ trong Scratch rất trực quan: nhân vật/cột kề nhau hoán đổi vị trí khi sai thứ tự."
      }
     ],
     "sample": {
      "problem": "Sắp xếp tăng dần dãy [5, 2, 8, 1, 7, 3, 6, 4] bằng thuật toán nổi bọt: quét trái sang phải, hai số kề nhau sai thứ tự (trái > phải) thì đổi chỗ; lặp lại trên đoạn chưa chốt ở cuối.",
      "input": "[5, 2, 8, 1, 7, 3, 6, 4]",
      "output": "[1, 2, 3, 4, 5, 6, 7, 8] — 28 lần so sánh, 14 lần đổi chỗ",
      "frames": [
       {
        "label": "Hình A — Dãy ban đầu",
        "type": "bars",
        "items": [
         5,
         2,
         8,
         1,
         7,
         3,
         6,
         4
        ],
        "hi": [
         0,
         1
        ],
        "caption": "So sánh cặp đầu tiên 5 và 2: 5 > 2 nên đổi chỗ. Cột cao dần bị đẩy sang phải."
       },
       {
        "label": "Hình B — Sau lượt 1",
        "type": "bars",
        "items": [
         2,
         5,
         1,
         7,
         3,
         6,
         4,
         8
        ],
        "hi": [
         7
        ],
        "caption": "Hết lượt 1 (7 so sánh, 6 đổi chỗ): số 8 đã nổi tới cuối và được chốt, không cần xét nữa."
       },
       {
        "label": "Hình C — Sau lượt 3",
        "type": "bars",
        "items": [
         1,
         2,
         3,
         5,
         4,
         6,
         7,
         8
        ],
        "hi": [
         3,
         4
        ],
        "caption": "Sau 3 lượt, ba số lớn nhất 6, 7, 8 đã chốt ở cuối; chỉ còn cặp 5–4 sai thứ tự ở giữa."
       },
       {
        "label": "Hình Z — Đã sắp xếp",
        "type": "bars",
        "items": [
         1,
         2,
         3,
         4,
         5,
         6,
         7,
         8
        ],
        "hi": [
         0,
         1,
         2,
         3,
         4,
         5,
         6,
         7
        ],
        "caption": "Dãy tăng dần hoàn chỉnh. Các lượt 5, 6, 7 không đổi chỗ lần nào nhưng thuật toán gốc vẫn so sánh để kiểm tra."
       }
      ],
      "formula": "Số so sánh = 7+6+5+4+3+2+1 = n(n−1)/2 = 28 với n = 8, vì lượt thứ i chỉ còn n−i phần tử chưa chốt nên có n−i−1 cặp kề. Độ phức tạp O(n²): gấp đôi số phần tử thì số so sánh tăng gần gấp bốn.",
      "proof": "Bất biến: sau lượt i, i phần tử lớn nhất đã nằm đúng thứ tự ở cuối dãy. Đúng ở lượt 1 vì phần tử lớn nhất thắng mọi cặp kề và trôi tới cuối; giả sử đúng sau lượt i, lượt i+1 đưa phần tử lớn nhất của đoạn còn lại tới ngay trước đoạn đã chốt. Sau n−1 lượt, toàn dãy tăng dần.",
      "table": {
       "head": [
        "Lượt",
        "So sánh",
        "Đổi chỗ",
        "Dãy sau lượt"
       ],
       "rows": [
        [
         "1",
         "7",
         "6",
         "[2, 5, 1, 7, 3, 6, 4, 8]"
        ],
        [
         "2",
         "6",
         "4",
         "[2, 1, 5, 3, 6, 4, 7, 8]"
        ],
        [
         "3",
         "5",
         "3",
         "[1, 2, 3, 5, 4, 6, 7, 8]"
        ],
        [
         "4",
         "4",
         "1",
         "[1, 2, 3, 4, 5, 6, 7, 8]"
        ],
        [
         "5–7",
         "3+2+1",
         "0",
         "Không đổi (đã có thứ tự)"
        ],
        [
         "Tổng",
         "28",
         "14",
         "[1, 2, 3, 4, 5, 6, 7, 8]"
        ]
       ]
      },
      "pseudo": "1. Lặp i từ 0 đến n−2:\n2.   Lặp j từ 0 đến n−2−i:\n3.     Nếu a[j] > a[j+1] thì đổi chỗ a[j] và a[j+1].\n4. Sau mỗi lượt i, phần tử cuối đoạn chưa chốt đã đúng chỗ.",
      "scratch": "Khi bấm cờ xanh: tạo danh sách «day» chứa 5, 2, 8, 1, 7, 3, 6, 4; biến i = 1. Lặp lại (độ dài day − 1) lần: đặt j = 1; lặp lại (độ dài day − i) lần: nếu mục j của day > mục (j+1) của day thì dùng biến tạm để thay thế mục j bằng mục (j+1), rồi thay thế mục (j+1) bằng biến tạm; tăng j thêm 1. Tăng i thêm 1. (Danh sách Scratch đếm từ 1, khác Python đếm từ 0.)",
      "python": "a = [5, 2, 8, 1, 7, 3, 6, 4]\nso_sanh = 0\ndoi_cho = 0\nn = len(a)\nfor i in range(n - 1):\n    for j in range(n - 1 - i):\n        so_sanh += 1\n        if a[j] > a[j + 1]:\n            a[j], a[j + 1] = a[j + 1], a[j]\n            doi_cho += 1\nprint(a)\nprint(\"So sanh:\", so_sanh, \"| Doi cho:\", doi_cho)",
      "variant": "Bản cải tiến gắn cờ «đã đổi chỗ»: một lượt không đổi chỗ lần nào thì dừng ngay. Với dãy mẫu, dãy đã có thứ tự sau lượt 4, lượt 5 kiểm tra (3 so sánh, 0 đổi chỗ) rồi dừng: chỉ 7+6+5+4+3 = 25 so sánh thay vì 28. Với dãy đã sắp xếp sẵn, bản cải tiến chỉ tốn n−1 = 7 so sánh."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Chạy tay nổi bọt trên [3, 1, 2]: viết dãy sau mỗi lượt và đếm số đổi chỗ.",
       "hint": "Lượt 1: 3>1 đổi, 3>2 đổi → [1, 2, 3]; lượt 2 kiểm tra cặp 1–2."
      },
      {
       "level": "Trung bình",
       "task": "Dãy 10 phần tử chạy nổi bọt gốc (không cờ dừng sớm) cần bao nhiêu lần so sánh? Vì sao không phụ thuộc dãy cụ thể?",
       "hint": "9+8+...+1 = 45; vòng lặp chạy đủ mọi cặp kề bất kể giá trị."
      },
      {
       "level": "Nâng cao",
       "task": "Tìm dãy 8 số khiến nổi bọt đổi chỗ nhiều nhất có thể và tính số đổi chỗ đó.",
       "hint": "Dãy giảm dần [8,7,6,5,4,3,2,1]: mọi so sánh đều đổi chỗ, 28 lần — bằng số cặp nghịch thế."
      },
      {
       "level": "Chuyên sâu",
       "task": "Chứng minh số lần đổi chỗ của nổi bọt luôn bằng số cặp nghịch thế của dãy ban đầu, và suy ra đổi chỗ không bao giờ vượt quá n(n−1)/2.",
       "hint": "Mỗi lần đổi hai phần tử kề sai thứ tự làm giảm đúng 1 nghịch thế; dãy có thứ tự có 0 nghịch thế."
      }
     ],
     "model": "bubble",
     "status": "sau"
    },
    {
     "code": "2.2",
     "title": "Chọn phần tử nhỏ nhất — chốt từng vị trí từ trái",
     "grades": [
      4,
      5
     ],
     "goal": "Hiểu cách quét toàn bộ đoạn chưa sắp xếp để tìm phần tử nhỏ nhất rồi đưa về đầu đoạn; phân biệt được số so sánh (luôn nhiều) với số đổi chỗ (rất ít).",
     "scenario": "Cô giáo xếp 8 bạn theo chiều cao tăng dần để chụp ảnh. Mỗi lần cô nhìn khắp hàng bạn chưa xếp, gọi bạn thấp nhất ra đứng vào vị trí tiếp theo. Cô phải nhìn bao nhiêu lượt, và có bao nhiêu lần hai bạn phải đổi chỗ cho nhau?",
     "predict": {
      "q": "Ở vòng đầu tiên với dãy [5, 2, 8, 1, 7, 3, 6, 4], thuật toán chọn sẽ đổi chỗ hai số nào?",
      "options": [
       "5 và 2, vì đó là cặp đầu tiên sai thứ tự",
       "5 và 1, vì 1 là số nhỏ nhất toàn dãy và phải về vị trí đầu",
       "8 và 1, vì chúng chênh lệch nhiều nhất"
      ],
      "answer": 1,
      "explain": "Thuật toán chọn không đổi chỗ theo cặp kề; nó quét hết dãy tìm số nhỏ nhất là 1 rồi đổi 1 với số đang ở vị trí đầu là 5, được [1, 2, 8, 5, 7, 3, 6, 4]."
     },
     "misconception": {
      "wrong": "Ít đổi chỗ nghĩa là thuật toán chạy nhanh hơn hẳn nổi bọt.",
      "right": "Chọn chỉ đổi chỗ 6 lần so với 14 của nổi bọt, nhưng vẫn phải so sánh đủ 28 lần để tìm số nhỏ nhất từng vòng — kể cả khi dãy đã có thứ tự sẵn. Ít đổi chỗ chỉ có lợi khi chi phí di chuyển dữ liệu rất đắt."
     },
     "links": [
      "2.1",
      "2.3",
      "2.6"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Bài toán tìm giá trị nhỏ nhất trong đoạn con và hoán đổi là dạng code Python cơ bản; đếm so sánh theo tổng cấp số cộng."
      },
      {
       "bang": "M1",
       "why": "Chứng minh bất biến «đoạn đầu đã chốt gồm các phần tử nhỏ nhất» và tính tổng 7+6+...+1 là toán-logic thuần."
      }
     ],
     "sample": {
      "problem": "Sắp xếp tăng dần dãy [5, 2, 8, 1, 7, 3, 6, 4] bằng thuật toán chọn: mỗi vòng tìm số nhỏ nhất trong đoạn chưa chốt và đổi nó về đầu đoạn đó.",
      "input": "[5, 2, 8, 1, 7, 3, 6, 4]",
      "output": "[1, 2, 3, 4, 5, 6, 7, 8] — 28 lần so sánh, 6 lần đổi chỗ",
      "frames": [
       {
        "label": "Hình A — Dãy ban đầu",
        "type": "bars",
        "items": [
         5,
         2,
         8,
         1,
         7,
         3,
         6,
         4
        ],
        "hi": [
         3
        ],
        "caption": "Quét cả 8 số (7 so sánh) tìm số nhỏ nhất: số 1 ở vị trí thứ tư."
       },
       {
        "label": "Hình B — Sau vòng 1",
        "type": "bars",
        "items": [
         1,
         2,
         8,
         5,
         7,
         3,
         6,
         4
        ],
        "hi": [
         0
        ],
        "caption": "Đổi 1 với 5 ở đầu: vị trí đầu tiên đã chốt. Vòng 2 tìm số nhỏ nhất trong 7 số còn lại là 2 — đã đúng chỗ nên không đổi."
       },
       {
        "label": "Hình C — Sau vòng 4",
        "type": "bars",
        "items": [
         1,
         2,
         3,
         4,
         7,
         8,
         6,
         5
        ],
        "hi": [
         0,
         1,
         2,
         3
        ],
        "caption": "Bốn số nhỏ nhất 1, 2, 3, 4 đã chốt ở đầu theo đúng thứ tự; đoạn còn lại [7, 8, 6, 5] vẫn lộn xộn."
       },
       {
        "label": "Hình Z — Đã sắp xếp",
        "type": "bars",
        "items": [
         1,
         2,
         3,
         4,
         5,
         6,
         7,
         8
        ],
        "hi": [
         0,
         1,
         2,
         3,
         4,
         5,
         6,
         7
        ],
        "caption": "Vòng cuối đổi 7 và 8. Tổng cộng 28 so sánh nhưng chỉ 6 lần đổi chỗ."
       }
      ],
      "formula": "Số so sánh = 7+6+5+4+3+2+1 = n(n−1)/2 = 28, vì vòng i phải so sánh phần tử đầu đoạn với mọi phần tử còn lại để chắc chắn tìm được số nhỏ nhất. Số đổi chỗ tối đa n−1 = 7 (mỗi vòng tối đa một lần), ở dãy mẫu là 6. Độ phức tạp O(n²) do số so sánh chi phối.",
      "proof": "Bất biến: trước vòng i, i phần tử đầu dãy là i phần tử nhỏ nhất của toàn dãy và đã tăng dần. Vòng i tìm phần tử nhỏ nhất của phần còn lại — chính là phần tử nhỏ thứ i+1 — và đưa về vị trí i, giữ bất biến. Sau n−1 vòng, phần tử cuối tự đúng chỗ.",
      "table": {
       "head": [
        "Vòng",
        "So sánh",
        "Đổi chỗ",
        "Dãy sau vòng"
       ],
       "rows": [
        [
         "1 (chọn 1)",
         "7",
         "1",
         "[1, 2, 8, 5, 7, 3, 6, 4]"
        ],
        [
         "2 (chọn 2)",
         "6",
         "0",
         "[1, 2, 8, 5, 7, 3, 6, 4]"
        ],
        [
         "3 (chọn 3)",
         "5",
         "1",
         "[1, 2, 3, 5, 7, 8, 6, 4]"
        ],
        [
         "4 (chọn 4)",
         "4",
         "1",
         "[1, 2, 3, 4, 7, 8, 6, 5]"
        ],
        [
         "5 (chọn 5)",
         "3",
         "1",
         "[1, 2, 3, 4, 5, 8, 6, 7]"
        ],
        [
         "6 (chọn 6)",
         "2",
         "1",
         "[1, 2, 3, 4, 5, 6, 8, 7]"
        ],
        [
         "7 (chọn 7)",
         "1",
         "1",
         "[1, 2, 3, 4, 5, 6, 7, 8]"
        ],
        [
         "Tổng",
         "28",
         "6",
         "—"
        ]
       ]
      },
      "pseudo": "1. Lặp i từ 0 đến n−2:\n2.   Đặt m = i (vị trí số nhỏ nhất tạm thời).\n3.   Lặp j từ i+1 đến n−1: nếu a[j] < a[m] thì m = j.\n4.   Nếu m khác i thì đổi chỗ a[i] và a[m].",
      "scratch": "Khi bấm cờ xanh: tạo danh sách «day» chứa 5, 2, 8, 1, 7, 3, 6, 4; biến i = 1. Lặp lại (độ dài day − 1) lần: đặt m = i, j = i + 1; lặp lại (độ dài day − i) lần: nếu mục j của day < mục m của day thì đặt m = j; tăng j thêm 1. Nếu m khác i: dùng biến tạm hoán đổi mục i và mục m của day. Tăng i thêm 1.",
      "python": "a = [5, 2, 8, 1, 7, 3, 6, 4]\nso_sanh = 0\ndoi_cho = 0\nn = len(a)\nfor i in range(n - 1):\n    m = i\n    for j in range(i + 1, n):\n        so_sanh += 1\n        if a[j] < a[m]:\n            m = j\n    if m != i:\n        a[i], a[m] = a[m], a[i]\n        doi_cho += 1\nprint(a)\nprint(\"So sanh:\", so_sanh, \"| Doi cho:\", doi_cho)",
      "variant": "Biến thể chọn hai đầu: mỗi vòng tìm cả số nhỏ nhất lẫn lớn nhất, chốt hai vị trí cùng lúc, số vòng giảm một nửa nhưng mỗi vòng vẫn quét toàn đoạn nên tổng so sánh chỉ giảm nhẹ (khoảng 3n²/4) — vẫn O(n²). Cẩn thận khi số lớn nhất đang ở đầu đoạn: phải cập nhật vị trí của nó sau khi đổi số nhỏ nhất về đầu."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Chạy tay thuật toán chọn trên [4, 2, 3, 1], ghi dãy sau mỗi vòng.",
       "hint": "Vòng 1 đổi 4–1: [1,2,3,4]; hai vòng sau không đổi chỗ."
      },
      {
       "level": "Trung bình",
       "task": "Vì sao thuật toán chọn trên dãy đã sắp xếp [1..8] vẫn tốn 28 so sánh nhưng 0 đổi chỗ?",
       "hint": "Mỗi vòng vẫn phải quét hết đoạn còn lại để khẳng định phần tử đầu là nhỏ nhất."
      },
      {
       "level": "Nâng cao",
       "task": "So sánh nổi bọt và chọn trên cùng dãy mẫu: thuật toán nào «rẻ» hơn nếu một lần đổi chỗ tốn gấp 10 lần một lần so sánh?",
       "hint": "Nổi bọt: 28 + 14×10 = 168. Chọn: 28 + 6×10 = 88. Chọn rẻ hơn khi di chuyển đắt."
      },
      {
       "level": "Chuyên sâu",
       "task": "Chứng minh số đổi chỗ của thuật toán chọn không bao giờ vượt quá n−1, và cho ví dụ dãy 8 số đạt đúng giới hạn đó.",
       "hint": "Mỗi vòng tối đa 1 đổi chỗ và có n−1 vòng; ví dụ [2,3,4,5,6,7,8,1] đổi chỗ cả 7 vòng."
      }
     ],
     "model": "selection",
     "status": "sau"
    },
    {
     "code": "2.3",
     "title": "Chèn vào chỗ — như xếp bài trên tay",
     "grades": [
      4,
      5
     ],
     "goal": "Hiểu cách giữ một đoạn đầu đã có thứ tự và chèn từng phần tử mới vào đúng vị trí bằng cách dịch các phần tử lớn hơn sang phải; nhận ra thuật toán rất nhanh khi dãy gần như đã có thứ tự.",
     "scenario": "Em cầm 8 lá bài số 5, 2, 8, 1, 7, 3, 6, 4 và xếp dần trên tay như khi chơi bài: mỗi lần rút một lá mới, em trượt nó sang trái qua các lá lớn hơn cho tới đúng chỗ. Lá nào phải trượt xa nhất?",
     "predict": {
      "q": "Khi chèn số 1 (lá thứ tư) vào đoạn đã xếp [2, 5, 8], điều gì xảy ra?",
      "options": [
       "1 đổi chỗ một lần với 8 rồi dừng",
       "Cả 8, 5, 2 đều dịch phải một ô để 1 về đầu đoạn",
       "1 đứng yên vì đoạn [2, 5, 8] đã có thứ tự"
      ],
      "answer": 1,
      "explain": "1 nhỏ hơn cả 8, 5 và 2 nên cả ba số đều dịch phải một ô, tốn 3 so sánh và 3 lần dịch, được đoạn [1, 2, 5, 8]."
     },
     "misconception": {
      "wrong": "Chèn luôn tốn ít so sánh hơn nổi bọt và chọn trong mọi trường hợp.",
      "right": "Trên dãy giảm dần [8,7,6,5,4,3,2,1], mỗi lá mới nhỏ hơn mọi lá trên tay nên phải so sánh và dịch tất cả: 28 so sánh, 28 lần dịch — ngang nổi bọt. Chèn chỉ thắng khi dãy gần có thứ tự; trên dãy đã xếp sẵn nó chỉ tốn 7 so sánh."
     },
     "links": [
      "2.1",
      "2.2",
      "2.4"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Vòng lặp while dịch phần tử và chèn khóa là bài code Python kinh điển; đếm so sánh phụ thuộc dữ liệu nên phải chạy thật mới biết."
      },
      {
       "bang": "D1",
       "why": "Hoạt cảnh lá bài trượt vào đúng chỗ trong Scratch rất hợp sáng tạo: nhân vật lá bài di chuyển, các lá khác nhích sang phải."
      }
     ],
     "sample": {
      "problem": "Sắp xếp tăng dần dãy [5, 2, 8, 1, 7, 3, 6, 4] bằng thuật toán chèn: đoạn đầu luôn có thứ tự; lấy phần tử tiếp theo làm «khóa», dịch mọi phần tử lớn hơn khóa sang phải một ô rồi đặt khóa vào ô trống.",
      "input": "[5, 2, 8, 1, 7, 3, 6, 4]",
      "output": "[1, 2, 3, 4, 5, 6, 7, 8] — 19 lần so sánh, 14 lần dịch phải",
      "frames": [
       {
        "label": "Hình A — Dãy ban đầu",
        "type": "bars",
        "items": [
         5,
         2,
         8,
         1,
         7,
         3,
         6,
         4
        ],
        "hi": [
         0,
         1
        ],
        "caption": "Đoạn đã xếp ban đầu chỉ gồm [5]. Khóa đầu tiên là 2: so sánh 5 > 2 nên dịch 5 phải, chèn 2 vào đầu."
       },
       {
        "label": "Hình B — Sau khi chèn 1",
        "type": "bars",
        "items": [
         1,
         2,
         5,
         8,
         7,
         3,
         6,
         4
        ],
        "hi": [
         0
        ],
        "caption": "Đã chèn xong 2, 8, 1: đoạn đầu [1, 2, 5, 8] có thứ tự. Riêng lá 1 tốn 3 so sánh và 3 lần dịch."
       },
       {
        "label": "Hình C — Sau khi chèn 3",
        "type": "bars",
        "items": [
         1,
         2,
         3,
         5,
         7,
         8,
         6,
         4
        ],
        "hi": [
         2
        ],
        "caption": "Chèn 7 (dịch 8), rồi chèn 3 (dịch 8, 7, 5): đoạn [1, 2, 3, 5, 7, 8] đã có thứ tự, còn 6 và 4 chưa xét."
       },
       {
        "label": "Hình Z — Đã sắp xếp",
        "type": "bars",
        "items": [
         1,
         2,
         3,
         4,
         5,
         6,
         7,
         8
        ],
        "hi": [
         0,
         1,
         2,
         3,
         4,
         5,
         6,
         7
        ],
        "caption": "Chèn 6 rồi 4 (dịch 8, 7, 6, 5) hoàn tất dãy. Tổng 19 so sánh — ít hơn 28 của nổi bọt và chọn trên cùng dãy."
       }
      ],
      "formula": "Trường hợp xấu nhất (dãy giảm dần): khóa thứ i so sánh với cả i phần tử trước nó, tổng 1+2+...+7 = n(n−1)/2 = 28, độ phức tạp O(n²). Nhưng số so sánh thực tế bằng số lần dịch cộng số lần «chạm phần tử nhỏ hơn rồi dừng», nên dãy càng gần có thứ tự càng ít: dãy mẫu tốn 19, dãy đã xếp sẵn chỉ tốn n−1 = 7.",
      "proof": "Bất biến: trước khi chèn phần tử ở vị trí i, đoạn a[0..i−1] chứa đúng i phần tử đầu tiên của dãy gốc và đã tăng dần. Dịch mọi phần tử lớn hơn khóa sang phải giữ nguyên thứ tự của chúng và mở đúng ô mà mọi phần tử bên trái đều ≤ khóa ≤ mọi phần tử bên phải, nên đoạn a[0..i] tăng dần. Hết dãy thì toàn bộ đã sắp xếp.",
      "table": {
       "head": [
        "Chèn khóa",
        "So sánh",
        "Dịch phải",
        "Dãy sau khi chèn"
       ],
       "rows": [
        [
         "2",
         "1",
         "1",
         "[2, 5, 8, 1, 7, 3, 6, 4]"
        ],
        [
         "8",
         "1",
         "0",
         "[2, 5, 8, 1, 7, 3, 6, 4]"
        ],
        [
         "1",
         "3",
         "3",
         "[1, 2, 5, 8, 7, 3, 6, 4]"
        ],
        [
         "7",
         "2",
         "1",
         "[1, 2, 5, 7, 8, 3, 6, 4]"
        ],
        [
         "3",
         "4",
         "3",
         "[1, 2, 3, 5, 7, 8, 6, 4]"
        ],
        [
         "6",
         "3",
         "2",
         "[1, 2, 3, 5, 6, 7, 8, 4]"
        ],
        [
         "4",
         "5",
         "4",
         "[1, 2, 3, 4, 5, 6, 7, 8]"
        ],
        [
         "Tổng",
         "19",
         "14",
         "—"
        ]
       ]
      },
      "pseudo": "1. Lặp i từ 1 đến n−1:\n2.   Đặt khóa = a[i], j = i−1.\n3.   Trong khi j ≥ 0 và a[j] > khóa: a[j+1] = a[j]; j = j−1.\n4.   Đặt a[j+1] = khóa.",
      "scratch": "Khi bấm cờ xanh: tạo danh sách «day» chứa 5, 2, 8, 1, 7, 3, 6, 4; biến i = 2. Lặp lại (độ dài day − 1) lần: đặt khóa = mục i của day, j = i − 1; lặp lại cho tới khi j < 1 hoặc mục j của day ≤ khóa: thay thế mục (j+1) của day bằng mục j; giảm j đi 1. Thay thế mục (j+1) của day bằng khóa; tăng i thêm 1.",
      "python": "a = [5, 2, 8, 1, 7, 3, 6, 4]\nso_sanh = 0\ndich = 0\nfor i in range(1, len(a)):\n    khoa = a[i]\n    j = i - 1\n    while j >= 0:\n        so_sanh += 1\n        if a[j] > khoa:\n            a[j + 1] = a[j]\n            dich += 1\n            j -= 1\n        else:\n            break\n    a[j + 1] = khoa\nprint(a)\nprint(\"So sanh:\", so_sanh, \"| Dich phai:\", dich)",
      "variant": "Chèn nhị phân: dùng tìm kiếm nhị phân trong đoạn đã xếp để tìm ô chèn, số so sánh giảm xuống khoảng n·log₂n (với n = 8 chỉ khoảng 17 so sánh trong trường hợp xấu nhất), nhưng số lần dịch phải không đổi nên tổng vẫn O(n²) trên danh sách thường. Biến thể này chỉ thật sự thắng khi so sánh đắt hơn di chuyển nhiều."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Chạy tay chèn trên [2, 3, 1]: mỗi khóa tốn mấy so sánh, mấy lần dịch?",
       "hint": "Khóa 3: 1 so sánh, 0 dịch. Khóa 1: 2 so sánh, 2 dịch. Tổng 3 và 2."
      },
      {
       "level": "Trung bình",
       "task": "Một dãy 8 số đã có thứ tự trừ số cuối bị đưa lên đầu: [8,1,2,3,4,5,6,7]. Thuật toán chèn tốn bao nhiêu so sánh? So với nổi bọt gốc?",
       "hint": "Khóa 1 so sánh 1 lần với 8 rồi về đầu; mỗi khóa sau so sánh với 8 (dịch 8 phải) rồi chạm phần tử nhỏ hơn ngay trước nó thì dừng: 1 + 6×2 = 13 so sánh, 7 lần dịch. Nổi bọt gốc vẫn tốn đủ 28 so sánh."
      },
      {
       "level": "Nâng cao",
       "task": "Vì sao số lần dịch phải của chèn trên dãy mẫu (14) đúng bằng số đổi chỗ của nổi bọt (14)? Có phải trùng hợp?",
       "hint": "Không trùng hợp: cả hai đều bằng số cặp nghịch thế của dãy; mỗi lần dịch/đổi kề giảm đúng 1 nghịch thế."
      },
      {
       "level": "Chuyên sâu",
       "task": "Thiết kế dãy 8 số mà chèn tốn đúng 10 so sánh, rồi kiểm chứng bằng chương trình đếm.",
       "hint": "Ví dụ dãy gần có thứ tự với vài nghịch thế; số so sánh = nghịch thế + số khóa không về đầu đoạn."
      }
     ],
     "model": "insertion",
     "status": "sau"
    },
    {
     "code": "2.4",
     "title": "Trộn hai nửa — chia để trị",
     "grades": [
      5
     ],
     "goal": "Hiểu ý tưởng chia để trị: chia dãy làm đôi, sắp xếp từng nửa, rồi trộn hai dãy đã có thứ tự bằng cách luôn lấy phần tử đầu nhỏ hơn; thấy vì sao cách này nhanh hơn hẳn các thuật toán O(n²).",
     "scenario": "Hai tổ cùng xếp thẻ số: tổ trái giữ 5, 2, 8, 1 và tổ phải giữ 7, 3, 6, 4. Mỗi tổ tự xếp phần của mình, rồi hai tổ cùng trộn thành một hàng chung bằng cách mỗi lần chỉ nhìn hai thẻ đầu hàng của hai tổ. Vì sao chỉ cần nhìn hai thẻ đầu là đủ?",
     "predict": {
      "q": "Hai nửa đã xếp là [1, 2, 5, 8] và [3, 4, 6, 7]. Khi trộn, bốn số đầu tiên được lấy ra theo thứ tự nào?",
      "options": [
       "1, 2, 5, 8 — lấy hết nửa trái trước",
       "1, 2, 3, 4 — luôn lấy số đầu nhỏ hơn trong hai nửa",
       "1, 3, 2, 4 — lấy xen kẽ hai nửa"
      ],
      "answer": 1,
      "explain": "So hai đầu 1 và 3 lấy 1; so 2 và 3 lấy 2; so 5 và 3 lấy 3; so 5 và 4 lấy 4. Luôn lấy đầu nhỏ hơn vì đầu mỗi nửa là số nhỏ nhất còn lại của nửa đó."
     },
     "misconception": {
      "wrong": "Chia nhỏ mãi rồi trộn thì tổng công việc cũng tăng gấp đôi mỗi tầng nên không nhanh hơn nổi bọt.",
      "right": "Mỗi tầng trộn chạm mỗi phần tử đúng một lần (n công việc), mà số tầng chỉ là log₂n vì mỗi lần chia đôi: tổng khoảng n·log₂n. Với n = 8: 3 tầng, tối đa 24 lần ghi và chỉ 17 so sánh trên dãy mẫu, so với 28 của nổi bọt — và khoảng cách càng lớn khi n tăng."
     },
     "links": [
      "2.3",
      "2.5",
      "2.6"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Đệ quy chia–trộn là bài code Python nâng cao: hàm tự gọi chính nó trên hai nửa và trộn bằng hai con trỏ."
      },
      {
       "bang": "M1",
       "why": "Đếm số tầng log₂n và lập luận mỗi tầng tốn n là toán-logic/chứng minh độ phức tạp điển hình."
      }
     ],
     "sample": {
      "problem": "Sắp xếp tăng dần dãy [5, 2, 8, 1, 7, 3, 6, 4] bằng thuật toán trộn: chia đôi tới khi mỗi đoạn còn một phần tử, rồi trộn dần các đoạn kề nhau, luôn lấy phần tử đầu nhỏ hơn của hai đoạn.",
      "input": "[5, 2, 8, 1, 7, 3, 6, 4]",
      "output": "[1, 2, 3, 4, 5, 6, 7, 8] — 17 lần so sánh, 24 lần ghi phần tử khi trộn",
      "frames": [
       {
        "label": "Hình A — Chia đôi dãy",
        "type": "bars",
        "items": [
         5,
         2,
         8,
         1,
         7,
         3,
         6,
         4
        ],
        "hi": [
         0,
         1,
         2,
         3
        ],
        "caption": "Chia thành nửa trái [5, 2, 8, 1] và nửa phải [7, 3, 6, 4], rồi tiếp tục chia đôi mỗi nửa."
       },
       {
        "label": "Hình B — Trộn các cặp",
        "type": "bars",
        "items": [
         2,
         5,
         1,
         8,
         3,
         7,
         4,
         6
        ],
        "hi": [
         0,
         2,
         4,
         6
        ],
        "caption": "Bốn cặp một phần tử được trộn thành [2, 5], [1, 8], [3, 7], [4, 6] — mỗi cặp tốn 1 so sánh."
       },
       {
        "label": "Hình C — Hai nửa đã xếp",
        "type": "bars",
        "items": [
         1,
         2,
         5,
         8,
         3,
         4,
         6,
         7
        ],
        "hi": [
         0,
         4
        ],
        "caption": "Trộn [2,5] với [1,8] được [1,2,5,8]; trộn [3,7] với [4,6] được [3,4,6,7]. Bước cuối chỉ cần so hai đầu 1 và 3."
       },
       {
        "label": "Hình Z — Đã sắp xếp",
        "type": "bars",
        "items": [
         1,
         2,
         3,
         4,
         5,
         6,
         7,
         8
        ],
        "hi": [
         0,
         1,
         2,
         3,
         4,
         5,
         6,
         7
        ],
        "caption": "Trộn hai nửa tốn 7 so sánh (lấy 1,2,3,4,5,6,7 rồi phần còn lại 8 tự nối vào). Tổng toàn bộ: 17 so sánh."
       }
      ],
      "formula": "Mỗi tầng trộn ghi mỗi phần tử đúng một lần: n lần ghi mỗi tầng. Chia đôi liên tục cho log₂n tầng (n = 8 → 3 tầng), nên tổng công việc khoảng n·log₂n = 24 lần ghi, độ phức tạp O(n log n). Số so sánh mỗi lần trộn hai đoạn tổng độ dài m tối đa m−1 (phần tử cuối không cần so), dãy mẫu tốn 1+1+3+1+1+3+7 = 17.",
      "proof": "Chứng minh theo quy nạp trên độ dài đoạn: đoạn một phần tử tự có thứ tự. Giả sử hai nửa đã được sắp xếp đúng; khi trộn, đầu mỗi nửa là phần tử nhỏ nhất còn lại của nửa đó, nên phần tử đầu nhỏ hơn trong hai đầu là phần tử nhỏ nhất còn lại của cả đoạn — lấy nó ra trước là đúng. Lặp lại tới hết đoạn cho dãy tăng dần chứa đúng các phần tử ban đầu.",
      "table": {
       "head": [
        "Bước trộn",
        "So sánh",
        "Kết quả"
       ],
       "rows": [
        [
         "[5] + [2]",
         "1",
         "[2, 5]"
        ],
        [
         "[8] + [1]",
         "1",
         "[1, 8]"
        ],
        [
         "[2, 5] + [1, 8]",
         "3",
         "[1, 2, 5, 8]"
        ],
        [
         "[7] + [3]",
         "1",
         "[3, 7]"
        ],
        [
         "[6] + [4]",
         "1",
         "[4, 6]"
        ],
        [
         "[3, 7] + [4, 6]",
         "3",
         "[3, 4, 6, 7]"
        ],
        [
         "[1, 2, 5, 8] + [3, 4, 6, 7]",
         "7",
         "[1, 2, 3, 4, 5, 6, 7, 8]"
        ],
        [
         "Tổng",
         "17",
         "24 lần ghi (8 phần tử × 3 tầng)"
        ]
       ]
      },
      "pseudo": "1. Nếu đoạn còn ≤ 1 phần tử: trả về đoạn đó.\n2. Chia đoạn thành nửa trái và nửa phải.\n3. Sắp xếp đệ quy từng nửa.\n4. Trộn: hai con trỏ ở đầu hai nửa; lặp lại việc lấy phần tử đầu nhỏ hơn đưa vào kết quả; nửa nào hết thì nối phần còn lại của nửa kia.",
      "scratch": "Scratch không có hàm đệ quy trả về danh sách nên dựng bản trộn theo tầng: khi bấm cờ xanh, tạo danh sách «day» chứa 5, 2, 8, 1, 7, 3, 6, 4 và biến «do_dai_doan» = 1. Lặp lại cho tới khi do_dai_doan ≥ độ dài day: dùng hai biến con trỏ i, j chạy trên hai đoạn kề nhau có độ dài do_dai_doan, luôn thêm mục nhỏ hơn trong hai mục đầu đoạn vào danh sách «tam», hết đoạn thì chép phần còn lại; chép «tam» trở lại «day» rồi nhân đôi do_dai_doan (1 → 2 → 4 → 8).",
      "python": "so_sanh = 0\n\ndef tron(a):\n    global so_sanh\n    if len(a) <= 1:\n        return a\n    giua = len(a) // 2\n    trai = tron(a[:giua])\n    phai = tron(a[giua:])\n    ket_qua = []\n    i = j = 0\n    while i < len(trai) and j < len(phai):\n        so_sanh += 1\n        if trai[i] <= phai[j]:\n            ket_qua.append(trai[i])\n            i += 1\n        else:\n            ket_qua.append(phai[j])\n            j += 1\n    return ket_qua + trai[i:] + phai[j:]\n\nprint(tron([5, 2, 8, 1, 7, 3, 6, 4]))\nprint(\"So sanh:\", so_sanh)",
      "variant": "Trộn là thuật toán ổn định (stable): khi hai đầu bằng nhau, lấy phần tử nửa trái trước (dấu ≤) nên các phần tử bằng nhau giữ nguyên thứ tự ban đầu — quan trọng khi sắp xếp học sinh theo điểm mà vẫn giữ thứ tự tên. Đổi lại, trộn cần thêm bộ nhớ phụ cỡ n cho danh sách kết quả, khác nổi bọt/chọn/chèn sửa ngay trên dãy."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Trộn hai dãy đã xếp [2, 4, 7] và [1, 3, 8] bằng tay: ghi thứ tự lấy ra và số so sánh.",
       "hint": "Lấy 1, 2, 3, 4, 7 rồi nối 8: 5 so sánh."
      },
      {
       "level": "Trung bình",
       "task": "Dãy 16 phần tử trộn theo tầng: có mấy tầng, mỗi tầng ghi bao nhiêu phần tử, tổng số lần ghi?",
       "hint": "4 tầng, mỗi tầng 16 lần ghi, tổng 64 = 16×log₂16."
      },
      {
       "level": "Nâng cao",
       "task": "Vì sao trộn hai đoạn tổng độ dài m không bao giờ cần quá m−1 so sánh? Khi nào đạt đúng m−1?",
       "hint": "Mỗi so sánh lấy ra một phần tử; phần tử cuối cùng được nối mà không cần so. Đạt m−1 khi hai đoạn xen kẽ nhau tới tận cuối, như bước trộn cuối của dãy mẫu (7 = 8−1)."
      },
      {
       "level": "Chuyên sâu",
       "task": "So sánh số so sánh tối đa của trộn và nổi bọt với n = 1024, rồi giải thích vì sao máy tính dùng thuật toán họ n·log n cho dữ liệu lớn.",
       "hint": "Nổi bọt: 1024×1023/2 ≈ 523.776. Trộn: khoảng 1024×10 = 10.240 lần ghi — ít hơn khoảng 50 lần, và tỉ lệ này còn tăng theo n."
      }
     ],
     "model": "mergeSort",
     "status": "sau"
    },
    {
     "code": "2.5",
     "title": "Chia trục nhanh — một phần tử về đúng chỗ ngay",
     "grades": [
      5
     ],
     "goal": "Hiểu cách chọn một phần tử làm trục, phân hoạch dãy thành phần nhỏ hơn trục và phần lớn hơn trục để trục về đúng vị trí cuối cùng, rồi xử lí đệ quy hai phía.",
     "scenario": "Chọn bạn cầm thẻ 4 làm «mốc»: mọi bạn cầm số nhỏ hơn 4 đứng sang trái, mọi bạn cầm số lớn hơn 4 đứng sang phải. Ngay sau một lần chia như vậy, bạn cầm thẻ 4 đã đứng đúng vị trí thứ tư trong hàng cuối cùng chưa? Vì sao chắc chắn?",
     "predict": {
      "q": "Lấy số cuối 4 làm trục cho dãy [5, 2, 8, 1, 7, 3, 6, 4]. Sau lần phân hoạch đầu tiên, dãy trông thế nào?",
      "options": [
       "[1, 2, 3, 4, 5, 6, 7, 8] — sắp xếp xong ngay",
       "Một dãy dạng [2, 1, 3, 4, 7, 8, 6, 5]: trái của 4 toàn số nhỏ hơn, phải toàn số lớn hơn, nhưng hai phía chưa có thứ tự",
       "Dãy không đổi vì 4 đã ở cuối"
      ],
      "answer": 1,
      "explain": "Phân hoạch chỉ bảo đảm mọi số trái của trục đều nhỏ hơn 4 và mọi số phải đều lớn hơn 4, trục 4 về đúng vị trí thứ tư. Hai phía [2, 1, 3] và [7, 8, 6, 5] vẫn cần sắp xếp tiếp bằng chính cách chia trục."
     },
     "misconception": {
      "wrong": "Chia trục nhanh luôn nhanh nhất vì tên của nó là «nhanh».",
      "right": "Nếu trục luôn là phần tử nhỏ nhất hoặc lớn nhất (ví dụ lấy số cuối của dãy đã sắp xếp sẵn), một phía rỗng và phía kia còn n−1 phần tử: số so sánh thành 7+6+...+1 = 28 với n = 8, tức O(n²) như nổi bọt. Nhanh chỉ khi trục chia dãy khá đều; trên dãy mẫu nó tốn 15 so sánh, ít nhất trong năm thuật toán."
     },
     "links": [
      "2.4",
      "2.6",
      "2.1"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Phân hoạch bằng hai con trỏ và đệ quy hai phía là bài code Python thử thách; đếm so sánh theo từng lần phân hoạch."
      },
      {
       "bang": "M1",
       "why": "Lập luận trục về đúng vị trí và phân tích trường hợp xấu nhất khi trục lệch là toán-logic/chứng minh."
      }
     ],
     "sample": {
      "problem": "Sắp xếp tăng dần dãy [5, 2, 8, 1, 7, 3, 6, 4] bằng thuật toán chia trục nhanh (kiểu Lomuto): lấy phần tử cuối làm trục, dồn mọi phần tử nhỏ hơn trục về phía trái, đặt trục vào giữa, rồi đệ quy hai phía.",
      "input": "[5, 2, 8, 1, 7, 3, 6, 4]",
      "output": "[1, 2, 3, 4, 5, 6, 7, 8] — 15 lần so sánh, 8 lần đổi chỗ",
      "frames": [
       {
        "label": "Hình A — Chọn trục 4",
        "type": "bars",
        "items": [
         5,
         2,
         8,
         1,
         7,
         3,
         6,
         4
        ],
        "hi": [
         7
        ],
        "caption": "Lấy số cuối 4 làm trục. Quét các số còn lại: 2, 1, 3 nhỏ hơn trục được dồn sang trái."
       },
       {
        "label": "Hình B — Sau phân hoạch đầu",
        "type": "bars",
        "items": [
         2,
         1,
         3,
         4,
         7,
         8,
         6,
         5
        ],
        "hi": [
         3
        ],
        "caption": "Trục 4 đã ở đúng vị trí thứ tư (7 so sánh, 4 đổi chỗ). Trái là [2, 1, 3], phải là [7, 8, 6, 5] — chưa có thứ tự nhưng không cần trộn qua lại."
       },
       {
        "label": "Hình C — Phía trái xong, trục 5 chốt",
        "type": "bars",
        "items": [
         1,
         2,
         3,
         4,
         5,
         8,
         6,
         7
        ],
        "hi": [
         4
        ],
        "caption": "Đệ quy phía trái xếp xong [1, 2, 3]; phân hoạch phía phải với trục 5 đưa 5 về đúng chỗ, còn [8, 6, 7] chờ trục 7."
       },
       {
        "label": "Hình Z — Đã sắp xếp",
        "type": "bars",
        "items": [
         1,
         2,
         3,
         4,
         5,
         6,
         7,
         8
        ],
        "hi": [
         0,
         1,
         2,
         3,
         4,
         5,
         6,
         7
        ],
        "caption": "Phân hoạch cuối với trục 7 xếp nốt [6, 7, 8]. Tổng 15 so sánh, 8 đổi chỗ — ít so sánh nhất trên dãy mẫu."
       }
      ],
      "formula": "Một lần phân hoạch đoạn dài m tốn đúng m−1 so sánh (mỗi phần tử khác trục so với trục một lần). Nếu trục chia đều, số tầng khoảng log₂n và tổng khoảng n·log₂n — trung bình O(n log n). Nếu trục luôn lệch hẳn một phía, tổng thành (n−1)+(n−2)+...+1 = n(n−1)/2, tức O(n²). Dãy mẫu: 7+2+1+3+2 = 15 so sánh.",
      "proof": "Sau phân hoạch, mọi phần tử trái trục đều nhỏ hơn trục và mọi phần tử phải đều lớn hơn trục, nên vị trí của trục chính là vị trí của nó trong dãy đã sắp xếp — không bao giờ phải di chuyển nữa. Hai phía độc lập nhau và ngắn hơn đoạn ban đầu, nên theo quy nạp đệ quy sắp xếp đúng từng phía, ghép lại được toàn dãy tăng dần.",
      "table": {
       "head": [
        "Phân hoạch đoạn",
        "Trục",
        "So sánh",
        "Đổi chỗ",
        "Dãy sau phân hoạch"
       ],
       "rows": [
        [
         "[5, 2, 8, 1, 7, 3, 6, 4]",
         "4",
         "7",
         "4",
         "[2, 1, 3, 4, 7, 8, 6, 5]"
        ],
        [
         "[2, 1, 3]",
         "3",
         "2",
         "0",
         "[2, 1, 3, 4, 7, 8, 6, 5]"
        ],
        [
         "[2, 1]",
         "1",
         "1",
         "1",
         "[1, 2, 3, 4, 7, 8, 6, 5]"
        ],
        [
         "[7, 8, 6, 5]",
         "5",
         "3",
         "1",
         "[1, 2, 3, 4, 5, 8, 6, 7]"
        ],
        [
         "[8, 6, 7]",
         "7",
         "2",
         "2",
         "[1, 2, 3, 4, 5, 6, 7, 8]"
        ],
        [
         "Tổng",
         "—",
         "15",
         "8",
         "—"
        ]
       ]
      },
      "pseudo": "1. Nếu đoạn còn ≤ 1 phần tử: dừng.\n2. Lấy phần tử cuối làm trục; đặt i = đầu đoạn.\n3. Quét j từ đầu đến trước trục: nếu a[j] < trục thì đổi chỗ a[i], a[j] (khi i khác j) và tăng i.\n4. Đổi trục vào vị trí i.\n5. Đệ quy đoạn trái trục và đoạn phải trục.",
      "scratch": "Scratch không có đệ quy trả giá trị tiện lợi, nên dựng bản chia trục bằng ngăn xếp đoạn: khi bấm cờ xanh, tạo danh sách «day» chứa 5, 2, 8, 1, 7, 3, 6, 4 và hai danh sách «dau_doan», «cuoi_doan» chứa 1 và 8. Lặp lại cho tới khi ngăn xếp rỗng: lấy một đoạn ra; nếu đoạn dài hơn 1 thì lấy mục cuối làm trục, quét bằng biến j và biến i dồn các mục nhỏ hơn trục về trái (hoán đổi bằng biến tạm), đặt trục vào vị trí i, rồi đẩy hai đoạn con trái và phải vào ngăn xếp.",
      "python": "a = [5, 2, 8, 1, 7, 3, 6, 4]\nso_sanh = 0\ndoi_cho = 0\n\ndef chia_nhanh(lo, hi):\n    global so_sanh, doi_cho\n    if lo >= hi:\n        return\n    truc = a[hi]\n    i = lo\n    for j in range(lo, hi):\n        so_sanh += 1\n        if a[j] < truc:\n            if i != j:\n                a[i], a[j] = a[j], a[i]\n                doi_cho += 1\n            i += 1\n    if i != hi:\n        a[i], a[hi] = a[hi], a[i]\n        doi_cho += 1\n    chia_nhanh(lo, i - 1)\n    chia_nhanh(i + 1, hi)\n\nchia_nhanh(0, len(a) - 1)\nprint(a)\nprint(\"So sanh:\", so_sanh, \"| Doi cho:\", doi_cho)",
      "variant": "Chọn trục khéo hơn để tránh trường hợp xấu: lấy trung vị của ba số đầu–giữa–cuối, hoặc chọn trục ngẫu nhiên. Với dãy đã sắp xếp sẵn, trung vị của ba số chính là phần tử giữa nên chia rất đều, trong khi lấy số cuối làm trục sẽ suy biến thành O(n²). Đổi lại, chia trục nhanh không ổn định: các phần tử bằng nhau có thể bị đảo thứ tự ban đầu."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Phân hoạch dãy [3, 6, 1, 5] với trục là số cuối 5: viết dãy sau phân hoạch và vị trí của trục.",
       "hint": "Dồn 3, 1 về trái: [3, 1, 5, 6], trục 5 ở vị trí thứ ba."
      },
      {
       "level": "Trung bình",
       "task": "Vì sao sau phân hoạch, trục không bao giờ cần di chuyển nữa dù hai phía chưa có thứ tự?",
       "hint": "Đúng k phần tử nhỏ hơn trục nằm bên trái nên trục đứng ở vị trí k+1, chính là chỗ của nó trong dãy đã xếp."
      },
      {
       "level": "Nâng cao",
       "task": "Chạy chia trục nhanh (trục = số cuối) trên dãy đã xếp [1, 2, 3, 4, 5, 6, 7, 8]: đếm so sánh và giải thích.",
       "hint": "Mỗi lần trục là số lớn nhất, phía phải rỗng: 7+6+...+1 = 28 so sánh, 0 đổi chỗ — chậm như nổi bọt."
      },
      {
       "level": "Chuyên sâu",
       "task": "Đề xuất cách chọn trục cho dãy gần như đã sắp xếp và chứng minh cách đó tránh được suy biến trên dãy đã xếp sẵn.",
       "hint": "Trung vị của ba số đầu–giữa–cuối: trên dãy đã xếp, đó là phần tử giữa, chia dãy thành hai nửa gần bằng nhau mỗi lần."
      }
     ],
     "model": "quickSort",
     "status": "sau"
    },
    {
     "code": "2.6",
     "title": "Đua sắp xếp — nổi bọt đấu trộn trên cùng một dãy",
     "grades": [
      4,
      5
     ],
     "goal": "So sánh công bằng hai thuật toán trên cùng dữ liệu bằng cách đếm so sánh thật, và hiểu vì sao thuật toán chia để trị thắng rõ khi dữ liệu lớn dần dù nổi bọt đơn giản hơn.",
     "scenario": "Hai đội cùng xếp 8 thẻ số 5, 2, 8, 1, 7, 3, 6, 4. Đội Nổi Bọt chỉ đổi chỗ hai thẻ kề nhau; đội Trộn chia thẻ làm đôi, xếp từng nửa rồi trộn. Trọng tài đếm mỗi lần so sánh hai thẻ. Đội nào thắng, và nếu tăng lên 1.024 thẻ thì cách biệt ra sao?",
     "predict": {
      "q": "Trên cùng dãy [5, 2, 8, 1, 7, 3, 6, 4], thuật toán nào tốn ít lần so sánh hơn?",
      "options": [
       "Nổi bọt, vì nó đơn giản và đổi chỗ ngay khi thấy sai",
       "Trộn, với 17 so sánh so với 28 của nổi bọt",
       "Bằng nhau, vì cả hai cùng sắp xếp một dãy"
      ],
      "answer": 1,
      "explain": "Đếm thật: nổi bọt so sánh 7+6+5+4+3+2+1 = 28 lần; trộn so sánh 1+1+3+1+1+3+7 = 17 lần. Cùng một dãy nhưng cách tổ chức công việc khác nhau cho số so sánh khác nhau."
     },
     "misconception": {
      "wrong": "Với 8 phần tử trộn chỉ thắng 17 so với 28, chênh lệch nhỏ nên hai thuật toán «gần như nhau».",
      "right": "Chênh lệch tăng theo kích thước: n = 8 tỉ lệ khoảng 1,6 lần; n = 1.024 nổi bọt cần khoảng 523.776 so sánh còn trộn khoảng 10.240 lần ghi — hơn 50 lần. Thuật toán O(n²) và O(n log n) chỉ trông giống nhau khi dữ liệu còn bé."
     },
     "links": [
      "2.1",
      "2.4",
      "2.5"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Viết chương trình đếm so sánh cho cả hai thuật toán và chạy đua trên nhiều kích thước dữ liệu là bài code Python tổng hợp."
      },
      {
       "bang": "M1",
       "why": "So sánh n(n−1)/2 với n·log₂n ở các mốc n = 8, 64, 1.024 là toán-logic về tốc độ tăng trưởng."
      },
      {
       "bang": "D1",
       "why": "Dựng hoạt cảnh đua hai hàng cột sắp xếp song song trong Scratch, có bộ đếm so sánh chạy trực tiếp — sáng tạo trình diễn thuật toán."
      }
     ],
     "sample": {
      "problem": "Cho cùng dãy [5, 2, 8, 1, 7, 3, 6, 4], chạy nổi bọt và trộn, đếm số lần so sánh của mỗi thuật toán và kết luận thuật toán nào thắng; sau đó dự đoán cách biệt khi n tăng lên 64 và 1.024.",
      "input": "[5, 2, 8, 1, 7, 3, 6, 4] cho cả hai thuật toán",
      "output": "Cả hai cho [1, 2, 3, 4, 5, 6, 7, 8]; nổi bọt 28 so sánh, trộn 17 so sánh — trộn thắng",
      "frames": [
       {
        "label": "Hình A — Cùng vạch xuất phát",
        "type": "bars",
        "items": [
         5,
         2,
         8,
         1,
         7,
         3,
         6,
         4
        ],
        "hi": [
         0,
         7
        ],
        "caption": "Hai đội nhận dãy giống hệt nhau. Trọng tài chỉ đếm số lần so sánh hai số."
       },
       {
        "label": "Hình B — Nổi bọt hết lượt 1, trộn xong các cặp",
        "type": "bars",
        "items": [
         2,
         5,
         1,
         7,
         3,
         6,
         4,
         8
        ],
        "hi": [
         7
        ],
        "caption": "Nổi bọt tốn 7 so sánh cho lượt 1 mới chốt được số 8. Trộn chỉ cần 4 so sánh để có bốn cặp có thứ tự [2,5], [1,8], [3,7], [4,6]."
       },
       {
        "label": "Hình C — Trộn về đích trước",
        "type": "bars",
        "items": [
         1,
         2,
         3,
         4,
         5,
         6,
         7,
         8
        ],
        "hi": [
         0,
         1,
         2,
         3,
         4,
         5,
         6,
         7
        ],
        "caption": "Trộn hoàn tất ở so sánh thứ 17. Sau đúng 17 so sánh, nổi bọt vẫn đang ở lượt 3 và dãy mới tới [1, 2, 3, 5, 6, 4, 7, 8] — chưa có thứ tự, còn phải so sánh tiếp tới 28 mới xong theo thuật toán gốc."
       },
       {
        "label": "Hình Z — Bảng kết quả cuộc đua",
        "type": "chips",
        "items": [
         "Nổi bọt: 28 so sánh, 14 đổi chỗ",
         "Trộn: 17 so sánh, 24 lần ghi",
         "Trộn thắng trên dãy mẫu"
        ],
        "hi": [
         1
        ],
        "caption": "Trộn thắng về so sánh nhưng tốn thêm bộ nhớ phụ để ghi kết quả trộn; nổi bọt sửa ngay trên dãy và dễ cài đặt hơn."
       }
      ],
      "formula": "Nổi bọt: n(n−1)/2 so sánh — n = 8 cho 28, n = 64 cho 2.016, n = 1.024 cho 523.776. Trộn: khoảng n·log₂n lần ghi — n = 8 cho 24, n = 64 cho 384, n = 1.024 cho 10.240. Vì log₂n tăng rất chậm so với n, cách biệt phình ra theo kích thước dữ liệu: đây là khác biệt giữa O(n²) và O(n log n).",
      "proof": "Tính công bằng của cuộc đua: cùng dãy đầu vào, cùng tiêu chí đếm (mỗi lần so sánh hai phần tử tính một), cả hai đều cho dãy đã sắp xếp đúng. Số đếm 28 và 17 được kiểm chứng bằng chương trình đếm chạy thật, khớp với công thức 7+6+...+1 của nổi bọt và tổng từng bước trộn 1+1+3+1+1+3+7. Dự đoán cho n lớn suy từ công thức độ phức tạp đã chứng minh ở nút 2.1 và 2.4.",
      "table": {
       "head": [
        "Thuật toán",
        "So sánh (n = 8, đếm thật)",
        "Đổi chỗ / ghi",
        "n = 64 (công thức)",
        "n = 1.024 (công thức)"
       ],
       "rows": [
        [
         "Nổi bọt (2.1)",
         "28",
         "14 đổi chỗ",
         "2.016 so sánh",
         "523.776 so sánh"
        ],
        [
         "Trộn (2.4)",
         "17",
         "24 lần ghi",
         "384 lần ghi",
         "10.240 lần ghi"
        ],
        [
         "Chọn (2.2) — tham khảo",
         "28",
         "6 đổi chỗ",
         "2.016 so sánh",
         "523.776 so sánh"
        ],
        [
         "Chèn (2.3) — tham khảo",
         "19",
         "14 lần dịch",
         "Phụ thuộc dữ liệu",
         "Phụ thuộc dữ liệu"
        ],
        [
         "Chia trục nhanh (2.5) — tham khảo",
         "15",
         "8 đổi chỗ",
         "Trung bình ~n·log₂n",
         "Trung bình ~n·log₂n"
        ]
       ]
      },
      "pseudo": "1. Chạy nổi bọt trên bản sao của dãy, đếm so sánh (nút 2.1).\n2. Chạy trộn trên bản sao khác của cùng dãy, đếm so sánh (nút 2.4).\n3. So hai bộ đếm; lặp lại với dãy dài hơn để thấy cách biệt tăng.",
      "scratch": "Dựng hai hàng cột song song: hàng trên chạy nổi bọt (hai vòng lặp, hoán đổi mục kề nhau trong danh sách «day_bong»), hàng dưới chạy trộn theo tầng (độ dài đoạn nhân đôi 1 → 2 → 4, trộn vào danh sách «tam»). Hai biến «dem_bong» và «dem_tron» tăng mỗi lần so sánh và hiện trên sân khấu; đội nào xếp xong trước thì phát tín hiệu «về đích» và dừng đồng hồ bấm giờ.",
      "python": "def noi_bot(a):\n    a = a[:]\n    so_sanh = 0\n    for i in range(len(a) - 1):\n        for j in range(len(a) - 1 - i):\n            so_sanh += 1\n            if a[j] > a[j + 1]:\n                a[j], a[j + 1] = a[j + 1], a[j]\n    return a, so_sanh\n\ndef tron(a):\n    if len(a) <= 1:\n        return a, 0\n    giua = len(a) // 2\n    trai, c1 = tron(a[:giua])\n    phai, c2 = tron(a[giua:])\n    ket_qua = []\n    i = j = so_sanh = 0\n    while i < len(trai) and j < len(phai):\n        so_sanh += 1\n        if trai[i] <= phai[j]:\n            ket_qua.append(trai[i])\n            i += 1\n        else:\n            ket_qua.append(phai[j])\n            j += 1\n    return ket_qua + trai[i:] + phai[j:], c1 + c2 + so_sanh\n\nday = [5, 2, 8, 1, 7, 3, 6, 4]\nprint(\"Noi bot:\", noi_bot(day))\nprint(\"Tron:   \", tron(day))",
      "variant": "Đua công bằng còn phải xét các tiêu chí khác: bộ nhớ phụ (trộn cần thêm cỡ n, nổi bọt gần như không), tính ổn định (cả hai đều ổn định nếu trộn lấy nửa trái khi bằng nhau), và độ đơn giản khi cài đặt. Với dãy rất ngắn hoặc gần như đã có thứ tự, chèn (2.3) hoặc nổi bọt có cờ dừng sớm có thể thắng cả trộn — vì vậy thư viện sắp xếp thật thường kết hợp nhiều thuật toán theo kích thước đoạn."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Đọc bảng kết quả: trên dãy mẫu, thuật toán nào ít so sánh nhất trong năm thuật toán? Ít đổi chỗ/dịch nhất?",
       "hint": "Ít so sánh nhất: chia trục nhanh (15). Ít đổi chỗ nhất: chọn (6)."
      },
      {
       "level": "Trung bình",
       "task": "Tính số so sánh của nổi bọt và số lần ghi của trộn với n = 64 bằng công thức, rồi tính tỉ lệ chênh lệch.",
       "hint": "Nổi bọt 64×63/2 = 2.016; trộn 64×6 = 384; tỉ lệ 5,25 lần."
      },
      {
       "level": "Nâng cao",
       "task": "Một bạn nói: «Cứ dùng nổi bọt cho mọi dữ liệu vì dễ viết». Dùng số liệu n = 1.024 để phản biện, nhưng cũng nêu trường hợp nổi bọt vẫn hợp lí.",
       "hint": "523.776 so với 10.240 cho thấy dữ liệu lớn không thể dùng O(n²); nhưng dãy vài phần tử, gần có thứ tự, hoặc khi dạy khái niệm đầu tiên thì nổi bọt đơn giản và đủ nhanh."
      },
      {
       "level": "Chuyên sâu",
       "task": "Thiết kế thí nghiệm đua công bằng cho ba thuật toán trên dãy ngẫu nhiên dài 100, 1.000, 10.000: nêu rõ cách đếm, số lần lặp và cách trình bày kết quả để kết luận đáng tin.",
       "hint": "Cùng dữ liệu cho mọi thuật toán, đếm so sánh bằng bộ đếm trong code thay vì bấm giờ, lặp nhiều dãy ngẫu nhiên lấy trung bình, vẽ bảng/đồ thị theo n để thấy xu hướng tăng trưởng."
      }
     ],
     "model": "raceSort",
     "status": "sau"
    }
   ]
  },
  {
   "id": 3,
   "name": "Tìm kiếm",
   "tag": "Tìm đúng thứ, nhanh nhất có thể",
   "color": "#2563eb",
   "desc": "Tìm tuần tự, nhị phân, bảng băm, cây tìm kiếm, tìm trong văn bản và chỉ mục: mỗi cách đánh đổi khác nhau giữa thời gian và bộ nhớ.",
   "status": "sau",
   "nodes": [
    {
     "code": "3.1",
     "title": "Tìm tuần tự",
     "grades": [
      3,
      4,
      5
     ],
     "goal": "Hiểu cách rà từng phần tử từ đầu đến cuối, đếm đúng số lần so sánh và biết khi nào cách tìm đơn giản này vẫn là lựa chọn hợp lí.",
     "scenario": "Thầy có 8 thẻ số chưa sắp xếp và cần tìm thẻ 42. Vì chưa biết thứ tự, em chỉ có thể lật từng thẻ từ trái sang phải cho đến khi gặp đúng thẻ.",
     "predict": {
      "q": "Với dãy 14, 27, 8, 35, 19, 42, 11, 30, tìm số 42 bằng cách rà từ trái sang phải cần bao nhiêu lần so sánh?",
      "options": [
       "5 lần, vì 42 đứng sau 5 số",
       "6 lần, vì phải kiểm tra cả chính số 42",
       "8 lần, vì lúc nào cũng phải rà hết dãy"
      ],
      "answer": 1,
      "explain": "Ta kiểm tra lần lượt 14, 27, 8, 35, 19 rồi 42: đúng 6 lần so sánh. Gặp được mục tiêu thì dừng, không cần kiểm tra 11 và 30 ở phía sau."
     },
     "misconception": {
      "wrong": "Tìm tuần tự luôn phải kiểm tra mọi phần tử, kể cả khi đã tìm thấy.",
      "right": "Thuật toán dừng ngay khi gặp phần tử cần tìm. Chỉ khi phần tử không có trong dãy, hoặc nằm ở cuối, ta mới phải kiểm tra toàn bộ n phần tử."
     },
     "links": [
      "3.2",
      "3.3",
      "7.1",
      "1.3"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Luyện vòng lặp, điều kiện dừng sớm và đếm bước trong Python."
      },
      {
       "bang": "D1",
       "why": "Dùng danh sách và vòng lặp trong Scratch để rà từng mục, rất hợp với bài tìm một tên hoặc một số trong danh sách."
      }
     ],
     "sample": {
      "problem": "Cho dãy chưa sắp xếp [14, 27, 8, 35, 19, 42, 11, 30]. Hãy tìm số 42 bằng tìm kiếm tuần tự, cho biết vị trí (đếm từ 1) và số lần so sánh.",
      "input": "dãy = [14, 27, 8, 35, 19, 42, 11, 30]; x = 42",
      "output": "Vị trí (đếm từ 1): 6\nSố lần so sánh: 6",
      "frames": [
       {
        "label": "Hình A — Dãy ban đầu, bắt đầu từ phần tử đầu tiên",
        "type": "bars",
        "items": [
         14,
         27,
         8,
         35,
         19,
         42,
         11,
         30
        ],
        "hi": [
         0
        ],
        "caption": "Dãy chưa có thứ tự nên không thể nhảy cóc; con trỏ bắt đầu ở 14, phần tử thứ nhất."
       },
       {
        "label": "Hình B — Ba lần kiểm tra đầu đều chưa trúng",
        "type": "bars",
        "items": [
         14,
         27,
         8,
         35,
         19,
         42,
         11,
         30
        ],
        "hi": [
         0,
         1,
         2
        ],
        "caption": "14 ≠ 42, 27 ≠ 42, 8 ≠ 42: đã dùng 3 lần so sánh và loại được 3 phần tử đầu."
       },
       {
        "label": "Hình C — Rà tiếp 35, 19 rồi chạm tới 42",
        "type": "bars",
        "items": [
         14,
         27,
         8,
         35,
         19,
         42,
         11,
         30
        ],
        "hi": [
         3,
         4,
         5
        ],
        "caption": "35 ≠ 42 và 19 ≠ 42 là lần so sánh thứ 4 và 5; phần tử thứ 6 chính là 42."
       },
       {
        "label": "Hình Z — Tìm thấy ở vị trí 6, dừng ngay",
        "type": "bars",
        "items": [
         14,
         27,
         8,
         35,
         19,
         42,
         11,
         30
        ],
        "hi": [
         5
        ],
        "caption": "Tổng cộng 6 lần so sánh. Hai phần tử 11 và 30 phía sau không cần kiểm tra nữa."
       }
      ],
      "formula": "Nếu phần tử cần tìm ở vị trí k (đếm từ 1) thì số lần so sánh là k. Trường hợp xấu nhất là n lần (phần tử ở cuối hoặc không có); nếu phần tử chắc chắn có mặt và mọi vị trí đều có khả năng như nhau, số lần so sánh trung bình là (n + 1) / 2. Với n = 8: xấu nhất 8 lần, trung bình 4,5 lần.",
      "proof": "Mỗi phần tử đứng trước vị trí k phải được kiểm tra đúng một lần để biết nó không phải mục tiêu, rồi kiểm tra chính phần tử ở vị trí k: tổng cộng k lần. Trung bình cộng của các vị trí 1, 2, …, n là (1 + 2 + … + n) / n = n(n + 1) / 2 / n = (n + 1) / 2. Nếu không tìm thấy, không có lí do gì để dừng sớm nên phải kiểm tra đủ n phần tử.",
      "table": {
       "head": [
        "Lần so sánh",
        "Vị trí",
        "Giá trị kiểm tra",
        "So với 42",
        "Kết quả"
       ],
       "rows": [
        [
         1,
         1,
         14,
         "14 ≠ 42",
         "Đi tiếp"
        ],
        [
         2,
         2,
         27,
         "27 ≠ 42",
         "Đi tiếp"
        ],
        [
         3,
         3,
         8,
         "8 ≠ 42",
         "Đi tiếp"
        ],
        [
         4,
         4,
         35,
         "35 ≠ 42",
         "Đi tiếp"
        ],
        [
         5,
         5,
         19,
         "19 ≠ 42",
         "Đi tiếp"
        ],
        [
         6,
         6,
         42,
         "42 = 42",
         "Tìm thấy, dừng"
        ]
       ]
      },
      "pseudo": "đặt dem ← 0\nlặp i từ 0 đến n − 1:\n    dem ← dem + 1\n    nếu a[i] = x:\n        trả về vị trí i + 1 và dem\ntrả về \"không tìm thấy\" và dem",
      "scratch": "khi bấm cờ xanh\nđặt [dem v] thành (0)\nđặt [i v] thành (1)\nđặt [tim_thay v] thành [sai]\nlặp lại cho đến khi <(i) > (độ dài của [dãy v])> hoặc <(tim_thay) = [đúng]>\n    thay đổi [dem v] một lượng (1)\n    nếu <(mục (i) của [dãy v]) = (x)> thì\n        đặt [tim_thay v] thành [đúng]\n        nói (kết hợp [Tìm thấy ở vị trí ] (i) [ sau ] (dem) [ lần so sánh]) trong (2) giây\n    không thì\n        thay đổi [i v] một lượng (1)",
      "python": "a = [14, 27, 8, 35, 19, 42, 11, 30]\nx = 42\ndem = 0\nvi_tri = -1\nfor i in range(len(a)):\n    dem += 1\n    if a[i] == x:\n        vi_tri = i\n        break\nprint(f\"Vị trí (đếm từ 1): {vi_tri + 1}\")\nprint(f\"Số lần so sánh: {dem}\")",
      "variant": "Giữ nguyên dãy nhưng tìm số 30 (ở cuối, cần 8 lần so sánh) rồi tìm số 99 (không có mặt, cũng cần 8 lần so sánh). So sánh hai trường hợp: cùng số bước nhưng kết luận khác nhau."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Cho dãy [5, 9, 2, 7, 4]. Tìm số 7 bằng tìm kiếm tuần tự: ghi lại từng lần so sánh và cho biết tổng số lần.",
       "hint": "Đếm cả lần so sánh trúng đích, và dừng ngay khi tìm thấy."
      },
      {
       "level": "Trung bình",
       "task": "Một danh sách có 40 tên chưa sắp xếp. Trường hợp xấu nhất khi tìm một tên cần bao nhiêu lần so sánh? Nếu tên chắc chắn có mặt và vị trí nào cũng có khả năng như nhau, trung bình cần bao nhiêu lần?",
       "hint": "Dùng công thức xấu nhất n và trung bình (n + 1) / 2 với n = 40."
      },
      {
       "level": "Nâng cao",
       "task": "Viết chương trình Python tìm số x trong dãy nhưng trả về vị trí của lần xuất hiện cuối cùng thay vì lần đầu tiên. Giải thích vì sao chương trình này không được dừng sớm.",
       "hint": "Quét hết dãy, mỗi lần gặp x thì cập nhật lại vị trí đã lưu."
      },
      {
       "level": "Chuyên sâu",
       "task": "Một dãy có n phần tử được tìm kiếm q lần. So sánh hai chiến lược: (1) để nguyên và tìm tuần tự mỗi lần; (2) sắp xếp một lần rồi tìm nhị phân mỗi lần. Hãy lập luận khi nào chiến lược 2 bắt đầu có lợi, dựa trên chi phí sắp xếp khoảng n·log2(n) lần so sánh.",
       "hint": "Viết tổng chi phí của mỗi chiến lược theo n và q rồi giải bất đẳng thức để tìm ngưỡng của q."
      }
     ],
     "model": "linearSearch",
     "status": "sau"
    },
    {
     "code": "3.2",
     "title": "Tìm kiếm nhị phân",
     "grades": [
      4,
      5
     ],
     "goal": "Hiểu vì sao dãy đã sắp xếp cho phép loại một nửa khoảng tìm sau mỗi lần đoán, và đếm đúng số lần đoán tối đa bằng logarit cơ số 2.",
     "scenario": "Máy giấu một số nguyên từ 1 đến 100 và chỉ trả lời «lớn hơn», «nhỏ hơn» hoặc «đúng». Đoán khôn ngoan ở giữa khoảng còn lại giúp em chắc chắn tìm ra số rất nhanh.",
     "predict": {
      "q": "Số bí mật là 73 trong khoảng 1–100. Nếu luôn đoán số ở giữa khoảng còn lại, dãy lần đoán nào là đúng?",
      "options": [
       "50 → 75 → 62 → 68 → 71 → 73",
       "50 → 75 → 63 → 69 → 72 → 73",
       "50 → 25 → 37 → 43 → 46 → 48"
      ],
      "answer": 0,
      "explain": "Giữa của 1–100 là 50 (73 lớn hơn), giữa của 51–100 là 75 (73 nhỏ hơn), giữa của 51–74 là 62, giữa của 63–74 là 68, giữa của 69–74 là 71, giữa của 72–74 là 73. Tổng cộng 6 lần đoán."
     },
     "misconception": {
      "wrong": "Tìm kiếm nhị phân dùng được trên mọi dãy, kể cả dãy chưa sắp xếp.",
      "right": "Chỉ khi dãy đã sắp xếp, một lần so sánh mới cho biết mục tiêu nằm ở nửa trái hay nửa phải. Dãy chưa sắp xếp thì nửa bị loại vẫn có thể chứa mục tiêu, nên kết luận sẽ sai."
     },
     "links": [
      "3.1",
      "4.4",
      "2.6",
      "3.4"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Bài toán đoán số và tìm trong dãy đã sắp xếp là dạng Python kinh điển: vòng lặp với hai biến biên lo, hi."
      },
      {
       "bang": "M1",
       "why": "Đếm số lần đoán tối đa cần lập luận chia đôi lặp lại và logarit cơ số 2, đúng chất toán – logic."
      },
      {
       "bang": "D1",
       "why": "Trò chơi đoán số trong Scratch dùng biến lo, hi và khối hỏi – đáp, rất hợp để dựng thành game tương tác."
      }
     ],
     "sample": {
      "problem": "Tìm số 73 trong các số nguyên từ 1 đến 100 đã sắp xếp tăng dần bằng tìm kiếm nhị phân (luôn lấy phần tử giữa, làm tròn xuống). Ghi lại đường đi các lần đoán và số lần đoán.",
      "input": "khoảng [1, 100] đã sắp xếp; x = 73",
      "output": "Đường đi: 50 → 75 → 62 → 68 → 71 → 73\nSố lần đoán: 6",
      "frames": [
       {
        "label": "Hình A — Đoán giữa khoảng 1–100",
        "type": "chips",
        "items": [
         "lo = 1",
         "mid = 50",
         "hi = 100"
        ],
        "hi": [
         1
        ],
        "caption": "Đoán 50: 73 lớn hơn nên toàn bộ nửa 1–50 bị loại, khoảng còn lại là 51–100 (50 số)."
       },
       {
        "label": "Hình B — Đoán 75 rồi 62, khoảng co lại nhanh",
        "type": "chips",
        "items": [
         "lo = 51",
         "mid = 75 → 62",
         "hi = 74"
        ],
        "hi": [
         1
        ],
        "caption": "75 quá lớn nên hi hạ xuống 74; giữa của 51–74 là 62, còn nhỏ nên lo nâng lên 63. Khoảng còn 63–74 (12 số)."
       },
       {
        "label": "Hình C — Đoán 68 rồi 71",
        "type": "chips",
        "items": [
         "lo = 69",
         "mid = 71",
         "hi = 74"
        ],
        "hi": [
         1
        ],
        "caption": "Giữa của 63–74 là 68 (còn nhỏ, lo = 69); giữa của 69–74 là 71 (còn nhỏ, lo = 72). Khoảng còn 72–74 (3 số)."
       },
       {
        "label": "Hình Z — Đoán 73, trúng đích sau 6 lần",
        "type": "chips",
        "items": [
         "lo = 72",
         "mid = 73",
         "hi = 74"
        ],
        "hi": [
         1
        ],
        "caption": "Giữa của 72–74 là 73: đúng số cần tìm. Tổng cộng 6 lần đoán, ít hơn giới hạn tối đa 7 lần."
       }
      ],
      "formula": "Với n phần tử đã sắp xếp, số lần đoán tối đa là ⌊log2(n)⌋ + 1. Với n = 100: ⌊log2(100)⌋ + 1 = 6 + 1 = 7, cũng bằng ⌈log2(101)⌉ = 7. Bài mẫu dùng 6 lần vì gặp may ở lần đoán cuối của khoảng 3 số.",
      "proof": "Mỗi lần đoán không trúng loại bỏ ít nhất một nửa số ứng viên còn lại: kích thước khoảng đi theo dãy 100 → 50 → 24 → 12 → 6 → 3 → 1 (mỗi bước tối đa bằng một nửa làm tròn xuống của bước trước, trừ bước đầu). Sau k lần đoán hụt, còn tối đa n / 2^k ứng viên; muốn còn dưới 1 ứng viên cần 2^k > n, tức k > log2(n). Với n = 100, log2(100) ≈ 6,64 nên 7 lần đoán luôn đủ, và có số bí mật buộc phải dùng đủ 7 lần (ví dụ số 100 theo quy tắc lấy giữa làm tròn xuống).",
      "table": {
       "head": [
        "Lần đoán",
        "lo",
        "hi",
        "mid = (lo + hi) // 2",
        "So với 73",
        "Khoảng còn lại"
       ],
       "rows": [
        [
         1,
         1,
         100,
         50,
         "50 < 73",
         "51–100"
        ],
        [
         2,
         51,
         100,
         75,
         "75 > 73",
         "51–74"
        ],
        [
         3,
         51,
         74,
         62,
         "62 < 73",
         "63–74"
        ],
        [
         4,
         63,
         74,
         68,
         "68 < 73",
         "69–74"
        ],
        [
         5,
         69,
         74,
         71,
         "71 < 73",
         "72–74"
        ],
        [
         6,
         72,
         74,
         73,
         "73 = 73",
         "Tìm thấy"
        ]
       ]
      },
      "pseudo": "đặt lo ← 1, hi ← 100\nlặp khi lo ≤ hi:\n    mid ← (lo + hi) // 2\n    nếu mid = x: trả về \"tìm thấy\"\n    nếu mid < x: lo ← mid + 1\n    không thì: hi ← mid − 1\ntrả về \"không tìm thấy\"",
      "scratch": "khi bấm cờ xanh\nđặt [lo v] thành (1)\nđặt [hi v] thành (100)\nlặp lại cho đến khi <(lo) > (hi)>\n    đặt [mid v] thành (làm tròn xuống của (((lo) + (hi)) / (2)))\n    hỏi (kết hợp [Số bí mật có phải là ] (mid) [?]) và đợi\n    nếu <(trả lời) = [đúng]> thì\n        dừng [tất cả v]\n    nếu <(trả lời) = [lớn hơn]> thì\n        đặt [lo v] thành ((mid) + (1))\n    không thì\n        đặt [hi v] thành ((mid) - (1))",
      "python": "lo, hi, x = 1, 100, 73\nduong_di = []\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    duong_di.append(mid)\n    if mid == x:\n        break\n    elif mid < x:\n        lo = mid + 1\n    else:\n        hi = mid - 1\nprint(\"Đường đi:\", \" → \".join(map(str, duong_di)))\nprint(\"Số lần đoán:\", len(duong_di))",
      "variant": "Đổi số bí mật thành 100: đường đi là 50 → 75 → 88 → 94 → 97 → 99 → 100, đúng 7 lần — trường hợp xấu nhất. Thử tiếp với khoảng 1–1000: tối đa ⌊log2(1000)⌋ + 1 = 10 lần đoán."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Số bí mật nằm trong 1–16. Viết đường đi đoán theo tìm kiếm nhị phân nếu số bí mật là 11, và cho biết số lần đoán.",
       "hint": "Bắt đầu ở giữa của 1–16 là 8, rồi thu hẹp khoảng sau mỗi câu trả lời."
      },
      {
       "level": "Trung bình",
       "task": "Một cuốn từ điển có 2.048 trang. Dùng tìm kiếm nhị phân theo số trang, tối đa cần mở bao nhiêu lần để tới đúng trang? Giải thích bằng phép chia đôi.",
       "hint": "2.048 = 2^11 nên số lần tối đa là 11 + 1."
      },
      {
       "level": "Nâng cao",
       "task": "Cho dãy đã sắp xếp [3, 7, 11, 18, 25, 31, 42, 56]. Viết chương trình Python tìm số 25 và số 20 bằng tìm kiếm nhị phân, in ra các chỉ số mid đã xét trong từng trường hợp.",
       "hint": "Làm việc với chỉ số lo, hi của dãy thay vì giá trị; trường hợp 20 sẽ kết thúc khi lo > hi."
      },
      {
       "level": "Chuyên sâu",
       "task": "Chứng minh rằng không một chiến lược đoán nào (kể cả không đoán ở giữa) có thể bảo đảm tìm ra số bí mật trong 1–100 với tối đa 6 lần đoán, khi máy chỉ trả lời lớn hơn / nhỏ hơn / đúng.",
       "hint": "Mỗi lần đoán hụt chia khoảng thành hai phần; đếm số lượng số bí mật tối đa mà cây quyết định sâu 6 có thể phân biệt được: 2^6 − 1 = 63 < 100."
      }
     ],
     "model": "binarySearch",
     "status": "sau"
    },
    {
     "code": "3.3",
     "title": "Bảng băm",
     "grades": [
      5
     ],
     "goal": "Hiểu hàm băm biến khóa thành địa chỉ ô, cách xử lí va chạm bằng chuỗi liên kết, và vì sao tra cứu trung bình gần như tức thì nhưng xấu nhất vẫn có thể chậm.",
     "scenario": "Thư viện xếp sách theo mã số: thay vì rà từng kệ, thủ thư tính mã số chia lấy dư cho số kệ để đi thẳng tới đúng kệ. Nếu vài cuốn cùng rơi vào một kệ, chúng xếp thành một hàng nhỏ trong kệ đó.",
     "predict": {
      "q": "Bảng có 7 ô, hàm băm h(x) = x mod 7. Các khóa 12, 19, 26 sẽ rơi vào đâu?",
      "options": [
       "Ba ô khác nhau vì ba khóa khác nhau",
       "Cùng ô 5, tạo thành một chuỗi va chạm",
       "Ô 12, ô 19 và ô 26 vì bảng có đủ ô"
      ],
      "answer": 1,
      "explain": "12 mod 7 = 5, 19 mod 7 = 5 và 26 mod 7 = 5. Ba khóa khác nhau nhưng cùng địa chỉ ô: đó là va chạm, được xử lí bằng cách nối chúng thành chuỗi trong ô 5."
     },
     "misconception": {
      "wrong": "Hàm băm tốt thì không bao giờ có va chạm, và tra cứu luôn chỉ cần đúng 1 bước.",
      "right": "Khi số khóa nhiều hơn số ô, va chạm là không tránh khỏi (nguyên lí ngăn kéo). Tra cứu phải rà thêm trong chuỗi của ô; chỉ khi các khóa trải đều, chuỗi ngắn và chi phí trung bình mới gần hằng số."
     },
     "links": [
      "3.1",
      "3.6",
      "7.1",
      "6.6"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Phép chia lấy dư, danh sách các danh sách và đếm so sánh trong chuỗi là bài Python rất hợp để luyện tư duy cấu trúc dữ liệu."
      },
      {
       "bang": "M1",
       "why": "Tính x mod 7, hệ số tải n/m và lập luận trung bình – xấu nhất là toán số học và xác suất sơ cấp."
      }
     ],
     "sample": {
      "problem": "Bảng băm có 7 ô, hàm băm h(x) = x mod 7, va chạm xử lí bằng chuỗi (nối thêm vào cuối ô). Chèn lần lượt các khóa 12, 19, 8, 26, 15, rồi tìm khóa 26. Cho biết trạng thái bảng và số lần so sánh khi tìm 26.",
      "input": "số ô m = 7; h(x) = x mod 7; khóa chèn: 12, 19, 8, 26, 15; tìm x = 26",
      "output": "0 []\n1 [8, 15]\n2 []\n3 []\n4 []\n5 [12, 19, 26]\n6 []\nTìm 26: 3 lần so sánh trong ô 5",
      "frames": [
       {
        "label": "Hình A — Bảng 7 ô trống, sẵn sàng nhận khóa",
        "type": "chips",
        "items": [
         "0: ·",
         "1: ·",
         "2: ·",
         "3: ·",
         "4: ·",
         "5: ·",
         "6: ·"
        ],
        "hi": [],
        "caption": "Mỗi khóa sẽ được hàm băm h(x) = x mod 7 gửi thẳng tới một ô, không cần rà các ô khác."
       },
       {
        "label": "Hình B — Chèn 12 và 19: va chạm đầu tiên ở ô 5",
        "type": "chips",
        "items": [
         "0: ·",
         "1: ·",
         "2: ·",
         "3: ·",
         "4: ·",
         "5: 12 → 19",
         "6: ·"
        ],
        "hi": [
         5
        ],
        "caption": "12 mod 7 = 5 và 19 mod 7 = 5: hai khóa cùng ô nên nối thành chuỗi 12 → 19 trong ô 5."
       },
       {
        "label": "Hình C — Chèn tiếp 8, 26, 15",
        "type": "chips",
        "items": [
         "0: ·",
         "1: 8 → 15",
         "2: ·",
         "3: ·",
         "4: ·",
         "5: 12 → 19 → 26",
         "6: ·"
        ],
        "hi": [
         1,
         5
        ],
        "caption": "8 và 15 cùng vào ô 1 (8 mod 7 = 1, 15 mod 7 = 1); 26 vào cuối chuỗi ô 5. Năm khóa nằm gọn trong 2 ô."
       },
       {
        "label": "Hình Z — Tìm 26: nhảy thẳng tới ô 5, rà chuỗi 3 khóa",
        "type": "chips",
        "items": [
         "0: ·",
         "1: 8 → 15",
         "2: ·",
         "3: ·",
         "4: ·",
         "5: 12 → 19 → 26",
         "6: ·"
        ],
        "hi": [
         5
        ],
        "caption": "h(26) = 5 nên chỉ rà chuỗi ô 5: so sánh 12, 19 rồi 26 — 3 lần so sánh, không đụng tới 8 và 15 ở ô 1."
       }
      ],
      "formula": "Hệ số tải α = n / m = 5 / 7 ≈ 0,71. Nếu hàm băm trải khóa đều ngẫu nhiên, độ dài chuỗi trung bình của một ô là α nên chi phí tìm trung bình là O(1 + α) — gần hằng số khi α bị giữ nhỏ. Xấu nhất, mọi khóa dồn vào một ô và tìm kiếm thoái hóa thành rà tuần tự O(n).",
      "proof": "Mỗi khóa khác, với giả thiết băm đều, có xác suất 1/m rơi cùng ô với khóa đang tìm; trong n − 1 khóa còn lại, số khóa kỳ vọng nằm cùng ô là (n − 1)/m ≈ α. Cộng thêm chính khóa cần tìm, số lần so sánh kỳ vọng bị chặn bởi 1 + α, không tăng theo n miễn là m tăng cùng n để α nhỏ. Ngược lại, nếu mọi khóa đều đồng dư modulo m (như 12, 19, 26, 33, … với m = 7), tất cả vào một ô và tìm khóa cuối cần n lần so sánh: đó là trường hợp xấu nhất O(n).",
      "table": {
       "head": [
        "Bước",
        "Khóa",
        "h(khóa) = khóa mod 7",
        "Ô đích",
        "Chuỗi trong ô sau khi chèn"
       ],
       "rows": [
        [
         1,
         12,
         "12 mod 7 = 5",
         5,
         "[12]"
        ],
        [
         2,
         19,
         "19 mod 7 = 5",
         5,
         "[12, 19]"
        ],
        [
         3,
         8,
         "8 mod 7 = 1",
         1,
         "[8]"
        ],
        [
         4,
         26,
         "26 mod 7 = 5",
         5,
         "[12, 19, 26]"
        ],
        [
         5,
         15,
         "15 mod 7 = 1",
         1,
         "[8, 15]"
        ],
        [
         "Tìm",
         26,
         "26 mod 7 = 5",
         5,
         "So sánh 12, 19, 26: 3 lần"
        ]
       ]
      },
      "pseudo": "hàm bam(x): trả về x mod m\nchèn x: nối x vào cuối chuỗi của ô bam(x)\ntìm x:\n    lặp y trong chuỗi của ô bam(x):\n        nếu y = x: trả về \"tìm thấy\"\n    trả về \"không tìm thấy\"",
      "scratch": "khi bấm cờ xanh\nđặt [ô v] thành (((x) mod (7)) + (1))\nnói (kết hợp [Khóa ] (x) [ thuộc ô số ] (ô) [ của danh sách các ô]) trong (2) giây\n// Scratch đánh số danh sách từ 1 nên phải cộng 1;\n// mỗi ô là một danh sách riêng chứa chuỗi khóa va chạm.",
      "python": "bang = [[] for _ in range(7)]\nfor khoa in [12, 19, 8, 26, 15]:\n    bang[khoa % 7].append(khoa)\nfor i, chuoi in enumerate(bang):\n    print(i, chuoi)\nx = 26\ndem = 0\nfor khoa in bang[x % 7]:\n    dem += 1\n    if khoa == x:\n        break\nprint(f\"Tìm {x}: {dem} lần so sánh trong ô {x % 7}\")",
      "variant": "Chèn thêm khóa 33 (33 mod 7 = 5) và 22 (22 mod 7 = 1): chuỗi ô 5 dài thành 4, tìm 33 cần 4 lần so sánh. Nếu tăng bảng lên 14 ô với h(x) = x mod 14, các khóa 12, 19, 26, 33 rơi vào các ô 12, 5, 12, 5 — va chạm giảm hẳn."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Bảng băm 5 ô, h(x) = x mod 5. Các khóa 7, 13, 22, 10 rơi vào những ô nào? Ô nào có va chạm?",
       "hint": "Tính phần dư khi chia mỗi khóa cho 5."
      },
      {
       "level": "Trung bình",
       "task": "Chèn lần lượt 4, 11, 18, 25 vào bảng 7 ô với h(x) = x mod 7. Vẽ trạng thái bảng và đếm số lần so sánh khi tìm 25 và khi tìm 32 (không có mặt).",
       "hint": "Cả bốn khóa đều đồng dư modulo 7; tìm khóa không có mặt phải rà hết chuỗi."
      },
      {
       "level": "Nâng cao",
       "task": "Viết chương trình Python chèn 20 khóa ngẫu nhiên vào bảng 7 ô rồi in độ dài chuỗi dài nhất. Lặp lại với bảng 29 ô và so sánh. Giải thích bằng hệ số tải α.",
       "hint": "Giữ nguyên cùng một tập khóa cho cả hai lần chạy để so sánh công bằng."
      },
      {
       "level": "Chuyên sâu",
       "task": "Một bảng băm giữ hệ số tải α ≤ 0,75 bằng cách nhân đôi số ô và băm lại toàn bộ khi bảng quá đầy. Lập luận vì sao chi phí chèn trung bình vẫn là O(1) dù thỉnh thoảng phải băm lại n khóa.",
       "hint": "Cộng chi phí các lần băm lại: n/2 + n/4 + n/8 + … < n, chia đều cho n lần chèn."
      }
     ],
     "model": "hashTable",
     "status": "sau"
    },
    {
     "code": "3.4",
     "title": "Cây tìm kiếm",
     "grades": [
      5
     ],
     "goal": "Hiểu bất biến của cây tìm kiếm nhị phân (trái nhỏ hơn, phải lớn hơn), cách chèn và tìm theo một đường đi duy nhất, và vai trò của chiều cao cây.",
     "scenario": "Mỗi học sinh đứng ở một nút: bạn nhỏ hơn đứng về phía trái, bạn lớn hơn về phía phải. Muốn tìm một bạn, em chỉ cần đi xuống theo đúng một lối, mỗi bước loại được cả một nhánh.",
     "predict": {
      "q": "Chèn lần lượt 50, 30, 70, 20, 40, 60, 80, 35 vào cây tìm kiếm nhị phân rỗng. Tìm số 35 sẽ đi qua những nút nào?",
      "options": [
       "50 → 70 → 60 → 35",
       "50 → 30 → 40 → 35",
       "50 → 30 → 20 → 35"
      ],
      "answer": 1,
      "explain": "35 < 50 nên rẽ trái tới 30; 35 > 30 nên rẽ phải tới 40; 35 < 40 nên rẽ trái tới 35. Đường đi gồm 4 nút, tức 4 lần so sánh."
     },
     "misconception": {
      "wrong": "Cây tìm kiếm nhị phân luôn nhanh như tìm kiếm nhị phân trên dãy, bất kể thứ tự chèn.",
      "right": "Tốc độ phụ thuộc chiều cao cây. Chèn theo thứ tự đã sắp xếp (10, 20, 30, 40, …) tạo thành một chuỗi thẳng như danh sách, tìm kiếm thoái hóa thành O(n). Cây cân bằng mới giữ được chiều cao khoảng log2(n)."
     },
     "links": [
      "3.2",
      "7.4",
      "4.1",
      "3.3"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Cài đặt chèn – tìm – duyệt giữa bằng Python luyện đệ quy, vòng lặp và tư duy cấu trúc dữ liệu."
      },
      {
       "bang": "M1",
       "why": "Bất biến trái < nút < phải và lập luận chiều cao tối thiểu ⌈log2(n + 1)⌉ là chứng minh toán – logic rõ ràng."
      }
     ],
     "sample": {
      "problem": "Chèn lần lượt các khóa 50, 30, 70, 20, 40, 60, 80, 35 vào cây tìm kiếm nhị phân rỗng (khóa nhỏ hơn rẽ trái, lớn hơn rẽ phải). Sau đó tìm khóa 35: ghi đường đi, số lần so sánh và dãy duyệt giữa (trái – nút – phải).",
      "input": "thứ tự chèn: 50, 30, 70, 20, 40, 60, 80, 35; tìm x = 35",
      "output": "Đường đi: 50 → 30 → 40 → 35\nSố lần so sánh: 4\nDuyệt giữa: 20, 30, 35, 40, 50, 60, 70, 80",
      "frames": [
       {
        "label": "Hình A — Chèn 50 thành gốc của cây",
        "type": "blocks",
        "items": [
         50
        ],
        "hi": [
         0
        ],
        "caption": "Khóa đầu tiên 50 làm gốc; mọi khóa nhỏ hơn sẽ ở cây con trái, lớn hơn ở cây con phải."
       },
       {
        "label": "Hình B — Chèn 30 (trái) và 70 (phải)",
        "type": "blocks",
        "items": [
         50,
         30,
         70
        ],
        "hi": [
         1,
         2
        ],
        "caption": "30 < 50 nên xuống trái, 70 > 50 nên xuống phải. Mỗi lần chèn chỉ so sánh với gốc: 1 lần."
       },
       {
        "label": "Hình C — Chèn 20, 40, 60, 80 lấp tầng lá",
        "type": "blocks",
        "items": [
         50,
         30,
         70,
         20,
         40,
         60,
         80
        ],
        "hi": [
         3,
         4,
         5,
         6
        ],
        "caption": "Cây hoàn chỉnh 3 tầng với 7 nút; mỗi khóa mới so sánh 2 lần dọc đường đi xuống vị trí lá của nó."
       },
       {
        "label": "Hình Z — Chèn 35 rồi tìm lại: đường 50 → 30 → 40 → 35",
        "type": "blocks",
        "items": [
         50,
         30,
         70,
         20,
         40,
         60,
         80,
         35
        ],
        "hi": [
         0,
         1,
         4,
         7
        ],
        "caption": "35 là con trái của 40. Tìm 35 đi đúng đường đó: 4 nút, 4 lần so sánh, trong khi rà tuần tự 8 khóa có thể cần tới 8 lần."
       }
      ],
      "formula": "Chi phí tìm kiếm bằng số nút trên đường đi từ gốc xuống, tức tối đa bằng chiều cao h của cây: O(h). Cây cân bằng với n nút có h ≈ ⌈log2(n + 1)⌉; với n = 8, h tối thiểu là ⌈log2(9)⌉ = 4 và cây trong bài đạt đúng 4 tầng. Cây thoái hóa thành chuỗi có h = n.",
      "proof": "Bất biến: mọi khóa ở cây con trái nhỏ hơn nút, mọi khóa ở cây con phải lớn hơn nút. Khi tìm x tại một nút, nếu x nhỏ hơn nút thì x không thể nằm ở cây con phải (mọi khóa ở đó đều lớn hơn nút, càng lớn hơn x), nên loại được cả cây con phải chỉ bằng một lần so sánh; tương tự cho phía còn lại. Vậy số lần so sánh bằng độ dài đường đi. Một cây nhị phân cao h tầng chứa tối đa 1 + 2 + 4 + … + 2^(h−1) = 2^h − 1 nút, nên chứa n nút cần 2^h − 1 ≥ n, tức h ≥ log2(n + 1).",
      "table": {
       "head": [
        "Bước",
        "Khóa chèn",
        "Đường đi khi chèn",
        "Số lần so sánh",
        "Vị trí mới"
       ],
       "rows": [
        [
         1,
         50,
         "(cây rỗng)",
         0,
         "Gốc"
        ],
        [
         2,
         30,
         "50",
         1,
         "Con trái của 50"
        ],
        [
         3,
         70,
         "50",
         1,
         "Con phải của 50"
        ],
        [
         4,
         20,
         "50 → 30",
         2,
         "Con trái của 30"
        ],
        [
         5,
         40,
         "50 → 30",
         2,
         "Con phải của 30"
        ],
        [
         6,
         60,
         "50 → 70",
         2,
         "Con trái của 70"
        ],
        [
         7,
         80,
         "50 → 70",
         2,
         "Con phải của 70"
        ],
        [
         8,
         35,
         "50 → 30 → 40",
         3,
         "Con trái của 40"
        ],
        [
         "Tìm",
         35,
         "50 → 30 → 40 → 35",
         4,
         "Tìm thấy"
        ]
       ]
      },
      "pseudo": "chèn x vào cây:\n    nếu cây rỗng: x thành gốc\n    không thì đi xuống: x nhỏ hơn nút thì rẽ trái,\n        lớn hơn thì rẽ phải, tới chỗ trống thì gắn x\ntìm x:\n    bắt đầu ở gốc\n    lặp khi nút hiện tại tồn tại:\n        nếu x = nút: trả về \"tìm thấy\"\n        nếu x < nút: đi sang con trái\n        không thì: đi sang con phải\n    trả về \"không tìm thấy\"",
      "scratch": "// Scratch không có sẵn cấu trúc cây; mô phỏng bằng 3 danh sách song song:\n// khóa[i], trái[i], phải[i] lưu chỉ số nút con (0 nghĩa là trống)\nkhi bấm cờ xanh\nđặt [nút v] thành (1)  // nút gốc\nlặp lại cho đến khi <(nút) = (0)>\n    nếu <(x) = (mục (nút) của [khóa v])> thì\n        nói [Tìm thấy!] trong (2) giây\n        dừng [tất cả v]\n    nếu <(x) < (mục (nút) của [khóa v])> thì\n        đặt [nút v] thành (mục (nút) của [trái v])\n    không thì\n        đặt [nút v] thành (mục (nút) của [phải v])",
      "python": "class Nut:\n    def __init__(self, khoa):\n        self.khoa = khoa\n        self.trai = None\n        self.phai = None\n\ndef chen(goc, x):\n    if goc is None:\n        return Nut(x)\n    nut = goc\n    while True:\n        if x < nut.khoa:\n            if nut.trai is None:\n                nut.trai = Nut(x)\n                return goc\n            nut = nut.trai\n        else:\n            if nut.phai is None:\n                nut.phai = Nut(x)\n                return goc\n            nut = nut.phai\n\ndef duyet_giua(nut, ket_qua):\n    if nut is not None:\n        duyet_giua(nut.trai, ket_qua)\n        ket_qua.append(nut.khoa)\n        duyet_giua(nut.phai, ket_qua)\n\ngoc = None\nfor khoa in [50, 30, 70, 20, 40, 60, 80, 35]:\n    goc = chen(goc, khoa)\n\nx = 35\nduong_di = []\nnut = goc\nwhile nut is not None:\n    duong_di.append(nut.khoa)\n    if x == nut.khoa:\n        break\n    nut = nut.trai if x < nut.khoa else nut.phai\n\nket_qua = []\nduyet_giua(goc, ket_qua)\nprint(\"Đường đi:\", \" → \".join(map(str, duong_di)))\nprint(\"Số lần so sánh:\", len(duong_di))\nprint(\"Duyệt giữa:\", \", \".join(map(str, ket_qua)))",
      "variant": "Chèn cùng 8 khóa theo thứ tự tăng dần 20, 30, 35, 40, 50, 60, 70, 80: cây thành một chuỗi nghiêng phải cao 8 tầng, tìm 80 cần 8 lần so sánh. So sánh với cây cân bằng ở bài mẫu để thấy thứ tự chèn quyết định chiều cao."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Chèn lần lượt 10, 5, 15, 3, 7 vào cây tìm kiếm nhị phân rỗng. Vẽ cây và ghi đường đi khi tìm 7.",
       "hint": "Mỗi khóa mới đi xuống từ gốc: nhỏ hơn rẽ trái, lớn hơn rẽ phải."
      },
      {
       "level": "Trung bình",
       "task": "Một cây tìm kiếm nhị phân cân bằng chứa 31 khóa. Tối đa cần bao nhiêu lần so sánh để tìm một khóa? Nếu 31 khóa được chèn theo thứ tự tăng dần thì tối đa là bao nhiêu?",
       "hint": "31 = 2^5 − 1 nên cây đầy có 5 tầng; chèn tăng dần tạo chuỗi dài 31."
      },
      {
       "level": "Nâng cao",
       "task": "Viết hàm Python đếm số nút và tính chiều cao của cây tìm kiếm nhị phân bằng đệ quy. Kiểm tra trên cây của bài mẫu: kết quả phải là 8 nút, cao 4 tầng.",
       "hint": "Chiều cao của cây rỗng là 0; chiều cao của nút là 1 + max(chiều cao trái, chiều cao phải)."
      },
      {
       "level": "Chuyên sâu",
       "task": "Chứng minh duyệt giữa (trái – nút – phải) của cây tìm kiếm nhị phân luôn cho dãy khóa tăng dần. Sau đó giải thích vì sao cây cân bằng tự điều chỉnh (như AVL) giữ được chi phí tìm O(log n) kể cả khi chèn theo thứ tự tăng dần.",
       "hint": "Dùng quy nạp theo bất biến trái < nút < phải; cây AVL xoay nút khi hai phía lệch chiều cao quá 1."
      }
     ],
     "model": "bst",
     "status": "sau"
    },
    {
     "code": "3.5",
     "title": "Tìm trong văn bản",
     "grades": [
      4,
      5
     ],
     "goal": "Hiểu thuật toán tìm mẫu ngây thơ (trượt cửa sổ, so sánh từng kí tự), đếm đúng số lần so sánh kí tự và nhận ra điểm lãng phí khi phải quay lui.",
     "scenario": "Em tìm cụm chữ «ABABC» trong một dòng kí tự dài. Cách tự nhiên nhất là đặt mẫu lên từng vị trí của dòng, so sánh từng kí tự, lệch ở đâu thì trượt mẫu sang phải một ô và thử lại.",
     "predict": {
      "q": "Tìm mẫu P = «ABABC» trong văn bản T = «ABABABC» bằng cách trượt cửa sổ từng ô và so sánh từ đầu mẫu. Tổng số lần so sánh kí tự tới khi tìm thấy là bao nhiêu?",
      "options": [
       "5 lần, vì mẫu dài 5 kí tự",
       "11 lần, vì hai vị trí đầu thất bại sau 5 và 1 lần so sánh",
       "15 lần, vì phải thử mọi vị trí với đủ 5 kí tự"
      ],
      "answer": 1,
      "explain": "Ở vị trí 0: A, B, A, B khớp, kí tự thứ 5 lệch (A ≠ C) — 5 lần. Ở vị trí 1: B ≠ A ngay — 1 lần. Ở vị trí 2: cả 5 kí tự khớp — 5 lần. Tổng 5 + 1 + 5 = 11 lần so sánh."
     },
     "misconception": {
      "wrong": "Tìm mẫu trong văn bản dài n, mẫu dài m luôn tốn đúng n lần so sánh kí tự.",
      "right": "Thuật toán ngây thơ có thể tốn tới (n − m + 1) × m lần so sánh vì mỗi vị trí trượt có thể khớp gần hết mẫu rồi mới lệch, và phần đã khớp bị kiểm tra lại từ đầu ở vị trí tiếp theo."
     },
     "links": [
      "3.1",
      "3.6",
      "1.3",
      "8.5"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Vòng lặp lồng nhau trên chuỗi, đếm so sánh kí tự và xử lí chỉ số là bài Python điển hình về chuỗi."
      },
      {
       "bang": "M1",
       "why": "Chặn trên (n − m + 1) × m và ví dụ xấu nhất là lập luận đếm tổ hợp, đúng chất toán – logic."
      },
      {
       "bang": "D1",
       "why": "Khối «kí tự thứ … của chuỗi» trong Scratch cho phép so sánh từng kí tự và dựng trò chơi tìm từ."
      }
     ],
     "sample": {
      "problem": "Cho văn bản T = «ABABABC» (n = 7) và mẫu P = «ABABC» (m = 5). Tìm lần xuất hiện đầu tiên của P trong T bằng thuật toán ngây thơ: đặt mẫu tại từng vị trí bắt đầu, so sánh kí tự từ trái sang phải, lệch thì trượt sang phải 1 ô. Đếm tổng số lần so sánh kí tự.",
      "input": "T = \"ABABABC\"; P = \"ABABC\"",
      "output": "Vị trí bắt đầu (đếm từ 1): 3\nSố lần so sánh kí tự: 11",
      "frames": [
       {
        "label": "Hình A — Đặt mẫu tại vị trí bắt đầu 0",
        "type": "chips",
        "items": [
         "A",
         "B",
         "A",
         "B",
         "A",
         "B",
         "C"
        ],
        "hi": [
         0,
         1,
         2,
         3,
         4
        ],
        "caption": "Cửa sổ phủ 5 kí tự đầu «ABABA» để so với mẫu «ABABC»: bốn kí tự đầu khớp nhau."
       },
       {
        "label": "Hình B — Lệch ở kí tự thứ 5 sau 5 lần so sánh",
        "type": "chips",
        "items": [
         "A",
         "B",
         "A",
         "B",
         "A",
         "B",
         "C"
        ],
        "hi": [
         4
        ],
        "caption": "Kí tự thứ 5 của văn bản là A nhưng mẫu cần C: thất bại sau 5 lần so sánh, trượt mẫu sang phải 1 ô."
       },
       {
        "label": "Hình C — Vị trí bắt đầu 1 lệch ngay kí tự đầu",
        "type": "chips",
        "items": [
         "A",
         "B",
         "A",
         "B",
         "A",
         "B",
         "C"
        ],
        "hi": [
         1
        ],
        "caption": "B ≠ A nên chỉ tốn 1 lần so sánh (tổng đã 6). Trượt tiếp sang vị trí bắt đầu 2."
       },
       {
        "label": "Hình Z — Khớp toàn bộ mẫu tại vị trí bắt đầu 2",
        "type": "chips",
        "items": [
         "A",
         "B",
         "A",
         "B",
         "A",
         "B",
         "C"
        ],
        "hi": [
         2,
         3,
         4,
         5,
         6
        ],
        "caption": "«ABABC» khớp đủ 5 kí tự: thêm 5 lần so sánh, tổng cộng 11 lần. Mẫu bắt đầu ở kí tự thứ 3 của văn bản."
       }
      ],
      "formula": "Số vị trí bắt đầu có thể thử là n − m + 1, mỗi vị trí so sánh tối đa m kí tự, nên chi phí xấu nhất là (n − m + 1) × m lần so sánh. Với n = 7, m = 5: tối đa 3 × 5 = 15 lần; bài mẫu dùng 11 lần.",
      "proof": "Mẫu dài m đặt trong văn bản dài n chỉ có thể bắt đầu tại các vị trí 0, 1, …, n − m, tổng cộng n − m + 1 vị trí. Tại mỗi vị trí, thuật toán so sánh tối đa m kí tự trước khi hoặc khớp toàn bộ hoặc gặp chỗ lệch. Nhân hai con số được chặn trên (n − m + 1) × m. Chặn này đạt được thật: với T = «AAAAAB» và P = «AAAB», hai vị trí đầu mỗi vị trí tốn 4 lần so sánh rồi mới lệch, vị trí cuối khớp sau 4 lần, tổng 12 = (6 − 4 + 1) × 4 lần.",
      "table": {
       "head": [
        "Vị trí bắt đầu (từ 0)",
        "Đoạn văn bản dưới cửa sổ",
        "So sánh từng kí tự",
        "Số lần so sánh",
        "Cộng dồn"
       ],
       "rows": [
        [
         0,
         "ABABA",
         "A=A, B=B, A=A, B=B, A≠C",
         5,
         5
        ],
        [
         1,
         "BABAB",
         "B≠A",
         1,
         6
        ],
        [
         2,
         "ABABC",
         "A=A, B=B, A=A, B=B, C=C",
         5,
         11
        ]
       ]
      },
      "pseudo": "lặp i từ 0 đến n − m:\n    đặt khop ← đúng\n    lặp j từ 0 đến m − 1:\n        nếu T[i + j] ≠ P[j]:\n            khop ← sai; thoát vòng trong\n    nếu khop: trả về vị trí i\ntrả về \"không tìm thấy\"",
      "scratch": "khi bấm cờ xanh\nđặt [i v] thành (1)\nlặp lại cho đến khi <(i) > ((độ dài của (T)) - (độ dài của (P)) + (1))>\n    đặt [j v] thành (1)\n    đặt [khop v] thành [đúng]\n    lặp lại cho đến khi <(j) > (độ dài của (P))> hoặc <(khop) = [sai]>\n        nếu <(kí tự thứ ((i) + (j) - (1)) của (T)) ≠ (kí tự thứ (j) của (P))> thì\n            đặt [khop v] thành [sai]\n        thay đổi [j v] một lượng (1)\n    nếu <(khop) = [đúng]> thì\n        nói (kết hợp [Mẫu bắt đầu ở kí tự ] (i)) trong (2) giây\n        dừng [tất cả v]\n    thay đổi [i v] một lượng (1)",
      "python": "T = \"ABABABC\"\nP = \"ABABC\"\ndem = 0\nvi_tri = -1\nfor i in range(len(T) - len(P) + 1):\n    khop = True\n    for j in range(len(P)):\n        dem += 1\n        if T[i + j] != P[j]:\n            khop = False\n            break\n    if khop:\n        vi_tri = i\n        break\nprint(f\"Vị trí bắt đầu (đếm từ 1): {vi_tri + 1}\")\nprint(f\"Số lần so sánh kí tự: {dem}\")",
      "variant": "Tìm P = «AAAB» trong T = «AAAAAB»: cả ba vị trí bắt đầu đều tốn 4 lần so sánh, tổng 12 lần — đúng chặn xấu nhất. Thuật toán KMP tránh quay lui bằng cách nhớ phần mẫu đã khớp, đưa chi phí xuống O(n + m); đó là hướng mở rộng tự nhiên của nút này."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Tìm mẫu «CAT» trong văn bản «SCATTER» bằng thuật toán ngây thơ. Ghi từng vị trí bắt đầu đã thử và tổng số lần so sánh kí tự.",
       "hint": "Vị trí bắt đầu 0 lệch ngay; mẫu khớp tại vị trí bắt đầu 1."
      },
      {
       "level": "Trung bình",
       "task": "Văn bản dài 1.000 kí tự, mẫu dài 10 kí tự. Thuật toán ngây thơ tốn tối đa bao nhiêu lần so sánh kí tự? Khi nào con số tối đa này thực sự xảy ra?",
       "hint": "Dùng (n − m + 1) × m = 991 × 10; nghĩ tới văn bản toàn chữ A và mẫu gần toàn chữ A."
      },
      {
       "level": "Nâng cao",
       "task": "Viết chương trình Python tìm mọi vị trí xuất hiện của mẫu P trong T, kể cả các lần xuất hiện chồng lấp nhau (ví dụ P = «ANA» trong T = «BANANA» xuất hiện tại vị trí 1 và 3 tính từ 0).",
       "hint": "Không dừng khi tìm thấy; sau mỗi vị trí bắt đầu, luôn trượt sang phải đúng 1 ô."
      },
      {
       "level": "Chuyên sâu",
       "task": "Giải thích ý tưởng của thuật toán KMP: vì sao khi lệch ở kí tự thứ j của mẫu, ta không cần quay lại đầu mẫu mà có thể trượt mẫu đi một đoạn tính trước được? Minh họa với mẫu «ABABC» khi đã khớp «ABAB» rồi lệch.",
       "hint": "Tiền tố «AB» của phần đã khớp «ABAB» cũng là hậu tố của nó, nên mẫu chỉ cần trượt 2 ô thay vì quay lui."
      }
     ],
     "model": "textSearch",
     "status": "sau"
    },
    {
     "code": "3.6",
     "title": "Chỉ mục",
     "grades": [
      4,
      5
     ],
     "goal": "Hiểu chỉ mục ngược (từ khóa → danh sách tài liệu) đổi chi phí trả trước lấy tốc độ tra cứu, và tính đúng điểm hòa vốn giữa quét toàn bộ và tra chỉ mục.",
     "scenario": "Thư viện trường có 10.000 cuốn sách. Mỗi lần tìm sách về «Robot», quét từng cuốn thì quá chậm. Thủ thư lập sẵn một cuốn sổ chỉ mục: tra chữ «Robot» là thấy ngay danh sách mã sách, như mục lục cuối sách giáo khoa.",
     "predict": {
      "q": "Thư viện có 10.000 cuốn sách, trong đó 37 cuốn về chủ đề Robot. Đã có sẵn chỉ mục ngược. Để lấy danh sách sách Robot, cách tra chỉ mục cần đọc khoảng bao nhiêu mục, so với quét toàn bộ?",
      "options": [
       "10.000 mục, bằng quét toàn bộ",
       "38 mục: 1 lần tra sổ chỉ mục cộng 37 mã sách kết quả",
       "37.000 mục, vì phải đọc chỉ mục của mọi cuốn sách"
      ],
      "answer": 1,
      "explain": "Quét toàn bộ phải kiểm tra cả 10.000 cuốn. Tra chỉ mục chỉ cần 1 lần mở đúng mục «Robot» rồi đọc 37 mã sách trong danh sách: 38 thao tác đọc, ít hơn khoảng 263 lần."
     },
     "misconception": {
      "wrong": "Chỉ mục luôn nhanh hơn trong mọi tình huống, kể cả chỉ tra cứu đúng một lần.",
      "right": "Lập chỉ mục tốn chi phí trả trước (ở đây đọc 10.000 cuốn để ghi sổ) và tốn bộ nhớ lưu trữ. Nếu chỉ tra một lần duy nhất, tổng chi phí còn cao hơn quét thẳng; chỉ mục chỉ thắng khi tra cứu lặp lại nhiều lần."
     },
     "links": [
      "3.3",
      "3.5",
      "6.6",
      "8.5"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Dựng chỉ mục ngược bằng từ điển Python (từ khóa → danh sách) và so sánh chi phí là bài lập trình dữ liệu rất thực tế."
      },
      {
       "bang": "M1",
       "why": "Lập phương trình hòa vốn giữa hai chiến lược và giải tìm số lần tra cứu tối thiểu là toán ứng dụng rõ ràng."
      }
     ],
     "sample": {
      "problem": "Thư viện có 10.000 cuốn sách, mỗi cuốn thuộc đúng một chủ đề chính. Có 37 cuốn thuộc chủ đề Robot. So sánh hai cách lấy danh sách sách Robot: (1) quét toàn bộ 10.000 cuốn mỗi lần tra; (2) lập chỉ mục ngược một lần (đọc 10.000 cuốn ghi vào sổ), mỗi lần tra đọc 1 mục chỉ mục cộng danh sách kết quả. Tính chi phí cho 1, 2 và 10 lần tra cứu, và cho biết từ lần tra thứ mấy chỉ mục bắt đầu có lợi.",
      "input": "tổng số sách n = 10.000; số sách Robot = 37; mỗi sách một chủ đề chính",
      "output": "Quét toàn bộ mỗi lần tra: 10000\nTra chỉ mục mỗi lần: 38\nNhanh hơn khoảng 263,2 lần\n1 lần tra: quét = 10000, chỉ mục = 10038\n2 lần tra: quét = 20000, chỉ mục = 10076\n10 lần tra: quét = 100000, chỉ mục = 10380",
      "frames": [
       {
        "label": "Hình A — Quét toàn bộ: kiểm tra từng cuốn trong 10.000 cuốn",
        "type": "chips",
        "items": [
         "S0001",
         "S0002",
         "S0003",
         "…",
         "S10000"
        ],
        "hi": [
         0,
         1,
         2,
         4
        ],
        "caption": "Không có chỉ mục, mỗi lần tìm sách Robot phải mở kiểm tra cả 10.000 cuốn, kể cả 9.963 cuốn không liên quan."
       },
       {
        "label": "Hình B — Lập chỉ mục ngược một lần: chủ đề → danh sách mã sách",
        "type": "flow",
        "items": [
         "Robot → 37 mã sách",
         "Toán → danh sách mã",
         "Truyện → danh sách mã",
         "Khoa học → danh sách mã"
        ],
        "hi": [
         0
        ],
        "caption": "Đọc 10.000 cuốn một lần duy nhất để ghi sổ: mỗi chủ đề trỏ tới danh sách mã sách thuộc chủ đề đó."
       },
       {
        "label": "Hình C — Tra «Robot»: mở đúng một mục, đọc 37 mã sách",
        "type": "chips",
        "items": [
         "Tra mục Robot (1)",
         "Mã sách 1",
         "Mã sách 2",
         "…",
         "Mã sách 37"
        ],
        "hi": [
         0
        ],
        "caption": "Mỗi lần tra chỉ tốn 1 lần mở sổ cộng 37 mã sách kết quả: 38 thao tác đọc thay vì 10.000."
       },
       {
        "label": "Hình Z — Hòa vốn từ lần tra thứ 2, thắng lớn khi tra nhiều lần",
        "type": "flow",
        "items": [
         "1 lần tra: 10038 > 10000",
         "2 lần tra: 10076 < 20000",
         "10 lần tra: 10380 << 100000"
        ],
        "hi": [
         1,
         2
        ],
        "caption": "Lần tra đầu tiên chỉ mục còn đắt hơn vì phải trả chi phí lập sổ; từ lần tra thứ 2 trở đi chỉ mục thắng, và càng tra nhiều càng thắng đậm."
       }
      ],
      "formula": "Quét toàn bộ: mỗi lần tra tốn n thao tác, q lần tra tốn q × n. Chỉ mục: lập sổ tốn n một lần, mỗi lần tra tốn 1 + k (k là số kết quả), tổng q lần là n + q × (1 + k). Chỉ mục có lợi khi n + q(1 + k) < q·n, tức q > n / (n − 1 − k). Với n = 10.000, k = 37: q > 10000 / 9962 ≈ 1,004, nên từ lần tra thứ 2 chỉ mục đã thắng.",
      "proof": "Bất đẳng thức n + q(1 + k) < q·n tương đương n < q(n − 1 − k), chia hai vế cho (n − 1 − k) dương được q > n / (n − 1 − k). Thay số: 10000 / 9962 ≈ 1,004. Vì q nguyên nên q ≥ 2 là đủ: kiểm tra trực tiếp, 2 lần tra quét tốn 20.000 còn chỉ mục tốn 10.000 + 2 × 38 = 10.076. Mỗi lần tra thêm, quét tốn thêm 10.000 trong khi chỉ mục chỉ tốn thêm 38, nên khoảng cách chỉ nới rộng thêm — chỉ mục không bao giờ thua lại sau điểm hòa vốn. (Mô hình giả thiết mỗi sách một chủ đề chính; sách nhiều chủ đề làm sổ chỉ mục to hơn nhưng nguyên lí hòa vốn không đổi.)",
      "table": {
       "head": [
        "Số lần tra q",
        "Quét toàn bộ: q × 10000",
        "Chỉ mục: 10000 + q × 38",
        "Cách rẻ hơn"
       ],
       "rows": [
        [
         1,
         10000,
         10038,
         "Quét toàn bộ (sát nút)"
        ],
        [
         2,
         20000,
         10076,
         "Chỉ mục"
        ],
        [
         10,
         100000,
         10380,
         "Chỉ mục (ít hơn khoảng 9,6 lần)"
        ],
        [
         100,
         1000000,
         13800,
         "Chỉ mục (ít hơn khoảng 72 lần)"
        ]
       ]
      },
      "pseudo": "lập chỉ mục:\n    với mỗi tài liệu d:\n        thêm mã của d vào danh sách của chỉ_mục[chủ_đề(d)]\ntra cứu từ khóa w:\n    trả về chỉ_mục[w]   // không quét các tài liệu khác",
      "scratch": "// Mô phỏng chỉ mục bằng hai danh sách song song:\n// [từ khóa v] và [danh sách mã v] cùng vị trí\nkhi bấm cờ xanh\nđặt [vị trí v] thành (vị trí của [Robot] trong [từ khóa v])\nnói (mục (vị trí) của [danh sách mã v]) trong (3) giây\n// Tra một lần là ra ngay danh sách, không rà từng cuốn sách.",
      "python": "n = 10000\nket_qua = 37\nquet = n\ntra = 1 + ket_qua\nprint(f\"Quét toàn bộ mỗi lần tra: {quet}\")\nprint(f\"Tra chỉ mục mỗi lần: {tra}\")\nti_le = f\"{quet / tra:.1f}\".replace(\".\", \",\")\nprint(f\"Nhanh hơn khoảng {ti_le} lần\")\nfor q in [1, 2, 10]:\n    print(f\"{q} lần tra: quét = {q * quet}, chỉ mục = {n + q * tra}\")",
      "variant": "Nếu chủ đề Robot chỉ có 3 cuốn trong 10.000 cuốn, mỗi lần tra chỉ mục tốn 4 thao tác và hòa vốn vẫn từ lần tra thứ 2. Ngược lại, nếu một chủ đề chứa tới 9.000 cuốn, tra chỉ mục tốn 9.001 thao tác mỗi lần — gần bằng quét toàn bộ, chỉ mục gần như vô ích cho chủ đề đó."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Một lớp có 35 học sinh, sổ điểm ghi theo từng em. Cô giáo lập chỉ mục theo tổ: mỗi tổ trỏ tới danh sách học sinh của tổ. Tổ 2 có 9 em. Lấy danh sách tổ 2 bằng quét toàn bộ tốn bao nhiêu thao tác kiểm tra, bằng tra chỉ mục tốn bao nhiêu?",
       "hint": "Quét: 35; chỉ mục: 1 lần tra cộng 9 tên kết quả."
      },
      {
       "level": "Trung bình",
       "task": "Kho ảnh có 5.000 tấm, 120 tấm chụp biển. Lập chỉ mục theo địa điểm tốn một lần đọc 5.000 tấm; mỗi lần tra «biển» tốn 1 + 120 thao tác. Sau bao nhiêu lần tra thì chỉ mục bắt đầu rẻ hơn quét toàn bộ?",
       "hint": "Giải 5000 + q × 121 < q × 5000 để tìm q nguyên nhỏ nhất."
      },
      {
       "level": "Nâng cao",
       "task": "Cho danh sách tài liệu dạng (mã, chủ đề) trong Python, hãy dựng chỉ mục ngược bằng từ điển rồi viết hàm tra cứu trả về danh sách mã theo chủ đề. Đo số thao tác của tra chỉ mục so với quét toàn bộ trên dữ liệu tự tạo 1.000 tài liệu.",
       "hint": "Dùng dict.setdefault(chu_de, []).append(ma) khi dựng chỉ mục."
      },
      {
       "level": "Chuyên sâu",
       "task": "Chỉ mục phải cập nhật mỗi khi thêm hoặc xóa tài liệu, và tốn bộ nhớ lưu trữ. Phân tích đánh đổi: với một kho dữ liệu thay đổi liên tục nhưng ít được tra cứu, vì sao quét toàn bộ đôi khi vẫn là lựa chọn đúng? Liên hệ với nguyên lí đánh đổi thời gian – bộ nhớ.",
       "hint": "Cộng thêm chi phí cập nhật chỉ mục vào vế chi phí của chỉ mục rồi xét lại bất đẳng thức hòa vốn."
      }
     ],
     "model": "indexLookup",
     "status": "sau"
    }
   ]
  },
  {
   "id": 4,
   "name": "Đệ quy & chia để trị",
   "tag": "Bài lớn tự thu nhỏ",
   "color": "#7c3aed",
   "desc": "Đệ quy, tháp Hà Nội, Fibonacci, chia để trị, quay lui và memo: thuật toán tự gọi chính mình trên bài toán nhỏ hơn.",
   "status": "khung",
   "nodes": [
    {
     "code": "4.1",
     "title": "Đệ quy là gì",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Một hàm tự gọi chính mình thì bao giờ dừng, và vì sao không chạy mãi mãi?",
     "big": "Một hàm tự gọi chính mình thì bao giờ dừng, và vì sao không chạy mãi mãi?",
     "stage": 2
    },
    {
     "code": "4.2",
     "title": "Tháp Hà Nội",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Chuyển 64 đĩa cần bao nhiêu bước, và công thức 2^n − 1 sinh ra từ đâu?",
     "big": "Chuyển 64 đĩa cần bao nhiêu bước, và công thức 2^n − 1 sinh ra từ đâu?",
     "stage": 2
    },
    {
     "code": "4.3",
     "title": "Dãy Fibonacci",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Vì sao tính Fibonacci bằng đệ quy thẳng lại chậm khủng khiếp?",
     "big": "Vì sao tính Fibonacci bằng đệ quy thẳng lại chậm khủng khiếp?",
     "stage": 2
    },
    {
     "code": "4.4",
     "title": "Chia để trị",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Chia bài toán làm đôi giúp tiết kiệm bao nhiêu công việc?",
     "big": "Chia bài toán làm đôi giúp tiết kiệm bao nhiêu công việc?",
     "stage": 2
    },
    {
     "code": "4.5",
     "title": "Quay lui",
     "grades": [
      5
     ],
     "status": "khung",
     "goal": "Thử mọi khả năng một cách thông minh: khi nào nên quay lui sớm?",
     "big": "Thử mọi khả năng một cách thông minh: khi nào nên quay lui sớm?",
     "stage": 2
    },
    {
     "code": "4.6",
     "title": "Memo — ghi nhớ kết quả",
     "grades": [
      5
     ],
     "status": "khung",
     "goal": "Ghi lại đáp án đã tính giúp thuật toán nhanh lên bao nhiêu lần?",
     "big": "Ghi lại đáp án đã tính giúp thuật toán nhanh lên bao nhiêu lần?",
     "stage": 2
    }
   ]
  },
  {
   "id": 5,
   "name": "Đồ thị & đường đi",
   "tag": "Bản đồ của mọi kết nối",
   "color": "#d97706",
   "desc": "Đỉnh, cạnh, lan sóng BFS, đi sâu DFS, Dijkstra, A* và mê cung: tìm đường trong thế giới đầy ngã rẽ.",
   "status": "khung",
   "nodes": [
    {
     "code": "5.1",
     "title": "Đỉnh và cạnh",
     "grades": [
      3,
      4,
      5
     ],
     "status": "khung",
     "goal": "Bản đồ, mạng bạn bè, sơ đồ trường học có điểm chung gì?",
     "big": "Bản đồ, mạng bạn bè, sơ đồ trường học có điểm chung gì?",
     "stage": 2
    },
    {
     "code": "5.2",
     "title": "Lan sóng BFS",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Sóng lan từng lớp tìm đường ngắn nhất trong mê cung thế nào?",
     "big": "Sóng lan từng lớp tìm đường ngắn nhất trong mê cung thế nào?",
     "stage": 2
    },
    {
     "code": "5.3",
     "title": "Đi sâu DFS",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Đi sâu một đường tới cùng rồi quay lại khác lan sóng ở đâu?",
     "big": "Đi sâu một đường tới cùng rồi quay lại khác lan sóng ở đâu?",
     "stage": 2
    },
    {
     "code": "5.4",
     "title": "Đường ngắn nhất Dijkstra",
     "grades": [
      5
     ],
     "status": "khung",
     "goal": "Khi mỗi con đường có độ dài khác nhau, tìm đường ngắn nhất ra sao?",
     "big": "Khi mỗi con đường có độ dài khác nhau, tìm đường ngắn nhất ra sao?",
     "stage": 2
    },
    {
     "code": "5.5",
     "title": "Dẫn đường A*",
     "grades": [
      5
     ],
     "status": "khung",
     "goal": "Bản đồ chỉ đường đoán hướng đích để tìm nhanh hơn thế nào?",
     "big": "Bản đồ chỉ đường đoán hướng đích để tìm nhanh hơn thế nào?",
     "stage": 2
    },
    {
     "code": "5.6",
     "title": "Mê cung thoát hiểm",
     "grades": [
      3,
      4,
      5
     ],
     "status": "khung",
     "goal": "Chiến lược nào chắc chắn thoát mọi mê cung?",
     "big": "Chiến lược nào chắc chắn thoát mọi mê cung?",
     "stage": 2
    }
   ]
  },
  {
   "id": 6,
   "name": "Tối ưu & tham lam",
   "tag": "Chọn tốt nhất trong giới hạn",
   "color": "#0891b2",
   "desc": "Tham lam, đổi tiền, ba lô, xếp lịch, quy hoạch động và đánh đổi thời gian – bộ nhớ: nghệ thuật chọn giải pháp tốt nhất.",
   "status": "khung",
   "nodes": [
    {
     "code": "6.1",
     "title": "Tham lam từng bước",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Luôn chọn tốt nhất trước mắt có luôn cho kết quả tốt nhất cuối cùng?",
     "big": "Luôn chọn tốt nhất trước mắt có luôn cho kết quả tốt nhất cuối cùng?",
     "stage": 3
    },
    {
     "code": "6.2",
     "title": "Đổi tiền ít xu nhất",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Đổi tiền với ít xu nhất: tham lam đúng với mệnh giá nào, sai với mệnh giá nào?",
     "big": "Đổi tiền với ít xu nhất: tham lam đúng với mệnh giá nào, sai với mệnh giá nào?",
     "stage": 3
    },
    {
     "code": "6.3",
     "title": "Ba lô chọn đồ",
     "grades": [
      5
     ],
     "status": "khung",
     "goal": "Ba lô có hạn, chọn đồ nào để giá trị lớn nhất?",
     "big": "Ba lô có hạn, chọn đồ nào để giá trị lớn nhất?",
     "stage": 3
    },
    {
     "code": "6.4",
     "title": "Xếp lịch không trùng",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Xếp được nhiều buổi học nhất trong một phòng bằng cách nào?",
     "big": "Xếp được nhiều buổi học nhất trong một phòng bằng cách nào?",
     "stage": 3
    },
    {
     "code": "6.5",
     "title": "Quy hoạch động",
     "grades": [
      5
     ],
     "status": "khung",
     "goal": "Chia bài toán thành bài con chồng nhau và tái dùng đáp án thế nào?",
     "big": "Chia bài toán thành bài con chồng nhau và tái dùng đáp án thế nào?",
     "stage": 3
    },
    {
     "code": "6.6",
     "title": "Đánh đổi thời gian – bộ nhớ",
     "grades": [
      5
     ],
     "status": "khung",
     "goal": "Tốn thêm bộ nhớ để chạy nhanh hơn: khi nào đáng, khi nào không?",
     "big": "Tốn thêm bộ nhớ để chạy nhanh hơn: khi nào đáng, khi nào không?",
     "stage": 3
    }
   ]
  },
  {
   "id": 7,
   "name": "Cấu trúc dữ liệu",
   "tag": "Cách cất giữ quyết định tốc độ",
   "color": "#db2777",
   "desc": "Mảng, ngăn xếp, hàng đợi, cây, đồ thị lưu trữ và bộ nhớ đệm: dữ liệu cất thế nào thì thuật toán chạy thế ấy.",
   "status": "khung",
   "nodes": [
    {
     "code": "7.1",
     "title": "Mảng và danh sách",
     "grades": [
      3,
      4,
      5
     ],
     "status": "khung",
     "goal": "Vì sao lấy phần tử theo vị trí trong mảng lại tức thì?",
     "big": "Vì sao lấy phần tử theo vị trí trong mảng lại tức thì?",
     "stage": 3
    },
    {
     "code": "7.2",
     "title": "Ngăn xếp",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Nút Hoàn tác (Undo) nhớ các bước bằng cơ chế nào?",
     "big": "Nút Hoàn tác (Undo) nhớ các bước bằng cơ chế nào?",
     "stage": 3
    },
    {
     "code": "7.3",
     "title": "Hàng đợi",
     "grades": [
      3,
      4,
      5
     ],
     "status": "khung",
     "goal": "Ai đến trước phục vụ trước: máy in và hàng chờ dùng cấu trúc gì?",
     "big": "Ai đến trước phục vụ trước: máy in và hàng chờ dùng cấu trúc gì?",
     "stage": 3
    },
    {
     "code": "7.4",
     "title": "Cây",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Thư mục trong máy tính là một cái cây: vì sao tổ chức như vậy?",
     "big": "Thư mục trong máy tính là một cái cây: vì sao tổ chức như vậy?",
     "stage": 3
    },
    {
     "code": "7.5",
     "title": "Đồ thị lưu trữ",
     "grades": [
      5
     ],
     "status": "khung",
     "goal": "Máy tính cất bản đồ kết nối trong bộ nhớ bằng cách nào?",
     "big": "Máy tính cất bản đồ kết nối trong bộ nhớ bằng cách nào?",
     "stage": 3
    },
    {
     "code": "7.6",
     "title": "Bộ nhớ đệm",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Vì sao mở lại trang web vừa xem thì nhanh hơn hẳn?",
     "big": "Vì sao mở lại trang web vừa xem thì nhanh hơn hẳn?",
     "stage": 3
    }
   ]
  },
  {
   "id": 8,
   "name": "Thuật toán quanh ta",
   "tag": "Thuật toán trong đời sống số",
   "color": "#65a30d",
   "desc": "Gợi ý nội dung, nén dữ liệu, mã hóa, lịch trình, xếp hạng tìm kiếm và sai lệch thuật toán: hiểu để làm chủ công nghệ.",
   "status": "khung",
   "nodes": [
    {
     "code": "8.1",
     "title": "Gợi ý nội dung",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Ứng dụng đoán em thích gì dựa trên dấu hiệu nào?",
     "big": "Ứng dụng đoán em thích gì dựa trên dấu hiệu nào?",
     "stage": 4
    },
    {
     "code": "8.2",
     "title": "Nén dữ liệu",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Làm sao cất một bức ảnh trong ít byte hơn mà không mất hình?",
     "big": "Làm sao cất một bức ảnh trong ít byte hơn mà không mất hình?",
     "stage": 4
    },
    {
     "code": "8.3",
     "title": "Mã hóa và khóa",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Tin nhắn bí mật được khóa và mở bằng toán học thế nào?",
     "big": "Tin nhắn bí mật được khóa và mở bằng toán học thế nào?",
     "stage": 4
    },
    {
     "code": "8.4",
     "title": "Lịch trình và bản đồ",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Ứng dụng chỉ đường tính lộ trình cho hàng triệu người ra sao?",
     "big": "Ứng dụng chỉ đường tính lộ trình cho hàng triệu người ra sao?",
     "stage": 4
    },
    {
     "code": "8.5",
     "title": "Xếp hạng tìm kiếm",
     "grades": [
      4,
      5
     ],
     "status": "khung",
     "goal": "Vì sao kết quả này đứng đầu trang tìm kiếm?",
     "big": "Vì sao kết quả này đứng đầu trang tìm kiếm?",
     "stage": 4
    },
    {
     "code": "8.6",
     "title": "Thuật toán có thể sai lệch",
     "grades": [
      5
     ],
     "status": "khung",
     "goal": "Thuật toán học từ dữ liệu lệch sẽ quyết định lệch thế nào?",
     "big": "Thuật toán học từ dữ liệu lệch sẽ quyết định lệch thế nào?",
     "stage": 4
    }
   ]
  }
 ],
 "entries": [
  {
   "id": "kham-pha",
   "icon": "flask",
   "title": "Em muốn khám phá",
   "desc": "Đi theo điều mình tò mò, xem thuật toán chạy thật từ hình A đến hình Z.",
   "target": "root"
  },
  {
   "id": "thu-thach",
   "icon": "bolt",
   "title": "Em muốn thử thách",
   "desc": "Đua thuật toán, tối ưu chiến lược và giải bài tư duy khó dần.",
   "target": "2.6"
  },
  {
   "id": "giao-vien",
   "icon": "book",
   "title": "Thầy cô muốn tìm hiểu",
   "desc": "Tự bồi dưỡng thuật toán, lấy bài mẫu A → Z minh họa cho lớp và đội Tin học trẻ.",
   "target": "1.3"
  },
  {
   "id": "tra-cuu",
   "icon": "search",
   "title": "Tra cứu thuật toán nhanh",
   "desc": "Tìm đúng thuật toán, công thức và code mẫu khi đang giải bài.",
   "target": "3.2"
  }
 ],
 "orbits": [
  {
   "id": 1,
   "name": "Khởi hành",
   "focus": "Bước đi, rẽ nhánh, vòng lặp, biến và hàm: ít chữ, hình lớn, kết quả hiện rõ.",
   "audience": "Người mới bắt đầu",
   "time": "5–10 phút mỗi nút",
   "steps": [
    "1.1",
    "1.2",
    "1.3",
    "1.4",
    "1.5",
    "3.1"
   ]
  },
  {
   "id": 2,
   "name": "Vận hành",
   "focus": "Chạy tay từng bước sắp xếp và tìm kiếm, đếm bước thật, so sánh các cách giải cùng một bài.",
   "audience": "Người đã quen code",
   "time": "10–15 phút mỗi nút",
   "steps": [
    "2.1",
    "2.2",
    "2.3",
    "3.1",
    "3.2",
    "1.6"
   ]
  },
  {
   "id": 3,
   "name": "Tối ưu",
   "focus": "Đua thuật toán, chia để trị, bảng băm, cây tìm kiếm: hiểu chi phí lớn lên theo dữ liệu.",
   "audience": "Kỹ sư thuật toán tập sự",
   "time": "10–20 phút mỗi nút",
   "steps": [
    "2.4",
    "2.5",
    "2.6",
    "3.3",
    "3.4",
    "3.6"
   ]
  },
  {
   "id": 4,
   "name": "Kiến trúc sư thuật toán",
   "focus": "Chứng minh công thức, thiết kế bài toán mới, chọn thuật toán cho dữ liệu thật và dạy lại người khác.",
   "audience": "Đội Tin học trẻ A · M1 · D1",
   "time": "15–30 phút mỗi nút",
   "steps": [
    "1.3",
    "2.6",
    "3.2",
    "3.5",
    "1.6",
    "3.4"
   ]
  }
 ]
};
