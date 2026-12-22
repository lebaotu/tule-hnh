(function () {
  "use strict";
  var C = window.HDDH_CHUNG;
  var el = C.el;
  var TEN_GD = {
    "khoi-dong": "Khởi động",
    "kham-pha": "Khám phá",
    "luyen-tap": "Luyện tập",
    "van-dung": "Vận dụng"
  };
  var TEN_HT = { "ca-lop": "Cả lớp", nhom: "Nhóm", cap: "Cặp", "ca-nhan": "Cá nhân" };
  var TEN_DANG = {
    "ghep-cap": "Ghép cặp",
    "phan-loai": "Phân loại",
    "sap-thu-tu": "Sắp thứ tự",
    "tim-loi": "Tìm lỗi sai",
    "doan-hinh": "Đoán hình",
    "chon-dap-an": "Chọn đáp án",
    "dien-cho-trong": "Điền chỗ trống",
    "so-do-cay": "Sơ đồ cây",
    "tinh-huong": "Xử lý tình huống",
    "thu-thach-to": "Thử thách theo tổ",
    "thuc-hanh": "Thực hành theo bước",
    "ve-ke": "Vẽ hoặc kể chuyện"
  };
  var S = {
    lop: 3,
    tuan: 1,
    giai: "tat-ca",
    tim: "",
    chiDau: false,
    ma: "",
    nen: "sang",
    dau: [],
    tiet: [],
    chieu: null,
    dieu: null,
    hien: false,
    dongHo: null,
    conLai: 0,
    moGoi: false
  };

  function kh(lop) { return window.HDDH_KE_HOACH[String(lop)] || []; }
  function baiTuan(lop, tuan) {
    var ds = kh(lop);
    var i;
    for (i = 0; i < ds.length; i++) if (ds[i].tuan === tuan) return ds[i];
    return null;
  }
  function dsHd() { return window.HDDH_DU_LIEU || []; }
  function timHd(ma) {
    var ds = dsHd();
    var i;
    for (i = 0; i < ds.length; i++) if (ds[i].ma === ma) return ds[i];
    return null;
  }
  function luu(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  function doc(k, mac) {
    try {
      var t = localStorage.getItem(k);
      return t ? JSON.parse(t) : mac;
    } catch (e) { return mac; }
  }
  function chuan(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  }
  function loc() {
    return dsHd().filter(function (hd) {
      if (hd.lop !== S.lop) return false;
      if (S.tuan && hd.tuan !== S.tuan) return false;
      if (S.giai !== "tat-ca" && hd.giaiDoan !== S.giai) return false;
      if (S.chiDau && S.dau.indexOf(hd.ma) < 0) return false;
      if (S.tim) {
        var hay = chuan([hd.ma, hd.ten, hd.bai, hd.chuDe, hd.mucTieu, TEN_DANG[hd.dang] || ""].join(" "));
        if (hay.indexOf(chuan(S.tim)) < 0) return false;
      }
      return true;
    });
  }
  function nut(text, cls, icon) {
    var con = [];
    if (icon) con.push(C.svg(icon));
    con.push(text);
    return el("button", { type: "button", class: cls || "nut" }, con);
  }

  function dienTuan() {
    var sel = document.getElementById("tuan");
    var i;
    C.xoa(sel);
    sel.appendChild(el("option", { value: "0", text: "Tất cả tuần" }));
    for (i = 1; i <= 35; i++) sel.appendChild(el("option", { value: String(i), text: "Tuần " + i }));
    sel.value = String(S.tuan);
  }
  function dienBai() {
    var sel = document.getElementById("bai");
    C.xoa(sel);
    sel.appendChild(el("option", { value: "0", text: "Tất cả bài" }));
    kh(S.lop).forEach(function (b) {
      sel.appendChild(el("option", { value: String(b.tuan), text: "Tuần " + b.tuan + ". " + b.bai }));
    });
    sel.value = String(S.tuan);
  }
  function datHash(h) {
    try {
      if (!h) {
        if (location.hash) history.replaceState(null, "", location.pathname + location.search);
        return;
      }
      if (location.hash === "#" + h) return;
      history.replaceState(null, "", "#" + h);
    } catch (e) {}
  }
  function chonMa(ma) {
    S.ma = ma;
    datHash(ma);
    ve();
  }
  function veThuoc() {
    var hop = document.getElementById("thuoc");
    var co = {};
    C.xoa(hop);
    dsHd().forEach(function (hd) { if (hd.lop === S.lop) co[hd.tuan] = true; });
    var i;
    for (i = 1; i <= 35; i++) {
      (function (tuan) {
        var b = el("button", { type: "button", "aria-pressed": S.tuan === tuan ? "true" : "false", "aria-label": "Tuần " + tuan }, [
          String(tuan),
          el("i", { class: "cham", hidden: !co[tuan] })
        ]);
        b.addEventListener("click", function () {
          S.tuan = tuan;
          document.getElementById("tuan").value = String(tuan);
          document.getElementById("bai").value = String(tuan);
          luu("hddh-tuan", S.tuan);
          var ds = loc();
          S.ma = ds.length ? ds[0].ma : "";
          datHash(S.ma);
          ve();
        });
        hop.appendChild(b);
      })(i);
    }
  }
  function veDauSo(ds) {
    var hop = document.getElementById("dau-so");
    var bai = S.tuan ? baiTuan(S.lop, S.tuan) : null;
    var tong = 0;
    var i;
    C.xoa(hop);
    for (i = 0; i < ds.length; i++) tong += ds[i].phut;
    if (bai) {
      hop.appendChild(el("h2", { text: "Tuần " + bai.tuan + ". " + bai.bai }));
      hop.appendChild(el("p", { text: (bai.chuDe || "Tuần không gắn chủ đề") + (bai.loai ? " · " + bai.loai : "") + " · " + ds.length + " hoạt động · " + tong + " phút" }));
    } else {
      hop.appendChild(el("h2", { text: "Lớp " + S.lop }));
      hop.appendChild(el("p", { text: ds.length + " hoạt động · " + tong + " phút" }));
    }
  }
  function veDs(ds) {
    var ol = document.getElementById("ds");
    C.xoa(ol);
    veDauSo(ds);
    if (!ds.length) {
      ol.appendChild(el("li", { class: "trong", text: "Chưa có hoạt động cho lựa chọn này." }));
      return;
    }
    ds.forEach(function (hd) {
      var mo = el("button", { type: "button", class: "dong", "data-gd": hd.giaiDoan, "aria-current": hd.ma === S.ma ? "true" : "false" }, [
        el("span", { class: "phut", text: hd.phut + " phút" }),
        el("span", {}, [
          el("span", { class: "ma", text: hd.ma }),
          el("strong", { text: hd.ten }),
          el("span", { class: "phu", text: TEN_GD[hd.giaiDoan] + " · " + TEN_HT[hd.hinhThuc] + " · " + (TEN_DANG[hd.dang] || hd.dang) })
        ])
      ]);
      mo.addEventListener("click", function () { chonMa(hd.ma); });
      var sao = el("button", {
        type: "button",
        class: "sao",
        "aria-pressed": S.dau.indexOf(hd.ma) >= 0 ? "true" : "false",
        "aria-label": "Đánh dấu " + hd.ten
      }, [C.svg("M12 3.2l2.5 5 5.5.8-4 3.9.9 5.5L12 15.8 7.1 18.4l.9-5.5-4-3.9 5.5-.8z")]);
      sao.addEventListener("click", function () { doiDau(hd.ma); });
      ol.appendChild(el("li", { class: "dong-hang" }, [mo, sao]));
    });
  }
  function doan(tieu, noi) {
    var khoi = el("section", { class: "khoi" });
    khoi.appendChild(el("h3", { text: tieu }));
    if (typeof noi === "string") khoi.appendChild(el("p", { text: noi }));
    else {
      var ul = el("ul");
      noi.forEach(function (d) { ul.appendChild(el("li", { text: d })); });
      khoi.appendChild(ul);
    }
    return khoi;
  }
  function veBai() {
    var hop = document.getElementById("trang-bai");
    var hd = timHd(S.ma);
    C.xoa(hop);
    if (!hd) {
      var bai = S.tuan ? baiTuan(S.lop, S.tuan) : null;
      hop.appendChild(el("div", { class: "trang" }, [
        el("h2", { text: bai ? bai.bai : "Chưa chọn hoạt động" }),
        el("p", { class: "meta", text: "Mẫu này chưa soạn hoạt động cho lựa chọn hiện tại." })
      ]));
      return;
    }
    var trongTiet = S.tiet.indexOf(hd.ma) >= 0;
    var daDau = S.dau.indexOf(hd.ma) >= 0;
    var trang = el("div", { class: "trang" });
    trang.appendChild(el("p", { class: "so-tuan", text: String(hd.tuan) }));
    trang.appendChild(el("span", { class: "bang-gd", "data-gd": hd.giaiDoan, text: TEN_GD[hd.giaiDoan] }));
    trang.appendChild(el("h2", { text: hd.ten }));
    trang.appendChild(el("p", { class: "meta", text: hd.ma + " · Lớp " + hd.lop + " · Tuần " + hd.tuan + " · " + hd.phut + " phút · " + TEN_HT[hd.hinhThuc] + " · " + (TEN_DANG[hd.dang] || hd.dang) + (hd.may ? " · Làm trên máy" : "") }));
    trang.appendChild(el("p", { text: hd.bai }));
    var hang = el("div", { class: "hang-nut" });
    var bChieu = nut("Chiếu", "nut nut-chinh", ["M4 5h16v11H4z", "M8 20h8", "M12 16v4"]);
    var bIn = nut("In phiếu", "nut", ["M6 9V3h12v6", "M4 10h16v6h-2", "M8 14h8v6H8z"]);
    var bDap = nut("In đáp án", "nut");
    var bDau = nut(daDau ? "Bỏ đánh dấu" : "Đánh dấu", "nut");
    var bTiet = nut(trongTiet ? "Bỏ khỏi tiết" : "Đưa vào tiết", "nut");
    bChieu.addEventListener("click", function () { moChieu([hd], 0); });
    bIn.addEventListener("click", function () { inAn(hd, false); });
    bDap.addEventListener("click", function () { inAn(hd, true); });
    if (!hd.phieu) { bIn.disabled = true; bDap.disabled = true; }
    bDau.addEventListener("click", function () { doiDau(hd.ma); });
    bTiet.addEventListener("click", function () { doiTiet(hd.ma); });
    hang.appendChild(bChieu);
    hang.appendChild(bIn);
    hang.appendChild(bDap);
    hang.appendChild(bDau);
    hang.appendChild(bTiet);
    trang.appendChild(hang);
    trang.appendChild(doan("Mục tiêu", hd.mucTieu));
    trang.appendChild(doan("Năng lực số", hd.nangLuc.join(", ") || "Tuần này không gắn mã."));
    trang.lastChild.querySelector("p").className = "ma-nl";
    trang.appendChild(doan("Chuẩn bị", hd.chuanBi));
    var hai = el("div", { class: "hai-cot" });
    hai.appendChild(doan("Thầy làm", hd.buocThay));
    hai.appendChild(doan("Trò làm", hd.buocTro));
    trang.appendChild(hai);
    trang.appendChild(doan("Câu hỏi gợi mở", hd.cauHoi));
    trang.appendChild(doan("Sản phẩm", hd.sanPham));
    trang.appendChild(doan("Hỗ trợ", hd.hoTro));
    trang.appendChild(doan("Mở rộng", hd.moRong));
    hop.appendChild(trang);
  }
  function veKhay() {
    var khay = document.getElementById("khay");
    var ds = [];
    var tong = 0;
    var i;
    for (i = 0; i < S.tiet.length; i++) {
      var hd = timHd(S.tiet[i]);
      if (hd) ds.push(hd);
    }
    if (!ds.length) {
      khay.hidden = true;
      document.body.classList.remove("co-khay");
      return;
    }
    khay.hidden = false;
    document.body.classList.add("co-khay");
    for (i = 0; i < ds.length; i++) tong += ds[i].phut;
    document.getElementById("khay-tong").textContent = "Ghép tiết · " + ds.length + " hoạt động · " + tong + " phút";
    var hop = document.getElementById("khay-ds");
    C.xoa(hop);
    ds.forEach(function (hd, idx) {
      var len = el("button", { type: "button", class: "nut nut-nho", text: "Lên" });
      var xuong = el("button", { type: "button", class: "nut nut-nho", text: "Xuống" });
      var bo = el("button", { type: "button", class: "nut nut-nho", text: "Bỏ" });
      len.disabled = idx === 0;
      xuong.disabled = idx === ds.length - 1;
      len.addEventListener("click", function () { doiCho(idx, idx - 1); });
      xuong.addEventListener("click", function () { doiCho(idx, idx + 1); });
      bo.addEventListener("click", function () { doiTiet(hd.ma); });
      hop.appendChild(el("div", { class: "mot-tiet" }, [
        el("span", { text: hd.ma + " " + hd.ten }),
        len, xuong, bo
      ]));
    });
  }
  function doiCho(a, b) {
    var tmp = S.tiet[a];
    S.tiet[a] = S.tiet[b];
    S.tiet[b] = tmp;
    luu("hddh-tiet", S.tiet);
    veKhay();
  }
  function doiTiet(ma) {
    var i = S.tiet.indexOf(ma);
    if (i < 0) S.tiet.push(ma);
    else S.tiet.splice(i, 1);
    luu("hddh-tiet", S.tiet);
    ve();
  }
  function doiDau(ma) {
    var i = S.dau.indexOf(ma);
    if (i < 0) S.dau.push(ma);
    else S.dau.splice(i, 1);
    luu("hddh-dau", S.dau);
    ve();
  }
  function veNutNen() {
    document.querySelectorAll(".nen button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-nen") === S.nen ? "true" : "false");
    });
    document.querySelectorAll(".lop button").forEach(function (b) {
      b.setAttribute("aria-pressed", Number(b.getAttribute("data-lop")) === S.lop ? "true" : "false");
    });
    document.getElementById("loc-dau").setAttribute("aria-pressed", S.chiDau ? "true" : "false");
  }
  function ve() {
    var ds = loc();
    if (S.ma && !timHd(S.ma)) S.ma = "";
    if (!S.ma && ds.length) S.ma = ds[0].ma;
    veThuoc();
    veDs(ds);
    veBai();
    veKhay();
    veNutNen();
  }

  function veGio() {
    var g = Math.max(0, S.conLai | 0);
    var p = Math.floor(g / 60);
    var s = g % 60;
    var o = document.getElementById("chieu-gio");
    o.textContent = p + ":" + (s < 10 ? "0" : "") + s;
    o.classList.toggle("het-gio", S.chieu && g === 0);
  }
  function batGio() {
    var nutGio = document.getElementById("nut-gio");
    if (S.dongHo) {
      clearInterval(S.dongHo);
      S.dongHo = null;
      nutGio.textContent = "Đếm giờ";
      return;
    }
    if (S.conLai <= 0) return;
    nutGio.textContent = "Dừng giờ";
    S.dongHo = setInterval(function () {
      if (S.conLai > 0) S.conLai -= 1;
      veGio();
      if (S.conLai <= 0) {
        clearInterval(S.dongHo);
        S.dongHo = null;
        nutGio.textContent = "Đếm giờ";
      }
    }, 1000);
  }
  function veMan() {
    var hd = S.chieu.ds[S.chieu.i];
    var dang = window.HDDH_DANG[hd.dang];
    document.getElementById("chieu-meta").textContent = hd.ma + " · " + TEN_GD[hd.giaiDoan] + " · " + (S.chieu.i + 1) + "/" + S.chieu.ds.length;
    document.getElementById("chieu-ten").textContent = hd.ten;
    document.getElementById("nut-truoc").disabled = S.chieu.i === 0;
    document.getElementById("nut-sau").disabled = S.chieu.i === S.chieu.ds.length - 1;
    document.getElementById("nut-hien").textContent = S.hien ? "Ẩn đáp án" : "Hiện đáp án";
    var goi = document.getElementById("chieu-goi");
    C.xoa(goi);
    goi.hidden = !S.moGoi;
    if (S.moGoi) {
      goi.appendChild(el("p", {}, [el("strong", { text: "Hỗ trợ. " }), hd.hoTro]));
      goi.appendChild(el("p", {}, [el("strong", { text: "Mở rộng. " }), hd.moRong]));
    }
    var hop = document.getElementById("san-chieu");
    S.dieu = dang && dang.ve ? dang.ve(hop, hd) : null;
    if (S.hien && S.dieu) S.dieu.hien(true);
    if (S.dongHo) {
      clearInterval(S.dongHo);
      S.dongHo = null;
    }
    S.conLai = hd.phut * 60;
    document.getElementById("nut-gio").textContent = "Đếm giờ";
    veGio();
    datHash("chieu/" + hd.ma);
  }
  function moChieu(ds, i) {
    S.chieu = { ds: ds, i: i || 0 };
    S.hien = false;
    S.moGoi = false;
    document.getElementById("chieu").hidden = false;
    document.body.classList.add("dang-chieu");
    veMan();
  }
  function dongChieu(giuHash) {
    if (S.dongHo) clearInterval(S.dongHo);
    S.dongHo = null;
    S.chieu = null;
    S.dieu = null;
    document.getElementById("chieu").hidden = true;
    document.body.classList.remove("dang-chieu");
    if (!giuHash) datHash(S.ma || "");
  }
  function buoc(n) {
    if (!S.chieu) return;
    var i = S.chieu.i + n;
    if (i < 0 || i >= S.chieu.ds.length) return;
    S.chieu.i = i;
    S.hien = false;
    veMan();
  }
  function lamLai() {
    S.hien = false;
    document.getElementById("nut-hien").textContent = "Hiện đáp án";
    if (S.dieu && S.dieu.lai) S.dieu.lai();
    if (S.chieu) {
      if (S.dongHo) { clearInterval(S.dongHo); S.dongHo = null; }
      S.conLai = S.chieu.ds[S.chieu.i].phut * 60;
      document.getElementById("nut-gio").textContent = "Đếm giờ";
      veGio();
    }
  }
  function doiHien() {
    S.hien = !S.hien;
    document.getElementById("nut-hien").textContent = S.hien ? "Ẩn đáp án" : "Hiện đáp án";
    if (S.dieu && S.dieu.hien) S.dieu.hien(S.hien);
  }

  function inAn(hd, laDapAn) {
    if (!hd.phieu) return;
    var v = document.getElementById("vung-in");
    var bai = el("article", { class: "phieu" });
    C.xoa(v);
    bai.appendChild(el("header", { class: "phieu-dau" }, [
      el("img", { src: "assets/logo-truong-huynh-ngoc-hue.png", alt: "", width: "56", height: "56" }),
      el("div", {}, [
        el("p", { class: "phieu-truong", text: "TRƯỜNG TIỂU HỌC HUỲNH NGỌC HUỆ" }),
        el("p", { text: laDapAn ? "Đáp án — dành cho giáo viên" : "Phiếu hoạt động · Tin học" }),
        el("p", { text: "Tác giả: Lê Bảo Tú · Giáo viên Tin học" })
      ])
    ]));
    bai.appendChild(el("h1", { text: hd.ten }));
    bai.appendChild(el("p", { text: hd.ma + " · Lớp " + hd.lop + " · Tuần " + hd.tuan + " · " + hd.phut + " phút" }));
    bai.appendChild(el("p", { text: hd.bai }));
    if (!laDapAn) bai.appendChild(el("p", { text: "Họ và tên: ................................    Lớp: ........" }));
    bai.appendChild(el("p", { text: hd.phieu.huongDan }));
    var ol = el("ol");
    hd.phieu.cau.forEach(function (c) {
      var li = el("li", { class: "cau" });
      li.appendChild(el("p", { text: c.hoi }));
      if (c.y) {
        c.y.forEach(function (y, i) {
          var chu = String.fromCharCode(65 + i) + ". " + y;
          if (laDapAn && c.dung === i) chu += "  ← đáp án";
          li.appendChild(el("p", { text: chu }));
        });
      }
      if (c.mo) li.appendChild(el("p", { text: laDapAn ? "Câu mở." : "................................................................" }));
      else if (!c.y && !laDapAn) li.appendChild(el("p", { class: "dong-ke", text: "................................................................" }));
      ol.appendChild(li);
    });
    bai.appendChild(ol);
    if (laDapAn) {
      bai.appendChild(el("h2", { text: "Phần thầy giữ" }));
      String(hd.dapAnThay || "").split("\n").forEach(function (dong) {
        if (dong.trim()) bai.appendChild(el("p", { text: dong }));
      });
    }
    v.appendChild(bai);
    window.print();
  }

  function apHash() {
    var h = "";
    try { h = decodeURIComponent(location.hash.replace(/^#/, "")); } catch (e) { h = ""; }
    if (h.indexOf("chieu/") === 0) {
      var hd = timHd(h.slice(6));
      if (!hd) return;
      S.lop = hd.lop;
      S.tuan = hd.tuan;
      S.ma = hd.ma;
      S.giai = "tat-ca";
      document.getElementById("giai").value = "tat-ca";
      document.getElementById("tim").value = "";
      S.tim = "";
      dienBai();
      document.getElementById("tuan").value = String(S.tuan);
      document.getElementById("bai").value = String(S.tuan);
      ve();
      moChieu([hd], 0);
      return;
    }
    if (/^L[345]-T\d{2}-\d{2}$/.test(h)) {
      var hd2 = timHd(h);
      if (!hd2) return;
      S.lop = hd2.lop;
      S.tuan = hd2.tuan;
      S.ma = hd2.ma;
      dienBai();
      document.getElementById("tuan").value = String(S.tuan);
      document.getElementById("bai").value = String(S.tuan);
    }
  }

  function gan() {
    document.querySelectorAll(".lop button").forEach(function (b) {
      b.addEventListener("click", function () {
        S.lop = Number(b.getAttribute("data-lop"));
        luu("hddh-lop", S.lop);
        dienBai();
        var ds = loc();
        S.ma = ds.length ? ds[0].ma : "";
        datHash(S.ma);
        ve();
      });
    });
    document.querySelectorAll(".nen button").forEach(function (b) {
      b.addEventListener("click", function () {
        S.nen = b.getAttribute("data-nen");
        document.documentElement.setAttribute("data-nen", S.nen);
        luu("hddh-nen", S.nen);
        veNutNen();
      });
    });
    document.getElementById("tuan").addEventListener("change", function (ev) {
      S.tuan = Number(ev.target.value);
      document.getElementById("bai").value = String(S.tuan);
      luu("hddh-tuan", S.tuan);
      var ds = loc();
      S.ma = ds.length ? ds[0].ma : "";
      datHash(S.ma);
      ve();
    });
    document.getElementById("bai").addEventListener("change", function (ev) {
      S.tuan = Number(ev.target.value);
      document.getElementById("tuan").value = String(S.tuan);
      luu("hddh-tuan", S.tuan);
      var ds = loc();
      S.ma = ds.length ? ds[0].ma : "";
      datHash(S.ma);
      ve();
    });
    document.getElementById("giai").addEventListener("change", function (ev) {
      S.giai = ev.target.value;
      var ds = loc();
      S.ma = ds.length ? ds[0].ma : "";
      ve();
    });
    document.getElementById("tim").addEventListener("input", function (ev) {
      S.tim = ev.target.value;
      var ds = loc();
      if (S.ma && ds.every(function (h) { return h.ma !== S.ma; })) S.ma = ds.length ? ds[0].ma : "";
      veDs(ds);
      veBai();
    });
    document.getElementById("loc-dau").addEventListener("click", function () {
      S.chiDau = !S.chiDau;
      var ds = loc();
      S.ma = ds.length ? ds[0].ma : "";
      ve();
    });
    document.getElementById("khay-chieu").addEventListener("click", function () {
      var ds = S.tiet.map(timHd).filter(Boolean);
      if (ds.length) moChieu(ds, 0);
    });
    document.getElementById("khay-xoa").addEventListener("click", function () {
      S.tiet = [];
      luu("hddh-tiet", S.tiet);
      ve();
    });
    document.getElementById("nut-thoat").addEventListener("click", dongChieu);
    document.getElementById("nut-truoc").addEventListener("click", function () { buoc(-1); });
    document.getElementById("nut-sau").addEventListener("click", function () { buoc(1); });
    document.getElementById("nut-lai").addEventListener("click", lamLai);
    document.getElementById("nut-hien").addEventListener("click", doiHien);
    document.getElementById("nut-gio").addEventListener("click", batGio);
    document.getElementById("nut-goi").addEventListener("click", function () {
      S.moGoi = !S.moGoi;
      document.getElementById("chieu-goi").hidden = !S.moGoi;
      if (S.moGoi && S.chieu) {
        var hd = S.chieu.ds[S.chieu.i];
        var goi = document.getElementById("chieu-goi");
        C.xoa(goi);
        goi.appendChild(el("p", {}, [el("strong", { text: "Hỗ trợ. " }), hd.hoTro]));
        goi.appendChild(el("p", {}, [el("strong", { text: "Mở rộng. " }), hd.moRong]));
      }
    });
    document.addEventListener("keydown", function (ev) {
      var tag = ev.target && ev.target.tagName;
      if (!S.chieu) {
        if (ev.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
          ev.preventDefault();
          document.getElementById("tim").focus();
        }
        return;
      }
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (ev.key === "Escape") dongChieu();
      else if (ev.key === "a" || ev.key === "A") doiHien();
      else if (ev.key === "r" || ev.key === "R") lamLai();
      else if (ev.key === "ArrowRight") buoc(1);
      else if (ev.key === "ArrowLeft") buoc(-1);
      else if (ev.key === " " && tag !== "BUTTON") { ev.preventDefault(); batGio(); }
      else if (S.dieu && S.dieu.phim) S.dieu.phim(ev);
    });
    window.addEventListener("hashchange", function () {
      if (S.chieu) dongChieu(true);
      apHash();
      if (!S.chieu) ve();
    });
  }

  function khoiDong() {
    S.nen = doc("hddh-nen", "sang");
    if (["sang", "toi", "tu-dong"].indexOf(S.nen) < 0) S.nen = "sang";
    S.dau = doc("hddh-dau", []);
    S.tiet = doc("hddh-tiet", []);
    if (!Array.isArray(S.dau)) S.dau = [];
    if (!Array.isArray(S.tiet)) S.tiet = [];
    S.lop = doc("hddh-lop", 3);
    if ([3, 4, 5].indexOf(S.lop) < 0) S.lop = 3;
    S.tuan = doc("hddh-tuan", 1);
    if (typeof S.tuan !== "number") S.tuan = 1;
    document.documentElement.setAttribute("data-nen", S.nen);
    dienTuan();
    dienBai();
    gan();
    apHash();
    if (!S.ma) {
      var ds = loc();
      S.ma = ds.length ? ds[0].ma : "";
    }
    if (!S.chieu) ve();
  }

  if (document.getElementById && document.getElementById("ds")) khoiDong();
})();
