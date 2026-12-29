#!/usr/bin/env node
"use strict";
/* Kiểm thử đơn vị & tích hợp Lõi dữ liệu Mạch Ngọc – Pha 1 bằng dữ liệu giả lập riêng.
   Chạy: node mach-ngoc/tests/data-core.test.js */

const assert = require("assert");
const CORE = require("../assets/data-core.js");
const QR = require("../assets/qr-local.js");

let passed = 0, failed = 0;
const results = [];

function test(id, name, fn) {
  try {
    fn();
    passed++;
    results.push({ id, name, status: "PASS" });
    console.log(`[PASS] ${id}: ${name}`);
  } catch (err) {
    failed++;
    results.push({ id, name, status: "FAIL", error: err.message });
    console.error(`[FAIL] ${id}: ${name}\n       ${err.message}`);
  }
}

/* Tạo gói 003 giả lập 708 học sinh (tên giả lập hoàn toàn, không dùng dữ liệu thật) */
function makeSynthetic003Pack(schoolYear, opts = {}) {
  const students = [];
  let idx = 0;
  CORE.CLASSES.forEach((cls, ci) => {
    const count = 33 + (ci < 708 - 33 * 21 ? 1 : 0);
    const grade = Number(cls.split("/")[0]);
    for (let k = 0; k < count && students.length < 708; k++) {
      idx++;
      const ma = `SIM-${cls.replace("/", "-")}-${String(k + 1).padStart(2, "0")}`;
      const ten = `Học sinh Giả lập ${String(idx).padStart(3, "0")}`;
      const isExempt = idx === 1 || idx === 250 || idx === 700;
      const isEmpty = idx === 2 || idx === 251 || idx === 701;
      const isZero = idx === 3;
      const d10Ckhki = isExempt ? null : isEmpty ? null : isZero ? 0 : (5 + (idx % 6));
      const d10Cn = opts.includeCN
        ? (isExempt ? null : isEmpty ? null : Math.min(10, (d10Ckhki === null ? 7 : d10Ckhki + (idx % 2))))
        : null;
      students.push({
        ma,
        ten,
        lop: cls,
        khoi: grade,
        ky: {
          GHKI: {
            ten: "Giữa học kì I",
            diem10: null,
            diem100: null,
            muc: isExempt ? "MIEN" : "TOT",
            mucTen: isExempt ? "Miễn" : "Tốt",
            mien: isExempt,
            nguon: null
          },
          CKHKI: {
            ten: "Cuối học kì I",
            diem10: d10Ckhki,
            diem100: d10Ckhki === null ? null : d10Ckhki * 10,
            muc: isExempt ? "MIEN" : isEmpty ? null : d10Ckhki >= 9 ? "HTT" : d10Ckhki >= 5 ? "HT" : "CHT",
            mucTen: isExempt ? "Miễn" : isEmpty ? null : d10Ckhki >= 9 ? "Hoàn thành tốt" : d10Ckhki >= 5 ? "Hoàn thành" : "Chưa hoàn thành",
            mien: isExempt,
            nguon: "002"
          },
          GHKII: {
            ten: "Giữa học kì II",
            diem10: null,
            diem100: null,
            muc: isExempt ? "MIEN" : null,
            mucTen: isExempt ? "Miễn" : null,
            mien: isExempt,
            nguon: null
          },
          CN: {
            ten: "Cuối năm",
            diem10: d10Cn,
            diem100: d10Cn === null ? null : d10Cn * 10,
            muc: isExempt ? "MIEN" : d10Cn === null ? null : d10Cn >= 9 ? "HXS" : "HT",
            mucTen: isExempt ? "Miễn" : d10Cn === null ? null : d10Cn >= 9 ? "Hoàn thành xuất sắc" : "Hoàn thành",
            mien: isExempt,
            nguon: d10Cn !== null ? "002" : null
          }
        }
      });
    }
  });
  if (opts.withDuplicate) {
    students.push(JSON.parse(JSON.stringify(students[0])));
  }
  if (opts.withBadClass) {
    students.push({ ma: "SIM-BAD-CLS", ten: "HS Sai Lớp", lop: "6/1", khoi: 6, ky: {} });
  }
  if (opts.withOutOfScale) {
    students.push({
      ma: "SIM-BAD-SCALE",
      ten: "HS Quá Thang",
      lop: "3/1",
      khoi: 3,
      ky: { CKHKI: { ten: "Cuối học kì I", diem10: 12, diem100: 120, muc: "HTT", mien: false } }
    });
  }
  return {
    schema: "tule-bo-nao",
    schemaVersion: 1,
    source: { productCode: "003", productName: "Sổ đánh giá Tin học", productVersion: "1.3.3" },
    datasetType: "student-scores",
    generatedAt: "2026-12-23T08:00:00.000Z",
    school: "Trường Tiểu học Huỳnh Ngọc Huệ",
    schoolYear,
    payload: {
      totals: { students: students.length, classes: 21 },
      note: "Dữ liệu giả lập kiểm thử Pha 1.",
      periods: CORE.DEFAULT_PERIODS,
      students
    }
  };
}

function makeSynthetic002Pack(schoolYear = "2026-2027") {
  return {
    schema: "tule-bo-nao",
    schemaVersion: 1,
    source: { productCode: "002", productName: "Ngân hàng câu hỏi & Trộn đề Tin học 3–5", productVersion: "1.7.1" },
    datasetType: "question-bank-summary",
    generatedAt: "2026-12-23T07:30:00.000Z",
    school: { name: "Trường Tiểu học Huỳnh Ngọc Huệ" },
    schoolYear,
    payload: {
      totals: { questions: 320, approved: 260, pending: 45, needFix: 15, exams: 12 },
      levels: { "Mức 1": 160, "Mức 2": 96, "Mức 3": 64 },
      topics: { "Máy tính & thiết bị": 90, "Tệp & thư mục": 80, "Internet an toàn": 75, "Tư duy lập trình": 75 },
      byGrade: [
        { grade: 3, total: 100, approved: 85, pending: 10, needFix: 5, levels: {}, lessons: {}, topics: {} },
        { grade: 4, total: 110, approved: 90, pending: 15, needFix: 5, levels: {}, lessons: {}, topics: {} },
        { grade: 5, total: 110, approved: 85, pending: 20, needFix: 5, levels: {}, lessons: {}, topics: {} }
      ],
      exams: [
        { code: "DE-K3-01", type: "Kiểm tra cuối kỳ", period: "Cuối HKI", grade: 3, className: "3/1", questionCount: 15, createdAt: "2026-12-20T09:00:00.000Z" },
        { code: "DE-K5-02", type: "Kiểm tra cuối kỳ", period: "Cuối HKI", grade: 5, className: "5/1", questionCount: 20, createdAt: "2026-12-21T10:00:00.000Z" }
      ]
    }
  };
}

test("T01", "Nhập 003 giả lập 708 HS, giữ nguyên trống, Miễn và điểm 0", () => {
  const store = CORE.createEmptyStore();
  const pack = makeSynthetic003Pack("2026-2027");
  const prep = CORE.prepareImport(JSON.stringify(pack), "goi-003-2026.json", store);
  assert.strictEqual(prep.ok, true);
  assert.strictEqual(prep.kind, "003");
  assert.strictEqual(prep.stats.validRows, 708);
  assert.strictEqual(prep.stats.errorRows, 0);
  assert.strictEqual(prep.stats.duplicateRows, 0);

  const { store: s1 } = CORE.commitImport(store, prep);
  const y = s1.source003.years["2026-2027"];
  assert.strictEqual(Object.keys(y.students).length, 708);
  // HS 1: Miễn -> không đổi thành 0
  assert.strictEqual(y.students["SIM-3-1-01"].ky.CKHKI.mien, true);
  assert.strictEqual(y.students["SIM-3-1-01"].ky.CKHKI.diem10, null);
  assert.strictEqual(y.students["SIM-3-1-01"].ky.CKHKI.diem100, null);
  // HS 2: Trống -> null, không đổi thành 0
  assert.strictEqual(y.students["SIM-3-1-02"].ky.CKHKI.mien, false);
  assert.strictEqual(y.students["SIM-3-1-02"].ky.CKHKI.diem10, null);
  assert.strictEqual(y.students["SIM-3-1-02"].ky.CKHKI.diem100, null);
  // HS 3: Điểm 0 thật -> vẫn giữ là 0
  assert.strictEqual(y.students["SIM-3-1-03"].ky.CKHKI.diem10, 0);
  assert.strictEqual(y.students["SIM-3-1-03"].ky.CKHKI.diem100, 0);
  // Tuyệt đối không tự tạo điểm 8 chủ đề
  assert.strictEqual(s1.students.length, 0);
});

test("T02", "Phát hiện trùng mã, sai lớp, quá thang điểm trong gói 003", () => {
  const store = CORE.createEmptyStore();
  const pack = makeSynthetic003Pack("2026-2027", { withDuplicate: true, withBadClass: true, withOutOfScale: true });
  const prep = CORE.prepareImport(JSON.stringify(pack), "goi-003-loi.json", store);
  assert.strictEqual(prep.ok, true);
  assert.strictEqual(prep.stats.validRows, 708);
  assert.strictEqual(prep.stats.duplicateRows, 1);
  assert.strictEqual(prep.stats.errorRows, 2);
  assert.ok(prep.errors.some(e => e.field === "lớp" && e.ma === "SIM-BAD-CLS"));
  assert.ok(prep.errors.some(e => e.ma === "SIM-BAD-SCALE"));
});

