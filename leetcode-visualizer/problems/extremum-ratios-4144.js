"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });

const code = `class Solution:
    def extremumRatioSum(self, nums):
        n = len(nums)
        total = 0.0

        for left in range(n):
            mn = mx = nums[left]

            for right in range(left, n):
                mn = min(mn, nums[right])
                mx = max(mx, nums[right])
                ratio = mx / mn
                total += ratio

        return total`.split("\n");

const titles = {
  3: bi("Độ dài mảng", "Array length"),
  4: bi("Bắt đầu từ 0", "Start at zero"),
  6: bi("Chọn đầu trái", "Pick the left endpoint"),
  7: bi("Một phần tử, min = max", "One value, min = max"),
  9: bi("Chọn đầu phải", "Pick the right endpoint"),
  10: bi("Cập nhật số nhỏ nhất", "Update the minimum"),
  11: bi("Cập nhật số lớn nhất", "Update the maximum"),
  12: bi("Chia số lớn nhất cho số nhỏ nhất", "Divide the maximum by the minimum"),
  13: bi("Cộng tỉ số vào tổng", "Add the ratio to the total"),
  15: bi("Tổng của tất cả các đoạn", "Sum over all subarrays"),
};

function liveArgs(nums) {
  if (
    !Array.isArray(nums) ||
    !nums.length ||
    nums.length > 100 ||
    !nums.every((x) => Number.isInteger(x) && x >= 1 && x <= 100)
  ) {
    throw new RangeError("#4144 · 1 ≤ n ≤ 100 · 1 ≤ nums[i] ≤ 100");
  }
  return [nums];
}

// Keep six consecutive subarrays on screen. The Python trace supplies every
// displayed ratio, except the final recap when the trace itself was capped.
function builder(input) {
  const [nums] = liveArgs(input);
  const { events, answer, trace } = runTrace({
    code: code.join("\n"),
    method: "extremumRatioSum",
    args: [nums],
    engine: "native",
    captureFrames: false,
    maxEvents: 1200,
    summarizeLocals: nums.length > 10 ? { nums: 0 } : {},
  });
  const ranges = [];
  for (let left = 0; left < nums.length; left++) {
    for (let right = left; right < nums.length; right++) ranges.push({ left, right });
  }
  const ratios = [];
  let sum = 0;
  const steps = events.map(({ line, locals: l, branch, returning: final }) => {
    const before = sum;
    const ended = (line === 9 || line === 6) && !branch;
    if (line === 13) ratios.push(l.ratio);
    sum = l.total ?? 0;
    const done = final ? ranges.length : ratios.length;
    const index = final || ended || line === 13 ? done - 1 : done;
    const offset = Math.floor(Math.max(index, 0) / 6) * 6;
    const cards = ranges.slice(offset, offset + 6).map(({ left, right }, j) => {
      const at = offset + j;
      let ratio = ratios[at] ?? null;
      if (final && trace.truncated && ratio == null) {
        const part = nums.slice(left, right + 1);
        ratio = Math.max(...part) / Math.min(...part);
      }
      return { at, left, right, ratio };
    });
    const active = !final && line >= 6 && !(line === 6 && !branch);
    const left = active ? l.left : null;
    const right = active ? (line <= 7 ? left : l.right) : null;
    const vars = Object.entries(l).map(([name, value]) => ({ name, value, rawValue: value }));
    return {
      codeBlock: 1,
      codeLines: [line],
      arr: [],
      vars,
      final,
      title: ended
        ? line === 9
          ? bi("Đã tới cuối mảng", "Reached the last index")
          : titles[15]
        : titles[line],
      note: bi("", ""),
      walkView: {
        id: 4144,
        line,
        nums,
        left,
        right,
        active,
        final,
        ended,
        mn: active && line >= 7 ? l.mn : null,
        mx: active && line >= 7 ? l.mx : null,
        ratio: active && (line >= 12 || ended) ? l.ratio : null,
        cards,
        index,
        done,
        count: ranges.length,
        before,
        sum,
        milestone: line === 13,
        skipped: final && trace.truncated,
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Sum of Subarray Extremum Ratios I";
module.exports = {
  4144: {
    id: 4144,
    slug: "sum-of-subarray-extremum-ratios-i",
    difficulty: "easy",
    title: bi(title, title),
    titleVi: bi("Tổng tỉ số lớn nhất trên nhỏ nhất của các mảng con I", title),
    category: { key: "array", vi: "Mảng", en: "Array" },
    tags: [
      { key: "enumeration", vi: "Liệt kê", en: "Enumeration" },
      { key: "math", vi: "Toán học", en: "Math" },
    ],
    inputKind: "positive",
    defaultInput: [1, 3, 2],
    inputLabel: bi("nums · số nguyên từ 1 đến 100", "nums · integers from 1 to 100"),
    extraParams: [],
    statement: bi(
      "Với mỗi đoạn liên tiếp, lấy số lớn nhất chia cho số nhỏ nhất. Cộng tất cả các tỉ số.",
      "For every contiguous subarray, divide the largest value by the smallest. Sum all the ratios.",
    ),
    approach: [
      bi(
        "Giữ đầu trái cố định, dịch đầu phải từng ô.",
        "Fix the left endpoint and extend the right endpoint one cell at a time.",
      ),
      bi(
        "Mỗi lần thêm một số, chỉ cần so sánh nó với min và max đang có.",
        "Compare each new number with the running minimum and maximum.",
      ),
      bi(
        "Cộng max / min sau mỗi lần mở rộng. Đổi đầu trái rồi đặt lại cả min và max.",
        "Add max / min after each extension. Reset both values when the left endpoint changes.",
      ),
    ],
    complexity: {
      time: "O(n²)",
      space: "O(1)",
      note: bi(
        "Có n(n + 1)/2 đoạn. Sau 1.200 bước, hình chuyển tới tổng cuối.",
        "There are n(n + 1)/2 subarrays. After 1,200 steps the replay jumps to the final sum.",
      ),
    },
    code,
    debugMode: "line-by-line",
    liveArgs,
    builder,
  },
};
