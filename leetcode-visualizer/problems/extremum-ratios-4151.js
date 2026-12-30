"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const code = `class Solution:
    def extremumRatioSum(self, nums):
        n = len(nums)
        total = n * (n + 1) // 2

        left = [0] * n
        right = [n - 1] * n
        stack = []
        for i, x in enumerate(nums):
            while stack and nums[stack[-1]] > x:
                j = stack.pop()
                right[j] = i - 1
            if stack:
                left[i] = stack[-1] + 1
            stack.append(i)

        table = [nums]
        width = 1
        while 2 * width <= n:
            row = table[-1]
            other = row[width:]
            table.append(list(map(max, row, other)))
            width *= 2

        peak = max(nums)
        for i, x in enumerate(nums):
            L, R = left[i], right[i]
            count = (i - L + 1) * (R - i + 1)
            lo = hi = i

            for target in range(2 * x, peak + 1, x):
                for k in reversed(range((R - L).bit_length())):
                    step = 1 << k
                    if lo - step >= L and table[k][lo - step] < target:
                        lo -= step
                    if hi + step <= R and table[k][hi + 1] < target:
                        hi += step

                below = (i - lo + 1) * (hi - i + 1)
                if below == count:
                    break
                total += count - below

        return total`.split("\n");

const titles = {
  3: bi("Độ dài mảng", "Array length"),
  4: bi("Mỗi đoạn được ít nhất 1 điểm", "Start every subarray at one point"),
  6: bi("Khởi tạo biên trái", "Initialize left bounds"),
  7: bi("Khởi tạo biên phải", "Initialize right bounds"),
  8: bi("Tạo ngăn xếp tăng dần", "Start an increasing stack"),
  9: bi("Đọc phần tử tiếp theo", "Read the next element"),
  10: bi("Đỉnh ngăn xếp lớn hơn x?", "Stack top greater than x?"),
  11: bi("Lấy chỉ số ở đỉnh ra", "Pop the top index"),
  12: bi("Chốt biên phải của j", "Set the right bound for j"),
  13: bi("Có số nhỏ hơn bên trái?", "Smaller value on the left?"),
  14: bi("Chốt biên trái của i", "Set the left bound for i"),
  15: bi("Lưu chỉ số i", "Push index i"),
  17: bi("Max của từng ô", "Single-cell maxima"),
  18: bi("Bắt đầu với đoạn dài 1", "Start at length one"),
  19: bi("Còn ghép được hai đoạn?", "Can we combine two blocks?"),
  20: bi("Đọc hàng trước", "Read the previous row"),
  21: bi("Ghép hai nửa liền nhau", "Pair adjacent halves"),
  22: bi("Lưu max của từng cặp", "Store the maximum of each pair"),
  23: bi("Nhân đôi độ dài", "Double the block length"),
  25: bi("Mốc lớn nhất cần xét", "Largest possible threshold"),
  26: bi("Chọn x làm số nhỏ nhất", "Choose x as the minimum"),
  27: bi("Vùng mà x nhỏ nhất", "Span where x is the minimum"),
  28: bi("Đếm các đoạn chứa x trong vùng", "Count ranges containing x inside the span"),
  29: bi("Mở rộng từ vị trí i", "Expand from i"),
  31: bi("Thử bội tiếp theo của x", "Try the next multiple of x"),
  32: bi("Thử khối từ lớn đến nhỏ", "Try blocks from large to small"),
  33: bi("Độ dài khối", "Block length"),
  34: bi("Max khối trái dưới mốc?", "Left block below the threshold?"),
  35: bi("Mở rộng sang trái", "Extend to the left"),
  36: bi("Max khối phải dưới mốc?", "Right block below the threshold?"),
  37: bi("Mở rộng sang phải", "Extend to the right"),
  39: bi("Đếm các đoạn chưa đạt mốc", "Count ranges below the threshold"),
  40: bi("Tất cả đều dưới mốc?", "All below the threshold?"),
  41: bi("Không còn đoạn nào có thể cộng điểm", "No range can earn more points"),
  42: bi("Mỗi đoạn đạt mốc được cộng 1", "Add one per qualifying range"),
  44: bi("Tổng các thương nguyên", "Sum of floor ratios"),
};

function liveArgs(nums) {
  if (
    !Array.isArray(nums) ||
    !nums.length ||
    nums.length > 100000 ||
    !nums.every((x) => Number.isInteger(x) && x >= 1 && x <= 100000) ||
    new Set(nums).size !== nums.length
  )
    throw new RangeError("#4151 · 1 ≤ n, nums[i] ≤ 100000 · nums[i] ≠ nums[j] (i ≠ j)");
  return [nums];
}

function builder(input) {
  const [nums] = liveArgs(input);
  const n = nums.length;
  const { events, answer, trace } = runTrace({
    code: code.join("\n"),
    method: "extremumRatioSum",
    args: [nums],
    engine: "native",
    captureFrames: false,
    maxEvents: 1200,
    summarizeLocals: n > 12 ? { nums: 0, left: 0, right: 0, stack: 0, table: 0, row: 0, other: 0 } : {},
  });
  const stack = [];
  const steps = events.map(({ line, locals: l, branch, returning: final }) => {
    const complete = final || (line === 26 && !branch);
    const building = line >= 9 && line <= 15;
    const i = complete || (line === 9 && !branch) || (!building && line < 26) ? null : l.i;
    if (line === 11) stack.pop();
    if (line === 15) stack.push(i);
    const offset = Math.max(0, Math.min((i ?? 0) - 2, n - 6));
    const columns = nums.slice(offset, offset + 6).map((value, k) => ({ j: offset + k, value }));
    // Python retains loop variables between iterations. Show only the current span and threshold.
    const span = i != null && line >= 27;
    const target = (line === 31 && branch) || (line >= 32 && line <= 42) ? l.target : null;
    const vars = Object.entries(l).map(([name, value]) => ({ name, value, rawValue: value }));
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      vars,
      final,
      note: bi("", ""),
      title: complete
        ? titles[44]
        : line === 31 && !branch
          ? bi("Xong các bội của x", "Finished this minimum")
          : titles[line],
      walkView: {
        id: 4151,
        line,
        n,
        i,
        columns,
        building,
        complete,
        final,
        stack: building ? stack.slice(-5) : null,
        boundary:
          line === 12 ? `right[${l.j}] = ${i - 1}` : line === 14 ? `left[${i}] = ${stack.at(-1) + 1}` : null,
        maxima: line >= 17 && line <= 23 && Array.isArray(l.table) ? l.table.at(-1).slice(0, 6) : null,
        width: line >= 17 && line <= 23 ? (l.width ?? 1) * (line === 22 ? 2 : 1) : null,
        L: span ? l.L : null,
        R: span ? l.R : null,
        count: span && line >= 28 ? l.count : null,
        target,
        lo: target ? l.lo : null,
        hi: target ? l.hi : null,
        step: line >= 33 && line <= 37 ? l.step : null,
        below: target && line >= 39 ? l.below : null,
        total: l.total,
        milestone: [4, 28, 41, 42].includes(line),
        skipped: final && trace.truncated,
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Sum of Subarray Extremum Ratios IV";
module.exports = {
  4151: {
    id: 4151,
    slug: "sum-of-subarray-extremum-ratios-iv",
    difficulty: "hard",
    title: bi(title, title),
    titleVi: bi("Tổng tỉ số lớn nhất trên nhỏ nhất của các mảng con IV", title),
    category: { key: "array", vi: "Mảng", en: "Array" },
    tags: [
      { key: "monotonic-stack", vi: "Monotonic Stack", en: "Monotonic Stack" },
      { key: "sparse-table", vi: "Bảng thưa", en: "Sparse Table" },
      { key: "math", vi: "Toán học", en: "Math" },
    ],
    inputKind: "positive",
    defaultInput: [2, 5, 3, 7],
    extraParams: [],
    inputLabel: bi("nums · số nguyên dương đôi một khác nhau", "nums · distinct positive integers"),
    statement: bi(
      "Với mỗi đoạn liên tiếp khác rỗng, lấy số lớn nhất chia cho số nhỏ nhất rồi làm tròn xuống. Cộng tất cả các thương.",
      "Sum the floor of maximum divided by minimum over all nonempty contiguous subarrays.",
    ),
    approach: [
      bi(
        "Mỗi đoạn có sẵn 1 điểm. Nếu min là 2 và max là 5, ta vượt thêm mốc 4 nên được 2 điểm.",
        "Each range starts at 1. With min 2 and max 5, crossing 4 earns a second point.",
      ),
      bi(
        "Chọn x làm min. Dùng ngăn xếp tăng dần để tìm hai số nhỏ hơn gần nhất. Mọi đoạn chứa x nằm giữa hai biên này đều có min là x.",
        "Pick x as the minimum. An increasing stack finds its nearest smaller neighbors. Every range containing x between them has minimum x.",
      ),
      bi(
        "Ở mỗi mốc 2x, 3x, … dùng bảng thưa để mở rộng vùng có max dưới mốc. Trừ các đoạn trong vùng này khỏi tổng số đoạn có min là x. Mỗi đoạn còn lại được thêm 1 điểm.",
        "For each multiple 2x, 3x, … use block maxima to expand the span below it. Subtract its ranges from the count with minimum x. Each remaining range earns one point.",
      ),
    ],
    complexity: {
      time: "O((n + M log(n+1)) log(n+1))",
      space: "O(n log(n+1))",
      note: bi(
        "M = max(nums). Các x khác nhau nên tổng số mốc không vượt M × (1 + 1/2 + … + 1/n). Sau 1.200 bước, hình chuyển đến kết quả cuối.",
        "M = max(nums). Distinct minima give at most M × (1 + 1/2 + … + 1/n) thresholds. After 1,200 steps the replay jumps to the result.",
      ),
    },
    code,
    debugMode: "line-by-line",
    liveArgs,
    builder,
  },
};
