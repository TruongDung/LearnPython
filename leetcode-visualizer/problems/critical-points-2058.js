"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const title = "Find the Minimum and Maximum Number of Nodes Between Critical Points";
const code = `class Solution:
    def nodesBetweenCriticalPoints(self, head):
        prev, curr = head, head.next
        i = 1
        first = last = -1
        best = float("inf")

        while curr.next:
            a, b = prev.val, curr.val
            c = curr.next.val
            peak = a < b > c
            valley = a > b < c
            if peak or valley:
                if first == -1:
                    first = i
                else:
                    gap = i - last
                    best = min(best, gap)
                last = i

            prev, curr = curr, curr.next
            i += 1

        if first == last:
            return [-1, -1]

        span = last - first
        return [best, span]`.split("\n");

function parse(input) {
  const raw = Array.isArray(input)
    ? input
    : String(input ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
  const values = raw.map(Number);
  if (values.length < 2 || !values.every(Number.isSafeInteger))
    throw new Error("Cần ít nhất hai số nguyên / Enter at least two integers · 5,3,1,2,5,1,2");
  return values;
}

const captions = {
  3: bi("Đặt prev và curr", "Place prev and curr"),
  4: bi("Bắt đầu ở vị trí 1", "Start at index 1"),
  5: bi("Chưa có đỉnh hoặc đáy", "No peaks or valleys yet"),
  6: bi("Chưa có khoảng cách", "No distance yet"),
  8: bi("Còn nút bên phải?", "Is there a right neighbor?"),
  9: bi("Đọc nút trái và nút giữa", "Read the left and middle values"),
  10: bi("Đọc nút bên phải", "Read the right value"),
  11: bi("Nút giữa cao hơn cả hai bên?", "Higher than both neighbors?"),
  12: bi("Nút giữa thấp hơn cả hai bên?", "Lower than both neighbors?"),
  13: bi("Có phải đỉnh hoặc đáy?", "Peak or valley?"),
  14: bi("Đây là điểm đầu tiên?", "Is this the first critical point?"),
  15: bi("Lưu vị trí đầu tiên", "Save the first index"),
  17: bi("Đo khoảng cách tới điểm trước", "Measure the gap to the previous point"),
  18: bi("Giữ khoảng cách nhỏ nhất", "Keep the shortest gap"),
  19: bi("Lưu vị trí vừa tìm được", "Save the latest index"),
  21: bi("Dịch hai con trỏ sang phải", "Advance both pointers"),
  22: bi("Tăng chỉ số", "Advance the index"),
  24: bi("Có ít hơn hai điểm?", "Fewer than two critical points?"),
  25: bi("Không đủ hai điểm", "No pair found"),
  27: bi("Đo từ điểm đầu đến điểm cuối", "Measure from first to last"),
  28: bi("Trả về hai khoảng cách", "Return both distances"),
};

function builder(input) {
  const values = parse(input);
  const trace = runTrace({
    engine: "native",
    code: code.join("\n"),
    method: "nodesBetweenCriticalPoints",
    args: [values],
    linkedArgs: [0],
    failOnTruncate: true,
  });
  // Node IDs, unlike values, distinguish repeated peaks and valleys.
  const indexOf = (node) => Number(node.id.split(":")[1]);
  let points = [],
    closest = null;
  const steps = trace.events.map(({ line, branch, locals }, index) => {
    const { self, ...state } = locals;
    const { curr, i, peak, first, last, best, span } = state;
    const current = indexOf(curr);
    if (line === 13 && branch) {
      points = [
        ...points,
        { index: i, value: curr.val, order: points.length + 1, type: peak ? "peak" : "valley" },
      ];
    }
    if (line === 18 && (closest === null || best < closest[1] - closest[0])) closest = [last, i];
    const final = index === trace.events.length - 1;
    const label = captions[line];
    return {
      title: bi(`Dòng ${line} · ${label.vi}`, `Line ${line} · ${label.en}`),
      note: bi("", ""),
      codeLines: [line],
      final,
      source: { line, text: code[line - 1], scope: "nodesBetweenCriticalPoints" },
      arr: values,
      highlight: final ? [] : [current],
      mark: points.map((p) => p.index),
      locals: state,
      vars: Object.entries(state).map(([name, value]) => ({
        name,
        value: value?.id ? `#${indexOf(value)} · ${value.val}` : value,
      })),
      criticalPoints2058View: {
        values,
        line,
        branch,
        current,
        points,
        closest,
        firstCritical: first,
        prevCritical: last,
        minDistance: Number.isFinite(best) ? best : null,
        maxDistance: span ?? null,
        answer: final ? trace.answer : null,
      },
    };
  });
  return { original: values, answer: trace.answer, steps };
}

module.exports = {
  id: 2058,
  difficulty: "medium",
  slug: "find-the-minimum-and-maximum-number-of-nodes-between-critical-points",
  category: { key: "linked-list", ...bi("Danh sách liên kết", "Linked List") },
  title: bi(title, title),
  titleVi: bi("Khoảng cách giữa các đỉnh và đáy", "Distances between peaks and valleys"),
  statement: bi(
    "Một nút là đỉnh hoặc đáy khi cao hơn hoặc thấp hơn hẳn cả hai nút bên cạnh. Tìm khoảng cách nhỏ nhất và lớn nhất giữa các điểm này. Nếu có dưới hai điểm, trả về [-1, -1].",
    "A peak or valley is strictly higher or lower than both neighbors. Find the shortest and longest distances between these points. Return [-1, -1] if fewer than two exist.",
  ),
  defaultInput: [5, 3, 1, 2, 5, 1, 2],
  inputKind: "integer",
  inputLabel: bi("Giá trị các nút", "Node values"),
  extraParams: [],
  approach: [
    bi(
      "Trượt qua ba nút liền nhau. Chỉ xét nút giữa.",
      "Slide across three nodes. Check only the middle one.",
    ),
    bi(
      "Khoảng ngắn nhất nằm giữa hai điểm liên tiếp.",
      "The closest pair must be consecutive critical points.",
    ),
    bi("Khoảng dài nhất nối điểm đầu với điểm cuối.", "The longest distance runs from first to last."),
  ],
  complexity: {
    time: "O(n)",
    space: "O(1)",
    note: bi("Một lượt duyệt, xét n − 2 nút giữa.", "One pass checks n − 2 interior nodes."),
  },
  debugMode: "line-by-line",
  sourceLanguage: "python",
  code,
  liveArgs: (input) => [{ __viz_type: "linked_list", values: parse(input) }],
  builder,
};
