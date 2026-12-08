"use strict";

const MAX_BULBS_683 = 12;

const SOURCE_683 = Object.freeze([
  "from math import inf",
  "",
  "class Solution:",
  "    def kEmptySlots(self, bulbs: list[int], k: int) -> int:",
  "        n = len(bulbs)",
  "        day_at = [0] * n",
  "        for day, position in enumerate(bulbs, 1):",
  "            day_at[position - 1] = day",
  "        left = 0",
  "        right = k + 1",
  "        answer = inf",
  "        while right < n:",
  "            index = left + 1",
  "            valid = True",
  "            while index < right:",
  "                if day_at[index] < day_at[left] or day_at[index] < day_at[right]:",
  "                    valid = False",
  "                    left = index",
  "                    right = left + k + 1",
  "                    break",
  "                index += 1",
  "            if valid:",
  "                candidate_day = max(day_at[left], day_at[right])",
  "                answer = min(answer, candidate_day)",
  "                left = right",
  "                right = left + k + 1",
  "        return -1 if answer == inf else answer",
]);

const bi = (vi, en) => ({ vi, en });

function parseInput683(input) {
  let value = input;
  if (typeof input === "string") {
    try {
      value = JSON.parse(input.trim());
    } catch (_error) {
      throw new Error("683: enter [bulbs, k], for example [[1,3,2],1].");
    }
  }
  let bulbs;
  let k;
  if (Array.isArray(value) && value.length === 2 && Array.isArray(value[0])) {
    [bulbs, k] = value;
  } else if (value && typeof value === "object" && !Array.isArray(value)) {
    ({ bulbs, k } = value);
  }
  if (!Array.isArray(bulbs) || bulbs.length < 2 || bulbs.length > MAX_BULBS_683) {
    throw new Error(`683: bulbs must be a permutation of 1..n with 2–${MAX_BULBS_683} positions.`);
  }
  if (!Number.isSafeInteger(k) || k < 1 || k >= bulbs.length) {
    throw new Error("683: k must be an integer from 1 to bulbs.length - 1.");
  }
  const sorted = bulbs.slice().sort((a, b) => a - b);
  if (sorted.some((position, index) => position !== index + 1)) {
    throw new Error("683: bulbs must contain every position from 1 to n exactly once.");
  }
  return { bulbs: bulbs.slice(), k };
}

