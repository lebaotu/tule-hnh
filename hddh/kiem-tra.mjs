import { readFileSync, readdirSync, statSync, existsSync, writeFileSync, unlinkSync, mkdtempSync, rmSync, mkdirSync } from "node:fs";
import { spawn, execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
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
  "cauHoi", "sanPham", "hoTro", "moRong", "dang", "tuongTac", "phieu", "dapAnThay", "hinh"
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
di(join(goc, "hinh"), jsTrong);
for (const p of jsTrong) {
  if (!p.endsWith(".js")) continue;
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
  const thuVien = sandbox.window.HDDH_HINH || {};
  if (!h.hinh || !thuVien[h.hinh] || typeof thuVien[h.hinh].ve !== "function") bao(dau + " hình chưa có trong thư viện");
  if (h.dang === "doan-hinh" && (!h.tuongTac || h.tuongTac.hinh !== h.hinh)) bao(dau + " đoán hình chưa lấy hình từ dữ liệu");
  if (h.dang === "ghep-cap") {
    ((h.tuongTac && h.tuongTac.cotPhai) || []).forEach((o) => {
      if (/Phần cứng|Phần mềm/.test(o.text || "")) bao(dau + " cột phải đang lộ nhóm");
    });
  }
  if (Array.isArray(h.cauHoi) && String(h.cauHoi[0] || "").startsWith("Câu mở")) bao(dau + " câu hỏi còn bắt đầu bằng Câu mở");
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
        if (!String(c.cham || "").trim() || String(c.cham).trim() === "Câu mở") bao(dau + " phiếu giáo viên thiếu gợi ý chấm câu mở");
        else if (!coCum(h.dapAnThay, c.cham)) bao(dau + " đáp án thầy thiếu gợi ý chấm");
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
    const nhom = {};
    (t.cho || []).forEach((c) => {
      if (!coCum(d, c.dung)) bao(dau + " đáp án thầy thiếu từ: " + c.dung);
      if (c.nhom) {
        nhom[c.nhom] = nhom[c.nhom] || [];
        nhom[c.nhom].push(c.dung);
      }
    });
    Object.keys(nhom).forEach((k) => {
      if (nhom[k].length > 1 && !coCum(d, "đổi thứ tự")) bao(dau + " đáp án thầy chưa nhận thứ tự tương đương");
    });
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
const quetFile = jsTrong.filter((p) => p.endsWith(".js")).concat([join(goc, "index.html"), join(goc, "css/app.css")]);
for (const p of quetFile) {
  const rel = relative(goc, p);
  const text = readFileSync(p, "utf8");
  const w = coTu(text);
  if (w) bao("tệp " + rel + " có từ cấm «" + w + "»");
  if (/\bfetch\s*\(/.test(text)) bao("tệp " + rel + " dùng fetch");
}

if (typeof sandbox.window.HDDH_IN !== "function") bao("thiếu hàm in phiếu");
const maDoan = doc("js/dang/doan-hinh.js");
if (!maDoan.includes("veHinh")) bao("đoán hình chưa gọi thư viện hình");
if (/createElementNS/.test(maDoan)) bao("đoán hình đang tự vẽ hình trong mã");
if (!doc("js/dang/thuc-hanh.js").includes("t.the")) bao("thực hành chưa giữ thẻ mẫu");
if (JSON.stringify(hd).includes("mật khẩu")) bao("nội dung còn mật khẩu");
const cayHd = hd.find((h) => h.ma === "L5-T07-01");
if (!cayHd || JSON.stringify(cayHd).includes("cành")) bao("L5-T07-01 còn gọi là cành hoặc thiếu hoạt động");
else {
  const coChau = (cayHd.tuongTac.goc.con || []).some((n) => (n.con || []).length > 0);
  if (!coChau) bao("L5-T07-01 chưa có thư mục con");
}
const web = hd.find((h) => h.ma === "L4-T05-01");
["văn bản", "hình ảnh", "âm thanh", "siêu liên kết"].forEach((w) => {
  if (!web || !JSON.stringify(web.tuongTac).includes(w)) bao("L4-T05-01 thiếu " + w);
});
const tach = hd.find((h) => h.ma === "L3-T01-02");
const tenNhom = ((tach && tach.tuongTac.nhom) || []).map((n) => n.ten).join("|");
if (tenNhom !== "Là thông tin|Là quyết định") bao("L3-T01-02 chưa phân biệt thông tin và quyết định");
const hat = hd.find((h) => h.ma === "L5-T09-01");
if (!hat || JSON.stringify(hat).includes("không có bản quyền")) bao("L5-T09-01 còn nói không có bản quyền");
else {
  if (!hat.tuongTac.the.includes("tiết chào cờ")) bao("L5-T09-01 thẻ chưa cho phép tiết chào cờ");
  if (hat.tuongTac.the.includes("tiết học")) bao("L5-T09-01 thẻ còn giới hạn tiết học");
  if (!String(hat.moRong).includes("chưa được phép sử dụng")) bao("L5-T09-01 chưa nói chưa được phép sử dụng");
  const tenBuoc = hat.tuongTac.buoc.map((b) => b.ten);
  const iQuyen = tenBuoc.findIndex((x) => x.includes("quyền"));
  const iNguon = tenBuoc.findIndex((x) => x.includes("nguồn"));
  if (iQuyen < 0 || iNguon < 0 || iQuyen > iNguon) bao("L5-T09-01 chưa kiểm quyền trước khi ghi nguồn");
}

const THAT = new Set(["phan-loai", "ghep-cap", "tinh-huong", "thu-thach-to", "thuc-hanh", "ve-ke"]);
const GIAI_CAN = { "khoi-dong": 2, "kham-pha": 3, "luyen-tap": 3, "van-dung": 2 };
function khongChua(ma, arr) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length; j++) {
      if (i !== j && arr[i] && arr[j] && arr[j].indexOf(arr[i]) >= 0) bao(ma + " lựa chọn nằm trong lựa chọn khác");
    }
  }
}
hd.forEach((h) => {
  if (h.lop !== 3 || h.tuan > 5) return;
  const t = h.tuongTac || {};
  const lua = [];
  if (h.dang === "chon-dap-an" || h.dang === "doan-hinh") (t.luaChon || []).forEach((x) => lua.push(x.text));
  if (h.dang === "tinh-huong" || h.dang === "thuc-hanh") (t.buoc || []).forEach((b) => (b.luaChon || []).forEach((x) => lua.push(x.text)));
  if (h.dang === "thu-thach-to") (t.cau || []).forEach((b) => (b.luaChon || []).forEach((x) => lua.push(x.text)));
  if (h.dang === "ghep-cap") {
    (t.cotTrai || []).forEach((x) => lua.push(x.text));
    (t.cotPhai || []).forEach((x) => lua.push(x.text));
  }
  khongChua(h.ma, lua);
  function can(arr, dau) {
    if (Array.isArray(arr) && arr.length < 3) bao(h.ma + " chưa đủ 3 lựa chọn ở " + dau);
  }
  if (h.dang === "chon-dap-an" || h.dang === "doan-hinh") can(t.luaChon, "màn chiếu");
  if (h.dang === "tinh-huong") (t.buoc || []).forEach((b, i) => can(b.luaChon, "bước " + (i + 1)));
  if (h.dang === "thuc-hanh") (t.buoc || []).forEach((b, i) => can(b.luaChon, "bước " + (i + 1)));
  if (h.dang === "thu-thach-to") (t.cau || []).forEach((b, i) => can(b.luaChon, "câu " + (i + 1)));
  ((h.phieu && h.phieu.cau) || []).forEach((c, i) => { if (!c.mo && Array.isArray(c.y)) can(c.y, "phiếu " + (i + 1)); });
});
Object.keys(nhomTiet).forEach((k) => {
  const ds = nhomTiet[k];
  if (!ds[0] || ds[0].lop !== 3 || ds[0].tuan > 5 || ds.length !== 10) return;
  const demG = {};
  ds.forEach((h) => { demG[h.giaiDoan] = (demG[h.giaiDoan] || 0) + 1; });
  Object.keys(GIAI_CAN).forEach((g) => {
    if (demG[g] !== GIAI_CAN[g]) bao("tiết " + k + " giai đoạn " + g + " có " + (demG[g] || 0));
  });
  if (new Set(ds.map((h) => h.dang)).size < 5) bao("tiết " + k + " chưa đủ 5 dạng");
  if (ds.filter((h) => h.dang === "chon-dap-an").length > 2) bao("tiết " + k + " quá 2 câu chọn");
  if (ds.filter((h) => THAT.has(h.dang)).length < 3) bao("tiết " + k + " chưa đủ 3 hoạt động làm việc thật");
});

