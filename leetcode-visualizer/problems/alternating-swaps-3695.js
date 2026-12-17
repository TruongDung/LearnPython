'use strict';

const { parseArguments } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });

const actions = {
  3: bi('Đếm số ô', 'Count positions'),
  4: bi('Mỗi ô là một gốc', 'Each index is a root'),
  5: bi('Mỗi nhóm có một ô', 'Start with singletons'),
  7: bi('Hàm tìm gốc', 'Define root lookup'),
  8: bi('Đã đến gốc chưa?', 'At the root?'),
  9: bi('Rút ngắn đường tới gốc', 'Shorten the path'),
  10: bi('Đi lên nút cha', 'Move to parent'),
  11: bi('Trả về gốc', 'Return root'),
  13: bi('Chọn cặp được đổi', 'Select a swap edge'),
  14: bi('Gốc của u', 'Root of u'),
  15: bi('Gốc của v', 'Root of v'),
  16: bi('Cùng nhóm?', 'Same group?'),
  17: bi('Bỏ qua cặp đã nối', 'Skip connected pair'),
  18: bi('So kích thước nhóm', 'Compare group sizes'),
  19: bi('Đặt nhóm lớn ở a', 'Put the larger group in a'),
  20: bi('Nối hai gốc', 'Join the roots'),
  21: bi('Cập nhật kích thước', 'Update group size'),
  23: bi('Tạo bảng nhóm', 'Initialize groups'),
  24: bi('Chọn chỉ số', 'Pick an index'),
  25: bi('Tìm nhóm của i', 'Find the group of i'),
  26: bi('Thêm chỉ số vào nhóm', 'Collect the index'),
  28: bi('Khởi tạo tổng', 'Start the sum'),
  29: bi('Chọn một nhóm', 'Pick a group'),
  30: bi('Xếp chỉ số theo giá trị', 'Sort indices by value'),
  31: bi('Đặt hai con trỏ', 'Set both pointers'),
  32: bi('Chọn ô đích', 'Pick a destination'),
  33: bi('Chỉ số chẵn?', 'Even index?'),
  34: bi('Ô + lấy số lớn nhất còn lại', '+ takes the largest remaining value'),
  35: bi('Dịch hi sang trái', 'Move hi left'),
  36: bi('Cộng vào tổng', 'Add to the sum'),
  38: bi('Ô − lấy số nhỏ nhất còn lại', '− takes the smallest remaining value'),
  39: bi('Dịch lo sang phải', 'Move lo right'),
  40: bi('Trừ khỏi tổng', 'Subtract from the sum'),
  42: bi('Tổng xen kẽ lớn nhất', 'Maximum alternating sum'),
};

function attachAlternatingSwaps3695(lesson) {
  const build = lesson.builder;
  function read(input) {
    const [nums, swaps] = parseArguments(input, lesson.__catalog);
    if (!Array.isArray(nums) || !nums.length ||
        !nums.every(v => Number.isSafeInteger(v) && Math.abs(v) <= Number.MAX_SAFE_INTEGER / nums.length)) {
      throw new RangeError('nums cần các số nguyên có tổng an toàn / Use integers with a safe sum.');
    }
    const validIndex = i => Number.isInteger(i) && i >= 0 && i < nums.length;
    if (!Array.isArray(swaps) || !swaps.every(pair =>
      Array.isArray(pair) && pair.length === 2 && pair.every(validIndex))) {
      throw new RangeError('Mỗi cặp cần hai chỉ số hợp lệ / Each swap needs two valid indices.');
    }
    return [nums, swaps];
  }

  Object.assign(lesson, {
    titleVi: bi('Tối đa hoá tổng xen kẽ bằng hoán đổi', lesson.title.en),
    statement: bi('Đổi các cặp tuỳ số lần để tối đa hoá nums[0] − nums[1] + nums[2] − …',
      'Use the allowed swaps any number of times to maximize nums[0] − nums[1] + nums[2] − …'),
    inputLabel: bi('[nums, swaps] · tối đa 80 số và 80 cặp', '[nums, swaps] · up to 80 numbers and 80 pairs'),
    complexity: {
      time: 'O(n log n + m α(n))', space: 'O(n)',
      note: bi('m là số cặp đổi.', 'm is the number of swap pairs.'),
    },
    liveEditorDisabled: false,
    liveArgs: read,
    builder(input) {
      const [nums] = read(input);
      const run = build(input);
      let edge = -1;
      // The solution sums directly. Retain the source of each chosen value
      // so repeated values and reverse playback show the exact same arrows.
      const sources = nums.map(() => null);
      for (const step of run.steps) {
        const { line, locals, branch } = step.catalogLessonView;
        const exhausted = [13, 24, 29, 32].includes(line) && !branch;
        if (line === 13 && branch) edge++;
        if (line === 34 || line === 38) sources[locals.i] = locals.j;
        const phase = step.final ? 'done' : locals.answer !== undefined ? 'place' :
          locals.groups ? 'group' : 'union';
        const activeEdge = phase === 'union' && !exhausted ? edge : -1;
        const target = !exhausted && (phase === 'group' || (line >= 32 && line <= 40))
          ? locals.i : null;
        const action = exhausted ? bi('Hết vòng lặp', 'Loop complete') : actions[line];
        step.title = bi(`Dòng ${line} · ${action.vi}`, `Line ${line} · ${action.en}`);
        step.alternatingSwaps3695View = {
          phase, activeEdge, target, sources: sources.slice(),
          processed: edge + (activeEdge < 0 || line === 17 || line >= 20 ? 1 : 0),
        };
        step.vars = step.vars.filter(v => v.name !== 'self');
      }
      return run;
    },
  });
}

module.exports = { attachAlternatingSwaps3695 };