function buildSteps683(input) {
  const { bulbs, k } = parseInput683(input);
  const n = bulbs.length;
  const steps = [];
  const dayAt = new Array(n).fill(0);
  const candidates = [];
  let day = null;
  let position = null;
  let left = null;
  let right = null;
  let index = null;
  let valid = null;
  let violation = null;
  let candidateDay = null;
  let answer = Infinity;
  let bestLeft = null;
  let bestRight = null;

  const emit = (line, event, titleVi, titleEn, noteVi, noteEn, final = false) => {
    const view = {
      version: 1,
      line,
      event,
      bulbs: bulbs.slice(),
      k,
      dayAt: dayAt.slice(),
      day,
      position,
      left,
      right,
      index,
      valid,
      violation,
      candidateDay,
      answer: Number.isFinite(answer) ? answer : null,
      bestLeft,
      bestRight,
      candidates: candidates.map((candidate) => ({ ...candidate })),
      final,
    };
    steps.push({
      title: bi(titleVi, titleEn),
      note: bi(noteVi, noteEn),
      arr: bulbs.map((_, cell) => dayAt[cell]),
      highlight: index === null ? [] : [index],
      mark: [],
      codeLines: [line],
      vars: [
        { name: "day", value: day ?? "—" },
        { name: "position", value: position ?? "—" },
        { name: "left", value: left ?? "—" },
        { name: "right", value: right ?? "—" },
        { name: "index", value: index ?? "—" },
        { name: "valid", value: valid ?? "—" },
        { name: "candidate_day", value: candidateDay ?? "—" },
        { name: "answer", value: Number.isFinite(answer) ? answer : "∞" },
      ],
      final,
      kEmptySlots683View: view,
    });
  };

  emit(1, "import", "import inf", "import inf", "Giá trị khởi tạo.", "Initial value.");
  emit(3, "class", "Tạo Solution", "Define Solution", "Bắt đầu lời giải.", "Start the solution.");
  emit(4, "call", "Gọi kEmptySlots", "Call kEmptySlots", `${n} bóng · k = ${k}`, `${n} bulbs · k = ${k}`);
  emit(5, "length", `n = ${n}`, `n = ${n}`, `Có ${n} vị trí.`, `${n} positions.`);
  emit(6, "day-array", "day_at = [0] × n", "day_at = [0] × n", "Chưa bóng nào sáng.", "No bulbs lit yet.");

  for (let dayNumber = 1; dayNumber <= n; dayNumber += 1) {
    day = dayNumber;
    position = bulbs[dayNumber - 1];
    emit(7, "bloom-loop", `Ngày ${day}`, `Day ${day}`, `Bóng ${position} vừa sáng.`, `Bulb ${position} lights up.`);
    dayAt[position - 1] = day;
    emit(8, "record-day", `day_at[${position - 1}] = ${day}`, `day_at[${position - 1}] = ${day}`,
      `Vị trí ${position} sáng ngày ${day}.`, `Position ${position} lights on day ${day}.`);
  }

  day = null;
  position = null;
  left = 0;
  emit(9, "left-init", "left = 0", "left = 0", "Đầu cửa sổ.", "Window's left end.");
  right = k + 1;
  emit(10, "right-init", `right = ${right}`, `right = ${right}`, `Cách k + 1 = ${right}.`, `Exactly k + 1 apart.`);
  emit(11, "answer-init", "answer = ∞", "answer = ∞", "Chưa có cặp hợp lệ.", "No valid pair yet.");

  while (true) {
    const withinGarden = right < n;
    emit(12, "outer-check", `right < n → ${withinGarden}`, `right < n → ${withinGarden}`,
      withinGarden ? "Cửa sổ còn trong vườn." : "Hết cửa sổ cần xét.",
      withinGarden ? "Window is inside the garden." : "No more windows to check.");
    if (!withinGarden) break;

    index = left + 1;
    violation = null;
    emit(13, "index-init", `index = ${index}`, `index = ${index}`, "Bắt đầu giữa hai đầu.", "Start between the endpoints.");
    valid = true;
    emit(14, "valid-init", "valid = True", "valid = True", "Tạm coi khoảng trống.", "Assume the gap stays empty.");

    while (true) {
      const inside = index < right;
      emit(15, "inner-check", `index < right → ${inside}`, `index < right → ${inside}`,
        inside ? `Xét bóng ${index + 1}.` : "Đã tới đầu phải.",
        inside ? `Check bulb ${index + 1}.` : "Reached the right endpoint.");
      if (!inside) break;

      const earlier = dayAt[index] < dayAt[left] || dayAt[index] < dayAt[right];
      violation = earlier;
      emit(16, "check-interior", `${dayAt[index]} < ${dayAt[left]} or ${dayAt[index]} < ${dayAt[right]} → ${earlier}`,
        `${dayAt[index]} < ${dayAt[left]} or ${dayAt[index]} < ${dayAt[right]} → ${earlier}`,
        earlier ? "Bóng giữa sáng sớm hơn." : "Bóng giữa sáng muộn hơn.",
        earlier ? "An inside bulb blooms earlier." : "Inside bulb blooms later.");

      if (earlier) {
        valid = false;
        emit(17, "invalidate", "valid = False", "valid = False", "Khoảng này bị chặn.", "This gap is blocked.");
        left = index;
        emit(18, "move-left", `left = ${left}`, `left = ${left}`, "Bóng sáng sớm thành đầu mới.", "Early bulb becomes new left end.");
        right = left + k + 1;
        emit(19, "move-right", `right = ${right}`, `right = ${right}`, "Đầu phải cách k + 1.", "Right end is k + 1 away.");
        emit(20, "break", "break", "break", "Bỏ cửa sổ cũ.", "Discard this window.");
        break;
      }

      index += 1;
      emit(21, "advance-index", `index = ${index}`, `index = ${index}`, "Kiểm tra bóng kế.", "Check the next bulb.");
    }

    const consider = valid === true;
    emit(22, "valid-check", `valid → ${consider}`, `valid → ${consider}`,
      consider ? "Hai đầu có thể cùng sáng." : "Không dùng cặp đầu này.",
      consider ? "Endpoints can light together." : "Skip these endpoints.");
    if (consider) {
      candidateDay = Math.max(dayAt[left], dayAt[right]);
      candidates.push({ left, right, day: candidateDay });
      emit(23, "candidate-day", `candidate_day = ${candidateDay}`, `candidate_day = ${candidateDay}`,
        `Ngày muộn hơn của hai đầu.`, `Later endpoint bloom day.`);
      if (candidateDay < answer) {
        bestLeft = left;
        bestRight = right;
      }
      answer = Math.min(answer, candidateDay);
      emit(24, "update-answer", `answer = ${answer}`, `answer = ${answer}`,
        "Giữ ngày sớm nhất.", "Keep the earliest day.");
      left = right;
      emit(25, "next-left", `left = ${left}`, `left = ${left}`, "Chuyển sang đầu kế.", "Move to the next endpoint.");
      right = left + k + 1;
      emit(26, "next-right", `right = ${right}`, `right = ${right}`, "Giữ khoảng cách k + 1.", "Keep distance k + 1.");
    }
  }

  index = null;
  const result = Number.isFinite(answer) ? answer : -1;
  emit(27, "return", `return ${result}`, `return ${result}`,
    result === -1 ? "Không tìm thấy ngày." : `Ngày đầu tiên: ${result}.`,
    result === -1 ? "No matching day." : `First matching day: ${result}.`, true);
  return { input, answer: result, steps };
}

