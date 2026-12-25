"use strict";

const bi = (vi, en) => ({ vi, en });

function attachBulbSwitcher672(lesson) {
  const build = lesson.builder;
  Object.assign(lesson, {
    titleVi: bi('Bốn công tắc, bao nhiêu trạng thái đèn?', lesson.title.en),
    statement: bi('Bấm tối đa presses lần. Đếm số trạng thái đèn khác nhau có thể tạo ra.',
      'Press the switches at most presses times. Count the distinct bulb states you can reach.'),
    approach: [
      bi('Mỗi công tắc chỉ cần bấm lẻ hoặc chẵn lần.', 'Each switch only needs an odd or even press count.'),
      bi('Thử 16 tổ hợp công tắc, bỏ tổ hợp không khớp số lần bấm.', 'Try 16 switch parity combinations and skip those incompatible with the press count.'),
      bi('Gộp các dãy đèn trùng nhau vào set.', 'Keep each resulting bulb pattern once in a set.'),
    ],
    complexity: { time: 'O(1)', space: 'O(1)', note: bi('Tối đa 16 tổ hợp và 6 bóng đại diện.', 'At most 16 combinations and 6 representative bulbs.') },
    builder(input) {
      const run = build(input);
      const firstSeen = new Map();
      run.steps.forEach((step, at) => {
        const x = step.catalogLessonView;
        const { line, branch, locals } = x;
        let phase;
        if (line === 3) phase = 'init';
        else if (line === 4) phase = branch ? 'mask' : 'done';
        else if (line === 5) phase = 'count';
        else if (line === 6) phase = branch ? 'skip' : 'accept';
        else if (line === 7) phase = 'start';
        else if (line === 8) phase = branch ? 'bulb' : 'bulbsDone';
        else if (line === 9) phase = 'toggles';
        else if (line === 10) phase = 'append';
        else if (line === 12) phase = 'save';
        else phase = 'result';
        const stateKey = Array.isArray(locals.bulbs) ? locals.bulbs.join('') : '';
        if (phase === 'save' && !firstSeen.has(stateKey)) firstSeen.set(stateKey, at);
        step.bulbSwitcher672View = {
          phase, mask: Number.isInteger(locals.mask) ? locals.mask : null,
          used: Number.isInteger(locals.used) ? locals.used : null,
          n: locals.n, presses: locals.presses,
          bulbs: Array.isArray(locals.bulbs) ? [...locals.bulbs] : [],
          states: Array.isArray(locals.states) ? locals.states.map(state => [...state]) : [],
          i: ['bulb','toggles','append'].includes(phase) && Number.isInteger(locals.i) ? locals.i : null,
          toggles: Array.isArray(locals.toggles) ? [...locals.toggles] : null,
          rejected: phase === 'skip', firstSeen: Object.fromEntries(firstSeen),
        };
        const labels = {
          init: bi('Đèn bắt đầu sáng', 'All bulbs start on'),
          mask: bi('Thử tổ hợp công tắc', 'Try a switch combination'),
          count: bi('Đếm công tắc được chọn', 'Count selected switches'),
          skip: bi('Bỏ tổ hợp này', 'Skip this combination'),
          accept: bi('Tổ hợp hợp lệ', 'Combination is valid'),
          start: bi('Tạo dãy đèn', 'Start a bulb pattern'),
          bulb: bi('Xét bóng đèn', 'Check a bulb'),
          bulbsDone: bi('Đã xét hết bóng', 'All bulbs checked'),
          toggles: bi('Công tắc nào chạm bóng?', 'Which switches touch it?'),
          append: bi('Ghi trạng thái bóng', 'Record this bulb'),
          save: bi('Gộp trạng thái trùng', 'Merge duplicate states'),
          done: bi('Đã thử 16 tổ hợp', 'All 16 combinations tried'),
          result: bi('Số trạng thái khác nhau', 'Count distinct states'),
        };
        step.title = bi(`Dòng ${line} · ${labels[phase].vi}`, `Line ${line} · ${labels[phase].en}`);
        step.vars = step.vars.filter(v => ['n','presses','mask','used','bulbs','toggles','states','i'].includes(v.name));
      });
      return run;
    },
  });
}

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

module.exports = { attachBulbSwitcher672, attachChalkboardXor810 };
