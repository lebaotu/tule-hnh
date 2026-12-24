/* Lõi dữ liệu Mạch Ngọc — Pha 1 (tule-bo-nao v1, nguồn 002 & 003, chuẩn hóa CSV/JSON)
   Chạy thuần trình duyệt (offline) và Node.js (kiểm thử). Không phụ thuộc thư viện ngoài. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.MachNgocCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const SCHEMA_NAME = "tule-bo-nao";
  const SUPPORTED_SCHEMA_VERSION = 1;
  const CORE_VERSION = 2;
  const BACKUP_SCHEMA = "mach-ngoc-backup";
  const MAX_BACKUPS = 5;

  const TOPICS = [
    "Máy tính & thiết bị",
    "Chuột & bàn phím",
    "Tệp & thư mục",
    "Soạn thảo",
    "Trình chiếu",
    "Internet an toàn",
    "Tư duy lập trình",
    "Sáng tạo số"
  ];

  const CLASSES = [];
  [[3, 7], [4, 8], [5, 6]].forEach(([g, n]) => {
    for (let i = 1; i <= n; i++) CLASSES.push(g + "/" + i);
  });

  const DEFAULT_PERIODS = [
    { id: "GHKI", ten: "Giữa học kì I", coDiem: false },
    { id: "CKHKI", ten: "Cuối học kì I", coDiem: true },
    { id: "GHKII", ten: "Giữa học kì II", coDiem: false },
    { id: "CN", ten: "Cuối năm", coDiem: true }
  ];

  const SUMMARY_LEVELS = {
    HXS: "Hoàn thành xuất sắc",
    HTT: "Hoàn thành tốt",
    HT: "Hoàn thành",
    CHT: "Chưa hoàn thành",
    TOT: "Tốt",
    CCG: "Cần cố gắng",
    MIEN: "Miễn"
  };

  const PERIOD_ALIASES = {
    ghki: "GHKI", giuahki: "GHKI", giuahockii: "GHKI", giuahocki1: "GHKI", giuaki1: "GHKI",
    ckhki: "CKHKI", cuoihki: "CKHKI", cuoihockii: "CKHKI", cuoihocki1: "CKHKI", cuoiki1: "CKHKI", hki: "CKHKI", hk1: "CKHKI",
    ghkii: "GHKII", giuahkii: "GHKII", giuahockiii: "GHKII", giuahocki2: "GHKII", giuaki2: "GHKII",
    cn: "CN", cuoinam: "CN", cuoihkii: "CN", cuoihocki2: "CN", cuoiki2: "CN", hkii: "CN", hk2: "CN"
  };

  const LEVEL_ALIASES = {
    hxs: "HXS", hoanthanhxuatsac: "HXS",
    htt: "HTT", hoanthanhtot: "HTT",
    ht: "HT", hoanthanh: "HT",
    cht: "CHT", chuahoanthanh: "CHT",
    tot: "TOT", t: "TOT",
    ccg: "CCG", cancogang: "CCG", c: "CCG",
    mien: "MIEN", m: "MIEN"
  };

  function norm(v) {
    return String(v == null ? "" : v)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();
  }

  function normKey(v) {
    return norm(v).replace(/[^a-z0-9]/g, "");
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function isFiniteNum(v) {
    return typeof v === "number" && Number.isFinite(v);
  }

  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  function avgValid(arr) {
    let sum = 0, cnt = 0;
    for (let i = 0; i < arr.length; i++) {
      if (isFiniteNum(arr[i])) { sum += arr[i]; cnt++; }
    }
    return cnt ? sum / cnt : null;
  }

  function normalizeSchoolYear(raw) {
    if (raw == null || String(raw).trim() === "") {
      return { valid: false, value: null, raw: "" };
    }
    const s = String(raw).trim().replace(/[–—−/]/g, "-").replace(/\s+/g, "");
    const m = /^(\d{4})-(\d{4})$/.exec(s);
    if (!m) return { valid: false, value: null, raw: String(raw).trim() };
    const y1 = Number(m[1]), y2 = Number(m[2]);
    if (y2 !== y1 + 1 || y1 < 2000 || y1 > 2100) {
      return { valid: false, value: null, raw: String(raw).trim() };
    }
    return { valid: true, value: y1 + "-" + y2, raw: String(raw).trim() };
  }

  function normalizeClassName(raw) {
    if (raw == null || String(raw).trim() === "") {
      return { valid: false, value: "", grade: null, raw: "" };
    }
    const s = String(raw).trim().replace(/^lớp\s*/i, "").replace(/^lop\s*/i, "").replace(/\s+/g, "").replace("-", "/");
    if (CLASSES.includes(s)) {
      return { valid: true, value: s, grade: Number(s.split("/")[0]), raw: String(raw).trim() };
    }
    return { valid: false, value: s, grade: null, raw: String(raw).trim() };
  }

  function normalizePeriodId(raw) {
    if (raw == null || String(raw).trim() === "") return null;
    const rawTrim = String(raw).trim();
    const upper = rawTrim.toUpperCase();
    if (DEFAULT_PERIODS.some(p => p.id === upper)) return upper;
    const k = normKey(rawTrim);
    if (PERIOD_ALIASES[k]) return PERIOD_ALIASES[k];
    return rawTrim;
  }

  function normalizeLevelCode(raw) {
    if (raw == null || String(raw).trim() === "") return { valid: true, value: null };
    const rawTrim = String(raw).trim();
    const upper = rawTrim.toUpperCase();
    if (SUMMARY_LEVELS[upper]) return { valid: true, value: upper };
    const k = normKey(rawTrim);
    if (LEVEL_ALIASES[k]) return { valid: true, value: LEVEL_ALIASES[k] };
    return { valid: false, value: null, raw: rawTrim };
  }

  function parseScoreCell(raw, scale) {
    const maxScale = scale === 10 ? 10 : 100;
    if (raw === null || raw === undefined) {
      return { kind: "empty", value: null, exempt: false };
    }
    if (typeof raw === "boolean") {
      return { kind: "invalid", raw: String(raw), error: "Giá trị điểm không hợp lệ (boolean)" };
    }
    if (typeof raw === "number") {
      if (!Number.isFinite(raw)) return { kind: "invalid", raw: String(raw), error: "Điểm không phải số hợp lệ" };
      if (raw < 0 || raw > maxScale) {
        return { kind: "invalid", raw: String(raw), error: "Điểm " + raw + " ngoài thang 0–" + maxScale };
      }
      return { kind: "score", value: raw, exempt: false };
    }
    const s = String(raw).trim();
    if (!s || s === "-" || s === "—" || s === "–") {
      return { kind: "empty", value: null, exempt: false };
    }
    const nk = normKey(s);
    if (nk === "trong" || nk === "chuaco" || nk === "chuacham" || nk === "na" || nk === "null") {
      return { kind: "empty", value: null, exempt: false };
    }
    if (nk === "mien" || nk === "m" || nk === "exempt") {
      return { kind: "exempt", value: null, exempt: true };
    }
    const cleaned = s.replace(",", ".");
    if (!/^-?\d+(\.\d+)?$/.test(cleaned)) {
      return { kind: "invalid", raw: s, error: "Giá trị \"" + s + "\" không phải số, trống hoặc Miễn" };
    }
    const num = Number(cleaned);
    if (!Number.isFinite(num) || num < 0 || num > maxScale) {
      return { kind: "invalid", raw: s, error: "Điểm \"" + s + "\" ngoài thang 0–" + maxScale };
    }
    return { kind: "score", value: num, exempt: false };
  }

  function canonicalStringify(val) {
    if (val === null || typeof val !== "object") return JSON.stringify(val);
    if (Array.isArray(val)) return "[" + val.map(canonicalStringify).join(",") + "]";
    const keys = Object.keys(val).sort();
    return "{" + keys.map(k => JSON.stringify(k) + ":" + canonicalStringify(val[k])).join(",") + "}";
  }

  function fingerprint(obj) {
    const str = typeof obj === "string" ? obj : canonicalStringify(obj);
    let h1 = 0xdeadbeef ^ str.length, h2 = 0x41c6ce57 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
  }

  function formatDateTimeVN(iso) {
    if (!iso) return "Chưa cập nhật";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 16);
    const pad = n => String(n).padStart(2, "0");
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function seedRand(seed) {
    let x = seed;
    return () => {
      x = (x * 1103515245 + 12345) % 2147483648;
      return x / 2147483648;
    };
  }

  function generateSampleStudents() {
    const rnd = seedRand(20261223);
    const students = [];
    let id = 0;
    const classBase = {};
    CLASSES.forEach(c => {
      classBase[c] = 66 + rnd() * 16 - (c.startsWith("3") ? 3 : 0);
    });
    const topicBase = [4, 3, 0, -2, -4, 1, -6, 2];
    const ho = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Huỳnh", "Phan", "Vũ", "Võ", "Đặng", "Bùi", "Đỗ", "Hồ", "Ngô", "Dương", "Lý"];
    const dem = ["Văn", "Thị", "Minh", "Thanh", "Quốc", "Gia", "Khánh", "Ngọc", "Anh", "Hữu", "Đức", "Phương", "Thu", "Hồng", "Tuấn", "Hải"];
    const ten = ["An", "Bình", "Chi", "Dũng", "Giang", "Hà", "Hân", "Khang", "Linh", "Long", "Mai", "Nam", "Ngân", "Phúc", "Quân", "Sơn", "Thảo", "Trang", "Tuấn", "Vy", "Yến", "Đạt", "Huy", "Lan", "My", "Nhi", "Phát", "Quỳnh", "Tâm", "Trâm"];
    CLASSES.forEach((c, ci) => {
      const size = 33 + (ci < 708 - 33 * 21 ? 1 : 0);
      for (let k = 0; k < size && students.length < 708; k++) {
        id++;
        const ability = ((rnd() + rnd() + rnd()) / 3) * 34 - 17;
        const scores = TOPICS.map((t, ti) => Math.max(28, Math.min(99, Math.round(classBase[c] + ability + topicBase[ti] + (rnd() * 16 - 8)))));
        const hoten = ho[Math.floor(rnd() * ho.length)] + " " + dem[Math.floor(rnd() * dem.length)] + " " + ten[Math.floor(rnd() * ten.length)];
        students.push({
          ma: "HS" + String(id).padStart(3, "0"),
          ten: hoten,
          lop: c,
          khoi: Number(c.split("/")[0]),
          diem: scores
        });
      }
    });
    return students;
  }

  function createEmptyStore() {
    return {
      coreVersion: CORE_VERSION,
      mode: "trong",
      activeSchoolYear: "2026-2027",
      students: [],
      topicMeta: null,
      source002: { latest: null, byYear: {} },
      source003: { years: {} },
      importLog: []
    };
  }

  function createSampleStore() {
    const store = createEmptyStore();
    store.mode = "mau";
    store.students = generateSampleStudents();
    store.topicMeta = {
      sourceCode: "mau",
      sourceName: "Dữ liệu mẫu tự điền (8 chủ đề)",
      schoolYear: "2026-2027",
      updatedAt: null,
      packageHash: "sample-708-v1"
    };
    return store;
  }

  function normalizeStore(raw) {
    const base = createEmptyStore();
    if (!raw || typeof raw !== "object") return createSampleStore();
    base.coreVersion = CORE_VERSION;
    base.mode = ["mau", "that", "trong"].includes(raw.mode) ? raw.mode : "trong";
    base.activeSchoolYear = raw.activeSchoolYear || "2026-2027";
    if (Array.isArray(raw.students)) {
      base.students = raw.students.map(s => ({
        ma: String(s.ma || ""),
        ten: String(s.ten || ""),
        lop: String(s.lop || ""),
        khoi: Number(s.khoi) || Number(String(s.lop || "").split("/")[0]) || null,
        diem: Array.isArray(s.diem) ? s.diem.slice(0, 8).map(v => (v === "MIEN" ? "MIEN" : isFiniteNum(v) ? v : null)) : null
      })).filter(s => s.ma && CLASSES.includes(s.lop));
    }
    base.topicMeta = raw.topicMeta && typeof raw.topicMeta === "object" ? deepClone(raw.topicMeta) : null;
    if (raw.source002 && typeof raw.source002 === "object") {
      base.source002 = {
        latest: raw.source002.latest ? deepClone(raw.source002.latest) : null,
        byYear: raw.source002.byYear && typeof raw.source002.byYear === "object" ? deepClone(raw.source002.byYear) : {}
      };
    }
    if (raw.source003 && typeof raw.source003 === "object" && raw.source003.years && typeof raw.source003.years === "object") {
      base.source003 = { years: deepClone(raw.source003.years) };
    }
    if (Array.isArray(raw.importLog)) {
      base.importLog = deepClone(raw.importLog).slice(0, 60);
    }
    return base;
  }

  /* Di chuyển không phá hủy từ dữ liệu cũ bn008-data và bn008-sources */
  function migrateLegacyData(legacyData, legacySources) {
    let store;
    if (legacyData && typeof legacyData === "object" && Array.isArray(legacyData.students)) {
      store = createEmptyStore();
      if (legacyData.nguon === "mau") {
        store.mode = "mau";
        store.students = legacyData.students.map(s => ({
          ma: String(s.ma || ""),
          ten: String(s.ten || ""),
          lop: String(s.lop || ""),
          khoi: Number(String(s.lop || "").split("/")[0]) || null,
          diem: Array.isArray(s.diem) ? s.diem.map(v => (v === "MIEN" ? "MIEN" : isFiniteNum(v) ? v : null)) : null
        })).filter(s => s.ma && CLASSES.includes(s.lop));
        store.topicMeta = {
          sourceCode: "mau",
          sourceName: "Dữ liệu mẫu tự điền (8 chủ đề)",
          schoolYear: "2026-2027",
          updatedAt: null,
          packageHash: "sample-708-v1"
        };
      } else if (legacyData.nguon === "that" && legacyData.students.length) {
        store.mode = "that";
        store.students = legacyData.students.map(s => ({
          ma: String(s.ma || ""),
          ten: String(s.ten || ""),
          lop: String(s.lop || ""),
          khoi: Number(String(s.lop || "").split("/")[0]) || null,
          diem: Array.isArray(s.diem) ? s.diem.map(v => (v === "MIEN" ? "MIEN" : isFiniteNum(v) ? v : null)) : null
        })).filter(s => s.ma && CLASSES.includes(s.lop));
        store.topicMeta = {
          sourceCode: (legacyData.source && legacyData.source.productCode) || "legacy",
          sourceName: (legacyData.source && legacyData.source.productName) || "Dữ liệu 8 chủ đề đã nhập trước đó",
          schoolYear: legacyData.schoolYear || "2026-2027",
          updatedAt: legacyData.updatedAt || null,
          packageHash: fingerprint(store.students)
        };
      } else {
        store.mode = "trong";
      }
    } else {
      store = createSampleStore();
    }

    if (legacySources && typeof legacySources === "object") {
      Object.values(legacySources).forEach(pack => {
        if (!pack || !pack.source) return;
        try {
          if (pack.datasetType === "question-bank-summary" && pack.payload && pack.payload.totals) {
            const yr = normalizeSchoolYear(pack.schoolYear).value || "2026-2027";
            const entry = {
              source: pack.source,
              schoolYear: yr,
              generatedAt: pack.generatedAt || null,
              importedAt: pack.importedAt || pack.generatedAt || null,
              packageHash: fingerprint({ source: pack.source.productCode, schoolYear: yr, payload: pack.payload }),
              totals: pack.payload.totals,
              levels: pack.payload.levels || {},
              topics: pack.payload.topics || {},
              byGrade: Array.isArray(pack.payload.byGrade) ? pack.payload.byGrade : [],
              exams: Array.isArray(pack.payload.exams) ? pack.payload.exams : []
            };
            store.source002.byYear[yr] = entry;
            store.source002.latest = entry;
          } else if (pack.datasetType === "student-scores" && pack.source.productCode === "003" && pack.payload) {
            const yr = normalizeSchoolYear(pack.schoolYear).value || "2026-2027";
            if (!store.source003.years[yr]) {
              const stuMap = {};
              if (Array.isArray(pack.payload.students)) {
                pack.payload.students.forEach(s => {
                  const cl = normalizeClassName(s.lop);
                  if (s.ma && cl.valid) {
                    stuMap[String(s.ma)] = { ma: String(s.ma), ten: String(s.ten || ""), lop: cl.value, khoi: cl.grade, ky: s.ky || {} };
                  }
                });
              }
              store.source003.years[yr] = {
                source: pack.source,
                schoolYear: yr,
                generatedAt: pack.generatedAt || null,
                importedAt: pack.importedAt || pack.generatedAt || null,
                packageHash: fingerprint({ source: "003", schoolYear: yr, payload: pack.payload }),
                note: pack.payload.note || "",
                periods: Array.isArray(pack.payload.periods) && pack.payload.periods.length ? pack.payload.periods : deepClone(DEFAULT_PERIODS),
                totals: pack.payload.totals || { students: Object.keys(stuMap).length, classes: 0, scoredRecords: 0, exemptRecords: 0, emptyRecords: 0, avg10: null, avg100: null, byLevel: {} },
                students: stuMap
              };
            }
          }
        } catch (e) { /* Bỏ qua gói di chuyển lỗi nhưng giữ nguyên store */ }
      });
    }
    return store;
  }

  /* ================= CSV PARSER ================= */
  function detectCSVDelimiter(text) {
    const firstLine = String(text || "").replace(/^\uFEFF/, "").split(/\r?\n/)[0] || "";
    let inQ = false, commas = 0, semis = 0, tabs = 0;
    for (let i = 0; i < firstLine.length; i++) {
      const ch = firstLine[i];
      if (ch === '"') inQ = !inQ;
      else if (!inQ) {
        if (ch === ",") commas++;
        else if (ch === ";") semis++;
        else if (ch === "\t") tabs++;
      }
    }
    if (tabs > commas && tabs > semis) return "\t";
    if (semis > commas) return ";";
    return ",";
  }

  function parseCSV(text) {
    const clean = String(text || "").replace(/^\uFEFF/, "");
    const delim = detectCSVDelimiter(clean);
    const rows = [];
    let row = [], cell = "", quoted = false;
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i], next = clean[i + 1];
      if (quoted) {
        if (ch === '"' && next === '"') { cell += '"'; i++; }
        else if (ch === '"') quoted = false;
        else cell += ch;
      } else if (ch === '"') {
        quoted = true;
      } else if (ch === delim) {
        row.push(cell.trim());
        cell = "";
      } else if (ch === "\n") {
        row.push(cell.trim());
        if (row.some(v => v !== "")) rows.push(row);
        row = [];
        cell = "";
      } else if (ch !== "\r") {
        cell += ch;
      }
    }
    row.push(cell.trim());
    if (row.some(v => v !== "")) rows.push(row);
    return { delim, rows };
  }

  /* ================= CHUẨN HÓA & XEM TRƯỚC GÓI NHẬP ================= */
  function basePrepared(fileName) {
    return {
      ok: false,
      fatalError: null,
      kind: null,
      fileName: fileName || "",
      source: { productCode: "", productName: "", productVersion: "" },
      schema: null,
      schemaVersion: null,
      datasetType: null,
      schoolYear: null,
      generatedAt: null,
      packageHash: null,
      isReimport: false,
      stats: {
        totalRows: 0,
        validRows: 0,
        errorRows: 0,
        duplicateRows: 0,
        conflictRows: 0,
        newRecords: 0,
        updatedRecords: 0,
        unchangedRecords: 0,
        scoredCells: 0,
        emptyCells: 0,
        exemptCells: 0,
        classesCovered: []
      },
      errors: [],
      duplicates: [],
      conflicts: [],
      warnings: [],
      previewRows: [],
      normalizedPayload: null
    };
  }

  function prepare002Pack(j, fileName, currentStore) {
    const out = basePrepared(fileName);
    out.kind = "002";
    out.schema = SCHEMA_NAME;
    out.schemaVersion = Number(j.schemaVersion);
    out.datasetType = j.datasetType;
    out.source = {
      productCode: String(j.source.productCode || "002"),
      productName: String(j.source.productName || "Ngân hàng câu hỏi Tin học 3–5"),
      productVersion: String(j.source.productVersion || "")
    };
    if (out.source.productCode !== "002") {
      out.fatalError = `Gói question-bank-summary chỉ chấp nhận nguồn 002 (tệp ghi "${out.source.productCode}").`;
      return out;
    }
    const sy = normalizeSchoolYear(j.schoolYear);
    if (!sy.valid) {
      if (j.schoolYear) out.warnings.push(`Năm học "${j.schoolYear}" chưa đúng định dạng YYYY-YYYY, tạm ghi nhận 2026-2027.`);
      else out.warnings.push("Gói 002 chưa ghi năm học, tạm ghi nhận 2026-2027.");
      out.schoolYear = "2026-2027";
    } else {
      out.schoolYear = sy.value;
    }
    out.generatedAt = j.generatedAt || null;
    const p = j.payload || {};
    const t = p.totals || {};
    const reqFields = ["questions", "approved", "pending", "needFix", "exams"];
    const questions = Number(t.questions);
    const approved = t.approved == null ? 0 : Number(t.approved);
    const pending = t.pending == null ? 0 : Number(t.pending);
    const needFix = t.needFix == null ? 0 : Number(t.needFix);
    const exams = t.exams == null ? (Array.isArray(p.exams) ? p.exams.length : 0) : Number(t.exams);

    if (!Number.isFinite(questions) || questions < 0) {
      out.fatalError = "Gói 002 thiếu hoặc sai tổng số câu hỏi (payload.totals.questions).";
      return out;
    }
    for (const [k, v] of [["approved", approved], ["pending", pending], ["needFix", needFix], ["exams", exams]]) {
      if (!Number.isFinite(v) || v < 0) {
        out.fatalError = `Gói 002 có chỉ số không hợp lệ tại payload.totals.${k}.`;
        return out;
      }
    }
    if (approved + pending + needFix > questions) {
      out.warnings.push(`Tổng đã duyệt (${approved}) + chờ duyệt (${pending}) + cần sửa (${needFix}) lớn hơn tổng số câu (${questions}).`);
    }

    const byGrade = Array.isArray(p.byGrade)
      ? p.byGrade.map(g => ({
          grade: Number(g.grade),
          total: Number(g.total) || 0,
          approved: Number(g.approved) || 0,
          pending: Number(g.pending) || 0,
          needFix: Number(g.needFix) || 0,
          levels: g.levels && typeof g.levels === "object" ? deepClone(g.levels) : {},
          lessons: g.lessons && typeof g.lessons === "object" ? deepClone(g.lessons) : {},
          topics: g.topics && typeof g.topics === "object" ? deepClone(g.topics) : {}
        })).filter(g => [3, 4, 5].includes(g.grade))
      : [];

    const examList = Array.isArray(p.exams)
      ? p.exams.map(ex => ({
          code: String(ex.code || ""),
          type: String(ex.type || ""),
          period: String(ex.period || ""),
          grade: Number(ex.grade) || null,
          className: String(ex.className || ""),
          questionCount: Number(ex.questionCount) || 0,
          levelRatio: ex.levelRatio || null,
          createdAt: ex.createdAt || null,
          levels: ex.levels && typeof ex.levels === "object" ? deepClone(ex.levels) : {},
          lessons: ex.lessons && typeof ex.lessons === "object" ? deepClone(ex.lessons) : {}
        }))
      : [];

    const normalized = {
      source: out.source,
      schoolYear: out.schoolYear,
      generatedAt: out.generatedAt,
      totals: { questions, approved, pending, needFix, exams },
      levels: p.levels && typeof p.levels === "object" ? deepClone(p.levels) : {},
      topics: p.topics && typeof p.topics === "object" ? deepClone(p.topics) : {},
      byGrade,
      exams: examList
    };

    out.packageHash = fingerprint({
      productCode: "002",
      schoolYear: out.schoolYear,
      totals: normalized.totals,
      levels: normalized.levels,
      topics: normalized.topics,
      byGrade: normalized.byGrade,
      exams: normalized.exams
    });
    normalized.packageHash = out.packageHash;

    const existing = currentStore && currentStore.source002 && currentStore.source002.byYear && currentStore.source002.byYear[out.schoolYear];
    if (existing && existing.packageHash === out.packageHash) {
      out.isReimport = true;
      out.stats.unchangedRecords = 1;
      out.warnings.push("Gói 002 này trùng khớp với gói đã nhập — nhập lại không nhân đôi dữ liệu và không ghi đè nguồn khác.");
    } else if (existing) {
      out.stats.updatedRecords = 1;
      out.conflicts.push({
        ma: "002-" + out.schoolYear,
        field: "Ngân hàng 002 (" + out.schoolYear + ")",
        existing: `${existing.totals.questions} câu · ${existing.totals.exams} bộ đề`,
        incoming: `${questions} câu · ${exams} bộ đề`,
        message: "Cập nhật thống kê nguồn 002 năm " + out.schoolYear + " (không ảnh hưởng 003 hay dữ liệu 8 chủ đề)."
      });
    } else {
      out.stats.newRecords = 1;
    }

    out.stats.totalRows = questions;
    out.stats.validRows = questions;
    out.stats.conflictRows = out.conflicts.length;
    out.stats.qbankTotals = normalized.totals;
    out.previewRows = byGrade.map(g => ({
      khoi: "Khối " + g.grade,
      tong: g.total,
      daDuyet: g.approved,
      choDuyet: g.pending,
      canSua: g.needFix
    }));
    out.normalizedPayload = normalized;
    out.ok = true;
    return out;
  }

  function prepare003Pack(j, fileName, currentStore) {
    const out = basePrepared(fileName);
    out.kind = "003";
    out.schema = SCHEMA_NAME;
    out.schemaVersion = Number(j.schemaVersion);
    out.datasetType = j.datasetType;
    out.source = {
      productCode: String(j.source.productCode || "003"),
      productName: String(j.source.productName || "Sổ đánh giá Tin học"),
      productVersion: String(j.source.productVersion || "")
    };
    const sy = normalizeSchoolYear(j.schoolYear);
    if (!sy.valid) {
      out.fatalError = `Gói 003 thiếu hoặc sai định dạng năm học ("${j.schoolYear || ""}"). Cần dạng YYYY-YYYY (ví dụ 2026-2027).`;
      return out;
    }
    out.schoolYear = sy.value;
    out.generatedAt = j.generatedAt || null;

    const p = j.payload || {};
    const rawStudents = Array.isArray(p.students) ? p.students : (Array.isArray(p.records) ? p.records : null);
    if (!rawStudents) {
      out.fatalError = "Gói 003 thiếu danh sách học sinh (payload.students).";
      return out;
    }

    const periods = Array.isArray(p.periods) && p.periods.length
      ? p.periods.map(pr => ({
          id: normalizePeriodId(pr.id) || String(pr.id || ""),
          ten: String(pr.ten || pr.id || ""),
          coDiem: Boolean(pr.coDiem)
        })).filter(pr => pr.id)
      : deepClone(DEFAULT_PERIODS);

    const periodMap = {};
    periods.forEach(pr => { periodMap[pr.id] = pr; });

    const seenIds = {};
    const studentsMap = {};
    const classesSet = new Set();
    let scoredCount = 0, exemptCount = 0, emptyCount = 0, sum10 = 0, sum100 = 0;
    const byLevel = {};
    const existingYear = currentStore && currentStore.source003 && currentStore.source003.years && currentStore.source003.years[out.schoolYear];
    const existingStudents = existingYear && existingYear.students ? existingYear.students : {};

    out.stats.totalRows = rawStudents.length;

    rawStudents.forEach((row, idx) => {
      const rowNum = idx + 1;
      if (!row || typeof row !== "object") {
        out.errors.push({ row: rowNum, ma: "", ten: "", field: "dòng", message: "Bản ghi không phải đối tượng hợp lệ." });
        return;
      }
      const ma = String(row.ma || row.id || "").trim();
      const ten = String(row.ten || row.hoten || row.name || "").trim();
      const cls = normalizeClassName(row.lop || row.class);

      if (!ma) {
        out.errors.push({ row: rowNum, ma: "", ten, field: "mã học sinh", message: "Thiếu mã học sinh." });
        return;
      }
      if (!cls.valid) {
        out.errors.push({ row: rowNum, ma, ten, field: "lớp", message: `Lớp "${row.lop || ""}" không thuộc 21 lớp khối 3–5.` });
        return;
      }
      if (!ten) {
        out.warnings.push(`Dòng ${rowNum} (${ma}): thiếu họ tên học sinh.`);
      }
      if (seenIds[ma]) {
        out.duplicates.push({
          row: rowNum,
          firstRow: seenIds[ma].row,
          ma,
          ten,
          lop: cls.value,
          message: `Trùng mã học sinh "${ma}" (đã xuất hiện ở dòng ${seenIds[ma].row}: ${seenIds[ma].ten} · ${seenIds[ma].lop}). Giữ bản ghi hợp lệ đầu tiên.`
        });
        return;
      }
      seenIds[ma] = { row: rowNum, ten, lop: cls.value };

      const rawKy = row.ky && typeof row.ky === "object" ? row.ky : {};
      const parsedKy = {};
      let rowHasInvalidScore = false;

      const kyKeys = Array.from(new Set([...periods.map(pr => pr.id), ...Object.keys(rawKy)]));
      kyKeys.forEach(kRaw => {
        const pid = normalizePeriodId(kRaw);
        const rec = rawKy[kRaw] || rawKy[pid];
        const pMeta = periodMap[pid] || { id: pid, ten: (rec && rec.ten) || pid, coDiem: true };
        if (!rec || typeof rec !== "object") {
          parsedKy[pid] = { ten: pMeta.ten, diem10: null, diem100: null, muc: null, mucTen: null, mien: false, nguon: null };
          emptyCount++;
          return;
        }
        const lvl = normalizeLevelCode(rec.muc);
        if (!lvl.valid) {
          out.errors.push({ row: rowNum, ma, ten, field: `kỳ ${pid} (mức)`, message: `Mức đánh giá "${rec.muc}" không hợp lệ.` });
          rowHasInvalidScore = true;
          return;
        }
        const d10Parsed = parseScoreCell(rec.diem10, 10);
        const d100Parsed = parseScoreCell(rec.diem100, 100);
        const isExempt = Boolean(rec.mien) || lvl.value === "MIEN" || d10Parsed.exempt || d100Parsed.exempt;

        if (d10Parsed.kind === "invalid") {
          out.errors.push({ row: rowNum, ma, ten, field: `kỳ ${pid} (điểm thang 10)`, message: d10Parsed.error });
          rowHasInvalidScore = true;
          return;
        }
        if (d100Parsed.kind === "invalid") {
          out.errors.push({ row: rowNum, ma, ten, field: `kỳ ${pid} (điểm quy đổi 100)`, message: d100Parsed.error });
          rowHasInvalidScore = true;
          return;
        }

        if (isExempt) {
          if (d10Parsed.kind === "score" || d100Parsed.kind === "score") {
            out.warnings.push(`Dòng ${rowNum} (${ma} · ${pid}): học sinh diện Miễn nhưng có ghi điểm số — Bộ Não giữ nguyên trạng thái Miễn và không tính điểm số.`);
          }
          parsedKy[pid] = {
            ten: rec.ten || pMeta.ten,
            diem10: null,
            diem100: null,
            muc: "MIEN",
            mucTen: SUMMARY_LEVELS.MIEN,
            mien: true,
            nguon: rec.nguon || null
          };
          exemptCount++;
          byLevel.MIEN = (byLevel.MIEN || 0) + 1;
          return;
        }

        let diem10 = d10Parsed.kind === "score" ? d10Parsed.value : null;
        let diem100 = d100Parsed.kind === "score" ? d100Parsed.value : null;
        if (diem10 !== null && diem100 === null) diem100 = round1(diem10 * 10);
        else if (diem10 === null && diem100 !== null) diem10 = round1(diem100 / 10);
        else if (diem10 !== null && diem100 !== null && Math.abs(diem10 * 10 - diem100) > 0.5) {
          out.errors.push({
            row: rowNum, ma, ten, field: `kỳ ${pid} (thang điểm)`,
            message: `Điểm thang 10 (${diem10}) không khớp quy đổi thang 100 (${diem100}).`
          });
          rowHasInvalidScore = true;
          return;
        }

        if (diem10 !== null) {
          scoredCount++;
          sum10 += diem10;
          sum100 += diem100;
        } else {
          emptyCount++;
        }
        const mucCode = lvl.value;
        if (mucCode) byLevel[mucCode] = (byLevel[mucCode] || 0) + 1;

        parsedKy[pid] = {
          ten: rec.ten || pMeta.ten,
          diem10,
          diem100,
          muc: mucCode,
          mucTen: mucCode ? (rec.mucTen || SUMMARY_LEVELS[mucCode] || mucCode) : null,
          mien: false,
          nguon: rec.nguon || null
        };
      });

      if (rowHasInvalidScore) return;

      const stuObj = { ma, ten, lop: cls.value, khoi: cls.grade, ky: parsedKy };
      studentsMap[ma] = stuObj;
      classesSet.add(cls.value);

      // Kiểm tra xung đột với dữ liệu hiện có cùng năm học
      const prev = existingStudents[ma];
      if (prev) {
        if (prev.lop !== stuObj.lop) {
          out.conflicts.push({
            ma, field: "lớp", existing: prev.lop, incoming: stuObj.lop,
            message: `Học sinh ${ma} (${ten}) đổi lớp từ ${prev.lop} sang ${stuObj.lop} trong năm ${out.schoolYear}.`
          });
        }
        if (prev.ten && stuObj.ten && norm(prev.ten) !== norm(stuObj.ten)) {
          out.conflicts.push({
            ma, field: "họ tên", existing: prev.ten, incoming: stuObj.ten,
            message: `Học sinh ${ma} khác họ tên: hiện có "${prev.ten}", tệp nhập "${stuObj.ten}".`
          });
        }
        if (canonicalStringify(prev) === canonicalStringify(stuObj)) {
          out.stats.unchangedRecords++;
        } else {
          out.stats.updatedRecords++;
        }
      } else {
        out.stats.newRecords++;
      }
    });

    const validList = Object.values(studentsMap);
    const normalized = {
      source: out.source,
      schoolYear: out.schoolYear,
      generatedAt: out.generatedAt,
      note: p.note || "Điểm kiểm tra định kỳ thang 10 quy đổi ×10 kèm mức đánh giá từng kỳ; giữ nguyên điểm trống và Miễn; không tự tạo điểm 8 chủ đề.",
      periods,
      totals: {
        students: validList.length,
        classes: classesSet.size,
        scoredRecords: scoredCount,
        exemptRecords: exemptCount,
        emptyRecords: emptyCount,
        avg10: scoredCount ? round1(sum10 / scoredCount) : null,
        avg100: scoredCount ? round1(sum100 / scoredCount) : null,
        byLevel
      },
      students: studentsMap
    };

    out.packageHash = fingerprint({
      productCode: "003",
      schoolYear: out.schoolYear,
      periods: normalized.periods,
      students: normalized.students
    });
    normalized.packageHash = out.packageHash;

    if (existingYear && existingYear.packageHash === out.packageHash) {
      out.isReimport = true;
      out.warnings.push("Gói 003 năm " + out.schoolYear + " trùng khớp hoàn toàn với gói đã nhập — nhập lại không nhân đôi hồ sơ và không ghi đè nguồn khác.");
    }

    out.stats.validRows = validList.length;
    out.stats.errorRows = out.errors.length;
    out.stats.duplicateRows = out.duplicates.length;
    out.stats.conflictRows = out.conflicts.length;
    out.stats.scoredCells = scoredCount;
    out.stats.emptyCells = emptyCount;
    out.stats.exemptCells = exemptCount;
    out.stats.classesCovered = Array.from(classesSet).sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
    out.previewRows = validList.slice(0, 8);
    out.normalizedPayload = normalized;
    out.ok = validList.length > 0;
    if (!out.ok && !out.fatalError) {
      out.fatalError = "Không có hồ sơ học sinh hợp lệ nào trong gói 003 sau khi kiểm tra.";
    }
    return out;
  }

  function prepareTopics8Records(rawRows, meta, fileName, currentStore) {
    const out = basePrepared(fileName);
    out.kind = "topics8";
    out.schema = meta.schema || "csv";
    out.schemaVersion = meta.schemaVersion || null;
    out.datasetType = "student-scores";
    out.source = meta.source || { productCode: "csv", productName: "Tệp điểm 8 chủ đề", productVersion: "" };
    const sy = normalizeSchoolYear(meta.schoolYear);
    out.schoolYear = sy.valid ? sy.value : "2026-2027";
    if (meta.schoolYear && !sy.valid) {
      out.warnings.push(`Năm học "${meta.schoolYear}" chưa đúng dạng YYYY-YYYY, tạm ghi nhận 2026-2027.`);
    }
    out.generatedAt = meta.generatedAt || null;
    const scale = meta.scale === 10 ? 10 : 100;

    const seenIds = {};
    const validList = [];
    const classesSet = new Set();
    let scoredCells = 0, emptyCells = 0, exemptCells = 0;

    const existingMap = {};
    if (currentStore && Array.isArray(currentStore.students) && currentStore.mode === "that") {
      currentStore.students.forEach(s => { existingMap[s.ma] = s; });
    }

    out.stats.totalRows = rawRows.length;

    rawRows.forEach((row, idx) => {
      const rowNum = row._rowNum || (idx + 1);
      const ma = String(row.ma || "").trim();
      const ten = String(row.ten || "").trim();
      const cls = normalizeClassName(row.lop);
      if (!ma) {
        out.errors.push({ row: rowNum, ma: "", ten, field: "mã học sinh", message: "Thiếu mã học sinh." });
        return;
      }
      if (!cls.valid) {
        out.errors.push({ row: rowNum, ma, ten, field: "lớp", message: `Lớp "${row.lop || ""}" không thuộc 21 lớp khối 3–5.` });
        return;
      }
      if (seenIds[ma]) {
        out.duplicates.push({
          row: rowNum,
          firstRow: seenIds[ma].row,
          ma,
          ten,
          lop: cls.value,
          message: `Trùng mã học sinh "${ma}" (đã xuất hiện ở dòng ${seenIds[ma].row}). Giữ bản ghi đầu tiên.`
        });
        return;
      }
      seenIds[ma] = { row: rowNum, ten, lop: cls.value };

      const rawDiem = Array.isArray(row.diem) ? row.diem : [];
      if (rawDiem.length !== 8) {
        out.errors.push({ row: rowNum, ma, ten, field: "điểm 8 chủ đề", message: `Cần đủ 8 cột điểm chủ đề (hiện có ${rawDiem.length}).` });
        return;
      }

      const parsedDiem = [];
      let bad = false;
      for (let ti = 0; ti < 8; ti++) {
        const cell = parseScoreCell(rawDiem[ti], scale);
        if (cell.kind === "invalid") {
          out.errors.push({ row: rowNum, ma, ten, field: TOPICS[ti], message: cell.error });
          bad = true;
          break;
        }
        if (cell.kind === "exempt") {
          parsedDiem.push("MIEN");
          exemptCells++;
        } else if (cell.kind === "empty") {
          parsedDiem.push(null);
          emptyCells++;
        } else {
          const val = scale === 10 ? round1(cell.value * 10) : cell.value;
          parsedDiem.push(val);
          scoredCells++;
        }
      }
      if (bad) return;

      const stu = { ma, ten, lop: cls.value, khoi: cls.grade, diem: parsedDiem };
      validList.push(stu);
      classesSet.add(cls.value);

      const prev = existingMap[ma];
      if (prev) {
        if (prev.lop !== stu.lop) {
          out.conflicts.push({
            ma, field: "lớp", existing: prev.lop, incoming: stu.lop,
            message: `Học sinh ${ma} đổi lớp từ ${prev.lop} sang ${stu.lop}.`
          });
        }
        if (prev.ten && stu.ten && norm(prev.ten) !== norm(stu.ten)) {
          out.conflicts.push({
            ma, field: "họ tên", existing: prev.ten, incoming: stu.ten,
            message: `Học sinh ${ma} khác họ tên: hiện có "${prev.ten}", tệp nhập "${stu.ten}".`
          });
        }
        if (canonicalStringify(prev) === canonicalStringify(stu)) out.stats.unchangedRecords++;
        else out.stats.updatedRecords++;
      } else {
        out.stats.newRecords++;
      }
    });

    out.packageHash = fingerprint({ kind: "topics8", schoolYear: out.schoolYear, students: validList });
    if (currentStore && currentStore.topicMeta && currentStore.topicMeta.packageHash === out.packageHash && currentStore.mode === "that") {
      out.isReimport = true;
      out.warnings.push("Tệp điểm 8 chủ đề này trùng khớp với gói đã nhập — nhập lại không nhân đôi hồ sơ và không ghi đè nguồn 002/003.");
    }

    out.stats.validRows = validList.length;
    out.stats.errorRows = out.errors.length;
    out.stats.duplicateRows = out.duplicates.length;
    out.stats.conflictRows = out.conflicts.length;
    out.stats.scoredCells = scoredCells;
    out.stats.emptyCells = emptyCells;
    out.stats.exemptCells = exemptCells;
    out.stats.classesCovered = Array.from(classesSet).sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
    out.previewRows = validList.slice(0, 8);
    out.normalizedPayload = {
      source: out.source,
      schoolYear: out.schoolYear,
      generatedAt: out.generatedAt,
      packageHash: out.packageHash,
      students: validList
    };
    out.ok = validList.length > 0;
    if (!out.ok && !out.fatalError) {
      out.fatalError = "Không có dòng hợp lệ nào sau khi kiểm tra cấu trúc, lớp, mã học sinh và thang điểm.";
    }
    return out;
  }

  function preparePeriodicCSV(rows, head, fileName, currentStore) {
    const out = basePrepared(fileName);
    out.kind = "003";
    out.schema = "csv";
    out.datasetType = "student-scores";
    out.source = { productCode: "003", productName: "CSV Sổ đánh giá định kỳ", productVersion: "csv" };

    const findCol = aliases => head.findIndex(h => aliases.includes(h));
    const iMa = findCol(["ma", "id", "mahocsinh", "mahs"]);
    const iTen = findCol(["ten", "hoten", "hovaten", "name"]);
    const iLop = findCol(["lop", "class", "tenlop"]);
    const iNam = findCol(["namhoc", "schoolyear", "nam"]);
    const iKy = findCol(["ky", "ki", "period", "hocky", "dot"]);
    const iDiem10 = findCol(["diem10", "diem", "diemdinhky", "diemkt", "score10"]);
    const iDiem100 = findCol(["diem100", "quydoi100", "score100"]);
    const iMuc = findCol(["muc", "mucdanhgia", "xeploai", "level"]);
    const iMien = findCol(["mien", "exempt"]);
    const iNguon = findCol(["nguon", "nguondiem"]);

    if (iMa < 0 || iLop < 0) {
      out.fatalError = "CSV định kỳ thiếu cột bắt buộc: ma (mã học sinh) và lop (lớp).";
      return out;
    }

    const yearsBucket = {};
    const seenRowKeys = {};
    const classesSet = new Set();
    let scoredCount = 0, exemptCount = 0, emptyCount = 0;

    out.stats.totalRows = rows.length - 1;

    for (let r = 1; r < rows.length; r++) {
      const c = rows[r];
      const rowNum = r + 1;
      const ma = String(c[iMa] || "").trim();
      const ten = iTen >= 0 ? String(c[iTen] || "").trim() : "";
      const cls = normalizeClassName(c[iLop]);
      const syRaw = iNam >= 0 ? c[iNam] : "2026-2027";
      const sy = normalizeSchoolYear(syRaw || "2026-2027");
      const pid = iKy >= 0 ? normalizePeriodId(c[iKy] || "CKHKI") : "CKHKI";

      if (!ma) { out.errors.push({ row: rowNum, ma: "", ten, field: "mã học sinh", message: "Thiếu mã học sinh." }); continue; }
      if (!cls.valid) { out.errors.push({ row: rowNum, ma, ten, field: "lớp", message: `Lớp "${c[iLop] || ""}" không thuộc 21 lớp khối 3–5.` }); continue; }
      if (!sy.valid) { out.errors.push({ row: rowNum, ma, ten, field: "năm học", message: `Năm học "${syRaw}" không đúng định dạng YYYY-YYYY.` }); continue; }

      const dupKey = `${sy.value}|${ma}|${pid}`;
      if (seenRowKeys[dupKey]) {
        out.duplicates.push({
          row: rowNum, firstRow: seenRowKeys[dupKey], ma, ten, lop: cls.value,
          message: `Trùng bản ghi (${ma} · ${sy.value} · ${pid}) với dòng ${seenRowKeys[dupKey]}. Giữ bản ghi đầu tiên.`
        });
        continue;
      }
      seenRowKeys[dupKey] = rowNum;

      const d10Parsed = iDiem10 >= 0 ? parseScoreCell(c[iDiem10], 10) : { kind: "empty", value: null, exempt: false };
      const d100Parsed = iDiem100 >= 0 ? parseScoreCell(c[iDiem100], 100) : { kind: "empty", value: null, exempt: false };
      const lvl = iMuc >= 0 ? normalizeLevelCode(c[iMuc]) : { valid: true, value: null };
      const mienCol = iMien >= 0 ? normKey(c[iMien]) : "";
      const isExempt = ["true", "1", "co", "x", "mien", "yes"].includes(mienCol) || lvl.value === "MIEN" || d10Parsed.exempt || d100Parsed.exempt;

      if (!lvl.valid) { out.errors.push({ row: rowNum, ma, ten, field: "mức đánh giá", message: `Mức "${c[iMuc]}" không hợp lệ.` }); continue; }
      if (d10Parsed.kind === "invalid") { out.errors.push({ row: rowNum, ma, ten, field: "điểm thang 10", message: d10Parsed.error }); continue; }
      if (d100Parsed.kind === "invalid") { out.errors.push({ row: rowNum, ma, ten, field: "điểm quy đổi 100", message: d100Parsed.error }); continue; }

      let diem10 = null, diem100 = null, muc = lvl.value;
      if (isExempt) {
        muc = "MIEN";
        exemptCount++;
      } else {
        diem10 = d10Parsed.kind === "score" ? d10Parsed.value : null;
        diem100 = d100Parsed.kind === "score" ? d100Parsed.value : null;
        if (diem10 !== null && diem100 === null) diem100 = round1(diem10 * 10);
        else if (diem10 === null && diem100 !== null) diem10 = round1(diem100 / 10);
        else if (diem10 !== null && diem100 !== null && Math.abs(diem10 * 10 - diem100) > 0.5) {
          out.errors.push({ row: rowNum, ma, ten, field: "thang điểm", message: `Điểm thang 10 (${diem10}) không khớp thang 100 (${diem100}).` });
          continue;
        }
        if (diem10 !== null) scoredCount++; else emptyCount++;
      }

      if (!yearsBucket[sy.value]) yearsBucket[sy.value] = {};
      if (!yearsBucket[sy.value][ma]) {
        yearsBucket[sy.value][ma] = { ma, ten, lop: cls.value, khoi: cls.grade, ky: {} };
      } else if (yearsBucket[sy.value][ma].lop !== cls.value) {
        out.conflicts.push({
          ma, field: "lớp", existing: yearsBucket[sy.value][ma].lop, incoming: cls.value,
          message: `Học sinh ${ma} có 2 lớp khác nhau trong cùng năm ${sy.value}: ${yearsBucket[sy.value][ma].lop} và ${cls.value}.`
        });
      }
      const pDef = DEFAULT_PERIODS.find(p => p.id === pid) || { id: pid, ten: pid, coDiem: true };
      yearsBucket[sy.value][ma].ky[pid] = {
        ten: pDef.ten,
        diem10,
        diem100,
        muc,
        mucTen: muc ? (SUMMARY_LEVELS[muc] || muc) : null,
        mien: isExempt,
        nguon: iNguon >= 0 ? (c[iNguon] || "csv") : "csv"
      };
      classesSet.add(cls.value);
    }

    const yearKeys = Object.keys(yearsBucket).sort();
    if (!yearKeys.length) {
      out.fatalError = "Không có dòng dữ liệu định kỳ hợp lệ nào trong tệp CSV.";
      return out;
    }

    const multiYearPayloads = {};
    yearKeys.forEach(yr => {
      const stuMap = yearsBucket[yr];
      let sc = 0, ex = 0, em = 0, s10 = 0, s100 = 0;
      const byLvl = {};
      const clsSet = new Set();
      Object.values(stuMap).forEach(st => {
        clsSet.add(st.lop);
        Object.values(st.ky).forEach(rec => {
          if (rec.mien) { ex++; byLvl.MIEN = (byLvl.MIEN || 0) + 1; }
          else if (isFiniteNum(rec.diem10)) { sc++; s10 += rec.diem10; s100 += rec.diem100; if (rec.muc) byLvl[rec.muc] = (byLvl[rec.muc] || 0) + 1; }
          else { em++; if (rec.muc) byLvl[rec.muc] = (byLvl[rec.muc] || 0) + 1; }
        });
      });
      const yPayload = {
        source: out.source,
        schoolYear: yr,
        generatedAt: new Date().toISOString(),
        note: "Nhập từ CSV định kỳ — giữ nguyên điểm trống và Miễn, tách biệt với điểm 8 chủ đề.",
        periods: deepClone(DEFAULT_PERIODS),
        totals: {
          students: Object.keys(stuMap).length,
          classes: clsSet.size,
          scoredRecords: sc,
          exemptRecords: ex,
          emptyRecords: em,
          avg10: sc ? round1(s10 / sc) : null,
          avg100: sc ? round1(s100 / sc) : null,
          byLevel: byLvl
        },
        students: stuMap
      };
      yPayload.packageHash = fingerprint({ productCode: "003", schoolYear: yr, students: stuMap });
      multiYearPayloads[yr] = yPayload;
    });

    out.schoolYear = yearKeys[yearKeys.length - 1];
    out.packageHash = fingerprint({ kind: "003-csv", years: multiYearPayloads });
    const firstYearMap = multiYearPayloads[out.schoolYear].students;
    const totalUniqueStudents = yearKeys.reduce((acc, yr) => acc + Object.keys(multiYearPayloads[yr].students).length, 0);

    // Check re-import across all years
    const allSame = yearKeys.every(yr => {
      const exY = currentStore && currentStore.source003 && currentStore.source003.years && currentStore.source003.years[yr];
      return exY && exY.packageHash === multiYearPayloads[yr].packageHash;
    });
    if (allSame) {
      out.isReimport = true;
      out.warnings.push("Tệp CSV định kỳ trùng khớp với dữ liệu đã nhập — nhập lại không nhân đôi bản ghi.");
    }

    out.stats.validRows = totalUniqueStudents;
    out.stats.errorRows = out.errors.length;
    out.stats.duplicateRows = out.duplicates.length;
    out.stats.conflictRows = out.conflicts.length;
    out.stats.scoredCells = scoredCount;
    out.stats.emptyCells = emptyCount;
    out.stats.exemptCells = exemptCount;
    out.stats.classesCovered = Array.from(classesSet).sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
    out.previewRows = Object.values(firstYearMap).slice(0, 8);
    out.normalizedPayload = { multiYear: multiYearPayloads, schoolYear: out.schoolYear, packageHash: out.packageHash };
    out.ok = true;
    return out;
  }

  function prepareImport(rawText, fileName, currentStore) {
    const out = basePrepared(fileName);
    const trimmed = String(rawText || "").replace(/^\uFEFF/, "").trim();
    if (!trimmed) {
      out.fatalError = "Tệp rỗng, không có dữ liệu để nhập.";
      return out;
    }

    const looksJson = (fileName && fileName.toLowerCase().endsWith(".json")) || trimmed.startsWith("{") || trimmed.startsWith("[");
    if (looksJson) {
      let j;
      try {
        j = JSON.parse(trimmed);
      } catch (err) {
        out.fatalError = "Tệp JSON không đúng cú pháp: " + err.message;
        return out;
      }

      // 1. Bản sao lưu Mạch Ngọc
      if (j && j.schema === BACKUP_SCHEMA && j.store) {
        out.kind = "backup";
        out.schema = BACKUP_SCHEMA;
        out.schemaVersion = Number(j.schemaVersion) || 2;
        out.source = { productCode: "backup", productName: "Bản sao lưu Mạch Ngọc", productVersion: String(out.schemaVersion) };
        out.generatedAt = j.exportedAt || null;
        const normStore = normalizeStore(j.store);
        out.schoolYear = normStore.activeSchoolYear;
        out.packageHash = fingerprint(normStore);
        out.normalizedPayload = normStore;
        out.stats.totalRows = normStore.students.length + Object.values(normStore.source003.years).reduce((s, y) => s + Object.keys(y.students || {}).length, 0);
        out.stats.validRows = out.stats.totalRows;
        out.ok = true;
        return out;
      }

      // 2. Gói chuẩn tule-bo-nao
      if (j && j.schema === SCHEMA_NAME) {
        const ver = Number(j.schemaVersion);
        if (!Number.isInteger(ver) || ver < 1) {
          out.fatalError = `Gói tule-bo-nao thiếu hoặc sai schemaVersion ("${j.schemaVersion}").`;
          return out;
        }
        if (ver > SUPPORTED_SCHEMA_VERSION) {
          out.fatalError = `Gói chuẩn tule-bo-nao v${ver} mới hơn Bộ Não hiện tại (hỗ trợ v${SUPPORTED_SCHEMA_VERSION}).`;
          return out;
        }
        if (!j.source || !j.source.productCode || !j.datasetType || !j.payload) {
          out.fatalError = "Gói tule-bo-nao thiếu thông tin bắt buộc (source.productCode, datasetType hoặc payload).";
          return out;
        }
        const pCode = String(j.source.productCode).trim();
        if (j.datasetType === "question-bank-summary") {
          return prepare002Pack(j, fileName, currentStore);
        }
        if (j.datasetType === "student-scores") {
          const arr = j.payload.students || j.payload.records || [];
          const is003Periodic = pCode === "003" || (Array.isArray(arr) && arr.some(x => x && (x.ky || x.periods || x.diem10 !== undefined) && !Array.isArray(x.diem)));
          if (is003Periodic) {
            return prepare003Pack(j, fileName, currentStore);
          }
          // Gói 8 chủ đề student-scores (nếu chỉ nhận nguồn đã phép trong Pha 1: 003 không chế 8 chủ đề; nguồn khác báo rõ)
          const rawRows = (Array.isArray(arr) ? arr : []).map((s, idx) => ({
            _rowNum: idx + 1,
            ma: s && (s.ma || s.id),
            ten: s && (s.ten || s.hoten || s.name),
            lop: s && (s.lop || s.class),
            diem: s && (s.diem || s.scores)
          }));
          return prepareTopics8Records(rawRows, {
            schema: SCHEMA_NAME,
            schemaVersion: ver,
            source: j.source,
            schoolYear: j.schoolYear,
            generatedAt: j.generatedAt,
            scale: j.payload.scale === 10 ? 10 : 100
          }, fileName, currentStore);
        }
        out.fatalError = `Bộ Não Pha 1 chưa mở loại dữ liệu "${j.datasetType}" từ nguồn ${pCode}. Hiện chỉ hỗ trợ 002 Ngân hàng câu hỏi và 003 Sổ đánh giá Tin học.`;
        return out;
      }

      // 3. JSON danh sách học sinh 8 chủ đề (tương thích ngược)
      const list = Array.isArray(j) ? j : (j && Array.isArray(j.students) ? j.students : null);
      if (list) {
        const rawRows = list.map((s, idx) => ({
          _rowNum: idx + 1,
          ma: s && (s.ma || s.id),
          ten: s && (s.ten || s.hoten || s.name),
          lop: s && (s.lop || s.class),
          diem: s && (s.diem || s.scores)
        }));
        return prepareTopics8Records(rawRows, {
          schema: "legacy-json",
          source: (j && j.source) || { productCode: "json", productName: "Tệp JSON 8 chủ đề", productVersion: "" },
          schoolYear: j && j.schoolYear,
          generatedAt: j && j.generatedAt,
          scale: j && j.scale === 10 ? 10 : 100
        }, fileName, currentStore);
      }

      out.fatalError = "Tệp JSON không phải gói chuẩn tule-bo-nao, bản sao lưu Mạch Ngọc hoặc danh sách học sinh hợp lệ.";
      return out;
    }

    // 4. CSV
    const { rows } = parseCSV(trimmed);
    if (rows.length < 2) {
      out.fatalError = "Tệp CSV cần ít nhất 1 dòng tiêu đề và 1 dòng dữ liệu.";
      return out;
    }
    const head = rows[0].map(normKey);
    const findCol = aliases => head.findIndex(h => aliases.includes(h));
    const iMa = findCol(["ma", "id", "mahocsinh", "mahs"]);
    const iTen = findCol(["ten", "hoten", "hovaten", "name"]);
    const iLop = findCol(["lop", "class", "tenlop"]);
    const iNam = findCol(["namhoc", "schoolyear", "nam"]);
    const iKy = findCol(["ky", "ki", "period", "hocky", "dot"]);
    const iDiem10 = findCol(["diem10", "diem", "diemdinhky", "diemkt", "score10"]);

    if (iMa < 0 || iLop < 0) {
      out.fatalError = "CSV thiếu cột bắt buộc: ma (mã học sinh) và lop (lớp).";
      return out;
    }

    // Nếu CSV có cột kỳ / điểm định kỳ và không có đủ 8 cột chủ đề -> xử lý như CSV định kỳ 003
    const topicIdx = TOPICS.map(t => head.indexOf(normKey(t)));
    const hasAllTopicHeaders = topicIdx.every(i => i >= 0);
    if (!hasAllTopicHeaders && (iKy >= 0 || iDiem10 >= 0)) {
      return preparePeriodicCSV(rows, head, fileName, currentStore);
    }

    // CSV 8 chủ đề
    const detectedSchoolYear = iNam >= 0 && rows[1] && rows[1][iNam] ? rows[1][iNam] : null;
    const rawRows = [];
    for (let r = 1; r < rows.length; r++) {
      const c = rows[r];
      const diem = hasAllTopicHeaders
        ? topicIdx.map(i => (i < c.length ? c[i] : ""))
        : c.slice(iLop + 1, iLop + 9);
      rawRows.push({
        _rowNum: r + 1,
        ma: c[iMa] || "",
        ten: iTen >= 0 ? (c[iTen] || "") : "",
        lop: c[iLop] || "",
        diem
      });
    }
    return prepareTopics8Records(rawRows, {
      schema: "csv",
      source: { productCode: "csv", productName: "Tệp CSV điểm 8 chủ đề", productVersion: "csv" },
      schoolYear: detectedSchoolYear,
      generatedAt: new Date().toISOString(),
      scale: 100
    }, fileName, currentStore);
  }

  /* ================= XÁC NHẬN NHẬP + SAO LƯU + HOÀN TÁC ================= */
  function createBackupSnapshot(store, reason) {
    return {
      id: "bk-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
      createdAt: new Date().toISOString(),
      reason: reason || "Sao lưu tự động trước khi thay đổi dữ liệu",
      store: deepClone(store)
    };
  }

  function commitImport(currentStore, prepared) {
    if (!prepared || !prepared.ok || !prepared.normalizedPayload) {
      throw new Error((prepared && prepared.fatalError) || "Gói dữ liệu chưa hợp lệ để xác nhận nhập.");
    }
    const now = new Date().toISOString();
    const backupSnapshot = createBackupSnapshot(
      currentStore,
      `Trước khi nhập ${prepared.source.productCode} (${prepared.fileName || prepared.kind})`
    );
    const next = normalizeStore(deepClone(currentStore));
    let summaryMessage = "";

    if (prepared.kind === "backup") {
      const restored = normalizeStore(prepared.normalizedPayload);
      restored.importLog = [
        {
          id: "log-" + Date.now().toString(36),
          importedAt: now,
          sourceCode: "backup",
          sourceName: "Khôi phục bản sao lưu",
          datasetType: BACKUP_SCHEMA,
          schoolYear: restored.activeSchoolYear,
          fileName: prepared.fileName,
          packageHash: prepared.packageHash,
          status: "restored",
          summary: "Đã khôi phục toàn bộ trạng thái từ tệp sao lưu."
        },
        ...(restored.importLog || [])
      ].slice(0, 60);
      return {
        store: restored,
        backupSnapshot,
        summaryMessage: "Đã khôi phục toàn bộ dữ liệu từ bản sao lưu. Bản trước đó đã được lưu để hoàn tác nếu cần."
      };
    }

    if (prepared.kind === "002") {
      const p = deepClone(prepared.normalizedPayload);
      p.importedAt = now;
      next.source002.byYear[p.schoolYear] = p;
      next.source002.latest = p;
      const t = p.totals;
      summaryMessage = prepared.isReimport
        ? `Nhập lặp gói 002 (${p.schoolYear}): giữ nguyên ${t.questions} câu hỏi và ${t.exams} bộ đề, không nhân đôi và không ghi đè dữ liệu học sinh.`
        : `Đã nhập nguồn 002 · ${p.source.productName} (${p.schoolYear}): ${t.questions} câu (${t.approved} đã duyệt, ${t.pending} chờ duyệt, ${t.needFix} cần sửa) và ${t.exams} bộ đề. Dữ liệu học sinh và 003 được giữ nguyên.`;
    } else if (prepared.kind === "003") {
      if (prepared.normalizedPayload.multiYear) {
        const years = Object.keys(prepared.normalizedPayload.multiYear).sort();
        years.forEach(yr => {
          const yp = deepClone(prepared.normalizedPayload.multiYear[yr]);
          yp.importedAt = now;
          next.source003.years[yr] = yp;
        });
        next.activeSchoolYear = years[years.length - 1];
        if (next.mode === "trong") next.mode = "that";
        summaryMessage = `Đã nhập dữ liệu định kỳ 003 (${years.join(", ")}): ${prepared.stats.validRows} lượt học sinh/năm · ${prepared.stats.scoredCells} lượt có điểm · ${prepared.stats.exemptCells} lượt Miễn · ${prepared.stats.emptyCells} lượt trống. Không tự tạo điểm 8 chủ đề.`;
      } else {
        const p = deepClone(prepared.normalizedPayload);
        p.importedAt = now;
        next.source003.years[p.schoolYear] = p;
        next.activeSchoolYear = p.schoolYear;
        if (next.mode === "trong") next.mode = "that";
        const t = p.totals;
        summaryMessage = prepared.isReimport
          ? `Nhập lặp gói 003 (${p.schoolYear}): giữ nguyên ${t.students} học sinh, không nhân đôi dữ liệu và không ảnh hưởng nguồn khác.`
          : `Đã nhập nguồn 003 · ${p.source.productName} (${p.schoolYear}): ${t.students} học sinh (${t.classes} lớp) · ${t.scoredRecords} lượt có điểm · ${t.exemptRecords} lượt Miễn · ${t.emptyRecords} lượt trống. Điểm 8 chủ đề tách riêng, không tự tạo.`;
      }
    } else if (prepared.kind === "topics8") {
      const p = deepClone(prepared.normalizedPayload);
      next.mode = "that";
      next.students = p.students;
      next.topicMeta = {
        sourceCode: p.source.productCode || "csv",
        sourceName: p.source.productName || "Dữ liệu 8 chủ đề",
        schoolYear: p.schoolYear,
        updatedAt: now,
        generatedAt: p.generatedAt || null,
        packageHash: p.packageHash
      };
      summaryMessage = prepared.isReimport
        ? `Nhập lặp tệp 8 chủ đề: giữ nguyên ${p.students.length} hồ sơ, không nhân đôi và không ghi đè nguồn 002/003.`
        : `Đã nhập ${p.students.length} hồ sơ 8 chủ đề (${prepared.stats.scoredCells} ô có điểm, ${prepared.stats.exemptCells} ô Miễn, ${prepared.stats.emptyCells} ô trống). Nguồn 002 và 003 được giữ nguyên.`;
    }

    next.importLog = [
      {
        id: "log-" + Date.now().toString(36),
        importedAt: now,
        sourceCode: prepared.source.productCode,
        sourceName: prepared.source.productName,
        datasetType: prepared.datasetType,
        schoolYear: prepared.schoolYear,
        fileName: prepared.fileName,
        packageHash: prepared.packageHash,
        status: prepared.isReimport ? "reimport" : "imported",
        summary: summaryMessage
      },
      ...(next.importLog || [])
    ].slice(0, 60);

    return { store: next, backupSnapshot, summaryMessage };
  }

  function clearSampleOnly(currentStore) {
    const backupSnapshot = createBackupSnapshot(currentStore, "Trước khi xóa dữ liệu mẫu 8 chủ đề");
    const next = normalizeStore(deepClone(currentStore));
    if (next.mode === "mau" || (next.topicMeta && next.topicMeta.sourceCode === "mau")) {
      next.students = [];
      next.topicMeta = null;
      const has003 = Object.keys(next.source003.years || {}).length > 0;
      const has002 = Boolean(next.source002 && next.source002.latest);
      next.mode = (has003 || has002) ? "that" : "trong";
    }
    return { store: next, backupSnapshot };
  }

  function restoreSampleData(currentStore) {
    const backupSnapshot = createBackupSnapshot(currentStore, "Trước khi khôi phục mẫu 708 em");
    const next = normalizeStore(deepClone(currentStore));
    next.students = generateSampleStudents();
    next.topicMeta = {
      sourceCode: "mau",
      sourceName: "Dữ liệu mẫu tự điền (8 chủ đề)",
      schoolYear: "2026-2027",
      updatedAt: null,
      packageHash: "sample-708-v1"
    };
    const hasReal = Object.keys(next.source003.years || {}).length > 0 || Boolean(next.source002 && next.source002.latest);
    next.mode = hasReal ? "that" : "mau";
    return { store: next, backupSnapshot };
  }

  function createBackupExport(store) {
    return {
      schema: BACKUP_SCHEMA,
      schemaVersion: CORE_VERSION,
      exportedAt: new Date().toISOString(),
      note: "Bản sao lưu cục bộ Bộ Não Dữ Liệu Số Mạch Ngọc (không kèm mã cầu nối Drive).",
      store: normalizeStore(store)
    };
  }

  function pushBackup(stack, snapshot) {
    const arr = Array.isArray(stack) ? stack.slice() : [];
    arr.unshift(snapshot);
    return arr.slice(0, MAX_BACKUPS);
  }

  function undoBackup(stack) {
    if (!Array.isArray(stack) || !stack.length) return null;
    const [latest, ...rest] = stack;
    return {
      restoredStore: normalizeStore(latest.store),
      backupMeta: { id: latest.id, createdAt: latest.createdAt, reason: latest.reason },
      remainingBackups: rest
    };
  }

  /* ================= PHÂN TÍCH TỔNG HỢP (8 CHỦ ĐỀ + 002 + 003) ================= */
  function studentTopicStats(s) {
    const arr = Array.isArray(s && s.diem) ? s.diem : [];
    const nums = [];
    let exempt = 0, empty = 0;
    arr.forEach((v, idx) => {
      if (v === "MIEN") exempt++;
      else if (isFiniteNum(v)) nums.push({ idx, val: v });
      else empty++;
    });
    const avgVal = nums.length ? nums.reduce((a, b) => a + b.val, 0) / nums.length : null;
    let minObj = null, maxObj = null;
    nums.forEach(item => {
      if (!minObj || item.val < minObj.val) minObj = item;
      if (!maxObj || item.val > maxObj.val) maxObj = item;
    });
    const isAllExempt = arr.length === 8 && exempt === 8;
    const isAllEmpty = arr.length === 8 && nums.length === 0 && exempt === 0;
    return {
      avg: avgVal,
      scoredCount: nums.length,
      exemptCount: exempt,
      emptyCount: empty,
      minIdx: minObj ? minObj.idx : -1,
      minVal: minObj ? minObj.val : null,
      maxIdx: maxObj ? maxObj.idx : -1,
      maxVal: maxObj ? maxObj.val : null,
      isAllExempt,
      isAllEmpty
    };
  }

  function latestPeriodicScoreOf(stu003, periods) {
    const order = (periods && periods.length ? periods.map(p => p.id) : DEFAULT_PERIODS.map(p => p.id));
    let latestScore100 = null, latestScore10 = null, latestPeriod = null, latestMuc = null;
    let anyExempt = false, scoredPeriods = 0, exemptPeriods = 0, emptyPeriods = 0;
    order.forEach(pid => {
      const rec = stu003 && stu003.ky && stu003.ky[pid];
      if (!rec) { emptyPeriods++; return; }
      if (rec.mien || rec.muc === "MIEN") {
        anyExempt = true;
        exemptPeriods++;
        latestMuc = "MIEN";
      } else if (isFiniteNum(rec.diem100)) {
        scoredPeriods++;
        latestScore100 = rec.diem100;
        latestScore10 = isFiniteNum(rec.diem10) ? rec.diem10 : round1(rec.diem100 / 10);
        latestPeriod = pid;
        if (rec.muc) latestMuc = rec.muc;
      } else {
        emptyPeriods++;
        if (rec.muc) latestMuc = rec.muc;
      }
    });
    return { latestScore100, latestScore10, latestPeriod, latestMuc, anyExempt, scoredPeriods, exemptPeriods, emptyPeriods };
  }

  function getStudentHistory(store, ma) {
    const years = Object.keys((store && store.source003 && store.source003.years) || {}).sort();
    const rows = [];
    years.forEach(yr => {
      const yData = store.source003.years[yr];
      const st = yData && yData.students && yData.students[ma];
      if (!st) return;
      const periods = (yData.periods && yData.periods.length) ? yData.periods : DEFAULT_PERIODS;
      periods.forEach(p => {
        const rec = st.ky && st.ky[p.id];
        if (!rec) return;
        rows.push({
          schoolYear: yr,
          lop: st.lop,
          periodId: p.id,
          periodName: rec.ten || p.ten,
          coDiem: Boolean(p.coDiem),
          diem10: isFiniteNum(rec.diem10) ? rec.diem10 : null,
          diem100: isFiniteNum(rec.diem100) ? rec.diem100 : null,
          muc: rec.muc || null,
          mucTen: rec.mucTen || (rec.muc ? (SUMMARY_LEVELS[rec.muc] || rec.muc) : null),
          mien: Boolean(rec.mien || rec.muc === "MIEN"),
          nguon: rec.nguon || null
        });
      });
    });
    return rows;
  }

  function analyzeStore(store, settings, filters) {
    const stStore = normalizeStore(store);
    const cfg = Object.assign({ nguongYeu: 60, nguongKha: 75 }, settings || {});
    const flt = Object.assign({ schoolYear: "", lop: "" }, filters || {});
    const weak = cfg.nguongYeu;

    // 1. Phân tích 8 chủ đề (tách biệt hoàn toàn với 003)
    const rawTopicsStudents = stStore.students.filter(s => Array.isArray(s.diem) && s.diem.length === 8);
    const topicsStudents = flt.lop ? rawTopicsStudents.filter(s => s.lop === flt.lop) : rawTopicsStudents;
    const isSampleTopics = Boolean(stStore.topicMeta && stStore.topicMeta.sourceCode === "mau");
    const hasAnyTopics8 = rawTopicsStudents.length > 0;
    const hasRealTopics8 = hasAnyTopics8 && !isSampleTopics;

    const topicAvg = TOPICS.map((t, i) => avgValid(topicsStudents.map(s => s.diem[i])));
    const topicCounts = TOPICS.map((t, i) => {
      let scored = 0, exempt = 0, empty = 0, under = 0;
      topicsStudents.forEach(s => {
        const v = s.diem[i];
        if (v === "MIEN") exempt++;
        else if (isFiniteNum(v)) { scored++; if (v < weak) under++; }
        else empty++;
      });
      return { scored, exempt, empty, under };
    });

    const classAvg = {};
    CLASSES.forEach(c => {
      const g = topicsStudents.filter(s => s.lop === c);
      if (g.length) {
        const a = avgValid(g.map(s => studentTopicStats(s).avg));
        if (a !== null) classAvg[c] = a;
      }
    });
    const gradeAvg = {};
    [3, 4, 5].forEach(gr => {
      const g = topicsStudents.filter(s => s.lop.startsWith(gr + "/"));
      if (g.length) {
        const a = avgValid(g.map(s => studentTopicStats(s).avg));
        if (a !== null) gradeAvg[gr] = a;
      }
    });

    const need = [], risk = [], hidden = [], excellent = [], exemptStu = [], unscoredStu = [];
    topicsStudents.forEach(s => {
      const ts = studentTopicStats(s);
      if (ts.isAllExempt) { exemptStu.push(s); return; }
      if (ts.avg === null) { unscoredStu.push(s); return; }
      if (ts.avg < weak) need.push(s);
      else if (ts.avg < weak + 10) risk.push(s);
      if (ts.avg >= cfg.nguongKha && ts.minVal !== null && ts.minVal < weak) hidden.push(s);
      if (ts.avg >= 90) excellent.push(s);
    });

    const sortedClass = Object.entries(classAvg).sort((a, b) => a[1] - b[1]);
    const validTopicAvgs = topicAvg.map((v, i) => ({ v, i })).filter(x => x.v !== null);
    const weakTopic = validTopicAvgs.length ? validTopicAvgs.reduce((a, b) => (b.v < a.v ? b : a)).i : -1;
    const strongTopic = validTopicAvgs.length ? validTopicAvgs.reduce((a, b) => (b.v > a.v ? b : a)).i : -1;

    // Ma trận tương quan Pearson chỉ tính trên các cặp có đủ điểm số (loại null và Miễn)
    const corr = TOPICS.map((_, i) => TOPICS.map((__, j) => {
      if (i === j) return validTopicAvgs.some(x => x.i === i) ? 1 : null;
      const xs = [], ys = [];
      topicsStudents.forEach(s => {
        if (isFiniteNum(s.diem[i]) && isFiniteNum(s.diem[j])) {
          xs.push(s.diem[i]);
          ys.push(s.diem[j]);
        }
      });
      if (xs.length < 2) return null;
      const mx = avgValid(xs), my = avgValid(ys);
      let num = 0, dx = 0, dy = 0;
      for (let k = 0; k < xs.length; k++) {
        num += (xs[k] - mx) * (ys[k] - my);
        dx += (xs[k] - mx) ** 2;
        dy += (ys[k] - my) ** 2;
      }
      return dx > 0 && dy > 0 ? num / Math.sqrt(dx * dy) : null;
    }));

    const topicsTotalCells = topicsStudents.length * 8;
    const topicsScoredCells = topicCounts.reduce((a, b) => a + b.scored, 0);
    const topicsExemptCells = topicCounts.reduce((a, b) => a + b.exempt, 0);
    const topicsEmptyCells = topicCounts.reduce((a, b) => a + b.empty, 0);
    const topicsEligibleCells = Math.max(0, topicsTotalCells - topicsExemptCells);

    // 2. Phân tích nguồn 002 — Ngân hàng câu hỏi
    const years002 = Object.keys((stStore.source002 && stStore.source002.byYear) || {}).sort();
    const active002 = (flt.schoolYear && stStore.source002.byYear[flt.schoolYear])
      || stStore.source002.latest
      || (years002.length ? stStore.source002.byYear[years002[years002.length - 1]] : null);

    // 3. Phân tích nguồn 003 — Sổ đánh giá Tin học
    const years003 = Object.keys((stStore.source003 && stStore.source003.years) || {}).sort();
    const selectedYear003 = (flt.schoolYear && stStore.source003.years[flt.schoolYear])
      ? flt.schoolYear
      : (stStore.source003.years[stStore.activeSchoolYear] ? stStore.activeSchoolYear : (years003.length ? years003[years003.length - 1] : null));

    let periodic = null;
    if (selectedYear003 && stStore.source003.years[selectedYear003]) {
      const yObj = stStore.source003.years[selectedYear003];
      const periods = (yObj.periods && yObj.periods.length) ? yObj.periods : DEFAULT_PERIODS;
      const allStu = Object.values(yObj.students || {});
      const list = flt.lop ? allStu.filter(s => s.lop === flt.lop) : allStu;
      const classSet = new Set(list.map(s => s.lop));
      const periodStats = periods.map(p => {
        let scored = 0, exempt = 0, empty = 0;
        const sc10 = [], sc100 = [];
        const byLevel = {};
        list.forEach(s => {
          const rec = s.ky && s.ky[p.id];
          if (!rec) { empty++; return; }
          if (rec.mien || rec.muc === "MIEN") {
            exempt++;
            byLevel.MIEN = (byLevel.MIEN || 0) + 1;
          } else if (isFiniteNum(rec.diem100)) {
            scored++;
            sc10.push(isFiniteNum(rec.diem10) ? rec.diem10 : round1(rec.diem100 / 10));
            sc100.push(rec.diem100);
            if (rec.muc) byLevel[rec.muc] = (byLevel[rec.muc] || 0) + 1;
          } else {
            empty++;
            if (rec.muc) byLevel[rec.muc] = (byLevel[rec.muc] || 0) + 1;
          }
        });
        const eligible = Math.max(0, list.length - exempt);
        return {
          id: p.id,
          ten: p.ten,
          coDiem: Boolean(p.coDiem),
          scored,
          exempt,
          empty,
          avg10: avgValid(sc10),
          avg100: avgValid(sc100),
          coveragePct: eligible ? round1((scored / eligible) * 100) : 0,
          byLevel
        };
      });

      let scoredRecords = 0, exemptRecords = 0, emptyRecords = 0;
      const all10 = [], all100 = [];
      const byLevelTotal = {};
      periodStats.forEach(ps => {
        scoredRecords += ps.scored;
        exemptRecords += ps.exempt;
        emptyRecords += ps.empty;
        Object.entries(ps.byLevel).forEach(([k, v]) => { byLevelTotal[k] = (byLevelTotal[k] || 0) + v; });
      });

      const classAvg003 = {};
      const gradeAvg003 = {};
      const pNeed = [], pRisk = [], pGood = [], pExc = [], pExempt = [], pEmpty = [];
      let studentsWithMultiPeriods = 0;

      list.forEach(s => {
        const stInfo = latestPeriodicScoreOf(s, periods);
        if (stInfo.scoredPeriods >= 2) studentsWithMultiPeriods++;
        periods.forEach(p => {
          const rec = s.ky && s.ky[p.id];
          if (rec && !rec.mien && isFiniteNum(rec.diem100)) {
            all100.push(rec.diem100);
            all10.push(isFiniteNum(rec.diem10) ? rec.diem10 : round1(rec.diem100 / 10));
          }
        });
        if (stInfo.latestScore100 !== null) {
          if (stInfo.latestScore100 >= 90) pExc.push(s);
          else if (stInfo.latestScore100 >= 75) pGood.push(s);
          else if (stInfo.latestScore100 >= weak) pRisk.push(s);
          else pNeed.push(s);
        } else if (stInfo.anyExempt) {
          pExempt.push(s);
        } else {
          pEmpty.push(s);
        }
      });

      CLASSES.forEach(c => {
        const g = list.filter(s => s.lop === c);
        if (!g.length) return;
        const vals = g.map(s => latestPeriodicScoreOf(s, periods).latestScore100);
        const a = avgValid(vals);
        if (a !== null) classAvg003[c] = a;
      });
      [3, 4, 5].forEach(gr => {
        const g = list.filter(s => s.lop.startsWith(gr + "/"));
        if (!g.length) return;
        const vals = g.map(s => latestPeriodicScoreOf(s, periods).latestScore100);
        const a = avgValid(vals);
        if (a !== null) gradeAvg003[gr] = a;
      });

      const scoredPeriodsWithData = periodStats.filter(p => p.scored > 0).length;
      const eligibleScoredSlots = periodStats.filter(p => p.coDiem).reduce((a, p) => a + Math.max(0, list.length - p.exempt), 0);
      const scoredInExamPeriods = periodStats.filter(p => p.coDiem).reduce((a, p) => a + p.scored, 0);

      periodic = {
        schoolYear: selectedYear003,
        availableYears: years003,
        source: yObj.source,
        generatedAt: yObj.generatedAt,
        importedAt: yObj.importedAt,
        note: yObj.note,
        periods,
        periodStats,
        students: list,
        totalStudents: list.length,
        classesCovered: Array.from(classSet).sort((a, b) => a.localeCompare(b, "vi", { numeric: true })),
        scoredRecords,
        exemptRecords,
        emptyRecords,
        avg10: avgValid(all10),
        avg100: avgValid(all100),
        coveragePct: eligibleScoredSlots ? round1((scoredInExamPeriods / eligibleScoredSlots) * 100) : 0,
        byLevel: byLevelTotal,
        classAvg: classAvg003,
        gradeAvg: gradeAvg003,
        sortedClass: Object.entries(classAvg003).sort((a, b) => a[1] - b[1]),
        need: pNeed,
        risk: pRisk,
        good: pGood,
        excellent: pExc,
        exempt: pExempt,
        empty: pEmpty,
        hasTimeSeries: scoredPeriodsWithData >= 2 && studentsWithMultiPeriods > 0
      };
    }

    // Kiểm tra có chuỗi thời gian thật xuyên năm học (từ 003) hay không
    let hasCrossYearTimeSeries = false;
    if (years003.length >= 2) {
      let yearsWithScores = 0;
      years003.forEach(yr => {
        const yObj = stStore.source003.years[yr];
        if (yObj && yObj.totals && yObj.totals.scoredRecords > 0) yearsWithScores++;
      });
      if (yearsWithScores >= 2) hasCrossYearTimeSeries = true;
    }
    const hasTimeSeries = Boolean((periodic && periodic.hasTimeSeries) || hasCrossYearTimeSeries);

    // 4. Tổng hợp nguồn & độ phủ (Provenance)
    const provenance = [];
    if (active002) {
      const t = active002.totals;
      const appPct = t.questions ? round1((t.approved / t.questions) * 100) : 0;
      provenance.push({
        code: "002",
        name: active002.source.productName || "Ngân hàng câu hỏi Tin học",
        isSample: false,
        schoolYear: active002.schoolYear,
        updatedAt: active002.importedAt || active002.generatedAt,
        coverageText: `${t.questions} câu (${appPct}% đã duyệt) · ${t.exams} bộ đề`
      });
    }
    if (periodic) {
      provenance.push({
        code: "003",
        name: periodic.source.productName || "Sổ đánh giá Tin học",
        isSample: false,
        schoolYear: periodic.schoolYear,
        updatedAt: periodic.importedAt || periodic.generatedAt,
        coverageText: `${periodic.totalStudents} HS (${periodic.classesCovered.length} lớp) · ${periodic.scoredRecords} lượt điểm · ${periodic.exemptRecords} Miễn · ${periodic.emptyRecords} trống · độ phủ ${periodic.coveragePct}%`
      });
    }
    if (hasAnyTopics8) {
      const covPct = topicsEligibleCells ? round1((topicsScoredCells / topicsEligibleCells) * 100) : 0;
      provenance.push({
        code: isSampleTopics ? "MAU" : ((stStore.topicMeta && stStore.topicMeta.sourceCode) || "8CD"),
        name: isSampleTopics ? "Dữ liệu mẫu 8 chủ đề (tự điền)" : ((stStore.topicMeta && stStore.topicMeta.sourceName) || "Dữ liệu thật 8 chủ đề"),
        isSample: isSampleTopics,
        schoolYear: (stStore.topicMeta && stStore.topicMeta.schoolYear) || "2026-2027",
        updatedAt: (stStore.topicMeta && stStore.topicMeta.updatedAt) || null,
        coverageText: `${topicsStudents.length} HS · ${topicsScoredCells} ô có điểm · ${topicsExemptCells} Miễn · ${topicsEmptyCells} trống · độ phủ ${covPct}%`
      });
    }

    const overallTopics = avgValid(topicsStudents.map(s => studentTopicStats(s).avg));

    return {
      store: stStore,
      st: topicsStudents,
      hasAnyTopics8,
      hasRealTopics8,
      isSampleTopics,
      has002: Boolean(active002),
      has003: Boolean(periodic),
      hasAnyData: hasAnyTopics8 || Boolean(active002) || Boolean(periodic),
      hasTimeSeries,
      topicAvg,
      topicCounts,
      topicsCoveragePct: topicsEligibleCells ? round1((topicsScoredCells / topicsEligibleCells) * 100) : 0,
      topicsScoredCells,
      topicsExemptCells,
      topicsEmptyCells,
      classAvg,
      gradeAvg,
      need,
      risk,
      hidden,
      excellent,
      exempt: exemptStu,
      unscored: unscoredStu,
      sortedClass,
      corr,
      overall: overallTopics,
      weakTopic,
      strongTopic,
      qbank: active002,
      years002,
      periodic,
      years003,
      provenance
    };
  }

  return {
    SCHEMA_NAME,
    SUPPORTED_SCHEMA_VERSION,
    CORE_VERSION,
    BACKUP_SCHEMA,
    TOPICS,
    CLASSES,
    DEFAULT_PERIODS,
    SUMMARY_LEVELS,
    norm,
    normKey,
    isFiniteNum,
    round1,
    avgValid,
    normalizeSchoolYear,
    normalizeClassName,
    normalizePeriodId,
    normalizeLevelCode,
    parseScoreCell,
    fingerprint,
    formatDateTimeVN,
    generateSampleStudents,
    createEmptyStore,
    createSampleStore,
    normalizeStore,
    migrateLegacyData,
    parseCSV,
    prepareImport,
    commitImport,
    clearSampleOnly,
    restoreSampleData,
    createBackupSnapshot,
    createBackupExport,
    pushBackup,
    undoBackup,
    studentTopicStats,
    latestPeriodicScoreOf,
    getStudentHistory,
    analyzeStore
  };
});