test("T03", "Chuẩn hóa CSV 8 chủ đề: giữ điểm trống, Miễn, phát hiện mã trùng/sai lớp/quá thang", () => {
  const csv = [
    "ma,ten,lop,nam_hoc," + CORE.TOPICS.join(","),
    "SIM01,Nguyễn Giả Lập 1,3/1,2026-2027,80,,Miễn,70,0,85,90,75",
    "SIM02,Trần Giả Lập 2,3/1,2026-2027,Miễn,Miễn,Miễn,Miễn,Miễn,Miễn,Miễn,Miễn",
    "SIM01,Trùng Mã,3/1,2026-2027,60,60,60,60,60,60,60,60",
    "SIM03,Sai Lớp,6/9,2026-2027,70,70,70,70,70,70,70,70",
    "SIM04,Quá Thang,4/1,2026-2027,120,70,70,70,70,70,70,70"
  ].join("\n");
  const prep = CORE.prepareImport(csv, "diem-8cd.csv", CORE.createEmptyStore());
  assert.strictEqual(prep.ok, true);
  assert.strictEqual(prep.stats.validRows, 2);
  assert.strictEqual(prep.stats.duplicateRows, 1);
  assert.strictEqual(prep.stats.errorRows, 2);
  assert.strictEqual(prep.stats.emptyCells, 1);
  assert.strictEqual(prep.stats.exemptCells, 9);

  const { store } = CORE.commitImport(CORE.createEmptyStore(), prep);
  assert.strictEqual(store.students[0].diem[1], null);
  assert.strictEqual(store.students[0].diem[2], "MIEN");
  assert.strictEqual(store.students[0].diem[4], 0);
  const a = CORE.analyzeStore(store, { nguongYeu: 60, nguongKha: 75 });
  assert.strictEqual(a.exempt.length, 1);
  assert.strictEqual(a.need.length, 0); // HS Miễn không bị xếp Cần hỗ trợ
  assert.strictEqual(a.topicAvg[1], null); // chủ đề 2 chỉ có trống + Miễn -> null (không phải 0)
});

test("T04", "Từ chối gói sai phiên bản (v2), nguồn chưa mở Pha 1 và tệp rỗng", () => {
  const pVer = CORE.prepareImport(JSON.stringify({ schema: "tule-bo-nao", schemaVersion: 2, source: { productCode: "002" }, datasetType: "question-bank-summary", payload: {} }), "v2.json", CORE.createEmptyStore());
  assert.strictEqual(pVer.ok, false);
  assert.ok(pVer.fatalError.includes("v2"));

  const pUnsup = CORE.prepareImport(JSON.stringify({ schema: "tule-bo-nao", schemaVersion: 1, source: { productCode: "007", productName: "Truyện" }, datasetType: "story-progress", payload: {} }), "007.json", CORE.createEmptyStore());
  assert.strictEqual(pUnsup.ok, false);
  assert.ok(pUnsup.fatalError.includes("007"));

  const pEmpty = CORE.prepareImport("   ", "empty.csv", CORE.createEmptyStore());
  assert.strictEqual(pEmpty.ok, false);
});

test("T05", "Kết nối nguồn 002 (đã duyệt/chờ duyệt/cần sửa/khối/chủ đề/bộ đề) không ghi đè 003", () => {
  let store = CORE.createEmptyStore();
  const p003 = CORE.prepareImport(JSON.stringify(makeSynthetic003Pack("2026-2027")), "003.json", store);
  store = CORE.commitImport(store, p003).store;

  const p002 = CORE.prepareImport(JSON.stringify(makeSynthetic002Pack("2026-2027")), "002.json", store);
  assert.strictEqual(p002.ok, true);
  assert.strictEqual(p002.kind, "002");
  store = CORE.commitImport(store, p002).store;

  const a = CORE.analyzeStore(store, { nguongYeu: 60, nguongKha: 75 });
  assert.strictEqual(a.has002, true);
  assert.strictEqual(a.has003, true);
  assert.strictEqual(a.qbank.totals.approved, 260);
  assert.strictEqual(a.qbank.totals.pending, 45);
  assert.strictEqual(a.qbank.totals.needFix, 15);
  assert.strictEqual(a.qbank.totals.exams, 12);
  assert.strictEqual(a.qbank.byGrade.length, 3);
  assert.strictEqual(a.periodic.totalStudents, 708); // 003 còn nguyên
  assert.strictEqual(a.hasAnyTopics8, false); // Không chế điểm 8 chủ đề
});

test("T06", "Nhiều năm học 003 (2025-2026 & 2026-2027) + lịch sử học sinh có xác nhận liên năm + lọc năm/lớp", () => {
  let store = CORE.createEmptyStore();
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(makeSynthetic003Pack("2025-2026", { includeCN: true })), "003-2025.json", store)).store;
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(makeSynthetic003Pack("2026-2027", { includeCN: false })), "003-2026.json", store)).store;

  const aAll = CORE.analyzeStore(store, {}, { schoolYear: "2025-2026", lop: "3/1" });
  assert.deepStrictEqual(aAll.years003, ["2025-2026", "2026-2027"]);
  assert.strictEqual(aAll.periodic.schoolYear, "2025-2026");
  assert.strictEqual(aAll.periodic.totalStudents, 34);
  assert.strictEqual(aAll.hasTimeSeries, true); // Có >=2 kỳ có điểm thật trong cùng năm 2025-2026

  // Trước khi thầy xác nhận ghép liên năm: KHÔNG tự nối 2 năm chỉ bằng mã
  const before = CORE.getStudentProfileHistory(store, "2026-2027|3/1|SIM-3-1-04");
  assert.strictEqual(before.isMultiYearLinked, false);
  assert.ok(before.rows.every(h => h.schoolYear === "2026-2027"));
  assert.ok(before.candidates.some(c => c.profileKey === "2025-2026|3/1|SIM-3-1-04"));

  // Sau khi thầy xác nhận ghép liên năm -> nối đầy đủ lịch sử 2 năm
  const lnk = CORE.confirmStudentLink(store, "2025-2026|3/1|SIM-3-1-04", "2026-2027|3/1|SIM-3-1-04");
  assert.strictEqual(lnk.ok, true);
  store = lnk.store;
  const hist = CORE.getStudentHistory(store, "2026-2027|3/1|SIM-3-1-04");
  assert.ok(hist.some(h => h.schoolYear === "2025-2026" && h.periodId === "CKHKI"));
  assert.ok(hist.some(h => h.schoolYear === "2025-2026" && h.periodId === "CN"));
  assert.ok(hist.some(h => h.schoolYear === "2026-2027" && h.periodId === "CKHKI"));
});

test("T07", "Nhập lặp cùng gói không nhân đôi và không ghi đè nguồn khác", () => {
  let store = CORE.createEmptyStore();
  const pack002 = JSON.stringify(makeSynthetic002Pack("2026-2027"));
  const pack003 = JSON.stringify(makeSynthetic003Pack("2026-2027"));
  store = CORE.commitImport(store, CORE.prepareImport(pack002, "002.json", store)).store;
  store = CORE.commitImport(store, CORE.prepareImport(pack003, "003.json", store)).store;

  const rep003 = CORE.prepareImport(pack003, "003-repeat.json", store);
  assert.strictEqual(rep003.isReimport, true);
  store = CORE.commitImport(store, rep003).store;
  assert.strictEqual(Object.keys(store.source003.years["2026-2027"].students).length, 708);
  assert.strictEqual(store.source002.latest.totals.questions, 320);

  const rep002 = CORE.prepareImport(pack002, "002-repeat.json", store);
  assert.strictEqual(rep002.isReimport, true);
  store = CORE.commitImport(store, rep002).store;
  assert.strictEqual(store.source002.latest.totals.exams, 12);
  assert.strictEqual(Object.keys(store.source003.years["2026-2027"].students).length, 708);
});

test("T08", "Phát hiện xung đột đổi lớp/tên cùng mã học sinh trong cùng năm học", () => {
  let store = CORE.createEmptyStore();
  const p1 = makeSynthetic003Pack("2026-2027");
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(p1), "003-v1.json", store)).store;

  const p2 = makeSynthetic003Pack("2026-2027");
  p2.payload.students[0].lop = "3/2"; // đổi lớp
  p2.payload.students[0].ten = "Học sinh Đổi Tên";
  const prep = CORE.prepareImport(JSON.stringify(p2), "003-v2.json", store);
  assert.strictEqual(prep.ok, true);
  assert.ok(prep.conflicts.some(c => c.ma === "SIM-3-1-01" && c.field === "lớp"));
  assert.ok(prep.conflicts.some(c => c.ma === "SIM-3-1-01" && c.field === "họ tên"));
});

test("T09", "Sao lưu, hoàn tác (undo), khôi phục bản sao lưu JSON và trạng thái rỗng", () => {
  let store = CORE.createSampleStore();
  let backups = [];
  // Xóa mẫu
  const clr = CORE.clearSampleOnly(store);
  backups = CORE.pushBackup(backups, clr.backupSnapshot);
  store = clr.store;
  const aEmpty = CORE.analyzeStore(store, {});
  assert.strictEqual(aEmpty.hasAnyData, false);
  assert.strictEqual(aEmpty.overall, null);

  // Nhập 002 rồi hoàn tác
  const p002 = CORE.prepareImport(JSON.stringify(makeSynthetic002Pack()), "002.json", store);
  const c002 = CORE.commitImport(store, p002);
  backups = CORE.pushBackup(backups, c002.backupSnapshot);
  store = c002.store;
  assert.strictEqual(store.source002.latest.totals.questions, 320);

  // Xuất sao lưu JSON
  const bkJson = JSON.stringify(CORE.createBackupExport(store));

  // Hoàn tác lần nhập 002 -> về trạng thái rỗng
  const u1 = CORE.undoBackup(backups);
  store = u1.restoredStore;
  backups = u1.remainingBackups;
  assert.strictEqual(store.source002.latest, null);

  // Khôi phục lại từ tệp sao lưu JSON
  const prepBk = CORE.prepareImport(bkJson, "mach-ngoc-sao-luu.json", store);
  assert.strictEqual(prepBk.kind, "backup");
  store = CORE.commitImport(store, prepBk).store;
  assert.strictEqual(store.source002.latest.totals.questions, 320);
});

