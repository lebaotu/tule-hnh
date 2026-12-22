(function () {
  "use strict";
  var C = function () { return window.HDDH_CHUNG; };

  function hopLe(t) {
    var loi = [];
    var tranh = {};
    var cau = {};
    var i, daCau;
    if (!t || t.mo !== true) loi.push("dạng kể chuyện phải ghi mo: true vì là câu mở");
    if (!t || !String(t.de || "").trim()) loi.push("thiếu đề");
    if (!t || !Array.isArray(t.tranh) || t.tranh.length < 3) loi.push("cần ít nhất 3 tranh");
    if (!t || !Array.isArray(t.cau) || t.cau.length < 3) loi.push("cần ít nhất 3 câu");
    if (t && Array.isArray(t.tranh)) {
      for (i = 0; i < t.tranh.length; i++) {
        if (!t.tranh[i].id || !String(t.tranh[i].ten || "").trim()) loi.push("tranh thiếu tên");
        tranh[t.tranh[i].id] = true;
      }
    }
    if (t && Array.isArray(t.cau)) {
      for (i = 0; i < t.cau.length; i++) {
        if (!t.cau[i].id || !String(t.cau[i].text || "").trim()) loi.push("câu thiếu nội dung");
        cau[t.cau[i].id] = true;
      }
    }
    if (!t || !Array.isArray(t.mauChuyen) || t.mauChuyen.length < 3) loi.push("thiếu chuyện mẫu");
    else {
      daCau = {};
      for (i = 0; i < t.mauChuyen.length; i++) {
        if (!tranh[t.mauChuyen[i].tranh] || !cau[t.mauChuyen[i].cau]) loi.push("chuyện mẫu dùng mã không có");
        if (daCau[t.mauChuyen[i].cau]) loi.push("một câu dùng hai lần trong chuyện mẫu");
        daCau[t.mauChuyen[i].cau] = true;
      }
    }
    return loi;
  }

  function tenTranh(t, id) {
    var i;
    for (i = 0; i < t.tranh.length; i++) if (t.tranh[i].id === id) return t.tranh[i].ten;
    return "";
  }

  function loiCau(t, id) {
    var i;
    for (i = 0; i < t.cau.length; i++) if (t.cau[i].id === id) return t.cau[i].text;
    return "";
  }

  function ve(hop, hd) {
    var t = hd.tuongTac;
    var el = C().el;
    var xoa = C().xoa;
    var o = [{ tranh: "", cau: "" }, { tranh: "", cau: "" }, { tranh: "", cau: "" }];
    var hien = false;
    var dangO = 0;
    var bao = "";

    function daDung(loai, id, tru) {
      var i;
      for (i = 0; i < o.length; i++) {
        if (i === tru) continue;
        if (o[i][loai] === id) return true;
      }
      return false;
    }

    function veLai() {
      var hang, tb, xem, lop;
      xoa(hop);
      lop = "khung bo-ke";
      if (!hien && o.every(function (k) { return k.tranh && k.cau; }) && bao) lop += " hieu-xong";
      var khung = el("div", { class: lop });
      khung.appendChild(el("p", { class: "de-chieu", text: t.de }));
      khung.appendChild(el("div", { class: "vung-hinh" }, [C().veHinh(hd.hinh)]));
      hang = el("div", { class: "ba-o" });
      o.forEach(function (khungO, i) {
        var the = el("section", { class: "o-chuyen" + (dangO === i ? " dang-chon" : "") });
        var chon = el("button", { type: "button", class: "nut nut-nho", text: "Ô " + (i + 1) });
        chon.addEventListener("click", function () { if (!hien) { dangO = i; veLai(); } });
        the.appendChild(chon);
        the.appendChild(el("p", { class: "ten-tranh", text: khungO.tranh ? tenTranh(t, khungO.tranh) : "Chưa có tranh" }));
        the.appendChild(el("p", { text: khungO.cau ? loiCau(t, khungO.cau) : "Chưa có câu" }));
        hang.appendChild(the);
      });
      khung.appendChild(hang);
      if (hien) {
        var mau = t.mauChuyen.map(function (b, i) {
          return (i + 1) + ". " + tenTranh(t, b.tranh) + " — " + loiCau(t, b.cau);
        }).join(" ");
        khung.appendChild(el("p", { class: "buoc-dung", text: "Chuyện mẫu: " + mau }));
        khung.appendChild(el("p", { class: "tb", text: "Đáp án đang hiện." }));
        hop.appendChild(khung);
        return;
      }
      khung.appendChild(el("p", { class: "phu", text: "Đang chọn cho ô " + (dangO + 1) }));
      var tranhHang = el("div", { class: "ngan-the" });
      t.tranh.forEach(function (tr) {
        var b = el("button", { type: "button", class: "chip", text: tr.ten });
        b.disabled = daDung("tranh", tr.id, dangO);
        b.addEventListener("click", function () {
          o[dangO].tranh = tr.id;
          bao = "";
          veLai();
        });
        tranhHang.appendChild(b);
      });
      khung.appendChild(tranhHang);
      var cauHang = el("div", { class: "ngan-the" });
      t.cau.forEach(function (c) {
        var b = el("button", { type: "button", class: "chip", text: c.text });
        b.disabled = daDung("cau", c.id, dangO);
        b.addEventListener("click", function () {
          o[dangO].cau = c.id;
          bao = "";
          veLai();
        });
        cauHang.appendChild(b);
      });
      khung.appendChild(cauHang);
      xem = el("button", { type: "button", class: "nut nut-chinh", text: "Xem chuyện" });
      tb = el("p", { class: "tb", "aria-live": "polite", text: bao });
      xem.addEventListener("click", function () {
        var du = o.every(function (k) { return k.tranh && k.cau; });
        bao = du ? (t.xong || "Đủ 3 tranh. Chuyện khác vẫn được nếu kể được việc làm với máy tính.") : "Hãy điền đủ 3 ô.";
        veLai();
      });
      khung.appendChild(el("div", { class: "chan-viec" }, [xem, tb]));
      hop.appendChild(khung);
    }

    veLai();
    return {
      hien: function (bat) { hien = bat; veLai(); },
      lai: function () {
        hien = false;
        dangO = 0;
        bao = "";
        o = [{ tranh: "", cau: "" }, { tranh: "", cau: "" }, { tranh: "", cau: "" }];
        veLai();
      },
      phim: function () {}
    };
  }

  window.HDDH_DANG["ve-ke"] = {
    ve: ve,
    hopLe: hopLe,
    mau: {
      mo: true,
      de: "Kể một việc em làm được nhờ máy tính.",
      tranh: [
        { id: "may", ten: "Máy tính" },
        { id: "sach", ten: "Quyển sách" },
        { id: "ban", ten: "Bạn cùng bàn" }
      ],
      cau: [
        { id: "c1", text: "Em mở máy để soạn vài câu." },
        { id: "c2", text: "Em xem mục lục trong sách." },
        { id: "c3", text: "Em đọc cho bạn nghe." }
      ],
      mauChuyen: [
        { tranh: "sach", cau: "c2" },
        { tranh: "may", cau: "c1" },
        { tranh: "ban", cau: "c3" }
      ]
    }
  };
})();