function inLoi() {
  console.log("Chưa đạt: " + loi.length + " lỗi");
  loi.forEach((x) => console.log("- " + x));
}

if (loi.length) {
  inLoi();
  process.exit(1);
}
if (process.env.HDDH_CHI_TINH === "1") {
  console.log("Đạt phần tĩnh. " + hd.length + " hoạt động.");
  process.exit(0);
}

function ngu(ms) { return new Promise((r) => setTimeout(r, ms)); }

const PDFINFO = "/opt/homebrew/bin/pdfinfo";
const PDFTEXT = "/opt/homebrew/bin/pdftotext";
const PDFTOPPM = "/opt/homebrew/bin/pdftoppm";

function moChieu(ma) {
  return "new Promise(function (res) {\n" +
    "  const ma = " + JSON.stringify(ma) + ";\n" +
    "  if (location.hash.indexOf(ma) < 0) location.hash = '#chieu/' + ma;\n" +
    "  const bat = Date.now();\n" +
    "  const thu = function () {\n" +
    "    const chieu = document.getElementById('chieu');\n" +
    "    const khung = document.querySelector('#san-chieu .khung');\n" +
    "    if (chieu && !chieu.hidden && khung && location.hash.indexOf(ma) >= 0) res('ok');\n" +
    "    else if (Date.now() - bat > 7000) res('het-gio');\n" +
    "    else requestAnimationFrame(thu);\n" +
    "  };\n" +
    "  thu();\n" +
    "})";
}

function nen(ma, than) {
  return "(function () {\n" +
    "const ma = " + JSON.stringify(ma) + ";\n" +
    "const hd = window.HDDH_DU_LIEU.find(function (h) { return h.ma === ma; });\n" +
    "const san = function () { return document.getElementById('san-chieu'); };\n" +
    "const clickCo = function (sel, text, khop) {\n" +
    "  const ds = Array.prototype.slice.call(san().querySelectorAll(sel));\n" +
    "  const n = ds.find(function (e) { return khop ? e.textContent.trim() === text : e.textContent.indexOf(text) >= 0; });\n" +
    "  if (!n) throw new Error('không thấy ' + text);\n" +
    "  n.click();\n" +
    "};\n" +
    "const laBaoDung = function (t) { return String(t).split('Chưa đúng').join('').indexOf('Đúng.') >= 0; };\n" +
    than + "\n})()";
}

