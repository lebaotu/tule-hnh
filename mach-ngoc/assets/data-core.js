/* Lõi dữ liệu Mạch Ngọc — Pha 2A (tule-bo-nao v1, nguồn 001, 002 & 003, chuẩn hóa CSV/JSON)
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

  const MACHINE_STATUSES = {
    ok: "Hoạt động tốt",
    issue: "Cần sửa (có sự cố)",
    repair: "Đang sửa",
    off: "Ngừng dùng"
  };

  const INCIDENT_STATUSES = {
    cho: "Chờ xử lý",
    dang: "Đang sửa",
    xong: "Đã xong"
  };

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

  const ALLOWED_TOPICS8_BRAIN_CODES = ["008", "mach-ngoc", "csv", "json"];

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

  function isPlainObject(v) {
    return Boolean(v) && typeof v === "object" && !Array.isArray(v);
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

  function makeProfileKey(schoolYear, lop, ma) {
    return `${String(schoolYear || "").trim()}|${String(lop || "").trim()}|${String(ma || "").trim()}`;
  }

  function parseProfileKey(key) {
    const parts = String(key || "").split("|");
    if (parts.length < 3) return null;
    return { schoolYear: parts[0], lop: parts[1], ma: parts.slice(2).join("|") };
  }

  function isEphemeralSeatId(ma) {
    return /^hs-\d+-\d+-\d+$/i.test(String(ma || "").trim());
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

  function normalizeMachineCode(rawMa, rawId) {
    if (rawMa != null && String(rawMa).trim() !== "") {
      const s = String(rawMa).trim().toUpperCase().replace(/\s+/g, "");
      if (/^\d+$/.test(s)) {
        const n = Number(s);
        if (Number.isFinite(n) && n > 0) return "M" + String(Math.floor(n)).padStart(2, "0");
      }
      return s;
    }
    if (rawId != null && String(rawId).trim() !== "") {
      const n = Number(rawId);
      if (Number.isFinite(n) && n > 0 && Number.isInteger(n)) {
        return "M" + String(n).padStart(2, "0");
      }
      return String(rawId).trim().toUpperCase().replace(/\s+/g, "");
    }
    return "";
  }

  function normalizeIsoDate(raw) {
    if (raw === null || raw === undefined || String(raw).trim() === "") {
      return { valid: true, empty: true, value: null, raw: "" };
    }
    const s = String(raw).trim();
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) return { valid: false, empty: false, value: null, raw: s };
    const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    if (y < 2000 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) {
      return { valid: false, empty: false, value: null, raw: s };
    }
    const dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() + 1 !== mo || dt.getUTCDate() !== d) {
      return { valid: false, empty: false, value: null, raw: s };
    }
    return { valid: true, empty: false, value: s, raw: s };
  }

  function recompute001YearTotals(yearObj) {
    const mList = Object.values((yearObj && yearObj.machines) || {});
    const iList = Object.values((yearObj && yearObj.incidents) || {});
    let ok = 0, issue = 0, repair = 0, off = 0;
    mList.forEach(m => {
      if (m.status === "ok") ok++;
      else if (m.status === "issue") issue++;
      else if (m.status === "repair") repair++;
      else if (m.status === "off") off++;
    });
    let waiting = 0, inProgress = 0, resolved = 0, totalRepairCost = 0;
    iList.forEach(inc => {
      if (inc.status === "cho") waiting++;
      else if (inc.status === "dang") inProgress++;
      else if (inc.status === "xong") resolved++;
      if (isFiniteNum(inc.cost) && inc.cost > 0) totalRepairCost += inc.cost;
    });
    return {
      machines: mList.length,
      ok,
      issue,
      repair,
      off,
      incidentsTotal: iList.length,
      incidentsWaiting: waiting,
      incidentsInProgress: inProgress,
      incidentsResolved: resolved,
      totalRepairCost
    };
  }

  function createEmptyStore() {
    return {
      coreVersion: CORE_VERSION,
      mode: "trong",
      activeSchoolYear: "",
      students: [],
      topicMeta: null,
      topics8ByYear: {},
      source001: { years: {} },
      source002: { latest: null, byYear: {} },
      source003: { years: {} },
      studentLinks: [],
      importLog: []
    };
  }

  function createSampleStore() {
    const store = createEmptyStore();
    store.mode = "mau";
    store.activeSchoolYear = "2026-2027";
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

  function hasPeriodData(rec) {
    if (!rec || typeof rec !== "object") return false;
    return Boolean(rec.mien || rec.muc === "MIEN" || isFiniteNum(rec.diem10) || isFiniteNum(rec.diem100) || (rec.muc && String(rec.muc).trim() !== ""));
  }

  function recompute003YearTotals(yearObj) {
    const stuList = Object.values((yearObj && yearObj.students) || {});
    const periods = (yearObj && Array.isArray(yearObj.periods) && yearObj.periods.length) ? yearObj.periods : DEFAULT_PERIODS;
    const classesSet = new Set();
    let scored = 0, exempt = 0, empty = 0, sum10 = 0, sum100 = 0;
    const byLevel = {};

    stuList.forEach(s => {
      if (s.lop) classesSet.add(s.lop);
      const kyKeys = Array.from(new Set([...periods.map(p => p.id), ...Object.keys(s.ky || {})]));
      kyKeys.forEach(pid => {
        const rec = s.ky && s.ky[pid];
        if (!rec) { empty++; return; }
        if (rec.mien || rec.muc === "MIEN") {
          exempt++;
          byLevel.MIEN = (byLevel.MIEN || 0) + 1;
        } else if (isFiniteNum(rec.diem100)) {
          scored++;
          sum10 += isFiniteNum(rec.diem10) ? rec.diem10 : round1(rec.diem100 / 10);
          sum100 += rec.diem100;
          if (rec.muc) byLevel[rec.muc] = (byLevel[rec.muc] || 0) + 1;
        } else {
          empty++;
          if (rec.muc) byLevel[rec.muc] = (byLevel[rec.muc] || 0) + 1;
        }
      });
    });

    return {
      students: stuList.length,
      classes: classesSet.size,
      scoredRecords: scored,
      exemptRecords: exempt,
      emptyRecords: empty,
      avg10: scored ? round1(sum10 / scored) : null,
      avg100: scored ? round1(sum100 / scored) : null,
      byLevel
    };
  }

  function normalizeTopicStudentList(rawList) {
    if (!Array.isArray(rawList)) return [];
    return rawList.map(s => ({
      ma: String((s && s.ma) || ""),
      ten: String((s && s.ten) || ""),
      lop: String((s && s.lop) || ""),
      khoi: Number(s && s.khoi) || Number(String((s && s.lop) || "").split("/")[0]) || null,
      personId: s && s.personId ? String(s.personId).trim() : null,
      diem: s && Array.isArray(s.diem) ? s.diem.slice(0, 8).map(v => (v === "MIEN" ? "MIEN" : isFiniteNum(v) ? v : null)) : null
    })).filter(s => s.ma && CLASSES.includes(s.lop));
  }

  function normalizeStore(raw) {
    const base = createEmptyStore();
    if (!isPlainObject(raw)) return createSampleStore();
    base.coreVersion = CORE_VERSION;
    base.mode = ["mau", "that", "trong"].includes(raw.mode) ? raw.mode : "trong";
    base.activeSchoolYear = typeof raw.activeSchoolYear === "string" ? raw.activeSchoolYear : "";
    if (Array.isArray(raw.students)) {
      base.students = normalizeTopicStudentList(raw.students);
    }
    base.topicMeta = isPlainObject(raw.topicMeta) ? deepClone(raw.topicMeta) : null;
    if (isPlainObject(raw.topics8ByYear)) {
      const t8Map = {};
      Object.entries(raw.topics8ByYear).forEach(([yrKey, entry]) => {
        if (!isPlainObject(entry)) return;
        const students = normalizeTopicStudentList(entry.students);
        if (!students.length) return;
        const hashes = Array.isArray(entry.importedPackageHashes)
          ? Array.from(new Set(entry.importedPackageHashes.filter(Boolean).map(String)))
          : (entry.packageHash ? [String(entry.packageHash)] : []);
        t8Map[yrKey] = {
          schoolYear: entry.schoolYear || (yrKey === "__unspecified__" ? null : yrKey),
          source: isPlainObject(entry.source) ? deepClone(entry.source) : { productCode: "csv", productName: "Dữ liệu 8 chủ đề", productVersion: "" },
          generatedAt: entry.generatedAt || null,
          updatedAt: entry.updatedAt || null,
          packageHash: entry.packageHash || fingerprint({ kind: "topics8", schoolYear: entry.schoolYear || null, students }),
          importedPackageHashes: hashes.length ? hashes : [entry.packageHash || fingerprint({ kind: "topics8", schoolYear: entry.schoolYear || null, students })],
          students
        };
      });
      base.topics8ByYear = t8Map;
    } else if (base.students.length > 0 && base.mode === "that" && !(base.topicMeta && base.topicMeta.sourceCode === "mau")) {
      // Nâng cấp tương thích ngược từ store cũ chỉ có students + topicMeta sang topics8ByYear
      const yr = (base.topicMeta && base.topicMeta.schoolYear) || null;
      const yrKey = yr || "__unspecified__";
      const pkgHash = (base.topicMeta && base.topicMeta.packageHash) || fingerprint({ kind: "topics8", schoolYear: yr, students: base.students });
      base.topics8ByYear[yrKey] = {
        schoolYear: yr,
        source: {
          productCode: (base.topicMeta && base.topicMeta.sourceCode) || "csv",
          productName: (base.topicMeta && base.topicMeta.sourceName) || "Dữ liệu 8 chủ đề",
          productVersion: ""
        },
        generatedAt: (base.topicMeta && base.topicMeta.generatedAt) || null,
        updatedAt: (base.topicMeta && base.topicMeta.updatedAt) || null,
        packageHash: pkgHash,
        importedPackageHashes: [pkgHash],
        students: deepClone(base.students)
      };
    }

    if (isPlainObject(raw.source001) && isPlainObject(raw.source001.years)) {
      const years001 = {};
      Object.entries(raw.source001.years).forEach(([yr, yObj]) => {
        if (!isPlainObject(yObj)) return;
        const copy = deepClone(yObj);
        copy.schoolYear = yr;
        const machinesMap = {};
        const rawM = isPlainObject(copy.machines) ? Object.values(copy.machines) : (Array.isArray(copy.machines) ? copy.machines : []);
        rawM.forEach(m => {
          if (!isPlainObject(m)) return;
          const ma = normalizeMachineCode(m.ma, m.machineId);
          if (!ma || !MACHINE_STATUSES[m.status]) return;
          machinesMap[ma] = {
            ma,
            machineId: isFiniteNum(Number(m.machineId)) && Number(m.machineId) > 0 ? Number(m.machineId) : null,
            name: String(m.name || ma).trim(),
            status: m.status
          };
        });
        const incidentsMap = {};
        const rawI = isPlainObject(copy.incidents) ? Object.values(copy.incidents) : (Array.isArray(copy.incidents) ? copy.incidents : []);
        rawI.forEach(inc => {
          if (!isPlainObject(inc)) return;
          const id = String(inc.id || "").trim();
          const machineMa = normalizeMachineCode(inc.machineMa, inc.machineId);
          if (!id || !machineMa || !INCIDENT_STATUSES[inc.status]) return;
          incidentsMap[id] = {
            id,
            machineMa,
            machineId: isFiniteNum(Number(inc.machineId)) && Number(inc.machineId) > 0 ? Number(inc.machineId) : null,
            type: String(inc.type || "Khác").trim(),
            level: String(inc.level || "").trim(),
            status: inc.status,
            created: inc.created ? String(inc.created).trim() : null,
            doneDate: inc.doneDate ? String(inc.doneDate).trim() : null,
            cost: isFiniteNum(Number(inc.cost)) && Number(inc.cost) >= 0 ? Number(inc.cost) : 0
          };
        });
        copy.machines = machinesMap;
        copy.incidents = incidentsMap;
        copy.hasIncidentData = typeof copy.hasIncidentData === "boolean" ? copy.hasIncidentData : Object.keys(incidentsMap).length > 0;
        const hashes = Array.isArray(copy.importedPackageHashes)
          ? Array.from(new Set(copy.importedPackageHashes.filter(Boolean).map(String)))
          : [];
        if (copy.packageHash && !hashes.includes(String(copy.packageHash))) hashes.push(String(copy.packageHash));
        copy.importedPackageHashes = hashes;
        copy.totals = recompute001YearTotals(copy);
        years001[yr] = copy;
      });
      base.source001 = { years: years001 };
    }

    if (isPlainObject(raw.source002)) {
      const byYear = {};
      if (isPlainObject(raw.source002.byYear)) {
        Object.entries(raw.source002.byYear).forEach(([yr, entry]) => {
          if (!isPlainObject(entry)) return;
          const copy = deepClone(entry);
          copy.schoolYear = yr;
          const hashes = Array.isArray(copy.importedPackageHashes)
            ? Array.from(new Set(copy.importedPackageHashes.filter(Boolean).map(String)))
            : [];
          if (copy.packageHash && !hashes.includes(String(copy.packageHash))) hashes.push(String(copy.packageHash));
          copy.importedPackageHashes = hashes;
          byYear[yr] = copy;
        });
      }
      let latest = isPlainObject(raw.source002.latest) ? deepClone(raw.source002.latest) : null;
      if (latest && latest.schoolYear && byYear[latest.schoolYear]) {
        latest = deepClone(byYear[latest.schoolYear]);
      }
      base.source002 = { latest, byYear };
    }
    if (isPlainObject(raw.source003) && isPlainObject(raw.source003.years)) {
      const years = {};
      Object.entries(raw.source003.years).forEach(([yr, yObj]) => {
        if (!isPlainObject(yObj)) return;
        const copy = deepClone(yObj);
        copy.schoolYear = yr;
        if (!isPlainObject(copy.students)) copy.students = {};
        Object.entries(copy.students).forEach(([ma, s]) => {
          if (!isPlainObject(s)) return;
          s.ma = String(s.ma || ma);
          s.profileKey = makeProfileKey(yr, s.lop, s.ma);
          if (s.personId != null && String(s.personId).trim() !== "") s.personId = String(s.personId).trim();
          else s.personId = null;
          if (!isPlainObject(s.ky)) s.ky = {};
        });
        const hashes = Array.isArray(copy.importedPackageHashes)
          ? Array.from(new Set(copy.importedPackageHashes.filter(Boolean).map(String)))
          : [];
        if (copy.packageHash && !hashes.includes(String(copy.packageHash))) hashes.push(String(copy.packageHash));
        copy.importedPackageHashes = hashes;
        years[yr] = copy;
      });
      base.source003 = { years };
    }
    if (Array.isArray(raw.studentLinks)) {
      base.studentLinks = raw.studentLinks
        .filter(g => isPlainObject(g) && Array.isArray(g.members) && g.members.length >= 2)
        .map(g => ({
          id: String(g.id || "lnk-" + fingerprint(g.members)),
          confirmedAt: g.confirmedAt || null,
          note: String(g.note || ""),
          members: Array.from(new Set(g.members.map(String)))
        }));
    }
    if (Array.isArray(raw.importLog)) {
      base.importLog = deepClone(raw.importLog).slice(0, 60);
    }
    return base;
  }

  function validateBackupStoreObject(st) {
    if (!isPlainObject(st)) return "Trường store trong bản sao lưu không phải đối tượng hợp lệ.";
    if (!Number.isInteger(Number(st.coreVersion)) || Number(st.coreVersion) < 1 || Number(st.coreVersion) > CORE_VERSION) {
      return `Phiên bản lõi store (${st.coreVersion}) không hợp lệ hoặc mới hơn Bộ Não hiện tại (v${CORE_VERSION}).`;
    }
    if (!["mau", "that", "trong"].includes(st.mode)) {
      return `Trạng thái store.mode ("${st.mode}") không hợp lệ.`;
    }
    if (!Array.isArray(st.students)) return "Bản sao lưu thiếu mảng store.students hợp lệ.";
    if (st.topics8ByYear !== undefined && !isPlainObject(st.topics8ByYear)) return "Bản sao lưu có trường store.topics8ByYear sai cấu trúc.";
    if (st.source001 !== undefined && (!isPlainObject(st.source001) || !isPlainObject(st.source001.years))) return "Bản sao lưu có trường store.source001 sai cấu trúc.";
    if (!isPlainObject(st.source002) || !isPlainObject(st.source002.byYear)) return "Bản sao lưu thiếu cấu trúc store.source002.byYear.";
    if (!isPlainObject(st.source003) || !isPlainObject(st.source003.years)) return "Bản sao lưu thiếu cấu trúc store.source003.years.";
    return null;
  }

  function storeHasRealData(store) {
    const s = store || {};
    const has001 = isPlainObject(s.source001) && Object.keys(s.source001.years || {}).length > 0;
    const has002 = isPlainObject(s.source002) && Object.keys(s.source002.byYear || {}).length > 0;
    const has003 = isPlainObject(s.source003) && Object.keys(s.source003.years || {}).length > 0;
    const hasRealTopics8ByYear = isPlainObject(s.topics8ByYear) && Object.values(s.topics8ByYear).some(e => e && Array.isArray(e.students) && e.students.length > 0);
    const hasRealTopics8Legacy = Array.isArray(s.students) && s.students.length > 0 && !(s.topicMeta && s.topicMeta.sourceCode === "mau") && s.mode === "that";
    const hasRealTopics8 = hasRealTopics8ByYear || hasRealTopics8Legacy;
    return { has001, has002, has003, hasRealTopics8, any: has001 || has002 || has003 || hasRealTopics8 };
  }

  /* Di chuyển không phá hủy từ dữ liệu cũ bn008-data và bn008-sources */
  function migrateLegacyData(legacyData, legacySources) {
    let store;
    if (isPlainObject(legacyData) && Array.isArray(legacyData.students)) {
      store = createEmptyStore();
      if (legacyData.nguon === "mau") {
        store.mode = "mau";
        store.activeSchoolYear = "2026-2027";
        store.students = normalizeTopicStudentList(legacyData.students);
        store.topicMeta = {
          sourceCode: "mau",
          sourceName: "Dữ liệu mẫu tự điền (8 chủ đề)",
          schoolYear: "2026-2027",
          updatedAt: null,
          packageHash: "sample-708-v1"
        };
      } else if (legacyData.nguon === "that" && legacyData.students.length) {
        store.mode = "that";
        const sy = normalizeSchoolYear(legacyData.schoolYear);
        const yr = sy.valid ? sy.value : null;
        store.activeSchoolYear = yr || "";
        store.students = normalizeTopicStudentList(legacyData.students);
        const pkgHash = fingerprint(store.students);
        store.topicMeta = {
          sourceCode: (legacyData.source && legacyData.source.productCode) || "legacy",
          sourceName: (legacyData.source && legacyData.source.productName) || "Dữ liệu 8 chủ đề đã nhập trước đó",
          schoolYear: yr,
          updatedAt: legacyData.updatedAt || null,
          packageHash: pkgHash
        };
        store.topics8ByYear[yr || "__unspecified__"] = {
          schoolYear: yr,
          source: { productCode: store.topicMeta.sourceCode, productName: store.topicMeta.sourceName, productVersion: "" },
          generatedAt: null,
          updatedAt: store.topicMeta.updatedAt,
          packageHash: pkgHash,
          importedPackageHashes: [pkgHash],
          students: deepClone(store.students)
        };
      } else {
        store.mode = "trong";
      }
    } else {
      store = createSampleStore();
    }

    if (isPlainObject(legacySources)) {
      Object.values(legacySources).forEach(pack => {
        if (!pack || !pack.source) return;
        try {
          if (pack.datasetType === "question-bank-summary" && pack.source.productCode === "002" && pack.payload && pack.payload.totals) {
            const sy = normalizeSchoolYear(pack.schoolYear);
            if (!sy.valid) return;
            const yr = sy.value;
            const pkgHash = fingerprint({ source: "002", schoolYear: yr, payload: pack.payload });
            const entry = {
              source: pack.source,
              schoolYear: yr,
              generatedAt: pack.generatedAt || null,
              importedAt: pack.importedAt || pack.generatedAt || null,
              packageHash: pkgHash,
              importedPackageHashes: [pkgHash],
              totals: pack.payload.totals,
              levels: pack.payload.levels || {},
              topics: pack.payload.topics || {},
              byGrade: Array.isArray(pack.payload.byGrade) ? pack.payload.byGrade : [],
              exams: Array.isArray(pack.payload.exams) ? pack.payload.exams : []
            };
            store.source002.byYear[yr] = entry;
            store.source002.latest = entry;
          } else if (pack.datasetType === "student-scores" && pack.source.productCode === "003" && pack.payload) {
            const sy = normalizeSchoolYear(pack.schoolYear);
            if (!sy.valid) return;
            const yr = sy.value;
            if (!store.source003.years[yr]) {
              const stuMap = {};
              if (Array.isArray(pack.payload.students)) {
                pack.payload.students.forEach(s => {
                  const cl = normalizeClassName(s.lop);
                  if (s.ma && cl.valid) {
                    const ma = String(s.ma).trim();
                    stuMap[ma] = {
                      ma,
                      ten: String(s.ten || ""),
                      lop: cl.value,
                      khoi: cl.grade,
                      profileKey: makeProfileKey(yr, cl.value, ma),
                      personId: s.personId ? String(s.personId).trim() : null,
                      ky: s.ky || {}
                    };
                  }
                });
              }
              const yObj = {
                source: pack.source,
                schoolYear: yr,
                generatedAt: pack.generatedAt || null,
                importedAt: pack.importedAt || pack.generatedAt || null,
                packageHash: fingerprint({ source: "003", schoolYear: yr, payload: pack.payload }),
                importedPackageHashes: [],
                note: pack.payload.note || "",
                periods: Array.isArray(pack.payload.periods) && pack.payload.periods.length ? pack.payload.periods : deepClone(DEFAULT_PERIODS),
                totals: null,
                students: stuMap
              };
              yObj.importedPackageHashes = [yObj.packageHash];
              yObj.totals = recompute003YearTotals(yObj);
              store.source003.years[yr] = yObj;
              if (!store.activeSchoolYear) store.activeSchoolYear = yr;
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
      isOlderReimport: false,
      defaultImportMode: "merge",
      stats: {
        totalRows: 0,
        validRows: 0,
        errorRows: 0,
        duplicateRows: 0,
        conflictRows: 0,
        newRecords: 0,
        addedRecords: 0,
        updatedRecords: 0,
        unchangedRecords: 0,
        skippedErrorRows: 0,
        skippedDuplicateRows: 0,
        preservedExistingRecords: 0,
        preservedExistingScores: 0,
        wouldClearScores: 0,
        wouldDropRecords: 0,
        scoredCells: 0,
        emptyCells: 0,
        exemptCells: 0,
        classesCovered: []
      },
      errors: [],
      duplicates: [],
      conflicts: [],
      warnings: [],
      droppedStudents: [],
      droppedMachines: [],
      previewRows: [],
      normalizedPayload: null
    };
  }

  function prepare001Pack(j, fileName, currentStore) {
    const out = basePrepared(fileName);
    out.kind = "001";
    out.schema = SCHEMA_NAME;
    out.schemaVersion = Number(j.schemaVersion);
    out.datasetType = j.datasetType;
    out.source = {
      productCode: String((j.source && j.source.productCode) || "").trim(),
      productName: String((j.source && j.source.productName) || "Quản lí phòng Tin"),
      productVersion: String((j.source && j.source.productVersion) || "")
    };
    if (out.source.productCode !== "001") {
      out.fatalError = `Từ chối gói lab-equipment-status vì source.productCode là "${out.source.productCode}" (chỉ chấp nhận nguồn "001").`;
      return out;
    }
    const sy = normalizeSchoolYear(j.schoolYear);
    if (!sy.valid) {
      out.fatalError = `Gói 001 thiếu hoặc sai định dạng năm học ("${j.schoolYear || ""}"). Cần đúng dạng YYYY-YYYY (ví dụ 2026-2027), Bộ Não không tự suy diễn năm học.`;
      return out;
    }
    out.schoolYear = sy.value;
    if (j.generatedAt != null && String(j.generatedAt).trim() !== "") {
      const dt = new Date(j.generatedAt);
      if (isNaN(dt.getTime())) {
        out.warnings.push(`Thời điểm xuất gói (generatedAt: "${j.generatedAt}") không đúng định dạng thời gian chuẩn ISO.`);
        out.generatedAt = null;
      } else {
        out.generatedAt = dt.toISOString();
      }
    } else {
      out.generatedAt = null;
    }

    const p = isPlainObject(j.payload) ? j.payload : {};
    if (!Array.isArray(p.machines)) {
      out.fatalError = "Gói 001 thiếu danh sách máy (payload.machines).";
      return out;
    }
    if (!p.machines.length) {
      out.fatalError = "Gói 001 có danh sách máy rỗng (payload.machines = []).";
      return out;
    }
    if (p.incidents !== undefined && p.incidents !== null && !Array.isArray(p.incidents)) {
      out.fatalError = "Trường payload.incidents trong gói 001 phải là mảng (hoặc bỏ trống nếu chưa ghi sự cố).";
      return out;
    }
    const hasIncidentData = Array.isArray(p.incidents);
    const rawIncidents = hasIncidentData ? p.incidents : [];

    const existingYear = currentStore && currentStore.source001 && currentStore.source001.years && currentStore.source001.years[out.schoolYear];
    const existingMachines = existingYear && isPlainObject(existingYear.machines) ? existingYear.machines : {};
    const existingIncidents = existingYear && isPlainObject(existingYear.incidents) ? existingYear.incidents : {};

    const seenMachines = {};
    const machinesMap = {};
    out.stats.totalRows = p.machines.length;

    p.machines.forEach((row, idx) => {
      const rowNum = idx + 1;
      if (!isPlainObject(row)) {
        out.errors.push({ row: rowNum, ma: "", ten: "", field: "máy", message: "Bản ghi máy không phải đối tượng hợp lệ." });
        return;
      }
      const ma = normalizeMachineCode(row.ma || row.code, row.machineId !== undefined ? row.machineId : row.id);
      const name = String(row.name || row.ten || (ma ? "Máy " + ma.replace(/^M/, "") : "")).trim();
      const rawStatus = String(row.status || "").trim().toLowerCase();
      const numId = Number(row.machineId !== undefined ? row.machineId : row.id);
      const machineId = Number.isFinite(numId) && numId > 0 ? Math.floor(numId) : null;

      if (!ma) {
        out.errors.push({ row: rowNum, ma: "", ten: name, field: "mã máy", message: "Thiếu mã máy (ma hoặc id)." });
        return;
      }
      if (!MACHINE_STATUSES[rawStatus]) {
        out.errors.push({
          row: rowNum, ma, ten: name, field: "trạng thái máy",
          message: `Trạng thái máy "${row.status || ""}" không hợp lệ (chỉ chấp nhận: ok, issue, repair, off).`
        });
        return;
      }
      if (seenMachines[ma]) {
        out.duplicates.push({
          row: rowNum,
          firstRow: seenMachines[ma].row,
          ma,
          ten: name,
          message: `Trùng mã máy "${ma}" (đã xuất hiện ở dòng ${seenMachines[ma].row}: ${seenMachines[ma].name}). Giữ bản ghi hợp lệ đầu tiên.`
        });
        return;
      }
      seenMachines[ma] = { row: rowNum, name };

      const mObj = { ma, machineId, name: name || ma, status: rawStatus };
      machinesMap[ma] = mObj;

      const prev = existingMachines[ma];
      if (prev) {
        if (prev.status !== mObj.status) {
          out.conflicts.push({
            ma, field: "trạng thái",
            existing: MACHINE_STATUSES[prev.status] || prev.status,
            incoming: MACHINE_STATUSES[mObj.status] || mObj.status,
            message: `${mObj.name} (${ma}) đổi trạng thái: ${MACHINE_STATUSES[prev.status] || prev.status} → ${MACHINE_STATUSES[mObj.status] || mObj.status}.`
          });
        }
        if (canonicalStringify(prev) === canonicalStringify(mObj)) out.stats.unchangedRecords++;
        else out.stats.updatedRecords++;
      } else {
        out.stats.newRecords++;
        out.stats.addedRecords++;
      }
    });

    // Kiểm tra sự cố / lịch sử sửa chữa (nếu nguồn có)
    const seenIncIds = {};
    const incidentsMap = {};
    rawIncidents.forEach((inc, idx) => {
      const rowNum = idx + 1;
      if (!isPlainObject(inc)) {
        out.errors.push({ row: rowNum, ma: "", ten: "", field: "sự cố", message: "Bản ghi sự cố không phải đối tượng hợp lệ." });
        return;
      }
      const id = String(inc.id || "").trim();
      const machineMa = normalizeMachineCode(inc.machineMa || inc.ma, inc.machineId);
      const rawSt = String(inc.status || "").trim().toLowerCase();
      const numMid = Number(inc.machineId);
      const machineId = Number.isFinite(numMid) && numMid > 0 ? Math.floor(numMid) : null;

      if (!id) {
        out.errors.push({ row: rowNum, ma: machineMa, ten: "", field: "mã sự cố", message: "Bản ghi sự cố thiếu mã (id)." });
        return;
      }
      if (seenIncIds[id]) {
        out.duplicates.push({
          row: rowNum, firstRow: seenIncIds[id], ma: id, ten: machineMa,
          message: `Trùng mã sự cố "${id}" (đã xuất hiện ở mục sự cố ${seenIncIds[id]}). Giữ bản ghi đầu tiên.`
        });
        return;
      }
      seenIncIds[id] = rowNum;

      if (!machineMa) {
        out.errors.push({ row: rowNum, ma: id, ten: "", field: "mã máy sự cố", message: `Sự cố "${id}" thiếu mã máy (machineMa/machineId).` });
        return;
      }
      if (!INCIDENT_STATUSES[rawSt]) {
        out.errors.push({
          row: rowNum, ma: machineMa, ten: id, field: "trạng thái sự cố",
          message: `Sự cố "${id}" có trạng thái "${inc.status || ""}" không hợp lệ (chỉ chấp nhận: cho, dang, xong).`
        });
        return;
      }
      const createdDt = normalizeIsoDate(inc.created);
      if (createdDt.empty || !createdDt.valid) {
        out.errors.push({
          row: rowNum, ma: machineMa, ten: id, field: "ngày ghi nhận sự cố",
          message: `Sự cố "${id}" có ngày ghi nhận (created) "${inc.created || ""}" thiếu hoặc không đúng định dạng YYYY-MM-DD.`
        });
        return;
      }
      const doneDt = normalizeIsoDate(inc.doneDate);
      if (!doneDt.valid) {
        out.errors.push({
          row: rowNum, ma: machineMa, ten: id, field: "ngày sửa xong",
          message: `Sự cố "${id}" có ngày sửa xong (doneDate) "${inc.doneDate}" không đúng định dạng YYYY-MM-DD.`
        });
        return;
      }
      if (doneDt.value && doneDt.value < createdDt.value) {
        out.errors.push({
          row: rowNum, ma: machineMa, ten: id, field: "ngày sửa xong",
          message: `Sự cố "${id}" có ngày sửa xong (${doneDt.value}) nhỏ hơn ngày phát sinh (${createdDt.value}).`
        });
        return;
      }
      const rawCost = inc.cost === null || inc.cost === undefined || inc.cost === "" ? 0 : Number(inc.cost);
      if (!Number.isFinite(rawCost) || rawCost < 0) {
        out.errors.push({
          row: rowNum, ma: machineMa, ten: id, field: "chi phí sửa chữa",
          message: `Sự cố "${id}" có chi phí sửa chữa không hợp lệ ("${inc.cost}").`
        });
        return;
      }
      if (!machinesMap[machineMa] && !existingMachines[machineMa]) {
        out.warnings.push(`Sự cố "${id}" gắn với mã máy ${machineMa} chưa có trong danh sách máy năm ${out.schoolYear}.`);
      }

      incidentsMap[id] = {
        id,
        machineMa,
        machineId,
        type: String(inc.type || "Khác").trim(),
        level: String(inc.level || "").trim(),
        status: rawSt,
        created: createdDt.value,
        doneDate: doneDt.value,
        cost: rawCost
      };
    });

    const dropped = [];
    Object.values(existingMachines).forEach(exM => {
      if (!machinesMap[exM.ma]) dropped.push({ ma: exM.ma, name: exM.name, status: exM.status });
    });
    out.droppedMachines = dropped;
    out.droppedStudents = dropped.map(d => ({ ma: d.ma, ten: d.name, lop: MACHINE_STATUSES[d.status] || d.status }));
    out.stats.preservedExistingRecords = dropped.length;
    out.stats.wouldDropRecords = dropped.length;

    const normalized = {
      source: out.source,
      school: String(j.school || "Trường Tiểu học Huỳnh Ngọc Huệ").trim(),
      schoolYear: out.schoolYear,
      generatedAt: out.generatedAt,
      note: String(p.note || "Dữ liệu thiết bị & lịch sử sự cố phòng Tin (001) — không suy diễn thành điểm học sinh."),
      hasIncidentData,
      machines: machinesMap,
      incidents: incidentsMap,
      totals: null
    };
    normalized.totals = recompute001YearTotals(normalized);

    out.packageHash = fingerprint({
      productCode: "001",
      schoolYear: out.schoolYear,
      hasIncidentData,
      machines: normalized.machines,
      incidents: normalized.incidents
    });
    normalized.packageHash = out.packageHash;

    const existingHashes = existingYear
      ? Array.from(new Set([...(existingYear.importedPackageHashes || []), ...(existingYear.packageHash ? [existingYear.packageHash] : [])]))
      : [];
    if (existingYear && existingHashes.includes(out.packageHash)) {
      out.isReimport = true;
      out.isOlderReimport = Boolean(existingYear.packageHash && existingYear.packageHash !== out.packageHash);
      if (out.isOlderReimport) {
        out.warnings.push(`CẢNH BÁO GÓI CŨ ĐÃ NHẬP: Gói 001 phòng Tin năm ${out.schoolYear} đã từng được nhập trước đó và hiện đã có bản mới hơn. Mặc định Bộ Não sẽ BỎ QUA không áp dụng lại để không ghi đè dữ liệu mới hơn; chỉ áp dụng lại khi thầy xác nhận riêng.`);
      } else {
        out.warnings.push(`Gói 001 phòng Tin năm ${out.schoolYear} trùng khớp hoàn toàn với gói đã nhập gần nhất — nhập lại sẽ bỏ qua (không nhân đôi và không ảnh hưởng 002, 003 hay 8 chủ đề).`);
      }
    }
    if (dropped.length > 0 && out.errors.length > 0) {
      out.warnings.push(`Chế độ nhập bổ sung mặc định giữ nguyên ${dropped.length} máy cũ (kể cả dòng bị lỗi hoặc vắng trong tệp này). Chỉ thay toàn bộ năm học khi thầy xác nhận riêng.`);
    }

    const validMachines = Object.values(machinesMap).sort((a, b) => (a.machineId || 9999) - (b.machineId || 9999) || a.ma.localeCompare(b.ma, "vi", { numeric: true }));
    const openIncByMachine = {};
    Object.values(incidentsMap).forEach(inc => {
      if (inc.status !== "xong") openIncByMachine[inc.machineMa] = (openIncByMachine[inc.machineMa] || 0) + 1;
    });

    out.stats.validRows = validMachines.length;
    out.stats.errorRows = out.errors.length;
    out.stats.skippedErrorRows = out.errors.length;
    out.stats.duplicateRows = out.duplicates.length;
    out.stats.skippedDuplicateRows = out.duplicates.length;
    out.stats.conflictRows = out.conflicts.length;
    out.stats.labTotals = normalized.totals;
    out.previewRows = validMachines.slice(0, 10).map(m => ({
      ma: m.ma,
      name: m.name,
      status: m.status,
      statusLabel: MACHINE_STATUSES[m.status] || m.status,
      openIncidents: openIncByMachine[m.ma] || 0
    }));
    out.normalizedPayload = normalized;
    out.ok = validMachines.length > 0;
    if (!out.ok && !out.fatalError) {
      out.fatalError = "Không có bản ghi máy hợp lệ nào trong gói 001 sau khi kiểm tra.";
    }
    return out;
  }

  function prepare002Pack(j, fileName, currentStore) {
    const out = basePrepared(fileName);
    out.kind = "002";
    out.schema = SCHEMA_NAME;
    out.schemaVersion = Number(j.schemaVersion);
    out.datasetType = j.datasetType;
    out.source = {
      productCode: String(j.source.productCode || "").trim(),
      productName: String(j.source.productName || "Ngân hàng câu hỏi Tin học 3–5"),
      productVersion: String(j.source.productVersion || "")
    };
    if (out.source.productCode !== "002") {
      out.fatalError = `Gói question-bank-summary chỉ chấp nhận nguồn 002 (tệp ghi "${out.source.productCode}").`;
      return out;
    }
    const sy = normalizeSchoolYear(j.schoolYear);
    if (!sy.valid) {
      out.fatalError = `Gói 002 thiếu hoặc sai định dạng năm học ("${j.schoolYear || ""}"). Cần đúng dạng YYYY-YYYY (ví dụ 2026-2027), Bộ Não không tự suy diễn năm học.`;
      return out;
    }
    out.schoolYear = sy.value;
    out.generatedAt = j.generatedAt || null;
    const p = j.payload || {};
    const t = p.totals || {};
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
          levels: isPlainObject(g.levels) ? deepClone(g.levels) : {},
          lessons: isPlainObject(g.lessons) ? deepClone(g.lessons) : {},
          topics: isPlainObject(g.topics) ? deepClone(g.topics) : {}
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
          levels: isPlainObject(ex.levels) ? deepClone(ex.levels) : {},
          lessons: isPlainObject(ex.lessons) ? deepClone(ex.lessons) : {}
        }))
      : [];

    const normalized = {
      source: out.source,
      schoolYear: out.schoolYear,
      generatedAt: out.generatedAt,
      totals: { questions, approved, pending, needFix, exams },
      levels: isPlainObject(p.levels) ? deepClone(p.levels) : {},
      topics: isPlainObject(p.topics) ? deepClone(p.topics) : {},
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
    const existingHashes = existing
      ? Array.from(new Set([...(existing.importedPackageHashes || []), ...(existing.packageHash ? [existing.packageHash] : [])]))
      : [];
    if (existing && existingHashes.includes(out.packageHash)) {
      out.isReimport = true;
      out.isOlderReimport = Boolean(existing.packageHash && existing.packageHash !== out.packageHash);
      out.stats.unchangedRecords = 1;
      if (out.isOlderReimport) {
        out.warnings.push(`CẢNH BÁO GÓI CŨ ĐÃ NHẬP: Gói 002 (${out.schoolYear} · ${questions} câu) đã từng được nhập trước đó và hiện đã có bản mới hơn (${existing.totals.questions} câu). Mặc định Bộ Não sẽ BỎ QUA không áp dụng lại để không ghi đè dữ liệu mới hơn; chỉ ghi đè khi thầy xác nhận riêng.`);
        out.conflicts.push({
          ma: "002-" + out.schoolYear,
          field: "Gói cũ 002 (" + out.schoolYear + ")",
          existing: `${existing.totals.questions} câu · ${existing.totals.exams} bộ đề (bản mới hơn)`,
          incoming: `${questions} câu · ${exams} bộ đề (gói cũ đã nhập trước đây)`,
          message: "Gói 002 cũ đã nhập trước đó — mặc định bỏ qua, không ghi đè bản mới hơn."
        });
      } else {
        out.warnings.push("Gói 002 này trùng khớp với gói đã nhập gần nhất — nhập lại sẽ bỏ qua (không áp dụng lại, không nhân đôi và không ghi đè nguồn khác).");
      }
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
      out.stats.addedRecords = 1;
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

  /* Gộp kỳ theo TỪNG TRƯỜNG:
     - Giữ điểm thật đã chấm khi bản nhập bổ sung chỉ cập nhật mức đánh giá (vd: HTT) và để trống điểm.
     - Ngoại lệ Miễn rõ ràng: nếu bản mới đánh dấu Miễn (mien=true hoặc muc=MIEN) -> chuyển trạng thái Miễn (không giữ điểm).
     - Muốn xóa điểm thật đã chấm (chuyển về trống) bắt buộc xác nhận riêng (confirmClearScores: true). */
  function mergeStudentPeriodsDetailed(existingKy, incomingKy, options) {
    const opts = options || {};
    const confirmClearScores = Boolean(opts.confirmClearScores);
    const merged = isPlainObject(existingKy) ? deepClone(existingKy) : {};
    let preservedScores = 0;
    let clearedScores = 0;
    const wouldClearScores = [];

    Object.entries(incomingKy || {}).forEach(([pid, inc]) => {
      if (!isPlainObject(inc)) return;
      const prev = merged[pid];
      if (!prev) {
        merged[pid] = deepClone(inc);
        return;
      }

      const prevHasScore = isFiniteNum(prev.diem10) || isFiniteNum(prev.diem100);
      const incIsExempt = Boolean(inc.mien || inc.muc === "MIEN");
      const incHasScore = !incIsExempt && (isFiniteNum(inc.diem10) || isFiniteNum(inc.diem100));
      const incHasMuc = Boolean(inc.muc && String(inc.muc).trim() !== "");

      // 1. Bản nhập kỳ hoàn toàn rỗng
      if (!incIsExempt && !incHasScore && !incHasMuc) {
        if (prevHasScore) {
          if (confirmClearScores) {
            merged[pid] = {
              ten: inc.ten || prev.ten,
              diem10: null,
              diem100: null,
              muc: prev.muc || null,
              mucTen: prev.mucTen || null,
              mien: false,
              nguon: inc.nguon || prev.nguon || null
            };
            clearedScores++;
          } else {
            preservedScores++;
            wouldClearScores.push({ pid, prevScore10: prev.diem10 });
          }
        }
        return;
      }

      // 2. Ngoại lệ Miễn rõ ràng -> chuyển sang Miễn (điểm = null)
      if (incIsExempt) {
        merged[pid] = {
          ten: inc.ten || prev.ten,
          diem10: null,
          diem100: null,
          muc: "MIEN",
          mucTen: SUMMARY_LEVELS.MIEN,
          mien: true,
          nguon: inc.nguon || prev.nguon || null
        };
        return;
      }

      // 3. Bản nhập không phải Miễn: gộp theo từng trường, KHÔNG thay cả object kỳ!
      let nextDiem10 = null;
      let nextDiem100 = null;
      if (incHasScore) {
        nextDiem10 = isFiniteNum(inc.diem10) ? inc.diem10 : round1(inc.diem100 / 10);
        nextDiem100 = isFiniteNum(inc.diem100) ? inc.diem100 : round1(inc.diem10 * 10);
      } else if (prevHasScore) {
        if (confirmClearScores) {
          nextDiem10 = null;
          nextDiem100 = null;
          clearedScores++;
        } else {
          // Bảo toàn điểm cũ đã chấm khi bản mới chỉ cập nhật mức (ví dụ HTT) và để trống điểm
          nextDiem10 = isFiniteNum(prev.diem10) ? prev.diem10 : round1(prev.diem100 / 10);
          nextDiem100 = isFiniteNum(prev.diem100) ? prev.diem100 : round1(prev.diem10 * 10);
          preservedScores++;
          wouldClearScores.push({ pid, prevScore10: nextDiem10 });
        }
      }

      let nextMuc = prev.muc || null;
      let nextMucTen = prev.mucTen || null;
      if (incHasMuc) {
        nextMuc = inc.muc;
        nextMucTen = inc.mucTen || SUMMARY_LEVELS[inc.muc] || inc.muc;
      } else if (prev.mien && incHasScore) {
        // Nếu trước đó là Miễn mà nay nhập điểm thật (không kèm mức) -> bỏ mức MIEN cũ
        nextMuc = null;
        nextMucTen = null;
      }

      const nextMien = (incHasScore || incHasMuc) ? false : Boolean(prev.mien);

      merged[pid] = {
        ten: inc.ten || prev.ten,
        diem10: nextDiem10,
        diem100: nextDiem100,
        muc: nextMuc,
        mucTen: nextMucTen,
        mien: nextMien,
        nguon: inc.nguon || prev.nguon || null
      };
    });

    return { ky: merged, preservedScores, clearedScores, wouldClearScores };
  }

  function mergeStudentPeriods(existingKy, incomingKy, options) {
    return mergeStudentPeriodsDetailed(existingKy, incomingKy, options).ky;
  }

  function prepare003Pack(j, fileName, currentStore) {
    const out = basePrepared(fileName);
    out.kind = "003";
    out.schema = SCHEMA_NAME;
    out.schemaVersion = Number(j.schemaVersion);
    out.datasetType = j.datasetType;
    out.source = {
      productCode: String((j.source && j.source.productCode) || "").trim(),
      productName: String((j.source && j.source.productName) || "Sổ đánh giá Tin học"),
      productVersion: String((j.source && j.source.productVersion) || "")
    };
    if (out.source.productCode !== "003") {
      out.fatalError = `Từ chối gói điểm định kỳ vì source.productCode là "${out.source.productCode}" (chỉ chấp nhận nguồn "003" trong Pha 1).`;
      return out;
    }
    const sy = normalizeSchoolYear(j.schoolYear);
    if (!sy.valid) {
      out.fatalError = `Gói 003 thiếu hoặc sai định dạng năm học ("${j.schoolYear || ""}"). Cần đúng dạng YYYY-YYYY (ví dụ 2026-2027), Bộ Não không tự suy diễn năm học.`;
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
    const existingStudents = existingYear && isPlainObject(existingYear.students) ? existingYear.students : {};

    out.stats.totalRows = rawStudents.length;

    rawStudents.forEach((row, idx) => {
      const rowNum = idx + 1;
      if (!isPlainObject(row)) {
        out.errors.push({ row: rowNum, ma: "", ten: "", field: "dòng", message: "Bản ghi không phải đối tượng hợp lệ." });
        return;
      }
      const ma = String(row.ma || row.id || "").trim();
      const ten = String(row.ten || row.hoten || row.name || "").trim();
      const cls = normalizeClassName(row.lop || row.class);
      const personId = String(row.personId || row.maCaNhan || row.studentUid || "").trim() || null;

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

      const rawKy = isPlainObject(row.ky) ? row.ky : {};
      const parsedKy = {};
      let rowHasInvalidScore = false;

      // Chỉ xử lý đúng các kỳ thực sự có mặt trong bản ghi đầu vào (không bịa rỗng cho kỳ vắng mặt để bảo toàn kỳ đã lưu khi nhập bổ sung)
      const kyKeys = Object.keys(rawKy);
      kyKeys.forEach(kRaw => {
        const pid = normalizePeriodId(kRaw);
        const rec = rawKy[kRaw];
        const pMeta = periodMap[pid] || { id: pid, ten: (rec && rec.ten) || pid, coDiem: true };
        if (!isPlainObject(rec)) {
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

      const stuObj = {
        ma,
        ten,
        lop: cls.value,
        khoi: cls.grade,
        profileKey: makeProfileKey(out.schoolYear, cls.value, ma),
        personId,
        ky: parsedKy
      };
      studentsMap[ma] = stuObj;
      classesSet.add(cls.value);

      // Kiểm tra xung đột & thay đổi so với dữ liệu hiện có cùng năm học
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
        const mergeDet = mergeStudentPeriodsDetailed(prev.ky, stuObj.ky, { confirmClearScores: false });
        if (mergeDet.preservedScores > 0) {
          out.stats.preservedExistingScores += mergeDet.preservedScores;
          out.stats.wouldClearScores += mergeDet.wouldClearScores.length;
        }
        const mergedPreview = {
          ma: stuObj.ma,
          ten: stuObj.ten || prev.ten,
          lop: stuObj.lop,
          khoi: stuObj.khoi,
          profileKey: makeProfileKey(out.schoolYear, stuObj.lop, stuObj.ma),
          personId: stuObj.personId || prev.personId || null,
          ky: mergeDet.ky
        };
        if (canonicalStringify(prev) === canonicalStringify(mergedPreview)) {
          out.stats.unchangedRecords++;
        } else {
          out.stats.updatedRecords++;
        }
      } else {
        out.stats.newRecords++;
        out.stats.addedRecords++;
      }
    });

    // Thống kê hồ sơ hiện có sẽ được bảo toàn (ở chế độ nhập bổ sung) hoặc bị loại (nếu chọn thay toàn bộ)
    const dropped = [];
    Object.values(existingStudents).forEach(exStu => {
      if (!studentsMap[exStu.ma]) {
        dropped.push({ ma: exStu.ma, ten: exStu.ten, lop: exStu.lop });
      }
    });
    out.droppedStudents = dropped;
    out.stats.preservedExistingRecords = dropped.length;
    out.stats.wouldDropRecords = dropped.length;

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

    const existingHashes = existingYear
      ? Array.from(new Set([...(existingYear.importedPackageHashes || []), ...(existingYear.packageHash ? [existingYear.packageHash] : [])]))
      : [];
    if (existingYear && existingHashes.includes(out.packageHash)) {
      out.isReimport = true;
      out.isOlderReimport = Boolean(existingYear.packageHash && existingYear.packageHash !== out.packageHash);
      if (out.isOlderReimport) {
        out.warnings.push(`CẢNH BÁO GÓI CŨ ĐÃ NHẬP: Gói 003 năm ${out.schoolYear} này đã từng được nhập trước đó và hiện đã có bản mới hơn. Mặc định Bộ Não sẽ BỎ QUA không áp dụng lại để không ghi đè điểm mới hơn; chỉ áp dụng lại nếu thầy xác nhận riêng.`);
      } else {
        out.warnings.push("Gói 003 năm " + out.schoolYear + " trùng khớp hoàn toàn với gói đã nhập gần nhất — nhập lại sẽ bỏ qua (không áp dụng lại, không nhân đôi và không ghi đè nguồn khác).");
      }
    }
    if (out.stats.preservedExistingScores > 0) {
      out.warnings.push(`Nhập bổ sung giữ nguyên ${out.stats.preservedExistingScores} điểm kỳ đã chấm trước đó (khi tệp mới chỉ bổ sung mức đánh giá hoặc để trống điểm). Nếu thật sự muốn xóa điểm đã chấm cần xác nhận riêng.`);
    }
    if (dropped.length > 0 && out.errors.length > 0) {
      out.warnings.push(`Chế độ nhập bổ sung mặc định sẽ giữ nguyên ${dropped.length} hồ sơ cũ (kể cả dòng bị lỗi hoặc vắng trong tệp này). Chỉ thay toàn bộ năm học nếu thầy xác nhận riêng.`);
    }

    out.stats.validRows = validList.length;
    out.stats.errorRows = out.errors.length;
    out.stats.skippedErrorRows = out.errors.length;
    out.stats.duplicateRows = out.duplicates.length;
    out.stats.skippedDuplicateRows = out.duplicates.length;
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

    if (meta.schoolYear != null && String(meta.schoolYear).trim() !== "") {
      const sy = normalizeSchoolYear(meta.schoolYear);
      if (!sy.valid) {
        out.fatalError = `Năm học "${meta.schoolYear}" không đúng định dạng YYYY-YYYY (ví dụ 2026-2027). Bộ Não không tự suy diễn năm học.`;
        return out;
      }
      out.schoolYear = sy.value;
    } else if (meta.requireSchoolYear) {
      out.fatalError = "Gói tule-bo-nao thiếu trường năm học (schoolYear) hợp lệ dạng YYYY-YYYY.";
      return out;
    } else {
      out.schoolYear = null;
      out.warnings.push("Tệp chưa ghi cột/trường năm học — hệ thống giữ trạng thái chưa ghi năm học (không tự đoán năm).");
    }

    out.generatedAt = meta.generatedAt || null;
    const scale = meta.scale === 10 ? 10 : 100;

    const seenIds = {};
    const validList = [];
    const validMap = {};
    const classesSet = new Set();
    let scoredCells = 0, emptyCells = 0, exemptCells = 0;

    const yrKey = out.schoolYear || "__unspecified__";
    const normCur = currentStore ? normalizeStore(currentStore) : null;
    const existingYearEntry = (normCur && normCur.topics8ByYear && normCur.topics8ByYear[yrKey]) || null;
    const otherYears = normCur && normCur.topics8ByYear
      ? Object.keys(normCur.topics8ByYear).filter(k => k !== yrKey && normCur.topics8ByYear[k].students.length > 0).sort()
      : [];

    const existingMap = {};
    if (existingYearEntry && Array.isArray(existingYearEntry.students)) {
      existingYearEntry.students.forEach(s => { existingMap[s.ma] = s; });
    }

    out.stats.totalRows = rawRows.length;

    rawRows.forEach((row, idx) => {
      const rowNum = row._rowNum || (idx + 1);
      const ma = String(row.ma || "").trim();
      const ten = String(row.ten || "").trim();
      const cls = normalizeClassName(row.lop);
      const personId = String(row.personId || row.maCaNhan || "").trim() || null;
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

      const stu = { ma, ten, lop: cls.value, khoi: cls.grade, personId, diem: parsedDiem };
      validList.push(stu);
      validMap[ma] = stu;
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
        const mergedDiem = prev.diem.map((oldV, ti) => (stu.diem[ti] === null && oldV !== null) ? oldV : stu.diem[ti]);
        const mergedPreview = Object.assign({}, prev, stu, { diem: mergedDiem });
        if (canonicalStringify(prev) === canonicalStringify(mergedPreview)) out.stats.unchangedRecords++;
        else out.stats.updatedRecords++;
      } else {
        out.stats.newRecords++;
        out.stats.addedRecords++;
      }
    });

    const dropped = [];
    Object.values(existingMap).forEach(exStu => {
      if (!validMap[exStu.ma]) dropped.push({ ma: exStu.ma, ten: exStu.ten, lop: exStu.lop });
    });
    out.droppedStudents = dropped;
    out.stats.preservedExistingRecords = dropped.length;
    out.stats.wouldDropRecords = dropped.length;

    out.packageHash = fingerprint({ kind: "topics8", schoolYear: out.schoolYear, students: validList });
    const existingHashes = existingYearEntry
      ? Array.from(new Set([...(existingYearEntry.importedPackageHashes || []), ...(existingYearEntry.packageHash ? [existingYearEntry.packageHash] : [])]))
      : [];
    if (existingYearEntry && existingHashes.includes(out.packageHash)) {
      out.isReimport = true;
      out.isOlderReimport = Boolean(existingYearEntry.packageHash && existingYearEntry.packageHash !== out.packageHash);
      if (out.isOlderReimport) {
        out.warnings.push(`CẢNH BÁO GÓI CŨ ĐÃ NHẬP: Tệp 8 chủ đề (${out.schoolYear || "chưa ghi năm"}) đã từng được nhập trước đó và hiện đã có bản mới hơn. Mặc định Bộ Não sẽ BỎ QUA không áp dụng lại để không ghi đè dữ liệu mới hơn.`);
      } else {
        out.warnings.push("Tệp điểm 8 chủ đề này trùng khớp với gói đã nhập gần nhất — nhập lại sẽ bỏ qua (không áp dụng lại, không nhân đôi và không ghi đè nguồn 002/003).");
      }
    }
    if (otherYears.length > 0) {
      const labelYears = otherYears.map(k => (k === "__unspecified__" ? "chưa ghi năm" : k)).join(", ");
      out.warnings.push(`Lõi đang lưu bảng 8 chủ đề của năm khác (${labelYears}) — hệ thống lưu tách riêng theo từng năm học, giữ nguyên hoàn toàn các năm trước khi nhập năm ${out.schoolYear || "chưa ghi năm"}.`);
    }

    out.stats.validRows = validList.length;
    out.stats.errorRows = out.errors.length;
    out.stats.skippedErrorRows = out.errors.length;
    out.stats.duplicateRows = out.duplicates.length;
    out.stats.skippedDuplicateRows = out.duplicates.length;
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
    const iPerson = findCol(["personid", "macanhan", "studentuid", "uid"]);

    if (iMa < 0 || iLop < 0) {
      out.fatalError = "CSV định kỳ thiếu cột bắt buộc: ma (mã học sinh) và lop (lớp).";
      return out;
    }
    if (iNam < 0) {
      out.fatalError = "CSV định kỳ thiếu cột nam_hoc (năm học dạng YYYY-YYYY). Bộ Não không tự suy diễn năm học.";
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
      const syRaw = c[iNam];
      const sy = normalizeSchoolYear(syRaw);
      const pid = iKy >= 0 ? normalizePeriodId(c[iKy] || "CKHKI") : "CKHKI";
      const personId = iPerson >= 0 ? (String(c[iPerson] || "").trim() || null) : null;

      if (!ma) { out.errors.push({ row: rowNum, ma: "", ten, field: "mã học sinh", message: "Thiếu mã học sinh." }); continue; }
      if (!cls.valid) { out.errors.push({ row: rowNum, ma, ten, field: "lớp", message: `Lớp "${c[iLop] || ""}" không thuộc 21 lớp khối 3–5.` }); continue; }
      if (!sy.valid) { out.errors.push({ row: rowNum, ma, ten, field: "năm học", message: `Năm học "${syRaw || ""}" thiếu hoặc không đúng định dạng YYYY-YYYY.` }); continue; }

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
        yearsBucket[sy.value][ma] = {
          ma,
          ten,
          lop: cls.value,
          khoi: cls.grade,
          profileKey: makeProfileKey(sy.value, cls.value, ma),
          personId,
          ky: {}
        };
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
    const dropped = [];
    yearKeys.forEach(yr => {
      const stuMap = yearsBucket[yr];
      const existingYear = currentStore && currentStore.source003 && currentStore.source003.years && currentStore.source003.years[yr];
      const existingStudents = existingYear && isPlainObject(existingYear.students) ? existingYear.students : {};

      Object.values(stuMap).forEach(st => {
        const prev = existingStudents[st.ma];
        if (!prev) {
          out.stats.newRecords++;
          out.stats.addedRecords++;
        } else {
          const mergeDet = mergeStudentPeriodsDetailed(prev.ky, st.ky, { confirmClearScores: false });
          if (mergeDet.preservedScores > 0) {
            out.stats.preservedExistingScores += mergeDet.preservedScores;
            out.stats.wouldClearScores += mergeDet.wouldClearScores.length;
          }
          const merged = Object.assign({}, prev, { ky: mergeDet.ky });
          if (canonicalStringify(prev) === canonicalStringify(merged)) out.stats.unchangedRecords++;
          else out.stats.updatedRecords++;
        }
      });
      Object.values(existingStudents).forEach(exStu => {
        if (!stuMap[exStu.ma]) dropped.push({ schoolYear: yr, ma: exStu.ma, ten: exStu.ten, lop: exStu.lop });
      });

      const yPayload = {
        source: out.source,
        schoolYear: yr,
        generatedAt: new Date().toISOString(),
        note: "Nhập từ CSV định kỳ — giữ nguyên điểm trống và Miễn, tách biệt với điểm 8 chủ đề.",
        periods: deepClone(DEFAULT_PERIODS),
        totals: null,
        students: stuMap
      };
      yPayload.totals = recompute003YearTotals(yPayload);
      yPayload.packageHash = fingerprint({ productCode: "003", schoolYear: yr, students: stuMap });
      multiYearPayloads[yr] = yPayload;
    });

    out.droppedStudents = dropped;
    out.stats.preservedExistingRecords = dropped.length;
    out.stats.wouldDropRecords = dropped.length;
    out.schoolYear = yearKeys[yearKeys.length - 1];
    out.packageHash = fingerprint({ kind: "003-csv", years: multiYearPayloads });
    const firstYearMap = multiYearPayloads[out.schoolYear].students;
    const totalUniqueStudents = yearKeys.reduce((acc, yr) => acc + Object.keys(multiYearPayloads[yr].students).length, 0);

    const allSame = yearKeys.every(yr => {
      const exY = currentStore && currentStore.source003 && currentStore.source003.years && currentStore.source003.years[yr];
      if (!exY) return false;
      const hashes = Array.from(new Set([...(exY.importedPackageHashes || []), ...(exY.packageHash ? [exY.packageHash] : [])]));
      return hashes.includes(multiYearPayloads[yr].packageHash);
    });
    if (allSame) {
      out.isReimport = true;
      out.isOlderReimport = yearKeys.some(yr => {
        const exY = currentStore && currentStore.source003 && currentStore.source003.years && currentStore.source003.years[yr];
        return Boolean(exY && exY.packageHash && exY.packageHash !== multiYearPayloads[yr].packageHash);
      });
      out.warnings.push(out.isOlderReimport
        ? "CẢNH BÁO GÓI CŨ ĐÃ NHẬP: Tệp CSV định kỳ này đã từng được nhập trước đó và hiện đã có bản mới hơn. Mặc định Bộ Não sẽ BỎ QUA không ghi đè bản mới hơn."
        : "Tệp CSV định kỳ trùng khớp với dữ liệu đã nhập — nhập lại sẽ bỏ qua (không nhân đôi bản ghi).");
    }
    if (out.stats.preservedExistingScores > 0) {
      out.warnings.push(`Nhập bổ sung giữ nguyên ${out.stats.preservedExistingScores} điểm kỳ đã chấm trước đó (khi tệp mới chỉ bổ sung mức đánh giá hoặc để trống điểm).`);
    }

    out.stats.validRows = totalUniqueStudents;
    out.stats.errorRows = out.errors.length;
    out.stats.skippedErrorRows = out.errors.length;
    out.stats.duplicateRows = out.duplicates.length;
    out.stats.skippedDuplicateRows = out.duplicates.length;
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

      // 1. Bản sao lưu Mạch Ngọc — kiểm tra chặt schemaVersion và cấu trúc store
      if (isPlainObject(j) && j.schema === BACKUP_SCHEMA) {
        const ver = Number(j.schemaVersion);
        if (!Number.isInteger(ver) || ver < 1 || ver > CORE_VERSION) {
          out.fatalError = `Bản sao lưu Mạch Ngọc có schemaVersion không hợp lệ hoặc mới hơn Bộ Não hiện tại ("${j.schemaVersion}", hỗ trợ v1–v${CORE_VERSION}).`;
          return out;
        }
        const stErr = validateBackupStoreObject(j.store);
        if (stErr) {
          out.fatalError = "Bản sao lưu Mạch Ngọc bị lỗi cấu trúc: " + stErr;
          return out;
        }
        out.kind = "backup";
        out.schema = BACKUP_SCHEMA;
        out.schemaVersion = ver;
        out.source = { productCode: "backup", productName: "Bản sao lưu Mạch Ngọc", productVersion: String(ver) };
        out.generatedAt = j.exportedAt || null;
        const normStore = normalizeStore(j.store);
        out.schoolYear = normStore.activeSchoolYear || null;
        out.packageHash = fingerprint(normStore);
        out.normalizedPayload = normStore;
        out.stats.totalRows = normStore.students.length
          + Object.values(normStore.source003.years).reduce((s, y) => s + Object.keys(y.students || {}).length, 0)
          + Object.values((normStore.source001 && normStore.source001.years) || {}).reduce((s, y) => s + Object.keys(y.machines || {}).length, 0);
        out.stats.validRows = out.stats.totalRows;
        out.ok = true;
        return out;
      }

      // 2. Gói chuẩn tule-bo-nao
      if (isPlainObject(j) && j.schema === SCHEMA_NAME) {
        const ver = Number(j.schemaVersion);
        if (!Number.isInteger(ver) || ver < 1) {
          out.fatalError = `Gói tule-bo-nao thiếu hoặc sai schemaVersion ("${j.schemaVersion}").`;
          return out;
        }
        if (ver > SUPPORTED_SCHEMA_VERSION) {
          out.fatalError = `Gói chuẩn tule-bo-nao v${ver} mới hơn Bộ Não hiện tại (hỗ trợ v${SUPPORTED_SCHEMA_VERSION}).`;
          return out;
        }
        if (!isPlainObject(j.source) || !String(j.source.productCode || "").trim() || !j.datasetType || !isPlainObject(j.payload)) {
          out.fatalError = "Gói tule-bo-nao thiếu thông tin bắt buộc (source.productCode, datasetType hoặc payload).";
          return out;
        }
        const pCode = String(j.source.productCode).trim();
        if (j.datasetType === "lab-equipment-status") {
          return prepare001Pack(j, fileName, currentStore);
        }
        if (j.datasetType === "question-bank-summary") {
          return prepare002Pack(j, fileName, currentStore);
        }
        if (j.datasetType === "student-scores") {
          const arr = j.payload.students || j.payload.records || [];
          const hasPeriodicShape = Array.isArray(arr) && arr.some(x => isPlainObject(x) && (x.ky || x.periods || x.diem10 !== undefined) && !Array.isArray(x.diem));
          // Chặn tuyệt đối nguồn khác (vd: 007) giả danh gói 003
          if (pCode === "003" || hasPeriodicShape) {
            if (pCode !== "003") {
              out.fatalError = `Từ chối gói nguồn "${pCode}" giả danh dữ liệu định kỳ 003. Hiện chỉ chấp nhận nguồn 001, 002 và 003.`;
              return out;
            }
            if (Array.isArray(arr) && arr.some(x => isPlainObject(x) && Array.isArray(x.diem))) {
              out.fatalError = "Gói nguồn 003 không được chứa mảng điểm 8 chủ đề (tách biệt hoàn toàn giữa định kỳ 003 và 8 chủ đề).";
              return out;
            }
            return prepare003Pack(j, fileName, currentStore);
          }
          if (!ALLOWED_TOPICS8_BRAIN_CODES.includes(pCode)) {
            out.fatalError = `Bộ Não chưa mở nhận gói tule-bo-nao từ nguồn "${pCode}". Hiện chỉ hỗ trợ 001 Quản lí phòng Tin, 002 Ngân hàng câu hỏi, 003 Sổ đánh giá Tin học và tệp CSV/JSON 8 chủ đề.`;
            return out;
          }
          const rawRows = (Array.isArray(arr) ? arr : []).map((s, idx) => ({
            _rowNum: idx + 1,
            ma: s && (s.ma || s.id),
            ten: s && (s.ten || s.hoten || s.name),
            lop: s && (s.lop || s.class),
            personId: s && (s.personId || s.maCaNhan),
            diem: s && (s.diem || s.scores)
          }));
          return prepareTopics8Records(rawRows, {
            schema: SCHEMA_NAME,
            schemaVersion: ver,
            source: j.source,
            schoolYear: j.schoolYear,
            requireSchoolYear: true,
            generatedAt: j.generatedAt,
            scale: j.payload.scale === 10 ? 10 : 100
          }, fileName, currentStore);
        }
        out.fatalError = `Bộ Não chưa mở loại dữ liệu "${j.datasetType}" từ nguồn ${pCode}. Hiện chỉ hỗ trợ 001 Quản lí phòng Tin, 002 Ngân hàng câu hỏi và 003 Sổ đánh giá Tin học.`;
        return out;
      }

      // 3. JSON danh sách học sinh 8 chủ đề (tương thích ngược)
      const list = Array.isArray(j) ? j : (isPlainObject(j) && Array.isArray(j.students) ? j.students : null);
      if (list) {
        const rawRows = list.map((s, idx) => ({
          _rowNum: idx + 1,
          ma: s && (s.ma || s.id),
          ten: s && (s.ten || s.hoten || s.name),
          lop: s && (s.lop || s.class),
          personId: s && (s.personId || s.maCaNhan),
          diem: s && (s.diem || s.scores)
        }));
        return prepareTopics8Records(rawRows, {
          schema: "legacy-json",
          source: (isPlainObject(j) && j.source) || { productCode: "json", productName: "Tệp JSON 8 chủ đề", productVersion: "" },
          schoolYear: isPlainObject(j) ? j.schoolYear : null,
          requireSchoolYear: false,
          generatedAt: isPlainObject(j) ? j.generatedAt : null,
          scale: isPlainObject(j) && j.scale === 10 ? 10 : 100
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
    const iPerson = findCol(["personid", "macanhan", "studentuid", "uid"]);

    if (iMa < 0 || iLop < 0) {
      out.fatalError = "CSV thiếu cột bắt buộc: ma (mã học sinh) và lop (lớp).";
      return out;
    }

    const topicIdx = TOPICS.map(t => head.indexOf(normKey(t)));
    const hasAllTopicHeaders = topicIdx.every(i => i >= 0);
    if (!hasAllTopicHeaders && (iKy >= 0 || iDiem10 >= 0)) {
      return preparePeriodicCSV(rows, head, fileName, currentStore);
    }

    // CSV 8 chủ đề
    let detectedSchoolYear = null;
    if (iNam >= 0) {
      const yearsFound = new Set();
      for (let r = 1; r < rows.length; r++) {
        const rawY = rows[r][iNam];
        if (rawY != null && String(rawY).trim() !== "") {
          const sy = normalizeSchoolYear(rawY);
          if (!sy.valid) {
            out.fatalError = `Dòng ${r + 1}: năm học "${rawY}" không đúng định dạng YYYY-YYYY.`;
            return out;
          }
          yearsFound.add(sy.value);
        }
      }
      if (yearsFound.size > 1) {
        out.fatalError = `CSV 8 chủ đề trộn nhiều năm học (${Array.from(yearsFound).join(", ")}). Vui lòng tách riêng từng năm học.`;
        return out;
      }
      if (yearsFound.size === 1) detectedSchoolYear = Array.from(yearsFound)[0];
    }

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
        personId: iPerson >= 0 ? (c[iPerson] || "") : "",
        diem
      });
    }
    return prepareTopics8Records(rawRows, {
      schema: "csv",
      source: { productCode: "csv", productName: "Tệp CSV điểm 8 chủ đề", productVersion: "csv" },
      schoolYear: detectedSchoolYear,
      requireSchoolYear: false,
      generatedAt: new Date().toISOString(),
      scale: 100
    }, fileName, currentStore);
  }

  /* ================= XÁC NHẬN NHẬP (GỘP AN TOÀN / THAY TOÀN BỘ CÓ XÁC NHẬN) + SAO LƯU + HOÀN TÁC ================= */
  function createBackupSnapshot(store, reason) {
    return {
      id: "bk-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
      createdAt: new Date().toISOString(),
      reason: reason || "Sao lưu tự động trước khi thay đổi dữ liệu",
      store: deepClone(store)
    };
  }

  function apply001YearImport(existingYear, incomingYear, importMode, now) {
    const prevHashes = existingYear
      ? Array.from(new Set([...(existingYear.importedPackageHashes || []), ...(existingYear.packageHash ? [existingYear.packageHash] : [])]))
      : [];
    const nextHashes = Array.from(new Set([...prevHashes, ...(incomingYear.packageHash ? [incomingYear.packageHash] : [])]));

    let added = 0, updated = 0, unchanged = 0, preserved = 0, dropped = 0;
    let mergedMachines;
    let mergedIncidents;

    if (importMode === "replace" || !existingYear || !isPlainObject(existingYear.machines)) {
      const prevM = (existingYear && isPlainObject(existingYear.machines)) ? existingYear.machines : {};
      mergedMachines = deepClone(incomingYear.machines);
      Object.keys(mergedMachines).forEach(ma => {
        if (!prevM[ma]) added++;
        else if (canonicalStringify(prevM[ma]) === canonicalStringify(mergedMachines[ma])) unchanged++;
        else updated++;
      });
      Object.keys(prevM).forEach(ma => {
        if (!mergedMachines[ma]) dropped++;
      });
      mergedIncidents = deepClone(incomingYear.incidents || {});
    } else {
      mergedMachines = deepClone(existingYear.machines);
      const touchedM = new Set();
      Object.entries(incomingYear.machines || {}).forEach(([ma, incM]) => {
        touchedM.add(ma);
        const prev = mergedMachines[ma];
        if (!prev) {
          mergedMachines[ma] = deepClone(incM);
          added++;
        } else {
          const nextM = {
            ma: incM.ma,
            machineId: incM.machineId != null ? incM.machineId : prev.machineId,
            name: incM.name || prev.name,
            status: incM.status
          };
          if (canonicalStringify(prev) === canonicalStringify(nextM)) unchanged++;
          else updated++;
          mergedMachines[ma] = nextM;
        }
      });
      Object.keys(existingYear.machines).forEach(ma => {
        if (!touchedM.has(ma)) preserved++;
      });

      mergedIncidents = deepClone(existingYear.incidents || {});
      Object.entries(incomingYear.incidents || {}).forEach(([id, incObj]) => {
        mergedIncidents[id] = deepClone(incObj);
      });
    }

    const outYear = {
      source: deepClone(incomingYear.source),
      school: incomingYear.school || (existingYear && existingYear.school) || "Trường Tiểu học Huỳnh Ngọc Huệ",
      schoolYear: incomingYear.schoolYear,
      generatedAt: incomingYear.generatedAt || (existingYear && existingYear.generatedAt) || null,
      importedAt: now,
      packageHash: incomingYear.packageHash,
      importedPackageHashes: nextHashes,
      note: incomingYear.note || (existingYear && existingYear.note) || "",
      hasIncidentData: importMode === "replace"
        ? Boolean(incomingYear.hasIncidentData)
        : Boolean((existingYear && existingYear.hasIncidentData) || incomingYear.hasIncidentData),
      machines: mergedMachines,
      incidents: mergedIncidents,
      totals: null
    };
    outYear.totals = recompute001YearTotals(outYear);
    return { yearObj: outYear, added, updated, unchanged, preserved, dropped };
  }

  function apply003YearImport(existingYear, incomingYear, importMode, now, opts) {
    const o = opts || {};
    const incomingPeriods = Array.isArray(incomingYear.periods) && incomingYear.periods.length ? incomingYear.periods : deepClone(DEFAULT_PERIODS);
    const prevHashes = existingYear
      ? Array.from(new Set([...(existingYear.importedPackageHashes || []), ...(existingYear.packageHash ? [existingYear.packageHash] : [])]))
      : [];
    const nextHashes = Array.from(new Set([...prevHashes, ...(incomingYear.packageHash ? [incomingYear.packageHash] : [])]));

    let added = 0, updated = 0, unchanged = 0, preserved = 0, dropped = 0, preservedScores = 0, clearedScores = 0;
    let mergedStudents;

    if (importMode === "replace" || !existingYear || !isPlainObject(existingYear.students)) {
      const prevMap = (existingYear && isPlainObject(existingYear.students)) ? existingYear.students : {};
      mergedStudents = deepClone(incomingYear.students);
      Object.keys(mergedStudents).forEach(ma => {
        if (!prevMap[ma]) added++;
        else if (canonicalStringify(prevMap[ma]) === canonicalStringify(mergedStudents[ma])) unchanged++;
        else updated++;
      });
      Object.keys(prevMap).forEach(ma => {
        if (!mergedStudents[ma]) dropped++;
      });
    } else {
      mergedStudents = deepClone(existingYear.students);
      const touched = new Set();
      Object.entries(incomingYear.students || {}).forEach(([ma, incStu]) => {
        touched.add(ma);
        const prev = mergedStudents[ma];
        if (!prev) {
          mergedStudents[ma] = deepClone(incStu);
          added++;
        } else {
          const mergeDet = mergeStudentPeriodsDetailed(prev.ky, incStu.ky, { confirmClearScores: Boolean(o.confirmClearScores) });
          preservedScores += mergeDet.preservedScores;
          clearedScores += mergeDet.clearedScores;
          const mergedStu = {
            ma: incStu.ma,
            ten: incStu.ten || prev.ten,
            lop: incStu.lop || prev.lop,
            khoi: incStu.khoi || prev.khoi,
            profileKey: makeProfileKey(incomingYear.schoolYear, incStu.lop || prev.lop, incStu.ma),
            personId: incStu.personId || prev.personId || null,
            ky: mergeDet.ky
          };
          if (canonicalStringify(prev) === canonicalStringify(mergedStu)) unchanged++;
          else updated++;
          mergedStudents[ma] = mergedStu;
        }
      });
      Object.keys(existingYear.students).forEach(ma => {
        if (!touched.has(ma)) preserved++;
      });
    }

    // Hợp nhất danh sách kỳ không làm mất định nghĩa kỳ cũ
    const periodById = {};
    ((existingYear && existingYear.periods) || []).forEach(p => { periodById[p.id] = deepClone(p); });
    incomingPeriods.forEach(p => { periodById[p.id] = deepClone(p); });
    const mergedPeriods = Object.values(periodById);

    const outYear = {
      source: deepClone(incomingYear.source),
      schoolYear: incomingYear.schoolYear,
      generatedAt: incomingYear.generatedAt || (existingYear && existingYear.generatedAt) || null,
      importedAt: now,
      packageHash: incomingYear.packageHash,
      importedPackageHashes: nextHashes,
      note: incomingYear.note || (existingYear && existingYear.note) || "",
      periods: mergedPeriods,
      totals: null,
      students: mergedStudents
    };
    outYear.totals = recompute003YearTotals(outYear);
    return { yearObj: outYear, added, updated, unchanged, preserved, dropped, preservedScores, clearedScores };
  }

  function commitImport(currentStore, prepared, options) {
    if (!prepared || !prepared.ok || !prepared.normalizedPayload) {
      throw new Error((prepared && prepared.fatalError) || "Gói dữ liệu chưa hợp lệ để xác nhận nhập.");
    }
    const opts = options || {};
    const importMode = opts.importMode === "replace" ? "replace" : "merge";
    if (importMode === "replace" && !opts.confirmReplace) {
      throw new Error("Chế độ thay toàn bộ yêu cầu người dùng xác nhận riêng (confirmReplace: true) để tránh mất hồ sơ cũ.");
    }

    const now = new Date().toISOString();
    const backupSnapshot = createBackupSnapshot(
      currentStore,
      `Trước khi ${importMode === "replace" ? "thay toàn bộ" : "nhập"} ${prepared.source.productCode} (${prepared.fileName || prepared.kind})`
    );
    const next = normalizeStore(deepClone(currentStore));
    let summaryMessage = "";
    let commitStats = {
      added: 0,
      updated: 0,
      unchanged: 0,
      preserved: 0,
      preservedScores: 0,
      clearedScores: 0,
      dropped: 0,
      skippedReimport: 0,
      skippedErrors: prepared.stats.errorRows || 0,
      skippedDuplicates: prepared.stats.duplicateRows || 0
    };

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
        commitStats,
        summaryMessage: "Đã khôi phục toàn bộ dữ liệu từ bản sao lưu. Bản trước đó đã được lưu để hoàn tác nếu cần."
      };
    }

    // IDEMPOTENCE THỰC SỰ: gói đã nhập trước đó (đặc biệt là gói cũ hơn bản hiện tại) KHÔNG được tự áp dụng lại để ghi đè dữ liệu mới hơn!
    // Ngoại lệ duy nhất: thầy xác nhận riêng confirmReapplyOldPackage, hoặc cố ý chọn thay toàn bộ có xác nhận riêng (importMode=replace & confirmReplace=true).
    if (prepared.isReimport && !opts.confirmReapplyOldPackage && !(importMode === "replace" && opts.confirmReplace)) {
      commitStats.skippedReimport = prepared.stats.validRows || 1;
      summaryMessage = prepared.isOlderReimport
        ? `Đã bỏ qua gói cũ đã từng nhập trước đó (${prepared.source.productCode} · ${prepared.schoolYear || "—"}): giữ nguyên dữ liệu mới hơn, không ghi đè. Chỉ áp dụng lại gói cũ khi thầy xác nhận riêng.`
        : `Nhập lặp gói đã nhập (${prepared.source.productCode} · ${prepared.schoolYear || "—"}): bỏ qua áp dụng lại, giữ nguyên toàn bộ dữ liệu hiện có và không ảnh hưởng nguồn khác.`;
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
          mode: importMode,
          status: "reimport",
          summary: summaryMessage
        },
        ...(next.importLog || [])
      ].slice(0, 60);
      return { store: next, backupSnapshot, commitStats, skippedReimport: true, summaryMessage };
    }

    if (prepared.kind === "001") {
      const yr = prepared.normalizedPayload.schoolYear;
      if (!isPlainObject(next.source001) || !isPlainObject(next.source001.years)) next.source001 = { years: {} };
      const r = apply001YearImport(next.source001.years[yr], prepared.normalizedPayload, importMode, now);
      next.source001.years[yr] = r.yearObj;
      if (!next.activeSchoolYear) next.activeSchoolYear = yr;
      if (next.mode === "trong") next.mode = "that";
      commitStats.added = r.added;
      commitStats.updated = r.updated;
      commitStats.unchanged = r.unchanged;
      commitStats.preserved = r.preserved;
      commitStats.dropped = r.dropped;
      const t = r.yearObj.totals;
      summaryMessage = prepared.isReimport
        ? `Đã xác nhận áp dụng lại gói cũ 001 (${yr}): ${t.machines} máy (${t.ok} tốt, ${t.issue} cần sửa, ${t.repair} đang sửa). Bản trước đó đã được sao lưu để hoàn tác.`
        : `Đã nhập nguồn 001 · ${r.yearObj.source.productName} (${yr}): ${t.machines} máy (${t.ok} hoạt động, ${t.issue} cần sửa, ${t.repair} đang sửa${t.off ? `, ${t.off} ngừng dùng` : ""})${r.yearObj.hasIncidentData ? ` · ${t.incidentsTotal} sự cố (${t.incidentsWaiting} chờ, ${t.incidentsInProgress} đang sửa, ${t.incidentsResolved} đã xong)` : " · chưa kèm sự cố"} · thêm ${r.added}, cập nhật ${r.updated}, giữ nguyên ${r.unchanged + r.preserved}, bỏ qua lỗi/trùng ${commitStats.skippedErrors + commitStats.skippedDuplicates}${r.dropped ? `, loại ${r.dropped} máy cũ` : ""}. Nguồn 002, 003 và 8 chủ đề được giữ nguyên.`;
    } else if (prepared.kind === "002") {
      const p = deepClone(prepared.normalizedPayload);
      const prev002 = next.source002.byYear[p.schoolYear];
      const prevHashes = prev002
        ? Array.from(new Set([...(prev002.importedPackageHashes || []), ...(prev002.packageHash ? [prev002.packageHash] : [])]))
        : [];
      p.importedAt = now;
      p.importedPackageHashes = Array.from(new Set([...prevHashes, ...(p.packageHash ? [p.packageHash] : [])]));
      next.source002.byYear[p.schoolYear] = p;
      next.source002.latest = p;
      if (!next.activeSchoolYear) next.activeSchoolYear = p.schoolYear;
      const t = p.totals;
      commitStats.added = prepared.stats.addedRecords;
      commitStats.updated = prepared.stats.updatedRecords;
      commitStats.unchanged = prepared.stats.unchangedRecords;
      summaryMessage = prepared.isReimport
        ? `Đã xác nhận áp dụng lại gói 002 (${p.schoolYear}): ${t.questions} câu hỏi và ${t.exams} bộ đề (bản trước đó đã được sao lưu).`
        : `Đã nhập nguồn 002 · ${p.source.productName} (${p.schoolYear}): ${t.questions} câu (${t.approved} đã duyệt, ${t.pending} chờ duyệt, ${t.needFix} cần sửa) và ${t.exams} bộ đề. Dữ liệu học sinh và 003 được giữ nguyên.`;
    } else if (prepared.kind === "003") {
      if (prepared.normalizedPayload.multiYear) {
        const years = Object.keys(prepared.normalizedPayload.multiYear).sort();
        years.forEach(yr => {
          const r = apply003YearImport(next.source003.years[yr], prepared.normalizedPayload.multiYear[yr], importMode, now, opts);
          next.source003.years[yr] = r.yearObj;
          commitStats.added += r.added;
          commitStats.updated += r.updated;
          commitStats.unchanged += r.unchanged;
          commitStats.preserved += r.preserved;
          commitStats.preservedScores += r.preservedScores;
          commitStats.clearedScores += r.clearedScores;
          commitStats.dropped += r.dropped;
        });
        next.activeSchoolYear = years[years.length - 1];
        if (next.mode === "trong") next.mode = "that";
        summaryMessage = `Đã nhập dữ liệu định kỳ 003 (${years.join(", ")} · chế độ ${importMode === "replace" ? "thay toàn bộ" : "bổ sung an toàn"}): thêm ${commitStats.added}, cập nhật ${commitStats.updated}, giữ nguyên ${commitStats.unchanged + commitStats.preserved}${commitStats.preservedScores ? `, bảo toàn ${commitStats.preservedScores} điểm kỳ đã chấm` : ""}, bỏ qua lỗi/trùng ${commitStats.skippedErrors + commitStats.skippedDuplicates}${commitStats.dropped ? `, loại ${commitStats.dropped} hồ sơ cũ` : ""}. Không tự tạo điểm 8 chủ đề.`;
      } else {
        const yr = prepared.normalizedPayload.schoolYear;
        const r = apply003YearImport(next.source003.years[yr], prepared.normalizedPayload, importMode, now, opts);
        next.source003.years[yr] = r.yearObj;
        next.activeSchoolYear = yr;
        if (next.mode === "trong") next.mode = "that";
        commitStats.added = r.added;
        commitStats.updated = r.updated;
        commitStats.unchanged = r.unchanged;
        commitStats.preserved = r.preserved;
        commitStats.preservedScores = r.preservedScores;
        commitStats.clearedScores = r.clearedScores;
        commitStats.dropped = r.dropped;
        const t = r.yearObj.totals;
        summaryMessage = prepared.isReimport
          ? `Đã xác nhận áp dụng lại gói cũ 003 (${yr}): ${t.students} học sinh (bản trước đó đã được sao lưu để hoàn tác).`
          : `Đã nhập nguồn 003 · ${r.yearObj.source.productName} (${yr}): ${t.students} học sinh (${t.classes} lớp) · thêm ${r.added}, cập nhật ${r.updated}, giữ nguyên ${r.unchanged + r.preserved}${r.preservedScores ? `, bảo toàn ${r.preservedScores} điểm kỳ đã chấm` : ""}, bỏ qua lỗi/trùng ${commitStats.skippedErrors + commitStats.skippedDuplicates}${r.dropped ? `, loại ${r.dropped} hồ sơ cũ` : ""} · ${t.scoredRecords} lượt có điểm · ${t.exemptRecords} lượt Miễn · ${t.emptyRecords} lượt trống. Điểm 8 chủ đề tách riêng, không tự tạo.`;
      }
    } else if (prepared.kind === "topics8") {
      const p = deepClone(prepared.normalizedPayload);
      const yrKey = p.schoolYear || "__unspecified__";
      const existingEntry = (next.topics8ByYear && next.topics8ByYear[yrKey]) || null;
      const prevHashes = existingEntry
        ? Array.from(new Set([...(existingEntry.importedPackageHashes || []), ...(existingEntry.packageHash ? [existingEntry.packageHash] : [])]))
        : [];
      const nextHashes = Array.from(new Set([...prevHashes, ...(p.packageHash ? [p.packageHash] : [])]));

      let resultStudents;
      if (importMode === "merge" && existingEntry && Array.isArray(existingEntry.students)) {
        const mergedMap = {};
        existingEntry.students.forEach(s => { mergedMap[s.ma] = deepClone(s); });
        const touched = new Set();
        p.students.forEach(inc => {
          touched.add(inc.ma);
          const prev = mergedMap[inc.ma];
          if (!prev) {
            mergedMap[inc.ma] = inc;
            commitStats.added++;
          } else {
            const mergedDiem = prev.diem.map((oldV, ti) => {
              const newV = inc.diem[ti];
              return (newV === null && oldV !== null) ? oldV : newV;
            });
            const mergedStu = Object.assign({}, prev, inc, { diem: mergedDiem });
            if (canonicalStringify(prev) === canonicalStringify(mergedStu)) commitStats.unchanged++;
            else commitStats.updated++;
            mergedMap[inc.ma] = mergedStu;
          }
        });
        existingEntry.students.forEach(s => { if (!touched.has(s.ma)) commitStats.preserved++; });
        resultStudents = Object.values(mergedMap);
      } else {
        if (existingEntry && importMode === "replace") {
          const incIds = new Set(p.students.map(s => s.ma));
          commitStats.dropped = existingEntry.students.filter(s => !incIds.has(s.ma)).length;
        }
        commitStats.added = p.students.length;
        resultStudents = p.students;
      }

      if (!isPlainObject(next.topics8ByYear)) next.topics8ByYear = {};
      next.topics8ByYear[yrKey] = {
        schoolYear: p.schoolYear,
        source: deepClone(p.source),
        generatedAt: p.generatedAt || null,
        updatedAt: now,
        packageHash: p.packageHash,
        importedPackageHashes: nextHashes,
        students: resultStudents
      };

      // Giữ đồng bộ gương students/topicMeta với năm vừa nhập (còn mọi năm cũ vẫn lưu nguyên trong topics8ByYear)
      next.students = deepClone(resultStudents);
      next.mode = "that";
      if (p.schoolYear) next.activeSchoolYear = p.schoolYear;
      next.topicMeta = {
        sourceCode: p.source.productCode || "csv",
        sourceName: p.source.productName || "Dữ liệu 8 chủ đề",
        schoolYear: p.schoolYear,
        updatedAt: now,
        generatedAt: p.generatedAt || null,
        packageHash: p.packageHash
      };
      const otherYearCount = Object.keys(next.topics8ByYear).filter(k => k !== yrKey && next.topics8ByYear[k].students.length > 0).length;
      summaryMessage = `Đã nhập ${resultStudents.length} hồ sơ 8 chủ đề (${p.schoolYear || "chưa ghi năm"} · thêm ${commitStats.added}, cập nhật ${commitStats.updated}, giữ nguyên ${commitStats.unchanged + commitStats.preserved}, bỏ qua lỗi/trùng ${commitStats.skippedErrors + commitStats.skippedDuplicates}${commitStats.dropped ? `, loại ${commitStats.dropped} hồ sơ cũ` : ""})${otherYearCount ? ` · vẫn giữ nguyên ${otherYearCount} năm học 8 chủ đề khác` : ""}. Nguồn 002 và 003 được giữ nguyên.`;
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
        mode: importMode,
        status: prepared.isReimport ? "reimport" : "imported",
        summary: summaryMessage
      },
      ...(next.importLog || [])
    ].slice(0, 60);

    return { store: next, backupSnapshot, commitStats, summaryMessage };
  }

  function clearSampleOnly(currentStore) {
    const backupSnapshot = createBackupSnapshot(currentStore, "Trước khi xóa dữ liệu mẫu 8 chủ đề");
    const next = normalizeStore(deepClone(currentStore));
    if (next.mode === "mau" || (next.topicMeta && next.topicMeta.sourceCode === "mau")) {
      next.students = [];
      next.topicMeta = null;
      const real = storeHasRealData(next);
      next.mode = real.any ? "that" : "trong";
      if (!real.any) next.activeSchoolYear = "";
    }
    return { store: next, backupSnapshot };
  }

  function restoreSampleData(currentStore, options) {
    const opts = options || {};
    const real = storeHasRealData(currentStore);
    // Không tự ghi đè dữ liệu thật khi chưa có xác nhận rõ ràng
    if (real.any && !opts.confirmed) {
      return {
        ok: false,
        requiresConfirmation: true,
        hasRealTopics8: real.hasRealTopics8,
        error: real.hasRealTopics8
          ? "Đang có dữ liệu thật 8 chủ đề. Khôi phục mẫu 708 em sẽ thay thế bảng 8 chủ đề hiện có — cần xác nhận riêng (confirmed: true)."
          : "Đang có dữ liệu thật (002/003) trong Bộ Não. Khôi phục mẫu 708 em cần xác nhận riêng để tránh nhầm lẫn với dữ liệu thật."
      };
    }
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
    const nextReal = storeHasRealData(next);
    next.mode = nextReal.any ? "that" : "mau";
    if (!next.activeSchoolYear) next.activeSchoolYear = "2026-2027";
    return { ok: true, store: next, backupSnapshot };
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

  /* ================= LƯU TRỮ AN TOÀN GIAO DỊCH (CHỐNG ĐẦY LOCALSTORAGE) ================= */
  function persistStoreTransaction(storage, keys, prevStore, nextStore, prevBackups, backupSnapshot) {
    const storeKey = (keys && keys.storeKey) || "bn008-store-v2";
    const backupKey = (keys && keys.backupKey) || "bn008-backups-v1";
    const normNext = normalizeStore(nextStore);
    const nextStoreRaw = JSON.stringify(normNext);
    const fallbackExport = createBackupExport(normNext);

    if (!storage || typeof storage.setItem !== "function" || typeof storage.getItem !== "function") {
      return {
        ok: false,
        code: "STORAGE_UNAVAILABLE",
        error: "Trình duyệt không hỗ trợ lưu trữ cục bộ (localStorage). Dữ liệu cũ giữ nguyên; hãy tải tệp JSON về máy.",
        fallbackExport
      };
    }

    let prevStoreRaw = null, prevBackupsRaw = null;
    try {
      prevStoreRaw = storage.getItem(storeKey);
      prevBackupsRaw = storage.getItem(backupKey);
    } catch (e) {
      return {
        ok: false,
        code: "STORAGE_READ_ERROR",
        error: "Không đọc được bộ nhớ trình duyệt: " + e.message,
        fallbackExport
      };
    }

    const rollbackAll = () => {
      try {
        if (prevStoreRaw === null) storage.removeItem(storeKey);
        else storage.setItem(storeKey, prevStoreRaw);
      } catch (e) { /* best effort */ }
      try {
        if (prevBackupsRaw === null) storage.removeItem(backupKey);
        else storage.setItem(backupKey, prevBackupsRaw);
      } catch (e) { /* best effort */ }
    };

    // Bước 1: ghi store mới và kiểm tra đọc lại (read-back verify)
    try {
      storage.setItem(storeKey, nextStoreRaw);
      const check = storage.getItem(storeKey);
      if (check !== nextStoreRaw) throw new Error("Kiểm tra đọc lại bộ nhớ không khớp.");
    } catch (err) {
      rollbackAll();
      return {
        ok: false,
        code: "STORAGE_FULL",
        error: "Không thể lưu dữ liệu mới vì bộ nhớ trình duyệt (localStorage) đã đầy hoặc bị khóa. Dữ liệu cũ và bản sao lưu cũ vẫn được giữ nguyên an toàn. Hãy tải tệp JSON về máy để không mất dữ liệu.",
        detail: err && err.message ? err.message : String(err),
        fallbackExport
      };
    }

    // Bước 2: ghi danh sách sao lưu (nếu có backupSnapshot hoặc prevBackups cần cập nhật) và kiểm tra đọc lại
    const targetBackups = backupSnapshot ? pushBackup(prevBackups, backupSnapshot) : (Array.isArray(prevBackups) ? prevBackups.slice(0, MAX_BACKUPS) : []);
    let savedBackups = null;
    let trimmedCount = 0;

    if (targetBackups.length === 0) {
      try {
        storage.setItem(backupKey, "[]");
        if (storage.getItem(backupKey) !== "[]") throw new Error("Read-back backup mismatch");
        savedBackups = [];
      } catch (err) {
        rollbackAll();
        return {
          ok: false,
          code: "BACKUP_STORAGE_FULL",
          error: "Không thể cập nhật kho sao lưu cục bộ. Đã hoàn nguyên dữ liệu cũ an toàn — hãy tải tệp JSON về máy.",
          detail: err && err.message ? err.message : String(err),
          fallbackExport
        };
      }
    } else {
      // Cố giữ toàn bộ stack; nếu thiếu chỗ thì cắt dần bản CŨ NHẤT nhưng BẮT BUỘC giữ ít nhất bản sao lưu mới nhất (index 0)
      for (let len = targetBackups.length; len >= 1; len--) {
        const candidate = targetBackups.slice(0, len);
        const rawBk = JSON.stringify(candidate);
        try {
          storage.setItem(backupKey, rawBk);
          if (storage.getItem(backupKey) === rawBk) {
            savedBackups = candidate;
            trimmedCount = targetBackups.length - len;
            break;
          }
        } catch (err) {
          // Thử cắt bản cũ hơn ở vòng tiếp theo
        }
      }
      if (!savedBackups) {
        rollbackAll();
        return {
          ok: false,
          code: "BACKUP_STORAGE_FULL",
          error: "Bộ nhớ trình duyệt không đủ chỗ để lưu đồng thời dữ liệu mới và bản sao lưu hoàn tác. Đã giữ nguyên dữ liệu cũ và sao lưu cũ an toàn — hãy tải tệp JSON về máy hoặc dọn bớt dữ liệu.",
          fallbackExport
        };
      }
    }

    return {
      ok: true,
      store: normNext,
      backups: savedBackups,
      warning: trimmedCount > 0 ? `Bộ nhớ trình duyệt gần đầy: đã giữ bản sao lưu mới nhất và dọn ${trimmedCount} bản cũ hơn.` : null
    };
  }

  /* ================= ĐỊNH DANH & GHÉP LIÊN NĂM CÓ XÁC NHẬN ================= */
  function findProfileInStore(store, ref) {
    const yearsMap = (store && store.source003 && store.source003.years) || {};
    if (typeof ref === "string" && ref.includes("|")) {
      const parsed = parseProfileKey(ref);
      if (!parsed) return null;
      const yObj = yearsMap[parsed.schoolYear];
      const st = yObj && yObj.students && yObj.students[parsed.ma];
      if (!st || st.lop !== parsed.lop) return null;
      return { schoolYear: parsed.schoolYear, student: st, yearObj: yObj, profileKey: makeProfileKey(parsed.schoolYear, st.lop, st.ma) };
    }
    if (isPlainObject(ref)) {
      const yr = ref.schoolYear;
      const yObj = yr && yearsMap[yr];
      const st = yObj && yObj.students && yObj.students[ref.ma];
      if (!st) return null;
      if (ref.lop && st.lop !== ref.lop) return null;
      return { schoolYear: yr, student: st, yearObj: yObj, profileKey: makeProfileKey(yr, st.lop, st.ma) };
    }
    // Gọi ngắn bằng mã chuỗi: chỉ tra đúng năm học đang hoạt động (không tự ghép xuyên năm!)
    if (typeof ref === "string" && ref.trim()) {
      const ma = ref.trim();
      const years = Object.keys(yearsMap).sort();
      const targetYear = (store.activeSchoolYear && yearsMap[store.activeSchoolYear]) ? store.activeSchoolYear : years[years.length - 1];
      if (!targetYear) return null;
      const yObj = yearsMap[targetYear];
      const st = yObj && yObj.students && yObj.students[ma];
      if (!st) return null;
      return { schoolYear: targetYear, student: st, yearObj: yObj, profileKey: makeProfileKey(targetYear, st.lop, st.ma) };
    }
    return null;
  }

  function confirmStudentLink(currentStore, profileKeyA, profileKeyB, options) {
    const opts = options || {};
    const a = findProfileInStore(currentStore, profileKeyA);
    const b = findProfileInStore(currentStore, profileKeyB);
    if (!a || !b) return { ok: false, error: "Không tìm thấy đủ hai hồ sơ học sinh để ghép liên năm." };
    if (a.schoolYear === b.schoolYear && a.profileKey === b.profileKey) {
      return { ok: false, error: "Hai hồ sơ trùng nhau." };
    }
    if (a.schoolYear === b.schoolYear) {
      return { ok: false, error: "Không ghép hai hồ sơ trong cùng một năm học." };
    }
    if (a.student.ten && b.student.ten && norm(a.student.ten) !== norm(b.student.ten) && !opts.allowDifferentName) {
      return {
        ok: false,
        requiresNameOverride: true,
        error: `Hai hồ sơ có họ tên khác nhau ("${a.student.ten}" và "${b.student.ten}") — không tự ghép; cần thầy xác nhận rõ ràng nếu chắc chắn là cùng một học sinh.`
      };
    }

    const backupSnapshot = createBackupSnapshot(currentStore, `Trước khi xác nhận ghép liên năm ${a.profileKey} ↔ ${b.profileKey}`);
    const next = normalizeStore(deepClone(currentStore));
    const existingGroups = next.studentLinks || [];
    const matched = [];
    const others = [];
    existingGroups.forEach(g => {
      if (g.members.includes(a.profileKey) || g.members.includes(b.profileKey)) matched.push(g);
      else others.push(g);
    });
    const combinedMembers = Array.from(new Set([
      a.profileKey,
      b.profileKey,
      ...matched.reduce((acc, g) => acc.concat(g.members), [])
    ]));
    others.push({
      id: (matched[0] && matched[0].id) || ("lnk-" + Date.now().toString(36)),
      confirmedAt: new Date().toISOString(),
      note: String(opts.note || `Thầy xác nhận ghép ${a.student.ten} (${a.schoolYear} · ${a.student.lop}) ↔ ${b.student.ten} (${b.schoolYear} · ${b.student.lop})`),
      members: combinedMembers
    });
    next.studentLinks = others;
    return { ok: true, store: next, backupSnapshot };
  }

  function unlinkStudentProfile(currentStore, profileKey) {
    const backupSnapshot = createBackupSnapshot(currentStore, `Trước khi hủy ghép liên năm ${profileKey}`);
    const next = normalizeStore(deepClone(currentStore));
    next.studentLinks = (next.studentLinks || [])
      .map(g => Object.assign({}, g, { members: g.members.filter(m => m !== profileKey) }))
      .filter(g => g.members.length >= 2);
    return { ok: true, store: next, backupSnapshot };
  }

  function getStudentProfileHistory(store, ref) {
    const target = findProfileInStore(store, ref);
    if (!target) {
      return { rows: [], profile: null, linkedProfiles: [], candidates: [], mismatchedSameId: [], isMultiYearLinked: false };
    }
    const yearsMap = (store && store.source003 && store.source003.years) || {};
    const linkGroup = (store.studentLinks || []).find(g => g.members.includes(target.profileKey)) || null;
    const confirmedSet = new Set(linkGroup ? linkGroup.members : []);

    const linkedProfiles = [target];
    const linkedKeys = new Set([target.profileKey]);
    const candidates = [];
    const mismatchedSameId = [];

    Object.keys(yearsMap).sort().forEach(yr => {
      if (yr === target.schoolYear) return;
      const yObj = yearsMap[yr];
      Object.values((yObj && yObj.students) || {}).forEach(st => {
        const pk = makeProfileKey(yr, st.lop, st.ma);
        const sameName = Boolean(target.student.ten && st.ten && norm(target.student.ten) === norm(st.ten));
        const samePersonId = Boolean(target.student.personId && st.personId && target.student.personId === st.personId);
        const isTeacherConfirmed = confirmedSet.has(pk);

        if (isTeacherConfirmed) {
          if (!linkedKeys.has(pk)) {
            linkedKeys.add(pk);
            linkedProfiles.push({ schoolYear: yr, student: st, yearObj: yObj, profileKey: pk, linkReason: "teacher-confirmed" });
          }
          return;
        }
        if (samePersonId) {
          if (sameName || !target.student.ten || !st.ten) {
            if (!linkedKeys.has(pk)) {
              linkedKeys.add(pk);
              linkedProfiles.push({ schoolYear: yr, student: st, yearObj: yObj, profileKey: pk, linkReason: "person-id" });
            }
          } else {
            mismatchedSameId.push({
              schoolYear: yr, lop: st.lop, ma: st.ma, ten: st.ten, profileKey: pk,
              reason: `Trùng ID cá nhân "${st.personId}" nhưng khác họ tên ("${st.ten}" vs "${target.student.ten}") — không tự ghép.`
            });
          }
          return;
        }
        // Không tự ghép chỉ theo mã lớp-số thứ tự (hs-3-1-1...) hoặc chưa xác nhận!
        if (st.ma === target.student.ma && !sameName) {
          mismatchedSameId.push({
            schoolYear: yr, lop: st.lop, ma: st.ma, ten: st.ten, profileKey: pk,
            reason: `Cùng mã "${st.ma}" ở năm ${yr} nhưng khác họ tên ("${st.ten}" vs "${target.student.ten}") — tách riêng, tuyệt đối không ghép.`
          });
          return;
        }
        if (sameName) {
          candidates.push({
            schoolYear: yr, lop: st.lop, ma: st.ma, ten: st.ten, profileKey: pk,
            sameMa: st.ma === target.student.ma,
            reason: st.ma === target.student.ma
              ? `Cùng họ tên và cùng mã tại năm ${yr} (chưa xác nhận liên năm).`
              : `Cùng họ tên ở lớp ${st.lop} năm ${yr} (khác mã theo lớp — cần thầy xác nhận để ghép liên năm).`
          });
        }
      });
    });

    linkedProfiles.sort((a, b) => a.schoolYear.localeCompare(b.schoolYear));
    const rows = [];
    linkedProfiles.forEach(item => {
      const periods = (item.yearObj.periods && item.yearObj.periods.length) ? item.yearObj.periods : DEFAULT_PERIODS;
      periods.forEach(p => {
        const rec = item.student.ky && item.student.ky[p.id];
        if (!rec) return;
        rows.push({
          schoolYear: item.schoolYear,
          lop: item.student.lop,
          ma: item.student.ma,
          ten: item.student.ten,
          profileKey: item.profileKey,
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

    return {
      rows,
      profile: {
        schoolYear: target.schoolYear,
        lop: target.student.lop,
        ma: target.student.ma,
        ten: target.student.ten,
        personId: target.student.personId,
        profileKey: target.profileKey,
        isEphemeralSeatId: isEphemeralSeatId(target.student.ma)
      },
      linkedProfiles: linkedProfiles.map(x => ({
        schoolYear: x.schoolYear,
        lop: x.student.lop,
        ma: x.student.ma,
        ten: x.student.ten,
        profileKey: x.profileKey,
        linkReason: x.linkReason || "self"
      })),
      candidates,
      mismatchedSameId,
      isMultiYearLinked: linkedProfiles.length > 1
    };
  }

  function getStudentHistory(store, ref) {
    return getStudentProfileHistory(store, ref).rows;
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

  /* Phân biệt rõ: trạng thái KỲ MỚI NHẤT (có thể là Miễn!) và ĐIỂM GẦN NHẤT của kỳ trước đó — tuyệt đối không gắn điểm kỳ trước cho kỳ Miễn! */
  function latestPeriodicScoreOf(stu003, periods) {
    const order = (periods && periods.length ? periods.map(p => p.id) : DEFAULT_PERIODS.map(p => p.id));
    let lastScore100 = null, lastScore10 = null, lastScorePeriod = null, lastScoreMuc = null;
    let latestPeriodId = null, latestPeriodMuc = null, latestPeriodIsExempt = false;
    let latestPeriodScore10 = null, latestPeriodScore100 = null;
    let anyExempt = false, scoredPeriods = 0, exemptPeriods = 0, emptyPeriods = 0;

    order.forEach(pid => {
      const rec = stu003 && stu003.ky && stu003.ky[pid];
      if (!rec) { emptyPeriods++; return; }
      const isMien = Boolean(rec.mien || rec.muc === "MIEN");
      if (isMien) {
        anyExempt = true;
        exemptPeriods++;
        latestPeriodId = pid;
        latestPeriodMuc = "MIEN";
        latestPeriodIsExempt = true;
        latestPeriodScore10 = null;
        latestPeriodScore100 = null;
      } else if (isFiniteNum(rec.diem100)) {
        scoredPeriods++;
        const s10 = isFiniteNum(rec.diem10) ? rec.diem10 : round1(rec.diem100 / 10);
        lastScore100 = rec.diem100;
        lastScore10 = s10;
        lastScorePeriod = pid;
        lastScoreMuc = rec.muc || null;
        latestPeriodId = pid;
        latestPeriodMuc = rec.muc || null;
        latestPeriodIsExempt = false;
        latestPeriodScore10 = s10;
        latestPeriodScore100 = rec.diem100;
      } else {
        emptyPeriods++;
        if (rec.muc) {
          latestPeriodId = pid;
          latestPeriodMuc = rec.muc;
          latestPeriodIsExempt = false;
          latestPeriodScore10 = null;
          latestPeriodScore100 = null;
        }
      }
    });

    // Điểm hiệu lực hiện tại: nếu kỳ mới nhất có ghi nhận là Miễn -> null (không gắn điểm kỳ trước vào kỳ Miễn!)
    const effectiveScore100 = latestPeriodIsExempt ? null : lastScore100;
    const effectiveScore10 = latestPeriodIsExempt ? null : lastScore10;
    const effectivePeriod = latestPeriodIsExempt ? latestPeriodId : (lastScorePeriod || latestPeriodId);

    return {
      latestScore100: effectiveScore100,
      latestScore10: effectiveScore10,
      latestPeriod: effectivePeriod,
      latestMuc: latestPeriodMuc,
      latestPeriodId,
      latestPeriodIsExempt,
      latestPeriodScore10,
      latestPeriodScore100,
      lastScore10,
      lastScore100,
      lastScorePeriod,
      lastScoreMuc,
      anyExempt,
      scoredPeriods,
      exemptPeriods,
      emptyPeriods
    };
  }

  function analyzeStore(store, settings, filters) {
    const stStore = normalizeStore(store);
    const cfg = Object.assign({ nguongYeu: 60, nguongKha: 75 }, settings || {});
    const flt = Object.assign({ schoolYear: "", lop: "" }, filters || {});
    const weak = cfg.nguongYeu;

    const years001 = Object.keys((stStore.source001 && stStore.source001.years) || {}).sort();
    const years002 = Object.keys((stStore.source002 && stStore.source002.byYear) || {}).sort();
    const years003 = Object.keys((stStore.source003 && stStore.source003.years) || {}).sort();
    const topics8Map = isPlainObject(stStore.topics8ByYear) ? stStore.topics8ByYear : {};
    const yearsTopics8 = Object.keys(topics8Map)
      .filter(k => k !== "__unspecified__" && topics8Map[k] && Array.isArray(topics8Map[k].students) && topics8Map[k].students.length > 0)
      .sort();
    const hasUnspecifiedTopics8 = Boolean(topics8Map.__unspecified__ && Array.isArray(topics8Map.__unspecified__.students) && topics8Map.__unspecified__.students.length > 0);
    const storeIsSampleTopics = Boolean(stStore.topicMeta && stStore.topicMeta.sourceCode === "mau" && stStore.students.some(s => Array.isArray(s.diem) && s.diem.length === 8));
    const sampleTopicsYear = storeIsSampleTopics ? ((stStore.topicMeta && stStore.topicMeta.schoolYear) || "2026-2027") : null;

    const allYearsSet = new Set([...years001, ...years002, ...years003, ...yearsTopics8]);
    if (sampleTopicsYear) allYearsSet.add(sampleTopicsYear);
    const availableYears = Array.from(allYearsSet).sort();

    // Lọc năm học NGHIÊM NGẶT: nếu người dùng chọn năm cụ thể thì KHÔNG fallback sang năm khác!
    const explicitYear = flt.schoolYear ? String(flt.schoolYear).trim() : "";
    const effectiveYear = explicitYear || (stStore.activeSchoolYear && allYearsSet.has(stStore.activeSchoolYear) ? stStore.activeSchoolYear : (availableYears[availableYears.length - 1] || ""));

    // 0. Phân tích nguồn 001 (Quản lí phòng Tin) — KHÔNG fallback sang năm khác khi explicitYear được chọn
    const selectedYear001 = explicitYear
      ? (stStore.source001 && stStore.source001.years && stStore.source001.years[explicitYear] ? explicitYear : null)
      : (effectiveYear && stStore.source001 && stStore.source001.years && stStore.source001.years[effectiveYear] ? effectiveYear : null);
    const missing001ForYear = Boolean(explicitYear && !selectedYear001 && years001.length > 0);
    let lab001 = null;
    if (selectedYear001 && stStore.source001 && stStore.source001.years[selectedYear001]) {
      const y1 = stStore.source001.years[selectedYear001];
      const machinesList = Object.values(y1.machines || {}).sort((a, b) => (a.machineId || 9999) - (b.machineId || 9999) || a.ma.localeCompare(b.ma, "vi", { numeric: true }));
      const incidentsList = Object.values(y1.incidents || {}).sort((a, b) => String(b.created || "").localeCompare(String(a.created || "")) || String(b.id || "").localeCompare(String(a.id || "")));
      const openIncidents = incidentsList.filter(inc => inc.status !== "xong");
      const openByMachine = {};
      openIncidents.forEach(inc => {
        if (!openByMachine[inc.machineMa]) openByMachine[inc.machineMa] = [];
        openByMachine[inc.machineMa].push(inc);
      });
      const actionMachines = machinesList
        .filter(m => m.status === "issue" || m.status === "repair" || (openByMachine[m.ma] && openByMachine[m.ma].length > 0))
        .map(m => {
          const openList = openByMachine[m.ma] || [];
          return {
            ma: m.ma,
            machineId: m.machineId,
            name: m.name,
            status: m.status,
            statusLabel: MACHINE_STATUSES[m.status] || m.status,
            openIncidentsCount: openList.length,
            openIncidents: openList,
            latestIncident: openList[0] || null
          };
        });
      lab001 = {
        schoolYear: selectedYear001,
        availableYears: years001,
        school: y1.school || "Trường Tiểu học Huỳnh Ngọc Huệ",
        source: y1.source || { productCode: "001", productName: "Quản lí phòng Tin", productVersion: "" },
        generatedAt: y1.generatedAt || null,
        importedAt: y1.importedAt || null,
        note: y1.note || "",
        hasIncidentData: Boolean(y1.hasIncidentData),
        totals: recompute001YearTotals(y1),
        machines: machinesList,
        incidents: incidentsList,
        openIncidents,
        actionMachines
      };
    }

    // 1. Phân tích nguồn 002 — KHÔNG fallback sang năm khác khi explicitYear được chọn
    const active002 = explicitYear
      ? (stStore.source002.byYear[explicitYear] || null)
      : (effectiveYear ? (stStore.source002.byYear[effectiveYear] || null) : (stStore.source002.latest || null));
    const missing002ForYear = Boolean(explicitYear && !active002 && years002.length > 0);

    // 2. Phân tích nguồn 003 — KHÔNG fallback sang năm khác khi explicitYear được chọn
    const selectedYear003 = explicitYear
      ? (stStore.source003.years[explicitYear] ? explicitYear : null)
      : (effectiveYear && stStore.source003.years[effectiveYear] ? effectiveYear : null);
    const missing003ForYear = Boolean(explicitYear && !selectedYear003 && years003.length > 0);

    // 3. Phân tích 8 chủ đề — đọc đúng theo năm học từ topics8ByYear (KHÔNG mất năm cũ, KHÔNG fallback năm khác)
    let activeTopics8Entry = null;
    let activeTopics8IsSample = false;
    if (explicitYear) {
      if (topics8Map[explicitYear] && topics8Map[explicitYear].students.length) {
        activeTopics8Entry = topics8Map[explicitYear];
      } else if (storeIsSampleTopics && sampleTopicsYear === explicitYear) {
        activeTopics8IsSample = true;
      }
    } else {
      if (effectiveYear && topics8Map[effectiveYear] && topics8Map[effectiveYear].students.length) {
        activeTopics8Entry = topics8Map[effectiveYear];
      } else if (!effectiveYear && hasUnspecifiedTopics8) {
        activeTopics8Entry = topics8Map.__unspecified__;
      } else if (!yearsTopics8.length && hasUnspecifiedTopics8) {
        activeTopics8Entry = topics8Map.__unspecified__;
      } else if (storeIsSampleTopics && (!effectiveYear || sampleTopicsYear === effectiveYear)) {
        activeTopics8IsSample = true;
      }
    }

    const storeHasTopics8 = yearsTopics8.length > 0 || hasUnspecifiedTopics8 || storeIsSampleTopics;
    const topics8SchoolYear = activeTopics8Entry
      ? activeTopics8Entry.schoolYear
      : (activeTopics8IsSample ? sampleTopicsYear : ((stStore.topicMeta && stStore.topicMeta.schoolYear) || (yearsTopics8[yearsTopics8.length - 1] || null)));
    const rawTopicsStudents = activeTopics8Entry
      ? activeTopics8Entry.students.filter(s => Array.isArray(s.diem) && s.diem.length === 8)
      : (activeTopics8IsSample ? stStore.students.filter(s => Array.isArray(s.diem) && s.diem.length === 8) : []);
    const topicsStudents = flt.lop ? rawTopicsStudents.filter(s => s.lop === flt.lop) : rawTopicsStudents;
    const hasAnyTopics8 = rawTopicsStudents.length > 0;
    const isSampleTopics = hasAnyTopics8 && activeTopics8IsSample;
    const hasRealTopics8 = hasAnyTopics8 && !activeTopics8IsSample;
    const missingTopics8ForYear = Boolean(explicitYear && storeHasTopics8 && !hasAnyTopics8);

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
        // Nếu kỳ mới nhất của học sinh là Miễn -> phân vào pExempt (không lấy điểm kỳ cũ gắn cho kỳ Miễn!)
        if (stInfo.latestPeriodIsExempt) {
          pExempt.push(s);
        } else if (stInfo.latestScore100 !== null) {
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

    // Chuỗi thời gian thật xuyên năm CHỈ tính khi có liên kết học sinh đã xác nhận (studentLinks) hoặc personId ổn định
    let hasVerifiedCrossYearTimeSeries = false;
    if ((stStore.studentLinks && stStore.studentLinks.length > 0)) {
      hasVerifiedCrossYearTimeSeries = stStore.studentLinks.some(g => {
        let scoredYears = 0;
        g.members.forEach(pk => {
          const found = findProfileInStore(stStore, pk);
          if (found && latestPeriodicScoreOf(found.student, found.yearObj.periods).scoredPeriods > 0) scoredYears++;
        });
        return scoredYears >= 2;
      });
    }
    const hasTimeSeries = Boolean((periodic && periodic.hasTimeSeries) || hasVerifiedCrossYearTimeSeries);

    // Tổng hợp nguồn & độ phủ (đúng năm đang lọc, không trộn năm khác)
    const provenance = [];
    if (lab001) {
      const t1 = lab001.totals;
      const okPct = t1.machines ? round1((t1.ok / t1.machines) * 100) : 0;
      const incTxt = lab001.hasIncidentData
        ? ` · ${t1.incidentsTotal} sự cố (${t1.incidentsWaiting} chờ, ${t1.incidentsInProgress} đang sửa, ${t1.incidentsResolved} đã xong)`
        : " · chưa kèm sự cố";
      provenance.push({
        code: "001",
        name: lab001.source.productName || "Quản lí phòng Tin",
        isSample: false,
        schoolYear: lab001.schoolYear,
        updatedAt: lab001.importedAt || lab001.generatedAt,
        coverageText: `${t1.machines} máy (${t1.ok} tốt/${okPct}%, ${t1.issue} cần sửa, ${t1.repair} đang sửa${t1.off ? `, ${t1.off} ngừng dùng` : ""})${incTxt}`
      });
    }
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
      const tMetaSrc = activeTopics8Entry && activeTopics8Entry.source;
      provenance.push({
        code: isSampleTopics ? "MAU" : ((tMetaSrc && tMetaSrc.productCode) || (stStore.topicMeta && stStore.topicMeta.sourceCode) || "8CD"),
        name: isSampleTopics ? "Dữ liệu mẫu 8 chủ đề (tự điền)" : ((tMetaSrc && tMetaSrc.productName) || (stStore.topicMeta && stStore.topicMeta.sourceName) || "Dữ liệu thật 8 chủ đề"),
        isSample: isSampleTopics,
        schoolYear: topics8SchoolYear || "Chưa ghi năm học",
        updatedAt: (activeTopics8Entry && activeTopics8Entry.updatedAt) || (stStore.topicMeta && stStore.topicMeta.updatedAt) || null,
        coverageText: `${topicsStudents.length} HS · ${topicsScoredCells} ô có điểm · ${topicsExemptCells} Miễn · ${topicsEmptyCells} trống · độ phủ ${covPct}%`
      });
    }

    const overallTopics = avgValid(topicsStudents.map(s => studentTopicStats(s).avg));
    const storeReal = storeHasRealData(stStore);

    return {
      store: stStore,
      selectedYear: effectiveYear,
      explicitYear,
      availableYears,
      st: topicsStudents,
      storeHasTopics8,
      topics8SchoolYear,
      yearsTopics8,
      hasAnyTopics8,
      hasRealTopics8,
      isSampleTopics,
      has001: Boolean(lab001),
      has002: Boolean(active002),
      has003: Boolean(periodic),
      missing001ForYear,
      missing002ForYear,
      missing003ForYear,
      missingTopics8ForYear,
      hasAnyData: storeHasTopics8 || years001.length > 0 || years002.length > 0 || years003.length > 0,
      hasAnyDataForYear: hasAnyTopics8 || Boolean(lab001) || Boolean(active002) || Boolean(periodic),
      hasRealData: storeReal.any,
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
      lab001,
      years001,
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
    MACHINE_STATUSES,
    INCIDENT_STATUSES,
    TOPICS,
    CLASSES,
    DEFAULT_PERIODS,
    SUMMARY_LEVELS,
    norm,
    normKey,
    isFiniteNum,
    round1,
    avgValid,
    makeProfileKey,
    parseProfileKey,
    isEphemeralSeatId,
    normalizeMachineCode,
    normalizeIsoDate,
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
    validateBackupStoreObject,
    storeHasRealData,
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
    persistStoreTransaction,
    findProfileInStore,
    confirmStudentLink,
    unlinkStudentProfile,
    studentTopicStats,
    latestPeriodicScoreOf,
    getStudentProfileHistory,
    getStudentHistory,
    analyzeStore
  };
});
