(function () {
  "use strict";
  var C = function () { return window.HDDH_CHUNG; };

  function hopLe(t) {
    var loi = [];
    var ids = {};
    var i;
    if (!t || !String(t.de || "").trim()) loi.push("thiếu đề");
    if (!t || !Array.isArray(t.muc) || t.muc.length < 3 || t.muc.length > 8) loi.push("cần từ 3 đến 8 bước");
    else {
      for (i = 0; i < t.muc.length; i++) {
        if (!t.muc[i].id || !String(t.muc[i].text || "").trim()) loi.push("bước thiếu nội dung");
        if (ids[t.muc[i].id]) loi.push("trùng mã bước");
        ids[t.muc[i].id] = true;
      }
    }
    return loi;
  }

  function ve(hop, hd) {
    var t = hd.tuongTac;
    var el = C().el;
    var xoa = C().xoa;
    var lan = 0;
    var hang = [];
    var hien = false;
    var daChot = false;

    function tron() {
      hang = C().xaoKhac(t.muc, hd.ma + "-" + lan, function (x) { return x.id; });
    }

    function veLai() {
      var ds, tb, chot, dung;
      xoa(hop);
      hop.appendChild(el("p", { class: "loi-dan", text: "Đưa các bước về đúng thứ tự. Bấm Lên hoặc Xuống." }));
      hop.appendChild(el("p", { class: "de-chieu", text: t.de }));
      ds = el("ol", { class: "ds-sap" });
      hang.forEach(function (muc, i) {
        var len = el("button", { type: "button", class: "nut nut-nho", text: "Lên", "aria-label": "Đưa lên" });
        var xuong = el("button", { type: "button", class: "nut nut-nho", text: "Xuống", "aria-label": "Đưa xuống" });
        var dong = el("li", { class: "hang-sap" }, [
          el("span", { class: "stt", text: String(i + 1) }),
          el("span", { class: "chu", text: muc.text }),
          len,
          xuong
        ]);
        if (hien || daChot) {
          dung = t.muc[i] && t.muc[i].id === muc.id;
          dong.classList.add(dung ? "la-dung" : "la-sai");
        }
        len.disabled = hien || i === 0;
        xuong.disabled = hien || i === hang.length - 1;
        len.addEventListener("click", function () {
          if (hien || i === 0) return;
          var tmp = hang[i - 1];
          hang[i - 1] = hang[i];
          hang[i] = tmp;
          daChot = false;
          veLai();
        });
        xuong.addEventListener("click", function () {
          if (hien || i === hang.length - 1) return;
          var tmp = hang[i + 1];
          hang[i + 1] = hang[i];
          hang[i] = tmp;
          daChot = false;
          veLai();
        });
        ds.appendChild(dong);
      });
      hop.appendChild(ds);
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
        var i;
        for (i = 0; i < t.muc.length; i++) if (!hang[i] || hang[i].id !== t.muc[i].id) ok = false;
        tb.textContent = ok ? "Đúng." : "Chưa đúng thứ tự.";
      }
      hop.appendChild(tb);
    }

    tron();
    veLai();
    return {
      hien: function (bat) {
        hien = bat;
        if (bat) hang = t.muc.slice();
        veLai();
      },
      lai: function () {
        lan += 1;
        hien = false;
        daChot = false;
        tron();
        veLai();
      },
      phim: function () {}
    };
  }

  window.HDDH_DANG["sap-thu-tu"] = {
    ve: ve,
    hopLe: hopLe,
    mau: {
      de: "Xếp các bước từ việc làm trước.",
      muc: [
        { id: "1", text: "Nghe tin." },
        { id: "2", text: "Nghĩ xem cần gì." },
        { id: "3", text: "Làm theo." }
      ]
    }
  };
})();
