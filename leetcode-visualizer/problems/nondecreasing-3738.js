'use strict';

const {parseArguments} = require('./catalog-lesson');
const bi = (vi, en) => ({vi, en});

const labels = {
  4: bi('Độ dài mảng', 'Array length'),
  5: bi('Khởi tạo left', 'Initialize left'),
  6: bi('Khởi tạo right', 'Initialize right'),
  7: bi('Quét sang phải →', 'Scan right →'),
  8: bi('So với số liền trước', 'Compare with previous'),
  9: bi('Nối dài đoạn trái', 'Extend the left run'),
  10: bi('← Quét sang trái', '← Scan left'),
  11: bi('So với số liền sau', 'Compare with next'),
  12: bi('Nối dài đoạn phải', 'Extend the right run'),
  13: bi('Chưa thay số', 'No replacement yet'),
  14: bi('Chọn ô để thử', 'Pick a position'),
  15: bi('Lấy đoạn bên trái', 'Read the left run'),
  16: bi('Lấy đoạn bên phải', 'Read the right run'),
  17: bi('Nối được hai bên?', 'Can both sides join?'),
  18: bi('Giữ bên dài hơn', 'Keep the longer side'),
  20: bi('Ghép các ô liền nhau', 'Join adjacent runs'),
  21: bi('Đoạn dài nhất', 'Longest run'),
};

// A concrete replacement witnessing the length. The Python solution only
// needs lengths, so keep this preview separate from its unmodified nums.
function preview({nums, i, a, b}, split) {
  const from = split && b > a ? i : i - a;
  const to = split && a >= b ? i : i + b;
  let value = nums[i];
  if (from < i) value = Math.max(value, nums[i-1]);
  if (to > i) value = Math.min(value, nums[i+1]);
  return {from, to, index:i, value, split};
}

function attachNondecreasing3738(lesson) {
  const build = lesson.builder;
  const read = input => {
    const args = parseArguments(input, lesson.__catalog);
    const [nums] = args;
    if (!Array.isArray(nums) || !nums.length || !nums.every(Number.isSafeInteger)) {
      throw new RangeError('Nhập một mảng số nguyên / Enter an integer array · [[1,2,3,1,2]]');
    }
    return args;
  };
  Object.assign(lesson, {
    titleVi: bi('Đoạn không giảm dài nhất sau tối đa một lần thay số', lesson.title.en),
    statement: bi('Thay tối đa một số. Tìm độ dài đoạn liên tiếp không giảm dài nhất.',
      'Replace at most one value. Find the length of the longest non-decreasing contiguous run.'),
    inputLabel: bi('Mảng · [nums]', 'Array · [nums]'),
    complexity: {time:'O(n)', space:'O(n)', note:bi('Hai mảng left và right.', 'Two arrays, left and right.')},
    liveEditorDisabled:false,
    liveArgs:read,
    builder(input) {
      read(input);
      const run = build(input);
      let best = null;
      for (const step of run.steps) {
        const {line, locals:x, branch} = step.catalogLessonView;
        const exhausted = [7,10,14].includes(line) && !branch;
        const phase = line < 7 ? 'init' : line < 10 ? 'left' : line < 13 ? 'right'
          : line === 13 ? 'base' : step.final ? 'done' : 'try';
        const i = exhausted || ['init','base','done'].includes(phase) ? null : x.i;
        const trial = line >= 17 && line <= 20 ? preview(x, line === 17 ? branch : line === 18) : null;
        if (line === 13) {
          const to = x.left.indexOf(x.ans);
          best = {from:to-x.ans+1, to, index:null, value:null};
        } else if ((line === 18 || line === 20) && x.ans > best.to-best.from+1) {
          best = trial;
        }
        const label = exhausted ? bi('Hết lượt quét', 'Scan complete') : labels[line];
        step.title = bi('Dòng '+line+' · '+label.vi, 'Line '+line+' · '+label.en);
        // Python keeps the previous loop's a and b until each assignment.
        step.run3738View = {phase, i, best, trial,
          a:phase==='try' && line>=15 ? x.a : null,
          b:phase==='try' && line>=16 ? x.b : null};
      }
      return run;
    },
  });
}

module.exports = {attachNondecreasing3738};
