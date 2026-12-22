(function () {
  "use strict";
  var C = function () { return window.HDDH_CHUNG; };

  function hopLe(t) {
    var loi = [];
    var trai = {};
    var phai = {};
    var i, id;
    if (!t || !Array.isArray(t.cotTrai) || t.cotTrai.length < 3) loi.push("cột trái cần ít nhất 3 ô");
    if (!t || !Array.isArray(t.cotPhai) || !t.cotTrai || t.cotPhai.length !== t.cotTrai.length) loi.push("hai cột phải bằng nhau");
    if (t && Array.isArray(t.cotTrai)) {
      for (i = 0; i < t.cotTrai.length; i++) {
        if (!t.cotTrai[i].id || !String(t.cotTrai[i].text || "").trim()) loi.push("ô trái thiếu nội dung");
        trai[t.cotTrai[i].id] = true;
      }
    }
    if (t && Array.isArray(t.cotPhai)) {
      for (i = 0; i < t.cotPhai.length; i++) {
        if (!t.cotPhai[i].id || !String(t.cotPhai[i].text || "").trim()) loi.push("ô phải thiếu nội dung");
        phai[t.cotPhai[i].id] = true;
      }
    }
    if (!t || !Array.isArray(t.cap) || !t.cotTrai || t.cap.length !== t.cotTrai.length) loi.push("thiếu cặp ghép");
    else {
      var daT = {};
      var daP = {};
      for (i = 0; i < t.cap.length; i++) {
        if (!trai[t.cap[i][0]] || !phai[t.cap[i][1]]) loi.push("cặp không khớp hai cột");
        if (daT[t.cap[i][0]] || daP[t.cap[i][1]]) loi.push("một ô bị ghép hai lần");
        daT[t.cap[i][0]] = true;
        daP[t.cap[i][1]] = true;
      }
      for (id in trai) if (!daT[id]) loi.push("còn ô trái chưa có cặp");
    }
    return loi;
  }

  function ve(hop, hd) {
    var t = hd.tuongTac;
    var el = C().el;
    var xoa = C().xoa;
    var lan = 0;
    var chonTrai = null;
    var cap = {};
    var hien = false;
    var daChot = false;

    function dungCua(idTrai) {
      var i;
      for (i = 0; i < t.cap.length; i++) if (t.cap[i][0] === idTrai) return t.cap[i][1];
      return "";
    }

    function tenPhai(id) {
      var i;
      for (i = 0; i < t.cotPhai.length; i++) if (t.cotPhai[i].id === id) return t.cotPhai[i].text;
      return "";
    }

    function soCua(idPhai) {
      var i = 1;
      var id;
      for (id in cap) {
        if (cap[id] === idPhai) return i;
        i += 1;
      }
      return 0;
    }

    function veLai() {
      var bang, cotT, cotP, phai, tb, chot, stt;
      xoa(hop);
      hop.appendChild(el("p", { class: "loi-dan", text: "Bấm một ô bên trái, rồi bấm ô bên phải để ghép. Bấm lại ô trái để bỏ ghép." }));
      if (t.de) hop.appendChild(el("p", { class: "de-chieu", text: t.de }));
      bang = el("div", { class: "hai-cot-ghep" });
      cotT = el("div", { class: "cot-ghep" });
      cotP = el("div", { class: "cot-ghep" });
      stt = {};
      t.cotTrai.forEach(function (o, i) {
        if (cap[o.id]) stt[cap[o.id]] = i + 1;
      });
      t.cotTrai.forEach(function (o, i) {
        var b = el("button", { type: "button", class: "nut-lua" }, [
          el("span", { class: "stt", text: cap[o.id] ? String(i + 1) : "" }),
          el("span", { text: o.text })
        ]);
        if (chonTrai === o.id) b.classList.add("dang-chon");
        if ((hien || daChot) && cap[o.id]) b.classList.add(cap[o.id] === dungCua(o.id) ? "la-dung" : "la-sai");
        b.addEventListener("click", function () {
          if (hien) return;
          if (cap[o.id]) delete cap[o.id];
          chonTrai = o.id;
          daChot = false;
          veLai();
        });
        cotT.appendChild(b);
      });
      phai = C().xaoKhac(t.cotPhai, hd.ma + "-p-" + lan, function (x) { return x.id; });
      phai.forEach(function (o) {
        var so = "";
        var idTrai;
        for (idTrai in cap) if (cap[idTrai] === o.id) so = String(stt[o.id] || "");
        var b = el("button", { type: "button", class: "nut-lua" }, [
          el("span", { class: "stt", text: so }),
          el("span", { text: o.text })
        ]);
        if ((hien || daChot) && so) {
          var idDung = dungCua(Object.keys(cap).filter(function (id) { return cap[id] === o.id; })[0]);
          b.classList.add(idDung === o.id ? "la-dung" : "la-sai");
        }
        b.addEventListener("click", function () {
          var idCu;
          if (hien || !chonTrai) return;
          for (idCu in cap) if (cap[idCu] === o.id) delete cap[idCu];
          cap[chonTrai] = o.id;
          chonTrai = null;
          daChot = false;
          veLai();
        });
        cotP.appendChild(b);
      });
      bang.appendChild(cotT);
      bang.appendChild(cotP);
      hop.appendChild(bang);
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
        var du = 0;
        var id;
        for (id in cap) {
          du += 1;
          if (cap[id] !== dungCua(id)) ok = false;
        }
        if (du < t.cotTrai.length) tb.textContent = "Còn ô chưa ghép.";
        else tb.textContent = ok ? "Đúng." : "Chưa đúng. Bấm ô trái để ghép lại.";
      }
      hop.appendChild(tb);
    }

    veLai();
    return {
      hien: function (bat) {
        var i;
        hien = bat;
        if (bat) {
          cap = {};
          for (i = 0; i < t.cap.length; i++) cap[t.cap[i][0]] = t.cap[i][1];
        }
        veLai();
      },
      lai: function () {
        lan += 1;
        chonTrai = null;
        cap = {};
        hien = false;
        daChot = false;
        veLai();
      },
      phim: function () {}
    };
  }

  window.HDDH_DANG["ghep-cap"] = {
    ve: ve,
    hopLe: hopLe,
    mau: {
      de: "Ghép mỗi thứ với việc nó làm.",
      cotTrai: [
        { id: "a", text: "Màn hình" },
        { id: "b", text: "Bàn phím" },
        { id: "c", text: "Phần mềm vẽ" }
      ],
      cotPhai: [
        { id: "1", text: "Phần cứng. Dùng để xem." },
        { id: "2", text: "Phần cứng. Dùng để gõ." },
        { id: "3", text: "Phần mềm. Dùng để vẽ." }
      ],
      cap: [["a", "1"], ["b", "2"], ["c", "3"]]
    }
  };
})();