function thanSai() {
  return [
    "function dienSai() {",
    "  const cho = hd.tuongTac.cho;",
    "  const bank = hd.tuongTac.nganHang.slice();",
    "  function dungNhom(gan) {",
    "    const nhom = {};",
    "    let ok = true;",
    "    cho.forEach(function (c, i) {",
    "      if (c.nhom) {",
    "        if (!nhom[c.nhom]) nhom[c.nhom] = { can: {}, co: {} };",
    "        nhom[c.nhom].can[c.dung] = (nhom[c.nhom].can[c.dung] || 0) + 1;",
    "        nhom[c.nhom].co[gan[i]] = (nhom[c.nhom].co[gan[i]] || 0) + 1;",
    "      } else if (gan[i] !== c.dung) ok = false;",
    "    });",
    "    Object.keys(nhom).forEach(function (k) {",
    "      const can = nhom[k].can, co = nhom[k].co;",
    "      Object.keys(can).forEach(function (a) { if (can[a] !== co[a]) ok = false; });",
    "      Object.keys(co).forEach(function (a) { if (can[a] !== co[a]) ok = false; });",
    "    });",
    "    return ok;",
    "  }",
    "  let gan = cho.map(function (c, i) { return cho[(i + 1) % cho.length].dung; });",
    "  if (dungNhom(gan)) {",
    "    const le = bank.find(function (w) { return cho.every(function (c) { return c.dung !== w; }); });",
    "    if (le) gan[0] = le;",
    "  }",
    "  if (dungNhom(gan)) throw new Error('không tạo được đáp án sai');",
    "  gan.forEach(function (tu) {",
    "    clickCo('.ngan-the .chip', tu, true);",
    "    const o = san().querySelector('.o-trong.trong');",
    "    if (!o) throw new Error('hết chỗ trống');",
    "    o.click();",
    "  });",
    "}",
    "if (hd.dang === 'chon-dap-an' || hd.dang === 'doan-hinh') {",
    "  const sai = hd.tuongTac.luaChon.find(function (x) { return x.id !== hd.tuongTac.dung; });",
    "  clickCo('.nut-lua', sai.text, false);",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (san().innerText.indexOf('Chưa đúng') < 0 || laBaoDung(san().innerText)) throw new Error('ca sai chọn đáp án');",
    "} else if (hd.dang === 'phan-loai') {",
    "  hd.tuongTac.the.forEach(function (the) {",
    "    const sai = hd.tuongTac.nhom.find(function (n) { return n.id !== the.nhom; });",
    "    clickCo('.ngan-the .chip', the.text, true);",
    "    clickCo('.ten-nhom', sai.ten, true);",
    "  });",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (san().innerText.indexOf('Chưa đúng') < 0 || laBaoDung(san().innerText)) throw new Error('ca sai phân loại');",
    "} else if (hd.dang === 'sap-thu-tu') {",
    "  const dung = hd.tuongTac.muc.map(function (m) { return m.text; }).join('|');",
    "  const now = Array.prototype.map.call(san().querySelectorAll('.chu'), function (n) { return n.textContent.trim(); }).join('|');",
    "  if (now === dung) san().querySelectorAll('.hang-sap')[0].querySelectorAll('button')[1].click();",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (san().innerText.indexOf('Chưa đúng thứ tự') < 0 || laBaoDung(san().innerText)) throw new Error('ca sai sắp thứ tự');",
    "} else if (hd.dang === 'ghep-cap') {",
    "  const map = {};",
    "  hd.tuongTac.cap.forEach(function (c) { map[c[0]] = c[1]; });",
    "  let lech = 1;",
    "  const khop = function (n) {",
    "    return hd.tuongTac.cotTrai.every(function (o, i) {",
    "      return map[o.id] === hd.tuongTac.cotPhai[(i + n) % hd.tuongTac.cotPhai.length].id;",
    "    });",
    "  };",
    "  if (khop(lech)) lech = 2;",
    "  hd.tuongTac.cotTrai.forEach(function (trai, i) {",
    "    const phai = hd.tuongTac.cotPhai[(i + lech) % hd.tuongTac.cotPhai.length];",
    "    clickCo('.cot-ghep .nut-lua', trai.text, false);",
    "    const cotP = san().querySelectorAll('.cot-ghep')[1];",
    "    const nut = Array.prototype.slice.call(cotP.querySelectorAll('.nut-lua')).find(function (e) { return e.textContent.indexOf(phai.text) >= 0; });",
    "    if (!nut) throw new Error('không thấy ' + phai.text);",
    "    nut.click();",
    "  });",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (san().innerText.indexOf('Chưa đúng') < 0 || laBaoDung(san().innerText)) throw new Error('ca sai ghép cặp');",
    "} else if (hd.dang === 'tim-loi') {",
    "  const dung = hd.tuongTac.manh.find(function (m) { return !m.sai; });",
    "  clickCo('.manh', dung.text, true);",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (san().innerText.indexOf('Chưa đúng') < 0 || laBaoDung(san().innerText)) throw new Error('ca sai tìm lỗi');",
    "} else if (hd.dang === 'dien-cho-trong') {",
    "  dienSai();",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (san().innerText.indexOf('Chưa đúng') < 0 || laBaoDung(san().innerText)) throw new Error('ca sai điền');",
    "} else if (hd.dang === 'so-do-cay') {",
    "  const la = [];",
    "  (function di(n) { if (!n.con.length) la.push(n); n.con.forEach(di); })(hd.tuongTac.goc);",
    "  hd.tuongTac.tep.forEach(function (tep) {",
    "    clickCo('.ngan-the .chip', tep.ten, true);",
    "    const sai = la.find(function (n) { return n.id !== tep.dung; }) || la[0];",
    "    clickCo('.thu-muc', sai.ten, true);",
    "  });",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (san().innerText.indexOf('Chưa đúng') < 0 || laBaoDung(san().innerText)) throw new Error('ca sai cây thư mục');",
    "} else if (hd.dang === 'tinh-huong') {",
    "  const sai = hd.tuongTac.buoc[0].luaChon.find(function (x) { return !x.dung; });",
    "  clickCo('.nut-lua', sai.text, false);",
    "  if (!san().querySelector('.hop-ket.la-sai') || laBaoDung(san().innerText)) throw new Error('ca sai tình huống');",
    "} else if (hd.dang === 'thuc-hanh') {",
    "  const buoc = hd.tuongTac.buoc[0];",
    "  const sai = buoc.luaChon.find(function (x) { return x.id !== buoc.dung; });",
    "  clickCo('.nut-lua', sai.text, false);",
    "  if (san().innerText.indexOf('Hãy đọc lại thẻ rồi chọn lại.') < 0) throw new Error('ca sai thực hành');",
    "  if (san().querySelector('.hop-ket')) throw new Error('ca sai đã nhảy bước');",
    "  if ((san().querySelector('.the-mau') || {}).textContent.indexOf(hd.tuongTac.the) < 0) throw new Error('ca sai mất thẻ');",
    "} else if (hd.dang === 'thu-thach-to') {",
    "  clickCo('.luoi-chon .nut-lua', hd.tuongTac.to[0], true);",
    "  const sai = hd.tuongTac.cau[0].luaChon.find(function (x) { return x.id !== hd.tuongTac.cau[0].dung; });",
    "  clickCo('.vung-viec .nut-lua', sai.text, false);",
    "  if (san().innerText.indexOf('chưa được điểm') < 0) throw new Error('ca sai thử thách');",
    "} else if (hd.dang === 've-ke') {",
    "  clickCo('button', 'Xem chuyện', false);",
    "  if (san().innerText.indexOf('Hãy điền đủ 3 ô.') < 0) throw new Error('ca sai kể');",
    "}",
    "return 'ok';"
  ].join("\n");
}

function thanHoan() {
  return [
    "const hoan = ['âm thanh', 'văn bản', 'hình ảnh', 'siêu liên kết'];",
    "hd.tuongTac.cho.forEach(function (c, i) {",
    "  clickCo('.ngan-the .chip', hoan[i], true);",
    "  const o = san().querySelector('.o-trong.trong');",
    "  if (!o) throw new Error('hết chỗ trống');",
    "  o.click();",
    "});",
    "const truoc = Array.prototype.map.call(san().querySelectorAll('.o-trong'), function (n) { return n.textContent.trim(); }).join('|');",
    "if (truoc !== hoan.join('|')) throw new Error('chưa điền hoán vị ' + truoc);",
    "document.getElementById('nut-hien').click();",
    "const luc = san().innerText;",
    "if (luc.indexOf('Đáp án đang hiện.') < 0) throw new Error('hoán vị không hiện đáp án');",
    "if (luc.indexOf('Chưa đúng') >= 0 || laBaoDung(luc)) throw new Error('hoán vị báo đúng sai khi đang hiện');",
    "const mau = Array.prototype.map.call(san().querySelectorAll('.o-trong'), function (n) { return n.textContent.trim(); }).join('|');",
    "if (mau !== 'văn bản|hình ảnh|âm thanh|siêu liên kết') throw new Error('đáp án hiện không phải mẫu ' + mau);",
    "document.getElementById('nut-hien').click();",
    "const sau = Array.prototype.map.call(san().querySelectorAll('.o-trong'), function (n) { return n.textContent.trim(); }).join('|');",
    "if (sau !== truoc) throw new Error('ẩn làm mất hoán vị ' + sau);",
    "if (laBaoDung(san().innerText) || san().innerText.indexOf('Chưa đúng') >= 0) throw new Error('ẩn hoán vị đã báo đúng sai');",
    "clickCo('button', 'Chốt đáp án', false);",
    "if (san().innerText.indexOf('Chưa đúng') >= 0 || !laBaoDung(san().innerText)) throw new Error('hoán vị hợp lệ bị tính sai');",
    "return 'ok';"
  ].join("\n");
}

