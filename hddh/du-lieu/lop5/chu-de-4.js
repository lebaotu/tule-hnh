(function () {
  "use strict";
  window.HDDH_DU_LIEU = window.HDDH_DU_LIEU || [];
  window.HDDH_DU_LIEU.push({
    ma: "L5-T09-01",
    ten: "Dùng bài hát cho bài tập",
    lop: 5,
    tuan: 9,
    chuDe: "Chủ đề 4. Đạo đức, pháp luật và văn hoá trong môi trường số",
    bai: "Bài 5. Bản quyền nội dung thông tin (tiết 1/2)",
    giaiDoan: "van-dung",
    phut: 10,
    hinhThuc: "cap",
    loaiTiet: "LT",
    may: false,
    mucTieu: "Em làm đủ ba bước: xem tên tác giả, xem điều kiện dùng, rồi ghi nguồn trước khi đưa bài hát vào bài tập.",
    nangLuc: ["3.3.CB2a", "5.B1.1.b"],
    chuanBi: "Máy chiếu. Thẻ trong hoạt động chỉ để tập, không mở bài hát trên mạng.",
    buocThay: [
      "Nói rõ thẻ là mẫu để tập, không phải một bài hát có thật.",
      "Để từng cặp làm một bước. Sai thì ở lại bước đó, không nhảy bước.",
      "Khi xong, một em đọc dòng nguồn sẽ ghi ở cuối bài tập."
    ],
    buocTro: [
      "Đọc cả thẻ trước khi chọn.",
      "Chọn ý và nói điều kiện được dùng là gì.",
      "Viết với bạn một dòng nguồn đủ tên bài, tên tác giả và nguồn."
    ],
    cauHoi: [
      "Thẻ cho phép dùng khi em làm thêm việc gì?",
      "Câu mở: Nếu không thấy tên tác giả, em sẽ hỏi ai trước khi dùng?"
    ],
    sanPham: "Cặp hoàn thành ba bước và có một dòng nguồn đủ ý.",
    hoTro: "Đọc to dòng Cho phép. Gạch sẵn cụm ghi tên tác giả và nguồn để em thấy điều kiện.",
    moRong: "Nếu thẻ ghi không có bản quyền và cấm dùng, em nói mình sẽ không đưa bài hát vào bài tập.",
    dang: "thuc-hanh",
    tuongTac: {
      de: "Làm lần lượt với thẻ mẫu. Thẻ này chỉ để tập, không phải bài hát có thật.",
      buoc: [
        {
          id: "1",
          ten: "Xem tác giả",
          huongDan: "Đọc thẻ từ trên xuống. Tìm dòng tác giả và dòng nguồn.",
          the: "Thẻ mẫu\nBài hát: Chào buổi học\nTác giả: Câu lạc bộ Âm nhạc\nNguồn: Trang nhạc của nhà trường\nCho phép: Dùng trong bài tập trên lớp nếu ghi tên tác giả và nguồn.",
          hoi: "Trên thẻ này, em thấy gì?",
          luaChon: [
            { id: "a", text: "Có tên tác giả và có nguồn." },
            { id: "b", text: "Không có dòng nào về tác giả." },
            { id: "c", text: "Thẻ chỉ có một bức ảnh." }
          ],
          dung: "a"
        },
        {
          id: "2",
          ten: "Xem điều kiện dùng",
          huongDan: "Đọc dòng Cho phép trên thẻ.",
          hoi: "Em có được đưa bài hát này vào bài tập của lớp không?",
          luaChon: [
            { id: "a", text: "Được, nếu em ghi tên tác giả và nguồn." },
            { id: "b", text: "Được, rồi xoá tên tác giả cho gọn." },
            { id: "c", text: "Không bao giờ được dùng bài hát ở lớp." }
          ],
          dung: "a"
        },
        {
          id: "3",
          ten: "Ghi vào bài",
          huongDan: "Viết dòng nguồn ở cuối bài tập.",
          hoi: "Em ghi gì ở cuối bài?",
          luaChon: [
            { id: "a", text: "Tên bài hát, tên tác giả và nguồn." },
            { id: "b", text: "Chỉ ghi lấy trên mạng." },
            { id: "c", text: "Không cần ghi thêm gì." }
          ],
          dung: "a"
        }
      ]
    },
    phieu: {
      huongDan: "Đọc thẻ mẫu ở trên lớp rồi khoanh.",
      cau: [
        {
          hoi: "Muốn dùng bài hát trong thẻ cho bài tập, em phải làm gì?",
          y: ["Ghi tên tác giả và nguồn.", "Xoá dòng tác giả.", "Chỉ ghi lấy trên mạng."],
          dung: 0
        },
        { hoi: "Vì sao em không dùng một bài khi không biết ai là tác giả?", mo: true }
      ]
    },
    dapAnThay: "Có tên tác giả và có nguồn.\nĐược, nếu em ghi tên tác giả và nguồn.\nTên bài hát, tên tác giả và nguồn.\nPhiếu câu 1: Ghi tên tác giả và nguồn.\nCâu mở. Chấp nhận ý: chưa rõ người làm ra thì chưa đủ điều kiện để dùng."
  });
})();
