(function () {
  "use strict";
  window.HDDH_DU_LIEU = window.HDDH_DU_LIEU || [];
  var C1 = "Chủ đề 1. Máy tính và em";
  var B1 = "Bài 1. Thông tin và quyết định (tiết 1/2)";
  var B1b = "Bài 1. Thông tin và quyết định (tiết 2/2)";
  var B2 = "Bài 2. Xử lí thông tin (tiết 1/2)";

  window.HDDH_DU_LIEU.push(
    {
      ma: "L3-T01-03",
      ten: "Nghe tin rồi mới chọn",
      lop: 3, tuan: 1, chuDe: C1, bai: B1,
      giaiDoan: "khoi-dong", phut: 5, hinhThuc: "ca-lop", loaiTiet: "LT", may: false,
      hinh: "l3-nghe-bang",
      mucTieu: "Em xếp được việc đọc bảng tin đứng trước việc chọn đồ mang đi.",
      nangLuc: ["1.3.CB1a", "3.A1.1.a"],
      chuanBi: "Máy chiếu. Bảng tin vẽ trên hình.",
      buocThay: [
        "Chỉ bảng trên hình: tiết sau cả lớp học ở sân.",
        "Cả lớp đưa bốn việc về đúng thứ tự rồi đọc một mạch.",
        "Chốt. Nhắc đọc tin xong mới chọn đồ mang đi."
      ],
      buocTro: [
        "Đọc bốn việc đang bị xáo.",
        "Bàn việc nào phải xảy ra trước.",
        "Bấm Lên hoặc Xuống cho đến khi kể được một mạch."
      ],
      cauHoi: [
        "Em có chọn được giày khi chưa đọc bảng không?",
        "Ở nhà, em từng đọc tin nào rồi mới chọn đồ mang đi?"
      ],
      sanPham: "Bốn việc đúng thứ tự trên màn hình.",
      hoTro: "Hỏi: em biết tiết sau ở sân nhờ dòng nào?",
      moRong: "Em thêm một đồ nữa cần mang khi học ở sân và nói tin nào bảo mang đồ đó.",
      dang: "sap-thu-tu",
      tuongTac: {
        de: "Bảng lớp ghi tiết sau học ở sân. Hãy xếp lại việc em làm.",
        muc: [
          { id: "1", text: "Nhìn thấy bảng tin trước cửa lớp." },
          { id: "2", text: "Đọc dòng tiết sau học ở sân." },
          { id: "3", text: "Chọn mang giày và bình nước." },
          { id: "4", text: "Mang đồ ra cửa lớp." }
        ]
      },
      phieu: {
        huongDan: "Đánh số, việc làm trước ghi số 1.",
        cau: [
          { hoi: "Nhìn thấy bảng tin trước cửa lớp.", y: ["1", "2", "3", "4"], dung: 0 },
          { hoi: "Đọc dòng tiết sau học ở sân.", y: ["1", "2", "3", "4"], dung: 1 },
          { hoi: "Chọn mang giày và bình nước.", y: ["1", "2", "3", "4"], dung: 2 },
          { hoi: "Mang đồ ra cửa lớp.", y: ["1", "2", "3", "4"], dung: 3 }
        ]
      },
      dapAnThay: "Nhìn thấy bảng tin trước cửa lớp. là 1\nĐọc dòng tiết sau học ở sân. là 2\nChọn mang giày và bình nước. là 3\nMang đồ ra cửa lớp. là 4"
    },
    {
      ma: "L3-T01-04",
      ten: "Tin nào đi với việc nào",
      lop: 3, tuan: 1, chuDe: C1, bai: B1,
      giaiDoan: "kham-pha", phut: 8, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-ghep-the",
      mucTieu: "Em ghép được mỗi tin với việc làm mà tin ấy dẫn tới.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu. Mỗi nhóm một bộ thẻ giấy giống sáu ô trên màn hình.",
      buocThay: [
        "Phát thẻ. Nhóm xếp trên bàn: mỗi tin kề một việc.",
        "Một nhóm làm lại trên màn chiếu để cả lớp đối chiếu.",
        "Chốt. Hỏi vì sao tin chuông không đi với việc viết phiếu."
      ],
      buocTro: [
        "Đọc thẻ tin trước, thẻ việc sau.",
        "Xếp cặp trên bàn rồi mới bấm trên màn hình.",
        "Đổi lại nếu hai bạn trong nhóm chưa cùng ý."
      ],
      cauHoi: [
        "Tin nào bắt cả lớp xếp hàng?",
        "Việc viết tên đứng sau tin nào?"
      ],
      sanPham: "Ba cặp thẻ đúng trên bàn và trên màn hình.",
      hoTro: "Với cặp còn phân vân, che thẻ việc và hỏi: tin này báo việc gì sắp làm?",
      moRong: "Nhóm viết thêm một tin ở lớp và một việc đi cùng tin đó.",
      dang: "ghep-cap",
      tuongTac: {
        de: "Xếp trên bàn, rồi ghép trên màn hình: tin nào dẫn tới việc nào?",
        cotTrai: [
          { id: "t1", text: "Chuông hết tiết vừa kêu." },
          { id: "t2", text: "Nền sân còn ướt." },
          { id: "t3", text: "Cô vừa phát phiếu bài." }
        ],
        cotPhai: [
          { id: "v1", text: "Cả lớp xếp hàng ra về." },
          { id: "v2", text: "Ngồi ghế, chưa ngồi nền." },
          { id: "v3", text: "Viết tên ở đầu tờ." }
        ],
        cap: [["t1", "v1"], ["t2", "v2"], ["t3", "v3"]]
      },
      phieu: {
        huongDan: "Nối mỗi tin với một việc.",
        cau: [
          {
            hoi: "Chuông hết tiết vừa kêu. Việc nào đi cùng?",
            y: ["Cả lớp xếp hàng ra về.", "Ngồi ghế, chưa ngồi nền.", "Viết tên ở đầu tờ."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Chuông hết tiết vừa kêu. — Cả lớp xếp hàng ra về.\nNền sân còn ướt. — Ngồi ghế, chưa ngồi nền.\nCô vừa phát phiếu bài. — Viết tên ở đầu tờ.\nCả lớp xếp hàng ra về."
    },
    {
      ma: "L3-T01-05",
      ten: "Câu nào chưa phải tin",
      lop: 3, tuan: 1, chuDe: C1, bai: B1,
      giaiDoan: "kham-pha", phut: 7, hinhThuc: "cap", loaiTiet: "LT", may: false,
      hinh: "l3-to-bao",
      mucTieu: "Em chỉ ra được câu đoán hoặc câu thích, chưa phải tin đã có.",
      nangLuc: ["3.A1.1.a"],
      chuanBi: "Máy chiếu. Tờ thông báo vẽ trên hình.",
      buocThay: [
        "Đọc tờ trên cửa lớp cùng cả lớp.",
        "Cặp bàn câu nào chỉ là đoán hoặc là thích, rồi bấm câu đó.",
        "Chốt. Nhắc tin là việc đã được báo, không phải điều em tưởng."
      ],
      buocTro: [
        "Đọc từng câu một.",
        "Hỏi bạn: câu này đã xảy ra, hay chỉ là mình nghĩ?",
        "Bấm câu chưa phải tin. Câu đúng thì để yên."
      ],
      cauHoi: [
        "Vì sao câu em đoán không dùng để quyết định?",
        "Trên tờ thật ở lớp, em thấy câu nào là tin?"
      ],
      sanPham: "Hai câu chưa phải tin được bấm trên màn hình.",
      hoTro: "Đọc lại chữ em đoán và chữ mình thích. Hỏi: ai đã báo việc đó?",
      moRong: "Cặp đổi câu đoán thành một tin rõ, ví dụ cô đã nói được nghỉ.",
      dang: "tim-loi",
      tuongTac: {
        de: "Tờ dán cửa lớp có câu chưa phải tin. Hãy bấm những câu đó.",
        manh: [
          { id: "1", text: "Hôm nay là thứ Hai.", sai: false },
          { id: "2", text: "Tiết ba học ở phòng Tin.", sai: false },
          { id: "3", text: "Em đoán chắc được nghỉ.", sai: true },
          { id: "4", text: "Cô chủ nhiệm đã ký tên.", sai: false },
          { id: "5", text: "Mình thích thì khỏi xếp hàng.", sai: true }
        ]
      },
      phieu: {
        huongDan: "Khoanh câu chưa phải tin.",
        cau: [
          {
            hoi: "Câu nào chưa phải tin?",
            y: ["Tiết ba học ở phòng Tin.", "Em đoán chắc được nghỉ.", "Cô chủ nhiệm đã ký tên."],
            dung: 1
          }
        ]
      },
      dapAnThay: "Em đoán chắc được nghỉ.\nMình thích thì khỏi xếp hàng.\nEm đoán chắc được nghỉ."
    },
    {
      ma: "L3-T01-06",
      ten: "Đóng vai ở cổng trường",
      lop: 3, tuan: 1, chuDe: C1, bai: B1,
      giaiDoan: "luyen-tap", phut: 8, hinhThuc: "cap", loaiTiet: "LT", may: false,
      hinh: "l3-cong",
      mucTieu: "Em đóng vai nhắc bạn dùng dòng trên bảng trước khi gửi xe.",
      nangLuc: ["1.3.CB1a", "3.A1.1.a"],
      chuanBi: "Máy chiếu. Hai bạn ra trước lớp, một bạn cầm bảng giấy.",
      buocThay: [
        "Hai bạn đóng vai ở cổng. Một bạn muốn gửi xe chỗ ướt.",
        "Cả lớp chọn lời trên màn hình, cặp diễn lại lời đó.",
        "Nếu chọn lệch, cho diễn nhánh đó rồi quay lại câu đang làm."
      ],
      buocTro: [
        "Nghe bạn nói muốn gửi xe.",
        "Chỉ vào dòng trên bảng rồi nói việc cả hai sẽ làm.",
        "Diễn lại cho đến khi cả hai gửi xe chỗ khô."
      ],
      cauHoi: [
        "Dòng trên bảng giúp hai bạn việc gì?",
        "Nếu không có bảng, em sẽ hỏi ai?"
      ],
      sanPham: "Cặp diễn được cách đọc bảng rồi gửi xe chỗ khô.",
      hoTro: "Đưa bảng giấy sát bạn đang vội. Hỏi: dòng này nói chỗ nào được gửi?",
      moRong: "Cặp thêm một dòng nữa cho bảng cổng, vẫn là tin để gửi xe.",
      dang: "tinh-huong",
      tuongTac: {
        boiCanh: "Hai bạn đứng ở cổng. Bảng ghi nhà xe đóng khi mưa. Một bạn vẫn muốn gửi xe chỗ ướt.",
        buoc: [
          {
            id: "b1",
            hoi: "Bạn hỏi em làm gì với chiếc xe?",
            luaChon: [
              { id: "a", text: "Đọc bảng rồi gửi vào chỗ khô.", dung: true, di: "b2" },
              { id: "b", text: "Chạy vào vì bảng chỉ để treo.", dung: false, di: "sai-treo" },
              { id: "c", text: "Không nhìn bảng vì em thuộc cổng.", dung: false, di: "sai-thuoc" }
            ]
          },
          {
            id: "b2",
            hoi: "Bạn vẫn kéo xe vào chỗ ướt. Em nói gì?",
            luaChon: [
              { id: "a", text: "Đọc lại dòng và đi cùng bạn.", dung: true, di: "xong" },
              { id: "b", text: "Im để bạn tự tìm chỗ.", dung: false, di: "sai-im" },
              { id: "c", text: "Giữ xe mà không giải thích.", dung: false, di: "sai-giu" }
            ]
          }
        ],
        ket: {
          xong: { dung: true, text: "Hai bạn đọc bảng rồi gửi xe vào chỗ khô." },
          "sai-treo": { dung: false, text: "Bảng không phải đồ treo cho đẹp. Hãy đọc dòng chữ." },
          "sai-thuoc": { dung: false, text: "Thuộc đường chưa thay dòng mới trên bảng. Hãy đọc." },
          "sai-im": { dung: false, text: "Im thì bạn không biết tin. Hãy đọc dòng cho bạn." },
          "sai-giu": { dung: false, text: "Giữ xe mà không nói thì bạn chưa hiểu. Hãy đọc dòng." }
        }
      },
      phieu: {
        huongDan: "Khoanh việc em làm khi đóng vai.",
        cau: [
          {
            hoi: "Bảng ghi nhà xe đóng khi mưa. Em làm gì?",
            y: ["Đọc bảng rồi gửi vào chỗ khô.", "Chạy vào vì bảng chỉ để treo.", "Không nhìn bảng vì em thuộc cổng."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Đọc bảng rồi gửi vào chỗ khô.\nĐọc lại dòng và đi cùng bạn."
    },
    {
      ma: "L3-T01-07",
      ten: "Điền tin còn thiếu",
      lop: 3, tuan: 1, chuDe: C1, bai: B1,
      giaiDoan: "luyen-tap", phut: 6, hinhThuc: "ca-nhan", loaiTiet: "LT", may: false,
      hinh: "l3-binh",
      mucTieu: "Em điền được tin đã có, việc em chọn và lời gọi đúng tên tin.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu. Phiếu sau khi cả lớp đã điền trên màn hình.",
      buocThay: [
        "Kể: bình nước trên bàn đã cạn trước giờ ra chơi.",
        "Em bấm một cụm rồi bấm chỗ trống còn thiếu.",
        "Chốt. Nhắc màu cặp không phải tin của việc lấy nước."
      ],
      buocTro: [
        "Đọc cả câu, thấy chỗ còn trống.",
        "Chọn cụm nói việc đã có trước, việc em làm sau.",
        "Đọc lại câu đã điền trước khi thầy chốt."
      ],
      cauHoi: [
        "Cụm nào là tin, cụm nào là việc em chọn?",
        "Vì sao màu cặp không điền vào câu này?"
      ],
      sanPham: "Câu điền đủ ba chỗ trên màn hình.",
      hoTro: "Chỉ bình trên hình. Hỏi: em thấy gì trước khi đi lấy nước?",
      moRong: "Em đổi bình nước thành một đồ khác trong cặp và nói tin mới.",
      dang: "dien-cho-trong",
      tuongTac: {
        de: "Bình nước trên bàn đã cạn. Hãy điền cho đủ câu.",
        mau: "Em thấy {{1}} nên em {{2}}. Đây là {{3}}.",
        cho: [
          { id: "1", dung: "bình đã cạn" },
          { id: "2", dung: "đi lấy nước" },
          { id: "3", dung: "một tin có rồi" }
        ],
        nganHang: ["bình đã cạn", "đi lấy nước", "một tin có rồi", "màu cặp đẹp"]
      },
      phieu: {
        huongDan: "Điền một cụm vào mỗi chỗ. Có một cụm không dùng.",
        cau: [
          {
            hoi: "Việc em chọn sau khi thấy bình cạn là gì?",
            y: ["đi lấy nước", "màu cặp đẹp", "một tin có rồi"],
            dung: 0
          }
        ]
      },
      dapAnThay: "bình đã cạn\nđi lấy nước\nmột tin có rồi\nđi lấy nước"
    },
    {
      ma: "L3-T01-08",
      ten: "Tổ thi chọn tin",
      lop: 3, tuan: 1, chuDe: C1, bai: B1,
      giaiDoan: "luyen-tap", phut: 8, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-to-thi",
      mucTieu: "Em cùng tổ chọn được việc làm đúng với tin vừa nghe.",
      nangLuc: ["3.A1.1.a"],
      chuanBi: "Máy chiếu. Ba tổ đứng tại chỗ, mỗi tổ một bạn lên trả lời.",
      buocThay: [
        "Gọi lần lượt từng tổ. Tổ bàn mười giây rồi một bạn bấm.",
        "Câu đúng được một điểm trên màn hình.",
        "Hết câu, đọc lại tin nào tổ đã bỏ qua."
      ],
      buocTro: [
        "Nghe câu trên màn hình.",
        "Tổ thì thầm một ý, không la to đáp án.",
        "Bạn được cử bấm đúng ý tổ đã chọn."
      ],
      cauHoi: [
        "Tổ mình mất điểm ở tin nào?",
        "Lần sau tổ sẽ hỏi lại điều gì trước khi bấm?"
      ],
      sanPham: "Bảng điểm ba tổ sau hai câu.",
      hoTro: "Đọc lại biển hoặc lời bạn nói. Hỏi: việc này đã được báo chưa?",
      moRong: "Tổ đặt một câu thi mới, vẫn là chọn việc từ một tin ở lớp.",
      dang: "thu-thach-to",
      tuongTac: {
        de: "Mỗi tổ cử một bạn. Bàn rồi mới bấm.",
        to: ["Tổ 1", "Tổ 2", "Tổ 3"],
        cau: [
          {
            hoi: "Thư viện gắn biển Hết chỗ. Tổ làm gì?",
            luaChon: [
              { id: "a", text: "Đứng chờ ngoài cửa thư viện." },
              { id: "b", text: "Chạy vào ngồi lên bàn đọc." },
              { id: "c", text: "Bỏ về vì chữ trên cửa không tính." }
            ],
            dung: "a"
          },
          {
            hoi: "Bạn nói quên vở ở nhà. Việc nào làm trước?",
            luaChon: [
              { id: "a", text: "Nghe rõ bạn quên vở." },
              { id: "b", text: "Giở bài trong vở của bạn." },
              { id: "c", text: "Lấy vở tổ khác khi chưa hỏi." }
            ],
            dung: "a"
          }
        ]
      },
      phieu: {
        huongDan: "Khoanh ý tổ đã chọn. Viết điểm tổ vào góc phiếu.",
        cau: [
          {
            hoi: "Thư viện gắn biển Hết chỗ. Tổ làm gì?",
            y: ["Đứng chờ ngoài cửa thư viện.", "Chạy vào ngồi lên bàn đọc.", "Bỏ về vì chữ trên cửa không tính."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Đứng chờ ngoài cửa thư viện.\nNghe rõ bạn quên vở."
    },
    {
      ma: "L3-T01-09",
      ten: "Kể một lần em chọn",
      lop: 3, tuan: 1, chuDe: C1, bai: B1,
      giaiDoan: "van-dung", phut: 8, hinhThuc: "ca-nhan", loaiTiet: "LT", may: false,
      hinh: "l3-ke-chon",
      mucTieu: "Em kể được một lần mình nghe tin rồi mới chọn việc.",
      nangLuc: ["1.3.CB1a", "3.A1.1.a"],
      chuanBi: "Máy chiếu. Mỗi em một mảnh giấy kẻ ba ô.",
      buocThay: [
        "Em vẽ ba ô trên giấy. Màn hình có tranh và câu để ghép chuyện mẫu.",
        "Ghép đủ ba ô trên màn hình, rồi kể to chuyện của mình, không cần trùng mẫu.",
        "Mời hai em kể. Bạn nghe phải nhắc lại tin và việc đã chọn."
      ],
      buocTro: [
        "Chọn một tranh và một câu cho mỗi ô.",
        "Kể to: tin em nghe là gì, việc em chọn là gì.",
        "Nghe bạn kể và nói lại tin bạn đã dùng."
      ],
      cauHoi: [
        "Trong chuyện của em, tin nào đến trước?",
        "Bạn kể tin gì, rồi chọn việc gì?"
      ],
      sanPham: "Ba ô trên giấy và một chuyện em kể miệng.",
      hoTro: "Nếu em chưa kể được, chỉ ô giữa và hỏi: em thấy gì, rồi em làm gì?",
      moRong: "Em đổi một ô để chuyện xảy ra ở nhà, vẫn có tin rồi mới có việc.",
      dang: "ve-ke",
      tuongTac: {
        mo: true,
        de: "Ghép ba ô trên màn hình, rồi kể to chuyện của em. Chuyện khác mẫu vẫn được.",
        xong: "Đủ 3 ô. Em kể to chuyện của mình.",
        tranh: [
          { id: "bang", ten: "Bảng tin" },
          { id: "binh", ten: "Bình nước" },
          { id: "cong", ten: "Cổng lớp" }
        ],
        cau: [
          { id: "c1", text: "Em đọc dòng trên bảng." },
          { id: "c2", text: "Em thấy bình đã cạn." },
          { id: "c3", text: "Em rủ bạn xếp hàng." }
        ],
        mauChuyen: [
          { tranh: "bang", cau: "c1" },
          { tranh: "binh", cau: "c2" },
          { tranh: "cong", cau: "c3" }
        ]
      },
      phieu: {
        huongDan: "Vẽ ba ô. Mỗi ô ghi một tin và việc em chọn. Rồi kể.",
        cau: [
          { hoi: "Kể một lần em nghe tin rồi mới chọn việc.", mo: true, cham: "Tính khi em nêu được tin cụ thể và việc chọn ngay sau tin ấy." }
        ]
      },
      dapAnThay: "Câu mở. Tính khi em nêu được tin cụ thể và việc chọn ngay sau tin ấy."
    },
    {
      ma: "L3-T01-10",
      ten: "Hiện dần tờ báo mưa",
      lop: 3, tuan: 1, chuDe: C1, bai: B1,
      giaiDoan: "van-dung", phut: 6, hinhThuc: "ca-lop", loaiTiet: "LT", may: false,
      hinh: "l3-to-mua",
      mucTieu: "Em đoán được tờ giấy đang báo trời sắp mưa khi hình hiện thêm.",
      nangLuc: ["3.A1.1.a"],
      chuanBi: "Máy chiếu. Chưa nói đáp án trước khi hiện đủ phần.",
      buocThay: [
        "Hiện một phần. Cả lớp đoán, chưa chốt vội.",
        "Hiện thêm nếu lớp còn hai ý khác nhau.",
        "Chốt khi lớp nói được tờ giấy báo mưa, không phải bài toán hay kẹo."
      ],
      buocTro: [
        "Nhìn phần đang hiện.",
        "Nói tờ giấy đang báo việc gì.",
        "Xin hiện thêm nếu chưa thấy mây hoặc hạt mưa."
      ],
      cauHoi: [
        "Phần nào trên tờ giúp em chắc là tin về mưa?",
        "Em sẽ chọn mang gì khi đọc được tờ này?"
      ],
      sanPham: "Cả lớp chốt đúng ý tờ giấy báo mưa.",
      hoTro: "Che các ý trả lời, chỉ vào mây trên tờ. Hỏi: nét này thường báo gì?",
      moRong: "Em nói một tin khác cũng khiến mình mang áo mưa, không dùng lại tờ này.",
      dang: "doan-hinh",
      tuongTac: {
        hinh: "l3-to-mua",
        de: "Tờ giấy hiện dần. Tờ giấy đang báo việc gì?",
        buoc: 4,
        luaChon: [
          { id: "a", text: "Báo trời sắp mưa, nên mang áo." },
          { id: "b", text: "Báo cả lớp mang kẹo ra sân." },
          { id: "c", text: "Báo bài cộng hai chữ số." }
        ],
        dung: "a"
      },
      phieu: {
        huongDan: "Khoanh việc tờ giấy đang báo.",
        cau: [
          {
            hoi: "Tờ giấy hiện mây và hạt mưa. Tờ báo việc gì?",
            y: ["Báo trời sắp mưa, nên mang áo.", "Báo cả lớp mang kẹo ra sân.", "Báo bài cộng hai chữ số."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Báo trời sắp mưa, nên mang áo."
    },
    {
      ma: "L3-T02-02",
      ten: "Hai tin, một việc",
      lop: 3, tuan: 2, chuDe: C1, bai: B1b,
      giaiDoan: "khoi-dong", phut: 5, hinhThuc: "ca-lop", loaiTiet: "LT", may: false,
      hinh: "l3-hai-tin",
      mucTieu: "Em chọn được việc làm dùng cùng lúc hai tin, không bỏ một tin.",
      nangLuc: ["1.3.CB1a", "1.2CB1a"],
      chuanBi: "Máy chiếu. Hình có bảng và vũng nước.",
      buocThay: [
        "Đọc hai tin: tiết sau ra sân, và nền sân vừa tưới.",
        "Vài em chọn một ý và nói mình đã dùng mấy tin.",
        "Chốt. Nhắc ý đúng phải dùng cả hai tin."
      ],
      buocTro: [
        "Đếm có mấy tin trên hình.",
        "Chọn việc không bỏ tin nào.",
        "Nói vì sao ngồi xuống nền là bỏ mất tin ướt."
      ],
      cauHoi: [
        "Tin nào bị quên nếu cả lớp ngồi xuống nền?",
        "Em từng bỏ quên một tin khi quyết định chưa?"
      ],
      sanPham: "Cả lớp chốt việc ngồi ghế khi ra sân.",
      hoTro: "Đếm bằng ngón: một là ra sân, hai là nền ướt. Hỏi ý nào giữ cả hai.",
      moRong: "Em thêm tin thứ ba, ví dụ trời nắng, và nói việc có đổi không.",
      dang: "chon-dap-an",
      tuongTac: {
        de: "Bảng ghi tiết sau ra sân. Nền sân vừa tưới, còn ướt. Việc nào dùng đủ hai tin?",
        luaChon: [
          { id: "a", text: "Ra sân và ngồi lên ghế dài." },
          { id: "b", text: "Ra sân rồi ngồi xuống nền ướt." },
          { id: "c", text: "Ở lại phòng vì một tin là đủ." },
          { id: "d", text: "Mang ô vì chữ sân nghĩa là mưa." }
        ],
        dung: "a"
      },
      phieu: {
        huongDan: "Khoanh việc dùng đủ hai tin.",
        cau: [
          {
            hoi: "Có tin ra sân và tin nền còn ướt. Em chọn gì?",
            y: ["Ra sân và ngồi lên ghế dài.", "Ra sân rồi ngồi xuống nền ướt.", "Ở lại phòng vì một tin là đủ."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Ra sân và ngồi lên ghế dài."
    },
    {
      ma: "L3-T02-03",
      ten: "Ghép tin còn thiếu",
      lop: 3, tuan: 2, chuDe: C1, bai: B1b,
      giaiDoan: "khoi-dong", phut: 7, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-thieu",
      mucTieu: "Em chỉ được câu còn phải hỏi khi tin chưa đủ để chọn việc.",
      nangLuc: ["1.3.CB1a", "5.2CB1a"],
      chuanBi: "Máy chiếu. Mỗi nhóm bộ thẻ giấy: ba việc và ba câu hỏi.",
      buocThay: [
        "Nói: có việc em muốn làm nhưng tin chưa đủ.",
        "Nhóm xếp trên bàn mỗi việc với câu còn phải hỏi, rồi ghép trên màn hình.",
        "Chốt. Nhắc chưa hỏi thì chưa vội làm."
      ],
      buocTro: [
        "Đọc việc muốn làm.",
        "Tìm câu còn thiếu trước khi làm.",
        "Xếp thẻ trên bàn, sau đó bấm cặp trên màn hình."
      ],
      cauHoi: [
        "Vì sao chưa hỏi cô thì chưa nên nghỉ?",
        "Nhóm còn một việc nào ở lớp mà tin chưa đủ?"
      ],
      sanPham: "Ba cặp thẻ trên bàn khớp màn hình.",
      hoTro: "Che câu hỏi, đọc mỗi việc. Hỏi: em biết chắc chưa, hay còn phải hỏi?",
      moRong: "Nhóm đặt một việc nữa và viết câu còn phải hỏi.",
      dang: "ghep-cap",
      tuongTac: {
        de: "Việc bên trái chưa nên làm vội. Ghép câu còn phải hỏi.",
        cotTrai: [
          { id: "a", text: "Em muốn mang ô tới trường." },
          { id: "b", text: "Cả tổ muốn ra sân." },
          { id: "c", text: "Em muốn mượn vở bạn." }
        ],
        cotPhai: [
          { id: "p", text: "Trời có mưa không?" },
          { id: "q", text: "Cô đã cho ra sân chưa?" },
          { id: "r", text: "Bạn có mang vở không?" }
        ],
        cap: [["a", "p"], ["b", "q"], ["c", "r"]]
      },
      phieu: {
        huongDan: "Nối việc với câu còn phải hỏi.",
        cau: [
          {
            hoi: "Em muốn mang ô tới trường. Còn phải hỏi gì?",
            y: ["Trời có mưa không?", "Cô đã cho ra sân chưa?", "Bạn có mang vở không?"],
            dung: 0
          }
        ]
      },
      dapAnThay: "Em muốn mang ô tới trường. — Trời có mưa không?\nCả tổ muốn ra sân. — Cô đã cho ra sân chưa?\nEm muốn mượn vở bạn. — Bạn có mang vở không?\nTrời có mưa không?"
    },
    {
      ma: "L3-T02-04",
      ten: "Đủ tin hay còn thiếu",
      lop: 3, tuan: 2, chuDe: C1, bai: B1b,
      giaiDoan: "kham-pha", phut: 8, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-du-thieu",
      mucTieu: "Em tách được tin đã đủ để chọn việc và tin còn phải hỏi thêm.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu. Mỗi nhóm sáu thẻ giấy và hai rổ: Đủ, Còn thiếu.",
      buocThay: [
        "Đưa rổ. Nhóm bỏ thẻ vào rổ trên bàn trước.",
        "Một nhóm xếp lại trên màn hình.",
        "Chốt. Lấy một thẻ Còn thiếu và hỏi cả lớp còn thiếu điều gì."
      ],
      buocTro: [
        "Đọc thẻ.",
        "Bàn: tin này đã cho mình chọn việc, hay còn mơ?",
        "Bỏ thẻ vào rổ rồi sửa trước khi thầy chốt."
      ],
      cauHoi: [
        "Tin nào nghe xong là chọn được việc?",
        "Với tin còn thiếu, tổ sẽ hỏi ai?"
      ],
      sanPham: "Sáu thẻ đúng rổ trên bàn và trên màn hình.",
      hoTro: "Hỏi: nếu chỉ có câu này, em làm được ngay không?",
      moRong: "Nhóm viết thêm một tin đủ và một tin còn thiếu của buổi chào cờ.",
      dang: "phan-loai",
      tuongTac: {
        de: "Bỏ thẻ vào rổ trên bàn. Tin nào đã đủ, tin nào còn thiếu?",
        nhom: [
          { id: "du", ten: "Đủ để chọn" },
          { id: "thieu", ten: "Còn phải hỏi" }
        ],
        the: [
          { id: "1", text: "Bảng ghi chiều nay nghỉ học.", nhom: "du" },
          { id: "2", text: "Thầy bảo mở đúng bài hôm nay.", nhom: "du" },
          { id: "3", text: "Biển thư viện: Hết chỗ ngồi.", nhom: "du" },
          { id: "4", text: "Bạn chỉ nói có tin vui.", nhom: "thieu" },
          { id: "5", text: "Ngoài sân có tiếng ồn.", nhom: "thieu" },
          { id: "6", text: "Có người bảo hình như được nghỉ.", nhom: "thieu" }
        ]
      },
      phieu: {
        huongDan: "Đánh dấu mỗi câu vào một cột.",
        cau: [
          {
            hoi: "Câu nào đã đủ để chọn việc?",
            y: ["Bạn chỉ nói có tin vui.", "Bảng ghi chiều nay nghỉ học.", "Ngoài sân có tiếng ồn."],
            dung: 1
          }
        ]
      },
      dapAnThay: "Bảng ghi chiều nay nghỉ học. — Đủ để chọn\nThầy bảo mở đúng bài hôm nay. — Đủ để chọn\nBiển thư viện: Hết chỗ ngồi. — Đủ để chọn\nBạn chỉ nói có tin vui. — Còn phải hỏi\nNgoài sân có tiếng ồn. — Còn phải hỏi\nCó người bảo hình như được nghỉ. — Còn phải hỏi\nBảng ghi chiều nay nghỉ học."
    },
    {
      ma: "L3-T02-05",
      ten: "Bạn đã dùng nhầm tin",
      lop: 3, tuan: 2, chuDe: C1, bai: B1b,
      giaiDoan: "kham-pha", phut: 7, hinhThuc: "cap", loaiTiet: "LT", may: false,
      hinh: "l3-nham",
      mucTieu: "Em tìm được câu bạn đã lấy nhầm làm lý do chọn chỗ ngồi.",
      nangLuc: ["1.3.CB1a", "1.2CB1a"],
      chuanBi: "Máy chiếu. Hình cửa mưa và chiếc quạt.",
      buocThay: [
        "Kể: bạn chọn ngồi bên trái nhưng nói lý do không khớp tin.",
        "Cặp bấm câu bạn đã dùng nhầm.",
        "Chốt. Cả lớp nói lý do đúng phải là mưa tạt bên phải."
      ],
      buocTro: [
        "Đọc chuyện trên màn hình.",
        "Tìm câu không phải tin dùng để chọn chỗ.",
        "Bấm câu nhầm. Câu tả việc có thật thì để yên."
      ],
      cauHoi: [
        "Tin nào mới đáng để chọn bên trái?",
        "Em từng chọn vì một lý do không liên quan chưa?"
      ],
      sanPham: "Cặp bấm đúng câu lý do nhầm.",
      hoTro: "Chỉ cửa sổ trên hình. Hỏi: mưa tạt bên nào, quạt có cản mưa không?",
      moRong: "Cặp viết lại một câu lý do đúng cho việc ngồi bên trái.",
      dang: "tim-loi",
      tuongTac: {
        de: "Bạn kể vì sao ngồi bên trái. Hãy bấm câu bạn đã dùng nhầm.",
        manh: [
          { id: "1", text: "Cửa phải đang có mưa tạt.", sai: false },
          { id: "2", text: "Bạn chuyển sang ghế bên trái.", sai: false },
          { id: "3", text: "Bạn nói chọn trái vì quạt đẹp.", sai: true },
          { id: "4", text: "Bạn không nhìn ra cửa sổ.", sai: true }
        ]
      },
      phieu: {
        huongDan: "Khoanh câu bạn đã dùng nhầm.",
        cau: [
          {
            hoi: "Câu nào là lý do nhầm?",
            y: ["Cửa phải đang có mưa tạt.", "Bạn nói chọn trái vì quạt đẹp.", "Bạn chuyển sang ghế bên trái."],
            dung: 1
          }
        ]
      },
      dapAnThay: "Bạn nói chọn trái vì quạt đẹp.\nBạn không nhìn ra cửa sổ.\nBạn nói chọn trái vì quạt đẹp."
    },
    {
      ma: "L3-T02-06",
      ten: "Nói lại cho bạn",
      lop: 3, tuan: 2, chuDe: C1, bai: B1b,
      giaiDoan: "kham-pha", phut: 6, hinhThuc: "cap", loaiTiet: "LT", may: false,
      hinh: "l3-noi-lai",
      mucTieu: "Em điền được lời nói lại cho bạn khi đã có đủ hai tin.",
      nangLuc: ["1.2CB1a", "5.2CB1a"],
      chuanBi: "Máy chiếu. Từng cặp đứng cạnh nhau.",
      buocThay: [
        "Nêu hai tin: chuông vào lớp đã kêu, bạn còn đứng ngoài.",
        "Cặp điền câu trên màn hình rồi một bạn nói đúng câu đó cho bạn kia.",
        "Chốt. Khen cặp nói rõ việc, không nói màu bảng."
      ],
      buocTro: [
        "Đọc hai tin.",
        "Điền lời sẽ nói với bạn.",
        "Quay sang bạn và nói câu vừa điền."
      ],
      cauHoi: [
        "Lời nói với bạn gồm những tin nào?",
        "Nếu chỉ nói màu bảng, bạn có biết vào lớp không?"
      ],
      sanPham: "Câu điền đúng và một lần nói miệng cho bạn.",
      hoTro: "Gợi mở đầu: Chuông rồi, mình.... Em chỉ cần nói nốt việc.",
      moRong: "Cặp đổi bạn đứng ngoài thành bạn quên mũ và nói một câu mới.",
      dang: "dien-cho-trong",
      tuongTac: {
        de: "Chuông vào lớp đã kêu. Bạn còn đứng ngoài. Hãy điền lời em nói.",
        mau: "Em nghe {{1}}. Em thấy {{2}}. Em nói: {{3}}.",
        cho: [
          { id: "1", dung: "chuông vào lớp" },
          { id: "2", dung: "bạn còn ngoài" },
          { id: "3", dung: "mình vào chỗ" }
        ],
        nganHang: ["chuông vào lớp", "bạn còn ngoài", "mình vào chỗ", "màu bảng xanh"]
      },
      phieu: {
        huongDan: "Điền lời nói với bạn. Có một cụm không dùng.",
        cau: [
          {
            hoi: "Em nên nói với bạn câu nào?",
            y: ["mình vào chỗ", "màu bảng xanh", "chuông vào lớp"],
            dung: 0
          }
        ]
      },
      dapAnThay: "chuông vào lớp\nbạn còn ngoài\nmình vào chỗ\nmình vào chỗ"
    },
    {
      ma: "L3-T02-07",
      ten: "Đóng vai hỏi cho rõ",
      lop: 3, tuan: 2, chuDe: C1, bai: B1b,
      giaiDoan: "luyen-tap", phut: 8, hinhThuc: "cap", loaiTiet: "LT", may: false,
      hinh: "l3-hoi-ro",
      mucTieu: "Em đóng vai hỏi lại khi bạn chỉ nhớ mang máng một tin.",
      nangLuc: ["1.2CB1a", "5.2CB1a"],
      chuanBi: "Máy chiếu. Hai bạn diễn: một bạn nghe phong thanh, một bạn hỏi.",
      buocThay: [
        "Bạn A nói có người bảo được nghỉ. Bạn B diễn cách hỏi.",
        "Lớp chọn ý trên màn hình, cặp diễn lại ý đó.",
        "Dừng khi cặp đến được chỗ hỏi cô, chưa tự ghi sổ."
      ],
      buocTro: [
        "Nghe bạn nói tin còn mơ.",
        "Hỏi ai nói và nói lúc nào.",
        "Rủ bạn đến hỏi cô trước khi báo cả lớp."
      ],
      cauHoi: [
        "Vì sao chưa hỏi cô thì chưa được báo cả lớp nghỉ?",
        "Em sẽ hỏi cô bằng một câu thế nào?"
      ],
      sanPham: "Cặp diễn được bước hỏi cô cho rõ.",
      hoTro: "Nhắc câu hỏi mẫu: Ai nói với bạn? Nói lúc nào?",
      moRong: "Cặp diễn thêm nếu cô nói chưa nghỉ. Việc hai bạn làm khi ấy là gì?",
      dang: "tinh-huong",
      tuongTac: {
        boiCanh: "Bạn nói có người bảo chiều nay được nghỉ. Em đứng cạnh bạn.",
        buoc: [
          {
            id: "b1",
            hoi: "Em làm gì với tin bạn vừa nghe?",
            luaChon: [
              { id: "a", text: "Hỏi ai nói và nói lúc nào.", dung: true, di: "b2" },
              { id: "b", text: "Nghỉ ngay vì đã có người nói.", dung: false, di: "sai-nghi" },
              { id: "c", text: "Khỏi hỏi vì em cũng muốn nghỉ.", dung: false, di: "sai-muon" }
            ]
          },
          {
            id: "b2",
            hoi: "Bạn chỉ nhớ hình như cô nói. Em làm gì tiếp?",
            luaChon: [
              { id: "a", text: "Rủ bạn đến hỏi cô cho rõ.", dung: true, di: "xong" },
              { id: "b", text: "Tự ghi sổ là được nghỉ.", dung: false, di: "sai-so" },
              { id: "c", text: "Nhắn cả lớp nghỉ dù chưa rõ.", dung: false, di: "sai-nhan" }
            ]
          }
        ],
        ket: {
          xong: { dung: true, text: "Hai bạn đến hỏi cô trước khi nói với cả lớp." },
          "sai-nghi": { dung: false, text: "Có người nói chưa đủ. Hãy hỏi ai nói." },
          "sai-muon": { dung: false, text: "Muốn nghỉ không biến thành tin. Hãy hỏi lại." },
          "sai-so": { dung: false, text: "Chưa rõ thì chưa ghi. Hãy hỏi cô." },
          "sai-nhan": { dung: false, text: "Nhắn cả lớp khi tin còn mơ sẽ sai. Hãy hỏi cô." }
        }
      },
      phieu: {
        huongDan: "Khoanh việc em làm khi tin còn mơ.",
        cau: [
          {
            hoi: "Bạn nói có người bảo được nghỉ. Em làm gì trước?",
            y: ["Hỏi ai nói và nói lúc nào.", "Nghỉ ngay vì đã có người nói.", "Khỏi hỏi vì em cũng muốn nghỉ."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Hỏi ai nói và nói lúc nào.\nRủ bạn đến hỏi cô cho rõ."
    },
    {
      ma: "L3-T02-08",
      ten: "Tổ thi hai tin",
      lop: 3, tuan: 2, chuDe: C1, bai: B1b,
      giaiDoan: "luyen-tap", phut: 8, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-thi-hai",
      mucTieu: "Em cùng tổ chọn việc đúng khi phải giữ hai tin cùng lúc.",
      nangLuc: ["1.3.CB1a", "5.2CB1a"],
      chuanBi: "Máy chiếu. Ba tổ, mỗi tổ một bạn bấm.",
      buocThay: [
        "Đọc đủ hai tin của câu rồi mới cho tổ bàn.",
        "Tổ bấm. Dừng lại nếu tổ chỉ dùng một tin.",
        "Cuối tiết, tổ nói tin nào mình suýt bỏ quên."
      ],
      buocTro: [
        "Nghe hết hai tin, chưa bấm khi mới nghe một.",
        "Tổ thì thầm ý giữ cả hai tin.",
        "Bạn được cử bấm và nói lại hai tin."
      ],
      cauHoi: [
        "Câu nào tổ suýt bỏ một tin?",
        "Tổ sẽ nhắc nhau bằng câu gì trước khi bấm?"
      ],
      sanPham: "Bảng điểm và một câu tổ nói lại hai tin.",
      hoTro: "Giơ hai ngón. Hạ một ngón nếu ý đó bỏ mất một tin.",
      moRong: "Tổ đặt câu thi có hai tin cho tổ bạn.",
      dang: "thu-thach-to",
      tuongTac: {
        de: "Mỗi câu có hai tin. Tổ bàn rồi một bạn bấm.",
        to: ["Tổ 1", "Tổ 2", "Tổ 3"],
        cau: [
          {
            hoi: "Tin một: tiết sau ra sân. Tin hai: sân vừa tưới. Tổ chọn gì?",
            luaChon: [
              { id: "a", text: "Ra sân nhưng chỉ ngồi ghế." },
              { id: "b", text: "Ra sân và ngồi xuống nền." },
              { id: "c", text: "Bỏ tiết vì sân có nước." }
            ],
            dung: "a"
          },
          {
            hoi: "Tin một: bạn quên bút. Tin hai: em còn hai bút. Tổ làm gì?",
            luaChon: [
              { id: "a", text: "Cho bạn mượn một bút." },
              { id: "b", text: "Giấu bút vì bạn quên." },
              { id: "c", text: "Bảo bạn nghỉ viết hôm nay." }
            ],
            dung: "a"
          }
        ]
      },
      phieu: {
        huongDan: "Khoanh ý giữ đủ các tin trong câu.",
        cau: [
          {
            hoi: "Ra sân, mà sân vừa tưới. Tổ chọn gì?",
            y: ["Ra sân nhưng chỉ ngồi ghế.", "Ra sân và ngồi xuống nền.", "Bỏ tiết vì sân có nước."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Ra sân nhưng chỉ ngồi ghế.\nCho bạn mượn một bút."
    },
    {
      ma: "L3-T02-09",
      ten: "Kể lúc tin chưa đủ",
      lop: 3, tuan: 2, chuDe: C1, bai: B1b,
      giaiDoan: "van-dung", phut: 8, hinhThuc: "ca-nhan", loaiTiet: "LT", may: false,
      hinh: "l3-ke-thieu",
      mucTieu: "Em kể được một lần tin chưa đủ và việc em hỏi thêm trước khi làm.",
      nangLuc: ["1.2CB1a", "5.2CB1a"],
      chuanBi: "Máy chiếu. Giấy kẻ ba ô cho mỗi em.",
      buocThay: [
        "Em vẽ ba ô: tin nghe được, câu còn hỏi, việc làm sau khi rõ.",
        "Ghép chuyện mẫu trên màn hình, rồi kể chuyện của mình.",
        "Bạn nghe phải nói em đã hỏi thêm điều gì."
      ],
      buocTro: [
        "Điền ba ô trên giấy trước.",
        "Kể to, dừng ở câu em đã hỏi.",
        "Nghe bạn và nhắc câu hỏi của bạn."
      ],
      cauHoi: [
        "Em hỏi thêm ai khi tin chưa đủ?",
        "Nếu không hỏi, em suýt làm việc gì?"
      ],
      sanPham: "Ba ô trên giấy và chuyện kể có câu hỏi thêm.",
      hoTro: "Chỉ ô giữa. Hỏi: em còn chưa biết điều gì?",
      moRong: "Em kể tiếp việc làm sau khi đã hỏi được câu trả lời.",
      dang: "ve-ke",
      tuongTac: {
        mo: true,
        de: "Vẽ ba ô trên giấy rồi kể. Màn hình chỉ là chuyện mẫu.",
        xong: "Đủ 3 ô. Em kể chuyện tin chưa đủ của mình.",
        tranh: [
          { id: "phong", ten: "Lời đồn" },
          { id: "hoi", ten: "Câu hỏi" },
          { id: "co", ten: "Chỗ cô đứng" }
        ],
        cau: [
          { id: "c1", text: "Em nghe nói hình như được nghỉ." },
          { id: "c2", text: "Em hỏi tin đó ai báo." },
          { id: "c3", text: "Em đến hỏi cô cho rõ." }
        ],
        mauChuyen: [
          { tranh: "phong", cau: "c1" },
          { tranh: "hoi", cau: "c2" },
          { tranh: "co", cau: "c3" }
        ]
      },
      phieu: {
        huongDan: "Vẽ ba ô: tin nghe được, câu còn hỏi, việc làm khi đã rõ.",
        cau: [
          { hoi: "Kể một lần tin chưa đủ và em đã hỏi thêm.", mo: true, cham: "Tính khi em có câu hỏi thêm trước lúc chọn việc." }
        ]
      },
      dapAnThay: "Câu mở. Tính khi em có câu hỏi thêm trước lúc chọn việc."
    },
    {
      ma: "L3-T02-10",
      ten: "Gõ một câu quyết định",
      lop: 3, tuan: 2, chuDe: C1, bai: B1b,
      giaiDoan: "van-dung", phut: 8, hinhThuc: "cap", loaiTiet: "LT", may: true,
      hinh: "l3-go-cau",
      mucTieu: "Em gõ được một câu việc làm từ tin đang hiện trên màn hình.",
      nangLuc: ["1.3.CB1a", "5.2CB1a"],
      chuanBi: "Một máy ở bàn giáo viên, đã mở sẵn dòng chữ. Thầy đứng cạnh.",
      buocThay: [
        "Đưa cặp lên máy. Thẻ trên màn chiếu để cạnh màn hình máy.",
        "Chỉ cho gõ sau khi cặp đọc đúng việc trên thẻ.",
        "Cặp đọc câu vừa gõ cho cả lớp."
      ],
      buocTro: [
        "Đọc thẻ: thư viện hết chỗ, tổ quay về lớp.",
        "Gõ một câu ngắn trên máy.",
        "Đọc câu đó cho bạn cùng cặp nghe."
      ],
      cauHoi: [
        "Câu em gõ lấy tin nào trên màn hình?",
        "Vì sao chưa đọc thẻ thì chưa gõ?"
      ],
      sanPham: "Một câu đã gõ trên máy và được đọc cho bạn.",
      hoTro: "Chỉ dòng đỏ trên hình. Đọc chậm: Hết chỗ. Hỏi tổ làm gì.",
      moRong: "Nếu máy chưa mở được, cặp viết câu ra giấy rồi đọc, vẫn đủ hai tin.",
      dang: "thuc-hanh",
      tuongTac: {
        de: "Lên máy cùng thầy. Thẻ này để trước mặt suốt ba bước.",
        the: "Thư viện: hết chỗ ngồi.\nViệc của tổ: quay về lớp.",
        buoc: [
          {
            ten: "Đọc thẻ",
            huongDan: "Nhìn thẻ. Chưa đặt tay lên phím.",
            hoi: "Thẻ bảo tổ làm gì?",
            luaChon: [
              { id: "a", text: "Quay về lớp vì hết chỗ." },
              { id: "b", text: "Vào ngồi vì biển chỉ để dán." },
              { id: "c", text: "Đứng im và không nói ai." }
            ],
            dung: "a"
          },
          {
            ten: "Gõ câu",
            huongDan: "Gõ một câu vào máy. Thầy đứng cạnh.",
            hoi: "Câu gõ nên nói việc gì?",
            luaChon: [
              { id: "a", text: "Tổ em quay về lớp." },
              { id: "b", text: "Thư viện có nhiều kẹo." },
              { id: "c", text: "Em tắt màn hình giữa chừng." }
            ],
            dung: "a"
          },
          {
            ten: "Đọc cho bạn",
            huongDan: "Đọc câu vừa gõ cho bạn cùng cặp.",
            hoi: "Gõ xong, em làm gì?",
            luaChon: [
              { id: "a", text: "Đọc câu cho bạn cùng cặp." },
              { id: "b", text: "Xoá câu vì đã gõ xong." },
              { id: "c", text: "Nhờ bạn gõ lại dù câu đã rõ." }
            ],
            dung: "a"
          }
        ]
      },
      phieu: {
        huongDan: "Viết lại câu em đã gõ hoặc sẽ gõ.",
        cau: [
          { hoi: "Viết câu việc làm của tổ khi thư viện hết chỗ.", mo: true, cham: "Tính câu nói tổ quay về lớp vì thư viện hết chỗ." }
        ]
      },
      dapAnThay: "Quay về lớp vì hết chỗ.\nTổ em quay về lớp.\nĐọc câu cho bạn cùng cặp.\nCâu mở. Tính câu nói tổ quay về lớp vì thư viện hết chỗ."
    },
    {
      ma: "L3-T03-01",
      ten: "Làm gì với danh sách",
      lop: 3, tuan: 3, chuDe: C1, bai: B2,
      giaiDoan: "khoi-dong", phut: 5, hinhThuc: "ca-lop", loaiTiet: "LT", may: false,
      hinh: "l3-danh-sach",
      mucTieu: "Em chỉ ra được việc xếp và đếm danh sách là xử lí thông tin.",
      nangLuc: ["1.3.CB1a", "3.C5.2.a"],
      chuanBi: "Máy chiếu. Một tờ tên trực nhật chưa xếp, để thầy cầm.",
      buocThay: [
        "Giơ tờ tên chưa xếp. Hỏi cả lớp làm gì với tờ này.",
        "Vài em chọn và nói vì sao tô bìa chưa phải xử lí tin.",
        "Chốt ý xếp theo tổ rồi đếm."
      ],
      buocTro: [
        "Nhìn tờ tên trên hình.",
        "Chọn việc giúp lớp hiểu tờ tên hơn lúc mới nhận.",
        "Nói việc đó làm thay đổi cách nhìn danh sách."
      ],
      cauHoi: [
        "Xếp tên theo tổ giúp lớp biết thêm điều gì?",
        "Tô màu bìa có cho biết tổ nào đông không?"
      ],
      sanPham: "Cả lớp chốt việc xếp tên rồi đếm.",
      hoTro: "Hỏi: sau việc này, em biết tổ nào nhiều bạn trực hơn không?",
      moRong: "Em nói một danh sách khác ở lớp có thể xếp theo nhóm.",
      dang: "chon-dap-an",
      tuongTac: {
        de: "Cô đưa danh sách bạn trực nhật, tên còn lẫn. Việc nào là xử lí thông tin?",
        luaChon: [
          { id: "a", text: "Xếp tên theo tổ rồi đếm." },
          { id: "b", text: "Đọc một tên rồi gấp tờ lại." },
          { id: "c", text: "Nhờ bạn đọc hộ cho xong." },
          { id: "d", text: "Tô màu bìa cho tờ đẹp." }
        ],
        dung: "a"
      },
      phieu: {
        huongDan: "Khoanh việc xử lí thông tin.",
        cau: [
          {
            hoi: "Với danh sách tên còn lẫn, em làm gì?",
            y: ["Xếp tên theo tổ rồi đếm.", "Đọc một tên rồi gấp tờ lại.", "Tô màu bìa cho tờ đẹp."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Xếp tên theo tổ rồi đếm."
    },
    {
      ma: "L3-T03-02",
      ten: "Bốn bước xử lí tin",
      lop: 3, tuan: 3, chuDe: C1, bai: B2,
      giaiDoan: "khoi-dong", phut: 6, hinhThuc: "ca-lop", loaiTiet: "LT", may: false,
      hinh: "l3-bon-buoc",
      mucTieu: "Em xếp được thứ tự thu tin, xếp nhóm, so sánh rồi nói việc làm.",
      nangLuc: ["1.3.CB1a", "3.C5.2.a"],
      chuanBi: "Máy chiếu. Bốn thẻ bước để cả lớp giơ nếu cần.",
      buocThay: [
        "Nói cả lớp sắp xử lí tin về bình nước của các tổ.",
        "Cả lớp xếp bốn bước. Bước so sánh đứng sau bước xếp nhóm.",
        "Chốt và đọc lại một mạch."
      ],
      buocTro: [
        "Đọc bốn bước đang xáo.",
        "Tìm bước phải làm trước khi so sánh.",
        "Sửa đến khi kể được từ lúc gom tin đến lúc nói việc."
      ],
      cauHoi: [
        "Vì sao chưa xếp nhóm thì chưa so sánh được?",
        "Bước cuối cùng lớp sẽ nói ra điều gì?"
      ],
      sanPham: "Bốn bước đúng thứ tự.",
      hoTro: "Hỏi: em đếm được khi các tin còn nằm lẫn không?",
      moRong: "Em thêm bước kiểm lại một tin bị ghi nhầm, và nói nó đứng chỗ nào.",
      dang: "sap-thu-tu",
      tuongTac: {
        de: "Lớp sắp xử lí tin về bình nước các tổ. Hãy xếp các bước.",
        muc: [
          { id: "1", text: "Gom các tin cần dùng." },
          { id: "2", text: "Xếp tin cùng loại vào một chỗ." },
          { id: "3", text: "So sánh các nhóm vừa xếp." },
          { id: "4", text: "Nói việc lớp sẽ làm." }
        ]
      },
      phieu: {
        huongDan: "Đánh số từ 1 đến 4.",
        cau: [
          { hoi: "Gom các tin cần dùng.", y: ["1", "2", "3", "4"], dung: 0 },
          { hoi: "Xếp tin cùng loại vào một chỗ.", y: ["1", "2", "3", "4"], dung: 1 },
          { hoi: "So sánh các nhóm vừa xếp.", y: ["1", "2", "3", "4"], dung: 2 },
          { hoi: "Nói việc lớp sẽ làm.", y: ["1", "2", "3", "4"], dung: 3 }
        ]
      },
      dapAnThay: "Gom các tin cần dùng. là 1\nXếp tin cùng loại vào một chỗ. là 2\nSo sánh các nhóm vừa xếp. là 3\nNói việc lớp sẽ làm. là 4"
    },
    {
      ma: "L3-T03-03",
      ten: "Thẻ thô và thẻ đã xếp",
      lop: 3, tuan: 3, chuDe: C1, bai: B2,
      giaiDoan: "kham-pha", phut: 8, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-the-tho",
      mucTieu: "Em tách được tin vừa nghe và tin đã được xếp thành nhóm.",
      nangLuc: ["3.C5.2.a"],
      chuanBi: "Máy chiếu. Mỗi nhóm sáu thẻ và hai chỗ trên bàn: Thô, Đã xếp.",
      buocThay: [
        "Đưa thẻ. Nhóm xếp trên bàn trước khi đụng màn hình.",
        "Một nhóm làm trên màn hình để lớp kiểm.",
        "Chốt. Nhắc câu đã đếm, đã so là tin đã xử lí."
      ],
      buocTro: [
        "Đọc thẻ và hỏi: câu này còn nguyên một việc lẻ, hay đã gom rồi?",
        "Đặt thẻ vào đúng chỗ trên bàn.",
        "Sửa thẻ đặt nhầm trước khi thầy chốt."
      ],
      cauHoi: [
        "Câu nào cho thấy đã có người xếp tin?",
        "Tin thô còn thiếu bước nào?"
      ],
      sanPham: "Sáu thẻ đúng chỗ trên bàn.",
      hoTro: "Hỏi: trong câu có số đếm hoặc chữ hơn không? Có thì thường là đã xếp.",
      moRong: "Nhóm lấy một tin thô và xếp nó thành một câu đã gom.",
      dang: "phan-loai",
      tuongTac: {
        de: "Xếp thẻ trên bàn. Câu nào còn thô, câu nào đã được xếp?",
        nhom: [
          { id: "tho", ten: "Tin thô" },
          { id: "xep", ten: "Tin đã xếp" }
        ],
        the: [
          { id: "1", text: "Một bạn nói mất mũ.", nhom: "tho" },
          { id: "2", text: "Sân có vài lá rụng.", nhom: "tho" },
          { id: "3", text: "Cô khen tổ Hai.", nhom: "tho" },
          { id: "4", text: "Ba bạn mất mũ, hai bạn mất bình.", nhom: "xep" },
          { id: "5", text: "Góc sân nhiều lá hơn trước cửa.", nhom: "xep" },
          { id: "6", text: "Tổ Hai được khen hai lần.", nhom: "xep" }
        ]
      },
      phieu: {
        huongDan: "Đánh dấu mỗi câu vào một cột.",
        cau: [
          {
            hoi: "Câu nào là tin đã xếp?",
            y: ["Một bạn nói mất mũ.", "Ba bạn mất mũ, hai bạn mất bình.", "Sân có vài lá rụng."],
            dung: 1
          }
        ]
      },
      dapAnThay: "Một bạn nói mất mũ. — Tin thô\nSân có vài lá rụng. — Tin thô\nCô khen tổ Hai. — Tin thô\nBa bạn mất mũ, hai bạn mất bình. — Tin đã xếp\nGóc sân nhiều lá hơn trước cửa. — Tin đã xếp\nTổ Hai được khen hai lần. — Tin đã xếp\nBa bạn mất mũ, hai bạn mất bình."
    },
    {
      ma: "L3-T03-04",
      ten: "Từ tin thô đến kết quả",
      lop: 3, tuan: 3, chuDe: C1, bai: B2,
      giaiDoan: "kham-pha", phut: 7, hinhThuc: "nhom", loaiTiet: "LT", may: false,
      hinh: "l3-ket-qua",
      mucTieu: "Em ghép được mỗi mẩu tin thô với kết quả sau khi đã xếp.",
      nangLuc: ["1.3.CB1a", "3.C5.2.a"],
      chuanBi: "Máy chiếu. Thẻ giấy: ba mẩu thô và ba kết quả.",
      buocThay: [
        "Chỉ hai tờ trên hình: một tờ nháp, một bảng đã kẻ.",
        "Nhóm nối thẻ trên bàn, rồi ghép trên màn hình.",
        "Chốt. Đọc một cặp thành câu: từ các tin lẻ, lớp biết..."
      ],
      buocTro: [
        "Đọc mẩu tin lẻ.",
        "Tìm câu đã gom đúng các mẩu đó.",
        "Xếp cặp trên bàn trước khi bấm."
      ],
      cauHoi: [
        "Kết quả khác tin thô ở chỗ nào?",
        "Cặp nào tổ muốn kiểm lại vì chưa chắc?"
      ],
      sanPham: "Ba cặp thẻ đúng trên bàn.",
      hoTro: "Đếm số trong câu kết quả. Hỏi số đó cộng từ những mẩu nào.",
      moRong: "Nhóm lấy ba mẩu lá rụng và viết một câu kết quả.",
      dang: "ghep-cap",
      tuongTac: {
        de: "Nối mẩu tin thô với câu đã xếp xong.",
        cotTrai: [
          { id: "a", text: "Ba tổ, mỗi tổ một bạn mất mũ." },
          { id: "b", text: "Sáng hết chỗ, chiều còn ghế." },
          { id: "c", text: "Tổ Một và tổ Hai được khen." }
        ],
        cotPhai: [
          { id: "p", text: "Mỗi tổ đều có bạn mất mũ." },
          { id: "q", text: "Buổi sáng đông hơn buổi chiều." },
          { id: "r", text: "Hai tổ được khen trong tuần." }
        ],
        cap: [["a", "p"], ["b", "q"], ["c", "r"]]
      },
      phieu: {
        huongDan: "Nối mẩu tin với kết quả đã xếp.",
        cau: [
          {
            hoi: "Ba tổ, mỗi tổ một bạn mất mũ. Kết quả nào đúng?",
            y: ["Mỗi tổ đều có bạn mất mũ.", "Buổi sáng đông hơn buổi chiều.", "Hai tổ được khen trong tuần."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Ba tổ, mỗi tổ một bạn mất mũ. — Mỗi tổ đều có bạn mất mũ.\nSáng hết chỗ, chiều còn ghế. — Buổi sáng đông hơn buổi chiều.\nTổ Một và tổ Hai được khen. — Hai tổ được khen trong tuần.\nMỗi tổ đều có bạn mất mũ."
    }
  );
})();
