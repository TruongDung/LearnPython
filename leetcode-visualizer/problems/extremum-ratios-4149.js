"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const code = `class Solution:
    def extremumRatioSum(self, nums):
        run = 0
        total = 0

        for i, value in enumerate(nums):
            if i > 0 and value == nums[i - 1]:
                run += 1
            else:
                run = 1
            total += run

        return total`.split("\n");

const titles = {
  3: bi("Độ dài dãy bằng nhau", "Equal run length"),
  4: bi("Tổng ban đầu", "Initial sum"),
  6: bi("Chọn đầu phải", "Pick the right endpoint"),
  7: bi("Bằng số ngay trước?", "Equal to the previous value?"),
  8: bi("Nối dài dãy bằng nhau", "Extend the equal run"),
  10: bi("Bắt đầu dãy mới", "Start a new run"),
  11: bi("Cộng số đoạn kết thúc tại i", "Add the ranges ending at i"),
  13: bi("Tổng số đoạn có các phần tử bằng nhau", "Total number of constant subarrays"),
};
function liveArgs(nums) {
  if (
    !Array.isArray(nums) ||
    !nums.length ||
    nums.length > 100000 ||
    !nums.every((x) => Number.isInteger(x) && x >= 1 && x <= 1e9)
  )
    throw new RangeError("#4149 · 1 ≤ n ≤ 100000 · 1 ≤ nums[i] ≤ 10⁹");
  return [nums];
}

function builder(input) {
  const [nums] = liveArgs(input);
  const n = nums.length;
  const { events, answer, trace } = runTrace({
    code: code.join("\n"),
    method: "extremumRatioSum",
    args: [nums],
    engine: "native",
    captureFrames: false,
    maxEvents: 1200,
    summarizeLocals: n > 12 ? { nums: 0 } : {},
  });
  // A column ending at R has a 1 for each start inside its equal suffix.
  // Keep just the visible columns, including the tail on a capped replay.
  const width = nums.some((x) => x >= 100000) ? 4 : 6;
  const lengths = [];
  const steps = events.map(({ line, locals: l, branch, returning: final }) => {
    const complete = final || (line === 6 && !branch);
    const i = complete ? n - 1 : (l.i ?? null);
    const ready = complete || line >= 8;
    if (line === 11) lengths[i] = l.run;
    const start = Math.max(0, Math.min((i ?? 0) - width + 2, n - width));
    if (final && trace.truncated) {
      // Find the first visible run's true length even if it starts off screen.
      let begin = start;
      while (begin > 0 && nums[begin - 1] === nums[begin]) begin--;
      for (let j = start; j < n; j++) {
        if (j > start && nums[j] !== nums[j - 1]) begin = j;
        lengths[j] = j - begin + 1;
      }
    }
    const columns = nums.slice(start, start + width).map((value, k) => {
      const j = start + k;
      const run = j === i && ready ? l.run : (lengths[j] ?? null);
      return { j, value, run };
    });
    const vars = Object.entries(l).map(([name, value]) => ({ name, value, rawValue: value }));
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      vars,
      final,
      note: bi("", ""),
      title: complete ? titles[13] : titles[line],
      walkView: {
        id: 4149,
        line,
        i,
        n,
        columns,
        ready,
        complete,
        final,
        run: l.run,
        total: l.total ?? 0,
        same: i > 0 && nums[i] === nums[i - 1],
        milestone: line === 11,
        skipped: final && trace.truncated,
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Sum of Subarray Extremum Ratios III";
module.exports = {
  4149: {
    id: 4149,
    slug: "sum-of-subarray-extremum-ratios-iii",
    difficulty: "medium",
    title: bi(title, title),
    titleVi: bi("Tổng tỉ số nhỏ nhất trên lớn nhất của các mảng con III", title),
    category: { key: "array", vi: "Mảng", en: "Array" },
    tags: [
      { key: "math", vi: "Toán học", en: "Math" },
      { key: "counting", vi: "Đếm", en: "Counting" },
    ],
    inputKind: "positive",
    defaultInput: [2, 2, 5],
    inputLabel: bi("nums · số nguyên dương", "nums · positive integers"),
    extraParams: [],
    statement: bi(
      "Với mỗi đoạn liên tiếp, chia số nhỏ nhất cho số lớn nhất rồi làm tròn xuống. Cộng tất cả kết quả.",
      "For each contiguous subarray, divide its minimum by its maximum and round down. Sum the results.",
    ),
    approach: [
      bi(
        "Các số đều dương nên min // max chỉ bằng 1 khi min = max. Mọi trường hợp khác đều bằng 0.",
        "For positive numbers, min // max is 1 when min equals max and 0 otherwise.",
      ),
      bi(
        "Nếu có k số bằng nhau liên tiếp kết thúc tại i, có đúng k cách chọn đầu trái để được 1 điểm.",
        "A run of k equal values ending at i gives exactly k valid choices of the left endpoint.",
      ),
      bi(
        "Gặp số giống số trước thì tăng run. Gặp số khác thì đặt run = 1. Cộng run vào total ở mỗi bước.",
        "Extend run on a match and reset it to 1 otherwise. Add run to total at each step.",
      ),
    ],
    complexity: {
      time: "O(n)",
      space: "O(1)",
      note: bi(
        "Duyệt một lần, cộng n lần. Sau 1.200 bước, hình chuyển tới kết quả cuối.",
        "One pass and n additions. After 1,200 steps the replay jumps to the final sum.",
      ),
    },
    code,
    debugMode: "line-by-line",
    liveArgs,
    builder,
  },
};
