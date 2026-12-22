(function () {
  "use strict";
  var C = function () { return window.HDDH_CHUNG; };

  function hopLe(t) {
    var loi = [];
    var buoc = {};
    var i, j, dung, lc;
    if (!t || !String(t.boiCanh || "").trim()) loi.push("thiếu bối cảnh");
    if (!t || !Array.isArray(t.buoc) || t.buoc.length < 2) loi.push("cần ít nhất 2 bước");
    else {
      for (i = 0; i < t.buoc.length; i++) buoc[t.buoc[i].id] = t.buoc[i];
      for (i = 0; i < t.buoc.length; i++) {
        if (!String(t.buoc[i].hoi || "").trim()) loi.push("bước thiếu câu hỏi");
        if (!Array.isArray(t.buoc[i].luaChon) || t.buoc[i].luaChon.length < 2) loi.push("bước thiếu lựa chọn");
        dung = 0;
        for (j = 0; t.buoc[i].luaChon && j < t.buoc[i].luaChon.length; j++) {
          lc = t.buoc[i].luaChon[j];
          if (!lc.id || !String(lc.text || "").trim()) loi.push("lựa chọn thiếu nội dung");
          if (lc.dung === true) dung += 1;
          if (!lc.di) loi.push("lựa chọn thiếu hướng đi");
          else if (!buoc[lc.di] && !(t.ket && t.ket[lc.di])) loi.push("hướng đi không tồn tại");
        }
        if (dung !== 1) loi.push("mỗi bước cần đúng một lựa chọn đúng");
      }
    }
    if (!t || !t.ket || !t.ket.xong || t.ket.xong.dung !== true) loi.push("thiếu kết thúc đúng");
    var coSai = false;
    if (t && t.ket) {
      var k;
      for (k in t.ket) if (t.ket[k] && t.ket[k].dung === false) coSai = true;
    }
    if (!coSai) loi.push("thiếu kết thúc chưa đúng");
    return loi;
  }

  function ve(hop, hd) {
    var t = hd.tuongTac;
    var el = C().el;
    var xoa = C().xoa;
    var tai = t.buoc[0].id;
    var hien = false;

    function veLai() {
      var i, b, ket, dungChon, lop, viec;
      xoa(hop);
      lop = "khung bo-tinh";
      if (!hien && t.ket[tai]) lop += t.ket[tai].dung ? " hieu-dung hieu-xong" : " hieu-sai";
      var khung = el("div", { class: lop });
      khung.appendChild(el("div", { class: "vung-hinh" }, [C().veHinh(hd.hinh)]));
      viec = el("div", { class: "vung-viec" });
      viec.appendChild(el("p", { class: "de-chieu", text: t.boiCanh }));
      if (hien) {
        for (i = 0; i < t.buoc.length; i++) {
          dungChon = null;
          for (var j = 0; j < t.buoc[i].luaChon.length; j++) if (t.buoc[i].luaChon[j].dung) dungChon = t.buoc[i].luaChon[j];
          viec.appendChild(el("p", { class: "buoc-dung", text: t.buoc[i].hoi + " " + (dungChon ? dungChon.text : "") }));
        }
        viec.appendChild(el("p", { class: "tb", text: "Đáp án đang hiện." }));
        khung.appendChild(viec);
        hop.appendChild(khung);
        return;
      }
      if (t.ket[tai]) {
        ket = t.ket[tai];
        viec.appendChild(el("p", { class: "hop-ket " + (ket.dung ? "la-dung" : "la-sai"), text: ket.text }));
        b = el("button", { type: "button", class: "nut nut-chinh", text: "Làm lại từ đầu" });
        b.addEventListener("click", function () { tai = t.buoc[0].id; veLai(); });
        viec.appendChild(b);
        khung.appendChild(viec);
        hop.appendChild(khung);
        return;
      }
      for (i = 0; i < t.buoc.length; i++) if (t.buoc[i].id === tai) {
        viec.appendChild(el("p", { class: "de-chieu", text: t.buoc[i].hoi }));
        t.buoc[i].luaChon.forEach(function (lc, idx) {
          var nut = el("button", { type: "button", class: "nut-lua" }, [
            el("span", { class: "stt", text: String(idx + 1) }),
            el("span", { text: lc.text })
          ]);
          nut.addEventListener("click", function () { tai = lc.di; veLai(); });
          viec.appendChild(nut);
        });
      }
      khung.appendChild(viec);
      hop.appendChild(khung);
    }

    veLai();
    return {
      hien: function (bat) { hien = bat; veLai(); },
      lai: function () { hien = false; tai = t.buoc[0].id; veLai(); },
      phim: function () {}
    };
  }

  window.HDDH_DANG["tinh-huong"] = {
    ve: ve,
    hopLe: hopLe,
    mau: {
      boiCanh: "Màn hình đang tối.",
      buoc: [
        {
          id: "b1",
          hoi: "Em làm gì trước?",
          luaChon: [
            { id: "a", text: "Gọi thầy.", dung: true, di: "b2" },
            { id: "b", text: "Tự rút dây.", dung: false, di: "sai" }
          ]
        },
        {
          id: "b2",
          hoi: "Thầy bảo nhìn lại màn hình. Em làm gì?",
          luaChon: [
            { id: "a", text: "Ngồi vào chỗ và chờ thầy.", dung: true, di: "xong" },
            { id: "b", text: "Tắt điện cả phòng.", dung: false, di: "sai" }
          ]
        }
      ],
      ket: {
        xong: { dung: true, text: "Em đã làm đúng và có thầy bên cạnh." },
        sai: { dung: false, text: "Dừng lại và gọi thầy." }
      }
    }
  };
})();
