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

    function capDangXem(idTrai) {
      if (hien) return dungCua(idTrai);
      return cap[idTrai] || "";
    }

    function veLai() {
      var bang, cotT, cotP, phai, tb, chot, stt, du, ok, id, lop;
      xoa(hop);
      du = 0;
      ok = true;
      for (id in cap) {
        du += 1;
        if (cap[id] !== dungCua(id)) ok = false;
      }
      lop = "khung bo-ghep";
      if (!hien && daChot && du === t.cotTrai.length) lop += ok ? " hieu-dung hieu-xong" : " hieu-sai";
      var khung = el("div", { class: lop });
      khung.appendChild(el("div", { class: "vung-hinh" }, [C().veHinh(hd.hinh)]));
      if (t.de) khung.appendChild(el("p", { class: "de-chieu", text: t.de }));
      bang = el("div", { class: "hai-cot-ghep" });
      cotT = el("div", { class: "cot-ghep" });
      cotP = el("div", { class: "cot-ghep" });
      stt = {};
      t.cotTrai.forEach(function (o, i) {
        if (capDangXem(o.id)) stt[capDangXem(o.id)] = i + 1;
      });
      t.cotTrai.forEach(function (o, i) {
        var so = capDangXem(o.id) ? String(i + 1) : "";
        var b = el("button", { type: "button", class: "nut-lua" }, [
          el("span", { class: "stt", text: so }),
          el("span", { text: o.text })
        ]);
        if (!hien && chonTrai === o.id) b.classList.add("dang-chon");
        if (hien && so) b.classList.add("goi-dap");
        else if (!hien && daChot && cap[o.id]) b.classList.add(cap[o.id] === dungCua(o.id) ? "la-dung" : "la-sai");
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
        var so = stt[o.id] ? String(stt[o.id]) : "";
        var chu = o.text;
        if ((hien || daChot) && o.nhom) chu = o.text + " · " + o.nhom;
        var b = el("button", { type: "button", class: "nut-lua" }, [
          el("span", { class: "stt", text: so }),
          el("span", { text: chu })
        ]);
        if (hien && so) b.classList.add("goi-dap");
        else if (!hien && daChot && so) {
          var idTrai = "";
          var idTim;
          for (idTim in cap) if (cap[idTim] === o.id) idTrai = idTim;
          b.classList.add(dungCua(idTrai) === o.id ? "la-dung" : "la-sai");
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
      khung.appendChild(bang);
      chot = el("button", { type: "button", class: "nut nut-chinh", text: "Chốt đáp án" });
      tb = el("p", { class: "tb", "aria-live": "polite" });
      chot.addEventListener("click", function () {
        if (hien) return;
        daChot = true;
        veLai();
      });
      if (hien) tb.textContent = "Đáp án đang hiện.";
      else if (daChot && du < t.cotTrai.length) tb.textContent = "Còn ô chưa ghép.";
      else if (daChot) tb.textContent = ok ? "Đúng." : "Chưa đúng. Bấm ô trái để ghép lại.";
      khung.appendChild(el("div", { class: "chan-viec" }, [chot, tb]));
      hop.appendChild(khung);
    }

    veLai();
    return {
      hien: function (bat) { hien = bat; veLai(); },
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
        { id: "1", text: "Dùng để xem.", nhom: "Phần cứng" },
        { id: "2", text: "Dùng để gõ.", nhom: "Phần cứng" },
        { id: "3", text: "Dùng để vẽ.", nhom: "Phần mềm" }
      ],
      cap: [["a", "1"], ["b", "2"], ["c", "3"]]
    }
  };
})();
