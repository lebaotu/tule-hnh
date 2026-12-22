(function () {
  "use strict";
  var C = function () { return window.HDDH_CHUNG; };

  function hopLe(t) {
    var loi = [];
    var nhom = {};
    var i, the, co;
    if (!t || !Array.isArray(t.nhom) || t.nhom.length < 2 || t.nhom.length > 4) loi.push("cần từ 2 đến 4 nhóm");
    else {
      for (i = 0; i < t.nhom.length; i++) {
        if (!t.nhom[i].id || !String(t.nhom[i].ten || "").trim()) loi.push("nhóm thiếu tên");
        if (nhom[t.nhom[i].id]) loi.push("trùng mã nhóm");
        nhom[t.nhom[i].id] = 0;
      }
    }
    if (!t || !Array.isArray(t.the) || t.the.length < 4) loi.push("cần ít nhất 4 thẻ");
    else {
      for (i = 0; i < t.the.length; i++) {
        the = t.the[i];
        if (!the.id || !String(the.text || "").trim()) loi.push("thẻ thiếu nội dung");
        if (!nhom.hasOwnProperty(the.nhom)) loi.push("thẻ chưa có nhóm hợp lệ");
        else nhom[the.nhom] += 1;
      }
      for (co in nhom) if (nhom[co] < 1) loi.push("có nhóm chưa có thẻ");
    }
    return loi;
  }

  function ve(hop, hd) {
    var t = hd.tuongTac;
    var el = C().el;
    var xoa = C().xoa;
    var lan = 0;
    var chon = null;
    var dat = {};
    var hien = false;
    var daChot = false;

    function dungCua(id) {
      var i;
      for (i = 0; i < t.the.length; i++) if (t.the[i].id === id) return t.the[i].nhom;
      return "";
    }

    function veLai() {
      var ngan, hang, tb, chot, theHien;
      xoa(hop);
      hop.appendChild(el("p", { class: "loi-dan", text: "Chọn một thẻ, rồi bấm nhóm của thẻ đó." }));
      if (t.de) hop.appendChild(el("p", { class: "de-chieu", text: t.de }));
      ngan = el("div", { class: "ngan-the" });
      theHien = C().xaoKhac(t.the, hd.ma + "-" + lan, function (x) { return x.id; });
      theHien.forEach(function (the) {
        if (dat[the.id]) return;
        var b = el("button", { type: "button", class: "chip" + (chon === the.id ? " dang-chon" : ""), text: the.text });
        b.addEventListener("click", function () {
          if (hien) return;
          chon = the.id;
          daChot = false;
          veLai();
        });
        ngan.appendChild(b);
      });
      if (!ngan.firstChild) ngan.appendChild(el("p", { class: "phu", text: "Đã xếp hết thẻ." }));
      hop.appendChild(ngan);
      hang = el("div", { class: "hang-nhom" });
      t.nhom.forEach(function (n) {
        var cot = el("section", { class: "cot-nhom" });
        var dau = el("button", { type: "button", class: "ten-nhom", text: n.ten });
        dau.addEventListener("click", function () {
          if (hien || !chon) return;
          dat[chon] = n.id;
          chon = null;
          daChot = false;
          veLai();
        });
        cot.appendChild(dau);
        t.the.forEach(function (the) {
          if (dat[the.id] !== n.id) return;
          var roi = el("button", { type: "button", class: "chip trong-nhom", text: the.text });
          if (hien || daChot) roi.classList.add(dat[the.id] === dungCua(the.id) ? "la-dung" : "la-sai");
          roi.addEventListener("click", function () {
            if (hien) return;
            delete dat[the.id];
            daChot = false;
            veLai();
          });
          cot.appendChild(roi);
        });
        hang.appendChild(cot);
      });
      hop.appendChild(hang);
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
        var du = true;
        var dungHet = true;
        var i;
        for (i = 0; i < t.the.length; i++) {
          if (!dat[t.the[i].id]) du = false;
          else if (dat[t.the[i].id] !== t.the[i].nhom) dungHet = false;
        }
        if (!du) tb.textContent = "Còn thẻ chưa xếp.";
        else tb.textContent = dungHet ? "Đúng." : "Chưa đúng. Bấm thẻ trong nhóm để xếp lại.";
      }
      hop.appendChild(tb);
    }

    veLai();
    return {
      hien: function (bat) {
        var i;
        hien = bat;
        if (bat) {
          for (i = 0; i < t.the.length; i++) dat[t.the[i].id] = t.the[i].nhom;
          daChot = true;
        }
        veLai();
      },
      lai: function () {
        lan += 1;
        chon = null;
        dat = {};
        hien = false;
        daChot = false;
        veLai();
      },
      phim: function () {}
    };
  }

  window.HDDH_DANG["phan-loai"] = {
    ve: ve,
    hopLe: hopLe,
    mau: {
      de: "Xếp mỗi thẻ vào đúng nhóm.",
      nhom: [
        { id: "tin", ten: "Là thông tin" },
        { id: "vat", ten: "Là đồ vật" }
      ],
      the: [
        { id: "1", text: "Chiều nay có mưa", nhom: "tin" },
        { id: "2", text: "Mai được nghỉ", nhom: "tin" },
        { id: "3", text: "Cái thước", nhom: "vat" },
        { id: "4", text: "Chiếc ghế", nhom: "vat" }
      ]
    }
  };
})();
