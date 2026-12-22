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

    function daDung(loai, id, tru) {
      var i;
      for (i = 0; i < o.length; i++) {
        if (i === tru) continue;
        if (o[i][loai] === id) return true;
      }
      return false;
    }

    function veLai() {
      var hang, tb, xem;
      xoa(hop);
      hop.appendChild(el("p", { class: "loi-dan", text: "Mỗi ô chọn một tranh và một câu. Rồi bấm Xem chuyện. Câu mở: chuyện khác vẫn được nếu kể được việc làm với máy tính." }));
      hop.appendChild(el("p", { class: "de-chieu", text: t.de }));
      hang = el("div", { class: "ba-o" });
      o.forEach(function (khung, i) {
        var the = el("section", { class: "o-chuyen" + (dangO === i ? " dang-chon" : "") });
        var chon = el("button", { type: "button", class: "nut nut-nho", text: "Ô " + (i + 1) });
        chon.addEventListener("click", function () { dangO = i; veLai(); });
        the.appendChild(chon);
        the.appendChild(el("p", { class: "ten-tranh", text: khung.tranh ? tenTranh(t, khung.tranh) : "Chưa có tranh" }));
        the.appendChild(el("p", { text: khung.cau ? loiCau(t, khung.cau) : "Chưa có câu" }));
        hang.appendChild(the);
      });
      hop.appendChild(hang);
      hop.appendChild(el("p", { class: "phu", text: "Đang chọn cho ô " + (dangO + 1) }));
      var tranhHang = el("div", { class: "ngan-the" });
      t.tranh.forEach(function (tr) {
        var b = el("button", { type: "button", class: "chip", text: tr.ten });
        b.disabled = hien || daDung("tranh", tr.id, dangO);
        b.addEventListener("click", function () {
          if (hien) return;
          o[dangO].tranh = tr.id;
          veLai();
        });
        tranhHang.appendChild(b);
      });
      hop.appendChild(tranhHang);
      var cauHang = el("div", { class: "ngan-the" });
      t.cau.forEach(function (c) {
        var b = el("button", { type: "button", class: "chip", text: c.text });
        b.disabled = hien || daDung("cau", c.id, dangO);
        b.addEventListener("click", function () {
          if (hien) return;
          o[dangO].cau = c.id;
          veLai();
        });
        cauHang.appendChild(b);
      });
      hop.appendChild(cauHang);
      xem = el("button", { type: "button", class: "nut nut-chinh", text: "Xem chuyện" });
      tb = el("p", { class: "tb", "aria-live": "polite" });
      xem.addEventListener("click", function () {
        var du = o.every(function (k) { return k.tranh && k.cau; });
        if (!du) {
          tb.textContent = "Hãy điền đủ 3 ô.";
          return;
        }
        tb.textContent = "Đủ 3 tranh. Câu mở: chuyện khác vẫn được nếu kể được việc làm với máy tính.";
      });
      hop.appendChild(xem);
      if (hien) tb.textContent = "Câu mở: đây là chuyện mẫu để đối chiếu.";
      hop.appendChild(tb);
    }

    veLai();
    return {
      hien: function (bat) {
        hien = bat;
        if (bat) {
          var i;
          for (i = 0; i < 3; i++) o[i] = { tranh: t.mauChuyen[i].tranh, cau: t.mauChuyen[i].cau };
        }
        veLai();
      },
      lai: function () {
        hien = false;
        dangO = 0;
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
