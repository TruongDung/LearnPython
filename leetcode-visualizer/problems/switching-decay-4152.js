"use strict";

const { runTrace } = require("./wasm-picture-trace");
const { parseSwitching, sample } = require("./switching-input");
const bi = (vi, en) => ({ vi, en });
const liveArgs = (input) => parseSwitching(input, 4152, 100000);

const code = `from collections import deque

class Solution:
    def maxScore(self, events, transitionCost, decay):
        dp = events[0][:]
        prefix = dp[:]
        hull = [deque([(0, 0)]) for _ in range(3)]

        for i in range(1, len(events)):
            nxt = [0] * 3
            for s in range(3):
                d = decay[s]
                q = hull[s]
                a, b = (s + 1) % 3, (s + 2) % 3
                via_a = dp[a] - transitionCost[a][s]
                via_b = dp[b] - transitionCost[b][s]
                entry = max(via_a, via_b)

                offset = d * i * (i - 1) // 2
                intercept = entry - prefix[s] - offset
                while len(q) >= 2:
                    j, u = q[-2]
                    k, v = q[-1]
                    left = (u - v) * (i - k)
                    right = (v - intercept) * (k - j)
                    if left < right:
                        break
                    q.pop()
                q.append((i, intercept))

                x = d * i
                while len(q) >= 2:
                    j, u = q[0]
                    k, v = q[1]
                    if j * x + u > k * x + v:
                        break
                    q.popleft()

                start, value = q[0]
                prefix[s] += events[i][s]
                base = prefix[s] - d * i * (i + 1) // 2
                nxt[s] = base + start * x + value

            dp = nxt

        return max(dp)`.split("\n");

const titles = {
  5: bi("Lượt đầu miễn phí", "Free first choice"),
  6: bi("Tổng điểm từng hàng", "Start each row's running sum"),
  7: bi("Ba hàng đợi, cùng bắt đầu từ lượt 0", "Start three queues at turn 0"),
  9: bi("Sang lượt tiếp theo", "Advance one turn"),
  10: bi("Tạo bảng điểm mới", "Start a new score table"),
  11: bi("Chọn hàng đích", "Choose a destination row"),
  12: bi("Mức phạt khi ở lại", "Stay penalty rate"),
  13: bi("Các lượt có thể bắt đầu chuỗi", "Candidate starting turns"),
  14: bi("Hai hàng có thể chuyển đến đây", "Two possible source rows"),
  15: bi("Đổi từ hàng a", "Switch from row a"),
  16: bi("Đổi từ hàng b", "Switch from row b"),
  17: bi("Chọn cách đổi tốt hơn", "Keep the better switch"),
  19: bi("Tách phần phạt theo lượt bắt đầu", "Isolate the start-dependent penalty"),
  20: bi("Tính hệ số tự do của đường mới", "Compute the new intercept"),
  21: bi("Còn hai đường ở cuối hàng đợi?", "Two lines left at the back?"),
  22: bi("Đường áp chót", "Second-to-last line"),
  23: bi("Đường cuối", "Last line"),
  24: bi("Tính vế trái để so hai giao điểm", "Left side of the intersection comparison"),
  25: bi("Tính vế phải", "Right side of the comparison"),
  26: bi("Đường giữa còn cơ hội thắng?", "Can the middle line still win?"),
  27: bi("Giữ đường giữa", "Keep the middle line"),
  28: bi("Bỏ đường không thể thắng", "Discard a redundant line"),
  29: bi("Thêm lựa chọn đổi ngay lượt này", "Add the option to switch now"),
  31: bi("Tính x cho lượt này", "Find this turn's x"),
  32: bi("Còn hai đường để so?", "Two lines left to compare?"),
  33: bi("Đọc đường đầu", "Read the front line"),
  34: bi("Đọc đường kế tiếp", "Read the next line"),
  35: bi("Đường đầu cho nhiều điểm hơn?", "Does the front line score higher?"),
  36: bi("Giữ đường đầu", "Keep the front line"),
  37: bi("Bỏ đường đã bị vượt qua", "Remove the overtaken line"),
  39: bi("Chọn lượt bắt đầu tốt nhất", "Choose the best starting turn"),
  40: bi("Cộng điểm của ô hiện tại", "Add this cell's points"),
  41: bi("Phần điểm chung của các lựa chọn", "Score shared by all candidates"),
  42: bi("Lưu điểm tốt nhất ở hàng này", "Save the best score for this row"),
  44: bi("So điểm của ba hàng", "Compare the three rows"),
  46: bi("Điểm cao nhất", "Highest score"),
};

