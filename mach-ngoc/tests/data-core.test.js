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

test("T06", "Nhiều năm học 003 (2025-2026 & 2026-2027) + lịch sử học sinh + lọc năm/lớp", () => {
  let store = CORE.createEmptyStore();
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(makeSynthetic003Pack("2025-2026", { includeCN: true })), "003-2025.json", store)).store;
  store = CORE.commitImport(store, CORE.prepareImport(JSON.stringify(makeSynthetic003Pack("2026-2027", { includeCN: false })), "003-2026.json", store)).store;

  const aAll = CORE.analyzeStore(store, {}, { schoolYear: "2025-2026", lop: "3/1" });
  assert.deepStrictEqual(aAll.years003, ["2025-2026", "2026-2027"]);
  assert.strictEqual(aAll.periodic.schoolYear, "2025-2026");
  assert.strictEqual(aAll.periodic.totalStudents, 34);
  assert.strictEqual(aAll.hasTimeSeries, true); // Có >=2 kỳ có điểm thật

  const hist = CORE.getStudentHistory(store, "SIM-3-1-04");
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

console.log(`\nSUMMARY: ${passed} PASS, ${failed} FAIL (Total ${passed + failed})`);
if (failed > 0) process.exit(1);
