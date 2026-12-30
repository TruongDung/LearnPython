// Number-state BFS lessons in the Graph catalog.
const { runTrace } = require("./wasm-picture-trace");
const label = (vi, en) => ({ vi, en });
const MAX_TRACE_STEPS = 450;
const code = `from collections import deque

class Solution:
    def minimumOperations(self, nums, start, goal):
        if start == goal:
            return 0
        q = deque([(start, 0)])
        prev = {start: None}
        while q:
            x, d = q.popleft()
            for n in nums:
                for y in (x + n, x - n, x ^ n):
                    if y == goal:
                        return d + 1
                    if 0 <= y <= 1000 and y not in prev:
                        prev[y] = (x, n)
                        q.append((y, d + 1))
        return -1`.split("\n");

function liveArgs(input, params = {}) {
  const nums = Array.isArray(input) ? input : [];
  const start = Number(params.start ?? 2);
  const goal = Number(params.goal ?? 12);
  if (
    !nums.length ||
    nums.length > 1000 ||
    nums.some((num) => !Number.isInteger(num) || Math.abs(num) > 1e9) ||
    new Set(nums).size !== nums.length ||
    !Number.isInteger(start) ||
    start < 0 ||
    start > 1000 ||
    !Number.isInteger(goal) ||
    Math.abs(goal) > 1e9
  ) {
    throw new Error(
      "nums must contain 1–1000 distinct integers in [-10^9, 10^9]; start must be in [0, 1000] and goal in [-10^9, 10^9]",
    );
  }
  return [nums, start, goal];
}

const operators = ["+", "−", "^"];
// Use Python's operation order when two expressions produce the same value.
function edge(x, num, value) {
  const op = x + num === value ? "+" : x - num === value ? "−" : "^";
  return { value, num, op };
}

function pathFrom(locals) {
  const { start, goal, x, n, prev } = locals;
  const root = { value: start, op: null, num: null };
  if (start === goal) return [root];
  const parents = new Map(prev.__pairs__);
  const path = [edge(x, n, goal)];
  let node = x;
  while (node !== start) {
    const [from, num] = parents.get(node);
    path.push(edge(from, num, node));
    node = from;
  }
  return [root, ...path.reverse()];
}

const labels = {
  5: label("Đã ở đích?", "Already at the goal?"),
  6: label("Không cần thao tác", "No moves needed"),
  7: label("Đưa điểm đầu vào hàng đợi", "Queue the start"),
  8: label("Đánh dấu điểm đầu", "Mark the start"),
  9: label("Còn số nào trong hàng đợi?", "Anything left in the queue?"),
  10: label("Lấy số đầu hàng đợi", "Pop the front value"),
  11: label("Chọn số tiếp theo", "Choose the next number"),
  12: label("Thử phép tính tiếp theo", "Try the next operation"),
  13: label("Kết quả là đích?", "Is this the goal?"),
  14: label("Đường đi ngắn nhất", "Shortest path"),
  15: label("Trong đoạn và chưa gặp?", "In range and unseen?"),
  16: label("Lưu số đi trước", "Save the predecessor"),
  17: label("Đưa vào hàng đợi", "Add to the queue"),
  18: label("Hết đường đến đích", "Goal unreachable"),
};

