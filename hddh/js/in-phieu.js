(function () {
  "use strict";
  var C = function () { return window.HDDH_CHUNG; };

  function chu(i) {
    return String.fromCharCode(65 + i);
  }

  function dau(el, hd, laDapAn) {
    return el("header", { class: "phieu-dau" }, [
      el("img", { src: "assets/logo-truong-huynh-ngoc-hue.png", alt: "", width: "56", height: "56" }),
      el("div", {}, [
        el("p", { class: "phieu-truong", text: "TRƯỜNG TIỂU HỌC HUỲNH NGỌC HUỆ" }),
        el("p", { text: (laDapAn ? "Phiếu đáp án" : "Phiếu học sinh") + " · Lớp " + hd.lop + " · Tuần " + hd.tuan }),
        el("p", { text: "Lê Bảo Tú · Giáo viên Tin học · " + hd.ma })
      ])
    ]);
  }

  function hinh(el, hd, buoc) {
    var id = (hd.tuongTac && hd.tuongTac.hinh) || hd.hinh;
    return el("div", { class: "in-hinh" }, [C().veHinh(id, buoc)]);
  }

  function rongViet(text) {
    var n = Array.from(String(text || "")).length;
    return Math.max(22, Math.ceil(n * 4.8)) + "mm";
  }

  function cauMo(el, hd, laDapAn) {
    var ds = [];
    var cau = (hd.phieu && hd.phieu.cau) || [];
    var i;
    for (i = 0; i < cau.length; i++) {
      if (!cau[i].mo) continue;
      ds.push(el("p", { text: cau[i].hoi }));
      if (laDapAn) ds.push(el("p", { class: "goi-cham", text: "Câu mở. " + (cau[i].cham || "") }));
      else ds.push(el("p", { class: "in-dong" }));
    }
    return ds;
  }

  function gop(el, hd, laDapAn, than) {
    var bai = el("article", { class: "phieu" });
    var i, them;
    bai.appendChild(dau(el, hd, laDapAn));
    bai.appendChild(el("h1", { text: hd.ten }));
    if (!laDapAn) bai.appendChild(el("p", { text: "Họ và tên: ...................................." }));
    if (hd.phieu && hd.phieu.huongDan) bai.appendChild(el("p", { text: hd.phieu.huongDan }));
    for (i = 0; i < than.length; i++) bai.appendChild(than[i]);
    them = cauMo(el, hd, laDapAn);
    for (i = 0; i < them.length; i++) bai.appendChild(them[i]);
    return bai;
  }

  function chon(el, hd, laDapAn, t) {
    var than = [hinh(el, hd, hd.dang === "doan-hinh" ? (laDapAn ? 99 : 2) : null), el("p", { text: t.de || "" })];
    (t.luaChon || []).forEach(function (lc, i) {
      var p = el("p", { text: chu(i) + ". " + lc.text });
      if (laDapAn && lc.id === t.dung) p.classList.add("khoanh");
      than.push(p);
    });
    return than;
  }

  function phan(el, hd, laDapAn, t) {
    var than = [hinh(el, hd, null)];
    if (t.de) than.push(el("p", { text: t.de }));
    (t.the || []).forEach(function (the) {
      var o = [];
      (t.nhom || []).forEach(function (n) {
        var dauO = laDapAn && the.nhom === n.id ? "[x]" : "[ ]";
        o.push(dauO + " " + n.ten);
      });
      than.push(el("p", { text: the.text + " — " + o.join("    ") }));
    });
    return than;
  }

  function sap(el, hd, laDapAn, t) {
    var thu = {};
    var xao = C().xaoKhac(t.muc || [], hd.ma + "-in", function (x) { return x.id; });
    var than = [hinh(el, hd, null), el("p", { text: t.de || "" })];
    (t.muc || []).forEach(function (m, i) { thu[m.id] = String(i + 1); });
    xao.forEach(function (m) {
      var hang = el("p", { class: "in-hang" });
      hang.appendChild(el("span", { class: "in-o in-so", text: laDapAn ? thu[m.id] : " " }));
      hang.appendChild(el("span", { text: m.text }));
      than.push(hang);
    });
    return than;
  }

  function ghep(el, hd, laDapAn, t) {
    var phai = C().xaoKhac(t.cotPhai || [], hd.ma + "-in", function (x) { return x.id; });
    var vi = {};
    var dung = {};
    var hai = el("div", { class: "in-hai" });
    var cotT = el("div");
    var cotP = el("div");
    var than = [hinh(el, hd, null)];
    if (t.de) than.push(el("p", { text: t.de }));
    phai.forEach(function (o, i) { vi[o.id] = chu(i); });
    (t.cap || []).forEach(function (c) { dung[c[0]] = c[1]; });
    (t.cotTrai || []).forEach(function (o, i) {
      var hang = el("p", { class: "in-hang" });
      hang.appendChild(el("span", { text: (i + 1) + ". " + o.text }));
      hang.appendChild(el("span", { class: "in-o in-chu", text: laDapAn ? (vi[dung[o.id]] || " ") : " " }));
      cotT.appendChild(hang);
    });
    phai.forEach(function (o, i) {
      var dong = chu(i) + ". " + o.text;
      if (laDapAn && o.nhom) dong += " (" + o.nhom + ")";
      cotP.appendChild(el("p", { text: dong }));
    });
    hai.appendChild(cotT);
    hai.appendChild(cotP);
    than.push(hai);
    return than;
  }

  function loiSai(el, hd, laDapAn, t) {
    var dong = el("p");
    var than = [hinh(el, hd, null), el("p", { text: t.de || "" })];
    (t.manh || []).forEach(function (m, i) {
      var s = el("span", { text: m.text });
      if (laDapAn && m.sai) s.classList.add("khoanh");
      if (i) dong.appendChild(document.createTextNode(" "));
      dong.appendChild(s);
    });
    than.push(dong);
    return than;
  }

  function daiNhom(t, o) {
    var dai = o.dung;
    var i;
    if (!o.nhom) return dai;
    for (i = 0; i < t.cho.length; i++) {
      if (t.cho[i].nhom === o.nhom && Array.from(t.cho[i].dung).length > Array.from(dai).length) dai = t.cho[i].dung;
    }
    return dai;
  }

  function chuThichDien(t) {
    var nhom = {};
    var ds = [];
    var k;
    (t.cho || []).forEach(function (c) {
      if (!c.nhom) return;
      nhom[c.nhom] = nhom[c.nhom] || [];
      nhom[c.nhom].push(c.dung);
    });
    Object.keys(nhom).forEach(function (id) {
      if (nhom[id].length > 1) ds.push(nhom[id].join(", ") + ": đổi thứ tự vẫn đúng.");
    });
    (t.cho || []).forEach(function (c) {
      if (!c.nhom) ds.push("«" + c.dung + "» chỉ nhận một đáp án.");
    });
    return ds.length ? "Cách chấm: " + ds.join(" ") : "";
  }

  function dien(el, hd, laDapAn, t) {
    var cau = el("p");
    var phan = String(t.mau || "").split(/(\{\{[^}]+\}\})/);
    var than = [hinh(el, hd, null)];
    var chu;
    if (t.de) than.push(el("p", { text: t.de }));
    phan.forEach(function (doan) {
      var m = doan.match(/^\{\{([^}]+)\}\}$/);
      var o, k;
      if (!m) {
        cau.appendChild(document.createTextNode(doan));
        return;
      }
      o = null;
      for (k = 0; k < (t.cho || []).length; k++) if (t.cho[k].id === m[1]) o = t.cho[k];
      if (!o) return;
      if (laDapAn) cau.appendChild(el("span", { class: "khoanh", text: o.dung }));
      else cau.appendChild(el("span", { class: "in-o in-tu", style: "min-width:" + rongViet(daiNhom(t, o)) }));
    });
    than.push(cau);
    than.push(el("p", { text: "Từ gợi ý: " + (t.nganHang || []).join(", ") + "." }));
    if (laDapAn) {
      chu = chuThichDien(t);
      if (chu) than.push(el("p", { class: "goi-cham", text: chu }));
    }
    return than;
  }

  function cay(el, hd, laDapAn, t) {
    function veCay(nut) {
      var ul = el("ul", { class: "in-cay" });
      var li = el("li");
      var tep = (t.tep || []).filter(function (tp) { return tp.dung === nut.id; });
      li.appendChild(el("p", { text: nut.ten }));
      if (!nut.con.length) {
        if (laDapAn) {
          li.appendChild(el("p", { text: tep.length ? tep.map(function (tp) { return tp.ten; }).join(", ") : "—" }));
        } else {
          var dai = "Ảnh sân trường";
          tep.forEach(function (tp) { if (Array.from(tp.ten).length > Array.from(dai).length) dai = tp.ten; });
          li.appendChild(el("p", { class: "in-hang" }, [
            "Viết tên tệp: ",
            el("span", { class: "in-o in-tu", style: "min-width:" + rongViet(dai) })
          ]));
        }
      }
      nut.con.forEach(function (c) { li.appendChild(veCay(c)); });
      ul.appendChild(li);
      return ul;
    }
    return [
      hinh(el, hd, null),
      el("p", { text: t.de || "" }),
      el("p", { text: "Tệp cần cất: " + (t.tep || []).map(function (tp) { return tp.ten; }).join("; ") + "." }),
      veCay(t.goc)
    ];
  }

  function tinh(el, hd, laDapAn, t) {
    var than = [hinh(el, hd, null), el("p", { text: t.boiCanh || "" })];
    (t.buoc || []).forEach(function (b, i) {
      than.push(el("p", { text: (i + 1) + ". " + b.hoi }));
      (b.luaChon || []).forEach(function (lc, j) {
        var p = el("p", { text: chu(j) + ". " + lc.text });
        if (laDapAn && lc.dung) p.classList.add("khoanh");
        than.push(p);
      });
    });
    return than;
  }

  function thuc(el, hd, laDapAn, t) {
    var than = [hinh(el, hd, null), el("blockquote", { class: "the-in", text: t.the || "" })];
    (t.buoc || []).forEach(function (b, i) {
      than.push(el("p", { text: (i + 1) + ". " + b.hoi }));
      (b.luaChon || []).forEach(function (lc, j) {
        var p = el("p", { text: chu(j) + ". " + lc.text });
        if (laDapAn && lc.id === b.dung) p.classList.add("khoanh");
        than.push(p);
      });
    });
    return than;
  }

  window.HDDH_IN = function (hd, laDapAn) {
    var el = C().el;
    var t = hd.tuongTac || {};
    var than = [];
    if (hd.dang === "chon-dap-an" || hd.dang === "doan-hinh") than = chon(el, hd, laDapAn, t);
    else if (hd.dang === "phan-loai") than = phan(el, hd, laDapAn, t);
    else if (hd.dang === "sap-thu-tu") than = sap(el, hd, laDapAn, t);
    else if (hd.dang === "ghep-cap") than = ghep(el, hd, laDapAn, t);
    else if (hd.dang === "tim-loi") than = loiSai(el, hd, laDapAn, t);
    else if (hd.dang === "dien-cho-trong") than = dien(el, hd, laDapAn, t);
    else if (hd.dang === "so-do-cay") than = cay(el, hd, laDapAn, t);
    else if (hd.dang === "tinh-huong") than = tinh(el, hd, laDapAn, t);
    else if (hd.dang === "thuc-hanh") than = thuc(el, hd, laDapAn, t);
    else {
      than = [hinh(el, hd, null), el("p", { text: t.de || "" })];
    }
    return gop(el, hd, laDapAn, than);
  };
})();
