"use strict";

const { define, parseArguments } = require("./catalog-lesson");
const bi = (vi, en) => ({ vi, en });
const taskCode = [
  "class Solution:",
  "    def maxPoints(self, technique1, technique2, k):",
  "        gains = [a - b for a, b in zip(technique1, technique2)]",
  "        order = sorted(range(len(gains)), key=gains.__getitem__, reverse=True)",
  "        total = sum(technique2)",
  "        for rank, i in enumerate(order):",
  "            gain = gains[i]",
  "            if rank < k or gain > 0:",
  "                total += gain",
  "        return total",
];
const taskEvents = {
  3: ["gain", "Tính chênh lệch T1 − T2", "Compute T1 − T2"],
  4: ["sort", "Xếp chênh lệch giảm dần", "Sort gains descending"],
  5: ["baseline", "Bắt đầu với toàn bộ T2", "Start with all tasks on T2"],
  6: ["visit", "Xét nhiệm vụ tiếp theo", "Visit the next task"],
  7: ["read", "Đọc chênh lệch", "Read the gain"],
  8: ["choose", "Bắt buộc hoặc có lợi?", "Required or beneficial?"],
  9: ["switch", "Đổi nhiệm vụ sang T1", "Switch the task to T1"],
  10: ["result", "Trả về tổng điểm", "Return total points"],
};
const balanceCode = [
  "class Solution:",
  "    def minMoves(self, balance):",
  "        total = sum(balance)",
  "        if total < 0:",
  "            return -1",
  "        n = len(balance)",
  "        i = min(range(n), key=balance.__getitem__)",
  "        if balance[i] >= 0:",
  "            return 0",
  "        need = -balance[i]",
  "        moves = 0",
  "        for distance in range(1, n // 2 + 1):",
  "            left = (i - distance) % n",
  "            right = (i + distance) % n",
  "            for j in (left,) if left == right else (left, right):",
  "                take = min(balance[j], need)",
  "                need -= take",
  "                moves += take * distance",
  "                if need == 0:",
  "                    return moves",
  "        return moves",
];
const balanceEvents = {
  3: ["total", "Tính tổng số dư", "Sum the balances"],
  4: ["possible", "Tổng có đủ?", "Is the total sufficient?"],
  5: ["impossible", "Tổng âm, không đủ bù", "Negative total, impossible"],
  6: ["size", "Đọc kích thước vòng", "Read the ring size"],
  7: ["target", "Tìm ô nhỏ nhất", "Find the smallest balance"],
  8: ["nonnegative", "Còn ô âm?", "Any negative balance?"],
  9: ["balanced", "Mọi ô đã không âm", "All balances are nonnegative"],
  10: ["need", "Tính số đơn vị còn thiếu", "Measure the deficit"],
  11: ["moves", "Khởi tạo chi phí", "Initialize the move count"],
  12: ["distance", "Mở rộng khoảng cách", "Expand the distance"],
  13: ["left", "Tìm ô bên trái", "Find the left donor"],
  14: ["right", "Tìm ô bên phải", "Find the right donor"],
  15: ["donor", "Xét ô cho", "Visit a donor"],
  16: ["take", "Tính số đơn vị lấy được", "Compute units to take"],
  17: ["transfer", "Chuyển vào ô đang thiếu", "Transfer to the deficit"],
  18: ["cost", "Cộng số bước chuyển", "Add the transfer cost"],
  19: ["filled", "Đã bù đủ?", "Is the deficit filled?"],
  20: ["result", "Trả về số bước", "Return the move count"],
  21: ["result", "Trả về số bước", "Return the move count"],
};
const tripletCode = [
  "class Solution:",
  "    def maximumSum(self, nums):",
  "        groups = [[], [], []]",
  "        for x in nums:",
  "            r = x % 3",
  "            groups[r].append(x)",
  "        for group in groups:",
  "            group.sort(reverse=True)",
  "        best = 0",
  "        for r in range(3):",
  "            if len(groups[r]) >= 3:",
  "                picked = groups[r][:3]",
  "                best = max(best, sum(picked))",
  "        if all(groups):",
  "            picked = [group[0] for group in groups]",
  "            best = max(best, sum(picked))",
  "        return best",
];
const tripletEvents = {
  3: ["init", "Tạo ba rổ số dư", "Create three remainder buckets"],
  4: ["visit", "Lấy số tiếp theo", "Visit the next value"],
  5: ["remainder", "Tính số dư khi chia 3", "Compute the remainder modulo 3"],
  6: ["bucket", "Đặt số vào rổ", "Put the value into its bucket"],
  7: ["sort-visit", "Xét rổ tiếp theo", "Visit the next bucket"],
  8: ["sort", "Xếp rổ giảm dần", "Sort the bucket descending"],
  9: ["best", "Khởi tạo tổng lớn nhất", "Initialize the best sum"],
  10: ["same-visit", "Thử ba số cùng rổ", "Try three values from the same bucket"],
  11: ["same-check", "Rổ có đủ ba số?", "Does the bucket have three entries?"],
  12: ["same-pick", "Lấy ba số lớn nhất trong rổ", "Take the largest three in the bucket"],
  13: ["score", "Tính tổng và so với best", "Score the triplet and update best"],
  14: ["mixed-check", "Cả ba rổ đều có số?", "Are all three buckets nonempty?"],
  15: ["mixed-pick", "Lấy số lớn nhất mỗi rổ", "Take the largest from each bucket"],
  16: ["score", "Tính tổng và so với best", "Score the triplet and update best"],
  17: ["result", "Trả về tổng lớn nhất", "Return the largest sum"],
};