module.exports = {
  683: {
    id: 683,
    difficulty: "hard",
    slug: "k-empty-slots",
    category: { key: "array", vi: "Mảng", en: "Array" },
    tags: [
      { key: "array", vi: "Mảng", en: "Array" },
      { key: "segment-tree", vi: "Segment Tree", en: "Segment Tree" },
      { key: "sliding-window", vi: "Cửa sổ trượt", en: "Sliding Window" },
    ],
    title: { vi: "K Empty Slots", en: "K Empty Slots" },
    titleVi: { vi: "Ngày có k vị trí trống giữa hai bóng", en: "First day with k empty slots between bulbs" },
    statement: {
      vi: "Mỗi ngày bật một bóng theo thứ tự bulbs. Tìm ngày đầu tiên có hai bóng sáng và đúng k bóng chưa sáng nằm giữa. Hình minh họa hỗ trợ 2–12 bóng.",
      en: "One bulb lights each day in bulbs order. Find the first day two lit bulbs have exactly k unlit bulbs between them. Picture supports 2–12 bulbs.",
    },
    defaultInput: "[[1,3,2],1]",
    inputKind: "string",
    inputLabel: { vi: "[bulbs, k]", en: "[bulbs, k]" },
    extraParams: [],
    debugMode: "line-by-line",
    approach: [
      { vi: "Đổi thứ tự bật thành day_at: ngày bật của từng vị trí.", en: "Convert bloom order into day_at: the day each position lights up." },
      { vi: "Xét cửa sổ hai đầu cách nhau k + 1.", en: "Check endpoint pairs exactly k + 1 positions apart." },
      { vi: "Nếu bóng giữa sáng sớm hơn hai đầu, dời đầu cửa sổ tới đó.", en: "If an inside bulb blooms earlier, restart from that position." },
    ],
    complexity: {
      time: "O(n)",
      space: "O(n)",
      note: { vi: "Mỗi vị trí được ghi và xét tuyến tính.", en: "Each position is recorded and scanned linearly." },
    },
    code: [...SOURCE_683],
    builder: buildSteps683,
    liveArgs: (input) => {
      const { bulbs, k } = parseInput683(input);
      return [bulbs, k];
    },
  },
};

Object.defineProperty(module.exports, "__internals683", {
  value: { parseInput683, SOURCE_683, MAX_BULBS_683 },
  enumerable: false,
});