function thanChoi() {
  return [
    "if (hd.dang === 'chon-dap-an' || hd.dang === 'doan-hinh') {",
    "  const dung = hd.tuongTac.luaChon.find(function (x) { return x.id === hd.tuongTac.dung; });",
    "  clickCo('.nut-lua', dung.text, false);",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (!laBaoDung(san().innerText)) throw new Error('chưa báo đúng');",
    "} else if (hd.dang === 'phan-loai') {",
    "  hd.tuongTac.the.forEach(function (the) {",
    "    const nhom = hd.tuongTac.nhom.find(function (n) { return n.id === the.nhom; });",
    "    clickCo('.ngan-the .chip', the.text, true);",
    "    clickCo('.ten-nhom', nhom.ten, true);",
    "  });",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (!laBaoDung(san().innerText)) throw new Error('chưa báo đúng');",
    "} else if (hd.dang === 'sap-thu-tu') {",
    "  const dung = hd.tuongTac.muc.map(function (m) { return m.text; });",
    "  let g = 0;",
    "  while (g < 20) {",
    "    const now = Array.prototype.map.call(san().querySelectorAll('.chu'), function (n) { return n.textContent.trim(); });",
    "    if (now.join('|') === dung.join('|')) break;",
    "    for (let i = 0; i < dung.length; i++) if (now[i] !== dung[i]) {",
    "      const j = now.indexOf(dung[i]);",
    "      san().querySelectorAll('.hang-sap')[j].querySelectorAll('button')[0].click();",
    "      break;",
    "    }",
    "    g += 1;",
    "  }",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (!laBaoDung(san().innerText)) throw new Error('thứ tự chưa đúng');",
    "} else if (hd.dang === 'ghep-cap') {",
    "  hd.tuongTac.cap.forEach(function (cap) {",
    "    const trai = hd.tuongTac.cotTrai.find(function (o) { return o.id === cap[0]; });",
    "    const phai = hd.tuongTac.cotPhai.find(function (o) { return o.id === cap[1]; });",
    "    clickCo('.cot-ghep .nut-lua', trai.text, false);",
    "    const cotP = san().querySelectorAll('.cot-ghep')[1];",
    "    const nut = Array.prototype.slice.call(cotP.querySelectorAll('.nut-lua')).find(function (e) { return e.textContent.indexOf(phai.text) >= 0; });",
    "    if (!nut) throw new Error('không thấy ' + phai.text);",
    "    nut.click();",
    "  });",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (!laBaoDung(san().innerText)) throw new Error('ghép chưa đúng');",
    "} else if (hd.dang === 'tim-loi') {",
    "  hd.tuongTac.manh.forEach(function (m) { if (m.sai) clickCo('.manh', m.text, true); });",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (!laBaoDung(san().innerText)) throw new Error('chưa báo đúng');",
    "} else if (hd.dang === 'dien-cho-trong') {",
    "  hd.tuongTac.cho.forEach(function (c) {",
    "    clickCo('.ngan-the .chip', c.dung, true);",
    "    const o = san().querySelector('.o-trong.trong');",
    "    if (!o) throw new Error('hết chỗ trống');",
    "    o.click();",
    "  });",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (!laBaoDung(san().innerText)) throw new Error('điền chưa đúng');",
    "} else if (hd.dang === 'so-do-cay') {",
    "  const ten = {};",
    "  (function di(n) { ten[n.id] = n.ten; (n.con || []).forEach(di); })(hd.tuongTac.goc);",
    "  hd.tuongTac.tep.forEach(function (tep) {",
    "    clickCo('.ngan-the .chip', tep.ten, true);",
    "    clickCo('.thu-muc', ten[tep.dung], true);",
    "  });",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (!laBaoDung(san().innerText)) throw new Error('cây chưa đúng');",
    "} else if (hd.dang === 'tinh-huong') {",
    "  let g = 0;",
    "  while (!san().querySelector('.hop-ket') && g < 8) {",
    "    const hoi = Array.prototype.map.call(san().querySelectorAll('.de-chieu'), function (n) { return n.textContent; });",
    "    const buoc = hd.tuongTac.buoc.find(function (b) { return hoi.some(function (x) { return x.indexOf(b.hoi) >= 0; }); });",
    "    const dung = buoc.luaChon.find(function (x) { return x.dung; });",
    "    clickCo('.nut-lua', dung.text, false);",
    "    g += 1;",
    "  }",
    "  if (!san().querySelector('.hop-ket.la-dung')) throw new Error('chưa tới kết đúng');",
    "} else if (hd.dang === 'thuc-hanh') {",
    "  let g = 0;",
    "  while (!san().querySelector('.hop-ket') && g < 8) {",
    "    if (san().querySelector('.the-mau').textContent.indexOf(hd.tuongTac.the) < 0) throw new Error('mất thẻ giữa bước');",
    "    const buoc = hd.tuongTac.buoc[g];",
    "    const dung = buoc.luaChon.find(function (x) { return x.id === buoc.dung; });",
    "    clickCo('.nut-lua', dung.text, false);",
    "    g += 1;",
    "  }",
    "  if (san().querySelector('.the-mau').textContent.indexOf(hd.tuongTac.the) < 0) throw new Error('mất thẻ lúc xong');",
    "  if (!san().querySelector('.hop-ket')) throw new Error('chưa xong các bước');",
    "} else if (hd.dang === 'thu-thach-to') {",
    "  let g = 0;",
    "  while (g < hd.tuongTac.cau.length) {",
    "    clickCo('.luoi-chon .nut-lua', hd.tuongTac.to[g % hd.tuongTac.to.length], true);",
    "    const dung = hd.tuongTac.cau[g].luaChon.find(function (x) { return x.id === hd.tuongTac.cau[g].dung; });",
    "    clickCo('.vung-viec .nut-lua', dung.text, false);",
    "    g += 1;",
    "  }",
    "  if (!san().querySelector('.hop-ket.la-dung')) throw new Error('chưa hết câu tổ');",
    "} else if (hd.dang === 've-ke') {",
    "  const mau = hd.tuongTac.mauChuyen.slice(0, 3);",
    "  mau.forEach(function (b, i) {",
    "    clickCo('button', 'Ô ' + (i + 1), false);",
    "    const tr = hd.tuongTac.tranh.find(function (t) { return t.id === b.tranh; });",
    "    const cau = hd.tuongTac.cau.find(function (c) { return c.id === b.cau; });",
    "    const nutT = Array.prototype.slice.call(san().querySelectorAll('.ngan-the')[0].querySelectorAll('.chip')).find(function (e) { return e.textContent.trim() === tr.ten; });",
    "    if (!nutT) throw new Error('không thấy tranh ' + tr.ten);",
    "    nutT.click();",
    "    const nutC = Array.prototype.slice.call(san().querySelectorAll('.ngan-the')[1].querySelectorAll('.chip')).find(function (e) { return e.textContent.trim() === cau.text; });",
    "    if (!nutC) throw new Error('không thấy câu kể');",
    "    nutC.click();",
    "  });",
    "  clickCo('button', 'Xem chuyện', false);",
    "  const xong = hd.tuongTac.xong || 'Đủ 3 tranh';",
    "  if (san().innerText.indexOf(xong) < 0) throw new Error('chưa kể xong');",
    "}",
    "return 'ok';"
  ].join("\n");
}

