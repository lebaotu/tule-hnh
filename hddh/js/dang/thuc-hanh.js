(function () {
  "use strict";
  var C = function () { return window.HDDH_CHUNG; };

  function hopLe(t) {
    var loi = [];
    var i, j, ids;
    if (!t || !String(t.de || "").trim()) loi.push("thiếu đề");
    if (!t || !String(t.the || "").trim()) loi.push("thiếu thẻ mẫu");
    if (!t || !Array.isArray(t.buoc) || t.buoc.length < 3) loi.push("cần ít nhất 3 bước");
    else {
      for (i = 0; i < t.buoc.length; i++) {
        if (!String(t.buoc[i].ten || "").trim() || !String(t.buoc[i].huongDan || "").trim() || !String(t.buoc[i].hoi || "").trim()) {
          loi.push("bước thiếu hướng dẫn hoặc câu hỏi");
        }
        if (!Array.isArray(t.buoc[i].luaChon) || t.buoc[i].luaChon.length < 2) loi.push("bước thiếu lựa chọn");
        ids = {};
        for (j = 0; t.buoc[i].luaChon && j < t.buoc[i].luaChon.length; j++) {
          if (!t.buoc[i].luaChon[j].id || !String(t.buoc[i].luaChon[j].text || "").trim()) loi.push("lựa chọn thiếu nội dung");
          if (ids[t.buoc[i].luaChon[j].id]) loi.push("trùng mã lựa chọn");
          ids[t.buoc[i].luaChon[j].id] = true;
        }
        if (!ids[t.buoc[i].dung]) loi.push("đáp án bước không khớp");
      }
    }
    return loi;
  }

  function ve(hop, hd) {
    var t = hd.tuongTac;
    var el = C().el;
    var xoa = C().xoa;
    var tai = 0;
    var hien = false;
    var bao = "";
    var lac = false;

    function cotThe() {
      return el("div", { class: "cot-the" }, [
        el("div", { class: "vung-hinh" }, [C().veHinh(hd.hinh)]),
        el("blockquote", { class: "the-mau", text: t.the })
      ]);
    }

    function veLai() {
      var buoc, tb, lop, viec, i, dung;
      xoa(hop);
      lop = "khung bo-thuc";
      if (!hien && lac) lop += " hieu-sai";
      else if (!hien && tai >= t.buoc.length) lop += " hieu-dung hieu-xong";
      var khung = el("div", { class: lop });
      khung.appendChild(cotThe());
      viec = el("div", { class: "vung-viec" });
      viec.appendChild(el("p", { class: "de-chieu", text: t.de }));
      if (hien) {
        t.buoc.forEach(function (b, idx) {
          dung = "";
          for (i = 0; i < b.luaChon.length; i++) if (b.luaChon[i].id === b.dung) dung = b.luaChon[i].text;
          viec.appendChild(el("p", { class: "buoc-dung", text: "Bước " + (idx + 1) + ". " + b.ten + ". " + dung }));
        });
        viec.appendChild(el("p", { class: "tb", text: "Đáp án đang hiện." }));
        khung.appendChild(viec);
        hop.appendChild(khung);
        return;
      }
      if (tai >= t.buoc.length) {
        viec.appendChild(el("p", { class: "hop-ket la-dung", text: "Em đã làm đủ các bước." }));
        khung.appendChild(viec);
        hop.appendChild(khung);
        return;
      }
      buoc = t.buoc[tai];
      viec.appendChild(el("p", { class: "phu", text: "Bước " + (tai + 1) + "/" + t.buoc.length + " · " + buoc.ten }));
      viec.appendChild(el("p", { text: buoc.huongDan }));
      viec.appendChild(el("p", { class: "de-chieu", text: buoc.hoi }));
      tb = el("p", { class: "tb", "aria-live": "polite", text: bao });
      buoc.luaChon.forEach(function (lc, i) {
        var nut = el("button", { type: "button", class: "nut-lua" }, [
          el("span", { class: "stt", text: String(i + 1) }),
          el("span", { text: lc.text })
        ]);
        nut.addEventListener("click", function () {
          if (lc.id === buoc.dung) {
            tai += 1;
            bao = "";
            lac = false;
            veLai();
          } else {
            bao = "Hãy đọc lại thẻ rồi chọn lại.";
            lac = true;
            veLai();
          }
        });
        viec.appendChild(nut);
      });
      viec.appendChild(tb);
      khung.appendChild(viec);
      hop.appendChild(khung);
    }

    veLai();
    return {
      hien: function (bat) { hien = bat; veLai(); },
      lai: function () { hien = false; tai = 0; bao = ""; lac = false; veLai(); },
      phim: function () {}
    };
  }

  window.HDDH_DANG["thuc-hanh"] = {
    ve: ve,
    hopLe: hopLe,
    mau: {
      de: "Làm lần lượt ba bước trên thẻ mẫu.",
      the: "Bài hát: Chào buổi học\nTác giả: Câu lạc bộ Âm nhạc\nNguồn: Trang nhạc của nhà trường",
      buoc: [
        {
          id: "1", ten: "Xem tên", huongDan: "Đọc dòng tên bài.", hoi: "Bài hát tên là gì?",
          luaChon: [{ id: "a", text: "Chào buổi học." }, { id: "b", text: "Không có tên." }], dung: "a"
        },
        {
          id: "2", ten: "Xem tác giả", huongDan: "Đọc dòng tác giả.", hoi: "Ai làm bài hát này?",
          luaChon: [{ id: "a", text: "Câu lạc bộ Âm nhạc." }, { id: "b", text: "Không có ai." }], dung: "a"
        },
        {
          id: "3", ten: "Ghi nguồn", huongDan: "Chép tên và nguồn.", hoi: "Em ghi gì khi dùng lại?",
          luaChon: [{ id: "a", text: "Tên tác giả và nguồn." }, { id: "b", text: "Không ghi gì." }], dung: "a"
        }
      ]
    }
  };
})();
