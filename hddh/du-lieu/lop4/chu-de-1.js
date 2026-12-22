(function () {
  "use strict";
  window.HDDH_DU_LIEU = window.HDDH_DU_LIEU || [];
  var C1 = "Chủ đề 1. Máy tính và em";
  window.HDDH_DU_LIEU.push(
    {
      ma: "L4-T01-01",
      ten: "Phần cứng hay phần mềm",
      lop: 4,
      tuan: 1,
      chuDe: C1,
      bai: "Bài 1. Phần cứng và phần mềm máy tính (tiết 1/2)",
      giaiDoan: "khoi-dong",
      phut: 6,
      hinhThuc: "ca-lop",
      loaiTiet: "LT",
      may: false,
      mucTieu: "Em ghép đúng bốn thứ với nhóm phần cứng hoặc phần mềm và việc nó làm.",
      nangLuc: ["4.1.CB2a", "1.2CB2a"],
      chuanBi: "Máy chiếu. Nên có bàn phím và màn hình thật để chỉ khi chốt.",
      buocThay: [
        "Nhắc quy ước: phần cứng là thứ em sờ được, phần mềm là thứ chạy bên trong máy.",
        "Mời từng cặp ghép một dòng trên màn hình.",
        "Chốt. Chỉ vào bàn phím và màn hình thật để đối chiếu hai dòng phần cứng."
      ],
      buocTro: [
        "Đọc ô trái và tìm ô phải cùng nói về một thứ.",
        "Ghép đủ bốn dòng.",
        "Nói lại một câu: thứ này thuộc nhóm nào và dùng để làm gì."
      ],
      cauHoi: [
        "Thứ này em có cầm được không?",
        "Câu mở: Em còn biết phần mềm nào khác trên máy ở lớp?"
      ],
      sanPham: "Bốn cặp đúng trên màn hình.",
      hoTro: "Chia đôi bảng: hai dòng có chữ Phần cứng, hai dòng có chữ Phần mềm. Em chỉ cần nối trong đúng nửa.",
      moRong: "Em tự nêu một phần cứng nữa và một phần mềm nữa, mỗi thứ một câu việc dùng.",
      dang: "ghep-cap",
      tuongTac: {
        de: "Ghép mỗi thứ với nhóm của nó và việc nó làm.",
        cotTrai: [
          { id: "bp", text: "Bàn phím" },
          { id: "mh", text: "Màn hình" },
          { id: "ve", text: "Phần mềm vẽ" },
          { id: "ke", text: "Phần mềm kể chuyện" }
        ],
        cotPhai: [
          { id: "p1", text: "Phần cứng. Dùng để gõ chữ." },
          { id: "p2", text: "Phần cứng. Dùng để xem hình và chữ." },
          { id: "p3", text: "Phần mềm. Dùng để vẽ trên máy." },
          { id: "p4", text: "Phần mềm. Dùng để đọc truyện trên máy." }
        ],
        cap: [["bp", "p1"], ["mh", "p2"], ["ve", "p3"], ["ke", "p4"]]
      },
      phieu: {
        huongDan: "Nối mỗi dòng bên trái với một dòng bên phải.",
        cau: [
          { hoi: "Chuột", y: ["Phần cứng. Dùng để điều khiển con trỏ.", "Phần mềm. Dùng để tính.", "Phần cứng. Dùng để in ra giấy."], dung: 0 },
          { hoi: "Phần mềm học toán", y: ["Phần cứng. Dùng để điều khiển con trỏ.", "Phần mềm. Dùng để làm phép tính trên máy.", "Phần cứng. Dùng để in ra giấy."], dung: 1 }
        ]
      },
      dapAnThay: "Bàn phím — Phần cứng. Dùng để gõ chữ.\nMàn hình — Phần cứng. Dùng để xem hình và chữ.\nPhần mềm vẽ — Phần mềm. Dùng để vẽ trên máy.\nPhần mềm kể chuyện — Phần mềm. Dùng để đọc truyện trên máy.\nPhiếu: Chuột — Phần cứng. Dùng để điều khiển con trỏ.\nPhiếu: Phần mềm học toán — Phần mềm. Dùng để làm phép tính trên máy."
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
      mucTieu: "Em chỉ ra được hai chỗ sai trong cách ngồi và cách gõ bàn phím.",
      nangLuc: ["4.3.CB2a", "4.1CB2a"],
      chuanBi: "Máy chiếu. Không cần mở phần mềm gõ ở hoạt động này.",
      buocThay: [
        "Đọc cả đoạn trước khi cho bấm.",
        "Các cặp thì thầm tìm chỗ sai, rồi một cặp lên bấm.",
        "Chốt. Cả lớp làm lại tư thế ngồi: lưng thẳng, mắt xa màn hình, gõ bằng các ngón."
      ],
      buocTro: [
        "Đọc từng câu.",
        "Bấm câu mình cho là sai và nói câu đúng thay vào.",
        "Giữ tư thế đúng trong một phút để cả lớp nhìn."
      ],
      cauHoi: [
        "Mắt để sát màn hình thì có điều gì không tốt?",
        "Câu mở: Ở nhà em thường gõ bằng mấy ngón?"
      ],
      sanPham: "Hai chỗ sai được đánh dấu đúng trên màn hình.",
      hoTro: "Khoanh giúp em hai việc: mắt và số ngón tay. Bảo em đọc lại chỉ hai câu đó.",
      moRong: "Em sửa miệng hai câu sai thành câu đúng, không nhìn phiếu.",
      dang: "tim-loi",
      tuongTac: {
        de: "Bạn kể cách ngồi khi gõ bàn phím. Bấm vào chỗ sai.",
        manh: [
          { id: "lung", text: "Lưng thẳng, vai thả.", sai: false },
          { id: "mat", text: "Mắt nhìn sát vào màn hình.", sai: true },
          { id: "chan", text: "Hai chân đặt trên sàn.", sai: false },
          { id: "ngon", text: "Chỉ gõ bằng hai ngón trỏ.", sai: true },
          { id: "tay", text: "Cổ tay để thẳng, không gập.", sai: false }
        ]
      },
      phieu: {
        huongDan: "Gạch dưới chỗ sai. Mỗi câu có thể đúng hoặc sai.",
        cau: [
          { hoi: "Ngồi thẳng, không nằm lên bàn.", y: ["Đúng", "Sai"], dung: 0 },
          { hoi: "Đưa mặt sát màn hình cho rõ chữ.", y: ["Đúng", "Sai"], dung: 1 },
          { hoi: "Gõ chủ yếu bằng hai ngón trỏ cho nhanh.", y: ["Đúng", "Sai"], dung: 1 }
        ]
      },
      dapAnThay: "Mắt nhìn sát vào màn hình.\nChỉ gõ bằng hai ngón trỏ.\nPhiếu: Ngồi thẳng, không nằm lên bàn. — Đúng\nPhiếu: Đưa mặt sát màn hình cho rõ chữ. — Sai\nPhiếu: Gõ chủ yếu bằng hai ngón trỏ cho nhanh. — Sai"
    }
  );
})();
