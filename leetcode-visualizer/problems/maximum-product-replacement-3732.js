"use strict";

const { define, parseArguments } = require("./catalog-lesson");
const bi = (vi, en) => ({ vi, en });
const code = [
  "class Solution:",
  "    def maxProduct(self, nums):",
  "        nums.sort()",
  "        a, b = nums[0], nums[1]",
  "        c, d = nums[-2], nums[-1]",
  "        limit = 10 ** 5",
  "        left = a * b * limit",
  "        right = c * d * limit",
  "        across = a * d * -limit",
  "        return max(left, right, across)",
];
const labels = {
  3: ["sort", "Sắp xếp các số", "Sort the numbers"],
  4: ["left-pair", "Lấy hai số đầu", "Take the first two"],
  5: ["right-pair", "Lấy hai số cuối", "Take the last two"],
  6: ["limit", "Đặt giới hạn thay số", "Set the replacement limit"],
  7: ["left", "Thử cặp đầu với +100000", "Try the first pair with +100000"],
  8: ["right", "Thử cặp cuối với +100000", "Try the last pair with +100000"],
  9: ["across", "Thử hai đầu với −100000", "Try both ends with −100000"],
  10: ["result", "Chọn tích lớn nhất", "Choose the largest product"],
};
const scanCode = [
  "from typing import List",
  "",
  "class Solution:",
  "    def maxProduct(self, nums: List[int]) -> int:",
  "        mx1 = mx2 = 0",
  "",
  "        for x in nums:",
  "            x = abs(x)",
  "",
  "            if x >= mx1:",
  "                mx1, mx2 = x, mx1",
  "            elif x > mx2:",
  "                mx2 = x",
  "",
  "        return mx1 * mx2 * 10**5",
];
const scanLabels = {
  5: ["init", "Khởi tạo hai ô", "Initialize both slots"],
  7: ["read", "Lấy số tiếp theo", "Read the next value"],
  8: ["absolute", "Lấy trị tuyệt đối", "Take the absolute value"],
  10: ["compare-first", "So sánh với mx1", "Compare with mx1"],
  11: ["promote", "Đẩy mx1 cũ xuống mx2", "Move the old mx1 to mx2"],
  12: ["compare-second", "So sánh với mx2", "Compare with mx2"],
  13: ["second", "Cập nhật mx2", "Update mx2"],
  15: ["result", "Nhân hai giá trị lớn nhất", "Multiply the two largest magnitudes"],
};
const sortLabel = bi("Sắp xếp và thử ba cặp", "Sort and test three pairs");
const scanLabel = bi("Quét một lượt · mx1 / mx2", "One pass · mx1 / mx2");

function addScanViews(run) {
  const [nums] = run.original;
  let index = -1;
  let first = -1;
  let second = -1;
  for (const step of run.steps) {
    const { line, locals, branch } = step.catalogLessonView;
    let [event, vi, en] = scanLabels[line];
    if (event === "read") {
      if (branch) index++;
      else [event, vi, en] = ["exhausted", "Đã quét hết mảng", "Finished scanning the array"];
    }
    if (event === "promote") [first, second] = [index, first];
    if (event === "second") second = index;
    if (step.final && second < 0) second = nums.findIndex((value, i) => value === 0 && i !== first);
    const third = step.final ? nums.findIndex((_, i) => i !== first && i !== second) : -1;
    const replacement = step.final && nums[first] * nums[second] < 0 ? -100000 : 100000;
    step.codeBlock = 2;
    step.title = bi(`Dòng ${line} · ${vi}`, `Line ${line} · ${en}`);
    step.product3732View = {
      approach: 2, event, branch, index: step.final || event === "exhausted" ? -1 : index,
      first, second, third, replacement, x: locals.x, mx1: locals.mx1, mx2: locals.mx2,
    };
  }
  return run;
}

function attachMaximumProduct3732(lesson) {
  const entry = lesson.__catalog;
  const build = define(3732, entry.title, entry.group, entry.sample, entry.expected, code.join("\n"), {
    teaching: { ...entry.teaching, focus: ["a", "b", "c", "d", "limit", "left", "right", "across"] },
    traceOptions: { maxEvents: 200 },
  }).builder;
  const buildScan = define(3732, entry.title, entry.group, entry.sample, entry.expected, scanCode.join("\n"), {
    names: ["nums"],
    teaching: { ...entry.teaching, focus: ["x", "mx1", "mx2"] },
    traceOptions: { maxEvents: 600 },
  }).builder;
  const read = input => {
    const args = parseArguments(input, entry);
    const [nums] = args;
    if (!Array.isArray(nums) || nums.length < 3 || !nums.every(n => Number.isInteger(n) && Math.abs(n) <= 100000)) {
      throw new RangeError("Nhập ít nhất 3 số nguyên trong [−100000, 100000] / Use at least 3 integers in [−100000, 100000].");
    }
    return args;
  };
  Object.assign(lesson, {
    code,
    codeLabel: sortLabel,
    code2: scanCode,
    code2Label: scanLabel,
    extraParams: [{
      key: "approach", type: "select", default: 1, label: bi("Cách giải", "Approach"),
      options: [{ value: 1, label: sortLabel }, { value: 2, label: scanLabel }],
    }],
    liveArgs: read,
    statement: bi("Thay đúng một phần tử bằng số trong [−100000, 100000]. Tìm tích lớn nhất của ba phần tử ở ba vị trí khác nhau.",
      "Replace exactly one element with a number in [−100000, 100000]. Maximize the product of three elements at distinct indices."),
    approach: [
      bi("Sắp xếp rồi thử cặp đầu, cặp cuối và cặp hai đầu.",
        "Sort and test the first pair, the last pair, and the two extremes."),
      bi("Quét một lần để giữ hai trị tuyệt đối lớn nhất. Chọn dấu số thay để tích không âm.",
        "Keep the two largest magnitudes in one pass. Choose the replacement sign to make the product nonnegative."),
    ],
    complexity: { time: "O(n log n)", space: "O(n)", note: bi("Chi phí xấu nhất của sắp xếp trong Python.", "Worst-case cost of sorting in Python.") },
    complexity2: { time: "O(n)", space: "O(1)", note: bi("Chỉ lưu mx1 và mx2.", "Only stores mx1 and mx2.") },
    builder2(input) {
      read(input);
      return addScanViews(buildScan(input));
    },
    builder(input) {
      read(input);
      const run = build(input);
      for (const step of run.steps) {
        const { line, locals } = step.catalogLessonView;
        const [event, vi, en] = labels[line];
        step.title = bi(`Dòng ${line} · ${vi}`, `Line ${line} · ${en}`);
        step.product3732View = {
          approach: 1, event, sorted: locals.nums, limit: locals.limit ?? null,
          candidates: [locals.left ?? null, locals.right ?? null, locals.across ?? null],
          winner: step.final ? [locals.left, locals.right, locals.across].indexOf(run.answer) : null,
        };
      }
      return run;
    },
  });
}

module.exports = { attachMaximumProduct3732 };
