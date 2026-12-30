"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });

const code = `from math import isqrt

class Solution:
    def longestGoodSubsequence(self, nums):
        limit = max(1, max(nums) - min(nums))
        prime = bytearray([1]) * (limit + 1)
        prime[0] = prime[1] = 0

        for p in range(2, isqrt(limit) + 1):
            if prime[p]:
                start = p * p
                count = (limit - start) // p + 1
                prime[start::p] = bytes(count)

        n = len(nums)
        dp = [1] * n

        for i in range(1, n):
            for j in range(i):
                gap = abs(nums[i] - nums[j])
                if prime[gap]:
                    dp[i] = max(dp[i], dp[j] + 1)

        return max(dp)`.split("\n");

const titles = {
  5: bi("Hiệu lớn nhất cần xét", "Upper bound on differences"),
  6: bi("Khởi tạo sàng", "Initialize the sieve"),
  7: bi("Loại 0 và 1", "Cross out 0 and 1"),
  9: bi("Chọn ước thử", "Choose a divisor"),
  10: bi("p còn trong sàng?", "Is p still marked?"),
  11: bi("Bắt đầu từ p²", "Start at p²"),
  12: bi("Đếm các bội cần loại", "Count multiples to remove"),
  13: bi("Gạch các bội của p", "Cross out multiples of p"),
  15: bi("Sàng hoàn tất", "Sieve complete"),
  16: bi("Mỗi số tự tạo một dãy dài 1", "Each value starts a length-one sequence"),
  18: bi("Chọn điểm kết thúc i", "Choose endpoint i"),
  19: bi("Thử nối từ j", "Try extending from j"),
  20: bi("Tính hiệu tuyệt đối", "Find the absolute difference"),
  21: bi("Hiệu là số nguyên tố?", "Is the difference prime?"),
  22: bi("Giữ dãy dài nhất kết thúc tại i", "Keep the longest sequence ending at i"),
  24: bi("Dãy con dài nhất", "Longest subsequence"),
};

function liveArgs(nums) {
  if (
    !Array.isArray(nums) ||
    nums.length < 2 ||
    nums.length > 1000 ||
    !nums.every((x) => Number.isInteger(x) && x >= 1 && x <= 10000000)
  )
    throw new RangeError("#4141 · 2 ≤ n ≤ 1000 · 1 ≤ nums[i] ≤ 10⁷");
  return [nums];
}

// Only the illustration needs a witness. Walk backwards through Python's
// completed DP row, including when the line replay has hit its event budget.
function witness(nums, dp, end, isPrime) {
  const path = [end];
  for (let j = end - 1; j >= 0 && dp[end] > 1; j--) {
    if (dp[j] + 1 === dp[end] && isPrime(Math.abs(nums[end] - nums[j]))) {
      path.push(j);
      end = j;
    }
  }
  return path.reverse();
}

