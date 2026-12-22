(function () {
  "use strict";
  var C = function () { return window.HDDH_CHUNG; };

  var HINH = {
    "soan-van": [
      { lop: 1, x: 36, y: 18, w: 248, h: 150, rx: 12, fill: "#16244a" },
      { lop: 1, x: 50, y: 32, w: 220, h: 112, rx: 2, fill: "#f7f9fd" },
      { lop: 1, x: 146, y: 168, w: 28, h: 14, rx: 2, fill: "#5a6989" },
      { lop: 1, x: 118, y: 182, w: 84, h: 8, rx: 2, fill: "#5a6989" },
      { lop: 1, x: 78, y: 198, w: 164, h: 10, rx: 2, fill: "#16244a" },
      { lop: 2, x: 68, y: 78, w: 150, h: 8, rx: 1, fill: "#5a6989" },
      { lop: 2, x: 68, y: 96, w: 184, h: 8, rx: 1, fill: "#5a6989" },
      { lop: 2, x: 68, y: 114, w: 120, h: 8, rx: 1, fill: "#5a6989" },
      { lop: 3, x: 68, y: 48, w: 108, h: 14, rx: 1, fill: "#1d4aa8" },
      { lop: 4, x: 196, y: 110, w: 8, h: 16, rx: 1, fill: "#d99a1e" }
    ]
  };

  function hopLe(t) {
    var loi = [];
    var ids = {};
    var i;
    if (!t || !HINH[t.hinh]) loi.push("chưa có hình");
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

  function veSvg(ten, buoc) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    var ds = HINH[ten] || [];
    var i, r, n;
    svg.setAttribute("viewBox", "0 0 320 220");
    svg.setAttribute("class", "tranh");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Hình máy tính hiện dần");
    for (i = 0; i < ds.length; i++) {
      n = ds[i];
      if (n.lop > buoc) continue;
      r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      r.setAttribute("x", n.x);
      r.setAttribute("y", n.y);
      r.setAttribute("width", n.w);
      r.setAttribute("height", n.h);
      r.setAttribute("rx", n.rx);
      r.setAttribute("fill", n.fill);
      svg.appendChild(r);
    }
    return svg;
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
      var luoi, tb, chot, them;
      xoa(hop);
      hop.appendChild(el("p", { class: "loi-dan", text: "Nhìn hình. Có thể hiện thêm từng phần trước khi chọn." }));
      hop.appendChild(el("div", { class: "khung-tranh" }, [veSvg(t.hinh, hien ? t.buoc : buoc)]));
      them = el("button", { type: "button", class: "nut", text: buoc >= t.buoc ? "Đã hiện đủ" : "Hiện thêm một phần" });
      them.disabled = hien || buoc >= t.buoc;
      them.addEventListener("click", function () {
        if (buoc < t.buoc) buoc += 1;
        veLai();
      });
      hop.appendChild(them);
      hop.appendChild(el("p", { class: "de-chieu", text: t.de }));
      luoi = el("div", { class: "luoi-chon" });
      t.luaChon.forEach(function (lc, i) {
        var b = el("button", { type: "button", class: "nut-lua" }, [
          el("span", { class: "stt", text: String(i + 1) }),
          el("span", { text: lc.text })
        ]);
        if (chon === lc.id) b.classList.add("dang-chon");
        if (hien || daChot) {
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
      hop.appendChild(luoi);
      chot = el("button", { type: "button", class: "nut nut-chinh", text: "Chốt đáp án" });
      tb = el("p", { class: "tb", "aria-live": "polite" });
      chot.addEventListener("click", function () {
        if (hien) return;
        daChot = true;
        veLai();
      });
      hop.appendChild(chot);
      if (hien) tb.textContent = "Đáp án đang hiện.";
      else if (daChot && !chon) tb.textContent = "Hãy chọn một ý.";
      else if (daChot) tb.textContent = chon === t.dung ? "Đúng." : "Chưa đúng. Có thể hiện thêm một phần.";
      hop.appendChild(tb);
    }

    veLai();
    return {
      hien: function (bat) { hien = bat; if (bat) daChot = true; veLai(); },
      lai: function () { buoc = 1; chon = null; hien = false; daChot = false; veLai(); },
      phim: function () {}
    };
  }

  window.HDDH_HINH = Object.keys(HINH);
  window.HDDH_DANG["doan-hinh"] = {
    ve: ve,
    hopLe: hopLe,
    mau: {
      hinh: "soan-van",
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
