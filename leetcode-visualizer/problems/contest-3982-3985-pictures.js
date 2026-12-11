'use strict';

const { define, parseArguments } = require('./catalog-lesson');

const bi = (vi, en) => ({ vi, en });

const lineLabels = {
  3982: {
    5: ['Duyệt nums', 'Scan nums'],
    9: ['Lấy chữ số cuối', 'Read the last digit'],
    10: ['Bỏ chữ số cuối', 'Drop the last digit'],
    11: ['Cập nhật min', 'Update min'],
    12: ['Cập nhật max', 'Update max'],
    15: ['Tính max − min', 'Compute max − min'],
    18: ['Thay tổng bằng số mới', 'Replace the sum'],
    20: ['Cộng số đồng hạng', 'Add the tied number'],
  },
  3984: {
    9: ['Tìm ước nguyên tố', 'Find a prime factor'],
    10: ['Ghi nhận k', 'Save candidate k'],
    15: ['Thử từng k', 'Try each k'],
    18: ['Cộng cho Alice hoặc Bob', 'Score for Alice or Bob'],
    20: ['Cập nhật đoạn đang xét', 'Update the current subarray'],
    22: ['Lưu điểm tốt nhất của k', 'Save the best score for k'],
    24: ['Lưu k thắng', 'Save the winning k'],
  },
  3985: {
    11: ['Duyệt các tâm', 'Scan centers'],
    14: ['Tìm tâm gương', 'Find the mirror center'],
    15: ['Dùng lại bán kính', 'Reuse the radius'],
    17: ['So hai đầu', 'Compare both ends'],
    19: ['Mở rộng một bước', 'Expand by one'],
    22: ['Cập nhật biên phải', 'Update the right edge'],
    23: ['Đọc đoạn trong nums', 'Read the subarray in nums'],
    24: ['Lấy hiệu hai tổng tiền tố', 'Subtract the two prefix sums'],
    26: ['Lưu tổng lớn nhất', 'Save the largest sum'],
  },
};

function describeSteps(id, steps) {
  for (const step of steps) {
    const [line] = step.codeLines;
    const label = lineLabels[id][line];
    if (label) step.title = bi(`Dòng ${line} · ${label[0]}`, `Line ${line} · ${label[1]}`);
  }
}

const digitCode = [
  'class Solution:',
  '    def maxDigitRange(self, nums):',
  '        best_range = -1',
  '        answer = 0',
  '        for i, x in enumerate(nums):',
  '            remaining = x',
  '            lo, hi = 9, 0',
  '            while True:',
  '                digit = remaining % 10',
  '                remaining //= 10',
  '                lo = min(lo, digit)',
  '                hi = max(hi, digit)',
  '                if remaining == 0:',
  '                    break',
  '            spread = hi - lo',
  '            if spread > best_range:',
  '                best_range = spread',
  '                answer = x',
  '            elif spread == best_range:',
  '                answer += x',
  '        return answer',
];

const gameCode = [
  'from math import isqrt',
  '',
  'class Solution:',
  '    def run(self, nums):',
  '        candidates = {2}',
  '        for x in nums:',
  '            number = x',
  '            while number > 1:',
  '                p = next((d for d in range(2, isqrt(number) + 1) if number % d == 0), number)',
  '                candidates.add(p)',
  '                while number % p == 0:',
  '                    number //= p',
  '        best = None',
  '        chosen = 2',
  '        for k in sorted(candidates):',
  '            current = score = None',
  '            for i, x in enumerate(nums):',
  '                signed = x if x % k == 0 else -x',
  '                restart = current is None or current < 0',
  '                current = signed if restart else current + signed',
  '                if score is None or current > score:',
  '                    score = current',
  '            if best is None or score > best:',
  '                best, chosen = score, k',
  '        return (best * chosen) % 1000000007',
];

const palindromeCode = [
  'from itertools import accumulate',
  '',
  'class Solution:',
  '    def run(self, nums):',
  '        prefix = list(accumulate(nums, initial=0))',
  '        cells = [None] * (2 * len(nums) + 1)',
  '        cells[1::2] = nums',
  '        radius = [0] * len(cells)',
  '        center = right = 0',
  '        best = 0',
  '        for i in range(len(cells)):',
  '            r = 0',
  '            if i < right:',
  '                mirror = 2 * center - i',
  '                r = min(radius[mirror], right - i)',
  '            while i - r - 1 >= 0 and i + r + 1 < len(cells):',
  '                if cells[i - r - 1] != cells[i + r + 1]:',
  '                    break',
  '                r += 1',
  '            radius[i] = r',
  '            if i + r > right:',
  '                center, right = i, i + r',
  '            left, end = (i - r) // 2, (i + r) // 2',
  '            total = prefix[end] - prefix[left]',
  '            if total > best:',
  '                best = total',
  '        return best',
];

