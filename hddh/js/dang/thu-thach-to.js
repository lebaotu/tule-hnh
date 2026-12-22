(function () {
  "use strict";
  var C = function () { return window.HDDH_CHUNG; };

  function hopMcq(cau) {
    var loi = [];
    var ids = {};
    var i;
    if (!String(cau.hoi || "").trim()) loi.push("câu thiếu hỏi");
    if (!Array.isArray(cau.luaChon) || cau.luaChon.length < 2) loi.push("câu thiếu lựa chọn");
    else {
      for (i = 0; i < cau.luaChon.length; i++) {
        if (!cau.luaChon[i].id || !String(cau.luaChon[i].text || "").trim()) loi.push("lựa chọn thiếu nội dung");
        if (ids[cau.luaChon[i].id]) loi.push("trùng mã lựa chọn");
        ids[cau.luaChon[i].id] = true;
      }
      if (!ids[cau.dung]) loi.push("đáp án không khớp lựa chọn");
    }
    return loi;
  }

  function hopLe(t) {
    var loi = [];
    var i;
    if (!t || !String(t.de || "").trim()) loi.push("thiếu đề");
    if (!t || !Array.isArray(t.to) || t.to.length < 2 || t.to.length > 6) loi.push("cần từ 2 đến 6 tổ");
    if (!t || !Array.isArray(t.cau) || t.cau.length < 2) loi.push("cần ít nhất 2 câu");
    else for (i = 0; i < t.cau.length; i++) loi = loi.concat(hopMcq(t.cau[i]));
    return loi;
  }

  function ve(hop, hd) {
    var t = hd.tuongTac;
    var el = C().el;
    var xoa = C().xoa;
    var diem = [];
    var cau = 0;
    var toChon = null;
    var hien = false;
    var bao = "";
    var lac = false;
    var i;
    for (i = 0; i < t.to.length; i++) diem.push(0);

    function veBang() {
      var bang = el("div", { class: "bang-to" });
      t.to.forEach(function (ten, idx) {
        bang.appendChild(el("p", { class: "o-to", text: ten + ": " + diem[idx] }));
      });
      return bang;
    }

    function veLai() {
      var cauNay, tb, lop, viec;
      xoa(hop);
      lop = "khung bo-to";
      if (!hien && lac) lop += " hieu-sai";
      else if (!hien && cau >= t.cau.length) lop += " hieu-dung hieu-xong";
      var khung = el("div", { class: lop });
      var dau = el("div", { class: "dau-to" });
      dau.appendChild(el("div", { class: "vung-hinh" }, [C().veHinh(hd.hinh)]));
      dau.appendChild(el("p", { class: "de-chieu", text: t.de }));
      khung.appendChild(dau);
      khung.appendChild(veBang());
      if (hien) {
        t.cau.forEach(function (c, idx) {
          var dung = "";
          var j;
          for (j = 0; j < c.luaChon.length; j++) if (c.luaChon[j].id === c.dung) dung = c.luaChon[j].text;
          khung.appendChild(el("p", { class: "buoc-dung", text: "Câu " + (idx + 1) + ". " + c.hoi + " " + dung }));
        });
        khung.appendChild(el("p", { class: "tb", text: "Đáp án đang hiện." }));
        hop.appendChild(khung);
        return;
      }
      if (cau >= t.cau.length) {
        khung.appendChild(el("p", { class: "hop-ket la-dung", text: "Hết câu. Xem điểm các tổ ở trên." }));
        hop.appendChild(khung);
        return;
      }
      cauNay = t.cau[cau];
      khung.appendChild(el("p", { class: "phu", text: "Câu " + (cau + 1) + "/" + t.cau.length }));
      if (bao) khung.appendChild(el("p", { class: "tb", text: bao }));
      khung.appendChild(el("p", { class: "de-chieu", text: cauNay.hoi }));
      if (toChon == null) {
        var hang = el("div", { class: "luoi-chon" });
        t.to.forEach(function (ten, idx) {
          var b = el("button", { type: "button", class: "nut-lua", text: ten });
          b.addEventListener("click", function () { toChon = idx; lac = false; veLai(); });
          hang.appendChild(b);
        });
        khung.appendChild(hang);
        hop.appendChild(khung);
        return;
      }
      viec = el("div", { class: "vung-viec" });
      viec.appendChild(el("p", { class: "phu", text: t.to[toChon] + " đang trả lời." }));
      tb = el("p", { class: "tb", "aria-live": "polite" });
      cauNay.luaChon.forEach(function (lc, idx) {
        var b = el("button", { type: "button", class: "nut-lua" }, [
          el("span", { class: "stt", text: String(idx + 1) }),
          el("span", { text: lc.text })
        ]);
        b.addEventListener("click", function () {
          if (lc.id === cauNay.dung) {
            diem[toChon] += 1;
            bao = "Câu trước được một điểm.";
            lac = false;
          } else {
            bao = "Câu trước chưa được điểm.";
            lac = true;
          }
          toChon = null;
          cau += 1;
          veLai();
        });
        viec.appendChild(b);
      });
      viec.appendChild(tb);
      khung.appendChild(viec);
      hop.appendChild(khung);
    }

    veLai();
    return {
      hien: function (bat) { hien = bat; veLai(); },
      lai: function () {
        var k;
        hien = false;
        cau = 0;
        toChon = null;
        bao = "";
        lac = false;
        for (k = 0; k < diem.length; k++) diem[k] = 0;
        veLai();
      },
      phim: function () {}
    };
  }

  window.HDDH_DANG["thu-thach-to"] = {
    ve: ve,
    hopLe: hopLe,
    mau: {
      de: "Mỗi tổ lần lượt trả lời một câu.",
      to: ["Tổ 1", "Tổ 2", "Tổ 3", "Tổ 4"],
      cau: [
        {
          hoi: "Màn hình thuộc nhóm nào?",
          luaChon: [{ id: "a", text: "Phần cứng." }, { id: "b", text: "Phần mềm." }],
          dung: "a"
        },
        {
          hoi: "Phần mềm vẽ thuộc nhóm nào?",
          luaChon: [{ id: "a", text: "Phần mềm." }, { id: "b", text: "Phần cứng." }],
          dung: "a"
        }
      ]
    }
  };
})();