function decorateTasks(run) {
  const [one, , k] = run.original;
  const assignments = Array(one.length).fill(null);
  for (const frame of run.steps) {
    const { line, locals, branch } = frame.catalogLessonView;
    const { gains, order, rank, i, gain, total } = locals;
    const event = labelFrame(frame, taskEvents, line === 6 && !branch);
    if (event === "choose" && !branch) assignments[i] = 2;
    if (event === "switch") assignments[i] = 1;
    const active = ["visit", "read", "choose", "switch"].includes(event);
    frame.task3767View = {
      event, gains, order, index: active ? i : null, mandatory: active && rank < k,
      gain: active && event !== "visit" ? gain : null, total: total ?? null, assignments: [...assignments],
    };
  }
}

function decorateBalance(run) {
  const [balance] = run.original;
  const remaining = [...balance];
  for (const frame of run.steps) {
    const { line, locals, branch } = frame.catalogLessonView;
    const { total, i, distance, left, right, j, take, need, moves } = locals;
    const event = labelFrame(frame, balanceEvents, [12, 15].includes(line) && !branch);
    if (event === "transfer") {
      remaining[j] -= take;
      remaining[i] += take;
    }
    const withDonor = ["donor", "take", "transfer", "cost", "filled"].includes(event);
    frame.balance3776View = {
      event, branch, total, remaining: [...remaining], target: i !== undefined && balance[i] < 0 ? i : null,
      distance: line >= 12 ? distance ?? null : null,
      donor: withDonor ? j : event === "left" ? left : event === "right" ? right : null,
      take: withDonor && event !== "donor" ? take : null, need: need ?? null, moves: moves ?? null,
    };
  }
}

function decorateTriplets(run) {
  let index = -1;
  let sortedBucket = -1;
  let winner = null;
  let max = 0;
  const cases = Array(4).fill(null);
  for (const frame of run.steps) {
    const { line, locals, branch } = frame.catalogLessonView;
    const { groups, r, x, picked, best } = locals;
    const event = labelFrame(frame, tripletEvents, [4, 7, 10].includes(line) && !branch);
    if (event === "visit") index++;
    if (event === "sort-visit") sortedBucket++;
    const active = line >= 10 && line <= 13 && event !== "exhausted" ? r : line >= 14 && line <= 16 ? 3 : null;
    if (event === "same-check" || event === "mixed-check") cases[active] = { valid: branch };
    if (event === "same-pick" || event === "mixed-pick") cases[active] = { valid: true, picked };
    if (event === "score") {
      cases[active] = { valid: true, picked, sum: picked.reduce((a, b) => a + b, 0) };
      if (best > max) {
        max = best;
        winner = active;
      }
    }
    frame.triplet3780View = {
      event, active, cases: [...cases], winner, best: best ?? null, groups: groups ?? [[], [], []],
      index: ["visit", "remainder", "bucket"].includes(event) ? index : -1,
      bucket: ["remainder", "bucket"].includes(event) ? r : ["sort-visit", "sort"].includes(event) ? sortedBucket : null,
      x: ["remainder", "bucket"].includes(event) ? x : null,
    };
  }
}

