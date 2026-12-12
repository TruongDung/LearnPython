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
const thresholdCode = [
  "from heapq import heappop, heappush",
  "",
  "class Solution:",
  "    def maxSum(self, nums, threshold):",
  "        order = sorted(range(len(nums)), key=threshold.__getitem__)",
  "        heap = []",
  "        i = 0",
  "        step = 1",
  "        total = 0",
  "        while True:",
  "            while i < len(order) and threshold[order[i]] <= step:",
  "                j = order[i]",
  "                heappush(heap, (-nums[j], j))",
  "                i += 1",
  "            if not heap:",
  "                return total",
  "            neg_value, j = heappop(heap)",
  "            total += -neg_value",
  "            step += 1",
];
const thresholdLabels = {
  5: ["sort", "Xếp theo ngưỡng mở", "Sort by unlock threshold"],
  6: ["heap-init", "Tạo heap rỗng", "Start an empty heap"],
  7: ["index-init", "Đặt con trỏ i = 0", "Set i = 0"],
  8: ["step-init", "Bắt đầu lượt 1", "Start at turn 1"],
  9: ["total-init", "Bắt đầu với tổng 0", "Start with a total of 0"],
  10: ["turn", "Xét lượt hiện tại", "Start this turn"],
  11: ["gate", "Ô đầu hàng đã mở?", "Has the first waiting tile unlocked?"],
  12: ["read", "Lấy chỉ số j", "Read index j"],
  13: ["push", "Đưa ô vào heap", "Push the tile into the heap"],
  14: ["advance", "Tiến con trỏ i", "Advance i"],
  15: ["empty-check", "Heap có rỗng?", "Is the heap empty?"],
  16: ["result", "Heap rỗng, trả tổng", "Return the total when the heap is empty"],
  17: ["pop", "Lấy số lớn nhất ở đỉnh", "Pop the largest number"],
  18: ["add", "Cộng số vừa lấy", "Add the chosen number"],
  19: ["next-turn", "Tăng lượt", "Advance the turn"],
};
const binarySwapCode = [
  "from heapq import heappop, heappush",
  "",
  "class Solution:",
  "    def maximumScore(self, nums, s):",
  "        score = 0",
  "        heap = []",
  "        for i, bit in enumerate(s):",
  "            heappush(heap, (-nums[i], i))",
  "            if bit == '1':",
  "                negative, j = heappop(heap)",
  "                score -= negative",
  "        return score",
];
const binarySwapLabels = {
  5: ["score-init", "Bắt đầu với điểm 0", "Start with zero points"],
  6: ["heap-init", "Tạo heap rỗng", "Start an empty heap"],
  7: ["visit", "Xét ô tiếp theo", "Visit the next position"],
  8: ["push", "Đưa ô vào heap", "Push the position into the heap"],
  9: ["check", "Bit hiện tại là 1?", "Is the current bit 1?"],
  10: ["take", "Lấy giá trị lớn nhất trong đoạn đầu", "Take the largest value in the prefix"],
  11: ["add", "Cộng điểm của ô đã chọn", "Add the selected position's points"],
  12: ["result", "Trả về điểm lớn nhất", "Return the maximum score"],
};

function buildBinarySwaps(run) {
  const [nums, s] = run.original;
  const chosen = [];
  for (const frame of run.steps) {
    const { line, locals, branch } = frame.catalogLessonView;
    const { i, heap, score, j } = locals;
    const [event, vi, en] = line === 7 && !branch
      ? ["exhausted", "Đã xét hết chuỗi", "Finished scanning the string"]
      : binarySwapLabels[line];
    if (event === "add") chosen.push(j);
    const selected = frame.final ? new Set(chosen) : null;
    frame.title = bi(`Dòng ${line} · ${vi}`, `Line ${line} · ${en}`);
    frame.binarySwap3781View = {
      event, branch, i: i ?? -1, heap: heap?.map(([, index]) => index) ?? [],
      score: score ?? null, taking: event === "take" ? j : null, chosen: [...chosen],
      finalBits: selected ? nums.map((_, index) => selected.has(index) ? "1" : "0").join("") : null,
      bit: i === undefined ? null : s[i],
    };
  }
  return run;
}

