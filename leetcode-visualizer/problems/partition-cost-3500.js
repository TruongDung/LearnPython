'use strict';

const { parseArguments } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });
const titles = {
  3: bi('Độ dài mảng', 'Array length'),
  4: bi('Khởi tạo tổng nums', 'Initialize nums prefix sums'),
  5: bi('Khởi tạo tổng cost', 'Initialize cost prefix sums'),
  6: bi('Chọn phần tử', 'Pick an element'),
  7: bi('Cộng dồn nums', 'Accumulate nums'),
  8: bi('Cộng dồn cost', 'Accumulate cost'),
  10: bi('Khởi tạo bảng DP', 'Initialize DP'),
  11: bi('Đoạn rỗng có chi phí 0', 'Empty suffix costs zero'),
  12: bi('Chọn đầu đoạn i', 'Choose start i'),
  13: bi('Tính phí k từ i đến cuối', 'Charge k on the entire suffix'),
  14: bi('Thử cắt trước j', 'Try a cut before j'),
  15: bi('Tổng cost từ i đến j − 1', 'Sum cost from i to j − 1'),
  16: bi('Tính chi phí gốc của đoạn', 'Compute the base cost'),
  17: bi('Ghép với phần còn lại', 'Add the remaining suffix'),
  18: bi('Chi phí thấp hơn?', 'Lower cost?'),
  19: bi('Lưu điểm cắt tốt hơn', 'Save the better cut'),
  21: bi('Cách chia tối ưu', 'Optimal partition'),
};

function attachPartitionCost3500(lesson) {
  const build = lesson.builder;
  function read(input) {
    const args = parseArguments(input, lesson.__catalog);
    const [nums, cost, k] = args;
    const valid = v => Number.isSafeInteger(v) && v >= 1 && v <= 1000;
    if (!Array.isArray(nums) || !Array.isArray(cost) || !nums.length ||
        nums.length !== cost.length || !nums.every(valid) || !cost.every(valid) || !valid(k)) {
      throw new RangeError('Hai mảng cùng độ dài, các số và k từ 1 đến 1000 / Use equal nonempty arrays and integers from 1 to 1000.');
    }
    return args;
  }

  Object.assign(lesson, {
    titleVi: bi('Chia mảng với tổng chi phí nhỏ nhất', lesson.title.en),
    statement: bi('Chi phí đoạn thứ t từ i đến trước j là (tổng nums trước j + k × t) × tổng cost của đoạn. Đánh số từ t = 1.',
      'Segment t from i up to j costs (sum of nums before j + k × t) × its cost sum. Number segments from 1.'),
    inputLabel: bi('[nums, cost, k] · tối đa 80 phần tử mỗi mảng', '[nums, cost, k] · up to 80 items per array'),
    complexity: { time: 'O(n²)', space: 'O(n)', note: bi('Tổng tiền tố và DP từ phải sang trái.', 'Prefix sums and right-to-left DP.') },
    liveEditorDisabled: false,
    liveArgs: read,
    builder(input) {
      read(input);
      const run = build(input);
      const choices = [];
      let previous = null;
      run.steps.forEach((step, at) => {
        const { line, branch, locals: x } = step.catalogLessonView;
        const phase = step.final ? 'done' : line < 10 ? 'prefix' : 'dp';
        const exhausted = [6,12,14].includes(line) && !branch;
        const active = line >= 6 && line <= 8 || line >= 12 && line <= 19;
        const i = active && !(exhausted && line !== 14) ? x.i : null;
        const j = line >= 14 && line <= 19 && !exhausted ? x.j : null;
        if (line === 14 && branch) previous = x.dp[i];
        // Only a strict improvement changes the stored partition. Retain the
        // exact update step so a result segment replays its winning transition.
        if (line === 19) choices[i] = { end: j, at };
        const title = exhausted ? line === 14 ? bi('Đã thử hết điểm cắt', 'All cuts tried') :
          bi('Hết lượt duyệt', 'Scan complete') : titles[line];
        step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
        step.partition3500View = {
          phase, i, j, previous: j == null ? null : previous,
          bestEnd: phase === 'dp' && i != null ? choices[i]?.end ?? null : null,
        };
        if (step.final) {
          const segments = [];
          for (let start = 0; start < x.n;) {
            const { end, at } = choices[start];
            const prefix = x.prefix[end];
            const weight = x.weight[end] - x.weight[start];
            const price = (prefix + x.k * (segments.length + 1)) * weight;
            segments.push({ start, end, at, prefix, weight, price });
            start = end;
          }
          step.partition3500View.segments = segments;
        }
        step.vars = step.vars.filter(v => !['self','len(nums)','len(cost)'].includes(v.name));
      });
      return run;
    },
  });
}

module.exports = { attachPartitionCost3500 };