function chuKy(coVan) {
  return "const el = san();\n" +
    "const out = {\n" +
    "  chon: Array.prototype.map.call(el.querySelectorAll('.dang-chon'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
    "  trong: Array.prototype.map.call(el.querySelectorAll('.trong-nhom'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
    "  chu: Array.prototype.map.call(el.querySelectorAll('.chu'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
    "  stt: Array.prototype.filter.call(el.querySelectorAll('.stt'), function (n) { return n.textContent.trim(); }).length,\n" +
    "  o: Array.prototype.map.call(el.querySelectorAll('.o-trong'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
    "  them: (el.querySelector('.nut-them') || {}).textContent || '',\n" +
    "  hoi: Array.prototype.map.call(el.querySelectorAll('.de-chieu'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
    "  ket: !!el.querySelector('.hop-ket'),\n" +
    "  the: (el.querySelector('.the-mau') || {}).textContent || '',\n" +
    "  ke: Array.prototype.map.call(el.querySelectorAll('.ten-tranh'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
    "  phu: Array.prototype.map.call(el.querySelectorAll('.phu'), function (n) { return n.textContent.trim(); }).join('|')\n" +
    "};\n" +
    (coVan ? "out.van = el.innerText;\n" : "") +
    "return out;";
}

function ganPhieu(ma, laDap) {
  return nen(ma,
    "const v = document.getElementById('vung-in');\n" +
    "while (v.firstChild) v.removeChild(v.firstChild);\n" +
    "v.appendChild(window.HDDH_IN(hd, " + laDap + "));\n" +
    "return 'ok';"
  );
}

async function voiChrome(rong, cao, cong, viec) {
  const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!existsSync(chrome)) {
    loi.push("không thấy Google Chrome để mở trình duyệt thật");
    return;
  }
  const hoSo = mkdtempSync(join(tmpdir(), "chrome-hddh-"));
  const trang = "file://" + join(goc, "index.html");
  const proc = spawn(chrome, [
    "--headless=new",
    "--remote-debugging-port=" + cong,
    "--user-data-dir=" + hoSo,
    "--no-first-run",
    "--disable-gpu",
    "--hide-scrollbars",
    "--window-size=" + rong + "," + cao,
    "--force-device-scale-factor=1",
    trang
  ], { stdio: "ignore", detached: true });
  let ws;
  try {
    let ban = null;
    const bat = Date.now();
    while (Date.now() - bat < 15000) {
      try {
        const ds = await (await fetch("http://127.0.0.1:" + cong + "/json/list")).json();
        ban = ds.find((t) => t.type === "page" && String(t.url).includes("index.html"));
        if (ban && ban.webSocketDebuggerUrl) break;
      } catch (e) { ban = null; }
      await ngu(200);
    }
    if (!ban) throw new Error("Chrome không mở được trang");
    ws = new WebSocket(ban.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.addEventListener("open", res); ws.addEventListener("error", rej); });
    let so = 0;
    const cho = new Map();
    const hangDoi = [];
    const doiSk = [];
    ws.addEventListener("message", (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && cho.has(m.id)) {
        const p = cho.get(m.id);
        cho.delete(m.id);
        if (m.error) p.rej(new Error(m.error.message));
        else p.res(m.result);
      } else if (m.method) {
        const i = doiSk.findIndex((x) => x.method === m.method);
        if (i >= 0) doiSk.splice(i, 1)[0].res(m.params);
        else hangDoi.push(m);
      }
    });
    function gui(method, params, han) {
      return new Promise((res, rej) => {
        const id = ++so;
        const t = setTimeout(() => { cho.delete(id); rej(new Error("quá giờ " + method)); }, han || 8000);
        cho.set(id, {
          res: (v) => { clearTimeout(t); res(v); },
          rej: (e) => { clearTimeout(t); rej(e); }
        });
        ws.send(JSON.stringify({ id, method, params: params || {} }));
      });
    }
    await gui("Page.enable");
    await gui("Runtime.enable");
    await gui("Emulation.setDeviceMetricsOverride", {
      width: rong, height: cao, deviceScaleFactor: 1, mobile: rong < 720
    });
    async function chay(bieu) {
      const r = await gui("Runtime.evaluate", { expression: bieu, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) {
        const ex = r.exceptionDetails.exception;
        throw new Error((ex && ex.description) || r.exceptionDetails.text || "lỗi trang");
      }
      return r.result && r.result.value;
    }
    await viec({ gui, chay });
  } finally {
    if (ws) { try { ws.close(); } catch (e) {} }
    try { process.kill(-proc.pid, "SIGKILL"); } catch (e) { try { proc.kill("SIGKILL"); } catch (e2) {} }
    rmSync(hoSo, { recursive: true, force: true });
  }
}