test("T10", "Phân biệt mô phỏng vs chuỗi thời gian thật & di chuyển dữ liệu cũ không mất dữ liệu", () => {
  // Chỉ 1 kỳ có điểm -> hasTimeSeries === false
  let store = CORE.createEmptyStore();
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(makeSynthetic003Pack("2026-2027", { includeCN: false })), "003-1ky.json", store)).store;
  const a1 = CORE.analyzeStore(store, {});
  assert.strictEqual(a1.hasTimeSeries, false);

  // Di chuyển từ dữ liệu cũ bn008-data + bn008-sources không làm mất dữ liệu
  const legacyData = { nguon: "that", students: [{ ma: "OLD1", ten: "HS Cũ", lop: "4/1", diem: [70, 75, 80, 72, 68, 74, 70, 76] }] };
  const legacySources = { "002": makeSynthetic002Pack("2026-2027") };
  const mig = CORE.migrateLegacyData(legacyData, legacySources);
  assert.strictEqual(mig.students.length, 1);
  assert.strictEqual(mig.students[0].ma, "OLD1");
  assert.strictEqual(mig.source002.latest.totals.questions, 320);
});

test("T11", "Tạo mã QR cục bộ (ngoại tuyến) trả về SVG hợp lệ không gọi dịch vụ ngoài", () => {
  const payload = "https://example.local/mach-ngoc/cai-dat/#sync=dGVzdC1zZWNyZXQ=";
  const svg = QR.createSvg(payload, { cellSize: 4, margin: 4 });
  assert.ok(svg.startsWith("<svg") && svg.includes("</svg>") && svg.includes("<path"));
  assert.ok(!svg.includes("quickchart") && !svg.includes("qrserver") && !svg.includes("<img"));
});

test("T12", "Nhập CSV định kỳ nhiều năm học (giữ trống/Miễn, bắt mã trùng/sai lớp, không tạo điểm 8 chủ đề)", () => {
  const csv = [
    "ma,ten,lop,nam_hoc,ky,diem10,muc,mien,nguon",
    "SIM-P1,HS Định Kỳ 1,3/1,2025-2026,CKHKI,8.5,HTT,false,002",
    "SIM-P1,HS Định Kỳ 1,3/1,2026-2027,CKHKI,9,HTT,false,002",
    "SIM-P2,HS Trống,3/1,2026-2027,CKHKI,,HT,false,002",
    "SIM-P3,HS Miễn,3/1,2026-2027,CKHKI,,MIEN,true,",
    "SIM-P1,HS Trùng,3/1,2026-2027,CKHKI,7,HT,false,002",
    "SIM-P4,HS Sai Lớp,7/1,2026-2027,CKHKI,8,HT,false,002"
  ].join("\n");
  const prep = CORE.prepareImport(csv, "dinh-ky-multi.csv", CORE.createEmptyStore());
  assert.strictEqual(prep.ok, true);
  assert.strictEqual(prep.kind, "003");
  assert.strictEqual(prep.stats.duplicateRows, 1);
  assert.strictEqual(prep.stats.errorRows, 1);
  const { store } = CORE.commitImport(CORE.createEmptyStore(), prep);
  assert.deepStrictEqual(Object.keys(store.source003.years).sort(), ["2025-2026", "2026-2027"]);
  assert.strictEqual(store.source003.years["2026-2027"].students["SIM-P2"].ky.CKHKI.diem10, null);
  assert.strictEqual(store.source003.years["2026-2027"].students["SIM-P3"].ky.CKHKI.mien, true);
  assert.strictEqual(store.source003.years["2026-2027"].students["SIM-P3"].ky.CKHKI.diem10, null);
  assert.strictEqual(store.students.length, 0);
});

/* ================= BỘ TEST HỒI QUY CHO 5 LỖI NGHIỆM THU CỦA D ================= */

function makeMini003Pack(schoolYear, students) {
  return {
    schema: "tule-bo-nao",
    schemaVersion: 1,
    source: { productCode: "003", productName: "Sổ đánh giá Tin học", productVersion: "1.3.3" },
    datasetType: "student-scores",
    generatedAt: "2026-12-23T09:00:00.000Z",
    school: "Trường Tiểu học Huỳnh Ngọc Huệ",
    schoolYear,
    payload: { periods: CORE.DEFAULT_PERIODS, students }
  };
}

test("T13", "[Review #1] Nhập bổ sung 003 (A=8,B=9 -> A=7,B=11 lỗi) giữ B=9, giữ kỳ cũ, chỉ thay toàn bộ khi xác nhận riêng", () => {
  let store = CORE.createEmptyStore();
  // Lần 1: A=8, B=9 ở CKHKI
  const p1 = makeMini003Pack("2026-2027", [
    { ma: "hs-3-1-1", ten: "HS A Giả lập", lop: "3/1", khoi: 3, ky: { CKHKI: { diem10: 8, muc: "HT", mien: false } } },
    { ma: "hs-3-1-2", ten: "HS B Giả lập", lop: "3/1", khoi: 3, ky: { CKHKI: { diem10: 9, muc: "HTT", mien: false } } }
  ]);
  const c1 = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(p1), "lan1.json", store));
  store = c1.store;
  assert.strictEqual(c1.commitStats.added, 2);

  // Lần 2: A=7 hợp lệ, B=11 sai thang -> B phải được GIỮ NGUYÊN (=9), KHÔNG bị xóa!
  const p2 = makeMini003Pack("2026-2027", [
    { ma: "hs-3-1-1", ten: "HS A Giả lập", lop: "3/1", khoi: 3, ky: { CKHKI: { diem10: 7, muc: "HT", mien: false } } },
    { ma: "hs-3-1-2", ten: "HS B Giả lập", lop: "3/1", khoi: 3, ky: { CKHKI: { diem10: 11, muc: "HTT", mien: false } } }
  ]);
  const prep2 = CORE.prepareImport(JSON.stringify(p2), "lan2-loi-B.json", store);
  assert.strictEqual(prep2.ok, true);
  assert.strictEqual(prep2.stats.validRows, 1);
  assert.strictEqual(prep2.stats.errorRows, 1);
  assert.strictEqual(prep2.stats.updatedRecords, 1);
  assert.strictEqual(prep2.stats.preservedExistingRecords, 1);
  assert.strictEqual(prep2.stats.wouldDropRecords, 1);

  const c2 = CORE.commitImport(store, prep2); // mặc định merge
  store = c2.store;
  assert.strictEqual(c2.commitStats.updated, 1);
  assert.strictEqual(c2.commitStats.preserved, 1);
  assert.strictEqual(c2.commitStats.skippedErrors, 1);
  assert.strictEqual(c2.commitStats.dropped, 0);
  const st2 = store.source003.years["2026-2027"].students;
  assert.strictEqual(Object.keys(st2).length, 2);
  assert.strictEqual(st2["hs-3-1-1"].ky.CKHKI.diem10, 7);
  assert.strictEqual(st2["hs-3-1-2"].ky.CKHKI.diem10, 9); // B được bảo toàn!

  // Lần 3: Nhập bổ sung kỳ mới CN cho A (không gửi CKHKI) -> KHÔNG xóa CKHKI đã lưu!
  const p3 = makeMini003Pack("2026-2027", [
    { ma: "hs-3-1-1", ten: "HS A Giả lập", lop: "3/1", khoi: 3, ky: { CN: { diem10: 9.5, muc: "HXS", mien: false } } }
  ]);
  const c3 = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(p3), "lan3-bo-sung-CN.json", store));
  store = c3.store;
  assert.strictEqual(store.source003.years["2026-2027"].students["hs-3-1-1"].ky.CKHKI.diem10, 7);
  assert.strictEqual(store.source003.years["2026-2027"].students["hs-3-1-1"].ky.CN.diem10, 9.5);
  assert.strictEqual(store.source003.years["2026-2027"].students["hs-3-1-2"].ky.CKHKI.diem10, 9);

  // Chế độ thay toàn bộ (replace) KHÔNG có confirmReplace -> PHẢI từ chối
  const prepReplace = CORE.prepareImport(JSON.stringify(p3), "thay-toan-bo.json", store);
  assert.throws(() => CORE.commitImport(store, prepReplace, { importMode: "replace" }), /xác nhận riêng/);

  // Chế độ thay toàn bộ CÓ confirmReplace: true -> cho phép, có sao lưu và thống kê hồ sơ bị loại
  const cRep = CORE.commitImport(store, prepReplace, { importMode: "replace", confirmReplace: true });
  assert.ok(cRep.backupSnapshot && cRep.backupSnapshot.store.source003.years["2026-2027"].students["hs-3-1-2"]);
  assert.strictEqual(cRep.commitStats.dropped, 1);
  assert.strictEqual(Object.keys(cRep.store.source003.years["2026-2027"].students).length, 1);
});

test("T14", "[Review #2] Cùng mã hs-3-1-1 ở 2 năm nhưng 2 tên khác (điểm 4 và 9) -> tách riêng, tuyệt đối không ghép", () => {
  let store = CORE.createEmptyStore();
  const y1 = makeMini003Pack("2025-2026", [
    { ma: "hs-3-1-1", ten: "Nguyễn Minh Một (Giả lập)", lop: "3/1", khoi: 3, ky: { CKHKI: { diem10: 4, muc: "CHT", mien: false } } }
  ]);
  const y2 = makeMini003Pack("2026-2027", [
    { ma: "hs-3-1-1", ten: "Trần Bảo Hai (Giả lập)", lop: "3/1", khoi: 3, ky: { CKHKI: { diem10: 9, muc: "HTT", mien: false } } }
  ]);
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(y1), "2025.json", store)).store;
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(y2), "2026.json", store)).store;

  const h2025 = CORE.getStudentProfileHistory(store, "2025-2026|3/1|hs-3-1-1");
  const h2026 = CORE.getStudentProfileHistory(store, "2026-2027|3/1|hs-3-1-1");
  assert.strictEqual(h2025.rows.length, 1);
  assert.strictEqual(h2025.rows[0].diem10, 4);
  assert.strictEqual(h2025.isMultiYearLinked, false);
  assert.strictEqual(h2025.mismatchedSameId.length, 1);

  assert.strictEqual(h2026.rows.length, 1);
  assert.strictEqual(h2026.rows[0].diem10, 9);
  assert.strictEqual(h2026.isMultiYearLinked, false);
  assert.strictEqual(h2026.mismatchedSameId.length, 1);

  // Thử ghép 2 tên khác nhau mà không allowDifferentName -> phải bị chặn
  const badLink = CORE.confirmStudentLink(store, "2025-2026|3/1|hs-3-1-1", "2026-2027|3/1|hs-3-1-1");
  assert.strictEqual(badLink.ok, false);
  assert.strictEqual(badLink.requiresNameOverride, true);
});

