(function () {
  "use strict";
  var C = function () { return window.HDDH_CHUNG; };

  function hopLe(t) {
    var loi = [];
    var sai = 0;
    var dung = 0;
    var i;
    if (!t || !String(t.de || "").trim()) loi.push("thiếu đề");
    if (!t || !Array.isArray(t.manh) || t.manh.length < 3) loi.push("cần ít nhất 3 mảnh");
    else {
      for (i = 0; i < t.manh.length; i++) {
        if (!t.manh[i].id || !String(t.manh[i].text || "").trim()) loi.push("mảnh thiếu nội dung");
        if (t.manh[i].sai === true) sai += 1;
        else if (t.manh[i].sai === false) dung += 1;
        else loi.push("mảnh chưa ghi sai là đúng hay sai");
      }
      if (sai < 1) loi.push("cần ít nhất một chỗ sai");
      if (dung < 1) loi.push("cần ít nhất một chỗ đúng");
    }
    return loi;
  }

  function ve(hop, hd) {
    var t = hd.tuongTac;
    var el = C().el;
    var xoa = C().xoa;
    var danh = {};
    var hien = false;
    var daChot = false;

    function hetDung() {
      var i;
      for (i = 0; i < t.manh.length; i++) if (!!danh[t.manh[i].id] !== t.manh[i].sai) return false;
      return true;
    }

    function veLai() {
      var dong, tb, chot, lop;
      xoa(hop);
      lop = "khung bo-loi";
      if (!hien && daChot) lop += hetDung() ? " hieu-dung hieu-xong" : " hieu-sai";
      var khung = el("div", { class: lop });
      khung.appendChild(el("div", { class: "vung-hinh" }, [C().veHinh(hd.hinh)]));
      khung.appendChild(el("p", { class: "de-chieu", text: t.de }));
      dong = el("div", { class: "dong-manh" });
      t.manh.forEach(function (m) {
        var b = el("button", { type: "button", class: "manh", text: m.text });
        if (danh[m.id]) b.classList.add("dang-chon");
        if (hien && m.sai) b.classList.add("goi-dap");
        else if (!hien && daChot) {
          if (m.sai) b.classList.add("la-dung");
          else if (danh[m.id]) b.classList.add("la-sai");
        }
        b.addEventListener("click", function () {
          if (hien) return;
          if (danh[m.id]) delete danh[m.id];
          else danh[m.id] = true;
          daChot = false;
          veLai();
        });
        dong.appendChild(b);
      });
      khung.appendChild(dong);
      chot = el("button", { type: "button", class: "nut nut-chinh", text: "Chốt đáp án" });
      tb = el("p", { class: "tb", "aria-live": "polite" });
      chot.addEventListener("click", function () {
        if (hien) return;
        daChot = true;
        veLai();
      });
      if (hien) tb.textContent = "Đáp án đang hiện.";
      else if (daChot) tb.textContent = hetDung() ? "Đúng." : "Chưa đúng. Chỗ sai cần được bấm, chỗ đúng thì không.";
      khung.appendChild(el("div", { class: "chan-viec" }, [chot, tb]));
      hop.appendChild(khung);
    }

    veLai();
    return {
      hien: function (bat) { hien = bat; veLai(); },
      lai: function () {
        danh = {};
        hien = false;
        daChot = false;
        veLai();
      },
      phim: function () {}
    };
  }

  window.HDDH_DANG["tim-loi"] = {
    ve: ve,
    hopLe: hopLe,
    mau: {
      de: "Bạn kể cách ngồi gõ. Bấm chỗ sai.",
      manh: [
        { id: "1", text: "Lưng thẳng.", sai: false },
        { id: "2", text: "Mắt nhìn sát màn hình.", sai: true },
        { id: "3", text: "Hai chân trên sàn.", sai: false }
      ]
    }
  };
})();
