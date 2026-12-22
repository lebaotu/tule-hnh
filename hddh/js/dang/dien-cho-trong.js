(function () {
  "use strict";
  var C = function () { return window.HDDH_CHUNG; };

  function hopLe(t) {
    var loi = [];
    var ids = {};
    var i, ngan;
    if (!t || !String(t.mau || "").trim()) loi.push("thiếu câu mẫu");
    if (!t || !Array.isArray(t.cho) || t.cho.length < 1) loi.push("thiếu chỗ trống");
    else {
      for (i = 0; i < t.cho.length; i++) {
        if (!t.cho[i].id || !String(t.cho[i].dung || "").trim()) loi.push("chỗ trống thiếu đáp án");
        if (t.mau.indexOf("{{" + t.cho[i].id + "}}") < 0) loi.push("câu mẫu thiếu chỗ {{" + t.cho[i].id + "}}");
        ids[t.cho[i].dung] = (ids[t.cho[i].dung] || 0) + 1;
      }
    }
    ngan = {};
    if (!t || !Array.isArray(t.nganHang) || t.nganHang.length < 2) loi.push("ngân hàng từ quá ít");
    else {
      for (i = 0; i < t.nganHang.length; i++) {
        if (!String(t.nganHang[i] || "").trim()) loi.push("có từ rỗng");
        ngan[t.nganHang[i]] = (ngan[t.nganHang[i]] || 0) + 1;
      }
      for (i = 0; t && t.cho && i < t.cho.length; i++) {
        if (!ngan[t.cho[i].dung]) loi.push("đáp án không có trong ngân hàng");
      }
    }
    return loi;
  }

  function ve(hop, hd) {
    var t = hd.tuongTac;
    var el = C().el;
    var xoa = C().xoa;
    var lan = 0;
    var dien = {};
    var chonTu = null;
    var hien = false;
    var daChot = false;

    function oTrong(id) {
      var k;
      for (k = 0; k < t.cho.length; k++) if (t.cho[k].id === id) return t.cho[k];
      return null;
    }

    function tuDung(id) {
      var o = oTrong(id);
      return o ? o.dung : "";
    }

    function ketQua() {
      var du = true;
      var don = true;
      var nhom = {};
      var i, o, k, a;
      for (i = 0; i < t.cho.length; i++) {
        o = t.cho[i];
        if (!dien[o.id]) du = false;
        if (o.nhom) {
          if (!nhom[o.nhom]) nhom[o.nhom] = { can: {}, co: {} };
          nhom[o.nhom].can[o.dung] = (nhom[o.nhom].can[o.dung] || 0) + 1;
          if (dien[o.id]) nhom[o.nhom].co[dien[o.id]] = (nhom[o.nhom].co[dien[o.id]] || 0) + 1;
        } else if (dien[o.id] && dien[o.id] !== o.dung) don = false;
      }
      for (k in nhom) {
        for (a in nhom[k].can) if (nhom[k].can[a] !== nhom[k].co[a]) don = false;
        for (a in nhom[k].co) if (nhom[k].can[a] !== nhom[k].co[a]) don = false;
      }
      return { du: du, ok: du && don };
    }

    function dungO(id) {
      var o = oTrong(id);
      var con = {};
      var i, tu;
      if (!o) return false;
      if (!o.nhom) return dien[id] === o.dung;
      for (i = 0; i < t.cho.length; i++) {
        if (t.cho[i].nhom !== o.nhom) continue;
        con[t.cho[i].dung] = (con[t.cho[i].dung] || 0) + 1;
      }
      for (i = 0; i < t.cho.length; i++) {
        if (t.cho[i].nhom !== o.nhom) continue;
        tu = dien[t.cho[i].id];
        if (tu && con[tu] > 0) {
          con[tu] -= 1;
          if (t.cho[i].id === id) return true;
        } else if (t.cho[i].id === id) return false;
      }
      return false;
    }

    function daDung(tu) {
      var id;
      for (id in dien) if (dien[id] === tu) return true;
      return false;
    }

    function veLai() {
      var cau, tb, chot, ngan, i, phan, re, m, cham, du, ok, lop;
      xoa(hop);
      cham = ketQua();
      du = cham.du;
      ok = cham.ok;
      lop = "khung bo-dien";
      if (!hien && daChot && du) lop += ok ? " hieu-dung hieu-xong" : " hieu-sai";
      var khung = el("div", { class: lop });
      khung.appendChild(el("div", { class: "vung-hinh" }, [C().veHinh(hd.hinh)]));
      khung.appendChild(el("p", { class: "de-chieu", text: t.de || "Điền từ vào chỗ trống." }));
      cau = el("p", { class: "cau-dien" });
      phan = t.mau.split(/(\{\{[^}]+\}\})/);
      re = /^\{\{([^}]+)\}\}$/;
      for (i = 0; i < phan.length; i++) {
        m = phan[i].match(re);
        if (!m) {
          cau.appendChild(document.createTextNode(phan[i]));
          continue;
        }
        (function (idTrong) {
          var loiDung = tuDung(idTrong);
          var chu = hien ? loiDung : (dien[idTrong] || "......");
          var b = el("button", { type: "button", class: "o-trong", text: chu });
          if (!hien && !dien[idTrong]) b.classList.add("trong");
          if (hien) b.classList.add("goi-dap");
          else if (daChot && dien[idTrong]) b.classList.add(dungO(idTrong) ? "la-dung" : "la-sai");
          b.addEventListener("click", function () {
            if (hien) return;
            if (dien[idTrong]) {
              delete dien[idTrong];
              daChot = false;
              veLai();
              return;
            }
            if (!chonTu) return;
            dien[idTrong] = chonTu;
            chonTu = null;
            daChot = false;
            veLai();
          });
          cau.appendChild(b);
        })(m[1]);
      }
      khung.appendChild(cau);
      ngan = el("div", { class: "ngan-the" });
      if (!hien) {
        C().xaoKhac(t.nganHang.map(function (tu, idx) { return { id: String(idx), text: tu }; }), hd.ma + "-" + lan, function (x) { return x.id; })
          .forEach(function (tu) {
            if (daDung(tu.text)) return;
            var b = el("button", { type: "button", class: "chip" + (chonTu === tu.text ? " dang-chon" : ""), text: tu.text });
            b.addEventListener("click", function () {
              if (hien) return;
              chonTu = tu.text;
              veLai();
            });
            ngan.appendChild(b);
          });
      }
      khung.appendChild(ngan);
      chot = el("button", { type: "button", class: "nut nut-chinh", text: "Chốt đáp án" });
      tb = el("p", { class: "tb", "aria-live": "polite" });
      chot.addEventListener("click", function () {
        if (hien) return;
        daChot = true;
        veLai();
      });
      if (hien) tb.textContent = "Đáp án đang hiện.";
      else if (daChot && !du) tb.textContent = "Còn chỗ trống.";
      else if (daChot) tb.textContent = ok ? "Đúng." : "Chưa đúng.";
      khung.appendChild(el("div", { class: "chan-viec" }, [chot, tb]));
      hop.appendChild(khung);
    }

    veLai();
    return {
      hien: function (bat) { hien = bat; veLai(); },
      lai: function () {
        lan += 1;
        dien = {};
        chonTu = null;
        hien = false;
        daChot = false;
        veLai();
      },
      phim: function () {}
    };
  }

  window.HDDH_DANG["dien-cho-trong"] = {
    ve: ve,
    hopLe: hopLe,
    mau: {
      de: "Điền loại thông tin còn thiếu.",
      mau: "Trang có {{1}} và {{2}}.",
      cho: [
        { id: "1", dung: "văn bản" },
        { id: "2", dung: "hình ảnh" }
      ],
      nganHang: ["văn bản", "hình ảnh", "bìa vở"]
    }
  };
})();
