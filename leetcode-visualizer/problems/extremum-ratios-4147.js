"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });

const code = `class Solution:
    def extremumRatioSum(self, nums):
        def solve(lo, hi):
            if lo == hi:
                return 1.0

            mid = (lo + hi) // 2
            total = solve(lo, mid)
            total += solve(mid + 1, hi)

            highs, lows = [], []
            sums, inv, ratios = [0], [0.0], [0.0]
            mx = mn = nums[mid + 1]

            for r in range(mid + 1, hi + 1):
                mx = max(mx, nums[r])
                mn = min(mn, nums[r])
                highs.append(mx)
                lows.append(mn)
                sums.append(sums[-1] + mx)
                inv.append(inv[-1] + 1 / mn)
                ratios.append(ratios[-1] + mx / mn)

            a = b = 0
            mx = mn = nums[mid]
            for left in range(mid, lo - 1, -1):
                mx = max(mx, nums[left])
                mn = min(mn, nums[left])

                while a < len(highs) and highs[a] <= mx:
                    a += 1
                while b < len(lows) and lows[b] >= mn:
                    b += 1

                small = min(a, b)
                large = max(a, b)
                part = small * mx / mn
                if a > b:
                    part += mx * (inv[a] - inv[b])
                elif b > a:
                    part += (sums[b] - sums[a]) / mn
                part += ratios[-1] - ratios[large]
                total += part

            return total

        return solve(0, len(nums) - 1)`.split("\n");

const titles = {
  3: bi("Chia để trị", "Divide and conquer"),
  4: bi("Đoạn chỉ có một phần tử?", "Just one element?"),
  5: bi("Một ô luôn cho tỉ số 1", "One cell always contributes 1"),
  7: bi("Chia đôi đoạn", "Split the range"),
  8: bi("Tính nửa trái", "Solve the left half"),
  9: bi("Cộng nửa phải", "Add the right half"),
  11: bi("Tạo hai dãy cực trị", "Initialize the extrema"),
  12: bi("Tạo ba tổng tiền tố", "Initialize three prefix sums"),
  13: bi("Bắt đầu ở nửa phải", "Start on the right"),
  15: bi("Mở rộng sang phải", "Extend to the right"),
  16: bi("Cập nhật max phải", "Update the right maximum"),
  17: bi("Cập nhật min phải", "Update the right minimum"),
  18: bi("Lưu max phải", "Save the right maximum"),
  19: bi("Lưu min phải", "Save the right minimum"),
  20: bi("Cộng dồn max", "Accumulate maxima"),
  21: bi("Cộng dồn 1 / min", "Accumulate reciprocals"),
  22: bi("Cộng dồn max / min", "Accumulate ratios"),
  24: bi("Đặt hai con trỏ ở đầu nửa phải", "Start both pointers on the right"),
  25: bi("Bắt đầu ở nửa trái", "Start on the left"),
  26: bi("Mở rộng sang trái", "Extend to the left"),
  27: bi("Cập nhật max trái", "Update the left maximum"),
  28: bi("Cập nhật min trái", "Update the left minimum"),
  30: bi("Max bên trái đủ lớn?", "Does the left maximum win?"),
  31: bi("Thêm một đoạn dùng max trái", "One more range uses the left maximum"),
  32: bi("Min bên trái đủ nhỏ?", "Does the left minimum win?"),
  33: bi("Thêm một đoạn dùng min trái", "One more range uses the left minimum"),
  35: bi("Số đoạn lấy cả hai cực trị bên trái", "Count ranges using both left extrema"),
  36: bi("Mốc bắt đầu dùng cả hai cực trị bên phải", "Find where both right extrema take over"),
  37: bi("Max và min đều ở trái", "Both extrema on the left"),
  38: bi("Có đoạn chỉ lấy max trái?", "Any ranges using just the left maximum?"),
  39: bi("Max trái, min phải", "Left maximum, right minimum"),
  40: bi("Có đoạn chỉ lấy min trái?", "Any ranges using just the left minimum?"),
  41: bi("Max phải, min trái", "Right maximum, left minimum"),
  42: bi("Thêm các đoạn dùng cả hai cực trị bên phải", "Add ranges with both right extrema"),
  43: bi("Cộng các đoạn cùng đầu trái", "Add all ranges with this left endpoint"),
  45: bi("Hoàn thành đoạn", "Range complete"),
  47: bi("Tổng tất cả tỉ số", "Sum of all ratios"),
};

function liveArgs(nums) {
  if (
    !Array.isArray(nums) ||
    !nums.length ||
    nums.length > 50000 ||
    !nums.every((x) => Number.isInteger(x) && x >= 1 && x <= 50000)
  ) {
    throw new RangeError("#4147 · 1 ≤ n ≤ 50000 · 1 ≤ nums[i] ≤ 50000");
  }
  return [nums];
}

// On large inputs keep both sides of the split and the current endpoints in view.
function visible(n, lo, hi, mid, left, r) {
  const indices = new Set([lo, hi, mid, mid == null ? null : mid + 1, left, r].filter((i) => i != null));
  for (let d = 0; indices.size < Math.min(n, 6); d++) {
    const at = mid ?? lo;
    if (at + d < n) indices.add(at + d);
    if (at - d >= 0 && indices.size < 6) indices.add(at - d);
  }
  return [...indices].sort((a, b) => a - b);
}

