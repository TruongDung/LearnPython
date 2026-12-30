'use strict';

const { parseArguments } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });
const titles = {
  3: bi('Tạo bảng chờ','Create the waiting map'),
  4: bi('Khởi tạo bộ đếm','Start the count'),
  6: bi('Chọn số tiếp theo','Read the next number'),
  7: bi('Tìm số còn thiếu','Find the complement'),
  8: bi('Có số đang chờ?','Is a partner waiting?'),
  9: bi('Dùng một số đang chờ','Use one waiting number'),
  10: bi('Thêm một cặp','Count the pair'),
  12: bi('Đưa số vào bảng chờ','Store the number'),
  14: bi('Số cặp tối đa','Maximum number of pairs'),
};

function attachKSumPairs1679(lesson) {
  const build = lesson.builder;
  function read(input) {
    const args = parseArguments(input, lesson.__catalog);
    const [nums,k] = args;
    const valid = n => Number.isInteger(n) && n >= 1 && n <= 1e9;
    if (!Array.isArray(nums) || !nums.length || !nums.every(valid) || !valid(k)) {
      throw new RangeError('nums và k phải là số nguyên từ 1 đến 10⁹ / Use a nonempty array and target with integers from 1 to 10⁹.');
    }
    return args;
  }
  Object.assign(lesson, {
    titleVi: bi('Số cặp có tổng k lớn nhất',lesson.title.en),
    statement: bi('Mỗi lượt xóa hai số có tổng k. Tìm số lượt tối đa.',
      'Remove two numbers summing to k per move. Maximize the number of moves.'),
    inputLabel: bi('[nums, k] · tối đa 80 số','[nums, k] · up to 80 numbers'),
    liveArgs: read,
    builder(input) {
      read(input);
      const run = build(input);
      // Python only needs counts. Keep indices to show which copy was consumed.
      const waiting = new Map(), pairs = [];
      let partner = null;
      run.steps.forEach((step, at) => {
        const { line, branch, locals: x } = step.catalogLessonView;
        const active = line >= 6 && line <= 12 && !(line === 6 && !branch);
        if (line === 6) partner = null;
        if (line === 8 && branch) partner = waiting.get(x.other).at(-1);
        if (line === 9) waiting.get(x.other).pop();
        if (line === 10) pairs.push({ left:partner, right:x.i, at });
        if (line === 12) {
          if (!waiting.has(x.value)) waiting.set(x.value, []);
          waiting.get(x.value).push(x.i);
        }
        const title = line === 6 && !branch ? bi('Đã duyệt hết mảng','Scan complete') : titles[line];
        step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
        step.pairs1679View = {
          i:active ? x.i : null, partner, pairs:pairs.slice(),
          waiting:[...waiting.values()].filter(indices => indices.length).map(indices => indices.slice()),
        };
        step.vars = step.vars.filter(({ name }) => name !== 'nums' &&
          (!['i','value','other'].includes(name) || active && !(name === 'other' && line === 6)));
      });
      return run;
    },
  });
}

module.exports = { attachKSumPairs1679 };