test("T15", "[Review #2] Ghép liên năm bằng ID ổn định (personId) hoặc thầy xác nhận (khác mã lớp giữa 2 năm) + hủy ghép", () => {
  let store = CORE.createEmptyStore();
  const y1 = makeMini003Pack("2025-2026", [
    { ma: "hs-3-1-5", ten: "Lê Quốc Anh (Giả lập)", lop: "3/1", khoi: 3, ky: { CKHKI: { diem10: 7, muc: "HT", mien: false } } },
    { ma: "hs-3-2-1", ten: "Phạm Thu Cúc (Giả lập)", lop: "3/2", khoi: 3, personId: "PID-001", ky: { CKHKI: { diem10: 8, muc: "HT", mien: false } } },
    { ma: "hs-3-2-2", ten: "Đỗ Gia Huy (Giả lập)", lop: "3/2", khoi: 3, personId: "PID-CONFLICT", ky: { CKHKI: { diem10: 6, muc: "HT", mien: false } } }
  ]);
  const y2 = makeMini003Pack("2026-2027", [
    { ma: "hs-4-1-12", ten: "Lê Quốc Anh (Giả lập)", lop: "4/1", khoi: 4, ky: { CKHKI: { diem10: 9, muc: "HTT", mien: false } } },
    { ma: "hs-4-2-08", ten: "Phạm Thu Cúc (Giả lập)", lop: "4/2", khoi: 4, personId: "PID-001", ky: { CKHKI: { diem10: 9.5, muc: "HXS", mien: false } } },
    { ma: "hs-4-2-09", ten: "Võ Ngọc Mai (Giả lập)", lop: "4/2", khoi: 4, personId: "PID-CONFLICT", ky: { CKHKI: { diem10: 10, muc: "HTT", mien: false } } }
  ]);
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(y1), "y1.json", store)).store;
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(y2), "y2.json", store)).store;

  // 1. Cùng tên nhưng chưa có personId và chưa xác nhận -> KHÔNG tự ghép, hiện trong candidates
  const unlinked = CORE.getStudentProfileHistory(store, "2026-2027|4/1|hs-4-1-12");
  assert.strictEqual(unlinked.isMultiYearLinked, false);
  assert.strictEqual(unlinked.rows.length, 1);
  assert.strictEqual(unlinked.candidates.length, 1);
  assert.strictEqual(unlinked.candidates[0].profileKey, "2025-2026|3/1|hs-3-1-5");

  // Thầy xác nhận ghép -> nối 2 năm, sau đó hủy ghép -> tách lại
  const linkedRes = CORE.confirmStudentLink(store, "2025-2026|3/1|hs-3-1-5", "2026-2027|4/1|hs-4-1-12");
  assert.strictEqual(linkedRes.ok, true);
  store = linkedRes.store;
  const linkedHist = CORE.getStudentProfileHistory(store, "2026-2027|4/1|hs-4-1-12");
  assert.strictEqual(linkedHist.isMultiYearLinked, true);
  assert.strictEqual(linkedHist.rows.length, 2);

  const unlinkedRes = CORE.unlinkStudentProfile(store, "2026-2027|4/1|hs-4-1-12");
  store = unlinkedRes.store;
  assert.strictEqual(CORE.getStudentProfileHistory(store, "2026-2027|4/1|hs-4-1-12").rows.length, 1);

  // 2. Có personId ổn định + khớp họ tên -> nối tự động
  const pidOk = CORE.getStudentProfileHistory(store, "2026-2027|4/2|hs-4-2-08");
  assert.strictEqual(pidOk.isMultiYearLinked, true);
  assert.strictEqual(pidOk.rows.length, 2);

  // 3. Trùng personId nhưng khác họ tên -> KHÔNG nối, báo lỗi mismatchedSameId
  const pidBad = CORE.getStudentProfileHistory(store, "2026-2027|4/2|hs-4-2-09");
  assert.strictEqual(pidBad.isMultiYearLinked, false);
  assert.strictEqual(pidBad.rows.length, 1);
  assert.strictEqual(pidBad.mismatchedSameId.length, 1);
});

test("T16", "[Review #3] Bộ lọc năm nghiêm ngặt: không có nguồn 002/003/8 chủ đề đúng năm -> không fallback sang năm khác", () => {
  let store = CORE.createSampleStore(); // 8 chủ đề mẫu ở 2026-2027
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(makeSynthetic002Pack("2026-2027")), "002-2026.json", store)).store;
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(makeSynthetic003Pack("2025-2026")), "003-2025.json", store)).store;

  // Chọn 2025-2026: chỉ có 003, KHÔNG có 002 và KHÔNG có 8 chủ đề -> tuyệt đối không fallback 2026-2027!
  const a2025 = CORE.analyzeStore(store, {}, { schoolYear: "2025-2026" });
  assert.strictEqual(a2025.has003, true);
  assert.strictEqual(a2025.has002, false);
  assert.strictEqual(a2025.qbank, null);
  assert.strictEqual(a2025.missing002ForYear, true);
  assert.strictEqual(a2025.hasAnyTopics8, false);
  assert.strictEqual(a2025.st.length, 0);
  assert.strictEqual(a2025.missingTopics8ForYear, true);

  // Chọn 2026-2027: có 002 & mẫu 8 chủ đề, KHÔNG có 003 -> tuyệt đối không fallback 003 năm 2025-2026!
  const a2026 = CORE.analyzeStore(store, {}, { schoolYear: "2026-2027" });
  assert.strictEqual(a2026.has002, true);
  assert.strictEqual(a2026.has003, false);
  assert.strictEqual(a2026.periodic, null);
  assert.strictEqual(a2026.missing003ForYear, true);
  assert.strictEqual(a2026.hasAnyTopics8, true);

  // Chọn 2024-2025 (năm không có gì): mọi nguồn đều false
  const a2024 = CORE.analyzeStore(store, {}, { schoolYear: "2024-2025" });
  assert.strictEqual(a2024.hasAnyDataForYear, false);
  assert.strictEqual(a2024.has002, false);
  assert.strictEqual(a2024.has003, false);
  assert.strictEqual(a2024.hasAnyTopics8, false);
});

test("T17", "[Review #3] Khôi phục mẫu không ghi đè dữ liệu thật khi chưa xác nhận", () => {
  let store = CORE.createEmptyStore();
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(makeSynthetic003Pack("2026-2027")), "003.json", store)).store;

  const blocked = CORE.restoreSampleData(store);
  assert.strictEqual(blocked.ok, false);
  assert.strictEqual(blocked.requiresConfirmation, true);
  assert.strictEqual(store.students.length, 0);

  const allowed = CORE.restoreSampleData(store, { confirmed: true });
  assert.strictEqual(allowed.ok, true);
  assert.strictEqual(allowed.store.students.length, 708);
  assert.strictEqual(allowed.store.topicMeta.sourceCode, "mau");
  assert.strictEqual(Object.keys(allowed.store.source003.years["2026-2027"].students).length, 708);
});

test("T18", "[Review #4] Từ chối source 007 giả danh 003, backup schemaVersion 999 / store rỗng, và thiếu năm học", () => {
  const empty = CORE.createEmptyStore();

  // 1. Source 007 giả danh 003 (đưa student-scores kèm ky)
  const spoof007 = {
    schema: "tule-bo-nao",
    schemaVersion: 1,
    source: { productCode: "007", productName: "Nguồn giả danh" },
    datasetType: "student-scores",
    schoolYear: "2026-2027",
    payload: { students: [{ ma: "hs-3-1-1", ten: "HS Giả", lop: "3/1", ky: { CKHKI: { diem10: 9 } } }] }
  };
  const rSpoof = CORE.prepareImport(JSON.stringify(spoof007), "spoof-007.json", empty);
  assert.strictEqual(rSpoof.ok, false);
  assert.ok(rSpoof.fatalError.includes("007"));

  // 2. Source 007 gửi điểm 8 chủ đề dưới vỏ bọc tule-bo-nao -> cũng từ chối
  const spoof007t8 = {
    schema: "tule-bo-nao",
    schemaVersion: 1,
    source: { productCode: "007", productName: "Nguồn lạ" },
    datasetType: "student-scores",
    schoolYear: "2026-2027",
    payload: { students: [{ ma: "HS1", ten: "A", lop: "3/1", diem: [80, 80, 80, 80, 80, 80, 80, 80] }] }
  };
  const rSpoofT8 = CORE.prepareImport(JSON.stringify(spoof007t8), "spoof-007-t8.json", empty);
  assert.strictEqual(rSpoofT8.ok, false);

  // 3. Backup schemaVersion 999 -> từ chối
  const bk999 = { schema: "mach-ngoc-backup", schemaVersion: 999, store: CORE.createEmptyStore() };
  const r999 = CORE.prepareImport(JSON.stringify(bk999), "bk-999.json", empty);
  assert.strictEqual(r999.ok, false);
  assert.ok(r999.fatalError.includes("999"));

  // 4. Backup store rỗng / sai cấu trúc -> từ chối
  const bkEmpty = { schema: "mach-ngoc-backup", schemaVersion: 2, store: {} };
  const rBkEmpty = CORE.prepareImport(JSON.stringify(bkEmpty), "bk-empty.json", empty);
  assert.strictEqual(rBkEmpty.ok, false);

  const bkBad = { schema: "mach-ngoc-backup", schemaVersion: 2, store: { coreVersion: 2, mode: "invalid", students: "not-array", source002: {}, source003: {} } };
  const rBkBad = CORE.prepareImport(JSON.stringify(bkBad), "bk-bad.json", empty);
  assert.strictEqual(rBkBad.ok, false);

  // 5. Gói 003 thiếu năm học hoặc năm học sai định dạng -> từ chối, không tự suy diễn 2026-2027
  const noYear003 = makeMini003Pack("", [{ ma: "hs-3-1-1", ten: "A", lop: "3/1", ky: { CKHKI: { diem10: 8 } } }]);
  const rNoYear = CORE.prepareImport(JSON.stringify(noYear003), "no-year.json", empty);
  assert.strictEqual(rNoYear.ok, false);

  const badYear002 = makeSynthetic002Pack("2026-2028");
  const rBadYear002 = CORE.prepareImport(JSON.stringify(badYear002), "bad-year-002.json", empty);
  assert.strictEqual(rBadYear002.ok, false);

  const csvNoYearCol = "ma,ten,lop,ky,diem10\nhs-3-1-1,HS A,3/1,CKHKI,8\n";
  const rCsvNoYear = CORE.prepareImport(csvNoYearCol, "periodic-no-year.csv", empty);
  assert.strictEqual(rCsvNoYear.ok, false);
});

