"use strict";

const { runTrace } = require("./wasm-picture-trace");

const MAX_VERSION = 2147483647;
const text = (vi, en) => ({ vi, en });
const code = [
  "# isBadVersion(version) is provided by the judge.",
  "class Solution:",
  "    def firstBadVersion(self, n):",
  "        lo, hi = 1, n",
  "        while lo < hi:",
  "            mid = lo + (hi - lo) // 2",
  "            bad = isBadVersion(mid)",
  "            if bad:",
  "                hi = mid",
  "            else:",
  "                lo = mid + 1",
  "        return lo",
];
const lines = {
  4: ["init", "Mở vùng tìm kiếm", "Initialize the search"],
  5: ["loop", "Kiểm tra lo < hi", "Check lo < hi"],
  6: ["mid", "Chọn phiên bản giữa", "Pick the middle version"],
  7: ["call", "Gọi isBadVersion(mid)", "Call isBadVersion(mid)"],
  8: ["check", "Kiểm tra phản hồi", "Check the response"],
  9: ["left", "Giữ mid, tìm về trái", "Keep mid and search left"],
  11: ["right", "Bỏ mid, tìm về phải", "Skip mid and search right"],
  12: ["result", "Phiên bản lỗi đầu tiên", "First bad version"],
};

function readVersions(input, params = {}) {
  const n = Array.isArray(input) && input.length === 1 ? input[0] : input;
  if (!Number.isInteger(n) || n < 1 || n > MAX_VERSION) {
    throw new RangeError("n phải là số nguyên trong [1, 2147483647] / n must be an integer in [1, 2147483647].");
  }
  const option = params.firstBad;
  const raw = typeof option === "string" ? option.trim() : option;
  const isDefault = raw === undefined || raw === "";
  const firstBad = isDefault ? Math.min(4, n) : typeof raw === "string" && /^\d+$/.test(raw) ? Number(raw) : raw;
  if (!Number.isInteger(firstBad) || firstBad < 1 || firstBad > n) {
    throw new RangeError("Phiên bản lỗi đầu tiên phải nằm trong [1, n] / The first bad version must be in [1, n].");
  }
  return { n, firstBad };
}

function buildSteps278(input, params) {
  const { n, firstBad } = readVersions(input, params);
  const trace = runTrace({
    code: code.join("\n"),
    method: "firstBadVersion",
    args: [n],
    prelude: `def isBadVersion(version):\n    return version >= ${firstBad}\n`,
    maxEvents: 180,
    failOnTruncate: true,
  });
  const queries = [];
  let knownGood = 0;
  let knownBad = null;
  const steps = trace.events.map((frame, index) => {
    const { line, locals } = frame;
    const [event, vi, en] = lines[line];
    const final = index === trace.events.length - 1;
    const showingProbe = line >= 6 && line <= 11;
    const mid = showingProbe ? locals.mid : null;
    const bad = showingProbe && line >= 7 ? locals.bad : null;
    if (event === "call") {
      queries.push({ version: mid, bad });
      if (bad) knownBad = Math.min(knownBad ?? n, mid);
      else knownGood = Math.max(knownGood, mid);
    }
    const vars = Object.entries(locals)
      .filter(([name]) => name !== "self" && (name !== "mid" || showingProbe) && (name !== "bad" || bad !== null))
      .map(([name, value]) => ({ name, value }));
    return {
      arr: [], highlight: [], mark: [], codeLines: [line], final, vars,
      title: text(`Dòng ${line} · ${vi}`, `Line ${line} · ${en}`),
      note: text("", ""),
      firstBad278View: {
        n, lo: locals.lo, hi: locals.hi, mid, bad, event,
        knownGood: final ? trace.answer - 1 : knownGood,
        knownBad: final ? trace.answer : knownBad,
        queries: [...queries],
        answer: final ? trace.answer : null,
      },
    };
  });
  return { original: n, answer: trace.answer, steps };
}

module.exports = {
  id: 278,
  difficulty: "easy",
  slug: "first-bad-version",
  category: { key: "binary-search", vi: "Tìm kiếm nhị phân", en: "Binary Search" },
  title: text("First Bad Version", "First Bad Version"),
  titleVi: text("Phiên bản lỗi đầu tiên", "First bad version"),
  statement: text("Tìm phiên bản lỗi đầu tiên trong [1, n]. Từ phiên bản đó trở đi, isBadVersion luôn trả về True.",
    "Find the first bad version in [1, n]. isBadVersion returns True for that version and every later version."),
  defaultInput: [5],
  inputKind: "positive",
  inputLabel: text("Số phiên bản n", "Number of versions n"),
  singleInput: true,
  maxInput: MAX_VERSION,
  extraParams: [{
    key: "firstBad", type: "string", allowEmpty: true, default: "",
    label: text("Phiên bản lỗi để mô phỏng (tùy chọn)", "First bad version for simulation (optional)"),
  }],
  approach: [
    text("mid lỗi → giữ mid và tìm về trái. mid tốt → tìm từ mid + 1.",
      "Bad mid → keep mid and search left. Good mid → search from mid + 1."),
  ],
  complexity: { time: "O(log n)", space: "O(1)", note: text("Mỗi vòng gọi API một lần.", "One API call per iteration.") },
  code,
  debugMode: "line-by-line",
  builder: buildSteps278,
  liveArgs: (input, params) => [readVersions(input, params).n],
  liveOracle: (input, params) => ({ type: "first-bad-version", ...readVersions(input, params) }),
};
