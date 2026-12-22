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
        if (t.tep[i].dung === t.goc.id) loi.push("không đặt tệp trực tiếp ở gốc");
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

    function dungCua(id) {
      var i;
      for (i = 0; i < t.tep.length; i++) if (t.tep[i].id === id) return t.tep[i].dung;
      return "";
    }

    function veNut(nut) {
      var li = el("li");
      var b = el("button", { type: "button", class: "thu-muc", text: nut.ten });
      b.addEventListener("click", function () {
        if (hien || !chon || nut.id === t.goc.id) return;
        dat[chon] = nut.id;
        chon = null;
        daChot = false;
        veLai();
      });
      li.appendChild(b);
      var con = el("ul");
      var i, tep;
      for (i = 0; i < t.tep.length; i++) {
        tep = t.tep[i];
        if (dat[tep.id] !== nut.id) continue;
        (function (tp) {
          var xep = el("button", { type: "button", class: "chip trong-nhom", text: tp.ten });
          if (hien || daChot) xep.classList.add(dat[tp.id] === dungCua(tp.id) ? "la-dung" : "la-sai");
          xep.addEventListener("click", function () {
            if (hien) return;
            delete dat[tp.id];
            daChot = false;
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
      var ngan, tb, chot;
      xoa(hop);
      hop.appendChild(el("p", { class: "loi-dan", text: "Chọn một tệp, rồi bấm thư mục sẽ chứa tệp. Không đặt ở gốc cây." }));
      hop.appendChild(el("p", { class: "de-chieu", text: t.de }));
      ngan = el("div", { class: "ngan-the" });
      C().xaoKhac(t.tep, hd.ma + "-" + lan, function (x) { return x.id; }).forEach(function (tep) {
        if (dat[tep.id]) return;
        var b = el("button", { type: "button", class: "chip" + (chon === tep.id ? " dang-chon" : ""), text: tep.ten });
        b.addEventListener("click", function () {
          if (hien) return;
          chon = tep.id;
          daChot = false;
          veLai();
        });
        ngan.appendChild(b);
      });
      if (!ngan.firstChild) ngan.appendChild(el("p", { class: "phu", text: "Đã đặt hết tệp." }));
      hop.appendChild(ngan);
      hop.appendChild(el("ul", { class: "cay" }, [veNut(t.goc)]));
      chot = el("button", { type: "button", class: "nut nut-chinh", text: "Chốt đáp án" });
      tb = el("p", { class: "tb", "aria-live": "polite" });
      chot.addEventListener("click", function () {
        if (hien) return;
        daChot = true;
        veLai();
      });
      hop.appendChild(chot);
      if (hien) tb.textContent = "Đáp án đang hiện.";
      else if (daChot) {
        var ok = true;
        var du = true;
        var i;
        for (i = 0; i < t.tep.length; i++) {
          if (!dat[t.tep[i].id]) du = false;
          else if (dat[t.tep[i].id] !== t.tep[i].dung) ok = false;
        }
        if (!du) tb.textContent = "Còn tệp chưa đặt.";
        else tb.textContent = ok ? "Đúng." : "Chưa đúng. Bấm tệp trong thư mục để đặt lại.";
      }
      hop.appendChild(tb);
    }

    veLai();
    return {
      hien: function (bat) {
        var i;
        hien = bat;
        if (bat) {
          for (i = 0; i < t.tep.length; i++) dat[t.tep[i].id] = t.tep[i].dung;
        }
        veLai();
      },
      lai: function () {
        lan += 1;
        chon = null;
        dat = {};
        hien = false;
        daChot = false;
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
