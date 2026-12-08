"use strict";

const MAX_VALUES_2256 = 12;
const MAX_VALUE_2256 = 100000;
const DEFAULT_INPUT_2256 = "[2,5,3,9,5,3]";

const SOURCE_2256 = Object.freeze([
  "from typing import List",
  "",
  "class Solution:",
  "    def minimumAverageDifference(self, nums: List[int]) -> int:",
  "        n = len(nums)",
  "        total = sum(nums)",
  "        prefix = 0",
  "        best = float(\"inf\")",
  "        ans = 0",
  "        for i, value in enumerate(nums):",
  "            prefix += value",
  "            left_avg = prefix // (i + 1)",
  "            right_sum = total - prefix",
  "            right_avg = right_sum // (n - i - 1) if i < n - 1 else 0",
  "            diff = abs(left_avg - right_avg)",
  "            if diff < best:",
  "                best = diff",
  "                ans = i",
  "        return ans",
]);

const bi = (vi, en) => ({ vi, en });

function parseInput2256(input) {
  let value = input;
  if (typeof input === "string") {
    try {
      value = JSON.parse(input.trim());
    } catch (_error) {
      throw new Error("2256: enter nums like [2,5,3,9,5,3].");
    }
  }
  if (value && !Array.isArray(value) && typeof value === "object") value = value.nums;
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_VALUES_2256) {
    throw new Error(`2256: enter 1–${MAX_VALUES_2256} numbers so every value fits in the picture.`);
  }
  if (!value.every((num) => Number.isSafeInteger(num) && num >= 0 && num <= MAX_VALUE_2256)) {
    throw new Error(`2256: each number must be an integer from 0 to ${MAX_VALUE_2256}.`);
  }
  return value.slice();
}

function buildSteps2256(input) {
  const nums = parseInput2256(input);
  const n = nums.length;
  const total = nums.reduce((sum, value) => sum + value, 0);
  const steps = [];
  const candidates = [];
  let i = null;
  let value = null;
  let prefix = 0;
  let leftAvg = null;
  let rightSum = null;
  let rightAvg = null;
  let diff = null;
  let best = null;
  let ans = null;
  let condition = null;

  const emit = (line, event, titleVi, titleEn, noteVi, noteEn, final = false) => {
    const view = {
      version: 1,
      line,
      event,
      nums: nums.slice(),
      i,
      value,
      n,
      total,
      prefix,
      leftAvg,
      rightSum,
      rightAvg,
      diff,
      best: best === null ? "∞" : best,
      ans,
      condition,
      candidates: candidates.map((candidate) => ({ ...candidate })),
      final,
    };
    steps.push({
      title: bi(titleVi, titleEn),
      note: bi(noteVi, noteEn),
      arr: nums.slice(),
      highlight: i === null ? [] : [i],
      mark: [],
      codeLines: [line],
      vars: [
        { name: "i", value: i === null ? "—" : i },
        { name: "prefix", value: prefix },
        { name: "left_avg", value: leftAvg === null ? "—" : leftAvg },
        { name: "right_avg", value: rightAvg === null ? "—" : rightAvg },
        { name: "diff", value: diff === null ? "—" : diff },
        { name: "best", value: view.best },
        { name: "ans", value: ans === null ? "—" : ans },
      ],
      final,
      minAvgDiff2256View: view,
    });
  };

  emit(1, "import", "import List", "import List", "Kiểu dữ liệu.", "Type hint.");
  emit(3, "class", "Tạo Solution", "Define Solution", "Bắt đầu lời giải.", "Start the solution.");
  emit(4, "call", "Gọi hàm", "Call method", `${n} số`, `${n} values`);
  emit(5, "length", `n = ${n}`, `n = ${n}`, `Có ${n} ô.`, `${n} cells.`);
  emit(6, "total", `total = ${total}`, `total = ${total}`, "Tổng cả mảng.", "Sum of all values.");
  emit(7, "prefix-init", "prefix = 0", "prefix = 0", "Bắt đầu từ 0.", "Start at 0.");
  emit(8, "best-init", "best = ∞", "best = ∞", "Chưa có ứng viên.", "No candidate yet.");
  ans = 0;
  emit(9, "answer-init", "ans = 0", "ans = 0", "Chưa cập nhật.", "No update yet.");

  for (let index = 0; index < n; index++) {
    i = index;
    value = nums[index];
    leftAvg = null;
    rightSum = null;
    rightAvg = null;
    diff = null;
    condition = null;
    emit(10, "loop", `i = ${i}`, `i = ${i}`, `Xét ô ${i}.`, `Check cell ${i}.`);

    prefix += value;
    emit(11, "prefix", `prefix = ${prefix}`, `prefix = ${prefix}`, `Cộng ${value}.`, `Add ${value}.`);

    leftAvg = Math.floor(prefix / (index + 1));
    emit(12, "left-average", `left_avg = ${leftAvg}`, `left_avg = ${leftAvg}`, "Chia lấy phần nguyên.", "Floor the average.");

    rightSum = total - prefix;
    emit(13, "right-sum", `right_sum = ${rightSum}`, `right_sum = ${rightSum}`, "Tổng phần còn lại.", "Sum of remaining values.");

    rightAvg = index === n - 1 ? 0 : Math.floor(rightSum / (n - index - 1));
    emit(14, "right-average", `right_avg = ${rightAvg}`, `right_avg = ${rightAvg}`, index === n - 1 ? "Không còn ô phải." : "Chia lấy phần nguyên.",
      index === n - 1 ? "No values on the right." : "Floor the average.");

    diff = Math.abs(leftAvg - rightAvg);
    candidates.push({ i, diff, accepted: null });
    emit(15, "difference", `diff = ${diff}`, `diff = ${diff}`, `${leftAvg} ↔ ${rightAvg}`, `${leftAvg} ↔ ${rightAvg}`);

    condition = best === null || diff < best;
    candidates[candidates.length - 1].accepted = condition;
    emit(16, "compare", condition ? `${diff} < ${best} ✓` : `${diff} ≥ ${best} ✕`,
      condition ? `${diff} < ${best} ✓` : `${diff} ≥ ${best} ✕`,
      condition ? "Kỷ lục mới." : "Giữ vị trí cũ.",
      condition ? "New best." : "Keep the earlier index.");
    if (condition) {
      best = diff;
      emit(17, "best", `best = ${best}`, `best = ${best}`, "Sai lệch nhỏ nhất.", "Smallest difference.");
      ans = index;
      emit(18, "answer", `ans = ${ans}`, `ans = ${ans}`, `Lưu vị trí ${ans}.`, `Save index ${ans}.`);
    }
  }

  emit(10, "loop-done", "Hết mảng", "End of array", "So sánh đã xong.", "All candidates checked.");
  emit(19, "return", `return ${ans}`, `return ${ans}`, `Vị trí ${ans}.`, `Index ${ans}.`, true);
  return { input, answer: ans, steps };
}

