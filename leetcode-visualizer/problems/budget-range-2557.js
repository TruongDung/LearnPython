'use strict';

const { define, parseArguments } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });
const CODE = [
  'from bisect import bisect_right',
  'from itertools import accumulate',
  '',
  'class Solution:',
  '    def maxCount(self, banned, n, maxSum):',
  '        blocked = sorted({x for x in banned if x <= n})',
  '        prefix = list(accumulate(blocked, initial=0))',
  '        lo, hi = 0, n',
  '        while lo < hi:',
  '            mid = (lo + hi + 1) // 2',
  '            blocked_count = bisect_right(blocked, mid)',
  '            blocked_sum = prefix[blocked_count]',
  '            triangle = mid * (mid + 1) // 2',
  '            cost = triangle - blocked_sum',
  '            if cost <= maxSum:',
  '                lo = mid',
  '            else:',
  '                hi = mid - 1',
  '        return lo - bisect_right(blocked, lo)',
];

const EVENTS = {
  6: ['blocked', 'Sắp xếp số cấm', 'Sort banned values'],
  7: ['prefix', 'Cộng dồn số cấm', 'Sum banned values'],
  8: ['start', 'Mở khoảng tìm kiếm', 'Initialize search'],
  9: ['loop', 'Kiểm tra hai biên', 'Check search bounds'],
  10: ['mid', 'Thử mốc giữa', 'Try a midpoint'],
  11: ['count', 'Đếm số cấm', 'Count banned values'],
  12: ['subtract', 'Tổng số cấm', 'Sum of banned values'],
  13: ['triangle', 'Tổng từ 1 đến mid', 'Sum from 1 to mid'],
  14: ['cost', 'Tổng các số được phép', 'Cost of allowed values'],
  15: ['compare', 'So ngân sách', 'Compare with budget'],
  16: ['lower', 'Tăng cận dưới', 'Raise lower bound'],
  18: ['upper', 'Giảm cận trên', 'Lower upper bound'],
  19: ['done', 'Kết quả', 'Result'],
};

function exact(value) {
  return value <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(value) : value.toString();
}

function attachBudgetRange(lesson) {
  const entry = lesson.__catalog;
  const traced = define(2557, entry.title, 'search', entry.sample, entry.expected, CODE.join('\n'), {
    teaching: entry.teaching,
  });
  const read = input => {
    const args = parseArguments(input, entry);
    const [banned, n, budget] = args;
    if (!Array.isArray(banned) || banned.some(value => !Number.isSafeInteger(value) || value < 1) ||
        !Number.isSafeInteger(n) || n < 1 || n > 1e9 || !Number.isSafeInteger(budget) || budget < 0) {
      throw new RangeError('2557: nhập [banned, n, maxSum], 1 ≤ n ≤ 10⁹ / enter [banned, n, maxSum], using positive banned values and a nonnegative integer budget.');
    }
    return args;
  };
  Object.assign(lesson, {
    code: CODE, liveArgs: read, debugMode: 'line-by-line', premium: true,
    tags: [...(lesson.tags ?? []), { key: 'greedy', vi: 'Tham lam', en: 'Greedy' }, { key: 'array', vi: 'Mảng', en: 'Array' }],
    approach: [
      bi('Chọn từ số nhỏ nhất. Tổng đến mid bằng tổng 1…mid trừ các số cấm.', 'Choose the smallest values first. The cost through mid is the sum of 1…mid minus banned values.'),
      bi('Tìm mốc xa nhất còn đủ ngân sách.', 'Find the farthest cutoff within budget.'),
    ],
    complexity: {
      time: 'O(b log(b + 1) + log(n + 1) · log(b + 2))', space: 'O(b)',
      note: bi('b là số phần tử banned.', 'b is the length of banned.'),
    },
  });
  lesson.builder = input => {
    const args = read(input);
    const [banned, n, budget] = args;
    const blocked = [...new Set(banned.filter(value => value <= n))].sort((a, b) => a - b);
    const run = traced.builder(JSON.stringify(args));
    const history = [];
    let trial = null;
    let all = null;
    let cost = null;
    for (const [position, step] of run.steps.entries()) {
      const frame = step.catalogLessonView;
      const { line, locals, branch } = frame;
      const [event, vi, en] = EVENTS[line];
      if (event === 'mid') trial = { mid: locals.mid };
      if (event === 'count') trial.count = locals.blocked_count;
      if (event === 'subtract') trial.bannedSum = locals.blocked_sum;
      if (event === 'triangle') {
        const mid = BigInt(trial.mid);
        all = mid * (mid + 1n) / 2n;
        trial.triangle = exact(all);
      }
      if (event === 'cost') {
        cost = all - BigInt(trial.bannedSum);
        trial.cost = exact(cost);
      }
      if (event === 'compare') {
        trial.fits = branch;
        history.push({ mid: trial.mid, cost: trial.cost, fits: branch, step: position });
      }
      // The Python trace uses JSON numbers. Keep values above 2^53 exact in debug and graphics.
      for (const variable of step.vars) {
        const exactValue = variable.name === 'triangle' ? all : variable.name === 'cost' ? cost : null;
        if (exactValue !== null) {
          variable.value = variable.rawValue = exact(exactValue);
          locals[variable.name] = variable.value;
        }
      }
      step.budgetRange2557View = {
        n, budget, blocked, event, lo: locals.lo ?? null, hi: locals.hi ?? null,
        trial: trial && !step.final ? { ...trial } : null,
        history: [...history], result: step.final ? run.answer : null,
      };
      step.title = bi(`Dòng ${line} · ${vi}`, `Line ${line} · ${en}`);
    }
    return run;
  };
}

module.exports = { attachBudgetRange };
