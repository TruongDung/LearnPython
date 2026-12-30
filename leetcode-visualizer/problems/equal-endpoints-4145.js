"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });

const code = `class Solution:
    def countSubarrays(self, nums):
        last = {}
        ans = 0

        for right, x in enumerate(nums):
            left = last.get(x)
            if left is not None:
                ans += 1

            last[x] = right

        return ans`.split("\n");

const titles = {
  3: bi("Tạo bảng vị trí gần nhất", "Create the last-position map"),
  4: bi("Bắt đầu từ 0", "Start at zero"),
  6: bi("Chọn đầu phải", "Pick the right endpoint"),
  7: bi("Tìm lần xuất hiện gần nhất", "Find the previous occurrence"),
  8: bi("Có đầu trái trùng giá trị?", "Is there a matching left endpoint?"),
  9: bi("Đếm thêm một đoạn", "Count one more subarray"),
  11: bi("Lưu vị trí mới nhất", "Save the latest index"),
  13: bi("Tổng số đoạn hợp lệ", "Total valid subarrays"),
};

function liveArgs(nums) {
  if (
    !Array.isArray(nums) ||
    !nums.length ||
    nums.length > 100000 ||
    !nums.every((x) => Number.isInteger(x) && x >= 1 && x <= 1e9)
  ) {
    throw new RangeError("#4145 · 1 ≤ n ≤ 100000 · 1 ≤ nums[i] ≤ 10⁹");
  }
  return [nums];
}

// Keep all three occurrences on screen, even if a long interval needs ellipses.
function cells(nums, anchors, slots) {
  const indices = new Set(anchors.filter((i) => i != null));
  const focus = anchors[0] ?? 0;
  const length = Math.min(slots, nums.length);
  for (let d = 0; indices.size < length; d++) {
    if (focus - d >= 0) indices.add(focus - d);
    if (focus + d < nums.length && indices.size < length) indices.add(focus + d);
  }
  return [...indices].sort((a, b) => a - b).map((i) => ({ i, x: nums[i] }));
}

function builder(input) {
  const [nums] = liveArgs(input);
  const { events, answer, trace } = runTrace({
    code: code.join("\n"),
    engine: "native",
    method: "countSubarrays",
    args: [nums],
    maxEvents: 1200,
    captureFrames: false,
    summarizeLocals: nums.length > 12 ? { nums: 0, last: 0 } : {},
  });
  // The preview and final board also need witnesses beyond a truncated trace.
  const slots = nums.some((x) => x >= 100000) ? 4 : 7;
  const previous = new Map(),
    pairs = [];
  let example = null;
  for (let right = 0; right < nums.length; right++) {
    const x = nums[right],
      prev = previous.get(x);
    if (prev) {
      const pair = { left: prev.right, right, older: prev.left, x };
      pairs.push(pair);
      if (!example || (example.older == null && pair.older != null)) example = pair;
    }
    previous.set(x, { right, left: prev?.right ?? null });
  }
  const steps = events.map(({ line, locals: l, branch, returning: final }) => {
    const complete = final || (line === 6 && !branch);
    const active = !complete && line >= 6;
    const known = active && line >= 7;
    const value = active ? l.x : null;
    const right = active ? l.right : null;
    const left = known ? l.left : null;
    const ans = l.ans ?? 0;
    const pair = left == null ? null : pairs[line >= 9 ? ans - 1 : ans];
    const older = pair?.older ?? null;
    const vars = Object.entries(l).map(([name, raw]) => {
      const value = name === "last" ? Object.fromEntries(raw.__pairs__ ?? []) : raw;
      return { name, value, rawValue: value };
    });
    const focus = complete
      ? [pairs.at(-1)?.right ?? nums.length - 1, pairs.at(-1)?.left]
      : [right, left, older];
    const preview =
      line === 3 && example
        ? { ...example, cells: cells(nums, [example.right, example.left, example.older], slots) }
        : null;
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      vars,
      final,
      title: complete ? titles[13] : titles[line],
      note: bi("", ""),
      walkView: {
        id: 4145,
        line,
        ans,
        n: nums.length,
        active,
        complete,
        known,
        preview,
        value,
        right,
        left,
        older,
        cells: cells(nums, focus, slots),
        final,
        recent: pairs.slice(Math.max(0, ans - 4), ans).map(({ left, right, x }) => ({ left, right, x })),
        milestone: line === 11 || line === 9,
        skipped: final && trace.truncated,
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Count Subarrays With Exactly Two Equal Endpoints";
module.exports = {
  4145: {
    id: 4145,
    slug: "count-subarrays-with-exactly-two-equal-endpoints",
    difficulty: "medium",
    title: bi(title, title),
    titleVi: bi("Đếm mảng con có giá trị ở hai đầu xuất hiện đúng hai lần", title),
    category: { key: "hashmap", vi: "Hash Map", en: "Hash Map" },
    tags: [
      { key: "array", vi: "Mảng", en: "Array" },
      { key: "counting", vi: "Đếm", en: "Counting" },
    ],
    inputKind: "positive",
    defaultInput: [1, 2, 1, 2, 1],
    inputLabel: bi("nums · số nguyên dương", "nums · positive integers"),
    extraParams: [],
    statement: bi(
      "Đếm các đoạn liên tiếp có hai đầu bằng nhau và không có giá trị đó ở giữa.",
      "Count contiguous subarrays with equal endpoints and no other copy of that value inside.",
    ),
    approach: [
      bi(
        "Một giá trị ở giữa trùng với hai đầu sẽ làm đoạn mất hợp lệ.",
        "A third copy of the endpoint value inside the subarray makes it invalid.",
      ),
      bi(
        "Mỗi đầu phải chỉ ghép được với lần xuất hiện gần nhất của cùng giá trị.",
        "Each right endpoint can only pair with the most recent occurrence of the same value.",
      ),
      bi(
        "Nếu đã gặp x, cộng 1. Sau đó ghi đè last[x] bằng chỉ số hiện tại.",
        "If x has appeared, add one. Then replace last[x] with the current index.",
      ),
    ],
    complexity: {
      time: "O(n)",
      space: "O(u)",
      note: bi(
        "Tra bảng n lần, lưu u giá trị khác nhau. Sau 1.200 bước, hình chuyển tới kết quả cuối.",
        "One lookup per element, with u distinct values stored. After 1,200 steps the replay jumps to the final answer.",
      ),
    },
    code,
    debugMode: "line-by-line",
    liveArgs,
    builder,
  },
};