async function choiMot(ctx, h, opt) {
  const ma = h.ma;
  const { gui, chay } = ctx;
  const mo = await chay(moChieu(ma));
  if (mo !== "ok") throw new Error("chưa mở được màn chiếu");
  await chay("document.fonts.ready.then(function () { return true; })");
  await chay(
    "new Promise(function (res) {\n" +
    "  const ds = Array.prototype.slice.call(document.querySelectorAll('#san-chieu image'));\n" +
    "  if (!ds.length) { res(true); return; }\n" +
    "  let con = ds.length;\n" +
    "  const xong = function () { con -= 1; if (con <= 0) res(true); };\n" +
    "  ds.forEach(function (img) {\n" +
    "    img.addEventListener('load', xong);\n" +
    "    img.addEventListener('error', xong);\n" +
    "  });\n" +
    "  setTimeout(function () { res(true); }, 800);\n" +
    "})"
  );
  const kich = await chay(nen(ma,
    "const sanEl = san();\n" +
    "const khung = sanEl.querySelector('.khung');\n" +
    "const kr = khung.getBoundingClientRect();\n" +
    "const de = Array.prototype.map.call(sanEl.querySelectorAll('.de-chieu'), function (n) { return parseFloat(getComputedStyle(n).fontSize); });\n" +
    "const chon = Array.prototype.filter.call(sanEl.querySelectorAll('.nut-lua, .chip, .manh, .ten-nhom, .thu-muc, .o-trong, .hang-sap .chu, .the-mau'), function (n) { return n.getClientRects().length; });\n" +
    "const co = Array.prototype.map.call(chon, function (n) { return parseFloat(getComputedStyle(n).fontSize); });\n" +
    "const svg = sanEl.querySelector('svg.tranh');\n" +
    "const chieu = document.getElementById('chieu');\n" +
    "let thap = 99;\n" +
    "Array.prototype.forEach.call(sanEl.querySelectorAll('.nut-lua, .chip, .manh, .ten-nhom'), function (n) { thap = Math.min(thap, n.getBoundingClientRect().height); });\n" +
    "return { kw: kr.width, kh: kr.height, de: de, chon: co, svg: svg ? svg.childElementCount : 0, bo: khung.className, thap: thap, tran: chieu.scrollWidth > chieu.clientWidth + 2, w: innerWidth, h: innerHeight };"
  ));
  if (kich.w !== opt.rong) throw new Error("sai cỡ màn " + kich.w);
  if (!kich.de.length || kich.de.some((x) => x < 40)) throw new Error("đề nhỏ hơn 40px");
  if (!kich.chon.length || kich.chon.some((x) => x < 28)) throw new Error("chữ lựa chọn nhỏ hơn 28px");
  if (kich.svg < 3) throw new Error("hình SVG chưa có nội dung");
  if (!/bo-/.test(kich.bo)) throw new Error("thiếu bố cục riêng");
  if (kich.thap < 44 && kich.thap !== 99) throw new Error("ô bấm thấp hơn 44px");
  if (kich.tran) throw new Error("tràn ngang");
  if (opt.rong === 1366) {
    if (kich.kw < 1200 || kich.kh < 400) throw new Error("khung chưa đầy màn");
  } else {
    if (kich.kw < 320) throw new Error("khung điện thoại quá hẹp");
    const de = await chay(
      "(function () {\n" +
      "const duoi = document.querySelector('.chieu-duoi');\n" +
      "const dr = duoi.getBoundingClientRect();\n" +
      "const sanEl = document.getElementById('san-chieu');\n" +
      "const sr = sanEl.getBoundingClientRect();\n" +
      "if (sr.bottom > dr.top + 2) return 'vùng chiếu đè thanh nút';\n" +
      "const hit = document.elementFromPoint(dr.left + 12, dr.top + dr.height / 2);\n" +
      "if (!hit || (!duoi.contains(hit) && hit !== duoi)) return 'thanh nút bị nội dung che';\n" +
      "const chot = sanEl.querySelector('.chan-viec .nut, .nut-chinh');\n" +
      "if (chot) {\n" +
      "  const cr = chot.getBoundingClientRect();\n" +
      "  const trong = cr.top >= sr.top && cr.bottom <= sr.bottom && cr.left >= sr.left && cr.right <= sr.right;\n" +
      "  if (trong) {\n" +
      "    const tai = document.elementFromPoint(cr.left + cr.width / 2, cr.top + cr.height / 2);\n" +
      "    if (!tai || (!chot.contains(tai) && tai !== chot)) return 'nút chốt bị che';\n" +
      "  }\n" +
      "}\n" +
      "return '';\n" +
      "})()"
    );
    if (de) throw new Error(de);
  }
  const anh = await gui("Page.captureScreenshot", { format: "jpeg", quality: 72 });
  const tenAnh = opt.rong === 1366 ? "chieu-" + ma + ".jpg" : "390-" + ma + ".jpg";
  writeFileSync(join(goc, "anh-chup", tenAnh), Buffer.from(anh.data, "base64"));
  await chay(nen(ma,
    "if (hd.dang === 'chon-dap-an') san().querySelectorAll('.nut-lua')[1].click();\n" +
    "else if (hd.dang === 'phan-loai') { san().querySelector('.ngan-the .chip').click(); san().querySelector('.ten-nhom').click(); }\n" +
    "else if (hd.dang === 'sap-thu-tu') san().querySelectorAll('.hang-sap')[0].querySelectorAll('button')[1].click();\n" +
    "else if (hd.dang === 'ghep-cap') { san().querySelectorAll('.cot-ghep')[0].querySelector('.nut-lua').click(); san().querySelectorAll('.cot-ghep')[1].querySelector('.nut-lua').click(); }\n" +
    "else if (hd.dang === 'tim-loi') { const dung = hd.tuongTac.manh.find(function (m) { return !m.sai; }); clickCo('.manh', dung.text, true); }\n" +
    "else if (hd.dang === 'dien-cho-trong') { san().querySelector('.ngan-the .chip').click(); san().querySelector('.o-trong').click(); }\n" +
    "else if (hd.dang === 'doan-hinh') { san().querySelector('.nut-them').click(); san().querySelector('.nut-lua').click(); }\n" +
    "else if (hd.dang === 'so-do-cay') { san().querySelector('.ngan-the .chip').click(); san().querySelector('.thu-muc:not([disabled])').click(); }\n" +
    "else if (hd.dang === 'tinh-huong') { const dung = hd.tuongTac.buoc[0].luaChon.find(function (x) { return x.dung; }); clickCo('.nut-lua', dung.text, false); }\n" +
    "else if (hd.dang === 'thu-thach-to') clickCo('.luoi-chon .nut-lua', hd.tuongTac.to[0], true);\n" +
    "else if (hd.dang === 've-ke') { san().querySelectorAll('.ngan-the')[0].querySelector('.chip').click(); san().querySelectorAll('.ngan-the')[1].querySelector('.chip').click(); }\n" +
    "return 'ok';"
  ));
  const truoc = await chay(nen(ma, chuKy(false)));
  await chay("document.getElementById('nut-hien').click()");
  const lucHien = await chay("document.getElementById('san-chieu').innerText");
  if (lucHien.includes("Đúng.") || lucHien.includes("Chưa đúng.")) throw new Error("báo đúng sai khi chưa chốt");
  if (!lucHien.includes("Đáp án đang hiện.")) throw new Error("chưa hiện đáp án");
  if (h.dang === "thuc-hanh" && !lucHien.includes(h.tuongTac.the.split("\n")[0])) throw new Error("mất thẻ khi hiện đáp án");
  await chay("document.getElementById('nut-hien').click()");
  const sau = await chay(nen(ma, chuKy(true)));
  if (sau.van.includes("Đúng.") || sau.van.includes("Chưa đúng.")) throw new Error("vẫn báo đúng sai sau khi ẩn");
  if (h.dang === "chon-dap-an" && (!sau.chon || sau.chon !== truoc.chon)) throw new Error("mất lựa chọn sau khi ẩn");
  if (h.dang === "phan-loai" && (!sau.trong || sau.trong !== truoc.trong)) throw new Error("mất thẻ đã xếp sau khi ẩn");
  if (h.dang === "sap-thu-tu" && sau.chu !== truoc.chu) throw new Error("thứ tự bị đổi sau khi ẩn");
  if (h.dang === "ghep-cap" && sau.stt < 1) throw new Error("mất cặp đã ghép sau khi ẩn");
  if (h.dang === "tim-loi" && (!sau.chon || sau.chon !== truoc.chon)) throw new Error("chỗ bấm bị đổi sau khi ẩn");
  if (h.dang === "dien-cho-trong" && (!sau.o || sau.o !== truoc.o)) throw new Error("chỗ điền bị xoá sau khi ẩn");
  if (h.dang === "doan-hinh" && (sau.them !== "Hiện thêm một phần" || !sau.chon || sau.chon !== truoc.chon)) throw new Error("bước đoán hình không được giữ");
  if (h.dang === "so-do-cay" && (!sau.trong || sau.trong !== truoc.trong)) throw new Error("tệp đã cất bị mất sau khi ẩn");
  if (h.dang === "tinh-huong" && (sau.ket || sau.hoi !== truoc.hoi)) throw new Error("tình huống không trở lại câu đang làm");
  if (h.dang === "thuc-hanh" && sau.the.indexOf(h.tuongTac.the) < 0) throw new Error("mất thẻ sau khi ẩn");
  if (h.dang === "ve-ke" && (!sau.ke || sau.ke !== truoc.ke)) throw new Error("ô kể bị xoá sau khi ẩn");
  if (h.dang === "thu-thach-to" && (!sau.phu || sau.phu !== truoc.phu)) throw new Error("lượt tổ bị mất sau khi ẩn");
  await chay("document.getElementById('nut-lai').click()");
  await chay(nen(ma, thanSai()));
  await chay("document.getElementById('nut-hien').click()");
  const lucSai = await chay("document.getElementById('san-chieu').innerText");
  if (!lucSai.includes("Đáp án đang hiện.")) throw new Error("ca sai không hiện đáp án");
  if (lucSai.includes("Chưa đúng") || lucSai.split("Chưa đúng").join("").includes("Đúng.")) throw new Error("ca sai vẫn báo đúng sai khi đang hiện");
  await chay("document.getElementById('nut-hien').click()");
  const anSai = await chay(nen(ma,
    "return { t: san().innerText, sai: !!san().querySelector('.hop-ket.la-sai'), the: (san().querySelector('.the-mau') || {}).textContent || '' };"
  ));
  if (h.dang === "tinh-huong" && !anSai.sai) throw new Error("ẩn chưa trả ca sai của tình huống");
  else if (h.dang === "thuc-hanh" && anSai.t.indexOf("Hãy đọc lại thẻ rồi chọn lại.") < 0) throw new Error("ẩn chưa trả bước thực hành");
  else if (h.dang === "thu-thach-to" && anSai.t.indexOf("chưa được điểm") < 0) throw new Error("ẩn chưa trả lượt tổ");
  else if (h.dang === "ve-ke" && anSai.t.indexOf("Hãy điền đủ 3 ô.") < 0) throw new Error("ẩn chưa trả chuyện chưa đủ");
  else if (h.dang !== "tinh-huong" && h.dang !== "thuc-hanh" && h.dang !== "thu-thach-to" && h.dang !== "ve-ke" && anSai.t.indexOf("Chưa đúng") < 0) throw new Error("ẩn chưa trả bài sai");
  await chay("document.getElementById('nut-lai').click()");
  const sach = await chay("document.getElementById('san-chieu').innerText");
  if (sach.includes("Chưa đúng") || sach.split("Chưa đúng").join("").includes("Đúng.") || sach.includes("Hãy đọc lại thẻ") || sach.includes("chưa được điểm") || sach.includes("Hãy điền đủ")) {
    throw new Error("làm lại chưa xoá bài");
  }
  if (h.ma === "L4-T05-01") await chay(nen(ma, thanHoan()));
  await chay("document.getElementById('nut-lai').click()");
  await chay(nen(ma, thanChoi()));
}

