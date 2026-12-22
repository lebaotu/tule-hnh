import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const goc = dirname(fileURLToPath(import.meta.url));
const loi = [];
function bao(msg) { loi.push(msg); }

const TU_CAM = ["đập", "hot", "game", "lậu", "ném", "trộm", "bắn"];
const GIAI = ["khoi-dong", "kham-pha", "luyen-tap", "van-dung"];
const HINH = ["ca-lop", "nhom", "cap", "ca-nhan"];
const DANG_CAN = [
  "ghep-cap", "phan-loai", "sap-thu-tu", "tim-loi", "doan-hinh", "chon-dap-an",
  "dien-cho-trong", "so-do-cay", "tinh-huong", "thu-thach-to", "thuc-hanh", "ve-ke"
];
const TRUONG = [
  "ma", "ten", "lop", "tuan", "chuDe", "bai", "giaiDoan", "phut", "hinhThuc",
  "loaiTiet", "may", "mucTieu", "nangLuc", "chuanBi", "buocThay", "buocTro",
  "cauHoi", "sanPham", "hoTro", "moRong", "dang", "tuongTac", "phieu", "dapAnThay"
];

function doc(rel) {
  return readFileSync(join(goc, rel), "utf8");
}
function di(dir, acc) {
  for (const ten of readdirSync(dir)) {
    const p = join(dir, ten);
    if (statSync(p).isDirectory()) di(p, acc);
    else acc.push(p);
  }
}

