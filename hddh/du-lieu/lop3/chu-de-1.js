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
      hinh: "ao-mua",
      mucTieu: "Em chỉ ra được thông tin dùng để quyết định có mang áo mưa hay không.",
      nangLuc: ["1.3.CB1a", "3.A1.1.a"],
      chuanBi: "Máy chiếu. Phiếu phát sau khi cả lớp đã chốt trên màn hình.",
      buocThay: [
        "Kể: cả lớp sắp ra về, ngoài cửa sổ mây đen kéo đến.",
        "Mời vài em chọn một ý và nói vì sao, rồi bấm Chốt đáp án.",
        "Hiện đáp án. Hỏi mây đen cho biết việc gì sắp xảy ra."
      ],
      buocTro: [
        "Nhìn mây đen ngoài cửa sổ trên hình.",
        "Chọn tin giúp mình quyết định có mang áo mưa.",
        "Nói tin ấy báo một việc sắp xảy ra, không phải màu của áo."
      ],
      cauHoi: [
        "Mây đen cho cả lớp biết việc gì sắp xảy ra?",
        "Hôm qua em đã dùng tin nào để chọn áo đi học?"
      ],
      sanPham: "Cả lớp thống nhất một ý đúng trên màn hình.",
      hoTro: "Nhắc: áo mưa chỉ cần khi trời sắp mưa. Hỏi em câu nào nói về trời.",
      moRong: "Em nói thêm một tin khác cũng giúp quyết định mang áo mưa, ví dụ giờ tan học.",
      dang: "chon-dap-an",
      tuongTac: {
        de: "Cả lớp sắp ra về. Ngoài cửa sổ mây đen kéo đến. Tin nào giúp các em quyết định có mang áo mưa?",
        luaChon: [
          { id: "a", text: "Mây đen thường báo trời sắp mưa." },
          { id: "b", text: "Mây đen chỉ để nhìn cho vui." },
          { id: "c", text: "Em thích áo mưa nên cứ mang theo." },
          { id: "d", text: "Mây đen nghĩa là trời đang nắng to." }
        ],
        dung: "a"
      },
      phieu: {
        huongDan: "Khoanh vào thông tin giúp em quyết định.",
        cau: [
          {
            hoi: "Em sắp ra về. Tin nào giúp em quyết định có đội mũ?",
            y: ["Mũ đỏ là màu em thích.", "Nắng gắt bên ngoài.", "Trời râm thì đội mũ cho có."],
            dung: 1
          },
          { hoi: "Viết một tin giúp em quyết định mang sách Toán.", mo: true, cham: "Chấp nhận câu cho biết em cần sách Toán, ví dụ ngày mai có tiết Toán." }
        ]
      },
      dapAnThay: "Màn chiếu: Mây đen thường báo trời sắp mưa.\nPhiếu câu 1: Nắng gắt bên ngoài.\nPhiếu câu 2: Câu mở. Chấp nhận câu cho biết em cần sách Toán, ví dụ ngày mai có tiết Toán."
    },
    {
      ma: "L3-T01-02",
      ten: "Tách tin và quyết định",
      lop: 3,
      tuan: 1,
      chuDe: C1,
      bai: "Bài 1. Thông tin và quyết định (tiết 1/2)",
      giaiDoan: "kham-pha",
      phut: 8,
      hinhThuc: "nhom",
      loaiTiet: "LT",
      may: false,
      hinh: "ra-san",
      mucTieu: "Em phân biệt được câu cho biết một sự việc và câu nói lên việc mình chọn làm.",
      nangLuc: ["1.3.CB1a"],
      chuanBi: "Máy chiếu. Mỗi nhóm một phiếu sau phần chiếu.",
      buocThay: [
        "Nêu tình huống: tiết sau cả lớp ra sân, sân vừa được tưới.",
        "Các nhóm lần lượt xếp một câu vào Là thông tin hoặc Là quyết định.",
        "Chốt đáp án. Nhắc: tin cho biết việc đã có, quyết định là việc mình chọn làm."
      ],
      buocTro: [
        "Đọc câu trong nhóm.",
        "Hỏi nhau: câu này chỉ cho biết, hay nói mình sẽ làm gì?",
        "Xếp câu vào một nhóm và sửa trước khi thầy chốt."
      ],
      cauHoi: [
        "Câu nào chỉ cho biết sự việc, chưa nói mình sẽ làm gì?",
        "Tổ em sẽ ngồi chỗ nào khi sân vừa được tưới?"
      ],
      sanPham: "Sáu câu đứng đúng nhóm trên màn hình.",
      hoTro: "Với em còn phân vân, hỏi: câu này đã xảy ra rồi, hay là việc em chọn làm?",
      moRong: "Nhóm thêm một quyết định khác cho buổi ra sân, không dùng lại câu trên thẻ.",
      dang: "phan-loai",
      tuongTac: {
        de: "Tiết sau cả lớp ra sân. Câu nào là tin, câu nào là quyết định?",
        nhom: [
          { id: "tin", ten: "Là thông tin" },
          { id: "qd", ten: "Là quyết định" }
        ],
        the: [
          { id: "1", text: "Trời đang nắng.", nhom: "tin" },
          { id: "2", text: "Cô báo tiết sau ra sân.", nhom: "tin" },
          { id: "3", text: "Sân trường vừa được tưới.", nhom: "tin" },
          { id: "4", text: "Em đội mũ khi ra sân.", nhom: "qd" },
          { id: "5", text: "Tổ em ngồi dưới bóng cây.", nhom: "qd" },
          { id: "6", text: "Cả lớp mang bình nước.", nhom: "qd" }
        ]
      },
      phieu: {
        huongDan: "Đánh dấu mỗi câu vào đúng một cột.",
        cau: [
          {
            hoi: "Câu nào là quyết định?",
            y: ["Trời đang nắng.", "Em đội mũ khi ra sân.", "Sân vừa được tưới."],
            dung: 1
          }
        ]
      },
      dapAnThay: "Trời đang nắng. — Là thông tin\nCô báo tiết sau ra sân. — Là thông tin\nSân trường vừa được tưới. — Là thông tin\nEm đội mũ khi ra sân. — Là quyết định\nTổ em ngồi dưới bóng cây. — Là quyết định\nCả lớp mang bình nước. — Là quyết định"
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
      hinh: "sach-cap",
      mucTieu: "Em xếp đúng thứ tự từ lúc nhận tin đến lúc làm được việc với quyển Tiếng Việt.",
      nangLuc: ["1.3.CB1a", "1.2CB1a"],
      chuanBi: "Máy chiếu. Phiếu in cho từng cặp sau phần chiếu.",
      buocThay: [
        "Kể: bạn cùng bàn quên sách Tiếng Việt ở nhà, tiết học sắp bắt đầu.",
        "Các cặp đưa bốn bước về đúng thứ tự rồi nói lại cho lớp.",
        "Chốt đáp án. Nhắc việc nghe tin đứng trước việc mở sách."
      ],
      buocTro: [
        "Đọc bốn bước đang bị xáo.",
        "Bàn với bạn bước nào phải xảy ra trước.",
        "Bấm Lên hoặc Xuống cho đến khi kể được một mạch."
      ],
      cauHoi: [
        "Bạn quên sách thì việc nào phải làm trước khi mở bài?",
        "Em và bạn còn cách nào khác để vẫn học được bài hôm nay?"
      ],
      sanPham: "Bốn bước đúng thứ tự trên màn hình.",
      hoTro: "Hỏi: em có thể mở đúng bài khi chưa biết bạn quên sách không?",
      moRong: "Cặp kể thêm một bước nếu trong cặp cũng không còn quyển nào.",
      dang: "sap-thu-tu",
      tuongTac: {
        de: "Bạn cùng bàn quên sách Tiếng Việt ở nhà. Hãy xếp lại các bước để cả hai vẫn học được.",
        muc: [
          { id: "1", text: "Nghe bạn nói quên sách ở nhà." },
          { id: "2", text: "Xem trong cặp mình còn quyển Tiếng Việt." },
          { id: "3", text: "Quyết định dùng chung một quyển." },
          { id: "4", text: "Mở sách ra đúng bài hôm nay." }
        ]
      },
      phieu: {
        huongDan: "Đánh số thứ tự, việc làm trước ghi số 1.",
        cau: [
          { hoi: "Nghe bạn nói quên sách ở nhà.", y: ["1", "2", "3", "4"], dung: 0 },
          { hoi: "Xem trong cặp mình còn quyển Tiếng Việt.", y: ["1", "2", "3", "4"], dung: 1 },
          { hoi: "Quyết định dùng chung một quyển.", y: ["1", "2", "3", "4"], dung: 2 },
          { hoi: "Mở sách ra đúng bài hôm nay.", y: ["1", "2", "3", "4"], dung: 3 },
          { hoi: "Kể một lần em nhận một tin rồi mới quyết định việc làm.", mo: true, cham: "Chấp nhận một việc em làm sau khi nghe tin." }
        ]
      },
      dapAnThay: "Nghe bạn nói quên sách ở nhà. là 1\nXem trong cặp mình còn quyển Tiếng Việt. là 2\nQuyết định dùng chung một quyển. là 3\nMở sách ra đúng bài hôm nay. là 4\nCâu mở. Chấp nhận một việc em làm sau khi nghe tin."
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
      hinh: "lop-nhin",
      mucTieu: "Em nhận ra bộ phận đang cho cả lớp xem tranh và biết nhờ thầy khi cần mở tranh.",
      nangLuc: ["4.1.CB1a", "3.C1.2.a"],
      chuanBi: "Máy chiếu. Một máy trong lớp để chỉ màn hình, không cần bật máy của em.",
      buocThay: [
        "Dẫn: thầy muốn cả lớp cùng xem một bức tranh phong cảnh.",
        "Để lớp chọn bộ phận đang cho mọi người nhìn thấy tranh.",
        "Nếu tranh chưa hiện, dẫn về việc ngồi vào chỗ và nhờ thầy mở."
      ],
      buocTro: [
        "Nhìn hình ba bạn đang hướng về phía máy.",
        "Chọn bộ phận giúp cả lớp nhìn thấy tranh.",
        "Chọn việc làm khi tranh chưa hiện trên màn hình."
      ],
      cauHoi: [
        "Tranh hiện ở bộ phận nào để cả lớp cùng nhìn?",
        "Vì sao em không tự vẽ thêm lên màn hình?"
      ],
      sanPham: "Cả lớp đi đến cách nhờ thầy mở tranh.",
      hoTro: "Chỉ vào màn hình trên hình. Hỏi: mắt các bạn đang nhìn về đâu?",
      moRong: "Em kể tên một bộ phận khác của máy và nói bộ phận đó không dùng để xem tranh.",
      dang: "tinh-huong",
      tuongTac: {
        boiCanh: "Thầy muốn cả lớp cùng xem một bức tranh. Em đứng cạnh máy.",
        buoc: [
          {
            id: "b1",
            hoi: "Bộ phận nào đang cho cả lớp nhìn thấy tranh?",
            luaChon: [
              { id: "a", text: "Màn hình.", dung: true, di: "b2" },
              { id: "b", text: "Thùng máy.", dung: false, di: "sai-thung" },
              { id: "c", text: "Chuột.", dung: false, di: "sai-chuot" }
            ]
          },
          {
            id: "b2",
            hoi: "Tranh chưa hiện. Em làm gì?",
            luaChon: [
              { id: "a", text: "Ngồi vào chỗ và nhờ thầy mở tranh.", dung: true, di: "xong" },
              { id: "b", text: "Vặn loa cho thật to.", dung: false, di: "sai-loa" },
              { id: "c", text: "Lấy bút vẽ lên màn hình.", dung: false, di: "sai-but" }
            ]
          }
        ],
        ket: {
          xong: { dung: true, text: "Cả lớp nhìn màn hình và chờ thầy mở tranh." },
          "sai-thung": { dung: false, text: "Thùng máy không phải chỗ cả lớp nhìn tranh. Chọn lại." },
          "sai-chuot": { dung: false, text: "Chuột không hiện tranh cho cả lớp. Chọn lại." },
          "sai-loa": { dung: false, text: "Loa không làm tranh hiện ra. Hãy nhờ thầy." },
          "sai-but": { dung: false, text: "Không vẽ lên màn hình. Hãy ngồi vào chỗ và nhờ thầy." }
        }
      },
      phieu: {
        huongDan: "Khoanh việc em làm trong từng tình huống.",
        cau: [
          {
            hoi: "Bộ phận nào đang cho cả lớp nhìn thấy tranh?",
            y: ["Màn hình.", "Thùng máy.", "Chuột."],
            dung: 0
          },
          {
            hoi: "Tranh chưa hiện. Em làm gì?",
            y: ["Ngồi vào chỗ và nhờ thầy mở tranh.", "Vặn loa cho thật to.", "Lấy bút vẽ lên màn hình."],
            dung: 0
          }
        ]
      },
      dapAnThay: "Bước 1: Màn hình.\nBước 2: Ngồi vào chỗ và nhờ thầy mở tranh."
    }
  );
})();