async function xuatPdfChrome(ctx, h) {
  const { gui, chay } = ctx;
  const thu = join(goc, "bang-chung", "chrome");
  mkdirSync(thu, { recursive: true });
  try {
    for (const laDap of [false, true]) {
      await gui("Emulation.setEmulatedMedia", { media: "print" });
      await chay(ganPhieu(h.ma, laDap));
      await chay("new Promise(function (res) { requestAnimationFrame(function () { res(true); }); })");
      if (!laDap && h.dang === "dien-cho-trong") {
        const rongO = await chay(
          "Array.prototype.map.call(document.querySelectorAll('#vung-in .in-tu'), function (n) { return n.getBoundingClientRect().width; })"
        );
        if (!rongO.length || Math.max.apply(null, rongO) < 220 || Math.min.apply(null, rongO) < 145) {
          throw new Error("ô điền hẹp " + rongO.join(","));
        }
      }
      const van = await chay("document.getElementById('vung-in').innerText");
      (h.phieu.cau || []).forEach((c) => {
        if (!c.mo) return;
        if (laDap) {
          if (!van.includes("Câu mở") || !van.includes(c.cham)) throw new Error("phiếu giáo viên thiếu gợi ý chấm");
        } else if (van.includes(c.cham)) throw new Error("phiếu học sinh lộ gợi ý chấm");
      });
      if (h.dang === "dien-cho-trong" && laDap && !van.includes("Cách chấm")) throw new Error("phiếu đáp án thiếu cách chấm chỗ tương đương");
      const pdf = await gui("Page.printToPDF", {
        printBackground: true,
        preferCSSPageSize: true,
        marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0
      }, 20000);
      const ten = (laDap ? "gv-" : "hs-") + h.ma + ".pdf";
      writeFileSync(join(thu, ten), Buffer.from(pdf.data, "base64"));
      await gui("Emulation.setEmulatedMedia", { media: "screen" });
    }
  } finally {
    try { await gui("Emulation.setEmulatedMedia", { media: "screen" }); } catch (e) {}
  }
}

function docPpm(buf) {
  let i = 0;
  function bo() {
    while (i < buf.length) {
      if (buf[i] === 35) { while (i < buf.length && buf[i] !== 10) i++; i++; continue; }
      if (buf[i] === 32 || buf[i] === 10 || buf[i] === 13 || buf[i] === 9) { i++; continue; }
      break;
    }
  }
  function token() {
    bo();
    let s = "";
    while (i < buf.length && buf[i] > 32) { s += String.fromCharCode(buf[i]); i++; }
    return s;
  }
  if (token() !== "P6") throw new Error("không phải PPM");
  const w = Number(token());
  const h = Number(token());
  if (Number(token()) !== 255) throw new Error("PPM sai độ sâu");
  if (buf[i] === 10 || buf[i] === 13 || buf[i] === 32) i++;
  return { w, h, px: buf.subarray(i) };
}

function coChuThuc(path) {
  const tsv = execFileSync(PDFTEXT, ["-tsv", path, "-"], { encoding: "utf8" });
  const phieu = [];
  let caoNhat = 0;
  tsv.split("\n").slice(1).forEach((line) => {
    const c = line.split("\t");
    if (c.length < 12 || c[11].startsWith("###")) return;
    const cao = Number(c[9]);
    if (!Number.isFinite(cao) || cao <= 0) return;
    if (cao > caoNhat) caoNhat = cao;
    if (c[11] === "Phiếu" || c[11] === "TRƯỜNG") phieu.push(cao);
  });
  if (!phieu.length || caoNhat <= 0) return "không đo được cỡ chữ";
  const than = (phieu.reduce((a, b) => a + b, 0) / phieu.length) / 15.17 * 12;
  const tieu = caoNhat / 20.23 * 16;
  if (than < 11.2 || than > 12.8) return "chữ thường " + than.toFixed(1) + "pt";
  if (tieu < 15 || tieu > 17) return "tiêu đề " + tieu.toFixed(1) + "pt";
  return "";
}

