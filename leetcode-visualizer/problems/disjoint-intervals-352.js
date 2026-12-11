"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const defaultInput = "SummaryRanges(), addNum(1), getIntervals(), addNum(3), getIntervals(), addNum(7), getIntervals(), addNum(2), getIntervals(), addNum(6), getIntervals()";

const linear = [
  "class SummaryRangesLinear:",
  "    def __init__(self):",
  "        self.intervals = []",
  "",
  "    def addNum(self, value):",
  "        pending = [value, value]",
  "        i = 0",
  "        while i < len(self.intervals) and self.intervals[i][1] + 1 < pending[0]:",
  "            i += 1",
  "        while i < len(self.intervals) and self.intervals[i][0] <= pending[1] + 1:",
  "            pending[0] = min(pending[0], self.intervals[i][0])",
  "            pending[1] = max(pending[1], self.intervals[i][1])",
  "            self.intervals.pop(i)",
  "        self.intervals.insert(i, pending)",
  "",
  "    def getIntervals(self):",
  "        return list(map(list, self.intervals))",
];
const binary = [
  "class SummaryRanges:",
  "    def __init__(self):",
  "        self.intervals = []",
  "",
  "    def addNum(self, value):",
  "        lo, hi = 0, len(self.intervals)",
  "        while lo < hi:",
  "            mid = (lo + hi) // 2",
  "            if self.intervals[mid][0] <= value:",
  "                lo = mid + 1",
  "            else:",
  "                hi = mid",
  "",
  "        prev = self.intervals[lo - 1] if lo > 0 else None",
  "        nxt = self.intervals[lo] if lo < len(self.intervals) else None",
  "        if prev and value <= prev[1]:",
  "            return",
  "        if prev and nxt and prev[1] + 1 == value == nxt[0] - 1:",
  "            prev[1] = nxt[1]",
  "            self.intervals.pop(lo)",
  "        elif prev and prev[1] + 1 == value:",
  "            prev[1] = value",
  "        elif nxt and value == nxt[0] - 1:",
  "            nxt[0] = value",
  "        else:",
  "            self.intervals.insert(lo, [value, value])",
  "",
  "    def getIntervals(self):",
  "        return list(map(list, self.intervals))",
];
const linearEvents = {
  3: ["init", "Tạo danh sách rỗng", "Initialize the interval list"],
  6: ["pending", "Tạo đoạn chờ", "Create the pending interval"],
  7: ["scan", "Đặt i = 0", "Start i at zero"],
  8: ["skip-check", "Kiểm tra đoạn bên trái", "Check the interval on the left"],
  9: ["skip", "Tiến sang đoạn kế", "Advance to the next interval"],
  10: ["touch-check", "Kiểm tra hai đoạn có chạm nhau", "Check if intervals touch"],
  11: ["grow-left", "Cập nhật đầu đoạn", "Update the left endpoint"],
  12: ["grow-right", "Cập nhật cuối đoạn", "Update the right endpoint"],
  13: ["absorb", "Lấy đoạn cũ khỏi danh sách", "Remove the absorbed interval"],
  14: ["insert", "Đưa đoạn đã gộp vào danh sách", "Insert the merged interval"],
  17: ["query", "Trả về các đoạn", "Return the intervals"],
};
const binaryEvents = {
  3: linearEvents[3],
  6: ["bounds", "Đặt biên tìm kiếm", "Set search bounds"],
  7: ["search", "Kiểm tra khoảng tìm kiếm", "Check the search interval"],
  8: ["probe", "Chọn mid", "Choose mid"],
  9: ["compare", "So đầu đoạn với value", "Compare the start with value"],
  10: ["go-right", "Dời lo sang phải", "Move lo right"],
  12: ["go-left", "Dời hi sang trái", "Move hi left"],
  14: ["prev", "Lấy đoạn liền trước", "Read the previous interval"],
  15: ["next", "Lấy đoạn liền sau", "Read the next interval"],
  16: ["covered-check", "Số đã nằm trong một đoạn?", "Is the number already covered?"],
  17: ["covered", "Số đã có", "Already covered"],
  18: ["bridge-check", "Chạm cả hai đoạn?", "Does it touch both intervals?"],
  19: ["bridge", "Nối hai đầu", "Bridge both intervals"],
  20: ["bridge-pop", "Xóa đoạn đã gộp", "Remove the merged interval"],
  21: ["extend-prev-check", "Chạm đoạn trước?", "Does it touch the previous interval?"],
  22: ["extend-prev", "Kéo dài sang phải", "Extend to the right"],
  23: ["extend-next-check", "Chạm đoạn sau?", "Does it touch the next interval?"],
  24: ["extend-next", "Kéo dài sang trái", "Extend to the left"],
  26: ["insert", "Tạo đoạn đứng riêng", "Insert a standalone interval"],
  29: linearEvents[17],
};

