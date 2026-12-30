'use strict';

const { define, parseArguments } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });

function attachAirplaneSeats1227(lesson) {
  // The two special seats are equally likely to be the final free seat
  // after the first passenger chooses any middle seat.
  const source = `class Solution:
    def nthPersonGetsNthSeat(self, n):
        if n == 1:
            return 1.0

        p_own = 1 / n
        p_middle = (n - 2) / n
        return p_own + p_middle * 0.5`;
  const { id, title, group, sample, expected } = lesson.__catalog;
  const replay = define(id, title, group, sample, expected, source, {
    engine: 'native', names: ['n'],
  });

  function read(input) {
    const args = parseArguments(input, replay.__catalog);
    if (!Number.isInteger(args[0]) || args[0] < 1 || args[0] > 100000) {
      throw new RangeError('Nhập n từ 1 đến 100000. / Enter n from 1 to 100000.');
    }
    return args;
  }

  const labels = {
    check: bi('Chỉ một ghế?', 'Only one seat?'),
    base: bi('Người duy nhất ngồi đúng ghế', 'The only passenger gets their seat'),
    own: bi('Xác suất chọn ghế 1', 'Chance of choosing seat 1'),
    middle: bi('Xác suất chọn ghế giữa', 'Chance of choosing a middle seat'),
    result: bi('Cộng hai nhánh thắng', 'Add the winning branches'),
  };

  Object.assign(lesson, {
    titleVi: bi('Xác suất người cuối ngồi đúng ghế', title),
    statement: bi('Người đầu chọn ngẫu nhiên một ghế. Mỗi người sau ngồi đúng ghế nếu còn trống, nếu không thì chọn ngẫu nhiên ghế trống. Tính xác suất người cuối ngồi đúng ghế.',
      'The first passenger picks a random seat. Each later passenger takes their own seat if free, or a random free seat otherwise. Find the probability that the last passenger gets their own seat.'),
    approach: [
      bi('n = 1 luôn đúng ghế.', 'For n = 1 the only seat is guaranteed.'),
      bi('Ghế 1 và ghế n đều có xác suất 1/n được chọn đầu tiên.', 'Seats 1 and n each have probability 1/n of being chosen first.'),
      bi('Nếu chọn ghế giữa, ghế 1 và n đối xứng, mỗi ghế có 1/2 cơ hội còn lại cho người cuối.',
        'After a middle seat is chosen, seats 1 and n are symmetric. Each has a 1/2 chance of being the last passenger’s seat.'),
    ],
    complexity: { time: 'O(1)', space: 'O(1)', note: bi('Tính trực tiếp từ ba nhánh xác suất.', 'Compute directly from the three cases.') },
    code: replay.code,
    codeLabel: bi('Python · từng dòng', 'Python · line by line'),
    inputLabel: bi('[n] · 1 ≤ n ≤ 100000', '[n] · 1 ≤ n ≤ 100000'),
    liveArgs: read,
    builder(input) {
      const run = replay.builder(JSON.stringify(read(input)));
      for (const step of run.steps) {
        const { line } = step.catalogLessonView;
        const phase = ({ 3: 'check', 4: 'base', 6: 'own', 7: 'middle', 8: 'result' })[line];
        step.airplane1227View = { phase };
        step.title = bi('Dòng ' + line + ' · ' + labels[phase].vi, 'Line ' + line + ' · ' + labels[phase].en);
        step.vars = step.vars.filter(v => ['n', 'p_own', 'p_middle'].includes(v.name));
      }
      return run;
    },
  });
}

module.exports = { attachAirplaneSeats1227 };
