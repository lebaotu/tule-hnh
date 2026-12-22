(function () {
  "use strict";
  window.HDDH_DU_LIEU = window.HDDH_DU_LIEU || [];
  window.HDDH_DU_LIEU.push({
    ma: "L5-T07-01",
    ten: "Cất tệp vào đúng thư mục",
    lop: 5,
    tuan: 7,
    chuDe: "Chủ đề 3. Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin",
    bai: "Bài 4. Cây thư mục (tiết 1/2)",
    giaiDoan: "luyen-tap",
    phut: 8,
    hinhThuc: "nhom",
    loaiTiet: "LT",
    may: false,
    hinh: "tu-thu-muc",
    mucTieu: "Em đặt được mỗi tệp vào đúng thư mục con trong cây thư mục của lớp.",
    nangLuc: ["1.3.CB2a"],
    chuanBi: "Máy chiếu. Phiếu cây thư mục cho từng nhóm.",
    buocThay: [
      "Chỉ tủ hồ sơ: Máy của lớp có thư mục Học tập và Sinh hoạt, bên trong còn thư mục con.",
      "Nhóm chọn một tệp rồi bấm thư mục con sẽ chứa tệp. Không đặt ở gốc hay thư mục cha.",
      "Chốt đáp án và đọc lại đường đi của một tệp."
    ],
    buocTro: [
      "Đọc tên tệp và đoán nó là ảnh, văn bản hay nhạc.",
      "Mở đúng nhánh rồi chọn thư mục con.",
      "Bấm tệp đã đặt nếu muốn chuyển chỗ trước khi thầy chốt."
    ],
    cauHoi: [
      "Tệp ảnh sân trường nên nằm trong thư mục nào?",
      "Vì sao không đặt tệp ngay trong thư mục Học tập?"
    ],
    sanPham: "Bốn tệp nằm đúng thư mục con.",
    hoTro: "Với tệp ảnh, hỏi: trong Học tập có thư mục con nào dành cho ảnh?",
    moRong: "Nhóm đặt tên một thư mục con nữa cho Sinh hoạt và nói tệp nào sẽ để ở đó.",
    dang: "so-do-cay",
    tuongTac: {
      de: "Tủ hồ sơ của lớp có thư mục lồng nhau. Hãy cất mỗi tệp vào đúng thư mục con.",
      goc: {
        id: "may",
        ten: "Máy của lớp",
        con: [
          {
            id: "hoc",
            ten: "Học tập",
            con: [
              { id: "anh", ten: "Ảnh", con: [] },
              { id: "van", ten: "Văn bản", con: [] }
            ]
          },
          {
            id: "sinh",
            ten: "Sinh hoạt",
            con: [
              { id: "nhac", ten: "Nhạc", con: [] }
            ]
          }
        ]
      },
      tep: [
        { id: "s1", ten: "Ảnh sân trường", dung: "anh" },
        { id: "s2", ten: "Ảnh bàn học", dung: "anh" },
        { id: "s3", ten: "Thư cảm ơn cô", dung: "van" },
        { id: "s4", ten: "Bản nhạc chào cờ", dung: "nhac" }
      ]
    },
    phieu: {
      huongDan: "Viết tên tệp dưới đúng thư mục con.",
      cau: [
        {
          hoi: "Ảnh sân trường nằm trong thư mục nào?",
          y: ["Ảnh", "Văn bản", "Nhạc"],
          dung: 0
        },
        {
          hoi: "Bản nhạc chào cờ nằm trong thư mục nào?",
          y: ["Ảnh", "Văn bản", "Nhạc"],
          dung: 2
        }
      ]
    },
    dapAnThay: "Ảnh sân trường — Ảnh\nẢnh bàn học — Ảnh\nThư cảm ơn cô — Văn bản\nBản nhạc chào cờ — Nhạc\nKhông đặt ở Máy của lớp, Học tập hay Sinh hoạt."
  });
})();
