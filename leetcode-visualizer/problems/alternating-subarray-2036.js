'use strict';

const { define, parseArguments } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });
const CODE = [
  'class Solution:',
  '    def maximumAlternatingSubarraySum(self, nums):',
  '        plus, minus, best = None, None, None',
  '        for i, x in enumerate(nums):',
  '            extend = None if minus is None else minus + x',
  '            subtract = None if plus is None else plus - x',
  '            restart = extend is None or x >= extend',
  '            plus = x if restart else extend',
  '            minus = subtract',
  '            if best is None or plus > best:',
  '                best = plus',
  '            if minus is not None and minus > best:',
  '                best = minus',
  '        return best',
];

const LINES = {
  3: ['init', 'Khởi tạo', 'Initialize'],
  4: ['select', 'Chọn ô i', 'Select cell i'],
  5: ['extend', 'Thử nối dấu +', 'Try appending +'],
  6: ['subtract', 'Thử nối dấu −', 'Try appending −'],
  7: ['restart', 'So sánh hai cách kết thúc bằng +', 'Compare two ways to end with +'],
  8: ['plus', 'Cập nhật đoạn kết thúc bằng +', 'Update the segment ending with +'],
  9: ['minus', 'Cập nhật đoạn kết thúc bằng −', 'Update the segment ending with −'],
  10: ['compare-plus', 'So đoạn + với đoạn tốt nhất', 'Compare the + segment with the best'],
  11: ['record-plus', 'Lưu đoạn tốt nhất', 'Save the best segment'],
  12: ['compare-minus', 'So đoạn − với đoạn tốt nhất', 'Compare the − segment with the best'],
  13: ['record-minus', 'Lưu đoạn tốt nhất', 'Save the best segment'],
  14: ['done', 'Kết quả', 'Result'],
};

function attachAlternatingSubarray(lesson) {
  const entry = lesson.__catalog;
  const traced = define(2036, entry.title, 'dp', entry.sample, entry.expected, CODE.join('\n'), {
    teaching: { ...entry.teaching, focus: ['plus', 'minus', 'best'] },
  });
  const read = input => {
    const args = parseArguments(input, entry);
    const [nums] = args;
    if (!Array.isArray(nums) || !nums.length ||
        nums.some(value => !Number.isSafeInteger(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER / nums.length)) {
      throw new RangeError('2036: nums cần ít nhất một số nguyên và tổng tuyệt đối phải nằm trong giới hạn số nguyên an toàn / nums must be a nonempty integer array with safe sums.');
    }
    return args;
  };
  Object.assign(lesson, {
    code: CODE, liveArgs: read, debugMode: 'line-by-line',
    statement: bi('Chọn một đoạn liên tiếp không rỗng. Tổng có dấu +, −, +, −… từ đầu đoạn.',
      'Choose a nonempty contiguous subarray. Its signs alternate +, −, +, −… from the start.'),
    approach: [
      bi('Kết thúc bằng +: bắt đầu tại x hoặc nối +x sau đoạn kết thúc bằng −.',
        'End with +: start at x or append +x to the previous − segment.'),
      bi('Kết thúc bằng −: nối −x sau đoạn kết thúc bằng +.', 'End with −: append −x to the previous + segment.'),
    ],
    complexity: { time: 'O(n)', space: 'O(1)', note: bi('Không tính lịch sử debug.', 'Excludes debug history.') },
  });
  lesson.builder = input => {
    const args = read(input);
    const [nums] = args;
    const run = traced.builder(JSON.stringify(args));
    let i = null;
    let plus = null;
    let minus = null;
    let best = null;
    let previous = null;
    let candidates = null;
    const segment = (start, end, sum) => ({ start, end, sum });
    for (const step of run.steps) {
      const { line, locals, branch } = step.catalogLessonView;
      let [event, vi, en] = LINES[line];
      if (event === 'select') {
        if (branch) {
          i = locals.i;
          previous = { plus, minus };
          candidates = { x: locals.x };
        } else {
          event = 'end-loop';
          vi = 'Đã quét hết mảng';
          en = 'End of scan';
        }
      } else if (event === 'extend') {
        candidates.extend = locals.extend;
      } else if (event === 'subtract') {
        candidates.subtract = locals.subtract;
      } else if (event === 'restart') {
        candidates.restart = locals.restart;
      } else if (event === 'plus') {
        plus = segment(locals.restart ? i : previous.minus.start, i, locals.plus);
      } else if (event === 'minus') {
        minus = locals.minus === null ? null : segment(previous.plus.start, i, locals.minus);
      } else if (event === 'record-plus' || event === 'record-minus') {
        best = event === 'record-plus' ? plus : minus;
      }
      const done = event === 'done' || event === 'end-loop';
      step.alternating2036View = {
        nums, i: done ? null : i, event, plus, minus, best,
        candidates: done || !candidates ? null : { ...candidates },
        previous: done ? null : previous,
        comparison: event === 'compare-plus' || event === 'compare-minus' ? branch : null,
      };
      step.title = bi(`Dòng ${line} · ${vi}`, `Line ${line} · ${en}`);
    }
    return run;
  };
}

module.exports = { attachAlternatingSubarray };
