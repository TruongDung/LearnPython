"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const code = `class Solution:
    def maxScore(self, events, transitionCost, decay):
        dp = [[points] for points in events[0]]

        for i in range(1, len(events)):
            nxt = [[], [], []]
            for cur in range(3):
                gain = events[i][cur]

                switch = float("-inf")
                for prev in range(3):
                    if prev == cur:
                        continue
                    fee = transitionCost[prev][cur]
                    score = max(dp[prev]) + gain - fee
                    switch = max(switch, score)
                nxt[cur].append(switch)

                for k, old in enumerate(dp[cur], 1):
                    fee = decay[cur] * k
                    score = old + gain - fee
                    nxt[cur].append(score)

            dp = nxt

        return max(max(row) for row in dp)`.split("\n");

const titles = {
  3: bi("Lượt đầu miễn phí", "Free first choice"),
  5: bi("Sang lượt tiếp theo", "Advance one turn"),
  6: bi("Tạo bảng điểm mới", "Start the next table"),
  7: bi("Chọn trạng thái đích", "Choose a destination"),
  8: bi("Điểm nhận ở lượt này", "Points earned this turn"),
  10: bi("Tìm cách đổi tốt nhất", "Find the best switch"),
  11: bi("Thử trạng thái trước", "Try a previous state"),
  12: bi("Trùng trạng thái?", "Same state?"),
  13: bi("Tính trường hợp ở lại sau", "Handle staying separately"),
  14: bi("Phí đổi theo hướng đi", "Directional switching cost"),
  15: bi("Điểm nếu đổi", "Score after switching"),
  16: bi("Giữ cách đổi tốt hơn", "Keep the better switch"),
  17: bi("Đổi trạng thái, bắt đầu chuỗi mới", "Switch and start a new run"),
  19: bi("Đã ở liên tiếp k lượt", "Previous streak of k turns"),
  20: bi("Phí ở lại tăng theo k", "Staying costs more as k grows"),
  21: bi("Điểm nếu ở lại", "Score after staying"),
  22: bi("Lưu chuỗi dài k + 1", "Save the run of length k + 1"),
  24: bi("Lưu điểm cho lượt này", "Save this turn's scores"),
  26: bi("Đường đi có điểm cao nhất", "Highest-scoring path"),
};
const { parseSwitching, sample } = require("./switching-input");
const liveArgs = (input) => parseSwitching(input, 4146, 1000);

const states = [0, 1, 2];
const argmax = (list) => list.indexOf(Math.max(...list));

// dp[s][k-1] ends in k consecutive visits to s. Recover one witness for
// each turn using only the best streak and the parent for a fresh switch.
function routes([points, cost, decay], events) {
  const layers = events.filter((e) => e.line === 3 || e.line === 24);
  const best = [];
  let dp;
  for (let i = 0; i < points.length; i++) {
    const parents = states.map((s) =>
      i === 0 ? null : argmax(states.map((p) => (p === s ? -Infinity : best[i - 1][p].score - cost[p][s]))),
    );
    if (layers[i]) dp = layers[i].locals.dp;
    else {
      // A capped Python trace omits later tables. Rebuild only that suffix
      // for the final drawing, leaving the returned Python answer untouched.
      dp = states.map((s) => {
        const p = parents[s],
          gain = points[i][s];
        return [
          best[i - 1][p].score + gain - cost[p][s],
          ...dp[s].map((old, k) => old + gain - decay[s] * (k + 1)),
        ];
      });
    }
    best.push(
      dp.map((row, s) => {
        const index = argmax(row);
        return { score: row[index], length: index + 1, parent: parents[s] };
      }),
    );
  }
  function path(i, s, length = best[i][s].length) {
    const result = Array(i + 1);
    while (i >= 0) {
      const start = i - length + 1;
      result.fill(s, start, i + 1);
      s = best[start][s].parent;
      i = start - 1;
      if (i >= 0) length = best[i][s].length;
    }
    return result;
  }
  const winner = argmax(best.at(-1).map((entry) => entry.score));
  return { best, path, optimal: path(points.length - 1, winner) };
}

function builder(input) {
  const args = liveArgs(input);
  const [points, cost, decay] = args;
  const { events, answer, trace } = runTrace({
    code: code.join("\n"),
    method: "maxScore",
    args,
    engine: "native",
    maxEvents: 1200,
    captureFrames: false,
    summarizeLocals: { events: 0 },
  });
  const { best, path, optimal } = routes(args, events);
  const steps = events.map(({ line, locals: l, returning: final, branch }) => {
    const turn = final ? points.length - 1 : (l.i ?? 0);
    const current = line >= 7 && line <= 22 && (line !== 7 || branch) ? l.cur : null;
    const switching = line >= 11 && line <= 16 && (line !== 11 || branch) && l.prev !== current;
    const staying = line >= 19 && line <= 22 && (line !== 19 || branch);
    const prev = switching ? l.prev : staying ? current : null;
    const feeKnown = (switching && line >= 14) || (staying && line >= 20);
    const scored = (switching && line >= 15) || (staying && line >= 21);
    const from = prev == null ? null : staying ? l.k : best[turn - 1][prev].length;
    let route = [];
    const layerScores = line === 24 ? best[turn].map((entry) => entry.score) : null;
    if (final) route = optimal;
    else if (layerScores) route = path(turn, argmax(layerScores));
    else if (prev != null) route = [...path(turn - 1, prev, from), current];
    else if (line === 17) route = path(turn, current, 1);
    const columns = [];
    let sum = 0,
      run = 0;
    const offset = Math.max(0, Math.min(turn - 3, points.length - 5));
    for (let i = 0; i < Math.min(offset + 5, points.length); i++) {
      const s = route[i] ?? null;
      let fee = null;
      if (s != null) {
        const p = route[i - 1];
        fee = i === 0 ? 0 : s === p ? decay[s] * run : cost[p][s];
        run = p === s ? run + 1 : 1;
        sum += points[i][s] - fee;
      }
      if (i >= offset) {
        const pending = i === turn && prev != null;
        columns.push({
          i,
          points: points[i],
          s,
          fee: pending && !feeKnown ? null : fee,
          total: s == null || (pending && !scored) ? null : sum,
        });
      }
    }
    const vars = Object.entries(l).map(([name, value]) => ({ name, value, rawValue: value }));
    const onPath =
      current === optimal[turn] && prev === optimal[turn - 1] && route.every((s, i) => s === optimal[i]);
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      vars,
      final,
      note: bi("", ""),
      title: line === 5 && !branch ? bi("Đã xét hết các lượt", "All turns processed") : titles[line],
      walkView: {
        id: 4146,
        line,
        n: points.length,
        turn,
        current,
        prev,
        columns,
        final,
        layerScores,
        rules: line === 3 ? { cost, decay } : null,
        same: line >= 11 && line <= 13 && l.prev === current && (line !== 11 || branch),
        staying,
        decay: current == null ? null : decay[current],
        k: staying ? l.k : null,
        prior: prev == null ? null : staying ? l.old : best[turn - 1][prev].score,
        fee: feeKnown ? l.fee : null,
        score: scored ? l.score : null,
        switchBest: line >= 10 && line <= 17 ? l.switch : null,
        answer: final ? answer : null,
        skipped: final && trace.truncated,
        milestone:
          line === 24 ||
          ((line === 15 || line === 21) && current === optimal[turn] && (switching || l.k === 1 || onPath)),
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Maximum Score With Switching and Decay Penalties I";
module.exports = {
  4146: {
    id: 4146,
    slug: "maximum-score-with-switching-and-decay-penalties-i",
    difficulty: "medium",
    title: bi(title, title),
    titleVi: bi("Điểm tối đa khi đổi hoặc giữ trạng thái I", title),
    category: { key: "dp", vi: "Quy hoạch động", en: "Dynamic Programming" },
    tags: [
      { key: "array", vi: "Mảng", en: "Array" },
      { key: "matrix", vi: "Ma trận", en: "Matrix" },
    ],
    inputKind: "string",
    defaultInput: JSON.stringify(sample),
    extraParams: [],
    inputLabel: bi("[Điểm từng lượt, phí đổi, mức phạt ở lại]", "[events, transitionCost, decay]"),
    statement: bi(
      "Chọn một trong ba trạng thái mỗi lượt. Lượt đầu miễn phí. Sau đó trả phí đổi hoặc phí ở lại tăng dần. Tìm tổng điểm cao nhất.",
      "Choose one state per turn. The first choice is free. Then pay either a switching cost or a growing stay penalty. Maximize the total.",
    ),
    approach: [
      bi(
        "Cùng trạng thái nhưng thời gian ở lại khác nhau sẽ có mức phạt khác nhau.",
        "Even in the same state, different streak lengths lead to different penalties.",
      ),
      bi(
        "dp[s][k − 1] lưu điểm cao nhất khi kết thúc ở s liên tiếp k lượt.",
        "dp[s][k − 1] stores the best score after k consecutive turns in state s.",
      ),
      bi(
        "Đổi từ p sang s tốn phí theo chiều p → s và đặt lại k = 1. Ở lại tốn decay[s] × k rồi tăng k thêm 1.",
        "Switching from p to s pays the directed cost and resets k to 1. Staying costs decay[s] × k and increases k by one.",
      ),
    ],
    complexity: {
      time: "O(n²)",
      space: "O(n)",
      note: bi(
        "Chỉ giữ hai lượt DP. Sau 1.200 bước, hình chuyển tới kết quả cuối.",
        "Keep two DP layers. After 1,200 steps the replay jumps to the final score.",
      ),
    },
    code,
    debugMode: "line-by-line",
    builder,
    liveArgs,
  },
};