function parseOperations(input) {
  const raw = String(input ?? "").trim();
  let rows;
  if (raw.startsWith("[")) {
    rows = JSON.parse(raw);
    if (Array.isArray(rows) && rows.length === 2 && Array.isArray(rows[0]) && Array.isArray(rows[1]) &&
        rows[0].every(name => typeof name === "string") && rows[1].every(Array.isArray)) {
      if (rows[0].length !== rows[1].length) throw new TypeError("Tên lệnh và đối số phải cùng số lượng / Operation and argument counts must match.");
      rows = rows[0].map((name, i) => [name, ...rows[1][i]]);
    }
  } else {
    rows = raw.split(/\s*[|;\n]+\s*|\s*,\s*(?=[A-Za-z_]\w*\s*[(])/)
      .filter(part => part.trim())
      .map(part => {
        const call = part.trim().match(/^([A-Za-z_]\w*)\s*(?:\(\s*(-?\d+)?\s*\)|\s+(-?\d+))?$/);
        return call ? [call[1], ...((call[2] ?? call[3]) == null ? [] : [Number(call[2] ?? call[3])])] : null;
      });
  }
  if (!Array.isArray(rows)) throw new TypeError("Nhập danh sách thao tác / Enter a list of operations.");
  return rows.flatMap((row, index) => {
    const [word, value] = Array.isArray(row) ? row : [];
    const method = typeof word === "string" ? word.toLowerCase() : "";
    if (method === "summaryranges" && row.length === 1 && index === 0) return [];
    if (method === "getintervals" && row.length === 1) return [{ name: "getIntervals", args: [] }];
    if (method === "addnum" && row.length === 2) {
      const number = typeof value === "string" && /^-?\d+$/.test(value.trim()) ? Number(value) : value;
      if (Number.isSafeInteger(number)) return [{ name: "addNum", args: [number] }];
    }
    throw new TypeError("Dùng SummaryRanges(), addNum(số nguyên), getIntervals() / Use SummaryRanges(), addNum(integer), getIntervals().");
  });
}

function configFor(input, params) {
  const operations = parseOperations(input);
  const approach = Number(params?.approach) === 1 ? 1 : 2;
  const className = approach === 1 ? "SummaryRangesLinear" : "SummaryRanges";
  return { operations, approach, className, source: approach === 1 ? linear : binary };
}

function buildSteps(input, params) {
  const { operations, approach, className, source } = configFor(input, params);
  const harness = `\n\nclass Solution:
    def replay(self, operations):
        ranges = ${className}()
        results = []
        for operation_index, (name, args) in enumerate(operations):
            result = getattr(ranges, name)(*args)
            if name == 'getIntervals':
                results.append(result)
        return results`;
  const trace = runTrace({
    code: source.join("\n") + harness,
    method: "replay",
    args: [operations.map(op => [op.name, op.args])],
    stateClasses: [className],
    summarizeLocals: { operations: 0, results: 0 },
    maxEvents: 18000,
    failOnTruncate: true,
  });
  const events = trace.events.filter(frame => frame.line <= source.length);
  const labels = operations.map(({ name, args }) => `${name}(${args.join("")})`);
  const titles = approach === 1 ? linearEvents : binaryEvents;
  let previousIntervals = [];
  let before = [];
  let previousOp = -1;
  let completedOps = 0;
  const steps = events.map((frame, i) => {
    const { line, locals, outer, branch, returning } = frame;
    const opIndex = outer.operation_index ?? -1;
    const op = operations[opIndex] ?? null;
    const value = op?.args[0] ?? null;
    const intervals = locals.self.intervals ?? [];
    if (opIndex !== previousOp) {
      before = previousIntervals;
      previousOp = opIndex;
    }
    if (returning && op) completedOps = opIndex + 1;
    const inSearch = approach === 2 && op?.name === "addNum" && line >= 6 && line <= 12;
    const [event, vi, en] = titles[line];
    const vars = [{ name: "self.intervals", value: intervals },
      ...Object.entries(locals).filter(([name]) => name !== "self").map(([name, value]) => ({ name, value }))];

    previousIntervals = intervals;
    return {
      arr: [], highlight: [], mark: [], codeLines: [line], codeBlock: approach, final: i === events.length - 1,
      title: bi(`Dòng ${line} · ${vi}`, `Line ${line} · ${en}`), note: bi("", ""), vars,
      dataStream352View: {
        approach, event, opIndex, completedOps, ops: labels, value, intervals, before, branch,
        pending: locals.pending ?? null,
        scan: locals.i ?? null,
        bs: inSearch ? { lo: locals.lo, hi: locals.hi, mid: line >= 8 ? locals.mid : null } : null,
        prev: locals.prev ?? null,
        next: locals.nxt ?? null,
        insertion: approach === 2 && op?.name === "addNum" && line >= 14 ? locals.lo : null,
        returned: event === "query" ? frame.returned : null,
      },
    };
  });
  return { original: { operations: String(input ?? "") }, answer: trace.answer, steps };
}

module.exports = {
  id: 352,
  difficulty: "hard",
  slug: "data-stream-as-disjoint-intervals",
  category: { key: "binary-search", vi: "Tìm kiếm nhị phân", en: "Binary Search" },
  tags: [
    { key: "design", vi: "Thiết kế", en: "Design" },
    { key: "ordered-set", vi: "Tập có thứ tự", en: "Ordered Set" },
  ],
  title: bi("Data Stream as Disjoint Intervals", "Data Stream as Disjoint Intervals"),
  titleVi: bi("Gộp luồng số thành các đoạn rời nhau", "Summarize a number stream as disjoint intervals"),
  statement: bi("Thêm từng số bằng addNum. getIntervals trả về các đoạn liên tiếp, rời nhau và sắp tăng dần.",
    "Add one number at a time with addNum. getIntervals returns sorted, disjoint runs of consecutive values."),
  defaultInput,
  inputKind: "string",
  inputLabel: bi("Thao tác, ngăn cách bằng dấu phẩy hoặc |", "Operations separated by comma or |"),
  extraParams: [{
    key: "approach", type: "select", default: 2, label: bi("Cách tìm vị trí", "How to locate the interval"),
    options: [
      { value: 1, label: bi("Quét tuyến tính", "Linear scan") },
      { value: 2, label: bi("Tìm kiếm nhị phân", "Binary search") },
    ],
  }],
  approach: [bi("Nếu số mới chạm một đoạn, kéo dài đoạn đó. Nếu chạm cả hai, nối chúng thành một đoạn.",
    "Extend one adjacent interval or bridge both if the new value touches both sides.")],
  complexity: { time: "addNum O(n) · getIntervals O(n)", space: "O(n)", note: bi("n là số đoạn. Tìm kiếm nhị phân tìm vị trí trong O(log n).", "n is the number of intervals. Binary search locates the position in O(log n).") },
  code: linear,
  code2: binary,
  codeLabel: bi("Quét tuyến tính", "Linear scan"),
  code2Label: bi("Tìm kiếm nhị phân", "Binary search"),
  debugMode: "line-by-line",
  builder: buildSteps,
  prepareLiveDesign: (input, params) => {
    const { className, operations } = configFor(input, params);
    return { className, constructorArgs: [], operations };
  },
};
