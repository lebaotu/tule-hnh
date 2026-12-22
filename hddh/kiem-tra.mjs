import { readFileSync, readdirSync, statSync, existsSync, writeFileSync, unlinkSync, mkdtempSync, rmSync } from "node:fs";
import { spawn } from "node:child_process";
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

function inLoi() {
  console.log("Chưa đạt: " + loi.length + " lỗi");
  loi.forEach((x) => console.log("- " + x));
}

if (loi.length) {
  inLoi();
  process.exit(1);
}

function ngu(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function chayTrinhDuyet() {
  const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!existsSync(chrome)) {
    loi.push("không thấy Google Chrome để mở trình duyệt thật");
    return;
  }
  ["may-danh-sach.jpg", "may-chieu.jpg", "may-toi.jpg", "ipad.jpg", "dien-thoai.jpg", "dien-thoai-chieu.jpg"].forEach((ten) => {
    const p = join(goc, "anh-chup", ten);
    if (existsSync(p)) unlinkSync(p);
  });
  const cong = 9341;
  const hoSo = mkdtempSync(join(tmpdir(), "chrome-hddh-"));
  const trang = "file://" + join(goc, "index.html");
  const proc = spawn(chrome, [
    "--headless=new",
    "--remote-debugging-port=" + cong,
    "--user-data-dir=" + hoSo,
    "--no-first-run",
    "--disable-gpu",
    "--hide-scrollbars",
    "--window-size=1366,768",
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
      width: 1366, height: 768, deviceScaleFactor: 1, mobile: false
    });
    async function chay(bieu) {
      const r = await gui("Runtime.evaluate", { expression: bieu, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) {
        const ex = r.exceptionDetails.exception;
        throw new Error((ex && ex.description) || r.exceptionDetails.text || "lỗi trang");
      }
      return r.result && r.result.value;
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
        than + "\n})()";
    }
    const tenThu = "(function () {\n" +
      "const ten = {};\n" +
      "(function di(n) { ten[n.id] = n.ten; (n.con || []).forEach(di); })(hd.tuongTac.goc);\n" +
      "return ten;\n" +
      "})";
    for (const h of hd) {
      const ma = h.ma;
      const mo = await chay(
        "new Promise(function (res) {\n" +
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
        "})"
      );
      if (mo !== "ok") { loi.push(ma + " chưa mở được màn chiếu"); continue; }
      await chay("document.fonts.ready.then(function () { return true; })");
      const kich = await chay(nen(ma,
        "const sanEl = san();\n" +
        "const khung = sanEl.querySelector('.khung');\n" +
        "const kr = khung.getBoundingClientRect();\n" +
        "const de = Array.prototype.map.call(sanEl.querySelectorAll('.de-chieu'), function (n) { return parseFloat(getComputedStyle(n).fontSize); });\n" +
        "const chon = Array.prototype.filter.call(sanEl.querySelectorAll('.nut-lua, .chip, .manh, .ten-nhom, .thu-muc, .o-trong, .hang-sap .chu, .the-mau'), function (n) { return n.getClientRects().length; });\n" +
        "const co = Array.prototype.map.call(chon, function (n) { return parseFloat(getComputedStyle(n).fontSize); });\n" +
        "const svg = sanEl.querySelector('svg.tranh');\n" +
        "const nodes = sanEl.querySelectorAll('.nut-lua, .chip, .manh, .hang-sap, .cot-nhom, .thu-muc, .cau-dien, .the-mau, .khung-tranh');\n" +
        "let phai = 0;\n" +
        "Array.prototype.forEach.call(nodes, function (n) { phai = Math.max(phai, n.getBoundingClientRect().right); });\n" +
        "let thap = 99;\n" +
        "Array.prototype.forEach.call(sanEl.querySelectorAll('.nut-lua, .chip, .manh, .ten-nhom'), function (n) { thap = Math.min(thap, n.getBoundingClientRect().height); });\n" +
        "return { kw: kr.width, kh: kr.height, de: de, chon: co, svg: svg ? svg.childElementCount : 0, bo: khung.className, phai: phai, thap: thap, w: innerWidth, h: innerHeight };"
      ));
      if (kich.w !== 1366 || kich.h !== 768) loi.push(ma + " sai cỡ màn " + kich.w + "x" + kich.h);
      if (kich.kw < 1200 || kich.kh < 400) loi.push(ma + " khung chưa đầy màn " + Math.round(kich.kw) + "x" + Math.round(kich.kh));
      if (!kich.de.length || kich.de.some((x) => x < 40)) loi.push(ma + " đề nhỏ hơn 40px: " + kich.de.join(","));
      if (!kich.chon.length || kich.chon.some((x) => x < 28)) loi.push(ma + " chữ lựa chọn nhỏ hơn 28px: " + kich.chon.join(","));
      if (kich.svg < 3) loi.push(ma + " hình SVG chưa có nội dung");
      if (kich.phai < 900) loi.push(ma + " bố cục còn dồn về góc trái");
      if (!/bo-/.test(kich.bo)) loi.push(ma + " thiếu bố cục riêng");
      if (kich.thap < 44 && kich.thap !== 99) loi.push(ma + " ô bấm thấp hơn 44px");
      const anh = await gui("Page.captureScreenshot", { format: "jpeg", quality: 72 });
      writeFileSync(join(goc, "anh-chup", "chieu-" + ma + ".jpg"), Buffer.from(anh.data, "base64"));
      await chay(nen(ma,
        "if (hd.dang === 'chon-dap-an') san().querySelectorAll('.nut-lua')[1].click();\n" +
        "else if (hd.dang === 'phan-loai') { san().querySelector('.ngan-the .chip').click(); san().querySelector('.ten-nhom').click(); }\n" +
        "else if (hd.dang === 'sap-thu-tu') san().querySelectorAll('.hang-sap')[0].querySelectorAll('button')[1].click();\n" +
        "else if (hd.dang === 'ghep-cap') { san().querySelectorAll('.cot-ghep')[0].querySelector('.nut-lua').click(); san().querySelectorAll('.cot-ghep')[1].querySelector('.nut-lua').click(); }\n" +
        "else if (hd.dang === 'tim-loi') clickCo('.manh', 'Lưng thẳng, vai thả.', true);\n" +
        "else if (hd.dang === 'dien-cho-trong') { san().querySelector('.ngan-the .chip').click(); san().querySelector('.o-trong').click(); }\n" +
        "else if (hd.dang === 'doan-hinh') { san().querySelector('.nut-them').click(); san().querySelector('.nut-lua').click(); }\n" +
        "else if (hd.dang === 'so-do-cay') { san().querySelector('.ngan-the .chip').click(); san().querySelector('.thu-muc:not([disabled])').click(); }\n" +
        "else if (hd.dang === 'tinh-huong') { const dung = hd.tuongTac.buoc[0].luaChon.find(function (x) { return x.dung; }); clickCo('.nut-lua', dung.text, false); }\n" +
        "return 'ok';"
      ));
      const truoc = await chay(nen(ma,
        "const el = san();\n" +
        "return {\n" +
        "  chon: Array.prototype.map.call(el.querySelectorAll('.dang-chon'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
        "  trong: Array.prototype.map.call(el.querySelectorAll('.trong-nhom'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
        "  chu: Array.prototype.map.call(el.querySelectorAll('.chu'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
        "  stt: Array.prototype.filter.call(el.querySelectorAll('.stt'), function (n) { return n.textContent.trim(); }).length,\n" +
        "  o: Array.prototype.map.call(el.querySelectorAll('.o-trong'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
        "  them: (el.querySelector('.nut-them') || {}).textContent || '',\n" +
        "  hoi: Array.prototype.map.call(el.querySelectorAll('.de-chieu'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
        "  ket: !!el.querySelector('.hop-ket'),\n" +
        "  the: (el.querySelector('.the-mau') || {}).textContent || ''\n" +
        "};"
      ));
      await chay("document.getElementById('nut-hien').click()");
      const lucHien = await chay("document.getElementById('san-chieu').innerText");
      if (lucHien.includes("Đúng.") || lucHien.includes("Chưa đúng.")) loi.push(ma + " báo đúng sai khi chưa chốt");
      if (!lucHien.includes("Đáp án đang hiện.")) loi.push(ma + " chưa hiện đáp án");
      if (h.dang === "thuc-hanh" && !documentCard(lucHien)) loi.push(ma + " mất thẻ khi hiện đáp án");
      if (h.dang === "tinh-huong" && lucHien.includes("hop-ket")) loi.push(ma + " tình huống nhảy kết thúc khi hiện đáp án");
      await chay("document.getElementById('nut-hien').click()");
      const sau = await chay(nen(ma,
        "const el = san();\n" +
        "return {\n" +
        "  chon: Array.prototype.map.call(el.querySelectorAll('.dang-chon'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
        "  trong: Array.prototype.map.call(el.querySelectorAll('.trong-nhom'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
        "  chu: Array.prototype.map.call(el.querySelectorAll('.chu'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
        "  stt: Array.prototype.filter.call(el.querySelectorAll('.stt'), function (n) { return n.textContent.trim(); }).length,\n" +
        "  o: Array.prototype.map.call(el.querySelectorAll('.o-trong'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
        "  them: (el.querySelector('.nut-them') || {}).textContent || '',\n" +
        "  hoi: Array.prototype.map.call(el.querySelectorAll('.de-chieu'), function (n) { return n.textContent.trim(); }).join('|'),\n" +
        "  ket: !!el.querySelector('.hop-ket'),\n" +
        "  the: (el.querySelector('.the-mau') || {}).textContent || '',\n" +
        "  van: el.innerText\n" +
        "};"
      ));
      if (sau.van.includes("Đúng.") || sau.van.includes("Chưa đúng.")) loi.push(ma + " vẫn báo đúng sai sau khi ẩn");
      if (h.dang === "chon-dap-an" && (!sau.chon || sau.chon !== truoc.chon)) loi.push(ma + " mất lựa chọn sau khi ẩn");
      if (h.dang === "phan-loai" && (!sau.trong || sau.trong !== truoc.trong)) loi.push(ma + " mất thẻ đã xếp sau khi ẩn");
      if (h.dang === "sap-thu-tu" && sau.chu !== truoc.chu) loi.push(ma + " thứ tự bị đổi sau khi ẩn");
      if (h.dang === "ghep-cap" && sau.stt < 1) loi.push(ma + " mất cặp đã ghép sau khi ẩn");
      if (h.dang === "tim-loi" && (sau.chon !== truoc.chon || sau.chon.indexOf("Lưng thẳng") < 0 || sau.chon.indexOf("Mắt nhìn") >= 0)) loi.push(ma + " chỗ bấm bị đổi sau khi ẩn");
      if (h.dang === "dien-cho-trong" && (sau.o !== truoc.o || sau.o.indexOf("......") === sau.o.lastIndexOf("......"))) loi.push(ma + " chỗ điền bị xoá sau khi ẩn");
      if (h.dang === "doan-hinh" && (sau.them !== "Hiện thêm một phần" || !sau.chon || sau.chon !== truoc.chon)) loi.push(ma + " bước đoán hình không được giữ");
      if (h.dang === "so-do-cay" && (!sau.trong || sau.trong !== truoc.trong)) loi.push(ma + " tệp đã cất bị mất sau khi ẩn");
      if (h.dang === "tinh-huong" && (sau.ket || sau.hoi.indexOf("Tranh chưa hiện") < 0)) loi.push(ma + " tình huống không trở lại câu đang làm");
      if (h.dang === "thuc-hanh" && sau.the.indexOf("Chào buổi học") < 0) loi.push(ma + " mất thẻ sau khi ẩn");
      await chay("document.getElementById('nut-lai').click()");
      await chay(nen(ma, thanChoi()));
      for (const laDap of [false, true]) {
        await chay(nen(ma,
          "const v = document.getElementById('vung-in');\n" +
          "while (v.firstChild) v.removeChild(v.firstChild);\n" +
          "v.appendChild(window.HDDH_IN(hd, " + laDap + "));\n" +
          "return 'ok';"
        ));
        const pdf = await gui("Page.printToPDF", {
          printBackground: true,
          preferCSSPageSize: true,
          marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0
        }, 20000);
        const buf = Buffer.from(pdf.data, "base64");
        const soTrang = (buf.toString("latin1").match(/\/Type\s*\/Page(?!s)/g) || []).length;
        if (soTrang !== 1) loi.push(ma + " " + (laDap ? "phiếu đáp án" : "phiếu học sinh") + " có " + soTrang + " trang");
      }
    }
  } catch (e) {
    loi.push("trình duyệt: " + e.message);
  } finally {
    if (ws) { try { ws.close(); } catch (e) {} }
    try { process.kill(-proc.pid, "SIGKILL"); } catch (e) { try { proc.kill("SIGKILL"); } catch (e2) {} }
    rmSync(hoSo, { recursive: true, force: true });
  }
}

