(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  window.HDDH_HINH = window.HDDH_HINH || {};

  function tao(tag, a) {
    var n = document.createElementNS(NS, tag);
    var k;
    for (k in a) if (Object.prototype.hasOwnProperty.call(a, k)) n.setAttribute(k, a[k]);
    return n;
  }
  function them(svg, tag, a) {
    var n = tao(tag, a);
    svg.appendChild(n);
    return n;
  }
  function dangKy(id, moTa, ve) {
    window.HDDH_HINH[id] = { moTa: moTa, ve: ve };
  }
  function net(a) {
    a.stroke = a.stroke || "#16244a";
    a["stroke-width"] = a["stroke-width"] || "2";
    a["stroke-linejoin"] = "round";
    return a;
  }
  function nguoi(svg, x, y, ao) {
    them(svg, "circle", net({ cx: x, cy: y, r: 11, fill: "#f6d3b4" }));
    them(svg, "path", net({ d: "M" + (x - 13) + " " + (y + 26) + " q13 -14 26 0 v20 h-26 z", fill: ao }));
  }

  dangKy("ao-mua", "Cửa sổ mây đen và áo mưa vàng", function (svg) {
    them(svg, "rect", net({ x: 16, y: 18, width: 146, height: 176, rx: 8, fill: "#d7e4f7" }));
    them(svg, "rect", net({ x: 26, y: 28, width: 126, height: 124, rx: 4, fill: "#8ea0bd" }));
    them(svg, "ellipse", { cx: 68, cy: 64, rx: 26, ry: 16, fill: "#16244a" });
    them(svg, "ellipse", { cx: 98, cy: 56, rx: 24, ry: 15, fill: "#24345f" });
    them(svg, "path", { d: "M52 90 v26 M74 84 v32 M96 92 v24 M118 86 v28", stroke: "#2f6ad9", "stroke-width": "3", "stroke-linecap": "round" });
    them(svg, "rect", { x: 26, y: 152, width: 126, height: 12, fill: "#5a6989" });
    them(svg, "path", net({ d: "M196 122 l-24 20 12 14 26 -16 z", fill: "#f2c14e" }));
    them(svg, "path", net({ d: "M294 122 l24 20 -12 14 -26 -16 z", fill: "#f2c14e" }));
    them(svg, "path", net({ d: "M212 112 h76 l24 82 h-124 z", fill: "#f2c14e" }));
    them(svg, "path", net({ d: "M218 116 q28 -54 54 0 q10 8 2 18 h-58 q-8 -10 2 -18 z", fill: "#f2c14e" }));
    them(svg, "circle", net({ cx: 245, cy: 108, r: 14, fill: "#f6d3b4" }));
    them(svg, "circle", { cx: 240, cy: 106, r: 1.8, fill: "#16244a" });
    them(svg, "circle", { cx: 250, cy: 106, r: 1.8, fill: "#16244a" });
    them(svg, "path", { d: "M245 118 v58", stroke: "#d99a1e", "stroke-width": "3", "stroke-linecap": "round" });
    them(svg, "circle", { cx: 245, cy: 140, r: 3.5, fill: "#d99a1e", stroke: "#16244a", "stroke-width": "1.5" });
    them(svg, "circle", { cx: 245, cy: 160, r: 3.5, fill: "#d99a1e", stroke: "#16244a", "stroke-width": "1.5" });
    them(svg, "rect", net({ x: 206, y: 188, width: 32, height: 20, rx: 4, fill: "#d99a1e" }));
    them(svg, "rect", net({ x: 252, y: 188, width: 32, height: 20, rx: 4, fill: "#d99a1e" }));
  });

  dangKy("ra-san", "Sân trường lúc tiết thể dục", function (svg) {
    them(svg, "rect", { x: 0, y: 150, width: 320, height: 70, fill: "#d7ead0" });
    them(svg, "circle", { cx: 250, cy: 42, r: 22, fill: "#f2c14e", stroke: "#16244a", "stroke-width": "2" });
    them(svg, "rect", net({ x: 36, y: 78, width: 16, height: 92, fill: "#8a5a32" }));
    them(svg, "circle", { cx: 44, cy: 70, r: 28, fill: "#0f9f7b", stroke: "#16244a", "stroke-width": "2" });
    them(svg, "rect", net({ x: 120, y: 132, width: 70, height: 12, rx: 3, fill: "#5a6989" }));
    them(svg, "path", net({ d: "M132 132 v-16 h28 l8 16", fill: "#2f6ad9" }));
    them(svg, "rect", net({ x: 168, y: 108, width: 16, height: 26, rx: 4, fill: "#1d4aa8" }));
    them(svg, "rect", net({ x: 164, y: 104, width: 24, height: 8, rx: 2, fill: "#d4445a" }));
    nguoi(svg, 210, 118, "#d4445a");
  });

  dangKy("sach-cap", "Sách Tiếng Việt và chiếc cặp", function (svg) {
    them(svg, "path", net({ d: "M40 70 h90 v110 h-90 z", fill: "#1d4aa8" }));
    them(svg, "path", net({ d: "M48 86 h74", stroke: "#f2f5fb", fill: "none" }));
    them(svg, "rect", net({ x: 150, y: 48, width: 120, height: 140, rx: 6, fill: "#fff" }));
    them(svg, "rect", { x: 206, y: 48, width: 8, height: 140, fill: "#d4445a" });
    them(svg, "rect", net({ x: 166, y: 64, width: 28, height: 8, fill: "#2f6ad9" }));
    them(svg, "rect", net({ x: 222, y: 64, width: 32, height: 8, fill: "#5a6989" }));
    them(svg, "rect", net({ x: 166, y: 82, width: 28, height: 6, fill: "#dfe5f1" }));
    them(svg, "rect", net({ x: 222, y: 82, width: 32, height: 6, fill: "#dfe5f1" }));
    them(svg, "text", { x: 168, y: 124, fill: "#16244a", "font-size": "16", "font-family": "Lexend, sans-serif" }).textContent = "TV";
  });

  dangKy("lop-nhin", "Cả lớp nhìn tranh trên màn hình", function (svg) {
    them(svg, "rect", net({ x: 70, y: 18, width: 180, height: 112, rx: 8, fill: "#16244a" }));
    them(svg, "rect", { x: 82, y: 30, width: 156, height: 88, fill: "#f7f9fd" });
    them(svg, "circle", { cx: 128, cy: 62, r: 12, fill: "#f2c14e" });
    them(svg, "path", { d: "M96 108 l28 -28 18 16 22 -24 36 36 z", fill: "#0f9f7b" });
    them(svg, "rect", { x: 148, y: 130, width: 24, height: 14, fill: "#5a6989" });
    them(svg, "rect", net({ x: 124, y: 144, width: 72, height: 8, rx: 2, fill: "#16244a" }));
    nguoi(svg, 48, 156, "#d4445a");
    nguoi(svg, 160, 168, "#1d4aa8");
    nguoi(svg, 250, 156, "#0f9f7b");
  });

  dangKy("phong-may", "Bàn phím, màn hình và hai cửa sổ phần mềm", function (svg) {
    them(svg, "rect", net({ x: 16, y: 28, width: 130, height: 86, rx: 6, fill: "#16244a" }));
    them(svg, "rect", { x: 26, y: 38, width: 110, height: 66, fill: "#d7e4f7" });
    them(svg, "rect", net({ x: 36, y: 128, width: 96, height: 28, rx: 4, fill: "#f7f9fd" }));
    them(svg, "rect", { x: 170, y: 24, width: 130, height: 78, rx: 6, fill: "#fff", stroke: "#1d4aa8", "stroke-width": "3" });
    them(svg, "path", net({ d: "M188 78 l16 -28 10 16 8 -10 22 22 z", fill: "#2f6ad9" }));
    them(svg, "circle", { cx: 196, cy: 52, r: 6, fill: "#f2c14e" });
    them(svg, "rect", { x: 170, y: 118, width: 130, height: 78, rx: 6, fill: "#fff", stroke: "#0f9f7b", "stroke-width": "3" });
    them(svg, "rect", { x: 184, y: 136, width: 70, height: 8, fill: "#16244a" });
    them(svg, "rect", { x: 184, y: 152, width: 100, height: 6, fill: "#5a6989" });
    them(svg, "rect", { x: 184, y: 166, width: 88, height: 6, fill: "#5a6989" });
  });

  dangKy("ngoi-go", "Bạn ngồi quá sát màn hình và chỉ dùng hai ngón", function (svg) {
    them(svg, "rect", net({ x: 150, y: 36, width: 140, height: 90, rx: 6, fill: "#16244a" }));
    them(svg, "rect", { x: 160, y: 46, width: 120, height: 70, fill: "#f7f9fd" });
    nguoi(svg, 78, 100, "#1d4aa8");
    them(svg, "path", { d: "M96 128 C130 120 146 90 158 78", fill: "none", stroke: "#d4445a", "stroke-width": "3" });
    them(svg, "rect", net({ x: 40, y: 168, width: 150, height: 28, rx: 4, fill: "#f7f9fd" }));
    them(svg, "circle", net({ cx: 78, cy: 162, r: 8, fill: "#f6d3b4" }));
    them(svg, "circle", net({ cx: 108, cy: 162, r: 8, fill: "#f6d3b4" }));
    them(svg, "rect", { x: 210, y: 150, width: 70, height: 36, rx: 6, fill: "#fff3f4", stroke: "#d4445a", "stroke-width": "3" });
    them(svg, "text", { x: 222, y: 174, fill: "#d4445a", "font-size": "18", "font-family": "Lexend, sans-serif" }).textContent = "gần";
  });

  dangKy("trang-web", "Trang web có chữ, ảnh, tiếng và dòng bấm", function (svg) {
    them(svg, "rect", net({ x: 24, y: 16, width: 272, height: 188, rx: 8, fill: "#fff" }));
    them(svg, "rect", { x: 24, y: 16, width: 272, height: 28, rx: 8, fill: "#16244a" });
    them(svg, "circle", { cx: 44, cy: 30, r: 5, fill: "#d4445a" });
    them(svg, "circle", { cx: 60, cy: 30, r: 5, fill: "#f2c14e" });
    them(svg, "circle", { cx: 76, cy: 30, r: 5, fill: "#0f9f7b" });
    them(svg, "rect", { x: 40, y: 58, width: 120, height: 12, fill: "#16244a" });
    them(svg, "rect", { x: 40, y: 78, width: 110, height: 6, fill: "#5a6989" });
    them(svg, "rect", { x: 40, y: 90, width: 100, height: 6, fill: "#5a6989" });
    them(svg, "rect", net({ x: 180, y: 56, width: 96, height: 64, fill: "#d7e4f7" }));
    them(svg, "circle", { cx: 206, cy: 76, r: 8, fill: "#f2c14e" });
    them(svg, "path", { d: "M186 112 l20 -16 12 10 16 -14 28 20 z", fill: "#0f9f7b" });
    them(svg, "rect", net({ x: 40, y: 140, width: 36, height: 28, rx: 14, fill: "#1d4aa8" }));
    them(svg, "path", { d: "M86 150 h18 M86 160 h12", stroke: "#1d4aa8", "stroke-width": "3", "stroke-linecap": "round" });
    them(svg, "text", { x: 130, y: 164, fill: "#1d4aa8", "font-size": "16", "text-decoration": "underline", "font-family": "Lexend, sans-serif" }).textContent = "Mở trang";
  });

  dangKy("may-soan", "Máy tính hiện dần lúc soạn văn bản", function (svg, buoc) {
    var b = buoc == null ? 99 : buoc;
    if (b >= 1) {
      them(svg, "rect", { x: 48, y: 16, width: 224, height: 132, rx: 10, fill: "#16244a" });
      them(svg, "rect", { x: 62, y: 30, width: 196, height: 104, fill: "#f7f9fd" });
      them(svg, "rect", { x: 146, y: 150, width: 28, height: 16, fill: "#5a6989" });
      them(svg, "rect", { x: 118, y: 166, width: 84, height: 8, rx: 2, fill: "#5a6989" });
      them(svg, "rect", { x: 78, y: 184, width: 164, height: 16, rx: 3, fill: "#16244a" });
    }
    if (b >= 2) {
      them(svg, "rect", { x: 78, y: 86, width: 140, height: 8, fill: "#5a6989" });
      them(svg, "rect", { x: 78, y: 102, width: 164, height: 8, fill: "#5a6989" });
      them(svg, "rect", { x: 78, y: 118, width: 110, height: 8, fill: "#5a6989" });
    }
    if (b >= 3) them(svg, "rect", { x: 78, y: 48, width: 120, height: 16, fill: "#1d4aa8" });
    if (b >= 4) them(svg, "rect", { x: 196, y: 114, width: 8, height: 16, fill: "#d99a1e" });
  });

  dangKy("tu-thu-muc", "Tủ hồ sơ với thư mục nằm trong thư mục", function (svg) {
    them(svg, "rect", net({ x: 36, y: 28, width: 120, height: 170, rx: 6, fill: "#e7edf8" }));
    them(svg, "rect", net({ x: 48, y: 48, width: 96, height: 28, rx: 3, fill: "#2f6ad9" }));
    them(svg, "rect", net({ x: 48, y: 88, width: 96, height: 28, rx: 3, fill: "#1d4aa8" }));
    them(svg, "rect", net({ x: 48, y: 128, width: 96, height: 28, rx: 3, fill: "#0f9f7b" }));
    them(svg, "path", net({ d: "M180 70 h70 l16 14 v90 h-86 z", fill: "#f2c14e" }));
    them(svg, "path", net({ d: "M196 110 h40 l10 10 v40 h-50 z", fill: "#fff" }));
    them(svg, "rect", { x: 206, y: 132, width: 22, height: 6, fill: "#1d4aa8" });
  });

  dangKy("the-bai-hat", "Thẻ mẫu một bài hát để tập ghi nguồn", function (svg) {
    them(svg, "rect", net({ x: 70, y: 18, width: 180, height: 184, rx: 10, fill: "#fff" }));
    them(svg, "rect", { x: 70, y: 18, width: 180, height: 36, fill: "#1d4aa8" });
    them(svg, "circle", net({ cx: 108, cy: 92, r: 16, fill: "#f2c14e" }));
    them(svg, "rect", { x: 122, y: 78, width: 6, height: 40, fill: "#16244a" });
    them(svg, "path", { d: "M128 78 q22 6 22 22", fill: "none", stroke: "#16244a", "stroke-width": "4" });
    them(svg, "rect", { x: 92, y: 128, width: 136, height: 8, fill: "#16244a" });
    them(svg, "rect", { x: 92, y: 146, width: 110, height: 6, fill: "#5a6989" });
    them(svg, "rect", { x: 92, y: 162, width: 124, height: 6, fill: "#0f9f7b" });
  });
})();
