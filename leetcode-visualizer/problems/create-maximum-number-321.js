'use strict';

const { runTrace } = require('./wasm-picture-trace');
const program = [
  ['class Solution:'],
  ['    def maxNumber(self, nums1, nums2, k):'],
  ['        def pick(nums, size):', 'Chọn chữ số bằng stack', 'Pick digits with a stack'],
  ['            drop = len(nums) - size', 'Số chữ số được bỏ', 'Count allowed drops'],
  ['            stack = []', 'Tạo stack rỗng', 'Start an empty stack'],
  ['            for p, digit in enumerate(nums):', 'Đọc chữ số', 'Read a digit'],
  ['                while drop and stack and stack[-1] < digit:', 'Bỏ đỉnh stack?', 'Drop the top digit?'],
  ['                    stack.pop()', 'Bỏ chữ số nhỏ hơn', 'Pop the smaller digit'],
  ['                    drop -= 1', 'Bớt một lượt bỏ', 'Spend one drop'],
  ['                stack.append(digit)', 'Đưa vào stack', 'Push the digit'],
  ['            return stack[:size]', 'Giữ đủ chữ số', 'Keep the requested digits'],
  ['        best = []', 'Khởi tạo kết quả', 'Start the best number'],
  ['        lo = max(0, k - len(nums2))', 'Ít nhất từ A', 'Minimum from A'],
  ['        hi = min(k, len(nums1))', 'Nhiều nhất từ A', 'Maximum from A'],
  ['        for take in range(lo, hi + 1):', 'Chia k cho A và B', 'Split k between A and B'],
  ['            a = pick(nums1, take)', 'Đã chọn từ A', 'Picked from A'],
  ['            b = pick(nums2, k - take)', 'Đã chọn từ B', 'Picked from B'],
  ['            merged = []', 'Bắt đầu ghép', 'Start merging'],
  ['            i = j = 0', 'Đặt hai con trỏ', 'Place both pointers'],
  ['            while len(merged) < k:', 'Còn chỗ để ghép?', 'Room for another digit?'],
  ['                if a[i:] >= b[j:]:', 'So hai phần còn lại', 'Compare remaining suffixes'],
  ['                    merged.append(a[i])', 'Lấy từ A', 'Take from A'],
  ['                    i += 1', 'Tiến con trỏ A', 'Advance A'],
  ['                else:', 'B lớn hơn', 'B is larger'],
  ['                    merged.append(b[j])', 'Lấy từ B', 'Take from B'],
  ['                    j += 1', 'Tiến con trỏ B', 'Advance B'],
  ['            if merged > best:', 'So với số lớn nhất', 'Compare with the best'],
  ['                best = merged', 'Cập nhật số lớn nhất', 'Update the best'],
  ['        return best', 'Số lớn nhất', 'Maximum number'],
];
const code = program.map(([source]) => source);

function digits(input, label) {
  const parts = String(input ?? '').split(',').map(value => value.trim());
  if (parts.some(value => !/^[0-9]$/.test(value))) {
    throw new Error('#321 · ' + label + ' cần chữ số 0–9 cách nhau bằng dấu phẩy / Enter comma-separated digits 0–9.');
  }
  return parts.map(Number);
}

function liveArgs(input, params = {}) {
  const a = digits(input, 'nums1');
  const b = digits(params.nums2 ?? '9,1,2,5,8,3', 'nums2');
  const k = Number(params.k ?? 5);
  if (!Number.isInteger(k) || k < 1 || k > a.length + b.length) {
    throw new Error('#321 · 1 ≤ k ≤ len(nums1) + len(nums2)');
  }
  return [a, b, k];
}

function builder(input, params) {
  const args = liveArgs(input, params);
  const [nums1, nums2, k] = args;
  if (nums1.length + nums2.length > 14) {
    throw new Error('#321 · Minh họa tối đa 14 chữ số / Use up to 14 digits total for the visualization.');
  }
  const trace = runTrace({ code: code.join('\n'), method: 'maxNumber', args, maxEvents: 2000, failOnTruncate: true });
  // Track source indices alongside Python values to distinguish equal digits.
  let source, picks, origins, bestOrigins = [], winningSplit = null;
  const steps = trace.events.map(({ line, locals, outer, branch }) => {
    const main = outer?.take != null ? outer : locals;
    const { take, best = [] } = main;
    const end = (line === 6 || line === 15) && !branch;
    const final = line === 29;
    if (line === 15 && branch) {
      source = 'A';
      picks = { A: [], B: [] };
      origins = [];
    }
    if (line === 16) source = 'B';
    const picking = line >= 4 && line <= 11;
    const removed = line === 8 ? picks[source].pop() : null;
    if (line === 10) picks[source].push(locals.p);
    if (line === 11) picks[source].length = locals.size;
    if (line === 22 || line === 25) origins.push(line === 22 ? 'A' : 'B');
    if (line === 28) {
      bestOrigins = origins.slice();
      winningSplit = take;
    }
    const [, vi, en] = program[line - 1];
    const title = end ? ['Kết thúc vòng lặp', 'Loop complete'] : [vi, en];
    const vars = Object.entries(locals).filter(([name]) => !['nums1', 'nums2', 'nums', 'self'].includes(name))
      .map(([name, value]) => ({ name, value: JSON.stringify(value), rawValue: value }));
    return {
      arr: [], highlight: [], mark: [], final, codeLines: [line], vars,
      title: { vi: 'Dòng ' + line + ' · ' + title[0], en: 'Line ' + line + ' · ' + title[1] },
      note: { vi: '', en: '' },
      maximum321View: {
        line, branch, end, nums1, nums2, k, take, best, bestOrigins, winningSplit,
        left: picks?.A.slice() ?? [], right: picks?.B.slice() ?? [],
        picking: picking ? source : null, removed, drop: locals.drop,
        cursor: picking && !end && line !== 11 ? locals.p : null,
        i: line >= 19 ? locals.i : 0, j: line >= 19 ? locals.j : 0,
        merged: line >= 18 ? locals.merged : [], origins: origins?.slice() ?? [],
      },
    };
  });
  return { original: { nums1, nums2, k }, answer: trace.answer, steps };
}

module.exports = { code, liveArgs, builder, debugMode: 'line-by-line' };
