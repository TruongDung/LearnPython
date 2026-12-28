"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const code = `from math import gcd

class Solution:
    def countSubarrays(self, nums, queries):
        n = len(nums)
        ans = [0] * len(queries)
        ending = [[] for _ in range(n)]
        for q, (left, right) in enumerate(queries):
            ending[right].append((left, q))

        change = [0] * (n + 1)
        weighted = [0] * (n + 1)
        groups = []
        total = 0

        for r, x in enumerate(nums):
            nxt = [(x, x, r)]
            for bits, divisor, start in groups:
                mask = bits & x
                common = gcd(divisor, x)
                if nxt[-1][:2] == (mask, common):
                    nxt.pop()
                nxt.append((mask, common, start))
            groups = nxt

            hi = r
            for mask, common, lo in groups:
                if mask == common:
                    total += hi - lo + 1
                    for pos, sign in ((lo, 1), (hi + 1, -1)):
                        i = pos + 1
                        while i <= n:
                            change[i] += sign
                            weighted[i] += sign * pos
                            i += i & -i
                hi = lo - 1

            for left, q in ending[r]:
                excluded = 0
                i = left
                while i > 0:
                    excluded += left * change[i] - weighted[i]
                    i -= i & -i
                ans[q] = total - excluded

        return ans`.split("\n");

const titles = {
  5: bi("Độ dài mảng", "Array length"),
  6: bi("Dành một ô cho mỗi đáp án", "Reserve a slot per answer"),
  7: bi("Tạo nhóm theo đầu phải", "Set up buckets by right endpoint"),
  8: bi("Đọc truy vấn", "Read a query"),
  9: bi("Hẹn trả lời khi đến đầu phải", "Schedule it at its right endpoint"),
  11: bi("Tạo cây Fenwick lưu thay đổi", "Start a Fenwick tree for changes"),
  12: bi("Tạo cây lưu thay đổi nhân vị trí", "Start a tree for position-weighted changes"),
  13: bi("Chưa có nhóm đoạn nào", "Start with no groups"),
  14: bi("Đặt tổng về 0", "Start at zero"),
  16: bi("Dịch đầu phải sang phải", "Advance the right endpoint"),
  17: bi("Bắt đầu với riêng x", "Start with x alone"),
  18: bi("Nối x vào nhóm trước", "Extend a previous group with x"),
  19: bi("Giữ các bit 1 chung", "Keep the shared 1 bits"),
  20: bi("Cập nhật ước chung lớn nhất", "Update the greatest common divisor"),
  21: bi("Hai nhóm trùng AND và GCD?", "Same AND and GCD as the previous group?"),
  22: bi("Bỏ mốc trùng để gộp nhóm", "Remove the duplicate boundary"),
  23: bi("Lưu đầu trái xa nhất của nhóm", "Save the group's leftmost start"),
  24: bi("Giữ các nhóm mới", "Keep the updated groups"),
  26: bi("Bắt đầu từ đoạn ngắn nhất", "Start at the shortest range"),
  27: bi("Xét các đầu trái từ lo đến hi", "Consider starts from lo through hi"),
  28: bi("AND bằng GCD?", "Does AND equal GCD?"),
  29: bi("Cộng một đoạn cho mỗi đầu trái", "Add one range for each start"),
  30: bi("Đánh dấu hai biên cập nhật", "Mark the two update boundaries"),
  31: bi("Đổi sang chỉ số cây từ 1", "Switch to one-based indexing"),
  32: bi("Còn trong cây?", "Inside the tree?"),
  33: bi("Ghi thay đổi", "Record the change"),
  34: bi("Ghi thay đổi nhân vị trí", "Record the weighted change"),
  35: bi("Đến nút cha", "Move to the parent"),
  36: bi("Chuyển sang nhóm dài hơn", "Move to longer ranges"),
  38: bi("Xét truy vấn kết thúc tại r", "Select a query ending at r"),
  39: bi("Đếm các đoạn bắt đầu quá sớm", "Count ranges starting too early"),
  40: bi("Chỉ đọc phần trước left", "Read only the prefix before left"),
  41: bi("Còn nút cần đọc?", "More nodes to read?"),
  42: bi("Cộng số đoạn cần loại", "Accumulate excluded ranges"),
  43: bi("Lùi về khối trước", "Move to the previous block"),
  44: bi("Trừ các đoạn nằm ngoài truy vấn", "Subtract ranges outside the query"),
  46: bi("Trả kết quả theo thứ tự ban đầu", "Return answers in the original order"),
};

const sample = [
  [0, 2],
  [1, 2],
  [0, 1],
];
function liveArgs(nums, { queries = sample } = {}) {
  if (typeof queries === "string") {
    try {
      queries = JSON.parse(queries);
    } catch {
      queries = null;
    }
  }
  if (
    !Array.isArray(nums) ||
    nums.length < 1 ||
    nums.length > 100000 ||
    !nums.every((x) => Number.isInteger(x) && x >= 1 && x <= 1e9)
  )
    throw new RangeError("#4156 · 1 ≤ n ≤ 100000 · 1 ≤ nums[i] ≤ 10⁹");
  if (
    !Array.isArray(queries) ||
    queries.length < 1 ||
    queries.length > 100000 ||
    !queries.every(
      (q) =>
        Array.isArray(q) &&
        q.length === 2 &&
        q.every(Number.isInteger) &&
        q[0] >= 0 &&
        q[0] <= q[1] &&
        q[1] < nums.length,
    )
  )
    throw new RangeError("#4156 · queries = [[L,R], …] · 0 ≤ L ≤ R < n · 1 ≤ |queries| ≤ 100000");
  return [nums, queries];
}

function builder(input, params) {
  const args = liveArgs(input, params);
  const [nums, queries] = args,
    n = nums.length,
    m = queries.length;
  const { events, answer, trace } = runTrace({
    code: code.join("\n"),
    method: "countSubarrays",
    args,
    engine: "native",
    captureFrames: false,
    maxEvents: 1600,
    summarizeLocals:
      n > 10 || m > 8 ? { nums: 0, queries: 0, ending: 0, ans: 0, change: 0, weighted: 0 } : {},
  });
  // Keep a sliding board of the most recent ranges. The count itself always
  // comes from Python, including ranges that extend outside the board.
  const width = nums.some((x) => x >= 100000) ? 3 : 4;
  const solved = new Map(),
    ranges = new Map(),
    tree = new Map();
  const steps = events.map(({ line, locals: l, branch, returning: final }) => {
    const complete = final || (line === 16 && !branch);
    const preparing = line === 9 || (line === 8 && branch);
    const reading = (line === 38 && branch) || (line >= 39 && line <= 44);
    const q = preparing || reading ? l.q : null;
    const r = complete ? n - 1 : preparing ? l.right : line >= 16 ? l.r : null;
    const group = (line === 27 && branch) || (line >= 28 && line <= 35);
    const extending = (line === 18 && branch) || (line >= 19 && line <= 23);
    const lo = group ? l.lo : extending ? l.start : null;
    const hi = group ? l.hi : null;
    const offset = Math.max(0, (r ?? 0) - width + 1);
    if (line === 16 && branch) ranges.delete(r - width);
    if (line === 28) {
      if (!ranges.has(r)) ranges.set(r, []);
      for (let a = Math.max(l.lo, offset); a <= l.hi; a++)
        ranges.get(r).push({ a, b: r, mask: l.mask, common: l.common });
    }
    if (line === 33 || line === 34) {
      const node = tree.get(l.i) ?? [0, 0];
      if (line === 33) node[0] += l.sign;
      else node[1] += l.sign * l.pos;
      tree.set(l.i, node);
    }
    if (line === 44) solved.set(q, l.ans?.[q] ?? l.total - l.excluded);
    const first = Math.max(0, Math.min((q ?? 0) - 1, m - 3));
    const cards = queries.slice(first, first + 3).map(([left, right], k) => {
      const id = first + k;
      return { id, left, right, value: complete ? answer[id] : (solved.get(id) ?? null) };
    });
    const columns = nums.slice(offset, offset + width).map((value, k) => ({ i: offset + k, value }));
    const cells = [];
    if (!complete) {
      for (const { i: b } of columns) {
        const known = ranges.get(b) ?? [];
        for (let a = b; a >= offset; a--) {
          cells.push(known.find((c) => c.a === a) ?? { a, b, mask: null, common: null });
        }
      }
    }
    const treeIndex = (line >= 31 && line <= 35) || (line >= 40 && line <= 43) ? l.i : null;
    const treeStart = Math.max(1, Math.min((treeIndex ?? 1) - 2, n - 4));
    const nodes =
      treeIndex == null
        ? []
        : Array.from({ length: Math.min(n, 5) }, (_, k) => {
            const i = treeStart + k;
            const [delta, weight] = tree.get(i) ?? [0, 0];
            return { i, delta, weight };
          });
    const vars = Object.entries(l).map(([name, value]) => ({ name, value, rawValue: value }));
    const exhausted = !branch && [8, 18, 27, 30, 38].includes(line);
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      vars,
      final,
      note: bi("", ""),
      title: complete ? titles[46] : exhausted ? bi("Kết thúc vòng lặp", "End of loop") : titles[line],
      walkView: {
        id: 4156,
        line,
        n,
        m,
        complete,
        final,
        r,
        q,
        lo,
        hi,
        group,
        reading,
        preparing,
        cards,
        columns,
        cells,
        mask: group ? l.mask : extending && line >= 19 ? l.mask : null,
        common: group ? l.common : extending && line >= 20 ? l.common : null,
        prior: extending ? { bits: l.bits, divisor: l.divisor } : null,
        total: l.total ?? 0,
        excluded: reading && line >= 39 ? l.excluded : null,
        nodes,
        treeIndex,
        update: line >= 30 && line <= 35 && (line !== 30 || branch) ? [l.pos, l.sign] : null,
        milestone: line === 20 || line === 29 || (line === 28 && !branch) || line === 44,
        allAnswers: final && m > 3 ? answer : null,
        skipped: final && trace.truncated,
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Number of Subarrays With Bitwise AND Equal to GCD II";
module.exports = {
  4156: {
    id: 4156,
    slug: "number-of-subarrays-with-bitwise-and-equal-to-gcd-ii",
    difficulty: "hard",
    title: bi(title, title),
    titleVi: bi("Đếm mảng con có AND bằng ước chung lớn nhất II", title),
    category: { key: "array", vi: "Mảng", en: "Array" },
    tags: [
      { key: "bit-manipulation", vi: "Thao tác bit", en: "Bit Manipulation" },
      { key: "number-theory", vi: "Lý thuyết số", en: "Number Theory" },
      { key: "fenwick-tree", vi: "Fenwick Tree", en: "Fenwick Tree" },
    ],
    inputKind: "positive",
    defaultInput: [2, 6, 3],
    inputLabel: bi("nums · số nguyên dương", "nums · positive integers"),
    extraParams: [
      {
        key: "queries",
        type: "string",
        default: JSON.stringify(sample),
        label: bi("Truy vấn [L, R]", "Queries [L, R]"),
      },
    ],
    statement: bi(
      "Với mỗi [L, R], đếm các đoạn liên tiếp nằm trọn trong [L, R] có AND bằng ước chung lớn nhất (GCD).",
      "For each [L, R], count contiguous subarrays fully inside it whose bitwise AND equals their greatest common divisor (GCD).",
    ),
    approach: [
      bi(
        "Gom truy vấn theo đầu phải R. Khi quét đến R, ta đã xét mọi đoạn kết thúc không muộn hơn R.",
        "Group queries by their right endpoint R. When the sweep reaches R, every range ending by R has been considered.",
      ),
      bi(
        "Nối x vào từng nhóm của lượt trước. Gộp các đoạn có cùng AND và GCD. Nếu hai giá trị bằng nhau, mỗi đầu trái từ lo đến hi được thêm 1.",
        "Extend previous groups by x and merge equal AND/GCD pairs. When AND equals GCD, add one for every start from lo to hi.",
      ),
      bi(
        "Hai cây Fenwick lưu thay đổi và thay đổi nhân vị trí. Thay đổi d ở p < L đóng góp d × (L − p) vào số đoạn cần loại. Lấy tổng trừ số này rồi ghi vào đúng ô truy vấn.",
        "Two Fenwick trees store changes and position-weighted changes. A change d at p < L contributes d × (L − p) to the excluded count. Subtract it and store the result in the original query slot.",
      ),
    ],
    complexity: {
      time: "O(n log M (log M + log n) + q log n)",
      space: "O(n + q)",
      note: bi(
        "M = 1 + max(nums), q là số truy vấn. Hình hiển thị tối đa 4 phần tử và 3 truy vấn mỗi lần. Sau 1.600 bước sẽ hiện kết quả cuối.",
        "M = 1 + max(nums), q is the query count. The board shows up to 4 elements and 3 queries at once. After 1,600 steps it jumps to the results.",
      ),
    },
    code,
    debugMode: "line-by-line",
    builder,
    liveArgs,
  },
};