function documentCard(text) {
  return String(text).includes("Chào buổi học");
}

function thanChoi() {
  return [
    "if (hd.dang === 'chon-dap-an' || hd.dang === 'doan-hinh') {",
    "  const dung = hd.tuongTac.luaChon.find(function (x) { return x.id === hd.tuongTac.dung; });",
    "  clickCo('.nut-lua', dung.text, false);",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (san().innerText.indexOf('Đúng.') < 0) throw new Error('chưa báo đúng');",
    "} else if (hd.dang === 'phan-loai') {",
    "  hd.tuongTac.the.forEach(function (the) {",
    "    const nhom = hd.tuongTac.nhom.find(function (n) { return n.id === the.nhom; });",
    "    clickCo('.ngan-the .chip', the.text, true);",
    "    clickCo('.ten-nhom', nhom.ten, true);",
    "  });",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (san().innerText.indexOf('Đúng.') < 0) throw new Error('chưa báo đúng');",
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
    "  if (san().innerText.indexOf('Đúng.') < 0) throw new Error('thứ tự chưa đúng');",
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
    "  if (san().innerText.indexOf('Đúng.') < 0) throw new Error('ghép chưa đúng');",
    "} else if (hd.dang === 'tim-loi') {",
    "  hd.tuongTac.manh.forEach(function (m) { if (m.sai) clickCo('.manh', m.text, true); });",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (san().innerText.indexOf('Đúng.') < 0) throw new Error('chưa báo đúng');",
    "} else if (hd.dang === 'dien-cho-trong') {",
    "  hd.tuongTac.cho.forEach(function (c) {",
    "    clickCo('.ngan-the .chip', c.dung, true);",
    "    const o = san().querySelector('.o-trong.trong');",
    "    if (!o) throw new Error('hết chỗ trống');",
    "    o.click();",
    "  });",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (san().innerText.indexOf('Đúng.') < 0) throw new Error('điền chưa đúng');",
    "} else if (hd.dang === 'so-do-cay') {",
    "  const ten = {};",
    "  (function di(n) { ten[n.id] = n.ten; (n.con || []).forEach(di); })(hd.tuongTac.goc);",
    "  hd.tuongTac.tep.forEach(function (tep) {",
    "    clickCo('.ngan-the .chip', tep.ten, true);",
    "    clickCo('.thu-muc', ten[tep.dung], true);",
    "  });",
    "  clickCo('button', 'Chốt đáp án', false);",
    "  if (san().innerText.indexOf('Đúng.') < 0) throw new Error('cây chưa đúng');",
    "} else if (hd.dang === 'tinh-huong') {",
    "  let g = 0;",
    "  while (!san().querySelector('.hop-ket') && g < 6) {",
    "    const hoi = Array.prototype.map.call(san().querySelectorAll('.de-chieu'), function (n) { return n.textContent; });",
    "    const buoc = hd.tuongTac.buoc.find(function (b) { return hoi.some(function (x) { return x.indexOf(b.hoi) >= 0; }); });",
    "    const dung = buoc.luaChon.find(function (x) { return x.dung; });",
    "    clickCo('.nut-lua', dung.text, false);",
    "    g += 1;",
    "  }",
    "  if (!san().querySelector('.hop-ket.la-dung')) throw new Error('chưa tới kết đúng');",
    "} else if (hd.dang === 'thuc-hanh') {",
    "  let g = 0;",
    "  while (!san().querySelector('.hop-ket') && g < 6) {",
    "    if (san().querySelector('.the-mau').textContent.indexOf('Chào buổi học') < 0) throw new Error('mất thẻ giữa bước');",
    "    const buoc = hd.tuongTac.buoc[g];",
    "    const dung = buoc.luaChon.find(function (x) { return x.id === buoc.dung; });",
    "    clickCo('.nut-lua', dung.text, false);",
    "    g += 1;",
    "  }",
    "  if (san().querySelector('.the-mau').textContent.indexOf('Chào buổi học') < 0) throw new Error('mất thẻ lúc xong');",
    "  if (!san().querySelector('.hop-ket')) throw new Error('chưa xong các bước');",
    "}",
    "return 'ok';"
  ].join("\n");
}

await chayTrinhDuyet();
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
console.log("Đã chơi 10 mẫu trên Chrome, mỗi phiếu in một trang.");
