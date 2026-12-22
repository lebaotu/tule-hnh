(function () {
  "use strict";
  window.HDDH_DU_LIEU = window.HDDH_DU_LIEU || [];
  window.HDDH_DU_LIEU.push({
    ma: "L5-T09-01",
    ten: "Đọc thẻ bài hát",
    lop: 5,
    tuan: 9,
    chuDe: "Chủ đề 4. Đạo đức, pháp luật và văn hoá trong môi trường số",
    bai: "Bài 5. Bản quyền nội dung thông tin (tiết 1/2)",
    giaiDoan: "van-dung",
    phut: 10,
    hinhThuc: "cap",
    loaiTiet: "LT",
    may: false,
    hinh: "the-bai-hat",
    mucTieu: "Em đọc được thẻ nguồn của một bài hát và biết ghi tên tác giả khi dùng lại.",
    nangLuc: ["3.3.CB2a", "5.B1.1.b"],
    chuanBi: "Máy chiếu. Phiếu có thẻ mẫu cho từng cặp.",
    buocThay: [
      "Giao việc: cặp chuẩn bị một bài hát cho tiết chào cờ. Thẻ mẫu để sẵn suốt các bước.",
      "Bước kiểm quyền đứng trước bước ghi nguồn.",
      "Chỉ cho sang bước sau khi cặp chọn đúng việc của bước đang làm."
    ],
    buocTro: [
      "Đọc thẻ trước khi chọn.",
      "Xem dòng cho phép trước khi ghi nguồn.",
      "Giữ thẻ trong tầm mắt đến bước cuối."
    ],
    cauHoi: [
      "Thẻ cho phép dùng bài hát này ở đâu?",
      "Nếu muốn dùng bài này trong tiết chào cờ, em cần ghi những gì?"
    ],
    sanPham: "Cặp kiểm được quyền dùng trong tiết chào cờ rồi mới ghi nguồn.",
    hoTro: "Chỉ vào dòng Cho phép nếu cặp chưa thấy. Hỏi dòng đó cho dùng ở đâu.",
    moRong: "Nếu bài hát chưa được phép sử dụng, em không đưa vào tiết chào cờ của lớp.",
    dang: "thuc-hanh",
    tuongTac: {
      de: "Cặp em được giao một bài hát cho tiết chào cờ. Hãy kiểm quyền dùng trước, rồi mới ghi nguồn. Thẻ mẫu luôn để trước mặt.",
      the: "Bài hát: Chào buổi học\nTác giả: Câu lạc bộ Âm nhạc\nNguồn: Trang nhạc của nhà trường\nCho phép: Dùng trong tiết chào cờ nếu ghi nguồn.",
      buoc: [
        {
          id: "1",
          ten: "Xem tên bài",
          huongDan: "Đọc dòng tên bài trên thẻ.",
          hoi: "Bài hát tên là gì?",
          luaChon: [
            { id: "a", text: "Chào buổi học." },
            { id: "b", text: "Bài hát không tên." }
          ],
          dung: "a"
        },
        {
          id: "2",
          ten: "Xem tác giả",
          huongDan: "Đọc dòng tác giả trên thẻ.",
          hoi: "Ai là tác giả?",
          luaChon: [
            { id: "a", text: "Câu lạc bộ Âm nhạc." },
            { id: "b", text: "Không có ai làm." }
          ],
          dung: "a"
        },
        {
          id: "3",
          ten: "Kiểm quyền sử dụng",
          huongDan: "Đọc dòng cho phép trên thẻ, trước khi ghi nguồn.",
          hoi: "Thẻ cho phép dùng bài này ở đâu?",
          luaChon: [
            { id: "a", text: "Dùng trong tiết chào cờ nếu ghi nguồn." },
            { id: "b", text: "Dùng ở mọi nơi, không cần ghi nguồn." }
          ],
          dung: "a"
        },
        {
          id: "4",
          ten: "Ghi nguồn",
          huongDan: "Đã thấy thẻ cho phép. Giờ đọc dòng nguồn.",
          hoi: "Em ghi gì khi dùng bài này trong tiết chào cờ?",
          luaChon: [
            { id: "a", text: "Tên bài, tác giả và nguồn." },
            { id: "b", text: "Chỉ ghi em thích bài hát." }
          ],
          dung: "a"
        }
      ]
    },
    phieu: {
      huongDan: "Đọc thẻ. Khoanh câu trả lời. Câu cuối viết ngắn.",
      cau: [
        {
          hoi: "Bài hát tên là gì?",
          y: ["Chào buổi học.", "Bài hát không tên."],
          dung: 0
        },
        {
          hoi: "Ai là tác giả?",
          y: ["Câu lạc bộ Âm nhạc.", "Không có ai làm."],
          dung: 0
        },
        {
          hoi: "Thẻ cho phép dùng bài này ở đâu?",
          y: ["Dùng trong tiết chào cờ nếu ghi nguồn.", "Dùng ở mọi nơi, không cần ghi nguồn."],
          dung: 0
        },
        {
          hoi: "Nếu muốn dùng bài hát này trong tiết chào cờ, em ghi những gì?",
          mo: true,
          cham: "Chấp nhận câu ghi tên bài, tên tác giả và nguồn trên thẻ. Chỉ chấm khi thẻ cho phép dùng trong tiết chào cờ."
        }
      ]
    },
    dapAnThay: "Bước 1: Chào buổi học.\nBước 2: Câu lạc bộ Âm nhạc.\nBước 3: Dùng trong tiết chào cờ nếu ghi nguồn.\nBước 4: Tên bài, tác giả và nguồn.\nCâu mở. Chấp nhận câu ghi tên bài, tên tác giả và nguồn trên thẻ. Chỉ chấm khi thẻ cho phép dùng trong tiết chào cờ."
  });
})();