function builder(input) {
  const [nums] = liveArgs(input);
  const n = nums.length;
  const { events, answer, trace } = runTrace({
    code: code.join("\n"),
    method: "extremumRatioSum",
    engine: "native",
    args: [nums],
    maxEvents: 1200,
    captureFrames: false,
    traceCalls: ["solve"],
    summarizeLocals: n > 10 ? { nums: 0 } : {},
  });
  // Expand only groups reached in the bounded replay, never the full n² table.
  const filled = new Map();
  const key = (i, j) => i * n + j;
  const steps = events.map(({ line, locals: l, returning, scope, event, branch }) => {
    const final = returning && scope === "extremumRatioSum";
    const lo = l.lo ?? 0,
      hi = l.hi ?? n - 1,
      mid = l.mid ?? null;
    const building = line >= 13 && line <= 22;
    const r = building ? (l.r ?? mid + 1) : null;
    const merging = line >= 26 && line <= 43 && (line !== 26 || branch);
    const left = merging ? l.left : null;
    const group = [];
    if (line === 5) filled.set(key(lo, hi), 1);
    if (merging && line >= 28) {
      for (let j = 0; j < l.highs.length; j++) {
        const mx = Math.max(l.mx, l.highs[j]),
          mn = Math.min(l.mn, l.lows[j]);
        const end = mid + j + 1;
        const used =
          line === 37
            ? j < l.small
            : line === 39 || line === 41
              ? j >= l.small && j < l.large
              : line === 42
                ? j >= l.large
                : true;
        if (used) group.push({ end, mx, mn });
        if (line === 43) filled.set(key(left, end), mx / mn);
      }
    }
    const indices = visible(n, lo, hi, mid, left, r);
    const columns = indices.map((i) => ({ i, value: nums[i] }));
    const cells = [];
    for (const i of indices) {
      for (const j of indices) {
        if (j < i) continue;
        let value = filled.get(key(i, j)) ?? null;
        if (final && value == null) {
          // Only preview the visible cells on a skipped return.
          const part = nums.slice(i, j + 1);
          value = Math.max(...part) / Math.min(...part);
        }
        const hit = i === left && group.some((item) => item.end === j);
        cells.push({ i, j, value, hit });
      }
    }
    const vars = Object.entries(l).map(([name, value]) => ({ name, value, rawValue: value }));
    const count = (n * (n + 1)) / 2;
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      vars,
      final,
      note: bi("", ""),
      title: line === 47 && !final ? titles[3] : titles[line],
      walkView: {
        id: 4147,
        line,
        lo,
        hi,
        mid,
        left,
        r,
        n,
        columns,
        cells,
        group,
        final,
        count,
        mx: building || merging ? l.mx : null,
        mn: building || merging ? l.mn : null,
        a: merging ? l.a : null,
        b: merging ? l.b : null,
        part: merging && line >= 37 ? l.part : null,
        total: final ? answer : line === 5 ? 1 : (l.total ?? null),
        done: final ? count : filled.size,
        skipped: final && trace.truncated,
        milestone:
          line === 7 ||
          line === 5 ||
          line === 43 ||
          (line === 22 && hi - mid > 1) ||
          (line === 9 && event !== "call" && hi - lo > 1),
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Sum of Subarray Extremum Ratios II";
module.exports = {
  4147: {
    id: 4147,
    slug: "sum-of-subarray-extremum-ratios-ii",
    difficulty: "hard",
    title: bi(title, title),
    titleVi: bi("Tổng tỉ số lớn nhất trên nhỏ nhất của các mảng con II", title),
    category: { key: "divide-and-conquer", vi: "Chia để trị", en: "Divide and Conquer" },
    tags: [
      { key: "array", vi: "Mảng", en: "Array" },
      { key: "prefix-sum", vi: "Prefix Sum", en: "Prefix Sum" },
      { key: "two-pointer", vi: "Hai con trỏ", en: "Two Pointers" },
    ],
    inputKind: "positive",
    defaultInput: [1, 3, 2, 4],
    extraParams: [],
    inputLabel: bi("nums · số nguyên từ 1 đến 50.000", "nums · integers from 1 to 50,000"),
    statement: bi(
      "Cộng max / min của mọi đoạn liên tiếp. Mỗi ô (L, R) là một đoạn từ L đến R.",
      "Sum max / min over all contiguous subarrays. Each cell (L, R) is the range from L to R.",
    ),
    approach: [
      bi(
        "Chia đôi mảng. Tính riêng các đoạn nằm trọn trong mỗi nửa, rồi ghép những đoạn đi qua vạch chia.",
        "Split the array. Solve each half, then add ranges that cross the split.",
      ),
      bi(
        "Cố định L. Có a đầu phải dùng max trái và b đầu phải dùng min trái. Khi L lùi, hai mốc này chỉ tăng.",
        "Fix L. The first a right endpoints use the left maximum, the first b use the left minimum. Both boundaries only advance as L moves left.",
      ),
      bi(
        "Đầu nhóm dùng cả hai cực trị trái, cuối nhóm dùng cả hai cực trị phải. Ở giữa, dùng tổng tiền tố của max hoặc 1/min để cộng cả nhóm.",
        "The first group takes both extrema from the left, the last takes both from the right. Sum mixed groups using prefix sums of maxima or reciprocal minima.",
      ),
    ],
    complexity: {
      time: "O(n log n)",
      space: "O(n)",
      note: bi(
        "Ghép mỗi tầng trong O(n). Sau 1.200 bước, hình chuyển tới tổng cuối.",
        "Each merge level takes O(n). After 1,200 steps the replay jumps to the final sum.",
      ),
    },
    code,
    debugMode: "line-by-line",
    liveArgs,
    builder,
  },
};
