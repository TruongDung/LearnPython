"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const code = `from collections import defaultdict, deque

class Solution:
    def findPermutationDifference(self, s, t):
        waiting = defaultdict(deque)

        for j, letter in enumerate(t):
            waiting[letter].append(j)

        total = 0
        for i, letter in enumerate(s):
            j = waiting[letter].popleft()
            distance = abs(i - j)
            total += distance

        return total`.split("\n");

const titles = {
  5: bi("Tạo hàng đợi cho từng chữ", "Set up one queue per letter"),
  7: bi("Đọc chữ tiếp theo trong t", "Read the next letter in t"),
  8: bi("Lưu vị trí vào cuối hàng", "Add this index to the back"),
  10: bi("Bắt đầu từ 0", "Start the sum at zero"),
  11: bi("Tìm chữ giống nhau trong t", "Look for the matching letter in t"),
  12: bi("Lấy vị trí đầu tiên còn trống", "Take the first unused position"),
  13: bi("Tính khoảng cách giữa hai vị trí", "Measure the gap between indices"),
  14: bi("Cộng khoảng cách", "Add the distance"),
  16: bi("Tổng khoảng cách nhỏ nhất", "Minimum total distance"),
};

const sampleT = "baab";
function liveArgs(s, { t = sampleT } = {}) {
  if (
    typeof s !== "string" ||
    typeof t !== "string" ||
    s.length !== t.length ||
    !s.length ||
    s.length > 500000 ||
    /[^a-z]/.test(s) ||
    /[^a-z]/.test(t)
  )
    throw new RangeError("#4154 · a–z · 1 ≤ |s| = |t| ≤ 500000");
  const counts = new Int32Array(26);
  for (let i = 0; i < s.length; i++) {
    counts[s.charCodeAt(i) - 97]++;
    counts[t.charCodeAt(i) - 97]--;
  }
  if (counts.some((count) => count !== 0))
    throw new RangeError("#4154 · t phải là hoán vị của s / t must be an anagram of s");
  return [s, t];
}

// Use a real repeated letter from the input. On some inputs the two costs tie.
function comparison(s, t) {
  const seen = new Set();
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (seen.has(ch)) continue;
    seen.add(ch);
    const second = s.indexOf(ch, i + 1);
    if (second < 0) continue;
    const a = t.indexOf(ch);
    return { ch, top: [i, second], bottom: [a, t.indexOf(ch, a + 1)] };
  }
  return null;
}

function builder(input, params) {
  const args = liveArgs(input, params);
  const [s, t] = args,
    n = s.length;
  const { events, answer, trace } = runTrace({
    code: code.join("\n"),
    method: "findPermutationDifference",
    args,
    engine: "native",
    captureFrames: false,
    maxEvents: 1200,
    summarizeLocals: n > 12 ? { s: 0, t: 0, waiting: 0 } : {},
  });
  const queues = new Map(),
    matches = new Map(),
    used = new Set();
  const width = Math.min(7, n);
  const steps = events.map(({ line, locals: l, branch, returning: final }) => {
    const complete = final || (line === 11 && !branch);
    const loading = line === 8 || (line === 7 && branch);
    const pairing = !complete && line >= 11;
    const ch = loading || pairing ? l.letter : null;
    const i = pairing ? l.i : null;
    const j = loading || (pairing && line >= 12) ? l.j : null;
    if (line === 8) {
      if (!queues.has(ch)) queues.set(ch, { indices: [], head: 0 });
      queues.get(ch).indices.push(j);
    }
    if (line === 12) {
      queues.get(ch).head++;
      matches.set(i, j);
      used.add(j);
    }
    if (final && trace.truncated) {
      // The last occurrences also pair in order from the right. Recover only
      // the final visible pairs without storing a second full matching.
      const last = new Map();
      for (let k = n - 1; k >= n - width; k--) {
        const target = t.lastIndexOf(s[k], last.get(s[k]) ?? n - 1);
        last.set(s[k], target - 1);
        matches.set(k, target);
      }
    }
    const target = pairing && j == null ? queues.get(ch).indices[queues.get(ch).head] : j;
    const offset = (k) => Math.min(n - width, Math.max(0, k - 3));
    const top = complete ? n - width : offset(i ?? target ?? 0);
    const bottom = complete ? n - width : offset(target ?? 0);
    const cells = Array.from({ length: width }, (_, k) => {
      const a = top + k,
        b = bottom + k;
      return {
        a,
        b,
        s: s[a],
        t: t[b],
        match: matches.get(a) ?? null,
        used: complete || used.has(b),
        saved: line >= 10 || (line === 7 && !branch) || b < j || (b === j && line === 8),
      };
    });
    const letters = [...queues.keys()];
    const first = Math.max(0, Math.min(letters.indexOf(ch) - 1, letters.length - 3));
    const rows = complete
      ? []
      : letters.slice(first, first + 3).map((letter) => {
          const { indices, head } = queues.get(letter);
          const count = indices.length - head;
          const begin = loading ? Math.max(head, indices.length - 5) : head;
          return { letter, items: indices.slice(begin, begin + 5), count };
        });
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      final,
      note: bi("", ""),
      vars: Object.entries(l).map(([name, value]) => ({ name, value, rawValue: value })),
      title: complete
        ? titles[16]
        : line === 7 && !branch
          ? bi("Đã lưu các vị trí", "All indices saved")
          : titles[line],
      walkView: {
        id: 4154,
        line,
        n,
        final,
        loading,
        pairing,
        complete,
        ch,
        i,
        j,
        cells,
        rows,
        example: line === 5 ? comparison(s, t) : null,
        distance: pairing && line >= 13 ? l.distance : null,
        total: l.total ?? 0,
        milestone: line === 8 || line === 12 || line === 14,
        skipped: final && trace.truncated,
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Permutation Difference Between Two Strings II";
module.exports = {
  4154: {
    id: 4154,
    slug: "permutation-difference-between-two-strings-ii",
    difficulty: "medium",
    title: bi(title, title),
    titleVi: bi("Độ lệch hoán vị giữa hai chuỗi II", title),
    category: { key: "string", vi: "Chuỗi", en: "String" },
    tags: [
      { key: "hashmap", vi: "Hash Map", en: "Hash Map" },
      { key: "queue", vi: "Hàng đợi", en: "Queue" },
      { key: "greedy", vi: "Tham lam", en: "Greedy" },
    ],
    inputKind: "string",
    defaultInput: "abba",
    inputLabel: bi("s · chuỗi gốc", "s · original string"),
    requireEqualLength: true,
    extraParams: [
      { key: "t", type: "string", default: sampleT, label: bi("t · hoán vị của s", "t · anagram of s") },
    ],
    statement: bi(
      "Ghép mỗi chữ trong s với một chữ giống nó trong t. Mỗi vị trí chỉ dùng một lần. Tìm tổng |i − j| nhỏ nhất.",
      "Match each letter in s to an equal letter in t, using each index exactly once. Minimize the sum of |i − j|.",
    ),
    approach: [
      bi(
        "Đọc t từ trái qua phải. Lưu các vị trí của từng chữ vào một hàng đợi.",
        "Scan t left to right. Store each letter’s positions in its own queue.",
      ),
      bi(
        "Đọc s theo thứ tự. Với mỗi chữ, lấy vị trí đầu hàng rồi cộng khoảng cách giữa hai chỉ số.",
        "Scan s in order. Take the front index for each letter and add the distance between the two indices.",
      ),
      bi(
        "Nếu hai đường nối của cùng một chữ cắt nhau, đổi hai đầu mút để gỡ chéo sẽ không tăng tổng khoảng cách. Vì vậy có thể ghép theo thứ tự.",
        "When two links for the same letter cross, swapping their endpoints to uncross them never increases the total. Matching in order is optimal.",
      ),
    ],
    complexity: {
      time: "O(n)",
      space: "O(n)",
      note: bi(
        "Mỗi chỉ số vào và ra hàng đợi đúng một lần. Sau 1.200 bước, hình chuyển đến kết quả cuối.",
        "Each index enters and leaves a queue once. After 1,200 steps the replay jumps to the result.",
      ),
    },
    code,
    debugMode: "line-by-line",
    builder,
    liveArgs,
  },
};
