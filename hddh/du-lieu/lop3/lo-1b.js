(function () {
  "use strict";
  window.HDDH_DU_LIEU = window.HDDH_DU_LIEU || [];
  var C1 = "Chủ đề 1. Máy tính và em";
  var B2 = "Bài 2. Xử lí thông tin (tiết 1/2)";
  var B2b = "Bài 2. Xử lí thông tin (tiết 2/2)";
  var B3 = "Bài 3. Máy tính và em (tiết 1/2)";

  window.HDDH_DU_LIEU.push(
    {
      ma: "L3-T03-05",
      ten: "Ba rổ hiện dần",
      lop: 3, tuan: 3, chuDe: C1, bai: B2,
      giaiDoan: "kham-pha", phut: 6, hinhThuc: "ca-lop", loaiTiet: "LT", may: false,
      hinh: "l3-ba-ro",
      mucTieu: "Em nhìn hình hiện dần và nói được việc xếp tin cùng loại vào một chỗ.",
      nangLuc: ["3.C5.2.a"],
      chuanBi: "Máy chiếu. Ba rổ giấy và một chồng thẻ trộn.",
      buocThay: [
        "Bấm hiện thêm từng phần. Dừng khi vừa thấy thẻ còn trộn.",
        "Hỏi cả lớp tờ giấy đang làm việc gì.",
        "Hiện đủ ba rổ. Chốt: xếp tin cùng loại, chưa vội kết luận."
      ],
      buocTro: [
        "Nhìn phần vừa hiện.",
        "Bàn với bạn bên cạnh trước khi chọn.",
        "Chốt khi đã thấy thẻ vào rổ."
      ],
      cauHoi: [
        "Phần nào giúp em biết là đang xếp, chưa phải đang xóa?",
        "Ở nhà em từng xếp thứ gì thành từng nhóm?"
      ],
      sanPham: "Cả lớp chọn đúng việc xếp tin cùng loại.",
      hoTro: "Chỉ một rổ. Hỏi: thẻ trong rổ này giống nhau ở điểm nào?",
      moRong: "Nhóm lấy sáu thẻ trộn và xếp vào ba rổ trên bàn.",
      dang: "doan-hinh",
      tuongTac: {
        hinh: "l3-ba-ro",
        de: "Hình các rổ hiện dần. Em đang thấy việc xử lí nào?",
        buoc: 4,
        luaChon: [
          { id: "a", text: "Xếp tin cùng loại vào một chỗ." },
          { id: "b", text: "Xóa hết tin vì nhìn rối." },
          { id: "c", text: "Chỉ giữ tin có màu em thích." }
        ],
        dung: "a"
      },
      phieu: {
        huongDan: "Khoanh việc tờ giấy đang làm.",
        cau: [
          {
            hoi: "Em đang thấy việc xử lí nào?",
            y: ["Xếp tin cùng loại vào một chỗ.", "Xóa hết tin vì nhìn rối.", "Chỉ giữ tin có màu em thích."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Xếp tin cùng loại vào một chỗ."
    },
    {
      ma: "L3-T03-06",
      ten: "Chỗ sai khi đếm",
      lop: 3, tuan: 3, chuDe: C1, bai: B2,
      giaiDoan: "luyen-tap", phut: 6, hinhThuc: "cap", loaiTiet: "LT", may: false,
      hinh: "l3-bang-dem",
      mucTieu: "Em chỉ ra được câu kết luận cả tuần từ một dòng khi chưa đếm.",
      nangLuc: ["1.3.CB1a", "1.2CB1a"],
      chuanBi: "Máy chiếu. Bảng giấy kẻ hai buổi: sáng và chiều.",
      buocThay: [
        "Đọc bốn mảnh. Hai mảnh làm vội, hai mảnh làm đúng cách đếm.",
        "Cặp gạch mảnh sai trên bảng con.",
        "Chốt. Một dòng chưa phải cả tuần."
      ],
      buocTro: [
        "Đọc từng mảnh.",
        "Gạch mảnh kết luận khi chưa đếm.",
        "Để lại mảnh có gom và có đếm."
      ],
      cauHoi: [
        "Vì sao một dòng hết chỗ chưa kể được cả tuần?",
        "Em cần đếm thêm cột nào trước khi so?"
      ],
      sanPham: "Hai mảnh sai được gạch.",
      hoTro: "Che ba mảnh, chỉ để một dòng. Hỏi: dòng này nói về buổi nào?",
      moRong: "Cặp thêm một dòng tối và nói còn phải đếm buổi tối.",
      dang: "tim-loi",
      tuongTac: {
        de: "Gạch mảnh làm vội. Giữ mảnh đã gom rồi mới đếm.",
        manh: [
          { id: "a", text: "Một dòng hết chỗ nên cả tuần đóng cửa.", sai: true },
          { id: "b", text: "Gom dòng hết chỗ theo từng buổi.", sai: false },
          { id: "c", text: "Đếm số dòng mỗi buổi rồi mới so.", sai: false },
          { id: "d", text: "Dòng khác nhau thì khỏi xếp.", sai: true }
        ]
      },
      phieu: {
        huongDan: "Khoanh mảnh đang làm vội.",
        cau: [
          {
            hoi: "Mảnh nào kết luận khi mới có một dòng?",
            y: ["Một dòng hết chỗ nên cả tuần đóng cửa.", "Gom dòng hết chỗ theo từng buổi.", "Đếm số dòng mỗi buổi rồi mới so."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Một dòng hết chỗ nên cả tuần đóng cửa.\nDòng khác nhau thì khỏi xếp."
    },
    {
      ma: "L3-T03-07",
      ten: "Điền ba bước xử lí",
      lop: 3, tuan: 3, chuDe: C1, bai: B2,
      giaiDoan: "luyen-tap", phut: 6, hinhThuc: "ca-nhan", loaiTiet: "LT", may: false,
      hinh: "l3-gom-xep",
      mucTieu: "Em điền đúng ba việc gom, xếp cùng loại và so số từng nhóm.",
      nangLuc: ["3.C5.2.a"],
      chuanBi: "Máy chiếu. Ba thẻ từ để gắn vào câu.",
      buocThay: [
        "Đọc câu còn trống. Nhắc thứ tự: gom, xếp, so.",
        "Em điền trên màn hình. Bạn kế bên đọc lại cả câu.",
        "Chốt. Màu em thích không phải bước xử lí."
      ],
      buocTro: [
        "Chọn từ cho chỗ trống thứ nhất.",
        "Điền tiếp hai chỗ còn lại.",
        "Đọc cả câu trước khi chốt."
      ],
      cauHoi: [
        "Vì sao chưa so khi các tin còn trộn?",
        "Từ nào không dùng để xử lí tin này?"
      ],
      sanPham: "Câu điền đủ ba chỗ đúng.",
      hoTro: "Chỉ chỗ thứ ba. Hỏi: em đếm để làm gì?",
      moRong: "Em đổi tin trong câu thành lá ở sân và đọc lại.",
      dang: "dien-cho-trong",
      tuongTac: {
        de: "Điền ba việc xử lí tin, đúng thứ tự.",
        mau: "Em gom {{1}}, xếp {{2}}, rồi so {{3}}.",
        cho: [
          { id: "1", dung: "tin cần dùng" },
          { id: "2", dung: "tin cùng loại" },
          { id: "3", dung: "số từng nhóm" }
        ],
        nganHang: ["tin cần dùng", "tin cùng loại", "số từng nhóm", "màu em thích"]
      },
      phieu: {
        huongDan: "Khoanh từ đúng cho chỗ so.",
        cau: [
          {
            hoi: "Chỗ thứ ba cần từ nào?",
            y: ["số từng nhóm", "màu em thích", "tin cần dùng"],
            dung: 0
          }
        ]
      },
      dapAnThay: "tin cần dùng\ntin cùng loại\nsố từng nhóm"
    },
    {
      ma: "L3-T03-08",
      ten: "Tổ thi đếm nhóm",
      lop: 3, tuan: 3, chuDe: C1, bai: B2,
      giaiDoan: "luyen-tap", phut: 8, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-thi-dem",
      mucTieu: "Tổ so được hai nhóm đã đếm và nói nhóm nào nhiều hơn.",
      nangLuc: ["1.3.CB1a", "3.C5.2.a"],
      chuanBi: "Máy chiếu. Mỗi tổ một bảng con.",
      buocThay: [
        "Mỗi tổ cử một bạn. Các bạn còn lại được bàn trước khi bấm.",
        "Câu 1 đếm sách trả. Câu 2 đếm lá ở hai chỗ.",
        "Cộng điểm. Đọc lại câu có số lớn hơn."
      ],
      buocTro: [
        "Cử bạn bấm. Cả tổ đọc số.",
        "Chọn câu khớp với số vừa đếm.",
        "Không chọn theo ý thích."
      ],
      cauHoi: [
        "Tổ nào suýt chọn nhầm vì nhìn một số?",
        "Muốn so hai chỗ, em cần đủ những số nào?"
      ],
      sanPham: "Điểm ba tổ và hai câu so đúng.",
      hoTro: "Viết hai số lên bảng. Hỏi số nào đứng trước khi so.",
      moRong: "Tổ đếm sách trong hai túi thật rồi nói túi nào nhiều hơn.",
      dang: "thu-thach-to",
      tuongTac: {
        de: "Mỗi tổ cử một bạn. Đếm xong mới chọn.",
        to: ["Tổ 1", "Tổ 2", "Tổ 3"],
        cau: [
          {
            hoi: "Sách trả: tổ Một 6, tổ Hai 2, tổ Ba 2. Câu nào khớp?",
            luaChon: [
              { id: "a", text: "Tổ Một trả nhiều hơn mỗi tổ còn lại." },
              { id: "b", text: "Ba tổ trả số sách bằng nhau." },
              { id: "c", text: "Tổ Ba chưa trả cuốn nào." }
            ],
            dung: "a"
          },
          {
            hoi: "Lá rụng: cửa lớp 2, góc sân 9. Câu nào khớp?",
            luaChon: [
              { id: "a", text: "Góc sân nhiều lá hơn cửa lớp." },
              { id: "b", text: "Cửa lớp nhiều lá hơn góc sân." },
              { id: "c", text: "Hai chỗ có số lá bằng nhau." }
            ],
            dung: "a"
          }
        ]
      },
      phieu: {
        huongDan: "Khoanh câu khớp với số đã đếm.",
        cau: [
          {
            hoi: "Sách trả: tổ Một 6, tổ Hai 2, tổ Ba 2. Câu nào khớp?",
            y: ["Tổ Một trả nhiều hơn mỗi tổ còn lại.", "Ba tổ trả số sách bằng nhau.", "Tổ Ba chưa trả cuốn nào."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Tổ Một trả nhiều hơn mỗi tổ còn lại.\nGóc sân nhiều lá hơn cửa lớp."
    },
    {
      ma: "L3-T03-09",
      ten: "So hai nhóm đã gom",
      lop: 3, tuan: 3, chuDe: C1, bai: B2,
      giaiDoan: "van-dung", phut: 7, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-so-nhom",
      mucTieu: "Em gom mẩu cùng loại rồi so số hai nhóm trước khi nói nhóm nào nhiều.",
      nangLuc: ["1.2CB1a", "3.C5.2.a"],
      chuanBi: "Máy chiếu. Sáu mẩu giấy: bốn mẩu bình, hai mẩu mũ.",
      buocThay: [
        "Đưa sáu mẩu đang trộn. Nhóm xếp trên bàn trước khi bấm.",
        "Bước một là gom. Bước hai mới so số.",
        "Nhóm nói to: mất bình nhiều hơn mất mũ."
      ],
      buocTro: [
        "Xếp mẩu trên bàn thành hai nhóm.",
        "Đếm mỗi nhóm.",
        "Chọn việc khớp với cách vừa làm."
      ],
      cauHoi: [
        "Nhóm nào đếm trước khi gom xong?",
        "Nếu thêm một mẩu mũ, số nào đổi?"
      ],
      sanPham: "Hai nhóm thẻ trên bàn và câu so đúng.",
      hoTro: "Đếm hộ một nhóm. Em tự đếm nhóm còn lại.",
      moRong: "Nhóm đổi mẩu thành bút và tẩy rồi so lại.",
      dang: "tinh-huong",
      tuongTac: {
        boiCanh: "Trên bàn có sáu mẩu đang trộn: chuyện mất bình và mất mũ.",
        buoc: [
          {
            id: "b1",
            hoi: "Em làm gì với sáu mẩu trước?",
            luaChon: [
              { id: "a", text: "Gom thành nhóm bình và nhóm mũ.", dung: true, di: "b2" },
              { id: "b", text: "Đọc một mẩu rồi chốt việc cả lớp.", dung: false, di: "sai-mot" },
              { id: "c", text: "Vứt mẩu vì chữ viết xấu.", dung: false, di: "sai-vut" }
            ]
          },
          {
            id: "b2",
            hoi: "Đã có bốn mẩu bình và hai mẩu mũ. Em làm gì tiếp?",
            luaChon: [
              { id: "a", text: "So số bốn với số hai.", dung: true, di: "xong" },
              { id: "b", text: "Chọn nhóm có tờ màu đẹp hơn.", dung: false, di: "sai-mau" },
              { id: "c", text: "Xé bớt nhóm có ít mẩu.", dung: false, di: "sai-xe" }
            ]
          }
        ],
        ket: {
          xong: { dung: true, text: "Mất bình nhiều hơn mất mũ vì bốn lớn hơn hai." },
          "sai-mot": { dung: false, text: "Một mẩu chưa phải cả nhóm. Hãy gom trước." },
          "sai-vut": { dung: false, text: "Chữ xấu vẫn là tin. Hãy gom lại." },
          "sai-mau": { dung: false, text: "Màu tờ không phải số cần so. Hãy đếm." },
          "sai-xe": { dung: false, text: "Không xé bớt tin. Hãy so hai số." }
        }
      },
      phieu: {
        huongDan: "Khoanh việc làm đúng ở mỗi bước.",
        cau: [
          {
            hoi: "Em làm gì với sáu mẩu trước?",
            y: ["Gom thành nhóm bình và nhóm mũ.", "Đọc một mẩu rồi chốt việc cả lớp.", "Vứt mẩu vì chữ viết xấu."],
            dung: 0
          },
          {
            hoi: "Đã có bốn mẩu bình và hai mẩu mũ. Em làm gì tiếp?",
            y: ["So số bốn với số hai.", "Chọn nhóm có tờ màu đẹp hơn.", "Xé bớt nhóm có ít mẩu."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Gom thành nhóm bình và nhóm mũ.\nSo số bốn với số hai."
    },
    {
      ma: "L3-T03-10",
      ten: "Kể chuyện em đã xếp",
      lop: 3, tuan: 3, chuDe: C1, bai: B2,
      giaiDoan: "van-dung", phut: 8, hinhThuc: "ca-nhan", loaiTiet: "LT", may: false,
      hinh: "l3-ke-xep",
      mucTieu: "Em kể được một lần mình gom tin, xếp cùng loại rồi so số.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu. Mỗi em một nháp.",
      buocThay: [
        "Làm mẫu một chuyện ba ô: gom, xếp, so.",
        "Em ghép chuyện của mình. Chuyện khác mẫu vẫn được.",
        "Vài em kể to. Cả lớp nghe có đủ ba bước không."
      ],
      buocTro: [
        "Chọn tranh và câu cho đủ ba ô.",
        "Kể to cho bạn cùng bàn.",
        "Sửa nếu thiếu bước so số."
      ],
      cauHoi: [
        "Chuyện của em có bước so số chưa?",
        "Bạn kể thiếu bước nào?"
      ],
      sanPham: "Một chuyện ba ô do em kể.",
      hoTro: "Gợi ba từ: gom, xếp, đếm. Em tự nối thành chuyện.",
      moRong: "Em vẽ thêm ô thứ tư là câu em nói với cả tổ.",
      dang: "ve-ke",
      tuongTac: {
        mo: true,
        de: "Ghép ba ô rồi kể một lần em đã xếp tin.",
        xong: "Đủ 3 ô. Em kể to chuyện xếp tin của mình.",
        tranh: [
          { id: "chong", ten: "Chồng mẩu" },
          { id: "ro", ten: "Hai rổ" },
          { id: "dem", ten: "Bảng đếm" }
        ],
        cau: [
          { id: "gom", text: "Em gom mẩu tin trên bàn." },
          { id: "xep", text: "Em bỏ mẩu cùng loại vào một rổ." },
          { id: "so", text: "Em đếm và nói nhóm nào nhiều hơn." }
        ],
        mauChuyen: [
          { tranh: "chong", cau: "gom" },
          { tranh: "ro", cau: "xep" },
          { tranh: "dem", cau: "so" }
        ]
      },
      phieu: {
        huongDan: "Viết chuyện em đã xếp tin. Khác mẫu vẫn được.",
        cau: [
          {
            hoi: "Kể một lần em gom, xếp rồi so.",
            mo: true,
            cham: "Tính khi em kể được bước gom, bước xếp và bước so số."
          }
        ]
      },
      dapAnThay: "Câu mở. Tính khi em kể được bước gom, bước xếp và bước so số."
    },
    {
      ma: "L3-T04-01",
      ten: "Đọc bảng rồi kết luận",
      lop: 3, tuan: 4, chuDe: C1, bai: B2b,
      giaiDoan: "khoi-dong", phut: 5, hinhThuc: "ca-lop", loaiTiet: "LT", may: false,
      hinh: "l3-doc-bang",
      mucTieu: "Em xếp được thứ tự đọc bảng số, so số, rồi mới nói câu kết luận.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu. Bảng đã ghi: sân 18, thư viện 6.",
      buocThay: [
        "Chỉ bảng đã đếm xong. Không đếm lại từ đầu.",
        "Cả lớp xếp bốn việc. Đọc một mạch.",
        "Chốt. Kết luận đứng sau khi đã so số."
      ],
      buocTro: [
        "Đọc bốn việc đang xáo.",
        "Đưa việc đọc bảng lên trước.",
        "Đưa việc nói kết luận xuống cuối."
      ],
      cauHoi: [
        "Em có nói lớp chọn sân khi chưa so hai số không?",
        "Việc nào phải đứng cuối?"
      ],
      sanPham: "Bốn việc đúng thứ tự.",
      hoTro: "Che số. Hỏi: còn kết luận được không?",
      moRong: "Em thêm việc gạch câu không khớp số.",
      dang: "sap-thu-tu",
      tuongTac: {
        de: "Bảng đã có số. Hãy xếp việc để đi tới câu kết luận.",
        muc: [
          { id: "1", text: "Đọc bảng số đã đếm xong." },
          { id: "2", text: "So số lớn với số nhỏ." },
          { id: "3", text: "Chọn câu khớp số lớn nhất." },
          { id: "4", text: "Nói câu đó cho cả lớp nghe." }
        ]
      },
      phieu: {
        huongDan: "Khoanh việc phải làm trước.",
        cau: [
          {
            hoi: "Việc nào đứng trước khi có câu kết luận?",
            y: ["Đọc bảng số đã đếm xong.", "Nói câu đó cho cả lớp nghe.", "Chọn câu khớp số lớn nhất."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Đọc bảng số đã đếm xong.\nSo số lớn với số nhỏ.\nChọn câu khớp số lớn nhất.\nNói câu đó cho cả lớp nghe."
    },
    {
      ma: "L3-T04-02",
      ten: "Kết luận sai chỗ nào",
      lop: 3, tuan: 4, chuDe: C1, bai: B2b,
      giaiDoan: "khoi-dong", phut: 6, hinhThuc: "cap", loaiTiet: "LT", may: false,
      hinh: "l3-ket-sai",
      mucTieu: "Em gạch được câu kết luận theo ý thích hoặc theo chỗ bảng không ghi.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu. Bảng: sân 18, thư viện 6. Hành lang không có số.",
      buocThay: [
        "Đọc bảng trước. Rồi mới đọc bốn câu.",
        "Cặp gạch câu không bám số.",
        "Chốt hai câu được giữ: sân vì 18 lớn hơn 6, và tổ vắng thì chưa chốt cả khối."
      ],
      buocTro: [
        "Đọc số trên bảng.",
        "Gạch câu nói vì em thích.",
        "Gạch câu nói về chỗ bảng không ghi."
      ],
      cauHoi: [
        "Câu nào nghe hay nhưng không có số trong bảng?",
        "Tổ vắng thì em được chốt cả khối chưa?"
      ],
      sanPham: "Hai câu sai được gạch.",
      hoTro: "Chỉ số 18 và số 6. Hỏi câu nào dùng đúng hai số này.",
      moRong: "Cặp viết một câu sai mới, cả lớp tìm giúp.",
      dang: "tim-loi",
      tuongTac: {
        de: "Bảng: sân 18, thư viện 6. Gạch câu kết luận không bám bảng.",
        manh: [
          { id: "a", text: "Thư viện đông hơn vì em thích đọc.", sai: true },
          { id: "b", text: "Hành lang đông vì bảng không ghi số.", sai: true },
          { id: "c", text: "Sân được chọn vì 18 lớn hơn 6.", sai: false },
          { id: "d", text: "Tổ vắng chưa có số thì chưa chốt cả khối.", sai: false }
        ]
      },
      phieu: {
        huongDan: "Khoanh câu không bám bảng.",
        cau: [
          {
            hoi: "Câu nào kết luận vì ý thích?",
            y: ["Thư viện đông hơn vì em thích đọc.", "Sân được chọn vì 18 lớn hơn 6.", "Tổ vắng chưa có số thì chưa chốt cả khối."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Thư viện đông hơn vì em thích đọc.\nHành lang đông vì bảng không ghi số."
    },
    {
      ma: "L3-T04-03",
      ten: "Nối số với câu kết",
      lop: 3, tuan: 4, chuDe: C1, bai: B2b,
      giaiDoan: "kham-pha", phut: 7, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-noi-ket",
      mucTieu: "Em nối được mỗi số đã có với một việc: kết luận, bỏ ý, hoặc hỏi thêm.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu. Sáu thẻ giấy, ba thẻ số và ba thẻ việc.",
      buocThay: [
        "Nhóm nối trên bàn trước.",
        "Rồi mới nối trên màn hình.",
        "Đọc một cặp: từ số này, lớp làm việc này."
      ],
      buocTro: [
        "Đọc thẻ số.",
        "Tìm việc khớp: chọn, bỏ, hay hỏi.",
        "Xếp cặp trên bàn rồi bấm."
      ],
      cauHoi: [
        "Số 0 khác chỗ chưa được đếm ở điểm nào?",
        "Cặp nào nhóm muốn đổi?"
      ],
      sanPham: "Ba cặp thẻ đúng trên bàn.",
      hoTro: "Đưa hai thẻ. Hỏi: số này đã đủ để chọn, để bỏ, hay để hỏi?",
      moRong: "Nhóm thêm một số của ngày mưa và nói còn phải hỏi.",
      dang: "ghep-cap",
      tuongTac: {
        de: "Nối tin đã có với việc lớp nên làm.",
        cotTrai: [
          { id: "a", text: "Sân 18 và thư viện 6." },
          { id: "b", text: "Hành lang được 0 bạn chọn." },
          { id: "c", text: "Tổ vắng chưa được đếm." }
        ],
        cotPhai: [
          { id: "p", text: "Kết luận lớp chọn sân." },
          { id: "q", text: "Bỏ ý học ở hành lang." },
          { id: "r", text: "Hỏi tổ vắng trước khi chốt." }
        ],
        cap: [["a", "p"], ["b", "q"], ["c", "r"]]
      },
      phieu: {
        huongDan: "Khoanh việc khớp với số đã có.",
        cau: [
          {
            hoi: "Sân 18 và thư viện 6. Việc nào khớp?",
            y: ["Kết luận lớp chọn sân.", "Bỏ ý học ở hành lang.", "Hỏi tổ vắng trước khi chốt."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Sân 18 và thư viện 6. — Kết luận lớp chọn sân.\nHành lang được 0 bạn chọn. — Bỏ ý học ở hành lang.\nTổ vắng chưa được đếm. — Hỏi tổ vắng trước khi chốt.\nKết luận lớp chọn sân."
    },
    {
      ma: "L3-T04-04",
      ten: "Giữ, bỏ hay hỏi",
      lop: 3, tuan: 4, chuDe: C1, bai: B2b,
      giaiDoan: "kham-pha", phut: 7, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-ba-hop",
      mucTieu: "Em xếp được mỗi ý vào giữ để kết luận, bỏ không dùng, hoặc hỏi thêm.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu. Ba hộp giấy và sáu thẻ.",
      buocThay: [
        "Đặt ba hộp trên bàn. Đọc tên hộp.",
        "Nhóm bỏ thẻ vào hộp, rồi làm trên màn hình.",
        "Chốt. Ý thích và chuyện nắng hôm qua không nằm trong bảng số."
      ],
      buocTro: [
        "Đọc thẻ.",
        "Hỏi: thẻ này có trong bảng số không?",
        "Bỏ vào đúng hộp trước khi bấm."
      ],
      cauHoi: [
        "Vì sao áo màu xanh bị bỏ?",
        "Thẻ nào nhóm suýt cho vào hộp giữ?"
      ],
      sanPham: "Sáu thẻ đúng ba hộp.",
      hoTro: "Với mỗi thẻ, chỉ hỏi một câu: có số trong bảng không?",
      moRong: "Nhóm viết thêm một thẻ phải hỏi và bỏ vào hộp đó.",
      dang: "phan-loai",
      tuongTac: {
        de: "Xếp thẻ vào hộp. Bảng đang nói về chỗ học tiết sau.",
        nhom: [
          { id: "giu", ten: "Giữ để kết luận" },
          { id: "bo", ten: "Bỏ không dùng" },
          { id: "hoi", ten: "Hỏi thêm" }
        ],
        the: [
          { id: "1", text: "Sân có 18 bạn chọn.", nhom: "giu" },
          { id: "2", text: "Thư viện có 6 bạn chọn.", nhom: "giu" },
          { id: "3", text: "Em thích áo màu xanh.", nhom: "bo" },
          { id: "4", text: "Hôm qua trời có nắng.", nhom: "bo" },
          { id: "5", text: "Tổ vắng chưa được hỏi.", nhom: "hoi" },
          { id: "6", text: "Chưa rõ ý của cô chủ nhiệm.", nhom: "hoi" }
        ]
      },
      phieu: {
        huongDan: "Khoanh hộp đúng cho từng ý.",
        cau: [
          {
            hoi: "Em thích áo màu xanh. Xếp vào đâu?",
            y: ["Giữ để kết luận", "Bỏ không dùng", "Hỏi thêm"],
            dung: 1
          }
        ]
      },
      dapAnThay: "Sân có 18 bạn chọn. — Giữ để kết luận\nThư viện có 6 bạn chọn. — Giữ để kết luận\nEm thích áo màu xanh. — Bỏ không dùng\nHôm qua trời có nắng. — Bỏ không dùng\nTổ vắng chưa được hỏi. — Hỏi thêm\nChưa rõ ý của cô chủ nhiệm. — Hỏi thêm\nBỏ không dùng"
    },
    {
      ma: "L3-T04-05",
      ten: "Vì số này lớn hơn",
      lop: 3, tuan: 4, chuDe: C1, bai: B2b,
      giaiDoan: "kham-pha", phut: 6, hinhThuc: "ca-nhan", loaiTiet: "LT", may: false,
      hinh: "l3-dien-ket",
      mucTieu: "Em điền được câu kết luận vì số sân lớn hơn số thư viện.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu. Bảng sân 18, thư viện 6.",
      buocThay: [
        "Đọc bảng. Khoanh số lớn hơn bằng phấn.",
        "Em điền câu. Bạn kế bên nghe có đúng số không.",
        "Chốt. Không điền ý thích."
      ],
      buocTro: [
        "Nhìn số lớn hơn.",
        "Điền đủ ba chỗ.",
        "Đọc cả câu."
      ],
      cauHoi: [
        "Nếu hai số bằng nhau thì câu này còn dùng được không?",
        "Từ nào là ý thích, không phải số?"
      ],
      sanPham: "Câu kết luận điền đủ.",
      hoTro: "Chỉ hai số. Em chỉ cần nói số nào lớn.",
      moRong: "Em đổi số và viết một câu mới.",
      dang: "dien-cho-trong",
      tuongTac: {
        de: "Điền câu kết luận từ bảng sân 18, thư viện 6.",
        mau: "Vì {{1}} lớn hơn {{2}} nên lớp {{3}}.",
        cho: [
          { id: "1", dung: "số của sân" },
          { id: "2", dung: "số của thư viện" },
          { id: "3", dung: "chọn sân" }
        ],
        nganHang: ["số của sân", "số của thư viện", "chọn sân", "thích hành lang"]
      },
      phieu: {
        huongDan: "Khoanh từ đúng cho chỗ cuối.",
        cau: [
          {
            hoi: "Chỗ cuối câu nên điền gì?",
            y: ["chọn sân", "thích hành lang", "số của thư viện"],
            dung: 0
          }
        ]
      },
      dapAnThay: "số của sân\nsố của thư viện\nchọn sân"
    },
    {
      ma: "L3-T04-06",
      ten: "Chọn câu khớp bảng",
      lop: 3, tuan: 4, chuDe: C1, bai: B2b,
      giaiDoan: "luyen-tap", phut: 5, hinhThuc: "ca-lop", loaiTiet: "LT", may: false,
      hinh: "l3-chon-ket",
      mucTieu: "Em chọn được câu kết luận khớp bảng giày 7 và dép 2.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu. Bảng giày 7, dép 2.",
      buocThay: [
        "Đọc hai số. Cả lớp giơ tay chọn.",
        "Bắt các lỗi: chọn vì dép nhẹ, cho là bằng nhau, bỏ số to.",
        "Chốt câu có 7 lớn hơn 2."
      ],
      buocTro: [
        "Đọc số giày và số dép.",
        "Loại câu không dùng hai số đó.",
        "Chọn một câu và chốt."
      ],
      cauHoi: [
        "Câu nào nghe hợp lý nhưng không nhìn số?",
        "Vì sao không bỏ số 7?"
      ],
      sanPham: "Cả lớp chốt một câu khớp bảng.",
      hoTro: "Viết 7 và 2 thật to. Hỏi số nào lớn.",
      moRong: "Em đổi thành bút 3, thước 8 và nói câu mới.",
      dang: "chon-dap-an",
      tuongTac: {
        de: "Bảng: giày 7, dép 2. Câu kết luận nào khớp bảng?",
        luaChon: [
          { id: "a", text: "Mang giày nhiều hơn mang dép." },
          { id: "b", text: "Mang dép nhiều hơn vì dép nhẹ." },
          { id: "c", text: "Hai loại bằng nhau nên khỏi chọn." },
          { id: "d", text: "Bỏ số 7 vì số to là viết nhầm." }
        ],
        dung: "a"
      },
      phieu: {
        huongDan: "Khoanh câu khớp bảng giày 7, dép 2.",
        cau: [
          {
            hoi: "Câu kết luận nào khớp bảng?",
            y: ["Mang giày nhiều hơn mang dép.", "Mang dép nhiều hơn vì dép nhẹ.", "Hai loại bằng nhau nên khỏi chọn."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Mang giày nhiều hơn mang dép."
    },
    {
      ma: "L3-T04-07",
      ten: "Tổ thi kết luận",
      lop: 3, tuan: 4, chuDe: C1, bai: B2b,
      giaiDoan: "luyen-tap", phut: 8, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-thi-ket",
      mucTieu: "Tổ nêu được câu khớp bảng chậu và biết hỏi thêm khi thiếu một ngày.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu. Bảng chậu: cửa sổ 4, sân 4, hành lang 1.",
      buocThay: [
        "Tổ bàn rồi cử một bạn bấm.",
        "Câu 1 so ba số. Câu 2 xử lí chỗ bảng còn thiếu.",
        "Đọc câu được điểm. Nhắc không chốt cả tháng từ một ngày."
      ],
      buocTro: [
        "Đọc đủ các số trước khi chọn.",
        "Thấy bảng thiếu thì chọn hỏi thêm.",
        "Không xóa bảng chỉ vì thiếu một ô."
      ],
      cauHoi: [
        "Hai số bằng nhau thì kết luận thế nào?",
        "Thiếu một ngày, tổ nào muốn xóa cả bảng?"
      ],
      sanPham: "Điểm ba tổ sau hai câu.",
      hoTro: "Gạch ba số lên bảng. Tổ chỉ cần so, chưa cần tính cộng.",
      moRong: "Tổ lập một bảng ba số của mình và đưa câu cho tổ khác.",
      dang: "thu-thach-to",
      tuongTac: {
        de: "Mỗi tổ cử một bạn. Nhìn bảng rồi mới bấm.",
        to: ["Tổ 1", "Tổ 2", "Tổ 3"],
        cau: [
          {
            hoi: "Chậu: cửa sổ 4, sân 4, hành lang 1. Câu nào khớp?",
            luaChon: [
              { id: "a", text: "Cửa sổ và sân có số chậu bằng nhau." },
              { id: "b", text: "Hành lang nhiều chậu hơn hai chỗ kia." },
              { id: "c", text: "Ba chỗ có số chậu khác nhau hết." }
            ],
            dung: "a"
          },
          {
            hoi: "Bảng chưa có số của ngày mưa. Việc nào đúng?",
            luaChon: [
              { id: "a", text: "Hỏi thêm ngày mưa rồi mới kết luận." },
              { id: "b", text: "Xóa cả bảng vì thiếu một ngày." },
              { id: "c", text: "Chốt cả tháng từ riêng ngày nắng." }
            ],
            dung: "a"
          }
        ]
      },
      phieu: {
        huongDan: "Khoanh câu khớp bảng chậu.",
        cau: [
          {
            hoi: "Chậu: cửa sổ 4, sân 4, hành lang 1. Câu nào khớp?",
            y: ["Cửa sổ và sân có số chậu bằng nhau.", "Hành lang nhiều chậu hơn hai chỗ kia.", "Ba chỗ có số chậu khác nhau hết."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Cửa sổ và sân có số chậu bằng nhau.\nHỏi thêm ngày mưa rồi mới kết luận."
    },
    {
      ma: "L3-T04-08",
      ten: "Gõ một câu kết luận",
      lop: 3, tuan: 4, chuDe: C1, bai: B2b,
      giaiDoan: "luyen-tap", phut: 8, hinhThuc: "cap", loaiTiet: "LT", may: true,
      hinh: "l3-go-ket",
      mucTieu: "Em gõ được một câu kết luận từ bảng sân 18 và thư viện 6.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu và một máy cho cặp lên gõ. Thầy mở sẵn chỗ gõ.",
      buocThay: [
        "Để thẻ số trước mặt suốt ba bước.",
        "Cặp lên máy: đọc số, gõ một câu, đọc lại cho nhau.",
        "Cả lớp nghe hai cặp. Sửa câu nói thư viện đông hơn."
      ],
      buocTro: [
        "Đọc thẻ. Chưa đặt tay lên phím.",
        "Gõ một câu có số lớn hơn.",
        "Đọc câu cho bạn cùng cặp."
      ],
      cauHoi: [
        "Câu vừa gõ có nhắc số lớn hơn không?",
        "Bạn cặp nghe câu nào chưa khớp bảng?"
      ],
      sanPham: "Một câu kết luận trên máy.",
      hoTro: "Thầy gõ hộ số 18 và số 6. Em chỉ gõ câu.",
      moRong: "Cặp đổi bảng thành giày 7, dép 2 và gõ câu mới.",
      dang: "thuc-hanh",
      tuongTac: {
        de: "Lên máy cùng thầy. Thẻ số để trước mặt suốt ba bước.",
        the: "Bảng: sân 18, thư viện 6.\nViệc: gõ một câu kết luận.",
        buoc: [
          {
            ten: "Đọc thẻ",
            huongDan: "Nhìn hai số. Chưa gõ.",
            hoi: "Trước khi gõ, em làm gì?",
            luaChon: [
              { id: "a", text: "Đọc hai số trên thẻ trước khi gõ." },
              { id: "b", text: "Gõ ngay ý em thích, khỏi đọc số." },
              { id: "c", text: "Chỉ nhìn màu kẻ của bảng." }
            ],
            dung: "a"
          },
          {
            ten: "Gõ câu",
            huongDan: "Gõ một câu. Câu phải khớp số lớn hơn.",
            hoi: "Em gõ câu nào?",
            luaChon: [
              { id: "a", text: "Lớp chọn sân vì số sân lớn hơn." },
              { id: "b", text: "Thư viện đông dù số nhỏ hơn." },
              { id: "c", text: "Gõ tên món em thích ăn." }
            ],
            dung: "a"
          },
          {
            ten: "Đọc lại",
            huongDan: "Đọc câu trên máy cho bạn cùng cặp.",
            hoi: "Xong câu, em làm gì?",
            luaChon: [
              { id: "a", text: "Đọc câu vừa gõ cho bạn cùng cặp." },
              { id: "b", text: "Xóa câu rồi tắt máy ngay." },
              { id: "c", text: "Nhờ bạn đổi số theo ý muốn." }
            ],
            dung: "a"
          }
        ]
      },
      phieu: {
        huongDan: "Viết câu em định gõ. Câu phải khớp bảng sân 18, thư viện 6.",
        cau: [
          {
            hoi: "Viết một câu kết luận từ hai số trên thẻ.",
            mo: true,
            cham: "Tính khi câu nói lớp chọn sân vì số sân lớn hơn số thư viện."
          }
        ]
      },
      dapAnThay: "Đọc hai số trên thẻ trước khi gõ.\nLớp chọn sân vì số sân lớn hơn.\nĐọc câu vừa gõ cho bạn cùng cặp.\nCâu mở. Tính khi câu nói lớp chọn sân vì số sân lớn hơn số thư viện."
    },
    {
      ma: "L3-T04-09",
      ten: "Hỏi thêm rồi mới chốt",
      lop: 3, tuan: 4, chuDe: C1, bai: B2b,
      giaiDoan: "van-dung", phut: 7, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-hoi-ket",
      mucTieu: "Em kết luận được từ số đã có và biết hỏi tổ chưa nộp trước khi báo cô.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu. Năm mẩu mất bình, một mẩu mất mũ. Ghế tổ Ba còn trống.",
      buocThay: [
        "Nhóm đóng vai ban cán sự. Bảng đã đếm một phần.",
        "Bước một nói câu khớp số. Bước hai xử lí tổ chưa nộp.",
        "Nhóm nói với cô theo đúng hai bước, không đổi số."
      ],
      buocTro: [
        "Đọc số đã có.",
        "Nói câu khớp.",
        "Nhắc tổ chưa nộp trước khi báo cả lớp."
      ],
      cauHoi: [
        "Vì sao chưa báo cô ngay sau câu so số?",
        "Đổi số năm thành số một thì sai ở đâu?"
      ],
      sanPham: "Lời nhóm nói với cô, có câu so và câu hỏi thêm.",
      hoTro: "Thầy đóng vai tổ Ba. Nhóm phải hỏi thầy trước khi chốt.",
      moRong: "Tổ Ba trả lời thêm hai mẩu mũ. Nhóm nói lại câu so.",
      dang: "tinh-huong",
      tuongTac: {
        boiCanh: "Bảng nháp: năm mẩu mất bình, một mẩu mất mũ. Tổ Ba chưa nộp.",
        buoc: [
          {
            id: "b1",
            hoi: "Với hai số đã có, câu nào khớp?",
            luaChon: [
              { id: "a", text: "Mất bình nhiều hơn mất mũ.", dung: true, di: "b2" },
              { id: "b", text: "Mất mũ nhiều hơn mất bình.", dung: false, di: "sai-nguoc" },
              { id: "c", text: "Hai thứ mất bằng nhau.", dung: false, di: "sai-bang" }
            ]
          },
          {
            id: "b2",
            hoi: "Tổ Ba chưa nộp mẩu. Em làm gì trước khi báo cô?",
            luaChon: [
              { id: "a", text: "Hỏi tổ Ba rồi mới báo cô.", dung: true, di: "xong" },
              { id: "b", text: "Coi tổ Ba là không mất gì.", dung: false, di: "sai-khong" },
              { id: "c", text: "Đổi số năm thành số một.", dung: false, di: "sai-doi" }
            ]
          }
        ],
        ket: {
          xong: { dung: true, text: "Em nói mất bình đang nhiều hơn, và còn hỏi tổ Ba." },
          "sai-nguoc": { dung: false, text: "Một không lớn hơn năm. Hãy đọc lại hai số." },
          "sai-bang": { dung: false, text: "Năm và một không bằng nhau. Hãy so lại." },
          "sai-khong": { dung: false, text: "Chưa nộp không phải là số không. Hãy hỏi tổ Ba." },
          "sai-doi": { dung: false, text: "Không đổi số cho dễ. Hãy giữ số đã đếm." }
        }
      },
      phieu: {
        huongDan: "Khoanh việc đúng ở mỗi bước.",
        cau: [
          {
            hoi: "Với hai số đã có, câu nào khớp?",
            y: ["Mất bình nhiều hơn mất mũ.", "Mất mũ nhiều hơn mất bình.", "Hai thứ mất bằng nhau."],
            dung: 0
          },
          {
            hoi: "Tổ Ba chưa nộp mẩu. Em làm gì trước khi báo cô?",
            y: ["Hỏi tổ Ba rồi mới báo cô.", "Coi tổ Ba là không mất gì.", "Đổi số năm thành số một."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Mất bình nhiều hơn mất mũ.\nHỏi tổ Ba rồi mới báo cô."
    },
    {
      ma: "L3-T04-10",
      ten: "Kể một lần em kết luận",
      lop: 3, tuan: 4, chuDe: C1, bai: B2b,
      giaiDoan: "van-dung", phut: 8, hinhThuc: "ca-nhan", loaiTiet: "LT", may: false,
      hinh: "l3-ke-ket",
      mucTieu: "Em kể được một lần mình đọc số, bỏ ý không có trong bảng và hỏi chỗ còn trống.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu. Mỗi em một nháp.",
      buocThay: [
        "Kể mẫu: đọc số, gạch ý thích, hỏi chỗ trống.",
        "Em ghép chuyện của mình rồi kể cho bạn cùng bàn.",
        "Hai em kể to. Cả lớp nghe có đủ ý bỏ và câu hỏi chưa."
      ],
      buocTro: [
        "Chọn đủ ba ô.",
        "Kể thành một chuyện, không đọc rời.",
        "Thêm câu hỏi nếu bảng của em còn thiếu."
      ],
      cauHoi: [
        "Ý nào em đã bỏ vì không có trong bảng?",
        "Chỗ nào em còn phải hỏi?"
      ],
      sanPham: "Một chuyện ba ô về một lần kết luận.",
      hoTro: "Nếu em chưa nhớ chuyện thật, dùng bảng giày và dép trên lớp.",
      moRong: "Em viết câu kết luận ra nháp và đọc cho tổ.",
      dang: "ve-ke",
      tuongTac: {
        mo: true,
        de: "Ghép ba ô rồi kể một lần em kết luận từ bảng số.",
        xong: "Đủ 3 ô. Em kể to chuyện kết luận của mình.",
        tranh: [
          { id: "bang", ten: "Bảng số" },
          { id: "gach", ten: "Ý gạch" },
          { id: "trong", ten: "Chỗ trống" }
        ],
        cau: [
          { id: "doc", text: "Em đọc số đã có trên bảng." },
          { id: "bo", text: "Em gạch ý không nằm trong bảng." },
          { id: "hoi", text: "Em hỏi chỗ bảng còn bỏ trống." }
        ],
        mauChuyen: [
          { tranh: "bang", cau: "doc" },
          { tranh: "gach", cau: "bo" },
          { tranh: "trong", cau: "hoi" }
        ]
      },
      phieu: {
        huongDan: "Viết chuyện em kết luận từ một bảng số.",
        cau: [
          {
            hoi: "Kể một lần em đọc số, bỏ một ý và hỏi thêm.",
            mo: true,
            cham: "Tính khi em nêu số đã có, một ý bỏ đi và một chỗ còn phải hỏi."
          }
        ]
      },
      dapAnThay: "Câu mở. Tính khi em nêu số đã có, một ý bỏ đi và một chỗ còn phải hỏi."
    },
    {
      ma: "L3-T05-02",
      ten: "Máy giúp lớp việc gì",
      lop: 3, tuan: 5, chuDe: C1, bai: B3,
      giaiDoan: "khoi-dong", phut: 5, hinhThuc: "ca-lop", loaiTiet: "LT", may: false,
      hinh: "l3-may-giup",
      mucTieu: "Em nêu được việc máy giúp cả lớp cùng nghe bài thầy mở trong giờ Tin.",
      nangLuc: ["4.1.CB1a"],
      chuanBi: "Máy chiếu. Máy của lớp để cả lớp nhìn, chưa cần bật máy của em.",
      buocThay: [
        "Nhắc giờ Tin hôm nay cả lớp cùng làm một việc với máy.",
        "Cả lớp chọn. Bắt các ý máy điểm danh hộ, mang máy về, viết hộ bài Toán.",
        "Chốt. Máy giúp cùng nghe bài thầy mở."
      ],
      buocTro: [
        "Nhìn máy trên hình.",
        "Chọn việc máy làm cùng cả lớp.",
        "Loại việc máy không làm hộ em."
      ],
      cauHoi: [
        "Việc nào máy không làm thay cô chủ nhiệm?",
        "Em từng cùng cả lớp nghe bài trên máy lúc nào?"
      ],
      sanPham: "Cả lớp chọn đúng việc máy giúp trong giờ Tin.",
      hoTro: "Nhắc một buổi cả lớp đã cùng nghe. Hỏi máy đang giúp việc gì.",
      moRong: "Em kể thêm một việc máy giúp tổ, không phải giúp một mình em.",
      dang: "chon-dap-an",
      tuongTac: {
        de: "Trong giờ Tin, máy tính giúp cả lớp việc nào?",
        luaChon: [
          { id: "a", text: "Cùng nghe bài thầy vừa mở." },
          { id: "b", text: "Điểm danh hộ cô chủ nhiệm." },
          { id: "c", text: "Để em mang về nhà cuối tuần." },
          { id: "d", text: "Viết hộ em bài tập Toán." }
        ],
        dung: "a"
      },
      phieu: {
        huongDan: "Khoanh việc máy giúp cả lớp trong giờ Tin.",
        cau: [
          {
            hoi: "Máy tính giúp cả lớp việc nào?",
            y: ["Cùng nghe bài thầy vừa mở.", "Điểm danh hộ cô chủ nhiệm.", "Viết hộ em bài tập Toán."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Cùng nghe bài thầy vừa mở."
    },
    {
      ma: "L3-T05-03",
      ten: "Bộ phận và việc làm",
      lop: 3, tuan: 5, chuDe: C1, bai: B3,
      giaiDoan: "khoi-dong", phut: 6, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-bo-phan",
      mucTieu: "Em nối được bàn phím, loa và nút nguồn với việc em được làm hoặc việc phải nhờ thầy.",
      nangLuc: ["4.1.CB1a", "3.C1.2.a"],
      chuanBi: "Máy chiếu. Ba thẻ bộ phận và ba thẻ việc.",
      buocThay: [
        "Chỉ từng bộ phận trên hình, chưa bấm máy thật.",
        "Nhóm nối thẻ trên bàn rồi nối trên màn hình.",
        "Chốt. Nút nguồn là việc nhờ thầy."
      ],
      buocTro: [
        "Đọc tên bộ phận.",
        "Tìm việc của bộ phận đó.",
        "Xếp cặp trên bàn trước khi bấm."
      ],
      cauHoi: [
        "Bộ phận nào em chưa được tự bấm?",
        "Cặp nào nhóm còn phân vân?"
      ],
      sanPham: "Ba cặp thẻ đúng.",
      hoTro: "Đưa một thẻ bộ phận. Hỏi: em làm hay thầy làm?",
      moRong: "Nhóm tìm thêm một bộ phận trong lớp và nói việc của nó.",
      dang: "ghep-cap",
      tuongTac: {
        de: "Nối bộ phận với việc đúng trong giờ Tin.",
        cotTrai: [
          { id: "a", text: "Bàn phím" },
          { id: "b", text: "Loa" },
          { id: "c", text: "Nút nguồn" }
        ],
        cotPhai: [
          { id: "p", text: "Gõ chữ khi thầy đã cho gõ." },
          { id: "q", text: "Nghe tiếng của bài thầy mở." },
          { id: "r", text: "Giơ tay nhờ thầy bấm hộ." }
        ],
        cap: [["a", "p"], ["b", "q"], ["c", "r"]]
      },
      phieu: {
        huongDan: "Khoanh việc đúng của nút nguồn.",
        cau: [
          {
            hoi: "Nút nguồn đi với việc nào?",
            y: ["Giơ tay nhờ thầy bấm hộ.", "Gõ chữ khi thầy đã cho gõ.", "Nghe tiếng của bài thầy mở."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Bàn phím — Gõ chữ khi thầy đã cho gõ.\nLoa — Nghe tiếng của bài thầy mở.\nNút nguồn — Giơ tay nhờ thầy bấm hộ.\nGiơ tay nhờ thầy bấm hộ."
    },
    {
      ma: "L3-T05-04",
      ten: "Việc em làm, việc nhờ thầy",
      lop: 3, tuan: 5, chuDe: C1, bai: B3,
      giaiDoan: "kham-pha", phut: 7, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-duoc-nho",
      mucTieu: "Em tách được việc mình được làm khi dùng máy và việc phải nhờ thầy.",
      nangLuc: ["3.C1.2.a"],
      chuanBi: "Máy chiếu. Hai khay và sáu thẻ việc.",
      buocThay: [
        "Đặt hai khay: em được làm, việc nhờ thầy.",
        "Nhóm xếp thẻ trên bàn rồi xếp trên màn hình.",
        "Chốt ba việc không tự làm: bấm nguồn, cắm dây, rút phích."
      ],
      buocTro: [
        "Đọc thẻ việc.",
        "Hỏi: thầy đã bảo em làm việc này chưa?",
        "Bỏ thẻ vào đúng khay."
      ],
      cauHoi: [
        "Việc nào trông dễ nhưng vẫn phải nhờ thầy?",
        "Thẻ nào nhóm muốn đưa sang khay kia?"
      ],
      sanPham: "Sáu thẻ đúng hai khay.",
      hoTro: "Với thẻ đang phân vân, hỏi: việc này có chạm điện không?",
      moRong: "Nhóm thêm một việc em được làm khi thầy đã nói.",
      dang: "phan-loai",
      tuongTac: {
        de: "Xếp thẻ vào khay. Chưa được thầy nói thì chưa tự làm.",
        nhom: [
          { id: "em", ten: "Em được làm" },
          { id: "thay", ten: "Việc nhờ thầy" }
        ],
        the: [
          { id: "1", text: "Ngồi thẳng trên ghế máy.", nhom: "em" },
          { id: "2", text: "Nhìn theo chỗ thầy đang chỉ.", nhom: "em" },
          { id: "3", text: "Đặt hai tay xuống khi nghe dừng.", nhom: "em" },
          { id: "4", text: "Tự bấm nút nguồn cho máy chạy.", nhom: "thay" },
          { id: "5", text: "Tự cắm dây vào ổ điện.", nhom: "thay" },
          { id: "6", text: "Tự rút phích khi chưa được bảo.", nhom: "thay" }
        ]
      },
      phieu: {
        huongDan: "Khoanh khay đúng.",
        cau: [
          {
            hoi: "Tự cắm dây vào ổ điện. Xếp vào đâu?",
            y: ["Em được làm", "Việc nhờ thầy", "Làm lúc không ai thấy"],
            dung: 1
          }
        ]
      },
      dapAnThay: "Ngồi thẳng trên ghế máy. — Em được làm\nNhìn theo chỗ thầy đang chỉ. — Em được làm\nĐặt hai tay xuống khi nghe dừng. — Em được làm\nTự bấm nút nguồn cho máy chạy. — Việc nhờ thầy\nTự cắm dây vào ổ điện. — Việc nhờ thầy\nTự rút phích khi chưa được bảo. — Việc nhờ thầy\nViệc nhờ thầy"
    },
    {
      ma: "L3-T05-05",
      ten: "Hình máy hiện dần",
      lop: 3, tuan: 5, chuDe: C1, bai: B3,
      giaiDoan: "kham-pha", phut: 6, hinhThuc: "ca-lop", loaiTiet: "LT", may: false,
      hinh: "l3-hien-may",
      mucTieu: "Em nhìn bộ phận hiện dần và nói được phải hỏi thầy trước khi bấm.",
      nangLuc: ["4.1.CB1a", "3.C1.2.a"],
      chuanBi: "Máy chiếu. Một máy trong lớp để so với hình, không để em bấm.",
      buocThay: [
        "Hiện dần: bàn, bàn phím, loa, rồi nút nguồn.",
        "Dừng ở nút nguồn. Hỏi em được bấm ngay không.",
        "Chốt. Nhìn bộ phận xong thì hỏi thầy trước khi bấm."
      ],
      buocTro: [
        "Nói tên phần vừa hiện.",
        "Bàn với bạn: phần này em làm hay thầy làm.",
        "Chọn khi đã thấy nút nguồn."
      ],
      cauHoi: [
        "Phần nào khiến em phải dừng lại để hỏi?",
        "Vì sao không cắm dây cho nhanh?"
      ],
      sanPham: "Cả lớp chọn việc hỏi thầy trước khi bấm.",
      hoTro: "Khi hiện nút đỏ, nhắc: nút này thầy bấm.",
      moRong: "Em chỉ một bộ phận trên máy thật và nói việc của nó.",
      dang: "doan-hinh",
      tuongTac: {
        hinh: "l3-hien-may",
        de: "Bộ phận hiện dần. Em được nhắc việc gì?",
        buoc: 4,
        luaChon: [
          { id: "a", text: "Nhìn bộ phận rồi hỏi thầy trước khi bấm." },
          { id: "b", text: "Tự cắm dây cho xong cho nhanh." },
          { id: "c", text: "Ngồi im và không nhìn máy." }
        ],
        dung: "a"
      },
      phieu: {
        huongDan: "Khoanh việc hình đang nhắc.",
        cau: [
          {
            hoi: "Hình đang nhắc em việc gì?",
            y: ["Nhìn bộ phận rồi hỏi thầy trước khi bấm.", "Tự cắm dây cho xong cho nhanh.", "Ngồi im và không nhìn máy."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Nhìn bộ phận rồi hỏi thầy trước khi bấm."
    },
    {
      ma: "L3-T05-06",
      ten: "Trình tự khi dùng máy",
      lop: 3, tuan: 5, chuDe: C1, bai: B3,
      giaiDoan: "kham-pha", phut: 6, hinhThuc: "ca-lop", loaiTiet: "LT", may: false,
      hinh: "l3-thu-tu-may",
      mucTieu: "Em xếp được thứ tự ngồi vào chỗ, nghe thầy, làm đúng việc, rồi dừng tay.",
      nangLuc: ["3.C1.2.a"],
      chuanBi: "Máy chiếu. Bốn thẻ việc dán cạnh máy.",
      buocThay: [
        "Đưa bốn thẻ đang xáo.",
        "Cả lớp xếp lại và đọc một mạch.",
        "Chốt. Dừng tay là việc cuối, không phải việc đầu."
      ],
      buocTro: [
        "Tìm việc làm trước khi chạm máy.",
        "Xếp bốn thẻ.",
        "Đọc to cả chuỗi."
      ],
      cauHoi: [
        "Em có được gõ trước khi nghe thầy nói việc không?",
        "Khi thầy bảo dừng, thẻ nào đang diễn ra?"
      ],
      sanPham: "Bốn việc đúng thứ tự.",
      hoTro: "Làm động tác ngồi, nghe, gõ, đặt tay. Em gắn thẻ theo động tác.",
      moRong: "Em thêm thẻ nhờ thầy nếu máy chưa mở.",
      dang: "sap-thu-tu",
      tuongTac: {
        de: "Sắp lại việc khi cả lớp dùng máy.",
        muc: [
          { id: "1", text: "Ngồi vào ghế và nhìn máy." },
          { id: "2", text: "Nghe thầy nói việc hôm nay." },
          { id: "3", text: "Làm đúng việc thầy vừa giao." },
          { id: "4", text: "Dừng tay khi thầy bảo dừng." }
        ]
      },
      phieu: {
        huongDan: "Khoanh việc làm đầu tiên.",
        cau: [
          {
            hoi: "Việc nào đứng trước khi thầy giao bài?",
            y: ["Ngồi vào ghế và nhìn máy.", "Làm đúng việc thầy vừa giao.", "Dừng tay khi thầy bảo dừng."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Ngồi vào ghế và nhìn máy.\nNghe thầy nói việc hôm nay.\nLàm đúng việc thầy vừa giao.\nDừng tay khi thầy bảo dừng."
    },
    {
      ma: "L3-T05-07",
      ten: "Chỗ làm vội với máy",
      lop: 3, tuan: 5, chuDe: C1, bai: B3,
      giaiDoan: "luyen-tap", phut: 6, hinhThuc: "cap", loaiTiet: "LT", may: false,
      hinh: "l3-cham-sai",
      mucTieu: "Em gạch được chỗ tự bấm nút hoặc tự vặn loa khi thầy chưa nói.",
      nangLuc: ["4.1.CB1a", "3.C1.2.a"],
      chuanBi: "Máy chiếu. Máy trong lớp để chỉ, không để em thử.",
      buocThay: [
        "Đọc bốn mảnh. Hai mảnh là làm vội.",
        "Cặp gạch trên bảng con.",
        "Chốt. Chưa rõ thì giơ tay. Gõ khi thầy đã chỉ bàn phím."
      ],
      buocTro: [
        "Đọc từng mảnh.",
        "Gạch mảnh tự ý bấm hoặc vặn.",
        "Giữ mảnh có hỏi thầy hoặc chờ thầy chỉ."
      ],
      cauHoi: [
        "Loa chưa kêu, vì sao chưa vặn thêm?",
        "Mảnh nào em suýt cho là đúng vì thấy nút?"
      ],
      sanPham: "Hai mảnh sai được gạch.",
      hoTro: "Đọc giúp mảnh. Em chỉ cần giơ thẻ sai hoặc đúng.",
      moRong: "Cặp viết một mảnh sai mới về dây điện.",
      dang: "tim-loi",
      tuongTac: {
        de: "Gạch chỗ làm vội. Giữ chỗ chờ thầy.",
        manh: [
          { id: "a", text: "Em thấy nút nên em bấm trước.", sai: true },
          { id: "b", text: "Loa chưa kêu thì em vặn thêm.", sai: true },
          { id: "c", text: "Em chưa rõ thì giơ tay hỏi.", sai: false },
          { id: "d", text: "Em gõ khi thầy đã chỉ bàn phím.", sai: false }
        ]
      },
      phieu: {
        huongDan: "Khoanh chỗ làm vội.",
        cau: [
          {
            hoi: "Mảnh nào là tự bấm khi chưa được nói?",
            y: ["Em thấy nút nên em bấm trước.", "Em chưa rõ thì giơ tay hỏi.", "Em gõ khi thầy đã chỉ bàn phím."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Em thấy nút nên em bấm trước.\nLoa chưa kêu thì em vặn thêm."
    },
    {
      ma: "L3-T05-08",
      ten: "Tổ thi việc với máy",
      lop: 3, tuan: 5, chuDe: C1, bai: B3,
      giaiDoan: "luyen-tap", phut: 8, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-thi-may",
      mucTieu: "Tổ chọn được việc dừng tay khi thầy nói dừng và việc báo thầy khi loa chưa có tiếng.",
      nangLuc: ["3.C1.2.a"],
      chuanBi: "Máy chiếu. Mỗi tổ một bảng con.",
      buocThay: [
        "Tổ bàn rồi cử một bạn.",
        "Câu 1 là lúc thầy nói dừng. Câu 2 là lúc loa im.",
        "Đọc câu được điểm. Nhắc không gõ mạnh và không rút dây."
      ],
      buocTro: [
        "Nghe hết câu thầy trên màn hình.",
        "Cả tổ thống nhất rồi bạn cử mới bấm.",
        "Không chọn việc tự rút dây."
      ],
      cauHoi: [
        "Khi thầy nói dừng, tổ nào còn muốn gõ tiếp?",
        "Loa im thì việc an toàn là việc nào?"
      ],
      sanPham: "Điểm ba tổ sau hai câu.",
      hoTro: "Thầy làm động tác đặt tay. Tổ chỉ cần gọi tên động tác đó.",
      moRong: "Tổ đặt một câu mới: máy chưa mở thì tổ làm gì.",
      dang: "thu-thach-to",
      tuongTac: {
        de: "Mỗi tổ cử một bạn. Nghe việc rồi mới bấm.",
        to: ["Tổ 1", "Tổ 2", "Tổ 3"],
        cau: [
          {
            hoi: "Thầy nói đặt tay xuống. Tổ làm gì?",
            luaChon: [
              { id: "a", text: "Đặt tay xuống và nhìn thầy." },
              { id: "b", text: "Gõ tiếp cho kịp dòng." },
              { id: "c", text: "Bấm nút nguồn thêm một lần." }
            ],
            dung: "a"
          },
          {
            hoi: "Loa chưa có tiếng. Tổ làm gì?",
            luaChon: [
              { id: "a", text: "Giơ tay báo thầy nghe loa." },
              { id: "b", text: "Gõ mạnh để loa phát tiếng." },
              { id: "c", text: "Rút dây rồi tự cắm lại." }
            ],
            dung: "a"
          }
        ]
      },
      phieu: {
        huongDan: "Khoanh việc tổ làm khi thầy nói dừng.",
        cau: [
          {
            hoi: "Thầy nói đặt tay xuống. Tổ làm gì?",
            y: ["Đặt tay xuống và nhìn thầy.", "Gõ tiếp cho kịp dòng.", "Bấm nút nguồn thêm một lần."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Đặt tay xuống và nhìn thầy.\nGiơ tay báo thầy nghe loa."
    },
    {
      ma: "L3-T05-09",
      ten: "Gõ tên tổ trên máy",
      lop: 3, tuan: 5, chuDe: C1, bai: B3,
      giaiDoan: "luyen-tap", phut: 8, hinhThuc: "cap", loaiTiet: "LT", may: true,
      hinh: "l3-go-ten",
      mucTieu: "Em gõ được tên tổ của mình sau khi thầy mở chỗ gõ và đọc lại cho bạn cùng cặp.",
      nangLuc: ["4.1.CB1a", "3.C1.2.a"],
      chuanBi: "Một máy đã mở sẵn chỗ gõ. Thầy đứng cạnh. Mỗi cặp một lượt ngắn.",
      buocThay: [
        "Đưa thẻ việc. Thầy đã mở chỗ gõ, em không bấm nguồn.",
        "Cặp làm ba bước: đọc thẻ, gõ tên tổ, đọc cho nhau.",
        "Nghe hai cặp. Sửa nếu gõ tên bạn hoặc gõ chuyện dài."
      ],
      buocTro: [
        "Đọc thẻ trước khi chạm phím.",
        "Gõ tên tổ, không gõ tên bạn.",
        "Đọc to câu vừa gõ."
      ],
      cauHoi: [
        "Vì sao không tắt máy rồi mới đọc thẻ?",
        "Câu vừa gõ có đúng tên tổ không?"
      ],
      sanPham: "Dòng tên tổ trên máy.",
      hoTro: "Thầy chỉ chỗ gõ. Em đánh vần tên tổ trước khi gõ.",
      moRong: "Cặp gõ thêm một chữ: số bạn trong tổ.",
      dang: "thuc-hanh",
      tuongTac: {
        de: "Lên máy cùng thầy. Chỉ gõ tên tổ.",
        the: "Việc hôm nay: gõ tên tổ.\nThầy đã mở chỗ gõ.",
        buoc: [
          {
            ten: "Đọc thẻ",
            huongDan: "Đọc việc. Chưa gõ.",
            hoi: "Em bắt đầu thế nào?",
            luaChon: [
              { id: "a", text: "Đọc thẻ xong mới đặt tay lên phím." },
              { id: "b", text: "Gõ trước khi nhìn thẻ." },
              { id: "c", text: "Tắt máy rồi mới đọc thẻ." }
            ],
            dung: "a"
          },
          {
            ten: "Gõ",
            huongDan: "Gõ ngắn. Đúng tên tổ của em.",
            hoi: "Em gõ dòng nào?",
            luaChon: [
              { id: "a", text: "Gõ đúng tên tổ của mình." },
              { id: "b", text: "Gõ một đoạn chuyện dài." },
              { id: "c", text: "Bấm nút nguồn giữa lúc gõ." }
            ],
            dung: "a"
          },
          {
            ten: "Đọc lại",
            huongDan: "Bạn cùng cặp nghe dòng vừa gõ.",
            hoi: "Gõ xong, em làm gì?",
            luaChon: [
              { id: "a", text: "Đọc to dòng vừa gõ cho bạn cặp." },
              { id: "b", text: "Xóa hết rồi ngồi im luôn." },
              { id: "c", text: "Nhờ bạn gõ hộ tên tổ khác." }
            ],
            dung: "a"
          }
        ]
      },
      phieu: {
        huongDan: "Viết dòng em sẽ gõ. Chỉ ghi tên tổ.",
        cau: [
          {
            hoi: "Viết tên tổ em sẽ gõ.",
            mo: true,
            cham: "Tính khi em ghi đúng tên tổ của mình, không ghi tên bạn."
          }
        ]
      },
      dapAnThay: "Đọc thẻ xong mới đặt tay lên phím.\nGõ đúng tên tổ của mình.\nĐọc to dòng vừa gõ cho bạn cặp.\nCâu mở. Tính khi em ghi đúng tên tổ của mình, không ghi tên bạn."
    },
    {
      ma: "L3-T05-10",
      ten: "Kể một bộ phận em biết",
      lop: 3, tuan: 5, chuDe: C1, bai: B3,
      giaiDoan: "van-dung", phut: 8, hinhThuc: "ca-nhan", loaiTiet: "LT", may: false,
      hinh: "l3-ke-may",
      mucTieu: "Em kể được một bộ phận của máy, việc em được làm và việc em phải hỏi thầy.",
      nangLuc: ["4.1.CB1a"],
      chuanBi: "Máy chiếu. Máy trong lớp để em chỉ, không bật thêm.",
      buocThay: [
        "Kể mẫu ba ô: ghế, dây, hộp máy.",
        "Em ghép chuyện của mình và kể cho bạn cùng bàn.",
        "Vài em kể to. Nghe có câu hỏi thầy chưa."
      ],
      buocTro: [
        "Chọn bộ phận em thật sự thấy trong lớp.",
        "Nói việc em được làm với bộ phận đó.",
        "Nói một việc em sẽ hỏi thầy."
      ],
      cauHoi: [
        "Bộ phận em kể nằm ở chỗ nào trong lớp?",
        "Việc nào em còn phải hỏi thầy?"
      ],
      sanPham: "Một chuyện ba ô về bộ phận máy.",
      hoTro: "Nếu em chưa chọn được, chỉ ghế máy và nói em được ngồi.",
      moRong: "Em chỉ bộ phận đó trên máy thật cho bạn xem.",
      dang: "ve-ke",
      tuongTac: {
        mo: true,
        de: "Ghép ba ô rồi kể một bộ phận máy em thấy trong lớp.",
        xong: "Đủ 3 ô. Em kể to chuyện bộ phận máy của mình.",
        tranh: [
          { id: "ghe", ten: "Ghế máy" },
          { id: "day", ten: "Dây cắm" },
          { id: "hop", ten: "Hộp máy" }
        ],
        cau: [
          { id: "ngoi", text: "Em ngồi ghế và chờ thầy nói." },
          { id: "cam", text: "Em không tự cắm dây điện." },
          { id: "hoi", text: "Em chỉ hộp máy và hỏi tên bộ phận." }
        ],
        mauChuyen: [
          { tranh: "ghe", cau: "ngoi" },
          { tranh: "day", cau: "cam" },
          { tranh: "hop", cau: "hoi" }
        ]
      },
      phieu: {
        huongDan: "Viết chuyện một bộ phận máy em thấy trong lớp.",
        cau: [
          {
            hoi: "Kể một bộ phận, một việc em được làm và một việc em hỏi thầy.",
            mo: true,
            cham: "Tính khi em nêu tên bộ phận, việc em được làm và việc em hỏi thầy."
          }
        ]
      },
      dapAnThay: "Câu mở. Tính khi em nêu tên bộ phận, việc em được làm và việc em hỏi thầy."
    }
  );
})();
