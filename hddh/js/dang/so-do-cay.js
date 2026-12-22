(function () {
  "use strict";
  var C = function () { return window.HDDH_CHUNG; };

  function laCay(nut, thay, loi) {
    if (!nut || !nut.id || !String(nut.ten || "").trim()) {
      loi.push("nút cây thiếu tên");
      return;
    }
    if (thay[nut.id]) loi.push("trùng mã thư mục");
    thay[nut.id] = nut.ten;
    var i;
    if (!Array.isArray(nut.con)) {
      loi.push("nút thiếu danh sách con");
      return;
    }
    for (i = 0; i < nut.con.length; i++) laCay(nut.con[i], thay, loi);
  }

  function hopLe(t) {
    var loi = [];
    var thay = {};
    var i, ids;
    if (!t || !String(t.de || "").trim()) loi.push("thiếu đề");
    laCay(t && t.goc, thay, loi);
    ids = {};
    if (!t || !Array.isArray(t.tep) || t.tep.length < 3) loi.push("cần ít nhất 3 tệp");
    else {
      for (i = 0; i < t.tep.length; i++) {
        if (!t.tep[i].id || !String(t.tep[i].ten || "").trim()) loi.push("tệp thiếu tên");
        if (ids[t.tep[i].id]) loi.push("trùng mã tệp");
        ids[t.tep[i].id] = true;
        if (!thay[t.tep[i].dung]) loi.push("thư mục đích không có trên cây");
        if (t.goc && t.tep[i].dung === t.goc.id) loi.push("không đặt tệp trực tiếp ở gốc");
      }
    }
    return loi;
  }

  function ve(hop, hd) {
    var t = hd.tuongTac;
    var el = C().el;
    var xoa = C().xoa;
    var lan = 0;
    var chon = null;
    var dat = {};
    var hien = false;
    var daChot = false;
    var bao = "";

    function dungCua(id) {
      var i;
      for (i = 0; i < t.tep.length; i++) if (t.tep[i].id === id) return t.tep[i].dung;
      return "";
    }

    function dangO(id) {
      if (hien) return dungCua(id);
      return dat[id] || "";
    }

    function veNut(nut) {
      var li = el("li");
      var la = !nut.con.length;
      var b = el("button", { type: "button", class: "thu-muc", text: nut.ten });
      if (!la) b.disabled = true;
      b.addEventListener("click", function () {
        if (hien || !chon || !la) {
          if (!hien && chon && !la) {
            bao = "Hãy chọn thư mục con.";
            veLai();
          }
          return;
        }
        dat[chon] = nut.id;
        chon = null;
        daChot = false;
        bao = "";
        veLai();
      });
      li.appendChild(b);
      var con = el("ul");
      var i, tep;
      for (i = 0; i < t.tep.length; i++) {
        tep = t.tep[i];
        if (dangO(tep.id) !== nut.id) continue;
        (function (tp) {
          var xep = el("button", { type: "button", class: "chip trong-nhom", text: tp.ten });
          if (hien) xep.classList.add("goi-dap");
          else if (daChot) xep.classList.add(dat[tp.id] === dungCua(tp.id) ? "la-dung" : "la-sai");
          xep.addEventListener("click", function () {
            if (hien) return;
            delete dat[tp.id];
            daChot = false;
            bao = "";
            veLai();
          });
          con.appendChild(el("li", {}, [xep]));
        })(tep);
      }
      for (i = 0; i < nut.con.length; i++) con.appendChild(veNut(nut.con[i]));
      li.appendChild(con);
      return li;
    }

    function veLai() {
      var ngan, tb, chot, du, ok, i, lop;
      xoa(hop);
      du = true;
      ok = true;
      for (i = 0; i < t.tep.length; i++) {
        if (!dat[t.tep[i].id]) du = false;
        else if (dat[t.tep[i].id] !== t.tep[i].dung) ok = false;
      }
      lop = "khung bo-cay";
      if (!hien && daChot && du) lop += ok ? " hieu-dung hieu-xong" : " hieu-sai";
      var khung = el("div", { class: lop });
      khung.appendChild(el("p", { class: "de-chieu", text: t.de }));
      var cot = el("div", { class: "cot-tep" });
      cot.appendChild(el("div", { class: "vung-hinh" }, [C().veHinh(hd.hinh)]));
      ngan = el("div", { class: "ngan-the" });
      if (!hien) {
        C().xaoKhac(t.tep, hd.ma + "-" + lan, function (x) { return x.id; }).forEach(function (tep) {
          if (dat[tep.id]) return;
          var b = el("button", { type: "button", class: "chip" + (chon === tep.id ? " dang-chon" : ""), text: tep.ten });
          b.addEventListener("click", function () {
            if (hien) return;
            chon = tep.id;
            daChot = false;
            bao = "";
            veLai();
          });
          ngan.appendChild(b);
        });
      }
      if (!ngan.firstChild) ngan.appendChild(el("p", { class: "phu", text: hien ? "Đáp án đang hiện." : "Đã đặt hết tệp." }));
      cot.appendChild(ngan);
      khung.appendChild(cot);
      khung.appendChild(el("ul", { class: "cay" }, [veNut(t.goc)]));
      chot = el("button", { type: "button", class: "nut nut-chinh", text: "Chốt đáp án" });
      tb = el("p", { class: "tb", "aria-live": "polite" });
      chot.addEventListener("click", function () {
        if (hien) return;
        daChot = true;
        bao = "";
        veLai();
      });
      if (hien) tb.textContent = "Đáp án đang hiện.";
      else if (bao) tb.textContent = bao;
      else if (daChot && !du) tb.textContent = "Còn tệp chưa đặt.";
      else if (daChot) tb.textContent = ok ? "Đúng." : "Chưa đúng. Bấm tệp trong thư mục để đặt lại.";
      khung.appendChild(el("div", { class: "chan-viec" }, [chot, tb]));
      hop.appendChild(khung);
    }

    veLai();
    return {
      hien: function (bat) { hien = bat; veLai(); },
      lai: function () {
        lan += 1;
        chon = null;
        dat = {};
        hien = false;
        daChot = false;
        bao = "";
        veLai();
      },
      phim: function () {}
    };
  }

  window.HDDH_DANG["so-do-cay"] = {
    ve: ve,
    hopLe: hopLe,
    mau: {
      de: "Đặt mỗi tệp vào đúng thư mục.",
      goc: {
        id: "may",
        ten: "Máy của lớp",
        con: [
          { id: "anh", ten: "Ảnh", con: [] },
          { id: "van", ten: "Văn bản", con: [] }
        ]
      },
      tep: [
        { id: "1", ten: "Ảnh sân trường", dung: "anh" },
        { id: "2", ten: "Ảnh bàn học", dung: "anh" },
        { id: "3", ten: "Thư cảm ơn", dung: "van" }
      ]
    }
  };
})();
