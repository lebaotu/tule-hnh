/* ALGOVERSE — dữ liệu 8 miền/56 nút sâu trọn vẹn */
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
        "type": "bars",
        "labels": [
         "vở",
         "bút"
        ]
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
        "type": "bars",
        "labels": [
         "vở",
         "bút"
        ]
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
        "type": "bars",
        "labels": [
         "vở",
         "bút",
         "tổng"
        ]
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
     "status": "sau",
     "slug": "bai-toan-va-buoc-di"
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
         0,
         1
        ],
        "items": [
         "9 ≥ 8 ?",
         "ĐÚNG",
         "Giỏi"
        ],
        "label": "Hình B — Hỏi câu thứ nhất",
        "type": "flow",
        "nodes": [
         {
          "id": "d",
          "label": "9 ≥ 8 ?",
          "x": 290,
          "y": 55,
          "kind": "decision"
         },
         {
          "id": "y",
          "label": "ĐÚNG → Giỏi",
          "x": 170,
          "y": 180
         },
         {
          "id": "n",
          "label": "SAI → hỏi tiếp",
          "x": 430,
          "y": 180
         }
        ],
        "edges": [
         [
          "d",
          "y",
          "đúng"
         ],
         [
          "d",
          "n",
          "sai"
         ]
        ],
        "activeEdges": [
         [
          "d",
          "y"
         ]
        ],
        "viewBox": "0 0 580 250"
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
        "type": "flow",
        "nodes": [
         {
          "id": "d1",
          "label": "9 ≥ 8 ?",
          "x": 290,
          "y": 50,
          "kind": "decision"
         },
         {
          "id": "g",
          "label": "Giỏi",
          "x": 155,
          "y": 165
         },
         {
          "id": "d2",
          "label": "9 ≥ 6,5 ? không hỏi",
          "x": 435,
          "y": 165,
          "kind": "decision"
         },
         {
          "id": "k",
          "label": "Khá",
          "x": 360,
          "y": 275
         },
         {
          "id": "dat",
          "label": "Đạt",
          "x": 520,
          "y": 275
         }
        ],
        "edges": [
         [
          "d1",
          "g",
          "đúng"
         ],
         [
          "d1",
          "d2",
          "sai"
         ],
         [
          "d2",
          "k",
          "đúng"
         ],
         [
          "d2",
          "dat",
          "sai"
         ]
        ],
        "activeEdges": [
         [
          "d1",
          "g"
         ]
        ],
        "dim": [
         2,
         3,
         4
        ],
        "viewBox": "0 0 600 330"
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
     "status": "sau",
     "slug": "dieu-kien-re-nhanh"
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
     "status": "sau",
     "slug": "vong-lap"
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
     "status": "sau",
     "slug": "bien-va-bo-nho-tam"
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
         1
        ],
        "items": [
         "dien_tich(dai, rong)",
         "trả về dai × rong"
        ],
        "label": "Hình A — Dạy máy việc nhỏ",
        "type": "flow",
        "nodes": [
         {
          "id": "in",
          "label": "dai, rong",
          "x": 290,
          "y": 45
         },
         {
          "id": "fn",
          "label": "dien_tich(dai, rong)",
          "x": 290,
          "y": 145
         },
         {
          "id": "out",
          "label": "trả về dai × rong",
          "x": 290,
          "y": 245
         }
        ],
        "edges": [
         [
          "in",
          "fn",
          "đưa vào"
         ],
         [
          "fn",
          "out",
          "trả về"
         ]
        ],
        "activeEdges": [
         [
          "in",
          "fn"
         ],
         [
          "fn",
          "out"
         ]
        ],
        "viewBox": "0 0 580 300"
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
        "type": "bars",
        "labels": [
         "lần 1",
         "lần 2"
        ]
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
        "type": "bars",
        "labels": [
         "lần 1",
         "lần 2"
        ]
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
        "type": "bars",
        "labels": [
         "lần 1",
         "lần 2",
         "tổng"
        ]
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
     "status": "sau",
     "slug": "ham-dung-lai"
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
        "type": "bars",
        "labels": [
         "điểm 1",
         "điểm 2",
         "điểm 3"
        ]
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
        "type": "bars",
        "labels": [
         "6",
         "9",
         "12",
         "tổng"
        ]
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
        "type": "flow",
        "nodes": [
         {
          "id": "a",
          "label": "27 / 2 = 13,5",
          "x": 290,
          "y": 45
         },
         {
          "id": "b",
          "label": "13,5 > 12: vô lí!",
          "x": 290,
          "y": 145,
          "kind": "decision"
         },
         {
          "id": "c",
          "label": "chia cho 2 là sai",
          "x": 290,
          "y": 245
         }
        ],
        "edges": [
         [
          "a",
          "b",
          "kiểm tra"
         ],
         [
          "b",
          "c",
          "kết luận"
         ]
        ],
        "activeEdges": [
         [
          "a",
          "b"
         ],
         [
          "b",
          "c"
         ]
        ],
        "viewBox": "0 0 580 300"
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
        "type": "bars",
        "labels": [
         "6",
         "9",
         "12",
         "trung bình"
        ]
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
     "status": "sau",
     "slug": "go-loi-tung-buoc"
    },
    {
     "code": "1.7",
     "exercises": [
      {
       "hint": "Bảng cuối cùng: đỏ 4, xanh 3, vàng 1; tổng 4 + 3 + 1 = 8 đúng bằng số màu trong dãy.",
       "level": "Dễ",
       "task": "Đếm bằng tay tần suất các màu trong dãy: đỏ, xanh, đỏ, vàng, xanh, đỏ, xanh, đỏ. Lập bảng đếm sau mỗi màu và kiểm tra tổng tần suất."
      },
      {
       "hint": "Dùng lại khuôn bài mẫu, thay danh sách phiếu bằng dãy số. Kết quả đúng: 4 xuất hiện 4 lần, 7 xuất hiện 3 lần, 9 xuất hiện 3 lần.",
       "level": "Trung bình",
       "task": "Viết chương trình Python đếm tần suất các số trong dãy [4, 7, 4, 9, 7, 4, 9, 9, 7, 4] bằng bảng đếm một lượt, in từng số kèm số lần xuất hiện."
      },
      {
       "hint": "Duyệt các ô của bảng đếm để tìm giá trị lớn nhất trước (5), rồi duyệt lần nữa in mọi loại có số đếm bằng giá trị đó.",
       "level": "Nâng cao",
       "task": "Từ bảng đếm của bài mẫu, viết chương trình tìm loại trái cây được bầu nhiều nhất và số phiếu của nó, không đếm lại chồng phiếu. Nếu hai loại bằng phiếu nhau thì in cả hai."
      },
      {
       "hint": "Một lượt: 5 000 lần xét. Đếm lại: 20 × 5 000 = 100 000 lần xét. Bảng đếm cần 20 ô nhớ; đếm lại chỉ hợp lí khi số phiếu và số loại đều rất nhỏ.",
       "level": "Chuyên sâu",
       "task": "Một cuộc khảo sát có 5 000 phiếu và 20 loại lựa chọn. So sánh số lần xét phiếu của bảng đếm một lượt với cách đếm lại từng loại. Bảng đếm tốn thêm bộ nhớ gì, và khi nào cách đếm lại từng loại vẫn chấp nhận được?"
      }
     ],
     "goal": "Đếm số lần xuất hiện của từng loại trong một lượt duyệt duy nhất bằng bảng đếm, kiểm tra tổng tần suất bằng số phần tử, và so sánh với cách đếm lại từng loại.",
     "grades": [
      4,
      5
     ],
     "links": [
      "1.3",
      "1.4",
      "2.7",
      "3.6"
     ],
     "misconception": {
      "right": "Chỉ cần một lượt: mỗi phần tử tăng đúng một ô trong bảng đếm, nên 12 phiếu tốn 12 lần tăng ô. Đếm lại từng loại với 4 loại tốn 4 × 12 = 48 lần xét phiếu. Sắp xếp trước là một cách khác, không phải điều kiện bắt buộc.",
      "wrong": "Muốn đếm mỗi loại xuất hiện mấy lần thì phải rà lại toàn bộ danh sách một lần cho mỗi loại, hoặc phải sắp xếp danh sách trước rồi mới đếm được."
     },
     "model": "frequencyCount",
     "predict": {
      "answer": 0,
      "explain": "Mỗi loại chỉ có một ô trong bảng đếm. Gặp thêm một phiếu táo thì tăng ô táo từ 2 lên 3; các ô khác giữ nguyên. Không tạo ô táo thứ hai.",
      "options": [
       "táo 3, cam 2, xoài 1",
       "táo 2, cam 2, xoài 1, táo 1 (thêm một ô táo mới)",
       "táo 3, cam 3, xoài 1"
      ],
      "q": "Đã xét 5 phiếu đầu (táo, cam, táo, xoài, cam), bảng đếm là táo 2, cam 2, xoài 1. Phiếu thứ sáu là táo. Bảng đếm sau phiếu này là gì?"
     },
     "sample": {
      "formula": "Một lượt duyệt: mỗi phiếu trong n = 12 phiếu tăng đúng một ô, tức 12 lần tăng ô. Cách đếm lại từng loại phải xét cả 12 phiếu cho mỗi loại trong k = 4 loại: 4 × 12 = 48 lần xét. Tổng quát: bảng đếm một lượt tốn n thao tác, đếm lại từng loại tốn k × n thao tác.",
      "frames": [
       {
        "caption": "Xét phiếu từ trái sang phải, mỗi phiếu chỉ xét đúng một lần. Phiếu đầu tiên là táo.",
        "hi": [
         0
        ],
        "items": [
         "táo",
         "cam",
         "táo",
         "xoài",
         "cam",
         "táo",
         "chuối",
         "cam",
         "táo",
         "xoài",
         "cam",
         "táo"
        ],
        "label": "Hình A — Chồng 12 phiếu",
        "type": "array",
        "labels": [
         1,
         2,
         3,
         4,
         5,
         6,
         7,
         8,
         9,
         10,
         11,
         12
        ]
       },
       {
        "caption": "Sau 5 phiếu đầu, bảng đếm theo thứ tự táo, cam, xoài, chuối là 2, 2, 1, 0. Chuối chưa xuất hiện nên ô của nó vẫn bằng 0.",
        "hi": [
         0,
         1
        ],
        "items": [
         2,
         2,
         1,
         0
        ],
        "label": "Hình B — Bảng đếm sau 5 phiếu",
        "type": "bars",
        "labels": [
         "táo",
         "cam",
         "xoài",
         "chuối"
        ]
       },
       {
        "caption": "Phiếu thứ bảy là chuối đầu tiên: ô chuối tăng từ 0 lên 1. Sau 8 phiếu, bảng đếm là táo 3, cam 3, xoài 1, chuối 1.",
        "hi": [
         3
        ],
        "items": [
         3,
         3,
         1,
         1
        ],
        "label": "Hình C — Bảng đếm sau 8 phiếu",
        "type": "bars",
        "labels": [
         "táo",
         "cam",
         "xoài",
         "chuối"
        ]
       },
       {
        "caption": "Hết 12 phiếu: táo 5, cam 4, xoài 2, chuối 1. Tổng 5 + 4 + 2 + 1 = 12, khớp đúng số phiếu.",
        "hi": [
         0
        ],
        "items": [
         5,
         4,
         2,
         1
        ],
        "label": "Hình Z — Bảng đếm cuối cùng",
        "type": "bars",
        "labels": [
         "táo",
         "cam",
         "xoài",
         "chuối"
        ]
       }
      ],
      "input": "phieu = [\"táo\", \"cam\", \"táo\", \"xoài\", \"cam\", \"táo\", \"chuối\", \"cam\", \"táo\", \"xoài\", \"cam\", \"táo\"]",
      "output": "táo: 5\ncam: 4\nxoài: 2\nchuối: 1",
      "problem": "12 phiếu bầu trái cây yêu thích lần lượt là: táo, cam, táo, xoài, cam, táo, chuối, cam, táo, xoài, cam, táo. Đếm số phiếu của từng loại trong một lượt duyệt và in bảng đếm.",
      "proof": "Mỗi phiếu đóng góp đúng 1 vào đúng một ô, nên sau khi xét hết, ô của một loại bằng số phiếu của loại đó và tổng các ô bằng 12. Đếm tay kiểm chứng: táo ở các vị trí 1, 3, 6, 9, 12 là 5 phiếu; cam ở vị trí 2, 5, 8, 11 là 4 phiếu; xoài ở vị trí 4, 10 là 2 phiếu; chuối ở vị trí 7 là 1 phiếu. Khớp với bảng đếm.",
      "pseudo": "bang_dem ← bảng rỗng\nLẶP QUA từng phiếu trong phieu:\n    NẾU phiếu chưa có ô trong bang_dem THÌ:\n        tạo ô cho phiếu với giá trị 0\n    tăng ô của phiếu lên 1\nLẶP QUA từng loại trong bang_dem:\n    IN loại và số đếm của loại",
      "python": "phieu = [\"táo\", \"cam\", \"táo\", \"xoài\", \"cam\", \"táo\", \"chuối\", \"cam\", \"táo\", \"xoài\", \"cam\", \"táo\"]\nbang_dem = {}\nfor mon in phieu:\n    if mon not in bang_dem:\n        bang_dem[mon] = 0\n    bang_dem[mon] = bang_dem[mon] + 1\nfor mon in bang_dem:\n    print(mon + \": \" + str(bang_dem[mon]))",
      "scratch": "khi bấm cờ xanh\nxóa tất cả khỏi [loại v]\nxóa tất cả khỏi [số đếm v]\nđặt [i v] thành (1)\nlặp lại (độ dài của [phiếu v]) lần\n  đặt [món v] thành (mục (i) của [phiếu v])\n  nếu <[loại v] chứa (món)?> thì\n    đặt [vị trí v] thành (mục # của (món) trong [loại v])\n    thay thế mục (vị trí) của [số đếm v] bằng ((mục (vị trí) của [số đếm v]) + (1))\n  nếu không thì\n    thêm (món) vào [loại v]\n    thêm (1) vào [số đếm v]\n  thay đổi [i v] một lượng (1)",
      "table": {
       "head": [
        "Cách đếm",
        "Số lần xét phiếu (12 phiếu, 4 loại)",
        "Số lần xét phiếu (1 200 phiếu, 4 loại)",
        "Nhận xét"
       ],
       "rows": [
        [
         "Bảng đếm một lượt",
         "12",
         "1 200",
         "Mỗi phiếu xét một lần, tăng một ô"
        ],
        [
         "Đếm lại từng loại",
         "48",
         "4 800",
         "Rà cả chồng phiếu 4 lần, mỗi lần cho một loại"
        ],
        [
         "Kiểm tra tổng tần suất",
         "5 + 4 + 2 + 1 = 12",
         "Tổng các ô = 1 200",
         "Tổng phải bằng số phiếu, lệch là đếm sai"
        ]
       ]
      },
      "variant": "Thêm một phiếu «xoài» vào cuối chồng phiếu: chỉ ô xoài tăng từ 2 lên 3, không cần đếm lại từ đầu. Cùng ý tưởng này đếm được số lần mỗi chữ cái xuất hiện trong một từ, số bạn chọn mỗi câu trả lời trong bài kiểm tra, hay số lần mỗi nhân vật được chọn trong trò chơi."
     },
     "scenario": "Lớp khảo sát trái cây yêu thích, 12 phiếu lần lượt là táo, cam, táo, xoài, cam, táo, chuối, cam, táo, xoài, cam, táo. Thay vì rà lại cả chồng phiếu cho từng loại trái cây, em lập một bảng đếm: gặp phiếu nào thì tăng đúng ô của loại đó lên 1. Đi hết chồng phiếu một lần là có đủ kết quả.",
     "slug": "dem-tan-suat",
     "status": "sau",
     "tht": [
      {
       "bang": "A",
       "why": "Đếm tần suất bằng từ điển hoặc danh sách đếm là dạng bài Python cốt lõi: một vòng lặp, mỗi phần tử cập nhật đúng một ô, rồi tìm loại xuất hiện nhiều nhất."
      },
      {
       "bang": "M1",
       "why": "Tổng mọi tần suất phải bằng tổng số phiếu (5 + 4 + 2 + 1 = 12) là phép kiểm tra toán học, và tỉ lệ từng loại là nền của bảng thống kê, biểu đồ cột."
      },
      {
       "bang": "D1",
       "why": "Trong Scratch, hai danh sách song song «loại» và «số đếm» làm bảng bầu chọn trực tiếp: nhân vật được chọn thì cột của nhân vật đó tăng lên 1."
      }
     ],
     "title": "Đếm tần suất — bảng đếm một lượt"
    }
   ],
   "slug": "tu-duy-thuat-toan"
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
     "status": "sau",
     "slug": "noi-bot"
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
     "status": "sau",
     "slug": "chon-nho-nhat"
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
     "status": "sau",
     "slug": "chen-vao-cho"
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
        "type": "groups",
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
         1,
         2,
         3
        ],
        "caption": "Bốn cặp một phần tử được trộn thành [2, 5], [1, 8], [3, 7], [4, 6] — mỗi cặp tốn 1 so sánh.",
        "groups": [
         [
          2,
          5
         ],
         [
          1,
          8
         ],
         [
          3,
          7
         ],
         [
          4,
          6
         ]
        ],
        "groupLabels": [
         "cặp 1",
         "cặp 2",
         "cặp 3",
         "cặp 4"
        ]
       },
       {
        "label": "Hình C — Hai nửa đã xếp",
        "type": "groups",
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
         1
        ],
        "caption": "Trộn [2,5] với [1,8] được [1,2,5,8]; trộn [3,7] với [4,6] được [3,4,6,7]. Bước cuối chỉ cần so hai đầu 1 và 3.",
        "groups": [
         [
          1,
          2,
          5,
          8
         ],
         [
          3,
          4,
          6,
          7
         ]
        ],
        "groupLabels": [
         "nửa trái",
         "nửa phải"
        ]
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
     "status": "sau",
     "slug": "tron-hai-nua"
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
     "status": "sau",
     "slug": "chia-truc-nhanh"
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
        "type": "table",
        "items": [
         "Nổi bọt: 28 so sánh, 14 đổi chỗ",
         "Trộn: 17 so sánh, 24 lần ghi",
         "Trộn thắng trên dãy mẫu"
        ],
        "hi": [
         1
        ],
        "caption": "Trộn thắng về so sánh nhưng tốn thêm bộ nhớ phụ để ghi kết quả trộn; nổi bọt sửa ngay trên dãy và dễ cài đặt hơn.",
        "head": [
         "Thuật toán",
         "So sánh",
         "Ghi/đổi chỗ"
        ],
        "rows": [
         [
          "Nổi bọt",
          28,
          14
         ],
         [
          "Trộn",
          17,
          24
         ],
         [
          "Kết quả",
          "Trộn thắng",
          "trên dãy mẫu"
         ]
        ]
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
     "status": "sau",
     "slug": "dua-sap-xep"
    },
    {
     "code": "2.7",
     "exercises": [
      {
       "hint": "Ô 6 có 3 bạn, ô 8 có 3 bạn, ô 9 có 1 bạn, ô 10 có 1 bạn. Dãy đã xếp: 6, 6, 6, 8, 8, 8, 9, 10.",
       "level": "Dễ",
       "task": "Lập bảng đếm 11 ô bằng tay cho điểm của 8 bạn: 8, 6, 8, 10, 6, 8, 9, 6. Sau đó trải ra dãy đã sắp xếp."
      },
      {
       "hint": "Bảng đếm chỉ cần 6 ô cho các giá trị 0 đến 5. Kết quả đúng: bảng đếm [1, 0, 0, 4, 2, 3], dãy đã xếp [0, 3, 3, 3, 3, 4, 4, 5, 5, 5].",
       "level": "Trung bình",
       "task": "Viết chương trình Python sắp xếp đếm phân phối cho số sao mỗi bạn nhận trong tuần, biết số sao là số nguyên từ 0 đến 5: [3, 5, 3, 0, 4, 5, 3, 4, 5, 3]. In bảng đếm 6 ô và dãy đã xếp."
      },
      {
       "hint": "Cộng dồn: tới điểm 6 được 1 bạn, tới điểm 7 được 5 bạn, tới điểm 8 được 7 bạn. Vị trí 6 và 7 đều là điểm 8, trung vị bằng 8.",
       "level": "Nâng cao",
       "task": "Từ bảng đếm của bài mẫu, không trải toàn bộ dãy, hãy tìm điểm trung vị của 12 bạn (trung bình của điểm ở vị trí 6 và 7 trong dãy đã xếp) bằng cách cộng dồn các ô đếm."
      },
      {
       "hint": "Điểm 0 đến 10: đếm tốn khoảng 1 000 + 11 thao tác và 11 ô nhớ, nổi bọt cần khoảng 499 500 lần so sánh. Khoảng 0 đến 1 000 000: bảng đếm cần 1 000 001 ô, phần lớn trống, nên cách đếm thua về bộ nhớ và thời gian quét ô.",
       "level": "Chuyên sâu",
       "task": "So sánh sắp xếp đếm phân phối với nổi bọt khi xếp điểm 0 đến 10 của 1 000 bạn, và khi xếp 1 000 số nguyên bất kì từ 0 đến 1 000 000. Trường hợp nào cách đếm thắng, trường hợp nào thua, vì sao?"
      }
     ],
     "goal": "Sắp xếp các giá trị thuộc một khoảng nhỏ, biết trước (điểm nguyên 0 đến 10) bằng cách đếm số lần mỗi giá trị xuất hiện rồi trải ra theo thứ tự, không cần so sánh cặp nào.",
     "grades": [
      4,
      5
     ],
     "links": [
      "2.1",
      "2.6",
      "1.7",
      "2.2"
     ],
     "misconception": {
      "right": "Nó chỉ hợp khi giá trị thuộc khoảng nhỏ biết trước, như điểm nguyên 0 đến 10 với 11 ô đếm. Nếu giá trị trải từ 0 đến 1 000 000 thì cần hơn một triệu ô đếm, phần lớn bỏ trống. Điểm thập phân như 7,5 cũng không có ô riêng nếu chưa đổi thang đo.",
      "wrong": "Sắp xếp đếm phân phối là cách sắp xếp nhanh nhất cho mọi dãy số, vì nó không phải so sánh cặp nào."
     },
     "model": "countingSort",
     "predict": {
      "answer": 0,
      "explain": "Trải theo giá trị tăng dần: trước điểm 7 chỉ có một điểm 6, nên điểm 6 chiếm vị trí 1 và bốn điểm 7 chiếm tiếp vị trí 2 đến 5. Số bạn đông hay ít không đổi thứ tự giá trị.",
      "options": [
       "Vị trí 2, 3, 4, 5 (ngay sau điểm 6 duy nhất)",
       "Vị trí 1, 2, 3, 4 (điểm 7 đông nhất nên đứng đầu)",
       "Vị trí 7, 8, 9, 10 (điểm mấy thì đứng ở vị trí đó)"
      ],
      "q": "Bảng đếm cho biết điểm 6 có 1 bạn, điểm 7 có 4 bạn. Khi trải dãy đã sắp xếp từ nhỏ đến lớn, bốn điểm 7 nằm ở vị trí nào?"
     },
     "sample": {
      "formula": "Đếm n = 12 điểm vào k = 11 ô, rồi quét 11 ô và ghi ra 12 điểm: khoảng n + k thao tác đơn giản và 0 lần so sánh cặp điểm. Nổi bọt trên cùng 12 điểm cần 12 × 11 / 2 = 66 lần so sánh. Đổi lại, cách đếm tốn thêm 11 ô nhớ cho bảng đếm.",
      "frames": [
       {
        "caption": "12 điểm chưa có thứ tự. Điểm đầu tiên là 7, nó sẽ tăng ô số 7 trong bảng đếm.",
        "hi": [
         0
        ],
        "items": [
         7,
         9,
         7,
         10,
         8,
         7,
         9,
         6,
         8,
         7,
         10,
         9
        ],
        "label": "Hình A — Điểm gốc chưa xếp",
        "type": "array"
       },
       {
        "caption": "Đếm xong một lượt: điểm 6 có 1 bạn, 7 có 4 bạn, 8 có 2 bạn, 9 có 3 bạn, 10 có 2 bạn. Các ô 0 đến 5 đều bằng 0.",
        "hi": [
         6,
         7,
         8,
         9,
         10
        ],
        "items": [
         0,
         0,
         0,
         0,
         0,
         0,
         1,
         4,
         2,
         3,
         2
        ],
        "label": "Hình B — Bảng đếm 11 ô (điểm 0 đến 10)",
        "type": "bars",
        "labels": [
         0,
         1,
         2,
         3,
         4,
         5,
         6,
         7,
         8,
         9,
         10
        ]
       },
       {
        "caption": "Trải theo ô tăng dần: một điểm 6, rồi bốn điểm 7. Chưa cần so sánh cặp điểm nào.",
        "hi": [
         1,
         2,
         3,
         4
        ],
        "items": [
         6,
         7,
         7,
         7,
         7
        ],
        "label": "Hình C — Trải ra từ điểm nhỏ nhất",
        "type": "array"
       },
       {
        "caption": "Trải hết 11 ô được 12 điểm tăng dần, từ 6 đến 10. Tổng số điểm trải ra bằng tổng bảng đếm: 1 + 4 + 2 + 3 + 2 = 12.",
        "hi": [
         0,
         11
        ],
        "items": [
         6,
         7,
         7,
         7,
         7,
         8,
         8,
         9,
         9,
         9,
         10,
         10
        ],
        "label": "Hình Z — Dãy điểm đã sắp xếp",
        "type": "array"
       }
      ],
      "input": "diem = [7, 9, 7, 10, 8, 7, 9, 6, 8, 7, 10, 9], điểm nguyên từ 0 đến 10",
      "output": "[0, 0, 0, 0, 0, 0, 1, 4, 2, 3, 2]\n[6, 7, 7, 7, 7, 8, 8, 9, 9, 9, 10, 10]",
      "problem": "Điểm của 12 bạn lần lượt là 7, 9, 7, 10, 8, 7, 9, 6, 8, 7, 10, 9. Dùng bảng đếm 11 ô cho các điểm 0 đến 10 để sắp xếp điểm tăng dần, in bảng đếm và dãy đã sắp xếp.",
      "proof": "Mỗi bạn đóng góp đúng 1 vào ô của điểm của mình, nên ô d chứa đúng số bạn đạt điểm d. Trải các ô theo thứ tự d = 0, 1, ..., 10 và ghi mỗi điểm d đúng số lần trong ô, dãy thu được tăng dần vì mọi điểm ghi sau đều lớn hơn hoặc bằng điểm ghi trước. Tổng số điểm ghi ra là 0 + 0 + 0 + 0 + 0 + 0 + 1 + 4 + 2 + 3 + 2 = 12, không thừa không thiếu bạn nào.",
      "pseudo": "dem ← danh sách 11 số 0 (ô cho điểm 0 đến 10)\nLẶP QUA từng điểm d trong diem:\n    tăng dem[d] lên 1\nket_qua ← danh sách rỗng\nLẶP d từ 0 đến 10:\n    LẶP dem[d] lần:\n        thêm d vào ket_qua\nIN dem và ket_qua",
      "python": "diem = [7, 9, 7, 10, 8, 7, 9, 6, 8, 7, 10, 9]\ndem = [0] * 11\nfor d in diem:\n    dem[d] = dem[d] + 1\nket_qua = []\nfor d in range(11):\n    ket_qua = ket_qua + [d] * dem[d]\nprint(dem)\nprint(ket_qua)",
      "scratch": "khi bấm cờ xanh\nxóa tất cả khỏi [đếm v]\nlặp lại (11) lần\n  thêm (0) vào [đếm v]\nđặt [i v] thành (1)\nlặp lại (độ dài của [điểm v]) lần\n  đặt [ô v] thành ((mục (i) của [điểm v]) + (1))\n  thay thế mục (ô) của [đếm v] bằng ((mục (ô) của [đếm v]) + (1))\n  thay đổi [i v] một lượng (1)\nxóa tất cả khỏi [đã xếp v]\nđặt [d v] thành (0)\nlặp lại (11) lần\n  lặp lại (mục ((d) + (1)) của [đếm v]) lần\n    thêm (d) vào [đã xếp v]\n  thay đổi [d v] một lượng (1)",
      "table": {
       "head": [
        "Điểm",
        "Số bạn (ô đếm)",
        "Vị trí trong dãy đã xếp"
       ],
       "rows": [
        [
         "0 đến 5",
         "0",
         "Không xuất hiện"
        ],
        [
         "6",
         "1",
         "Vị trí 1"
        ],
        [
         "7",
         "4",
         "Vị trí 2 đến 5"
        ],
        [
         "8",
         "2",
         "Vị trí 6 đến 7"
        ],
        [
         "9",
         "3",
         "Vị trí 8 đến 10"
        ],
        [
         "10",
         "2",
         "Vị trí 11 đến 12"
        ]
       ]
      },
      "variant": "Điểm có một chữ số thập phân như 7,5 vẫn xếp được bằng cách đếm nếu nhân mọi điểm với 10: thang 0 đến 100 cần 101 ô. Nhưng chiều cao của học sinh đo bằng mi-li-mét, trải từ 1 100 đến 1 600, cần 501 ô cho một lớp 35 bạn, phần lớn ô trống; khi khoảng giá trị quá rộng so với số phần tử, sắp xếp so sánh như trộn (2.4) hợp lí hơn."
     },
     "scenario": "Cô giáo có điểm kiểm tra của 12 bạn: 7, 9, 7, 10, 8, 7, 9, 6, 8, 7, 10, 9. Điểm chỉ có thể là số nguyên từ 0 đến 10, tức 11 giá trị khả thi. Thay vì so sánh từng cặp điểm như nổi bọt, em đếm xem mỗi điểm có mấy bạn, rồi viết lại các điểm từ nhỏ đến lớn, mỗi điểm lặp lại đúng số bạn đã đếm.",
     "slug": "sap-xep-dem-phan-phoi",
     "status": "sau",
     "tht": [
      {
       "bang": "A",
       "why": "Danh sách đếm 11 ô, vòng lặp tăng ô theo giá trị và vòng lặp trải kết quả là bài Python gọn, rèn chỉ số danh sách và tư duy đánh đổi bộ nhớ lấy tốc độ."
      },
      {
       "bang": "M1",
       "why": "Bảng phân phối điểm, tổng số bạn 1 + 4 + 2 + 3 + 2 = 12 và vị trí của từng nhóm điểm là toán thống kê, đếm và lập luận thứ tự."
      },
      {
       "bang": "D1",
       "why": "Xếp hạng điểm trò chơi từ 0 đến 10 trong Scratch bằng danh sách đếm 11 ô: mỗi lượt chơi tăng một ô, bảng xếp hạng trải ra ngay không cần đổi chỗ."
      }
     ],
     "title": "Sắp xếp đếm phân phối — điểm 0 đến 10"
    }
   ],
   "slug": "sap-xep"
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
     "status": "sau",
     "slug": "tim-tuan-tu"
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
        "type": "interval",
        "items": [
         "lo = 1",
         "mid = 50",
         "hi = 100"
        ],
        "hi": 100,
        "caption": "Đoán 50: 73 lớn hơn nên toàn bộ nửa 1–50 bị loại, khoảng còn lại là 51–100 (50 số).",
        "min": 1,
        "max": 100,
        "lo": 1,
        "mid": 50,
        "target": 73
       },
       {
        "label": "Hình B — Đoán 75 rồi 62, khoảng co lại nhanh",
        "type": "interval",
        "items": [
         "lo = 51",
         "mid = 75 → 62",
         "hi = 74"
        ],
        "hi": 74,
        "caption": "75 quá lớn nên hi hạ xuống 74; giữa của 51–74 là 62, còn nhỏ nên lo nâng lên 63. Khoảng còn 63–74 (12 số).",
        "min": 1,
        "max": 100,
        "lo": 51,
        "mid": 62,
        "target": 73
       },
       {
        "label": "Hình C — Đoán 68 rồi 71",
        "type": "interval",
        "items": [
         "lo = 69",
         "mid = 71",
         "hi = 74"
        ],
        "hi": 74,
        "caption": "Giữa của 63–74 là 68 (còn nhỏ, lo = 69); giữa của 69–74 là 71 (còn nhỏ, lo = 72). Khoảng còn 72–74 (3 số).",
        "min": 1,
        "max": 100,
        "lo": 69,
        "mid": 71,
        "target": 73
       },
       {
        "label": "Hình Z — Đoán 73, trúng đích sau 6 lần",
        "type": "interval",
        "items": [
         "lo = 72",
         "mid = 73",
         "hi = 74"
        ],
        "hi": 74,
        "caption": "Giữa của 72–74 là 73: đúng số cần tìm. Tổng cộng 6 lần đoán, ít hơn giới hạn tối đa 7 lần.",
        "min": 1,
        "max": 100,
        "lo": 72,
        "mid": 73,
        "target": 73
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
     "status": "sau",
     "slug": "tim-kiem-nhi-phan"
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
        "type": "table",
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
        "caption": "Mỗi khóa sẽ được hàm băm h(x) = x mod 7 gửi thẳng tới một ô, không cần rà các ô khác.",
        "head": [
         "Ngăn",
         "Chuỗi khóa"
        ],
        "rows": [
         [
          "Ngăn 0",
          "·"
         ],
         [
          "Ngăn 1",
          "·"
         ],
         [
          "Ngăn 2",
          "·"
         ],
         [
          "Ngăn 3",
          "·"
         ],
         [
          "Ngăn 4",
          "·"
         ],
         [
          "Ngăn 5",
          "·"
         ],
         [
          "Ngăn 6",
          "·"
         ]
        ]
       },
       {
        "label": "Hình B — Chèn 12 và 19: va chạm đầu tiên ở ô 5",
        "type": "table",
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
        "caption": "12 mod 7 = 5 và 19 mod 7 = 5: hai khóa cùng ô nên nối thành chuỗi 12 → 19 trong ô 5.",
        "head": [
         "Ngăn",
         "Chuỗi khóa"
        ],
        "rows": [
         [
          "Ngăn 0",
          "·"
         ],
         [
          "Ngăn 1",
          "·"
         ],
         [
          "Ngăn 2",
          "·"
         ],
         [
          "Ngăn 3",
          "·"
         ],
         [
          "Ngăn 4",
          "·"
         ],
         [
          "Ngăn 5",
          "12 → 19"
         ],
         [
          "Ngăn 6",
          "·"
         ]
        ]
       },
       {
        "label": "Hình C — Chèn tiếp 8, 26, 15",
        "type": "table",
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
        "caption": "8 và 15 cùng vào ô 1 (8 mod 7 = 1, 15 mod 7 = 1); 26 vào cuối chuỗi ô 5. Năm khóa nằm gọn trong 2 ô.",
        "head": [
         "Ngăn",
         "Chuỗi khóa"
        ],
        "rows": [
         [
          "Ngăn 0",
          "·"
         ],
         [
          "Ngăn 1",
          "8 → 15"
         ],
         [
          "Ngăn 2",
          "·"
         ],
         [
          "Ngăn 3",
          "·"
         ],
         [
          "Ngăn 4",
          "·"
         ],
         [
          "Ngăn 5",
          "12 → 19 → 26"
         ],
         [
          "Ngăn 6",
          "·"
         ]
        ]
       },
       {
        "label": "Hình Z — Tìm 26: nhảy thẳng tới ô 5, rà chuỗi 3 khóa",
        "type": "table",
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
        "caption": "h(26) = 5 nên chỉ rà chuỗi ô 5: so sánh 12, 19 rồi 26 — 3 lần so sánh, không đụng tới 8 và 15 ở ô 1.",
        "head": [
         "Ngăn",
         "Chuỗi khóa"
        ],
        "rows": [
         [
          "Ngăn 0",
          "·"
         ],
         [
          "Ngăn 1",
          "8 → 15"
         ],
         [
          "Ngăn 2",
          "·"
         ],
         [
          "Ngăn 3",
          "·"
         ],
         [
          "Ngăn 4",
          "·"
         ],
         [
          "Ngăn 5",
          "12 → 19 → 26"
         ],
         [
          "Ngăn 6",
          "·"
         ]
        ]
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
     "status": "sau",
     "slug": "bang-bam"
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
        "type": "tree",
        "items": [
         50
        ],
        "hi": [
         0
        ],
        "caption": "Khóa đầu tiên 50 làm gốc; mọi khóa nhỏ hơn sẽ ở cây con trái, lớn hơn ở cây con phải.",
        "nodes": [
         {
          "id": "50",
          "label": "50",
          "x": 310,
          "y": 45,
          "w": 72
         }
        ],
        "edges": [],
        "viewBox": "0 0 620 360",
        "activeEdges": []
       },
       {
        "label": "Hình B — Chèn 30 (trái) và 70 (phải)",
        "type": "tree",
        "items": [
         50,
         30,
         70
        ],
        "hi": [
         1,
         2
        ],
        "caption": "30 < 50 nên xuống trái, 70 > 50 nên xuống phải. Mỗi lần chèn chỉ so sánh với gốc: 1 lần.",
        "nodes": [
         {
          "id": "50",
          "label": "50",
          "x": 310,
          "y": 45,
          "w": 72
         },
         {
          "id": "30",
          "label": "30",
          "x": 170,
          "y": 135,
          "w": 72
         },
         {
          "id": "70",
          "label": "70",
          "x": 450,
          "y": 135,
          "w": 72
         }
        ],
        "edges": [
         [
          "50",
          "30"
         ],
         [
          "50",
          "70"
         ]
        ],
        "viewBox": "0 0 620 360",
        "activeEdges": []
       },
       {
        "label": "Hình C — Chèn 20, 40, 60, 80 lấp tầng lá",
        "type": "tree",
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
        "caption": "Cây hoàn chỉnh 3 tầng với 7 nút; mỗi khóa mới so sánh 2 lần dọc đường đi xuống vị trí lá của nó.",
        "nodes": [
         {
          "id": "50",
          "label": "50",
          "x": 310,
          "y": 45,
          "w": 72
         },
         {
          "id": "30",
          "label": "30",
          "x": 170,
          "y": 135,
          "w": 72
         },
         {
          "id": "70",
          "label": "70",
          "x": 450,
          "y": 135,
          "w": 72
         },
         {
          "id": "20",
          "label": "20",
          "x": 95,
          "y": 225,
          "w": 72
         },
         {
          "id": "40",
          "label": "40",
          "x": 245,
          "y": 225,
          "w": 72
         },
         {
          "id": "60",
          "label": "60",
          "x": 375,
          "y": 225,
          "w": 72
         },
         {
          "id": "80",
          "label": "80",
          "x": 525,
          "y": 225,
          "w": 72
         }
        ],
        "edges": [
         [
          "50",
          "30"
         ],
         [
          "50",
          "70"
         ],
         [
          "30",
          "20"
         ],
         [
          "30",
          "40"
         ],
         [
          "70",
          "60"
         ],
         [
          "70",
          "80"
         ]
        ],
        "viewBox": "0 0 620 360",
        "activeEdges": []
       },
       {
        "label": "Hình Z — Chèn 35 rồi tìm lại: đường 50 → 30 → 40 → 35",
        "type": "tree",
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
        "caption": "35 là con trái của 40. Tìm 35 đi đúng đường đó: 4 nút, 4 lần so sánh, trong khi rà tuần tự 8 khóa có thể cần tới 8 lần.",
        "nodes": [
         {
          "id": "50",
          "label": "50",
          "x": 310,
          "y": 45,
          "w": 72
         },
         {
          "id": "30",
          "label": "30",
          "x": 170,
          "y": 135,
          "w": 72
         },
         {
          "id": "70",
          "label": "70",
          "x": 450,
          "y": 135,
          "w": 72
         },
         {
          "id": "20",
          "label": "20",
          "x": 95,
          "y": 225,
          "w": 72
         },
         {
          "id": "40",
          "label": "40",
          "x": 245,
          "y": 225,
          "w": 72
         },
         {
          "id": "60",
          "label": "60",
          "x": 375,
          "y": 225,
          "w": 72
         },
         {
          "id": "80",
          "label": "80",
          "x": 525,
          "y": 225,
          "w": 72
         },
         {
          "id": "35",
          "label": "35",
          "x": 205,
          "y": 315,
          "w": 72
         }
        ],
        "edges": [
         [
          "50",
          "30"
         ],
         [
          "50",
          "70"
         ],
         [
          "30",
          "20"
         ],
         [
          "30",
          "40"
         ],
         [
          "70",
          "60"
         ],
         [
          "70",
          "80"
         ],
         [
          "40",
          "35"
         ]
        ],
        "viewBox": "0 0 620 360",
        "activeEdges": [
         [
          "50",
          "30"
         ],
         [
          "30",
          "40"
         ],
         [
          "40",
          "35"
         ]
        ]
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
     "status": "sau",
     "slug": "cay-tim-kiem"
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
        "type": "textalign",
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
        "caption": "Cửa sổ phủ 5 kí tự đầu «ABABA» để so với mẫu «ABABC»: bốn kí tự đầu khớp nhau.",
        "text": "ABABABC",
        "pattern": "ABABC",
        "offset": 0,
        "textLabel": "Chuỗi",
        "patternLabel": "Mẫu",
        "textHi": [
         0,
         1,
         2,
         3,
         4
        ],
        "patternHi": [
         0,
         1,
         2,
         3,
         4
        ],
        "note": "Mẫu trượt dưới chuỗi; ô vàng là cửa sổ đang so sánh."
       },
       {
        "label": "Hình B — Lệch ở kí tự thứ 5 sau 5 lần so sánh",
        "type": "textalign",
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
        "caption": "Kí tự thứ 5 của văn bản là A nhưng mẫu cần C: thất bại sau 5 lần so sánh, trượt mẫu sang phải 1 ô.",
        "text": "ABABABC",
        "pattern": "ABABC",
        "offset": 0,
        "textLabel": "Chuỗi",
        "patternLabel": "Mẫu",
        "textHi": [
         0,
         1,
         2,
         3,
         4
        ],
        "patternHi": [
         0,
         1,
         2,
         3,
         4
        ],
        "note": "Mẫu trượt dưới chuỗi; ô vàng là cửa sổ đang so sánh."
       },
       {
        "label": "Hình C — Vị trí bắt đầu 1 lệch ngay kí tự đầu",
        "type": "textalign",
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
        "caption": "B ≠ A nên chỉ tốn 1 lần so sánh (tổng đã 6). Trượt tiếp sang vị trí bắt đầu 2.",
        "text": "ABABABC",
        "pattern": "ABABC",
        "offset": 1,
        "textLabel": "Chuỗi",
        "patternLabel": "Mẫu",
        "textHi": [
         1,
         2,
         3,
         4,
         5
        ],
        "patternHi": [
         0,
         1,
         2,
         3,
         4
        ],
        "note": "Mẫu trượt dưới chuỗi; ô vàng là cửa sổ đang so sánh."
       },
       {
        "label": "Hình Z — Khớp toàn bộ mẫu tại vị trí bắt đầu 2",
        "type": "textalign",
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
        "caption": "«ABABC» khớp đủ 5 kí tự: thêm 5 lần so sánh, tổng cộng 11 lần. Mẫu bắt đầu ở kí tự thứ 3 của văn bản.",
        "text": "ABABABC",
        "pattern": "ABABC",
        "offset": 2,
        "textLabel": "Chuỗi",
        "patternLabel": "Mẫu",
        "textHi": [
         2,
         3,
         4,
         5,
         6
        ],
        "patternHi": [
         0,
         1,
         2,
         3,
         4
        ],
        "note": "Mẫu trượt dưới chuỗi; ô vàng là cửa sổ đang so sánh."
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
     "status": "sau",
     "slug": "tim-trong-van-ban"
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
        "type": "array",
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
        "caption": "Không có chỉ mục, mỗi lần tìm sách Robot phải mở kiểm tra cả 10.000 cuốn, kể cả 9.963 cuốn không liên quan.",
        "labels": [
         "đầu",
         "",
         "",
         "",
         "cuối"
        ]
       },
       {
        "label": "Hình B — Lập chỉ mục ngược một lần: chủ đề → danh sách mã sách",
        "type": "table",
        "items": [
         "Robot → 37 mã sách",
         "Toán → danh sách mã",
         "Truyện → danh sách mã",
         "Khoa học → danh sách mã"
        ],
        "hi": [
         0
        ],
        "caption": "Đọc 10.000 cuốn một lần duy nhất để ghi sổ: mỗi chủ đề trỏ tới danh sách mã sách thuộc chủ đề đó.",
        "head": [
         "Chủ đề",
         "Chỉ mục trỏ tới"
        ],
        "rows": [
         [
          "Robot",
          "37 mã sách"
         ],
         [
          "Toán",
          "danh sách mã"
         ],
         [
          "Truyện",
          "danh sách mã"
         ],
         [
          "Khoa học",
          "danh sách mã"
         ]
        ]
       },
       {
        "label": "Hình C — Tra «Robot»: mở đúng một mục, đọc 37 mã sách",
        "type": "table",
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
        "caption": "Mỗi lần tra chỉ tốn 1 lần mở sổ cộng 37 mã sách kết quả: 38 thao tác đọc thay vì 10.000.",
        "head": [
         "Bước tra",
         "Kết quả"
        ],
        "rows": [
         [
          "Mở mục Robot",
          "1 lần tra chỉ mục"
         ],
         [
          "Đọc mã sách",
          "37 mã"
         ],
         [
          "Không quét",
          "9.963 cuốn còn lại"
         ]
        ]
       },
       {
        "label": "Hình Z — Hòa vốn từ lần tra thứ 2, thắng lớn khi tra nhiều lần",
        "type": "table",
        "items": [
         "1 lần tra: 10038 > 10000",
         "2 lần tra: 10076 < 20000",
         "10 lần tra: 10380 << 100000"
        ],
        "hi": [
         1,
         2
        ],
        "caption": "Lần tra đầu tiên chỉ mục còn đắt hơn vì phải trả chi phí lập sổ; từ lần tra thứ 2 trở đi chỉ mục thắng, và càng tra nhiều càng thắng đậm.",
        "head": [
         "Số lần tra",
         "Quét toàn bộ",
         "Có chỉ mục"
        ],
        "rows": [
         [
          1,
          10000,
          10038
         ],
         [
          2,
          20000,
          10076
         ],
         [
          10,
          100000,
          10380
         ]
        ]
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
     "status": "sau",
     "slug": "chi-muc-tim-kiem"
    },
    {
     "code": "3.7",
     "exercises": [
      {
       "hint": "2 + 14 = 16 < 18 loại 2; 4 + 14 = 18 đúng đích. Chỉ cần 2 lần xét.",
       "level": "Dễ",
       "task": "Lần theo hai con trỏ bằng tay trên dãy đã xếp 2, 4, 7, 9, 11, 14 với đích 18. Ghi từng cặp xét, tổng và đầu bị loại."
      },
      {
       "hint": "Thêm nhánh sau vòng lặp khi hai con trỏ gặp nhau mà chưa tìm thấy. Lần theo tay: 1 + 21 = 22 loại 21; 1 + 17 = 18 loại 1; 4 + 17 = 21 loại 17; 4 + 13 = 17 loại 4; 6 + 13 = 19 loại 6; 9 + 13 = 22 loại 13; 9 + 10 = 19 loại 9. Hai con trỏ gặp nhau tại thẻ 10 sau 7 lần xét, kết luận không có cặp nào có tổng 20.",
       "level": "Trung bình",
       "task": "Sửa chương trình bài mẫu để tìm cặp có tổng 20 trong dãy đã xếp [1, 4, 6, 9, 10, 13, 17, 21], in cặp và số lần xét. Nếu không có cặp, in «Không có cặp nào»."
      },
      {
       "hint": "Đầu trái cộng phần tử lớn nhất còn lại vẫn nhỏ hơn đích, mọi phần tử khác đều nhỏ hơn hoặc bằng phần tử lớn nhất đó. Ví dụ chưa xếp: dãy 8, 1, 7 với đích 15, hai đầu 8 + 7 = 15 đúng ngay; hãy tự dựng dãy mà đầu trái bị loại oan, chẳng hạn 6, 9, 2 với đích 15: hai đầu 6 + 2 = 8 < 15 loại 6, nhưng 6 + 9 = 15 là cặp đúng bị bỏ mất.",
       "level": "Nâng cao",
       "task": "Chứng minh rằng nếu tổng hai đầu nhỏ hơn đích thì đầu trái không thể thuộc bất kì cặp đúng nào trong đoạn còn lại. Vì sao lập luận này hỏng nếu dãy chưa sắp xếp? Cho một ví dụ cụ thể."
      },
      {
       "hint": "Khi tìm thấy cặp, đếm số phần tử bằng nhau liên tiếp ở đầu trái và đầu phải rồi nhân hai số đếm. Đáp án: 2 + 6 có 1 × 2 = 2 cặp, 3 + 5 có 3 × 1 = 3 cặp, tổng 5 cặp.",
       "level": "Chuyên sâu",
       "task": "Đếm tất cả các cặp có tổng bằng đích trong dãy đã xếp có phần tử trùng nhau, chẳng hạn [2, 3, 3, 3, 5, 6, 6] với đích 8, mà không thử mọi cặp. Xử lí các giá trị trùng nhau ở hai đầu như thế nào?"
      }
     ],
     "goal": "Tìm hai phần tử có tổng bằng đích trong dãy đã sắp xếp tăng dần bằng hai con trỏ tiến từ hai đầu vào giữa, mỗi bước loại chắc chắn một đầu, và chứng minh vì sao việc loại đó an toàn.",
     "grades": [
      4,
      5
     ],
     "links": [
      "3.2",
      "3.1",
      "2.5",
      "1.2"
     ],
     "misconception": {
      "right": "Cách loại một đầu chỉ đúng khi dãy đã sắp xếp tăng dần: tổng quá lớn thì đầu phải quá lớn với mọi thẻ còn lại, tổng quá nhỏ thì đầu trái quá nhỏ với mọi thẻ còn lại. Mỗi bước chỉ một con trỏ di chuyển, con trỏ còn lại đứng yên chờ xét cặp mới.",
      "wrong": "Hai con trỏ dùng được trên mọi dãy, không cần sắp xếp trước, và mỗi bước cả hai con trỏ cùng tiến vào giữa."
     },
     "model": "twoPointers",
     "predict": {
      "answer": 0,
      "explain": "Thẻ 30 cộng với thẻ nhỏ nhất là 3 đã vượt đích 31, nên 30 cộng với bất kì thẻ nào khác cũng vượt đích. Thẻ 30 không thể thuộc cặp đúng và bị loại chắc chắn; thẻ 3 vẫn có thể ghép với thẻ nhỏ hơn 30.",
      "options": [
       "Bỏ thẻ 30, lùi con trỏ phải về thẻ 24",
       "Bỏ thẻ 3, tiến con trỏ trái lên thẻ 5",
       "Bỏ cả hai thẻ 3 và 30"
      ],
      "q": "Dãy đã xếp tăng dần là 3, 5, 8, 12, 15, 19, 24, 30 và đích là 31. Cặp hai đầu 3 + 30 = 33 lớn hơn đích. Bước tiếp theo nên làm gì?"
     },
     "sample": {
      "formula": "Mỗi lần xét loại đúng một đầu hoặc tìm thấy cặp, nên với n = 8 thẻ cần tối đa n − 1 = 7 lần xét; bài mẫu tìm thấy ở lần thứ 6. Thử mọi cặp cần 8 × 7 / 2 = 28 lần xét. Tổng quát: hai con trỏ tốn tối đa n − 1 lần xét trên dãy đã sắp xếp, thử mọi cặp tốn n(n − 1) / 2 lần.",
      "frames": [
       {
        "caption": "Cặp đầu tiên 3 + 30 = 33, lớn hơn đích 31. Thẻ 30 quá lớn với mọi thẻ còn lại nên bị loại.",
        "hi": [
         0,
         7
        ],
        "items": [
         3,
         5,
         8,
         12,
         15,
         19,
         24,
         30
        ],
        "label": "Hình A — Hai con trỏ ở hai đầu",
        "type": "array",
        "pointers": {
         "trái": 0,
         "phải": 7
        },
        "done": []
       },
       {
        "caption": "Cặp mới 3 + 24 = 27, nhỏ hơn đích 31. Thẻ 3 quá nhỏ với mọi thẻ còn lại nên bị loại, con trỏ trái tiến lên.",
        "hi": [
         0,
         6
        ],
        "items": [
         3,
         5,
         8,
         12,
         15,
         19,
         24,
         30
        ],
        "label": "Hình B — Lùi con trỏ phải",
        "type": "array",
        "pointers": {
         "trái": 0,
         "phải": 6
        },
        "done": []
       },
       {
        "caption": "Sau khi loại thêm thẻ 5 (5 + 24 = 29 < 31), cặp 8 + 24 = 32 > 31 nên thẻ 24 bị loại. Tiếp theo 8 + 19 = 27 < 31 nên thẻ 8 bị loại.",
        "hi": [
         2,
         6
        ],
        "items": [
         3,
         5,
         8,
         12,
         15,
         19,
         24,
         30
        ],
        "label": "Hình C — Hai con trỏ tiến gần nhau",
        "type": "array",
        "pointers": {
         "trái": 2,
         "phải": 6
        },
        "done": []
       },
       {
        "caption": "Lần xét thứ sáu: 12 + 19 = 31, đúng đích. Chỉ 6 lần xét thay vì thử cả 28 cặp.",
        "hi": [
         3,
         5
        ],
        "items": [
         3,
         5,
         8,
         12,
         15,
         19,
         24,
         30
        ],
        "label": "Hình Z — Cặp đúng đích",
        "type": "array",
        "pointers": {
         "trái": 3,
         "phải": 5
        },
        "done": [
         3,
         5
        ]
       }
      ],
      "input": "day = [3, 5, 8, 12, 15, 19, 24, 30], dich = 31",
      "output": "12 + 19 = 31 sau 6 lần xét",
      "problem": "Dãy thẻ giá đã sắp xếp tăng dần là 3, 5, 8, 12, 15, 19, 24, 30 (nghìn đồng). Tìm hai thẻ có tổng đúng 31 nghìn đồng bằng hai con trỏ từ hai đầu, in cặp tìm được và số lần xét cặp.",
      "proof": "Giả sử hai con trỏ đang ở hai đầu của đoạn còn lại và cặp đúng, nếu có, nằm trong đoạn này. Nếu tổng hai đầu nhỏ hơn đích, đầu trái cộng với phần tử lớn nhất còn lại vẫn nhỏ hơn đích, nên đầu trái không ghép được với ai và loại nó không làm mất cặp đúng. Nếu tổng lớn hơn đích, đầu phải cộng với phần tử nhỏ nhất còn lại đã vượt đích, nên đầu phải cũng không ghép được với ai. Mỗi bước giữ nguyên khả năng tìm thấy cặp đúng trong đoạn còn lại, và đoạn ngắn đi một phần tử, nên thuật toán dừng sau tối đa 7 lần xét.",
      "pseudo": "trai ← vị trí đầu dãy, phai ← vị trí cuối dãy\ndem ← 0\nTRONG KHI trai < phai:\n    dem ← dem + 1\n    tong ← day[trai] + day[phai]\n    NẾU tong = dich THÌ:\n        IN day[trai], day[phai] và dem; DỪNG\n    NẾU tong < dich THÌ:\n        trai ← trai + 1\n    NẾU KHÔNG THÌ:\n        phai ← phai − 1\nIN không có cặp nào",
      "python": "day = [3, 5, 8, 12, 15, 19, 24, 30]\ndich = 31\ntrai = 0\nphai = len(day) - 1\ndem = 0\nwhile trai < phai:\n    dem = dem + 1\n    tong = day[trai] + day[phai]\n    if tong == dich:\n        print(str(day[trai]) + \" + \" + str(day[phai]) + \" = \" + str(dich) + \" sau \" + str(dem) + \" lần xét\")\n        break\n    elif tong < dich:\n        trai = trai + 1\n    else:\n        phai = phai - 1",
      "scratch": "khi bấm cờ xanh\nđặt [trái v] thành (1)\nđặt [phải v] thành (độ dài của [dãy v])\nđặt [đếm v] thành (0)\nđặt [tìm thấy v] thành (0)\nlặp lại cho đến khi <<(trái) > ((phải) - (1))> hoặc <(tìm thấy) = (1)>>\n  thay đổi [đếm v] một lượng (1)\n  đặt [tổng v] thành ((mục (trái) của [dãy v]) + (mục (phải) của [dãy v]))\n  nếu <(tổng) = (đích)> thì\n    đặt [tìm thấy v] thành (1)\n  nếu không thì\n    nếu <(tổng) < (đích)> thì\n      thay đổi [trái v] một lượng (1)\n    nếu không thì\n      thay đổi [phải v] một lượng (-1)",
      "table": {
       "head": [
        "Lần xét",
        "Con trỏ trái",
        "Con trỏ phải",
        "Tổng",
        "Quyết định"
       ],
       "rows": [
        [
         "1",
         "3",
         "30",
         "33",
         "33 > 31: loại 30, lùi con trỏ phải"
        ],
        [
         "2",
         "3",
         "24",
         "27",
         "27 < 31: loại 3, tiến con trỏ trái"
        ],
        [
         "3",
         "5",
         "24",
         "29",
         "29 < 31: loại 5, tiến con trỏ trái"
        ],
        [
         "4",
         "8",
         "24",
         "32",
         "32 > 31: loại 24, lùi con trỏ phải"
        ],
        [
         "5",
         "8",
         "19",
         "27",
         "27 < 31: loại 8, tiến con trỏ trái"
        ],
        [
         "6",
         "12",
         "19",
         "31",
         "31 = 31: tìm thấy cặp"
        ]
       ]
      },
      "variant": "Với đích 32 trên cùng dãy, hai con trỏ xét lần lượt 3 + 30, 3 + 24, 5 + 24, 8 + 24 và tìm thấy 8 + 24 = 32 sau 4 lần xét. Nếu dãy chưa sắp xếp, phải sắp xếp trước (chi phí sắp xếp tính riêng) hoặc dùng bảng băm ở nút 3.3 để tìm số còn thiếu dich − x cho từng phần tử."
     },
     "scenario": "Tám thẻ giá đã xếp tăng dần: 3, 5, 8, 12, 15, 19, 24, 30 (nghìn đồng). Em cần chọn hai thẻ cộng lại đúng 31 nghìn đồng. Thay vì thử mọi cặp, em đặt một ngón tay ở thẻ nhỏ nhất và một ngón tay ở thẻ lớn nhất: tổng còn nhỏ thì nhích ngón trái sang phải, tổng quá lớn thì nhích ngón phải sang trái.",
     "slug": "hai-con-tro",
     "status": "sau",
     "tht": [
      {
       "bang": "A",
       "why": "Vòng lặp while với hai chỉ số trái, phải và rẽ nhánh theo tổng là bài Python điển hình; đếm số lần xét cặp cho thấy rõ lợi thế so với thử mọi cặp."
      },
      {
       "bang": "M1",
       "why": "Chứng minh đầu bị loại không thể thuộc cặp đúng là lập luận bất biến và loại trừ, đúng chất toán – logic; số cặp thử toàn bộ là tổ hợp chập 2."
      },
      {
       "bang": "D1",
       "why": "Hai nhân vật đứng ở hai đầu hàng thẻ số trong Scratch, tiến vào giữa theo tổng hai thẻ đang đứng, là hoạt cảnh trực quan cho trò chơi tìm cặp số."
      }
     ],
     "title": "Hai con trỏ — tìm cặp có tổng đích"
    }
   ],
   "slug": "tim-kiem"
  },
  {
   "id": 4,
   "name": "Đệ quy & chia để trị",
   "tag": "Bài lớn tự thu nhỏ",
   "color": "#7c3aed",
   "desc": "Đệ quy, tháp Hà Nội, Fibonacci, chia để trị, quay lui và memo: thuật toán tự gọi chính mình trên bài toán nhỏ hơn.",
   "status": "sau",
   "nodes": [
    {
     "code": "4.1",
     "exercises": [
      {
       "hint": "Bốn bạn có 4! = 24 cách; chồng lời gọi sâu nhất gồm 5 lời gọi từ n = 4 tới n = 0.",
       "level": "Dễ",
       "task": "Lần theo từng lời gọi của giai_thua(4) như bảng bài mẫu: ghi chồng lời gọi đi xuống và kết quả trả về ở từng tầng."
      },
      {
       "hint": "tong(n) = n + tong(n − 1); tong(10) gọi xuống tới tong(0) nên có 11 lời gọi và 10 phép cộng.",
       "level": "Trung bình",
       "task": "Viết hàm đệ quy tong(n) tính 1 + 2 + ... + n với trường hợp cơ sở tong(0) = 0. Kiểm tra tong(10) = 55 và đếm số lời gọi."
      },
      {
       "hint": "Hàm (1) gọi xuống n = −1, −2, ... không bao giờ chạm cơ sở. Hàm (2) đi xa dần khỏi cơ sở. Đệ quy đúng cần cả hai: cơ sở và thu nhỏ về phía cơ sở.",
       "level": "Nâng cao",
       "task": "Hai hàm sau đều hỏng: (1) giai_thua(n) trả về n × giai_thua(n − 1) mà không có trường hợp cơ sở; (2) trả về n × giai_thua(n + 1) với cơ sở n = 0. Giải thích mỗi hàm hỏng vì sao và sửa lại."
      },
      {
       "hint": "Cơ sở n = 0: 0 = 0. Giả sử đúng ở n − 1, cộng thêm n và rút gọn. Vòng lặp dùng một biến tổng, đệ quy giữ n tầng chờ trong chồng lời gọi.",
       "level": "Chuyên sâu",
       "task": "Chứng minh bằng quy nạp tong(n) = n × (n + 1) / 2, rồi so sánh đệ quy với vòng lặp tính tổng: số bước, bộ nhớ phụ (chồng lời gọi) và trường hợp nào nên chọn cách nào."
      }
     ],
     "goal": "Hiểu đệ quy gồm trường hợp cơ sở và bước đệ quy thu nhỏ bài toán; lần theo chồng lời gọi đi xuống rồi trả kết quả đi lên, và giải thích vì sao thiếu trường hợp cơ sở thì chương trình không dừng.",
     "grades": [
      5
     ],
     "links": [
      "1.5",
      "4.2",
      "4.3",
      "7.2"
     ],
     "misconception": {
      "right": "Mỗi lời gọi phải đưa bài toán nhỏ dần về trường hợp cơ sở (ở đây n giảm 1 mỗi lần, tới n = 0 thì trả về 1 ngay). Thiếu trường hợp cơ sở hoặc không thu nhỏ được thì lời gọi chồng chất vô hạn và chương trình không bao giờ kết thúc.",
      "wrong": "Đệ quy là hàm gọi chính nó mãi mãi, máy tự biết lúc nào phải dừng."
     },
     "predict": {
      "answer": 0,
      "explain": "Phép nhân 3 × giai_thua(2) chưa làm được vì chưa biết giai_thua(2). Máy gọi bài toán nhỏ hơn trước, ghi nhớ việc nhân còn đang chờ, và chỉ nhân khi kết quả trả về.",
      "options": [
       "Gọi giai_thua(2) và chờ kết quả của nó rồi mới nhân với 3",
       "Gọi giai_thua(4) để bài toán lớn dần lên",
       "Trả về ngay 6 vì 3 × 2 = 6"
      ],
      "q": "Hàm giai_thua(n): nếu n = 0 thì trả về 1, còn lại trả về n × giai_thua(n − 1). Khi tính giai_thua(3), điều gì xảy ra đầu tiên?"
     },
     "sample": {
      "formula": "giai_thua(0) = 1; giai_thua(n) = n × giai_thua(n − 1) với n ≥ 1. Vậy 5! = 5 × 4 × 3 × 2 × 1 × 1 = 120. Số lời gọi là 6 (n = 5, 4, 3, 2, 1, 0), số phép nhân là 5.",
      "frames": [
       {
        "caption": "Chọn bạn đứng đầu có 5 cách; phần còn lại là bài toán 4 bạn. Phép nhân phải chờ kết quả của 4!.",
        "hi": [
         0
        ],
        "items": [
         "5! = 5 × 4!",
         "4! chưa biết"
        ],
        "label": "Hình A — Bài toán gốc",
        "type": "flow",
        "nodes": [
         {
          "id": "a",
          "label": "5! = 5 × 4!",
          "x": 290,
          "y": 55
         },
         {
          "id": "b",
          "label": "4! chưa biết → gọi nhỏ hơn",
          "x": 290,
          "y": 165
         }
        ],
        "edges": [
         [
          "a",
          "b",
          "chờ"
         ]
        ],
        "activeEdges": [
         [
          "a",
          "b"
         ]
        ],
        "viewBox": "0 0 580 220"
       },
       {
        "caption": "Sáu lời gọi chồng lên nhau. Tới n = 0, trường hợp cơ sở trả về 1 ngay, không gọi thêm nữa.",
        "hi": [
         5
        ],
        "items": [
         "giai_thua(5) chờ",
         "giai_thua(4) chờ",
         "giai_thua(3) chờ",
         "giai_thua(2) chờ",
         "giai_thua(1) chờ",
         "giai_thua(0) = 1"
        ],
        "label": "Hình B — Đi xuống tới cơ sở",
        "type": "stack"
       },
       {
        "caption": "Kết quả trả ngược lên từng tầng: mỗi tầng làm nốt phép nhân đang chờ của mình.",
        "hi": [
         4
        ],
        "items": [
         "1! = 1 × 1 = 1",
         "2! = 2 × 1 = 2",
         "3! = 3 × 2 = 6",
         "4! = 4 × 6 = 24",
         "5! chờ 24"
        ],
        "label": "Hình C — Trả kết quả đi lên",
        "type": "stack"
       },
       {
        "caption": "Tầng ngoài cùng nhân xong: 120 cách xếp hàng. Tổng cộng 6 lời gọi và 5 phép nhân.",
        "hi": [
         1
        ],
        "items": [
         "5! = 5 × 24 = 120"
        ],
        "label": "Hình Z — Kết quả",
        "type": "flow",
        "nodes": [
         {
          "id": "a",
          "label": "4! = 24",
          "x": 290,
          "y": 50
         },
         {
          "id": "b",
          "label": "5! = 5 × 24 = 120",
          "x": 290,
          "y": 160
         }
        ],
        "edges": [
         [
          "a",
          "b",
          "trả lên"
         ]
        ],
        "activeEdges": [
         [
          "a",
          "b"
         ]
        ],
        "viewBox": "0 0 580 215"
       }
      ],
      "input": "n = 5",
      "output": "120",
      "problem": "Năm bạn xếp thành một hàng chụp ảnh. Dùng đệ quy tính số cách xếp hàng, tức 5! = 5 × 4 × 3 × 2 × 1, và in kết quả.",
      "proof": "Đếm cách xếp: vị trí đầu có 5 lựa chọn, bốn vị trí còn lại có 4! cách, nên 5! = 5 × 4!. Lặp lại lập luận, mỗi lần bài toán nhỏ đi một bạn. Trường hợp cơ sở 0! = 1 vì xếp hàng rỗng có đúng một cách (không xếp ai). Mỗi lời gọi giảm n đi 1 nên sau đúng 5 bước phải tới n = 0: chương trình chắc chắn dừng, và các phép nhân chờ được thực hiện ngược lên cho đúng tích 5 × 4 × 3 × 2 × 1 = 120.",
      "pseudo": "HÀM giai_thua(n):\n    NẾU n = 0 THÌ TRẢ VỀ 1\n    TRẢ VỀ n × giai_thua(n − 1)\nIN giai_thua(5)",
      "python": "def giai_thua(n):\n    if n == 0:\n        return 1\n    return n * giai_thua(n - 1)\n\nprint(giai_thua(5))",
      "scratch": "Tạo khối lệnh [giai_thua] với đầu vào (n) và danh sách [cho]: nếu <(n) = (0)> thì đặt [ket_qua] thành (1); nếu không thì thêm (n) vào danh sách [cho], gọi khối giai_thua với (n − 1), rồi đặt [ket_qua] thành ((phần tử cuối của [cho]) * (ket_qua)) và xóa phần tử cuối. Chương trình chính gọi giai_thua với (5) rồi nói (ket_qua). (Scratch không trả về giá trị trực tiếp và biến dùng chung cho mọi lời gọi, nên danh sách [cho] đóng vai chồng lời gọi để nhớ phép nhân đang chờ của từng tầng.)",
      "table": {
       "head": [
        "Lời gọi",
        "Việc làm",
        "Kết quả khi trả về"
       ],
       "rows": [
        [
         "giai_thua(5)",
         "Gọi giai_thua(4), chờ nhân 5",
         "5 × 24 = 120"
        ],
        [
         "giai_thua(4)",
         "Gọi giai_thua(3), chờ nhân 4",
         "4 × 6 = 24"
        ],
        [
         "giai_thua(3)",
         "Gọi giai_thua(2), chờ nhân 3",
         "3 × 2 = 6"
        ],
        [
         "giai_thua(2)",
         "Gọi giai_thua(1), chờ nhân 2",
         "2 × 1 = 2"
        ],
        [
         "giai_thua(1)",
         "Gọi giai_thua(0), chờ nhân 1",
         "1 × 1 = 1"
        ],
        [
         "giai_thua(0)",
         "Trường hợp cơ sở, không gọi thêm",
         "1"
        ]
       ]
      },
      "variant": "Sáu bạn xếp hàng: 6! = 6 × 5! = 6 × 120 = 720 cách, chỉ thêm một lời gọi và một phép nhân. Đổi bài toán: tổng 1 + 2 + ... + n cũng đệ quy được, tong(0) = 0 và tong(n) = n + tong(n − 1)."
     },
     "scenario": "Năm bạn xếp thành một hàng chụp ảnh. Chọn bạn đứng đầu có 5 cách, bốn bạn còn lại xếp hàng theo mọi cách của chính bài toán 4 bạn. Bài toán 5 bạn chứa bài toán 4 bạn giống hệt nhưng nhỏ hơn — đó là đệ quy.",
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A hay gặp bài toán con giống hệt bài toán gốc nhưng nhỏ hơn; nhận ra cấu trúc đó giúp viết lời giải gọn bằng đệ quy hoặc vòng lặp tương đương."
      },
      {
       "bang": "M1",
       "why": "Định nghĩa truy hồi và chứng minh bằng quy nạp (đúng ở n = 0, đúng ở n − 1 thì đúng ở n) là tư duy toán – logic của bảng M1."
      },
      {
       "bang": "D1",
       "why": "Trong Scratch, khối lệnh tự tạo có thể gọi chính nó để vẽ cây, bông tuyết và hình lặp lại nhỏ dần trong trò chơi."
      }
     ],
     "title": "Đệ quy là gì — bài toán tự gọi chính mình nhỏ hơn",
     "model": "recursionBase",
     "status": "sau",
     "slug": "de-quy"
    },
    {
     "code": "4.2",
     "exercises": [
      {
       "hint": "Đĩa lớn nhất chuyển ở nước giữa: nước thứ 4 trong 7 nước.",
       "level": "Dễ",
       "task": "Chuyển tháp 3 đĩa từ A sang C bằng tay hoặc trên mô hình, ghi lại 7 nước đi và kiểm tra đĩa 3 chuyển ở nước thứ mấy."
      },
      {
       "hint": "2^6 − 1 = 63 nước. Đếm bằng biến dem như bài mẫu nhưng bỏ lệnh in từng nước.",
       "level": "Trung bình",
       "task": "Dự đoán số nước cho tháp 6 đĩa bằng công thức 2^n − 1, rồi sửa chương trình bài mẫu thành chỉ đếm (không in từng nước) để kiểm chứng."
      },
      {
       "hint": "Trước khi đĩa 4 chuyển, tháp 3 đĩa phải gom ở một cọc: ít nhất 7 nước. Sau khi đĩa 4 tới đích cũng cần ít nhất 7 nước nữa, cộng 1 nước của đĩa 4.",
       "level": "Nâng cao",
       "task": "Chứng minh không có cách chuyển tháp 4 đĩa nào ít hơn 15 nước, dùng lập luận về vị trí ba đĩa nhỏ ngay trước và ngay sau khi đĩa 4 chuyển."
      },
      {
       "hint": "Quy nạp: 2(2^(n−1) − 1) + 1 = 2^n − 1. Tháp 64 đĩa cần khoảng 584 tỉ năm, hơn 100 lần tuổi Trái Đất.",
       "level": "Chuyên sâu",
       "task": "Chứng minh bằng quy nạp T(n) = 2^n − 1 với mọi n, rồi tính thời gian chuyển tháp 64 đĩa nếu mỗi giây chuyển một nước và so sánh với tuổi của Trái Đất (khoảng 4,5 tỉ năm)."
      }
     ],
     "goal": "Dùng chiến lược đệ quy ba bước để chuyển tháp đĩa đúng luật, lập công thức truy hồi số nước đi T(n) = 2T(n − 1) + 1 và chứng minh không thể ít hơn 2^n − 1 nước.",
     "grades": [
      4,
      5
     ],
     "links": [
      "4.1",
      "4.3",
      "1.3"
     ],
     "misconception": {
      "right": "Đĩa lớn nhất chuyển đúng một lần ở giữa quá trình. Trước đó phải chuyển tháp 3 đĩa sang cọc phụ (7 nước), sau đó chuyển tháp 3 đĩa lên trên nó (7 nước nữa): tổng 15 nước, tức 2^4 − 1 chứ không phải 2 × 4.",
      "wrong": "Bốn đĩa thì cần khoảng 8 nước, cứ chuyển đĩa lớn nhất trước rồi xếp các đĩa nhỏ theo sau."
     },
     "predict": {
      "answer": 0,
      "explain": "Đĩa lớn nhất chỉ chuyển được khi không có đĩa nào đè lên nó (cọc A trống phía trên) và cọc đích C không có đĩa nhỏ nào chờ sẵn, vì đĩa lớn không đặt lên đĩa nhỏ được. Vậy ba đĩa nhỏ bắt buộc gom ở cọc B.",
      "options": [
       "Gom thành tháp ở cọc B, cọc còn lại",
       "Gom thành tháp ở cọc C để chờ sẵn",
       "Vẫn nằm trên đĩa lớn nhất ở cọc A"
      ],
      "q": "Tháp 4 đĩa ở cọc A, cần chuyển sang cọc C. Ngay trước khi chuyển đĩa lớn nhất từ A sang C, ba đĩa nhỏ phải ở đâu?"
     },
     "sample": {
      "formula": "Gọi T(n) là số nước ít nhất cho tháp n đĩa: T(0) = 0 và T(n) = 2T(n − 1) + 1 (chuyển tháp n − 1 đĩa sang cọc phụ, chuyển đĩa lớn nhất, chuyển tháp n − 1 đĩa lên trên). Vậy T(4) = 2 × 7 + 1 = 15 = 2^4 − 1.",
      "frames": [
       {
        "caption": "Bốn đĩa xếp ở cọc A, đĩa lớn nhất ở dưới cùng (ghi từ đáy lên đỉnh).",
        "hi": [
         0
        ],
        "items": [
         "A: 4-3-2-1",
         "B: trống",
         "C: trống"
        ],
        "label": "Hình A — Tháp ban đầu",
        "type": "hanoi",
        "pegs": [
         [
          4,
          3,
          2,
          1
         ],
         [],
         []
        ]
       },
       {
        "caption": "Tháp 3 đĩa nhỏ đã gom sang cọc B bằng đúng bài toán 3 đĩa (7 nước). Đĩa 4 lộ ra, cọc C trống.",
        "hi": [
         1
        ],
        "items": [
         "A: 4",
         "B: 3-2-1",
         "C: trống"
        ],
        "label": "Hình B — Sau 7 nước",
        "type": "hanoi",
        "pegs": [
         [
          4
         ],
         [
          3,
          2,
          1
         ],
         []
        ]
       },
       {
        "caption": "Đĩa lớn nhất chuyển từ A sang C — lần chuyển duy nhất của nó, nằm đúng giữa 15 nước.",
        "hi": [
         2
        ],
        "items": [
         "A: trống",
         "B: 3-2-1",
         "C: 4"
        ],
        "label": "Hình C — Nước thứ 8",
        "type": "hanoi",
        "pegs": [
         [],
         [
          3,
          2,
          1
         ],
         [
          4
         ]
        ]
       },
       {
        "caption": "Chuyển tháp 3 đĩa từ B lên trên đĩa 4 thêm 7 nước nữa. Tổng 7 + 1 + 7 = 15 nước.",
        "hi": [
         2
        ],
        "items": [
         "A: trống",
         "B: trống",
         "C: 4-3-2-1"
        ],
        "label": "Hình Z — Tháp hoàn thành",
        "type": "hanoi",
        "pegs": [
         [],
         [],
         [
          4,
          3,
          2,
          1
         ]
        ]
       }
      ],
      "input": "n = 4 đĩa, từ cọc A sang cọc C, cọc phụ B",
      "output": "Chuyển đĩa 1: A → B\nChuyển đĩa 2: A → C\nChuyển đĩa 1: B → C\nChuyển đĩa 3: A → B\nChuyển đĩa 1: C → A\nChuyển đĩa 2: C → B\nChuyển đĩa 1: A → B\nChuyển đĩa 4: A → C\nChuyển đĩa 1: B → C\nChuyển đĩa 2: B → A\nChuyển đĩa 1: C → A\nChuyển đĩa 3: B → C\nChuyển đĩa 1: A → B\nChuyển đĩa 2: A → C\nChuyển đĩa 1: B → C\nTổng số lần chuyển: 15",
      "problem": "Tháp gồm 4 đĩa (đĩa 1 nhỏ nhất, đĩa 4 lớn nhất) ở cọc A. Chuyển cả tháp sang cọc C, dùng cọc B làm trung gian, mỗi nước chuyển một đĩa trên cùng và không đặt đĩa lớn lên đĩa nhỏ. In từng nước đi và tổng số nước.",
      "proof": "Chiến lược đệ quy chuyển được tháp trong 2T(n − 1) + 1 nước và không vi phạm luật vì đĩa lớn nhất luôn nằm dưới cùng. Không thể ít hơn: đĩa lớn nhất phải chuyển ít nhất một lần; ngay trước lần chuyển đầu tiên của nó, tháp n − 1 đĩa nhỏ phải gom ở một cọc duy nhất (cọc không phải nguồn cũng không phải đích), việc đó cần ít nhất T(n − 1) nước; sau lần chuyển cuối cùng của đĩa lớn nhất cũng cần ít nhất T(n − 1) nước để xếp tháp nhỏ lên trên. Vậy mọi cách đều cần ít nhất 2T(n − 1) + 1 nước, và quy nạp cho T(n) = 2^n − 1.",
      "pseudo": "HÀM thap(n, tu, den, qua):\n    NẾU n = 0 THÌ DỪNG\n    thap(n − 1, tu, qua, den)\n    IN \"Chuyển đĩa\", n, \":\", tu, \"→\", den\n    thap(n − 1, qua, den, tu)\nthap(4, \"A\", \"C\", \"B\")",
      "python": "dem = 0\n\ndef thap(n, tu, den, qua):\n    global dem\n    if n == 0:\n        return\n    thap(n - 1, tu, qua, den)\n    dem += 1\n    print(f\"Chuyển đĩa {n}: {tu} → {den}\")\n    thap(n - 1, qua, den, tu)\n\nthap(4, \"A\", \"C\", \"B\")\nprint(f\"Tổng số lần chuyển: {dem}\")",
      "scratch": "Tạo khối lệnh [thap] với bốn đầu vào (n) (tu) (den) (qua): nếu <(n) > (0)> thì gọi thap với (n − 1) (tu) (qua) (den); thêm dòng (kết hợp (Chuyển đĩa ) (n) (kết hợp (: ) (tu) ( → ) (den))) vào danh sách [nuoc_di]; gọi thap với (n − 1) (qua) (den) (tu). Chương trình chính xóa danh sách [nuoc_di], gọi thap với (4) (A) (C) (B), rồi nói (độ dài của [nuoc_di]). Khối tự gọi chính nó hai lần với vai trò các cọc hoán đổi cho nhau.",
      "table": {
       "head": [
        "Số đĩa n",
        "T(n − 1)",
        "Công thức T(n) = 2T(n − 1) + 1",
        "T(n) = 2^n − 1"
       ],
       "rows": [
        [
         "1",
         "0",
         "2 × 0 + 1",
         "1"
        ],
        [
         "2",
         "1",
         "2 × 1 + 1",
         "3"
        ],
        [
         "3",
         "3",
         "2 × 3 + 1",
         "7"
        ],
        [
         "4",
         "7",
         "2 × 7 + 1",
         "15"
        ]
       ]
      },
      "variant": "Thêm một đĩa: tháp 5 đĩa cần 2 × 15 + 1 = 31 nước, tháp 10 đĩa cần 1 023 nước. Truyền thuyết tháp 64 đĩa cần 2^64 − 1 = 18 446 744 073 709 551 615 nước; chuyển một nước mỗi giây cũng mất khoảng 584 tỉ năm."
     },
     "scenario": "Trò chơi Tháp Hà Nội có ba cọc và các đĩa kích thước khác nhau xếp thành tháp. Mỗi nước chỉ chuyển một đĩa trên cùng, và không bao giờ đặt đĩa lớn lên đĩa nhỏ. Muốn đưa cả tháp sang cọc khác, em buộc phải giải bài toán tháp nhỏ hơn hai lần.",
     "tht": [
      {
       "bang": "A",
       "why": "Mô phỏng quá trình chuyển đĩa và đếm số nước theo quy luật truy hồi là dạng bài đọc đề, lập công thức và kiểm chứng bằng chương trình của bảng A."
      },
      {
       "bang": "M1",
       "why": "Chứng minh T(n) = 2^n − 1 bằng quy nạp và lập luận tối ưu (không thể ít nước hơn) là tư duy chứng minh của bảng M1."
      },
      {
       "bang": "D1",
       "why": "Tháp Hà Nội là trò chơi Scratch kinh điển: nhân vật đĩa chỉ được đặt lên đĩa lớn hơn, luật chơi chính là điều kiện kiểm tra trong khối lệnh."
      }
     ],
     "title": "Tháp Hà Nội — chuyển tháp bằng bài toán nhỏ hơn",
     "model": "hanoi",
     "status": "sau",
     "slug": "thap-ha-noi"
    },
    {
     "code": "4.3",
     "exercises": [
      {
       "hint": "F(11) = 55 + 34 = 89 và F(12) = 89 + 55 = 144.",
       "level": "Dễ",
       "task": "Viết tiếp dãy Fibonacci tới F(12) và ghi rõ mỗi số là tổng của hai số nào."
      },
      {
       "hint": "Vòng lặp cộng 14 lần cho F(2) tới F(15), kết quả 610. Đệ quy ngây thơ cộng 986 lần vì tính lại.",
       "level": "Trung bình",
       "task": "Viết chương trình tính F(15) bằng vòng lặp giữ hai số gần nhất, đếm số phép cộng và so sánh với đệ quy ngây thơ (986 phép cộng)."
      },
      {
       "hint": "F(13) = 233 nên C(12) = 2 × 233 − 1 = 465 lời gọi.",
       "level": "Nâng cao",
       "task": "Trong cây lời gọi fib(10), F(5) bị tính 8 lần và F(2) bị tính 34 lần. Dự đoán số lời gọi của fib(12) bằng công thức C(n) = 2 × F(n + 1) − 1 rồi kiểm chứng bằng chương trình đếm."
      },
      {
       "hint": "Cơ sở n = 0, 1 đúng. Bước quy nạp dùng C(n) = 1 + C(n − 1) + C(n − 2) và F(n + 1) = F(n) + F(n − 1).",
       "level": "Chuyên sâu",
       "task": "Chứng minh bằng quy nạp số lời gọi của đệ quy ngây thơ là C(n) = 2 × F(n + 1) − 1, và giải thích vì sao số lời gọi tăng gần gấp đôi mỗi khi n tăng 2."
      }
     ],
     "goal": "Nắm định nghĩa truy hồi của dãy Fibonacci, tính số hạng bằng đệ quy, và phát hiện đệ quy ngây thơ tính lại cùng một bài toán con rất nhiều lần.",
     "grades": [
      4,
      5
     ],
     "links": [
      "4.1",
      "4.6",
      "1.3"
     ],
     "misconception": {
      "right": "Code ngắn nhưng cây lời gọi phình to: tính F(10) theo đệ quy ngây thơ cần tới 177 lời gọi và 88 phép cộng, vì F(5) bị tính lại 8 lần, F(2) bị tính lại 34 lần. Ngắn về dòng lệnh không có nghĩa ít việc.",
      "wrong": "Code đệ quy Fibonacci rất ngắn nên chắc chắn chạy nhanh."
     },
     "predict": {
      "answer": 2,
      "explain": "Số tiếp theo bằng tổng hai số trước: 5 + 8 = 13. Dãy không cộng một hằng số cố định như 2, 3, 5 mà cộng hai số hạng liền trước.",
      "options": [
       "10",
       "11",
       "13"
      ],
      "q": "Dãy Fibonacci bắt đầu 0, 1, 1, 2, 3, 5, 8. Số tiếp theo là bao nhiêu?"
     },
     "sample": {
      "formula": "F(0) = 0, F(1) = 1, F(n) = F(n − 1) + F(n − 2). Vậy F(10) = 34 + 21 = 55. Số lời gọi C(n) thỏa C(0) = C(1) = 1 và C(n) = 1 + C(n − 1) + C(n − 2), cho C(10) = 177 = 2 × F(11) − 1; số phép cộng là 88.",
      "frames": [
       {
        "caption": "F(0) tới F(5): 0, 1, 1, 2, 3, 5. Mỗi cột bằng tổng hai cột ngay trước nó.",
        "hi": [
         5
        ],
        "items": [
         0,
         1,
         1,
         2,
         3,
         5
        ],
        "label": "Hình A — Sáu số đầu",
        "type": "bars",
        "labels": [
         "F0",
         "F1",
         "F2",
         "F3",
         "F4",
         "F5"
        ]
       },
       {
        "caption": "F(6) = 3 + 5 = 8 và F(7) = 5 + 8 = 13. Cột sau cao dần nhanh hơn cột trước.",
        "hi": [
         6,
         7
        ],
        "items": [
         0,
         1,
         1,
         2,
         3,
         5,
         8,
         13
        ],
        "label": "Hình B — Cộng tiếp",
        "type": "bars",
        "labels": [
         "F0",
         "F1",
         "F2",
         "F3",
         "F4",
         "F5",
         "F6",
         "F7"
        ]
       },
       {
        "caption": "F(8) = 8 + 13 = 21 và F(9) = 13 + 21 = 34, hai số cần để tính F(10).",
        "hi": [
         8,
         9
        ],
        "items": [
         0,
         1,
         1,
         2,
         3,
         5,
         8,
         13,
         21,
         34
        ],
        "label": "Hình C — Gần đích",
        "type": "bars",
        "labels": [
         "F0",
         "F1",
         "F2",
         "F3",
         "F4",
         "F5",
         "F6",
         "F7",
         "F8",
         "F9"
        ]
       },
       {
        "caption": "F(10) = F(9) + F(8) = 34 + 21 = 55. Nhưng đệ quy ngây thơ đã gọi hàm 177 lần để ra kết quả này.",
        "hi": [
         10
        ],
        "items": [
         0,
         1,
         1,
         2,
         3,
         5,
         8,
         13,
         21,
         34,
         55
        ],
        "label": "Hình Z — F(10)",
        "type": "bars",
        "labels": [
         "F0",
         "F1",
         "F2",
         "F3",
         "F4",
         "F5",
         "F6",
         "F7",
         "F8",
         "F9",
         "F10"
        ]
       }
      ],
      "input": "n = 10",
      "output": "F(10) = 55\nSố lời gọi: 177\nSố phép cộng: 88",
      "problem": "Dãy Fibonacci định nghĩa F(0) = 0, F(1) = 1 và F(n) = F(n − 1) + F(n − 2) với n ≥ 2. Dùng đệ quy tính F(10), in kết quả kèm số lời gọi và số phép cộng đã dùng.",
      "proof": "Bảng giá trị cộng trực tiếp cho F(10) = 55. Vì sao 177 lời gọi: fib(10) gọi fib(9) và fib(8); fib(9) lại gọi fib(8) một lần nữa, nên cùng một bài toán con xuất hiện ở nhiều nhánh của cây lời gọi. Đếm theo công thức C(n) = 1 + C(n − 1) + C(n − 2) từ C(0) = C(1) = 1 cho C(2) = 3, C(3) = 5, C(4) = 9, ..., C(10) = 177. Riêng F(5) bị tính 8 lần và F(2) bị tính 34 lần trong cây đó — lãng phí này là lí do cần nút 4.6.",
      "pseudo": "HÀM fib(n):\n    NẾU n < 2 THÌ TRẢ VỀ n\n    TRẢ VỀ fib(n − 1) + fib(n − 2)\nIN fib(10)",
      "python": "loi_goi = 0\nphep_cong = 0\n\ndef fib(n):\n    global loi_goi, phep_cong\n    loi_goi += 1\n    if n < 2:\n        return n\n    phep_cong += 1\n    return fib(n - 1) + fib(n - 2)\n\nprint(f\"F(10) = {fib(10)}\")\nprint(f\"Số lời gọi: {loi_goi}\")\nprint(f\"Số phép cộng: {phep_cong}\")",
      "scratch": "Scratch không trả về giá trị trực tiếp nên tính bằng danh sách: xóa danh sách [F], thêm (0) rồi thêm (1); lặp lại (9) lần: thêm ((phần tử cuối của [F]) + (phần tử áp cuối của [F])) vào [F]. Sau vòng lặp, phần tử thứ 11 của [F] là F(10) = 55 (danh sách Scratch đánh số từ 1, phần tử thứ k + 1 chứa F(k)). Cách này chỉ cần 9 phép cộng vì mỗi số tính đúng một lần.",
      "table": {
       "head": [
        "n",
        "F(n)",
        "Cách tính"
       ],
       "rows": [
        [
         "0",
         "0",
         "Định nghĩa"
        ],
        [
         "1",
         "1",
         "Định nghĩa"
        ],
        [
         "2",
         "1",
         "1 + 0"
        ],
        [
         "3",
         "2",
         "1 + 1"
        ],
        [
         "4",
         "3",
         "2 + 1"
        ],
        [
         "5",
         "5",
         "3 + 2"
        ],
        [
         "6",
         "8",
         "5 + 3"
        ],
        [
         "7",
         "13",
         "8 + 5"
        ],
        [
         "8",
         "21",
         "13 + 8"
        ],
        [
         "9",
         "34",
         "21 + 13"
        ],
        [
         "10",
         "55",
         "34 + 21"
        ]
       ]
      },
      "variant": "F(11) = 55 + 34 = 89 nhưng đệ quy ngây thơ cần 287 lời gọi; F(20) = 6 765 cần tới 21 891 lời gọi. Đổi bối cảnh: số cách leo cầu thang n bậc (mỗi bước 1 hoặc 2 bậc) bằng F(n + 1), vì bậc cuối đến từ bậc n − 1 hoặc n − 2."
     },
     "scenario": "Dãy số 0, 1, 1, 2, 3, 5, 8, 13, ... xuất hiện khi đếm cách leo cầu thang bước 1 hoặc 2 bậc, trong vòng xoắn hạt hoa hướng dương và vỏ ốc. Quy luật chỉ một câu: mỗi số bằng tổng hai số đứng ngay trước nó.",
     "tht": [
      {
       "bang": "A",
       "why": "Bài bảng A thường yêu cầu tính số hạng của dãy có quy luật truy hồi và đếm số bước; Fibonacci là mẫu chuẩn để luyện cả hai."
      },
      {
       "bang": "M1",
       "why": "Nhận ra quy luật dãy số, lập công thức truy hồi và đếm số lời gọi theo công thức là tư duy toán – logic của bảng M1."
      }
     ],
     "title": "Dãy Fibonacci — mỗi số là tổng hai số trước",
     "model": "fibonacci",
     "status": "sau",
     "slug": "fibonacci"
    },
    {
     "code": "4.4",
     "exercises": [
      {
       "hint": "Ghép tầng 1: 9 thắng 4, 7 thắng 1. Chung kết 9 thắng 7. Tổng 3 lần so sánh, 2 tầng chia.",
       "level": "Dễ",
       "task": "Tìm số lớn nhất của [4, 9, 1, 7] bằng chia để trị: vẽ các nhóm khi chia và các cặp khi ghép, đếm số lần so sánh."
      },
      {
       "hint": "Các số chẵn là 8, 12, 10, 2 nên đáp án là 4. Phép ghép là cộng, khác phép so sánh ở bài mẫu.",
       "level": "Trung bình",
       "task": "Đếm số chẵn trong [3, 8, 5, 12, 7, 10, 2, 9] bằng chia để trị: nhóm một số trả về 1 nếu chẵn, 0 nếu lẻ; ghép hai nửa bằng phép cộng. Viết chương trình kiểm chứng."
      },
      {
       "hint": "Lợi ở độ sâu 3 tầng và hai nửa làm song song được. Giảm tổng số việc khi phép ghép rẻ và bài toán con nhỏ đi nhanh, như tìm kiếm nhị phân bỏ hẳn một nửa mỗi bước.",
       "level": "Nâng cao",
       "task": "Quét thẳng tìm số lớn nhất của 8 số cũng cần 7 lần so sánh. Vậy chia để trị lợi ở điểm nào trong bài này, và khi nào chia để trị thật sự giảm tổng số việc? Cho ví dụ từ sắp xếp trộn hoặc tìm kiếm nhị phân."
      },
      {
       "hint": "16 → 8 → 4 → 2 → 1 → 0 cho 5 lần bình phương, cộng 1 phép nhân ở n = 1 thành 6 phép nhân. Gọi hai lần sẽ tính lại cùng một nửa, mất hết lợi thế.",
       "level": "Chuyên sâu",
       "task": "Tính 2^16 bằng chia để trị: mu(x, n) gọi mu(x, n/2) một lần rồi bình phương kết quả (n chẵn). Đếm số phép nhân và so sánh với nhân thẳng 15 phép nhân, rồi giải thích vì sao không gọi mu(x, n/2) hai lần."
      }
     ],
     "goal": "Nắm ba pha chia – trị – ghép của chia để trị, đếm số lần so sánh và số tầng chia, và hiểu chia để trị không phải lúc nào cũng giảm tổng số việc.",
     "grades": [
      5
     ],
     "links": [
      "2.4",
      "3.2",
      "4.1",
      "2.6"
     ],
     "misconception": {
      "right": "Tìm số lớn nhất bằng chia để trị vẫn cần đúng 7 lần so sánh cho 8 số, bằng cách quét thẳng: mỗi số trừ số lớn nhất phải thua ít nhất một lần so sánh. Lợi thế ở đây là độ sâu chỉ 3 tầng (hai nửa làm song song được) và cấu trúc dùng lại cho sắp xếp trộn, tìm kiếm nhị phân — không phải lúc nào cũng ít tổng số việc hơn.",
      "wrong": "Chia để trị luôn ít việc hơn mọi cách làm thẳng, vì bài toán đã được chia nhỏ."
     },
     "predict": {
      "answer": 1,
      "explain": "Mỗi tầng chia giảm kích thước nhóm đi một nửa: 8 xuống 4 (tầng 1), 4 xuống 2 (tầng 2), 2 xuống 1 (tầng 3). Số tầng là log2(8) = 3, tăng rất chậm khi dữ liệu lớn lên.",
      "options": [
       "2 tầng",
       "3 tầng",
       "8 tầng"
      ],
      "q": "Dãy 8 số chia đôi liên tục: 8 → 4 → 2 → 1 phần tử. Cần bao nhiêu tầng chia để mỗi nhóm chỉ còn một phần tử?"
     },
     "sample": {
      "formula": "Số lần so sánh S(n) thỏa S(1) = 0 và S(n) = 2S(n/2) + 1, nên S(8) = 7 = 8 − 1. Số tầng chia là log2(8) = 3: kích thước nhóm đi 8 → 4 → 2 → 1.",
      "frames": [
       {
        "caption": "Tám số chưa biết số nào lớn nhất. Chia dãy thành hai nửa [7, 2, 9, 4] và [8, 3, 6, 5].",
        "hi": [
         2
        ],
        "items": [
         "7",
         "2",
         "9",
         "4",
         "8",
         "3",
         "6",
         "5"
        ],
        "label": "Hình A — Dãy ban đầu",
        "type": "array"
       },
       {
        "caption": "Sau hai tầng chia có bốn nhóm hai số; chia một tầng nữa mỗi nhóm còn một số, tự nó là số lớn nhất của nhóm.",
        "hi": [
         1
        ],
        "items": [
         "[7, 2]",
         "[9, 4]",
         "[8, 3]",
         "[6, 5]"
        ],
        "label": "Hình B — Chia tới nhóm một số",
        "type": "groups",
        "groups": [
         [
          7,
          2
         ],
         [
          9,
          4
         ],
         [
          8,
          3
         ],
         [
          6,
          5
         ]
        ],
        "groupLabels": [
         "nhóm 1",
         "nhóm 2",
         "nhóm 3",
         "nhóm 4"
        ]
       },
       {
        "caption": "So sánh từng cặp: 7 thắng 2, 9 thắng 4, 8 thắng 3, 6 thắng 5. Bốn lần so sánh, bốn số thắng đi tiếp.",
        "hi": [
         1
        ],
        "items": [
         "7",
         "9",
         "8",
         "6"
        ],
        "label": "Hình C — Ghép từng cặp",
        "type": "groups",
        "groups": [
         [
          7
         ],
         [
          9
         ],
         [
          8
         ],
         [
          6
         ]
        ],
        "groupLabels": [
         "thắng cặp 1",
         "thắng cặp 2",
         "thắng cặp 3",
         "thắng cặp 4"
        ]
       },
       {
        "caption": "Ghép tiếp: 9 thắng 8 và 7 thắng 6 (2 lần so sánh), rồi 9 thắng 7 (1 lần). Tổng 4 + 2 + 1 = 7 lần so sánh.",
        "hi": [
         0
        ],
        "items": [
         "9 thắng 8",
         "9 thắng 7",
         "Số lớn nhất: 9"
        ],
        "label": "Hình Z — Chung kết",
        "type": "tree",
        "nodes": [
         {
          "id": "9",
          "label": "9 lớn nhất",
          "x": 310,
          "y": 45,
          "w": 130
         },
         {
          "id": "7",
          "label": "7",
          "x": 170,
          "y": 140,
          "w": 80
         },
         {
          "id": "8",
          "label": "8",
          "x": 450,
          "y": 140,
          "w": 80
         },
         {
          "id": "92",
          "label": "9",
          "x": 95,
          "y": 240,
          "w": 70
         },
         {
          "id": "4",
          "label": "4",
          "x": 245,
          "y": 240,
          "w": 70
         },
         {
          "id": "82",
          "label": "8",
          "x": 380,
          "y": 240,
          "w": 70
         },
         {
          "id": "6",
          "label": "6",
          "x": 520,
          "y": 240,
          "w": 70
         }
        ],
        "edges": [
         [
          "9",
          "7"
         ],
         [
          "9",
          "8"
         ],
         [
          "7",
          "92"
         ],
         [
          "7",
          "4"
         ],
         [
          "8",
          "82"
         ],
         [
          "8",
          "6"
         ]
        ],
        "activeEdges": [
         [
          "9",
          "7"
         ],
         [
          "7",
          "92"
         ]
        ],
        "viewBox": "0 0 620 300"
       }
      ],
      "input": "dãy = [7, 2, 9, 4, 8, 3, 6, 5]",
      "output": "Số lớn nhất: 9\nSố lần so sánh: 7\nSố tầng chia: 3",
      "problem": "Cho dãy [7, 2, 9, 4, 8, 3, 6, 5]. Tìm số lớn nhất bằng chia để trị: chia đôi dãy tới khi mỗi nhóm một số, rồi ghép bằng cách so sánh hai số thắng của hai nửa. In số lớn nhất, số lần so sánh và số tầng chia.",
      "proof": "Số lớn nhất của cả dãy phải là số lớn nhất của nửa trái hoặc nửa phải, nên chỉ cần so sánh hai số thắng của hai nửa — đệ quy đúng vì nhóm một số tự nó là đáp án. Về số lần so sánh: mỗi lần so sánh loại đúng một ứng viên thua, muốn còn lại một số thắng phải loại 7 số còn lại nên cần ít nhất 7 lần so sánh; thuật toán dùng đúng 7 lần nên tối ưu về số lần so sánh. Độ sâu đệ quy chỉ 3 tầng vì mỗi tầng kích thước giảm một nửa.",
      "pseudo": "HÀM tim_max(day):\n    NẾU day chỉ có 1 số THÌ TRẢ VỀ số đó\n    giua ← độ dài day / 2\n    trai ← tim_max(nửa trái của day)\n    phai ← tim_max(nửa phải của day)\n    TRẢ VỀ số lớn hơn trong trai và phai",
      "python": "so_sanh = 0\n\ndef tim_max(day):\n    global so_sanh\n    if len(day) == 1:\n        return day[0]\n    giua = len(day) // 2\n    trai = tim_max(day[:giua])\n    phai = tim_max(day[giua:])\n    so_sanh += 1\n    return trai if trai > phai else phai\n\nday = [7, 2, 9, 4, 8, 3, 6, 5]\nprint(f\"Số lớn nhất: {tim_max(day)}\")\nprint(f\"Số lần so sánh: {so_sanh}\")\nprint(\"Số tầng chia: 3\")",
      "scratch": "Scratch không trả về giá trị trực tiếp nên ghép theo tầng bằng danh sách: chép dãy vào danh sách [vong]; lặp lại cho tới khi [vong] còn 1 phần tử: tạo danh sách [thang] rỗng, xét từng cặp kề nhau trong [vong] và thêm số lớn hơn của cặp vào [thang], rồi chép [thang] trở lại [vong]. Với 8 số cần 3 vòng ghép và 7 lần so sánh, phần tử cuối cùng là 9.",
      "table": {
       "head": [
        "Tầng ghép",
        "Các cặp so sánh",
        "Số lần so sánh",
        "Lũy kế"
       ],
       "rows": [
        [
         "1",
         "7–2, 9–4, 8–3, 6–5",
         "4",
         "4"
        ],
        [
         "2",
         "9–8, 7–6",
         "2",
         "6"
        ],
        [
         "3",
         "9–7",
         "1",
         "7"
        ]
       ]
      },
      "variant": "Dãy 16 số: cần 15 lần so sánh và 4 tầng chia, chỉ thêm một tầng khi dữ liệu gấp đôi. Đổi phép ghép: đếm số chẵn thì ghép bằng phép cộng hai nửa, tìm số nhỏ nhất thì so sánh ngược lại — khung chia để trị giữ nguyên."
     },
     "scenario": "Tìm bạn cao nhất lớp: chia lớp thành hai nửa, mỗi nửa tìm bạn cao nhất của mình, rồi hai bạn thắng mỗi nửa đấu với nhau. Mỗi nửa lại chia đôi tiếp tới khi còn một bạn. Bài toán lớn được giải bằng các bài toán con giống hệt nhưng nhỏ hơn, rồi ghép đáp án lại.",
     "tht": [
      {
       "bang": "A",
       "why": "Chia dãy thành hai nửa xử lí riêng rồi ghép kết quả xuất hiện trong bài sắp xếp, tìm kiếm và đếm của bảng A; đếm số lần so sánh giúp chọn cách làm."
      },
      {
       "bang": "M1",
       "why": "Số tầng log2(n), lập luận mỗi phần tử thua đúng một lần và chứng minh tối thiểu n − 1 lần so sánh là tư duy toán – logic của bảng M1."
      }
     ],
     "title": "Chia để trị — chia đôi, giải hai nửa, ghép đáp án",
     "model": "divideConquer",
     "status": "sau",
     "slug": "chia-de-tri"
    },
    {
     "code": "4.5",
     "exercises": [
      {
       "hint": "Các cột 2, 4, 1, 3 đều khác nhau. Kiểm tra từng cặp: hiệu cột không bằng hiệu hàng, ví dụ hàng 1 cột 2 và hàng 2 cột 4 lệch cột 2, lệch hàng 1.",
       "level": "Dễ",
       "task": "Kiểm tra lời giải [2, 4, 1, 3] trên bàn cờ vẽ tay: chỉ ra vì sao không hai hậu nào cùng cột hoặc cùng đường chéo."
      },
      {
       "hint": "Mỗi vị trí có 2 lựa chọn, cây sâu 3 tầng cho 2^3 = 8 dãy, từ 000 tới 111.",
       "level": "Trung bình",
       "task": "Dùng quay lui sinh mọi dãy nhị phân độ dài 3 (mỗi vị trí chọn 0 hoặc 1). Vẽ cây lựa chọn và đếm số dãy thu được."
      },
      {
       "hint": "Chỉ có một tập: 3 + 5 + 7 = 15. Nhánh chứa 9 và 7 có tổng 16 bị cắt ngay, không cần xét thêm số nào.",
       "level": "Nâng cao",
       "task": "Từ các số [3, 5, 7, 9] chọn một tập con có tổng đúng 15. Dùng cây quay lui chọn/không chọn từng số, cắt nhánh khi tổng đã vượt 15, và tìm mọi tập thỏa mãn."
      },
      {
       "hint": "Kết quả đúng: 10 lời giải, thử 220 ô, đặt hậu 53 lần. Cột xung đột bị loại tại hàng của nó, toàn bộ cây con phía dưới không bao giờ được sinh ra.",
       "level": "Chuyên sâu",
       "task": "Sửa chương trình bài mẫu cho bàn cờ 5 × 5: đếm số lời giải, số ô đã thử và số lần đặt hậu, rồi giải thích vì sao cắt nhánh xung đột sớm làm cây tìm kiếm nhỏ hơn hẳn liệt kê 5^5 = 3 125 tổ hợp."
      }
     ],
     "goal": "Tìm mọi lời giải bằng cách thử từng lựa chọn có hệ thống, cắt bỏ nhánh vi phạm điều kiện ngay khi phát hiện, và gỡ lựa chọn để khôi phục trạng thái khi gặp ngõ cụt.",
     "grades": [
      5
     ],
     "links": [
      "4.1",
      "5.6",
      "1.2"
     ],
     "misconception": {
      "right": "Quay lui thử theo thứ tự cố định và ghi nhớ đã thử tới đâu: mỗi ngõ cụt chỉ loại bỏ lựa chọn vừa dẫn tới nó. Nhánh vi phạm điều kiện bị cắt ngay, nên máy không phải xét các hàng phía dưới của nhánh đó nữa.",
      "wrong": "Quay lui là thử ngẫu nhiên, và gặp ngõ cụt nghĩa là bài toán không có lời giải."
     },
     "predict": {
      "answer": 0,
      "explain": "Ngõ cụt ở hàng 3 chỉ chứng tỏ lựa chọn hàng 2 cột 3 là sai, không phải cả bài toán vô nghiệm. Quay lui gỡ lựa chọn gần nhất, thử cột tiếp theo của hàng 2 và tiếp tục tìm.",
      "options": [
       "Gỡ hậu ở hàng 2, thử cột 4 cho hàng 2 rồi đi tiếp",
       "Kết luận bài toán không có lời giải",
       "Bỏ qua hàng 3, đặt hậu ở hàng 4 trước"
      ],
      "q": "Bàn cờ 4 × 4, đã đặt hậu ở hàng 1 cột 1 và hàng 2 cột 3. Hàng 3 mọi cột đều bị hai hậu trên ăn. Thuật toán quay lui làm gì tiếp theo?"
     },
     "sample": {
      "formula": "Không có công thức đóng cho số lời giải; chi phí nằm ở cây tìm kiếm. Liệt kê mọi cách chọn cột cho 4 hàng có 4^4 = 256 tổ hợp, nhưng quay lui chỉ thử 60 ô và đặt hậu 16 lần vì cột xung đột bị loại ngay khi thử, không xét tiếp các hàng dưới của nhánh đó.",
      "frames": [
       {
        "caption": "Bốn hàng, mỗi hàng đặt đúng một hậu. Thử cột từ trái sang phải ở từng hàng.",
        "hi": [
         0
        ],
        "items": [
         "· · · ·",
         "· · · ·",
         "· · · ·",
         "· · · ·"
        ],
        "label": "Hình A — Bàn cờ trống",
        "type": "board",
        "rows": [
         [
          "·",
          "·",
          "·",
          "·"
         ],
         [
          "·",
          "·",
          "·",
          "·"
         ],
         [
          "·",
          "·",
          "·",
          "·"
         ],
         [
          "·",
          "·",
          "·",
          "·"
         ]
        ]
       },
       {
        "caption": "Hậu ở hàng 1 cột 1 và hàng 2 cột 3 khiến mọi ô hàng 3 đều bị ăn. Gỡ hậu hàng 2, thử cột 4.",
        "hi": [
         2
        ],
        "items": [
         "♛ · · ·",
         "· · ♛ ·",
         "· · · ·",
         "· · · ·"
        ],
        "label": "Hình B — Ngõ cụt đầu tiên",
        "type": "board",
        "rows": [
         [
          "♛",
          "·",
          "·",
          "·"
         ],
         [
          "·",
          "·",
          "♛",
          "·"
         ],
         [
          "·",
          "·",
          "·",
          "·"
         ],
         [
          "·",
          "·",
          "·",
          "·"
         ]
        ]
       },
       {
        "caption": "Sau nhiều lần lùi và thử lại, lời giải đầu tiên là cột [2, 4, 1, 3] theo từng hàng.",
        "hi": [
         0,
         1,
         2,
         3
        ],
        "items": [
         "· ♛ · ·",
         "· · · ♛",
         "♛ · · ·",
         "· · ♛ ·"
        ],
        "label": "Hình C — Lời giải đầu tiên",
        "type": "board",
        "rows": [
         [
          "·",
          "♛",
          "·",
          "·"
         ],
         [
          "·",
          "·",
          "·",
          "♛"
         ],
         [
          "♛",
          "·",
          "·",
          "·"
         ],
         [
          "·",
          "·",
          "♛",
          "·"
         ]
        ]
       },
       {
        "caption": "Tìm hết cây lựa chọn được đúng 2 lời giải, đối xứng gương của nhau. Tổng cộng thử 60 ô, đặt hậu 16 lần, gặp 4 ngõ cụt.",
        "hi": [
         2
        ],
        "items": [
         "[2, 4, 1, 3]",
         "[3, 1, 4, 2]",
         "2 lời giải"
        ],
        "label": "Hình Z — Mọi lời giải",
        "type": "board",
        "rows": [
         [
          "·",
          "♛",
          "·",
          "·"
         ],
         [
          "·",
          "·",
          "·",
          "♛"
         ],
         [
          "♛",
          "·",
          "·",
          "·"
         ],
         [
          "·",
          "·",
          "♛",
          "·"
         ]
        ],
        "extra": "Lời giải 1: [2, 4, 1, 3] · Lời giải 2 gương: [3, 1, 4, 2] · Tổng 2 lời giải"
       }
      ],
      "input": "bàn cờ 4 × 4, đặt hậu lần lượt từ hàng 1 tới hàng 4, thử cột từ trái sang phải",
      "output": "[2, 4, 1, 3]\n[3, 1, 4, 2]\nSố ô đã thử: 60\nSố lần đặt hậu: 16\nSố ngõ cụt: 4",
      "problem": "Đặt 4 quân hậu lên bàn cờ 4 × 4, mỗi hàng một hậu, sao cho không hai hậu nào cùng cột hoặc cùng đường chéo. Tìm mọi lời giải bằng quay lui, in cột của hậu ở từng hàng cùng số ô đã thử, số lần đặt hậu và số ngõ cụt.",
      "proof": "Mọi lời giải đều đặt ở mỗi hàng một cột không xung đột với các hàng trên, và thuật toán thử mọi cột như vậy ở từng hàng nên không bỏ sót lời giải nào. Ngược lại, một cột đã xung đột với hậu phía trên không thể thuộc bất kì lời giải nào, nên cắt nhánh đó là an toàn. Hai lời giải tìm được kiểm tra trực tiếp: [2, 4, 1, 3] và [3, 1, 4, 2] đều khác cột từng đôi và không cặp nào cách nhau đúng khoảng hàng trên đường chéo.",
      "pseudo": "HÀM dat_hau(hang):\n    NẾU hang > 4 THÌ ghi lại lời giải; DỪNG\n    LẶP cot từ 1 tới 4:\n        NẾU cot không xung đột với các hậu đã đặt THÌ\n            đặt hậu ở (hang, cot)\n            dat_hau(hang + 1)\n            gỡ hậu ở (hang, cot)   ← quay lui",
      "python": "N = 4\ncot = [-1] * N\no_da_thu = 0\nlan_dat = 0\nngo_cut = 0\n\ndef an_toan(hang, c):\n    for h in range(hang):\n        if cot[h] == c or abs(cot[h] - c) == hang - h:\n            return False\n    return True\n\ndef dat_hau(hang):\n    global o_da_thu, lan_dat, ngo_cut\n    if hang == N:\n        print([c + 1 for c in cot])\n        return\n    dat_duoc = False\n    for c in range(N):\n        o_da_thu += 1\n        if an_toan(hang, c):\n            dat_duoc = True\n            lan_dat += 1\n            cot[hang] = c\n            dat_hau(hang + 1)\n            cot[hang] = -1\n    if not dat_duoc:\n        ngo_cut += 1\n\ndat_hau(0)\nprint(f\"Số ô đã thử: {o_da_thu}\")\nprint(f\"Số lần đặt hậu: {lan_dat}\")\nprint(f\"Số ngõ cụt: {ngo_cut}\")",
      "scratch": "Dùng danh sách [cot] gồm 4 phần tử, phần tử thứ h là cột của hậu ở hàng h (0 nghĩa là chưa đặt). Tạo khối [dat_hau] với đầu vào (hang): nếu <(hang) > (4)> thì thêm bản sao của [cot] vào danh sách lời giải; nếu không, lặp cột c từ 1 tới 4, kiểm tra xung đột bằng vòng lặp qua các hàng trên, nếu an toàn thì đặt phần tử (hang) của [cot] thành (c), gọi dat_hau với (hang + 1), rồi đặt phần tử (hang) trở lại (0) để quay lui.",
      "table": {
       "head": [
        "Chỉ số",
        "Giá trị",
        "Ý nghĩa"
       ],
       "rows": [
        [
         "Ô đã thử",
         "60",
         "Mỗi lần xét một cột ở một hàng, kể cả cột bị loại vì xung đột"
        ],
        [
         "Lần đặt hậu",
         "16",
         "Cột không xung đột được đặt thử rồi gỡ ra khi quay lui"
        ],
        [
         "Ngõ cụt",
         "4",
         "Hàng mà mọi cột đều bị các hậu phía trên ăn"
        ],
        [
         "Lời giải",
         "2",
         "[2, 4, 1, 3] và [3, 1, 4, 2]"
        ],
        [
         "Tổ hợp liệt kê mù",
         "256",
         "4^4 cách chọn cột nếu không cắt nhánh xung đột"
        ]
       ]
      },
      "variant": "Bàn cờ 5 × 5 có 10 lời giải, quay lui thử 220 ô và đặt hậu 53 lần. Bàn cờ 8 × 8 có 92 lời giải — vẫn tìm hết được bằng máy, trong khi liệt kê mù 8^8 = 16 777 216 tổ hợp rồi kiểm tra từng tổ hợp thì chậm hơn nhiều."
     },
     "scenario": "Xếp các quân hậu trên bàn cờ sao cho không hậu nào ăn được hậu nào, hoặc tìm đường ra mê cung: em thử một lựa chọn, đi tiếp; gặp ngõ cụt thì lùi lại ngã rẽ gần nhất và thử lựa chọn khác. Quay lui là cách máy tính thử mọi khả năng mà không bỏ sót và không thử lại vô ích.",
     "tht": [
      {
       "bang": "A",
       "why": "Bài bảng A dạng tìm mọi cấu hình thỏa điều kiện (chọn số, xếp hàng, chia nhóm) giải bằng thử có hệ thống và cắt nhánh sai sớm."
      },
      {
       "bang": "M1",
       "why": "Đếm số cấu hình, loại trừ trường hợp xung đột và chứng minh không bỏ sót lời giải là tư duy tổ hợp của bảng M1."
      },
      {
       "bang": "D1",
       "why": "Nhân vật Scratch đi mê cung thử một lối, gặp tường thì quay lại ngã rẽ và thử lối khác — đúng cơ chế quay lui trong trò chơi."
      }
     ],
     "title": "Quay lui — thử, gặp ngõ cụt thì lùi lại đổi lựa chọn",
     "model": "backtracking",
     "status": "sau",
     "slug": "quay-lui"
    },
    {
     "code": "4.6",
     "exercises": [
      {
       "hint": "Sổ cuối cùng: 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144 — 13 giá trị, 11 phép cộng mới.",
       "level": "Dễ",
       "task": "Điền sổ ghi nhớ từ F(0) tới F(12) bằng tay, đánh dấu mỗi giá trị được tính mới đúng một lần."
      },
      {
       "hint": "Dùng từ điển so = {0: 0, 1: 1} và biến đếm tăng ở đầu hàm, kể cả khi tra sổ.",
       "level": "Trung bình",
       "task": "Viết chương trình fib_memo đếm lời gọi cho n = 25 và kiểm chứng kết quả 75 025 với 49 lời gọi như bảng bài mẫu."
      },
      {
       "hint": "Lời gọi tra sổ vẫn là một lời gọi: fib_memo(5) gọi fib_memo(4) và fib_memo(3) đã có trong sổ. Tổng cộng 9 = 2 × 5 − 1 lời gọi.",
       "level": "Nâng cao",
       "task": "Vì sao số lời gọi có ghi nhớ là 2n − 1 chứ không phải n + 1, dù chỉ có n + 1 giá trị khác nhau? Lần theo fib_memo(5) và đếm từng lời gọi."
      },
      {
       "hint": "Cả hai đều O(n) phép cộng; vòng lặp chỉ giữ 2 số, sổ giữ n + 1 số nhưng trả lời được mọi F(k) đã tính. Ghi nhớ gây hại khi kết quả lưu không bao giờ dùng lại hoặc dữ liệu thay đổi làm sổ cũ sai.",
       "level": "Chuyên sâu",
       "task": "So sánh memoization (đệ quy từ trên xuống kèm sổ) với vòng lặp giữ hai số gần nhất (từ dưới lên): thời gian, bộ nhớ và trường hợp nào mỗi cách thắng. Nêu một tình huống ghi nhớ gây hại."
      }
     ],
     "goal": "Dùng sổ ghi nhớ (cache) để mỗi bài toán con chỉ tính một lần, đếm số lời gọi trước và sau khi ghi nhớ, và hiểu đánh đổi bộ nhớ lấy thời gian.",
     "grades": [
      5
     ],
     "links": [
      "4.3",
      "3.3",
      "6.5",
      "7.6"
     ],
     "misconception": {
      "right": "Công thức giữ nguyên, kết quả giữ nguyên; chỉ khác là mỗi F(k) tính đúng một lần rồi lưu lại. Sổ chứa 21 giá trị cho F(20), đổi bộ nhớ đó lấy việc giảm từ 21 891 lời gọi xuống 39 lời gọi. Lưu những thứ không bao giờ dùng lại chỉ tốn bộ nhớ.",
      "wrong": "Ghi nhớ làm thay đổi công thức Fibonacci, và lưu càng nhiều càng nhanh vô hạn."
     },
     "predict": {
      "answer": 0,
      "explain": "F(20) = F(19) + F(18) và cả hai số đã nằm trong sổ, nên chỉ cần một phép cộng mới. Mọi giá trị nhỏ hơn đã tính xong từ trước và không tính lại.",
      "options": [
       "1 phép cộng: 2 584 + 4 181",
       "18 phép cộng, tính lại từ F(2)",
       "Không cần phép cộng nào"
      ],
      "q": "Sổ ghi nhớ đã có F(18) = 2 584 và F(19) = 4 181. Tính F(20) cần thêm bao nhiêu phép cộng mới?"
     },
     "sample": {
      "formula": "Có ghi nhớ, mỗi F(k) với k = 2..20 tính đúng một lần: 19 phép cộng mới, sổ chứa 21 giá trị F(0)..F(20). Số lời gọi kể cả lần tra sổ là 2n − 1 = 39 với n = 20, so với 21 891 lời gọi của đệ quy ngây thơ.",
      "frames": [
       {
        "caption": "Đệ quy thường tính lại các bài toán con ở mọi nhánh: 21 891 lời gọi cho một kết quả duy nhất.",
        "hi": [
         3
        ],
        "items": [
         "F(20) cần F(19) + F(18)",
         "chưa giá trị nào được lưu"
        ],
        "label": "Hình A — Chưa có sổ",
        "type": "tree",
        "nodes": [
         {
          "id": "20",
          "label": "F(20)",
          "x": 310,
          "y": 45,
          "w": 100
         },
         {
          "id": "19",
          "label": "F(19)",
          "x": 180,
          "y": 145,
          "w": 100
         },
         {
          "id": "18",
          "label": "F(18)",
          "x": 440,
          "y": 145,
          "w": 100
         },
         {
          "id": "18b",
          "label": "F(18) lại",
          "x": 95,
          "y": 245,
          "w": 110
         },
         {
          "id": "17",
          "label": "F(17)",
          "x": 265,
          "y": 245,
          "w": 100
         }
        ],
        "edges": [
         [
          "20",
          "19"
         ],
         [
          "20",
          "18"
         ],
         [
          "19",
          "18b"
         ],
         [
          "19",
          "17"
         ]
        ],
        "viewBox": "0 0 620 300"
       },
       {
        "caption": "Mỗi giá trị tính xong được ghi vào sổ. Cần lại F(10) thì tra sổ, không tính lại cây lời gọi của nó.",
        "hi": [
         5
        ],
        "items": [
         "F(0) = 0",
         "F(1) = 1",
         "F(2) = 1",
         "F(3) = 2",
         "...",
         "F(10) = 55"
        ],
        "label": "Hình B — Sổ đầy dần",
        "type": "table",
        "head": [
         "Ô sổ",
         "Giá trị"
        ],
        "rows": [
         [
          "F(0)",
          0
         ],
         [
          "F(1)",
          1
         ],
         [
          "F(2)",
          1
         ],
         [
          "F(3)",
          2
         ],
         [
          "…",
          "…"
         ],
         [
          "F(10)",
          55
         ]
        ]
       },
       {
        "caption": "Khi sổ đã có F(18) và F(19), F(20) chỉ cần một phép cộng mới: 2 584 + 4 181 = 6 765.",
        "hi": [
         2
        ],
        "items": [
         "F(18) = 2 584",
         "F(19) = 4 181",
         "F(20) = 6 765"
        ],
        "label": "Hình C — Hai số cuối trong sổ",
        "type": "table",
        "head": [
         "Ô sổ",
         "Giá trị"
        ],
        "rows": [
         [
          "F(18)",
          "2 584"
         ],
         [
          "F(19)",
          "4 181"
         ],
         [
          "F(20)",
          "6 765"
         ]
        ]
       },
       {
        "caption": "Cùng một kết quả 6 765, nhưng số lời gọi giảm từ 21 891 xuống 39 nhờ lưu 21 giá trị trong sổ.",
        "hi": [
         1
        ],
        "items": [
         21891,
         39
        ],
        "label": "Hình Z — So sánh chi phí",
        "type": "bars",
        "labels": [
         "đệ quy thường",
         "có ghi nhớ"
        ],
        "logScale": true
       }
      ],
      "input": "n = 20, F(0) = 0, F(1) = 1",
      "output": "F(20) = 6765\nĐệ quy thường: 21891 lời gọi\nCó ghi nhớ: 39 lời gọi",
      "problem": "Tính F(20) của dãy Fibonacci theo hai cách: đệ quy ngây thơ như nút 4.3 và đệ quy có sổ ghi nhớ. In kết quả cùng số lời gọi của mỗi cách.",
      "proof": "Khi fib_memo(k) được gọi lần đầu, nó tính F(k) từ hai giá trị nhỏ hơn rồi ghi vào sổ trước khi trả về; mọi lần gọi sau chỉ tra sổ nên giá trị trả về vẫn đúng theo định nghĩa Fibonacci. Các giá trị F(2) tới F(20) mỗi giá trị tính đúng một lần, tức 19 phép cộng. Số lời gọi: mỗi lần tính mới F(k) với k ≥ 3 gọi F(k − 1) (tính mới hoặc đang tính) và F(k − 2) (đã có trong sổ), cộng dồn cho 2n − 1 = 39 lời gọi ở n = 20, trong khi đệ quy ngây thơ cần 2 × F(21) − 1 = 21 891 lời gọi.",
      "pseudo": "so ← {0: 0, 1: 1}\nHÀM fib_memo(n):\n    NẾU n có trong so THÌ TRẢ VỀ so[n]\n    so[n] ← fib_memo(n − 1) + fib_memo(n − 2)\n    TRẢ VỀ so[n]\nIN fib_memo(20)",
      "python": "loi_goi_thuong = 0\n\ndef fib_thuong(n):\n    global loi_goi_thuong\n    loi_goi_thuong += 1\n    if n < 2:\n        return n\n    return fib_thuong(n - 1) + fib_thuong(n - 2)\n\nso = {0: 0, 1: 1}\nloi_goi_memo = 0\n\ndef fib_memo(n):\n    global loi_goi_memo\n    loi_goi_memo += 1\n    if n in so:\n        return so[n]\n    so[n] = fib_memo(n - 1) + fib_memo(n - 2)\n    return so[n]\n\nket_qua = fib_thuong(20)\nprint(f\"F(20) = {ket_qua}\")\nprint(f\"Đệ quy thường: {loi_goi_thuong} lời gọi\")\nfib_memo(20)\nprint(f\"Có ghi nhớ: {loi_goi_memo} lời gọi\")",
      "scratch": "Dùng danh sách [so] làm sổ ghi nhớ: khởi tạo [so] gồm (0), (1) rồi 19 phần tử (−1) nghĩa là chưa tính (phần tử thứ k + 1 giữ F(k) vì danh sách Scratch đánh số từ 1). Khối [fib_memo] với đầu vào (n): nếu phần tử (n + 1) của [so] khác (−1) thì đặt [ket_qua] thành phần tử đó; nếu không, gọi fib_memo với (n − 1) lưu vào biến tạm, gọi fib_memo với (n − 2), cộng hai kết quả, ghi vào phần tử (n + 1) của [so] rồi đặt [ket_qua] thành tổng.",
      "table": {
       "head": [
        "n",
        "F(n)",
        "Đệ quy thường: lời gọi",
        "Có ghi nhớ: lời gọi"
       ],
       "rows": [
        [
         "10",
         "55",
         "177",
         "19"
        ],
        [
         "15",
         "610",
         "1 973",
         "29"
        ],
        [
         "20",
         "6 765",
         "21 891",
         "39"
        ],
        [
         "25",
         "75 025",
         "242 785",
         "49"
        ]
       ]
      },
      "variant": "F(30) = 832 040: đệ quy thường cần 2 692 537 lời gọi, có ghi nhớ chỉ cần 59 lời gọi và sổ 31 giá trị. Cùng ý tưởng áp cho đếm cách leo cầu thang và nhiều bài quy hoạch động ở nút 6.5: bài toán con lặp lại thì ghi nhớ, bài toán con không bao giờ lặp lại thì sổ chỉ tốn bộ nhớ."
     },
     "scenario": "Tính Fibonacci bằng đệ quy ngây thơ giống như mỗi lần cần một kết quả cũ lại tính lại từ đầu. Nếu ghi mọi kết quả đã tính vào một cuốn sổ, lần sau chỉ việc tra sổ. Đổi một ít bộ nhớ để tiết kiệm rất nhiều thời gian — đó là memoization.",
     "tht": [
      {
       "bang": "A",
       "why": "Lưu kết quả đã tính vào danh sách để tra lại thay vì tính lại là kĩ thuật tăng tốc trực tiếp cho bài dãy số và đếm cách của bảng A."
      }
     ],
     "title": "Ghi nhớ kết quả (Memoization) — tính một lần, dùng lại nhiều lần",
     "model": "memoization",
     "status": "sau",
     "slug": "ghi-nho-ket-qua"
    },
    {
     "code": "4.7",
     "exercises": [
      {
       "hint": "8 cách: (rỗng), tẩy, thước, thước–tẩy, bút, bút–tẩy, bút–thước, bút–thước–tẩy nếu đi nhánh không chọn trước như bài mẫu.",
       "level": "Dễ",
       "task": "Liệt kê bằng tay mọi cách chọn từ 3 món: bút, thước, tẩy, kể cả không chọn món nào. Đếm số cách và đối chiếu với 2^3."
      },
      {
       "hint": "Chỉ thay danh sách mon. Số cách là 2^5 = 32 dòng, cộng một dòng tổng số cách.",
       "level": "Trung bình",
       "task": "Sửa chương trình bài mẫu để liệt kê mọi cách chọn từ 5 món: bút, thước, tẩy, nhãn vở, hộp bút. Chương trình in bao nhiêu dòng cách chọn?"
      },
      {
       "hint": "Tại lá, chỉ in khi len(da_chon) == 2. Chọn món thứ nhất có 4 cách, món thứ hai có 3 cách, nhưng mỗi cặp bị đếm hai lần theo hai thứ tự nên 4 × 3 / 2 = 6.",
       "level": "Nâng cao",
       "task": "Sửa chương trình để chỉ in các cách chọn đúng 2 món trong 4 món của bài mẫu và đếm số cách đó. Giải thích vì sao đáp án là 6 chứ không phải 12."
      },
      {
       "hint": "2^20 ≈ 1,05 triệu cách, khoảng 1 giây. 2^30 ≈ 1,07 tỉ cách, khoảng 18 phút. 2^40 ≈ 1,1 nghìn tỉ cách, khoảng 12,7 ngày. Mỗi món thêm vào nhân đôi thời gian.",
       "level": "Chuyên sâu",
       "task": "Một máy in được 1 000 000 cách chọn mỗi giây. Ước lượng thời gian liệt kê mọi tập con của 20 món, 30 món và 40 món. Từ đó giải thích vì sao liệt kê toàn bộ chỉ hợp với tập nhỏ và quay lui cần cắt nhánh sớm."
      }
     ],
     "goal": "Liệt kê mọi tập con của một tập nhỏ bằng đệ quy rẽ hai nhánh chọn hoặc không chọn từng phần tử, đếm số tập con là 2^n và nhận ra tốc độ tăng gấp đôi khi thêm phần tử.",
     "grades": [
      5
     ],
     "links": [
      "4.1",
      "4.5",
      "1.2",
      "4.2"
     ],
     "misconception": {
      "right": "Một cách chọn chỉ quan tâm món nào có trong hộp, không quan tâm thứ tự bỏ vào, nên {bút, thước} và {thước, bút} là một. Cách không chọn món nào cũng là một tập con hợp lệ, gọi là tập rỗng. Nhờ vậy 4 món có đúng 2 × 2 × 2 × 2 = 16 cách.",
      "wrong": "Tập con {bút, thước} và {thước, bút} là hai cách chọn khác nhau, và cách không chọn món nào không được tính."
     },
     "model": "subsetRecursion",
     "predict": {
      "answer": 0,
      "explain": "Mỗi cách chọn cũ cho ra hai cách mới: giữ nguyên không lấy món thứ năm, hoặc thêm món thứ năm vào. Vậy số cách nhân đôi: 16 × 2 = 32, tức 2^5.",
      "options": [
       "32 cách, gấp đôi vì món mới có hai khả năng chọn hoặc không chọn",
       "18 cách, thêm 2 cách cho món mới",
       "20 cách, thêm 4 cách ghép món mới với từng món cũ"
      ],
      "q": "Với 4 món có 16 cách chọn. Thêm một món thứ năm vào hộp quà thì số cách chọn thành bao nhiêu?"
     },
     "sample": {
      "formula": "Mỗi món trong n món có 2 khả năng độc lập, nên số tập con là 2^n. Với n = 4: 2^4 = 16 cách. Cây đệ quy có 16 lá và 1 + 2 + 4 + 8 + 16 = 31 lời gọi. Thêm một món nhân đôi số cách: 2^10 = 1 024, 2^20 = 1 048 576.",
      "frames": [
       {
        "caption": "Xét món đầu tiên là bút: hoặc không chọn bút, hoặc chọn bút. Hai nhánh này chia toàn bộ các cách chọn thành hai nửa.",
        "hi": [
         0
        ],
        "items": [
         "bút",
         "thước",
         "tẩy",
         "nhãn vở"
        ],
        "label": "Hình A — Bốn món, mỗi món hai khả năng",
        "type": "array",
        "labels": [
         "món 1",
         "món 2",
         "món 3",
         "món 4"
        ]
       },
       {
        "caption": "Mỗi nhánh còn phải xét tiếp thước, tẩy, nhãn vở. Mỗi nhánh cho 2 × 2 × 2 = 8 cách, tổng cộng 16 cách.",
        "hi": [
         1,
         2
        ],
        "items": [
         "không chọn bút",
         "chọn bút"
        ],
        "label": "Hình B — Hai nhánh tại món bút",
        "type": "tree",
        "nodes": [
         {
          "id": "r",
          "label": "4 món",
          "x": 310,
          "y": 40,
          "w": 110
         },
         {
          "id": "a0",
          "label": "không bút",
          "x": 155,
          "y": 125,
          "w": 130
         },
         {
          "id": "a1",
          "label": "chọn bút",
          "x": 465,
          "y": 125,
          "w": 130
         }
        ],
        "edges": [
         [
          "r",
          "a0",
          "không"
         ],
         [
          "r",
          "a1",
          "chọn"
         ]
        ],
        "viewBox": "0 0 620 185"
       },
       {
        "caption": "Chỉ xét bút và thước đã có 4 cách: không chọn món nào, chỉ thước, chỉ bút, cả hai món. Thêm mỗi món, số cách lại nhân đôi.",
        "hi": [
         6
        ],
        "items": [
         "(rỗng)",
         "thước",
         "bút",
         "bút, thước"
        ],
        "label": "Hình C — Bốn cách với hai món đầu",
        "type": "tree",
        "nodes": [
         {
          "id": "r",
          "label": "4 món",
          "x": 310,
          "y": 40,
          "w": 110
         },
         {
          "id": "a0",
          "label": "không bút",
          "x": 155,
          "y": 125,
          "w": 130
         },
         {
          "id": "a1",
          "label": "chọn bút",
          "x": 465,
          "y": 125,
          "w": 130
         },
         {
          "id": "b00",
          "label": "{}",
          "x": 75,
          "y": 220,
          "w": 90
         },
         {
          "id": "b01",
          "label": "{thước}",
          "x": 235,
          "y": 220,
          "w": 110
         },
         {
          "id": "b10",
          "label": "{bút}",
          "x": 385,
          "y": 220,
          "w": 100
         },
         {
          "id": "b11",
          "label": "{bút, thước}",
          "x": 545,
          "y": 220,
          "w": 140
         }
        ],
        "edges": [
         [
          "r",
          "a0",
          "không"
         ],
         [
          "r",
          "a1",
          "chọn"
         ],
         [
          "a0",
          "b00"
         ],
         [
          "a0",
          "b01"
         ],
         [
          "a1",
          "b10"
         ],
         [
          "a1",
          "b11"
         ]
        ],
        "viewBox": "0 0 620 275"
       },
       {
        "caption": "Số cách chọn với 1, 2, 3, 4 món lần lượt là 2, 4, 8, 16. Cây đệ quy có 16 lá là 16 cách chọn và tổng cộng 31 lời gọi.",
        "hi": [
         3
        ],
        "items": [
         2,
         4,
         8,
         16
        ],
        "label": "Hình Z — Số cách nhân đôi theo số món",
        "type": "bars",
        "labels": [
         "1 món",
         "2 món",
         "3 món",
         "4 món"
        ]
       }
      ],
      "input": "mon = [\"bút\", \"thước\", \"tẩy\", \"nhãn vở\"]",
      "output": "(không chọn món nào)\nnhãn vở\ntẩy\ntẩy, nhãn vở\nthước\nthước, nhãn vở\nthước, tẩy\nthước, tẩy, nhãn vở\nbút\nbút, nhãn vở\nbút, tẩy\nbút, tẩy, nhãn vở\nbút, thước\nbút, thước, nhãn vở\nbút, thước, tẩy\nbút, thước, tẩy, nhãn vở\nTổng số cách: 16",
      "problem": "Có 4 món: bút, thước, tẩy, nhãn vở. Liệt kê mọi cách chọn một số món bất kì, kể cả không chọn món nào, bằng đệ quy chọn hoặc không chọn từng món, rồi in tổng số cách.",
      "proof": "Xét món đầu tiên: mọi tập con hoặc không chứa nó, hoặc chứa nó. Hai nhóm này không trùng nhau và phủ hết mọi tập con. Mỗi nhóm tương ứng với mọi tập con của n − 1 món còn lại, nên số tập con thỏa mãn: cách(n) = 2 × cách(n − 1), với cách(0) = 1 (chỉ có tập rỗng). Nhân đôi 4 lần từ 1 được 2, 4, 8, 16. Đệ quy trong chương trình đi đúng hai nhánh này tại mỗi món và in ra khi đã xét hết mọi món, nên in đủ 16 cách, không trùng, không thiếu.",
      "pseudo": "HÀM chon(i, da_chon):\n    NẾU i đã qua món cuối cùng THÌ:\n        IN da_chon; TRẢ VỀ\n    chon(i + 1, da_chon)              // không chọn món i\n    chon(i + 1, da_chon + [mon[i]])   // chọn món i\nchon(món đầu tiên, danh sách rỗng)",
      "python": "mon = [\"bút\", \"thước\", \"tẩy\", \"nhãn vở\"]\ndem = 0\n\ndef chon(i, da_chon):\n    global dem\n    if i == len(mon):\n        dem = dem + 1\n        if len(da_chon) == 0:\n            print(\"(không chọn món nào)\")\n        else:\n            print(\", \".join(da_chon))\n        return\n    chon(i + 1, da_chon)\n    chon(i + 1, da_chon + [mon[i]])\n\nchon(0, [])\nprint(\"Tổng số cách: \" + str(dem))",
      "scratch": "định nghĩa chon (i)\n  nếu <(i) > (độ dài của [món v])> thì\n    nói (danh sách [đã chọn v]) trong (1) giây\n  nếu không thì\n    chon ((i) + (1))\n    thêm (mục (i) của [món v]) vào [đã chọn v]\n    chon ((i) + (1))\n    xóa mục (độ dài của [đã chọn v]) của [đã chọn v]\nkhi bấm cờ xanh\nxóa tất cả khỏi [đã chọn v]\nchon (1)",
      "table": {
       "head": [
        "Số món n",
        "Số cách chọn 2^n",
        "Nhận xét"
       ],
       "rows": [
        [
         "0",
         "1",
         "Chỉ có cách không chọn món nào"
        ],
        [
         "1",
         "2",
         "Chọn hoặc không chọn món duy nhất"
        ],
        [
         "2",
         "4",
         "Nhân đôi so với 1 món"
        ],
        [
         "3",
         "8",
         "Nhân đôi so với 2 món"
        ],
        [
         "4",
         "16",
         "Bài mẫu: 16 cách, 31 lời gọi đệ quy"
        ],
        [
         "10",
         "1 024",
         "Đã hơn một nghìn cách"
        ],
        [
         "20",
         "1 048 576",
         "Hơn một triệu cách, liệt kê bắt đầu chậm"
        ]
       ]
      },
      "variant": "Nếu hộp quà phải chứa đúng 2 món trong 4 món, chỉ còn 6 cách: bút–thước, bút–tẩy, bút–nhãn vở, thước–tẩy, thước–nhãn vở, tẩy–nhãn vở. Thêm điều kiện như tổng giá không vượt ngân sách và cắt nhánh sớm khi vượt quá chính là quay lui ở nút 4.5."
     },
     "scenario": "Em chuẩn bị hộp quà với 4 món: bút, thước, tẩy, nhãn vở. Mỗi món có hai khả năng: bỏ vào hộp hoặc để lại. Liệt kê mọi cách chọn, kể cả cách không chọn món nào, bằng cách xét từng món một: tại mỗi món, chương trình rẽ hai nhánh, một nhánh không chọn và một nhánh chọn, rồi xét món tiếp theo.",
     "slug": "liet-ke-tap-con",
     "status": "sau",
     "tht": [
      {
       "bang": "A",
       "why": "Đệ quy rẽ hai nhánh chọn hoặc không chọn là khuôn liệt kê tổ hợp kinh điển trong Python: hàm tự gọi với vị trí tiếp theo và danh sách đã chọn."
      },
      {
       "bang": "M1",
       "why": "Đếm số tập con 2^n bằng nguyên lí nhân, phân biệt tập con với cách sắp thứ tự, và thấy 2^20 đã hơn một triệu là toán tổ hợp và tăng trưởng."
      },
      {
       "bang": "D1",
       "why": "Chọn hoặc không chọn từng món trang phục cho nhân vật Scratch sinh ra mọi bộ trang phục; mỗi món thêm vào nhân đôi số bộ, rất hợp để trình diễn cây lựa chọn."
      }
     ],
     "title": "Liệt kê tập con — chọn hoặc không chọn"
    }
   ],
   "slug": "de-quy-chia-de-tri"
  },
  {
   "id": 5,
   "name": "Đồ thị & đường đi",
   "tag": "Bản đồ của mọi kết nối",
   "color": "#d97706",
   "desc": "Đỉnh, cạnh, lan sóng BFS, đi sâu DFS, Dijkstra, A* và mê cung: tìm đường trong thế giới đầy ngã rẽ.",
   "status": "sau",
   "nodes": [
    {
     "code": "5.1",
     "title": "Đỉnh và cạnh",
     "grades": [
      3,
      4,
      5
     ],
     "goal": "Đọc một bản đồ thành đồ thị: đỉnh là nơi chốn, cạnh là đường nối, bậc của đỉnh là số đường chạm vào nó; kiểm tra một đường đi có hợp lệ hay không.",
     "scenario": "Sơ đồ trường học, bản đồ đường phố, mạng bạn bè trong lớp — tất cả đều gồm những điểm được nối với nhau bằng các đường. Máy tính không nhìn thấy hình vẽ: nó chỉ giữ danh sách đỉnh và danh sách cạnh. Nắm được hai danh sách đó là nắm được toàn bộ bản đồ.",
     "predict": {
      "q": "Bản đồ trường có 8 địa điểm và 10 con đường nối. Cộng bậc của cả 8 địa điểm (mỗi địa điểm đếm số đường chạm vào nó) sẽ được bao nhiêu?",
      "options": [
       "10, bằng số con đường",
       "20, gấp đôi số con đường",
       "8, bằng số địa điểm"
      ],
      "answer": 1,
      "explain": "Mỗi con đường có hai đầu nên đóng góp 1 vào bậc của địa điểm ở đầu này và 1 vào bậc của địa điểm ở đầu kia. 10 cạnh đóng góp 10 × 2 = 20 vào tổng bậc."
     },
     "misconception": {
      "wrong": "Đồ thị là hình vẽ: hai bản đồ vẽ khác nhau thì là hai đồ thị khác nhau, và cạnh dài hơn trên giấy nghĩa là đường đi xa hơn.",
      "right": "Đồ thị chỉ gồm đỉnh và cạnh nối chúng. Dời vị trí các đỉnh trên giấy mà không đổi cạnh thì vẫn là một đồ thị. Độ dài vẽ trên giấy không có ý nghĩa trừ khi cạnh được ghi trọng số (nút 5.4)."
     },
     "links": [
      "5.2",
      "5.3",
      "7.5"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Đọc danh sách cạnh, đếm bậc, kiểm tra đường đi là dạng bài đồ thị cơ bản bằng Python: danh sách kề là một từ điển các danh sách."
      },
      {
       "bang": "M1",
       "why": "Tổng bậc bằng hai lần số cạnh là một chứng minh đếm hai cách kinh điển; hệ quả: số đỉnh bậc lẻ luôn là số chẵn."
      },
      {
       "bang": "D1",
       "why": "Vẽ bản đồ trường trong Scratch: mỗi địa điểm là một nhân vật, đường nối là nét vẽ, nhân vật chỉ được đi dọc theo cạnh."
      }
     ],
     "sample": {
      "problem": "Bản đồ trường gồm 8 địa điểm A–H nối nhau bởi 10 con đường hai chiều (danh sách kề ở dữ liệu vào). Đếm số đỉnh, số cạnh, bậc của từng địa điểm; liệt kê các địa điểm kề với Thư viện E; kiểm tra đường A → B → D → G có đi được không và dài mấy cạnh.",
      "input": "A: B, C · B: A, D, E · C: A, E, F · D: B, H, G · E: B, C, G · F: C, G · G: D, E, F · H: D",
      "output": "Số đỉnh: 8\nSố cạnh: 10\nBậc: A=2, B=3, C=3, D=3, E=3, F=2, G=3, H=1\nKề với E: B, C, G\nĐường đi A → B → D → G: 3 cạnh",
      "frames": [
       {
        "label": "Hình A — Tám địa điểm, mười con đường",
        "type": "graph",
        "items": [
         "A Cổng",
         "B Lớp học",
         "C Sân",
         "D Phòng Tin",
         "E Thư viện",
         "F Căng tin",
         "G Nhà thi đấu",
         "H Thiết bị"
        ],
        "hi": [
         0,
         7
        ],
        "caption": "Đỉnh là địa điểm, cạnh là con đường hai chiều. H (Phòng thiết bị) chỉ có một đường vào duy nhất qua D — đỉnh bậc 1 gọi là lá.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Cổng trường",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Dãy lớp học",
          "x": 190,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 190,
          "y": 275
         },
         {
          "id": "D",
          "name": "Phòng Tin học",
          "x": 335,
          "y": 55
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 335,
          "y": 170
         },
         {
          "id": "F",
          "name": "Căng tin",
          "x": 335,
          "y": 285
         },
         {
          "id": "G",
          "name": "Nhà thi đấu",
          "x": 495,
          "y": 170
         },
         {
          "id": "H",
          "name": "Phòng thiết bị",
          "x": 475,
          "y": 55
         }
        ],
        "edges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ],
         [
          "B",
          "D"
         ],
         [
          "B",
          "E"
         ],
         [
          "C",
          "E"
         ],
         [
          "C",
          "F"
         ],
         [
          "D",
          "H"
         ],
         [
          "D",
          "G"
         ],
         [
          "E",
          "G"
         ],
         [
          "F",
          "G"
         ]
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc"
       },
       {
        "label": "Hình B — Hàng xóm của Thư viện E",
        "type": "graph",
        "items": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G",
         "H"
        ],
        "hi": [
         1,
         2,
         4,
         6
        ],
        "caption": "E kề với B, C và G: ba cạnh chạm vào E nên bậc của E là 3. Danh sách kề của một đỉnh chính là danh sách hàng xóm của nó.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Cổng trường",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Dãy lớp học",
          "x": 190,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 190,
          "y": 275
         },
         {
          "id": "D",
          "name": "Phòng Tin học",
          "x": 335,
          "y": 55
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 335,
          "y": 170
         },
         {
          "id": "F",
          "name": "Căng tin",
          "x": 335,
          "y": 285
         },
         {
          "id": "G",
          "name": "Nhà thi đấu",
          "x": 495,
          "y": 170
         },
         {
          "id": "H",
          "name": "Phòng thiết bị",
          "x": 475,
          "y": 55
         }
        ],
        "edges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ],
         [
          "B",
          "D"
         ],
         [
          "B",
          "E"
         ],
         [
          "C",
          "E"
         ],
         [
          "C",
          "F"
         ],
         [
          "D",
          "H"
         ],
         [
          "D",
          "G"
         ],
         [
          "E",
          "G"
         ],
         [
          "F",
          "G"
         ]
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc",
        "activeEdges": [
         [
          "E",
          "B"
         ],
         [
          "E",
          "C"
         ],
         [
          "E",
          "G"
         ]
        ]
       },
       {
        "label": "Hình C — Bậc của từng đỉnh",
        "type": "graph",
        "items": [
         "A·2",
         "B·3",
         "C·3",
         "D·3",
         "E·3",
         "F·2",
         "G·3",
         "H·1"
        ],
        "hi": [
         1,
         2,
         3,
         4,
         6
        ],
        "caption": "Năm đỉnh bậc 3 là các ngã ba của trường. Cộng mọi bậc: 2+3+3+3+3+2+3+1 = 20 = 2 × 10 cạnh.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Cổng trường",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Dãy lớp học",
          "x": 190,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 190,
          "y": 275
         },
         {
          "id": "D",
          "name": "Phòng Tin học",
          "x": 335,
          "y": 55
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 335,
          "y": 170
         },
         {
          "id": "F",
          "name": "Căng tin",
          "x": 335,
          "y": 285
         },
         {
          "id": "G",
          "name": "Nhà thi đấu",
          "x": 495,
          "y": 170
         },
         {
          "id": "H",
          "name": "Phòng thiết bị",
          "x": 475,
          "y": 55
         }
        ],
        "edges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ],
         [
          "B",
          "D"
         ],
         [
          "B",
          "E"
         ],
         [
          "C",
          "E"
         ],
         [
          "C",
          "F"
         ],
         [
          "D",
          "H"
         ],
         [
          "D",
          "G"
         ],
         [
          "E",
          "G"
         ],
         [
          "F",
          "G"
         ]
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc"
       },
       {
        "label": "Hình Z — Đường đi A → B → D → G",
        "type": "graph",
        "items": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G",
         "H"
        ],
        "hi": [
         0,
         1,
         3,
         6
        ],
        "caption": "Ba cặp liên tiếp A–B, B–D, D–G đều là cạnh thật nên đường đi hợp lệ, dài 3 cạnh. Đường đi là dãy đỉnh mà hai đỉnh liên tiếp luôn kề nhau.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Cổng trường",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Dãy lớp học",
          "x": 190,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 190,
          "y": 275
         },
         {
          "id": "D",
          "name": "Phòng Tin học",
          "x": 335,
          "y": 55
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 335,
          "y": 170
         },
         {
          "id": "F",
          "name": "Căng tin",
          "x": 335,
          "y": 285
         },
         {
          "id": "G",
          "name": "Nhà thi đấu",
          "x": 495,
          "y": 170
         },
         {
          "id": "H",
          "name": "Phòng thiết bị",
          "x": 475,
          "y": 55
         }
        ],
        "edges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ],
         [
          "B",
          "D"
         ],
         [
          "B",
          "E"
         ],
         [
          "C",
          "E"
         ],
         [
          "C",
          "F"
         ],
         [
          "D",
          "H"
         ],
         [
          "D",
          "G"
         ],
         [
          "E",
          "G"
         ],
         [
          "F",
          "G"
         ]
        ],
        "done": [
         0,
         1,
         3,
         6
        ],
        "path": [
         "A",
         "B",
         "D",
         "G"
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc"
       }
      ],
      "formula": "Tổng bậc của mọi đỉnh = 2 × số cạnh. Ở bài mẫu: 20 = 2 × 10. Hệ quả: biết tổng bậc thì suy ra số cạnh, và tổng bậc không bao giờ là số lẻ.",
      "proof": "Đếm các đầu cạnh theo hai cách. Cách một: mỗi cạnh có đúng hai đầu nên tổng số đầu cạnh là 2 × 10 = 20. Cách hai: tại mỗi đỉnh, số đầu cạnh chạm vào đúng bằng bậc của đỉnh, nên tổng số đầu cạnh cũng bằng tổng bậc 2+3+3+3+3+2+3+1 = 20. Hai cách đếm cùng một thứ nên bằng nhau — đó là toàn bộ chứng minh. Vì tổng bậc là số chẵn mà các đỉnh bậc chẵn đóng góp phần chẵn, số đỉnh bậc lẻ phải là số chẵn: trong bài mẫu các đỉnh bậc lẻ là B, C, D, E, G, H — đúng 6 đỉnh.",
      "table": {
       "head": [
        "Đỉnh",
        "Địa điểm",
        "Kề với",
        "Bậc"
       ],
       "rows": [
        [
         "A",
         "Cổng trường",
         "B, C",
         2
        ],
        [
         "B",
         "Dãy lớp học",
         "A, D, E",
         3
        ],
        [
         "C",
         "Sân trường",
         "A, E, F",
         3
        ],
        [
         "D",
         "Phòng Tin học",
         "B, H, G",
         3
        ],
        [
         "E",
         "Thư viện",
         "B, C, G",
         3
        ],
        [
         "F",
         "Căng tin",
         "C, G",
         2
        ],
        [
         "G",
         "Nhà thi đấu",
         "D, E, F",
         3
        ],
        [
         "H",
         "Phòng thiết bị",
         "D",
         1
        ],
        [
         "Tổng",
         "8 đỉnh",
         "10 cạnh",
         "20 = 2 × 10"
        ]
       ]
      },
      "pseudo": "ĐỌC danh sách kề ke[đỉnh] cho mọi đỉnh\ntong_bac ← 0\nVỚI mỗi đỉnh v:\n    bậc[v] ← số phần tử của ke[v]\n    tong_bac ← tong_bac + bậc[v]\nso_canh ← tong_bac / 2\nIN số đỉnh, so_canh, bậc từng đỉnh\nIN ke[E]\nKIỂM TRA đường A → B → D → G:\n    mỗi cặp liên tiếp phải nằm trong danh sách kề của nhau",
      "scratch": "// Mỗi địa điểm là một nhân vật; danh sách [ke v] chứa các cặp \"A-B\", \"A-C\", ...\nkhi bấm cờ xanh\nđặt [so_canh v] thành ((độ dài của [ke v]) )\nnói (kết hợp [Số cạnh: ] (so_canh)) trong (2) giây\n// Đếm bậc của E: duyệt danh sách cạnh, cạnh nào chứa E thì tăng biến đếm\nđặt [bac_E v] thành (0)\nđặt [i v] thành (1)\nlặp lại (độ dài của [ke v]) lần\n    nếu <(mục (i) của [ke v]) chứa [E]?> thì\n        thay đổi [bac_E v] một lượng (1)\n    thay đổi [i v] một lượng (1)\nnói (kết hợp [Bậc của E: ] (bac_E)) trong (2) giây",
      "python": "ke = {\n    \"A\": [\"B\", \"C\"],\n    \"B\": [\"A\", \"D\", \"E\"],\n    \"C\": [\"A\", \"E\", \"F\"],\n    \"D\": [\"B\", \"H\", \"G\"],\n    \"E\": [\"B\", \"C\", \"G\"],\n    \"F\": [\"C\", \"G\"],\n    \"G\": [\"D\", \"E\", \"F\"],\n    \"H\": [\"D\"],\n}\n\ntong_bac = 0\nbac = []\nfor dinh in ke:\n    bac.append(dinh + \"=\" + str(len(ke[dinh])))\n    tong_bac = tong_bac + len(ke[dinh])\n\nduong_di = [\"A\", \"B\", \"D\", \"G\"]\nhop_le = True\nfor i in range(len(duong_di) - 1):\n    if duong_di[i + 1] not in ke[duong_di[i]]:\n        hop_le = False\n\nprint(\"Số đỉnh:\", len(ke))\nprint(\"Số cạnh:\", tong_bac // 2)\nprint(\"Bậc:\", \", \".join(bac))\nprint(\"Kề với E:\", \", \".join(ke[\"E\"]))\nprint(\"Đường đi\", \" → \".join(duong_di) + \":\", len(duong_di) - 1, \"cạnh\")",
      "variant": "Trường mở thêm một con đường nối thẳng Căng tin F với Phòng thiết bị H. Chỉ hai bậc thay đổi: F từ 2 lên 3, H từ 1 lên 2; số cạnh thành 11 và tổng bậc thành 22 — vẫn đúng công thức. H không còn là lá, và từ H tới G nay có đường H → F → G chỉ 2 cạnh thay vì H → D → G cũng 2 cạnh: thêm cạnh không bao giờ làm đường ngắn nhất dài ra."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Trên bản đồ bài mẫu, địa điểm nào chỉ có đúng một con đường vào? Từ Căng tin F có thể đi thẳng tới những đâu?",
       "hint": "Đỉnh bậc 1 là H (Phòng thiết bị). F kề với C và G."
      },
      {
       "level": "Trung bình",
       "task": "Thêm cạnh F–H vào bản đồ bài mẫu. Tính lại bậc của F và H, số cạnh và tổng bậc. Đường đi ngắn nhất từ H tới A nay dài mấy cạnh, đi qua đâu?",
       "hint": "F bậc 3, H bậc 2, 11 cạnh, tổng bậc 22. H → F → C → A dài 3 cạnh, ngắn hơn H → D → B → A cũng 3 cạnh — hai đường cùng ngắn nhất."
      },
      {
       "level": "Nâng cao",
       "task": "Một bạn khẳng định vẽ được đồ thị 5 đỉnh mà mỗi đỉnh đều có bậc 3. Chứng minh bạn sai mà không cần thử vẽ.",
       "hint": "Tổng bậc sẽ là 5 × 3 = 15, số lẻ, nhưng tổng bậc luôn bằng 2 × số cạnh nên phải chẵn."
      },
      {
       "level": "Chuyên sâu",
       "task": "Chứng minh trong mọi đồ thị, số đỉnh có bậc lẻ luôn là số chẵn. Sau đó xét đồ thị có hướng (đường một chiều): công thức tổng bậc đổi thành gì?",
       "hint": "Tổng bậc chẵn, phần đóng góp của các đỉnh bậc chẵn là chẵn, nên phần của các đỉnh bậc lẻ phải chẵn — mà tổng của k số lẻ chẵn khi và chỉ khi k chẵn. Có hướng: tổng bậc ra = tổng bậc vào = số cạnh, vì mỗi cạnh đóng góp 1 bậc ra và 1 bậc vào."
      }
     ],
     "model": "graphBasics",
     "status": "sau",
     "slug": "dinh-va-canh"
    },
    {
     "code": "5.2",
     "title": "Lan sóng BFS",
     "grades": [
      4,
      5
     ],
     "goal": "Dùng hàng đợi để lan sóng theo từng lớp khoảng cách từ điểm xuất phát, tìm đường đi ít cạnh nhất và chứng minh vì sao sóng chạm đích lần đầu là đường ngắn nhất.",
     "scenario": "Thả một viên đá xuống ao: sóng lan thành vòng tròn, mọi điểm cách tâm 1 bước bị chạm trước, rồi mới tới các điểm cách 2 bước. BFS (Breadth-First Search — tìm kiếm theo chiều rộng) làm đúng như vậy trên đồ thị: thăm hết lớp gần rồi mới tới lớp xa, nhờ một hàng đợi ai đến trước phục vụ trước.",
     "predict": {
      "q": "Từ Cổng A, sóng BFS lan trên bản đồ trường (nút 5.1). Nhà thi đấu G bị sóng chạm tới ở lớp khoảng cách nào, và đường đi ngắn nhất từ A tới G dài mấy cạnh?",
      "options": [
       "Lớp 2, đường dài 2 cạnh",
       "Lớp 3, đường dài 3 cạnh",
       "Lớp 4, đường dài 4 cạnh"
      ],
      "answer": 1,
      "explain": "Lớp 1 là B, C (kề A). Lớp 2 là D, E, F. G kề với D, E, F nên thuộc lớp 3: đường A → B → D → G dài 3 cạnh, và không có đường nào ngắn hơn vì G không kề A cũng không kề B hay C."
     },
     "misconception": {
      "wrong": "BFS tìm đường ngắn nhất theo độ dài thật của con đường, kể cả khi các con đường dài ngắn khác nhau.",
      "right": "BFS chỉ đếm số cạnh: nó tối ưu số cạnh, ngầm giả định mọi cạnh dài bằng nhau. Khi cạnh có độ dài khác nhau phải dùng Dijkstra (nút 5.4) — đường ít cạnh nhất có thể là đường tốn thời gian nhất."
     },
     "links": [
      "5.3",
      "5.6",
      "7.3"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "BFS trên lưới và đồ thị là dạng bài đường ngắn nhất kinh điển của Bảng A: hàng đợi, mảng khoảng cách, truy vết đường đi bằng đỉnh cha."
      },
      {
       "bang": "M1",
       "why": "Chứng minh tính tối ưu của BFS bằng lập luận lớp khoảng cách rèn tư duy bất biến và quy nạp."
      },
      {
       "bang": "D1",
       "why": "Nhân vật Scratch tìm đường trong mê cung bằng sóng lan: tô màu từng lớp ô để thấy sóng chạm đích."
      }
     ],
     "sample": {
      "problem": "Trên bản đồ trường 8 địa điểm, 10 con đường của nút 5.1, chạy BFS từ Cổng A (xét hàng xóm theo đúng thứ tự trong danh sách kề). Ghi thứ tự thăm, khoảng cách (số cạnh) từ A tới mọi địa điểm, và đường đi ngắn nhất từ A tới Nhà thi đấu G.",
      "input": "A: B, C · B: A, D, E · C: A, E, F · D: B, H, G · E: B, C, G · F: C, G · G: D, E, F · H: D; xuất phát A, đích G",
      "output": "Thứ tự thăm: A, B, C, D, E, F, H, G\nKhoảng cách từ A: A=0, B=1, C=1, D=2, E=2, F=2, G=3, H=3\nĐường ngắn nhất A → G: A → B → D → G (3 cạnh)\nSố lần xét cạnh kề: 20",
      "frames": [
       {
        "label": "Hình A — Viên đá rơi tại Cổng A",
        "type": "graph",
        "items": [
         "A·0",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G",
         "H"
        ],
        "hi": [
         0
        ],
        "caption": "Hàng đợi ban đầu chỉ có A với khoảng cách 0. A được đánh dấu đã thăm ngay khi vào hàng đợi để không ai xếp hàng hai lần.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Cổng trường",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Dãy lớp học",
          "x": 190,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 190,
          "y": 275
         },
         {
          "id": "D",
          "name": "Phòng Tin học",
          "x": 335,
          "y": 55
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 335,
          "y": 170
         },
         {
          "id": "F",
          "name": "Căng tin",
          "x": 335,
          "y": 285
         },
         {
          "id": "G",
          "name": "Nhà thi đấu",
          "x": 495,
          "y": 170
         },
         {
          "id": "H",
          "name": "Phòng thiết bị",
          "x": 475,
          "y": 55
         }
        ],
        "edges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ],
         [
          "B",
          "D"
         ],
         [
          "B",
          "E"
         ],
         [
          "C",
          "E"
         ],
         [
          "C",
          "F"
         ],
         [
          "D",
          "H"
         ],
         [
          "D",
          "G"
         ],
         [
          "E",
          "G"
         ],
         [
          "F",
          "G"
         ]
        ],
        "done": [],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc"
       },
       {
        "label": "Hình B — Lớp 1 và lớp 2 hiện ra",
        "type": "graph",
        "items": [
         "A·0",
         "B·1",
         "C·1",
         "D·2",
         "E·2",
         "F·2",
         "G",
         "H"
        ],
        "hi": [
         3,
         4,
         5
        ],
        "caption": "Lấy A ra khỏi hàng đợi, B và C vào hàng với khoảng cách 1. Lấy B rồi C ra, D, E, F vào hàng với khoảng cách 2. Hàng đợi lúc này: D, E, F.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Cổng trường",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Dãy lớp học",
          "x": 190,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 190,
          "y": 275
         },
         {
          "id": "D",
          "name": "Phòng Tin học",
          "x": 335,
          "y": 55
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 335,
          "y": 170
         },
         {
          "id": "F",
          "name": "Căng tin",
          "x": 335,
          "y": 285
         },
         {
          "id": "G",
          "name": "Nhà thi đấu",
          "x": 495,
          "y": 170
         },
         {
          "id": "H",
          "name": "Phòng thiết bị",
          "x": 475,
          "y": 55
         }
        ],
        "edges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ],
         [
          "B",
          "D"
         ],
         [
          "B",
          "E"
         ],
         [
          "C",
          "E"
         ],
         [
          "C",
          "F"
         ],
         [
          "D",
          "H"
         ],
         [
          "D",
          "G"
         ],
         [
          "E",
          "G"
         ],
         [
          "F",
          "G"
         ]
        ],
        "done": [
         "A",
         "B",
         "C"
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc",
        "activeEdges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ],
         [
          "B",
          "D"
         ],
         [
          "B",
          "E"
         ],
         [
          "C",
          "E"
         ],
         [
          "C",
          "F"
         ]
        ]
       },
       {
        "label": "Hình C — Lớp 3: H và G bị chạm tới",
        "type": "graph",
        "items": [
         "A·0",
         "B·1",
         "C·1",
         "D·2",
         "E·2",
         "F·2",
         "G·3",
         "H·3"
        ],
        "hi": [
         4,
         5,
         6,
         7
        ],
        "caption": "Lấy D ra: hàng xóm H và G chưa thăm nên vào hàng với khoảng cách 3, cha của cả hai là D. Mọi đỉnh đã có khoảng cách; hàng đợi còn E, F, H, G.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Cổng trường",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Dãy lớp học",
          "x": 190,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 190,
          "y": 275
         },
         {
          "id": "D",
          "name": "Phòng Tin học",
          "x": 335,
          "y": 55
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 335,
          "y": 170
         },
         {
          "id": "F",
          "name": "Căng tin",
          "x": 335,
          "y": 285
         },
         {
          "id": "G",
          "name": "Nhà thi đấu",
          "x": 495,
          "y": 170
         },
         {
          "id": "H",
          "name": "Phòng thiết bị",
          "x": 475,
          "y": 55
         }
        ],
        "edges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ],
         [
          "B",
          "D"
         ],
         [
          "B",
          "E"
         ],
         [
          "C",
          "E"
         ],
         [
          "C",
          "F"
         ],
         [
          "D",
          "H"
         ],
         [
          "D",
          "G"
         ],
         [
          "E",
          "G"
         ],
         [
          "F",
          "G"
         ]
        ],
        "done": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F"
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc",
        "activeEdges": [
         [
          "D",
          "H"
         ],
         [
          "D",
          "G"
         ],
         [
          "E",
          "G"
         ],
         [
          "F",
          "G"
         ]
        ]
       },
       {
        "label": "Hình Z — Sóng phủ kín, đường A → B → D → G",
        "type": "graph",
        "items": [
         "A·0",
         "B·1",
         "C·1",
         "D·2",
         "E·2",
         "F·2",
         "G·3",
         "H·3"
        ],
        "hi": [
         0,
         1,
         3,
         6
        ],
        "caption": "Truy vết đỉnh cha từ G: G ← D ← B ← A, đảo ngược được đường ngắn nhất 3 cạnh. Thứ tự thăm A, B, C, D, E, F, H, G đúng theo lớp khoảng cách tăng dần.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Cổng trường",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Dãy lớp học",
          "x": 190,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 190,
          "y": 275
         },
         {
          "id": "D",
          "name": "Phòng Tin học",
          "x": 335,
          "y": 55
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 335,
          "y": 170
         },
         {
          "id": "F",
          "name": "Căng tin",
          "x": 335,
          "y": 285
         },
         {
          "id": "G",
          "name": "Nhà thi đấu",
          "x": 495,
          "y": 170
         },
         {
          "id": "H",
          "name": "Phòng thiết bị",
          "x": 475,
          "y": 55
         }
        ],
        "edges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ],
         [
          "B",
          "D"
         ],
         [
          "B",
          "E"
         ],
         [
          "C",
          "E"
         ],
         [
          "C",
          "F"
         ],
         [
          "D",
          "H"
         ],
         [
          "D",
          "G"
         ],
         [
          "E",
          "G"
         ],
         [
          "F",
          "G"
         ]
        ],
        "done": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G",
         "H"
        ],
        "path": [
         "A",
         "B",
         "D",
         "G"
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc"
       }
      ],
      "formula": "Khoảng cách BFS thỏa mãn: dist[v] = dist[cha của v] + 1, và các đỉnh rời hàng đợi theo thứ tự khoảng cách không giảm. Chi phí: mỗi đỉnh vào hàng đợi đúng một lần, mỗi cạnh được xét từ hai đầu, nên tổng công việc tỉ lệ với V + E — viết là O(V + E). Bài mẫu xét 20 lần cạnh kề = 2 × 10 cạnh.",
      "proof": "Bất biến: hàng đợi luôn chứa các đỉnh có khoảng cách bằng k hoặc k + 1, với mọi đỉnh khoảng cách k đứng trước mọi đỉnh khoảng cách k + 1 — vì đỉnh mới phát hiện từ một đỉnh khoảng cách k nhận khoảng cách k + 1 và xếp vào cuối hàng. Do đó đỉnh rời hàng đợi theo khoảng cách tăng dần, và lần đầu một đỉnh được phát hiện cũng là qua đường ngắn nhất: mọi đường khác tới nó phải đi qua một đỉnh có khoảng cách ít nhất bằng cha của nó, nên không thể ngắn hơn. Áp vào G: G được phát hiện từ D (khoảng cách 2) nên dist[G] = 3 là tối ưu; quả thật G không kề đỉnh nào ở lớp 0 hay lớp 1 nên không có đường 1 hay 2 cạnh.",
      "table": {
       "head": [
        "Bước",
        "Lấy ra khỏi hàng đợi",
        "Đỉnh mới vào hàng",
        "Hàng đợi sau bước"
       ],
       "rows": [
        [
         1,
         "A (dist 0)",
         "B (1), C (1)",
         "B, C"
        ],
        [
         2,
         "B (dist 1)",
         "D (2), E (2)",
         "C, D, E"
        ],
        [
         3,
         "C (dist 1)",
         "F (2) — E đã thăm",
         "D, E, F"
        ],
        [
         4,
         "D (dist 2)",
         "H (3), G (3)",
         "E, F, H, G"
        ],
        [
         5,
         "E (dist 2)",
         "không có — B, C, G đã thăm",
         "F, H, G"
        ],
        [
         6,
         "F (dist 2)",
         "không có — C, G đã thăm",
         "H, G"
        ],
        [
         7,
         "H (dist 3)",
         "không có — D đã thăm",
         "G"
        ],
        [
         8,
         "G (dist 3)",
         "không có — D, E, F đã thăm",
         "rỗng"
        ]
       ]
      },
      "pseudo": "hàng_đợi ← [A]; dist[A] ← 0; cha[A] ← trống; đánh dấu A đã thăm\nTRONG KHI hàng_đợi không rỗng:\n    u ← lấy đỉnh đầu hàng_đợi ra\n    VỚI mỗi hàng xóm v của u (theo thứ tự danh sách kề):\n        NẾU v chưa thăm:\n            đánh dấu v đã thăm\n            dist[v] ← dist[u] + 1; cha[v] ← u\n            thêm v vào cuối hàng_đợi\nTRUY VẾT từ G theo cha về A rồi đảo ngược để được đường đi",
      "scratch": "// Danh sách [hang_doi v] làm hàng đợi, [da_tham v] ghi đỉnh đã thăm\nkhi bấm cờ xanh\nxóa tất cả khỏi [hang_doi v]\nthêm [A] vào [hang_doi v]\nthêm [A] vào [da_tham v]\nlặp lại cho đến khi <(độ dài của [hang_doi v]) = (0)>\n    đặt [u v] thành (mục (1) của [hang_doi v])\n    xóa (1) khỏi [hang_doi v]\n    nói (kết hợp [Thăm ] (u)) trong (1) giây\n    // duyệt các hàng xóm của u trong danh sách kề đã nhập sẵn:\n    // hàng xóm nào chưa có trong [da_tham v] thì thêm vào cả hai danh sách",
      "python": "ke = {\n    \"A\": [\"B\", \"C\"],\n    \"B\": [\"A\", \"D\", \"E\"],\n    \"C\": [\"A\", \"E\", \"F\"],\n    \"D\": [\"B\", \"H\", \"G\"],\n    \"E\": [\"B\", \"C\", \"G\"],\n    \"F\": [\"C\", \"G\"],\n    \"G\": [\"D\", \"E\", \"F\"],\n    \"H\": [\"D\"],\n}\n\nhang_doi = [\"A\"]\ndist = {\"A\": 0}\ncha = {\"A\": None}\nthu_tu_tham = []\nso_lan_xet = 0\n\nwhile hang_doi:\n    u = hang_doi.pop(0)\n    thu_tu_tham.append(u)\n    for v in ke[u]:\n        so_lan_xet = so_lan_xet + 1\n        if v not in dist:\n            dist[v] = dist[u] + 1\n            cha[v] = u\n            hang_doi.append(v)\n\nduong_di = []\ndinh = \"G\"\nwhile dinh is not None:\n    duong_di.append(dinh)\n    dinh = cha[dinh]\nduong_di.reverse()\n\nprint(\"Thứ tự thăm:\", \", \".join(thu_tu_tham))\nprint(\"Khoảng cách từ A:\", \", \".join(d + \"=\" + str(dist[d]) for d in ke))\nprint(\"Đường ngắn nhất A → G:\", \" → \".join(duong_di), \"(\" + str(dist[\"G\"]) + \" cạnh)\")\nprint(\"Số lần xét cạnh kề:\", so_lan_xet)",
      "variant": "Đổi điểm xuất phát sang Sân trường C, giữ nguyên bản đồ và thứ tự danh sách kề: thứ tự thăm thành C, A, E, F, B, G, D, H và khoảng cách tới H là 4 (C → A → B → D → H). Cùng một thuật toán, chỉ đổi viên đá rơi ở đâu. Nếu một cạnh bị đóng (ví dụ D–G sửa chữa), BFS tự tìm đường vòng A → C → F → G vẫn 3 cạnh."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Chạy tay BFS từ Cổng A trên bản đồ bài mẫu nhưng chỉ ghi các lớp khoảng cách: lớp 0, lớp 1, lớp 2, lớp 3 gồm những đỉnh nào?",
       "hint": "Lớp 0: A. Lớp 1: B, C. Lớp 2: D, E, F. Lớp 3: G, H."
      },
      {
       "level": "Trung bình",
       "task": "Chạy BFS từ Sân trường C (thứ tự hàng xóm như danh sách kề bài mẫu). Ghi thứ tự thăm, khoảng cách tới mọi đỉnh và đường ngắn nhất từ C tới Phòng thiết bị H.",
       "hint": "Thứ tự thăm C, A, E, F, B, G, D, H; khoảng cách C=0, A=1, E=1, F=1, B=2, G=2, D=3, H=4; đường C → A → B → D → H."
      },
      {
       "level": "Nâng cao",
       "task": "Một bạn thay hàng đợi bằng ngăn xếp (lấy đỉnh mới vào nhất ra trước) nhưng vẫn gọi là BFS. Chạy thử từ A trên bản đồ bài mẫu: thứ tự thăm đổi thế nào và vì sao tính chất lớp khoảng cách bị phá vỡ?",
       "hint": "Ngăn xếp cho thứ tự đi sâu kiểu DFS (nút 5.3): đỉnh xa có thể bị thăm trước đỉnh gần, nên lần đầu chạm đích không còn bảo đảm ngắn nhất."
      },
      {
       "level": "Chuyên sâu",
       "task": "Chứng minh BFS chạy trong thời gian O(V + E) với danh sách kề, và chỉ ra một đồ thị có trọng số mà đường ít cạnh nhất không phải đường rẻ nhất (dùng bản đồ ở nút 5.4).",
       "hint": "Mỗi đỉnh vào/ra hàng đợi một lần (V), mỗi cạnh xét từ hai đầu (2E). Ở nút 5.4, A → C → E → F chỉ 3 cạnh nhưng tốn 10 phút, trong khi A → B → D → E → F có 4 cạnh mà chỉ 9 phút."
      }
     ],
     "model": "bfsWave",
     "status": "sau",
     "slug": "lan-song-bfs"
    },
    {
     "code": "5.3",
     "title": "Đi sâu DFS",
     "grades": [
      4,
      5
     ],
     "goal": "Đi sâu theo một đường tới cùng, quay lui khi gặp ngõ cụt, dùng ngăn xếp đệ quy để nhớ đường về; phân biệt rõ DFS với BFS và vì sao DFS không bảo đảm đường ngắn nhất.",
     "scenario": "Khám phá một tòa nhà lạ: em chọn một hành lang và đi tới cùng, gặp phòng cụt thì quay lại ngã rẽ gần nhất chưa thử hết. Đó là DFS (Depth-First Search — tìm kiếm theo chiều sâu). Bộ nhớ của em về các ngã rẽ đã qua chính là ngăn xếp: ngã rẽ gần nhất được nhớ trên cùng.",
     "predict": {
      "q": "Từ Cổng A, DFS đi sâu trên bản đồ trường (hàng xóm xét theo thứ tự danh sách kề) để tìm Căng tin F. Đường đi mà DFS tìm thấy dài mấy cạnh?",
      "options": [
       "2 cạnh, như đường ngắn nhất A → C → F",
       "3 cạnh",
       "6 cạnh, vòng qua cả Nhà thi đấu và Thư viện"
      ],
      "answer": 2,
      "explain": "DFS lao theo A → B → D, ghé ngõ cụt H rồi quay lui, đi tiếp D → G → E → C → F. Khi chạm F, ngăn xếp chứa A, B, D, G, E, C, F — đường dài 6 cạnh, trong khi BFS ở nút 5.2 biết đường A → C → F chỉ 2 cạnh. DFS tìm thấy đường, nhưng không hứa đường ngắn nhất."
     },
     "misconception": {
      "wrong": "DFS và BFS chỉ khác nhau ở thứ tự thăm, còn đường đi tìm thấy thì tốt như nhau.",
      "right": "BFS lan theo lớp nên đường đầu tiên chạm đích là ngắn nhất theo số cạnh. DFS đi sâu nên đường tìm thấy phụ thuộc vào lựa chọn rẽ nhánh và có thể dài hơn nhiều — bài mẫu dài 6 cạnh so với tối ưu 2 cạnh."
     },
     "links": [
      "5.2",
      "4.5",
      "4.1"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "DFS đệ quy trên lưới/đồ thị là công cụ đếm vùng liên thông, tô màu bản đồ, kiểm tra tới được đích trong đề Bảng A."
      },
      {
       "bang": "M1",
       "why": "Lập luận ngăn xếp và quay lui rèn tư duy chứng minh DFS thăm đúng mọi đỉnh tới được, mỗi đỉnh một lần."
      },
      {
       "bang": "D1",
       "why": "Nhân vật Scratch khám phá mê cung bằng quy tắc đi sâu và quay lui, vẽ lại đường đã đi bằng bút vẽ."
      }
     ],
     "sample": {
      "problem": "Trên bản đồ trường của nút 5.1, chạy DFS đệ quy từ Cổng A để tìm Căng tin F, xét hàng xóm theo đúng thứ tự danh sách kề và dừng ngay khi chạm F. Ghi thứ tự thăm, các lần quay lui, và đường đi nằm trong ngăn xếp lúc tìm thấy F. So sánh với đường ngắn nhất.",
      "input": "A: B, C · B: A, D, E · C: A, E, F · D: B, H, G · E: B, C, G · F: C, G · G: D, E, F · H: D; xuất phát A, đích F",
      "output": "Thứ tự thăm: A, B, D, H, G, E, C, F\nSố lần quay lui: 1 (từ H về D)\nĐường DFS tìm thấy: A → B → D → G → E → C → F (6 cạnh)\nĐường ngắn nhất (BFS): A → C → F (2 cạnh)",
      "frames": [
       {
        "label": "Hình A — Xuất phát ở Cổng A",
        "type": "graph",
        "items": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G",
         "H"
        ],
        "hi": [
         0
        ],
        "caption": "Ngăn xếp đệ quy ban đầu chứa A. DFS chọn hàng xóm đầu tiên chưa thăm của A là B và đi sâu ngay, không nhìn sang C.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Cổng trường",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Dãy lớp học",
          "x": 190,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 190,
          "y": 275
         },
         {
          "id": "D",
          "name": "Phòng Tin học",
          "x": 335,
          "y": 55
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 335,
          "y": 170
         },
         {
          "id": "F",
          "name": "Căng tin",
          "x": 335,
          "y": 285
         },
         {
          "id": "G",
          "name": "Nhà thi đấu",
          "x": 495,
          "y": 170
         },
         {
          "id": "H",
          "name": "Phòng thiết bị",
          "x": 475,
          "y": 55
         }
        ],
        "edges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ],
         [
          "B",
          "D"
         ],
         [
          "B",
          "E"
         ],
         [
          "C",
          "E"
         ],
         [
          "C",
          "F"
         ],
         [
          "D",
          "H"
         ],
         [
          "D",
          "G"
         ],
         [
          "E",
          "G"
         ],
         [
          "F",
          "G"
         ]
        ],
        "done": [],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc"
       },
       {
        "label": "Hình B — Lao sâu A → B → D → H, gặp ngõ cụt",
        "type": "graph",
        "items": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G",
         "H"
        ],
        "hi": [
         7
        ],
        "caption": "Từ B đi D, từ D hàng xóm đầu tiên chưa thăm là H. H chỉ kề D đã thăm: ngõ cụt. Ngăn xếp lúc này: A, B, D, H.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Cổng trường",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Dãy lớp học",
          "x": 190,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 190,
          "y": 275
         },
         {
          "id": "D",
          "name": "Phòng Tin học",
          "x": 335,
          "y": 55
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 335,
          "y": 170
         },
         {
          "id": "F",
          "name": "Căng tin",
          "x": 335,
          "y": 285
         },
         {
          "id": "G",
          "name": "Nhà thi đấu",
          "x": 495,
          "y": 170
         },
         {
          "id": "H",
          "name": "Phòng thiết bị",
          "x": 475,
          "y": 55
         }
        ],
        "edges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ],
         [
          "B",
          "D"
         ],
         [
          "B",
          "E"
         ],
         [
          "C",
          "E"
         ],
         [
          "C",
          "F"
         ],
         [
          "D",
          "H"
         ],
         [
          "D",
          "G"
         ],
         [
          "E",
          "G"
         ],
         [
          "F",
          "G"
         ]
        ],
        "done": [
         "A",
         "B",
         "D"
        ],
        "path": [
         "A",
         "B",
         "D",
         "H"
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc"
       },
       {
        "label": "Hình C — Quay lui về D, rẽ sang G rồi E",
        "type": "graph",
        "items": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G",
         "H"
        ],
        "hi": [
         4
        ],
        "caption": "H bị lấy khỏi ngăn xếp (quay lui duy nhất của bài). D còn hàng xóm G chưa thăm nên đi tiếp G → E. Ngăn xếp: A, B, D, G, E.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Cổng trường",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Dãy lớp học",
          "x": 190,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 190,
          "y": 275
         },
         {
          "id": "D",
          "name": "Phòng Tin học",
          "x": 335,
          "y": 55
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 335,
          "y": 170
         },
         {
          "id": "F",
          "name": "Căng tin",
          "x": 335,
          "y": 285
         },
         {
          "id": "G",
          "name": "Nhà thi đấu",
          "x": 495,
          "y": 170
         },
         {
          "id": "H",
          "name": "Phòng thiết bị",
          "x": 475,
          "y": 55
         }
        ],
        "edges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ],
         [
          "B",
          "D"
         ],
         [
          "B",
          "E"
         ],
         [
          "C",
          "E"
         ],
         [
          "C",
          "F"
         ],
         [
          "D",
          "H"
         ],
         [
          "D",
          "G"
         ],
         [
          "E",
          "G"
         ],
         [
          "F",
          "G"
         ]
        ],
        "done": [
         "A",
         "B",
         "D",
         "H",
         "G"
        ],
        "path": [
         "A",
         "B",
         "D",
         "G",
         "E"
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc"
       },
       {
        "label": "Hình Z — Chạm F sau 6 cạnh",
        "type": "graph",
        "items": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F",
         "G",
         "H"
        ],
        "hi": [
         5
        ],
        "caption": "E dẫn tới C, C dẫn tới F: đích. Ngăn xếp A, B, D, G, E, C, F chính là đường đi DFS tìm thấy, dài 6 cạnh — dài gấp ba đường ngắn nhất A → C → F của BFS.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Cổng trường",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Dãy lớp học",
          "x": 190,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 190,
          "y": 275
         },
         {
          "id": "D",
          "name": "Phòng Tin học",
          "x": 335,
          "y": 55
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 335,
          "y": 170
         },
         {
          "id": "F",
          "name": "Căng tin",
          "x": 335,
          "y": 285
         },
         {
          "id": "G",
          "name": "Nhà thi đấu",
          "x": 495,
          "y": 170
         },
         {
          "id": "H",
          "name": "Phòng thiết bị",
          "x": 475,
          "y": 55
         }
        ],
        "edges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ],
         [
          "B",
          "D"
         ],
         [
          "B",
          "E"
         ],
         [
          "C",
          "E"
         ],
         [
          "C",
          "F"
         ],
         [
          "D",
          "H"
         ],
         [
          "D",
          "G"
         ],
         [
          "E",
          "G"
         ],
         [
          "F",
          "G"
         ]
        ],
        "done": [
         "A",
         "B",
         "D",
         "H",
         "G",
         "E"
        ],
        "path": [
         "A",
         "B",
         "D",
         "G",
         "F"
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc"
       }
      ],
      "formula": "Ngăn xếp đệ quy luôn chứa đúng đường đi từ điểm xuất phát tới đỉnh hiện tại. Mỗi đỉnh được thăm một lần, mỗi cạnh xét tối đa hai lần nên chi phí là O(V + E) như BFS — khác nhau ở bộ nhớ chờ: hàng đợi (BFS) giữ cả một lớp, ngăn xếp (DFS) giữ một đường đi.",
      "proof": "Vì đỉnh được đánh dấu đã thăm ngay khi bước vào, không đỉnh nào bị thăm hai lần; vì DFS chỉ dừng rẽ nhánh khi mọi hàng xóm đã thăm, mọi đỉnh tới được từ A đều cuối cùng được thăm — nếu còn đỉnh chưa thăm mà tới được, xét đỉnh chưa thăm đầu tiên trên một đường đi từ A tới nó, đỉnh trước nó đã thăm nên DFS đã phải rẽ sang nó. Nhưng tính tối ưu thì không có: bài mẫu là phản ví dụ sống, DFS chạm F qua đường 6 cạnh trong khi tồn tại đường 2 cạnh. Thứ tự rẽ nhánh quyết định đường tìm thấy, không phải độ ngắn của đường.",
      "table": {
       "head": [
        "Sự kiện",
        "Ngăn xếp sau sự kiện",
        "Đã thăm"
       ],
       "rows": [
        [
         "Thăm A",
         "A",
         "A"
        ],
        [
         "Đi sâu A → B",
         "A, B",
         "A, B"
        ],
        [
         "Đi sâu B → D",
         "A, B, D",
         "A, B, D"
        ],
        [
         "Đi sâu D → H (ngõ cụt)",
         "A, B, D, H",
         "A, B, D, H"
        ],
        [
         "Quay lui H → D",
         "A, B, D",
         "A, B, D, H"
        ],
        [
         "Đi sâu D → G",
         "A, B, D, G",
         "A, B, D, H, G"
        ],
        [
         "Đi sâu G → E",
         "A, B, D, G, E",
         "A, B, D, H, G, E"
        ],
        [
         "Đi sâu E → C",
         "A, B, D, G, E, C",
         "A, B, D, H, G, E, C"
        ],
        [
         "Đi sâu C → F: tìm thấy đích",
         "A, B, D, G, E, C, F",
         "cả 8 đỉnh"
        ]
       ]
      },
      "pseudo": "HÀM dfs(u):\n    đánh dấu u đã thăm; thêm u vào ngăn xếp; ghi thứ tự thăm\n    NẾU u là đích: DỪNG, ngăn xếp là đường đi\n    VỚI mỗi hàng xóm v của u (theo thứ tự danh sách kề):\n        NẾU v chưa thăm: dfs(v)\n    lấy u khỏi ngăn xếp   // quay lui\nGỌI dfs(A)",
      "scratch": "// Scratch không có đệ quy trực tiếp cho nhân vật; mô phỏng ngăn xếp bằng danh sách\nkhi bấm cờ xanh\nxóa tất cả khỏi [ngan_xep v]\nxóa tất cả khỏi [da_tham v]\nthêm [A] vào [ngan_xep v]\nthêm [A] vào [da_tham v]\nlặp lại cho đến khi <<(độ dài của [ngan_xep v]) = (0)> hoặc <(mục cuối của [ngan_xep v]) = [F]>>\n    đặt [u v] thành (mục cuối của [ngan_xep v])\n    // tìm hàng xóm đầu tiên của u chưa có trong [da_tham v]:\n    // có thì thêm hàng xóm đó vào cả hai danh sách (đi sâu),\n    // không có thì xóa mục cuối của [ngan_xep v] (quay lui)",
      "python": "ke = {\n    \"A\": [\"B\", \"C\"],\n    \"B\": [\"A\", \"D\", \"E\"],\n    \"C\": [\"A\", \"E\", \"F\"],\n    \"D\": [\"B\", \"H\", \"G\"],\n    \"E\": [\"B\", \"C\", \"G\"],\n    \"F\": [\"C\", \"G\"],\n    \"G\": [\"D\", \"E\", \"F\"],\n    \"H\": [\"D\"],\n}\n\nthu_tu_tham = []\nngan_xep = []\nso_lan_quay_lui = 0\ntim_thay = False\n\ndef dfs(u):\n    global so_lan_quay_lui, tim_thay\n    thu_tu_tham.append(u)\n    ngan_xep.append(u)\n    if u == \"F\":\n        tim_thay = True\n        return\n    for v in ke[u]:\n        if v not in thu_tu_tham:\n            dfs(v)\n            if tim_thay:\n                return\n    ngan_xep.pop()\n    so_lan_quay_lui = so_lan_quay_lui + 1\n\ndfs(\"A\")\n\nprint(\"Thứ tự thăm:\", \", \".join(thu_tu_tham))\nprint(\"Số lần quay lui:\", so_lan_quay_lui, \"(từ H về D)\")\nprint(\"Đường DFS tìm thấy:\", \" → \".join(ngan_xep), \"(\" + str(len(ngan_xep) - 1) + \" cạnh)\")\nprint(\"Đường ngắn nhất (BFS): A → C → F (2 cạnh)\")",
      "variant": "Đổi đích thành Nhà thi đấu G: DFS vẫn ghé ngõ cụt H, quay lui một lần, rồi chạm G với ngăn xếp A, B, D, G — lần này đường DFS dài 3 cạnh, trùng đường ngắn nhất của BFS. DFS đôi khi may mắn tối ưu, nhưng không bao giờ hứa trước. Đổi thứ tự hàng xóm của A thành C trước B thì DFS tìm F qua A → C → E → B → D → H, quay lui, rồi D → G → F: vẫn vòng vèo."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Trên bản đồ bài mẫu, DFS từ A chọn hàng xóm đầu tiên chưa thăm. Ba đỉnh đầu tiên được thăm là những đỉnh nào, và đỉnh nào là ngõ cụt đầu tiên?",
       "hint": "A, B, D rồi H; H là ngõ cụt vì chỉ kề D đã thăm."
      },
      {
       "level": "Trung bình",
       "task": "Chạy DFS từ Sân trường C, thăm toàn bộ đồ thị (không dừng ở đích nào), hàng xóm theo thứ tự danh sách kề. Ghi thứ tự thăm.",
       "hint": "C, A, B, D, H, G, E, F — từ C đi A trước vì A đứng đầu danh sách kề của C."
      },
      {
       "level": "Nâng cao",
       "task": "Một bạn đánh dấu đỉnh đã thăm khi lấy ra khỏi ngăn xếp thay vì khi bước vào. Chỉ ra một tình huống trên bản đồ bài mẫu khiến một đỉnh bị xếp vào ngăn xếp hai lần, và cách sửa.",
       "hint": "E kề cả B và C: nếu chưa đánh dấu khi vào, E có thể được thêm từ B rồi lại từ C. Đánh dấu ngay khi bước vào (khi thêm vào ngăn xếp) để mỗi đỉnh vào đúng một lần."
      },
      {
       "level": "Chuyên sâu",
       "task": "Thiết kế một đồ thị mà đường DFS tìm thấy dài gấp ít nhất 5 lần đường ngắn nhất, và chứng minh DFS vẫn thăm mọi đỉnh tới được trong thời gian O(V + E).",
       "hint": "Một chuỗi dài từ A vòng qua nhiều đỉnh rồi mới tới đích, cộng một cạnh tắt A–đích mà DFS xét sau cùng. Chứng minh: mỗi đỉnh thăm một lần, mỗi cạnh xét tối đa hai lần; đỉnh tới được mà chưa thăm sẽ mâu thuẫn với việc đỉnh trước nó trên đường đi đã được xét hết hàng xóm."
      }
     ],
     "model": "dfsDeep",
     "status": "sau",
     "slug": "di-sau-dfs"
    },
    {
     "code": "5.4",
     "title": "Đường ngắn nhất Dijkstra",
     "grades": [
      5
     ],
     "goal": "Tìm đường tốn ít thời gian nhất khi mỗi con đường có độ dài khác nhau: luôn chốt đỉnh có khoảng cách tạm nhỏ nhất, nới lỏng các cạnh kề, và hiểu vì sao trọng số âm phá vỡ thuật toán.",
     "scenario": "Ứng dụng chỉ đường không đếm số ngã rẽ: nó cộng số phút của từng đoạn đường. Đường qua ít ngã rẽ nhất chưa chắc nhanh nhất. Thuật toán Dijkstra (đọc là đai-xtra) giữ cho mỗi nơi một con số: thời gian nhanh nhất đã biết từ nhà tới đó, và lần lượt chốt con số nhỏ nhất còn chưa chắc chắn thành chắc chắn.",
     "predict": {
      "q": "Từ Nhà A tới Sân bóng F: đường A → C → E → F qua 3 đoạn tốn 5 + 2 + 3 = 10 phút; đường A → B → D → E → F qua 4 đoạn tốn 2 + 3 + 1 + 3 = 9 phút. BFS đếm cạnh sẽ chọn đường nào, và đường nào thật sự nhanh hơn?",
      "options": [
       "BFS chọn đường 4 đoạn, và đó cũng là đường nhanh hơn",
       "BFS chọn đường 3 đoạn, nhưng đường 4 đoạn mới nhanh hơn",
       "Hai đường nhanh bằng nhau"
      ],
      "answer": 1,
      "explain": "BFS chỉ đếm cạnh nên chọn đường 3 đoạn (10 phút). Cộng phút thật thì đường 4 đoạn chỉ 9 phút. Khi cạnh có trọng số khác nhau, đếm cạnh là đếm sai thứ cần tối ưu — đó là lúc cần Dijkstra."
     },
     "misconception": {
      "wrong": "Dijkstra là BFS cộng thêm trọng số, và nó đúng với mọi loại trọng số, kể cả đường đi cho điểm thưởng (trọng số âm).",
      "right": "Dijkstra chốt đỉnh có khoảng cách tạm nhỏ nhất và không bao giờ sửa lại. Việc chốt chỉ an toàn khi mọi trọng số không âm: một cạnh âm phía sau có thể làm đường qua đỉnh đã chốt rẻ hơn sau khi đã chốt, và thuật toán không quay lại sửa."
     },
     "links": [
      "5.2",
      "5.5",
      "8.4"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Dijkstra trên đồ thị và lưới có chi phí là dạng bài tối ưu đường đi nâng cao của Bảng A: khoảng cách tạm, đỉnh đã chốt, truy vết cha."
      },
      {
       "bang": "M1",
       "why": "Bất biến chốt đỉnh của Dijkstra là một chứng minh tham lam mẫu mực: lựa chọn nhỏ nhất hiện tại là tối ưu toàn cục khi trọng số không âm."
      }
     ],
     "sample": {
      "problem": "Bản đồ 6 địa điểm A–F, mỗi con đường ghi số phút đi bộ hai chiều: A–B 2, A–C 5, B–D 3, C–E 2, D–E 1, D–F 6, E–F 3. Dùng Dijkstra từ Nhà A, tìm thời gian nhanh nhất tới Sân bóng F và đường đi đạt thời gian đó. Khi hai đỉnh cùng khoảng cách tạm, chốt đỉnh đứng trước theo thứ tự chữ cái.",
      "input": "A: B(2), C(5) · B: A(2), D(3) · C: A(5), E(2) · D: B(3), E(1), F(6) · E: C(2), D(1), F(3) · F: D(6), E(3); xuất phát A, đích F",
      "output": "Thứ tự chốt đỉnh: A, B, C, D, E, F\nKhoảng cách từ A: A=0, B=2, C=5, D=5, E=6, F=9\nĐường nhanh nhất A → F: A → B → D → E → F (9 phút)\nSố lần xét cạnh kề: 12 · Số lần cập nhật khoảng cách: 7",
      "frames": [
       {
        "label": "Hình A — Chỉ biết chắc khoảng cách tại Nhà A",
        "type": "graph",
        "items": [
         "A·0",
         "B·∞",
         "C·∞",
         "D·∞",
         "E·∞",
         "F·∞"
        ],
        "hi": [
         0
        ],
        "caption": "Khoảng cách tạm của A là 0, mọi nơi khác là vô cực (chưa biết đường). Chốt A, nới lỏng hai cạnh kề: B nhận 2, C nhận 5.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Nhà",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Chợ",
          "x": 200,
          "y": 60
         },
         {
          "id": "C",
          "name": "Công viên",
          "x": 200,
          "y": 280
         },
         {
          "id": "D",
          "name": "Trường học",
          "x": 360,
          "y": 60
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 360,
          "y": 280
         },
         {
          "id": "F",
          "name": "Sân bóng",
          "x": 515,
          "y": 170
         }
        ],
        "edges": [
         [
          "A",
          "B",
          2
         ],
         [
          "A",
          "C",
          5
         ],
         [
          "B",
          "D",
          3
         ],
         [
          "C",
          "E",
          2
         ],
         [
          "D",
          "E",
          1
         ],
         [
          "D",
          "F",
          6
         ],
         [
          "E",
          "F",
          3
         ]
        ],
        "done": [
         "A"
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc",
        "activeEdges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ]
        ]
       },
       {
        "label": "Hình B — Chốt B (2 phút), D xuất hiện với 5",
        "type": "graph",
        "items": [
         "A·0",
         "B·2",
         "C·5",
         "D·5",
         "E·∞",
         "F·∞"
        ],
        "hi": [
         2,
         3
        ],
        "caption": "Đỉnh chưa chốt có khoảng cách tạm nhỏ nhất là B (2) nên B được chốt vĩnh viễn. Qua B, D nhận 2 + 3 = 5. C và D cùng bằng 5: chốt C trước theo thứ tự chữ cái.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Nhà",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Chợ",
          "x": 200,
          "y": 60
         },
         {
          "id": "C",
          "name": "Công viên",
          "x": 200,
          "y": 280
         },
         {
          "id": "D",
          "name": "Trường học",
          "x": 360,
          "y": 60
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 360,
          "y": 280
         },
         {
          "id": "F",
          "name": "Sân bóng",
          "x": 515,
          "y": 170
         }
        ],
        "edges": [
         [
          "A",
          "B",
          2
         ],
         [
          "A",
          "C",
          5
         ],
         [
          "B",
          "D",
          3
         ],
         [
          "C",
          "E",
          2
         ],
         [
          "D",
          "E",
          1
         ],
         [
          "D",
          "F",
          6
         ],
         [
          "E",
          "F",
          3
         ]
        ],
        "done": [
         "A",
         "B"
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc",
        "activeEdges": [
         [
          "B",
          "D"
         ]
        ]
       },
       {
        "label": "Hình C — E được cải thiện từ 7 xuống 6 qua D",
        "type": "graph",
        "items": [
         "A·0",
         "B·2",
         "C·5",
         "D·5",
         "E·6",
         "F·11"
        ],
        "hi": [
         4,
         5
        ],
        "caption": "Chốt C cho E khoảng cách tạm 5 + 2 = 7. Chốt D (5) nới lỏng D–E: 5 + 1 = 6 nhỏ hơn 7 nên E cập nhật thành 6, cha của E đổi từ C sang D; F nhận tạm 5 + 6 = 11.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Nhà",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Chợ",
          "x": 200,
          "y": 60
         },
         {
          "id": "C",
          "name": "Công viên",
          "x": 200,
          "y": 280
         },
         {
          "id": "D",
          "name": "Trường học",
          "x": 360,
          "y": 60
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 360,
          "y": 280
         },
         {
          "id": "F",
          "name": "Sân bóng",
          "x": 515,
          "y": 170
         }
        ],
        "edges": [
         [
          "A",
          "B",
          2
         ],
         [
          "A",
          "C",
          5
         ],
         [
          "B",
          "D",
          3
         ],
         [
          "C",
          "E",
          2
         ],
         [
          "D",
          "E",
          1
         ],
         [
          "D",
          "F",
          6
         ],
         [
          "E",
          "F",
          3
         ]
        ],
        "done": [
         "A",
         "B",
         "C",
         "D"
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc",
        "activeEdges": [
         [
          "C",
          "E"
         ],
         [
          "D",
          "E"
         ],
         [
          "D",
          "F"
         ]
        ]
       },
       {
        "label": "Hình Z — Chốt E rồi F: 9 phút qua B, D, E",
        "type": "graph",
        "items": [
         "A·0",
         "B·2",
         "C·5",
         "D·5",
         "E·6",
         "F·9"
        ],
        "hi": [
         0,
         1,
         3,
         4,
         5
        ],
        "caption": "Chốt E (6) nới lỏng E–F: 6 + 3 = 9, tốt hơn 11 qua D. Chốt F (9) và dừng. Truy vết cha F ← E ← D ← B ← A cho đường nhanh nhất 9 phút.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Nhà",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Chợ",
          "x": 200,
          "y": 60
         },
         {
          "id": "C",
          "name": "Công viên",
          "x": 200,
          "y": 280
         },
         {
          "id": "D",
          "name": "Trường học",
          "x": 360,
          "y": 60
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 360,
          "y": 280
         },
         {
          "id": "F",
          "name": "Sân bóng",
          "x": 515,
          "y": 170
         }
        ],
        "edges": [
         [
          "A",
          "B",
          2
         ],
         [
          "A",
          "C",
          5
         ],
         [
          "B",
          "D",
          3
         ],
         [
          "C",
          "E",
          2
         ],
         [
          "D",
          "E",
          1
         ],
         [
          "D",
          "F",
          6
         ],
         [
          "E",
          "F",
          3
         ]
        ],
        "done": [
         "A",
         "B",
         "C",
         "D",
         "E",
         "F"
        ],
        "path": [
         "A",
         "B",
         "D",
         "E",
         "F"
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc",
        "activeEdges": [
         [
          "E",
          "F"
         ]
        ]
       }
      ],
      "formula": "Nới lỏng cạnh (u, v) trọng số w: nếu dist[u] + w < dist[v] thì dist[v] ← dist[u] + w và cha[v] ← u. Mỗi vòng chốt đỉnh chưa chốt có dist nhỏ nhất. Bài mẫu: 6 lần chốt, 12 lần xét cạnh kề, 7 lần cập nhật khoảng cách.",
      "proof": "Bất biến: khi một đỉnh u được chốt, dist[u] là khoảng cách thật ngắn nhất từ A. Giả sử ngược lại còn đường khác rẻ hơn tới u; đường đó phải rời khỏi tập đỉnh đã chốt tại một đỉnh x chưa chốt nào đó, với chi phí tới x ít nhất dist[x] ≥ dist[u] (vì u được chọn nhỏ nhất trong các đỉnh chưa chốt). Phần đường còn lại từ x tới u có chi phí không âm nên tổng đường thay thế ít nhất dist[u] — không rẻ hơn. Lập luận gãy ngay khi có cạnh âm, vì phần còn lại có thể kéo tổng xuống dưới dist[u]. Áp vào bài mẫu, F được chốt với 9 và mọi đường khác tới F đều tốn ít nhất 9: đường qua C tốn 10, đường thẳng D–F tốn 11.",
      "table": {
       "head": [
        "Chốt đỉnh",
        "dist khi chốt",
        "Nới lỏng được gì",
        "Khoảng cách tạm còn lại"
       ],
       "rows": [
        [
         "A",
         0,
         "B ← 2, C ← 5",
         "B=2, C=5"
        ],
        [
         "B",
         2,
         "D ← 5",
         "C=5, D=5"
        ],
        [
         "C",
         5,
         "E ← 7",
         "D=5, E=7"
        ],
        [
         "D",
         5,
         "E ← 6 (tốt hơn 7), F ← 11",
         "E=6, F=11"
        ],
        [
         "E",
         6,
         "F ← 9 (tốt hơn 11)",
         "F=9"
        ],
        [
         "F",
         9,
         "đích đã chốt, dừng",
         "—"
        ]
       ]
      },
      "pseudo": "dist[A] ← 0; dist[mọi đỉnh khác] ← vô cực; đã_chốt ← rỗng\nLẶP:\n    u ← đỉnh chưa chốt có dist nhỏ nhất (hòa thì theo thứ tự chữ cái)\n    NẾU không còn đỉnh như vậy hoặc u là đích: DỪNG sau khi chốt u\n    chốt u\n    VỚI mỗi cạnh (u, v) trọng số w:\n        NẾU v chưa chốt và dist[u] + w < dist[v]:\n            dist[v] ← dist[u] + w; cha[v] ← u\nTRUY VẾT từ đích theo cha về A",
      "scratch": "// Danh sách [dist v] song song với danh sách đỉnh A, B, C, D, E, F\nkhi bấm cờ xanh\nđặt [dist v] thành [0, 999, 999, 999, 999, 999]  // nhập sẵn từng mục\nlặp lại (6) lần\n    // quét danh sách tìm đỉnh chưa chốt có dist nhỏ nhất, ghi vào [u v]\n    // đánh dấu u đã chốt trong danh sách [da_chot v]\n    // với mỗi cạnh (u, v, w) trong danh sách cạnh đã nhập:\n    // nếu dist[u] + w nhỏ hơn dist[v] thì cập nhật mục của v trong [dist v]\nnói (kết hợp [Tới F nhanh nhất: ] (mục (6) của [dist v])) trong (2) giây",
      "python": "ke = {\n    \"A\": [(\"B\", 2), (\"C\", 5)],\n    \"B\": [(\"A\", 2), (\"D\", 3)],\n    \"C\": [(\"A\", 5), (\"E\", 2)],\n    \"D\": [(\"B\", 3), (\"E\", 1), (\"F\", 6)],\n    \"E\": [(\"C\", 2), (\"D\", 1), (\"F\", 3)],\n    \"F\": [(\"D\", 6), (\"E\", 3)],\n}\n\ndist = {\"A\": 0}\ncha = {\"A\": None}\nda_chot = []\nso_lan_xet = 0\nso_lan_cap_nhat = 0\n\nwhile True:\n    ung_vien = [(dist[d], d) for d in dist if d not in da_chot]\n    if not ung_vien:\n        break\n    khoang_cach, u = min(ung_vien)\n    da_chot.append(u)\n    if u == \"F\":\n        break\n    for v, w in ke[u]:\n        so_lan_xet = so_lan_xet + 1\n        if v in da_chot:\n            continue\n        if v not in dist or dist[u] + w < dist[v]:\n            dist[v] = dist[u] + w\n            cha[v] = u\n            so_lan_cap_nhat = so_lan_cap_nhat + 1\n\nduong_di = []\ndinh = \"F\"\nwhile dinh is not None:\n    duong_di.append(dinh)\n    dinh = cha[dinh]\nduong_di.reverse()\n\nprint(\"Thứ tự chốt đỉnh:\", \", \".join(da_chot))\nprint(\"Khoảng cách từ A:\", \", \".join(d + \"=\" + str(dist[d]) for d in ke))\nprint(\"Đường nhanh nhất A → F:\", \" → \".join(duong_di), \"(\" + str(dist[\"F\"]) + \" phút)\")\nprint(\"Số lần xét cạnh kề:\", so_lan_xet, \"· Số lần cập nhật khoảng cách:\", so_lan_cap_nhat)",
      "variant": "Đoạn D–E sửa chữa nên đi mất 4 phút thay vì 1: đường A → B → D → E → F thành 2 + 3 + 4 + 3 = 12 phút, và đường nhanh nhất chuyển sang A → C → E → F với 10 phút. Chỉ cần D–E tăng lên 2 phút là hai đường hòa nhau ở 10 phút; từ 3 phút trở lên đường qua Công viên C thắng. Dijkstra tự phát hiện điều này qua các lần nới lỏng, không cần thử mọi đường."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Trong bài mẫu, sau khi chốt A và B, khoảng cách tạm của C và D đều bằng 5. Vì sao chốt đỉnh nào trước cũng không đổi kết quả cuối cùng?",
       "hint": "Cả hai đều đã đạt khoảng cách thật 5; thứ tự chốt giữa các đỉnh hòa nhau chỉ đổi thứ tự xét, không đổi khoảng cách tối ưu."
      },
      {
       "level": "Trung bình",
       "task": "Chạy lại Dijkstra trên bản đồ bài mẫu với đoạn D–E tốn 4 phút. Ghi thứ tự chốt, khoảng cách tới F và đường nhanh nhất.",
       "hint": "Thứ tự chốt vẫn A, B, C, D, E, F nhưng E chốt ở 7 qua C; đường nhanh nhất A → C → E → F tốn 10 phút."
      },
      {
       "level": "Nâng cao",
       "task": "Xây một đồ thị 3 đỉnh có một cạnh âm mà Dijkstra cho đáp án sai. Chỉ rõ đỉnh nào bị chốt quá sớm.",
       "hint": "Ví dụ A → B tốn 2, A → C tốn 3, C → B tốn −2 (có hướng): Dijkstra chốt B ở 2 trước khi thấy đường A → C → B chỉ tốn 1. Đỉnh B bị chốt quá sớm vì cạnh âm nằm phía sau."
      },
      {
       "level": "Chuyên sâu",
       "task": "Chứng minh bất biến chốt đỉnh của Dijkstra và giải thích vì sao dùng hàng đợi ưu tiên (heap) giúp chi phí từ O(V²) xuống khoảng O((V + E) log V).",
       "hint": "Chứng minh bằng đường thay thế rời tập đã chốt tại đỉnh chưa chốt đầu tiên, như phần chứng minh của bài mẫu. Heap lấy đỉnh dist nhỏ nhất trong O(log V) thay vì quét toàn bộ V đỉnh mỗi vòng."
      }
     ],
     "model": "dijkstra",
     "status": "sau",
     "slug": "duong-ngan-nhat-dijkstra"
    },
    {
     "code": "5.5",
     "title": "Dẫn đường A*",
     "grades": [
      5
     ],
     "goal": "Cộng thêm ước lượng khoảng cách còn lại tới đích vào chi phí đã đi để tìm đường tối ưu mà mở ít đỉnh hơn Dijkstra; hiểu điều kiện ước lượng không được phóng đại.",
     "scenario": "Người dẫn đường giỏi không chỉ nhớ đã đi bao xa, mà còn ước lượng còn bao xa nữa mới tới đích, rồi ưu tiên hướng trông hứa hẹn nhất. A* (đọc là a-sao) là Dijkstra cộng một chiếc la bàn: mỗi đỉnh được chấm điểm f = g + h, trong đó g là phút đã đi thật, h là phút ước lượng còn lại.",
     "predict": {
      "q": "Trên bản đồ bài mẫu của Dijkstra, thêm ước lượng h tới Sân bóng F: h(A)=7, h(B)=6, h(C)=4, h(D)=3, h(E)=2, h(F)=0. A* sẽ mở (chốt) bao nhiêu đỉnh trước khi tới F, so với 6 đỉnh của Dijkstra?",
      "options": [
       "Vẫn 6 đỉnh, la bàn không giúp gì",
       "5 đỉnh: Công viên C không cần mở",
       "3 đỉnh: đi thẳng A → B → F"
      ],
      "answer": 1,
      "explain": "Điểm f của C là g + h = 5 + 4 = 9, bằng f của F khi F được tìm thấy qua E (9 + 0). Hòa điểm thì ưu tiên đỉnh đã đi xa hơn (g lớn hơn) nên F được mở trước C và thuật toán dừng: chỉ mở A, B, D, E, F. Đường vẫn tối ưu 9 phút."
     },
     "misconception": {
      "wrong": "Ước lượng h càng lớn càng tốt vì càng thúc thuật toán lao về đích, và A* luôn cho đường tối ưu bất kể h.",
      "right": "h chỉ được phép ước lượng thấp hơn hoặc bằng khoảng cách thật còn lại (ước lượng chấp nhận được). Phóng đại h khiến A* bỏ qua đường tốt thật: nhân đôi h trong bài mẫu cho đường 10 phút thay vì 9 phút tối ưu."
     },
     "links": [
      "5.4",
      "5.6",
      "8.4"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "A* trên lưới với ước lượng Manhattan là kỹ thuật tìm đường nâng cao cho bài toán nhân vật di chuyển có đích trong đề Bảng A."
      },
      {
       "bang": "M1",
       "why": "Điều kiện h không phóng đại và chứng minh tối ưu của A* rèn tư duy chặn dưới: ước lượng là một cận dưới của đáp án thật."
      }
     ],
     "sample": {
      "problem": "Dùng lại bản đồ 6 địa điểm của nút 5.4 (A–B 2, A–C 5, B–D 3, C–E 2, D–E 1, D–F 6, E–F 3 phút) và thêm ước lượng phút còn lại tới Sân bóng F theo đường chim bay: h(A)=7, h(B)=6, h(C)=4, h(D)=3, h(E)=2, h(F)=0. Chạy A* từ A: mỗi vòng mở đỉnh chưa mở có f = g + h nhỏ nhất, hòa f thì ưu tiên g lớn hơn. Ghi thứ tự mở đỉnh, đường đi và so sánh với Dijkstra.",
      "input": "cạnh như nút 5.4; h = {A:7, B:6, C:4, D:3, E:2, F:0}; xuất phát A, đích F",
      "output": "Thứ tự mở đỉnh: A, B, D, E, F\nĐường nhanh nhất A → F: A → B → D → E → F (9 phút)\nSố đỉnh đã mở: 5 (Dijkstra mở 6)\nSố lần xét cạnh kề: 10 · Số lần cập nhật khoảng cách: 6",
      "frames": [
       {
        "label": "Hình A — La bàn h chỉ về Sân bóng F",
        "type": "graph",
        "items": [
         "A·h7",
         "B·h6",
         "C·h4",
         "D·h3",
         "E·h2",
         "F·h0"
        ],
        "hi": [
         0
        ],
        "caption": "Mỗi đỉnh mang ước lượng phút còn lại tới F. Mọi h đều không vượt quá khoảng cách thật còn lại (thật: A=9, B=7, C=5, D=4, E=3, F=0) nên ước lượng chấp nhận được.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Nhà",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Chợ",
          "x": 200,
          "y": 60
         },
         {
          "id": "C",
          "name": "Công viên",
          "x": 200,
          "y": 280
         },
         {
          "id": "D",
          "name": "Trường học",
          "x": 360,
          "y": 60
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 360,
          "y": 280
         },
         {
          "id": "F",
          "name": "Sân bóng",
          "x": 515,
          "y": 170
         }
        ],
        "edges": [
         [
          "A",
          "B",
          2
         ],
         [
          "A",
          "C",
          5
         ],
         [
          "B",
          "D",
          3
         ],
         [
          "C",
          "E",
          2
         ],
         [
          "D",
          "E",
          1
         ],
         [
          "D",
          "F",
          6
         ],
         [
          "E",
          "F",
          3
         ]
        ],
        "done": [],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc",
        "activeEdges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ]
        ]
       },
       {
        "label": "Hình B — Mở A rồi B: D hứa hẹn hơn C",
        "type": "graph",
        "items": [
         "A·g0",
         "B·g2",
         "C·f9",
         "D·f8",
         "E",
         "F"
        ],
        "hi": [
         3
        ],
        "caption": "Mở A (f = 0 + 7 = 7): B có f = 2 + 6 = 8, C có f = 5 + 4 = 9. Mở B: D nhận g = 5, f = 5 + 3 = 8, nhỏ hơn f của C nên D được mở trước C — Dijkstra thì mở C trước D vì chỉ nhìn g.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Nhà",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Chợ",
          "x": 200,
          "y": 60
         },
         {
          "id": "C",
          "name": "Công viên",
          "x": 200,
          "y": 280
         },
         {
          "id": "D",
          "name": "Trường học",
          "x": 360,
          "y": 60
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 360,
          "y": 280
         },
         {
          "id": "F",
          "name": "Sân bóng",
          "x": 515,
          "y": 170
         }
        ],
        "edges": [
         [
          "A",
          "B",
          2
         ],
         [
          "A",
          "C",
          5
         ],
         [
          "B",
          "D",
          3
         ],
         [
          "C",
          "E",
          2
         ],
         [
          "D",
          "E",
          1
         ],
         [
          "D",
          "F",
          6
         ],
         [
          "E",
          "F",
          3
         ]
        ],
        "done": [
         "A",
         "B"
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc",
        "activeEdges": [
         [
          "B",
          "D"
         ]
        ]
       },
       {
        "label": "Hình C — Mở D rồi E: F xuất hiện với f = 9",
        "type": "graph",
        "items": [
         "A·g0",
         "B·g2",
         "C·f9",
         "D·g5",
         "E·g6",
         "F·f9"
        ],
        "hi": [
         2,
         5
        ],
        "caption": "Mở D: E nhận g = 6 (f = 8), F nhận tạm g = 11 (f = 11). Mở E: F cải thiện thành g = 9, f = 9. Lúc này C và F cùng f = 9; hòa thì ưu tiên g lớn hơn nên F (g = 9) thắng C (g = 5).",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Nhà",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Chợ",
          "x": 200,
          "y": 60
         },
         {
          "id": "C",
          "name": "Công viên",
          "x": 200,
          "y": 280
         },
         {
          "id": "D",
          "name": "Trường học",
          "x": 360,
          "y": 60
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 360,
          "y": 280
         },
         {
          "id": "F",
          "name": "Sân bóng",
          "x": 515,
          "y": 170
         }
        ],
        "edges": [
         [
          "A",
          "B",
          2
         ],
         [
          "A",
          "C",
          5
         ],
         [
          "B",
          "D",
          3
         ],
         [
          "C",
          "E",
          2
         ],
         [
          "D",
          "E",
          1
         ],
         [
          "D",
          "F",
          6
         ],
         [
          "E",
          "F",
          3
         ]
        ],
        "done": [
         "A",
         "B",
         "D",
         "E"
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc",
        "activeEdges": [
         [
          "D",
          "E"
         ],
         [
          "D",
          "F"
         ],
         [
          "E",
          "F"
         ]
        ]
       },
       {
        "label": "Hình Z — Tới F mà không cần mở C",
        "type": "graph",
        "items": [
         "A·g0",
         "B·g2",
         "C·chưa mở",
         "D·g5",
         "E·g6",
         "F·g9"
        ],
        "hi": [
         0,
         1,
         3,
         4,
         5
        ],
        "caption": "Đường A → B → D → E → F tốn 9 phút, tối ưu như Dijkstra, nhưng chỉ mở 5 đỉnh thay vì 6: la bàn giúp bỏ qua Công viên C, hướng trông lệch đích. Bản đồ càng lớn, số đỉnh bỏ qua được càng nhiều.",
        "viewBox": "15 10 545 330",
        "nodes": [
         {
          "id": "A",
          "name": "Nhà",
          "x": 60,
          "y": 170
         },
         {
          "id": "B",
          "name": "Chợ",
          "x": 200,
          "y": 60
         },
         {
          "id": "C",
          "name": "Công viên",
          "x": 200,
          "y": 280
         },
         {
          "id": "D",
          "name": "Trường học",
          "x": 360,
          "y": 60
         },
         {
          "id": "E",
          "name": "Thư viện",
          "x": 360,
          "y": 280
         },
         {
          "id": "F",
          "name": "Sân bóng",
          "x": 515,
          "y": 170
         }
        ],
        "edges": [
         [
          "A",
          "B",
          2
         ],
         [
          "A",
          "C",
          5
         ],
         [
          "B",
          "D",
          3
         ],
         [
          "C",
          "E",
          2
         ],
         [
          "D",
          "E",
          1
         ],
         [
          "D",
          "F",
          6
         ],
         [
          "E",
          "F",
          3
         ]
        ],
        "done": [
         "A",
         "B",
         "D",
         "E",
         "F"
        ],
        "path": [
         "A",
         "B",
         "D",
         "E",
         "F"
        ],
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc"
       }
      ],
      "formula": "f(v) = g(v) + h(v): g là chi phí thật đã đi từ A tới v, h là ước lượng chi phí còn lại từ v tới đích. Điều kiện tối ưu: h(v) ≤ khoảng cách thật từ v tới đích với mọi v, và h(đích) = 0. Khi h = 0 ở mọi đỉnh, A* trở thành Dijkstra.",
      "proof": "Vì h không phóng đại, f(v) = g(v) + h(v) không bao giờ vượt quá chi phí của đường tối ưu đi qua v; nói cách khác f là cận dưới của mọi đường hoàn chỉnh qua v. Khi đích F được mở, f(F) = g(F) + 0 là chi phí thật của đường đã tìm, và mọi đỉnh chưa mở đều có f ít nhất bằng f(F) (F được chọn nhỏ nhất, hòa thì g lớn hơn), nên không đường nào qua các đỉnh đó rẻ hơn g(F). Vậy đường của A* tối ưu. Nếu h phóng đại, f không còn là cận dưới và lập luận sụp đổ: nhân đôi h trong bài mẫu, A* mở A, C, E, F và trả đường 10 phút, bỏ mất đường 9 phút qua B và D.",
      "table": {
       "head": [
        "Mở đỉnh",
        "g",
        "h",
        "f = g + h",
        "Cập nhật sau khi mở"
       ],
       "rows": [
        [
         "A",
         0,
         7,
         7,
         "B: g=2, f=8 · C: g=5, f=9"
        ],
        [
         "B",
         2,
         6,
         8,
         "D: g=5, f=8"
        ],
        [
         "D",
         5,
         3,
         8,
         "E: g=6, f=8 · F: g=11, f=11"
        ],
        [
         "E",
         6,
         2,
         8,
         "F: g=9, f=9 (tốt hơn 11)"
        ],
        [
         "F",
         9,
         0,
         9,
         "đích: dừng. C (f=9, g=5) không cần mở"
        ]
       ]
      },
      "pseudo": "g[A] ← 0; đã_mở ← rỗng\nLẶP:\n    u ← đỉnh chưa mở có f = g + h nhỏ nhất (hòa f thì g lớn hơn)\n    mở u; NẾU u là đích: DỪNG\n    VỚI mỗi cạnh (u, v) trọng số w:\n        NẾU v chưa mở và g[u] + w < g[v]:\n            g[v] ← g[u] + w; cha[v] ← u\nTRUY VẾT từ đích theo cha về A",
      "scratch": "// Như Dijkstra nhưng thứ tự mở đỉnh theo f = g + h thay vì chỉ g\nkhi bấm cờ xanh\nđặt [g v] thành [0, 999, 999, 999, 999, 999]  // nhập sẵn từng mục\nđặt [h v] thành [7, 6, 4, 3, 2, 0]            // la bàn nhập sẵn\nlặp lại cho đến khi <mục (6) của [da_mo v] = [1]>\n    // quét tìm đỉnh chưa mở có (g + h) nhỏ nhất, hòa thì g lớn hơn\n    // đánh dấu đỉnh đó đã mở, nới lỏng các cạnh kề như Dijkstra\nnói (kết hợp [Tới F nhanh nhất: ] (mục (6) của [g v])) trong (2) giây",
      "python": "ke = {\n    \"A\": [(\"B\", 2), (\"C\", 5)],\n    \"B\": [(\"A\", 2), (\"D\", 3)],\n    \"C\": [(\"A\", 5), (\"E\", 2)],\n    \"D\": [(\"B\", 3), (\"E\", 1), (\"F\", 6)],\n    \"E\": [(\"C\", 2), (\"D\", 1), (\"F\", 3)],\n    \"F\": [(\"D\", 6), (\"E\", 3)],\n}\nh = {\"A\": 7, \"B\": 6, \"C\": 4, \"D\": 3, \"E\": 2, \"F\": 0}\n\ng = {\"A\": 0}\ncha = {\"A\": None}\nda_mo = []\nso_lan_xet = 0\nso_lan_cap_nhat = 0\n\nwhile True:\n    ung_vien = [(g[d] + h[d], -g[d], d) for d in g if d not in da_mo]\n    if not ung_vien:\n        break\n    f, am_g, u = min(ung_vien)\n    da_mo.append(u)\n    if u == \"F\":\n        break\n    for v, w in ke[u]:\n        so_lan_xet = so_lan_xet + 1\n        if v in da_mo:\n            continue\n        if v not in g or g[u] + w < g[v]:\n            g[v] = g[u] + w\n            cha[v] = u\n            so_lan_cap_nhat = so_lan_cap_nhat + 1\n\nduong_di = []\ndinh = \"F\"\nwhile dinh is not None:\n    duong_di.append(dinh)\n    dinh = cha[dinh]\nduong_di.reverse()\n\nprint(\"Thứ tự mở đỉnh:\", \", \".join(da_mo))\nprint(\"Đường nhanh nhất A → F:\", \" → \".join(duong_di), \"(\" + str(g[\"F\"]) + \" phút)\")\nprint(\"Số đỉnh đã mở:\", len(da_mo), \"(Dijkstra mở 6)\")\nprint(\"Số lần xét cạnh kề:\", so_lan_xet, \"· Số lần cập nhật khoảng cách:\", so_lan_cap_nhat)",
      "variant": "Tắt la bàn (h = 0 mọi đỉnh): A* mở cả 6 đỉnh đúng như Dijkstra. Nhân đôi la bàn (h gấp đôi): A* chỉ mở 4 đỉnh A, C, E, F nhưng trả đường A → C → E → F tốn 10 phút — nhanh hơn mà sai đáp án tối ưu, vì h(B) = 12 đã phóng đại quá khoảng cách thật 7. La bàn tốt là la bàn không bao giờ hứa quá sự thật."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Trong bài mẫu, tính f của B, C, D tại thời điểm vừa mở xong A và B. Đỉnh nào được mở tiếp theo, vì sao?",
       "hint": "f(B) = 2 + 6 = 8, f(C) = 5 + 4 = 9, f(D) = 5 + 3 = 8. Sau A, mở B; sau B, D có f = 8 nhỏ hơn C nên mở D."
      },
      {
       "level": "Trung bình",
       "task": "Chạy A* trên bản đồ bài mẫu với h = 0 ở mọi đỉnh. Thứ tự mở đỉnh và số đỉnh đã mở thay đổi thế nào so với bài mẫu?",
       "hint": "Thành Dijkstra: mở A, B, C, D, E, F — đủ 6 đỉnh, đường vẫn 9 phút nhưng phải mở cả C."
      },
      {
       "level": "Nâng cao",
       "task": "Nhân đôi mọi h trong bài mẫu rồi chạy tay A*. Đường tìm được tốn mấy phút? Chỉ ra đỉnh mà h đã phóng đại quá khoảng cách thật.",
       "hint": "A* mở A, C, E, F và trả đường 10 phút qua C. h(B) = 12 trong khi khoảng cách thật B → F chỉ 7 phút, nên hướng qua B bị phạt oan."
      },
      {
       "level": "Chuyên sâu",
       "task": "Trên lưới ô vuông chỉ đi 4 hướng, mỗi bước tốn 1, chứng minh ước lượng Manhattan h = |x − x_đích| + |y − y_đích| không bao giờ phóng đại. Vì sao ước lượng này tốt hơn h = 0?",
       "hint": "Mỗi bước đi đổi h tối đa 1, mà cần đưa h về 0 nên cần ít nhất h bước: h là cận dưới. h càng gần khoảng cách thật, A* càng ít mở đỉnh lệch hướng; h = 0 là cận dưới yếu nhất, tức Dijkstra."
      }
     ],
     "model": "aStar",
     "status": "sau",
     "slug": "dan-duong-a-star"
    },
    {
     "code": "5.6",
     "title": "Mê cung thoát hiểm",
     "grades": [
      3,
      4,
      5
     ],
     "goal": "Biến mê cung thành đồ thị (ô trống là đỉnh, ô kề nhau là cạnh) và dùng sóng BFS để tìm đường thoát ngắn nhất, kể cả khi mê cung có ngõ cụt và đường vòng.",
     "scenario": "Mê cung trông như trò chơi, nhưng với máy tính nó là một đồ thị trá hình: mỗi ô trống là một đỉnh, hai ô trống kề nhau nối bằng một cạnh. Thả sóng BFS từ ô xuất phát, sóng chạm ô đích ở lớp nào thì đường thoát ngắn nhất dài đúng lớp đó — không cần thử mò từng ngõ cụt.",
     "predict": {
      "q": "Mê cung 7 cột × 5 hàng trong bài mẫu: ô xuất phát S ở góc trên-trái, ô đích G ở góc dưới-phải. Đường thoát ngắn nhất dài bao nhiêu bước?",
      "options": [
       "8 bước",
       "10 bước",
       "12 bước"
      ],
      "answer": 1,
      "explain": "Chỉ riêng việc đi từ cột 0 tới cột 6 cần 6 bước sang phải và từ hàng 0 xuống hàng 4 cần 4 bước xuống: ít nhất 10 bước. Sóng BFS tìm được đường đúng 10 bước nên đó là tối ưu — không đường nào ngắn hơn giới hạn dưới này."
     },
     "misconception": {
      "wrong": "Cứ bám theo một bức tường (quy tắc bàn tay phải) là luôn thoát mê cung bằng đường ngắn nhất.",
      "right": "Bám tường có thể thoát được một số mê cung nhưng đường đi thường vòng vèo qua nhiều ngõ cụt và có mê cung khiến nó quay vòng mãi. Sóng BFS xét mọi khả năng theo lớp khoảng cách nên luôn tìm đường ngắn nhất nếu có đường, và kết luận chắc chắn không có đường nếu sóng phủ hết mà không chạm đích."
     },
     "links": [
      "5.2",
      "5.3",
      "4.5"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "BFS trên lưới mê cung là dạng bài kinh điển nhất của Bảng A: đọc lưới, hàng đợi tọa độ, mảng khoảng cách và truy vết đường đi."
      },
      {
       "bang": "M1",
       "why": "Giới hạn dưới Manhattan và lập luận lớp sóng rèn chứng minh tối ưu: đường tìm được bằng giới hạn dưới thì không cần chứng minh thêm."
      },
      {
       "bang": "D1",
       "why": "Trò chơi mê cung Scratch: nhân vật tự tìm đường bằng sóng lan tô màu từng lớp ô, thay vì người chơi điều khiển mò."
      }
     ],
     "sample": {
      "problem": "Mê cung 7 cột × 5 hàng dưới đây: S là ô xuất phát (hàng 0, cột 0), G là ô đích (hàng 4, cột 6), # là tường, dấu chấm là ô trống. Chỉ đi 4 hướng phải, xuống, trái, lên (xét theo đúng thứ tự này), mỗi bước sang ô kề tốn 1. Dùng BFS tìm đường thoát ngắn nhất và số bước của nó.",
      "input": "S.###..\n#.#...#\n#...#.#\n###...#\n#####.G",
      "output": "Đường thoát ngắn nhất: (0,0) → (0,1) → (1,1) → (2,1) → (2,2) → (2,3) → (3,3) → (3,4) → (3,5) → (4,5) → (4,6)\nSố bước: 10\nSố ô đã lấy ra khỏi hàng đợi: 13 · Số ô đã phát hiện: 16",
      "frames": [
       {
        "label": "Hình A — Mê cung 7×5, xuất phát ở góc trên-trái",
        "type": "maze",
        "items": [
         "S.###..",
         "#.#...#",
         "#...#.#",
         "###...#",
         "#####.G"
        ],
        "hi": [],
        "caption": "17 ô trống (kể cả S và G), 18 ô tường. Mỗi ô trống là một đỉnh; cạnh nối hai ô trống kề nhau theo 4 hướng. Sóng bắt đầu tại S với khoảng cách 0.",
        "grid": [
         "S.###..",
         "#.#...#",
         "#...#.#",
         "###...#",
         "#####.G"
        ],
        "start": [
         0,
         0
        ],
        "goal": [
         4,
         6
        ],
        "visited": [
         [
          0,
          0,
          0
         ]
        ]
       },
       {
        "label": "Hình B — Sóng lan tới lớp 3",
        "type": "maze",
        "items": [
         "S.###..",
         "#.#...#",
         "#...#.#",
         "###...#",
         "#####.G"
        ],
        "hi": [],
        "caption": "Lớp 1: (0,1). Lớp 2: (1,1). Lớp 3: (2,1). Hành lang hẹp ở phía trái buộc sóng đi theo một đường duy nhất lúc đầu; tường chặn mọi lối tắt.",
        "grid": [
         "S.###..",
         "#.#...#",
         "#...#.#",
         "###...#",
         "#####.G"
        ],
        "start": [
         0,
         0
        ],
        "goal": [
         4,
         6
        ],
        "visited": [
         [
          0,
          0,
          0
         ],
         [
          0,
          1,
          1
         ],
         [
          1,
          1,
          2
         ],
         [
          2,
          1,
          3
         ]
        ]
       },
       {
        "label": "Hình C — Sóng tới lớp 6, rẽ hai nhánh",
        "type": "maze",
        "items": [
         "S.###..",
         "#.#...#",
         "#...#.#",
         "###...#",
         "#####.G"
        ],
        "hi": [],
        "caption": "Lớp 4: (2,2), lớp 5: (2,3), lớp 6 gồm (3,3) đi xuống và (1,3) đi lên. Nhánh lên là đường vòng dài hơn; sóng vẫn lan cả hai vì chưa biết nhánh nào tới đích trước — nhưng lớp khoảng cách bảo đảm nhánh nào chạm đích trước cũng là ngắn nhất.",
        "grid": [
         "S.###..",
         "#.#...#",
         "#...#.#",
         "###...#",
         "#####.G"
        ],
        "start": [
         0,
         0
        ],
        "goal": [
         4,
         6
        ],
        "visited": [
         [
          0,
          0,
          0
         ],
         [
          0,
          1,
          1
         ],
         [
          1,
          1,
          2
         ],
         [
          2,
          1,
          3
         ],
         [
          2,
          2,
          4
         ],
         [
          2,
          3,
          5
         ],
         [
          3,
          3,
          6
         ],
         [
          1,
          3,
          6
         ]
        ]
       },
       {
        "label": "Hình Z — Sóng chạm đích ở lớp 10",
        "type": "maze",
        "items": [
         "S.###..",
         "#.#...#",
         "#...#.#",
         "###...#",
         "#####.G"
        ],
        "hi": [],
        "caption": "Lớp 7: (3,4), (1,4). Lớp 8: (3,5), (1,5). Lớp 9: (4,5), (2,5), (0,5). Từ (4,5) sóng chạm G (4,6) ở lớp 10 và dừng ngay: 13 ô đã lấy ra khỏi hàng đợi, 16 ô đã phát hiện. Truy vết cha cho đường thoát 10 bước, bằng đúng giới hạn dưới Manhattan 6 + 4.",
        "grid": [
         "S.###..",
         "#.#...#",
         "#...#.#",
         "###...#",
         "#####.G"
        ],
        "start": [
         0,
         0
        ],
        "goal": [
         4,
         6
        ],
        "visited": [
         [
          0,
          0,
          0
         ],
         [
          0,
          1,
          1
         ],
         [
          1,
          1,
          2
         ],
         [
          2,
          1,
          3
         ],
         [
          2,
          2,
          4
         ],
         [
          2,
          3,
          5
         ],
         [
          3,
          3,
          6
         ],
         [
          1,
          3,
          6
         ],
         [
          3,
          4,
          7
         ],
         [
          1,
          4,
          7
         ],
         [
          3,
          5,
          8
         ],
         [
          1,
          5,
          8
         ],
         [
          4,
          5,
          9
         ],
         [
          2,
          5,
          9
         ],
         [
          0,
          5,
          9
         ],
         [
          4,
          6,
          10
         ]
        ],
        "path": [
         [
          0,
          0
         ],
         [
          0,
          1
         ],
         [
          1,
          1
         ],
         [
          2,
          1
         ],
         [
          2,
          2
         ],
         [
          2,
          3
         ],
         [
          3,
          3
         ],
         [
          3,
          4
         ],
         [
          3,
          5
         ],
         [
          4,
          5
         ],
         [
          4,
          6
         ]
        ]
       }
      ],
      "formula": "Mỗi ô trống là một đỉnh, hai ô kề nhau là một cạnh tốn 1 bước, nên đường thoát ngắn nhất là khoảng cách BFS từ S tới G. Giới hạn dưới Manhattan: |hàng_G − hàng_S| + |cột_G − cột_S| = 4 + 6 = 10 bước; sóng chạm đích đúng ở lớp 10 nên đường tìm được là tối ưu.",
      "proof": "BFS lan theo lớp khoảng cách tăng dần (nút 5.2): mọi ô ở lớp k bị chạm trước mọi ô ở lớp k + 1, nên lần đầu sóng chạm G cũng là qua đường ít bước nhất. Độc lập với BFS, mọi đường đi từ (0,0) tới (4,6) cần ít nhất 6 bước sang phải ròng và 4 bước xuống ròng, tức ít nhất 10 bước; đường BFS tìm được dài đúng 10 bước nên không thể cải thiện. Nếu sóng phủ hết mọi ô trống mà không chạm G thì G nằm ở vùng tách biệt bởi tường và chắc chắn không có đường thoát.",
      "table": {
       "head": [
        "Lớp sóng",
        "Ô bị chạm ở lớp này",
        "Ghi chú"
       ],
       "rows": [
        [
         0,
         "(0,0) S",
         "xuất phát"
        ],
        [
         1,
         "(0,1)",
         ""
        ],
        [
         2,
         "(1,1)",
         ""
        ],
        [
         3,
         "(2,1)",
         ""
        ],
        [
         4,
         "(2,2)",
         ""
        ],
        [
         5,
         "(2,3)",
         "ngã rẽ lên/xuống"
        ],
        [
         6,
         "(3,3), (1,3)",
         "hai nhánh"
        ],
        [
         7,
         "(3,4), (1,4)",
         ""
        ],
        [
         8,
         "(3,5), (1,5)",
         ""
        ],
        [
         9,
         "(4,5), (2,5), (0,5)",
         "nhánh trên là đường vòng"
        ],
        [
         10,
         "(4,6) G",
         "chạm đích, dừng sóng"
        ]
       ]
      },
      "pseudo": "hàng_đợi ← [(0,0)]; dist[(0,0)] ← 0; cha[(0,0)] ← trống\nTRONG KHI hàng_đợi không rỗng:\n    (r, c) ← lấy ô đầu hàng_đợi ra\n    VỚI mỗi hướng trong [phải, xuống, trái, lên]:\n        ô kề (nr, nc) theo hướng đó\n        NẾU ô kề trong mê cung, không phải tường, chưa có dist:\n            dist[(nr,nc)] ← dist[(r,c)] + 1; cha[(nr,nc)] ← (r,c)\n            thêm (nr,nc) vào cuối hàng_đợi\n            NẾU ô kề là G: DỪNG, truy vết cha về S",
      "scratch": "// Lưới mê cung lưu trong danh sách [me_cung v], mỗi mục là một hàng chữ\nkhi bấm cờ xanh\nxóa tất cả khỏi [hang_doi v]\nthêm [0,0] vào [hang_doi v]\n// danh sách [dist v] ghi khoảng cách từng ô, ô chưa thăm ghi -1\nlặp lại cho đến khi <[hang_doi v] chứa [4,6]>\n    đặt [o v] thành (mục (1) của [hang_doi v])\n    xóa (1) khỏi [hang_doi v]\n    // xét 4 ô kề của ô hiện tại theo thứ tự phải, xuống, trái, lên:\n    // ô kề không phải tường và chưa có dist thì ghi dist + 1,\n    // ghi ô cha và thêm vào cuối [hang_doi v]\nnói [Đã tìm thấy đường thoát!] trong (2) giây",
      "python": "me_cung = [\n    \"S.###..\",\n    \"#.#...#\",\n    \"#...#.#\",\n    \"###...#\",\n    \"#####.G\",\n]\nso_hang = len(me_cung)\nso_cot = len(me_cung[0])\nbat_dau = (0, 0)\ndich = (4, 6)\nhuong = [(0, 1), (1, 0), (0, -1), (-1, 0)]  # phải, xuống, trái, lên\n\nhang_doi = [bat_dau]\ndist = {bat_dau: 0}\ncha = {bat_dau: None}\nso_o_da_lay_ra = 0\ntim_thay = False\n\nwhile hang_doi and not tim_thay:\n    r, c = hang_doi.pop(0)\n    so_o_da_lay_ra = so_o_da_lay_ra + 1\n    for dr, dc in huong:\n        nr, nc = r + dr, c + dc\n        if 0 <= nr < so_hang and 0 <= nc < so_cot:\n            if me_cung[nr][nc] != \"#\" and (nr, nc) not in dist:\n                dist[(nr, nc)] = dist[(r, c)] + 1\n                cha[(nr, nc)] = (r, c)\n                hang_doi.append((nr, nc))\n                if (nr, nc) == dich:\n                    tim_thay = True\n                    break\n\nduong_di = []\no = dich\nwhile o is not None:\n    duong_di.append(o)\n    o = cha[o]\nduong_di.reverse()\n\nprint(\"Đường thoát ngắn nhất:\", \" → \".join(\"({},{})\".format(o[0], o[1]) for o in duong_di))\nprint(\"Số bước:\", dist[dich])\nprint(\"Số ô đã lấy ra khỏi hàng đợi:\", so_o_da_lay_ra, \"· Số ô đã phát hiện:\", len(dist))",
      "variant": "Bịt ô (3,4) thành tường: nhánh dưới bị cắt, sóng buộc đi đường vòng phía trên (2,3) → (1,3) → (1,4) → (1,5) → (2,5) → (3,5) → (4,5) → G và đường thoát dài thành 12 bước. Bịt tiếp ô (2,3) thì sóng không bao giờ qua được nửa phải của mê cung: BFS phủ hết vùng tới được rồi kết luận chắc chắn không có đường thoát, thay vì đi mò mãi."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Trên mê cung bài mẫu, ghi khoảng cách sóng (số bước từ S) của các ô (0,1), (2,1), (2,3) và (3,5).",
       "hint": "Đọc bảng lớp sóng: (0,1) lớp 1, (2,1) lớp 3, (2,3) lớp 5, (3,5) lớp 8."
      },
      {
       "level": "Trung bình",
       "task": "Bịt ô (3,4) thành tường rồi chạy lại BFS bằng tay hoặc bằng chương trình bài mẫu đã sửa. Đường thoát ngắn nhất nay dài bao nhiêu bước, đi qua những ô nào ở nửa phải?",
       "hint": "12 bước; nửa phải đi vòng phía trên: (2,3) → (1,3) → (1,4) → (1,5) → (2,5) → (3,5) → (4,5) → (4,6)."
      },
      {
       "level": "Nâng cao",
       "task": "So sánh BFS và DFS trên mê cung bài mẫu: DFS đi sâu xét hướng theo thứ tự phải, lên, xuống, trái sẽ chạm G qua đường dài bao nhiêu bước, quay lui mấy lần? Vì sao BFS vẫn là lựa chọn đúng khi cần đường ngắn nhất?",
       "hint": "DFS chui vào nhánh vòng phía trên (1,3) → (1,4) → (1,5), ghé ngõ cụt (0,5) → (0,6), quay lui 2 lần rồi mới xuống (2,5) → (3,5) → (4,5) → G: đường trong ngăn xếp dài 12 bước. BFS lan theo lớp nên lần đầu chạm G là tối ưu 10 bước; DFS chỉ bảo đảm tìm thấy đường nếu có."
      },
      {
       "level": "Chuyên sâu",
       "task": "Thiết kế một mê cung 7×5 mà đường thoát ngắn nhất dài hơn giới hạn dưới Manhattan ít nhất 6 bước, và chứng minh con số đó bằng bảng lớp sóng BFS.",
       "hint": "Dựng tường buộc sóng đi vòng xuống rồi quay lên: mỗi lần đi ngược hướng đích cộng 2 bước so với giới hạn dưới. Bảng lớp sóng là chứng minh vì mọi ô được ghi đúng lớp khoảng cách đầu tiên bị chạm."
      }
     ],
     "model": "mazeEscape",
     "status": "sau",
     "slug": "me-cung-thoat-hiem"
    },
    {
     "code": "5.7",
     "title": "Cây khung nhỏ nhất — nối mọi điểm ít dây nhất (Kruskal)",
     "grades": [
      5
     ],
     "goal": "Hiểu cây khung nhỏ nhất: nối mọi điểm thành một mạng liên thông, không tạo vòng, với tổng độ dài nhỏ nhất. Dùng thuật toán Kruskal: xét các cạnh từ ngắn tới dài, chỉ lấy cạnh nối hai nhóm đang tách rời.",
     "scenario": "Trường muốn kéo dây mạng nối 6 điểm: Phòng Tin học, Thư viện, Sân trường, Căng tin, Nhà thi đấu và Cổng trường. Không cần nối mọi cặp điểm với nhau — chỉ cần từ điểm nào cũng đi được tới mọi điểm còn lại, mà tổng số mét dây càng ít càng tốt. Mỗi mét dây thừa là tiền thừa, nhưng thiếu một đoạn là có điểm bị cô lập.",
     "predict": {
      "q": "Muốn nối 6 điểm thành một mạng liên thông mà không tạo vòng thừa, cần đúng bao nhiêu đoạn dây?",
      "options": [
       "5 đoạn dây",
       "6 đoạn dây",
       "10 đoạn dây"
      ],
      "answer": 0,
      "explain": "Một cây có n điểm thì có đúng n − 1 cạnh: 6 − 1 = 5 đoạn. Ít hơn 5 đoạn thì chắc chắn còn điểm bị tách rời; nhiều hơn 5 đoạn mà vẫn liên thông thì chắc chắn có vòng, và bỏ một cạnh trong vòng vẫn liên thông mà lại rẻ hơn."
     },
     "misconception": {
      "wrong": "Cứ lấy 5 đoạn dây ngắn nhất trong danh sách là được mạng rẻ nhất.",
      "right": "5 đoạn ngắn nhất trong bài mẫu dài 2, 3, 4, 5, 6 m (tổng 20 m) nhưng đoạn 6 m B–D khép vòng B–C–D–B, còn Cổng trường F vẫn bị cô lập. Kruskal lấy cạnh ngắn trước nhưng bỏ qua cạnh nào tạo vòng, nên phải lấy đoạn E–F dài 8 m để nối F vào mạng: tổng đúng là 22 m."
     },
     "links": [
      "5.1",
      "5.4",
      "6.1"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A gặp Kruskal khi bài toán hỏi nối mọi điểm với chi phí nhỏ nhất: sắp xếp cạnh tăng dần và kiểm tra hai đầu có cùng một nhóm hay không (hợp nhất tập rời rạc)."
      },
      {
       "bang": "M1",
       "why": "Đếm cạnh của cây (n − 1), nhận diện vòng và cộng tổng độ dài là phần toán tổ hợp – đồ thị vừa sức M1."
      },
      {
       "bang": "D1",
       "why": "Trò chơi Scratch kéo dây nối các tòa nhà trong trường: mỗi lần người chơi chọn một đoạn, chương trình kiểm tra có tạo vòng không và cộng tổng số mét dây."
      }
     ],
     "sample": {
      "problem": "Có 6 điểm A (Phòng Tin học), B (Thư viện), C (Sân trường), D (Căng tin), E (Nhà thi đấu), F (Cổng trường) và 10 đoạn dây có thể kéo, độ dài tính bằng mét. Hãy chọn các đoạn dây sao cho cả 6 điểm liên thông với nhau, không có vòng, và tổng độ dài nhỏ nhất. Dùng thuật toán Kruskal: xét các đoạn từ ngắn tới dài, lấy đoạn nếu hai đầu đang thuộc hai nhóm tách rời, bỏ qua nếu hai đầu đã cùng một nhóm.",
      "input": "A-B: 3, A-C: 7, A-F: 12, B-C: 2, B-D: 6, C-D: 4, C-E: 9, D-E: 5, D-F: 10, E-F: 8 (mét)",
      "output": "Cạnh đã chọn: B-C (2 m), A-B (3 m), C-D (4 m), D-E (5 m), E-F (8 m)\nTổng dây: 22 m\nĐã xét: 7 cạnh · Bỏ qua: 2 cạnh",
      "frames": [
       {
        "label": "Hình A — Sáu điểm, mười đoạn dây có thể kéo",
        "type": "graph",
        "items": [
         "A Phòng Tin",
         "B Thư viện",
         "C Sân",
         "D Căng tin",
         "E Nhà thi đấu",
         "F Cổng"
        ],
        "hi": [],
        "caption": "Ban đầu mỗi điểm là một nhóm riêng: 6 nhóm. Kruskal sắp xếp 10 đoạn theo độ dài tăng dần: 2, 3, 4, 5, 6, 7, 8, 9, 10, 12 m rồi xét lần lượt.",
        "nodes": [
         {
          "id": "A",
          "name": "Phòng Tin học",
          "x": 70,
          "y": 170
         },
         {
          "id": "B",
          "name": "Thư viện",
          "x": 205,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 205,
          "y": 275
         },
         {
          "id": "D",
          "name": "Căng tin",
          "x": 360,
          "y": 65
         },
         {
          "id": "E",
          "name": "Nhà thi đấu",
          "x": 360,
          "y": 275
         },
         {
          "id": "F",
          "name": "Cổng trường",
          "x": 505,
          "y": 170
         }
        ],
        "edges": [
         [
          "A",
          "B",
          3
         ],
         [
          "A",
          "C",
          7
         ],
         [
          "A",
          "F",
          12
         ],
         [
          "B",
          "C",
          2
         ],
         [
          "B",
          "D",
          6
         ],
         [
          "C",
          "D",
          4
         ],
         [
          "C",
          "E",
          9
         ],
         [
          "D",
          "E",
          5
         ],
         [
          "D",
          "F",
          10
         ],
         [
          "E",
          "F",
          8
         ]
        ],
        "viewBox": "15 10 545 330",
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc"
       },
       {
        "label": "Hình B — Lấy ba đoạn ngắn nhất: 2, 3, 4 m",
        "type": "graph",
        "items": [
         "A Phòng Tin",
         "B Thư viện",
         "C Sân",
         "D Căng tin",
         "E Nhà thi đấu",
         "F Cổng"
        ],
        "hi": [
         0,
         1,
         2,
         3
        ],
        "caption": "B–C (2 m) nối {B, C}; A–B (3 m) nối A vào thành {A, B, C}; C–D (4 m) nối D vào thành {A, B, C, D}. Ba đoạn đã lấy, còn 3 nhóm: {A, B, C, D}, {E}, {F}.",
        "nodes": [
         {
          "id": "A",
          "name": "Phòng Tin học",
          "x": 70,
          "y": 170
         },
         {
          "id": "B",
          "name": "Thư viện",
          "x": 205,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 205,
          "y": 275
         },
         {
          "id": "D",
          "name": "Căng tin",
          "x": 360,
          "y": 65
         },
         {
          "id": "E",
          "name": "Nhà thi đấu",
          "x": 360,
          "y": 275
         },
         {
          "id": "F",
          "name": "Cổng trường",
          "x": 505,
          "y": 170
         }
        ],
        "edges": [
         [
          "A",
          "B",
          3
         ],
         [
          "A",
          "C",
          7
         ],
         [
          "A",
          "F",
          12
         ],
         [
          "B",
          "C",
          2
         ],
         [
          "B",
          "D",
          6
         ],
         [
          "C",
          "D",
          4
         ],
         [
          "C",
          "E",
          9
         ],
         [
          "D",
          "E",
          5
         ],
         [
          "D",
          "F",
          10
         ],
         [
          "E",
          "F",
          8
         ]
        ],
        "viewBox": "15 10 545 330",
        "path": null,
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc",
        "selectedEdges": [
         [
          "B",
          "C"
         ],
         [
          "A",
          "B"
         ],
         [
          "C",
          "D"
         ]
        ]
       },
       {
        "label": "Hình C — Lấy D–E (5 m), bỏ qua B–D (6 m) và A–C (7 m)",
        "type": "graph",
        "items": [
         "A Phòng Tin",
         "B Thư viện",
         "C Sân",
         "D Căng tin",
         "E Nhà thi đấu",
         "F Cổng"
        ],
        "hi": [
         0,
         1,
         2,
         3,
         4
        ],
        "caption": "D–E (5 m) nối E vào nhóm chính thành {A, B, C, D, E}. B–D (6 m) có hai đầu cùng nhóm nên tạo vòng B–C–D–B: bỏ qua. A–C (7 m) cũng hai đầu cùng nhóm: bỏ qua. Chỉ còn F đứng riêng.",
        "nodes": [
         {
          "id": "A",
          "name": "Phòng Tin học",
          "x": 70,
          "y": 170
         },
         {
          "id": "B",
          "name": "Thư viện",
          "x": 205,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 205,
          "y": 275
         },
         {
          "id": "D",
          "name": "Căng tin",
          "x": 360,
          "y": 65
         },
         {
          "id": "E",
          "name": "Nhà thi đấu",
          "x": 360,
          "y": 275
         },
         {
          "id": "F",
          "name": "Cổng trường",
          "x": 505,
          "y": 170
         }
        ],
        "edges": [
         [
          "A",
          "B",
          3
         ],
         [
          "A",
          "C",
          7
         ],
         [
          "A",
          "F",
          12
         ],
         [
          "B",
          "C",
          2
         ],
         [
          "B",
          "D",
          6
         ],
         [
          "C",
          "D",
          4
         ],
         [
          "C",
          "E",
          9
         ],
         [
          "D",
          "E",
          5
         ],
         [
          "D",
          "F",
          10
         ],
         [
          "E",
          "F",
          8
         ]
        ],
        "viewBox": "15 10 545 330",
        "path": null,
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc",
        "selectedEdges": [
         [
          "B",
          "C"
         ],
         [
          "A",
          "B"
         ],
         [
          "C",
          "D"
         ],
         [
          "D",
          "E"
         ]
        ],
        "rejectedEdges": [
         [
          "B",
          "D"
         ],
         [
          "A",
          "C"
         ]
        ]
       },
       {
        "label": "Hình Z — Lấy E–F (8 m): đủ 5 đoạn, dừng lại",
        "type": "graph",
        "items": [
         "A Phòng Tin",
         "B Thư viện",
         "C Sân",
         "D Căng tin",
         "E Nhà thi đấu",
         "F Cổng"
        ],
        "hi": [
         0,
         1,
         2,
         3,
         4,
         5
        ],
        "caption": "E–F (8 m) nối điểm cuối cùng F vào mạng. Đã đủ 5 = 6 − 1 đoạn nên dừng, không cần xét C–E (9 m), D–F (10 m), A–F (12 m). Tổng dây 2 + 3 + 4 + 5 + 8 = 22 m.",
        "nodes": [
         {
          "id": "A",
          "name": "Phòng Tin học",
          "x": 70,
          "y": 170
         },
         {
          "id": "B",
          "name": "Thư viện",
          "x": 205,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân trường",
          "x": 205,
          "y": 275
         },
         {
          "id": "D",
          "name": "Căng tin",
          "x": 360,
          "y": 65
         },
         {
          "id": "E",
          "name": "Nhà thi đấu",
          "x": 360,
          "y": 275
         },
         {
          "id": "F",
          "name": "Cổng trường",
          "x": 505,
          "y": 170
         }
        ],
        "edges": [
         [
          "A",
          "B",
          3
         ],
         [
          "A",
          "C",
          7
         ],
         [
          "A",
          "F",
          12
         ],
         [
          "B",
          "C",
          2
         ],
         [
          "B",
          "D",
          6
         ],
         [
          "C",
          "D",
          4
         ],
         [
          "C",
          "E",
          9
         ],
         [
          "D",
          "E",
          5
         ],
         [
          "D",
          "F",
          10
         ],
         [
          "E",
          "F",
          8
         ]
        ],
        "viewBox": "15 10 545 330",
        "path": null,
        "legend": "Vàng: đang xét · Xanh: đã chốt/đã thăm · Cam: đường chọn · Đỏ đứt: bỏ qua/tắc",
        "selectedEdges": [
         [
          "B",
          "C"
         ],
         [
          "A",
          "B"
         ],
         [
          "C",
          "D"
         ],
         [
          "D",
          "E"
         ],
         [
          "E",
          "F"
         ]
        ],
        "rejectedEdges": [
         [
          "B",
          "D"
         ],
         [
          "A",
          "C"
         ]
        ]
       }
      ],
      "formula": "Cây khung của n điểm có đúng n − 1 cạnh: 6 − 1 = 5 đoạn. Tổng dây nhỏ nhất = 2 + 3 + 4 + 5 + 8 = 22 m. Kruskal xét 7 cạnh đầu tiên trong danh sách đã sắp xếp, lấy 5 và bỏ qua 2 cạnh tạo vòng.",
      "proof": "Mỗi cạnh Kruskal lấy đều là cạnh rẻ nhất nối hai nhóm đang tách rời. Bất kỳ mạng liên thông nào cũng phải có ít nhất một cạnh nối hai nhóm ấy, và cạnh đó không rẻ hơn cạnh Kruskal đã lấy; thay cạnh của mạng kia bằng cạnh của Kruskal không làm mạng đắt hơn và không làm mất liên thông. Lặp lại lập luận này cho từng cạnh đã lấy, mạng của Kruskal không đắt hơn bất kỳ mạng liên thông nào. Kiểm tra trực tiếp: F chỉ có ba đoạn nối tới là E–F (8 m), D–F (10 m), A–F (12 m) nên mọi mạng đều tốn ít nhất 8 m cho F; năm điểm còn lại cần ít nhất 4 đoạn và 4 đoạn rẻ nhất không tạo vòng là 2, 3, 4, 5 m. Tổng tối thiểu ít nhất 8 + 2 + 3 + 4 + 5 = 22 m, đúng bằng kết quả Kruskal.",
      "table": {
       "head": [
        "Thứ tự xét",
        "Đoạn dây",
        "Độ dài",
        "Quyết định",
        "Nhóm sau bước này"
       ],
       "rows": [
        [
         "1",
         "B–C",
         "2 m",
         "Lấy",
         "{B, C}"
        ],
        [
         "2",
         "A–B",
         "3 m",
         "Lấy",
         "{A, B, C}"
        ],
        [
         "3",
         "C–D",
         "4 m",
         "Lấy",
         "{A, B, C, D}"
        ],
        [
         "4",
         "D–E",
         "5 m",
         "Lấy",
         "{A, B, C, D, E}"
        ],
        [
         "5",
         "B–D",
         "6 m",
         "Bỏ qua: tạo vòng B–C–D–B",
         "không đổi"
        ],
        [
         "6",
         "A–C",
         "7 m",
         "Bỏ qua: tạo vòng A–B–C–A",
         "không đổi"
        ],
        [
         "7",
         "E–F",
         "8 m",
         "Lấy — đủ 5 đoạn, dừng",
         "{A, B, C, D, E, F}"
        ],
        [
         "Tổng",
         "5 đoạn đã lấy",
         "22 m",
         "Đã xét 7, bỏ qua 2",
         "1 nhóm duy nhất"
        ]
       ]
      },
      "pseudo": "SẮP XẾP các cạnh theo độ dài tăng dần\nMỗi điểm ban đầu là một nhóm riêng\ncanh_da_chon ← [];  tong ← 0\nVỚI MỖI cạnh (u, v, dai) TRONG danh sách đã sắp xếp:\n    NẾU u và v thuộc hai nhóm khác nhau THÌ\n        LẤY cạnh;  tong ← tong + dai;  GỘP hai nhóm thành một\n    CÒN LẠI BỎ QUA cạnh (lấy sẽ tạo vòng)\n    NẾU đã lấy đủ n − 1 cạnh THÌ DỪNG\nIN các cạnh đã chọn và tong",
      "scratch": "Tạo ba danh sách song song [dau1], [dau2], [dai] chứa 10 đoạn dây đã sắp xếp tăng dần theo độ dài, và danh sách [nhom] ghi số nhóm của 6 điểm A–F (ban đầu 1, 2, 3, 4, 5, 6). Lặp qua từng đoạn: nếu mục nhóm của hai đầu khác nhau thì thêm đoạn vào danh sách [da_chon], cộng độ dài vào biến [tong], rồi lặp qua [nhom] đổi mọi mục bằng nhóm của đầu thứ hai thành nhóm của đầu thứ nhất (gộp nhóm); nếu hai đầu cùng nhóm thì nói «Bỏ qua: tạo vòng» trong 1 giây. Dừng khi [da_chon] có 5 mục và nói tổng số mét dây.",
      "python": "canh = [(2, \"B\", \"C\"), (3, \"A\", \"B\"), (4, \"C\", \"D\"), (5, \"D\", \"E\"),\n        (6, \"B\", \"D\"), (7, \"A\", \"C\"), (8, \"E\", \"F\"), (9, \"C\", \"E\"),\n        (10, \"D\", \"F\"), (12, \"A\", \"F\")]\ncanh.sort()\ncha = {diem: diem for diem in \"ABCDEF\"}\nda_chon = []\ntong = 0\nda_xet = 0\nbo_qua = 0\nfor dai, u, v in canh:\n    if len(da_chon) == 5:\n        break\n    da_xet += 1\n    goc_u = u\n    while cha[goc_u] != goc_u:\n        goc_u = cha[goc_u]\n    goc_v = v\n    while cha[goc_v] != goc_v:\n        goc_v = cha[goc_v]\n    if goc_u != goc_v:\n        cha[goc_v] = goc_u\n        da_chon.append(f\"{u}-{v} ({dai} m)\")\n        tong += dai\n    else:\n        bo_qua += 1\nprint(\"Cạnh đã chọn:\", \", \".join(da_chon))\nprint(f\"Tổng dây: {tong} m\")\nprint(f\"Đã xét: {da_xet} cạnh · Bỏ qua: {bo_qua} cạnh\")",
      "variant": "Nếu đoạn E–F không kéo được (vướng sân khấu), Kruskal xét tiếp C–E (9 m, bỏ qua vì tạo vòng), rồi lấy D–F (10 m): tổng thành 2 + 3 + 4 + 5 + 10 = 24 m. Nếu cả ba đoạn tới F đều không kéo được thì không tồn tại cây khung: F bị cô lập và thuật toán kết thúc với ít hơn 5 cạnh — đó là dấu hiệu đồ thị không liên thông."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Một mạng cây khung nối 7 điểm không tạo vòng thì có bao nhiêu cạnh? Nếu thêm một điểm thứ tám và nối điểm mới bằng đúng một cạnh, mạng mới có bao nhiêu cạnh?",
       "hint": "Cây n điểm có n − 1 cạnh: 7 điểm là 6 cạnh, 8 điểm là 7 cạnh."
      },
      {
       "level": "Trung bình",
       "task": "Bốn điểm W, X, Y, Z có các đoạn: W–X 1 m, X–Y 2 m, W–Y 3 m, Y–Z 4 m, X–Z 6 m. Chạy Kruskal bằng tay: đoạn nào bị bỏ qua, tổng dây nhỏ nhất là bao nhiêu?",
       "hint": "Lấy W–X, X–Y; W–Y tạo vòng nên bỏ qua; lấy Y–Z. Tổng 1 + 2 + 4 = 7 m."
      },
      {
       "level": "Nâng cao",
       "task": "Trong bài mẫu, nếu đoạn E–F dài 11 m thay vì 8 m (các đoạn khác giữ nguyên), Kruskal chọn những đoạn nào và tổng dây là bao nhiêu? Vì sao đoạn D–F (10 m) lúc này được lấy?",
       "hint": "Thứ tự xét đổi: D–F (10 m) được xét trước E–F (11 m) và nối F vào nhóm chính. Tổng 2 + 3 + 4 + 5 + 10 = 24 m."
      },
      {
       "level": "Chuyên sâu",
       "task": "Viết chương trình Python đọc số điểm n và danh sách cạnh (độ dài, đầu 1, đầu 2), chạy Kruskal in các cạnh đã chọn và tổng độ dài; nếu chọn được ít hơn n − 1 cạnh thì in «Không nối được hết». Thử với bài mẫu và với trường hợp xóa cả ba cạnh tới F.",
       "hint": "Dùng từ điển cha như chương trình mẫu; đếm số cạnh đã chọn và so với n − 1 trước khi kết luận."
      }
     ],
     "model": "kruskalMst",
     "status": "sau",
     "slug": "cay-khung-nho-nhat"
    }
   ],
   "slug": "do-thi-duong-di"
  },
  {
   "id": 6,
   "name": "Tối ưu & tham lam",
   "tag": "Chọn tốt nhất trong giới hạn",
   "color": "#0891b2",
   "desc": "Tham lam, đổi tiền, ba lô, xếp lịch, quy hoạch động và đánh đổi thời gian – bộ nhớ: nghệ thuật chọn giải pháp tốt nhất.",
   "status": "sau",
   "nodes": [
    {
     "code": "6.1",
     "exercises": [
      {
       "hint": "Tham lam chọn 7 trước, rồi chọn số lớn hơn trong hai số sau nhánh phải. Liệt kê 4 tổng để kiểm chứng.",
       "level": "Dễ",
       "task": "Cây ngã rẽ mới: tầng 1 trái 5, phải 7; sau trái chọn 1 hoặc 4, sau phải chọn 2 hoặc 3. Robot tham lam đi đường nào, được bao nhiêu sao? Đường đó có tối ưu không?"
      },
      {
       "hint": "Đừng chỉ so 9 với 6: hãy cộng cả đường trọn vẹn của mỗi nhánh rồi mới kết luận.",
       "level": "Trung bình",
       "task": "Tầng 1: trái 9, phải 6; sau trái chọn 1 hoặc 2, sau phải chọn 8 hoặc 5. Tính tổng tham lam, tổng tối ưu và chênh lệch. Giải thích vì sao nhánh trông ngon hơn lại thua."
      },
      {
       "hint": "Cho nhánh thắng ở tầng 1 dẫn tới hai số rất nhỏ, nhánh thua dẫn tới một số rất lớn ở tầng 2 — giống bài mẫu nhưng đổi số.",
       "level": "Nâng cao",
       "task": "Tự thiết kế một cây ngã rẽ 2 tầng mà tham lam thua tối ưu ít nhất 5 sao, nhưng số sao ở tầng 1 của hai nhánh chênh nhau không quá 2. Trình bày 4 tổng để chứng minh."
      },
      {
       "hint": "Liệt kê 8 đường bằng ba vòng lặp lồng nhau hoặc danh sách các đường; đếm so sánh khi cập nhật đường tốt nhất.",
       "level": "Chuyên sâu",
       "task": "Viết chương trình Python nhận cây ngã rẽ 3 tầng (8 đường) do em tự đặt số, chạy cả tham lam lẫn liệt kê toàn bộ, in hai tổng và số lần so sánh của mỗi cách. Nhận xét: thêm một tầng thì chi phí liệt kê và tham lam thay đổi thế nào?"
      }
     ],
     "goal": "Hiểu thuật toán tham lam: mỗi bước chọn phương án tốt nhất ngay lúc đó rồi chốt luôn, không xét lại. Biết tham lam nhanh và đơn giản nhưng chỉ đúng khi lựa chọn trước mắt không phá hỏng tương lai; muốn chắc chắn phải so với đáp án tối ưu thật (liệt kê hết hoặc quy hoạch động).",
     "grades": [
      4,
      5
     ],
     "links": [
      "6.2",
      "6.3",
      "6.4",
      "6.5"
     ],
     "misconception": {
      "right": "Lựa chọn ở bước đầu quyết định cả những lựa chọn còn lại phía sau. Nhánh 8 sao dẫn tới tối đa 2 sao nữa (tổng 10), còn nhánh 6 sao mở ra 9 sao (tổng 15). Tham lam chỉ nhìn một bước, nên nó có thể tự khóa mình vào ngõ cụt nghèo sao.",
      "wrong": "Mỗi bước đều chọn cái lớn nhất thì tổng cuối cùng chắc chắn lớn nhất."
     },
     "predict": {
      "answer": 1,
      "explain": "Đã chốt nhánh trái 8 sao thì tầng hai chỉ còn 1 hoặc 2 sao, tổng cao nhất là 8 + 2 = 10. Số 9 nằm ở nhánh phải đã bị bỏ qua, không quay lại lấy được. Đường tối ưu 6 + 9 = 15 phải hi sinh 2 sao ở bước đầu.",
      "options": [
       "17 sao, vì 8 + 9 là hai số lớn nhất",
       "10 sao, vì sau nhánh 8 chỉ còn chọn được tối đa 2",
       "15 sao, bằng đường tối ưu"
      ],
      "q": "Robot tham lam chọn nhánh 8 sao ở tầng đầu. Tổng số sao cuối cùng của robot là bao nhiêu?"
     },
     "sample": {
      "formula": "Tham lam: chọn max ở từng tầng riêng lẻ → 8 rồi 2, tổng 10. Tối ưu: max trên mọi đường trọn vẹn → max{9, 10, 15, 13} = 15. Hai phép max này khác nhau vì lựa chọn tầng 1 làm thay đổi tập lựa chọn tầng 2.",
      "frames": [
       {
        "caption": "Bốn đường đi có thể: 8+1, 8+2, 6+9, 6+7. Chọn tầng 1 xong là khóa luôn hai lựa chọn của tầng 2.",
        "hi": [
         1,
         2
        ],
        "items": [
         "Trái: 8 → rồi 1 hoặc 2",
         "Phải: 6 → rồi 9 hoặc 7"
        ],
        "label": "Hình A — Hai tầng ngã rẽ",
        "type": "tree",
        "nodes": [
         {
          "id": "r",
          "label": "Xuất phát",
          "x": 310,
          "y": 40,
          "w": 130
         },
         {
          "id": "l",
          "label": "Trái 8",
          "x": 155,
          "y": 135,
          "w": 110
         },
         {
          "id": "rgt",
          "label": "Phải 6",
          "x": 465,
          "y": 135,
          "w": 110
         },
         {
          "id": "l1",
          "label": "1",
          "x": 80,
          "y": 235,
          "w": 70
         },
         {
          "id": "l2",
          "label": "2",
          "x": 230,
          "y": 235,
          "w": 70
         },
         {
          "id": "r1",
          "label": "9",
          "x": 390,
          "y": 235,
          "w": 70
         },
         {
          "id": "r2",
          "label": "7",
          "x": 540,
          "y": 235,
          "w": 70
         }
        ],
        "edges": [
         [
          "r",
          "l"
         ],
         [
          "r",
          "rgt"
         ],
         [
          "l",
          "l1"
         ],
         [
          "l",
          "l2"
         ],
         [
          "rgt",
          "r1"
         ],
         [
          "rgt",
          "r2"
         ]
        ],
        "viewBox": "0 0 620 290"
       },
       {
        "caption": "Tham lam so 8 với 6 và chốt 8 ngay, không nhìn xem phía sau mỗi nhánh còn gì.",
        "hi": [
         1
        ],
        "items": [
         "8 sao (đã chốt)",
         "6 sao (bỏ qua)",
         "9 sao phía sau nhánh phải: không tới được nữa"
        ],
        "label": "Hình B — Tham lam chốt nhánh 8",
        "type": "tree",
        "nodes": [
         {
          "id": "r",
          "label": "Xuất phát",
          "x": 310,
          "y": 40,
          "w": 130
         },
         {
          "id": "l",
          "label": "Trái 8",
          "x": 155,
          "y": 135,
          "w": 110
         },
         {
          "id": "rgt",
          "label": "Phải 6",
          "x": 465,
          "y": 135,
          "w": 110
         },
         {
          "id": "l1",
          "label": "1",
          "x": 80,
          "y": 235,
          "w": 70
         },
         {
          "id": "l2",
          "label": "2",
          "x": 230,
          "y": 235,
          "w": 70
         },
         {
          "id": "r1",
          "label": "9",
          "x": 390,
          "y": 235,
          "w": 70
         },
         {
          "id": "r2",
          "label": "7",
          "x": 540,
          "y": 235,
          "w": 70
         }
        ],
        "edges": [
         [
          "r",
          "l"
         ],
         [
          "r",
          "rgt"
         ],
         [
          "l",
          "l1"
         ],
         [
          "l",
          "l2"
         ],
         [
          "rgt",
          "r1"
         ],
         [
          "rgt",
          "r2"
         ]
        ],
        "activeEdges": [
         [
          "r",
          "l"
         ]
        ],
        "viewBox": "0 0 620 290"
       },
       {
        "caption": "Sau nhánh trái chỉ còn 1 hoặc 2: tham lam lấy 2, tổng 8 + 2 = 10 sao. Chỉ tốn 2 lần so sánh.",
        "hi": [
         2
        ],
        "items": [
         8,
         2,
         10
        ],
        "label": "Hình C — Tham lam ở tầng hai",
        "type": "bars",
        "labels": [
         "8",
         "2",
         "tổng"
        ]
       },
       {
        "caption": "Liệt kê hết 4 đường cho thấy đường phải thắng: hi sinh 2 sao ở bước đầu để nhận thêm 7 sao ở bước sau.",
        "hi": [
         2
        ],
        "items": [
         6,
         9,
         15
        ],
        "label": "Hình Z — Tối ưu thật: 6 + 9 = 15",
        "type": "bars",
        "labels": [
         "6",
         "9",
         "tổng"
        ]
       }
      ],
      "input": "tang1 = [8, 6]; tang2 = [[1, 2], [9, 7]] (tang2[0] là hai lựa chọn sau nhánh trái, tang2[1] sau nhánh phải)",
      "output": "Tham lam: 8 + 2 = 10 sao (2 lần so sánh)\nTối ưu: 6 + 9 = 15 sao (4 đường, 3 lần so sánh)\nChênh lệch: 5 sao",
      "problem": "Robot đi qua 2 tầng ngã rẽ, mỗi tầng chọn trái hoặc phải và không quay lui được. Tầng 1: trái 8 sao, phải 6 sao. Nếu đã đi trái, tầng 2 chọn 1 hoặc 2 sao; nếu đã đi phải, tầng 2 chọn 9 hoặc 7 sao. So sánh cách tham lam (mỗi tầng chọn số lớn hơn) với cách tối ưu thật.",
      "proof": "Liệt kê toàn bộ 4 đường: 8+1=9, 8+2=10, 6+9=15, 6+7=13. Đường lớn nhất là 6+9=15, nên đáp án tối ưu thật là 15 sao và tham lam thua đúng 5 sao. Đây là phản ví dụ chứng minh tham lam không luôn đúng: chỉ cần một trường hợp sai là đủ bác bỏ khẳng định 'tham lam luôn tối ưu'. Ngược lại, tham lam chỉ cần 2 lần so sánh (mỗi tầng một lần), trong khi liệt kê 4 đường cần 3 lần so sánh để tìm đường lớn nhất — tham lam nhanh hơn nhưng mạo hiểm hơn.",
      "pseudo": "THAM LAM:\n  nhánh ← nhánh có số sao lớn hơn ở tầng 1\n  chọn số lớn hơn trong hai lựa chọn của nhánh đó\n  tổng ← sao tầng 1 + sao tầng 2\nLIỆT KÊ (kiểm chứng):\n  tính tổng của cả 4 đường\n  đáp án tối ưu ← tổng lớn nhất",
      "python": "tang1 = [8, 6]\ntang2 = [[1, 2], [9, 7]]\n# Tham lam: moi tang chon so lon hon\nnhanh = 0 if tang1[0] >= tang1[1] else 1\nsao2 = max(tang2[nhanh])\ntham_lam = tang1[nhanh] + sao2\n# Toi uu that: liet ke ca 4 duong\ntot_nhat = 0\nduong_tot = None\nso_sanh = 0\nfor i in range(2):\n    for j in range(2):\n        tong = tang1[i] + tang2[i][j]\n        if duong_tot is not None:\n            so_sanh += 1\n        if tong > tot_nhat:\n            tot_nhat = tong\n            duong_tot = (tang1[i], tang2[i][j])\nprint(f\"Tham lam: {tang1[nhanh]} + {sao2} = {tham_lam} sao (2 lần so sánh)\")\nprint(f\"Tối ưu: {duong_tot[0]} + {duong_tot[1]} = {tot_nhat} sao (4 đường, {so_sanh} lần so sánh)\")\nprint(f\"Chênh lệch: {tot_nhat - tham_lam} sao\")",
      "scratch": "Tạo hai danh sách: «tang1» chứa 8, 6 và «tang2» chứa 1, 2, 9, 7 (hai mục đầu thuộc nhánh trái, hai mục sau thuộc nhánh phải). Khi bấm cờ xanh: nếu mục 1 của tang1 > mục 2 của tang1 thì đặt [nhanh] thành 1, nếu không đặt [nhanh] thành 2; nếu nhanh = 1 thì so sánh mục 1 và mục 2 của tang2, nếu nhanh = 2 thì so sánh mục 3 và mục 4; cộng hai số đã chọn vào biến [tong] rồi nói tong. Muốn kiểm chứng, cho nhân vật nói lần lượt 4 tổng 9, 10, 15, 13.",
      "table": {
       "head": [
        "Đường đi",
        "Tổng sao",
        "Ghi chú"
       ],
       "rows": [
        [
         "8 + 1",
         "9",
         ""
        ],
        [
         "8 + 2",
         "10",
         "Đường tham lam chọn"
        ],
        [
         "6 + 9",
         "15",
         "Tối ưu thật"
        ],
        [
         "6 + 7",
         "13",
         ""
        ],
        [
         "Chi phí",
         "Tham lam 2 so sánh",
         "Liệt kê 4 đường, 3 so sánh"
        ]
       ]
      },
      "variant": "Thêm tầng thứ ba: mỗi đường lại rẽ đôi, số đường tăng từ 4 lên 8, còn tham lam chỉ thêm đúng 1 lần so sánh. Với 10 tầng, liệt kê phải xét 2^10 = 1 024 đường trong khi tham lam chỉ so sánh 10 lần. Đó là lí do người ta vẫn dùng tham lam khi bài toán lớn — nhưng phải chứng minh được lựa chọn trước mắt không phá tương lai, như ở nút xếp lịch 6.4, hoặc chấp nhận đáp án gần đúng."
     },
     "scenario": "Robot nhặt sao phải đi qua hai tầng ngã rẽ và không được quay lui. Tầng đầu, nhánh trái có 8 sao, nhánh phải có 6 sao: chọn trái trông ngon hơn. Nhưng sau nhánh trái chỉ còn 1 hoặc 2 sao, còn sau nhánh phải có tới 9 sao. Chọn tốt nhất ngay trước mắt có chắc cho tổng tốt nhất không?",
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A có dạng bài chọn phương án tốt nhất: phải phân biệt được khi nào tham lam đúng, khi nào cần liệt kê hoặc quy hoạch động, và biết tự dựng phản ví dụ để kiểm tra ý tưởng."
      },
      {
       "bang": "M1",
       "why": "Một phản ví dụ duy nhất bác bỏ một khẳng định 'luôn đúng' là tư duy chứng minh cốt lõi của toán: muốn nói tham lam luôn tối ưu thì phải chứng minh, muốn bác bỏ chỉ cần một trường hợp sai."
      },
      {
       "bang": "D1",
       "why": "Trong trò chơi Scratch, nhân vật chọn đường nhiều sao nhất ngay trước mắt có thể tự vào ngõ cụt; thiết kế màn chơi công bằng phải tính cả đường đi trọn vẹn."
      }
     ],
     "title": "Tham lam từng bước",
     "model": "greedySteps",
     "status": "sau",
     "slug": "tham-lam-tung-buoc"
    },
    {
     "code": "6.2",
     "exercises": [
      {
       "hint": "5 = 4 + 1 và 8 = 4 + 4. Thử tìm cách 2 xu cho 5 đồng: hai xu lớn nhất cộng lại được bao nhiêu?",
       "level": "Dễ",
       "task": "Với xu 1, 3, 4, đổi 5 đồng và 8 đồng bằng tham lam. Mỗi trường hợp cần bao nhiêu xu, và có cách nào ít xu hơn không?"
      },
      {
       "hint": "Tính lần lượt từ x nhỏ tới lớn, mỗi ô chỉ dùng các ô đã tính. Đáp án tối ưu cho 10 đồng là 3 xu.",
       "level": "Trung bình",
       "task": "Điền bảng dp[0..10] cho xu 1, 3, 4 bằng tay theo công thức dp[x] = 1 + min(dp[x−1], dp[x−3], dp[x−4]). Đổi 10 đồng tối ưu cần mấy xu, gồm những xu nào? Tham lam cần mấy xu?"
      },
      {
       "hint": "Thử số tiền 8: tham lam lấy 6 trước rồi phải vá bằng hai xu 1. Kiểm tra các số tiền nhỏ hơn 8 trước khi kết luận 'nhỏ nhất'.",
       "level": "Nâng cao",
       "task": "Hệ xu 1, 4, 6: tìm một số tiền mà tham lam thua tối ưu, chứng minh bằng bảng dp hoặc liệt kê. Số tiền đó có phải là số tiền nhỏ nhất làm tham lam sai không?"
      },
      {
       "hint": "Dùng lại khung code bài mẫu, thay số tiền và danh sách xu; truy vết bằng mảng chon. Với 14 đồng, tham lam cần 5 xu còn tối ưu 4 xu.",
       "level": "Chuyên sâu",
       "task": "Viết chương trình Python: với hệ xu và số tiền do người dùng nhập, in cách đổi tham lam, cách đổi tối ưu bằng DP và số chuyển đổi DP đã xét. Chạy thử với xu 1, 3, 4 số tiền 14 và xu 1, 2, 5, 10 số tiền 27, nhận xét khi nào tham lam trùng tối ưu."
      }
     ],
     "goal": "Hiểu bài toán đổi tiền ít xu nhất, thấy tham lam đúng hay sai phụ thuộc vào hệ mệnh giá, và biết dùng quy hoạch động dp[x] = 1 + min(dp[x − c]) để luôn tìm được đáp án tối ưu thật, kèm cách truy vết ra các xu đã dùng.",
     "grades": [
      4,
      5
     ],
     "links": [
      "6.1",
      "6.5",
      "1.3"
     ],
     "misconception": {
      "right": "Với xu 1, 3, 4 và số tiền 6, tham lam cho 4 + 1 + 1 = 3 xu, trong khi 3 + 3 chỉ 2 xu. Tham lam chỉ đúng với một số hệ mệnh giá đặc biệt (như tiền thật 1, 2, 5, 10 rút gọn); muốn chắc chắn phải tính tối ưu bằng quy hoạch động.",
      "wrong": "Cứ lấy xu mệnh giá lớn nhất trước thì số xu luôn ít nhất, với mọi hệ mệnh giá."
     },
     "predict": {
      "answer": 1,
      "explain": "Tham lam lấy 4 trước, còn 2 đồng chỉ lấy được 1 + 1, tổng 3 xu. Đáp án tối ưu là 3 + 3 = 2 xu: bỏ qua xu 4 trông 'ngon' nhất lại thắng.",
      "options": [
       "2 xu",
       "3 xu",
       "4 xu"
      ],
      "q": "Đổi 6 đồng bằng xu 1, 3, 4 theo cách tham lam (lấy xu lớn nhất còn vừa trước) cần bao nhiêu xu?"
     },
     "sample": {
      "formula": "dp[0] = 0; dp[x] = 1 + min{ dp[x − c] : c là mệnh giá, c ≤ x }. Với x = 6: dp[6] = 1 + min(dp[5], dp[3], dp[2]) = 1 + min(2, 1, 2) = 2, và xu cuối cùng tốt nhất là 3 vì dp[3] = 1 nhỏ nhất.",
      "frames": [
       {
        "caption": "Mỗi mệnh giá dùng bao nhiêu xu cũng được. Mục tiêu: tổng đúng 6 với số xu ít nhất.",
        "hi": [
         2
        ],
        "items": [
         "Xu 1",
         "Xu 3",
         "Xu 4",
         "Cần đổi: 6 đồng"
        ],
        "label": "Hình A — Xu và số tiền cần đổi",
        "type": "coins",
        "coins": [
         1,
         3,
         4
        ],
        "note": "Cần đổi 6 đồng"
       },
       {
        "caption": "Xu lớn nhất vừa 6 là 4. Lấy xong còn 2 đồng, mà không có xu 2.",
        "hi": [
         0
        ],
        "items": [
         "Đã lấy: 4",
         "Còn lại: 2"
        ],
        "label": "Hình B — Tham lam lấy xu 4",
        "type": "coins",
        "coins": [
         4
        ],
        "note": "Đã lấy xu 4 · còn lại 2"
       },
       {
        "caption": "Phần còn lại 2 buộc phải trả bằng 1 + 1. Tham lam xong với 3 xu và không quay lui sửa được.",
        "hi": [
         0,
         1,
         2
        ],
        "items": [
         "4",
         "1",
         "1",
         "Tổng 3 xu"
        ],
        "label": "Hình C — Tham lam vá bằng xu 1",
        "type": "coins",
        "coins": [
         4,
         1,
         1
        ],
        "note": "Tham lam: 3 xu"
       },
       {
        "caption": "Quy hoạch động xét mọi xu cuối cùng có thể và kết luận 2 xu là ít nhất, đạt được bằng 3 + 3.",
        "hi": [
         0,
         1
        ],
        "items": [
         "3",
         "3",
         "Tổng 2 xu",
         "dp[6] = 2"
        ],
        "label": "Hình Z — Tối ưu: 3 + 3",
        "type": "coins",
        "coins": [
         3,
         3
        ],
        "note": "Tối ưu: 2 xu · dp[6] = 2"
       }
      ],
      "input": "xu = [1, 3, 4], so_tien = 6",
      "output": "Tham lam: [4, 1, 1] — 3 xu\nTối ưu (DP): [3, 3] — 2 xu\nBảng dp: [0, 1, 2, 1, 1, 2, 2]\nDP xét 13 chuyển đổi",
      "problem": "Có các xu mệnh giá 1, 3, 4 (mỗi loại không giới hạn số lượng). Đổi đúng 6 đồng sao cho số xu ít nhất. So sánh cách tham lam lấy xu lớn nhất trước với đáp án tối ưu tính bằng quy hoạch động.",
      "proof": "Bảng dp tính từ nhỏ tới lớn: dp[0]=0, dp[1]=1 (xu 1), dp[2]=2 (1+1), dp[3]=1 (xu 3), dp[4]=1 (xu 4), dp[5]=2 (1+min(dp[4],dp[2],dp[1])=1+1=2, chẳng hạn 4+1), dp[6]=2. Vì dp[x] xét mọi lựa chọn cho xu cuối cùng và dùng đáp án tối ưu của phần tiền còn lại, dp[6]=2 là tối ưu thật; truy vết: 6 dùng xu 3, còn 3 dùng xu 3. Kiểm chứng độc lập: 1 xu tối đa được 4 < 6 nên cần ít nhất 2 xu, và 3 + 3 đạt đúng 2 xu. Tham lam dùng 3 xu nên thua. DP xét 13 chuyển đổi (mỗi số tiền x từ 1 tới 6 thử các xu không vượt x: 1+1+2+3+3+3 = 13).",
      "pseudo": "dp[0] ← 0\nLặp x từ 1 tới so_tien:\n  dp[x] ← vô cùng\n  Lặp qua từng mệnh giá c ≤ x:\n    nếu dp[x − c] + 1 < dp[x] thì dp[x] ← dp[x − c] + 1, ghi nhớ xu c\nTruy vết từ so_tien ngược về 0 để lấy các xu đã dùng",
      "python": "xu = [1, 3, 4]\nso_tien = 6\n# Tham lam: lay xu lon nhat con vua truoc\ncon_lai = so_tien\ntham_lam = []\nfor c in sorted(xu, reverse=True):\n    while con_lai >= c:\n        tham_lam.append(c)\n        con_lai -= c\n# Quy hoach dong: dp[x] = so xu it nhat doi x dong\ndp = [0] + [999] * so_tien\nchon = [None] * (so_tien + 1)\nchuyen_doi = 0\nfor x in range(1, so_tien + 1):\n    for c in xu:\n        if c <= x:\n            chuyen_doi += 1\n            if dp[x - c] + 1 < dp[x]:\n                dp[x] = dp[x - c] + 1\n                chon[x] = c\n# Truy vet cac xu da dung\ntoi_uu = []\nx = so_tien\nwhile x > 0:\n    toi_uu.append(chon[x])\n    x -= chon[x]\nprint(f\"Tham lam: {tham_lam} — {len(tham_lam)} xu\")\nprint(f\"Tối ưu (DP): {toi_uu} — {len(toi_uu)} xu\")\nprint(f\"Bảng dp: {dp}\")\nprint(f\"DP xét {chuyen_doi} chuyển đổi\")",
      "scratch": "Tạo danh sách «dp» có 7 mục (Scratch đếm từ 1 nên mục 1 ứng với số tiền 0, mục x+1 ứng với số tiền x) và danh sách «xu» chứa 1, 3, 4. Đặt mục 1 của dp thành 0. Lặp x từ 1 tới 6: đặt [tot] thành 99; lặp qua từng mệnh giá c trong xu, nếu c ≤ x và mục (x−c+1) của dp + 1 < tot thì đặt tot thành giá trị đó; thay thế mục (x+1) của dp bằng tot. Cuối cùng nói mục 7 của dp (đáp án 2). Chú ý lệch chỉ số +1 là chỗ dễ sai nhất khi chuyển từ Python sang Scratch.",
      "table": {
       "head": [
        "Số tiền x",
        "dp[x] (ít xu nhất)",
        "Một cách đạt được"
       ],
       "rows": [
        [
         "0",
         "0",
         "—"
        ],
        [
         "1",
         "1",
         "1"
        ],
        [
         "2",
         "2",
         "1 + 1"
        ],
        [
         "3",
         "1",
         "3"
        ],
        [
         "4",
         "1",
         "4"
        ],
        [
         "5",
         "2",
         "4 + 1"
        ],
        [
         "6",
         "2",
         "3 + 3 (tham lam: 4 + 1 + 1 = 3 xu)"
        ]
       ]
      },
      "variant": "Đổi 10 đồng với cùng xu 1, 3, 4: tham lam cho 4 + 4 + 1 + 1 = 4 xu, tối ưu là 4 + 3 + 3 = 3 xu. Nhưng với mệnh giá kiểu tiền thật rút gọn 1, 2, 5, 10, đổi 27 đồng tham lam cho 10 + 10 + 5 + 2 = 4 xu và đó cũng là tối ưu. Bài học: không kết luận tham lam đúng hay sai chỉ từ một hệ mệnh giá — hãy kiểm chứng bằng DP trên nhiều số tiền."
     },
     "scenario": "Máy bán hàng tự động ở một nước lạ chỉ có xu 1, 3 và 4. Cần trả lại 6 đồng: nhân viên tham lam lấy xu lớn nhất trước — 4, còn 2 lấy 1, còn 1 lấy 1 — tổng 3 xu. Một bạn nhỏ chỉ cần 2 xu 3 + 3. Cùng một bài toán, vì sao cách lấy xu lớn nhất trước lại thua?",
     "tht": [
      {
       "bang": "A",
       "why": "Đổi tiền ít xu nhất là dạng bài quy hoạch động kinh điển của bảng A: lập bảng dp, truy vết đáp án và phân biệt được trường hợp tham lam đúng/sai theo dữ liệu."
      },
      {
       "bang": "M1",
       "why": "Chứng minh 'ít nhất 2 xu' bằng chặn dưới (một xu tối đa 4 < 6) rồi chỉ ra cách đạt đúng chặn đó là tư duy tối ưu của toán: chặn dưới + xây dựng đạt chặn = tối ưu."
      }
     ],
     "title": "Đổi tiền ít xu nhất",
     "model": "coinChange",
     "status": "sau",
     "slug": "doi-tien-it-xu-nhat"
    },
    {
     "code": "6.3",
     "exercises": [
      {
       "hint": "Tỉ lệ lần lượt khoảng 2,33; 2,25; 2,00; 2,17. Với 7 kg, hai món đầu tiên trong thứ tự vừa khít ba lô.",
       "level": "Dễ",
       "task": "Tính tỉ lệ điểm/kg của bốn món đồ trong bài mẫu và xếp thứ tự tham lam xét các món. Nếu ba lô chỉ chịu 7 kg, tham lam lấy món nào, được mấy điểm?"
      },
      {
       "hint": "Ứng viên mạnh là đèn pin + máy tính bảng = 9 kg. Tham lam vẫn dừng ở đèn pin + sách.",
       "level": "Trung bình",
       "task": "Ba lô chịu 9 kg, bốn món đồ như bài mẫu. Liệt kê các cách chọn vừa ba lô và tìm cách tối ưu. Tham lam theo tỉ lệ được bao nhiêu điểm, thua tối ưu mấy điểm?"
      },
      {
       "hint": "Khi cắt được, phần sức chứa thừa 3 kg lấy đúng nửa máy tính bảng. Khi không cắt được, phần thừa đó bị bỏ phí.",
       "level": "Nâng cao",
       "task": "Giải thích vì sao tham lam theo tỉ lệ là tối ưu nếu đồ vật cắt nhỏ được (lấy một phần của món), nhưng không còn đúng khi mỗi món phải lấy nguyên. Dùng số liệu bài mẫu: chặn trên phân số 22,5 và đáp án nguyên 22 nói lên điều gì?"
      },
      {
       "hint": "5 món có 32 tập con, tối ưu 23 điểm. 30 món có 2^30 ≈ 1 tỉ tập con — cần quy hoạch động thay cho liệt kê.",
       "level": "Chuyên sâu",
       "task": "Viết chương trình Python liệt kê toàn bộ tập con cho n món đồ bất kì bằng mặt nạ bit, in cách chọn tối ưu. Thử với 5 món (thêm máy ảnh 2 kg — 6 điểm, sức chứa 10 kg) và cho biết chương trình xét bao nhiêu tập con. Nếu có 30 món thì liệt kê toàn bộ còn khả thi không, vì sao?"
      }
     ],
     "goal": "Hiểu bài toán ba lô 0/1: mỗi món hoặc lấy nguyên hoặc bỏ, tổng khối lượng không vượt sức chứa, tổng giá trị lớn nhất. Biết tham lam theo tỉ lệ giá trị/khối lượng có thể thua vì phần sức chứa còn thừa bị lãng phí, và biết kiểm chứng tối ưu bằng liệt kê toàn bộ (brute force) khi số món ít, quy hoạch động khi số món nhiều.",
     "grades": [
      5
     ],
     "links": [
      "6.1",
      "6.5",
      "4.5"
     ],
     "misconception": {
      "right": "Đèn pin (7/3 ≈ 2,33 điểm/kg) và sách (9/4 = 2,25) có tỉ lệ cao nhất, nhưng lấy cả hai chỉ nặng 7 kg, thừa 3 kg không món nào còn vừa, tổng 16 điểm. Sách + máy tính bảng lấp đầy đúng 10 kg được 22 điểm. Tỉ lệ cao mà để thừa chỗ thì vẫn thua — vì đồ vật không cắt nhỏ ra được.",
      "wrong": "Cứ lấy món có tỉ lệ điểm trên mỗi ki-lô cao nhất trước thì tổng điểm chắc chắn cao nhất."
     },
     "predict": {
      "answer": 1,
      "explain": "Đèn pin + sách = 7 kg, 16 điểm, thừa 3 kg không món nào vừa nữa. Cách tối ưu sách + máy tính bảng = 10 kg, 22 điểm. Tham lam thua 6 điểm vì 3 kg sức chứa bị bỏ phí.",
      "options": [
       "16 điểm và đã tối ưu",
       "16 điểm nhưng chưa tối ưu",
       "22 điểm và đã tối ưu"
      ],
      "q": "Tham lam theo tỉ lệ điểm/kg lấy đèn pin rồi sách, ba lô còn thừa 3 kg. Tổng điểm của cách tham lam là bao nhiêu, và đã tối ưu chưa?"
     },
     "sample": {
      "formula": "Tỉ lệ = điểm / kg: đèn pin 7/3 ≈ 2,33; sách 9/4 = 2,25; máy tính bảng 13/6 ≈ 2,17; bình nước 10/5 = 2,00. Mục tiêu tối ưu: max tổng điểm với ràng buộc tổng kg ≤ 10. Nếu đồ cắt nhỏ được (ba lô phân số), tham lam theo tỉ lệ cho 16 + (3/6)·13 = 22,5 điểm — đó là chặn trên, và đáp án nguyên 22 nằm ngay dưới chặn này.",
      "frames": [
       {
        "caption": "Mỗi món hoặc lấy nguyên hoặc bỏ. Tổng khối lượng các món đã lấy không được vượt 10 kg.",
        "hi": [
         0,
         1,
         2,
         3
        ],
        "items": [
         "Đèn pin 3kg·7đ",
         "Sách 4kg·9đ",
         "Bình nước 5kg·10đ",
         "Máy tính bảng 6kg·13đ"
        ],
        "label": "Hình A — Bốn món đồ, ba lô 10 kg",
        "type": "table",
        "head": [
         "Món",
         "Khối lượng",
         "Điểm"
        ],
        "rows": [
         [
          "Đèn pin",
          "3 kg",
          7
         ],
         [
          "Sách",
          "4 kg",
          9
         ],
         [
          "Bình nước",
          "5 kg",
          10
         ],
         [
          "Máy tính bảng",
          "6 kg",
          13
         ]
        ]
       },
       {
        "caption": "Tham lam xét món theo thứ tự tỉ lệ giảm dần: đèn pin trước, rồi sách, máy tính bảng, bình nước.",
        "hi": [
         0,
         1
        ],
        "items": [
         "Đèn pin 2,33",
         "Sách 2,25",
         "Máy tính bảng 2,17",
         "Bình nước 2,00"
        ],
        "label": "Hình B — Xếp theo tỉ lệ điểm/kg",
        "type": "table",
        "head": [
         "Thứ tự tỉ lệ",
         "Điểm/kg"
        ],
        "rows": [
         [
          "Đèn pin",
          "2,33"
         ],
         [
          "Sách",
          "2,25"
         ],
         [
          "Máy tính bảng",
          "2,17"
         ],
         [
          "Bình nước",
          "2,00"
         ]
        ]
       },
       {
        "caption": "Đã dùng 7 kg được 16 điểm, còn thừa 3 kg: máy tính bảng 6 kg và bình nước 5 kg đều không vừa nữa. Phần thừa bị bỏ phí.",
        "hi": [
         1
        ],
        "items": [
         7,
         3
        ],
        "label": "Hình C — Tham lam lấy đèn pin + sách",
        "type": "bars",
        "labels": [
         "điểm",
         "kg còn thừa"
        ]
       },
       {
        "caption": "Lấp đầy đúng 10 kg, đạt 22 điểm — hơn tham lam 6 điểm. Liệt kê 16 tập con xác nhận không cách nào hơn.",
        "hi": [
         0
        ],
        "items": [
         "Sách 4kg · 9đ",
         "Máy tính bảng 6kg · 13đ",
         "Tổng 10kg · 22 điểm"
        ],
        "label": "Hình Z — Tối ưu: sách + máy tính bảng",
        "type": "bins",
        "bins": [
         {
          "label": "Ba lô 10 kg",
          "items": [
           "Sách 4 kg · 9đ",
           "Máy tính bảng 6 kg · 13đ"
          ],
          "total": "10 kg · 22 điểm"
         }
        ]
       }
      ],
      "input": "suc_chua = 10; do_vat = [(Đèn pin, 3, 7), (Sách, 4, 9), (Bình nước, 5, 10), (Máy tính bảng, 6, 13)] (tên, kg, điểm)",
      "output": "Tham lam theo tỉ lệ: Đèn pin + Sách — 7 kg, 16 điểm\nTối ưu: Sách + Máy tính bảng — 10 kg, 22 điểm\nBrute force xét 16 tập con, 10 tập không vượt sức chứa (kể cả tập rỗng)",
      "problem": "Ba lô chịu tối đa 10 kg. Bốn món đồ: đèn pin 3 kg — 7 điểm, sách 4 kg — 9 điểm, bình nước 5 kg — 10 điểm, máy tính bảng 6 kg — 13 điểm. Mỗi món lấy tối đa một lần, không cắt nhỏ. Chọn các món để tổng điểm lớn nhất. So sánh tham lam theo tỉ lệ điểm/kg với tối ưu thật liệt kê toàn bộ 16 tập con.",
      "proof": "Bốn món có 2^4 = 16 tập con. Liệt kê toàn bộ: 10 tập không vượt 10 kg (kể cả tập rỗng), trong đó tốt nhất là sách + máy tính bảng = 10 kg, 22 điểm; các ứng viên gần nhất là đèn pin + máy tính bảng 20 điểm, sách + bình nước 19 điểm, đèn pin + bình nước 17 điểm, đèn pin + sách 16 điểm. Vì đã xét mọi khả năng, 22 là tối ưu thật và tham lam theo tỉ lệ thua 6 điểm. Kiểm chứng bằng chặn trên phân số: ngay cả khi được cắt máy tính bảng lấy nửa chiếc, tổng cũng chỉ 22,5, nên đáp án nguyên không thể vượt 22 — khớp với liệt kê.",
      "pseudo": "THAM LAM THEO TỈ LỆ:\n  sắp xếp đồ theo điểm/kg giảm dần\n  duyệt từng món: còn vừa ba lô thì lấy\nLIỆT KÊ TOÀN BỘ (kiểm chứng):\n  với mỗi tập con trong 16 tập con:\n    nếu tổng kg ≤ 10 và tổng điểm > kỉ lục thì ghi nhận kỉ lục",
      "python": "ten = [\"Đèn pin\", \"Sách\", \"Bình nước\", \"Máy tính bảng\"]\nnang = [3, 4, 5, 6]\ndiem = [7, 9, 10, 13]\nsuc_chua = 10\n# Tham lam theo ti le diem/kg\nti_le = [diem[i] / nang[i] for i in range(4)]\nthu_tu = sorted(range(4), key=lambda i: ti_le[i], reverse=True)\nchon_tham = []\ndung = 0\ntong_tham = 0\nfor i in thu_tu:\n    if dung + nang[i] <= suc_chua:\n        chon_tham.append(ten[i])\n        dung += nang[i]\n        tong_tham += diem[i]\n# Liet ke toan bo 16 tap con bang mat na bit\nki_luc = 0\nchon_tot = []\nnang_tot = 0\nvua = 0\nfor mat_na in range(16):\n    tong_kg = 0\n    tong_diem = 0\n    chon = []\n    for i in range(4):\n        if mat_na & (1 << i):\n            tong_kg += nang[i]\n            tong_diem += diem[i]\n            chon.append(ten[i])\n    if tong_kg <= suc_chua:\n        vua += 1\n        if tong_diem > ki_luc:\n            ki_luc = tong_diem\n            chon_tot = chon\n            nang_tot = tong_kg\nprint(f\"Tham lam theo tỉ lệ: {' + '.join(chon_tham)} — {dung} kg, {tong_tham} điểm\")\nprint(f\"Tối ưu: {' + '.join(chon_tot)} — {nang_tot} kg, {ki_luc} điểm\")\nprint(f\"Brute force xét 16 tập con, {vua} tập không vượt sức chứa (kể cả tập rỗng)\")",
      "scratch": "Tạo ba danh sách song song: «ten» (Đèn pin, Sách, Bình nước, Máy tính bảng), «nang» (3, 4, 5, 6), «diem» (7, 9, 10, 13). Tham lam: xét các món theo thứ tự đã sắp tỉ lệ (1, 2, 4, 3), nếu [da_dung] + mục tương ứng của nang ≤ 10 thì cộng khối lượng và điểm. Liệt kê: dùng bốn vòng lặp lồng nhau, mỗi biến a, b, c, d chạy 0 rồi 1 (lấy hay không lấy từng món) — 16 tổ hợp; tính tổng kg và điểm của tổ hợp, nếu vừa ba lô và điểm cao hơn biến [ki_luc] thì cập nhật ki_luc. Cuối cùng nói ki_luc (22).",
      "table": {
       "head": [
        "Cách chọn",
        "Khối lượng",
        "Điểm",
        "Ghi chú"
       ],
       "rows": [
        [
         "Đèn pin + Sách",
         "7 kg",
         "16",
         "Tham lam theo tỉ lệ, thừa 3 kg"
        ],
        [
         "Đèn pin + Bình nước",
         "8 kg",
         "17",
         ""
        ],
        [
         "Sách + Bình nước",
         "9 kg",
         "19",
         ""
        ],
        [
         "Đèn pin + Máy tính bảng",
         "9 kg",
         "20",
         ""
        ],
        [
         "Sách + Máy tính bảng",
         "10 kg",
         "22",
         "Tối ưu thật"
        ],
        [
         "Cả bốn món",
         "18 kg",
         "39",
         "Vượt sức chứa, không hợp lệ"
        ]
       ]
      },
      "variant": "Đổi sức chứa thành 8 kg: tham lam vẫn lấy đèn pin + sách = 16 điểm, tối ưu là đèn pin + bình nước = 8 kg, 17 điểm — tham lam vẫn thua nhưng chỉ 1 điểm. Tăng sức chứa lên 12 kg thì tham lam lấy đèn pin + sách + bình nước = 12 kg, 26 điểm và lần này trùng tối ưu. Thêm món thứ năm máy ảnh 2 kg — 6 điểm (tỉ lệ 3,00 cao nhất): tham lam đạt 22 điểm, tối ưu thật là đèn pin + bình nước + máy ảnh = 23 điểm. Mỗi lần đổi dữ liệu, kết luận tham lam đúng hay sai phải kiểm chứng lại từ đầu."
     },
     "scenario": "Ba lô đi dã ngoại chịu được tối đa 10 kg. Bốn món đồ tranh nhau chỗ: đèn pin 3 kg được 7 điểm hữu ích, sách 4 kg được 9 điểm, bình nước 5 kg được 10 điểm, máy tính bảng 6 kg được 13 điểm. Chọn món nào để tổng điểm cao nhất mà ba lô không quá nặng? Chọn theo cảm tính 'món nào đáng nhất mỗi ki-lô' có chắc thắng không?",
     "tht": [
      {
       "bang": "A",
       "why": "Ba lô 0/1 là bài tối ưu kinh điển của bảng A: liệt kê tập con bằng mặt nạ bit khi n nhỏ, quy hoạch động theo sức chứa khi n lớn, và luôn kiểm chứng tham lam bằng đáp án tối ưu thật."
      },
      {
       "bang": "M1",
       "why": "Chặn trên phân số 22,5 chứng minh đáp án nguyên không thể vượt 22 là tư duy chặn trên — xây dựng đạt chặn trong tối ưu tổ hợp."
      },
      {
       "bang": "D1",
       "why": "Túi đồ nhân vật trong trò chơi Scratch cũng có giới hạn sức chứa: chọn vật phẩm nào mang theo là bài toán ba lô ngay trong thiết kế game."
      }
     ],
     "title": "Ba lô chọn đồ",
     "model": "knapsack",
     "status": "sau",
     "slug": "ba-lo-chon-do"
    },
    {
     "code": "6.4",
     "exercises": [
      {
       "hint": "Thứ tự kết thúc: A, C, B, D, E, F (D và E cùng kết thúc 12 giờ). Chọn buổi bắt đầu không sớm hơn giờ phòng trống.",
       "level": "Dễ",
       "task": "Sáu buổi đăng kí: A 8–9, B 8–11, C 9–10, D 10–12, E 11–12, F 12–13. Sắp xếp theo giờ kết thúc rồi chạy thuật toán bằng tay: lịch chọn gồm những buổi nào?"
      },
      {
       "hint": "Buổi dài nhất là A 4 giờ. Sau khi chọn A, chỉ còn E và G xếp được.",
       "level": "Trung bình",
       "task": "Với dữ liệu bài mẫu, chạy tham lam 'dài nhất trước' (mỗi lần chọn buổi dài nhất còn không trùng với các buổi đã chọn). Được bao nhiêu buổi? Vì sao tiêu chí này thua kết thúc sớm nhất?"
      },
      {
       "hint": "Thử A 8–11, B 10–12 (ngắn nhất, 2 giờ), C 11–14: ngắn nhất trước chọn B rồi không xếp thêm được buổi nào, trong khi A + C được 2 buổi.",
       "level": "Nâng cao",
       "task": "Một bạn đề xuất tiêu chí 'ngắn nhất trước'. Hãy tìm dữ liệu mà tiêu chí này thua tối ưu, hoặc chứng minh nó luôn đúng. Gợi ý: một buổi rất ngắn nằm giữa hai buổi dài có thể chặn cả hai."
      },
      {
       "hint": "100 buổi có 2^100 tập con, không máy nào liệt kê nổi; tham lam chỉ sắp xếp rồi duyệt một lượt.",
       "level": "Chuyên sâu",
       "task": "Viết chương trình Python đọc danh sách buổi (mã, bắt đầu, kết thúc), in lịch theo thuật toán kết thúc sớm nhất và kiểm chứng bằng liệt kê toàn bộ khi số buổi ≤ 15. Giải thích vì sao khi số buổi lên 100, liệt kê toàn bộ không còn dùng được nhưng thuật toán tham lam vẫn chạy tức thì."
      }
     ],
     "goal": "Hiểu bài toán xếp lịch nhiều hoạt động nhất không trùng nhau và thuật toán tham lam tối ưu của nó: sắp xếp theo giờ kết thúc tăng dần, duyệt và chọn buổi bắt đầu không sớm hơn giờ kết thúc của buổi đã chọn cuối cùng. Biết vì sao tiêu chí 'kết thúc sớm nhất' đúng còn 'bắt đầu sớm nhất' và 'dài nhất trước' thì sai.",
     "grades": [
      4,
      5
     ],
     "links": [
      "6.1",
      "2.6",
      "6.5"
     ],
     "misconception": {
      "right": "Buổi triển lãm bắt đầu sớm nhất (8 giờ) và dài nhất (4 giờ) nhưng chiếm phòng tới 12 giờ, chặn mất ba buổi ngắn 9–10, 10–11, 11–12. Tiêu chí đúng là kết thúc sớm nhất: buổi xong sớm để lại nhiều thời gian nhất cho các buổi còn lại.",
      "wrong": "Ưu tiên buổi bắt đầu sớm nhất (hoặc buổi dài nhất) thì xếp được nhiều buổi nhất."
     },
     "predict": {
      "answer": 1,
      "explain": "Sắp xếp theo giờ kết thúc: B xong lúc 10 giờ là sớm nhất nên được chọn đầu tiên, dù A bắt đầu sớm hơn. Chọn B để lại toàn bộ thời gian từ 10 giờ trở đi cho các buổi sau.",
      "options": [
       "A Triển lãm 8–12, vì bắt đầu sớm nhất",
       "B Đọc sách 9–10, vì kết thúc sớm nhất",
       "E Robot 12–14, vì bắt đầu đúng giữa buổi"
      ],
      "q": "Theo thuật toán kết thúc sớm nhất, buổi đầu tiên được chọn vào lịch là buổi nào?"
     },
     "sample": {
      "formula": "Sắp xếp các buổi theo giờ kết thúc tăng dần; chọn buổi đầu tiên; sau đó chọn buổi tiếp theo có giờ bắt đầu ≥ giờ kết thúc của buổi vừa chọn. Chi phí: sắp xếp O(n log n) + duyệt một lượt O(n). Với 7 buổi, thuật toán xét đúng 7 buổi sau khi sắp xếp.",
      "frames": [
       {
        "caption": "Buổi A dài 4 giờ chồng lên cả B, C, D. Chọn A là mất ba buổi ngắn.",
        "hi": [],
        "items": [
         "A 8–12",
         "B 9–10",
         "C 10–11",
         "D 11–12",
         "E 12–14",
         "F 13–15",
         "G 14–16"
        ],
        "label": "Hình A — Bảy buổi đăng kí",
        "type": "timeline",
        "min": 8,
        "max": 16,
        "events": [
         {
          "label": "A Triển lãm",
          "start": 8,
          "end": 12,
          "selected": false
         },
         {
          "label": "B Đọc sách",
          "start": 9,
          "end": 10,
          "selected": false
         },
         {
          "label": "C Kể chuyện",
          "start": 10,
          "end": 11,
          "selected": false
         },
         {
          "label": "D Cờ vua",
          "start": 11,
          "end": 12,
          "selected": false
         },
         {
          "label": "E Robot",
          "start": 12,
          "end": 14,
          "selected": false
         },
         {
          "label": "F Âm nhạc",
          "start": 13,
          "end": 15,
          "selected": false
         },
         {
          "label": "G Khoa học",
          "start": 14,
          "end": 16,
          "selected": false
         }
        ]
       },
       {
        "caption": "Thứ tự xét: B, C, D, A, E, F, G. Buổi kết thúc sớm nhất được xét và chọn trước.",
        "hi": [
         1
        ],
        "items": [
         "B kết thúc 10",
         "C kết thúc 11",
         "D kết thúc 12",
         "A kết thúc 12",
         "E kết thúc 14",
         "F kết thúc 15",
         "G kết thúc 16"
        ],
        "label": "Hình B — Sắp xếp theo giờ kết thúc",
        "type": "timeline",
        "min": 8,
        "max": 16,
        "events": [
         {
          "label": "A Triển lãm",
          "start": 8,
          "end": 12,
          "selected": false
         },
         {
          "label": "B Đọc sách",
          "start": 9,
          "end": 10,
          "selected": true
         },
         {
          "label": "C Kể chuyện",
          "start": 10,
          "end": 11,
          "selected": false
         },
         {
          "label": "D Cờ vua",
          "start": 11,
          "end": 12,
          "selected": false
         },
         {
          "label": "E Robot",
          "start": 12,
          "end": 14,
          "selected": false
         },
         {
          "label": "F Âm nhạc",
          "start": 13,
          "end": 15,
          "selected": false
         },
         {
          "label": "G Khoa học",
          "start": 14,
          "end": 16,
          "selected": false
         }
        ]
       },
       {
        "caption": "B xong 10 giờ, C bắt đầu đúng 10 giờ nên chọn được; tương tự D. A bắt đầu 8 giờ, sớm hơn giờ phòng trống 12 giờ nên bị loại.",
        "hi": [
         1,
         2,
         3
        ],
        "items": [
         "B 9–10 ✓",
         "C 10–11 ✓",
         "D 11–12 ✓",
         "A 8–12 ✗ trùng"
        ],
        "label": "Hình C — Chọn B, C, D nối tiếp",
        "type": "timeline",
        "min": 8,
        "max": 16,
        "events": [
         {
          "label": "A Triển lãm",
          "start": 8,
          "end": 12,
          "selected": false
         },
         {
          "label": "B Đọc sách",
          "start": 9,
          "end": 10,
          "selected": true
         },
         {
          "label": "C Kể chuyện",
          "start": 10,
          "end": 11,
          "selected": true
         },
         {
          "label": "D Cờ vua",
          "start": 11,
          "end": 12,
          "selected": true
         },
         {
          "label": "E Robot",
          "start": 12,
          "end": 14,
          "selected": false
         },
         {
          "label": "F Âm nhạc",
          "start": 13,
          "end": 15,
          "selected": false
         },
         {
          "label": "G Khoa học",
          "start": 14,
          "end": 16,
          "selected": false
         }
        ]
       },
       {
        "caption": "Tiếp tục: E 12–14 chọn được, F 13–15 trùng E nên bỏ, G 14–16 chọn được. Tổng 5 buổi, bằng tối ưu liệt kê toàn bộ.",
        "hi": [
         1,
         2,
         3,
         4,
         6
        ],
        "items": [
         "B 9–10",
         "C 10–11",
         "D 11–12",
         "E 12–14",
         "G 14–16"
        ],
        "label": "Hình Z — Lịch tối ưu 5 buổi",
        "type": "timeline",
        "min": 8,
        "max": 16,
        "events": [
         {
          "label": "A Triển lãm",
          "start": 8,
          "end": 12,
          "selected": false
         },
         {
          "label": "B Đọc sách",
          "start": 9,
          "end": 10,
          "selected": true
         },
         {
          "label": "C Kể chuyện",
          "start": 10,
          "end": 11,
          "selected": true
         },
         {
          "label": "D Cờ vua",
          "start": 11,
          "end": 12,
          "selected": true
         },
         {
          "label": "E Robot",
          "start": 12,
          "end": 14,
          "selected": true
         },
         {
          "label": "F Âm nhạc",
          "start": 13,
          "end": 15,
          "selected": false
         },
         {
          "label": "G Khoa học",
          "start": 14,
          "end": 16,
          "selected": true
         }
        ]
       }
      ],
      "input": "buoi = [(A, 8, 12), (B, 9, 10), (C, 10, 11), (D, 11, 12), (E, 12, 14), (F, 13, 15), (G, 14, 16)] (mã, giờ bắt đầu, giờ kết thúc)",
      "output": "Kết thúc sớm nhất: B, C, D, E, G — 5 buổi\nBắt đầu sớm nhất: A, E, G — 3 buổi\nBrute force xét 128 tập con, tối ưu 5 buổi",
      "problem": "Một phòng dùng chung, 7 buổi đăng kí: A Triển lãm 8–12, B Đọc sách 9–10, C Kể chuyện 10–11, D Cờ vua 11–12, E Robot 12–14, F Âm nhạc 13–15, G Khoa học 14–16. Hai buổi được coi là không trùng nếu buổi sau bắt đầu đúng lúc buổi trước kết thúc. Xếp nhiều buổi nhất có thể. So sánh tham lam kết thúc sớm nhất với tham lam bắt đầu sớm nhất và đáp án tối ưu liệt kê toàn bộ.",
      "proof": "Vì sao kết thúc sớm nhất luôn tối ưu — lập luận trao đổi: gọi buổi đầu tiên thuật toán chọn là B (kết thúc 10 giờ, sớm nhất trong mọi buổi). Bất kì lịch tối ưu nào cũng có buổi đầu tiên kết thúc không sớm hơn 10 giờ, nên thay buổi đầu tiên đó bằng B không làm trùng các buổi còn lại và số buổi giữ nguyên. Lặp lại lập luận cho phần thời gian còn lại sau B, ta biến dần lịch tối ưu thành lịch của thuật toán mà không giảm số buổi. Kiểm chứng bằng liệt kê: 7 buổi có 128 tập con, tập không trùng lớn nhất có 5 buổi, đúng bằng kết quả thuật toán. Trong khi đó bắt đầu sớm nhất chọn A rồi chỉ còn E, G — 3 buổi; dài nhất trước cũng chọn A đầu tiên và được 3 buổi.",
      "pseudo": "Sắp xếp các buổi theo giờ kết thúc tăng dần\nlich ← rỗng; phong_trong_tu ← 0\nLặp qua từng buổi theo thứ tự đã sắp:\n  nếu giờ bắt đầu của buổi ≥ phong_trong_tu:\n    thêm buổi vào lich; phong_trong_tu ← giờ kết thúc của buổi\nKết quả: lich có nhiều buổi nhất có thể",
      "python": "buoi = [(\"A\", 8, 12), (\"B\", 9, 10), (\"C\", 10, 11), (\"D\", 11, 12),\n        (\"E\", 12, 14), (\"F\", 13, 15), (\"G\", 14, 16)]\n# Tham lam ket thuc som nhat\nlich = []\nphong_trong = 0\nfor ma, bat_dau, ket_thuc in sorted(buoi, key=lambda b: b[2]):\n    if bat_dau >= phong_trong:\n        lich.append(ma)\n        phong_trong = ket_thuc\n# Tham lam bat dau som nhat de so sanh\nlich_som = []\nphong_trong = 0\nfor ma, bat_dau, ket_thuc in sorted(buoi, key=lambda b: b[1]):\n    if bat_dau >= phong_trong:\n        lich_som.append(ma)\n        phong_trong = ket_thuc\n# Liet ke toan bo 128 tap con de kiem chung toi uu\ntot_nhat = 0\nfor mat_na in range(128):\n    chon = [buoi[i] for i in range(7) if mat_na & (1 << i)]\n    hop_le = True\n    for i in range(len(chon)):\n        for j in range(i + 1, len(chon)):\n            if chon[i][1] < chon[j][2] and chon[j][1] < chon[i][2]:\n                hop_le = False\n    if hop_le and len(chon) > tot_nhat:\n        tot_nhat = len(chon)\nprint(f\"Kết thúc sớm nhất: {', '.join(lich)} — {len(lich)} buổi\")\nprint(f\"Bắt đầu sớm nhất: {', '.join(lich_som)} — {len(lich_som)} buổi\")\nprint(f\"Brute force xét 128 tập con, tối ưu {tot_nhat} buổi\")",
      "scratch": "Tạo ba danh sách song song «ma», «bat_dau», «ket_thuc» đã sắp xếp sẵn theo giờ kết thúc: B, C, D, A, E, F, G với giờ bắt đầu 9, 10, 11, 8, 12, 13, 14 và giờ kết thúc 10, 11, 12, 12, 14, 15, 16. Đặt [phong_trong] thành 0 và [so_buoi] thành 0. Lặp i từ 1 tới 7: nếu mục i của bat_dau ≥ phong_trong thì tăng so_buoi thêm 1, đặt phong_trong thành mục i của ket_thuc và thêm mục i của ma vào danh sách «lich». Cuối cùng nói so_buoi (5) và lich (B, C, D, E, G).",
      "table": {
       "head": [
        "Buổi xét (theo giờ kết thúc)",
        "Giờ",
        "Quyết định",
        "Phòng trống từ"
       ],
       "rows": [
        [
         "B Đọc sách",
         "9–10",
         "Chọn",
         "10 giờ"
        ],
        [
         "C Kể chuyện",
         "10–11",
         "Chọn",
         "11 giờ"
        ],
        [
         "D Cờ vua",
         "11–12",
         "Chọn",
         "12 giờ"
        ],
        [
         "A Triển lãm",
         "8–12",
         "Bỏ (bắt đầu trước 12 giờ)",
         "12 giờ"
        ],
        [
         "E Robot",
         "12–14",
         "Chọn",
         "14 giờ"
        ],
        [
         "F Âm nhạc",
         "13–15",
         "Bỏ (bắt đầu trước 14 giờ)",
         "14 giờ"
        ],
        [
         "G Khoa học",
         "14–16",
         "Chọn",
         "16 giờ"
        ]
       ]
      },
      "variant": "Thêm buổi H Tổng kết 16–17: thuật toán chọn thêm H, lịch tối ưu thành 6 buổi B, C, D, E, G, H. Nếu buổi A rút ngắn thành 8–9, lịch tối ưu là A, B, C, D, E, G — 6 buổi, và lần này bắt đầu sớm nhất cũng đạt tối ưu. Nhưng chỉ cần một dữ liệu như bài mẫu là đủ thấy bắt đầu sớm nhất không đáng tin, còn kết thúc sớm nhất đúng với mọi dữ liệu nhờ lập luận trao đổi."
     },
     "scenario": "Một phòng sinh hoạt chung, bảy câu lạc bộ đăng kí giờ trong cùng một buổi sáng: triển lãm 8–12 giờ chiếm phòng rất lâu, trong khi đọc sách 9–10, kể chuyện 10–11, cờ vua 11–12 nối tiếp nhau gọn gàng. Ban tổ chức muốn xếp được nhiều buổi nhất mà không buổi nào trùng giờ. Ưu tiên buổi bắt đầu sớm nhất, buổi dài nhất, hay buổi kết thúc sớm nhất?",
     "tht": [
      {
       "bang": "A",
       "why": "Xếp lịch không trùng là bài tham lam kinh điển của bảng A: sắp xếp theo một tiêu chí rồi duyệt một lượt, kèm yêu cầu giải thích vì sao tiêu chí đó đúng."
      },
      {
       "bang": "M1",
       "why": "Lập luận trao đổi — thay buổi đầu tiên của lịch tối ưu bằng buổi kết thúc sớm nhất mà không giảm số buổi — là kĩ thuật chứng minh tối ưu quan trọng trong toán tổ hợp."
      },
      {
       "bang": "D1",
       "why": "Xếp lượt chơi, lịch sự kiện trong trò chơi Scratch cũng cần tránh trùng thời gian; tiêu chí kết thúc sớm nhất giúp xếp được nhiều sự kiện nhất."
      }
     ],
     "title": "Xếp lịch không trùng",
     "model": "intervalSchedule",
     "status": "sau",
     "slug": "xep-lich-khong-trung"
    },
    {
     "code": "6.5",
     "exercises": [
      {
       "hint": "dp[0]=0, dp[1]=3, dp[2]=4+min(3,0)=4. Tiếp tục tới dp[4]; đáp án rẻ nhất là 8.",
       "level": "Dễ",
       "task": "Cầu thang 4 bậc chi phí c = [3, 4, 5, 4], mỗi bước leo 1 hoặc 2 bậc. Điền bảng dp[0..4] bằng tay và cho biết chi phí rẻ nhất cùng đường leo đạt được nó."
      },
      {
       "hint": "Tham lam nhảy thẳng lên bậc 2 tốn 2 vì rẻ hơn bậc 1 tốn 4. DP cho đáp án 11 và lần này tham lam cũng đạt 11 — tham lam không phải lúc nào cũng sai.",
       "level": "Trung bình",
       "task": "Với c = [4, 2, 5, 3, 6] (5 bậc), tính đường leo tham lam chọn bậc rẻ hơn trước mắt và đường tối ưu bằng DP. Hai cách có trùng nhau không?"
      },
      {
       "hint": "Đường tới bậc n đến từ bậc n−1 hoặc n−2, nên số đường cộng lại như Fibonacci: bậc 8 có 34 đường, bậc 20 có 10 946 đường.",
       "level": "Nâng cao",
       "task": "Số đường leo hợp lệ tới bậc n (bước 1 hoặc 2) thỏa mãn truy hồi nào? Tính số đường tới bậc 8, 10, 20 và giải thích vì sao liệt kê toàn bộ không dùng được khi n = 50, trong khi DP vẫn dễ dàng."
      },
      {
       "hint": "Phiên bản 3 bước chỉ sửa min thành ba số dp[i−1], dp[i−2], dp[i−3] (bỏ qua chỉ số âm); đáp án bài mẫu giảm từ 15 xuống 13.",
       "level": "Chuyên sâu",
       "task": "Viết chương trình Python giải bài leo cầu thang cho chi phí bất kì, in bảng dp, đường tối ưu và so sánh với tham lam. Mở rộng: cho phép leo 1, 2 hoặc 3 bậc. Chạy thử cả hai phiên bản trên dữ liệu bài mẫu và giải thích chỗ sửa trong công thức truy hồi."
      }
     ],
     "goal": "Hiểu quy hoạch động: chia bài toán thành các bài con nhỏ hơn chồng lên nhau, tính đáp án bài con một lần, lưu vào bảng và tái dùng. Nắm công thức truy hồi dp[i] = chi phí bậc i + min(dp[i−1], dp[i−2]), cách truy vết đường đi tối ưu, và vì sao DP cho đáp án tối ưu thật với chi phí tuyến tính.",
     "grades": [
      5
     ],
     "links": [
      "6.2",
      "6.3",
      "4.6",
      "6.6"
     ],
     "misconception": {
      "right": "Liệt kê phải xét 34 đường leo hợp lệ tới bậc 8 và số đường tăng gấp đôi theo cấp số nhân khi cầu thang dài ra. Quy hoạch động chỉ tính 9 ô dp[0..8], mỗi ô dùng lại hai ô trước đã tính, nên tổng công việc tăng tuyến tính mà đáp án vẫn tối ưu thật.",
      "wrong": "Quy hoạch động chỉ là thử mọi đường đi rồi chọn đường rẻ nhất, giống liệt kê toàn bộ."
     },
     "predict": {
      "answer": 1,
      "explain": "Ghé bậc 1 rồi lên bậc 2 tốn 2 + 3 = 5, trong khi nhảy thẳng từ mặt đất lên bậc 2 chỉ tốn 3. Bậc rẻ trước mắt làm tăng số lần đặt chân. Đường tối ưu 0 → 2 → 4 → 6 → 8 bỏ qua mọi bậc lẻ.",
      "options": [
       "Có, vì bậc 1 rẻ nhất nên chắc chắn nên ghé",
       "Không, nhảy thẳng lên bậc 2 rẻ hơn về tổng thể",
       "Không biết được nếu chưa thử hết mọi đường"
      ],
      "q": "Bậc 1 tốn 2, rẻ hơn bậc 2 tốn 3. Đường leo tối ưu tới bậc 8 có đặt chân lên bậc 1 không?"
     },
     "sample": {
      "formula": "dp[0] = 0, dp[1] = c[1] = 2; với i ≥ 2: dp[i] = c[i] + min(dp[i−1], dp[i−2]). Đáp án là dp[8] = 15. Bảng có 9 ô, mỗi ô một phép so sánh và một phép cộng: chi phí O(n) thời gian, O(n) bộ nhớ cho bảng.",
      "frames": [
       {
        "caption": "Tám bậc với chi phí đặt chân 2, 3, 4, 3, 5, 4, 6, 5. Mỗi bước leo 1 hoặc 2 bậc, bỏ qua bậc nào thì không tốn chi phí của bậc đó.",
        "hi": [
         0
        ],
        "items": [
         2,
         3,
         4,
         3,
         5,
         4,
         6,
         5
        ],
        "label": "Hình A — Chi phí từng bậc",
        "type": "bars",
        "labels": [
         1,
         2,
         3,
         4,
         5,
         6,
         7,
         8
        ]
       },
       {
        "caption": "dp[2] = 3 + min(dp[1], dp[0]) = 3 + 0 = 3: nhảy thẳng rẻ hơn ghé bậc 1. dp[4] = 3 + min(dp[3], dp[2]) = 3 + 3 = 6.",
        "hi": [
         2,
         4
        ],
        "items": [
         "dp[0]=0",
         "dp[1]=2",
         "dp[2]=3",
         "dp[3]=6",
         "dp[4]=6"
        ],
        "label": "Hình B — Điền bảng dp tới bậc 4",
        "type": "table",
        "head": [
         "Bậc i",
         "dp[i]"
        ],
        "rows": [
         [
          0,
          0
         ],
         [
          1,
          2
         ],
         [
          2,
          3
         ],
         [
          3,
          6
         ],
         [
          4,
          6
         ]
        ]
       },
       {
        "caption": "dp[8] = 5 + min(dp[7], dp[6]) = 5 + min(16, 10) = 15. Mỗi ô chỉ cần hai ô ngay trước đã tính xong.",
        "hi": [
         3
        ],
        "items": [
         "dp[5]=11",
         "dp[6]=10",
         "dp[7]=16",
         "dp[8]=15"
        ],
        "label": "Hình C — Điền nốt tới bậc 8",
        "type": "table",
        "head": [
         "Bậc i",
         "dp[i]"
        ],
        "rows": [
         [
          5,
          11
         ],
         [
          6,
          10
         ],
         [
          7,
          16
         ],
         [
          8,
          15
         ]
        ]
       },
       {
        "caption": "Đi ngược từ bậc 8 theo lựa chọn đã ghi: 8 ← 6 ← 4 ← 2 ← 0. Tham lam tốn 17, DP tiết kiệm 2 năng lượng.",
        "hi": [
         4
        ],
        "items": [
         "0",
         "→ 2",
         "→ 4",
         "→ 6",
         "→ 8",
         "Chi phí 3+3+4+5 = 15"
        ],
        "label": "Hình Z — Truy vết đường tối ưu",
        "type": "flow",
        "nodes": [
         {
          "id": "0",
          "label": "Bậc 0",
          "x": 90,
          "y": 80
         },
         {
          "id": "2",
          "label": "Bậc 2",
          "x": 200,
          "y": 80
         },
         {
          "id": "4",
          "label": "Bậc 4",
          "x": 310,
          "y": 80
         },
         {
          "id": "6",
          "label": "Bậc 6",
          "x": 420,
          "y": 80
         },
         {
          "id": "8",
          "label": "Bậc 8",
          "x": 530,
          "y": 80
         }
        ],
        "edges": [
         [
          "0",
          "2",
          "+3"
         ],
         [
          "2",
          "4",
          "+3"
         ],
         [
          "4",
          "6",
          "+4"
         ],
         [
          "6",
          "8",
          "+5"
         ]
        ],
        "activeEdges": [
         [
          "0",
          "2"
         ],
         [
          "2",
          "4"
         ],
         [
          "4",
          "6"
         ],
         [
          "6",
          "8"
         ]
        ],
        "viewBox": "0 0 620 170"
       }
      ],
      "input": "c = [2, 3, 4, 3, 5, 4, 6, 5] (chi phí đặt chân lên bậc 1..8); mỗi bước leo 1 hoặc 2 bậc",
      "output": "Tham lam: 0 → 1 → 2 → 4 → 6 → 8, chi phí 17\nQuy hoạch động: 0 → 2 → 4 → 6 → 8, chi phí 15\nBảng dp: [0, 2, 3, 6, 6, 11, 10, 16, 15]\nBrute force kiểm chứng: 34 đường hợp lệ, chi phí nhỏ nhất 15",
      "problem": "Leo từ mặt đất (bậc 0) tới bậc 8, mỗi bước leo 1 hoặc 2 bậc. Đặt chân lên bậc i tốn năng lượng c[i] với c = [2, 3, 4, 3, 5, 4, 6, 5] cho các bậc 1 tới 8. Tìm tổng năng lượng nhỏ nhất và đường leo đạt được nó. So sánh với leo tham lam chọn bậc rẻ hơn ngay trước mắt, và kiểm chứng bằng liệt kê toàn bộ đường leo.",
      "proof": "Tính tối ưu con: đường leo rẻ nhất tới bậc i phải tới từ bậc i−1 hoặc i−2, và đoạn đường tới bậc trước đó cũng phải là rẻ nhất có thể — nếu có đoạn rẻ hơn, thay vào sẽ được đường tới i rẻ hơn, mâu thuẫn. Vậy dp[i] = c[i] + min(dp[i−1], dp[i−2]) là đúng, và điền bảng từ bậc thấp tới cao cho dp[8] = 15 là tối ưu thật. Kiểm chứng độc lập bằng liệt kê: có đúng 34 đường leo hợp lệ (số đường thỏa mãn cùng truy hồi Fibonacci), đường rẻ nhất tốn 15, khớp DP. Tham lam chọn bậc rẻ hơn trước mắt đi 0 → 1 → 2 → 4 → 6 → 8 tốn 2+3+3+4+5 = 17, thua 2 vì ghé bậc 1 rẻ mà thừa.",
      "pseudo": "dp[0] ← 0; dp[1] ← c[1]\nLặp i từ 2 tới n:\n  nếu dp[i−1] ≤ dp[i−2] thì dp[i] ← c[i] + dp[i−1], ghi nhớ đến từ i−1\n  nếu không dp[i] ← c[i] + dp[i−2], ghi nhớ đến từ i−2\nTruy vết ngược từ bậc n về 0 theo ghi nhớ để lấy đường leo",
      "python": "c = [2, 3, 4, 3, 5, 4, 6, 5]\nn = len(c)\n# Leo tham lam: chon bac re hon ngay truoc mat\nvi_tri = 0\nduong_tham = [0]\nchi_phi_tham = 0\nwhile vi_tri < n:\n    lua_chon = [vi_tri + 1]\n    if vi_tri + 2 <= n:\n        lua_chon.append(vi_tri + 2)\n    buoc = min(lua_chon, key=lambda b: c[b - 1])\n    chi_phi_tham += c[buoc - 1]\n    duong_tham.append(buoc)\n    vi_tri = buoc\n# Quy hoach dong\ndp = [0] * (n + 1)\ndp[1] = c[0]\nden_tu = [None] * (n + 1)\nden_tu[1] = 0\nfor i in range(2, n + 1):\n    if dp[i - 1] <= dp[i - 2]:\n        dp[i] = c[i - 1] + dp[i - 1]\n        den_tu[i] = i - 1\n    else:\n        dp[i] = c[i - 1] + dp[i - 2]\n        den_tu[i] = i - 2\nduong = []\ni = n\nwhile i is not None:\n    duong.append(i)\n    i = den_tu[i]\nduong.reverse()\n# Liet ke toan bo de kiem chung\nso_duong = 0\nre_nhat = 999\nfor mat_na in range(1 << n):\n    duong_thu = [0] + [i + 1 for i in range(n) if mat_na & (1 << i)]\n    if duong_thu[-1] != n:\n        continue\n    if all(duong_thu[k + 1] - duong_thu[k] in (1, 2) for k in range(len(duong_thu) - 1)):\n        so_duong += 1\n        re_nhat = min(re_nhat, sum(c[b - 1] for b in duong_thu[1:]))\nprint(f\"Tham lam: {' → '.join(map(str, duong_tham))}, chi phí {chi_phi_tham}\")\nprint(f\"Quy hoạch động: {' → '.join(map(str, duong))}, chi phí {dp[n]}\")\nprint(f\"Bảng dp: {dp}\")\nprint(f\"Brute force kiểm chứng: {so_duong} đường hợp lệ, chi phí nhỏ nhất {re_nhat}\")",
      "scratch": "Tạo danh sách «c» chứa 2, 3, 4, 3, 5, 4, 6, 5 và danh sách «dp» có 9 mục (mục 1 ứng với bậc 0 vì Scratch đếm từ 1). Đặt mục 1 của dp thành 0, mục 2 thành mục 1 của c. Lặp i từ 2 tới 8: so sánh mục i của dp (ứng với dp[i−1]) và mục i−1 của dp (ứng với dp[i−2]), lấy số nhỏ hơn cộng với mục i của c, ghi vào mục i+1 của dp. Cuối cùng nói mục 9 của dp (15). Lệch chỉ số +1 giữa bậc và vị trí trong danh sách là chỗ phải cẩn thận nhất.",
      "table": {
       "head": [
        "Bậc i",
        "c[i]",
        "dp[i] = c[i] + min(dp[i−1], dp[i−2])",
        "Đến từ"
       ],
       "rows": [
        [
         "0",
         "—",
         "0",
         "Mặt đất"
        ],
        [
         "1",
         "2",
         "2",
         "0"
        ],
        [
         "2",
         "3",
         "3 + min(2, 0) = 3",
         "0 (nhảy thẳng)"
        ],
        [
         "3",
         "4",
         "4 + min(3, 2) = 6",
         "1"
        ],
        [
         "4",
         "3",
         "3 + min(6, 3) = 6",
         "2"
        ],
        [
         "5",
         "5",
         "5 + min(6, 6) = 11",
         "3 hoặc 4"
        ],
        [
         "6",
         "4",
         "4 + min(11, 6) = 10",
         "4"
        ],
        [
         "7",
         "6",
         "6 + min(10, 11) = 16",
         "5"
        ],
        [
         "8",
         "5",
         "5 + min(16, 10) = 15",
         "6"
        ]
       ]
      },
      "variant": "Cho phép leo cả 3 bậc một bước: công thức thành dp[i] = c[i] + min(dp[i−1], dp[i−2], dp[i−3]), đáp án giảm xuống 13 với đường 0 → 3 → 6 → 8 (4 + 4 + 5). Kéo dài cầu thang lên 30 bậc: số đường liệt kê là hơn 1,3 triệu, còn bảng DP chỉ có 31 ô. Đó là sức mạnh của quy hoạch động: bài con chồng nhau được tính một lần rồi tái dùng, thay vì tính lại trong từng đường đi."
     },
     "scenario": "Cầu thang 8 bậc, mỗi bậc đặt chân lên tốn một lượng năng lượng ghi sẵn: bậc 1 tốn 2, bậc 2 tốn 3, bậc 3 tốn 4, bậc 4 tốn 3, bậc 5 tốn 5, bậc 6 tốn 4, bậc 7 tốn 6, bậc 8 tốn 5. Mỗi bước leo 1 hoặc 2 bậc. Leo tham lam cứ chọn bậc rẻ hơn ngay trước mắt tốn 17 năng lượng; cách leo tối ưu chỉ tốn 15. Làm sao máy tính tìm được cách leo rẻ nhất mà không thử hết mọi đường?",
     "tht": [
      {
       "bang": "A",
       "why": "Quy hoạch động một chiều với truy hồi dp[i] từ dp[i−1], dp[i−2] là dạng bài nền tảng của bảng A, cùng họ với đổi tiền và ba lô ở các nút trước."
      },
      {
       "bang": "M1",
       "why": "Tính tối ưu con và truy hồi Fibonacci của số đường đi nối quy hoạch động với dãy số và chứng minh quy nạp trong toán."
      }
     ],
     "title": "Quy hoạch động",
     "model": "dynamicProgramming",
     "status": "sau",
     "slug": "quy-hoach-dong"
    },
    {
     "code": "6.6",
     "exercises": [
      {
       "hint": "Hỏi q lần: không bảng 98q bước, bảng đầy đủ 99 + q bước. Giải bất phương trình 99 + q < 98q.",
       "level": "Dễ",
       "task": "Tính tổng chi phí ba chiến lược trong bài mẫu khi chỉ hỏi 1 lần và khi hỏi 2 lần. Từ lần hỏi thứ mấy bảng đầy đủ bắt đầu thắng cách không bảng?"
      },
      {
       "hint": "Dựng bảng tốn 999 phép cộng; không bảng mỗi lần 998 phép cộng; bảng đầy đủ 1 001 ô; bảng mốc 101 ô, mỗi lần hỏi tối đa 10 bước.",
       "level": "Trung bình",
       "task": "Bảng dựng tới n_max = 1000, câu hỏi là tổng 1 + ... + 999, hỏi 10 lần. Tính chi phí và bộ nhớ của ba chiến lược (bảng mốc vẫn mỗi 10). Chiến lược nào thắng, và bộ nhớ phải trả là bao nhiêu?"
      },
      {
       "hint": "Mốc cách nhau d cần khoảng 100/d + 1 ô và mỗi lần hỏi tối đa d bước. Thử d = 5: 21 ô, tối đa 5 bước mỗi lần hỏi.",
       "level": "Nâng cao",
       "task": "Bộ nhớ chỉ chứa được 25 ô. Với n_max = 100, nên lưu mốc cách nhau bao nhiêu để vừa bộ nhớ mà mỗi lần hỏi vẫn nhanh? Tính số ô và số bước tối đa mỗi lần hỏi cho khoảng cách mốc em chọn, so với mốc mỗi 10."
      },
      {
       "hint": "Tổng chi phí = dựng + q × mỗi lần hỏi. Điểm hòa vốn là q nhỏ nhất làm chi phí bảng nhỏ hơn chi phí tính lại.",
       "level": "Chuyên sâu",
       "task": "Viết chương trình Python nhận n_max, n_hoi, số lần hỏi và khoảng cách mốc, in chi phí cùng bộ nhớ của ba chiến lược và kết luận chiến lược thắng. Chạy thử với vài bộ số, trong đó có trường hợp hỏi đúng 1 lần, và giải thích điểm hòa vốn bằng công thức tổng chi phí."
      }
     ],
     "goal": "Hiểu đánh đổi thời gian – bộ nhớ: tốn thêm bộ nhớ lưu kết quả tính sẵn (bảng tiền tố, chỉ mục, bộ nhớ đệm, bảng DP) để trả lời nhanh hơn, và biết tính điểm hòa vốn theo số lần tra cứu. Biết cả phương án trung gian lưu mốc thưa để cân bằng hai phía.",
     "grades": [
      5
     ],
     "links": [
      "3.6",
      "3.3",
      "6.5",
      "4.6"
     ],
     "misconception": {
      "right": "Dựng bảng tốn 99 phép cộng và 101 ô nhớ trước khi trả lời được câu đầu tiên. Chỉ hỏi một lần, tính thẳng tốn 98 bước còn dựng bảng rồi tra tốn 100 bước — lưu sẵn thua. Bảng chỉ thắng khi được tra đủ nhiều lần để bù công dựng.",
      "wrong": "Cứ lưu sẵn thật nhiều kết quả thì chương trình luôn tốt hơn, vì tra cứu nhanh hơn tính lại."
     },
     "predict": {
      "answer": 1,
      "explain": "Tính thẳng: 98 phép cộng. Bảng đầy đủ: 99 phép cộng dựng bảng + 1 lần tra = 100 bước. Bảng mốc: 99 + 10 = 109 bước. Hỏi một lần thì đừng dựng bảng.",
      "options": [
       "Dựng bảng đầy đủ tới 100 rồi tra",
       "Tính thẳng 98 phép cộng",
       "Dựng bảng mốc mỗi 10 rồi cộng bù"
      ],
      "q": "Chỉ cần trả lời đúng một lần tổng 1 + ... + 99. Cách nào tốn ít bước nhất?"
     },
     "sample": {
      "formula": "Tổng chi phí = chi phí dựng + số lần hỏi × chi phí mỗi lần hỏi. Không bảng: 0 + 10×98 = 980. Bảng đầy đủ: 99 + 10×1 = 109, bộ nhớ 101 ô. Bảng mốc: 99 + 10×10 = 199, bộ nhớ 11 ô. Điểm hòa vốn của bảng đầy đủ: 99 + q < 98q khi q ≥ 2.",
      "frames": [
       {
        "caption": "Đáp án không đổi giữa các lần hỏi. Tính lại từ đầu là lặp lại đúng một công việc 10 lần.",
        "hi": [
         0
        ],
        "items": [
         "1 + 2 + ... + 99 = ?",
         "Hỏi 10 lần"
        ],
        "label": "Hình A — Một câu hỏi, hỏi 10 lần",
        "type": "table",
        "head": [
         "Câu hỏi",
         "Số lần hỏi"
        ],
        "rows": [
         [
          "1 + 2 + ... + 99 = ?",
          10
         ]
        ]
       },
       {
        "caption": "Mỗi lần 98 phép cộng (cộng 2..99 vào 1), 10 lần là 980 bước, nhưng không tốn ô nhớ nào để lưu bảng.",
        "hi": [
         1
        ],
        "items": [
         98,
         980
        ],
        "label": "Hình B — Không bảng: tính lại mỗi lần",
        "type": "bars",
        "labels": [
         "1 lần",
         "10 lần"
        ]
       },
       {
        "caption": "S[k] = S[k−1] + k tính một lần cho mọi k. Sau đó mỗi câu hỏi chỉ là một lần tra ô S[99] = 4950.",
        "hi": [
         2
        ],
        "items": [
         "Dựng bảng: 99 phép cộng",
         "Mỗi lần tra: 1 bước",
         "Tổng 10 lần: 109 bước",
         "Bộ nhớ: 101 ô"
        ],
        "label": "Hình C — Bảng đầy đủ S[0..100]",
        "type": "table",
        "head": [
         "Bảng đầy đủ",
         "Chi phí/bộ nhớ"
        ],
        "rows": [
         [
          "Dựng bảng",
          "99 phép cộng"
         ],
         [
          "Mỗi lần tra",
          "1 bước"
         ],
         [
          "Tổng 10 lần",
          "109 bước"
         ],
         [
          "Bộ nhớ",
          "101 ô"
         ]
        ]
       },
       {
        "caption": "Chỉ 11 ô nhớ thay vì 101, đổi lại mỗi lần hỏi tốn tối đa 10 bước. Chậm hơn bảng đầy đủ, nhanh hơn hẳn tính lại, nhẹ bộ nhớ nhất trong hai cách lưu sẵn.",
        "hi": [
         0,
         3
        ],
        "items": [
         "Lưu 11 mốc S[0], S[10], ..., S[100]",
         "Tra S[90] = 4095",
         "Cộng bù 91..99: 9 phép cộng",
         "Tổng 10 lần: 199 bước"
        ],
        "label": "Hình Z — Bảng mốc mỗi 10: cân bằng",
        "type": "table",
        "head": [
         "Bảng mốc",
         "Chi phí/bộ nhớ"
        ],
        "rows": [
         [
          "Lưu mốc",
          "S[0], S[10], ..., S[100]"
         ],
         [
          "Tra S[90]",
          "4095"
         ],
         [
          "Cộng bù 91..99",
          "9 phép cộng"
         ],
         [
          "Tổng 10 lần",
          "199 bước"
         ]
        ]
       }
      ],
      "input": "n_max = 100 (bảng dựng tới 100), cau_hoi = 1 + 2 + ... + 99, so_lan_hoi = 10",
      "output": "Đáp án 1 + 2 + ... + 99 = 4950\nKhông bảng: 980 bước, 0 ô nhớ thêm\nBảng đầy đủ: 109 bước, 101 ô nhớ\nMốc mỗi 10: 199 bước, 11 ô nhớ",
      "problem": "Cần trả lời 10 lần cùng một câu hỏi: tổng S = 1 + 2 + ... + 99. So sánh ba chiến lược, đếm mỗi phép cộng hoặc lần tra bảng là một bước: (1) không bảng, tính lại từ đầu mỗi lần; (2) bảng đầy đủ S[0..100] tính sẵn, mỗi lần tra một ô; (3) bảng mốc chỉ lưu S[0], S[10], ..., S[100], mỗi lần tra mốc gần nhất rồi cộng bù các số còn lại.",
      "proof": "Đáp án kiểm chứng bằng công thức Gauss: 1 + ... + 99 = 99×100/2 = 4 950, khớp ô S[99] trong bảng và khớp mốc S[90] + (91+...+99) = 4 095 + 855 = 4 950. Đếm bước: dựng bảng cần 99 phép cộng vì S[0]=0, S[1]=1 có sẵn, mỗi ô S[2..100] một phép cộng. Hỏi 1 lần: không bảng 98 bước thắng bảng đầy đủ 100 bước. Hỏi 2 lần: không bảng 196, bảng đầy đủ 101 — bảng bắt đầu thắng và càng hỏi nhiều càng thắng đậm (100 lần: 9 800 so với 199). Kết luận không phải 'lưu sẵn luôn tốt' mà là: lưu sẵn đáng giá khi số lần dùng lại đủ lớn để bù chi phí dựng và bộ nhớ bỏ ra.",
      "pseudo": "KHÔNG BẢNG: mỗi lần hỏi, cộng 2..99 vào 1 (98 phép cộng)\nBẢNG ĐẦY ĐỦ:\n  S[0] ← 0; S[1] ← 1\n  Lặp k từ 2 tới 100: S[k] ← S[k−1] + k\n  Mỗi lần hỏi: trả lời S[99] (1 lần tra)\nBẢNG MỐC: chỉ giữ S[0], S[10], ..., S[100]; mỗi lần hỏi tra mốc gần nhất rồi cộng bù",
      "python": "n_max = 100\nn_hoi = 99\nso_lan_hoi = 10\n# Dung bang day du S[0..100], dem so phep cong\nbang = [0, 1]\nbuoc_dung = 0\nfor k in range(2, n_max + 1):\n    bang.append(bang[-1] + k)\n    buoc_dung += 1\ndap_an = bang[n_hoi]\n# Khong bang: moi lan tinh lai tu dau\ntong = 1\nbuoc_moi_lan = 0\nfor i in range(2, n_hoi + 1):\n    tong += i\n    buoc_moi_lan += 1\n# Bang moc moi 10: tra moc gan nhat roi cong bu\nmoc = bang[0::10]\nbuoc_moc = 1  # mot lan tra moc S[90]\ntong_moc = moc[n_hoi // 10]\nfor i in range((n_hoi // 10) * 10 + 1, n_hoi + 1):\n    tong_moc += i\n    buoc_moc += 1\nprint(f\"Đáp án 1 + 2 + ... + {n_hoi} = {dap_an}\")\nprint(f\"Không bảng: {so_lan_hoi * buoc_moi_lan} bước, 0 ô nhớ thêm\")\nprint(f\"Bảng đầy đủ: {buoc_dung + so_lan_hoi * 1} bước, {len(bang)} ô nhớ\")\nprint(f\"Mốc mỗi 10: {buoc_dung + so_lan_hoi * buoc_moc} bước, {len(moc)} ô nhớ\")",
      "scratch": "Tạo danh sách «S» có 101 mục (mục 1 ứng với S[0] vì Scratch đếm từ 1). Đặt mục 1 thành 0, mục 2 thành 1. Lặp k từ 2 tới 100: thêm vào S giá trị (mục cuối của S) + k. Khi được hỏi tổng tới 99, nói mục 100 của S (ứng với S[99] = 4950) — chỉ một lần tra. Nếu muốn tiết kiệm bộ nhớ, tạo danh sách «moc» chỉ chứa các mục 1, 11, 21, ..., 101 của S (11 mốc), rồi cộng bù từ mốc gần nhất.",
      "table": {
       "head": [
        "Chiến lược",
        "Dựng bảng",
        "Mỗi lần hỏi",
        "Tổng 10 lần hỏi",
        "Bộ nhớ thêm"
       ],
       "rows": [
        [
         "Không bảng",
         "0 bước",
         "98 phép cộng",
         "980 bước",
         "0 ô"
        ],
        [
         "Bảng đầy đủ S[0..100]",
         "99 phép cộng",
         "1 lần tra",
         "109 bước",
         "101 ô"
        ],
        [
         "Bảng mốc mỗi 10",
         "99 phép cộng",
         "1 lần tra + 9 phép cộng",
         "199 bước",
         "11 ô"
        ],
        [
         "Hỏi 1 lần (so sánh)",
         "—",
         "Không bảng: 98",
         "Bảng đầy đủ: 100",
         "Bảng mốc: 109"
        ]
       ]
      },
      "variant": "Hỏi 100 lần: không bảng tốn 9 800 bước, bảng đầy đủ 199 bước, bảng mốc 1 099 bước — bảng đầy đủ thắng áp đảo. Nhưng nếu bộ nhớ chỉ chứa được 20 ô, bảng đầy đủ 101 ô không dùng được, bảng mốc 11 ô là lựa chọn đúng dù chậm hơn. Cùng một đánh đổi xuất hiện khắp nơi: chỉ mục sách (nút 3.6), bảng băm (3.3), ghi nhớ kết quả đệ quy (4.6) và bảng DP (6.5) đều bỏ bộ nhớ ra để mua thời gian."
     },
     "scenario": "Cô giáo hỏi đi hỏi lại một câu: tổng 1 + 2 + ... + 99 bằng bao nhiêu? Tính từ đầu mỗi lần tốn 98 phép cộng. Nếu tính sẵn một bảng tổng cho mọi n tới 100 rồi tra, mỗi lần hỏi chỉ tốn một lần tra bảng — nhưng phải tốn công dựng bảng và chỗ chứa 101 con số. Hỏi một lần thì cách nào thắng? Hỏi mười lần, một trăm lần thì sao?",
     "tht": [
      {
       "bang": "A",
       "why": "Bảng tổng tiền tố là kĩ thuật nền của bảng A: tính sẵn một lần để trả lời nhiều truy vấn tổng đoạn trong O(1), và phải biết khi nào công dựng bảng không đáng."
      },
      {
       "bang": "M1",
       "why": "Điểm hòa vốn 99 + q < 98q là bài toán bất phương trình một ẩn gắn với quyết định thuật toán thật: toán và tin học gặp nhau ở cùng một công thức."
      }
     ],
     "title": "Đánh đổi thời gian – bộ nhớ",
     "model": "timeMemoryTradeoff",
     "status": "sau",
     "slug": "danh-doi-thoi-gian-bo-nho"
    },
    {
     "code": "6.7",
     "title": "Chặt nhị phân tìm đáp án — sức chứa nhỏ nhất",
     "grades": [
      5
     ],
     "goal": "Nhận ra bài toán tối ưu có tính đơn điệu: nếu một sức chứa làm được thì mọi sức chứa lớn hơn cũng làm được. Khi đó chặt nhị phân trên miền đáp án, mỗi lần thử một sức chứa bằng cách xếp tham lam, để tìm sức chứa nhỏ nhất còn làm được.",
     "scenario": "Thư viện chuyển 7 chồng sách sang phòng mới bằng đúng 3 thùng giống nhau. Sách đã xếp theo thứ tự và phải giữ nguyên thứ tự khi cho vào thùng: thùng nào cũng chứa một đoạn liên tiếp. Thùng càng to càng nặng và khó bê, nên cần tìm sức chứa nhỏ nhất mà vẫn xếp hết sách vào 3 thùng. Thử từng sức chứa từ nhỏ tới lớn thì lâu; chặt nhị phân thử ở giữa và loại bỏ nửa miền đáp án mỗi lần.",
     "predict": {
      "q": "Thử sức chứa 14 kg thì cần tới 4 thùng, nhiều hơn 3 thùng cho phép. Sức chứa 13 kg (nhỏ hơn) có thể xếp vừa 3 thùng không?",
      "options": [
       "Có thể, cứ thử mới biết",
       "Chắc chắn không: thùng nhỏ hơn không chứa được nhiều hơn",
       "Chắc chắn xếp vừa đúng 3 thùng"
      ],
      "answer": 1,
      "explain": "Tính đơn điệu: sức chứa càng nhỏ, số thùng cần càng nhiều hoặc bằng. 14 kg đã cần 4 thùng thì 13 kg cần ít nhất 4 thùng, không thể vừa 3 thùng. Nhờ vậy mỗi lần thử loại bỏ được cả một nửa miền đáp án."
     },
     "misconception": {
      "wrong": "Chặt nhị phân chỉ dùng để tìm một số trong dãy đã sắp xếp.",
      "right": "Chặt nhị phân dùng được cho mọi bài toán có tính đơn điệu dạng «sai, sai, …, sai, đúng, đúng, …, đúng». Ở đây ta không tìm trong dãy sách mà tìm trên miền sức chứa: sức chứa từ 8 tới 14 kg đều «sai» (cần hơn 3 thùng), từ 15 kg trở lên đều «đúng». Việc cần làm là viết phép thử «sức chứa X có xếp vừa 3 thùng không?» rồi chặt nhị phân tìm điểm chuyển sai → đúng."
     },
     "links": [
      "3.2",
      "6.1",
      "6.5"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A rất hay gặp dạng «tìm giá trị nhỏ nhất còn thỏa mãn»: chia nhóm liên tiếp, chở hàng trong K chuyến, cắt dây thành K đoạn — lời giải chuẩn là chặt nhị phân đáp án cộng phép thử tham lam."
      },
      {
       "bang": "M1",
       "why": "Ước lượng chặn dưới bằng trung bình (tổng 38 kg chia 3 thùng) và lập luận đơn điệu rèn tư duy chứng minh đáp án tối ưu."
      },
      {
       "bang": "D1",
       "why": "Trò chơi Scratch xếp sách vào thùng: người chơi đoán sức chứa, chương trình xếp thử và báo cần mấy thùng, gợi ý đoán cao hơn hay thấp hơn như trò đoán số."
      }
     ],
     "sample": {
      "problem": "Bảy chồng sách nặng lần lượt 4, 5, 6, 7, 3, 8, 5 kg phải xếp theo đúng thứ tự vào tối đa 3 thùng giống nhau, mỗi thùng chứa một đoạn liên tiếp và tổng khối lượng trong thùng không vượt quá sức chứa. Tìm sức chứa nhỏ nhất (kg, số nguyên) xếp được hết sách vào 3 thùng. Phép thử một sức chứa: xếp tham lam, cho sách vào thùng hiện tại tới khi chồng tiếp theo làm vượt sức chứa thì mở thùng mới.",
      "input": "Khối lượng: 4 5 6 7 3 8 5 (kg); số thùng tối đa: 3",
      "output": "Sức chứa nhỏ nhất: 15 kg\nCách xếp: [4, 5, 6] = 15 kg · [7, 3] = 10 kg · [8, 5] = 13 kg\nSố lần thử sức chứa: 5",
      "frames": [
       {
        "label": "Hình A — Bảy chồng sách, tổng 38 kg, ba thùng",
        "type": "bars",
        "items": [
         4,
         5,
         6,
         7,
         3,
         8,
         5
        ],
        "hi": [
         5
        ],
        "caption": "Tổng khối lượng 4 + 5 + 6 + 7 + 3 + 8 + 5 = 38 kg. Sức chứa ít nhất phải bằng chồng nặng nhất (8 kg) và ít nhất bằng trung bình 38 : 3 ≈ 12,7 kg, tức từ 13 kg trở lên mới có hy vọng. Miền tìm kiếm ban đầu: từ 8 tới 38 kg.",
        "labels": [
         1,
         2,
         3,
         4,
         5,
         6,
         7
        ]
       },
       {
        "label": "Hình B — Thử giữa miền: 23 kg xếp vừa 2 thùng",
        "type": "bins",
        "items": [
         "Thử 23 kg",
         "[4, 5, 6, 7] = 22 kg",
         "[3, 8, 5] = 16 kg",
         "2 thùng ≤ 3: đạt"
        ],
        "hi": [
         0,
         1
        ],
        "caption": "Giữa của [8, 38] là 23. Xếp tham lam chỉ cần 2 thùng nên 23 kg đạt; đáp án nằm ở nửa dưới: miền còn [8, 23].",
        "bins": [
         {
          "label": "Thùng 1 · sức chứa thử 23",
          "items": [
           4,
           5,
           6,
           7
          ],
          "total": "22 kg"
         },
         {
          "label": "Thùng 2",
          "items": [
           3,
           8,
           5
          ],
          "total": "16 kg"
         }
        ],
        "note": "2 thùng ≤ 3: đạt, thử sức chứa nhỏ hơn"
       },
       {
        "label": "Hình C — Thử 15 kg đạt, thử 11 và 13 kg đều thiếu thùng",
        "type": "table",
        "items": [
         "15 kg: 3 thùng — đạt",
         "11 kg: 5 thùng — không đạt",
         "13 kg: 4 thùng — không đạt",
         "14 kg: 4 thùng — không đạt"
        ],
        "hi": [
         0
        ],
        "caption": "Giữa của [8, 23] là 15: xếp vừa đúng 3 thùng ([4, 5, 6], [7, 3], [8, 5]) nên miền còn [8, 15]. Thử 11 kg cần 5 thùng, thử 13 kg cần 4 thùng, thử 14 kg cần 4 thùng: cả ba đều không đạt, miền thu hẹp dần tới [15, 15].",
        "head": [
         "Sức chứa thử",
         "Số thùng cần",
         "Kết luận"
        ],
        "rows": [
         [
          "15 kg",
          3,
          "đạt"
         ],
         [
          "11 kg",
          5,
          "không đạt"
         ],
         [
          "13 kg",
          4,
          "không đạt"
         ],
         [
          "14 kg",
          4,
          "không đạt"
         ]
        ]
       },
       {
        "label": "Hình Z — Sức chứa nhỏ nhất: 15 kg",
        "type": "bins",
        "items": [
         "[4, 5, 6] = 15 kg",
         "[7, 3] = 10 kg",
         "[8, 5] = 13 kg",
         "14 kg cần 4 thùng: không được"
        ],
        "hi": [
         0,
         1,
         2
        ],
        "caption": "15 kg xếp vừa 3 thùng và 14 kg đã cần 4 thùng, nên 15 kg là sức chứa nhỏ nhất. Chỉ 5 lần thử thay vì thử lần lượt mọi sức chứa từ 8 tới 15.",
        "bins": [
         {
          "label": "Thùng 1",
          "items": [
           4,
           5,
           6
          ],
          "total": "15 kg"
         },
         {
          "label": "Thùng 2",
          "items": [
           7,
           3
          ],
          "total": "10 kg"
         },
         {
          "label": "Thùng 3",
          "items": [
           8,
           5
          ],
          "total": "13 kg"
         }
        ],
        "note": "14 kg cần 4 thùng nên 15 kg là nhỏ nhất"
       }
      ],
      "formula": "Tính đơn điệu: sức chứa X xếp vừa 3 thùng thì mọi sức chứa lớn hơn X cũng xếp vừa. Chặt nhị phân trên [8, 38]: thử 23 (đạt), 15 (đạt), 11 (không), 13 (không), 14 (không) — 5 lần thử, đáp án 15 kg. Chặn dưới: max(8, ⌈38 : 3⌉) = max(8, 13) = 13 kg.",
      "proof": "Phép thử tham lam dùng số thùng ít nhất cho một sức chứa cố định: thùng đầu tiên chứa đoạn dài nhất có thể, nên bất kỳ cách xếp nào khác cũng phải cắt thùng đầu tiên ở vị trí không muộn hơn, phần sách còn lại không ít hơn; lặp lại lập luận cho các thùng sau. Vì vậy nếu xếp tham lam cần hơn 3 thùng thì không cách xếp nào vừa 3 thùng. Tính đơn điệu bảo đảm miền sức chứa có dạng sai…sai đúng…đúng, chặt nhị phân tìm đúng điểm chuyển: 14 kg cần 4 thùng (không đạt) và 15 kg cần 3 thùng (đạt) nên 15 kg là nhỏ nhất.",
      "table": {
       "head": [
        "Lần thử",
        "Miền đang xét",
        "Sức chứa thử",
        "Số thùng cần",
        "Kết luận"
       ],
       "rows": [
        [
         "1",
         "[8, 38]",
         "23 kg",
         "2",
         "Đạt → miền [8, 23]"
        ],
        [
         "2",
         "[8, 23]",
         "15 kg",
         "3",
         "Đạt → miền [8, 15]"
        ],
        [
         "3",
         "[8, 15]",
         "11 kg",
         "5",
         "Không đạt → miền [12, 15]"
        ],
        [
         "4",
         "[12, 15]",
         "13 kg",
         "4",
         "Không đạt → miền [14, 15]"
        ],
        [
         "5",
         "[14, 15]",
         "14 kg",
         "4",
         "Không đạt → miền [15, 15]"
        ],
        [
         "Kết quả",
         "—",
         "15 kg",
         "3",
         "Sức chứa nhỏ nhất"
        ]
       ]
      },
      "pseudo": "lo ← chồng nặng nhất (8);  hi ← tổng khối lượng (38)\nLẶP KHI lo < hi:\n    mid ← (lo + hi) // 2\n    thung ← 1;  dang_chua ← 0\n    VỚI MỖI chồng sách w:\n        NẾU dang_chua + w > mid THÌ thung ← thung + 1;  dang_chua ← w\n        CÒN LẠI dang_chua ← dang_chua + w\n    NẾU thung ≤ 3 THÌ hi ← mid      (mid đạt, tìm nhỏ hơn)\n    CÒN LẠI lo ← mid + 1             (mid không đạt, phải lớn hơn)\nĐáp án là lo",
      "scratch": "Tạo danh sách [sach] gồm 4, 5, 6, 7, 3, 8, 5 và các biến [lo] = 8, [hi] = 38. Lặp lại cho tới khi [lo] = [hi]: đặt [mid] thành phần nguyên của ((lo) + (hi)) / 2; đặt [thung] = 1, [dang_chua] = 0; lặp qua từng mục của [sach]: nếu [dang_chua] + mục > [mid] thì tăng [thung] thêm 1 và đặt [dang_chua] thành mục, ngược lại cộng mục vào [dang_chua]. Sau vòng lặp, nếu [thung] ≤ 3 thì đặt [hi] thành [mid], ngược lại đặt [lo] thành [mid] + 1. Cuối cùng nói (kết hợp [Sức chứa nhỏ nhất: ] (lo)).",
      "python": "sach = [4, 5, 6, 7, 3, 8, 5]\nso_thung_toi_da = 3\nlo = max(sach)\nhi = sum(sach)\nso_lan_thu = 0\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    so_lan_thu += 1\n    thung = 1\n    dang_chua = 0\n    for w in sach:\n        if dang_chua + w > mid:\n            thung += 1\n            dang_chua = w\n        else:\n            dang_chua += w\n    if thung <= so_thung_toi_da:\n        hi = mid\n    else:\n        lo = mid + 1\n# Xep lai voi suc chua dap an de in cach xep\ncac_thung = []\nthung_hien_tai = []\ndang_chua = 0\nfor w in sach:\n    if dang_chua + w > lo:\n        cac_thung.append(thung_hien_tai)\n        thung_hien_tai = [w]\n        dang_chua = w\n    else:\n        thung_hien_tai.append(w)\n        dang_chua += w\ncac_thung.append(thung_hien_tai)\nprint(f\"Sức chứa nhỏ nhất: {lo} kg\")\nprint(\"Cách xếp:\", \" · \".join(f\"{t} = {sum(t)} kg\" for t in cac_thung))\nprint(f\"Số lần thử sức chứa: {so_lan_thu}\")",
      "variant": "Nếu chỉ có 2 thùng, đáp án tăng lên 22 kg: [4, 5, 6, 7] = 22 kg và [3, 8, 5] = 16 kg, còn 21 kg cần 3 thùng. Nếu có 4 thùng, đáp án giảm xuống 13 kg: [4, 5], [6, 7], [3, 8], [5], còn 12 kg cần tới 5 thùng. Số thùng càng nhiều, sức chứa nhỏ nhất càng giảm — một tính đơn điệu nữa theo chiều ngược lại."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Với sức chứa 15 kg, xếp tham lam 7 chồng sách 4, 5, 6, 7, 3, 8, 5 kg vào các thùng. Mỗi thùng chứa những chồng nào, nặng bao nhiêu?",
       "hint": "Cho vào thùng hiện tại tới khi chồng tiếp theo làm vượt 15: [4, 5, 6], [7, 3], [8, 5]."
      },
      {
       "level": "Trung bình",
       "task": "Vẫn 7 chồng sách đó nhưng có 4 thùng. Tìm sức chứa nhỏ nhất bằng cách thử giảm dần từ 15 kg và chứng minh sức chứa nhỏ hơn đáp án một đơn vị thì không xếp vừa.",
       "hint": "13 kg xếp vừa 4 thùng ([4, 5], [6, 7], [3, 8], [5]); 12 kg cần tới 5 thùng nên đáp án là 13 kg."
      },
      {
       "level": "Nâng cao",
       "task": "Một xe chở 6 kiện hàng nặng 9, 4, 7, 5, 6, 3 kg theo thứ tự, được chạy tối đa 2 chuyến. Chặt nhị phân tìm sức chứa nhỏ nhất của xe, ghi lại miền xét và kết quả mỗi lần thử.",
       "hint": "Tổng 34 kg, chặn dưới max(9, 17) = 17. Thử 17: [9, 4] rồi [7, 5] rồi [6, 3] cần 3 chuyến; đáp án 20 kg với [9, 4, 7] và [5, 6, 3]."
      },
      {
       "level": "Chuyên sâu",
       "task": "Viết chương trình Python nhận danh sách khối lượng và số thùng tối đa, in sức chứa nhỏ nhất cùng cách xếp. Giải thích vì sao chương trình vẫn đúng khi danh sách có 1 000 chồng sách, và đếm số lần thử tối đa theo tổng khối lượng.",
       "hint": "Mỗi lần thử loại bỏ một nửa miền [max, tổng] nên số lần thử khoảng log2(tổng) lần, mỗi lần thử quét danh sách một lượt."
      }
     ],
     "model": "binaryAnswer",
     "status": "sau",
     "slug": "chat-nhi-phan-tim-dap-an"
    }
   ],
   "slug": "toi-uu-tham-lam"
  },
  {
   "id": 7,
   "name": "Cấu trúc dữ liệu",
   "tag": "Cách cất giữ quyết định tốc độ",
   "color": "#db2777",
   "desc": "Mảng, ngăn xếp, hàng đợi, cây, đồ thị lưu trữ và bộ nhớ đệm: dữ liệu cất thế nào thì thuật toán chạy thế ấy.",
   "status": "sau",
   "nodes": [
    {
     "code": "7.1",
     "title": "Mảng và danh sách",
     "grades": [
      3,
      4,
      5
     ],
     "goal": "Hiểu mảng/danh sách cất các phần tử trong những ô nhớ liên tiếp có đánh số vị trí từ 0, nên lấy theo vị trí thì tức thì, còn chèn/xóa ở giữa phải dịch các phần tử phía sau.",
     "scenario": "Kệ sách của lớp có các ô đánh số 0, 1, 2, 3, 4. Muốn lấy cuốn ở ô số 3, em đi thẳng tới ô đó, không cần mở từng ô trước. Nhưng muốn nhét thêm một cuốn vào ô số 2, mọi cuốn từ ô 2 trở đi phải xích sang phải một ô để nhường chỗ.",
     "predict": {
      "q": "Danh sách a = [14, 27, 8, 35, 19]. Chèn số 99 vào vị trí 2 thì có bao nhiêu phần tử phải dịch sang phải một ô?",
      "options": [
       "0 phần tử, chỉ ghi đè lên số 8",
       "3 phần tử: 8, 35 và 19",
       "5 phần tử, cả danh sách"
      ],
      "answer": 1,
      "explain": "Chèn không ghi đè: các phần tử từ vị trí 2 trở đi (8, 35, 19) đều phải xích sang phải một ô để trống ô số 2 cho 99. Số phần tử phải dịch là 5 − 2 = 3."
     },
     "misconception": {
      "wrong": "Vị trí đầu tiên của danh sách là vị trí 1, và chèn vào giữa cũng nhanh như lấy một phần tử ra xem.",
      "right": "Vị trí đếm từ 0: a[0] là phần tử đầu, a[3] là phần tử thứ tư. Lấy theo vị trí chỉ cần một phép tính địa chỉ nên tức thì O(1), nhưng chèn ở vị trí p phải dịch n − p phần tử phía sau, càng chèn gần đầu càng tốn công."
     },
     "links": [
      "3.1",
      "2.3",
      "7.2",
      "7.3"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A dùng danh sách Python liên tục: đọc dãy số, lấy phần tử theo chỉ số, thêm/chèn/xóa và duyệt bằng vòng lặp."
      },
      {
       "bang": "D1",
       "why": "Scratch có danh sách (list) để lưu điểm các vòng chơi, tên người chơi; khối 'mục thứ ... của danh sách' cũng đếm từ 1 nên cần phân biệt với Python đếm từ 0."
      }
     ],
     "sample": {
      "problem": "Cho danh sách a = [14, 27, 8, 35, 19]. Hãy: (1) lấy phần tử ở vị trí 3; (2) chèn số 99 vào vị trí 2; (3) thêm số 42 vào cuối danh sách. Sau mỗi thao tác, in danh sách và đếm số phần tử phải dịch chuyển.",
      "input": "a = [14, 27, 8, 35, 19]; lấy a[3]; chèn 99 tại vị trí 2; thêm 42 vào cuối",
      "output": "35\n[14, 27, 99, 8, 35, 19]\n[14, 27, 99, 8, 35, 19, 42]\n7",
      "frames": [
       {
        "label": "Hình A — Năm ô nhớ liên tiếp",
        "type": "array",
        "items": [
         "14",
         "27",
         "8",
         "35",
         "19"
        ],
        "hi": [
         3
        ],
        "caption": "Mỗi phần tử nằm trong một ô có số vị trí (chỉ số) đếm từ 0. Ô số 3 chứa 35.",
        "labels": [
         "0",
         "1",
         "2",
         "3",
         "4"
        ]
       },
       {
        "label": "Hình B — Lấy a[3] tức thì",
        "type": "array",
        "items": [
         "14",
         "27",
         "8",
         "35",
         "19"
        ],
        "hi": [
         3
        ],
        "caption": "Máy tính địa chỉ ô số 3 bằng một phép nhân rồi tới thẳng, không xét các ô trước. Chi phí O(1) dù danh sách dài bao nhiêu.",
        "labels": [
         "0",
         "1",
         "2",
         "3",
         "4"
        ],
        "pointers": {
         "a[3]": 3
        }
       },
       {
        "label": "Hình C — Chèn 99 vào vị trí 2",
        "type": "array",
        "items": [
         "14",
         "27",
         "99",
         "8",
         "35",
         "19"
        ],
        "hi": [
         2,
         3,
         4,
         5
        ],
        "caption": "Ba phần tử 8, 35, 19 phải xích sang phải một ô (5 − 2 = 3 lần dịch) để nhường ô số 2 cho 99.",
        "labels": [
         "0",
         "1",
         "2",
         "3",
         "4",
         "5"
        ]
       },
       {
        "label": "Hình Z — Thêm 42 vào cuối",
        "type": "array",
        "items": [
         "14",
         "27",
         "99",
         "8",
         "35",
         "19",
         "42"
        ],
        "hi": [
         6
        ],
        "caption": "Thêm vào cuối không phải dịch phần tử nào: danh sách dài 7 phần tử. Đây là lí do append rất rẻ, còn chèn đầu danh sách thì đắt.",
        "labels": [
         "0",
         "1",
         "2",
         "3",
         "4",
         "5",
         "6"
        ]
       }
      ],
      "formula": "Địa chỉ của a[i] = địa chỉ đầu + i × cỡ một ô, nên lấy theo vị trí tốn O(1). Chèn vào vị trí p của danh sách n phần tử phải dịch n − p phần tử: ở bài mẫu 5 − 2 = 3. Thêm vào cuối dịch 0 phần tử.",
      "proof": "Các ô nhớ liên tiếp và bằng nhau nên vị trí i luôn cách ô đầu đúng i ô: một phép nhân cho ngay địa chỉ, không phụ thuộc danh sách dài 5 hay 5 triệu phần tử. Ngược lại, khi chèn vào vị trí 2, ba phần tử 8, 35, 19 đang chiếm các ô 2, 3, 4; nếu không dịch chúng, số 99 sẽ ghi đè mất số 8. Mỗi phần tử phía sau điểm chèn buộc phải dời đúng một ô, nên số lần dịch đúng bằng n − p = 3, khớp với bảng đếm.",
      "table": {
       "head": [
        "Thao tác",
        "Phần tử phải dịch",
        "Danh sách sau thao tác"
       ],
       "rows": [
        [
         "Lấy a[3]",
         "0 (tới thẳng ô 3)",
         "a[3] = 35, danh sách giữ nguyên"
        ],
        [
         "Chèn 99 vào vị trí 2",
         "3 (8, 35, 19)",
         "14, 27, 99, 8, 35, 19"
        ],
        [
         "Thêm 42 vào cuối",
         "0",
         "14, 27, 99, 8, 35, 19, 42"
        ],
        [
         "Độ dài cuối cùng",
         "—",
         "7 phần tử"
        ]
       ]
      },
      "pseudo": "a ← [14, 27, 8, 35, 19]\nIN a[3]                  (lấy theo vị trí: O(1))\nCHÈN 99 VÀO a TẠI VỊ TRÍ 2   (dịch 3 phần tử sang phải)\nIN a\nTHÊM 42 VÀO CUỐI a       (dịch 0 phần tử)\nIN a\nIN ĐỘ DÀI(a)",
      "scratch": "Tạo danh sách [a], lần lượt thêm 14, 27, 8, 35, 19 → nói (mục thứ (4) của [a]) trong 2 giây (Scratch đếm từ 1 nên mục thứ 4 chính là a[3] = 35 của Python) → chèn (99) tại vị trí (3) của [a] → thêm (42) vào [a] → nói (độ dài của [a]) trong 2 giây.",
      "python": "a = [14, 27, 8, 35, 19]\nprint(a[3])\na.insert(2, 99)\nprint(a)\na.append(42)\nprint(a)\nprint(len(a))",
      "variant": "Xóa phần tử đầu tiên của danh sách cuối cùng [14, 27, 99, 8, 35, 19, 42] phải dịch cả 6 phần tử còn lại sang trái một ô — đắt nhất trong các vị trí xóa. Muốn thường xuyên lấy phần tử ở đầu, hãy dùng hàng đợi (nút 7.3) thay vì danh sách thường."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Cho b = [5, 9, 2, 7]. In phần tử đầu, phần tử cuối và độ dài của b bằng Python.",
       "hint": "Phần tử đầu là b[0], phần tử cuối là b[-1] hoặc b[len(b) - 1]."
      },
      {
       "level": "Trung bình",
       "task": "Danh sách điểm [8, 6, 10, 7]: chèn điểm 9 vào vị trí 1 rồi thêm điểm 5 vào cuối. Viết chương trình, in danh sách sau mỗi bước và cho biết bước chèn dịch mấy phần tử.",
       "hint": "Chèn tại vị trí 1 của danh sách 4 phần tử dịch 4 − 1 = 3 phần tử."
      },
      {
       "level": "Nâng cao",
       "task": "Một danh sách có 1 000 phần tử. So sánh số phần tử phải dịch khi chèn vào vị trí 0, vị trí 500 và cuối danh sách. Rút ra quy luật chung theo n và p.",
       "hint": "Áp dụng công thức n − p cho từng vị trí: 1 000, 500 và 0."
      },
      {
       "level": "Chuyên sâu",
       "task": "Viết chương trình tự chèn một số x vào vị trí p của danh sách mà không dùng insert: thêm một ô trống ở cuối, dịch ngược từ cuối về p, rồi đặt x vào ô p. Đếm và in số lần dịch, kiểm tra với bài mẫu (kết quả phải dịch 3 lần).",
       "hint": "Dịch từ phần tử cuối xuống để không ghi đè phần tử chưa kịp dời — giống hệt lí do biến tạm ở nút 1.4."
      }
     ],
     "model": "arrayList",
     "status": "sau",
     "slug": "mang-va-danh-sach"
    },
    {
     "code": "7.2",
     "title": "Ngăn xếp",
     "grades": [
      4,
      5
     ],
     "goal": "Hiểu ngăn xếp là cấu trúc vào sau ra trước (LIFO): chỉ thêm (push) và lấy ra (pop) ở đỉnh, và đó chính là cơ chế của nút Hoàn tác (Undo).",
     "scenario": "Em vẽ tranh trên máy tính: vẽ ngôi nhà, tô màu, thêm dòng chữ. Bấm Hoàn tác, dòng chữ biến mất trước — hành động làm sau cùng bị gỡ đầu tiên. Bấm Hoàn tác lần nữa mới tới lớp tô màu. Máy nhớ các hành động theo kiểu chồng đĩa: đĩa đặt lên sau cùng nằm trên cùng và được lấy xuống trước.",
     "predict": {
      "q": "Ngăn xếp đang trống. Lần lượt push A, push B, push C, pop một lần, rồi push D. Phần tử ở đỉnh ngăn xếp bây giờ là gì?",
      "options": [
       "A, vì A vào đầu tiên",
       "C, vì C từng ở đỉnh",
       "D, vì D được push sau cùng và pop đã lấy C ra"
      ],
      "answer": 2,
      "explain": "Push A, B, C thì đỉnh là C. Pop lấy đúng C ra, đỉnh còn B. Push D đặt D lên trên cùng nên đỉnh là D. Ngăn xếp luôn chỉ chạm vào đỉnh."
     },
     "misconception": {
      "wrong": "Hoàn tác gỡ hành động đầu tiên, hoặc muốn lấy phần tử ở giữa ngăn xếp ra cũng được như danh sách thường.",
      "right": "Ngăn xếp chỉ cho chạm vào đỉnh: phần tử vào sau cùng ra trước (LIFO). Muốn lấy phần tử ở giữa phải pop hết các phần tử phía trên nó trước — chính kỉ luật này làm push/pop đều tốn O(1) và Undo luôn gỡ đúng hành động gần nhất."
     },
     "links": [
      "7.1",
      "7.3",
      "4.1",
      "1.4"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A có dạng bài mô phỏng ngăn xếp: dãy thao tác push/pop, kiểm tra dấu ngoặc, đảo ngược dãy — chỉ cần list với append/pop."
      },
      {
       "bang": "D1",
       "why": "Trong Scratch, chồng lớp hình, lịch sử nước đi của nhân vật hay nút quay lại màn trước đều là ngăn xếp: màn hình mở sau cùng được đóng trước."
      }
     ],
     "sample": {
      "problem": "Một chương trình vẽ ghi lại hành động vào ngăn xếp. Lần lượt: push 'Vẽ nhà', push 'Tô màu', push 'Thêm chữ', rồi bấm Hoàn tác một lần (pop). In hành động bị hoàn tác, ngăn xếp còn lại và hành động đang ở đỉnh.",
      "input": "push: Vẽ nhà, Tô màu, Thêm chữ; sau đó pop 1 lần",
      "output": "Thêm chữ\n['Vẽ nhà', 'Tô màu']\nTô màu",
      "frames": [
       {
        "label": "Hình A — Ngăn xếp trống",
        "type": "stack",
        "items": [
         "(trống)"
        ],
        "hi": [],
        "caption": "Chưa có hành động nào: ngăn xếp trống, chưa hoàn tác được."
       },
       {
        "label": "Hình B — Push hai hành động đầu",
        "type": "stack",
        "items": [
         "Vẽ nhà",
         "Tô màu"
        ],
        "hi": [
         1
        ],
        "caption": "Mỗi hành động mới chồng lên trên hành động trước. Đỉnh hiện tại là 'Tô màu'."
       },
       {
        "label": "Hình C — Push hành động thứ ba",
        "type": "stack",
        "items": [
         "Vẽ nhà",
         "Tô màu",
         "Thêm chữ"
        ],
        "hi": [
         2
        ],
        "caption": "'Thêm chữ' làm sau cùng nên nằm trên cùng — nó sẽ là hành động bị hoàn tác đầu tiên."
       },
       {
        "label": "Hình Z — Hoàn tác: pop đỉnh",
        "type": "stack",
        "items": [
         "Vẽ nhà",
         "Tô màu"
        ],
        "hi": [
         1
        ],
        "caption": "Pop lấy đúng 'Thêm chữ' ở đỉnh ra. Ngăn xếp còn 2 hành động, đỉnh mới là 'Tô màu'."
       }
      ],
      "formula": "Ngăn xếp LIFO (Last In, First Out — vào sau ra trước): push và pop đều chỉ chạm đỉnh nên tốn O(1). Sau n lần push và k lần pop (k ≤ n), ngăn xếp còn n − k phần tử; bài mẫu: 3 − 1 = 2.",
      "proof": "Bất biến của ngăn xếp: đỉnh luôn là hành động gần nhất chưa bị hoàn tác, vì mỗi hành động mới được đặt lên trên mọi hành động cũ và pop chỉ lấy phần tử trên cùng. Sau ba lần push, thứ tự từ đáy lên đỉnh là Vẽ nhà, Tô màu, Thêm chữ nên pop buộc phải trả về 'Thêm chữ' — không thể trả về 'Vẽ nhà' khi hai hành động kia còn chồng phía trên. Vì chỉ chạm đỉnh, push/pop không phải dịch phần tử nào, khác hẳn chèn giữa danh sách ở nút 7.1.",
      "table": {
       "head": [
        "Thao tác",
        "Đỉnh sau thao tác",
        "Số phần tử"
       ],
       "rows": [
        [
         "push 'Vẽ nhà'",
         "Vẽ nhà",
         "1"
        ],
        [
         "push 'Tô màu'",
         "Tô màu",
         "2"
        ],
        [
         "push 'Thêm chữ'",
         "Thêm chữ",
         "3"
        ],
        [
         "pop (Hoàn tác)",
         "Tô màu",
         "2"
        ]
       ]
      },
      "pseudo": "ngan_xep ← []\nPUSH 'Vẽ nhà' VÀO ngan_xep\nPUSH 'Tô màu' VÀO ngan_xep\nPUSH 'Thêm chữ' VÀO ngan_xep\nda_go ← POP ngan_xep\nIN da_go\nIN ngan_xep\nIN ĐỈNH(ngan_xep)",
      "scratch": "Tạo danh sách [ngan_xep] → thêm (Vẽ nhà), thêm (Tô màu), thêm (Thêm chữ) vào [ngan_xep] → đặt [da_go] thành (mục thứ (độ dài của [ngan_xep]) của [ngan_xep]) → xóa mục thứ (độ dài của [ngan_xep]) của [ngan_xep] → nói (da_go) trong 2 giây. (Push là thêm vào cuối danh sách, pop là lấy rồi xóa mục cuối.)",
      "python": "ngan_xep = []\nngan_xep.append(\"Vẽ nhà\")\nngan_xep.append(\"Tô màu\")\nngan_xep.append(\"Thêm chữ\")\nda_go = ngan_xep.pop()\nprint(da_go)\nprint(ngan_xep)\nprint(ngan_xep[-1])",
      "variant": "Thêm nút Làm lại (Redo): hành động vừa pop được push sang một ngăn xếp thứ hai; bấm Redo thì pop từ ngăn xếp Redo và push ngược lại. Nhưng hễ em làm một hành động mới, ngăn xếp Redo phải xóa sạch — tương lai cũ không còn hợp lệ nữa."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Ngăn xếp trống, lần lượt push 10, push 20, push 30, pop, pop. Viết chương trình in hai số bị pop và phần tử còn lại ở đỉnh.",
       "hint": "Pop lấy phần tử trên cùng: 30 ra trước, rồi tới 20."
      },
      {
       "level": "Trung bình",
       "task": "Mô phỏng Undo cho 5 hành động tự chọn: push cả 5, hoàn tác 2 lần, in hành động ở đỉnh sau mỗi lần hoàn tác.",
       "hint": "Dùng một vòng lặp pop 2 lần, sau mỗi lần in ngan_xep[-1] nếu ngăn xếp chưa trống."
      },
      {
       "level": "Nâng cao",
       "task": "Một bạn nói: 'Ngăn xếp [1, 2, 3] muốn lấy số 2 ra chỉ cần pop một lần.' Chỉ ra bạn sai và mô tả đúng dãy thao tác để lấy được số 2, kèm số lần pop tối thiểu.",
       "hint": "Pop lần đầu lấy 3, không phải 2; muốn tới 2 phải pop 3 ra trước và cất tạm nếu còn cần."
      },
      {
       "level": "Chuyên sâu",
       "task": "Dùng ngăn xếp kiểm tra một dãy dấu ngoặc như '(()())' có cân bằng không: gặp '(' thì push, gặp ')' thì pop; cuối cùng ngăn xếp phải trống và không lúc nào pop khi đang trống. Thử với '(()' và ')(' rồi giải thích vì sao cách này đúng.",
       "hint": "Dấu ')' luôn phải khớp với dấu '(' gần nhất chưa đóng — đúng tính chất LIFO của ngăn xếp."
      }
     ],
     "model": "stackUndo",
     "status": "sau",
     "slug": "ngan-xep"
    },
    {
     "code": "7.3",
     "title": "Hàng đợi",
     "grades": [
      3,
      4,
      5
     ],
     "goal": "Hiểu hàng đợi là cấu trúc vào trước ra trước (FIFO): thêm vào cuối hàng (enqueue), lấy ra ở đầu hàng (dequeue), như xếp hàng mua vé hay hàng chờ in.",
     "scenario": "Giờ ra chơi, các bạn xếp hàng mua bánh: ai đến trước được phục vụ trước, bạn mới đến đứng vào cuối hàng. Máy in trong phòng Tin cũng vậy: bài gửi in trước in trước, không ai chen ngang được. Cấu trúc ghi nhớ thứ tự công bằng đó gọi là hàng đợi.",
     "predict": {
      "q": "Hàng đợi đang có [An, Bình, Chi] (An ở đầu hàng). Thêm Dũng vào hàng, rồi phục vụ một bạn. Ai được phục vụ và hàng còn lại thế nào?",
      "options": [
       "Dũng được phục vụ vì mới đến; hàng còn [An, Bình, Chi]",
       "An được phục vụ; hàng còn [Bình, Chi, Dũng]",
       "Chi được phục vụ; hàng còn [An, Bình, Dũng]"
      ],
      "answer": 1,
      "explain": "Hàng đợi FIFO: Dũng vào cuối hàng thành [An, Bình, Chi, Dũng], phục vụ lấy bạn ở đầu hàng là An. Hàng còn [Bình, Chi, Dũng]."
     },
     "misconception": {
      "wrong": "Hàng đợi và ngăn xếp giống nhau, đều lấy phần tử mới nhất ra trước; hoặc lấy phần tử đầu danh sách bằng pop(0) cũng nhanh như pop cuối.",
      "right": "Ngăn xếp lấy phần tử mới nhất (LIFO), hàng đợi lấy phần tử chờ lâu nhất (FIFO) — hai đầu đối ngược nhau. Lấy đầu một danh sách thường bằng pop(0) buộc mọi phần tử còn lại dịch sang trái; hàng đợi thật (deque) lấy đầu hàng trong O(1) mà không dịch ai cả."
     },
     "links": [
      "7.2",
      "7.1",
      "5.2",
      "7.6"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A có dạng mô phỏng hàng đợi: xếp hàng, phục vụ theo thứ tự, lan sóng BFS (nút 5.2) đều dùng enqueue/dequeue bằng collections.deque."
      },
      {
       "bang": "D1",
       "why": "Scratch dùng hàng đợi cho lượt chơi luân phiên, hàng chờ nhân vật xuất hiện lần lượt trong trò chơi: ai vào hàng trước ra sân trước."
      }
     ],
     "sample": {
      "problem": "Hàng chờ mua bánh lần lượt có An, Bình, Chi, Dũng vào hàng (enqueue). Phục vụ bạn đầu hàng, sau đó Hà vào hàng, rồi phục vụ tiếp một bạn nữa. In hai bạn được phục vụ và hàng còn lại.",
      "input": "enqueue: An, Bình, Chi, Dũng; dequeue; enqueue Hà; dequeue",
      "output": "An\nBình\n['Chi', 'Dũng', 'Hà']",
      "frames": [
       {
        "label": "Hình A — Bốn bạn vào hàng",
        "type": "queue",
        "items": [
         "An",
         "Bình",
         "Chi",
         "Dũng"
        ],
        "hi": [
         0,
         3
        ],
        "caption": "An đến đầu tiên nên đứng đầu hàng; Dũng đến sau cùng đứng cuối hàng."
       },
       {
        "label": "Hình B — Phục vụ bạn đầu hàng",
        "type": "queue",
        "items": [
         "Bình",
         "Chi",
         "Dũng"
        ],
        "hi": [
         0,
         2
        ],
        "caption": "Dequeue lấy An ở đầu hàng ra. Bình tiến lên đầu hàng mà không ai phải chen lấn."
       },
       {
        "label": "Hình C — Hà vào cuối hàng",
        "type": "queue",
        "items": [
         "Bình",
         "Chi",
         "Dũng",
         "Hà"
        ],
        "hi": [
         0,
         3
        ],
        "caption": "Enqueue luôn thêm vào cuối hàng: Hà đứng sau Dũng dù hàng đang ngắn dần."
       },
       {
        "label": "Hình Z — Phục vụ tiếp, hàng còn ba bạn",
        "type": "queue",
        "items": [
         "Chi",
         "Dũng",
         "Hà"
        ],
        "hi": [
         0,
         2
        ],
        "caption": "Bình được phục vụ thứ hai. Hàng còn [Chi, Dũng, Hà] đúng thứ tự đến: Chi chờ lâu nhất nên đứng đầu."
       }
      ],
      "formula": "Hàng đợi FIFO (First In, First Out — vào trước ra trước): enqueue thêm vào cuối, dequeue lấy ở đầu, cả hai tốn O(1) với deque. Sau 5 lần enqueue và 2 lần dequeue, hàng còn 5 − 2 = 3 bạn.",
      "proof": "Bất biến của hàng đợi: đầu hàng luôn là người chờ lâu nhất, vì người mới chỉ được thêm vào cuối và chỉ đầu hàng mới bị lấy ra. An vào trước Bình nên An ra trước Bình; Hà vào sau Dũng nên Hà không thể vượt lên trước Dũng. Thứ tự ra khỏi hàng vì thế trùng đúng thứ tự vào hàng — đó là tính công bằng mà ngăn xếp (LIFO) không có.",
      "table": {
       "head": [
        "Thao tác",
        "Ra khỏi hàng",
        "Hàng sau thao tác (đầu → cuối)"
       ],
       "rows": [
        [
         "enqueue An, Bình, Chi, Dũng",
         "—",
         "An, Bình, Chi, Dũng"
        ],
        [
         "dequeue",
         "An",
         "Bình, Chi, Dũng"
        ],
        [
         "enqueue Hà",
         "—",
         "Bình, Chi, Dũng, Hà"
        ],
        [
         "dequeue",
         "Bình",
         "Chi, Dũng, Hà"
        ]
       ]
      },
      "pseudo": "hang ← HÀNG ĐỢI RỖNG\nENQUEUE An, Bình, Chi, Dũng VÀO hang\nIN DEQUEUE(hang)      (An)\nENQUEUE Hà VÀO hang\nIN DEQUEUE(hang)      (Bình)\nIN hang",
      "scratch": "Tạo danh sách [hang] → thêm lần lượt (An), (Bình), (Chi), (Dũng) → đặt [da_phuc_vu] thành (mục thứ (1) của [hang]) rồi xóa mục thứ (1) của [hang] → thêm (Hà) → lấy và xóa mục thứ (1) một lần nữa → nói (hang) trong 2 giây. (Scratch xóa mục đầu phải dịch các mục còn lại, nên hàng rất dài sẽ chậm — đúng bài học pop(0).)",
      "python": "from collections import deque\n\nhang = deque()\nfor ten in [\"An\", \"Bình\", \"Chi\", \"Dũng\"]:\n    hang.append(ten)\nprint(hang.popleft())\nhang.append(\"Hà\")\nprint(hang.popleft())\nprint(list(hang))",
      "variant": "Hàng đợi ưu tiên: bạn bị thương được phục vụ trước dù đến sau — mỗi người mang một mức ưu tiên và dequeue lấy mức cao nhất. Đổi lại, cấu trúc phức tạp hơn và người ưu tiên thấp có thể chờ rất lâu nếu người ưu tiên cao cứ đến mãi."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Hàng in có 3 bài: 'Toán', 'Tiếng Việt', 'Tin học' gửi theo thứ tự đó. Viết chương trình in ra bài được in đầu tiên và hàng còn lại sau khi in xong bài đó.",
       "hint": "Dequeue lấy phần tử đầu hàng: 'Toán'."
      },
      {
       "level": "Trung bình",
       "task": "Mô phỏng quầy vé: 6 bạn vào hàng, phục vụ 4 bạn, rồi 2 bạn nữa vào hàng. In hàng cuối cùng và tổng số bạn đã được phục vụ.",
       "hint": "Đếm riêng số lần dequeue; hàng cuối còn 6 − 4 + 2 = 4 bạn."
      },
      {
       "level": "Nâng cao",
       "task": "So sánh hai cách lấy đầu hàng bằng danh sách thường pop(0) và deque popleft() khi hàng có 10 000 người: cách nào phải dịch bao nhiêu phần tử mỗi lần lấy? Vì sao máy in thật không dùng pop(0)?",
       "hint": "pop(0) dịch 9 999 phần tử còn lại; popleft() dịch 0 phần tử."
      },
      {
       "level": "Chuyên sâu",
       "task": "Viết chương trình mô phỏng hai quầy phục vụ chung một hàng đợi: mỗi lượt, quầy trống lấy bạn đầu hàng; in thứ tự các bạn được phục vụ và chứng minh thứ tự đó vẫn đúng FIFO dù có hai quầy.",
       "hint": "Cả hai quầy đều chỉ dequeue từ đầu hàng, nên thứ tự ra khỏi hàng không đổi."
      }
     ],
     "model": "queueLine",
     "status": "sau",
     "slug": "hang-doi"
    },
    {
     "code": "7.4",
     "title": "Cây",
     "grades": [
      4,
      5
     ],
     "goal": "Hiểu cây là cấu trúc phân cấp gồm nút gốc, nút con và nút lá; thư mục máy tính là một cây, và duyệt cây thăm mỗi nút đúng một lần.",
     "scenario": "Mở máy tính, em thấy thư mục Trường chứa thư mục Tin học và Toán; trong Tin học có hai tệp bài tập, trong Toán có một bức hình, ngoài cùng còn một ảnh lớp. Mỗi thư mục là một nút, mỗi tệp là một lá. Tổ chức theo cây giúp tìm tệp bằng cách đi theo đường dẫn thay vì lục tung mọi nơi.",
     "predict": {
      "q": "Một cái cây có 10 nút. Cây đó có bao nhiêu cạnh nối các nút với nhau?",
      "options": [
       "10 cạnh",
       "9 cạnh",
       "19 cạnh"
      ],
      "answer": 1,
      "explain": "Trừ nút gốc, mỗi nút có đúng một nút cha nên có đúng một cạnh nối lên cha. 10 nút thì 9 nút không phải gốc, vậy có 9 cạnh: số cạnh luôn bằng số nút trừ 1."
     },
     "misconception": {
      "wrong": "Cây cũng như đồ thị, một nút có thể có nhiều nút cha và đi vòng quanh cây được; duyệt cây sẽ thăm một số nút nhiều lần.",
      "right": "Trong cây, mỗi nút trừ gốc có đúng một cha và không có vòng: đi từ gốc xuống lá theo một đường duy nhất. Duyệt cây (DFS hay BFS) thăm mỗi nút đúng một lần nên tốn O(n) với n nút; đồ thị tổng quát hơn mới cho phép nhiều cha và vòng (nút 7.5)."
     },
     "links": [
      "3.4",
      "4.1",
      "7.5",
      "7.1"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A gặp cây qua thư mục lồng nhau, cây quyết định và đệ quy duyệt cấu trúc lồng nhau (danh sách trong danh sách, từ điển trong từ điển)."
      },
      {
       "bang": "M1",
       "why": "Đếm nút, cạnh, lá và chiều cao cây là bài đếm có chứng minh: cạnh = nút − 1 vì mỗi nút trừ gốc có đúng một cha."
      }
     ],
     "sample": {
      "problem": "Cây thư mục: Trường chứa thư mục Tin học (bai1.txt, bai2.txt), thư mục Toán (hinh.png) và tệp anh-lop.jpg. Hãy duyệt cây theo chiều sâu (DFS), in đường dẫn của từng tệp, rồi in tổng số tệp. Đếm thêm số nút, số cạnh, số lá và chiều cao của cây.",
      "input": "Trường/{Tin học/{bai1.txt, bai2.txt}, Toán/{hinh.png}, anh-lop.jpg}",
      "output": "Trường/Tin học/bai1.txt\nTrường/Tin học/bai2.txt\nTrường/Toán/hinh.png\nTrường/anh-lop.jpg\n4",
      "frames": [
       {
        "label": "Hình A — Gốc và hai thư mục con",
        "type": "tree",
        "items": [
         "gốc: Trường",
         "Tin học",
         "Toán",
         "anh-lop.jpg"
        ],
        "hi": [
         0
        ],
        "caption": "Nút gốc Trường có ba nút con: hai thư mục và một tệp. Mỗi nút con chỉ có một cha là Trường.",
        "nodes": [
         {
          "id": "root",
          "label": "Trường",
          "x": 310,
          "y": 40,
          "w": 130
         },
         {
          "id": "tin",
          "label": "Tin học",
          "x": 135,
          "y": 140,
          "w": 130
         },
         {
          "id": "toan",
          "label": "Toán",
          "x": 355,
          "y": 140,
          "w": 110
         },
         {
          "id": "anh",
          "label": "anh-lop.jpg",
          "x": 545,
          "y": 140,
          "w": 140
         },
         {
          "id": "b1",
          "label": "bai1.txt",
          "x": 70,
          "y": 245,
          "w": 120
         },
         {
          "id": "b2",
          "label": "bai2.txt",
          "x": 205,
          "y": 245,
          "w": 120
         },
         {
          "id": "hinh",
          "label": "hinh.png",
          "x": 355,
          "y": 245,
          "w": 120
         }
        ],
        "edges": [
         [
          "root",
          "tin"
         ],
         [
          "root",
          "toan"
         ],
         [
          "root",
          "anh"
         ],
         [
          "tin",
          "b1"
         ],
         [
          "tin",
          "b2"
         ],
         [
          "toan",
          "hinh"
         ]
        ],
        "activeEdges": [],
        "viewBox": "0 0 620 300"
       },
       {
        "label": "Hình B — Đi sâu vào Tin học trước",
        "type": "tree",
        "items": [
         "Trường",
         "→ Tin học",
         "bai1.txt",
         "bai2.txt"
        ],
        "hi": [
         1,
         4,
         5
        ],
        "caption": "Duyệt chiều sâu đi hết một nhánh mới quay lại: thăm bai1.txt rồi bai2.txt trong Tin học.",
        "nodes": [
         {
          "id": "root",
          "label": "Trường",
          "x": 310,
          "y": 40,
          "w": 130
         },
         {
          "id": "tin",
          "label": "Tin học",
          "x": 135,
          "y": 140,
          "w": 130
         },
         {
          "id": "toan",
          "label": "Toán",
          "x": 355,
          "y": 140,
          "w": 110
         },
         {
          "id": "anh",
          "label": "anh-lop.jpg",
          "x": 545,
          "y": 140,
          "w": 140
         },
         {
          "id": "b1",
          "label": "bai1.txt",
          "x": 70,
          "y": 245,
          "w": 120
         },
         {
          "id": "b2",
          "label": "bai2.txt",
          "x": 205,
          "y": 245,
          "w": 120
         },
         {
          "id": "hinh",
          "label": "hinh.png",
          "x": 355,
          "y": 245,
          "w": 120
         }
        ],
        "edges": [
         [
          "root",
          "tin"
         ],
         [
          "root",
          "toan"
         ],
         [
          "root",
          "anh"
         ],
         [
          "tin",
          "b1"
         ],
         [
          "tin",
          "b2"
         ],
         [
          "toan",
          "hinh"
         ]
        ],
        "activeEdges": [
         [
          "root",
          "tin"
         ],
         [
          "root",
          "toan"
         ]
        ],
        "viewBox": "0 0 620 300"
       },
       {
        "label": "Hình C — Quay lại, sang nhánh Toán",
        "type": "tree",
        "items": [
         "Trường",
         "→ Toán",
         "hinh.png"
        ],
        "hi": [
         2,
         6
        ],
        "caption": "Hết nhánh Tin học, thuật toán quay lui lên gốc rồi đi xuống Toán, thăm hinh.png.",
        "nodes": [
         {
          "id": "root",
          "label": "Trường",
          "x": 310,
          "y": 40,
          "w": 130
         },
         {
          "id": "tin",
          "label": "Tin học",
          "x": 135,
          "y": 140,
          "w": 130
         },
         {
          "id": "toan",
          "label": "Toán",
          "x": 355,
          "y": 140,
          "w": 110
         },
         {
          "id": "anh",
          "label": "anh-lop.jpg",
          "x": 545,
          "y": 140,
          "w": 140
         },
         {
          "id": "b1",
          "label": "bai1.txt",
          "x": 70,
          "y": 245,
          "w": 120
         },
         {
          "id": "b2",
          "label": "bai2.txt",
          "x": 205,
          "y": 245,
          "w": 120
         },
         {
          "id": "hinh",
          "label": "hinh.png",
          "x": 355,
          "y": 245,
          "w": 120
         }
        ],
        "edges": [
         [
          "root",
          "tin"
         ],
         [
          "root",
          "toan"
         ],
         [
          "root",
          "anh"
         ],
         [
          "tin",
          "b1"
         ],
         [
          "tin",
          "b2"
         ],
         [
          "toan",
          "hinh"
         ]
        ],
        "activeEdges": [
         [
          "root",
          "toan"
         ],
         [
          "root",
          "anh"
         ]
        ],
        "viewBox": "0 0 620 300"
       },
       {
        "label": "Hình Z — Tệp cuối và tổng kết",
        "type": "tree",
        "items": [
         "anh-lop.jpg",
         "7 nút",
         "6 cạnh",
         "4 lá",
         "cao 2 cạnh"
        ],
        "hi": [
         3
        ],
        "caption": "Thăm anh-lop.jpg là đủ 4 tệp. Cây có 7 nút, 6 cạnh (= 7 − 1), 4 lá là 4 tệp, đường dài nhất từ gốc xuống lá là 2 cạnh.",
        "nodes": [
         {
          "id": "root",
          "label": "Trường",
          "x": 310,
          "y": 40,
          "w": 130
         },
         {
          "id": "tin",
          "label": "Tin học",
          "x": 135,
          "y": 140,
          "w": 130
         },
         {
          "id": "toan",
          "label": "Toán",
          "x": 355,
          "y": 140,
          "w": 110
         },
         {
          "id": "anh",
          "label": "anh-lop.jpg",
          "x": 545,
          "y": 140,
          "w": 140
         },
         {
          "id": "b1",
          "label": "bai1.txt",
          "x": 70,
          "y": 245,
          "w": 120
         },
         {
          "id": "b2",
          "label": "bai2.txt",
          "x": 205,
          "y": 245,
          "w": 120
         },
         {
          "id": "hinh",
          "label": "hinh.png",
          "x": 355,
          "y": 245,
          "w": 120
         }
        ],
        "edges": [
         [
          "root",
          "tin"
         ],
         [
          "root",
          "toan"
         ],
         [
          "root",
          "anh"
         ],
         [
          "tin",
          "b1"
         ],
         [
          "tin",
          "b2"
         ],
         [
          "toan",
          "hinh"
         ]
        ],
        "activeEdges": [],
        "viewBox": "0 0 620 300"
       }
      ],
      "formula": "Cây n nút có đúng n − 1 cạnh (7 nút → 6 cạnh). Duyệt cây thăm mỗi nút một lần nên tốn O(n). Đường dẫn tới một nút dài bằng độ sâu của nút đó; chiều cao cây bài mẫu là 2 cạnh (3 tầng).",
      "proof": "Mỗi nút trừ gốc có đúng một nút cha, tức đúng một cạnh nối lên cha; gốc không có cạnh nào phía trên. Đếm theo nút con được 7 − 1 = 6 cạnh, và mọi cạnh đều được đếm đúng một lần. Khi duyệt chiều sâu, thuật toán vào một thư mục, xử lí trọn từng nút con rồi mới quay lại, nên mỗi nút được thăm đúng một lần: 7 nút, 7 lần thăm, trong đó 4 lần thăm lá cho ra 4 đường dẫn tệp như kết quả.",
      "table": {
       "head": [
        "Thứ tự thăm (DFS)",
        "Nút",
        "Loại"
       ],
       "rows": [
        [
         "1",
         "Trường",
         "gốc (thư mục)"
        ],
        [
         "2",
         "Tin học",
         "thư mục"
        ],
        [
         "3",
         "bai1.txt",
         "lá (tệp)"
        ],
        [
         "4",
         "bai2.txt",
         "lá (tệp)"
        ],
        [
         "5",
         "Toán",
         "thư mục"
        ],
        [
         "6",
         "hinh.png",
         "lá (tệp)"
        ],
        [
         "7",
         "anh-lop.jpg",
         "lá (tệp)"
        ]
       ]
      },
      "pseudo": "HÀM duyet(thu_muc, duong_dan):\n    so_tep ← 0\n    VỚI MỖI muc TRONG thu_muc:\n        NẾU muc LÀ THƯ MỤC THÌ\n            so_tep ← so_tep + duyet(muc, duong_dan + '/' + tên(muc))\n        CÒN LẠI\n            IN duong_dan + '/' + tên(muc)\n            so_tep ← so_tep + 1\n    TRẢ VỀ so_tep\nIN duyet(Truong, 'Trường')",
      "scratch": "Scratch không có thư mục lồng nhau thật, nhưng mô phỏng bằng danh sách đường dẫn: tạo danh sách [duong_dan] chứa 4 đường dẫn tệp như kết quả bài mẫu → lặp qua danh sách, nói từng mục trong 1 giây → nói (độ dài của [duong_dan]) trong 2 giây. Cây thật trong máy tính chính là nơi Scratch cất các dự án của em.",
      "python": "cay = {\n    \"Tin học\": {\"bai1.txt\": None, \"bai2.txt\": None},\n    \"Toán\": {\"hinh.png\": None},\n    \"anh-lop.jpg\": None,\n}\n\ndef duyet(thu_muc, duong_dan):\n    so_tep = 0\n    for ten, con in thu_muc.items():\n        if con is None:\n            print(duong_dan + \"/\" + ten)\n            so_tep += 1\n        else:\n            so_tep += duyet(con, duong_dan + \"/\" + ten)\n    return so_tep\n\nprint(duyet(cay, \"Trường\"))",
      "variant": "Thêm thư mục 'Ảnh' chứa 3 ảnh vào trong Trường: cây thành 11 nút, 10 cạnh, 7 lá; chương trình duyệt không cần sửa một dòng nào vì đệ quy tự đi vào thư mục mới. Đó là sức mạnh của cấu trúc cây kết hợp đệ quy (nút 4.1)."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Vẽ cây thư mục lớp em gồm thư mục gốc Lớp, hai thư mục con Tổ 1 và Tổ 2, mỗi tổ có 2 tệp. Đếm số nút, số cạnh, số lá.",
       "hint": "Tổng nút = 1 + 2 + 4 = 7; cạnh = nút − 1; lá là các tệp."
      },
      {
       "level": "Trung bình",
       "task": "Sửa chương trình bài mẫu để đếm cả số thư mục (không tính gốc) bên cạnh số tệp, in cả hai số.",
       "hint": "Mỗi lần gặp một từ điển con là một thư mục; cộng dồn như đếm tệp."
      },
      {
       "level": "Nâng cao",
       "task": "Một cây có 20 lá và mỗi nút trong (không phải lá) đều có đúng 2 con. Cây có bao nhiêu nút trong và bao nhiêu nút tất cả? Chứng minh bằng quan hệ cạnh = nút − 1.",
       "hint": "Gọi x là số nút trong: tổng nút x + 20, số cạnh 2x (mỗi nút trong sinh 2 cạnh) và cũng bằng x + 19."
      },
      {
       "level": "Chuyên sâu",
       "task": "Mỗi tệp trong cây bài mẫu có dung lượng: bai1.txt 10 KB, bai2.txt 15 KB, hinh.png 200 KB, anh-lop.jpg 500 KB. Viết hàm đệ quy tính tổng dung lượng của một thư mục bất kì và in dung lượng thư mục Trường cùng từng thư mục con.",
       "hint": "Dung lượng thư mục = tổng dung lượng mọi nút con; lá trả về dung lượng của chính nó."
      }
     ],
     "model": "treeFolders",
     "status": "sau",
     "slug": "cay-du-lieu"
    },
    {
     "code": "7.5",
     "title": "Đồ thị lưu trữ",
     "grades": [
      5
     ],
     "goal": "Hiểu hai cách máy tính cất đồ thị trong bộ nhớ — danh sách kề và ma trận kề — và chọn cách lưu theo độ thưa/dày của đồ thị.",
     "scenario": "Sơ đồ trường có 5 điểm: cổng A, thư viện B, sân C, phòng Tin D, căng tin E, nối với nhau bằng 6 lối đi. Máy tính không vẽ được hình trong bộ nhớ; nó phải cất các kết nối thành số liệu. Cất theo danh sách hàng xóm của từng điểm, hay cất thành một bảng vuông 5 × 5? Mỗi cách nhanh chậm khác nhau tùy câu hỏi.",
     "predict": {
      "q": "Đồ thị vô hướng có 5 đỉnh và 6 cạnh. Danh sách kề chứa tổng cộng bao nhiêu mục hàng xóm, và ma trận kề có bao nhiêu ô?",
      "options": [
       "6 mục và 25 ô",
       "12 mục và 25 ô",
       "12 mục và 12 ô"
      ],
      "answer": 1,
      "explain": "Mỗi cạnh vô hướng xuất hiện trong danh sách của cả hai đầu nên danh sách kề có 2 × 6 = 12 mục. Ma trận kề là bảng 5 × 5 = 25 ô, kể cả các ô 0 của cặp đỉnh không nối nhau."
     },
     "misconception": {
      "wrong": "Ma trận kề luôn tốt hơn vì tra cạnh nào cũng một bước, và danh sách kề chỉ cất mỗi cạnh một lần.",
      "right": "Ma trận tốn V² ô bất kể đồ thị thưa hay dày: 1 000 đỉnh là 1 000 000 ô dù chỉ có 2 000 cạnh. Danh sách kề tốn đúng 2E mục cho đồ thị vô hướng (mỗi cạnh ghi ở cả hai đầu) nên thắng lớn khi đồ thị thưa — như mạng bạn bè, bản đồ đường phố. Ma trận chỉ thắng khi đồ thị dày hoặc cần tra 'hai đỉnh có nối nhau không' liên tục."
     },
     "links": [
      "5.1",
      "5.2",
      "7.4",
      "3.3"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A gặp đồ thị qua bài bản đồ, mạng kết nối: cất bằng danh sách kề (từ điển/danh sách các danh sách) rồi duyệt BFS/DFS từ đó."
      },
      {
       "bang": "M1",
       "why": "Tổng bậc bằng hai lần số cạnh và so sánh V² với 2E là bài đếm – bất đẳng thức có chứng minh rõ ràng."
      }
     ],
     "sample": {
      "problem": "Sơ đồ trường gồm 5 đỉnh A (cổng), B (thư viện), C (sân), D (phòng Tin), E (căng tin) và 6 lối đi hai chiều: A–B, A–C, B–D, C–E, D–E, B–E. Hãy cất đồ thị bằng danh sách kề, in các đỉnh kề với B, in tổng số mục trong danh sách kề, rồi in ma trận kề 5 × 5.",
      "input": "Đỉnh: A, B, C, D, E. Cạnh: A–B, A–C, B–D, C–E, D–E, B–E",
      "output": "['A', 'D', 'E']\n12\n[0, 1, 1, 0, 0]\n[1, 0, 0, 1, 1]\n[1, 0, 0, 0, 1]\n[0, 1, 0, 0, 1]\n[0, 1, 1, 1, 0]",
      "frames": [
       {
        "label": "Hình A — Năm đỉnh, sáu cạnh",
        "type": "graph",
        "items": [
         "A",
         "B",
         "C",
         "D",
         "E"
        ],
        "hi": [
         1
        ],
        "caption": "Đồ thị vô hướng: mỗi lối đi đi được cả hai chiều. B nối với A, D, E — bậc của B là 3.",
        "nodes": [
         {
          "id": "A",
          "name": "Cổng",
          "x": 80,
          "y": 170
         },
         {
          "id": "B",
          "name": "Thư viện",
          "x": 245,
          "y": 65
         },
         {
          "id": "C",
          "name": "Sân",
          "x": 245,
          "y": 275
         },
         {
          "id": "D",
          "name": "Phòng Tin",
          "x": 430,
          "y": 65
         },
         {
          "id": "E",
          "name": "Căng tin",
          "x": 430,
          "y": 275
         }
        ],
        "edges": [
         [
          "A",
          "B"
         ],
         [
          "A",
          "C"
         ],
         [
          "B",
          "D"
         ],
         [
          "C",
          "E"
         ],
         [
          "D",
          "E"
         ],
         [
          "B",
          "E"
         ]
        ],
        "activeEdges": [
         [
          "B",
          "A"
         ],
         [
          "B",
          "D"
         ],
         [
          "B",
          "E"
         ]
        ],
        "viewBox": "0 0 545 350",
        "legend": "B nối A, D, E: bậc của B là 3"
       },
       {
        "label": "Hình B — Danh sách kề của từng đỉnh",
        "type": "table",
        "items": [
         "A: B, C",
         "B: A, D, E",
         "C: A, E",
         "D: B, E",
         "E: C, D, B"
        ],
        "hi": [
         1
        ],
        "caption": "Mỗi đỉnh giữ danh sách hàng xóm của mình. Tổng số mục là 2 + 3 + 2 + 2 + 3 = 12 = 2 × 6 cạnh.",
        "head": [
         "Đỉnh",
         "Danh sách hàng xóm"
        ],
        "rows": [
         [
          "A",
          "B, C"
         ],
         [
          "B",
          "A, D, E"
         ],
         [
          "C",
          "A, E"
         ],
         [
          "D",
          "B, E"
         ],
         [
          "E",
          "C, D, B"
         ]
        ]
       },
       {
        "label": "Hình C — Ma trận kề 5 × 5",
        "type": "matrix",
        "items": [
         "hàng A: 0 1 1 0 0",
         "hàng B: 1 0 0 1 1",
         "hàng C: 1 0 0 0 1",
         "hàng D: 0 1 0 0 1",
         "hàng E: 0 1 1 1 0"
        ],
        "hi": [
         2
        ],
        "caption": "Ô (hàng, cột) bằng 1 nếu hai đỉnh có cạnh nối. Ma trận đối xứng qua đường chéo vì cạnh đi hai chiều; 25 ô trong đó 13 ô là số 0.",
        "head": [
         "",
         "A",
         "B",
         "C",
         "D",
         "E"
        ],
        "rows": [
         [
          "A",
          0,
          1,
          1,
          0,
          0
         ],
         [
          "B",
          1,
          0,
          0,
          1,
          1
         ],
         [
          "C",
          1,
          0,
          0,
          0,
          1
         ],
         [
          "D",
          0,
          1,
          0,
          0,
          1
         ],
         [
          "E",
          0,
          1,
          1,
          1,
          0
         ]
        ],
        "hiCells": [
         [
          2,
          1
         ],
         [
          2,
          4
         ],
         [
          2,
          5
         ]
        ]
       },
       {
        "label": "Hình Z — Chọn cách lưu theo câu hỏi",
        "type": "table",
        "items": [
         "Liệt kê hàng xóm của B: danh sách kề đọc 3 mục",
         "Hỏi C có nối D không: ma trận nhìn 1 ô",
         "Bộ nhớ: 12 mục so với 25 ô"
        ],
        "hi": [
         0,
         1,
         2
        ],
        "caption": "Danh sách kề thắng khi liệt kê hàng xóm và tiết kiệm bộ nhớ với đồ thị thưa; ma trận thắng khi tra một cạnh cụ thể.",
        "head": [
         "Câu hỏi",
         "Cách lưu thắng"
        ],
        "rows": [
         [
          "Liệt kê hàng xóm B",
          "Danh sách kề đọc 3 mục"
         ],
         [
          "C có nối D không?",
          "Ma trận nhìn 1 ô"
         ],
         [
          "Bộ nhớ",
          "12 mục so với 25 ô"
         ]
        ]
       }
      ],
      "formula": "Đồ thị vô hướng V đỉnh, E cạnh: danh sách kề chứa 2E mục (bài mẫu 2 × 6 = 12), ma trận kề chứa V² ô (5² = 25). Tổng bậc mọi đỉnh = 2E. Liệt kê hàng xóm của một đỉnh tốn đúng bậc của đỉnh đó với danh sách kề, nhưng phải quét cả hàng V ô với ma trận.",
      "proof": "Mỗi cạnh vô hướng có hai đầu, nên nó đóng góp 1 vào bậc của mỗi đầu và xuất hiện trong danh sách kề của cả hai đỉnh. Cộng bậc của 5 đỉnh: 2 + 3 + 2 + 2 + 3 = 12 = 2 × 6, đúng bằng số mục danh sách kề. Ma trận có 5 hàng × 5 cột = 25 ô; số ô 1 cũng là 12 (mỗi cạnh cho hai ô đối xứng), còn lại 13 ô 0 là bộ nhớ cất 'không có cạnh' — lãng phí điển hình của ma trận với đồ thị thưa.",
      "table": {
       "head": [
        "Đỉnh",
        "Hàng xóm (danh sách kề)",
        "Bậc"
       ],
       "rows": [
        [
         "A (cổng)",
         "B, C",
         "2"
        ],
        [
         "B (thư viện)",
         "A, D, E",
         "3"
        ],
        [
         "C (sân)",
         "A, E",
         "2"
        ],
        [
         "D (phòng Tin)",
         "B, E",
         "2"
        ],
        [
         "E (căng tin)",
         "C, D, B",
         "3"
        ],
        [
         "Tổng",
         "12 mục = 2 × 6 cạnh",
         "12"
        ]
       ]
      },
      "pseudo": "dinh ← [A, B, C, D, E]\ncanh ← [(A,B), (A,C), (B,D), (C,E), (D,E), (B,E)]\nke ← từ điển rỗng, mỗi đỉnh một danh sách trống\nVỚI MỖI (u, v) TRONG canh:\n    THÊM v VÀO ke[u]\n    THÊM u VÀO ke[v]        (cạnh hai chiều ghi cả hai đầu)\nIN ke[B]\nIN tổng độ dài các danh sách trong ke\nma_tran ← bảng 5 × 5 toàn số 0\nVỚI MỖI (u, v) TRONG canh:\n    ma_tran[u][v] ← 1;  ma_tran[v][u] ← 1\nIN từng hàng của ma_tran",
      "scratch": "Tạo 5 danh sách [ke_A], [ke_B], [ke_C], [ke_D], [ke_E] → với mỗi lối đi, thêm tên đỉnh kia vào cả hai danh sách (ví dụ lối A–B: thêm (B) vào [ke_A] và thêm (A) vào [ke_B]) → nói (ke_B) trong 2 giây để thấy hàng xóm của thư viện. Ma trận trong Scratch mô phỏng bằng một danh sách 25 số 0/1, ô hàng i cột j nằm ở mục thứ i × 5 + j + 1.",
      "python": "dinh = [\"A\", \"B\", \"C\", \"D\", \"E\"]\ncanh = [(\"A\", \"B\"), (\"A\", \"C\"), (\"B\", \"D\"),\n        (\"C\", \"E\"), (\"D\", \"E\"), (\"B\", \"E\")]\nke = {d: [] for d in dinh}\nfor u, v in canh:\n    ke[u].append(v)\n    ke[v].append(u)\nprint(ke[\"B\"])\nprint(sum(len(ds) for ds in ke.values()))\nvi_tri = {d: i for i, d in enumerate(dinh)}\nma_tran = [[0] * 5 for _ in range(5)]\nfor u, v in canh:\n    ma_tran[vi_tri[u]][vi_tri[v]] = 1\n    ma_tran[vi_tri[v]][vi_tri[u]] = 1\nfor hang in ma_tran:\n    print(hang)",
      "variant": "Thêm một đỉnh F (nhà xe) chưa nối với ai: danh sách kề chỉ thêm một danh sách trống (vẫn 12 mục), còn ma trận phình từ 25 lên 36 ô. Đồ thị càng nhiều đỉnh thưa, danh sách kề càng thắng đậm — đó là lí do mạng xã hội hàng tỉ người vẫn cất được bằng danh sách kề."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Từ danh sách kề bài mẫu, in bậc của từng đỉnh và đỉnh có bậc lớn nhất.",
       "hint": "Bậc của một đỉnh là độ dài danh sách hàng xóm của nó."
      },
      {
       "level": "Trung bình",
       "task": "Thêm lối đi C–D vào sơ đồ trường. Cập nhật danh sách kề và ma trận kề bằng chương trình, in tổng số mục danh sách kề mới.",
       "hint": "Cạnh mới thêm một mục vào ke[C] và một mục vào ke[D]: tổng thành 14."
      },
      {
       "level": "Nâng cao",
       "task": "Một đồ thị có 1 000 đỉnh và 2 000 cạnh. So sánh bộ nhớ của danh sách kề và ma trận kề; nếu mỗi ô/mục tốn 1 đơn vị, cách nào tốn gấp bao nhiêu lần cách kia?",
       "hint": "Danh sách kề: 2E = 4 000 mục. Ma trận: V² = 1 000 000 ô."
      },
      {
       "level": "Chuyên sâu",
       "task": "Đồ thị có hướng (đường một chiều): mỗi cạnh chỉ ghi vào danh sách của đỉnh xuất phát. Viết chương trình cất đồ thị có hướng của bài mẫu (coi mỗi lối đi là chiều từ đỉnh đứng trước tới đỉnh đứng sau), in danh sách kề và giải thích vì sao tổng số mục lúc này là E chứ không phải 2E, ma trận còn đối xứng không.",
       "hint": "Cạnh có hướng u → v chỉ đóng góp một mục ở ke[u] và một ô 1 ở hàng u cột v."
      }
     ],
     "model": "graphStorage",
     "status": "sau",
     "slug": "do-thi-luu-tru"
    },
    {
     "code": "7.6",
     "title": "Bộ nhớ đệm",
     "grades": [
      4,
      5
     ],
     "goal": "Hiểu bộ nhớ đệm (cache) giữ lại dữ liệu vừa dùng để lần sau lấy nhanh hơn, phân biệt trúng đệm (hit) và trượt đệm (miss), và cách đuổi dữ liệu cũ nhất theo LRU khi đệm đầy.",
     "scenario": "Em mở lại trang web vừa xem thì trang hiện gần như tức thì, trong khi trang mới phải chờ tải. Trình duyệt đã giữ bản sao của trang cũ trong bộ nhớ đệm ngay trên máy. Đệm nhỏ nên không giữ được mọi thứ: khi đầy, nó phải đuổi món lâu không dùng nhất để nhường chỗ cho món mới.",
     "predict": {
      "q": "Bộ nhớ đệm chứa tối đa 3 món, đang giữ [B, C, A] theo thứ tự từ lâu không dùng nhất tới mới dùng nhất. Yêu cầu món D tới (D chưa có trong đệm). Món nào bị đuổi ra?",
      "options": [
       "A, vì A mới dùng nhất",
       "B, vì B lâu không dùng nhất (LRU)",
       "Không món nào, đệm tự phình ra"
      ],
      "answer": 1,
      "explain": "Đệm đã đầy 3 món nên phải đuổi một món để chứa D. Theo LRU (Least Recently Used — lâu không dùng nhất), B bị đuổi vì B không được dùng kể từ lâu nhất, còn A vừa được dùng nên được giữ lại."
     },
     "misconception": {
      "wrong": "Bộ nhớ đệm giữ được mọi thứ đã từng tải, và dữ liệu trong đệm là bản duy nhất nên xóa đệm là mất dữ liệu.",
      "right": "Đệm có dung lượng giới hạn và chỉ giữ bản sao của dữ liệu gốc ở nơi khác (máy chủ, ổ đĩa): xóa đệm chỉ làm lần tải sau chậm lại, không mất dữ liệu. Khi đệm đầy, chính sách đuổi (như LRU) quyết định món nào ra đi, và tỉ lệ trúng đệm quyết định đệm có ích hay không."
     },
     "links": [
      "4.6",
      "6.6",
      "3.3",
      "3.6"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A gặp bộ nhớ đệm qua memo ghi nhớ kết quả (nút 4.6) và từ điển tra cứu nhanh: tính một lần, cất lại, lần sau lấy ngay."
      },
      {
       "bang": "M1",
       "why": "Tỉ lệ trúng đệm và thời gian trung bình là bài toán tỉ lệ – trung bình có trọng số: h × t_trúng + (1 − h) × t_trượt."
      }
     ],
     "sample": {
      "problem": "Bộ nhớ đệm chứa tối đa 3 món, đuổi món lâu không dùng nhất (LRU) khi đầy. Lấy từ đệm tốn 1 đơn vị thời gian (hit), tải từ nguồn tốn 10 đơn vị (miss). Dãy yêu cầu lần lượt là A, B, C, A, D, A. In số lần hit, số lần miss, nội dung đệm cuối cùng (từ lâu không dùng nhất tới mới dùng nhất) và tổng thời gian.",
      "input": "Dung lượng đệm: 3; yêu cầu: A, B, C, A, D, A; hit = 1, miss = 10",
      "output": "2\n4\n['C', 'D', 'A']\n42",
      "frames": [
       {
        "label": "Hình A — Ba yêu cầu đầu đều trượt",
        "type": "table",
        "items": [
         "A: miss → [A]",
         "B: miss → [A, B]",
         "C: miss → [A, B, C]"
        ],
        "hi": [
         2
        ],
        "caption": "Đệm trống nên A, B, C đều phải tải từ nguồn và được cất vào đệm. Đệm đầy 3 món, B là món lâu không dùng thứ hai, A lâu nhất.",
        "head": [
         "Yêu cầu",
         "Kết quả",
         "Đệm sau bước"
        ],
        "rows": [
         [
          "A",
          "miss",
          "[A]"
         ],
         [
          "B",
          "miss",
          "[A, B]"
         ],
         [
          "C",
          "miss",
          "[A, B, C]"
         ]
        ]
       },
       {
        "label": "Hình B — Yêu cầu A lần nữa: trúng đệm",
        "type": "table",
        "items": [
         "A: hit!",
         "đệm: [B, C, A]",
         "thời gian: 1 thay vì 10"
        ],
        "hi": [
         1
        ],
        "caption": "A đã có trong đệm nên lấy ngay trong 1 đơn vị thời gian. A vừa được dùng nên nhảy lên vị trí mới nhất, B thành món lâu không dùng nhất.",
        "head": [
         "Yêu cầu",
         "Kết quả",
         "Đệm sau bước"
        ],
        "rows": [
         [
          "A",
          "hit",
          "[B, C, A]"
         ],
         [
          "Thời gian",
          "1",
          "thay vì 10"
         ]
        ]
       },
       {
        "label": "Hình C — Yêu cầu D: trượt, đuổi B",
        "type": "table",
        "items": [
         "D: miss",
         "đuổi B (LRU)",
         "đệm: [C, A, D]"
        ],
        "hi": [
         1
        ],
        "caption": "D chưa có trong đệm và đệm đã đầy: B bị đuổi vì lâu không dùng nhất. D được tải về và cất vào vị trí mới nhất.",
        "head": [
         "Yêu cầu",
         "Kết quả",
         "Đệm sau bước"
        ],
        "rows": [
         [
          "D",
          "miss",
          "đuổi B (LRU)"
         ],
         [
          "Đệm",
          "",
          "[C, A, D]"
         ]
        ]
       },
       {
        "label": "Hình Z — Yêu cầu A cuối: trúng, tổng kết",
        "type": "table",
        "items": [
         "A: hit!",
         "đệm cuối: [C, D, A]",
         "2 hit, 4 miss",
         "tổng 42 thay vì 60"
        ],
        "hi": [
         1
        ],
        "caption": "A trúng đệm lần nữa. Tổng thời gian 2 × 1 + 4 × 10 = 42, tiết kiệm 18 so với không có đệm (6 × 10 = 60).",
        "head": [
         "Yêu cầu",
         "Kết quả",
         "Đệm sau bước"
        ],
        "rows": [
         [
          "A",
          "hit",
          "[C, D, A]"
         ],
         [
          "Tổng kết",
          "2 hit, 4 miss",
          "42 thay vì 60"
         ]
        ]
       }
      ],
      "formula": "Tỉ lệ trúng h = số hit / tổng yêu cầu = 2/6 = 1/3. Thời gian trung bình mỗi yêu cầu = h × 1 + (1 − h) × 10 = 7, tổng 6 yêu cầu là 42. Đệm càng trúng nhiều, thời gian trung bình càng gần chi phí hit.",
      "proof": "Lần theo từng yêu cầu: A, B, C trượt và lấp đầy đệm theo thứ tự [A, B, C]. Yêu cầu A trúng, A thành món mới nhất nên thứ tự thành [B, C, A] và B thành món lâu không dùng nhất. Yêu cầu D trượt, đệm đầy nên LRU đuổi đúng B, đệm thành [C, A, D]. Yêu cầu A cuối trúng, đệm thành [C, D, A]. Đếm được 2 hit và 4 miss, tổng thời gian 2 × 1 + 4 × 10 = 42, khớp với chương trình. Bất biến LRU: đệm luôn chứa các món phân biệt được dùng gần đây nhất, tối đa bằng dung lượng.",
      "table": {
       "head": [
        "Yêu cầu",
        "Hit/Miss",
        "Đệm sau yêu cầu (cũ → mới)",
        "Thời gian"
       ],
       "rows": [
        [
         "A",
         "miss",
         "[A]",
         "10"
        ],
        [
         "B",
         "miss",
         "[A, B]",
         "10"
        ],
        [
         "C",
         "miss",
         "[A, B, C]",
         "10"
        ],
        [
         "A",
         "hit",
         "[B, C, A]",
         "1"
        ],
        [
         "D",
         "miss (đuổi B)",
         "[C, A, D]",
         "10"
        ],
        [
         "A",
         "hit",
         "[C, D, A]",
         "1"
        ],
        [
         "Tổng",
         "2 hit, 4 miss",
         "—",
         "42"
        ]
       ]
      },
      "pseudo": "dem ← []          (thứ tự: lâu không dùng nhất → mới dùng nhất)\nhit ← 0;  miss ← 0\nVỚI MỖI yeu_cau TRONG [A, B, C, A, D, A]:\n    NẾU yeu_cau CÓ TRONG dem THÌ\n        hit ← hit + 1\n        CHUYỂN yeu_cau LÊN CUỐI dem     (mới dùng nhất)\n    CÒN LẠI\n        miss ← miss + 1\n        NẾU dem ĐÃ CÓ 3 MÓN THÌ XÓA MÓN ĐẦU dem   (đuổi LRU)\n        THÊM yeu_cau VÀO CUỐI dem\nIN hit, miss, dem, hit × 1 + miss × 10",
      "scratch": "Tạo danh sách [dem] → với mỗi yêu cầu trong dãy A, B, C, A, D, A: nếu [dem] chứa yêu cầu thì tăng [hit] và chuyển mục đó xuống cuối danh sách; nếu không, tăng [miss], nếu độ dài [dem] bằng 3 thì xóa mục thứ (1), rồi thêm yêu cầu vào [dem] → nói (kết hợp (hit) (kết hợp ( hit, ) (miss))) trong 2 giây.",
      "python": "dem = []\nhit = 0\nmiss = 0\nfor yeu_cau in [\"A\", \"B\", \"C\", \"A\", \"D\", \"A\"]:\n    if yeu_cau in dem:\n        hit += 1\n        dem.remove(yeu_cau)\n        dem.append(yeu_cau)\n    else:\n        miss += 1\n        if len(dem) == 3:\n            dem.pop(0)\n        dem.append(yeu_cau)\nprint(hit)\nprint(miss)\nprint(dem)\nprint(hit * 1 + miss * 10)",
      "variant": "Tăng dung lượng đệm lên 4 món với cùng dãy yêu cầu: D không còn đuổi ai, nhưng số hit vẫn là 2 vì B không được yêu cầu lại — đệm to hơn không tự sinh thêm hit. Đệm chỉ phát huy khi dữ liệu được dùng lại; dãy yêu cầu toàn món mới thì đệm to mấy cũng trượt hết."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Đệm dung lượng 2, dãy yêu cầu A, B, A. Mô phỏng LRU bằng tay hoặc chương trình: mấy hit, mấy miss, đệm cuối cùng chứa gì?",
       "hint": "A miss, B miss, A hit; đệm cuối [B, A]."
      },
      {
       "level": "Trung bình",
       "task": "Với dãy yêu cầu bài mẫu A, B, C, A, D, A nhưng dung lượng đệm chỉ 2, viết chương trình tính số hit, miss và tổng thời gian (hit = 1, miss = 10), so sánh với dung lượng 3.",
       "hint": "Đổi số 3 thành 2 trong chương trình mẫu; để ý A bị đuổi trước khi được yêu cầu lại hay không."
      },
      {
       "level": "Nâng cao",
       "task": "So sánh LRU với FIFO (đuổi món vào đệm sớm nhất, bất kể mới dùng hay chưa) trên dãy bài mẫu: hai chính sách đuổi món nào khi D tới, và tổng thời gian chênh nhau bao nhiêu?",
       "hint": "FIFO đuổi A (vào sớm nhất) dù A vừa được dùng; yêu cầu A cuối khi đó thành miss."
      },
      {
       "level": "Chuyên sâu",
       "task": "Viết chương trình mô phỏng đệm LRU cho dãy yêu cầu và dung lượng bất kì, in tỉ lệ trúng và thời gian trung bình. Thử dãy lặp A, B, A, B, A, B với dung lượng 2 và dãy A, B, C, D, A, B, C, D với dung lượng 3; giải thích vì sao một dãy trúng gần hết còn dãy kia trượt hết.",
       "hint": "Dãy thứ hai mỗi món quay lại sau khi đã bị đuổi vì dung lượng nhỏ hơn số món phân biệt trong vòng lặp."
      }
     ],
     "model": "cacheMemory",
     "status": "sau",
     "slug": "bo-nho-dem"
    },
    {
     "code": "7.7",
     "title": "Tập hợp — loại trùng, hợp và giao",
     "grades": [
      4,
      5
     ],
     "goal": "Hiểu tập hợp là bộ sưu tập không chứa phần tử trùng và không quan tâm thứ tự. Biết ba phép toán: loại trùng, hợp (ở ít nhất một trong hai tập) và giao (ở cả hai tập), cùng công thức đếm |A ∪ B| = |A| + |B| − |A ∩ B|.",
     "scenario": "Đầu năm học, hai câu lạc bộ nhận đăng ký. Danh sách Câu lạc bộ Tin học có một bạn ghi tên hai lần, và nhiều bạn đăng ký cả hai câu lạc bộ. Thầy cần biết: mỗi câu lạc bộ thật ra có mấy bạn, tổng cộng có bao nhiêu bạn khác nhau tham gia, và những bạn nào sinh hoạt ở cả hai nơi để tránh xếp lịch trùng.",
     "predict": {
      "q": "Câu lạc bộ Tin học có 5 bạn khác nhau, Câu lạc bộ Cờ vua có 5 bạn khác nhau, trong đó 3 bạn tham gia cả hai. Tổng số bạn khác nhau tham gia ít nhất một câu lạc bộ là bao nhiêu?",
      "options": [
       "10 bạn",
       "7 bạn",
       "3 bạn"
      ],
      "answer": 1,
      "explain": "Cộng 5 + 5 = 10 sẽ đếm 3 bạn ở cả hai câu lạc bộ tới hai lần. Trừ đi một lần đếm thừa: 10 − 3 = 7 bạn khác nhau."
     },
     "misconception": {
      "wrong": "Hợp của hai tập hợp chỉ là nối hai danh sách lại với nhau, và phần tử trùng vẫn giữ nguyên.",
      "right": "Tập hợp không chứa phần tử trùng: nối hai danh sách rồi phải loại bỏ các tên xuất hiện lần thứ hai. Thứ tự cũng không quan trọng: {An, Bình} và {Bình, An} là cùng một tập hợp. Nhờ loại trùng, câu hỏi «bạn này đã có trong tập chưa?» trả lời rất nhanh và đếm số phần tử luôn đúng."
     },
     "links": [
      "7.1",
      "3.3",
      "1.2"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A dùng tập hợp để loại trùng, đếm số giá trị khác nhau và kiểm tra một giá trị đã xuất hiện chưa — trong Python là kiểu set với các phép | (hợp) và & (giao)."
      },
      {
       "bang": "M1",
       "why": "Công thức bao hàm – loại trừ |A ∪ B| = |A| + |B| − |A ∩ B| là bài đếm kinh điển của M1: cộng hai nhóm rồi trừ phần bị đếm hai lần."
      },
      {
       "bang": "D1",
       "why": "Trong trò chơi Scratch, danh sách đồ vật nhặt được phải loại trùng: chỉ thêm vật mới nếu danh sách chưa chứa vật đó — đúng ý tưởng tập hợp bằng khối «chứa»."
      }
     ],
     "sample": {
      "problem": "Danh sách đăng ký Câu lạc bộ Tin học: An, Bình, Chi, Dũng, Hà, An (An ghi tên hai lần). Danh sách Câu lạc bộ Cờ vua: Chi, Dũng, Khánh, Linh, Hà. Hãy loại trùng trong từng danh sách, tìm các bạn tham gia ít nhất một câu lạc bộ (hợp), các bạn tham gia cả hai câu lạc bộ (giao), và đếm số bạn của mỗi nhóm.",
      "input": "Tin học: An, Bình, Chi, Dũng, Hà, An\nCờ vua: Chi, Dũng, Khánh, Linh, Hà",
      "output": "Tin học (đã loại trùng): 5 bạn — An, Bình, Chi, Dũng, Hà\nCờ vua: 5 bạn — Chi, Dũng, Hà, Khánh, Linh\nCả hai câu lạc bộ: 3 bạn — Chi, Dũng, Hà\nÍt nhất một câu lạc bộ: 7 bạn — An, Bình, Chi, Dũng, Hà, Khánh, Linh",
      "frames": [
       {
        "label": "Hình A — Hai danh sách đăng ký, một tên bị ghi hai lần",
        "type": "table",
        "items": [
         "Tin học: An, Bình, Chi, Dũng, Hà, An",
         "Cờ vua: Chi, Dũng, Khánh, Linh, Hà"
        ],
        "hi": [
         0
        ],
        "caption": "Danh sách Tin học có 6 dòng nhưng An xuất hiện hai lần. Đếm dòng sẽ ra 6, đếm bạn thật chỉ có 5.",
        "head": [
         "Câu lạc bộ",
         "Danh sách đăng ký"
        ],
        "rows": [
         [
          "Tin học",
          "An, Bình, Chi, Dũng, Hà, An"
         ],
         [
          "Cờ vua",
          "Chi, Dũng, Khánh, Linh, Hà"
         ]
        ]
       },
       {
        "label": "Hình B — Loại trùng: mỗi câu lạc bộ còn 5 bạn",
        "type": "venn",
        "items": [
         "Tin học: {An, Bình, Chi, Dũng, Hà}",
         "Cờ vua: {Chi, Dũng, Hà, Khánh, Linh}"
        ],
        "hi": [],
        "caption": "Bỏ lần xuất hiện thứ hai của An, tập Tin học còn 5 phần tử. Tập Cờ vua vốn không trùng, có 5 phần tử.",
        "leftLabel": "Tin học",
        "rightLabel": "Cờ vua",
        "leftOnly": [
         "An",
         "Bình"
        ],
        "both": [
         "Chi",
         "Dũng",
         "Hà"
        ],
        "rightOnly": [
         "Khánh",
         "Linh"
        ]
       },
       {
        "label": "Hình C — Giao: bạn ở cả hai câu lạc bộ",
        "type": "venn",
        "items": [
         "Chi",
         "Dũng",
         "Hà"
        ],
        "hi": [],
        "caption": "Chi, Dũng và Hà có mặt trong cả hai tập: giao có 3 bạn. Đây là nhóm cần chú ý khi xếp lịch sinh hoạt hai câu lạc bộ.",
        "leftLabel": "Tin học",
        "rightLabel": "Cờ vua",
        "leftOnly": [
         "An",
         "Bình"
        ],
        "both": [
         "Chi",
         "Dũng",
         "Hà"
        ],
        "rightOnly": [
         "Khánh",
         "Linh"
        ]
       },
       {
        "label": "Hình Z — Hợp: 7 bạn khác nhau",
        "type": "venn",
        "items": [
         "An",
         "Bình",
         "Chi",
         "Dũng",
         "Hà",
         "Khánh",
         "Linh"
        ],
        "hi": [],
        "caption": "Hợp gồm 7 bạn: 2 bạn chỉ ở Tin học (An, Bình), 3 bạn ở cả hai (Chi, Dũng, Hà), 2 bạn chỉ ở Cờ vua (Khánh, Linh). Kiểm tra: 5 + 5 − 3 = 7.",
        "leftLabel": "Tin học",
        "rightLabel": "Cờ vua",
        "leftOnly": [
         "An",
         "Bình"
        ],
        "both": [
         "Chi",
         "Dũng",
         "Hà"
        ],
        "rightOnly": [
         "Khánh",
         "Linh"
        ]
       }
      ],
      "formula": "|A ∪ B| = |A| + |B| − |A ∩ B| = 5 + 5 − 3 = 7. Chỉ ở Tin học: 5 − 3 = 2 bạn (An, Bình). Chỉ ở Cờ vua: 5 − 3 = 2 bạn (Khánh, Linh). Tổng kiểm tra: 2 + 3 + 2 = 7.",
      "proof": "Khi cộng |A| + |B|, mỗi bạn ở đúng một câu lạc bộ được đếm một lần, còn mỗi bạn ở cả hai câu lạc bộ được đếm hai lần. Muốn mỗi bạn chỉ đếm một lần phải trừ đi đúng số bạn bị đếm thừa, tức |A ∩ B| = 3. Vậy số bạn khác nhau là 5 + 5 − 3 = 7, khớp với danh sách hợp liệt kê trực tiếp. Loại trùng trước khi đếm là điều kiện tiên quyết: nếu giữ nguyên 6 dòng đăng ký Tin học, công thức cho 6 + 5 − 3 = 8, sai vì An bị đếm hai lần ngay trong một tập.",
      "table": {
       "head": [
        "Nhóm bạn",
        "Danh sách",
        "Số bạn"
       ],
       "rows": [
        [
         "Chỉ ở Tin học",
         "An, Bình",
         "2"
        ],
        [
         "Ở cả hai câu lạc bộ (giao)",
         "Chi, Dũng, Hà",
         "3"
        ],
        [
         "Chỉ ở Cờ vua",
         "Khánh, Linh",
         "2"
        ],
        [
         "Ít nhất một câu lạc bộ (hợp)",
         "An, Bình, Chi, Dũng, Hà, Khánh, Linh",
         "7"
        ],
        [
         "Kiểm tra bằng công thức",
         "5 + 5 − 3",
         "7"
        ]
       ]
      },
      "pseudo": "tin_hoc ← tập hợp từ danh sách đăng ký Tin học   (tự loại trùng)\nco_vua ← tập hợp từ danh sách đăng ký Cờ vua\ngiao ← các bạn có trong CẢ tin_hoc VÀ co_vua\nhop ← các bạn có trong tin_hoc HOẶC co_vua (mỗi bạn một lần)\nIN số bạn và danh sách của từng nhóm",
      "scratch": "Scratch không có sẵn tập hợp nên ta tự làm bằng danh sách và khối «chứa». Tạo danh sách [tin_hoc] rỗng; với mỗi tên trong danh sách đăng ký, nếu [tin_hoc] chưa chứa tên đó thì mới thêm vào — An lần thứ hai bị bỏ qua. Làm tương tự cho [co_vua]. Để tìm giao: lặp qua [tin_hoc], tên nào cũng có trong [co_vua] thì thêm vào danh sách [ca_hai]. Để tìm hợp: sao chép [tin_hoc] sang [hop] rồi lặp qua [co_vua], chỉ thêm tên chưa có trong [hop]. Cuối cùng nói độ dài của [hop].",
      "python": "dang_ky_tin = [\"An\", \"Bình\", \"Chi\", \"Dũng\", \"Hà\", \"An\"]\ndang_ky_co = [\"Chi\", \"Dũng\", \"Khánh\", \"Linh\", \"Hà\"]\ntin_hoc = set(dang_ky_tin)\nco_vua = set(dang_ky_co)\ngiao = tin_hoc & co_vua\nhop = tin_hoc | co_vua\nprint(f\"Tin học (đã loại trùng): {len(tin_hoc)} bạn — \"\n      + \", \".join(sorted(tin_hoc)))\nprint(f\"Cờ vua: {len(co_vua)} bạn — \" + \", \".join(sorted(co_vua)))\nprint(f\"Cả hai câu lạc bộ: {len(giao)} bạn — \" + \", \".join(sorted(giao)))\nprint(f\"Ít nhất một câu lạc bộ: {len(hop)} bạn — \" + \", \".join(sorted(hop)))",
      "variant": "Thêm Câu lạc bộ Bóng đá với các bạn Bình, Hà, Khánh, Minh: hợp của cả ba câu lạc bộ có 8 bạn (thêm Minh), giao của cả ba chỉ còn Hà. Với ba tập, công thức đếm dài hơn vì phần bị đếm thừa chồng chéo nhiều lớp — máy tính dùng tập hợp vẫn tính đúng ngay, đó là lý do nên để máy đếm khi số nhóm tăng lên."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Danh sách mượn sách trong tuần: Mai, Nam, Mai, Lan, Nam, Mai. Loại trùng thì có mấy bạn đã mượn sách, là những bạn nào?",
       "hint": "Giữ mỗi tên một lần: Mai, Nam, Lan — 3 bạn."
      },
      {
       "level": "Trung bình",
       "task": "Lớp có 32 bạn, 18 bạn thích bóng đá, 15 bạn thích cờ vua, 9 bạn thích cả hai. Hỏi bao nhiêu bạn thích ít nhất một trong hai môn, bao nhiêu bạn không thích môn nào?",
       "hint": "Ít nhất một môn: 18 + 15 − 9 = 24 bạn. Không thích môn nào: 32 − 24 = 8 bạn."
      },
      {
       "level": "Nâng cao",
       "task": "Cho hai danh sách số: A = [3, 1, 4, 1, 5, 9, 2, 6, 5] và B = [5, 3, 5, 8, 9, 7]. Tìm giao, hợp và các số chỉ có trong A mà không có trong B. Kiểm tra công thức |A ∪ B| = |A| + |B| − |A ∩ B| bằng số đếm thật.",
       "hint": "A loại trùng còn 7 số, B còn 5 số, giao là {3, 5, 9} có 3 số, hợp có 7 + 5 − 3 = 9 số."
      },
      {
       "level": "Chuyên sâu",
       "task": "Viết chương trình Python đọc danh sách đăng ký của ba câu lạc bộ, in số bạn tham gia đúng một câu lạc bộ, đúng hai câu lạc bộ và cả ba câu lạc bộ. Thử với dữ liệu bài mẫu cộng thêm Câu lạc bộ Bóng đá: Bình, Hà, Khánh, Minh.",
       "hint": "Đếm cho mỗi bạn trong hợp của ba tập xem bạn ấy thuộc mấy tập; kết quả mẫu: đúng một câu lạc bộ có 3 bạn (An, Linh, Minh), đúng hai có 4 bạn (Bình, Chi, Dũng, Khánh), cả ba có 1 bạn (Hà)."
      }
     ],
     "model": "setOps",
     "status": "sau",
     "slug": "tap-hop"
    }
   ],
   "slug": "cau-truc-du-lieu"
  },
  {
   "id": 8,
   "name": "Thuật toán quanh ta",
   "tag": "Thuật toán trong đời sống số",
   "color": "#65a30d",
   "desc": "Gợi ý nội dung, nén dữ liệu, mã hóa, lịch trình, xếp hạng tìm kiếm và sai lệch thuật toán: hiểu để làm chủ công nghệ.",
   "status": "sau",
   "nodes": [
    {
     "code": "8.1",
     "exercises": [
      {
       "hint": "Cộng hai trọng số của từng mục: 3 + 2, 2 + 1, 3 + 1.",
       "level": "Dễ",
       "task": "Hồ sơ sở thích: nhạc 2, vẽ 3, thể thao 1. Tính điểm cho ba mục: Vẽ cùng nhạc (vẽ, nhạc), Nhạc thể thao (nhạc, thể thao), Vẽ thể thao (vẽ, thể thao) và xếp thứ tự gợi ý."
      },
      {
       "hint": "Điểm mới là 3 + 0 = 3; nhớ quy tắc bằng điểm giữ thứ tự gốc, mục mới đứng cuối danh sách.",
       "level": "Trung bình",
       "task": "Thêm mục thứ tư vào bài mẫu: Robot nấu ăn (robot, nấu ăn). Tính điểm, chèn vào thứ tự gợi ý và cho biết ba gợi ý đầu tiên có đổi không."
      },
      {
       "hint": "Nghĩ về vòng phản hồi: xem robot → trọng số robot tăng → gợi ý thêm robot. Cách phá: tự tìm chủ đề mới, hỏi thầy cô hoặc bạn bè, kiểm tra nguồn.",
       "level": "Nâng cao",
       "task": "Một bạn chỉ xem video robot được gợi ý, không bao giờ tự tìm chủ đề khác. Sau một tháng, hồ sơ sở thích và danh sách gợi ý của bạn ấy sẽ thay đổi thế nào? Nêu một cách tự phá vòng lặp đó mà vẫn an toàn."
      },
      {
       "hint": "Điểm của một mục là tổng trọng số mọi chủ đề của nó; chủ đề chưa có trong hồ sơ tính 0 điểm bằng so_thich.get(chu_de, 0).",
       "level": "Chuyên sâu",
       "task": "Viết chương trình Python nhận hồ sơ sở thích và danh sách mục (mỗi mục có thể có 1, 2 hoặc 3 chủ đề), chấm điểm bằng vòng lặp, sắp xếp giảm dần và in 3 gợi ý đầu. Thử với dữ liệu bài mẫu và kiểm tra kết quả khớp."
      }
     ],
     "goal": "Hiểu gợi ý là bài toán chấm điểm và sắp xếp: hồ sơ sở thích cho mỗi chủ đề một trọng số, điểm của một mục bằng tổng trọng số các chủ đề của mục đó, mục điểm cao nhất được gợi ý trước.",
     "grades": [
      4,
      5
     ],
     "links": [
      "2.1",
      "8.5",
      "8.6"
     ],
     "misconception": {
      "right": "Ứng dụng chỉ đoán từ dấu hiệu quá khứ: chủ đề em đã xem, đã bấm thích. Đoán có thể sai, và nếu em chỉ xem nội dung được gợi ý, hồ sơ sở thích càng hẹp lại — thỉnh thoảng hãy tự tìm chủ đề mới và kiểm tra nguồn trước khi tin.",
      "wrong": "Ứng dụng biết chắc em thích gì và mục được gợi ý đầu tiên luôn là mục hay nhất, đúng nhất."
     },
     "predict": {
      "answer": 1,
      "explain": "Robot vẽ tranh được 3 + 2 = 5 điểm, cao hơn Khám phá robot 3 + 1 = 4 và Robot đá bóng 3 + 0 = 3. Mục khớp với hai chủ đề em thích nhất đứng đầu.",
      "options": [
       "Khám phá robot (robot + khoa học)",
       "Robot vẽ tranh (robot + vẽ)",
       "Robot đá bóng (robot + thể thao)"
      ],
      "q": "Hồ sơ sở thích: robot 3 điểm, vẽ 2 điểm, khoa học 1 điểm, thể thao 0 điểm. Mục nào được gợi ý đầu tiên?"
     },
     "sample": {
      "formula": "diem(muc) = so_thich[chu_de_1] + so_thich[chu_de_2]. Ví dụ Robot vẽ tranh: 3 + 2 = 5; Khám phá robot: 3 + 1 = 4; Robot đá bóng: 3 + 0 = 3. Gợi ý = sắp xếp giảm dần theo diem rồi lấy 3 mục đầu.",
      "frames": [
       {
        "caption": "Mỗi chủ đề có một trọng số: chủ đề em chọn nhiều lần trong quá khứ được điểm cao hơn. Đây là dữ liệu vào của thuật toán gợi ý.",
        "hi": [
         0,
         1
        ],
        "items": [
         "robot: 3",
         "vẽ: 2",
         "khoa học: 1",
         "thiên nhiên: 1",
         "thể thao: 0",
         "nấu ăn: 0",
         "gia đình: 0"
        ],
        "label": "Hình A — Hồ sơ sở thích",
        "type": "table",
        "head": [
         "Chủ đề",
         "Điểm sở thích"
        ],
        "rows": [
         [
          "robot",
          3
         ],
         [
          "vẽ",
          2
         ],
         [
          "khoa học",
          1
         ],
         [
          "thiên nhiên",
          1
         ],
         [
          "thể thao",
          0
         ],
         [
          "nấu ăn",
          0
         ],
         [
          "gia đình",
          0
         ]
        ]
       },
       {
        "caption": "Điểm từng video theo thứ tự gốc: Robot vẽ tranh 5, Robot đá bóng 3, Bếp vui 0, Vẽ thiên nhiên 3, Khám phá robot 4. Đã xét đủ 5 mục, mỗi mục cộng 2 trọng số.",
        "hi": [
         0
        ],
        "items": [
         5,
         3,
         0,
         3,
         4
        ],
        "label": "Hình B — Chấm điểm 5 video",
        "type": "bars",
        "labels": [
         "Robot vẽ",
         "Robot bóng",
         "Bếp vui",
         "Khám phá",
         "Thiên nhiên"
        ]
       },
       {
        "caption": "Sắp xếp điểm từ cao xuống thấp: 5, 4, 3, 3, 0. Hai mục cùng 3 điểm giữ thứ tự gốc nên Robot đá bóng đứng trước Vẽ thiên nhiên.",
        "hi": [
         0,
         1,
         2
        ],
        "items": [
         5,
         4,
         3,
         3,
         0
        ],
        "label": "Hình C — Sắp xếp giảm dần",
        "type": "bars",
        "labels": [
         "5",
         "4",
         "3",
         "3",
         "0"
        ]
       },
       {
        "caption": "Ba mục điểm cao nhất được đưa lên đầu trang. Vẽ thiên nhiên cũng 3 điểm nhưng xếp thứ tư vì đứng sau trong danh sách gốc.",
        "hi": [
         0
        ],
        "items": [
         "1. Robot vẽ tranh: 5",
         "2. Khám phá robot: 4",
         "3. Robot đá bóng: 3"
        ],
        "label": "Hình Z — Ba gợi ý đầu tiên",
        "type": "table",
        "head": [
         "Hạng",
         "Video",
         "Điểm"
        ],
        "rows": [
         [
          1,
          "Robot vẽ tranh",
          5
         ],
         [
          2,
          "Khám phá robot",
          4
         ],
         [
          3,
          "Robot đá bóng",
          3
         ]
        ]
       }
      ],
      "input": "so_thich = {robot: 3, ve: 2, khoa hoc: 1, thien nhien: 1, the thao: 0, nau an: 0, gia dinh: 0}; 5 video, mỗi video 2 chủ đề",
      "output": "Robot vẽ tranh: 5\nKhám phá robot: 4\nRobot đá bóng: 3",
      "problem": "Hồ sơ sở thích của một bạn: robot 3 điểm, vẽ 2 điểm, khoa học 1 điểm, thiên nhiên 1 điểm, thể thao 0, nấu ăn 0, gia đình 0. Năm video mới có hai chủ đề: Robot vẽ tranh (robot, vẽ), Robot đá bóng (robot, thể thao), Bếp vui (nấu ăn, gia đình), Vẽ thiên nhiên (vẽ, thiên nhiên), Khám phá robot (robot, khoa học). Chấm điểm từng video và gợi ý 3 video đầu tiên; nếu bằng điểm, giữ thứ tự gốc trong danh sách.",
      "proof": "Thuật toán xét cả 5 mục nên không bỏ sót mục nào: điểm lần lượt là 5, 3, 0, 3, 4. Điểm lớn nhất là 5 (Robot vẽ tranh), lớn thứ hai là 4 (Khám phá robot). Hai mục cùng 3 điểm được giữ thứ tự gốc theo quy tắc đã nêu, nên vị trí thứ ba thuộc Robot đá bóng. Lưu ý: chứng minh này chỉ khẳng định thứ tự đúng theo công thức chấm điểm, không khẳng định bạn ấy thật sự thích video đó nhất — hồ sơ sở thích có thể đã cũ hoặc chưa đầy đủ.",
      "pseudo": "ĐỌC so_thich và danh sách muc (tên, chủ đề 1, chủ đề 2)\nVỚI MỖI muc:\n    diem[muc] ← so_thich[chủ đề 1] + so_thich[chủ đề 2]\nSẮP XẾP muc theo diem giảm dần (bằng điểm giữ thứ tự gốc)\nIN 3 muc đầu tiên kèm điểm",
      "python": "so_thich = {\"robot\": 3, \"ve\": 2, \"khoa hoc\": 1, \"thien nhien\": 1,\n            \"the thao\": 0, \"nau an\": 0, \"gia dinh\": 0}\nmuc = [(\"Robot vẽ tranh\", \"robot\", \"ve\"),\n       (\"Robot đá bóng\", \"robot\", \"the thao\"),\n       (\"Bếp vui\", \"nau an\", \"gia dinh\"),\n       (\"Vẽ thiên nhiên\", \"ve\", \"thien nhien\"),\n       (\"Khám phá robot\", \"robot\", \"khoa hoc\")]\ndiem = [(ten, so_thich[a] + so_thich[b]) for ten, a, b in muc]\ndiem.sort(key=lambda x: -x[1])\nfor ten, d in diem[:3]:\n    print(f\"{ten}: {d}\")",
      "scratch": "Khi bấm cờ xanh → tạo các biến [robot]=3, [ve]=2, [khoa_hoc]=1, [thien_nhien]=1, [the_thao]=0, [nau_an]=0, [gia_dinh]=0 → đặt [diem_robot_ve] thành ((robot)+(ve)) → đặt [diem_kham_pha] thành ((robot)+(khoa_hoc)) → đặt [diem_da_bong] thành ((robot)+(the_thao)) → đặt [diem_ve_thien_nhien] thành ((ve)+(thien_nhien)) → đặt [diem_bep_vui] thành ((nau_an)+(gia_dinh)) → nói (kết hợp [Gợi ý 1: Robot vẽ tranh ] (diem_robot_ve)) trong 2 giây. Nâng cao: đưa tên và điểm vào hai danh sách rồi sắp xếp giảm dần bằng vòng lặp đổi chỗ.",
      "table": {
       "head": [
        "Video",
        "Chủ đề",
        "Phép tính",
        "Điểm"
       ],
       "rows": [
        [
         "Robot vẽ tranh",
         "robot + vẽ",
         "3 + 2",
         "5"
        ],
        [
         "Robot đá bóng",
         "robot + thể thao",
         "3 + 0",
         "3"
        ],
        [
         "Bếp vui",
         "nấu ăn + gia đình",
         "0 + 0",
         "0"
        ],
        [
         "Vẽ thiên nhiên",
         "vẽ + thiên nhiên",
         "2 + 1",
         "3"
        ],
        [
         "Khám phá robot",
         "robot + khoa học",
         "3 + 1",
         "4"
        ],
        [
         "Gợi ý 3 mục đầu",
         "sắp xếp giảm dần",
         "5 ≥ 4 ≥ 3",
         "Robot vẽ tranh, Khám phá robot, Robot đá bóng"
        ]
       ]
      },
      "variant": "Tuần này bạn ấy xem nhiều video thể thao nên trọng số thể thao tăng từ 0 lên 2. Robot đá bóng thành 3 + 2 = 5 điểm, bằng Robot vẽ tranh; giữ thứ tự gốc thì ba gợi ý thành Robot vẽ tranh, Robot đá bóng, Khám phá robot. Chỉ một trọng số đổi, thứ tự gợi ý đã đổi theo — đó là vòng phản hồi: xem gì nhiều, máy gợi ý thêm thứ đó."
     },
     "scenario": "Mở ứng dụng học tập, em thấy ngay vài video đúng chủ đề mình hay xem. Ứng dụng không đọc được suy nghĩ: nó ghi lại những chủ đề em đã chọn trước đây, chấm điểm từng nội dung mới theo mức khớp với sở thích đó, rồi đưa điểm cao lên trước. Hiểu cách chấm điểm, em sẽ biết vì sao mình chỉ thấy một kiểu nội dung và khi nào nên tự tìm chủ đề mới.",
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A thường yêu cầu chấm điểm từng phần tử rồi sắp xếp giảm dần bằng Python — đúng hai bước cốt lõi của thuật toán gợi ý."
      },
      {
       "bang": "M1",
       "why": "Bài tư duy về trọng số và thứ tự ưu tiên: đổi một trọng số, thứ tự kết quả đổi theo."
      }
     ],
     "title": "Gợi ý nội dung",
     "model": "recommender",
     "status": "sau",
     "slug": "goi-y-noi-dung"
    },
    {
     "code": "8.2",
     "exercises": [
      {
       "hint": "Đếm từng lượt: 3 chữ B, 5 chữ A, 2 chữ C.",
       "level": "Dễ",
       "task": "Nén chuỗi BBBAAAAACC bằng RLE và cho biết độ dài trước, sau khi nén."
      },
      {
       "hint": "Viết lại từng kí tự đủ số lần; X ở đầu và X ở cuối không kề nhau trong chuỗi gốc.",
       "level": "Trung bình",
       "task": "Giải nén bản nén 4X2Y1Z3X thành chuỗi gốc. Vì sao X xuất hiện hai lần trong bản nén mà không gộp thành 7X?"
      },
      {
       "hint": "Ba lượt dài cho bản nén rất ngắn; xen kẽ thì mỗi lượt dài 1 và bản nén phình ra.",
       "level": "Nâng cao",
       "task": "Một hàng điểm ảnh của bầu trời là 20 điểm xanh, 5 điểm trắng, 20 điểm xanh. Nén RLE hàng này được gì và tiết kiệm bao nhiêu? Nếu hàng là các điểm xanh, trắng xen kẽ nhau thì sao?"
      },
      {
       "hint": "Khi giải nén, đọc liên tiếp các chữ số để lấy số lượng rồi mới đọc kí tự; khi nén, số lượng có thể có hai chữ số.",
       "level": "Chuyên sâu",
       "task": "Viết chương trình Python nén và giải nén RLE cho chuỗi bất kì chỉ gồm chữ cái, kể cả lượt dài từ 10 kí tự trở lên (ví dụ 12 chữ A ghi thành 12A). Kiểm tra giải nén luôn khôi phục đúng chuỗi gốc với vài chuỗi tự chọn."
      }
     ],
     "goal": "Hiểu nén RLE (Run-Length Encoding): quét chuỗi, đếm mỗi lượt kí tự giống nhau liên tiếp và ghi thành cặp số lượng + kí tự; giải nén là viết lại kí tự đủ số lần, khôi phục đúng chuỗi gốc.",
     "grades": [
      4,
      5
     ],
     "links": [
      "1.3",
      "3.5",
      "8.3"
     ],
     "misconception": {
      "right": "RLE là nén không mất dữ liệu: giải nén khôi phục đúng từng kí tự. Nhưng nếu chuỗi ít lặp lại, bản nén còn dài hơn bản gốc. Một số cách nén ảnh, nhạc khác chấp nhận mất chi tiết khó nhận ra để nhỏ hơn nữa — đó là nén mất dữ liệu, phải chọn đúng loại cho từng việc.",
      "wrong": "Nén dữ liệu luôn làm tệp nhỏ đi và luôn làm mất một phần nội dung."
     },
     "predict": {
      "answer": 2,
      "explain": "Mỗi kí tự đứng một mình thành một lượt dài 1, phải ghi cả số 1 lẫn kí tự: 8 lượt × 2 kí tự = 16. RLE chỉ có lợi khi có nhiều kí tự giống nhau liên tiếp.",
      "options": [
       "4 kí tự, ngắn hơn một nửa",
       "8 kí tự, bằng chuỗi gốc",
       "16 kí tự, dài gấp đôi chuỗi gốc"
      ],
      "q": "Chuỗi ABABABAB (8 kí tự xen kẽ) nén bằng RLE thành 1A1B1A1B1A1B1A1B. Kết quả nén dài bao nhiêu kí tự?"
     },
     "sample": {
      "formula": "Mỗi lượt gồm k kí tự x giống nhau liên tiếp được ghi thành k rồi x (2 kí tự nếu k < 10). Chuỗi mẫu có 5 lượt: 5A + 4B + 3C + 3D + 2A = 5A4B3C3D2A, dài 5 × 2 = 10 kí tự thay vì 17. Tổng số lượng 5 + 4 + 3 + 3 + 2 = 17 khớp độ dài gốc.",
      "frames": [
       {
        "caption": "Chuỗi gốc dài 17 kí tự. Năm chữ A đầu tiên giống nhau liên tiếp — đó là một lượt lặp.",
        "hi": [
         0,
         1,
         2,
         3,
         4
        ],
        "items": [
         "A",
         "A",
         "A",
         "A",
         "A",
         "B",
         "B",
         "B",
         "B",
         "C",
         "C",
         "C",
         "D",
         "D",
         "D",
         "A",
         "A"
        ],
        "label": "Hình A — Chuỗi gốc 17 kí tự",
        "type": "array",
        "labels": [
         0,
         1,
         2,
         3,
         4,
         5,
         6,
         7,
         8,
         9,
         10,
         11,
         12,
         13,
         14,
         15,
         16
        ]
       },
       {
        "caption": "Quét từ trái: 5 chữ A thành 5A, 4 chữ B thành 4B. Mỗi lượt chỉ cần ghi số lượng và một kí tự.",
        "hi": [
         0,
         1
        ],
        "items": [
         "5A",
         "4B",
         "C",
         "C",
         "C",
         "D",
         "D",
         "D",
         "A",
         "A"
        ],
        "label": "Hình B — Đếm hai lượt đầu",
        "type": "groups",
        "groups": [
         [
          "5A"
         ],
         [
          "4B"
         ],
         [
          "C",
          "C",
          "C"
         ],
         [
          "D",
          "D",
          "D"
         ],
         [
          "A",
          "A"
         ]
        ],
        "groupLabels": [
         "lượt 1",
         "lượt 2",
         "chưa đếm",
         "chưa đếm",
         "chưa đếm"
        ]
       },
       {
        "caption": "Tiếp tục: 3C, 3D, rồi 2A ở cuối. Chữ A ở cuối là lượt riêng vì đã bị D ngăn cách — RLE chỉ gộp kí tự kề nhau.",
        "hi": [
         2,
         3,
         4
        ],
        "items": [
         "5A",
         "4B",
         "3C",
         "3D",
         "2A"
        ],
        "label": "Hình C — Đếm hết các lượt",
        "type": "groups",
        "groups": [
         [
          "5A"
         ],
         [
          "4B"
         ],
         [
          "3C"
         ],
         [
          "3D"
         ],
         [
          "2A"
         ]
        ],
        "groupLabels": [
         "lượt 1",
         "lượt 2",
         "lượt 3",
         "lượt 4",
         "lượt 5"
        ]
       },
       {
        "caption": "Bản nén 5A4B3C3D2A dài 10 kí tự, ngắn hơn gốc 7 kí tự. Giải nén viết lại từng kí tự đủ số lần sẽ ra đúng chuỗi ban đầu.",
        "hi": [
         0
        ],
        "items": [
         "5A4B3C3D2A",
         "17 → 10 kí tự",
         "tiết kiệm 7"
        ],
        "label": "Hình Z — Bản nén 10 kí tự",
        "type": "table",
        "head": [
         "Bản gốc",
         "Bản nén",
         "Tiết kiệm"
        ],
        "rows": [
         [
          "17 kí tự",
          "5A4B3C3D2A",
          "7 kí tự"
         ]
        ]
       }
      ],
      "input": "chuoi = \"AAAAABBBBCCCDDDAA\"",
      "output": "Bản nén: 5A4B3C3D2A\nGiải nén: AAAAABBBBCCCDDDAA\nĐộ dài: 17 -> 10",
      "problem": "Nén chuỗi AAAAABBBBCCCDDDAA bằng RLE: mỗi lượt kí tự giống nhau liên tiếp ghi thành số lượng rồi đến kí tự. Cho biết bản nén, độ dài trước và sau khi nén, và kiểm tra giải nén có khôi phục đúng chuỗi gốc không.",
      "proof": "Giải nén là phép ngược chính xác: đọc từng cặp số lượng + kí tự và viết kí tự đủ số lần — 5A cho AAAAA, 4B cho BBBB, 3C cho CCC, 3D cho DDD, 2A cho AA; nối lại được đúng AAAAABBBBCCCDDDAA. Không thông tin nào bị mất vì mỗi lượt trong chuỗi gốc được ghi đủ số lượng và kí tự, và các lượt kề nhau luôn khác kí tự nên không nhập nhằng. Thuật toán quét 17 kí tự, so sánh 16 cặp kề nhau để tìm ranh giới lượt.",
      "pseudo": "ĐỌC chuoi\nket_qua ← rỗng; dem ← 1\nVỚI i từ 1 đến độ dài chuoi − 1:\n    NẾU chuoi[i] = chuoi[i−1]: dem ← dem + 1\n    NGƯỢC LẠI: ket_qua ← ket_qua + dem + chuoi[i−1]; dem ← 1\nket_qua ← ket_qua + dem + kí tự cuối\nIN ket_qua",
      "python": "chuoi = \"AAAAABBBBCCCDDDAA\"\nnen = \"\"\ndem = 1\nfor i in range(1, len(chuoi)):\n    if chuoi[i] == chuoi[i - 1]:\n        dem += 1\n    else:\n        nen += str(dem) + chuoi[i - 1]\n        dem = 1\nnen += str(dem) + chuoi[-1]\ngiai = \"\"\nfor i in range(0, len(nen), 2):\n    giai += nen[i + 1] * int(nen[i])\nprint(\"Bản nén:\", nen)\nprint(\"Giải nén:\", giai)\nprint(\"Độ dài:\", len(chuoi), \"->\", len(nen))",
      "scratch": "Khi bấm cờ xanh → đặt [chuoi] thành (AAAAABBBBCCCDDDAA) → đặt [dem] thành (1) → đặt [ket_qua] thành () → đặt [i] thành (2) → lặp lại (chiều dài của (chuoi) − 1) lần: nếu (kí tự (i) của (chuoi)) = (kí tự ((i)−(1)) của (chuoi)) thì thay đổi [dem] một lượng (1), ngược lại đặt [ket_qua] thành (kết hợp (ket_qua) (kết hợp (dem) (kí tự ((i)−(1)) của (chuoi)))) rồi đặt [dem] thành (1); thay đổi [i] một lượng (1) → sau vòng lặp nối thêm (dem) và kí tự cuối → nói (ket_qua) trong 2 giây.",
      "table": {
       "head": [
        "Lượt",
        "Kí tự",
        "Số lượng",
        "Ghi thành"
       ],
       "rows": [
        [
         "1",
         "A",
         "5",
         "5A"
        ],
        [
         "2",
         "B",
         "4",
         "4B"
        ],
        [
         "3",
         "C",
         "3",
         "3C"
        ],
        [
         "4",
         "D",
         "3",
         "3D"
        ],
        [
         "5",
         "A",
         "2",
         "2A"
        ],
        [
         "Tổng",
         "5 lượt",
         "17 kí tự gốc",
         "5A4B3C3D2A (10 kí tự)"
        ]
       ]
      },
      "variant": "Đổi chuỗi thành ABABABAB: mỗi kí tự là một lượt dài 1 nên bản nén là 1A1B1A1B1A1B1A1B, dài 16 kí tự — gấp đôi gốc. Cùng một thuật toán, dữ liệu nhiều lặp thì thắng lớn, dữ liệu xen kẽ thì thua. Vì vậy phần mềm nén thật thường thử nhiều cách và chọn cách cho kết quả nhỏ nhất."
     },
     "scenario": "Một bức ảnh, một bài hát gửi qua mạng đều phải gọn nhẹ. Máy tính nén dữ liệu bằng cách tìm phần lặp lại và ghi ngắn hơn: thay vì viết năm chữ A liên tiếp, chỉ ghi 5A. Nén giỏi thì tệp nhỏ đi nhiều mà mở ra vẫn nguyên vẹn từng kí tự.",
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A hay ra bài đếm kí tự liên tiếp trong chuỗi bằng Python — đúng vòng quét của RLE."
      },
      {
       "bang": "D1",
       "why": "Trong Scratch, đếm lượt lặp bằng biến đếm và vòng lặp qua từng kí tự là bài luyện vòng lặp, biến rất vừa sức."
      }
     ],
     "title": "Nén dữ liệu",
     "model": "compressionRle",
     "status": "sau",
     "slug": "nen-du-lieu"
    },
    {
     "code": "8.3",
     "exercises": [
      {
       "hint": "S→U, A→C, C→E, H→J; kiểm tra lại bằng cách dịch lùi 2.",
       "level": "Dễ",
       "task": "Mã hóa từ SACH bằng Caesar khóa 2. Viết rõ từng chữ dịch thành chữ nào."
      },
      {
       "hint": "Dịch lùi 3 từng chữ: E→B, D→A, R→O.",
       "level": "Trung bình",
       "task": "Một bản mã Caesar là EDR (khóa 3). Giải mã thành từ có nghĩa. Sau đó mã hóa lại từ đó với khóa 5."
      },
      {
       "hint": "Chỉ có 26 khóa; thử từng khóa và xem bản giải mã nào đọc thành chữ có nghĩa.",
       "level": "Nâng cao",
       "task": "Em nhận được bản mã KRF WRW nhưng không biết khóa. Hãy mô tả cách thử mọi khóa để tìm thông điệp gốc và giải thích vì sao cách này làm Caesar không an toàn."
      },
      {
       "hint": "Dùng (ord(ch) - 65 + khoa) % 26 + 65 để mã hóa và trừ khoa để giải mã; khóa 26 cho kết quả như khóa 0.",
       "level": "Chuyên sâu",
       "task": "Viết chương trình Python mã hóa và giải mã Caesar cho thông điệp bất kì gồm chữ hoa A–Z và dấu cách, với khóa nhập từ bàn phím. Kiểm tra giải mã luôn khôi phục đúng thông điệp gốc với khóa 0, 3, 25 và 26."
      }
     ],
     "goal": "Hiểu mã Caesar: mỗi chữ cái được dịch vòng quanh bảng 26 chữ cái theo khóa k bằng phép cộng modulo 26; giải mã là dịch ngược lại k bước. Khóa là phần bí mật, cách mã hóa thì ai cũng biết được.",
     "grades": [
      4,
      5
     ],
     "links": [
      "3.5",
      "8.2",
      "8.6"
     ],
     "misconception": {
      "right": "Caesar chỉ có 26 khóa, thử hết cả 26 là phá được trong chớp mắt. Mã hóa thật dùng khóa rất dài và phép toán phức tạp hơn nhiều. Điều cần giữ bí mật là khóa, không phải cách mã hóa; và không bao giờ chia sẻ mật khẩu, mã xác thực với bất kì ai.",
      "wrong": "Mã Caesar đủ an toàn để giấu mật khẩu hay tin nhắn riêng tư, miễn là không ai biết cách mã hóa."
     },
     "predict": {
      "answer": 0,
      "explain": "Bảng chữ cái xếp thành vòng tròn 26 chữ: Z dịch 1 thành A, 2 thành B, 3 thành C. Phép modulo 26 làm cho việc dịch vòng luôn có kết quả.",
      "options": [
       "Chữ C, vì dịch vòng qua đầu bảng",
       "Không mã được, vì hết bảng chữ cái",
       "Vẫn là Z"
      ],
      "q": "Mã Caesar với khóa 3: chữ Z (chữ cuối bảng chữ cái) được mã thành chữ nào?"
     },
     "sample": {
      "formula": "Đánh số A=0, B=1, …, Z=25. Mã hóa: c = (x + k) mod 26; giải mã: x = (c − k) mod 26, với k = 3. Ví dụ H là 7: (7 + 3) mod 26 = 10 là K. Z là 25: (25 + 3) mod 26 = 2 là C — modulo làm phép dịch vòng qua đầu bảng.",
      "frames": [
       {
        "caption": "Thông điệp HOC TOT gồm 6 chữ cái và 1 dấu cách. Khóa là 3: mỗi chữ cái sẽ dịch tiến 3 bước.",
        "hi": [
         0
        ],
        "items": [
         "H",
         "O",
         "C",
         "␣",
         "T",
         "O",
         "T"
        ],
        "label": "Hình A — Thông điệp gốc",
        "type": "textalign",
        "text": "HOC TOT",
        "pattern": "HOC TOT",
        "offset": 0,
        "textLabel": "Gốc",
        "patternLabel": "Khóa +3",
        "textHi": [
         0
        ],
        "patternHi": []
       },
       {
        "caption": "H dịch 3 thành K, O thành R, C thành F. Dấu cách giữ nguyên để còn thấy ranh giới từ.",
        "hi": [
         0,
         1,
         2
        ],
        "items": [
         "H→K",
         "O→R",
         "C→F",
         "␣",
         "T",
         "O",
         "T"
        ],
        "label": "Hình B — Dịch ba chữ đầu",
        "type": "textalign",
        "text": "HOC TOT",
        "pattern": "KRF TOT",
        "offset": 0,
        "textLabel": "Gốc",
        "patternLabel": "Đang dịch",
        "textHi": [
         0,
         1,
         2
        ],
        "patternHi": [
         0,
         1,
         2
        ]
       },
       {
        "caption": "T dịch 3 thành W, O thành R, T thành W. Chữ giống nhau luôn mã thành chữ giống nhau — đây cũng là điểm yếu của Caesar.",
        "hi": [
         4,
         5,
         6
        ],
        "items": [
         "K",
         "R",
         "F",
         "␣",
         "T→W",
         "O→R",
         "T→W"
        ],
        "label": "Hình C — Dịch nốt phần còn lại",
        "type": "textalign",
        "text": "HOC TOT",
        "pattern": "KRF WRW",
        "offset": 0,
        "textLabel": "Gốc",
        "patternLabel": "Bản mã",
        "textHi": [
         4,
         5,
         6
        ],
        "patternHi": [
         4,
         5,
         6
        ]
       },
       {
        "caption": "Bản mã KRF WRW trông vô nghĩa với người không có khóa. Người nhận dịch lùi 3 bước từng chữ để đọc lại HOC TOT.",
        "hi": [
         2
        ],
        "items": [
         "Bản mã: KRF WRW",
         "Dịch lùi 3",
         "HOC TOT"
        ],
        "label": "Hình Z — Bản mã và giải mã",
        "type": "flow",
        "nodes": [
         {
          "id": "a",
          "label": "KRF WRW",
          "x": 290,
          "y": 50
         },
         {
          "id": "b",
          "label": "dịch lùi 3",
          "x": 290,
          "y": 150
         },
         {
          "id": "c",
          "label": "HOC TOT",
          "x": 290,
          "y": 250
         }
        ],
        "edges": [
         [
          "a",
          "b"
         ],
         [
          "b",
          "c"
         ]
        ],
        "activeEdges": [
         [
          "a",
          "b"
         ],
         [
          "b",
          "c"
         ]
        ],
        "viewBox": "0 0 580 300"
       }
      ],
      "input": "thong_diep = \"HOC TOT\", khoa = 3",
      "output": "Bản mã: KRF WRW\nGiải mã: HOC TOT",
      "problem": "Mã hóa thông điệp HOC TOT bằng mã Caesar khóa 3 trên bảng 26 chữ cái A–Z (không dấu), giữ nguyên dấu cách. Sau đó giải mã để kiểm tra khôi phục đúng thông điệp gốc.",
      "proof": "Giải mã là phép ngược của mã hóa: cộng k rồi trừ k trên vòng tròn 26 chữ luôn trở về vị trí ban đầu, vì (x + k − k) mod 26 = x. Kiểm tra từng chữ của bản mã KRF WRW dịch lùi 3: K→H, R→O, F→C, W→T, R→O, W→T, được đúng HOC TOT. Nhưng cũng chính vì chỉ có 26 khóa có thể, kẻ lạ thử lần lượt 26 khóa sẽ thấy một bản giải mã đọc được thành chữ có nghĩa — Caesar chỉ để học nguyên lí, không để bảo vệ bí mật thật.",
      "pseudo": "ĐỌC thong_diep, khoa\nban_ma ← rỗng\nVỚI MỖI kí tự ch trong thong_diep:\n    NẾU ch là chữ cái: ban_ma ← ban_ma + chữ cái ở vị trí (vị trí của ch + khoa) mod 26\n    NGƯỢC LẠI: ban_ma ← ban_ma + ch\nIN ban_ma\n(Giải mã: trừ khoa thay vì cộng)",
      "python": "thong_diep = \"HOC TOT\"\nkhoa = 3\nban_ma = \"\"\nfor ch in thong_diep:\n    if ch == \" \":\n        ban_ma += \" \"\n    else:\n        ban_ma += chr((ord(ch) - 65 + khoa) % 26 + 65)\ngiai_ma = \"\"\nfor ch in ban_ma:\n    if ch == \" \":\n        giai_ma += \" \"\n    else:\n        giai_ma += chr((ord(ch) - 65 - khoa) % 26 + 65)\nprint(\"Bản mã:\", ban_ma)\nprint(\"Giải mã:\", giai_ma)",
      "scratch": "Khi bấm cờ xanh → đặt [bang_chu] thành (ABCDEFGHIJKLMNOPQRSTUVWXYZ) → đặt [thong_diep] thành (HOC TOT) → đặt [khoa] thành (3) → đặt [ban_ma] thành () → đặt [i] thành (1) → lặp lại (chiều dài của (thong_diep)) lần: đặt [ch] thành (kí tự (i) của (thong_diep)); nếu (ch) = ( ) thì đặt [ban_ma] thành (kết hợp (ban_ma) ( )), ngược lại tìm vị trí của (ch) trong (bang_chu) bằng vòng lặp đếm, cộng (khoa), nếu vượt quá 26 thì trừ 26, rồi nối kí tự ở vị trí mới vào (ban_ma); thay đổi [i] một lượng (1) → nói (ban_ma) trong 2 giây.",
      "table": {
       "head": [
        "Chữ gốc",
        "Số thứ tự",
        "Cộng khóa 3",
        "Chữ mã"
       ],
       "rows": [
        [
         "H",
         "7",
         "(7 + 3) mod 26 = 10",
         "K"
        ],
        [
         "O",
         "14",
         "(14 + 3) mod 26 = 17",
         "R"
        ],
        [
         "C",
         "2",
         "(2 + 3) mod 26 = 5",
         "F"
        ],
        [
         "T",
         "19",
         "(19 + 3) mod 26 = 22",
         "W"
        ],
        [
         "O",
         "14",
         "(14 + 3) mod 26 = 17",
         "R"
        ],
        [
         "T",
         "19",
         "(19 + 3) mod 26 = 22",
         "W"
        ]
       ]
      },
      "variant": "Đổi khóa thành 5: H→M, O→T, C→H, T→Y nên HOC TOT thành MTH YTY. Cùng một thông điệp, khóa khác cho bản mã khác hẳn. Nếu khóa là 26 thì mỗi chữ dịch trọn một vòng và bản mã trùng thông điệp gốc — khóa 0 và khóa 26 là một."
     },
     "scenario": "Em gửi một tin nhắn, tin nhắn đi qua nhiều máy trung gian trước khi tới người nhận. Mã hóa biến tin nhắn thành dãy kí tự trông vô nghĩa, chỉ người có đúng khóa mới đọc lại được. Cách mã hóa cổ nhất là dịch mỗi chữ cái đi một số bước cố định — đơn giản để hiểu, nhưng cũng dễ bị phá.",
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A hay ra bài dịch kí tự trong chuỗi bằng Python với phép chia lấy dư — đúng kĩ thuật modulo của Caesar."
      },
      {
       "bang": "D1",
       "why": "Trong Scratch, tra vị trí chữ cái trong bảng chữ và dịch vòng là bài luyện chuỗi, vòng lặp và điều kiện rất hay."
      }
     ],
     "title": "Mã hóa và khóa",
     "model": "cipherKey",
     "status": "sau",
     "slug": "ma-hoa-va-khoa"
    },
    {
     "code": "8.4",
     "exercises": [
      {
       "hint": "Cộng thời gian từng đoạn: 7 + 6 và 4 + 2 + 6.",
       "level": "Dễ",
       "task": "Trên bản đồ bài mẫu, tính tổng thời gian của lộ trình Nhà → Chợ → Trường và Nhà → Công viên → Chợ → Trường. Lộ trình nào nhanh hơn?"
      },
      {
       "hint": "Chốt Nhà 0, rồi Công viên 4; qua Công viên, Chợ còn 6 phút.",
       "level": "Trung bình",
       "task": "Chạy tay Dijkstra trên bản đồ bài mẫu nhưng đích là Chợ. Viết thứ tự các địa điểm được chốt cho tới khi chốt được Chợ và khoảng cách cuối cùng."
      },
      {
       "hint": "Từ Nhà đoạn ngắn nhất là tới Công viên 4; từ Công viên đoạn ngắn nhất chưa đi là tới Chợ 2; rồi Chợ tới Trường 6.",
       "level": "Nâng cao",
       "task": "Một bạn chọn tham lam: ở mỗi ngã rẽ luôn đi đoạn ngắn nhất. Từ Nhà, bạn ấy đi đâu trước, rồi đi đâu tiếp, và tổng thời gian tới Trường là bao nhiêu? So sánh với lộ trình tối ưu 11 phút."
      },
      {
       "hint": "Thêm Sân bóng vào từ điển duong ở cả hai chiều; qua Sân bóng là 4 + 5 + 3 = 12 phút.",
       "level": "Chuyên sâu",
       "task": "Sửa chương trình Python bài mẫu để nhận thêm một địa điểm Sân bóng nối với Công viên 5 phút và Trường 3 phút. Tìm lộ trình nhanh nhất từ Nhà tới Trường trên bản đồ mới và kiểm tra bằng cách liệt kê các lộ trình ứng viên."
      }
     ],
     "goal": "Hiểu Dijkstra trên bản đồ nhỏ: mỗi địa điểm giữ khoảng cách tốt nhất đã biết từ điểm đi; lặp lại việc chốt địa điểm chưa chốt có khoảng cách nhỏ nhất và nới lỏng các cạnh kề, cho tới khi chốt được đích.",
     "grades": [
      4,
      5
     ],
     "links": [
      "5.4",
      "3.1",
      "8.5"
     ],
     "misconception": {
      "right": "Phải cộng tổng thời gian cả lộ trình. Chọn đoạn ngắn nhất trước mắt (tham lam) có thể dẫn vào ngõ cụt tốn thời gian về sau; Dijkstra xét toàn cục bằng cách chốt dần các khoảng cách chắc chắn nhất.",
      "wrong": "Đường ngắn nhất là đường ít đoạn nhất, hoặc cứ chọn đoạn ngắn nhất ở mỗi ngã rẽ là tới đích nhanh nhất."
     },
     "predict": {
      "answer": 1,
      "explain": "Dijkstra luôn chốt địa điểm chưa chốt có khoảng cách nhỏ nhất — Công viên 4 phút. Khoảng cách đó không thể còn đường nào ngắn hơn, vì mọi đường khác đều phải đi qua một địa điểm đã xa ít nhất 4 phút rồi cộng thêm thời gian dương.",
      "options": [
       "Thư viện, vì xa nhất nên xử lí trước",
       "Công viên, vì khoảng cách 4 là nhỏ nhất",
       "Chợ, vì nằm giữa"
      ],
      "q": "Từ Nhà, khoảng cách đã biết: Công viên 4 phút, Chợ 7 phút, Thư viện 10 phút. Dijkstra sẽ chốt địa điểm nào trước tiên?"
     },
     "sample": {
      "formula": "dist[v] là thời gian nhanh nhất đã biết từ Nhà tới v. Khi chốt u, với mỗi địa điểm kề v: nếu dist[u] + thoi_gian(u, v) < dist[v] thì cập nhật dist[v] và ghi tiền nhiệm của v là u. Kết quả: dist = {Nhà: 0, Công viên: 4, Chợ: 6, Thư viện: 7, Trường: 11}.",
      "frames": [
       {
        "caption": "Năm địa điểm, bảy đoạn đường hai chiều. Cần đi từ Nhà tới Trường nhanh nhất; thử mọi lộ trình thì nhiều, Dijkstra sẽ chốt dần từng khoảng cách chắc chắn.",
        "hi": [
         0
        ],
        "items": [
         "Nhà·0",
         "Công viên·∞",
         "Chợ·∞",
         "Thư viện·∞",
         "Trường·∞"
        ],
        "label": "Hình A — Bản đồ và các đoạn đường",
        "type": "graph",
        "nodes": [
         {
          "id": "Nhà",
          "name": "Nhà",
          "x": 70,
          "y": 175
         },
         {
          "id": "Công viên",
          "name": "Công viên",
          "x": 245,
          "y": 65
         },
         {
          "id": "Chợ",
          "name": "Chợ",
          "x": 245,
          "y": 285
         },
         {
          "id": "Thư viện",
          "name": "Thư viện",
          "x": 430,
          "y": 65
         },
         {
          "id": "Trường",
          "name": "Trường",
          "x": 535,
          "y": 175
         }
        ],
        "edges": [
         [
          "Nhà",
          "Công viên",
          4
         ],
         [
          "Nhà",
          "Chợ",
          7
         ],
         [
          "Nhà",
          "Thư viện",
          10
         ],
         [
          "Công viên",
          "Chợ",
          2
         ],
         [
          "Công viên",
          "Thư viện",
          3
         ],
         [
          "Chợ",
          "Trường",
          6
         ],
         [
          "Thư viện",
          "Trường",
          4
         ]
        ],
        "viewBox": "0 0 620 350",
        "legend": "Số trong nút là phút nhanh nhất đã biết · Xanh: đã chốt · Xanh dương: cạnh đang xét/cập nhật · Cam: lộ trình cuối",
        "done": [],
        "activeEdges": [
         [
          "Nhà",
          "Công viên"
         ],
         [
          "Nhà",
          "Chợ"
         ],
         [
          "Nhà",
          "Thư viện"
         ]
        ]
       },
       {
        "caption": "Từ Nhà biết Công viên 4, Chợ 7, Thư viện 10. Chốt Công viên (nhỏ nhất), qua Công viên thì Chợ còn 4 + 2 = 6 và Thư viện còn 4 + 3 = 7 — đều tốt hơn đường thẳng từ Nhà.",
        "hi": [
         2,
         3
        ],
        "items": [
         "Nhà·0",
         "Công viên·4",
         "Chợ·6",
         "Thư viện·7",
         "Trường·∞"
        ],
        "label": "Hình B — Chốt Công viên, cập nhật Chợ và Thư viện",
        "type": "graph",
        "nodes": [
         {
          "id": "Nhà",
          "name": "Nhà",
          "x": 70,
          "y": 175
         },
         {
          "id": "Công viên",
          "name": "Công viên",
          "x": 245,
          "y": 65
         },
         {
          "id": "Chợ",
          "name": "Chợ",
          "x": 245,
          "y": 285
         },
         {
          "id": "Thư viện",
          "name": "Thư viện",
          "x": 430,
          "y": 65
         },
         {
          "id": "Trường",
          "name": "Trường",
          "x": 535,
          "y": 175
         }
        ],
        "edges": [
         [
          "Nhà",
          "Công viên",
          4
         ],
         [
          "Nhà",
          "Chợ",
          7
         ],
         [
          "Nhà",
          "Thư viện",
          10
         ],
         [
          "Công viên",
          "Chợ",
          2
         ],
         [
          "Công viên",
          "Thư viện",
          3
         ],
         [
          "Chợ",
          "Trường",
          6
         ],
         [
          "Thư viện",
          "Trường",
          4
         ]
        ],
        "viewBox": "0 0 620 350",
        "legend": "Số trong nút là phút nhanh nhất đã biết · Xanh: đã chốt · Xanh dương: cạnh đang xét/cập nhật · Cam: lộ trình cuối",
        "done": [
         "Nhà",
         "Công viên"
        ],
        "activeEdges": [
         [
          "Công viên",
          "Chợ"
         ],
         [
          "Công viên",
          "Thư viện"
         ]
        ]
       },
       {
        "caption": "Chốt Chợ 6: Trường tạm biết 6 + 6 = 12. Chốt Thư viện 7: qua Thư viện, Trường còn 7 + 4 = 11, tốt hơn nên cập nhật.",
        "hi": [
         4
        ],
        "items": [
         "Nhà·0",
         "Công viên·4",
         "Chợ·6",
         "Thư viện·7",
         "Trường·11"
        ],
        "label": "Hình C — Chốt Chợ rồi Thư viện",
        "type": "graph",
        "nodes": [
         {
          "id": "Nhà",
          "name": "Nhà",
          "x": 70,
          "y": 175
         },
         {
          "id": "Công viên",
          "name": "Công viên",
          "x": 245,
          "y": 65
         },
         {
          "id": "Chợ",
          "name": "Chợ",
          "x": 245,
          "y": 285
         },
         {
          "id": "Thư viện",
          "name": "Thư viện",
          "x": 430,
          "y": 65
         },
         {
          "id": "Trường",
          "name": "Trường",
          "x": 535,
          "y": 175
         }
        ],
        "edges": [
         [
          "Nhà",
          "Công viên",
          4
         ],
         [
          "Nhà",
          "Chợ",
          7
         ],
         [
          "Nhà",
          "Thư viện",
          10
         ],
         [
          "Công viên",
          "Chợ",
          2
         ],
         [
          "Công viên",
          "Thư viện",
          3
         ],
         [
          "Chợ",
          "Trường",
          6
         ],
         [
          "Thư viện",
          "Trường",
          4
         ]
        ],
        "viewBox": "0 0 620 350",
        "legend": "Số trong nút là phút nhanh nhất đã biết · Xanh: đã chốt · Xanh dương: cạnh đang xét/cập nhật · Cam: lộ trình cuối",
        "done": [
         "Nhà",
         "Công viên",
         "Chợ",
         "Thư viện"
        ],
        "activeEdges": [
         [
          "Chợ",
          "Trường"
         ],
         [
          "Thư viện",
          "Trường"
         ]
        ]
       },
       {
        "caption": "Trường được chốt với 11 phút. Truy vết ngược các địa điểm tiền nhiệm: Trường ← Thư viện ← Công viên ← Nhà. Lộ trình nhanh nhất dài 4 + 3 + 4 = 11 phút.",
        "hi": [
         0,
         1,
         3,
         4
        ],
        "items": [
         "Nhà·0",
         "Công viên·4",
         "Chợ·6",
         "Thư viện·7",
         "Trường·11"
        ],
        "label": "Hình Z — Chốt Trường, truy vết lộ trình",
        "type": "graph",
        "nodes": [
         {
          "id": "Nhà",
          "name": "Nhà",
          "x": 70,
          "y": 175
         },
         {
          "id": "Công viên",
          "name": "Công viên",
          "x": 245,
          "y": 65
         },
         {
          "id": "Chợ",
          "name": "Chợ",
          "x": 245,
          "y": 285
         },
         {
          "id": "Thư viện",
          "name": "Thư viện",
          "x": 430,
          "y": 65
         },
         {
          "id": "Trường",
          "name": "Trường",
          "x": 535,
          "y": 175
         }
        ],
        "edges": [
         [
          "Nhà",
          "Công viên",
          4
         ],
         [
          "Nhà",
          "Chợ",
          7
         ],
         [
          "Nhà",
          "Thư viện",
          10
         ],
         [
          "Công viên",
          "Chợ",
          2
         ],
         [
          "Công viên",
          "Thư viện",
          3
         ],
         [
          "Chợ",
          "Trường",
          6
         ],
         [
          "Thư viện",
          "Trường",
          4
         ]
        ],
        "viewBox": "0 0 620 350",
        "legend": "Số trong nút là phút nhanh nhất đã biết · Xanh: đã chốt · Xanh dương: cạnh đang xét/cập nhật · Cam: lộ trình cuối",
        "done": [
         "Nhà",
         "Công viên",
         "Chợ",
         "Thư viện",
         "Trường"
        ],
        "path": [
         "Nhà",
         "Công viên",
         "Thư viện",
         "Trường"
        ],
        "activeEdges": []
       }
      ],
      "input": "7 đoạn đường hai chiều với thời gian: Nha-Cong vien 4, Nha-Cho 7, Nha-Thu vien 10, Cong vien-Cho 2, Cong vien-Thu vien 3, Cho-Truong 6, Thu vien-Truong 4",
      "output": "Lộ trình: Nhà -> Công viên -> Thư viện -> Trường\nTổng thời gian: 11 phút",
      "problem": "Bản đồ đi học với thời gian từng đoạn đường (phút): Nhà–Công viên 4, Nhà–Chợ 7, Nhà–Thư viện 10, Công viên–Chợ 2, Công viên–Thư viện 3, Chợ–Trường 6, Thư viện–Trường 4. Dùng Dijkstra tìm lộ trình nhanh nhất từ Nhà tới Trường và tổng thời gian.",
      "proof": "Mỗi lần chốt, địa điểm được chọn có dist nhỏ nhất trong số chưa chốt. Mọi lộ trình khác tới nó đều phải rời khỏi vùng đã chốt qua một địa điểm chưa chốt có dist lớn hơn hoặc bằng, rồi cộng thêm thời gian đoạn đường dương, nên không thể ngắn hơn dist hiện tại — khoảng cách đó là tối ưu và chốt được. Áp dụng lần lượt: Nhà 0, Công viên 4, Chợ 6, Thư viện 7, Trường 11. Kiểm tra các lộ trình còn lại: qua Chợ là 4 + 2 + 6 = 12, Nhà–Chợ–Trường là 7 + 6 = 13, Nhà–Thư viện–Trường là 10 + 4 = 14, đều dài hơn 11.",
      "pseudo": "dist[Nhà] ← 0; dist[còn lại] ← vô cực; chưa chốt = mọi địa điểm\nLẶP cho tới khi Trường được chốt:\n    u ← địa điểm chưa chốt có dist nhỏ nhất; chốt u\n    VỚI MỖI địa điểm kề v của u chưa chốt:\n        NẾU dist[u] + thời gian(u, v) < dist[v]:\n            dist[v] ← dist[u] + thời gian(u, v); truoc[v] ← u\nTruy vết truoc từ Trường về Nhà để in lộ trình",
      "python": "duong = {\n    \"Nhà\": [(\"Công viên\", 4), (\"Chợ\", 7), (\"Thư viện\", 10)],\n    \"Công viên\": [(\"Nhà\", 4), (\"Chợ\", 2), (\"Thư viện\", 3)],\n    \"Chợ\": [(\"Nhà\", 7), (\"Công viên\", 2), (\"Trường\", 6)],\n    \"Thư viện\": [(\"Nhà\", 10), (\"Công viên\", 3), (\"Trường\", 4)],\n    \"Trường\": [(\"Chợ\", 6), (\"Thư viện\", 4)],\n}\ndist = {diem: 10 ** 9 for diem in duong}\ndist[\"Nhà\"] = 0\ntruoc = {}\nda_chot = set()\nwhile len(da_chot) < len(duong):\n    u = min((d for d in duong if d not in da_chot), key=lambda d: dist[d])\n    da_chot.add(u)\n    for v, t in duong[u]:\n        if dist[u] + t < dist[v]:\n            dist[v] = dist[u] + t\n            truoc[v] = u\nlo_trinh = [\"Trường\"]\nwhile lo_trinh[-1] != \"Nhà\":\n    lo_trinh.append(truoc[lo_trinh[-1]])\nlo_trinh.reverse()\nprint(\"Lộ trình:\", \" -> \".join(lo_trinh))\nprint(\"Tổng thời gian:\", dist[\"Trường\"], \"phút\")",
      "scratch": "Khi bấm cờ xanh → tạo hai danh sách [ten] gồm (Nhà, Công viên, Chợ, Thư viện, Trường) và [dist] gồm (0, 999, 999, 999, 999) → tạo danh sách [da_chot] toàn (0) → lặp lại 5 lần: quét [dist] tìm địa điểm chưa chốt có dist nhỏ nhất, đặt [u] là vị trí đó và đánh dấu đã chốt; với mỗi đoạn đường nối từ u (kiểm tra bằng các khối nếu theo từng cặp địa điểm), nếu (dist của điểm kề) > (dist của u) + (thời gian đoạn) thì cập nhật dist của điểm kề và ghi tiền nhiệm vào danh sách [truoc] → nói (kết hợp [Trường: ] (mục 5 của [dist])) trong 2 giây.",
      "table": {
       "head": [
        "Bước chốt",
        "Địa điểm chốt",
        "Khoảng cách chốt",
        "Cập nhật sau khi chốt"
       ],
       "rows": [
        [
         "1",
         "Nhà",
         "0",
         "Công viên 4, Chợ 7, Thư viện 10"
        ],
        [
         "2",
         "Công viên",
         "4",
         "Chợ 7 → 6, Thư viện 10 → 7"
        ],
        [
         "3",
         "Chợ",
         "6",
         "Trường 12"
        ],
        [
         "4",
         "Thư viện",
         "7",
         "Trường 12 → 11"
        ],
        [
         "5",
         "Trường",
         "11",
         "Truy vết: Nhà → Công viên → Thư viện → Trường"
        ]
       ]
      },
      "variant": "Giờ cao điểm: đoạn Công viên–Thư viện tắc, thời gian tăng từ 3 lên 9 phút. Qua Thư viện thành 4 + 9 + 4 = 17 phút, trong khi qua Chợ là 4 + 2 + 6 = 12 phút, nên lộ trình nhanh nhất đổi thành Nhà → Công viên → Chợ → Trường, 12 phút. Ứng dụng chỉ đường chạy lại Dijkstra mỗi khi dữ liệu giao thông thay đổi."
     },
     "scenario": "Ứng dụng chỉ đường không thử mọi con đường có thể đi — số đường bùng nổ quá nhanh. Nó dùng thuật toán Dijkstra: luôn chốt địa điểm gần điểm xuất phát nhất trong số chưa chốt, rồi cập nhật khoảng cách tới các địa điểm kề. Nhờ vậy lộ trình ngắn nhất được tìm ra mà không cần đi thử từng đường.",
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A có dạng bài đường đi ngắn nhất trên lưới, bản đồ nhỏ bằng Python — Dijkstra là công cụ chuẩn."
      },
      {
       "bang": "M1",
       "why": "Bài tư duy đồ thị: chốt dần khoảng cách chắc chắn nhất thay vì thử mọi lộ trình."
      }
     ],
     "title": "Lịch trình và bản đồ",
     "model": "routePlanner",
     "status": "sau",
     "slug": "lich-trinh-va-ban-do"
    },
    {
     "code": "8.5",
     "exercises": [
      {
       "hint": "Điểm của E là 6 + 4 + 2 = 12, nằm giữa C (13) và D (10).",
       "level": "Dễ",
       "task": "Một trang E có khớp 2, uy tín 2, mới 2. Tính điểm theo công thức bài mẫu và cho biết E sẽ đứng ở vị trí nào trong thứ tự A, C, D, B."
      },
      {
       "hint": "Tính 2×khớp + 4×uy tín cho từng trang; C được 4 + 12 = 16.",
       "level": "Trung bình",
       "task": "Chấm lại 4 trang bài mẫu với trọng số ưu tiên uy tín (2, 4, 0) và viết thứ tự mới. Trang nào đứng đầu, vì sao?"
      },
      {
       "hint": "Nghĩ tới nhãn “Quảng cáo”, kiểm tra tên trang, đối chiếu nhiều nguồn và hỏi thầy cô.",
       "level": "Nâng cao",
       "task": "Một trang quảng cáo trả tiền để đứng đầu nhưng nội dung không liên quan. Theo em, máy tìm kiếm nên gắn nhãn thế nào để người dùng không bị lừa, và em kiểm tra một kết quả tìm kiếm bằng cách nào trước khi tin?"
      },
      {
       "hint": "Điểm là tổng trọng số nhân tiêu chí; dùng sort với key âm để giảm dần và giữ thứ tự gốc khi bằng điểm.",
       "level": "Chuyên sâu",
       "task": "Viết chương trình Python chấm điểm và xếp hạng cho danh sách trang bất kì với trọng số nhập từ bàn phím. Thử cả ba bộ trọng số trong bài mẫu và biến thể, kiểm tra ba thứ tự khác nhau."
      }
     ],
     "goal": "Hiểu xếp hạng là chấm điểm có trọng số: điểm của một trang bằng tổng trọng số nhân với từng tiêu chí; đổi trọng số thì thứ tự kết quả đổi theo, nên thứ tự phản ánh lựa chọn thiết kế chứ không phải sự thật tuyệt đối.",
     "grades": [
      4,
      5
     ],
     "links": [
      "3.6",
      "8.1",
      "8.6"
     ],
     "misconception": {
      "right": "Thứ tự phụ thuộc công thức chấm điểm do người thiết kế chọn, cộng thêm quảng cáo được gắn nhãn riêng. Trang đứng đầu chỉ là trang được chấm cao theo công thức đó; em vẫn cần kiểm tra nguồn, đối chiếu vài trang và hỏi thầy cô khi chưa chắc.",
      "wrong": "Kết quả đứng đầu trang tìm kiếm là kết quả đúng nhất, và mọi máy tìm kiếm đều xếp hạng giống nhau."
     },
     "predict": {
      "answer": 1,
      "explain": "A được 3×3 + 2×2 + 1 = 14 điểm; C được 3×2 + 2×3 + 1 = 13 điểm. Khớp từ khóa được trọng số lớn nhất nên A thắng sát nút dù uy tín thấp hơn.",
      "options": [
       "Trang C, vì uy tín cao hơn",
       "Trang A, vì 14 điểm so với 13 điểm",
       "Bằng nhau"
      ],
      "q": "Tìm “robot học tập”. Trang A khớp 3 từ khóa, uy tín 2, mới 1. Trang C khớp 2 từ khóa, uy tín 3, mới 1. Với công thức điểm = 3×khớp + 2×uy tín + 1×mới, trang nào đứng trước?"
     },
     "sample": {
      "formula": "diem = 3×khop + 2×uy_tin + 1×moi. A: 9 + 4 + 1 = 14; B: 3 + 2 + 3 = 8; C: 6 + 6 + 1 = 13; D: 3 + 4 + 3 = 10. Xếp hạng là sắp xếp giảm dần theo diem, cùng kĩ thuật sắp xếp ở miền 2.",
      "frames": [
       {
        "caption": "Chỉ mục (nút 3.6) tìm ra 4 trang chứa từ khóa. Việc tiếp theo là chấm điểm để xếp thứ tự hiển thị.",
        "hi": [
         0
        ],
        "items": [
         "Tìm: robot học tập",
         "A: khớp 3, uy tín 2, mới 1",
         "B: khớp 1, uy tín 1, mới 3",
         "C: khớp 2, uy tín 3, mới 1",
         "D: khớp 1, uy tín 2, mới 3"
        ],
        "label": "Hình A — Câu tìm kiếm và 4 trang ứng viên",
        "type": "table",
        "head": [
         "Trang",
         "Khớp",
         "Uy tín",
         "Mới"
        ],
        "rows": [
         [
          "A",
          3,
          2,
          1
         ],
         [
          "B",
          1,
          1,
          3
         ],
         [
          "C",
          2,
          3,
          1
         ],
         [
          "D",
          1,
          2,
          3
         ]
        ]
       },
       {
        "caption": "Khớp từ khóa nhân trọng số 3: A được 9, B được 3, C được 6, D được 3. A dẫn trước nhờ khớp cả ba từ.",
        "hi": [
         0
        ],
        "items": [
         9,
         3,
         6,
         3
        ],
        "label": "Hình B — Phần điểm khớp từ khóa",
        "type": "bars",
        "labels": [
         "A",
         "B",
         "C",
         "D"
        ]
       },
       {
        "caption": "Cộng 2×uy tín + 1×mới: A thành 14, B thành 8, C thành 13, D thành 10. Uy tín cao giúp C bám sát A.",
        "hi": [
         0,
         2
        ],
        "items": [
         14,
         8,
         13,
         10
        ],
        "label": "Hình C — Cộng uy tín và độ mới",
        "type": "bars",
        "labels": [
         "A",
         "B",
         "C",
         "D"
        ]
       },
       {
        "caption": "Sắp xếp giảm dần: A, C, D, B. Trang B mới nhất nhưng khớp ít từ khóa và uy tín thấp nên đứng cuối.",
        "hi": [
         0
        ],
        "items": [
         "1. A: 14",
         "2. C: 13",
         "3. D: 10",
         "4. B: 8"
        ],
        "label": "Hình Z — Thứ tự hiển thị",
        "type": "table",
        "head": [
         "Hạng",
         "Trang",
         "Điểm"
        ],
        "rows": [
         [
          1,
          "A",
          14
         ],
         [
          2,
          "C",
          13
         ],
         [
          3,
          "D",
          10
         ],
         [
          4,
          "B",
          8
         ]
        ]
       }
      ],
      "input": "4 trang (khop, uy_tin, moi): A (3, 2, 1), B (1, 1, 3), C (2, 3, 1), D (1, 2, 3); trong so (3, 2, 1)",
      "output": "A: 14\nC: 13\nD: 10\nB: 8",
      "problem": "Tìm kiếm “robot học tập” cho 4 trang: A “Robot học tập cho lớp 5” (khớp 3 từ khóa, uy tín 2, mới 1), B “Robot đồ chơi mới” (khớp 1, uy tín 1, mới 3), C “Học tập hiệu quả” (khớp 2, uy tín 3, mới 1), D “Tin robot hôm nay” (khớp 1, uy tín 2, mới 3). Chấm điểm theo công thức điểm = 3×khớp + 2×uy tín + 1×mới và xếp hạng 4 trang; bằng điểm giữ thứ tự gốc.",
      "proof": "Cả 4 trang đều được chấm điểm nên thứ tự 14 ≥ 13 ≥ 10 ≥ 8 là thứ tự giảm dần duy nhất theo công thức đã chọn. Nhưng kết quả phụ thuộc trọng số: nếu ưu tiên độ mới với trọng số (1, 1, 4) thì D được 15, B được 14 và đứng đầu; nếu ưu tiên uy tín với trọng số (2, 4, 0) thì C được 16 và đứng đầu. Cùng dữ liệu, ba công thức cho ba trang đứng đầu khác nhau — xếp hạng là lựa chọn thiết kế, không phải phán quyết đúng sai.",
      "pseudo": "ĐỌC danh sách trang (khop, uy_tin, moi) và trọng số (3, 2, 1)\nVỚI MỖI trang:\n    diem ← 3×khop + 2×uy_tin + 1×moi\nSẮP XẾP trang theo diem giảm dần (bằng điểm giữ thứ tự gốc)\nHIỂN THỊ theo thứ tự đã sắp xếp",
      "python": "trang = [(\"A\", 3, 2, 1), (\"B\", 1, 1, 3), (\"C\", 2, 3, 1), (\"D\", 1, 2, 3)]\ndiem = [(ten, 3 * khop + 2 * uy_tin + moi)\n        for ten, khop, uy_tin, moi in trang]\ndiem.sort(key=lambda x: -x[1])\nfor ten, d in diem:\n    print(f\"{ten}: {d}\")",
      "scratch": "Khi bấm cờ xanh → tạo ba danh sách [ten] gồm (A, B, C, D), [khop] gồm (3, 1, 2, 1), [uy_tin] gồm (2, 1, 3, 2), [moi] gồm (1, 3, 1, 3) và danh sách [diem] rỗng → đặt [i] thành (1) → lặp lại 4 lần: thêm ((3)×(mục (i) của [khop]) + (2)×(mục (i) của [uy_tin]) + (mục (i) của [moi])) vào [diem]; thay đổi [i] một lượng (1) → sắp xếp giảm dần bằng vòng lặp đổi chỗ đồng thời ở cả hai danh sách [ten] và [diem] → nói (kết hợp [Đứng đầu: ] (mục 1 của [ten])) trong 2 giây.",
      "table": {
       "head": [
        "Trang",
        "3×khớp",
        "2×uy tín",
        "1×mới",
        "Tổng điểm"
       ],
       "rows": [
        [
         "A Robot học tập cho lớp 5",
         "9",
         "4",
         "1",
         "14"
        ],
        [
         "B Robot đồ chơi mới",
         "3",
         "2",
         "3",
         "8"
        ],
        [
         "C Học tập hiệu quả",
         "6",
         "6",
         "1",
         "13"
        ],
        [
         "D Tin robot hôm nay",
         "3",
         "4",
         "3",
         "10"
        ],
        [
         "Thứ tự hiển thị",
         "—",
         "—",
         "—",
         "A, C, D, B"
        ]
       ]
      },
      "variant": "Đổi trọng số để ưu tiên tin mới nhất: điểm = 1×khớp + 1×uy tín + 4×mới. Khi đó D được 1 + 2 + 12 = 15, B được 1 + 1 + 12 = 14, A và C cùng 9 điểm (A đứng trước theo thứ tự gốc). Thứ tự thành D, B, A, C — hai trang tin mới nhảy lên đầu dù khớp ít từ khóa hơn."
     },
     "scenario": "Gõ một câu tìm kiếm, hàng nghìn trang khớp từ khóa nhưng chỉ vài trang đầu được em nhìn thấy. Máy tìm kiếm chấm điểm từng trang theo nhiều tiêu chí — khớp từ khóa, uy tín nguồn, độ mới — rồi sắp xếp giảm dần. Hiểu cách chấm điểm, em sẽ biết kết quả đứng đầu chưa chắc đã đúng nhất.",
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A hay yêu cầu tính điểm có trọng số rồi sắp xếp giảm dần bằng Python."
      },
      {
       "bang": "M1",
       "why": "Bài tư duy về trọng số: cùng dữ liệu, đổi trọng số là đổi kết quả — nền tảng để hiểu xếp hạng và gợi ý."
      }
     ],
     "title": "Xếp hạng tìm kiếm",
     "model": "searchRanking",
     "status": "sau",
     "slug": "xep-hang-tim-kiem"
    },
    {
     "code": "8.6",
     "exercises": [
      {
       "hint": "Chữ in 80%, chữ nghiêng 60%, chung 7/10 = 70%.",
       "level": "Dễ",
       "task": "Một phần mềm nhận đúng 4/5 bài chữ in và 3/5 bài chữ nghiêng. Tính độ chính xác từng nhóm, độ chính xác chung và chênh lệch giữa hai nhóm."
      },
      {
       "hint": "Con số chung che mất nhóm chữ nghiêng chỉ đạt 40%; báo cáo cần nêu kết quả theo từng nhóm.",
       "level": "Trung bình",
       "task": "Vì sao chỉ báo cáo độ chính xác chung 70% trong bài mẫu là chưa đủ? Viết một câu báo cáo đầy đủ hơn cho thầy cô."
      },
      {
       "hint": "Nghĩ tới dữ liệu luyện cân bằng, kiểm tra theo nhóm, thầy cô xem lại bài điểm thấp bất thường và cách học sinh phản hồi.",
       "level": "Nâng cao",
       "task": "Trường em định dùng phần mềm nhận dạng chữ để chấm bài kiểm tra viết tay. Nêu ba việc cần làm trước và trong khi dùng để không bạn nào bị thiệt vì máy chấm sai."
      },
      {
       "hint": "Độ chính xác nhóm bằng sum của danh sách chia độ dài nhân 100; chênh lệch lớn nhất là max trừ min.",
       "level": "Chuyên sâu",
       "task": "Viết chương trình Python nhận kết quả đúng/sai (1/0) của nhiều nhóm bài, in độ chính xác từng nhóm, độ chính xác chung và chênh lệch lớn nhất giữa các nhóm; cảnh báo nếu chênh lệch vượt quá 20 điểm phần trăm. Thử với dữ liệu bài mẫu."
      }
     ],
     "goal": "Hiểu sai lệch thuật toán: dữ liệu luyện tập không đại diện đầy đủ làm độ chính xác chênh lệch giữa các nhóm; cần đo kết quả theo từng nhóm, bổ sung dữ liệu cân bằng và để con người xem lại quyết định quan trọng.",
     "grades": [
      5
     ],
     "links": [
      "8.1",
      "8.5",
      "1.6"
     ],
     "misconception": {
      "right": "Thuật toán học từ dữ liệu con người đưa vào; dữ liệu lệch, tiêu chí chấm lệch hoặc dùng sai hoàn cảnh đều làm kết quả lệch. Điểm máy chấm là một dấu hiệu để kiểm tra lại, không phải phán quyết cuối cùng về một con người.",
      "wrong": "Máy tính khách quan tuyệt đối nên quyết định của thuật toán luôn công bằng, và điểm máy chấm thấp nghĩa là bài làm kém."
     },
     "predict": {
      "answer": 1,
      "explain": "Số trung bình chung gộp hai nhóm rất khác nhau: chữ in 100%, chữ nghiêng 40%. Chỉ nhìn con số chung sẽ không thấy nhóm nào đang bị thiệt. Máy không có ý định; dữ liệu luyện tập thiếu bài chữ nghiêng mới là gốc rễ.",
      "options": [
       "Không che giấu gì, 70% là đủ tốt cho mọi bạn",
       "Nhóm chữ nghiêng chỉ đạt 40%, thấp hơn hẳn nhóm chữ in 100%",
       "Phần mềm chắc chắn cố ý chấm thấp bài chữ nghiêng"
      ],
      "q": "Phần mềm nhận đúng 5/5 bài chữ in và 2/5 bài chữ nghiêng. Độ chính xác chung là 7/10 = 70%. Con số 70% này che giấu điều gì?"
     },
     "sample": {
      "formula": "Độ chính xác một nhóm = số bài nhận đúng / tổng số bài của nhóm × 100%. Dữ liệu lệch: chữ in 5/5 = 100%, chữ nghiêng 2/5 = 40%, chung 7/10 = 70%. Dữ liệu cân bằng: chữ in 5/5 = 100%, chữ nghiêng 4/5 = 80%, chung 9/10 = 90%.",
      "frames": [
       {
        "caption": "Trong 10 bài mẫu luyện tập, chỉ 2 bài là chữ nghiêng. Máy học kĩ chữ in nhưng gần như chưa học chữ nghiêng.",
        "hi": [
         1
        ],
        "items": [
         "Chữ in: 8 bài mẫu",
         "Chữ nghiêng: 2 bài mẫu"
        ],
        "label": "Hình A — Dữ liệu luyện tập bị lệch",
        "type": "table",
        "head": [
         "Kiểu chữ",
         "Bài mẫu luyện"
        ],
        "rows": [
         [
          "Chữ in",
          8
         ],
         [
          "Chữ nghiêng",
          2
         ]
        ]
       },
       {
        "caption": "Độ chính xác: chữ in 100%, chữ nghiêng 40%, chung 70%. Con số chung 70% che mất khoảng cách 60 điểm phần trăm giữa hai nhóm.",
        "hi": [
         1
        ],
        "items": [
         100,
         40,
         70
        ],
        "label": "Hình B — Kiểm tra: chênh lệch lộ rõ",
        "type": "bars",
        "labels": [
         "in",
         "nghiêng",
         "chung"
        ]
       },
       {
        "caption": "Bổ sung bài mẫu chữ nghiêng để hai nhóm ngang nhau trong dữ liệu luyện tập. Máy được học cả hai kiểu chữ.",
        "hi": [
         0,
         1
        ],
        "items": [
         "Chữ in: 5 bài mẫu",
         "Chữ nghiêng: 5 bài mẫu"
        ],
        "label": "Hình C — Luyện lại bằng dữ liệu cân bằng",
        "type": "table",
        "head": [
         "Kiểu chữ",
         "Bài mẫu luyện"
        ],
        "rows": [
         [
          "Chữ in",
          5
         ],
         [
          "Chữ nghiêng",
          5
         ]
        ]
       },
       {
        "caption": "Sau khi cân bằng dữ liệu: chữ in 100%, chữ nghiêng 80%, chung 90%. Chênh lệch còn 20 điểm phần trăm — tốt hơn nhiều nhưng vẫn cần theo dõi và để thầy cô xem lại bài bị máy chấm sai.",
        "hi": [
         1,
         2
        ],
        "items": [
         100,
         80,
         90
        ],
        "label": "Hình Z — Kiểm tra lại: khoảng cách thu hẹp",
        "type": "bars",
        "labels": [
         "in",
         "nghiêng",
         "chung"
        ]
       }
      ],
      "input": "Dữ liệu luyện lệch: 8 in, 2 nghiêng. Kiểm tra: in đúng 5/5, nghiêng đúng 2/5. Dữ liệu luyện cân bằng: 5 in, 5 nghiêng; kiểm tra lại: in 5/5, nghiêng 4/5",
      "output": "Dữ liệu lệch: chung 70%, chữ in 100%, chữ nghiêng 40%\nDữ liệu cân bằng: chung 90%, chữ in 100%, chữ nghiêng 80%",
      "problem": "Phần mềm nhận dạng chữ viết tay được luyện bằng 10 bài mẫu: 8 bài chữ in, 2 bài chữ nghiêng. Kiểm tra trên 10 bài viết đúng nội dung: 5 bài chữ in được nhận đúng cả 5, 5 bài chữ nghiêng chỉ nhận đúng 2. Tính độ chính xác chung và theo từng nhóm. Sau đó luyện lại bằng dữ liệu cân bằng 5 bài in, 5 bài nghiêng: chữ in vẫn đúng 5/5, chữ nghiêng đúng 4/5. So sánh hai lần.",
      "proof": "Cả 10 bài kiểm tra đều viết đúng nội dung, nên mọi lần nhận sai đều là lỗi của phần mềm, không phải lỗi người viết. Với dữ liệu lệch, nhóm chữ nghiêng bị nhận sai 3/5 bài trong khi nhóm chữ in không sai bài nào: kết quả không công bằng giữa hai nhóm dù thuật toán áp dụng cùng một quy tắc cho mọi bài. Sau khi dữ liệu luyện cân bằng, lỗi ở nhóm chữ nghiêng giảm từ 3 xuống 1. Điều này cho thấy gốc rễ nằm ở dữ liệu luyện tập thiếu đại diện. Tuy vậy, một lần kiểm tra nhỏ chưa chứng minh được mọi trường hợp: cần kiểm tra trên nhiều bài hơn, nhiều nhóm hơn, và luôn có con người xem lại khi quyết định ảnh hưởng tới người khác.",
      "pseudo": "ĐỌC kết quả kiểm tra theo từng nhóm (đúng, tổng)\nVỚI MỖI nhóm:\n    do_chinh_xac[nhóm] ← đúng / tổng × 100%\ndo_chinh_xac_chung ← tổng đúng mọi nhóm / tổng bài × 100%\nNẾU chênh lệch giữa các nhóm lớn:\n    BÁO CÁO nhóm bị thiệt, bổ sung dữ liệu luyện cho nhóm đó,\n    luyện lại và kiểm tra lại; con người xem lại các bài bị chấm sai",
      "python": "lech_in = [1, 1, 1, 1, 1]\nlech_nghieng = [1, 1, 0, 0, 0]\ncan_bang_nghieng = [1, 1, 1, 1, 0]\nfor ten, in_dung, nghieng_dung in [\n        (\"Dữ liệu lệch\", lech_in, lech_nghieng),\n        (\"Dữ liệu cân bằng\", lech_in, can_bang_nghieng)]:\n    chung = (sum(in_dung) + sum(nghieng_dung)) * 100 // 10\n    phan_tram_in = sum(in_dung) * 100 // 5\n    phan_tram_nghieng = sum(nghieng_dung) * 100 // 5\n    print(f\"{ten}: chung {chung}%, chữ in {phan_tram_in}%, \"\n          f\"chữ nghiêng {phan_tram_nghieng}%\")",
      "scratch": "Khi bấm cờ xanh → tạo danh sách [in_dung] gồm (1, 1, 1, 1, 1) và [nghieng_dung] gồm (1, 1, 0, 0, 0), trong đó 1 là nhận đúng, 0 là nhận sai → đặt [tong_in] thành (0), lặp qua danh sách cộng dồn → đặt [tong_nghieng] thành (0), lặp qua danh sách cộng dồn → đặt [phan_tram_in] thành ((tong_in) / (5) × (100)) → đặt [phan_tram_nghieng] thành ((tong_nghieng) / (5) × (100)) → nói (kết hợp [Chữ nghiêng: ] (kết hợp (phan_tram_nghieng) [%])) trong 2 giây. Đổi danh sách chữ nghiêng thành (1, 1, 1, 1, 0) để xem trường hợp dữ liệu cân bằng.",
      "table": {
       "head": [
        "Nhóm bài",
        "Dữ liệu lệch: đúng/tổng",
        "Độ chính xác",
        "Dữ liệu cân bằng: đúng/tổng",
        "Độ chính xác"
       ],
       "rows": [
        [
         "Chữ in",
         "5/5",
         "100%",
         "5/5",
         "100%"
        ],
        [
         "Chữ nghiêng",
         "2/5",
         "40%",
         "4/5",
         "80%"
        ],
        [
         "Chung",
         "7/10",
         "70%",
         "9/10",
         "90%"
        ],
        [
         "Chênh lệch giữa hai nhóm",
         "—",
         "60 điểm %",
         "—",
         "20 điểm %"
        ]
       ]
      },
      "variant": "Cùng một cơ chế xuất hiện ở gợi ý nội dung (8.1) và xếp hạng tìm kiếm (8.5): nếu dữ liệu quá khứ chỉ ghi nhận một nhóm người dùng hay một loại trang, hệ thống sẽ phục vụ nhóm đó tốt hơn hẳn các nhóm còn lại. Cách phòng tránh chung: đo kết quả theo từng nhóm, bổ sung dữ liệu còn thiếu, công khai tiêu chí chấm, cho phép người dùng phản hồi và khiếu nại, và không dùng thuật toán một mình để quyết định việc quan trọng như điểm số, tuyển chọn hay kỉ luật."
     },
     "scenario": "Một phần mềm nhận dạng chữ viết tay được luyện chủ yếu bằng bài chữ in thẳng. Khi chấm bài chữ nghiêng, nó nhận sai nhiều hơn hẳn, dù các bạn viết đúng. Thuật toán không cố ý thiên vị ai: nó chỉ học từ dữ liệu luyện tập lệch, rồi lặp lại cái lệch đó ở quy mô lớn. Nhận ra điều này giúp em không tin máy một cách mù quáng.",
     "tht": [],
     "title": "Thuật toán có thể sai lệch",
     "model": "biasAlgorithm",
     "status": "sau",
     "slug": "thuat-toan-co-the-sai-lech"
    },
    {
     "code": "8.7",
     "title": "Chữ số kiểm tra — bắt lỗi nhập mã",
     "grades": [
      4,
      5
     ],
     "goal": "Hiểu chữ số kiểm tra: thêm một chữ số tính từ các chữ số còn lại để máy phát hiện lỗi gõ nhầm khi nhập mã. Biết cách tính bằng tổng có trọng số chia lấy dư 10, và giới hạn của nó: chỉ báo có lỗi, không tự sửa được lỗi.",
     "scenario": "Mỗi cuốn sách trong thư viện có mã 4 chữ số. Khi nhập mã vào máy, chỉ cần gõ nhầm một chữ số là máy ghi nhầm sang cuốn sách khác. Để bắt lỗi, thư viện thêm chữ số thứ năm — chữ số kiểm tra — tính từ bốn chữ số đầu theo một quy tắc cố định. Nhập xong, máy tính lại quy tắc: không khớp thì báo «mã không hợp lệ, nhập lại» ngay, thay vì âm thầm ghi sai.",
     "predict": {
      "q": "Cuốn sách có mã đầy đủ 47296. Bạn nhập nhầm thành 47286 (chữ số 9 thành 8). Máy kiểm tra theo quy tắc tổng có trọng số sẽ làm gì?",
      "options": [
       "Chấp nhận, vì chỉ sai một chữ số",
       "Báo mã không hợp lệ và yêu cầu nhập lại",
       "Tự sửa thành mã đúng 47296"
      ],
      "answer": 1,
      "explain": "Tổng có trọng số của 47286 là 39, không chia hết cho 10, nên máy biết mã đã bị nhập sai và báo lỗi. Máy không biết chữ số nào sai và sai thành gì, nên không tự sửa được — người nhập phải gõ lại."
     },
     "misconception": {
      "wrong": "Chữ số kiểm tra giúp mã bí mật hơn và máy có thể tự sửa mọi lỗi nhập.",
      "right": "Chữ số kiểm tra không giấu thông tin gì: ai biết quy tắc cũng tính được, nó chỉ để phát hiện lỗi gõ nhầm. Nó cũng không sửa được lỗi vì nhiều mã đúng khác nhau đều có thể biến thành cùng một mã sai. Và nó không bắt được mọi lỗi: đổi chỗ hai chữ số kề nhau chênh nhau đúng 5 (ví dụ 1 và 6) vẫn cho tổng chia hết cho 10 như cũ."
     },
     "links": [
      "8.3",
      "1.6",
      "3.5"
     ],
     "tht": [
      {
       "bang": "A",
       "why": "Bảng A gặp chữ số kiểm tra khi xử lí mã số dạng chuỗi: tách từng chữ số, nhân trọng số, cộng dồn và xét chia lấy dư 10 — vòng lặp và phép dư cơ bản."
      },
      {
       "bang": "M1",
       "why": "Phép chia lấy dư và tính chất «thay đổi một chữ số làm tổng thay đổi không phải bội của 10» là lập luận số học vừa sức M1."
      },
      {
       "bang": "D1",
       "why": "Trò chơi Scratch nhập mã mở kho báu: chương trình kiểm tra chữ số cuối trước khi mở cửa, nhập sai thì nhân vật nhắc nhập lại — ứng dụng trực tiếp của kiểm tra dữ liệu nhập."
      }
     ],
     "sample": {
      "problem": "Mã sách gồm 4 chữ số dữ liệu và 1 chữ số kiểm tra. Quy tắc: nhân các chữ số dữ liệu lần lượt với trọng số 3, 1, 3, 1 rồi cộng lại; chữ số kiểm tra là số cần cộng thêm để tổng chia hết cho 10. Cuốn sách có 4 chữ số dữ liệu là 4, 7, 2, 9. Tính chữ số kiểm tra, rồi kiểm tra hai mã nhập vào: 47296 và 47286 (mã thứ hai bị gõ nhầm chữ số 9 thành 8). Khi kiểm tra một mã đầy đủ, nhân 5 chữ số với trọng số 3, 1, 3, 1, 1 và xét tổng có chia hết cho 10 không.",
      "input": "Chữ số dữ liệu: 4 7 2 9; trọng số: 3 1 3 1; mã nhập thử: 47296 và 47286",
      "output": "Mã đầy đủ: 47296\nKiểm tra 47296: hợp lệ (tổng có trọng số 40)\nKiểm tra 47286: không hợp lệ (tổng có trọng số 39)",
      "frames": [
       {
        "label": "Hình A — Bốn chữ số dữ liệu và trọng số",
        "type": "table",
        "items": [
         "4 × 3 = 12",
         "7 × 1 = 7",
         "2 × 3 = 6",
         "9 × 1 = 9"
        ],
        "hi": [
         0,
         1,
         2,
         3
        ],
        "caption": "Nhân từng chữ số dữ liệu với trọng số 3, 1, 3, 1 xen kẽ nhau. Trọng số khác nhau ở các vị trí kề nhau giúp bắt cả lỗi đổi chỗ hai chữ số.",
        "head": [
         "Chữ số",
         "Trọng số",
         "Tích"
        ],
        "rows": [
         [
          4,
          3,
          12
         ],
         [
          7,
          1,
          7
         ],
         [
          2,
          3,
          6
         ],
         [
          9,
          1,
          9
         ]
        ]
       },
       {
        "label": "Hình B — Tổng 34, chữ số kiểm tra là 6",
        "type": "table",
        "items": [
         "12 + 7 + 6 + 9 = 34",
         "34 chia 10 dư 4",
         "Cần cộng thêm 6 để thành 40",
         "Mã đầy đủ: 47296"
        ],
        "hi": [
         2,
         3
        ],
        "caption": "Tổng có trọng số của phần dữ liệu là 34. Chữ số kiểm tra bằng (10 − 34 mod 10) mod 10 = 6, để tổng toàn mã thành 40, chia hết cho 10.",
        "head": [
         "Phép tính",
         "Kết quả"
        ],
        "rows": [
         [
          "12 + 7 + 6 + 9",
          34
         ],
         [
          "34 chia 10 dư",
          4
         ],
         [
          "Cần cộng thêm",
          6
         ],
         [
          "Mã đầy đủ",
          "47296"
         ]
        ]
       },
       {
        "label": "Hình C — Nhập đúng 47296: tổng 40, hợp lệ",
        "type": "table",
        "items": [
         "4×3 + 7×1 + 2×3 + 9×1 + 6×1",
         "= 12 + 7 + 6 + 9 + 6 = 40",
         "40 chia hết cho 10: hợp lệ"
        ],
        "hi": [
         0
        ],
        "caption": "Máy tính lại tổng có trọng số của cả 5 chữ số. Tổng chia hết cho 10 nên mã được chấp nhận.",
        "head": [
         "Mã nhập",
         "Tổng có trọng số",
         "Kết luận"
        ],
        "rows": [
         [
          "47296",
          "12 + 7 + 6 + 9 + 6 = 40",
          "hợp lệ"
         ]
        ]
       },
       {
        "label": "Hình Z — Nhập nhầm 47286: tổng 39, bị bắt lỗi",
        "type": "table",
        "items": [
         "4×3 + 7×1 + 2×3 + 8×1 + 6×1",
         "= 12 + 7 + 6 + 8 + 6 = 39",
         "39 không chia hết cho 10: báo lỗi"
        ],
        "hi": [
         0
        ],
        "caption": "Chỉ một chữ số bị gõ nhầm (9 thành 8) đã làm tổng lệch khỏi bội của 10. Máy báo mã không hợp lệ ngay tại chỗ nhập, thay vì ghi nhầm sang cuốn sách khác.",
        "head": [
         "Mã nhập",
         "Tổng có trọng số",
         "Kết luận"
        ],
        "rows": [
         [
          "47286",
          "12 + 7 + 6 + 8 + 6 = 39",
          "báo lỗi"
         ]
        ]
       }
      ],
      "formula": "Chữ số kiểm tra c thỏa mãn (3·d1 + 1·d2 + 3·d3 + 1·d4 + c) chia hết cho 10, tức c = (10 − (3·d1 + d2 + 3·d3 + d4) mod 10) mod 10. Với 4, 7, 2, 9: tổng dữ liệu 34, c = (10 − 4) mod 10 = 6.",
      "proof": "Nếu một chữ số dữ liệu bị nhập sai, tổng có trọng số thay đổi một lượng bằng trọng số nhân với mức thay đổi của chữ số: trọng số là 1 hoặc 3, mức thay đổi từ 1 tới 9. Tích này không bao giờ là bội của 10 (bội của 10 cần thừa số 2 và 5, trong khi 1 và 3 không có thừa số nào, mức thay đổi tối đa 9 cũng không bù được cả hai), nên tổng mới không còn chia hết cho 10 và lỗi chắc chắn bị phát hiện. Tương tự, gõ sai chính chữ số kiểm tra cũng làm tổng lệch khỏi bội của 10. Kiểm tra trực tiếp: mã đúng cho tổng 40, mã nhập nhầm cho tổng 39.",
      "table": {
       "head": [
        "Bước",
        "Phép tính",
        "Kết quả"
       ],
       "rows": [
        [
         "Nhân trọng số phần dữ liệu",
         "4×3 + 7×1 + 2×3 + 9×1",
         "12 + 7 + 6 + 9 = 34"
        ],
        [
         "Tính chữ số kiểm tra",
         "(10 − 34 mod 10) mod 10",
         "6 → mã 47296"
        ],
        [
         "Kiểm tra mã nhập đúng 47296",
         "34 + 6 = 40",
         "Chia hết cho 10: hợp lệ"
        ],
        [
         "Kiểm tra mã nhập nhầm 47286",
         "12 + 7 + 6 + 8 + 6 = 39",
         "Không chia hết cho 10: báo lỗi"
        ]
       ]
      },
      "pseudo": "du_lieu ← [4, 7, 2, 9];  trong_so ← [3, 1, 3, 1]\ntong ← 0\nVỚI MỖI vị trí i: tong ← tong + du_lieu[i] × trong_so[i]\nkiem_tra ← (10 − tong mod 10) mod 10\nmã đầy đủ ← du_lieu nối với kiem_tra\nKHI NHẬP MÃ: tính tổng có trọng số của 5 chữ số (trọng số 3, 1, 3, 1, 1);\n    NẾU tổng mod 10 = 0 THÌ hợp lệ, CÒN LẠI báo nhập lại",
      "scratch": "Tạo danh sách [trong_so] gồm 3, 1, 3, 1, 1. Khi bấm cờ xanh, hỏi «Nhập mã sách 5 chữ số» và chờ trả lời. Đặt biến [tong] = 0, biến [i] = 1; lặp lại 5 lần: cộng vào [tong] tích của (chữ số thứ [i] của câu trả lời) với (mục [i] của [trong_so]), rồi tăng [i] thêm 1. Sau vòng lặp, nếu [tong] mod 10 = 0 thì nói «Mã hợp lệ» và mở cửa thư viện, ngược lại nói «Mã không hợp lệ, nhập lại nhé».",
      "python": "du_lieu = [4, 7, 2, 9]\ntrong_so = [3, 1, 3, 1]\ntong = 0\nfor i in range(4):\n    tong += du_lieu[i] * trong_so[i]\nkiem_tra = (10 - tong % 10) % 10\nma_day_du = \"\".join(str(d) for d in du_lieu) + str(kiem_tra)\nprint(f\"Mã đầy đủ: {ma_day_du}\")\ntrong_so_day_du = [3, 1, 3, 1, 1]\nfor ma in [\"47296\", \"47286\"]:\n    tong_ma = 0\n    for i in range(5):\n        tong_ma += int(ma[i]) * trong_so_day_du[i]\n    if tong_ma % 10 == 0:\n        print(f\"Kiểm tra {ma}: hợp lệ (tổng có trọng số {tong_ma})\")\n    else:\n        print(f\"Kiểm tra {ma}: không hợp lệ (tổng có trọng số {tong_ma})\")",
      "variant": "Đổi chỗ hai chữ số kề nhau thường bị bắt: nhập 74296 thay vì 47296 cho tổng 7×3 + 4 + 2×3 + 9 + 6 = 46, không chia hết cho 10. Nhưng nếu hai chữ số kề nhau chênh nhau đúng 5, ví dụ 1 và 6, việc đổi chỗ làm tổng thay đổi đúng 10 nên mã sai vẫn lọt qua. Mã vạch hàng hóa thật dùng cùng ý tưởng trọng số 3, 1 xen kẽ này; muốn bắt thêm lỗi, người ta dùng quy tắc phức tạp hơn với nhiều chữ số kiểm tra."
     },
     "exercises": [
      {
       "level": "Dễ",
       "task": "Cuốn sách có 4 chữ số dữ liệu 3, 8, 5, 1. Tính chữ số kiểm tra theo quy tắc trọng số 3, 1, 3, 1 và viết mã đầy đủ.",
       "hint": "Tổng có trọng số: 9 + 8 + 15 + 1 = 33, chữ số kiểm tra là 7, mã đầy đủ 38517."
      },
      {
       "level": "Trung bình",
       "task": "Kiểm tra hai mã nhập vào 38517 và 38571: mã nào hợp lệ? Mã còn lại sai ở đâu so với mã đúng của bài tập trước?",
       "hint": "38517 cho tổng 40, hợp lệ. 38571 cho tổng 9 + 8 + 15 + 7 + 1 = 40 — hãy tính lại cẩn thận và nhận xét: đây là trường hợp đổi chỗ hai chữ số chênh nhau 6 và 1... kiểm tra bằng chương trình để chắc chắn."
      },
      {
       "level": "Nâng cao",
       "task": "Tìm một mã 5 chữ số hợp lệ mà khi đổi chỗ hai chữ số kề nhau, mã mới vẫn hợp lệ. Giải thích bằng phép tính vì sao lỗi đổi chỗ này lọt qua được.",
       "hint": "Chọn hai chữ số kề nhau chênh nhau đúng 5, ví dụ 1 và 6 ở hai vị trí trọng số 3 và 1: đổi chỗ làm tổng thay đổi (3 − 1) × 5 = 10, vẫn chia hết cho 10."
      },
      {
       "level": "Chuyên sâu",
       "task": "Viết chương trình Python nhận một mã 5 chữ số dạng chuỗi, in «hợp lệ» hoặc «không hợp lệ». Sau đó thử mọi lỗi gõ sai một chữ số của mã 47296 (5 vị trí × 9 chữ số thay thế = 45 mã sai) và đếm xem chương trình bắt được bao nhiêu lỗi.",
       "hint": "Lặp qua từng vị trí và từng chữ số khác chữ số gốc; kết quả đúng là bắt được cả 45/45 lỗi một chữ số."
      }
     ],
     "model": "checkDigit",
     "status": "sau",
     "slug": "chu-so-kiem-tra"
    }
   ],
   "slug": "thuat-toan-quanh-ta"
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
    "3.1",
    "1.7",
    "7.7"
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
    "1.6",
    "2.7",
    "3.7"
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
    "4.4",
    "6.6",
    "6.7",
    "8.7"
   ]
  },
  {
   "id": 4,
   "name": "Kiến trúc sư thuật toán",
   "focus": "Chứng minh công thức, thiết kế bài toán mới, chọn thuật toán cho dữ liệu thật và dạy lại người khác.",
   "audience": "Đội Tin học trẻ A · M1 · D1",
   "time": "15–30 phút mỗi nút",
   "steps": [
    "4.2",
    "5.4",
    "5.5",
    "6.3",
    "6.5",
    "8.6",
    "4.7",
    "5.7"
   ]
  }
 ]
};