function labelFrame(frame, labels, exhausted) {
  const [event, vi, en] = exhausted ? ["exhausted", "Đã duyệt hết", "Finished this loop"] : labels[frame.catalogLessonView.line];
  const { line } = frame.catalogLessonView;
  frame.title = bi(`Dòng ${line} · ${vi}`, `Line ${line} · ${en}`);
  return event;
}

function attachPicture(lesson, code, decorate, validate, statement, approach, complexity) {
  const entry = lesson.__catalog;
  const build = define(lesson.id, entry.title, entry.group, entry.sample, entry.expected, code.join("\n"), {
    names: entry.names, teaching: entry.teaching, traceOptions: { maxEvents: 1300 },
  }).builder;
  const read = input => {
    const args = parseArguments(input, entry);
    if (!validate(args)) throw new Error("Dữ liệu đầu vào không hợp lệ. / Invalid input for this problem.");
    return args;
  };
  Object.assign(lesson, {
    code, statement, approach: [approach], complexity, debugMode: "line-by-line", liveArgs: read,
    builder(input) {
      read(input);
      const run = build(input);
      decorate(run);
      return run;
    },
  });
}

const integerArray = (values, min, max) =>
  Array.isArray(values) && values.length > 0 && values.every(x => Number.isInteger(x) && x >= min && x <= max);

function attachTaskBalanceTripletPictures(lessons) {
  attachPicture(lessons[3767], taskCode, decorateTasks,
    ([a, b, k]) => integerArray(a, 1, 1e5) && integerArray(b, 1, 1e5) && a.length === b.length &&
      Number.isInteger(k) && k >= 0 && k <= a.length,
    bi("Dùng kỹ thuật 1 cho ít nhất k nhiệm vụ. Tối đa hóa tổng điểm.", "Use technique 1 on at least k tasks. Maximize the total score."),
    bi("Bắt đầu bằng T2. Đổi k ô có chênh lệch lớn nhất sang T1, rồi đổi thêm các ô có lãi.",
      "Start with T2. Switch the k largest gains to T1, then take any remaining positive gains."),
    { time: "O(n log n)", space: "O(n)" });

  attachPicture(lessons[3776], balanceCode, decorateBalance,
    ([a]) => integerArray(a, -1e9, 1e9) && a.filter(x => x < 0).length <= 1,
    bi("Mỗi bước chuyển 1 đơn vị sang ô kề trên vòng. Tìm ít bước nhất để mọi ô không âm, hoặc trả −1.",
      "Each move transfers one unit to a neighbor on the ring. Minimize moves to make every balance nonnegative, or return −1."),
    bi("Bù ô thiếu từ các ô gần nhất. Lấy x đơn vị từ cách d ô tốn x × d bước.",
      "Fill the deficit from the nearest donors first. Moving x units over d edges costs x × d moves."),
    { time: "O(n)", space: "O(1)" });

  attachPicture(lessons[3780], tripletCode, decorateTriplets,
    ([a]) => integerArray(a, 1, 1e5) && a.length >= 3,
    bi("Chọn đúng ba số có tổng chia hết cho 3. Trả về tổng lớn nhất, hoặc 0 nếu không có bộ ba hợp lệ.",
      "Choose exactly three numbers whose sum is divisible by 3. Return the largest sum, or 0 if no triplet qualifies."),
    bi("Gom theo số dư. Lấy ba số cùng rổ hoặc một số lớn nhất từ mỗi rổ.",
      "Group by remainder. Take three from one bucket or the largest number from each of the three buckets."),
    { time: "O(n log n)", space: "O(n)" });
}

module.exports = { attachTaskBalanceTripletPictures };