function buildThreshold(run) {
  const picks = [];
  for (const frame of run.steps) {
    const { line, locals, branch } = frame.catalogLessonView;
    const [event, vi, en] = thresholdLabels[line];
    const { order, heap, i, j, step, total } = locals;
    if (event === "add") picks.push(j);
    frame.title = bi(`Dòng ${line} · ${vi}`, `Line ${line} · ${en}`);
    frame.threshold3763View = {
      event, branch, step: step ?? null, total: total ?? null,
      order,
      waitingFrom: (i ?? 0) + (event === "push" ? 1 : 0),
      heap: heap?.map(([, index]) => index) ?? null,
      tested: event === "gate" ? order[i] ?? null : event === "read" || event === "push" ? j : null,
      popped: event === "pop" ? j : null,
      picks: [...picks],
    };
  }
  return run;
}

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
  require('./greedy-line-pictures').attachGreedyLinePictures(lessons, attachNumberPicture);
  const expression = lessons[3745];
  const negation = lessons[3752];
  const threshold = lessons[3763];
  const binarySwaps = lessons[3781];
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

  attachNumberPicture(threshold, thresholdCode, input => {
    const args = parseArguments(input, threshold.__catalog);
    const [nums, limits] = args;
    if (!Array.isArray(nums) || !Array.isArray(limits) || !nums.length || nums.length !== limits.length ||
        !nums.every(x => Number.isInteger(x) && x >= 1 && x <= 1e9) ||
        !limits.every(x => Number.isInteger(x) && x >= 1 && x <= nums.length)) {
      throw new Error("Nhập [nums, threshold] cùng độ dài, với nums[i] từ 1 đến 10⁹ và threshold[i] từ 1 đến n. / Enter equal-length arrays with nums[i] in [1, 10⁹] and threshold[i] in [1, n].");
    }
    return args;
  }, buildThreshold,
  bi("Mỗi lượt, lấy một ô chưa dùng có ngưỡng ≤ lượt. Cộng giá trị, tăng lượt. Dừng nếu hết ô hợp lệ.",
    "Each turn, pick an unused tile whose threshold is at most the turn number. Add its value, advance the turn, and stop if nothing is eligible."),
  bi("Đưa ô vừa mở vào max-heap, rồi lấy ô lớn nhất ở đỉnh.", "Push newly unlocked tiles into a max-heap, then take the largest tile at the root."),
  { time: "O(n log n)", space: "O(n)" }, { maxEvents: 1000 });

  attachNumberPicture(binarySwaps, binarySwapCode, input => {
    const args = parseArguments(input, binarySwaps.__catalog);
    const [nums, s] = args;
    if (!Array.isArray(nums) || !nums.length || !nums.every(x => Number.isInteger(x) && x >= 1 && x <= 1e9) ||
        typeof s !== "string" || !/^[01]+$/.test(s) || s.length !== nums.length) {
      throw new Error("Nhập [nums, s] cùng độ dài, với nums[i] từ 1 đến 10⁹ và s chỉ gồm 0, 1. / Enter [nums, s] of equal length with nums[i] in [1, 10⁹] and s containing only 0 and 1.");
    }
    return args;
  }, buildBinarySwaps,
  bi("Chỉ đổi 01 thành 10. Tối đa hóa tổng nums[i] ở những vị trí có bit 1.",
    "Swap 01 into 10. Maximize the sum of nums[i] at positions with bit 1."),
  bi("Mỗi bit 1 cho phép chọn một ô chưa dùng từ đầu mảng đến vị trí hiện tại. Lấy giá trị lớn nhất từ max-heap.",
    "Each bit 1 allows one unused position from the prefix ending here. Take the largest value from a max-heap."),
  { time: "O(n log n)", space: "O(n)" }, { maxEvents: 500 });
}

module.exports = { attachGreedyNumberPictures };
