(function () {
  "use strict";
  var C = function () { return window.HDDH_CHUNG; };

  function hopLe(t) {
    var loi = [];
    var ids = {};
    var i;
    var lib = window.HDDH_HINH || {};
    if (!t || !t.hinh || !lib[t.hinh] || typeof lib[t.hinh].ve !== "function") loi.push("chưa có hình");
    if (!t || !String(t.de || "").trim()) loi.push("thiếu câu hỏi");
    if (!t || typeof t.buoc !== "number" || t.buoc < 3 || t.buoc > 5) loi.push("số phần hiện cần từ 3 đến 5");
    if (!t || !Array.isArray(t.luaChon) || t.luaChon.length < 2) loi.push("thiếu lựa chọn");
    else {
      for (i = 0; i < t.luaChon.length; i++) {
        if (!t.luaChon[i].id || !String(t.luaChon[i].text || "").trim()) loi.push("lựa chọn thiếu nội dung");
        if (ids[t.luaChon[i].id]) loi.push("trùng mã lựa chọn");
        ids[t.luaChon[i].id] = true;
      }
      if (!ids[t.dung]) loi.push("đáp án không khớp lựa chọn");
    }
    return loi;
  }

  function ve(hop, hd) {
    var t = hd.tuongTac;
    var el = C().el;
    var xoa = C().xoa;
    var buoc = 1;
    var chon = null;
    var hien = false;
    var daChot = false;

    function veLai() {
      var luoi, tb, chot, them, lop, buocVe;
      xoa(hop);
      buocVe = hien ? t.buoc : buoc;
      lop = "khung bo-doan";
      if (!hien && daChot && chon) lop += chon === t.dung ? " hieu-dung hieu-xong" : " hieu-sai";
      var khung = el("div", { class: lop });
      khung.appendChild(el("p", { class: "de-chieu", text: t.de }));
      khung.appendChild(el("div", { class: "khung-tranh" }, [C().veHinh(t.hinh, buocVe)]));
      them = el("button", { type: "button", class: "nut nut-them", text: buoc >= t.buoc ? "Đã hiện đủ" : "Hiện thêm một phần" });
      them.disabled = hien || buoc >= t.buoc;
      them.addEventListener("click", function () {
        if (hien || buoc >= t.buoc) return;
        buoc += 1;
        daChot = false;
        veLai();
      });
      luoi = el("div", { class: "luoi-chon" });
      t.luaChon.forEach(function (lc, i) {
        var b = el("button", { type: "button", class: "nut-lua" }, [
          el("span", { class: "stt", text: String(i + 1) }),
          el("span", { text: lc.text })
        ]);
        if (chon === lc.id) b.classList.add("dang-chon");
        if (hien && lc.id === t.dung) b.classList.add("goi-dap");
        else if (!hien && daChot) {
          if (lc.id === t.dung) b.classList.add("la-dung");
          else if (chon === lc.id) b.classList.add("la-sai");
        }
        b.addEventListener("click", function () {
          if (hien) return;
          chon = lc.id;
          daChot = false;
          veLai();
        });
        luoi.appendChild(b);
      });
      khung.appendChild(luoi);
      chot = el("button", { type: "button", class: "nut nut-chinh", text: "Chốt đáp án" });
      tb = el("p", { class: "tb", "aria-live": "polite" });
      chot.addEventListener("click", function () {
        if (hien) return;
        daChot = true;
        veLai();
      });
      if (hien) tb.textContent = "Đáp án đang hiện.";
      else if (daChot && !chon) tb.textContent = "Hãy chọn một ý.";
      else if (daChot) tb.textContent = chon === t.dung ? "Đúng." : "Chưa đúng. Có thể hiện thêm một phần.";
      khung.appendChild(el("div", { class: "chan-viec" }, [them, chot, tb]));
      hop.appendChild(khung);
    }

    veLai();
    return {
      hien: function (bat) { hien = bat; veLai(); },
      lai: function () { buoc = 1; chon = null; hien = false; daChot = false; veLai(); },
      phim: function () {}
    };
  }

  window.HDDH_DANG["doan-hinh"] = {
    ve: ve,
    hopLe: hopLe,
    mau: {
      hinh: "may-soan",
      buoc: 4,
      de: "Bạn đang dùng máy tính để làm gì?",
      luaChon: [
        { id: "a", text: "Soạn một đoạn văn." },
        { id: "b", text: "Nghe một bài hát." }
      ],
      dung: "a"
    }
  };
})();