test("T19", "[Review #4] Phân biệt điểm kỳ trước (CKHKI=8) và trạng thái Miễn ở kỳ mới (CN=Miễn) — không gắn điểm cũ cho kỳ Miễn", () => {
  let store = CORE.createEmptyStore();
  const pack = makeMini003Pack("2026-2027", [
    {
      ma: "hs-3-1-1",
      ten: "HS Chuyển Miễn Giả lập",
      lop: "3/1",
      khoi: 3,
      ky: {
        CKHKI: { ten: "Cuối học kì I", diem10: 8, diem100: 80, muc: "HT", mien: false },
        CN: { ten: "Cuối năm", diem10: null, diem100: null, muc: "MIEN", mien: true }
      }
    }
  ]);
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(pack), "mien-ky-moi.json", store)).store;
  const stu = store.source003.years["2026-2027"].students["hs-3-1-1"];
  const info = CORE.latestPeriodicScoreOf(stu, CORE.DEFAULT_PERIODS);

  assert.strictEqual(info.latestPeriodId, "CN");
  assert.strictEqual(info.latestPeriodIsExempt, true);
  assert.strictEqual(info.latestScore10, null);
  assert.strictEqual(info.latestScore100, null);
  assert.strictEqual(info.latestMuc, "MIEN");
  // Điểm kỳ trước vẫn được lưu riêng rẽ để tham chiếu lịch sử
  assert.strictEqual(info.lastScore10, 8);
  assert.strictEqual(info.lastScorePeriod, "CKHKI");

  const a = CORE.analyzeStore(store, { nguongYeu: 60, nguongKha: 75 });
  assert.strictEqual(a.periodic.exempt.length, 1);
  assert.strictEqual(a.periodic.good.length, 0);
  assert.strictEqual(a.periodic.need.length, 0);
});

test("T20", "[Review #5] Xử lý lỗi localStorage đầy (QuotaExceededError): báo lỗi thật, hoàn nguyên dữ liệu/sao lưu cũ, cấp JSON dự phòng", () => {
  function makeMockStorage(maxBytes) {
    const map = new Map();
    const totalSize = () => Array.from(map.entries()).reduce((s, [k, v]) => s + k.length + v.length, 0);
    return {
      _map: map,
      getItem(k) { return map.has(k) ? map.get(k) : null; },
      removeItem(k) { map.delete(k); },
      setItem(k, v) {
        const val = String(v);
        const curSize = totalSize() - (map.has(k) ? k.length + map.get(k).length : 0);
        if (curSize + k.length + val.length > maxBytes) {
          const err = new Error("QuotaExceededError: Storage limit exceeded");
          err.name = "QuotaExceededError";
          throw err;
        }
        map.set(k, val);
      }
    };
  }

  const keys = { storeKey: "bn008-store-v2", backupKey: "bn008-backups-v1" };
  let oldStore = CORE.createEmptyStore();
  oldStore = CORE.commitImport(oldStore, CORE.prepareImport(JSON.stringify(makeSynthetic002Pack("2026-2027")), "002.json", oldStore)).store;
  const oldBackup = CORE.createBackupSnapshot(oldStore, "Bản sao lưu cũ");
  const prevBackups = [oldBackup];

  const nextPack = makeSynthetic003Pack("2026-2027"); // lớn (~300KB)
  const commit = CORE.commitImport(oldStore, CORE.prepareImport(JSON.stringify(nextPack), "003-708.json", oldStore));

  // Trường hợp A: Bộ nhớ chỉ đủ chứa dữ liệu cũ + backup cũ, không đủ chứa store mới -> STORAGE_FULL + hoàn nguyên toàn bộ
  const smallQuota = JSON.stringify(oldStore).length + JSON.stringify(prevBackups).length + 400;
  const stA = makeMockStorage(smallQuota);
  stA.setItem(keys.storeKey, JSON.stringify(oldStore));
  stA.setItem(keys.backupKey, JSON.stringify(prevBackups));
  const rawBeforeStore = stA.getItem(keys.storeKey);
  const rawBeforeBk = stA.getItem(keys.backupKey);

  const txA = CORE.persistStoreTransaction(stA, keys, oldStore, commit.store, prevBackups, commit.backupSnapshot);
  assert.strictEqual(txA.ok, false);
  assert.strictEqual(txA.code, "STORAGE_FULL");
  assert.ok(txA.fallbackExport && txA.fallbackExport.schema === "mach-ngoc-backup");
  // Dữ liệu cũ và bản sao lưu cũ trong storage KHÔNG bị hỏng hoặc mất!
  assert.strictEqual(stA.getItem(keys.storeKey), rawBeforeStore);
  assert.strictEqual(stA.getItem(keys.backupKey), rawBeforeBk);

  // Trường hợp B: Đủ chứa store mới nhưng lỗi QuotaExceededError khi ghi kho sao lưu -> BACKUP_STORAGE_FULL + hoàn nguyên cả store và backup cũ!
  const stB = makeMockStorage(5 * 1024 * 1024);
  stB.setItem(keys.storeKey, JSON.stringify(oldStore));
  stB.setItem(keys.backupKey, JSON.stringify(prevBackups));
  const origSetB = stB.setItem.bind(stB);
  // Thất bại hết các lần thử ghi backup (len=2, len=1) trước khi rollback khôi phục bản cũ
  let failCalls = 2;
  stB.setItem = (k, v) => {
    if (k === keys.backupKey && failCalls > 0) {
      failCalls--;
      const err = new Error("QuotaExceededError on backup key");
      err.name = "QuotaExceededError";
      throw err;
    }
    return origSetB(k, v);
  };
  const txB = CORE.persistStoreTransaction(stB, keys, oldStore, commit.store, prevBackups, commit.backupSnapshot);
  assert.strictEqual(txB.ok, false);
  assert.strictEqual(txB.code, "BACKUP_STORAGE_FULL");
  assert.strictEqual(stB.getItem(keys.storeKey), rawBeforeStore);
  assert.strictEqual(stB.getItem(keys.backupKey), rawBeforeBk);
  assert.ok(txB.fallbackExport && Object.keys(txB.fallbackExport.store.source003.years["2026-2027"].students).length === 708);

  // Trường hợp C: Đủ dung lượng -> ghi thành công và xác minh đọc lại khớp
  const stC = makeMockStorage(5 * 1024 * 1024);
  stC.setItem(keys.storeKey, JSON.stringify(oldStore));
  stC.setItem(keys.backupKey, JSON.stringify(prevBackups));
  const txC = CORE.persistStoreTransaction(stC, keys, oldStore, commit.store, prevBackups, commit.backupSnapshot);
  assert.strictEqual(txC.ok, true);
  assert.strictEqual(txC.backups.length, 2);
  assert.strictEqual(JSON.parse(stC.getItem(keys.storeKey)).source003.years["2026-2027"].totals.students, 708);
});

/* ================= BỘ TEST HỒI QUY 3 LỖI NGHIỆM THU VÒNG 2 (tại 1be3215) ================= */

