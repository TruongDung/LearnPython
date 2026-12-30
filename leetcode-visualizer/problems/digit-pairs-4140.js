"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });

const code = `class Solution:
    def countPairs(self, nums, d):
        freq = {}
        ans = 0

        for j in range(d, len(nums)):
            i = j - d
            left = sum(map(int, str(nums[i])))
            freq[left] = freq.get(left, 0) + 1

            right = sum(map(int, str(nums[j])))
            matches = freq.get(right, 0)
            ans += matches

        return ans`.split("\n");

const titles = {
  3: bi("Tạo bảng đếm", "Create a frequency table"),
  4: bi("Chưa có cặp nào", "Start at zero pairs"),
  6: bi("Chọn đầu bên phải", "Pick the right endpoint"),
  7: bi("Vừa đủ xa", "Just far enough"),
  8: bi("Cộng chữ số bên trái", "Sum the left digits"),
  9: bi("Lưu thêm một số", "Add one eligible number"),
  11: bi("Cộng chữ số bên phải", "Sum the right digits"),
  12: bi("Đếm các số cùng tổng", "Count matching sums"),
  13: bi("Cộng các cặp mới", "Add the new pairs"),
  15: bi("Tổng số cặp", "Total pairs"),
};

function liveArgs(nums, { d = 2 } = {}) {
  if (
    !Array.isArray(nums) ||
    !nums.length ||
    nums.length > 100000 ||
    !nums.every((x) => Number.isInteger(x) && x >= 1 && x <= 1e9) ||
    !Number.isInteger(d) ||
    d < 1 ||
    d > nums.length
  )
    throw new RangeError("#4140 · 1 ≤ d ≤ n ≤ 100000 · 1 ≤ nums[i] ≤ 10⁹");
  return [nums, d];
}

// Keep both ends in view when the gap is wider than the diagram.
function visibleIndices(n, j, d) {
  if (n <= 7) return Array.from({ length: n }, (_, i) => i);
  const end = Math.max(6, j);
  const indices = Array.from({ length: 7 }, (_, i) => end - 6 + i);
  if (j - d >= 0 && j - d < indices[0]) {
    indices.splice(0, 2, ...(j - d === 0 ? [0] : [j - d - 1, j - d]));
  }
  return indices;
}

function builder(input, params) {
  const [nums, d] = liveArgs(input, params);
  const { events, answer, trace } = runTrace({
    code: code.join("\n"),
    method: "countPairs",
    args: [nums, d],
    engine: "native",
    maxEvents: 1200,
    summarizeLocals: { nums: 0 },
  });
  const n = nums.length;
  const sums = nums.map((x) => [...String(x)].reduce((total, ch) => total + Number(ch), 0));
  const steps = events.map(({ line, locals, branch, returning }) => {
    const final = returning;
    const active = line >= 6 && line <= 13 && (line !== 6 || branch);
    const j = active ? locals.j : null;
    const freq = Object.fromEntries(locals.freq?.__pairs__ || []);
    const indices = visibleIndices(n, final ? n - 1 : (j ?? Math.min(n - 1, d)), d);
    const columns = indices.map((index) => ({ index, value: nums[index], sum: sums[index] }));
    const vars = Object.entries({ ...locals, freq }).map(([name, value]) => ({
      name,
      value,
      rawValue: value,
    }));
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      final,
      vars,
      title: line === 6 && !branch ? bi("Đã duyệt xong", "Scan complete") : titles[line],
      note: bi("", ""),
      walkView: {
        id: 4140,
        line,
        n,
        d,
        j,
        columns,
        freq,
        final,
        ans: locals.ans ?? 0,
        matches: line === 12 || line === 13 ? locals.matches : null,
        milestone: line === 9 || line === 13,
        skipped: final && trace.truncated,
      },
    };
  });
  return { original: input, steps, answer };
}

module.exports = {
  4140: {
    id: 4140,
    slug: "count-pairs-with-equal-digit-sum-and-index-gap",
    difficulty: "medium",
    title: bi(
      "Count Pairs With Equal Digit Sum and Index Gap",
      "Count Pairs With Equal Digit Sum and Index Gap",
    ),
    titleVi: bi("Đếm cặp cùng tổng chữ số và đủ xa", "Count Pairs With Equal Digit Sum and Index Gap"),
    category: { key: "hashmap", vi: "Hash Map", en: "Hash Map" },
    tags: [
      { key: "array", vi: "Mảng", en: "Array" },
      { key: "math", vi: "Toán học", en: "Math" },
      { key: "counting", vi: "Đếm", en: "Counting" },
    ],
    inputKind: "positive",
    defaultInput: [13, 23, 5, 31, 14],
    inputLabel: bi("nums · các số nguyên dương", "nums · positive integers"),
    extraParams: [
      {
        key: "d",
        type: "number",
        default: 2,
        min: 1,
        max: 100000,
        label: bi("d · khoảng cách tối thiểu", "d · minimum gap"),
      },
    ],
    statement: bi(
      "Đếm cặp i < j có cùng tổng chữ số và j − i ≥ d.",
      "Count pairs i < j with equal digit sums and j − i ≥ d.",
    ),
    approach: [
      bi(
        "Khi j tiến một ô, chỉ số j − d vừa đủ xa để được tính.",
        "As j advances, index j − d becomes eligible.",
      ),
      bi(
        "Lưu số lần mỗi tổng chữ số xuất hiện ở các vị trí đủ xa.",
        "Track how often each digit sum appears among eligible positions.",
      ),
      bi(
        "Cộng số lần khớp vào đáp án. Mỗi cặp chỉ được tính tại đầu bên phải.",
        "Add the matching frequency. Each pair is counted at its right endpoint.",
      ),
    ],
    complexity: {
      time: "O(n)",
      space: "O(1)",
      note: bi(
        "Mỗi số có tối đa 10 chữ số, tổng tối đa 81. Sau 1.200 bước, hình chuyển tới kết quả đầy đủ.",
        "At most 10 digits per number and 81 possible sums. After 1,200 steps the replay jumps to the full result.",
      ),
    },
    code,
    debugMode: "line-by-line",
    liveArgs,
    builder,
  },
};
