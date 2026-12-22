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

    function veLai() {
      var ngan, hang, tb, chot, theHien, lop, du, dungHet, i;
      xoa(hop);
      du = true;
      dungHet = true;
      for (i = 0; i < t.the.length; i++) {
        if (!dat[t.the[i].id]) du = false;
        else if (dat[t.the[i].id] !== t.the[i].nhom) dungHet = false;
      }
      lop = "khung bo-phan";
      if (!hien && daChot && du) lop += dungHet ? " hieu-dung hieu-xong" : " hieu-sai";
      var khung = el("div", { class: lop });
      khung.appendChild(el("div", { class: "vung-hinh" }, [C().veHinh(hd.hinh)]));
      if (t.de) khung.appendChild(el("p", { class: "de-chieu", text: t.de }));
      ngan = el("div", { class: "ngan-the" });
      theHien = C().xaoKhac(t.the, hd.ma + "-" + lan, function (x) { return x.id; });
      theHien.forEach(function (the) {
        if (!hien && dat[the.id]) return;
        if (hien) return;
        var b = el("button", { type: "button", class: "chip" + (chon === the.id ? " dang-chon" : ""), text: the.text });
        b.addEventListener("click", function () {
          if (hien) return;
          chon = the.id;
          daChot = false;
          veLai();
        });
        ngan.appendChild(b);
      });
      if (!ngan.firstChild) ngan.appendChild(el("p", { class: "phu", text: hien ? "Đáp án đang hiện." : "Đã xếp hết thẻ." }));
      khung.appendChild(ngan);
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
          var thuoc = hien ? the.nhom : dat[the.id];
          if (thuoc !== n.id) return;
          var roi = el("button", { type: "button", class: "chip trong-nhom", text: the.text });
          if (hien) roi.classList.add("goi-dap");
          else if (daChot) roi.classList.add(dat[the.id] === the.nhom ? "la-dung" : "la-sai");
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
      khung.appendChild(hang);
      chot = el("button", { type: "button", class: "nut nut-chinh", text: "Chốt đáp án" });
      tb = el("p", { class: "tb", "aria-live": "polite" });
      chot.addEventListener("click", function () {
        if (hien) return;
        daChot = true;
        veLai();
      });
      if (hien) tb.textContent = "Đáp án đang hiện.";
      else if (daChot && !du) tb.textContent = "Còn thẻ chưa xếp.";
      else if (daChot) tb.textContent = dungHet ? "Đúng." : "Chưa đúng. Bấm thẻ trong nhóm để xếp lại.";
      khung.appendChild(el("div", { class: "chan-viec" }, [chot, tb]));
      hop.appendChild(khung);
    }

    veLai();
    return {
      hien: function (bat) { hien = bat; veLai(); },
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
      de: "Xếp mỗi câu vào đúng nhóm.",
      nhom: [
        { id: "tin", ten: "Là thông tin" },
        { id: "qd", ten: "Là quyết định" }
      ],
      the: [
        { id: "1", text: "Chiều nay có mưa.", nhom: "tin" },
        { id: "2", text: "Mai được nghỉ.", nhom: "tin" },
        { id: "3", text: "Em mang áo mưa.", nhom: "qd" },
        { id: "4", text: "Cả lớp ở lại lớp.", nhom: "qd" }
      ]
    }
  };
})();
