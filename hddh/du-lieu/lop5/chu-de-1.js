(function () {
  "use strict";
  window.HDDH_DU_LIEU = window.HDDH_DU_LIEU || [];
  window.HDDH_DU_LIEU.push({
    ma: "L5-T01-01",
    ten: "Máy này đang làm gì",
    lop: 5,
    tuan: 1,
    chuDe: "Chủ đề 1. Máy tính và em",
    bai: "Bài 1. Em có thể làm gì với máy tính? (tiết 1/2)",
    giaiDoan: "kham-pha",
    phut: 6,
    hinhThuc: "ca-lop",
    loaiTiet: "LT",
    may: false,
    mucTieu: "Em nhìn các phần của hình và nói được việc đang làm trên máy là soạn một đoạn văn.",
    nangLuc: ["2.3.CB2a"],
    chuanBi: "Máy chiếu. Hình vẽ sẵn trong hoạt động, không cần ảnh bên ngoài.",
    buocThay: [
      "Hiện phần đầu của hình. Để em đoán trước khi hiện thêm.",
      "Mỗi lần cả lớp chia ý, bấm Hiện thêm một phần.",
      "Khi đã đủ hình, chốt đáp án và hỏi hình nào đã loại hai ý kia."
    ],
    buocTro: [
      "Nói mình đang đoán việc gì và dựa vào phần nào của hình.",
      "Sửa đoán khi hình hiện thêm dòng chữ.",
      "Chốt một ý và chỉ vào phần hình chứng minh cho ý đó."
    ],
    cauHoi: [
      "Trên màn hình đang có dòng chữ hay có bản đồ?",
      "Câu mở: Em còn dùng máy tính để làm việc gì khác?"
    ],
    sanPham: "Cả lớp chốt đúng việc soạn đoạn văn.",
    hoTro: "Dừng ở phần có các dòng chữ. Hỏi: dòng chữ xếp như một trang bài thì đang làm việc gì?",
    moRong: "Em kể thêm hai việc khác máy tính làm được, mỗi việc một câu, không trùng việc trên hình.",
    dang: "doan-hinh",
    tuongTac: {
      hinh: "soan-van",
      buoc: 4,
      de: "Hình đang hiện dần. Bạn đang dùng máy tính để làm gì?",
      luaChon: [
        { id: "a", text: "Soạn một đoạn văn." },
        { id: "b", text: "Nghe một bài hát." },
        { id: "c", text: "Xem bản đồ đường đi." }
      ],
      dung: "a"
    },
    phieu: {
      huongDan: "Khoanh một ý ở câu 1. Câu 2 là câu mở, em viết một câu.",
      cau: [
        {
          hoi: "Hình thầy chiếu là một trang chữ trên màn hình. Bạn đang làm gì?",
          y: ["Soạn một đoạn văn.", "Nghe một bài hát.", "Xem bản đồ đường đi."],
          dung: 0
        },
        { hoi: "Viết một việc khác em làm được nhờ máy tính.", mo: true }
      ]
    },
    dapAnThay: "Soạn một đoạn văn.\nPhiếu câu 1: Soạn một đoạn văn.\nCâu mở. Chấp nhận một việc cụ thể như xem tranh, tính toán, gõ văn bản."
  });
})();