test("T21", "[Review2 #1] Idempotence thực sự cho 003 (A=8,B=9 -> A=7 -> nhập lại gói đầu giữ A=7) và 002 (320 -> 330 -> 320 giữ 330)", () => {
  // 1. Nguồn 003: gói 1 (A=8, B=9) -> gói 2 (A=7) -> nhập lại gói 1 KHÔNG được ghi đè A thành 8!
  let store = CORE.createEmptyStore();
  const pack003_v1 = JSON.stringify(makeMini003Pack("2026-2027", [
    { ma: "hs-3-1-1", ten: "HS A Giả lập", lop: "3/1", khoi: 3, ky: { CKHKI: { diem10: 8, muc: "HT", mien: false } } },
    { ma: "hs-3-1-2", ten: "HS B Giả lập", lop: "3/1", khoi: 3, ky: { CKHKI: { diem10: 9, muc: "HTT", mien: false } } }
  ]));
  const pack003_v2 = JSON.stringify(makeMini003Pack("2026-2027", [
    { ma: "hs-3-1-1", ten: "HS A Giả lập", lop: "3/1", khoi: 3, ky: { CKHKI: { diem10: 7, muc: "HT", mien: false } } }
  ]));
  store = CORE.commitImport(store, CORE.prepareImport(pack003_v1, "003-v1.json", store)).store;
  store = CORE.commitImport(store, CORE.prepareImport(pack003_v2, "003-v2.json", store)).store;
  assert.strictEqual(store.source003.years["2026-2027"].students["hs-3-1-1"].ky.CKHKI.diem10, 7);
  assert.strictEqual(store.source003.years["2026-2027"].students["hs-3-1-2"].ky.CKHKI.diem10, 9);

  // Nhập lại gói 1 (gói cũ đã từng nhập)
  const prepOld003 = CORE.prepareImport(pack003_v1, "003-v1-again.json", store);
  assert.strictEqual(prepOld003.isReimport, true);
  assert.strictEqual(prepOld003.isOlderReimport, true);
  const resSkip003 = CORE.commitImport(store, prepOld003);
  assert.strictEqual(resSkip003.skippedReimport, true);
  assert.strictEqual(resSkip003.store.source003.years["2026-2027"].students["hs-3-1-1"].ky.CKHKI.diem10, 7); // KHÔNG bị đổi lại 8!
  assert.strictEqual(resSkip003.store.source003.years["2026-2027"].students["hs-3-1-2"].ky.CKHKI.diem10, 9);

  // Chỉ khi thầy xác nhận riêng confirmReapplyOldPackage: true mới áp dụng lại gói cũ
  const resForce003 = CORE.commitImport(store, prepOld003, { confirmReapplyOldPackage: true });
  assert.strictEqual(resForce003.store.source003.years["2026-2027"].students["hs-3-1-1"].ky.CKHKI.diem10, 8);

  // 2. Nguồn 002: 320 -> 330 -> nhập lại gói 320 KHÔNG được ghi đè 330 khi chưa xác nhận riêng!
  const p002_320 = makeSynthetic002Pack("2026-2027");
  p002_320.payload.totals.questions = 320;
  const p002_330 = makeSynthetic002Pack("2026-2027");
  p002_330.payload.totals.questions = 330;
  p002_330.payload.totals.approved = 270;

  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(p002_320), "002-320.json", store)).store;
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(p002_330), "002-330.json", store)).store;
  assert.strictEqual(store.source002.byYear["2026-2027"].totals.questions, 330);
  assert.strictEqual(store.source002.byYear["2026-2027"].importedPackageHashes.length, 2);

  const prepOld002 = CORE.prepareImport(JSON.stringify(p002_320), "002-320-again.json", store);
  assert.strictEqual(prepOld002.isReimport, true);
  assert.strictEqual(prepOld002.isOlderReimport, true);
  const resSkip002 = CORE.commitImport(store, prepOld002);
  assert.strictEqual(resSkip002.skippedReimport, true);
  assert.strictEqual(resSkip002.store.source002.byYear["2026-2027"].totals.questions, 330); // KHÔNG bị ghi đè thành 320!

  const resForce002 = CORE.commitImport(store, prepOld002, { confirmReapplyOldPackage: true });
  assert.strictEqual(resForce002.store.source002.byYear["2026-2027"].totals.questions, 320);
});

test("T22", "[Review2 #2] Nhập bổ sung kỳ chỉ có mức HTT (điểm trống) giữ điểm cũ đã chấm; ngoại lệ Miễn rõ ràng; xóa điểm cần xác nhận riêng", () => {
  let store = CORE.createEmptyStore();
  // Lần 1: A có CKHKI = 8, mức HT, nguồn 002
  const p1 = makeMini003Pack("2026-2027", [
    { ma: "hs-3-1-1", ten: "HS A Giả lập", lop: "3/1", khoi: 3, ky: { CKHKI: { diem10: 8, muc: "HT", mien: false, nguon: "002" } } }
  ]);
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(p1), "ckhki-diem.json", store)).store;

  // Lần 2: Bổ sung cùng kỳ CKHKI chỉ gửi mức HTT, điểm để trống -> PHẢI giữ điểm 8 cũ và cập nhật mức thành HTT!
  const p2 = makeMini003Pack("2026-2027", [
    { ma: "hs-3-1-1", ten: "HS A Giả lập", lop: "3/1", khoi: 3, ky: { CKHKI: { diem10: null, diem100: null, muc: "HTT", mien: false } } }
  ]);
  const prep2 = CORE.prepareImport(JSON.stringify(p2), "ckhki-chi-muc.json", store);
  assert.strictEqual(prep2.ok, true);
  assert.strictEqual(prep2.stats.preservedExistingScores, 1);
  assert.strictEqual(prep2.stats.wouldClearScores, 1);

  const c2 = CORE.commitImport(store, prep2);
  store = c2.store;
  const kyAfter2 = store.source003.years["2026-2027"].students["hs-3-1-1"].ky.CKHKI;
  assert.strictEqual(kyAfter2.diem10, 8);
  assert.strictEqual(kyAfter2.diem100, 80);
  assert.strictEqual(kyAfter2.muc, "HTT");
  assert.strictEqual(kyAfter2.nguon, "002");
  assert.strictEqual(c2.commitStats.preservedScores, 1);

  // Lần 3: Muốn xóa điểm thật đã chấm -> bắt buộc truyền confirmClearScores: true
  const p3 = makeMini003Pack("2026-2027", [
    { ma: "hs-3-1-1", ten: "HS A Giả lập", lop: "3/1", khoi: 3, ky: { CKHKI: { diem10: null, diem100: null, muc: "HT", mien: false } } }
  ]);
  const cClear = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(p3), "ckhki-xoa-diem.json", store), { confirmClearScores: true });
  assert.strictEqual(cClear.store.source003.years["2026-2027"].students["hs-3-1-1"].ky.CKHKI.diem10, null);
  assert.strictEqual(cClear.store.source003.years["2026-2027"].students["hs-3-1-1"].ky.CKHKI.muc, "HT");
  assert.strictEqual(cClear.commitStats.clearedScores, 1);

  // Lần 4: Quy tắc ngoại lệ Miễn rõ ràng -> chuyển từ có điểm (8) sang Miễn (mien=true, diem=null)
  const pMien = makeMini003Pack("2026-2027", [
    { ma: "hs-3-1-1", ten: "HS A Giả lập", lop: "3/1", khoi: 3, ky: { CKHKI: { diem10: null, muc: "MIEN", mien: true } } }
  ]);
  const cMien = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(pMien), "ckhki-mien.json", store));
  const kyMien = cMien.store.source003.years["2026-2027"].students["hs-3-1-1"].ky.CKHKI;
  assert.strictEqual(kyMien.mien, true);
  assert.strictEqual(kyMien.muc, "MIEN");
  assert.strictEqual(kyMien.diem10, null);
  assert.strictEqual(kyMien.diem100, null);
});

test("T23", "[Review2 #3] Nhập CSV 8 chủ đề năm 2025-2026 rồi nhập 2026-2027 ở chế độ bổ sung -> giữ nguyên cả hai năm học", () => {
  let store = CORE.createEmptyStore();
  const csv2025 = [
    "ma,ten,lop,nam_hoc," + CORE.TOPICS.join(","),
    "SIM-8-01,HS Giả lập 2025 A,3/1,2025-2026,70,72,74,76,78,80,82,84",
    "SIM-8-02,HS Giả lập 2025 B,3/1,2025-2026,60,62,64,66,68,70,72,74"
  ].join("\n");
  const csv2026 = [
    "ma,ten,lop,nam_hoc," + CORE.TOPICS.join(","),
    "SIM-8-11,HS Giả lập 2026 A,4/1,2026-2027,88,90,92,94,96,90,88,92",
    "SIM-8-12,HS Giả lập 2026 B,4/1,2026-2027,80,82,84,86,88,84,82,86"
  ].join("\n");

  store = CORE.commitImport(store, CORE.prepareImport(csv2025, "8cd-2025.csv", store)).store;
  const prep2026 = CORE.prepareImport(csv2026, "8cd-2026.csv", store);
  assert.strictEqual(prep2026.ok, true);
  assert.ok(prep2026.warnings.some(w => w.includes("2025-2026")));
  store = CORE.commitImport(store, prep2026).store;

  // Cả hai năm học đều được lưu tách riêng trong topics8ByYear, tuyệt đối không âm thầm mất 2025-2026!
  assert.deepStrictEqual(Object.keys(store.topics8ByYear).sort(), ["2025-2026", "2026-2027"]);
  assert.strictEqual(store.topics8ByYear["2025-2026"].students.length, 2);
  assert.strictEqual(store.topics8ByYear["2026-2027"].students.length, 2);

  // Lọc nghiêm ngặt từng năm trả đúng tập HS và điểm của năm đó
  const a2025 = CORE.analyzeStore(store, {}, { schoolYear: "2025-2026" });
  const a2026 = CORE.analyzeStore(store, {}, { schoolYear: "2026-2027" });
  assert.deepStrictEqual(a2025.availableYears, ["2025-2026", "2026-2027"]);
  assert.strictEqual(a2025.st.length, 2);
  assert.strictEqual(a2025.st[0].ma, "SIM-8-01");
  assert.strictEqual(a2025.topics8SchoolYear, "2025-2026");

  assert.strictEqual(a2026.st.length, 2);
  assert.strictEqual(a2026.st[0].ma, "SIM-8-11");
  assert.strictEqual(a2026.topics8SchoolYear, "2026-2027");

  // Chọn năm 2024-2025 không có dữ liệu -> rỗng, không fallback
  const a2024 = CORE.analyzeStore(store, {}, { schoolYear: "2024-2025" });
  assert.strictEqual(a2024.st.length, 0);
  assert.strictEqual(a2024.missingTopics8ForYear, true);
});

/* ================= BỘ TEST PHA 2A: NGUỒN 001 QUẢN LÍ PHÒNG TIN ================= */