function buildSteps2059(input, params) {
  const [nums, start, goal] = liveArgs(input, params);
  const trace = runTrace({
    engine: "native",
    code: code.join("\n"),
    method: "minimumOperations",
    args: [nums, start, goal],
    maxEvents: MAX_TRACE_STEPS,
    summarizeLocals: nums.length > 16 ? { nums: 16 } : {},
  });
  const phases = {
    5: "guard",
    6: "found",
    7: "init",
    8: "init",
    9: "loop",
    10: "pop",
    11: "choose",
    12: "candidate",
    13: "goal-check",
    14: "found",
    15: "range-check",
    16: "mark",
    17: "enqueue",
    18: "done",
  };
  let moves = [];
  const steps = trace.events.map(({ line, branch, locals }, index) => {
    const { x, d, n, y, q, prev } = locals;
    const final = index === trace.events.length - 1;
    const omitted = final && trace.trace.truncated;
    let phase = phases[line],
      caption = labels[line];
    // Track the tuple iterator, not just y. For example 2 - 2 and 2 ^ 2 both give 0.
    if (line <= 11 || line === 18 || omitted) moves = [];
    if (line === 11 && !branch) {
      phase = "nums-end";
      caption = label("Đã thử hết nums", "All numbers tried");
    }
    if (line === 12) {
      if (branch) moves.push({ value: y, from: x, num: n, op: operators[moves.length], status: "checking" });
      else {
        phase = "moves-end";
        caption = label("Đã thử cả ba phép tính", "All three operations tried");
      }
    }
    if (omitted && line === 14) moves.push({ ...edge(x, n, y), from: x, status: "goal" });
    const candidate = moves.at(-1);
    if (line === 13) candidate.status = branch ? "goal" : "not-goal";
    if (line === 15) candidate.status = branch ? "new" : y < 0 || y > 1000 ? "outside" : "seen";
    if (line === 16) candidate.status = "discovered";
    if (line === 17) candidate.status = "queued";
    const queue = (q ?? []).slice(0, 8).map(([value, depth]) => ({ value, depth }));
    const entries = prev?.__pairs__;
    const parent = d > 0 ? entries.find(([key]) => key === x)[1] : null;
    const visible = Object.entries(locals).map(([name, value]) => {
      if (name === "q")
        value =
          "[" + queue.map((e) => `(${e.value}, ${e.depth})`).join(", ") + (q.length > 8 ? ", …" : "") + "]";
      if (name === "prev")
        value =
          "{" +
          (entries.length > 5 ? "…, " : "") +
          entries
            .slice(-5)
            .map(([key, p]) => `${key}: ${p ? `(${p.join(", ")})` : "None"}`)
            .join(", ") +
          "}";
      return { name, value };
    });
    return {
      title: label(`Dòng ${line} · ${caption.vi}`, `Line ${line} · ${caption.en}`),
      note: label("", ""),
      arr: [],
      highlight: [],
      mark: [],
      codeLines: [line],
      vars: visible,
      final,
      source: { line, text: code[line - 1], scope: "minimumOperations" },
      numberBfs2059View: {
        phase,
        start,
        goal,
        current: x ?? null,
        distance: d ?? null,
        incoming: parent ? { ...edge(...parent, x), from: parent[0] } : null,
        num: moves.length || phase === "choose" ? n : null,
        nums: nums.slice(0, 8),
        numCount: nums.length,
        candidate: candidate ? { ...candidate } : null,
        moves: moves.map((m) => ({ ...m })),
        queue,
        queueSize: q?.length ?? null,
        seenCount: entries?.length ?? null,
        path: final && trace.answer >= 0 ? pathFrom(locals) : [],
        answer: final ? trace.answer : null,
        omitted,
      },
    };
  });
  return { original: nums, start, goal, answer: trace.answer, steps };
}

module.exports = {
  2059: {
    id: 2059,
    difficulty: "medium",
    slug: "minimum-operations-to-convert-number",
    category: { key: "graph", vi: "Đồ thị", en: "Graph" },
    tags: [
      { key: "bfs", vi: "BFS", en: "BFS" },
      { key: "shortest-path", vi: "Đường đi ngắn nhất", en: "Shortest Path" },
    ],
    title: label("Minimum Operations to Convert Number", "Minimum Operations to Convert Number"),
    titleVi: label("Số thao tác ít nhất để đổi số", "Minimum operations to convert a number"),
    statement: label(
      "Từ start, dùng một số trong nums để cộng, trừ hoặc XOR. Chỉ được tiếp tục thao tác khi giá trị hiện tại nằm trong [0, 1000]. Trả số thao tác ít nhất để tới goal, kể cả khi goal nằm ngoài khoảng đó. Nếu không thể, trả -1.",
      "From start, add, subtract, or XOR any number in nums. You may expand only values in [0, 1000]. Return the fewest operations to reach goal, even if goal is out of range, or -1 if impossible.",
    ),
    defaultInput: [2, 4, 12],
    inputKind: "integer",
    inputLabel: label("nums (cách nhau bằng dấu phẩy)", "nums (comma-separated)"),
    extraParams: [
      { key: "start", label: label("start", "start"), default: 2 },
      { key: "goal", label: label("goal", "goal"), default: 12, allowNegative: true },
    ],
    approach: [
      label(
        "Mỗi giá trị 0..1000 là một trạng thái của đồ thị không trọng số.",
        "Each value from 0 to 1000 is a state in an unweighted graph.",
      ),
      label(
        "Duyệt lần lượt từng tầng. Lưu số đi trước vào prev để tránh lặp và vẽ lại đường đi.",
        "Explore one layer at a time. Store predecessors in prev to avoid repeats and reconstruct the path.",
      ),
      label(
        "Kiểm tra đích trước giới hạn [0, 1000] vì bước cuối có thể ra ngoài đoạn.",
        "Check the goal first because the last move may leave [0, 1000].",
      ),
    ],
    complexity: {
      time: "O(1001 · n)",
      space: "O(1001)",
      note: label(
        "Có tối đa 1001 trạng thái mở rộng được. Mỗi trạng thái thử 3 phép toán với mọi số trong nums.",
        "At most 1001 states can be expanded, each trying three operations for every number in nums.",
      ),
    },
    code,
    debugMode: "line-by-line",
    sourceLanguage: "python",
    liveArgs,
    builder: buildSteps2059,
  },
};
