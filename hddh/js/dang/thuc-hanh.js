(function () {
  "use strict";
  var C = function () { return window.HDDH_CHUNG; };

  function hopLe(t) {
    var loi = [];
    var i, j, dung, ids;
    if (!t || !String(t.de || "").trim()) loi.push("thiếu đề");
    if (!t || !Array.isArray(t.buoc) || t.buoc.length < 3) loi.push("cần ít nhất 3 bước");
    else {
      for (i = 0; i < t.buoc.length; i++) {
        if (!String(t.buoc[i].ten || "").trim() || !String(t.buoc[i].huongDan || "").trim() || !String(t.buoc[i].hoi || "").trim()) {
          loi.push("bước thiếu hướng dẫn hoặc câu hỏi");
        }
        if (!Array.isArray(t.buoc[i].luaChon) || t.buoc[i].luaChon.length < 2) loi.push("bước thiếu lựa chọn");
        dung = 0;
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

    function veLai() {
      var buoc, tb;
      xoa(hop);
      hop.appendChild(el("p", { class: "loi-dan", text: "Làm từng bước. Bước sau mở khi bước này đúng." }));
      hop.appendChild(el("p", { class: "de-chieu", text: t.de }));
      if (hien) {
        t.buoc.forEach(function (b, i) {
          var dung = "";
          var j;
          for (j = 0; j < b.luaChon.length; j++) if (b.luaChon[j].id === b.dung) dung = b.luaChon[j].text;
          hop.appendChild(el("p", { class: "buoc-dung" }, [
            el("strong", { text: "Bước " + (i + 1) + ". " + b.ten + ". " }),
            dung
          ]));
        });
        hop.appendChild(el("p", { class: "tb", text: "Đáp án đang hiện." }));
        return;
      }
      if (tai >= t.buoc.length) {
        hop.appendChild(el("p", { class: "hop-ket la-dung", text: "Em đã làm đủ các bước." }));
        return;
      }
      buoc = t.buoc[tai];
      hop.appendChild(el("p", { class: "phu", text: "Bước " + (tai + 1) + "/" + t.buoc.length }));
      hop.appendChild(el("h3", { class: "ten-buoc", text: buoc.ten }));
      hop.appendChild(el("p", { text: buoc.huongDan }));
      if (buoc.the) hop.appendChild(el("blockquote", { class: "the-mau", text: buoc.the }));
      hop.appendChild(el("p", { class: "de-chieu", text: buoc.hoi }));
      tb = el("p", { class: "tb", "aria-live": "polite" });
      buoc.luaChon.forEach(function (lc, i) {
        var nut = el("button", { type: "button", class: "nut-lua" }, [
          el("span", { class: "stt", text: String(i + 1) }),
          el("span", { text: lc.text })
        ]);
        nut.addEventListener("click", function () {
          if (lc.id === buoc.dung) {
            tai += 1;
            veLai();
          } else {
            tb.textContent = "Chưa đúng. Đọc lại việc của bước này.";
          }
        });
        hop.appendChild(nut);
      });
      hop.appendChild(tb);
    }

    veLai();
    return {
      hien: function (bat) { hien = bat; veLai(); },
      lai: function () { hien = false; tai = 0; veLai(); },
      phim: function () {}
    };
  }

  window.HDDH_DANG["thuc-hanh"] = {
    ve: ve,
    hopLe: hopLe,
    mau: {
      de: "Làm lần lượt ba bước trên thẻ mẫu.",
      buoc: [
        {
          id: "1", ten: "Xem tên", huongDan: "Đọc dòng tác giả.", hoi: "Thẻ có tên tác giả không?",
          luaChon: [{ id: "a", text: "Có." }, { id: "b", text: "Không." }], dung: "a"
        },
        {
          id: "2", ten: "Xem phép", huongDan: "Đọc dòng cho phép.", hoi: "Em được dùng trong bài tập không?",
          luaChon: [{ id: "a", text: "Được, nếu ghi nguồn." }, { id: "b", text: "Không được." }], dung: "a"
        },
        {
          id: "3", ten: "Ghi nguồn", huongDan: "Chép tên và nguồn.", hoi: "Em ghi gì?",
          luaChon: [{ id: "a", text: "Tên tác giả và nguồn." }, { id: "b", text: "Không ghi gì." }], dung: "a"
        }
      ]
    }
  };
})();