// Reconstruct the visible path from the actual winning starts in Python.
// A run starting at j follows the cheaper net switch at turn j.
function builder(input) {
  const args = liveArgs(input);
  const [points, cost, decay] = args;
  const { events, answer, trace } = runTrace({
    code: code.join("\n"),
    method: "maxScore",
    args,
    engine: "native",
    captureFrames: false,
    maxEvents: 1200,
    summarizeLocals: { events: 0, hull: 0 },
    exactIntegers: true,
  });
  const paths = [points[0].map((_, s) => [s])];
  const via = (l) => (l.via_a >= l.via_b ? l.a : l.b);
  const source = [];
  function route(i, s, j) {
    const prior = j ? paths[j - 1][source[j][s]] : [];
    return prior.concat(Array(i - j + 1).fill(s));
  }
  for (const { line, locals: l } of events) {
    if (line === 17) (source[l.i] ??= [])[l.s] = via(l);
    if (line === 42) (paths[l.i] ??= [])[l.s] = route(l.i, l.s, l.start);
  }
  const winner = (scores) => scores.indexOf(Math.max(...scores));
  const last = events.at(-1).locals.dp;
  const optimal = trace.truncated ? null : paths.at(-1)[winner(last)];
  let candidates = [];
  const steps = events.map(({ line, locals: l, returning: final, branch }) => {
    const turn = final ? points.length - 1 : (l.i ?? 0);
    const current = line >= 11 && line <= 42 && (line !== 11 || branch) ? l.s : null;
    const layerScores = final || line === 44 || turn === 0 ? l.dp : null;
    let path = [],
      start = null,
      choices = [];
    if (final) path = optimal ?? [];
    else if (line === 44 || line === 7) path = paths[turn][winner(l.dp)];
    else if (line === 15 || line === 16) {
      const from = line === 15 ? l.a : l.b;
      path = [...paths[turn - 1][from], current];
      start = turn;
    } else if (line >= 17 && line <= 42) {
      // Compare every retained start in points rather than raw line heights.
      if (line === 17) {
        const base = l.prefix[current] + points[turn][current] - (l.d * turn * (turn + 1)) / 2;
        candidates = l.q.map(([j, v]) => ({ j, score: base + j * l.d * turn + v }));
        candidates.push({ j: turn, score: l.entry + points[turn][current] });
      }
      const removed = line === 28 ? l.k : line === 37 ? l.j : null;
      const query = line >= 32 && line <= 37;
      if (removed != null) start = removed;
      else if (line >= 39) start = l.start;
      else if (line === 29) start = candidates.slice(0, -1).reduce((a, b) => (a.score > b.score ? a : b)).j;
      else if (query) start = l.q[0][0];
      else if (line >= 22 && line <= 27) start = l.q.at(-1)[0];
      else start = turn;
      path = route(turn, current, start);
      choices = candidates.map(({ j, score }) => ({
        j,
        score,
        active: j === start,
        discarded: !(j === turn && line < 29) && !l.q.some(([idx]) => idx === j),
      }));
    }
    const columns = [];
    const offset = Math.max(0, Math.min(turn - 3, points.length - 5));
    let total = 0,
      run = 0;
    for (let i = 0; i < Math.min(offset + 5, points.length); i++) {
      const s = path[i] ?? null;
      let fee = null;
      if (s != null) {
        const p = path[i - 1];
        fee = i === 0 ? 0 : p === s ? decay[s] * run : cost[p][s];
        total += points[i][s] - fee;
        run = p === s ? run + 1 : 1;
      }
      if (i >= offset) columns.push({ i, s, fee, total: s == null ? null : total, points: points[i] });
    }
    const prev = current == null ? null : (path[turn - 1] ?? null);
    const lines =
      line >= 22 && line <= 28
        ? [
            ...(line === 28
              ? [
                  [l.j, l.u],
                  [l.k, l.v],
                ]
              : l.q.slice(-2)),
            [turn, l.intercept],
          ]
        : null;
    const vars = Object.entries(l).map(([name, value]) => ({ name, value, rawValue: value }));
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      vars,
      final,
      note: bi("", ""),
      title: line === 9 && !branch ? bi("Đã xét hết các lượt", "All turns processed") : titles[line],
      walkView: {
        id: 4152,
        line,
        n: points.length,
        turn,
        current,
        prev,
        final,
        columns,
        layerScores,
        rules: turn === 0 ? { cost, decay } : null,
        choices,
        start,
        lines,
        rate: current == null ? null : decay[current],
        queue: line >= 13 && line <= 42 ? l.q.map(([j]) => j) : [],
        x: line >= 31 && line <= 42 ? l.x : null,
        intercept: line >= 20 && line <= 29 ? l.intercept : null,
        base: line === 41 || line === 42 ? l.base : null,
        value: line === 41 || line === 42 ? l.value : null,
        answer: final ? answer : null,
        skipped: final && trace.truncated,
        milestone:
          line === 7 || line === 44 || ([17, 29, 42].includes(line) && current === (optimal?.[turn] ?? 0)),
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Maximum Score With Switching and Decay Penalties II";
module.exports = {
  4152: {
    id: 4152,
    slug: "maximum-score-with-switching-and-decay-penalties-ii",
    difficulty: "hard",
    premium: true,
    title: bi(title, title),
    titleVi: bi("Điểm tối đa khi đổi hoặc giữ trạng thái II", title),
    category: { key: "dp", vi: "Quy hoạch động", en: "Dynamic Programming" },
    tags: [
      { key: "array", vi: "Mảng", en: "Array" },
      { key: "matrix", vi: "Ma trận", en: "Matrix" },
      { key: "convex-hull-trick", vi: "Convex Hull Trick", en: "Convex Hull Trick" },
    ],
    inputKind: "string",
    defaultInput: JSON.stringify(sample),
    extraParams: [],
    inputLabel: bi("[Điểm từng lượt, phí đổi, mức phạt ở lại]", "[events, transitionCost, decay]"),
    statement: bi(
      "Mỗi cột chọn một ô. Lượt đầu miễn phí. Đổi hàng trả phí theo hướng đi. Ở lại sau k lượt liên tiếp tốn k × decay. Tìm tổng điểm lớn nhất.",
      "Pick one cell per column. Start for free. Switching rows costs the directed fee. Staying after k turns in a row costs k × decay. Maximize the score.",
    ),
    approach: [
      bi(
        "Nếu giữ hàng s trong 4 lượt, bạn trả 0, d, 2d, 3d tiền ở lại, với d = decay[s]. Khi đổi hàng, chuỗi bắt đầu lại.",
        "Four consecutive turns in row s cost 0, d, 2d, 3d in stay fees, with d = decay[s]. Switching restarts the streak.",
      ),
      bi(
        "Chuỗi từ j đến i chịu phí d × (i − j) × (i − j + 1) / 2. Dùng tổng tiền tố để lấy điểm của cả chuỗi.",
        "The stay cost from j through i is d × (i − j) × (i − j + 1) / 2. Prefix sums give the points earned over that run.",
      ),
      bi(
        "Tách điểm thành base + j × x + intercept, với x = d × i. Mỗi j tạo một đường thẳng. Hệ số góc tăng và x không giảm nên có thể bỏ các đường thua ở hai đầu hàng đợi.",
        "Write the score as base + j × x + intercept, where x = d × i. Each start j gives a line. Increasing slopes and nondecreasing x let a deque discard losing lines at either end.",
      ),
    ],
    complexity: {
      time: "O(n)",
      space: "O(n)",
      note: bi(
        "Ba hàng, mỗi đường vào và ra hàng đợi tối đa một lần. Sau 1.200 bước, hình chuyển tới bảng điểm cuối.",
        "Three rows. Each line enters and leaves its deque at most once. After 1,200 steps the replay jumps to the final scores.",
      ),
    },
    code,
    debugMode: "line-by-line",
    builder,
    liveArgs,
  },
};
