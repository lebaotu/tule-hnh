(function () {
  "use strict";
  window.HDDH_DU_LIEU = window.HDDH_DU_LIEU || [];
  var C1 = "Chủ đề 1. Máy tính và em";
  window.HDDH_DU_LIEU.push(
    {
      ma: "L3-T01-01",
      ten: "Tin giúp chọn áo mưa",
      lop: 3,
      tuan: 1,
      chuDe: C1,
      bai: "Bài 1. Thông tin và quyết định (tiết 1/2)",
      giaiDoan: "khoi-dong",
      phut: 5,
      hinhThuc: "ca-lop",
      loaiTiet: "LT",
      may: false,
      mucTieu: "Em chỉ ra được thông tin dùng để quyết định có mang áo mưa hay không.",
      nangLuc: ["1.3.CB1a", "3.A1.1.a"],
      chuanBi: "Máy chiếu. Phiếu phát sau khi cả lớp đã chốt trên màn hình.",
      buocThay: [
        "Chiếu câu hỏi và đọc một lần.",
        "Mời vài em nói số mình chọn, rồi bấm Chốt đáp án.",
        "Hiện đáp án và hỏi vì sao ý đó giúp mình quyết định."
      ],
      buocTro: [
        "Nghe câu hỏi.",
        "Chọn một ý và giơ số ngón tay tương ứng.",
        "Nói tin ấy cho biết việc gì sắp xảy ra."
      ],
      cauHoi: [
        "Tin này cho em biết việc gì sắp xảy ra?",
        "Câu mở: Ở nhà, em từng dùng tin gì để quyết định một việc?"
      ],
      sanPham: "Cả lớp thống nhất một ý đúng trên màn hình.",
      hoTro: "Nhắc: áo mưa chỉ cần khi trời sắp mưa. Hỏi em câu nào nói về trời.",
      moRong: "Em nói thêm một tin khác cũng giúp quyết định mang áo mưa, ví dụ tin về giờ ra về.",
      dang: "chon-dap-an",
      tuongTac: {
        de: "Sáng nay bầu trời đầy mây đen. Tin nào giúp em quyết định có mang áo mưa?",
        luaChon: [
          { id: "a", text: "Mây đen thường báo trời sắp mưa." },
          { id: "b", text: "Áo mưa của em màu vàng." },
          { id: "c", text: "Cặp sách để dưới bàn." },
          { id: "d", text: "Quyển Tiếng Việt khá dày." }
        ],
        dung: "a"
      },
      phieu: {
        huongDan: "Khoanh vào thông tin giúp em quyết định.",
        cau: [
          {
            hoi: "Em sắp ra về. Tin nào giúp em quyết định có đội mũ?",
            y: ["Mũ của em màu đỏ.", "Nắng gắt bên ngoài.", "Mũ đang để trên móc."],
            dung: 1
          },
          { hoi: "Viết một tin giúp em quyết định mang sách Toán.", mo: true }
        ]
      },
      dapAnThay: "Màn chiếu: Mây đen thường báo trời sắp mưa.\nPhiếu câu 1: Nắng gắt bên ngoài.\nPhiếu câu 2: Câu mở. Chấp nhận câu cho biết em cần sách Toán, ví dụ ngày mai có tiết Toán."
    },
    {
      ma: "L3-T01-02",
      ten: "Tin và đồ vật",
      lop: 3,
      tuan: 1,
      chuDe: C1,
      bai: "Bài 1. Thông tin và quyết định (tiết 1/2)",
      giaiDoan: "kham-pha",
      phut: 8,
      hinhThuc: "nhom",
      loaiTiet: "LT",
      may: false,
      mucTieu: "Em xếp được mỗi mẫu vào đúng một nhóm: lời cho biết một việc, hoặc một đồ vật.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu. Mỗi nhóm một phiếu sau phần chiếu.",
      buocThay: [
        "Đọc hai tên nhóm: Là thông tin và Là đồ vật.",
        "Để các nhóm lần lượt xếp một thẻ, rồi cả lớp nhìn lại.",
        "Chốt đáp án. Nhắc: lời cho biết một việc là thông tin, cái em cầm được là đồ vật."
      ],
      buocTro: [
        "Đọc thẻ trong nhóm.",
        "Cùng chọn nhóm cho thẻ và nói một câu vì sao.",
        "Sửa thẻ xếp nhầm trước khi thầy chốt."
      ],
      cauHoi: [
        "Câu này cho em biết một việc, hay chỉ là tên một đồ vật?",
        "Câu mở: Trên bàn em có đồ vật nào?"
      ],
      sanPham: "Sáu thẻ đứng đúng nhóm trên màn hình.",
      hoTro: "Với em còn phân vân, hỏi: em có cầm được nó trong tay không? Cầm được thì là đồ vật.",
      moRong: "Nhóm đặt thêm một câu thông tin về tiết học ngày mai, không dùng đồ vật có sẵn trên thẻ.",
      dang: "phan-loai",
      tuongTac: {
        de: "Xếp mỗi thẻ vào đúng một nhóm.",
        nhom: [
          { id: "tin", ten: "Là thông tin" },
          { id: "vat", ten: "Là đồ vật" }
        ],
        the: [
          { id: "1", text: "Chiều nay có mưa", nhom: "tin" },
          { id: "2", text: "Mai được nghỉ học", nhom: "tin" },
          { id: "3", text: "Hôm nay có tiết Tin", nhom: "tin" },
          { id: "4", text: "Cái thước kẻ", nhom: "vat" },
          { id: "5", text: "Chiếc ghế gỗ", nhom: "vat" },
          { id: "6", text: "Hộp phấn trắng", nhom: "vat" }
        ]
      },
      phieu: {
        huongDan: "Khoanh một nhóm cho mỗi dòng.",
        cau: [
          { hoi: "Quyển vở mới.", y: ["Là thông tin", "Là đồ vật"], dung: 1 },
          { hoi: "Cô báo ngày mai kiểm tra miệng.", y: ["Là thông tin", "Là đồ vật"], dung: 0 },
          { hoi: "Kể một đồ vật trên bàn em.", mo: true }
        ]
      },
      dapAnThay: "Chiều nay có mưa — Là thông tin\nMai được nghỉ học — Là thông tin\nHôm nay có tiết Tin — Là thông tin\nCái thước kẻ — Là đồ vật\nChiếc ghế gỗ — Là đồ vật\nHộp phấn trắng — Là đồ vật\nPhiếu: Quyển vở mới. — Là đồ vật\nPhiếu: Cô báo ngày mai kiểm tra miệng. — Là thông tin\nCâu mở. Chấp nhận tên một đồ vật thật trên bàn."
    },
    {
      ma: "L3-T02-01",
      ten: "Từ tin đến việc làm",
      lop: 3,
      tuan: 2,
      chuDe: C1,
      bai: "Bài 1. Thông tin và quyết định (tiết 2/2)",
      giaiDoan: "luyen-tap",
      phut: 7,
      hinhThuc: "cap",
      loaiTiet: "LT",
      may: false,
      mucTieu: "Em sắp đúng bốn bước: nhận tin, nghĩ, quyết định, rồi làm.",
      nangLuc: ["1.3.CB1a", "1.2CB1a"],
      chuanBi: "Máy chiếu. Hai em một cặp, không cần máy.",
      buocThay: [
        "Nêu tin: mai có tiết Tiếng Việt.",
        "Cho các cặp xếp bốn bước trên phiếu nháp, rồi một cặp lên chiếu.",
        "Cả lớp đối chiếu. Chốt khi thứ tự là nghe tin, nghĩ, quyết định, làm."
      ],
      buocTro: [
        "Đọc cả bốn thẻ trước khi xếp.",
        "Thống nhất với bạn thứ tự từ việc đầu đến việc cuối.",
        "Giải thích vì sao việc bỏ sách vào cặp đứng sau quyết định."
      ],
      cauHoi: [
        "Việc nào phải xảy ra trước thì việc sau mới làm được?",
        "Câu mở: Nếu sách đã ở trong cặp từ tối qua, bước nào em không cần làm nữa?"
      ],
      sanPham: "Bốn bước đúng thứ tự trên màn hình.",
      hoTro: "Cho em xếp trước hai mốc: việc nghe tin đứng đầu, việc bỏ sách vào cặp đứng cuối. Rồi mới xếp hai bước giữa.",
      moRong: "Cặp đổi tin thành ngày mai có tiết Toán và nói lại bốn bước bằng lời, không nhìn màn hình.",
      dang: "sap-thu-tu",
      tuongTac: {
        de: "Mai có tiết Tiếng Việt. Xếp các việc từ việc em làm trước.",
        muc: [
          { id: "1", text: "Nghe tin: mai có tiết Tiếng Việt." },
          { id: "2", text: "Nghĩ xem sách Tiếng Việt đang nằm ở đâu." },
          { id: "3", text: "Quyết định mang sách Tiếng Việt." },
          { id: "4", text: "Bỏ sách Tiếng Việt vào cặp." }
        ]
      },
      phieu: {
        huongDan: "Đánh số 1 đến 4. Số 1 là việc làm trước.",
        cau: [
          { hoi: "Lấy áo khoác mặc vào.", y: ["1", "2", "3", "4"], dung: 3 },
          { hoi: "Nghe tin: chiều nay trời lạnh.", y: ["1", "2", "3", "4"], dung: 0 },
          { hoi: "Nghĩ xem áo khoác đang ở nhà hay đã ở trong cặp.", y: ["1", "2", "3", "4"], dung: 1 },
          { hoi: "Quyết định mang áo khoác.", y: ["1", "2", "3", "4"], dung: 2 }
        ]
      },
      dapAnThay: "Nghe tin: mai có tiết Tiếng Việt.\nNghĩ xem sách Tiếng Việt đang nằm ở đâu.\nQuyết định mang sách Tiếng Việt.\nBỏ sách Tiếng Việt vào cặp.\nPhiếu: nghe tin trời lạnh là 1, nghĩ chỗ để áo là 2, quyết định mang áo là 3, lấy áo mặc là 4."
    },
    {
      ma: "L3-T05-01",
      ten: "Cùng xem một bức tranh",
      lop: 3,
      tuan: 5,
      chuDe: C1,
      bai: "Bài 3. Máy tính và em (tiết 1/2)",
      giaiDoan: "van-dung",
      phut: 8,
      hinhThuc: "ca-lop",
      loaiTiet: "LT",
      may: false,
      mucTieu: "Em chỉ được màn hình là nơi cả lớp nhìn tranh và chọn việc nhờ thầy mở tranh.",
      nangLuc: ["4.1.CB1a", "3.C1.2.a"],
      chuanBi: "Máy chiếu. Có thể chỉ vào màn hình, chuột và loa thật trong phòng.",
      buocThay: [
        "Đọc bối cảnh. Nhấn mạnh tranh đang ở trong máy của thầy.",
        "Để cả lớp chọn từng bước. Nếu chọn sai, dừng ở thông báo và làm lại từ đầu.",
        "Khi đi hết đường đúng, mời một em chỉ vào màn hình thật và nói công dụng."
      ],
      buocTro: [
        "Nghe tình huống.",
        "Chọn việc làm và nói vì sao không chọn ý kia.",
        "Nhắc lại: muốn cả lớp nhìn thì dùng màn hình, và nhờ thầy mở."
      ],
      cauHoi: [
        "Bộ phận nào để nhìn, bộ phận nào để nghe?",
        "Câu mở: Em muốn cả lớp xem thêm điều gì trên máy của thầy?"
      ],
      sanPham: "Cả lớp đi đúng hai bước và nói được công dụng của màn hình.",
      hoTro: "Đứng cạnh máy, chỉ lần lượt: đây là màn hình, đây là chuột. Hỏi cả lớp nhìn vào đâu.",
      moRong: "Em chỉ thêm bàn phím và nói một câu: bàn phím dùng để gõ chữ.",
      dang: "tinh-huong",
      tuongTac: {
        boiCanh: "Thầy có một bức tranh trong máy. Cả lớp muốn cùng xem.",
        buoc: [
          {
            id: "b1",
            hoi: "Muốn cả lớp nhìn thấy tranh, em nhờ thầy dùng bộ phận nào?",
            luaChon: [
              { id: "a", text: "Màn hình.", dung: true, di: "b2" },
              { id: "b", text: "Chuột.", dung: false, di: "sai-chuot" },
              { id: "c", text: "Loa máy.", dung: false, di: "sai-loa" }
            ]
          },
          {
            id: "b2",
            hoi: "Em làm gì tiếp?",
            luaChon: [
              { id: "a", text: "Ngồi vào chỗ và nhờ thầy mở tranh.", dung: true, di: "xong" },
              { id: "b", text: "Tự mở thùng máy.", dung: false, di: "sai-thung" },
              { id: "c", text: "Lấy bút vẽ lên mặt kính.", dung: false, di: "sai-but" }
            ]
          }
        ],
        ket: {
          xong: { dung: true, text: "Đúng. Cả lớp nhìn tranh ở màn hình. Em nhờ thầy mở, không tự mở máy." },
          "sai-chuot": { dung: false, text: "Chuột dùng để điều khiển. Cả lớp nhìn tranh ở màn hình." },
          "sai-loa": { dung: false, text: "Loa phát tiếng. Muốn nhìn tranh thì dùng màn hình." },
          "sai-thung": { dung: false, text: "Thùng máy do thầy phụ trách. Em ngồi vào chỗ và nhờ thầy." },
          "sai-but": { dung: false, text: "Không vẽ lên mặt kính. Màn hình là để nhìn." }
        }
      },
      phieu: {
        huongDan: "Khoanh việc phù hợp.",
        cau: [
          {
            hoi: "Cả lớp muốn nghe một bài hát. Em nhờ thầy dùng bộ phận nào?",
            y: ["Màn hình.", "Loa máy.", "Thùng máy."],
            dung: 1
          },
          {
            hoi: "Em muốn cả lớp xem ảnh. Việc nào nên làm?",
            y: ["Tự tháo dây màn hình.", "Nhờ thầy mở ảnh.", "Vẽ lên mặt kính."],
            dung: 1
          },
          { hoi: "Kể một việc em muốn nhờ máy tính làm ở lớp.", mo: true }
        ]
      },
      dapAnThay: "Màn hình.\nNgồi vào chỗ và nhờ thầy mở tranh.\nPhiếu câu 1: Loa máy.\nPhiếu câu 2: Nhờ thầy mở ảnh.\nCâu mở. Chấp nhận một việc nhìn, nghe hoặc soạn được trên máy ở lớp."
    }
  );
})();
