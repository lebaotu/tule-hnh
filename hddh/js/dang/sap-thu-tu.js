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

    function dungThuTu(ds) {
      var i;
      for (i = 0; i < t.muc.length; i++) if (!ds[i] || ds[i].id !== t.muc[i].id) return false;
      return true;
    }

    function veLai() {
      var ds, tb, chot, dangXem, lop;
      xoa(hop);
      dangXem = hien ? t.muc : hang;
      lop = "khung bo-sap";
      if (!hien && daChot) lop += dungThuTu(hang) ? " hieu-dung hieu-xong" : " hieu-sai";
      var khung = el("div", { class: lop });
      khung.appendChild(el("div", { class: "vung-hinh" }, [C().veHinh(hd.hinh)]));
      khung.appendChild(el("p", { class: "de-chieu", text: t.de }));
      ds = el("ol", { class: "ds-sap" });
      dangXem.forEach(function (muc, i) {
        var len = el("button", { type: "button", class: "nut nut-nho", text: "Lên", "aria-label": "Đưa lên" });
        var xuong = el("button", { type: "button", class: "nut nut-nho", text: "Xuống", "aria-label": "Đưa xuống" });
        var dong = el("li", { class: "hang-sap" }, [
          el("span", { class: "stt", text: String(i + 1) }),
          el("span", { class: "chu", text: muc.text }),
          len,
          xuong
        ]);
        if (hien) dong.classList.add("goi-dap");
        else if (daChot) dong.classList.add(t.muc[i] && t.muc[i].id === muc.id ? "la-dung" : "la-sai");
        len.disabled = hien || i === 0;
        xuong.disabled = hien || i === dangXem.length - 1;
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
      khung.appendChild(ds);
      chot = el("button", { type: "button", class: "nut nut-chinh", text: "Chốt đáp án" });
      tb = el("p", { class: "tb", "aria-live": "polite" });
      chot.addEventListener("click", function () {
        if (hien) return;
        daChot = true;
        veLai();
      });
      if (hien) tb.textContent = "Đáp án đang hiện.";
      else if (daChot) tb.textContent = dungThuTu(hang) ? "Đúng." : "Chưa đúng thứ tự.";
      khung.appendChild(el("div", { class: "chan-viec" }, [chot, tb]));
      hop.appendChild(khung);
    }

    tron();
    veLai();
    return {
      hien: function (bat) { hien = bat; veLai(); },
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