const html = doc("index.html");
const css = doc("css/app.css");
if (!html.includes("TRƯỜNG TIỂU HỌC") || !html.includes("HUỲNH NGỌC HUỆ")) bao("thiếu tên trường ở đầu trang");
if (!html.includes("Tác giả: Lê Bảo Tú") || !html.includes("Chức vụ: Giáo viên Tin học")) bao("thiếu chân trang tác giả");
if (/type\s*=\s*["']module["']/.test(html)) bao("không dùng script module vì file:// bị chặn");
if (/\bfetch\s*\(/.test(html + css)) bao("không dùng fetch");
if (/backdrop-filter\s*:/.test(css) || /(?:^|[^-\w])blur\(/.test(css)) bao("không dùng blur hoặc backdrop-filter");
if (/https?:\/\//.test(html + css)) bao("trang hoặc css đang trỏ ra mạng");

const refs = [...html.matchAll(/\b(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((s) => !s.startsWith("#") && !s.startsWith("http"));
for (const rel of refs) if (!existsSync(join(goc, rel))) bao("thiếu tệp được nạp: " + rel);
const cssUrl = [...css.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map((m) => m[1]);
for (const rel of cssUrl) {
  const sach = rel.split("?")[0];
  if (!existsSync(join(goc, "css", sach))) bao("css trỏ tới tệp không có: " + sach);
}

const jsTrong = [];
di(join(goc, "js"), jsTrong);
di(join(goc, "du-lieu"), jsTrong);
for (const p of jsTrong) {
  const rel = relative(goc, p).split("\\").join("/");
  if (!html.includes(rel)) bao("tệp chưa được nạp bằng thẻ script: " + rel);
}

const sandbox = {
  window: {},
  document: { getElementById() { return null; }, addEventListener() {}, querySelectorAll() { return []; } },
  localStorage: { getItem() { return null; }, setItem() {} },
  console
};
sandbox.window.document = sandbox.document;
vm.createContext(sandbox);
const thuTu = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
for (const rel of thuTu) {
  try {
    vm.runInContext(doc(rel), sandbox, { filename: rel });
  } catch (e) {
    bao("không chạy được " + rel + ": " + e.message);
  }
}

const ke = sandbox.window.HDDH_KE_HOACH || {};
const hd = sandbox.window.HDDH_DU_LIEU || [];
const dang = sandbox.window.HDDH_DANG || {};
for (const ten of DANG_CAN) {
  if (!dang[ten] || typeof dang[ten].ve !== "function" || typeof dang[ten].hopLe !== "function") bao("dạng thiếu bộ mẫu: " + ten);
  else if (!dang[ten].mau) bao("dạng thiếu mẫu kiểm tra: " + ten);
  else {
    const e = dang[ten].hopLe(dang[ten].mau) || [];
    e.forEach((x) => bao("mẫu dạng " + ten + ": " + x));
  }
}
for (const ten of Object.keys(dang)) if (!DANG_CAN.includes(ten)) bao("dạng lạ: " + ten);

for (const lop of ["3", "4", "5"]) {
  const ds = ke[lop] || [];
  if (ds.length !== 35) bao("lớp " + lop + " không đủ 35 tuần");
  const thay = {};
  ds.forEach((t) => {
    if (thay[t.tuan]) bao("lớp " + lop + " trùng tuần " + t.tuan);
    thay[t.tuan] = t;
    if (!Array.isArray(t.ma)) bao("lớp " + lop + " tuần " + t.tuan + " thiếu danh sách mã");
  });
  for (let i = 1; i <= 35; i++) if (!thay[i]) bao("lớp " + lop + " thiếu tuần " + i);
}

function coTu(text) {
  const s = String(text);
  for (const w of TU_CAM) {
    const re = new RegExp("(^|[^\\p{L}\\p{N}])" + w + "([^\\p{L}\\p{N}]|$)", "iu");
    if (re.test(s)) return w;
  }
  return "";
}
function quet(gia, dau) {
  if (typeof gia === "string") {
    const w = coTu(gia);
    if (w) bao(dau + " có từ cấm «" + w + "»");
    if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(gia)) bao(dau + " có emoji");
  } else if (Array.isArray(gia)) gia.forEach((x, i) => quet(x, dau + "[" + i + "]"));
  else if (gia && typeof gia === "object") Object.keys(gia).forEach((k) => quet(gia[k], dau + "." + k));
}

function coCum(text, cum) {
  return String(text).indexOf(cum) >= 0;
}
function cungDong(text, a, b) {
  return String(text).split("\n").some((dong) => dong.indexOf(a) >= 0 && dong.indexOf(b) >= 0);
}

const maDa = {};
hd.forEach((h) => {
  const dau = h && h.ma ? h.ma : "(không mã)";
  if (!h || typeof h !== "object") { bao("hoạt động không phải đối tượng"); return; }
  TRUONG.forEach((k) => { if (!Object.prototype.hasOwnProperty.call(h, k)) bao(dau + " thiếu trường " + k); });
  quet(h, dau);
  if (maDa[h.ma]) bao("trùng mã " + h.ma);
  maDa[h.ma] = true;
  if (!new RegExp("^L" + h.lop + "-T" + String(h.tuan).padStart(2, "0") + "-\\d{2}$").test(h.ma || "")) bao(dau + " sai dạng mã");
  if (![3, 4, 5].includes(h.lop)) bao(dau + " sai lớp");
  const tuan = (ke[String(h.lop)] || []).find((x) => x.tuan === h.tuan);
  if (!tuan) bao(dau + " không có tuần trong kế hoạch");
  else {
    if (h.bai !== tuan.bai) bao(dau + " tên bài không khớp kế hoạch");
    if (h.chuDe !== tuan.chuDe) bao(dau + " chủ đề không khớp kế hoạch");
    if (h.loaiTiet !== tuan.loai) bao(dau + " loại tiết không khớp kế hoạch");
    if (String(tuan.bai).startsWith("Kiểm tra")) bao(dau + " không soạn hoạt động cho tuần kiểm tra");
    if (!Array.isArray(h.nangLuc) || new Set(h.nangLuc).size !== h.nangLuc.length) bao(dau + " mã năng lực trùng hoặc sai kiểu");
    else if (tuan.ma.length === 0 && h.nangLuc.length) bao(dau + " tuần không có mã nhưng hoạt động lại ghi mã");
    else {
      if (tuan.ma.length && h.nangLuc.length < 1) bao(dau + " thiếu mã năng lực");
      h.nangLuc.forEach((m) => { if (!tuan.ma.includes(m)) bao(dau + " mã không có trong tuần: " + m); });
    }
  }
  if (!GIAI.includes(h.giaiDoan)) bao(dau + " sai giai đoạn");
  if (!HINH.includes(h.hinhThuc)) bao(dau + " sai hình thức");
  if (!Number.isInteger(h.phut) || h.phut < 3 || h.phut > 15) bao(dau + " thời gian phải từ 3 đến 15 phút");
  if (typeof h.may !== "boolean") bao(dau + " trường may phải là đúng hoặc sai");
  if (!h.ten || h.ten.length > 48) bao(dau + " tên trống hoặc dài quá");
  const cau = String(h.mucTieu || "").split(/[.!?]/).map((s) => s.trim()).filter(Boolean);
  if (cau.length !== 1) bao(dau + " mục tiêu phải là một câu");
  ["chuanBi", "sanPham", "hoTro", "moRong", "dapAnThay"].forEach((k) => {
    if (!String(h[k] || "").trim()) bao(dau + " thiếu " + k);
  });
  ["buocThay", "buocTro", "cauHoi"].forEach((k) => {
    if (!Array.isArray(h[k]) || h[k].length < 1 || h[k].some((x) => !String(x).trim())) bao(dau + " thiếu " + k);
  });
  if (!dang[h.dang]) bao(dau + " chưa có dạng " + h.dang);
  else {
    const e = dang[h.dang].hopLe(h.tuongTac) || [];
    e.forEach((x) => bao(dau + " / " + h.dang + ": " + x));
  }
  if (h.phieu != null) {
    if (!h.phieu.huongDan || !Array.isArray(h.phieu.cau) || !h.phieu.cau.length) bao(dau + " phiếu thiếu nội dung");
    else h.phieu.cau.forEach((c, i) => {
      if (!c.hoi) bao(dau + " phiếu câu " + (i + 1) + " thiếu hỏi");
      if (c.mo) {
        if (!coCum(h.dapAnThay, "Câu mở")) bao(dau + " câu mở chưa ghi trong đáp án thầy");
      } else if (Array.isArray(c.y)) {
        if (!Number.isInteger(c.dung) || c.dung < 0 || c.dung >= c.y.length) bao(dau + " phiếu câu " + (i + 1) + " sai đáp án");
        else if (!coCum(h.dapAnThay, c.y[c.dung])) bao(dau + " đáp án thầy thiếu ý phiếu: " + c.y[c.dung]);
      }
    });
  }
  const t = h.tuongTac || {};
  const d = h.dapAnThay || "";
  if (h.dang === "chon-dap-an" || h.dang === "doan-hinh") {
    const dung = (t.luaChon || []).find((x) => x.id === t.dung);
    if (dung && !coCum(d, dung.text)) bao(dau + " đáp án thầy thiếu ý đúng trên màn chiếu");
  }
  if (h.dang === "phan-loai") {
    (t.the || []).forEach((the) => {
      const nhom = (t.nhom || []).find((n) => n.id === the.nhom);
      if (nhom && !cungDong(d, the.text, nhom.ten)) bao(dau + " đáp án thầy thiếu dòng: " + the.text);
    });
  }
  if (h.dang === "sap-thu-tu") {
    let pos = -1;
    (t.muc || []).forEach((m) => {
      const i = d.indexOf(m.text);
      if (i < 0 || i <= pos) bao(dau + " đáp án thầy chưa xếp đúng thứ tự: " + m.text);
      if (i > pos) pos = i;
    });
  }
  if (h.dang === "ghep-cap") {
    (t.cap || []).forEach((cap) => {
      const a = (t.cotTrai || []).find((x) => x.id === cap[0]);
      const b = (t.cotPhai || []).find((x) => x.id === cap[1]);
      if (a && b && !cungDong(d, a.text, b.text)) bao(dau + " đáp án thầy thiếu cặp: " + a.text);
    });
  }
  if (h.dang === "tim-loi") {
    (t.manh || []).filter((m) => m.sai).forEach((m) => {
      if (!coCum(d, m.text)) bao(dau + " đáp án thầy thiếu chỗ sai: " + m.text);
    });
  }
  if (h.dang === "dien-cho-trong") {
    (t.cho || []).forEach((c) => { if (!coCum(d, c.dung)) bao(dau + " đáp án thầy thiếu từ: " + c.dung); });
  }
  if (h.dang === "so-do-cay") {
    const ten = {};
    (function diCay(nut) {
      if (!nut) return;
      ten[nut.id] = nut.ten;
      (nut.con || []).forEach(diCay);
    })(t.goc);
    (t.tep || []).forEach((tep) => {
      if (!cungDong(d, tep.ten, ten[tep.dung] || "")) bao(dau + " đáp án thầy thiếu tệp: " + tep.ten);
    });
  }
  if (h.dang === "tinh-huong") {
    (t.buoc || []).forEach((b) => {
      const dung = (b.luaChon || []).find((x) => x.dung);
      if (dung && !coCum(d, dung.text)) bao(dau + " đáp án thầy thiếu lựa chọn: " + dung.text);
    });
  }
  if (h.dang === "thuc-hanh") {
    (t.buoc || []).forEach((b) => {
      const dung = (b.luaChon || []).find((x) => x.id === b.dung);
      if (dung && !coCum(d, dung.text)) bao(dau + " đáp án thầy thiếu bước: " + dung.text);
    });
  }
  if (h.dang === "ve-ke" && !coCum(d, "Câu mở")) bao(dau + " kể chuyện phải ghi Câu mở trong đáp án thầy");
});

const nhomTiet = {};
hd.forEach((h) => {
  const k = h.lop + "-" + h.tuan;
  nhomTiet[k] = nhomTiet[k] || [];
  nhomTiet[k].push(h);
});
Object.keys(nhomTiet).forEach((k) => {
  const ds = nhomTiet[k];
  const dem = {};
  ds.forEach((h) => { dem[h.dang] = (dem[h.dang] || 0) + 1; });
  Object.keys(dem).forEach((d) => { if (dem[d] > 3) bao("tiết " + k + " lặp dạng " + d + " quá 3 lần"); });
  const tuan = (ke[String(ds[0].lop)] || []).find((x) => x.tuan === ds[0].tuan);
  if (tuan && tuan.loai === "TH") {
    const may = ds.filter((h) => h.may).length;
    if (may * 2 < ds.length) bao("tiết thực hành " + k + " chưa đủ hoạt động trên máy");
  }
  if (ds[0].lop === 5 && /phần mềm|soạn thảo|đồ hoạ|lập trình|chương trình/i.test(ds[0].bai || "")) {
    const may = ds.filter((h) => h.may).length;
    if (may * 2 < ds.length) bao("bài lớp 5 về phần mềm " + k + " chưa đủ hoạt động trên máy");
  }
});

function tu(s) {
  return String(s).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 2);
}
function jaccard(a, b) {
  const A = new Set(a);
  const B = new Set(b);
  let i = 0;
  for (const x of A) if (B.has(x)) i += 1;
  return i / (A.size + B.size - i || 1);
}
for (let i = 0; i < hd.length; i++) {
  for (let j = i + 1; j < hd.length; j++) {
    const A = tu(hd[i].ten + " " + hd[i].mucTieu + " " + JSON.stringify(hd[i].tuongTac));
    const B = tu(hd[j].ten + " " + hd[j].mucTieu + " " + JSON.stringify(hd[j].tuongTac));
    const diem = jaccard(A, B);
    if (diem >= 0.72) bao(hd[i].ma + " và " + hd[j].ma + " giống nhau quá mức (" + diem.toFixed(2) + ")");
  }
}

const giai = new Set(hd.map((h) => h.giaiDoan));
GIAI.forEach((g) => { if (hd.length >= 4 && !giai.has(g)) bao("thiếu giai đoạn " + g); });
const soDang = new Set(hd.map((h) => h.dang));
const canDang = hd.length >= 200 ? 12 : 6;
if (hd.length >= 6 && soDang.size < canDang) bao("chưa đủ dạng khác nhau, đang có " + soDang.size);

["js", "du-lieu", "css", "index.html"].forEach(() => {});
const quetFile = jsTrong.concat([join(goc, "index.html"), join(goc, "css/app.css")]);
for (const p of quetFile) {
  const rel = relative(goc, p);
  const text = readFileSync(p, "utf8");
  const w = coTu(text);
  if (w) bao("tệp " + rel + " có từ cấm «" + w + "»");
  if (/\bfetch\s*\(/.test(text)) bao("tệp " + rel + " dùng fetch");
}

if (loi.length) {
  console.log("Chưa đạt: " + loi.length + " lỗi");
  loi.forEach((x) => console.log("- " + x));
  process.exit(1);
}
const demLop = { 3: 0, 4: 0, 5: 0 };
hd.forEach((h) => { demLop[h.lop] += 1; });
console.log("Đạt.");
console.log(hd.length + " hoạt động. Lớp 3: " + demLop[3] + ", lớp 4: " + demLop[4] + ", lớp 5: " + demLop[5] + ".");
console.log("Dạng: " + [...soDang].join(", ") + ".");
console.log("Giai đoạn: " + [...giai].join(", ") + ".");
