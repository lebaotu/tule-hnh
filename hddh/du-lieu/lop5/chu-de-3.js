(function () {
  "use strict";
  window.HDDH_DU_LIEU = window.HDDH_DU_LIEU || [];
  window.HDDH_DU_LIEU.push({
    ma: "L5-T07-01",
    ten: "Bỏ tệp vào đúng cành",
    lop: 5,
    tuan: 7,
    chuDe: "Chủ đề 3. Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin",
    bai: "Bài 4. Cây thư mục (tiết 1/2)",
    giaiDoan: "luyen-tap",
    phut: 8,
    hinhThuc: "nhom",
    loaiTiet: "LT",
    may: false,
    mucTieu: "Em đặt đúng bốn tệp vào thư mục tương ứng trên sơ đồ cây.",
    nangLuc: ["1.3.CB2a"],
    chuanBi: "Máy chiếu. Sơ đồ vẽ trên hoạt động, chưa cần mở thư mục thật.",
    buocThay: [
      "Chỉ gốc cây và ba cành. Nhắc không đặt tệp ở gốc.",
      "Mỗi nhóm đặt một tệp và nói vì sao chọn cành đó.",
      "Chốt. Đọc lại đường đi: gốc, rồi cành, rồi tên tệp."
    ],
    buocTro: [
      "Đọc tên tệp và tìm cành cùng loại.",
      "Đặt tệp và đọc đường đi từ gốc đến tệp.",
      "Kiểm tra lại tệp của nhóm khác trước khi thầy chốt."
    ],
    cauHoi: [
      "Tệp này là ảnh, bản nhạc, hay thư?",
      "Câu mở: Nếu có thêm tệp lời chào, em sẽ tạo cành mới hay dùng cành Văn bản?"
    ],
    sanPham: "Bốn tệp nằm đúng thư mục trên sơ đồ.",
    hoTro: "Đọc giúp tên tệp và khoanh một chữ chính: ảnh, nhạc, hoặc thư. Rồi mới tìm cành có chữ đó.",
    moRong: "Nhóm thêm một tệp mới và nói nó nằm ở cành nào, vì sao không để ở gốc.",
    dang: "so-do-cay",
    tuongTac: {
      de: "Đặt mỗi tệp vào đúng thư mục. Đọc tên tệp rồi chọn cành.",
      goc: {
        id: "may",
        ten: "Máy của lớp",
        con: [
          { id: "anh", ten: "Ảnh", con: [] },
          { id: "nhac", ten: "Nhạc", con: [] },
          { id: "van", ten: "Văn bản", con: [] }
        ]
      },
      tep: [
        { id: "1", ten: "Ảnh sân trường", dung: "anh" },
        { id: "2", ten: "Ảnh bàn học", dung: "anh" },
        { id: "3", ten: "Bản nhạc của lớp", dung: "nhac" },
        { id: "4", ten: "Thư cảm ơn cô", dung: "van" }
      ]
    },
    phieu: {
      huongDan: "Viết tên thư mục cho mỗi tệp: Ảnh, Nhạc hoặc Văn bản.",
      cau: [
        { hoi: "Ảnh cổng trường", y: ["Ảnh", "Nhạc", "Văn bản"], dung: 0 },
        { hoi: "Bản nhạc ra chơi", y: ["Ảnh", "Nhạc", "Văn bản"], dung: 1 },
        { hoi: "Thư mời họp phụ huynh", y: ["Ảnh", "Nhạc", "Văn bản"], dung: 2 }
      ]
    },
    dapAnThay: "Ảnh sân trường — Ảnh\nẢnh bàn học — Ảnh\nBản nhạc của lớp — Nhạc\nThư cảm ơn cô — Văn bản\nPhiếu: Ảnh cổng trường — Ảnh\nPhiếu: Bản nhạc ra chơi — Nhạc\nPhiếu: Thư mời họp phụ huynh — Văn bản"
  });
})();