function makeSynthetic001Pack(schoolYear, opts) {
  const o = opts || {};
  const count = o.count != null ? o.count : 40;
  const machines = [];
  for (let i = 1; i <= count; i++) {
    let status = "ok";
    if (i === 4 || i === 7) status = "issue";
    else if (i === 12) status = "repair";
    else if (i === 40) status = "off";
    machines.push({
      ma: "M" + String(i).padStart(2, "0"),
      machineId: i,
      name: "Máy " + String(i).padStart(2, "0"),
      status
    });
  }
  const incidents = o.omitIncidents ? undefined : [
    { id: "inc-01", machineMa: "M04", machineId: 4, type: "Màn hình", level: "Nặng — không học được", status: "cho", created: "2026-10-05", doneDate: null, cost: 0 },
    { id: "inc-02", machineMa: "M07", machineId: 7, type: "Chuột", level: "Nhẹ", status: "cho", created: "2026-10-08", doneDate: null, cost: 0 },
    { id: "inc-03", machineMa: "M12", machineId: 12, type: "Bàn phím", level: "Trung bình", status: "dang", created: "2026-10-10", doneDate: null, cost: 150000 },
    { id: "inc-04", machineMa: "M02", machineId: 2, type: "Tai nghe", level: "Nhẹ", status: "xong", created: "2026-09-18", doneDate: "2026-09-20", cost: 120000 }
  ];
  const payload = {
    note: "Dữ liệu giả lập 40 máy phòng Tin (001) phục vụ kiểm thử Pha 2A.",
    machines
  };
  if (incidents !== undefined) payload.incidents = incidents;
  return {
    schema: "tule-bo-nao",
    schemaVersion: 1,
    source: { productCode: o.productCode || "001", productName: "Quản lí phòng Tin", productVersion: "1.4.7" },
    datasetType: "lab-equipment-status",
    generatedAt: o.generatedAt || "2026-10-15T08:30:00.000Z",
    school: "Trường Tiểu học Huỳnh Ngọc Huệ",
    schoolYear,
    payload
  };
}

test("T24", "[Pha 2A] Nhập gói 001 giả lập 40 máy + sự cố -> thống kê đúng, danh sách máy cần xử lý đúng, KHÔNG ảnh hưởng 002/003/8 chủ đề", () => {
  // Khởi tạo store đã có sẵn 002, 003 và 8 chủ đề thật năm 2026-2027
  let store = CORE.createEmptyStore();
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(makeSynthetic002Pack("2026-2027")), "002.json", store)).store;
  const p003 = makeMini003Pack("2026-2027", [
    { ma: "hs-3-1-1", ten: "HS Giả lập 1", lop: "3/1", khoi: 3, ky: { CKHKI: { diem10: 9, muc: "HTT", mien: false } } }
  ]);
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(p003), "003.json", store)).store;
  const csv8 = "ma,ten,lop,nam_hoc," + CORE.TOPICS.join(",") + "\nSIM-1,HS Giả lập 1,3/1,2026-2027,80,82,84,86,88,90,85,87\n";
  store = CORE.commitImport(store, CORE.prepareImport(csv8, "8cd.csv", store)).store;

  const before002 = JSON.stringify(store.source002);
  const before003 = JSON.stringify(store.source003);
  const beforeT8 = JSON.stringify(store.topics8ByYear);

  const pack001 = makeSynthetic001Pack("2026-2027");
  const prep = CORE.prepareImport(JSON.stringify(pack001), "goi-bo-nao-001-2026-2027.json", store);
  assert.strictEqual(prep.ok, true);
  assert.strictEqual(prep.kind, "001");
  assert.strictEqual(prep.schoolYear, "2026-2027");
  assert.strictEqual(prep.stats.validRows, 40);
  assert.strictEqual(prep.stats.errorRows, 0);
  assert.strictEqual(prep.stats.duplicateRows, 0);
  assert.strictEqual(prep.stats.addedRecords, 40);

  const commit = CORE.commitImport(store, prep);
  store = commit.store;

  // Nguồn 002, 003 và 8 chủ đề hoàn toàn nguyên vẹn
  assert.strictEqual(JSON.stringify(store.source002), before002);
  assert.strictEqual(JSON.stringify(store.source003), before003);
  assert.strictEqual(JSON.stringify(store.topics8ByYear), beforeT8);

  const analysis = CORE.analyzeStore(store, {}, { schoolYear: "2026-2027" });
  assert.strictEqual(analysis.has001, true);
  assert.strictEqual(analysis.lab001.totals.machines, 40);
  assert.strictEqual(analysis.lab001.totals.ok, 36);
  assert.strictEqual(analysis.lab001.totals.issue, 2);
  assert.strictEqual(analysis.lab001.totals.repair, 1);
  assert.strictEqual(analysis.lab001.totals.off, 1);
  assert.strictEqual(analysis.lab001.totals.incidentsTotal, 4);
  assert.strictEqual(analysis.lab001.totals.incidentsWaiting, 2);
  assert.strictEqual(analysis.lab001.totals.incidentsInProgress, 1);
  assert.strictEqual(analysis.lab001.totals.incidentsResolved, 1);
  assert.strictEqual(analysis.lab001.totals.totalRepairCost, 270000);
  assert.strictEqual(analysis.lab001.hasIncidentData, true);
  assert.deepStrictEqual(analysis.lab001.actionMachines.map(m => m.ma), ["M04", "M07", "M12"]);
  assert.strictEqual(analysis.provenance.some(p => p.code === "001"), true);
  // Không suy diễn tình trạng máy thành điểm học sinh
  assert.strictEqual(analysis.periodic.totalStudents, 1);
  assert.strictEqual(analysis.st.length, 1);
});

test("T25", "[Pha 2A] Kiểm tra lỗi gói 001: giả danh nguồn 007, thiếu năm học, trùng mã máy, sai trạng thái, sai ngày tháng, chi phí âm", () => {
  const emptyStore = CORE.createEmptyStore();

  // 1. Giả danh productCode 007
  const spoofed = makeSynthetic001Pack("2026-2027", { productCode: "007", count: 5 });
  const pSpoof = CORE.prepareImport(JSON.stringify(spoofed), "spoof-007.json", emptyStore);
  assert.strictEqual(pSpoof.ok, false);
  assert.ok(pSpoof.fatalError.includes("007"));

  // 2. Thiếu hoặc sai định dạng năm học
  const badYear = makeSynthetic001Pack("2026", { count: 5 });
  const pBadYear = CORE.prepareImport(JSON.stringify(badYear), "bad-year.json", emptyStore);
  assert.strictEqual(pBadYear.ok, false);
  assert.ok(pBadYear.fatalError.includes("năm học"));

  // 3. Trùng mã máy, sai trạng thái máy, trùng mã sự cố, sai ngày (2026-13-45, 2026-02-30, doneDate < created), chi phí âm
  const mixed = makeSynthetic001Pack("2026-2027", { count: 3 });
  mixed.payload.machines.push({ ma: "M01", machineId: 1, name: "Máy 01 trùng", status: "issue" }); // trùng M01
  mixed.payload.machines.push({ ma: "M05", machineId: 5, name: "Máy 05 sai tt", status: "broken" }); // sai trạng thái
  mixed.payload.incidents = [
    { id: "i1", machineMa: "M01", machineId: 1, type: "Chuột", status: "cho", created: "2026-10-01", doneDate: null, cost: 0 },
    { id: "i1", machineMa: "M02", machineId: 2, type: "Chuột", status: "cho", created: "2026-10-02", doneDate: null, cost: 0 }, // trùng id
    { id: "i2", machineMa: "M02", machineId: 2, type: "Màn hình", status: "cho", created: "2026-13-45", doneDate: null, cost: 0 }, // ngày sai
    { id: "i3", machineMa: "M02", machineId: 2, type: "Màn hình", status: "xong", created: "2026-10-10", doneDate: "2026-10-05", cost: 0 }, // doneDate < created
    { id: "i4", machineMa: "M03", machineId: 3, type: "Tai nghe", status: "xong", created: "2026-02-28", doneDate: "2026-02-30", cost: 0 }, // ngày 30/2 không tồn tại
    { id: "i5", machineMa: "M03", machineId: 3, type: "Bàn phím", status: "unknown", created: "2026-10-01", doneDate: null, cost: 0 }, // trạng thái sự cố sai
    { id: "i6", machineMa: "M03", machineId: 3, type: "Bàn phím", status: "xong", created: "2026-10-01", doneDate: "2026-10-02", cost: -50000 } // chi phí âm
  ];
  const pMix = CORE.prepareImport(JSON.stringify(mixed), "mixed-001.json", emptyStore);
  assert.strictEqual(pMix.ok, true);
  assert.strictEqual(pMix.stats.validRows, 3); // M01, M02, M03 hợp lệ
  assert.strictEqual(pMix.duplicates.length, 2); // trùng máy M01 + trùng sự cố i1
  assert.strictEqual(pMix.errors.length, 6); // 1 máy sai trạng thái + 5 sự cố lỗi (i2..i6)
  assert.strictEqual(Object.keys(pMix.normalizedPayload.incidents).length, 1); // chỉ giữ i1 đầu tiên hợp lệ
});

