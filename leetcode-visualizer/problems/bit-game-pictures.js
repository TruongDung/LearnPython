"use strict";

const bi = (vi, en) => ({ vi, en });

function attachChalkboardXor810(lesson) {
  const build = lesson.builder;
  Object.assign(lesson, {
    titleVi: bi('Trò chơi XOR trên bảng', lesson.title.en),
    statement: bi('Hai người lần lượt xóa một số. Người xóa cuối thắng. Kiểm tra người đầu có thể thắng không.',
      'Two players alternately erase a number. The player erasing the last number wins. Determine whether the first player can win.'),
    approach: [
      bi('Gộp các số bằng XOR.', 'Combine the numbers with XOR.'),
      bi('Nếu XOR bằng 0 thì người đầu thắng.', 'If the XOR is zero, the first player wins.'),
      bi('Nếu XOR khác 0 thì chỉ thắng khi số phần tử chẵn.', 'If XOR is nonzero, the first player wins exactly when the length is even.'),
    ],
    complexity: { time: 'O(n)', space: 'O(1)', note: bi('Một lượt qua mảng.', 'One pass through the array.') },
    builder(input) {
      const run = build(input);
      run.steps.forEach(step => {
        const x = step.catalogLessonView;
        const { line, branch, locals } = x;
        const phase = line === 3 ? 'init' : line === 4 ? (branch ? 'visit' : 'done') : line === 5 ? 'xor' : 'result';
        const index = phase === 'visit' || phase === 'xor' ? locals.i : null;
        step.chalkboardXor810View = {
          phase, nums: [...locals.nums], index: Number.isInteger(index) ? index : null,
          value: Number.isInteger(locals.num) ? locals.num : null,
          total: Number.isInteger(locals.total) ? locals.total : 0,
          final: step.final, answer: step.final ? run.answer : null,
        };
        const labels = {
          init: bi('XOR ban đầu = 0', 'Start with XOR = 0'),
          visit: bi('Chọn số tiếp theo', 'Pick the next number'),
          xor: bi('Gộp bằng XOR', 'Combine with XOR'),
          done: bi('Mảng đã hết', 'Array finished'),
          result: bi('XOR bằng 0 hoặc n chẵn?', 'XOR is zero or n is even?'),
        };
        step.title = bi(`Dòng ${line} · ${labels[phase].vi}`, `Line ${line} · ${labels[phase].en}`);
        step.vars = step.vars.filter(v => ['nums','i','num','total'].includes(v.name));
      });
      return run;
    },
  });
}

module.exports = { attachBulbSwitcher672: require('./bulb-switcher-672').attachBulbSwitcher672, attachChalkboardXor810 };
