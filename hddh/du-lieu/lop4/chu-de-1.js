(function () {
  "use strict";
  window.HDDH_DU_LIEU = window.HDDH_DU_LIEU || [];
  var C1 = "Chủ đề 1. Máy tính và em";
  window.HDDH_DU_LIEU.push(
    {
      ma: "L4-T01-01",
      ten: "Thẻ rơi dưới sàn",
      lop: 4,
      tuan: 1,
      chuDe: C1,
      bai: "Bài 1. Phần cứng và phần mềm máy tính (tiết 1/2)",
      giaiDoan: "khoi-dong",
      phut: 6,
      hinhThuc: "ca-lop",
      loaiTiet: "LT",
      may: false,
      hinh: "phong-may",
      mucTieu: "Em ghép được mỗi thiết bị hoặc phần mềm với đúng việc nó làm trong phòng máy.",
      nangLuc: ["4.1.CB2a", "1.2CB2a"],
      chuanBi: "Máy chiếu. Phiếu in sau khi lớp ghép xong trên màn hình.",
      buocThay: [
        "Kể: thẻ tên trong phòng máy rơi xuống sàn, cần ghép lại với việc nó làm.",
        "Lớp bấm một thẻ bên trái rồi bấm việc bên phải. Chưa đọc nhóm phần cứng hay phần mềm.",
        "Chốt đáp án. Lúc đó mới hiện nhóm của từng thẻ."
      ],
      buocTro: [
        "Đọc tên thẻ và việc bên cạnh.",
        "Ghép thẻ với việc, không đoán nhóm trước.",
        "Sửa cặp ghép nhầm trước khi thầy chốt."
      ],
      cauHoi: [
        "Thẻ này đang làm việc gì trong phòng máy?",
        "Việc nào cần một vật em chạm được, việc nào cần chương trình trên máy?"
      ],
      sanPham: "Bốn cặp đúng trên màn hình.",
      hoTro: "Che cột phải. Hỏi: em dùng thứ này để làm gì, rồi mới tìm câu đó.",
      moRong: "Em thêm một thẻ khác trong phòng máy và nói việc nó làm, chưa cần gọi tên nhóm.",
      dang: "ghep-cap",
      tuongTac: {
        de: "Thẻ tên trong phòng máy rơi xuống sàn. Hãy ghép mỗi thẻ với đúng việc.",
        cotTrai: [
          { id: "phim", text: "Bàn phím" },
          { id: "man", text: "Màn hình" },
          { id: "ve", text: "Phần mềm vẽ" },
          { id: "doc", text: "Phần mềm đọc truyện" }
        ],
        cotPhai: [
          { id: "go", text: "Dùng để gõ chữ.", nhom: "Phần cứng" },
          { id: "xem", text: "Dùng để xem hình và chữ.", nhom: "Phần cứng" },
          { id: "but", text: "Dùng để vẽ trên máy.", nhom: "Phần mềm" },
          { id: "truyen", text: "Dùng để đọc truyện trên máy.", nhom: "Phần mềm" }
        ],
        cap: [["phim", "go"], ["man", "xem"], ["ve", "but"], ["doc", "truyen"]]
      },
      phieu: {
        huongDan: "Viết chữ cái của việc vào ô cạnh mỗi thẻ.",
        cau: [
          {
            hoi: "Bàn phím dùng để làm gì?",
            y: ["Dùng để gõ chữ.", "Dùng để xem hình và chữ.", "Dùng để vẽ trên máy.", "Dùng để đọc truyện trên máy."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Bàn phím — Dùng để gõ chữ.\nMàn hình — Dùng để xem hình và chữ.\nPhần mềm vẽ — Dùng để vẽ trên máy.\nPhần mềm đọc truyện — Dùng để đọc truyện trên máy.\nSau khi chốt: bàn phím và màn hình là phần cứng, hai phần mềm là phần mềm."
    },
    {
      ma: "L4-T03-01",
      ten: "Chỗ ngồi gõ chưa đúng",
      lop: 4,
      tuan: 3,
      chuDe: C1,
      bai: "Bài 2. Gõ bàn phím đúng cách (tiết 1/2)",
      giaiDoan: "kham-pha",
      phut: 7,
      hinhThuc: "cap",
      loaiTiet: "LT",
      may: false,
      hinh: "ngoi-go",
      mucTieu: "Em chỉ ra được chỗ ngồi và cách gõ chưa đúng khi làm việc với bàn phím.",
      nangLuc: ["4.3.CB2a", "4.1CB2a"],
      chuanBi: "Máy chiếu. Phiếu cho từng cặp sau phần chiếu.",
      buocThay: [
        "Chỉ hình bạn đang ngồi gõ, mắt gần sát màn hình.",
        "Cặp tìm những câu chưa đúng rồi bấm các câu đó.",
        "Chốt đáp án. Nhắc lưng thẳng, chân trên sàn, cổ tay thẳng, mắt không áp vào màn hình."
      ],
      buocTro: [
        "Đọc từng câu bạn Minh khoe.",
        "Bấm câu chưa đúng. Câu đã đúng thì để yên.",
        "Nói một câu em sẽ nhắc bạn."
      ],
      cauHoi: [
        "Chỗ nào khiến mắt bạn bị mỏi?",
        "Nếu chỉ gõ bằng hai ngón trỏ thì tay bạn sẽ thế nào?"
      ],
      sanPham: "Hai chỗ sai được bấm trên màn hình.",
      hoTro: "Đọc chậm câu về mắt và câu về số ngón tay. Hỏi câu đó có nên làm không.",
      moRong: "Cặp đặt thêm một câu ngồi đúng mà bạn Minh chưa kể.",
      dang: "tim-loi",
      tuongTac: {
        de: "Bạn Minh khoe tư thế gõ. Hãy bấm những câu chưa đúng.",
        manh: [
          { id: "lung", text: "Lưng thẳng, vai thả.", sai: false },
          { id: "chan", text: "Hai bàn chân đặt trên sàn.", sai: false },
          { id: "co", text: "Cổ tay để thẳng.", sai: false },
          { id: "mat", text: "Mắt nhìn sát vào màn hình.", sai: true },
          { id: "ngon", text: "Chỉ gõ bằng hai ngón trỏ.", sai: true }
        ]
      },
      phieu: {
        huongDan: "Khoanh những chỗ chưa đúng.",
        cau: [
          {
            hoi: "Câu nào chưa đúng khi ngồi gõ?",
            y: ["Lưng thẳng, vai thả.", "Mắt nhìn sát vào màn hình.", "Hai bàn chân đặt trên sàn."],
            dung: 1
          },
          { hoi: "Nói một việc em sẽ sửa ở chỗ ngồi gõ của mình.", mo: true, cham: "Chấp nhận một việc sửa tư thế, ví dụ ngồi lùi ra hoặc dùng nhiều ngón hơn." }
        ]
      },
      dapAnThay: "Chỗ sai: Mắt nhìn sát vào màn hình. Chỉ gõ bằng hai ngón trỏ.\nCâu mở. Chấp nhận một việc sửa tư thế, ví dụ ngồi lùi ra hoặc dùng nhiều ngón hơn."
    }
  );
})();
