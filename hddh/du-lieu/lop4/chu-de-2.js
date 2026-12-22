(function () {
  "use strict";
  window.HDDH_DU_LIEU = window.HDDH_DU_LIEU || [];
  window.HDDH_DU_LIEU.push({
    ma: "L4-T05-01",
    ten: "Sửa trang web của lớp",
    lop: 4,
    tuan: 5,
    chuDe: "Chủ đề 2. Mạng máy tính và Internet",
    bai: "Bài 3. Thông tin trên trang web (tiết 1/2)",
    giaiDoan: "luyen-tap",
    phut: 6,
    hinhThuc: "ca-nhan",
    loaiTiet: "LT",
    may: false,
    hinh: "trang-web",
    mucTieu: "Em gọi đúng tên bốn loại thông tin trên trang web: văn bản, hình ảnh, âm thanh và siêu liên kết.",
    nangLuc: ["1.1.CB2b", "1.3CB2a"],
    chuanBi: "Máy chiếu. Phiếu cho từng em sau phần chiếu.",
    buocThay: [
      "Mở hình trang lớp bị mất tên các phần.",
      "Ba chỗ đầu nhận văn bản, hình ảnh hoặc âm thanh. Đổi thứ tự vẫn đúng. Chỗ cuối chỉ là siêu liên kết.",
      "Chốt đáp án và chỉ lại từng phần trên hình."
    ],
    buocTro: [
      "Nhìn dòng chữ, bức ảnh, loa và dòng được gạch chân.",
      "Bấm một từ rồi bấm chỗ trống còn thiếu.",
      "Đọc lại cả câu trước khi thầy chốt."
    ],
    cauHoi: [
      "Siêu liên kết khác hình ảnh ở điểm nào?",
      "Trên trang của lớp, em bấm vào đâu để sang trang khác?"
    ],
    sanPham: "Câu điền đủ bốn loại thông tin.",
    hoTro: "Chỉ vào hình: dòng chữ là văn bản, khung ảnh là hình ảnh, loa là âm thanh, chữ gạch chân là siêu liên kết.",
    moRong: "Em tìm trên một trang khác trong sách một siêu liên kết và đọc địa chỉ nó dẫn tới, nếu trang có ghi.",
    dang: "dien-cho-trong",
    tuongTac: {
      de: "Trang web của lớp bị mất tên các phần. Hãy điền lại cho đúng.",
      mau: "Trên trang có {{1}}, có {{2}}, có {{3}} và có {{4}} để bấm sang trang khác.",
      cho: [
        { id: "1", dung: "văn bản", nhom: "loai" },
        { id: "2", dung: "hình ảnh", nhom: "loai" },
        { id: "3", dung: "âm thanh", nhom: "loai" },
        { id: "4", dung: "siêu liên kết" }
      ],
      nganHang: ["văn bản", "hình ảnh", "âm thanh", "siêu liên kết", "bìa vở"]
    },
    phieu: {
      huongDan: "Điền vào chỗ trống. Ba chỗ đầu nhận văn bản, hình ảnh hoặc âm thanh, đổi thứ tự vẫn đúng. Chỗ cuối chỉ nhận siêu liên kết. Có một từ không dùng.",
      cau: [
        {
          hoi: "Dòng chữ trên trang là loại thông tin nào?",
          y: ["văn bản", "bìa vở", "siêu liên kết"],
          dung: 0
        },
        {
          hoi: "Chỗ bấm để sang trang khác là loại nào?",
          y: ["hình ảnh", "siêu liên kết", "âm thanh"],
          dung: 1
        }
      ]
    },
    dapAnThay: "Ba chỗ đầu: văn bản, hình ảnh, âm thanh, đổi thứ tự vẫn đúng. Chỗ bấm sang trang khác: siêu liên kết. Từ không dùng: bìa vở."
  });
})();
