'use strict';

const { define, parseArguments } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });

function attachToggleLightBulbs3842(lesson) {
  // Expand the final comprehension so each checked bulb has a trace line.
  const source = `class Solution:
    def toggleLightBulbs(self, bulbs):
        st = [0] * 101
        for x in bulbs:
            st[x] ^= 1

        answer = []
        for i in range(1, 101):
            if st[i]:
                answer.append(i)
        return answer`;
  const { id, title, group, sample, expected } = lesson.__catalog;
  const replay = define(id, title, group, sample, expected, source, {
    engine: 'native', names: ['bulbs'], maxArrayLength: 100, teaching: lesson.__catalog.teaching,
  });

  function read(input) {
    const args = parseArguments(input, replay.__catalog);
    const [bulbs] = args;
    if (!Array.isArray(bulbs) || bulbs.length < 1 || bulbs.length > 100 ||
        !bulbs.every(x => Number.isInteger(x) && x >= 1 && x <= 100)) {
      throw new RangeError('Nhập 1–100 số nguyên từ 1 đến 100. / Enter 1–100 integers from 1 to 100.');
    }
    return args;
  }

  const labels = {
    init: bi('Tắt cả 100 bóng', 'Start with 100 bulbs off'),
    read: bi('Đọc số bóng', 'Read a bulb number'),
    toggle: bi('Đảo trạng thái bóng', 'Toggle the bulb'),
    readDone: bi('Đã bấm hết', 'All toggles complete'),
    answer: bi('Tạo danh sách kết quả', 'Initialize the result'),
    scan: bi('Duyệt theo số tăng dần', 'Scan in increasing order'),
    check: bi('Bóng có sáng không?', 'Is the bulb on?'),
    add: bi('Thêm bóng sáng', 'Append the lit bulb'),
    scanDone: bi('Đã duyệt 100 bóng', 'All 100 bulbs checked'),
    result: bi('Trả danh sách bóng sáng', 'Return the lit bulbs'),
  };

  Object.assign(lesson, {
    titleVi: bi('Bật tắt bóng đèn', title),
    statement: bi('Ban đầu 100 bóng đều tắt. Mỗi số trong bulbs đảo trạng thái một bóng. Trả về các bóng còn sáng theo thứ tự tăng dần.',
      'All 100 bulbs start off. Each number toggles that bulb. Return the lit bulb numbers in ascending order.'),
    approach: [
      bi('st[x] = 0 là tắt, st[x] = 1 là sáng.', 'st[x] = 0 means off, st[x] = 1 means on.'),
      bi('Mỗi lần gặp x, đổi 0 ↔ 1.', 'Each occurrence of x flips 0 ↔ 1.'),
      bi('Duyệt từ 1 đến 100, lấy các bóng sáng.', 'Scan 1 through 100 and collect the lit bulbs.'),
    ],
    complexity: { time: 'O(n + 100)', space: 'O(100)', note: bi('n là số lượt bấm.', 'n is the number of toggles.') },
    code: replay.code,
    codeLabel: bi('Python · từng dòng', 'Python · line by line'),
    inputLabel: bi('[bulbs] · 1–100 số, mỗi số từ 1 đến 100', '[bulbs] · 1–100 integers from 1 to 100'),
    liveArgs: read,
    builder(input) {
      const args = read(input);
      const run = replay.builder(JSON.stringify(args));
      let processed = 0;
      for (const step of run.steps) {
        const { line, branch, locals } = step.catalogLessonView;
        let phase;
        if (line === 3) phase = 'init';
        else if (line === 4) phase = branch ? 'read' : 'readDone';
        else if (line === 5) phase = 'toggle';
        else if (line === 7) phase = 'answer';
        else if (line === 8) phase = branch ? 'scan' : 'scanDone';
        else if (line === 9) phase = 'check';
        else if (line === 10) phase = 'add';
        else phase = 'result';
        const inputIndex = phase === 'read' || phase === 'toggle' ? processed : null;
        if (phase === 'toggle') processed++;
        const bulb = phase === 'read' || phase === 'toggle' ? locals.x :
          ['scan','check','add'].includes(phase) ? locals.i : null;
        step.bulb3842View = { phase, inputIndex, processed, bulb: bulb ?? null };
        step.title = bi('Dòng ' + line + ' · ' + labels[phase].vi, 'Line ' + line + ' · ' + labels[phase].en);
        step.vars = step.vars.filter(v => ['x','i','answer'].includes(v.name));
      }
      return run;
    },
  });
}

module.exports = { attachToggleLightBulbs3842 };
