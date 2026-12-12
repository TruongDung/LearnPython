"use strict";

const { define, parseArguments } = require("./catalog-lesson");
const bi = (vi, en) => ({ vi, en });
const expressionLabels = {
  5: ["max-init", "Khởi tạo hai số lớn nhất", "Initialize the two maxima"],
  6: ["min-init", "Khởi tạo số nhỏ nhất", "Initialize the minimum"],
  7: ["read", "Lấy số tiếp theo", "Read the next number"],
  8: ["check-min", "So với c", "Compare with c"],
  9: ["set-min", "Cập nhật c", "Update c"],
  10: ["check-first", "So với a", "Compare with a"],
  11: ["set-first", "Đẩy a cũ sang b", "Move the old a to b"],
  12: ["check-second", "So với b", "Compare with b"],
  13: ["set-second", "Cập nhật b", "Update b"],
  14: ["result", "Tính a + b − c", "Compute a + b − c"],
};
const expressionCode = [
  "from math import inf",
  "",
  "class Solution:",
  "    def maximizeExpressionOfThree(self, nums):",
  "        a = b = -inf",
  "        c = inf",
  "        for x in nums:",
  "            if x < c:",
  "                c = x",
  "            if x >= a:",
  "                a, b = x, a",
  "            elif x > b:",
  "                b = x",
  "        return a + b - c",
];
const negationLabels = {
  3: ["total", "Cộng từ 1 đến n", "Sum 1 through n"],
  4: ["range", "target nằm trong khoảng?", "Is target in range?"],
  5: ["out-of-range", "target ngoài khoảng", "Target is out of range"],
  6: ["parity", "Độ chênh phải chẵn", "The difference must be even"],
  7: ["wrong-parity", "Độ chênh lẻ", "The difference is odd"],
  8: ["need", "Tính tổng các số cần đổi dấu", "Compute the sum to negate"],
  9: ["init", "Tạo tập số đổi dấu", "Start an empty set of negated values"],
  10: ["read", "Xét số từ lớn xuống nhỏ", "Read values from largest to smallest"],
  11: ["fit", "Số này vừa với need?", "Does this value fit in need?"],
  12: ["negate", "Đổi dấu", "Flip the sign"],
  13: ["subtract", "Trừ số vừa chọn khỏi need", "Subtract the chosen value from need"],
  14: ["result", "Sắp xếp và trả về", "Sort and return"],
};
const negationCode = [
  "class Solution:",
  "    def run(self, n, target):",
  "        total = n * (n + 1) // 2",
  "        if abs(target) > total:",
  "            return []",
  "        if (total - target) % 2:",
  "            return []",
  "        need = (total - target) // 2",
  "        negative = set()",
  "        for value in range(n, 0, -1):",
  "            if value <= need:",
  "                negative.add(value)",
  "                need -= value",
  "        return sorted(-value if value in negative else value for value in range(1, n + 1))",
];

function buildExpression(run) {
  const [nums] = run.original;
  let index = -1;
  let first = -1, second = -1, min = -1;
  for (const step of run.steps) {
    const { line, locals, branch } = step.catalogLessonView;
    let [event, vi, en] = expressionLabels[line];
    if (event === "read") {
      if (branch) index++;
      else [event, vi, en] = ["exhausted", "Đã quét hết mảng", "Finished scanning the array"];
    }
    if (event === "set-min") min = index;
    if (event === "set-first") [first, second] = [index, first];
    if (event === "set-second") second = index;
    if (step.final && (min === first || min === second)) {
      min = nums.findIndex((x, i) => i !== first && i !== second && x === locals.c);
    }
    step.title = bi(`Dòng ${line} · ${vi}`, `Line ${line} · ${en}`);
    step.expression3745View = {
      event, branch, indices: [first, second, min], index: step.final || event === "exhausted" ? -1 : index,
      values: [locals.a, locals.b, locals.c].map(v => Number.isFinite(v) ? v : null),
    };
  }
  return run;
}

function buildNegation(run) {
  let reduction = 0;
  for (const step of run.steps) {
    const { line, locals, branch } = step.catalogLessonView;
    let [event, vi, en] = negationLabels[line];
    if (event === "read" && !branch) [event, vi, en] = ["exhausted", "Đã xét hết các số", "Finished scanning the values"];
    if (event === "negate") reduction += 2 * locals.value;
    step.title = bi(`Dòng ${line} · ${vi}`, `Line ${line} · ${en}`);
    step.negation3752View = {
      event, branch, total: locals.total ?? null, need: locals.need ?? null, reduction,
      value: ["read", "fit", "negate", "subtract"].includes(event) ? locals.value : null,
    };
  }
  return run;
}

function attachNumberPicture(lesson, code, read, decorate, statement, approach, complexity, traceOptions) {
  const entry = lesson.__catalog;
  const build = define(lesson.id, entry.title, entry.group, entry.sample, entry.expected, code.join("\n"), {
    names: entry.names, traceOptions, teaching: entry.teaching,
  }).builder;
  Object.assign(lesson, {
    code, statement, approach: [approach], complexity,
    liveArgs: read, debugMode: "line-by-line",
    builder(input) {
      read(input);
      return decorate(build(input));
    },
  });
}

function attachGreedyNumberPictures(lessons) {
  const expression = lessons[3745];
  const negation = lessons[3752];
  attachNumberPicture(expression, expressionCode, input => {
    const args = parseArguments(input, expression.__catalog);
    if (!Array.isArray(args[0]) || args[0].length < 3 || !args[0].every(Number.isSafeInteger)) {
      throw new Error("Nhập ít nhất 3 số nguyên trong một mảng. / Enter an array of at least 3 integers.");
    }
    return args;
  }, buildExpression,
  bi("Chọn ba vị trí khác nhau để a + b − c lớn nhất.", "Choose three distinct indices to maximize a + b − c."),
  bi("Giữ hai số lớn nhất và một số nhỏ nhất trong một lượt quét.", "Track the two largest values and one smallest value in one scan."),
  { time: "O(n)", space: "O(1)" }, { maxEvents: 650 });

  attachNumberPicture(negation, negationCode, input => {
    const args = parseArguments(input, negation.__catalog);
    const [n, target] = args;
    if (!Number.isSafeInteger(n) || n < 1 || !Number.isSafeInteger(n * (n + 1)) || !Number.isSafeInteger(target)) {
      throw new Error("Nhập [n, target] với n nguyên dương và target nguyên. / Enter [n, target] with positive integer n and integer target.");
    }
    return args;
  }, buildNegation,
  bi("Đổi dấu tùy ý các số từ 1 đến n, rồi tìm cách xếp nhỏ nhất theo từ điển có tổng bằng target.",
    "Assign signs to 1 through n, then find the lexicographically smallest arrangement with sum target."),
  bi("Đổi dấu v làm tổng giảm 2v. Xét v từ lớn xuống nhỏ, rồi sắp xếp kết quả.", "Flipping v reduces the sum by 2v. Try larger values first, then sort the result."),
  { time: "O(n log n)", space: "O(n)" }, { maxEvents: 12000, summarizeLocals: { negative: 0 } });
}

module.exports = { attachGreedyNumberPictures };
