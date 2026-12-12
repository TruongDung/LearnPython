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

function attachMaximumProduct3732(lesson) {
  const entry = lesson.__catalog;
  const build = define(3732, entry.title, entry.group, entry.sample, entry.expected, code.join("\n"), {
    teaching: { ...entry.teaching, focus: ["a", "b", "c", "d", "limit", "left", "right", "across"] },
    traceOptions: { maxEvents: 200 },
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
    liveArgs: read,
    statement: bi("Thay đúng một phần tử bằng số trong [−100000, 100000]. Tìm tích lớn nhất của ba phần tử ở ba vị trí khác nhau.",
      "Replace exactly one element with a number in [−100000, 100000]. Maximize the product of three elements at distinct indices."),
    approach: [bi("Giữ hai số và chọn dấu của số thay. Sau khi sắp xếp, chỉ cần thử cặp đầu, cặp cuối và cặp hai đầu.",
      "Keep two values and choose the sign of the replacement. After sorting, check the first pair, the last pair, and the pair at opposite ends.")],
    complexity: { time: "O(n log n)", space: "O(n)", note: bi("Chi phí xấu nhất của sắp xếp trong Python.", "Worst-case cost of sorting in Python.") },
    builder(input) {
      read(input);
      const run = build(input);
      for (const step of run.steps) {
        const { line, locals } = step.catalogLessonView;
        const [event, vi, en] = labels[line];
        step.title = bi(`Dòng ${line} · ${vi}`, `Line ${line} · ${en}`);
        step.product3732View = {
          event, sorted: locals.nums, limit: locals.limit ?? null,
          candidates: [locals.left ?? null, locals.right ?? null, locals.across ?? null],
          winner: step.final ? [locals.left, locals.right, locals.across].indexOf(run.answer) : null,
        };
      }
      return run;
    },
  });
}

module.exports = { attachMaximumProduct3732 };
