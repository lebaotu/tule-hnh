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

    function veLai() {
      var dong, tb, chot;
      xoa(hop);
      hop.appendChild(el("p", { class: "loi-dan", text: "Bấm vào những chỗ sai." }));
      hop.appendChild(el("p", { class: "de-chieu", text: t.de }));
      dong = el("div", { class: "dong-manh" });
      t.manh.forEach(function (m) {
        var b = el("button", { type: "button", class: "manh", text: m.text });
        if (danh[m.id] || (hien && m.sai)) b.classList.add("dang-chon");
        if (hien || daChot) {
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
      hop.appendChild(dong);
      chot = el("button", { type: "button", class: "nut nut-chinh", text: "Chốt đáp án" });
      tb = el("p", { class: "tb", "aria-live": "polite" });
      chot.addEventListener("click", function () {
        if (hien) return;
        daChot = true;
        veLai();
      });
      hop.appendChild(chot);
      if (hien) tb.textContent = "Đáp án đang hiện. Chỗ sai được bấm sẵn.";
      else if (daChot) {
        var ok = true;
        var i;
        for (i = 0; i < t.manh.length; i++) {
          if (!!danh[t.manh[i].id] !== t.manh[i].sai) ok = false;
        }
        tb.textContent = ok ? "Đúng." : "Chưa đúng. Chỗ sai cần được bấm, chỗ đúng thì không.";
      }
      hop.appendChild(tb);
    }

    veLai();
    return {
      hien: function (bat) {
        var i;
        hien = bat;
        if (bat) {
          danh = {};
          for (i = 0; i < t.manh.length; i++) if (t.manh[i].sai) danh[t.manh[i].id] = true;
        }
        veLai();
      },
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
