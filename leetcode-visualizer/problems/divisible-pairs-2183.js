"use strict";
const bi = (vi, en) => ({ vi, en });

const titles = {
  6: bi("Chưa có cặp nào", "Start at zero"),
  7: bi("Tạo các nhóm GCD", "Initialize GCD groups"),
  9: bi("Xét số tiếp theo", "Read the next value"),
  10: bi("Tìm ước chung lớn nhất", "Find the greatest common divisor"),
  12: bi("Chọn một nhóm đã lưu", "Pick an earlier group"),
  13: bi("Tích hai GCD chia hết cho k?", "Is the product of the GCDs divisible by k?"),
  14: bi("Cộng cả nhóm", "Count the whole group"),
  16: bi("Lưu số hiện tại", "Save the current value"),
  18: bi("Tổng số cặp", "Total pairs"),
};

function attachDivisiblePairs(lesson) {
  const { builder, liveArgs } = lesson;
  function read(input) {
    const [nums, k] = liveArgs(input);
    if (
      !Array.isArray(nums) ||
      !nums.length ||
      !nums.every((x) => Number.isInteger(x) && x >= 1 && x <= 100000) ||
      !Number.isInteger(k) ||
      k < 1 ||
      k > 100000
    )
      throw new RangeError("#2183 · [[1,2,3,4,5],2] · 1 ≤ nums[i], k ≤ 100000");
    return [nums, k];
  }
  Object.assign(lesson, {
    titleVi: bi("Đếm cặp có tích chia hết cho k", lesson.title.en),
    inputLabel: bi("[nums, k] · tối đa 80 số", "[nums, k] · up to 80 values"),
    statement: bi(
      "Đếm cặp chỉ số i < j sao cho nums[i] × nums[j] chia hết cho k.",
      "Count pairs of indices i < j whose values multiply to a multiple of k.",
    ),
    tags: [
      { key: "hashmap", vi: "Hash Map", en: "Hash Map" },
      { key: "math", vi: "Toán học", en: "Math" },
      { key: "number-theory", vi: "Lý thuyết số", en: "Number Theory" },
    ],
    approach: [
      bi(
        "Gom các số trước đó theo GCD với k. Các số cùng nhóm ghép được với cùng đối tác.",
        "Group earlier numbers by their GCD with k. Members of a group have the same valid partners.",
      ),
      bi(
        "Nếu tích hai GCD chia hết cho k, cộng số phần tử trong nhóm. Lưu số hiện tại sau cùng để tránh tự ghép.",
        "When the GCD product is divisible by k, count the whole group. Save the current value last to avoid self-pairs.",
      ),
    ],
    complexity: {
      time: "O(n · (log k + τ(k)))",
      space: "O(τ(k))",
      note: bi("τ(k) là số ước dương của k.", "τ(k) counts the positive divisors of k."),
    },
    liveEditorDisabled: false,
    liveArgs: read,
    builder(input) {
      const [nums, k] = read(input);
      const run = builder(input);
      // The Counter contains multiplicities, while the board needs the
      // original positions, including duplicate values. Save them on line 16.
      const saved = [];
      let i = -1,
        checked = [];
      for (const step of run.steps) {
        const { line, locals: l, branch } = step.catalogLessonView;
        if (line === 9 && branch) {
          i++;
          checked = [];
        }
        if (line === 13) checked.push(l.gcd_j);
        if (line === 16) saved.push(l.gcd_i);
        const final = step.final;
        const focus = final || (line === 9 && !branch) ? null : i < 0 ? null : i;
        const testing = (line === 12 && branch) || line === 13 || line === 14;
        const start = Math.max(0, i + 1 - 7);
        const groups = l.gcds?.__pairs__ || [];
        step.walkView = {
          id: 2183,
          line,
          final,
          k,
          n: nums.length,
          start,
          nums: nums.slice(start, start + 7),
          saved: saved.slice(start, start + 7),
          i: focus,
          gcd: focus != null && line >= 10 ? l.gcd_i : null,
          group: testing ? l.gcd_j : null,
          count: testing ? l.count : null,
          checked: checked.slice(),
          groups,
          ans: l.ans,
          milestone: line === 10 || line === 14 || (line === 13 && !branch) || line === 16,
        };
        step.title =
          line === 12 && !branch
            ? bi("Đã xét hết các nhóm", "All groups checked")
            : line === 9 && !branch
              ? bi("Đã duyệt xong", "Scan complete")
              : titles[line];
        step.vars = step.vars
          .filter((v) => v.name !== "self" && v.name !== "nums")
          .map((v) => (v.name === "gcds" ? { ...v, value: Object.fromEntries(groups) } : v));
      }
      return run;
    },
  });
}
module.exports = { attachDivisiblePairs };
