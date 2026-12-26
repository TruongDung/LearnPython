'use strict';

const { define, parseArguments } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });

function attachBulbSwitcher672(lesson) {
  const source = `class Solution:
    def flipLights(self, n, presses):
        states = set()
        for mask in range(16):
            used = mask.bit_count()
            if used > presses or (presses - used) % 2:
                continue
            bulbs = []
            for i in range(1, min(n, 6) + 1):
                flips = [True, i % 2 == 0, i % 2 == 1, i % 3 == 1]
                on = 1
                for b in range(4):
                    if (mask >> b) & 1 and flips[b]:
                        on ^= 1
                bulbs.append(on)
            states.add(tuple(bulbs))
        return len(states)`;
  const { id, title, group, sample, expected } = lesson.__catalog;
  const replay = define(id, title, group, sample, expected, source, {
    engine: 'native', names: ['n','presses'], traceOptions: { maxEvents: 12000 },
    teaching: { ...lesson.__catalog.teaching,
      vi: 'Xét 16 mặt nạ, đảo từng bóng theo nút được chọn và gộp các dãy trùng nhau.',
      en: 'Check 16 masks, flip each bulb for the selected buttons, and merge duplicate patterns.' },
  });

  function read(input) {
    const args = parseArguments(input, replay.__catalog);
    const [n, presses] = args;
    if (!Number.isInteger(n) || n < 1 || n > 1000 ||
        !Number.isInteger(presses) || presses < 0 || presses > 1000) {
      throw new RangeError('Nhập 1 ≤ n ≤ 1000 và 0 ≤ presses ≤ 1000. / Use 1 ≤ n ≤ 1000 and 0 ≤ presses ≤ 1000.');
    }
    return args;
  }

  const labels = {
    init: bi('Tạo tập trạng thái', 'Create the state set'),
    mask: bi('Chọn tổ hợp nút', 'Choose a button mask'),
    used: bi('Đếm nút bấm lẻ lần', 'Count odd-press buttons'),
    valid: bi('Kiểm tra số lượt bấm', 'Check the press count'),
    skip: bi('Bỏ tổ hợp', 'Skip this mask'),
    start: bi('Tạo dãy bóng', 'Start a bulb pattern'),
    bulb: bi('Xét bóng tiếp theo', 'Choose the next bulb'),
    flips: bi('Nút nào tác động bóng?', 'Which buttons affect this bulb?'),
    on: bi('Bóng bắt đầu sáng', 'The bulb starts on'),
    button: bi('Xét nút tiếp theo', 'Choose the next button'),
    check: bi('Nút có đảo bóng?', 'Does the button flip it?'),
    flip: bi('Đảo 0 ↔ 1', 'Flip 0 ↔ 1'),
    buttonsDone: bi('Đã xét 4 nút', 'All four buttons checked'),
    append: bi('Ghi bóng vào dãy', 'Record the bulb'),
    bulbsDone: bi('Đã xét hết bóng đại diện', 'All representative bulbs checked'),
    save: bi('Gộp dãy vào tập', 'Add the pattern to the set'),
    done: bi('Đã xét 16 tổ hợp', 'All 16 masks checked'),
    result: bi('Đếm trạng thái khác nhau', 'Count distinct states'),
  };

  Object.assign(lesson, {
    titleVi: bi('Bốn công tắc, bao nhiêu trạng thái đèn?', title),
    statement: bi('Ban đầu mọi bóng đều sáng. Bấm đúng presses lần vào bốn nút. Đếm số trạng thái cuối khác nhau.',
      'All bulbs start on. Press the four buttons exactly presses times in total. Count distinct final states.'),
    approach: [
      bi('Mỗi nút bấm hai lần sẽ tự triệt tiêu. Chỉ cần xét 16 mặt nạ chẵn/lẻ.',
        'Two presses of one button cancel. Examine the 16 parity masks.'),
      bi('Số nút bấm lẻ không vượt presses và phần dư phải chẵn.',
        'The number of odd-press buttons must not exceed presses, and the remainder must be even.'),
      bi('Mẫu tác động lặp mỗi 6 bóng. Gộp các dãy trùng nhau vào set.',
        'Button effects repeat every 6 bulbs. Merge identical patterns in a set.'),
    ],
    code: replay.code,
    codeLabel: bi('Python · từng dòng', 'Python · line by line'),
    complexity: { time: 'O(1)', space: 'O(1)', note: bi('Tối đa 16 mặt nạ, 6 bóng và 4 nút.', 'At most 16 masks, 6 bulbs and 4 buttons.') },
    inputLabel: bi('[n, presses] · 1 ≤ n ≤ 1000 · 0 ≤ presses ≤ 1000', '[n, presses] · 1 ≤ n ≤ 1000 · 0 ≤ presses ≤ 1000'),
    liveArgs: read,
    builder(input) {
      const run = replay.builder(JSON.stringify(read(input)));
      const firstSeen = new Map();
      for (const [at, step] of run.steps.entries()) {
        const { line, branch, locals: x } = step.catalogLessonView;
        const phase = ({
          3: 'init', 4: branch ? 'mask' : 'done', 5: 'used',
          6: branch ? 'invalid' : 'valid', 7: 'skip', 8: 'start',
          9: branch ? 'bulb' : 'bulbsDone', 10: 'flips', 11: 'on',
          12: branch ? 'button' : 'buttonsDone', 13: 'check', 14: 'flip',
          15: 'append', 16: 'save', 17: 'result',
        })[line];
        const bulb = ['bulb','flips','on','button','check','flip','buttonsDone','append'].includes(phase) ? x.i : null;
        const button = ['button','check','flip'].includes(phase) ? x.b : null;
        const on = ['on','button','check','flip','buttonsDone','append'].includes(phase) ? x.on : null;
        const key = Array.isArray(x.bulbs) ? x.bulbs.join('') : '';
        const fresh = phase === 'save' && !firstSeen.has(key);
        if (fresh) firstSeen.set(key, at);
        step.bulbSwitcher672View = {
          phase: phase === 'invalid' ? 'skip' : phase, n: x.n, presses: x.presses,
          mask: ['init','done','result'].includes(phase) ? null : x.mask ?? null,
          used: ['init','mask','done','result'].includes(phase) ? null : x.used ?? null,
          bulb: bulb ?? null, button: button ?? null, on: on ?? null,
          affects: phase === 'check' ? Boolean(branch) : null,
          bulbs: Array.isArray(x.bulbs) ? [...x.bulbs] : [],
          states: Array.isArray(x.states) ? x.states.map(s => [...s]) : [],
          fresh, firstSeen: Object.fromEntries(firstSeen),
        };
        step.title = bi('Dòng ' + line + ' · ' + labels[phase === 'invalid' ? 'skip' : phase].vi,
          'Line ' + line + ' · ' + labels[phase === 'invalid' ? 'skip' : phase].en);
        step.vars = step.vars.filter(v => ['n','presses','mask','used','i','b','on'].includes(v.name));
      }
      return run;
    },
  });
}

module.exports = { attachBulbSwitcher672 };