function builder(input) {
  const [nums] = liveArgs(input);
  const { events, answer, trace } = runTrace({
    code: code.join("\n"),
    method: "longestGoodSubsequence",
    args: [nums],
    engine: "native",
    maxEvents: 1200,
    captureFrames: false,
    summarizeLocals: { nums: 0, prime: 12 },
  });
  const cache = new Map();
  function isPrime(x) {
    if (!cache.has(x)) {
      let ok = x >= 2;
      for (let p = 2; p * p <= x && ok; p++) if (x % p === 0) ok = false;
      cache.set(x, ok);
    }
    return cache.get(x);
  }
  const n = nums.length;
  let rejectedAt = -1;
  const steps = events.map(({ line, locals: l, branch, returning }, index) => {
    const final = returning,
      skipped = final && trace.truncated;
    const dp = l.dp;
    const scanning = line >= 18 && line <= 22;
    const i = scanning && (line !== 18 || branch) ? l.i : null;
    const j = line >= 19 && line <= 22 && (line !== 19 || branch) ? l.j : null;
    const gap = line >= 20 && line <= 22 ? l.gap : null;
    const valid = line === 21 ? branch : line === 22 ? true : null;
    const old = line === 22 ? events[index - 1].locals.dp[i] : null;
    const best = dp ? Math.max(...dp) : null;
    const path = final
      ? witness(nums, dp, dp.indexOf(best), isPrime)
      : i == null
        ? []
        : witness(nums, dp, j != null && line !== 22 ? j : i, isPrime);

    // Keep both endpoints visible for long jumps. Only join consecutive
    // members of the actual witness, never across an omitted segment.
    const focus = final ? path.at(-1) : (i ?? 0);
    const start = Math.max(0, Math.min(n - 6, focus - 4));
    const shown = Array.from({ length: Math.min(n, 6) }, (_, k) => start + k);
    if (j != null && j < start) shown[0] = j;
    if (final && n > 6) {
      const chosen = path.slice(-6);
      for (let k = shown.length - 1; k >= 0 && chosen.length < 6; k--)
        if (!chosen.includes(shown[k])) chosen.push(shown[k]);
      shown.splice(0, shown.length, ...chosen.sort((a, b) => a - b));
    }
    const columns = shown.map((k) => ({ index: k, value: nums[k], length: dp?.[k] ?? null }));
    const edges = [];
    if (line === 5) {
      for (let k = 1; k < shown.length; k++) {
        const delta = Math.abs(nums[k] - nums[k - 1]);
        edges.push({ from: k - 1, to: k, gap: delta, valid: isPrime(delta) });
      }
    } else {
      for (let k = 1; k < path.length; k++) {
        const from = path[k - 1],
          to = path[k];
        if (shown.includes(from) && shown.includes(to) && !(from === j && to === i))
          edges.push({ from, to, gap: Math.abs(nums[to] - nums[from]), valid: true });
      }
      if (j != null) edges.push({ from: j, to: i, gap, valid, active: true });
    }
    const reject = valid === false && rejectedAt !== i;
    if (reject) rejectedAt = i;
    const title =
      line === 18 && !branch
        ? bi("Đã xét hết mảng", "Finished the array")
        : line === 19 && !branch
          ? bi("Chốt độ dài tại i", "Finish this endpoint")
          : titles[line];
    const variables = { ...l };
    if (dp && dp.length > 12) {
      delete variables.dp;
      if (i != null) variables["dp[i]"] = dp[i];
      if (j != null) variables["dp[j]"] = dp[j];
    }
    if (valid != null) variables["prime[gap]"] = Number(valid);
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      final,
      title,
      note: bi("", ""),
      vars: Object.entries(variables).map(([name, value]) => ({ name, value, rawValue: value })),
      walkView: {
        id: 4141,
        line,
        n,
        columns,
        edges,
        final,
        skipped,
        best,
        i,
        j,
        gap,
        valid,
        old,
        limit: l.limit,
        sieve: l["list(prime)[:12]"],
        p: line >= 9 && line <= 13 ? l.p : null,
        milestone: line === 15 || line === 16 || reject || (line === 22 && dp[i] > old),
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Longest Subsequence With Prime Differences II";
module.exports = {
  4141: {
    id: 4141,
    slug: "longest-subsequence-with-prime-differences-ii",
    difficulty: "medium",
    title: bi(title, title),
    titleVi: bi("Dãy con dài nhất có hiệu nguyên tố", title),
    category: { key: "dp", vi: "Quy hoạch động", en: "Dynamic Programming" },
    tags: [
      { key: "array", vi: "Mảng", en: "Array" },
      { key: "math", vi: "Toán học", en: "Math" },
      { key: "number-theory", vi: "Lý thuyết số", en: "Number Theory" },
    ],
    inputKind: "positive",
    defaultInput: [1, 4, 10, 9, 6],
    extraParams: [],
    inputLabel: bi("nums · 2–1.000 số nguyên dương", "nums · 2–1,000 positive integers"),
    statement: bi(
      "Giữ nguyên thứ tự, chọn nhiều số nhất sao cho hiệu tuyệt đối giữa hai số liên tiếp được chọn là số nguyên tố.",
      "Keep the original order and choose as many numbers as possible with prime absolute differences between consecutive picks.",
    ),
    approach: [
      bi(
        "Sàng các số nguyên tố đến hiệu lớn nhất. Bỏ 0, 1 và các bội từ p².",
        "Sieve up to the largest difference. Remove 0, 1 and multiples starting at p².",
      ),
      bi(
        "dp[i] là độ dài tốt nhất khi kết thúc tại nums[i]. Mỗi số riêng lẻ có độ dài 1.",
        "dp[i] is the longest length ending at nums[i]. Each single value starts at 1.",
      ),
      bi(
        "Nếu |nums[i] − nums[j]| là số nguyên tố, thử nối thêm một số vào dãy kết thúc tại j. Lấy giá trị lớn nhất trong dp.",
        "For a prime difference, try extending the sequence ending at j by one. Return the largest length in dp.",
      ),
    ],
    complexity: {
      time: "O(M log log M + n²)",
      space: "O(M + n)",
      note: bi(
        "M là hiệu lớn nhất. Sau 1.200 bước, hình chuyển tới kết quả đầy đủ.",
        "M is the largest difference. After 1,200 steps the replay jumps to the full result.",
      ),
    },
    code,
    debugMode: "line-by-line",
    liveArgs,
    builder,
  },
};
