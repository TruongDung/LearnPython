"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const code = `class Solution:
    def maxLevel(self, x, fastRate, slowRate, t):
        while x < 100:
            if x < 70:
                cost = fastRate
            else:
                cost = slowRate

            if t < cost:
                break

            t -= cost
            x += 1

        return x`.split("\n");

const titles = {
  3: bi("Còn có thể lên cấp?", "Room to level up?"),
  4: bi("Cấp hiện tại dưới 70?", "Is the current level below 70?"),
  5: bi("Dưới cấp 70, chọn fastRate", "Use the fast rate"),
  7: bi("Từ cấp 70, chọn slowRate", "Use the slow rate"),
  9: bi("Đủ phút để lên một cấp?", "Enough time for one level?"),
  10: bi("Thiếu thời gian, dừng lại", "Not enough time to advance"),
  12: bi("Trừ số phút đã dùng", "Spend the required minutes"),
  13: bi("Lên một cấp", "Gain one level"),
  15: bi("Cấp cao nhất đạt được", "Highest level reached"),
};

function liveArgs(input, { fastRate = 2, slowRate = 5, t = 9 } = {}) {
  if (
    !Array.isArray(input) ||
    input.length !== 1 ||
    ![input[0], fastRate, slowRate, t].every(Number.isInteger) ||
    input[0] < 1 ||
    input[0] > 100 ||
    fastRate < 1 ||
    fastRate > slowRate ||
    slowRate > 100 ||
    t < 1 ||
    t > 1000
  )
    throw new RangeError("#4153 · 1 ≤ x ≤ 100 · 1 ≤ fastRate ≤ slowRate ≤ 100 · 1 ≤ t ≤ 1000");
  return [input[0], fastRate, slowRate, t];
}

function builder(input, params) {
  const args = liveArgs(input, params);
  const [start, fastRate, slowRate, budget] = args;
  const { events, answer } = runTrace({
    code: code.join("\n"),
    method: "maxLevel",
    args,
    engine: "native",
    captureFrames: false,
    maxEvents: 800,
    failOnTruncate: true,
  });
  const steps = events.map(({ line, locals, returning: final }) => {
    const { x, t } = locals;
    // At the subtraction the next step is paid for, but x has not moved yet.
    const paid = line === 12;
    const gained = line === 13;
    const capped = x === 100;
    const cost = capped ? null : x < 70 ? fastRate : slowRate;
    const blocked = !capped && !paid && t < cost;
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      final,
      title: capped && line === 3 ? bi("Đã đạt cấp 100", "Level 100 reached") : titles[line],
      note: bi("", ""),
      vars: Object.entries(locals).map(([name, value]) => ({ name, value, rawValue: value })),
      walkView: {
        id: 4153,
        line,
        start,
        fastRate,
        slowRate,
        budget,
        x,
        t,
        cost,
        paid,
        gained,
        capped,
        blocked,
        final,
        spent: paid || gained ? locals.cost : null,
        milestone: line === 9 || gained,
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Maximum Reachable Level";
module.exports = {
  4153: {
    id: 4153,
    slug: "maximum-reachable-level",
    difficulty: "easy",
    title: bi(title, title),
    titleVi: bi("Cấp cao nhất có thể đạt được", title),
    category: { key: "math", vi: "Toán học", en: "Math" },
    tags: [{ key: "simulation", vi: "Mô phỏng", en: "Simulation" }],
    inputKind: "integer",
    defaultInput: [68],
    inputLabel: bi("x · cấp ban đầu", "x · starting level"),
    extraParams: [
      {
        key: "fastRate",
        type: "number",
        default: 2,
        min: 1,
        max: 100,
        label: bi("fastRate · dưới 70", "fastRate · below 70"),
      },
      {
        key: "slowRate",
        type: "number",
        default: 5,
        min: 1,
        max: 100,
        label: bi("slowRate · từ 70", "slowRate · 70 and up"),
      },
      { key: "t", type: "number", default: 9, min: 1, max: 1000, label: bi("t · số phút", "t · minutes") },
    ],
    statement: bi(
      "Bắt đầu ở cấp x với t phút. Mỗi cấp cần đủ fastRate phút nếu x < 70, hoặc slowRate phút nếu x ≥ 70. Bạn có thể lên đến cấp nào, tối đa là 100?",
      "Start at level x with t minutes. Each advance takes fastRate minutes below 70 and slowRate minutes from 70 onward. How far can you get, up to level 100?",
    ),
    approach: [
      bi(
        "Dùng cấp trước khi bước lên để chọn thời gian. Từ 69 lên 70 vẫn dùng fastRate.",
        "Use the starting level of each step. Going from 69 to 70 still uses fastRate.",
      ),
      bi(
        "Đủ thời gian thì trừ đúng số phút cần dùng rồi tăng x thêm 1.",
        "If you have enough time, subtract the cost and increase x by one.",
      ),
      bi(
        "Dừng khi không đủ phút cho cả bước tiếp theo hoặc đã chạm cấp 100.",
        "Stop when the next full step is too expensive or you reach level 100.",
      ),
    ],
    complexity: {
      time: "O(1)",
      space: "O(1)",
      note: bi("Tối đa 99 lần lên cấp, từ 1 đến 100.", "At most 99 advances, from level 1 to 100."),
    },
    code,
    debugMode: "line-by-line",
    builder,
    liveArgs,
  },
};
