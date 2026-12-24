(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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
  function net(a) {
    a.stroke = a.stroke || "#16244a";
    a["stroke-width"] = a["stroke-width"] || "2.4";
    a["stroke-linejoin"] = "round";
    a["stroke-linecap"] = "round";
    return a;
  }
  function dangKy(id, moTa, ve, khung) {
    window.HDDH_HINH[id] = { moTa: moTa, ve: ve, khung: khung || "doc" };
  }
  function nv(svg, file, x, y, w) {
    them(svg, "image", { href: "hinh/nhan-vat/" + file + ".svg", x: String(x), y: String(y), width: String(w), height: String(w) });
  }
  function nen(svg, troi, dat, y) {
    them(svg, "rect", { x: 0, y: 0, width: 320, height: 220, fill: troi });
    them(svg, "rect", { x: 0, y: y, width: 320, height: 220 - y, fill: dat });
  }
  function cua(svg, x, y, w, h, mua) {
    them(svg, "rect", net({ x: x, y: y, width: w, height: h, rx: 6, fill: "#f4f7fb" }));
    them(svg, "rect", { x: x + 8, y: y + 8, width: w - 16, height: h - 28, fill: mua ? "#8ea6c8" : "#d5e6f8" });
    if (mua) {
      them(svg, "ellipse", { cx: x + w * 0.4, cy: y + 28, rx: 18, ry: 10, fill: "#24345f" });
      them(svg, "path", { d: "M" + (x + 16) + " " + (y + 40) + " v18 M" + (x + w * 0.45) + " " + (y + 36) + " v22 M" + (x + w * 0.7) + " " + (y + 42) + " v16", stroke: "#2f6ad9", "stroke-width": "3", fill: "none" });
    } else {
      them(svg, "circle", { cx: x + w - 28, cy: y + 28, r: 10, fill: "#f2c14e" });
    }
    them(svg, "rect", { x: x, y: y + h - 16, width: w, height: 16, fill: "#8a5a32" });
  }
  function cay(svg, x, y) {
    them(svg, "rect", net({ x: x, y: y, width: 14, height: 70, fill: "#8a5a32" }));
    them(svg, "circle", net({ cx: x + 7, cy: y - 8, r: 28, fill: "#1f9a62" }));
    them(svg, "circle", { cx: x - 8, cy: y + 4, r: 16, fill: "#0f9f7b" });
  }
  function bang(svg, x, y, w, h, mau) {
    them(svg, "rect", net({ x: x, y: y, width: w, height: h, rx: 6, fill: "#f7f1df" }));
    them(svg, "rect", { x: x, y: y, width: w, height: 14, rx: 4, fill: "#1d4aa8" });
    them(svg, "rect", { x: x + 10, y: y + 24, width: w * 0.7, height: 8, rx: 2, fill: mau || "#16244a" });
    them(svg, "rect", { x: x + 10, y: y + 40, width: w * 0.5, height: 7, rx: 2, fill: "#5a6989" });
  }
  function ban(svg, y) {
    them(svg, "rect", net({ x: 0, y: y, width: 320, height: 220 - y, fill: "#e4c99a" }));
    them(svg, "rect", { x: 0, y: y, width: 320, height: 8, fill: "#c4a574" });
  }
  function man(svg, x, y, w, h, coAnh) {
    them(svg, "rect", net({ x: x, y: y, width: w, height: h, rx: 8, fill: "#24345f" }));
    them(svg, "rect", { x: x + 8, y: y + 8, width: w - 16, height: h - 22, fill: "#f7f9fd" });
    if (coAnh) {
      them(svg, "circle", { cx: x + 28, cy: y + 28, r: 8, fill: "#f2c14e" });
      them(svg, "path", { d: "M" + (x + 14) + " " + (y + h - 30) + " l16 -16 10 8 14 -12 18 20 z", fill: "#0f9f7b" });
    }
    them(svg, "rect", { x: x + w / 2 - 8, y: y + h - 10, width: 16, height: 8, fill: "#5a6989" });
  }
  function phim(svg, x, y) {
    them(svg, "rect", net({ x: x, y: y, width: 92, height: 28, rx: 4, fill: "#f7f9fd" }));
    them(svg, "rect", { x: x + 8, y: y + 8, width: 76, height: 6, rx: 2, fill: "#dfe5f1" });
    them(svg, "rect", { x: x + 14, y: y + 16, width: 64, height: 5, rx: 2, fill: "#dfe5f1" });
  }
  function sach(svg, x, y) {
    them(svg, "rect", net({ x: x, y: y, width: 54, height: 68, rx: 3, fill: "#fff" }));
    them(svg, "rect", { x: x + 24, y: y, width: 6, height: 68, fill: "#d4445a" });
    them(svg, "rect", { x: x + 8, y: y + 12, width: 12, height: 6, fill: "#1d4aa8" });
  }
  function cap(svg, x, y) {
    them(svg, "path", net({ d: "M" + x + " " + (y + 16) + " h46 v40 h-46 z", fill: "#1d4aa8" }));
    them(svg, "path", { d: "M" + (x + 12) + " " + (y + 16) + " v-10 h22 v10", fill: "none", stroke: "#16244a", "stroke-width": "3" });
  }
  function binh(svg, x, y) {
    them(svg, "rect", net({ x: x, y: y, width: 28, height: 46, rx: 8, fill: "#d7eef8" }));
    them(svg, "rect", net({ x: x + 8, y: y - 8, width: 12, height: 10, fill: "#2f6ad9" }));
    them(svg, "rect", { x: x + 6, y: y + 16, width: 16, height: 18, fill: "#9fd0ea" });
  }
  function giay(svg, x, y) {
    them(svg, "path", net({ d: "M" + x + " " + (y + 16) + " h34 l8 10 h-46 z", fill: "#f7f9fd" }));
    them(svg, "path", net({ d: "M" + (x + 8) + " " + y + " h16 v16 h-10 z", fill: "#d4445a" }));
  }
  function ao(svg, x, y) {
    them(svg, "path", net({ d: "M" + x + " " + y + " h40 l10 46 h-60 z", fill: "#f2c14e" }));
    them(svg, "path", net({ d: "M" + (x + 8) + " " + y + " q12 -16 24 0", fill: "#f2c14e" }));
  }
  function the(svg, x, y, mau) {
    them(svg, "rect", net({ x: x, y: y, width: 46, height: 32, rx: 4, fill: mau }));
    them(svg, "rect", { x: x + 6, y: y + 8, width: 28, height: 4, fill: "#16244a" });
    them(svg, "rect", { x: x + 6, y: y + 16, width: 20, height: 3, fill: "#5a6989" });
  }
  function cong(svg, x, y) {
    them(svg, "rect", net({ x: x, y: y, width: 16, height: 90, fill: "#d99a1e" }));
    them(svg, "rect", net({ x: x + 70, y: y, width: 16, height: 90, fill: "#d99a1e" }));
    them(svg, "rect", net({ x: x, y: y, width: 86, height: 16, fill: "#1d4aa8" }));
    them(svg, "rect", { x: x + 16, y: y + 16, width: 54, height: 74, fill: "#f7f1df", opacity: "0.35" });
  }
  function ke(svg, x, y) {
    them(svg, "rect", net({ x: x, y: y, width: 78, height: 120, fill: "#c4a574" }));
    them(svg, "rect", { x: x + 6, y: y + 8, width: 66, height: 28, fill: "#1d4aa8" });
    them(svg, "rect", { x: x + 6, y: y + 42, width: 66, height: 28, fill: "#0f9f7b" });
    them(svg, "rect", { x: x + 6, y: y + 76, width: 66, height: 28, fill: "#d4445a" });
  }
  function chuong(svg, x, y) {
    them(svg, "path", net({ d: "M" + x + " " + (y + 8) + " q14 -22 28 0 v16 h-28 z", fill: "#f2c14e" }));
    them(svg, "circle", { cx: x + 14, cy: y + 28, r: 4, fill: "#d99a1e", stroke: "#16244a", "stroke-width": "2" });
  }
  function quat(svg, x, y) {
    them(svg, "circle", net({ cx: x, cy: y, r: 8, fill: "#5a6989" }));
    them(svg, "ellipse", net({ cx: x - 16, cy: y, rx: 12, ry: 7, fill: "#d7e4f7" }));
    them(svg, "ellipse", net({ cx: x + 12, cy: y - 12, rx: 12, ry: 7, fill: "#d7e4f7" }));
    them(svg, "ellipse", net({ cx: x + 12, cy: y + 12, rx: 12, ry: 7, fill: "#d7e4f7" }));
  }
  function bien(svg, x, y, mau) {
    them(svg, "rect", net({ x: x, y: y, width: 70, height: 36, rx: 4, fill: mau }));
    them(svg, "rect", net({ x: x + 30, y: y + 36, width: 8, height: 28, fill: "#8a5a32" }));
  }
  function danh(svg, x, y) {
    them(svg, "rect", net({ x: x, y: y, width: 70, height: 88, rx: 4, fill: "#fff" }));
    var i;
    for (i = 0; i < 5; i++) them(svg, "rect", { x: x + 8, y: y + 12 + i * 14, width: 40 - (i % 2) * 10, height: 5, fill: i % 2 ? "#2f6ad9" : "#16244a" });
  }
  function ro(svg, x, y, mau) {
    them(svg, "path", net({ d: "M" + x + " " + y + " h64 l-8 36 h-48 z", fill: mau }));
    them(svg, "path", { d: "M" + (x + 8) + " " + (y + 12) + " h48 M" + (x + 6) + " " + (y + 24) + " h46", stroke: "#16244a", "stroke-width": "2", fill: "none" });
  }
  function nhaXe(svg, x, y) {
    them(svg, "path", net({ d: "M" + x + " " + (y + 30) + " h90 v40 h-90 z", fill: "#dfe5f1" }));
    them(svg, "path", net({ d: "M" + (x - 6) + " " + (y + 30) + " l50 -24 52 24 z", fill: "#d4445a" }));
    them(svg, "circle", net({ cx: x + 28, cy: y + 62, r: 10, fill: "#16244a" }));
    them(svg, "circle", net({ cx: x + 62, cy: y + 62, r: 10, fill: "#16244a" }));
  }

  dangKy("ao-mua", "Cửa sổ mây đen, Bạn nhỏ và áo mưa vàng", function (svg) {
    nen(svg, "#9eb4d4", "#d7c4a3", 168);
    cua(svg, 12, 16, 150, 140, true);
    ao(svg, 188, 96);
    nv(svg, "ban-nho-1-dung-vay", 214, 62, 108);
  });
  dangKy("ra-san", "Sân trường, cây, ghế và Bạn đồng hành", function (svg) {
    nen(svg, "#cfe6f8", "#b7d7a8", 150);
    them(svg, "circle", { cx: 280, cy: 36, r: 18, fill: "#f2c14e", stroke: "#16244a", "stroke-width": "2" });
    cay(svg, 36, 108);
    them(svg, "rect", net({ x: 120, y: 150, width: 70, height: 10, rx: 2, fill: "#5a6989" }));
    giay(svg, 150, 168);
    nv(svg, "ban-dong-hanh-2-buoc", 190, 78, 120);
  });
  dangKy("sach-cap", "Bàn học, sách Tiếng Việt, cặp và Rô-bốt nhỏ", function (svg) {
    nen(svg, "#f2e6cf", "#e4c99a", 150);
    ban(svg, 150);
    sach(svg, 36, 78);
    cap(svg, 100, 96);
    nv(svg, "ro-bot-nho-1-dung-vay", 176, 48, 130);
  });
  dangKy("lop-nhin", "Cả lớp và Rô-bốt nhỏ nhìn tranh trên màn hình", function (svg) {
    nen(svg, "#e7eef8", "#d7c4a3", 168);
    man(svg, 70, 8, 180, 100, true);
    nv(svg, "ban-nho-2-buoc", 4, 108, 100);
    nv(svg, "ban-dong-hanh-1-dung-vay", 110, 112, 96);
    nv(svg, "ro-bot-nho-3-nhay-vui", 214, 104, 104);
  });

  function canh(id, moTa, ve, khung) { dangKy(id, moTa, ve, khung || "doc"); }

  canh("l3-nghe-bang", "Bảng tin tiết sau ở sân, Bạn nhỏ đang đọc", function (svg) {
    nen(svg, "#d9e7f7", "#e7d3b0", 160);
    cua(svg, 8, 18, 70, 90, false);
    bang(svg, 88, 20, 100, 78, "#1d4aa8");
    giay(svg, 96, 168);
    binh(svg, 140, 150);
    nv(svg, "ban-nho-2-buoc", 196, 72, 120);
  });
  canh("l3-ghep-the", "Ba thẻ trên bàn, Bạn đồng hành xếp nhóm", function (svg) {
    nen(svg, "#f7f1df", "#e4c99a", 132);
    ban(svg, 132);
    the(svg, 16, 70, "#fff");
    the(svg, 70, 86, "#d7eef8");
    the(svg, 124, 64, "#fde7c2");
    nv(svg, "ban-dong-hanh-1-dung-vay", 180, 40, 130);
  });
  canh("l3-to-bao", "Tờ thông báo dán cửa lớp, Rô-bốt nhỏ đọc", function (svg) {
    nen(svg, "#efe4cf", "#d7c4a3", 168);
    them(svg, "rect", net({ x: 16, y: 16, width: 130, height: 160, rx: 4, fill: "#c4a574" }));
    them(svg, "rect", { x: 36, y: 36, width: 90, height: 120, fill: "#f7f9fd" });
    danh(svg, 46, 48);
    nv(svg, "ro-bot-nho-3-nhay-vui", 168, 64, 130);
  });
  canh("l3-cong", "Cổng trường, nhà xe và Bạn nhỏ", function (svg) {
    nen(svg, "#cfe6f8", "#c5d3a4", 150);
    cong(svg, 16, 70);
    nhaXe(svg, 120, 108);
    bien(svg, 210, 36, "#f7f1df");
    nv(svg, "ban-nho-3-nhay-vui", 200, 78, 118);
  });
  canh("l3-binh", "Bình nước cạn trên bàn, Bạn đồng hành", function (svg) {
    nen(svg, "#e7f3fb", "#e4c99a", 148);
    ban(svg, 148);
    binh(svg, 40, 96);
    them(svg, "rect", net({ x: 80, y: 70, width: 18, height: 70, fill: "#9fd0ea" }));
    them(svg, "path", { d: "M98 78 h16", stroke: "#2f6ad9", "stroke-width": "4", fill: "none" });
    nv(svg, "ban-dong-hanh-3-nhay-vui", 160, 48, 132);
  });
  canh("l3-to-thi", "Ba bàn tổ, Rô-bốt nhỏ cầm thẻ câu", function (svg) {
    nen(svg, "#e7eef8", "#d7c4a3", 150);
    them(svg, "rect", net({ x: 16, y: 120, width: 70, height: 36, rx: 4, fill: "#f2c14e" }));
    them(svg, "rect", net({ x: 100, y: 120, width: 70, height: 36, rx: 4, fill: "#7ec8e3" }));
    them(svg, "rect", net({ x: 184, y: 120, width: 70, height: 36, rx: 4, fill: "#f3b4c0" }));
    the(svg, 36, 40, "#fff");
    nv(svg, "ro-bot-nho-2-buoc", 210, 28, 108);
  });
  canh("l3-ke-chon", "Ba khung chuyện trên bàn, Bạn nhỏ kể", function (svg) {
    nen(svg, "#f8efe0", "#e4c99a", 140);
    ban(svg, 140);
    the(svg, 12, 48, "#fff");
    the(svg, 64, 48, "#d7eef8");
    the(svg, 116, 48, "#fde7c2");
    bang(svg, 12, 92, 70, 40, "#1d4aa8");
    nv(svg, "ban-nho-1-dung-vay", 176, 48, 128);
  });
  canh("l3-to-mua", "Tờ giấy báo mưa hiện dần cạnh Bạn nhỏ", function (svg, buoc) {
    var b = buoc == null ? 99 : buoc;
    nen(svg, "#d5e2f2", "#e7d3b0", 162);
    nv(svg, "ban-dong-hanh-2-buoc", 190, 70, 120);
    them(svg, "rect", net({ x: 24, y: 28, width: 140, height: 150, rx: 6, fill: "#fff" }));
    if (b >= 2) {
      them(svg, "rect", { x: 40, y: 48, width: 100, height: 8, fill: "#16244a" });
      them(svg, "rect", { x: 40, y: 64, width: 80, height: 7, fill: "#5a6989" });
    }
    if (b >= 3) {
      them(svg, "ellipse", { cx: 78, cy: 100, rx: 26, ry: 14, fill: "#8ea6c8" });
      them(svg, "ellipse", { cx: 104, cy: 94, rx: 20, ry: 12, fill: "#24345f" });
    }
    if (b >= 4) {
      them(svg, "path", { d: "M60 118 v16 M84 114 v20 M108 120 v14", stroke: "#2f6ad9", "stroke-width": "3", fill: "none" });
      ao(svg, 36, 132);
    }
  }, "ngang");
  canh("l3-hai-tin", "Bảng ra sân và nền sân ướt, Bạn đồng hành", function (svg) {
    nen(svg, "#d5e6c8", "#9ec4a0", 150);
    bang(svg, 12, 16, 120, 70, "#0f9f7b");
    them(svg, "ellipse", { cx: 70, cy: 180, rx: 50, ry: 14, fill: "#7eb0d4", opacity: "0.85" });
    them(svg, "rect", net({ x: 150, y: 150, width: 64, height: 10, fill: "#5a6989" }));
    nv(svg, "ban-dong-hanh-2-buoc", 196, 68, 118);
  });
  canh("l3-thieu", "Ba thẻ còn dấu hỏi, Rô-bốt nhỏ", function (svg) {
    nen(svg, "#f7f1df", "#e4c99a", 150);
    the(svg, 20, 36, "#fff");
    the(svg, 80, 36, "#fff");
    the(svg, 140, 36, "#fff");
    them(svg, "text", { x: 36, y: 58, fill: "#d4445a", "font-size": "18", "font-family": "Lexend, sans-serif" }).textContent = "?";
    them(svg, "text", { x: 96, y: 58, fill: "#d4445a", "font-size": "18", "font-family": "Lexend, sans-serif" }).textContent = "?";
    them(svg, "text", { x: 156, y: 58, fill: "#d4445a", "font-size": "18", "font-family": "Lexend, sans-serif" }).textContent = "?";
    nv(svg, "ro-bot-nho-1-dung-vay", 186, 78, 124);
  });
  canh("l3-du-thieu", "Hai rổ đủ và thiếu, Bạn nhỏ bỏ thẻ", function (svg) {
    nen(svg, "#e7eef8", "#d7c4a3", 156);
    ro(svg, 16, 100, "#d7ead0");
    ro(svg, 100, 100, "#f6d5d8");
    the(svg, 40, 40, "#fff");
    the(svg, 120, 48, "#fde7c2");
    nv(svg, "ban-nho-3-nhay-vui", 186, 64, 124);
  });
  canh("l3-nham", "Cửa mưa và quạt trần, Bạn đồng hành chọn chỗ", function (svg) {
    nen(svg, "#e7eef8", "#e4c99a", 168);
    cua(svg, 12, 20, 110, 120, true);
    quat(svg, 200, 48);
    them(svg, "rect", net({ x: 150, y: 150, width: 50, height: 28, rx: 4, fill: "#7ec8e3" }));
    them(svg, "rect", net({ x: 214, y: 150, width: 50, height: 28, rx: 4, fill: "#f3b4c0" }));
    nv(svg, "ban-dong-hanh-1-dung-vay", 230, 78, 90);
  });
  canh("l3-noi-lai", "Chuông lớp và hai bạn, Rô-bốt nhỏ nhắc", function (svg) {
    nen(svg, "#f8efe0", "#d7c4a3", 162);
    chuong(svg, 24, 36);
    nv(svg, "ban-nho-2-buoc", 70, 80, 100);
    nv(svg, "ro-bot-nho-2-buoc", 180, 70, 120);
  });
  canh("l3-hoi-ro", "Bàn giáo viên, Bạn nhỏ đến hỏi", function (svg) {
    nen(svg, "#efe4cf", "#c4a574", 150);
    them(svg, "rect", net({ x: 16, y: 90, width: 140, height: 70, rx: 4, fill: "#8a5a32" }));
    danh(svg, 36, 24);
    bien(svg, 180, 24, "#f7f1df");
    nv(svg, "ban-nho-1-dung-vay", 190, 78, 120);
  });
  canh("l3-thi-hai", "Hai tờ tin trên bảng, Bạn đồng hành", function (svg) {
    nen(svg, "#d9e7f7", "#e7d3b0", 164);
    bang(svg, 12, 16, 130, 100, "#1d4aa8");
    the(svg, 28, 40, "#fff");
    the(svg, 80, 40, "#d7eef8");
    nv(svg, "ban-dong-hanh-3-nhay-vui", 168, 64, 132);
  });
  canh("l3-ke-thieu", "Ba ô chuyện còn trống, Rô-bốt nhỏ", function (svg) {
    nen(svg, "#f7f1df", "#e4c99a", 146);
    ban(svg, 146);
    them(svg, "rect", net({ x: 12, y: 24, width: 52, height: 70, rx: 4, fill: "#fff" }));
    them(svg, "rect", net({ x: 72, y: 24, width: 52, height: 70, rx: 4, fill: "#fff" }));
    them(svg, "rect", net({ x: 132, y: 24, width: 52, height: 70, rx: 4, fill: "#fff" }));
    nv(svg, "ro-bot-nho-3-nhay-vui", 186, 48, 124);
  });
  canh("l3-go-cau", "Màn hình thư viện và bàn phím, Bạn nhỏ gõ", function (svg) {
    nen(svg, "#e7eef8", "#d7c4a3", 168);
    man(svg, 16, 16, 160, 110, false);
    them(svg, "rect", { x: 32, y: 40, width: 90, height: 8, fill: "#d4445a" });
    them(svg, "rect", { x: 32, y: 58, width: 120, height: 6, fill: "#16244a" });
    phim(svg, 36, 140);
    nv(svg, "ban-nho-2-buoc", 186, 70, 124);
  }, "ngang");
  canh("l3-danh-sach", "Tờ danh sách chưa xếp, Bạn đồng hành", function (svg) {
    nen(svg, "#f8efe0", "#e7d3b0", 160);
    danh(svg, 24, 28);
    them(svg, "rect", net({ x: 110, y: 40, width: 54, height: 70, rx: 3, fill: "#fff" }));
    them(svg, "path", { d: "M118 56 h36 M118 70 h28 M118 84 h32", stroke: "#5a6989", "stroke-width": "3", fill: "none" });
    nv(svg, "ban-dong-hanh-2-buoc", 176, 68, 128);
  });
  canh("l3-bon-buoc", "Bốn ô bước trên sàn, Rô-bốt nhỏ", function (svg) {
    nen(svg, "#e7f3e4", "#c5d3a4", 168);
    the(svg, 12, 36, "#fff");
    the(svg, 66, 70, "#d7eef8");
    the(svg, 120, 36, "#fde7c2");
    the(svg, 174, 70, "#f6d5d8");
    nv(svg, "ro-bot-nho-1-dung-vay", 210, 78, 108);
  });
  canh("l3-the-tho", "Hai chồng thẻ thô và thẻ đã xếp, Bạn nhỏ", function (svg) {
    nen(svg, "#f7f1df", "#e4c99a", 150);
    them(svg, "rect", net({ x: 20, y: 40, width: 70, height: 90, rx: 4, fill: "#f6d5d8" }));
    them(svg, "rect", net({ x: 28, y: 32, width: 70, height: 90, rx: 4, fill: "#fff" }));
    them(svg, "rect", net({ x: 130, y: 48, width: 70, height: 86, rx: 4, fill: "#d7ead0" }));
    them(svg, "rect", { x: 142, y: 64, width: 46, height: 6, fill: "#0f9f7b" });
    them(svg, "rect", { x: 142, y: 78, width: 46, height: 6, fill: "#1d4aa8" });
    nv(svg, "ban-nho-3-nhay-vui", 200, 70, 116);
  });
  canh("l3-ket-qua", "Nháp rối và bảng gọn, Bạn đồng hành", function (svg) {
    nen(svg, "#e7eef8", "#d7c4a3", 162);
    them(svg, "rect", net({ x: 12, y: 24, width: 80, height: 100, rx: 4, fill: "#fff" }));
    them(svg, "path", { d: "M24 44 h40 M24 58 h28 M30 74 h36 M22 90 h30", stroke: "#d4445a", "stroke-width": "3", fill: "none" });
    bang(svg, 108, 24, 90, 100, "#0f9f7b");
    nv(svg, "ban-dong-hanh-1-dung-vay", 204, 78, 112);
  });

  canh("l3-ba-ro", "Ba rổ hiện dần, Rô-bốt nhỏ xếp thẻ", function (svg, buoc) {
    var b = buoc == null ? 99 : buoc;
    nen(svg, "#e7f3fb", "#d7c4a3", 158);
    cua(svg, 8, 12, 64, 70, false);
    them(svg, "rect", net({ x: 24, y: 118, width: 176, height: 14, rx: 3, fill: "#c4a574" }));
    them(svg, "rect", { x: 36, y: 132, width: 10, height: 26, fill: "#8a5a32" });
    them(svg, "rect", { x: 176, y: 132, width: 10, height: 26, fill: "#8a5a32" });
    nv(svg, "ro-bot-nho-2-buoc", 200, 58, 112);
    if (b >= 2) {
      the(svg, 20, 28, "#fff");
      the(svg, 78, 40, "#fde7c2");
      the(svg, 48, 72, "#d7eef8");
    }
    if (b >= 3) {
      ro(svg, 12, 112, "#f6d5d8");
      ro(svg, 86, 112, "#d7ead0");
      ro(svg, 158, 112, "#d7eef8");
    }
    if (b >= 4) {
      the(svg, 22, 118, "#fff");
      the(svg, 96, 118, "#d7ead0");
    }
  }, "ngang");
  canh("l3-bang-dem", "Bảng đếm hai buổi, Bạn đồng hành chỉ", function (svg) {
    nen(svg, "#f8efe0", "#e7d3b0", 164);
    bang(svg, 16, 18, 150, 120, "#d4445a");
    them(svg, "rect", { x: 32, y: 70, width: 50, height: 22, fill: "#f2c14e" });
    them(svg, "rect", { x: 96, y: 86, width: 28, height: 22, fill: "#7ec8e3" });
    nv(svg, "ban-dong-hanh-3-nhay-vui", 180, 62, 128);
  });
  canh("l3-gom-xep", "Ba chồng thẻ đang được gom, Bạn nhỏ", function (svg) {
    nen(svg, "#e7f3e4", "#c5d3a4", 156);
    the(svg, 16, 36, "#f6d5d8");
    the(svg, 24, 70, "#f6d5d8");
    the(svg, 78, 40, "#d7eef8");
    the(svg, 86, 76, "#d7eef8");
    the(svg, 140, 56, "#fde7c2");
    nv(svg, "ban-nho-1-dung-vay", 196, 58, 118);
  });
  canh("l3-thi-dem", "Ba bàn tổ và phiếu đếm, Rô-bốt nhỏ", function (svg) {
    nen(svg, "#e7eef8", "#d7c4a3", 154);
    them(svg, "rect", net({ x: 12, y: 118, width: 58, height: 28, rx: 4, fill: "#f2c14e" }));
    them(svg, "rect", net({ x: 80, y: 118, width: 58, height: 28, rx: 4, fill: "#7ec8e3" }));
    them(svg, "rect", net({ x: 148, y: 118, width: 58, height: 28, rx: 4, fill: "#f3b4c0" }));
    danh(svg, 20, 22);
    nv(svg, "ro-bot-nho-3-nhay-vui", 210, 48, 108);
  });
  canh("l3-so-nhom", "Hai chồng mẩu bình và mũ, Bạn nhỏ đếm", function (svg) {
    nen(svg, "#f7f1df", "#e4c99a", 150);
    them(svg, "rect", net({ x: 16, y: 36, width: 70, height: 96, rx: 4, fill: "#d7eef8" }));
    them(svg, "rect", net({ x: 100, y: 64, width: 54, height: 68, rx: 4, fill: "#fde7c2" }));
    binh(svg, 34, 52);
    ao(svg, 112, 78);
    nv(svg, "ban-nho-3-nhay-vui", 186, 56, 124);
  });
  canh("l3-ke-xep", "Ba ô chuyện xếp tin, Bạn đồng hành kể", function (svg) {
    nen(svg, "#f8efe0", "#e4c99a", 148);
    ban(svg, 148);
    them(svg, "rect", net({ x: 12, y: 20, width: 48, height: 64, rx: 4, fill: "#fff" }));
    them(svg, "rect", net({ x: 68, y: 20, width: 48, height: 64, rx: 4, fill: "#d7ead0" }));
    them(svg, "rect", net({ x: 124, y: 20, width: 48, height: 64, rx: 4, fill: "#d7eef8" }));
    nv(svg, "ban-dong-hanh-1-dung-vay", 180, 46, 128);
  });
  canh("l3-doc-bang", "Bảng số đã đếm, Bạn nhỏ đọc", function (svg) {
    nen(svg, "#d9e7f7", "#e7d3b0", 162);
    bang(svg, 16, 16, 140, 130, "#1d4aa8");
    them(svg, "rect", { x: 36, y: 78, width: 90, height: 16, fill: "#0f9f7b" });
    them(svg, "rect", { x: 36, y: 102, width: 40, height: 16, fill: "#d99a1e" });
    nv(svg, "ban-nho-2-buoc", 176, 64, 130);
  });
  canh("l3-ket-sai", "Mũi tên sai trên bảng số, Rô-bốt nhỏ", function (svg) {
    nen(svg, "#efe4cf", "#d7c4a3", 160);
    bang(svg, 14, 20, 130, 120, "#d4445a");
    them(svg, "path", { d: "M40 90 H120", stroke: "#d4445a", "stroke-width": "4", fill: "none" });
    them(svg, "path", { d: "M108 80 l16 10 -16 10 z", fill: "#d4445a" });
    nv(svg, "ro-bot-nho-1-dung-vay", 168, 58, 136);
  });
  canh("l3-noi-ket", "Thẻ số và thẻ câu kết, Bạn đồng hành nối", function (svg) {
    nen(svg, "#e7eef8", "#d7c4a3", 152);
    the(svg, 16, 36, "#fff");
    the(svg, 16, 80, "#d7eef8");
    the(svg, 16, 124, "#fde7c2");
    them(svg, "rect", net({ x: 110, y: 40, width: 78, height: 28, rx: 4, fill: "#d7ead0" }));
    them(svg, "rect", net({ x: 110, y: 84, width: 78, height: 28, rx: 4, fill: "#f6d5d8" }));
    them(svg, "rect", net({ x: 110, y: 128, width: 78, height: 28, rx: 4, fill: "#fde7c2" }));
    nv(svg, "ban-dong-hanh-2-buoc", 200, 60, 116);
  });
  canh("l3-ba-hop", "Ba hộp giữ, bỏ và hỏi, Bạn nhỏ", function (svg) {
    nen(svg, "#f7f1df", "#c4a574", 150);
    ro(svg, 12, 96, "#d7ead0");
    ro(svg, 86, 96, "#f6d5d8");
    ro(svg, 158, 96, "#fde7c2");
    the(svg, 28, 36, "#fff");
    the(svg, 100, 28, "#d7eef8");
    nv(svg, "ban-nho-1-dung-vay", 206, 52, 110);
  });
  canh("l3-dien-ket", "Dải câu còn trống, Rô-bốt nhỏ", function (svg) {
    nen(svg, "#e7f3fb", "#e4c99a", 156);
    them(svg, "rect", net({ x: 16, y: 48, width: 180, height: 64, rx: 8, fill: "#fff" }));
    them(svg, "rect", { x: 28, y: 70, width: 40, height: 16, fill: "#dfe5f1" });
    them(svg, "rect", { x: 78, y: 70, width: 40, height: 16, fill: "#dfe5f1" });
    them(svg, "rect", { x: 128, y: 70, width: 48, height: 16, fill: "#d7ead0" });
    nv(svg, "ro-bot-nho-2-buoc", 200, 58, 112);
  });
  canh("l3-chon-ket", "Bảng giày và dép, Bạn đồng hành", function (svg) {
    nen(svg, "#f8efe0", "#e7d3b0", 158);
    bang(svg, 14, 16, 120, 110, "#1d4aa8");
    giay(svg, 28, 70);
    them(svg, "path", net({ d: "M78 100 h30 l6 8 h-40 z", fill: "#7ec8e3" }));
    nv(svg, "ban-dong-hanh-1-dung-vay", 160, 56, 140);
  });
  canh("l3-thi-ket", "Bảng chậu ba cột, Bạn nhỏ cầm thẻ", function (svg) {
    nen(svg, "#e7f3e4", "#c5d3a4", 160);
    them(svg, "rect", net({ x: 16, y: 28, width: 46, height: 70, rx: 4, fill: "#fff" }));
    them(svg, "rect", net({ x: 70, y: 28, width: 46, height: 70, rx: 4, fill: "#fff" }));
    them(svg, "rect", net({ x: 124, y: 28, width: 46, height: 70, rx: 4, fill: "#fff" }));
    cay(svg, 30, 78);
    cay(svg, 84, 78);
    nv(svg, "ban-nho-2-buoc", 186, 62, 122);
  });
  canh("l3-go-ket", "Màn hình bảng số và bàn phím, Bạn nhỏ gõ", function (svg) {
    nen(svg, "#e7eef8", "#d7c4a3", 166);
    man(svg, 14, 12, 168, 108, false);
    them(svg, "rect", { x: 32, y: 40, width: 70, height: 10, fill: "#0f9f7b" });
    them(svg, "rect", { x: 32, y: 58, width: 36, height: 10, fill: "#d99a1e" });
    phim(svg, 40, 136);
    nv(svg, "ban-nho-3-nhay-vui", 190, 64, 120);
  }, "ngang");
  canh("l3-hoi-ket", "Ghế tổ còn trống cạnh bảng nháp, Rô-bốt nhỏ", function (svg) {
    nen(svg, "#efe4cf", "#c4a574", 152);
    danh(svg, 16, 24);
    them(svg, "rect", net({ x: 110, y: 90, width: 54, height: 46, rx: 6, fill: "#f7f9fd" }));
    them(svg, "rect", net({ x: 124, y: 70, width: 26, height: 22, rx: 4, fill: "#dfe5f1" }));
    bien(svg, 180, 24, "#fde7c2");
    nv(svg, "ro-bot-nho-1-dung-vay", 200, 78, 112);
  });
  canh("l3-ke-ket", "Ba ô chuyện kết luận, Bạn đồng hành", function (svg) {
    nen(svg, "#d9e7f7", "#e4c99a", 146);
    ban(svg, 146);
    bang(svg, 12, 16, 52, 70, "#1d4aa8");
    them(svg, "rect", net({ x: 72, y: 24, width: 48, height: 62, rx: 4, fill: "#fff" }));
    them(svg, "path", { d: "M80 48 h32 M80 62 h24", stroke: "#d4445a", "stroke-width": "3", fill: "none" });
    them(svg, "rect", net({ x: 128, y: 24, width: 48, height: 62, rx: 4, fill: "#fde7c2" }));
    nv(svg, "ban-dong-hanh-3-nhay-vui", 184, 44, 126);
  });
  canh("l3-may-giup", "Cả nhóm quay vào loa và bàn phím, Bạn đồng hành", function (svg) {
    nen(svg, "#e7eef8", "#d7c4a3", 164);
    them(svg, "rect", net({ x: 70, y: 24, width: 36, height: 52, rx: 4, fill: "#24345f" }));
    them(svg, "circle", net({ cx: 88, cy: 46, r: 10, fill: "#dfe5f1" }));
    phim(svg, 120, 48);
    nv(svg, "ban-nho-2-buoc", 8, 96, 96);
    nv(svg, "ban-dong-hanh-2-buoc", 200, 78, 112);
  });
  canh("l3-bo-phan", "Bàn phím, loa và nút nguồn, Rô-bốt nhỏ", function (svg) {
    nen(svg, "#f7f1df", "#e4c99a", 158);
    ban(svg, 158);
    phim(svg, 12, 108);
    them(svg, "circle", net({ cx: 78, cy: 78, r: 16, fill: "#d4445a" }));
    them(svg, "rect", net({ x: 108, y: 48, width: 40, height: 56, rx: 4, fill: "#24345f" }));
    them(svg, "circle", { cx: 128, cy: 72, r: 12, fill: "#dfe5f1", stroke: "#16244a", "stroke-width": "2" });
    nv(svg, "ro-bot-nho-3-nhay-vui", 168, 58, 120);
  });
  canh("l3-duoc-nho", "Hai khay việc em làm và việc nhờ thầy, Bạn nhỏ", function (svg) {
    nen(svg, "#e7f3e4", "#c5d3a4", 154);
    ro(svg, 16, 100, "#d7ead0");
    ro(svg, 100, 100, "#fde7c2");
    the(svg, 28, 36, "#fff");
    the(svg, 112, 40, "#f6d5d8");
    nv(svg, "ban-nho-1-dung-vay", 190, 52, 122);
  });
  canh("l3-hien-may", "Bàn máy hiện dần bàn phím, loa và nút, Bạn đồng hành", function (svg, buoc) {
    var b = buoc == null ? 99 : buoc;
    nen(svg, "#d5e2f2", "#e7d3b0", 160);
    nv(svg, "ban-dong-hanh-1-dung-vay", 214, 62, 102);
    them(svg, "rect", net({ x: 36, y: 40, width: 128, height: 78, rx: 6, fill: "#24345f" }));
    them(svg, "rect", { x: 46, y: 50, width: 108, height: 52, fill: "#f7f9fd" });
    them(svg, "rect", net({ x: 20, y: 126, width: 184, height: 14, rx: 3, fill: "#c4a574" }));
    them(svg, "rect", { x: 32, y: 140, width: 10, height: 20, fill: "#8a5a32" });
    them(svg, "rect", { x: 182, y: 140, width: 10, height: 20, fill: "#8a5a32" });
    if (b >= 2) phim(svg, 56, 102);
    if (b >= 3) {
      them(svg, "rect", net({ x: 172, y: 52, width: 34, height: 48, rx: 4, fill: "#24345f" }));
      them(svg, "circle", { cx: 189, cy: 74, r: 10, fill: "#dfe5f1" });
    }
    if (b >= 4) them(svg, "circle", net({ cx: 58, cy: 76, r: 14, fill: "#d4445a" }));
  }, "ngang");
  canh("l3-thu-tu-may", "Bốn thẻ việc cạnh bàn máy, Bạn nhỏ", function (svg) {
    nen(svg, "#e7eef8", "#d7c4a3", 166);
    the(svg, 12, 28, "#fff");
    the(svg, 64, 28, "#d7eef8");
    the(svg, 12, 72, "#fde7c2");
    the(svg, 64, 72, "#d7ead0");
    phim(svg, 130, 80);
    nv(svg, "ban-nho-3-nhay-vui", 196, 64, 116);
  });
  canh("l3-cham-sai", "Nút nguồn và loa, Rô-bốt nhỏ giơ thẻ dừng", function (svg) {
    nen(svg, "#f8efe0", "#e4c99a", 158);
    them(svg, "circle", net({ cx: 48, cy: 70, r: 22, fill: "#d4445a" }));
    them(svg, "rect", net({ x: 90, y: 40, width: 40, height: 58, rx: 4, fill: "#24345f" }));
    them(svg, "circle", { cx: 110, cy: 66, r: 12, fill: "#dfe5f1", stroke: "#16244a", "stroke-width": "2" });
    the(svg, 150, 36, "#fff");
    nv(svg, "ro-bot-nho-2-buoc", 188, 70, 120);
  });
  canh("l3-thi-may", "Ba tổ đứng trước một máy, Bạn đồng hành", function (svg) {
    nen(svg, "#d9e7f7", "#e7d3b0", 162);
    man(svg, 90, 12, 140, 86, false);
    them(svg, "rect", net({ x: 16, y: 130, width: 70, height: 22, rx: 4, fill: "#f2c14e" }));
    them(svg, "rect", net({ x: 100, y: 130, width: 70, height: 22, rx: 4, fill: "#7ec8e3" }));
    them(svg, "rect", net({ x: 184, y: 130, width: 70, height: 22, rx: 4, fill: "#f3b4c0" }));
    nv(svg, "ban-dong-hanh-2-buoc", 16, 48, 80);
  });
  canh("l3-go-ten", "Màn hình chỗ gõ tên tổ, Bạn nhỏ", function (svg) {
    nen(svg, "#e7f3fb", "#d7c4a3", 166);
    man(svg, 16, 14, 170, 110, false);
    them(svg, "rect", { x: 36, y: 48, width: 120, height: 14, rx: 3, fill: "#dfe5f1" });
    them(svg, "rect", { x: 36, y: 48, width: 64, height: 14, rx: 3, fill: "#1d4aa8" });
    phim(svg, 48, 138);
    nv(svg, "ban-nho-2-buoc", 196, 66, 116);
  }, "ngang");
  canh("l3-ke-may", "Ghế, dây cắm và hộp máy, Rô-bốt nhỏ kể", function (svg) {
    nen(svg, "#efe4cf", "#c4a574", 156);
    them(svg, "rect", net({ x: 16, y: 100, width: 46, height: 36, rx: 4, fill: "#5a6989" }));
    them(svg, "rect", net({ x: 24, y: 78, width: 30, height: 24, rx: 4, fill: "#dfe5f1" }));
    them(svg, "path", { d: "M78 150 C96 120 110 130 124 108", stroke: "#16244a", "stroke-width": "4", fill: "none" });
    them(svg, "rect", net({ x: 128, y: 70, width: 50, height: 62, rx: 4, fill: "#24345f" }));
    nv(svg, "ro-bot-nho-1-dung-vay", 190, 52, 120);
  });

})();
