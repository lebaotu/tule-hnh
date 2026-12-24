(function () {
  "use strict";

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    var k, v, i, c;
    attrs = attrs || {};
    for (k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
      v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = String(v);
      else n.setAttribute(k, v === true ? "" : String(v));
    }
    children = children || [];
    for (i = 0; i < children.length; i++) {
      c = children[i];
      if (c == null || c === false) continue;
      if (typeof c === "string" || typeof c === "number") n.appendChild(document.createTextNode(String(c)));
      else n.appendChild(c);
    }
    return n;
  }

  function xoa(n) {
    while (n.firstChild) n.removeChild(n.firstChild);
  }

  function xao(ds, khoa) {
    var a = ds.slice();
    var n = 7;
    var s = String(khoa || "");
    var i, j, tmp;
    for (i = 0; i < s.length; i++) n = (n + s.charCodeAt(i) * (i + 3)) % 9973;
    for (i = a.length - 1; i > 0; i--) {
      n = (n * 33 + 17) % 9973;
      j = n % (i + 1);
      tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function xaoKhac(ds, khoa, layId) {
    var goc = ds.map(layId);
    var ra = xao(ds, khoa);
    var thu = ra.map(layId);
    var giong = goc.length === thu.length;
    var i;
    for (i = 0; i < goc.length; i++) if (goc[i] !== thu[i]) giong = false;
    if (giong && ra.length > 1) ra.push(ra.shift());
    return ra;
  }

  function svg(d) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    var ds = Array.isArray(d) ? d : [d];
    var i, p;
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("width", "20");
    s.setAttribute("height", "20");
    s.setAttribute("aria-hidden", "true");
    for (i = 0; i < ds.length; i++) {
      p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", ds[i]);
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", "currentColor");
      p.setAttribute("stroke-width", "1.8");
      p.setAttribute("stroke-linecap", "round");
      p.setAttribute("stroke-linejoin", "round");
      s.appendChild(p);
    }
    return s;
  }

  function veHinh(id, buoc) {
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    var h = window.HDDH_HINH && window.HDDH_HINH[id];
    var khung = (h && h.khung) || "";
    svg.setAttribute("viewBox", khung === "doc" ? "0 0 320 500" : khung === "ngang" ? "0 0 520 220" : "0 0 320 220");
    svg.setAttribute("class", khung ? "tranh tranh-" + khung : "tranh");
    svg.setAttribute("role", "img");
    svg.setAttribute("preserveAspectRatio", khung ? "xMidYMid slice" : "xMidYMid meet");
    if (h && h.ve) {
      svg.setAttribute("aria-label", h.moTa || "");
      if (!khung) h.ve(svg, buoc == null ? 99 : buoc);
      else {
        var g = document.createElementNS(NS, "g");
        g.setAttribute("transform", khung === "doc" ? "translate(0 150)" : "translate(100 0)");
        var cu = svg.appendChild.bind(svg);
        svg.appendChild = function (n) { return g.appendChild(n); };
        h.ve(svg, buoc == null ? 99 : buoc);
        svg.appendChild = cu;
        var rects = g.querySelectorAll("rect");
        var sky = rects[0] ? rects[0].getAttribute("fill") : "#d7e4f7";
        var dat = rects[1] ? rects[1].getAttribute("fill") : "#e4c99a";
        var datY = 148;
        if (rects[1]) {
          var yy = parseFloat(rects[1].getAttribute("y"));
          if (!isNaN(yy)) datY = yy;
        }
        function nenRect(x, y, w, cao, fill) {
          var n = document.createElementNS(NS, "rect");
          n.setAttribute("x", String(x));
          n.setAttribute("y", String(y));
          n.setAttribute("width", String(w));
          n.setAttribute("height", String(cao));
          n.setAttribute("fill", fill);
          return n;
        }
        if (khung === "doc") {
          cu(nenRect(0, 0, 320, 500, sky));
          cu(nenRect(0, 330, 320, 170, dat));
        } else {
          cu(nenRect(0, 0, 520, 220, sky));
          cu(nenRect(0, datY, 520, Math.max(0, 220 - datY), dat));
        }
        cu(g);
      }
    }
    return svg;
  }

  window.HDDH_DANG = {};
  window.HDDH_HINH = window.HDDH_HINH || {};
  window.HDDH_CHUNG = { el: el, xoa: xoa, xao: xao, xaoKhac: xaoKhac, svg: svg, veHinh: veHinh };
})();
