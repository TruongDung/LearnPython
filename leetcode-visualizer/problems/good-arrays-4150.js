"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const code = `class Solution:
    def countGoodArrays(self, nums):
        mod = 10**9 + 7
        size = max(nums) + 2
        dp = [0] * size
        high = nums[0]

        for v in range(1, high + 1):
            dp[v] = 1

        for i in range(1, len(nums)):
            high = min(nums[i], high + 1)
            nxt = [0] * size

            for v in range(1, high + 1):
                ways = dp[v - 1] + dp[v] + dp[v + 1]
                nxt[v] = ways % mod

            dp = nxt

        return sum(dp) % mod`.split("\n");

const titles = {
  3: bi("Giới hạn kết quả bằng modulo", "Set the modulus"),
  4: bi("Chừa một ô đệm ở mỗi đầu", "Pad both ends with zero"),
  5: bi("Khởi tạo bảng đếm", "Initialize the counts"),
  6: bi("Giới hạn của cột đầu", "First column limit"),
  8: bi("Chọn giá trị đầu tiên", "Choose a starting value"),
  9: bi("Mỗi giá trị đầu có một cách", "One way per starting value"),
  11: bi("Sang cột tiếp theo", "Advance one column"),
  12: bi("Chỉ tăng được tối đa 1", "Increase by at most one"),
  13: bi("Tạo cột đếm mới", "Start the next column"),
  15: bi("Chọn giá trị cuối v", "Choose the ending value v"),
  16: bi("Cộng số cách từ ba ô lân cận", "Sum the counts from three neighbours"),
  17: bi("Lưu số cách kết thúc tại v", "Save the count ending at v"),
  19: bi("Dùng cột mới cho lượt sau", "Use the new column next"),
  21: bi("Cộng các ô của cột cuối", "Sum the last column"),
};
function liveArgs(nums) {
  if (
    !Array.isArray(nums) ||
    !nums.length ||
    nums.length > 100000 ||
    !nums.every((x) => Number.isInteger(x) && x >= 1 && x <= 100)
  )
    throw new RangeError("#4150 · 1 ≤ n ≤ 100000 · 1 ≤ nums[i] ≤ 100");
  return [nums];
}

// Reconstruct a few concrete prefixes backwards. Every predecessor within
// the reachable bound has a path, so even a large limit needs no full search.
function examples(caps, end, value) {
  if (end > 5) return [];
  const paths = [],
    path = [];
  function visit(i, next) {
    if (i < 0) {
      paths.push(path.slice());
      return;
    }
    const low = next == null ? 1 : Math.max(1, next - 1);
    const high = next == null ? caps[i] : Math.min(caps[i], next + 1);
    for (let v = low; v <= high && paths.length < 10; v++) {
      path[i] = v;
      visit(i - 1, v);
    }
  }
  if (value == null) visit(end, null);
  else {
    path[end] = value;
    visit(end - 1, value);
  }
  return paths;
}

function builder(input) {
  const [nums] = liveArgs(input);
  const n = nums.length;
  const { events, answer, trace } = runTrace({
    code: code.join("\n"),
    engine: "native",
    method: "countGoodArrays",
    args: [nums],
    maxEvents: 1200,
    captureFrames: false,
    summarizeLocals: n > 10 ? { nums: 0 } : {},
  });
  const caps = [nums[0]];
  for (let i = 1; i < n; i++) caps.push(Math.min(nums[i], caps[i - 1] + 1));
  const counts = new Map();
  const steps = events.map(({ line, locals: l, branch, returning: final }) => {
    const i = final ? n - 1 : (l.i ?? 0);
    const writing = line === 9 || line === 17;
    const selecting = (line === 8 || line === 15) && branch;
    const value = selecting || writing || line === 16 ? l.v : null;
    if (writing) {
      if (!counts.has(i)) counts.set(i, []);
      counts.get(i)[value] = line === 9 ? l.dp[value] : l.nxt[value];
    }
    if (final) counts.set(i, l.dp);
    const offset = Math.max(0, Math.min(i - 2, n - 4));
    const end = Math.min(offset + 4, n);
    const peak = Math.max(...caps.slice(offset, end));
    const base = Math.max(1, Math.min((value ?? 1) - 1, peak - 3));
    const top = Math.min(peak, base + 3);
    const columns = [];
    for (let j = offset; j < end; j++) {
      const nodes = [];
      for (let v = base; v <= Math.min(top, caps[j]); v++) {
        nodes.push({ v, ways: counts.get(j)?.[v] ?? null });
      }
      columns.push({ j, limit: nums[j], cap: caps[j], nodes });
    }
    const vars = Object.entries(l).map(([name, value]) => ({ name, value, rawValue: value }));
    const paths = final || writing ? examples(caps, i, value) : [];
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      vars,
      final,
      note: bi("", ""),
      title: line === 11 && !branch ? bi("Đã đi hết các cột", "All columns complete") : titles[line],
      walkView: {
        id: 4150,
        line,
        i,
        n,
        value,
        columns,
        base,
        top,
        peak,
        final,
        paths,
        priorCap: caps[i - 1] ?? null,
        terms: value != null && i > 0 ? l.dp.slice(value - 1, value + 2) : null,
        ways: writing ? (i ? l.nxt[value] : 1) : line === 16 ? l.ways : null,
        last: final ? l.dp.slice(1, caps[i] + 1) : null,
        answer: final ? answer : null,
        milestone: writing || (line === 12 && nums[i] > caps[i]),
        skipped: final && trace.truncated,
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Count Good Arrays";
module.exports = {
  4150: {
    id: 4150,
    slug: "count-good-arrays",
    difficulty: "medium",
    title: bi(title, title),
    titleVi: bi("Đếm mảng hợp lệ", title),
    category: { key: "dp", vi: "Quy hoạch động", en: "Dynamic Programming" },
    tags: [{ key: "array", vi: "Mảng", en: "Array" }],
    inputKind: "positive",
    defaultInput: [1, 100, 3],
    inputLabel: bi("nums · giới hạn từ 1 đến 100", "nums · limits from 1 to 100"),
    extraParams: [],
    statement: bi(
      "Mỗi vị trí i được chọn một số từ 1 đến nums[i]. Đếm các mảng có hai số cạnh nhau chênh lệch tối đa 1. Lấy dư theo 10⁹ + 7.",
      "Choose a value from 1 to nums[i] in each column. Count arrays whose neighbours differ by at most one, modulo 10⁹ + 7.",
    ),
    approach: [
      bi(
        "Mỗi đường đi từ trái sang phải tạo một mảng. Một bước chỉ được giữ nguyên, tăng 1 hoặc giảm 1.",
        "Each left-to-right path forms an array. Each step can stay level, go up one or go down one.",
      ),
      bi(
        "dp[v] đếm các cách kết thúc bằng v. Chỉ ba giá trị v − 1, v, v + 1 ở cột trước có thể nối tới v.",
        "dp[v] counts prefixes ending in v. Only v − 1, v and v + 1 in the preceding column can lead to v.",
      ),
      bi(
        "Cộng ba ô đó vào nxt[v]. Đổi cột sau mỗi lượt, rồi cộng mọi số cách ở cột cuối.",
        "Sum those three counts into nxt[v]. Roll the columns forward, then sum all counts in the last column.",
      ),
    ],
    complexity: {
      time: "O(n × M)",
      space: "O(M)",
      note: bi(
        "M = max(nums) ≤ 100. Chỉ giữ hai cột. Sau 1.200 bước, hình chuyển tới kết quả cuối.",
        "M = max(nums) ≤ 100. Keep just two columns. After 1,200 steps the replay jumps to the final answer.",
      ),
    },
    code,
    debugMode: "line-by-line",
    liveArgs,
    builder,
  },
};
