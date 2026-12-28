"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const code = `class Solution:
    def balancedSplits(self, s, queries):
        n = len(s)
        first, last = {}, {}

        for i, ch in enumerate(s):
            if ch not in first:
                first[ch] = i
            last[ch] = i

        cache = {}
        ans = []
        for q in queries:
            if q in cache:
                ans.append(cache[q])
                continue

            low, high = q
            letters = [c for c in first if low <= c <= high]
            lo, hi = 0, n - 2
            best = -1

            while lo <= hi:
                mid = (lo + hi) // 2
                left = sum(first[c] <= mid for c in letters)
                right = sum(last[c] > mid for c in letters)

                if left < right:
                    lo = mid + 1
                else:
                    if left == right:
                        best = mid
                    hi = mid - 1

            cache[q] = best
            ans.append(best)

        return ans`.split("\n");

const titles = {
  3: bi("Độ dài chuỗi", "String length"),
  4: bi("Vị trí đầu và cuối", "First and last positions"),
  6: bi("Đọc ký tự", "Read a letter"),
  7: bi("Lần đầu gặp?", "First occurrence?"),
  8: bi("Lưu vị trí đầu", "Save first position"),
  9: bi("Cập nhật vị trí cuối", "Update last position"),
  11: bi("Tạo bộ nhớ truy vấn", "Create query cache"),
  12: bi("Tạo mảng kết quả", "Initialize results"),
  13: bi("Chọn truy vấn", "Select a query"),
  14: bi("Đã có đáp án?", "Already solved?"),
  15: bi("Dùng lại đáp án", "Reuse the answer"),
  16: bi("Qua truy vấn tiếp theo", "Advance to the next query"),
  18: bi("Giới hạn khoảng chữ", "Letter range"),
  19: bi("Lọc các chữ khác nhau", "Filter distinct letters"),
  20: bi("Các vị trí cắt hợp lệ", "Possible cut positions"),
  21: bi("Chưa có điểm cân bằng", "No match yet"),
  23: bi("Còn vị trí cần xét?", "Any cuts left?"),
  24: bi("Cắt ngay sau mid", "Split after mid"),
  25: bi("Đếm chữ khác nhau bên trái", "Count distinct letters on the left"),
  26: bi("Đếm chữ khác nhau bên phải", "Count distinct letters on the right"),
  28: bi("Bên trái ít hơn?", "Fewer letters on the left?"),
  29: bi("Dịch sang phải", "Move right"),
  31: bi("Hai bên cân bằng?", "Equal counts?"),
  32: bi("Lưu điểm cân bằng", "Save the balanced split"),
  33: bi("Thử điểm cắt sớm hơn", "Try an earlier split"),
  35: bi("Lưu kết quả truy vấn", "Cache the result"),
  36: bi("Thêm vào đáp án", "Append the result"),
  38: bi("Điểm cắt đầu tiên", "Earliest balanced splits"),
};

function liveArgs(input) {
  const fail = () => {
    throw new RangeError('#4142 · ["aabbc", ["ac", "ab", "cc", "dz"]] · a ≤ low ≤ high ≤ z');
  };
  let args;
  try {
    args = typeof input === "string" ? JSON.parse(input) : input;
  } catch {
    fail();
  }
  if (!Array.isArray(args) || args.length !== 2) fail();
  const [s, queries] = args;
  if (
    typeof s !== "string" ||
    s.length < 2 ||
    s.length > 100000 ||
    !/^[a-z]+$/.test(s) ||
    !Array.isArray(queries) ||
    !queries.length ||
    queries.length > 100000 ||
    !queries.every((q) => typeof q === "string" && /^[a-z]{2}$/.test(q) && q[0] <= q[1])
  )
    fail();
  return args;
}

// Keep the two letters bordering a cut on screen, with original indices.
function windowAt(s, pos) {
  const start = Math.max(0, Math.min(pos - 3, s.length - 8));
  return { start, text: s.slice(start, start + 8) };
}

function builder(input) {
  const args = liveArgs(input);
  const [s, queries] = args;
  const n = s.length;
  const { events, answer, trace } = runTrace({
    code: code.join("\n"),
    engine: "native",
    method: "balancedSplits",
    args,
    maxEvents: 1200,
    captureFrames: false,
    summarizeLocals: { s: 0, queries: 0, ...(queries.length > 12 ? { cache: 0, ans: 6 } : {}) },
  });
  const results = [];
  let index = -1,
    mid = null,
    best = null;
  const steps = events.map(({ line, locals: l, branch, returning }) => {
    const final = returning;
    if (line === 13 && branch) {
      index++;
      mid = null;
      best = null;
    }
    if (line === 24) mid = l.mid;
    if (line === 32) best = mid;
    if (line === 15 || line === 36) results.push(answer[index]);
    const preview = line === 3;
    const scanning = line >= 4 && line <= 12;
    const complete = final || (line === 13 && !branch);
    const solved = line === 15 || line === 16 || line === 35 || line === 36;
    const query = queries[Math.max(index, 0)];
    const cut = preview ? Math.floor((n - 2) / 2) : solved ? answer[index] : mid;
    const center = scanning ? (l.i ?? 0) : (cut ?? 0);
    const inRange = (c) => c >= query[0] && c <= query[1];
    const letters = solved ? Object.keys(l.first).filter(inRange) : (l.letters ?? []);
    const left = preview
      ? [...new Set(s.slice(0, cut + 1))].filter(inRange)
      : cut == null || cut < 0 || (!solved && line === 24)
        ? null
        : letters.filter((c) => l.first[c] <= cut);
    const right = preview
      ? [...new Set(s.slice(cut + 1))].filter(inRange)
      : cut == null || cut < 0 || (!solved && (line === 24 || line === 25))
        ? null
        : letters.filter((c) => l.last[c] > cut);
    const offset = complete ? 0 : Math.max(0, Math.min(index - 2, queries.length - 5));
    const list = queries.slice(offset, offset + 5).map((q, i) => {
      const at = offset + i;
      const result = complete ? answer[at] : (results[at] ?? null);
      return { q, at, result, ...(complete ? windowAt(s, Math.max(0, result)) : {}) };
    });
    const vars = Object.entries(l).map(([name, value]) => ({ name, value, rawValue: value }));
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      vars,
      final,
      title: (line === 6 || line === 13) && !branch ? bi("Đã duyệt xong", "Scan complete") : titles[line],
      note: bi("", ""),
      walkView: {
        id: 4142,
        line,
        n,
        query,
        index: preview ? 0 : index,
        list,
        total: queries.length,
        final,
        complete,
        solved,
        scanning,
        ...windowAt(s, center),
        cut,
        best,
        lo: line >= 20 ? l.lo : null,
        hi: line >= 20 ? l.hi : null,
        left,
        right,
        letters: line >= 19 ? letters : null,
        cursor: scanning ? l.i : null,
        first: scanning ? l.first : null,
        last: scanning ? l.last : null,
        milestone: line === 26 || line === 15 || line === 36,
        skipped: final && trace.truncated,
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Smallest Balanced Split Queries";
module.exports = {
  4142: {
    id: 4142,
    slug: "smallest-balanced-split-queries",
    difficulty: "hard",
    title: bi(title, title),
    titleVi: bi("Vị trí cắt cân bằng đầu tiên", title),
    category: { key: "binary-search", vi: "Tìm kiếm nhị phân", en: "Binary Search" },
    tags: [
      { key: "string", vi: "Chuỗi", en: "String" },
      { key: "hashmap", vi: "Hash Map", en: "Hash Map" },
    ],
    inputKind: "string",
    defaultInput: '["aabbc",["ac","ab","cc","dz"]]',
    extraParams: [],
    inputLabel: bi("[Chuỗi, danh sách truy vấn]", "[String, queries]"),
    statement: bi(
      "Chỉ đếm chữ trong khoảng truy vấn. Trả về chỉ số cắt sớm nhất sao cho hai bên có cùng số chữ khác nhau, hoặc −1 nếu không có.",
      "Count only letters in the query range. Return the first index after which both sides have equally many distinct letters, or −1 if no split works.",
    ),
    approach: [
      bi(
        "Một chữ có ở bên trái khi vị trí đầu ≤ mid. Nó có ở bên phải khi vị trí cuối > mid.",
        "A letter counts on the left if its first index is at most mid. It counts on the right if its last index exceeds mid.",
      ),
      bi(
        "Dịch vạch cắt sang phải chỉ có thể tăng số chữ bên trái và giảm số chữ bên phải.",
        "Moving the cut right can only grow the left set and shrink the right set.",
      ),
      bi(
        "Nếu bên trái ít hơn, tìm sang phải. Nếu bằng nhau, lưu mid rồi tìm tiếp bên trái để lấy vị trí sớm nhất. Dùng lại kết quả cho truy vấn trùng.",
        "When the left count is lower, search right. On equality, save mid and keep searching left. Reuse results for repeated queries.",
      ),
    ],
    complexity: {
      time: "O(n + q + 26U log n)",
      space: "O(26 + U)",
      note: bi(
        "U là số truy vấn khác nhau (≤ 351). Không tính mảng kết quả. Sau 1.200 bước, hình chuyển tới phần tổng kết.",
        "U counts unique ranges (≤ 351). Space excludes the output. After 1,200 steps the replay jumps to the summary.",
      ),
    },
    code,
    debugMode: "line-by-line",
    liveArgs,
    builder,
  },
};
