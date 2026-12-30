"use strict";

const bi = (vi, en) => ({ vi, en });

const { traced } = require("./topological-graphs");

function parseList(value, label) {
  if (Array.isArray(value)) return value.map(Number);
  if (typeof value !== "string") throw new RangeError(`#444: ${label} is required.`);
  const values = value.trim() ? value.trim().split(/[\s,]+/).map(Number) : [];
  if (values.some((n) => !Number.isInteger(n))) throw new RangeError(`#444: ${label} must contain integers.`);
  return values;
}

function parseSequences(value) {
  if (Array.isArray(value)) {
    if (value.every((item) => Array.isArray(item))) return value.map((row) => row.map(Number));
    if (value.every((item) => Number.isInteger(Number(item)))) return [value.map(Number)];
  }
  if (typeof value === "string") {
    return value.trim() ? value.split(";").map((row) => row.trim() ? row.trim().split(/[\s,]+/).map(Number) : []) : [];
  }
  throw new RangeError("#444: sequences use rows separated by ;, such as 1,2; 2,3.");
}

function parseInput(input, params = {}) {
  let nums = input;
  let sequences = params.sequences ?? "1,2; 2,3; 3,4";
  if (input && !Array.isArray(input) && typeof input === "object") {
    nums = input.nums;
    sequences = input.sequences ?? sequences;
  }
  nums = parseList(nums, "nums");
  sequences = parseSequences(sequences);
  if (nums.length < 1 || nums.length > 8 || new Set(nums).size !== nums.length
    || nums.some((n) => !Number.isInteger(n) || n < 1 || n > 8)
    || sequences.length > 20 || sequences.some((seq) => seq.length > 8
      || seq.some((n) => !Number.isInteger(n) || !nums.includes(n)))) {
    throw new RangeError("#444: Use 1–8 unique nums from 1–8 and up to 20 subsequences containing only those nums.");
  }
  return { nums, sequences };
}

module.exports = { 444: {
  id: 444, slug: "sequence-reconstruction", difficulty: "medium", category: { key: "graph", vi: "Đồ thị", en: "Graph" },
  tags: [{ key: "graph", vi: "Đồ thị", en: "Graph" }, { key: "topological-sort", vi: "Sắp xếp topo", en: "Topological Sort" }],
  title: bi("Sequence Reconstruction", "Sequence Reconstruction"), titleVi: bi("Khôi phục thứ tự duy nhất", "Unique sequence reconstruction"),
  statement: bi("Các dãy con có xác định được duy nhất thứ tự nums không?", "Do the subsequences determine nums as the only possible order?"),
  defaultInput: "1,2,3,4", inputKind: "string", inputLabel: bi("nums · thứ tự đích", "nums · target order"),
  extraParams: [{ key: "sequences", type: "string", label: bi("sequences · các dãy con, ngăn bằng ;", "sequences · subsequences separated by ;"), default: "1,2; 2,3; 3,4" }],
  approach: [bi("Mỗi cặp liền nhau tạo mũi tên a → b.", "Each adjacent pair creates an arrow a → b."), bi("Chỉ đúng một nút bậc 0 mỗi lượt thì thứ tự là duy nhất.", "Exactly one zero-indegree node at each step means the order is unique.")],
  complexity: { time: "O(V + E)", space: "O(V + E)", note: bi("Bản minh họa giới hạn 8 số để sơ đồ gọn.", "Visualization limits the graph to 8 values for a compact diagram.") },
  ...traced(444, (input, params) => {
    const { nums, sequences } = parseInput(input, params);
    return [nums, sequences];
  }),
} };
