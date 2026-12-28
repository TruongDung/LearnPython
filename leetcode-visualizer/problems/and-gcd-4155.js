"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const code = `from math import gcd

class Solution:
    def countSubarrays(self, nums):
        groups = []
        total = 0

        for right, x in enumerate(nums):
            nxt = [(x, x, 1)]
            total += 1

            for bits, divisor, count in groups:
                mask = bits & x
                common = gcd(divisor, x)

                if mask == common:
                    total += count

                a, g, size = nxt[-1]
                if a == mask and g == common:
                    nxt[-1] = (a, g, size + count)
                else:
                    nxt.append((mask, common, count))

            groups = nxt

        return total`.split("\n");

const titles = {
  5: bi("Chưa có đoạn nào", "No ranges yet"),
  6: bi("Bắt đầu đếm từ 0", "Start the count at zero"),
  8: bi("Chọn đầu phải", "Choose the right endpoint"),
  9: bi("Tạo đoạn chỉ chứa x", "Start with x alone"),
  10: bi("Một phần tử luôn có AND = GCD", "A singleton always has AND = GCD"),
  12: bi("Nối x vào nhóm trước", "Extend a previous group with x"),
  13: bi("Giữ các bit cùng bằng 1", "Keep only shared 1 bits"),
  14: bi("Cập nhật ước chung lớn nhất", "Update the greatest common divisor"),
  16: bi("AND và GCD có bằng nhau?", "Does AND equal GCD?"),
  17: bi("Cộng số đoạn trong nhóm", "Count every range in this group"),
  19: bi("Đọc nhóm cuối vừa lưu", "Read the last saved group"),
  20: bi("Trùng cả AND và GCD?", "Same AND and GCD as the last group?"),
  21: bi("Gộp nhóm, giữ đủ số đoạn", "Merge groups and keep their full count"),
  23: bi("Lưu một nhóm mới", "Save a separate group"),
  25: bi("Giữ các nhóm cho lượt sau", "Save the groups for the next turn"),
  27: bi("Số đoạn có AND bằng GCD", "Ranges with equal AND and GCD"),
};

function liveArgs(nums) {
  if (
    !Array.isArray(nums) ||
    !nums.length ||
    nums.length > 100000 ||
    !nums.every((x) => Number.isInteger(x) && x >= 1 && x <= 1e9)
  )
    throw new RangeError("#4155 · 1 ≤ n ≤ 100000 · 1 ≤ nums[i] ≤ 10⁹");
  return [nums];
}

function builder(input) {
  const [nums] = liveArgs(input);
  const n = nums.length;
  const { events, answer, trace } = runTrace({
    code: code.join("\n"),
    method: "countSubarrays",
    args: [nums],
    engine: "native",
    captureFrames: false,
    maxEvents: 1200,
    summarizeLocals: n > 10 ? { nums: 0 } : {},
  });
  const width = nums.some((x) => x >= 1000000) ? 4 : 6;
  let nextLeft = 0,
    low,
    high;
  const history = [];
  const steps = events.map(({ line, locals: l, branch, returning: final }) => {
    const complete = final || (line === 8 && !branch);
    const right = complete ? n - 1 : (l.right ?? null);
    const single = line === 9 || line === 10;
    const extend = line >= 12 && line <= 23 && (line !== 12 || branch);
    // Groups are ordered shortest first. A group of size k accounts for
    // k consecutive left endpoints, all ending at the same right index.
    if (line === 9) nextLeft = right - 1;
    if (line === 12 && branch) {
      high = nextLeft;
      low = high - l.count + 1;
      nextLeft = low - 1;
    }
    const mask = single ? l.x : extend && line >= 13 ? l.mask : null;
    const common = single ? l.x : extend && line >= 14 ? l.common : null;
    const checked = single ? line === 10 : extend && line >= 16;
    const accepted = checked && mask === common;
    const size = single ? 1 : extend ? l.count : null;
    const lo = single ? right : extend ? low : null;
    const hi = single ? right : extend ? high : null;
    const added = line === 10 || line === 17;
    const record = added || (line === 16 && !branch);
    if (record) {
      history.push({ lo, hi, right, mask, common, size });
      if (history.length > 6) history.shift();
    }
    const start = Math.max(0, (right ?? 0) - width + 1);
    const columns = nums.slice(start, start + width).map((value, k) => ({ index: start + k, value }));
    const vars = Object.entries(l).map(([name, value]) => ({ name, value, rawValue: value }));
    const saved = line === 25 || complete;
    const groups = saved ? l.groups : line >= 9 ? l.nxt : [];
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      vars,
      final,
      note: bi("", ""),
      title: complete
        ? titles[27]
        : line === 12 && !branch
          ? bi("Đã nối hết các nhóm", "All groups extended")
          : titles[line],
      walkView: {
        id: 4155,
        line,
        n,
        columns,
        complete,
        final,
        right,
        lo,
        hi,
        size,
        mask,
        common,
        checked,
        accepted,
        added,
        prior: extend ? { bits: l.bits, divisor: l.divisor } : null,
        total: l.total ?? 0,
        history: final && trace.truncated ? [] : history.slice(),
        groups: groups.slice(-4),
        groupCount: groups.length,
        previousSize: line === 21 ? l.size : null,
        milestone: record || line === 21,
        skipped: final && trace.truncated,
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Number of Subarrays With Bitwise AND Equal to GCD I";
module.exports = {
  4155: {
    id: 4155,
    slug: "number-of-subarrays-with-bitwise-and-equal-to-gcd-i",
    difficulty: "medium",
    title: bi(title, title),
    titleVi: bi("Đếm mảng con có AND bằng ước chung lớn nhất I", title),
    category: { key: "array", vi: "Mảng", en: "Array" },
    tags: [
      { key: "bit-manipulation", vi: "Thao tác bit", en: "Bit Manipulation" },
      { key: "number-theory", vi: "Lý thuyết số", en: "Number Theory" },
      { key: "dp", vi: "Quy hoạch động", en: "Dynamic Programming" },
    ],
    inputKind: "positive",
    defaultInput: [2, 6, 3],
    extraParams: [],
    inputLabel: bi("nums · số nguyên dương", "nums · positive integers"),
    statement: bi(
      "Đếm các đoạn liên tiếp khác rỗng có phép AND theo bit bằng ước chung lớn nhất (GCD). Mỗi cặp đầu mút được tính riêng.",
      "Count nonempty contiguous ranges whose bitwise AND equals their greatest common divisor (GCD). Different endpoints count separately.",
    ),
    approach: [
      bi(
        "Một số đứng riêng luôn hợp lệ. Khi nối thêm x, chỉ các bit 1 chung còn lại. GCD mới là gcd(GCD cũ, x).",
        "Every singleton qualifies. Extending by x keeps the shared 1 bits and updates the divisor to gcd(previous GCD, x).",
      ),
      bi(
        "Các đoạn cùng đầu phải và cùng cặp (AND, GCD) sẽ thay đổi giống nhau khi nối thêm một số. Lưu chúng thành một nhóm k đoạn.",
        "Ranges ending at the same index with identical (AND, GCD) evolve together. Store their count k in a single group.",
      ),
      bi(
        "Nếu AND = GCD thì cộng cả k đoạn. Gộp hai nhóm liền nhau khi cả hai giá trị trùng nhau.",
        "When AND equals GCD, add all k ranges. Merge adjacent groups when both values agree.",
      ),
    ],
    complexity: {
      time: "O(n log²(M + 1))",
      space: "O(log(M + 1))",
      note: bi(
        "M = max(nums). Mỗi lần đổi nhóm, AND mất ít nhất một bit 1 hoặc GCD giảm ít nhất một nửa. Tính cả chi phí GCD. Sau 1.200 bước sẽ hiện tổng cuối.",
        "M = max(nums). Each change drops a set bit or at least halves the GCD. Time includes the cost of gcd. After 1,200 steps the replay jumps to the total.",
      ),
    },
    code,
    debugMode: "line-by-line",
    builder,
    liveArgs,
  },
};