function decomposeDigits(run) {
  let index = null;
  let consumed = 0;
  let lo = null;
  let hi = null;
  for (const step of run.steps) {
    const { line, locals, branch } = step.catalogLessonView;
    if (line === 5 && branch) {
      index = locals.i;
      consumed = 0;
      lo = hi = null;
    }
    if (line === 9) consumed += 1;
    if (line === 11) lo = locals.lo;
    if (line === 12) hi = locals.hi;

    step.contest398xView = {
      id: 3982, index, consumed, lo, hi,
      bestRange: locals.best_range,
      answer: locals.answer,
      remaining: index != null && line >= 6 ? locals.remaining : null,
      spread: line >= 15 ? locals.spread : null,
      event: line === 5 && branch ? 'number' : line === 9 ? 'digit' : '',
    };
  }
}

function scoreIntervals(run) {
  const candidates = new Set();
  let k = null;
  let index = null;
  let signedThrough = -1;
  let active = null;
  let leading = null;
  let champion = null;
  for (const step of run.steps) {
    const { line, locals, branch } = step.catalogLessonView;
    if (line === 5) candidates.add(2);
    if (line === 10) candidates.add(locals.p);
    if (line === 15 && branch) {
      k = locals.k;
      index = active = leading = null;
      signedThrough = -1;
    }
    if (line === 17 && branch) index = locals.i;
    if (line === 18) signedThrough = index;
    if (line === 20) {
      const start = locals.restart ? index : active.start;
      active = { start, end: index, score: locals.current };
    }
    if (line === 22) leading = active;
    if (line === 24) champion = { ...leading, k };

    step.contest398xView = {
      id: 3984, k, index, signedThrough, active, leading, champion,
      discovered: line === 10 ? locals.p : null,
      trial: k === null && line >= 7 && line <= 12 ? locals.x : null,
      number: k === null && line >= 7 && line <= 12 ? locals.number : null,
      remainder: line === 18 ? locals.x % k : null,
      restart: line === 19 || line === 20 ? locals.restart : null,
      candidates: k === null || line === 15 && branch ? [...candidates].sort((a, b) => a - b) : undefined,
      event: line === 15 && branch ? 'divisor' : line === 18 ? 'signed' : line === 10 ? 'factor' : '',
    };
  }
}

function mirrorIntervals(run, nums) {
  let index = null;
  let radius = 0;
  let mirror = null;
  let compared = null;
  let window = null;
  let total = null;
  let champion = null;
  const count = 2 * nums.length + 1;
  for (const step of run.steps) {
    const { line, locals, branch } = step.catalogLessonView;
    if (line === 11 && branch) {
      index = locals.i;
      radius = 0;
      mirror = compared = window = total = null;
    }
    if (line === 14) mirror = locals.mirror;
    if (line === 15 || line === 19) radius = locals.r;
    if (line === 16) compared = null;
    if (line === 17) compared = { left: index - radius - 1, right: index + radius + 1, match: !branch };
    if (line === 23) window = { start: locals.left, end: locals.end - 1 };
    if (line === 24) total = locals.total;
    if (line === 26) champion = { ...window, score: locals.best };

    const expandedPair = line === 19 && compared?.left % 2 === 1;
    step.contest398xView = {
      id: 3985, index, radius, mirror, compared, window, total, champion,
      edge: line === 16 && !branch,
      outer: locals.center > 0 && locals.right < count ? { center: locals.center, right: locals.right } : null,
      prefix: total == null ? null : {
        from: locals.prefix[window.start],
        to: locals.prefix[window.end + 1],
      },
      event: line === 11 && branch ? 'center' : line === 15 && radius > 0 ? 'mirror' : expandedPair ? 'expand' : '',
    };
  }
}

