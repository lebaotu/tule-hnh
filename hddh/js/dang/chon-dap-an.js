(function () {
  "use strict";
  var C = function () { return window.HDDH_CHUNG; };

  function hopLe(t) {
    var loi = [];
    var ids = {};
    var i, lc;
    if (!t || !String(t.de || "").trim()) loi.push("thiếu đề");
    if (!t || !Array.isArray(t.luaChon) || t.luaChon.length < 2 || t.luaChon.length > 6) loi.push("cần từ 2 đến 6 lựa chọn");
    else {
      for (i = 0; i < t.luaChon.length; i++) {
        lc = t.luaChon[i];
        if (!lc.id || !String(lc.text || "").trim()) loi.push("lựa chọn thiếu nội dung");
        if (lc && ids[lc.id]) loi.push("trùng mã lựa chọn");
        if (lc) ids[lc.id] = true;
      }
      if (!ids[t.dung]) loi.push("đáp án không khớp lựa chọn");
    }
    return loi;
  }

  function ve(hop, hd) {
    var t = hd.tuongTac;
    var el = C().el;
    var xoa = C().xoa;
    var chon = null;
    var daChot = false;
    var hien = false;

    function veLai() {
      var luoi, tb, chot, nuts;
      xoa(hop);
      nuts = [];
      hop.appendChild(el("p", { class: "loi-dan", text: "Chọn một ý, rồi bấm Chốt đáp án." }));
      hop.appendChild(el("p", { class: "de-chieu", text: t.de }));
      luoi = el("div", { class: "luoi-chon", role: "group", "aria-label": "Các đáp án" });
      t.luaChon.forEach(function (lc, i) {
        var b = el("button", { type: "button", class: "nut-lua", "data-id": lc.id }, [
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
        nuts.push(b);
        luoi.appendChild(b);
      });
      hop.appendChild(luoi);
      chot = el("button", { type: "button", class: "nut nut-chinh", text: "Chốt đáp án" });
      chot.addEventListener("click", function () {
        if (hien) return;
        if (!chon) {
          tb.textContent = "Hãy chọn một ý.";
          return;
        }
        daChot = true;
        tb.textContent = chon === t.dung ? "Đúng." : "Chưa đúng.";
        veLai();
      });
      hop.appendChild(chot);
      tb = el("p", { class: "tb", "aria-live": "polite" });
      if (hien) tb.textContent = "Đáp án đang hiện.";
      else if (daChot) tb.textContent = chon === t.dung ? "Đúng." : "Chưa đúng.";
      hop.appendChild(tb);
      hop._nuts = nuts;
    }

    veLai();
    return {
      hien: function (bat) { hien = bat; if (bat) daChot = true; veLai(); },
      lai: function () { chon = null; daChot = false; hien = false; veLai(); },
      phim: function (ev) {
        var n = Number(ev.key);
        if (n >= 1 && n <= t.luaChon.length && hop._nuts[n - 1]) hop._nuts[n - 1].click();
      }
    };
  }

  window.HDDH_DANG["chon-dap-an"] = {
    ve: ve,
    hopLe: hopLe,
    mau: {
      de: "Tin nào giúp em quyết định mang áo mưa?",
      luaChon: [
        { id: "a", text: "Trời sắp mưa." },
        { id: "b", text: "Áo màu vàng." }
      ],
      dung: "a"
    }
  };
})();
