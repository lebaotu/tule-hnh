/* =====================================================================
   DANH SÁCH CÁC TRANG VŨ TRỤ — tệp dùng chung ở gốc tule-hnh
   Thanh chuyển nhanh của COSPUTER / ALGOVERSE / ROBOVERSE (và Đấu trường)
   tự đọc danh sách này. Thứ tự trong danh sách = thứ tự hiện trên thanh.

   CÁCH THÊM SẢN PHẨM THỨ 4 (chỉ thêm đúng 1 dòng):
   Thêm một dòng mới vào danh sách dưới đây, theo đúng mẫu:
       { slug: "dataverse", name: "DATAVERSE" },
   trong đó slug là tên thư mục của sản phẩm ở gốc tule-hnh
   (ví dụ thư mục dataverse/ thì slug là "dataverse"),
   name là tên hiện trên thanh chuyển nhanh.
   Chỉ cần sửa tệp này: cả 3 trang cũ tự cập nhật thanh chuyển nhanh,
   không phải sửa COSPUTER / ALGOVERSE / ROBOVERSE.

   Dự phòng ngoại tuyến: nếu mở từng thư mục riêng lẻ (USB, file://)
   mà không tải được tệp này, mỗi trang tự dùng danh sách nhúng sẵn
   COSPUTER / ALGOVERSE / ROBOVERSE nên thanh chuyển nhanh vẫn hoạt động.
   ===================================================================== */
window.TULE_VU_TRU = [
  { slug: "cosputer", name: "COSPUTER" },
  { slug: "algoverse", name: "ALGOVERSE" },
  { slug: "roboverse", name: "ROBOVERSE" },
  { slug: "dataverse", name: "DATAVERSE" },
  { slug: "codeverse", name: "CODEVERSE" }
  /* Thêm sản phẩm mới: chèn 1 dòng { slug: "...", name: "..." }, vào đây
     (nhớ dấu phẩy ở cuối dòng trước). Ví dụ:
  ,{ slug: "dataverse", name: "DATAVERSE" }
  */
];
