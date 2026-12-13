'use strict';

const { runTrace } = require('./wasm-picture-trace');

const program = [
  ['from collections import Counter'],
  [''],
  ['class Solution:'],
  ['    def subarraysWithKDistinct(self, nums, k):'],
  ['        a, b = Counter(), Counter()', 'Tạo hai bảng đếm', 'Create two counters'],
  ['        left_a = left_b = ans = 0', 'Đặt hai mép trái', 'Set both left edges'],
  ['        for right, x in enumerate(nums):', 'Dịch mép phải', 'Advance the right edge'],
  ['            a[x] += 1', 'Thêm vào A', 'Add to A'],
  ['            b[x] += 1', 'Thêm vào B', 'Add to B'],
  ['            while len(a) > k:', 'A vượt k?', 'More than k in A?'],
  ['                y = nums[left_a]', 'Đọc ô trái của A', 'Read the left value of A'],
  ['                a[y] -= 1', 'Giảm tần suất trong A', 'Decrement in A'],
  ['                if a[y] == 0:', 'Đã hết giá trị này?', 'Last copy gone?'],
  ['                    del a[y]', 'Xóa khóa khỏi A', 'Delete key from A'],
  ['                left_a += 1', 'Thu hẹp A', 'Shrink A'],
  ['            while len(b) > k - 1:', 'B vượt k − 1?', 'More than k − 1 in B?'],
  ['                y = nums[left_b]', 'Đọc ô trái của B', 'Read the left value of B'],
  ['                b[y] -= 1', 'Giảm tần suất trong B', 'Decrement in B'],
  ['                if b[y] == 0:', 'Đã hết giá trị này?', 'Last copy gone?'],
  ['                    del b[y]', 'Xóa khóa khỏi B', 'Delete key from B'],
  ['                left_b += 1', 'Thu hẹp B', 'Shrink B'],
  ['            added = left_b - left_a', 'Đếm vị trí bắt đầu hợp lệ', 'Count valid starts'],
  ['            ans += added', 'Cộng các đoạn mới', 'Count the new subarrays'],
  ['        return ans', 'Tổng số đoạn', 'Total subarrays'],
];
const code = program.map(([source]) => source);

function liveArgs(input, params = {}) {
  const k = Number(params?.k ?? 2);
  if (!Number.isSafeInteger(k) || k < 1) throw new Error('#992 · k phải là số nguyên dương / k must be a positive integer.');
  if (!Array.isArray(input) || input.some(n => !Number.isSafeInteger(n))) {
    throw new Error('#992 · Nhập mảng số nguyên / Enter an integer array.');
  }
  return [input, k];
}

function builder(input, params) {
  const [nums, k] = liveArgs(input, params);
  if (nums.length > 14) throw new Error('#992 · Minh họa tối đa 14 số / Use at most 14 numbers for replay.');
  const trace = runTrace({ code: code.join('\n'), method: 'subarraysWithKDistinct', args: [nums,k],
    maxEvents: 700, failOnTruncate: true });
  const steps = trace.events.map(({ line, locals, branch }) => {
    const { right = -1, left_a = 0, left_b = 0, ans = 0 } = locals;
    const end = line === 7 && !branch;
    const final = line === 24;
    const ready = line >= 22 || end;
    // Before shrinking finishes, the two pointers need not bound an exact-k interval.
    const exactStarts = ready ? Array.from({ length: left_b - left_a }, (_, i) => left_a + i) : [];
    const freqK = Object.fromEntries(locals.a?.__pairs__ ?? []);
    const freqKm1 = Object.fromEntries(locals.b?.__pairs__ ?? []);
    const [, vi, en] = program[line - 1];
    const vars = Object.entries({...locals, a:freqK, b:freqKm1})
      .filter(([name]) => name !== 'nums' && name !== 'self')
      .map(([name, value]) => ({name, value:JSON.stringify(value), rawValue:value}));
    return {
      title: {vi: 'Dòng ' + line + ' · ' + (end ? 'Đã duyệt hết' : vi),
        en: 'Line ' + line + ' · ' + (end ? 'End of input' : en)},
      arr: [], highlight: [], mark: [], note: {vi:'', en:''}, codeLines: [line], final, vars,
      exactK992View: {
        nums, k, line, end, branch, ready, right, leftK: left_a, leftKm1: left_b,
        freqK, freqKm1, exactStarts, ans, added: ready ? locals.added ?? 0 : null,
      },
    };
  });
  return { original: nums, k, answer: trace.answer, steps };
}

module.exports = { code, debugMode: 'line-by-line', builder, liveArgs };
