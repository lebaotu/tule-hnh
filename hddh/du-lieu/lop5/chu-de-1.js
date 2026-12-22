(function () {
  "use strict";
  window.HDDH_DU_LIEU = window.HDDH_DU_LIEU || [];
  window.HDDH_DU_LIEU.push({
    ma: "L5-T01-01",
    ten: "Đoán việc trên màn hình",
    lop: 5,
    tuan: 1,
    chuDe: "Chủ đề 1. Máy tính và em",
    bai: "Bài 1. Em có thể làm gì với máy tính? (tiết 1/2)",
    giaiDoan: "kham-pha",
    phut: 6,
    hinhThuc: "ca-lop",
    loaiTiet: "LT",
    may: false,
    hinh: "may-soan",
    mucTieu: "Em nhìn các phần của hình và đoán được bạn đang dùng máy tính để soạn văn bản.",
    nangLuc: ["2.3.CB2a"],
    chuanBi: "Máy chiếu. Phiếu phát sau khi lớp đoán xong.",
    buocThay: [
      "Để hình chỉ hiện cái máy trước. Hỏi em đoán được gì.",
      "Bấm hiện thêm từng phần: dòng chữ, tiêu đề, rồi vạch nhấp nháy.",
      "Cả lớp chọn việc bạn đang làm và chốt."
    ],
    buocTro: [
      "Nhìn phần đang hiện, nói em thấy gì.",
      "Xin hiện thêm một phần nếu chưa đủ để đoán.",
      "Chọn việc khớp với hình, không chọn việc không có dấu hiệu."
    ],
    cauHoi: [
      "Phần nào của hình giúp em đoán ra việc soạn văn?",
      "Nếu trên màn hình chỉ có bản đồ, em sẽ đoán khác đi thế nào?"
    ],
    sanPham: "Cả lớp chọn đúng việc soạn một đoạn văn.",
    hoTro: "Khi đã hiện tiêu đề và vạch nhấp nháy, hỏi: vạch đó thường đứng ở cuối câu đang gõ.",
    moRong: "Em kể một việc khác máy tính làm được mà hình này chưa cho thấy.",
    dang: "doan-hinh",
    tuongTac: {
      hinh: "may-soan",
      buoc: 4,
      de: "Bạn đang ngồi trước máy. Hãy hiện dần hình rồi đoán bạn đang làm gì.",
      luaChon: [
        { id: "a", text: "Soạn một đoạn văn." },
        { id: "b", text: "Nghe một bài hát." },
        { id: "c", text: "Xem một bản đồ." }
      ],
      dung: "a"
    },
    phieu: {
      huongDan: "Nhìn hình còn vài phần. Khoanh việc bạn đang làm.",
      cau: [
        {
          hoi: "Bạn đang dùng máy tính để làm gì?",
          y: ["Soạn một đoạn văn.", "Nghe một bài hát.", "Xem một bản đồ."],
          dung: 0
        },
        { hoi: "Kể một việc khác em làm được bằng máy tính.", mo: true, cham: "Chấp nhận một việc máy tính làm được, ví dụ xem ảnh hoặc tính một phép tính." }
      ]
    },
    dapAnThay: "Màn chiếu: Soạn một đoạn văn.\nCâu mở. Chấp nhận một việc máy tính làm được, ví dụ xem ảnh hoặc tính một phép tính."
  });
})();