test("T26", "[Pha 2A] Nhập bổ sung 001, giữ máy cũ khi có dòng lỗi, idempotence thực sự (gói cũ không ghi đè gói mới), replace có xác nhận & hoàn tác", () => {
  let store = CORE.createEmptyStore();
  let backups = [];

  // Gói 1: 40 máy (M04=issue, M07=issue, M12=repair, M40=off)
  const pack1 = makeSynthetic001Pack("2026-2027", { count: 40 });
  const c1 = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(pack1), "001-v1.json", store));
  backups = CORE.pushBackup(backups, c1.backupSnapshot);
  store = c1.store;
  assert.strictEqual(store.source001.years["2026-2027"].machines.M07.status, "issue");
  assert.strictEqual(store.source001.years["2026-2027"].machines.M15.status, "ok");

  // Gói 2 (nhập bổ sung): cập nhật M07 -> ok, M12 -> ok, thêm lỗi ở M15 (sai trạng thái -> bị bỏ qua nhưng PHẢI giữ M15=ok cũ và 37 máy còn lại!)
  const pack2 = {
    schema: "tule-bo-nao",
    schemaVersion: 1,
    source: { productCode: "001", productName: "Quản lí phòng Tin", productVersion: "1.4.7" },
    datasetType: "lab-equipment-status",
    generatedAt: "2026-10-20T09:00:00.000Z",
    school: "Trường Tiểu học Huỳnh Ngọc Huệ",
    schoolYear: "2026-2027",
    payload: {
      machines: [
        { ma: "M07", machineId: 7, name: "Máy 07", status: "ok" },
        { ma: "M12", machineId: 12, name: "Máy 12", status: "ok" },
        { ma: "M15", machineId: 15, name: "Máy 15", status: "sai-trang-thai" }
      ],
      incidents: [
        { id: "inc-02", machineMa: "M07", machineId: 7, type: "Chuột", level: "Nhẹ", status: "xong", created: "2026-10-08", doneDate: "2026-10-19", cost: 80000 }
      ]
    }
  };
  const prep2 = CORE.prepareImport(JSON.stringify(pack2), "001-v2-bo-sung.json", store);
  assert.strictEqual(prep2.ok, true);
  assert.strictEqual(prep2.stats.validRows, 2);
  assert.strictEqual(prep2.stats.errorRows, 1);
  assert.strictEqual(prep2.stats.preservedExistingRecords, 38);
  const c2 = CORE.commitImport(store, prep2);
  backups = CORE.pushBackup(backups, c2.backupSnapshot);
  store = c2.store;
  assert.strictEqual(Object.keys(store.source001.years["2026-2027"].machines).length, 40);
  assert.strictEqual(store.source001.years["2026-2027"].machines.M07.status, "ok");
  assert.strictEqual(store.source001.years["2026-2027"].machines.M12.status, "ok");
  assert.strictEqual(store.source001.years["2026-2027"].machines.M15.status, "ok"); // không bị mất!
  assert.strictEqual(store.source001.years["2026-2027"].incidents["inc-02"].status, "xong");

  // Nhập lại Gói 1 (gói cũ đã nhập trước đó) -> idempotence thực sự: BỎ QUA, KHÔNG đổi M07 lại thành issue!
  const prepOld = CORE.prepareImport(JSON.stringify(pack1), "001-v1-again.json", store);
  assert.strictEqual(prepOld.isReimport, true);
  assert.strictEqual(prepOld.isOlderReimport, true);
  const cSkip = CORE.commitImport(store, prepOld);
  assert.strictEqual(cSkip.skippedReimport, true);
  assert.strictEqual(cSkip.store.source001.years["2026-2027"].machines.M07.status, "ok");

  // Thay toàn bộ không có confirmReplace -> PHẢI từ chối
  const pack3 = makeSynthetic001Pack("2026-2027", { count: 5 });
  const prep3 = CORE.prepareImport(JSON.stringify(pack3), "001-replace-5.json", store);
  assert.throws(() => CORE.commitImport(store, prep3, { importMode: "replace" }), /confirmReplace/);

  // Thay toàn bộ có xác nhận riêng -> chỉ còn 5 máy và báo dropped=35; Hoàn tác khôi phục đủ 40 máy
  const cRep = CORE.commitImport(store, prep3, { importMode: "replace", confirmReplace: true });
  backups = CORE.pushBackup(backups, cRep.backupSnapshot);
  store = cRep.store;
  assert.strictEqual(cRep.commitStats.dropped, 35);
  assert.strictEqual(Object.keys(store.source001.years["2026-2027"].machines).length, 5);

  const undo = CORE.undoBackup(backups);
  assert.ok(undo);
  assert.strictEqual(Object.keys(undo.restoredStore.source001.years["2026-2027"].machines).length, 40);
  assert.strictEqual(undo.restoredStore.source001.years["2026-2027"].machines.M07.status, "ok");
});

test("T27", "[Pha 2A] Lọc năm nghiêm ngặt cho 001 (không fallback năm khác) & gói thiếu sự cố không bịa số", () => {
  let store = CORE.createEmptyStore();
  const packNoInc = makeSynthetic001Pack("2026-2027", { count: 40, omitIncidents: true });
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(packNoInc), "001-no-inc.json", store)).store;

  const a2026 = CORE.analyzeStore(store, {}, { schoolYear: "2026-2027" });
  assert.strictEqual(a2026.has001, true);
  assert.strictEqual(a2026.lab001.hasIncidentData, false);
  assert.strictEqual(a2026.lab001.totals.incidentsTotal, 0);
  assert.strictEqual(a2026.lab001.totals.machines, 40);

  // Chọn năm 2025-2026 không có 001 -> has001=false, lab001=null, missing001ForYear=true (KHÔNG fallback!)
  const a2025 = CORE.analyzeStore(store, {}, { schoolYear: "2025-2026" });
  assert.strictEqual(a2025.has001, false);
  assert.strictEqual(a2025.lab001, null);
  assert.strictEqual(a2025.missing001ForYear, true);
});

test("T28", "[Pha 2A] Sao lưu & khôi phục JSON giữ nguyên 001; tương thích bản sao lưu Pha 1 & từ chối store.source001 sai cấu trúc", () => {
  let store = CORE.createEmptyStore();
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(makeSynthetic001Pack("2026-2027")), "001.json", store)).store;

  const bk = CORE.createBackupExport(store);
  const pBk = CORE.prepareImport(JSON.stringify(bk), "backup-2a.json", CORE.createEmptyStore());
  assert.strictEqual(pBk.ok, true);
  assert.strictEqual(pBk.kind, "backup");
  const restored = CORE.commitImport(CORE.createEmptyStore(), pBk).store;
  assert.strictEqual(restored.source001.years["2026-2027"].totals.machines, 40);

  // Bản sao lưu Pha 1 (không có trường source001) vẫn hợp lệ
  const bkPha1 = JSON.parse(JSON.stringify(bk));
  delete bkPha1.store.source001;
  assert.strictEqual(CORE.validateBackupStoreObject(bkPha1.store), null);

  // Bản sao lưu có source001 sai cấu trúc -> từ chối
  const bkBad = JSON.parse(JSON.stringify(bk));
  bkBad.store.source001 = "corrupted";
  assert.ok(CORE.validateBackupStoreObject(bkBad.store));
});

test("T29", "[Pha 2A] Kiểm tra hàm xuất gói 001 trong 001-quan-li-phong-tin/index.html: đúng chuẩn tule-bo-nao v1 và KHÔNG lọt bí mật/HS/nhận xét", () => {
  const fs = require("fs");
  const path = require("path");
  const html = fs.readFileSync(path.join(__dirname, "..", "..", "001-quan-li-phong-tin", "index.html"), "utf8");
  const m = html.match(/function normalizeBrainSchoolYear001[\s\S]*?window\.buildBrainPack001=buildBrainPack001;/);
  assert.ok(m, "Phải có hàm buildBrainPack001 trong 001-quan-li-phong-tin/index.html");

  const vm = require("vm");
  const fakeDB = {
    settings: {
      school: "Trường Tiểu học Huỳnh Ngọc Huệ",
      teacher: "Giáo viên bí mật",
      total: 40,
      cols: 8,
      classes: ["3/1"]
    },
    machines: Array.from({ length: 40 }, (_, i) => ({
      id: i + 1,
      name: "Máy " + String(i + 1).padStart(2, "0"),
      note: i === 3 ? "Em Nguyễn Văn Bí Mật làm hỏng chuột" : "",
      status: i === 3 ? "issue" : i === 9 ? "repair" : "ok"
    })),
    incidents: [
      { id: "inc-a", machineId: 4, type: "Chuột", desc: "Học sinh lớp 4/1 kéo mạnh dây", level: "Nhẹ", status: "cho", cost: 0, created: "2026-10-12", doneDate: "" },
      { id: "inc-b", machineId: 10, type: "Màn hình", desc: "Cáp nguồn lỏng", level: "Trung bình", status: "dang", cost: 200000, created: "2026-10-11", doneDate: "" }
    ],
    lessons: [{ id: "l1", date: "2026-10-12", className: "4/1", note: "Nhận xét cá nhân em Trần Văn A" }],
    borrows: [{ id: "b1", device: "Loa", qty: 1, borrower: "Cô Nguyễn Thị B", returned: false }],
    duties: [{ id: "d1", group: "Tổ 1 - em Lê Văn C" }],
    pinHash: "SECRET_PIN_HASH_999",
    syncSecret: "APPS_SCRIPT_SECRET_XYZ"
  };

  const ctx = {
    DB: fakeDB,
    $: () => ({ value: "2026-2027" }),
    window: {}
  };
  vm.runInNewContext(m[0], ctx);
  const pack = ctx.window.buildBrainPack001("2026-2027");
  const raw = JSON.stringify(pack);

  // Kiểm tra tuyệt đối không lọt bí mật, thông tin HS hay nhận xét cá nhân
  assert.strictEqual(raw.includes("SECRET_PIN_HASH"), false);
  assert.strictEqual(raw.includes("APPS_SCRIPT_SECRET"), false);
  assert.strictEqual(raw.includes("Nguyễn Văn Bí Mật"), false);
  assert.strictEqual(raw.includes("Học sinh lớp 4/1"), false);
  assert.strictEqual(raw.includes("Trần Văn A"), false);
  assert.strictEqual(raw.includes("Cô Nguyễn Thị B"), false);
  assert.strictEqual(raw.includes("Lê Văn C"), false);
  assert.strictEqual(raw.includes("Giáo viên bí mật"), false);

  // Kiểm tra gói xuất nạp thẳng vào lõi Mạch Ngọc hợp lệ 100%
  const prep = CORE.prepareImport(raw, "goi-bo-nao-001-phong-tin-2026-2027.json", CORE.createEmptyStore());
  assert.strictEqual(prep.ok, true);
  assert.strictEqual(prep.kind, "001");
  assert.strictEqual(prep.stats.validRows, 40);
  assert.strictEqual(prep.stats.errorRows, 0);
  assert.strictEqual(prep.normalizedPayload.totals.machines, 40);
  assert.strictEqual(prep.normalizedPayload.totals.ok, 38);
  assert.strictEqual(prep.normalizedPayload.totals.issue, 1);
  assert.strictEqual(prep.normalizedPayload.totals.repair, 1);
  assert.strictEqual(prep.normalizedPayload.totals.incidentsTotal, 2);
});

console.log(`\nSUMMARY: ${passed} PASS, ${failed} FAIL (Total ${passed + failed})`);
if (failed > 0) process.exit(1);