module.exports = {
  2256: {
    id: 2256,
    difficulty: "medium",
    slug: "minimum-average-difference",
    category: { key: "array", vi: "Mảng", en: "Array" },
    tags: [
      { key: "array", vi: "Mảng", en: "Array" },
      { key: "prefix-sum", vi: "Prefix Sum", en: "Prefix Sum" },
    ],
    title: { vi: "Minimum Average Difference", en: "Minimum Average Difference" },
    titleVi: { vi: "Vị trí có chênh lệch trung bình nhỏ nhất", en: "Index with the smallest average difference" },
    statement: {
      vi: "Tách mảng sau mỗi vị trí i. Tính trung bình nguyên của hai nửa, chọn i có độ lệch nhỏ nhất. Hình minh họa hỗ trợ 1–12 số.",
      en: "Split after each index i. Compare the integer averages of both sides and return the index with the smallest difference. Picture supports 1–12 values.",
    },
    defaultInput: DEFAULT_INPUT_2256,
    inputKind: "string",
    inputLabel: { vi: "nums: [2,5,3,9,5,3]", en: "nums: [2,5,3,9,5,3]" },
    extraParams: [],
    debugMode: "line-by-line",
    approach: [
      { vi: "Cộng dồn prefix: nửa trái luôn gồm cả nums[i].", en: "Accumulate prefix: the left side includes nums[i]." },
      { vi: "Tính trung bình nguyên hai phía rồi lấy trị tuyệt đối.", en: "Floor both averages, then take their absolute difference." },
      { vi: "Chỉ thay đáp án khi lệch nhỏ hơn; hòa thì giữ i sớm hơn.", en: "Update only on a smaller difference; ties keep the earlier i." },
    ],
    complexity: {
      time: "O(n)",
      space: "O(1)",
      note: { vi: "Một lượt duyệt, chỉ giữ tổng và trạng thái hiện tại.", en: "One pass; keep only the total and current state." },
    },
    code: [...SOURCE_2256],
    builder: buildSteps2256,
    liveArgs: (input) => [parseInput2256(input)],
  },
};

Object.defineProperty(module.exports, "__internals2256", {
  value: { parseInput2256, SOURCE_2256, MAX_VALUES_2256 },
  enumerable: false,
});