function install(lesson, { code, project, limits, maxEvents, summarize, statement, approach, complexity, focus }) {
  const entry = lesson.__catalog;
  const [min, max, maxArrayLength] = limits;
  const tracer = define(entry.id, entry.title, entry.group, entry.sample, entry.expected, code.join('\n'), {
    maxArrayLength,
    teaching: { ...entry.teaching, focus },
    traceOptions: { maxEvents, summarizeLocals: { nums: 0, ...summarize } },
  });
  const read = input => {
    const args = parseArguments(input, { ...entry, maxArrayLength });
    const [nums] = args;
    if (!Array.isArray(nums) || !nums.length ||
        !nums.every(x => Number.isSafeInteger(x) && x >= min && x <= max)) {
      throw new TypeError(`nums: 1–${maxArrayLength} số nguyên / integers (${min}–${max}).`);
    }
    return args;
  };

  Object.assign(lesson, {
    code, statement, approach, complexity, liveArgs: read, debugMode: 'line-by-line',
    builder(input) {
      const args = read(input);
      const run = tracer.builder(input);
      project(run, args[0]);
      describeSteps(entry.id, run.steps);
      return run;
    },
  });
}

function attachContestPictures(lessons) {
  lessons[3984].tags = [
    ...(lessons[3984].tags || []),
    { key: 'kadane', vi: 'Kadane', en: 'Kadane' },
  ];
  lessons[3985].tags = [
    ...(lessons[3985].tags || []),
    lessons[3985].category,
    { key: 'prefix-sum', vi: 'Tổng tiền tố', en: 'Prefix Sum' },
  ];
  lessons[3985].category = { key: 'palindrome', vi: 'Palindrome', en: 'Palindrome' };
  install(lessons[3982], {
    code: digitCode, project: decomposeDigits, limits: [0, 100000, 100], maxEvents: 8000,
    focus: ['remaining', 'digit', 'lo', 'hi', 'spread', 'best_range', 'answer'],
    statement: bi('Cộng các số có khoảng cách chữ số lớn nhất.',
      'Sum the numbers with the largest difference between their maximum and minimum digits.'),
    approach: [bi('Bóc chữ số từ phải sang trái. Kỷ lục mới thay tổng; đồng hạng thì cộng thêm.',
      'Peel off digits from right to left. A new record replaces the sum; a tie adds to it.')],
    complexity: { time: 'O(n · d)', space: 'O(1)', note: bi('d là số chữ số tối đa.', 'd is the maximum digit count.') },
  });
  install(lessons[3984], {
    code: gameCode, project: scoreIntervals, limits: [1, 1000000, 80], maxEvents: 60000,
    focus: ['number', 'p', 'k', 'signed', 'current', 'score', 'best', 'chosen'],
    summarize: { candidates: 0 },
    statement: bi('Chọn k ≥ 2 và một đoạn liên tiếp để tối đa điểm Alice − Bob. Nếu bằng điểm, chọn k nhỏ hơn.',
      'Choose k ≥ 2 and a contiguous subarray to maximize Alice − Bob. Break ties with the smaller k.'),
    approach: [bi('Chỉ cần thử 2 và các ước nguyên tố: thay một k hợp số bằng ước nguyên tố của nó chỉ có thể tăng điểm.',
      'Try 2 and the prime factors: replacing a composite k with one of its prime divisors can only improve the score.')],
    complexity: { time: 'O(Σ√nums[i] + n · P)', space: 'O(P)', note: bi('P là số k được thử.', 'P is the number of candidates.') },
  });
  install(lessons[3985], {
    code: palindromeCode, project: mirrorIntervals, limits: [1, 1000000000, 80], maxEvents: 6000,
    focus: ['i', 'r', 'mirror', 'right', 'left', 'end', 'total', 'best'],
    summarize: { cells: 0, radius: 0 },
    statement: bi('Tìm đoạn đối xứng liên tiếp có tổng lớn nhất.',
      'Find the contiguous palindromic subarray with the largest sum.'),
    approach: [bi('Manacher dùng lại bán kính ở tâm gương. Mọi số đều dương, nên chỉ cần tính tổng đoạn rộng nhất của mỗi tâm.',
      'Manacher reuses the mirror center’s radius. All numbers are positive, so only the widest palindrome at each center needs a sum.')],
    complexity: { time: 'O(n)', space: 'O(n)', note: bi('Không tính lịch sử debug.', 'Excludes replay history.') },
  });
}

module.exports = { attachContestPictures };