function kiemMotPdf(path, h, laDap) {
  const nhan = path.replace(goc + "/", "");
  if (!existsSync(path)) { loi.push("thiếu PDF " + nhan); return; }
  if (statSync(path).size > 2000000) { loi.push(nhan + " PDF quá nặng"); return; }
  const info = execFileSync(PDFINFO, [path], { encoding: "utf8" });
  const pages = /Pages:\s+(\d+)/.exec(info);
  const size = /Page size:\s+([\d.]+)\s+x\s+([\d.]+)/.exec(info);
  if (!pages || Number(pages[1]) !== 1) loi.push(nhan + " không phải một trang");
  if (!size) loi.push(nhan + " không đọc được khổ giấy");
  else {
    const w = Number(size[1]);
    const cao = Number(size[2]);
    if (w < 590 || w > 610 || cao < 830 || cao > 850) loi.push(nhan + " không phải A4 " + w + "x" + cao);
  }
  const text = execFileSync(PDFTEXT, ["-enc", "UTF-8", path, "-"], { encoding: "utf8" }).replace(/\s+/g, " ");
  const co = coChuThuc(path);
  if (co) loi.push(nhan + " " + co);
  ["HUỲNH NGỌC HUỆ", h.ten, laDap ? "Phiếu đáp án" : "Phiếu học sinh"].forEach((s) => {
    if (!text.includes(s)) loi.push(nhan + " thiếu «" + s + "»");
  });
  if (h.ma === "L4-T05-01") {
    ["đổi thứ tự", "siêu liên kết", "văn bản", "hình ảnh", "âm thanh"].forEach((s) => {
      if (!text.includes(s)) loi.push(nhan + " thiếu «" + s + "»");
    });
    if (laDap && !text.includes("Cách chấm")) loi.push(nhan + " thiếu cách chấm");
  }
  if (h.ma === "L5-T09-01") {
    ["tiết chào cờ", "Chào buổi học"].forEach((s) => {
      if (!text.includes(s)) loi.push(nhan + " thiếu «" + s + "»");
    });
    if (text.includes("không có bản quyền") || text.includes("tiết học")) loi.push(nhan + " còn phạm vi hoặc cách nói cũ");
  }
  (h.phieu.cau || []).forEach((c) => {
    if (!c.mo) return;
    const cham = String(c.cham || "").replace(/\s+/g, " ");
    if (laDap) {
      if (!text.includes("Câu mở") || !text.includes(cham)) loi.push(nhan + " thiếu gợi ý chấm");
    } else if (cham && text.includes(cham)) loi.push(nhan + " lộ gợi ý chấm");
  });
  const thu = mkdtempSync(join(tmpdir(), "ppm-hddh-"));
  try {
    execFileSync(PDFTOPPM, ["-r", "40", "-f", "1", "-l", "1", path, join(thu, "t")]);
    const anh = docPpm(readFileSync(join(thu, "t-1.ppm")));
    const n = anh.w * anh.h;
    let den = 0;
    let mau = 0;
    let le = 0;
    let leMau = 0;
    const bien = 8;
    for (let y = 0; y < anh.h; y++) {
      for (let x = 0; x < anh.w; x++) {
        const p = (y * anh.w + x) * 3;
        const r = anh.px[p];
        const g = anh.px[p + 1];
        const b = anh.px[p + 2];
        const trang = r > 246 && g > 246 && b > 246;
        if (r < 20 && g < 20 && b < 20) den += 1;
        if (!trang) mau += 1;
        if (x < bien || y < bien || x >= anh.w - bien || y >= anh.h - bien) {
          le += 1;
          if (!trang) leMau += 1;
        }
      }
    }
    if (den / n > 0.02) loi.push(nhan + " có vùng đen");
    if (mau / n < 0.004) loi.push(nhan + " gần như trang trống");
    if (le && leMau / le > 0.03) loi.push(nhan + " tràn sát mép");
  } finally {
    rmSync(thu, { recursive: true, force: true });
  }
}

function chayRa(cmd, args, han) {
  return new Promise((res, rej) => {
    const p = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => { err += d; });
    const t = setTimeout(() => { try { p.kill("SIGKILL"); } catch (e) {} rej(new Error("quá giờ " + cmd)); }, han);
    p.on("exit", (code) => {
      clearTimeout(t);
      if (code === 0) res();
      else rej(new Error(cmd + " thoát " + code + " " + err.slice(0, 600)));
    });
  });
}

async function inWebKit() {
  const swift = existsSync("/usr/bin/swift") ? "/usr/bin/swift" : "swift";
  const thu = join(goc, "bang-chung", "webkit");
  mkdirSync(thu, { recursive: true });
  const jobs = [];
  for (const h of hd) {
    for (const la of [false, true]) {
      jobs.push({
        trang: join(goc, "index.html"),
        ma: h.ma,
        la: la ? "true" : "false",
        ra: join(thu, (la ? "gv-" : "hs-") + h.ma + ".pdf")
      });
    }
  }
  const tep = join(tmpdir(), "hddh-webkit-jobs.json");
  writeFileSync(tep, JSON.stringify(jobs));
  await chayRa(swift, [join(goc, "kiem-tra-webkit.swift"), tep], 360000);
  unlinkSync(tep);
}

["may-danh-sach.jpg", "may-chieu.jpg", "may-toi.jpg", "ipad.jpg", "dien-thoai.jpg", "dien-thoai-chieu.jpg"].forEach((ten) => {
  const p = join(goc, "anh-chup", ten);
  if (existsSync(p)) unlinkSync(p);
});
mkdirSync(join(goc, "anh-chup"), { recursive: true });
mkdirSync(join(goc, "bang-chung", "chrome"), { recursive: true });

try {
  await voiChrome(1366, 768, 9341, async (ctx) => {
    for (const h of hd) {
      try { await choiMot(ctx, h, { rong: 1366 }); }
      catch (e) { loi.push(h.ma + " 1366: " + e.message); }
      try { await xuatPdfChrome(ctx, h); }
      catch (e) { loi.push(h.ma + " PDF Chrome: " + e.message); }
    }
  });
} catch (e) {
  loi.push("Chrome 1366: " + e.message);
}
try {
  await voiChrome(390, 844, 9343, async (ctx) => {
    for (const h of hd) {
      try { await choiMot(ctx, h, { rong: 390 }); }
      catch (e) { loi.push(h.ma + " 390: " + e.message); }
    }
  });
} catch (e) {
  loi.push("Chrome 390: " + e.message);
}
try { await inWebKit(); }
catch (e) { loi.push("WebKit: " + e.message); }
for (const may of ["chrome", "webkit"]) {
  for (const h of hd) {
    for (const la of [false, true]) {
      kiemMotPdf(join(goc, "bang-chung", may, (la ? "gv-" : "hs-") + h.ma + ".pdf"), h, la);
    }
  }
}
if (loi.length) {
  inLoi();
  process.exit(1);
}
const demLop = { 3: 0, 4: 0, 5: 0 };
hd.forEach((h) => { demLop[h.lop] += 1; });
console.log("Đạt.");
console.log(hd.length + " hoạt động. Lớp 3: " + demLop[3] + ", lớp 4: " + demLop[4] + ", lớp 5: " + demLop[5] + ".");
console.log("Dạng: " + [...soDang].join(", ") + ".");
console.log("Giai đoạn: " + [...giai].join(", ") + ".");
console.log("Đã chơi " + hd.length + " hoạt động trên Chrome 1366×768 và 390px, gồm ca sai, ca đúng, làm lại và hiện/ẩn đáp án.");
console.log("Đã xuất " + (hd.length * 2) + " PDF trên Chrome và " + (hd.length * 2) + " PDF trên WebKit. Mỗi phiếu một trang A4, nền trắng, chữ 12pt, tiêu đề 16pt.");
