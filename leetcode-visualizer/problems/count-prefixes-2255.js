'use strict';

const { parseArguments } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });
const labels = {
  init: bi('Khởi tạo bộ đếm', 'Initialize count'),
  pick: bi('Chọn từ', 'Pick a word'),
  length: bi('So độ dài', 'Check lengths'),
  long: bi('Bỏ qua từ quá dài', 'Skip a longer word'),
  letter: bi('Chọn ký tự', 'Pick a letter'),
  same: bi('Khớp ký tự', 'Letters match'),
  different: bi('Khác ký tự', 'Letters differ'),
  stop: bi('Dừng ở ký tự khác', 'Stop at the mismatch'),
  complete: bi('Hết từ, không gặp break', 'Word completed without a break'),
  count: bi('Thêm một tiền tố', 'Count one prefix'),
  end: bi('Đã duyệt hết các từ', 'All words scanned'),
  result: bi('Số tiền tố', 'Prefix count'),
};

function attachCountPrefixes(lesson) {
  const build = lesson.builder;
  function read(input) {
    const [words, s] = parseArguments(input, lesson.__catalog);
    if (typeof s !== 'string' || !Array.isArray(words) || !words.every(w => typeof w === 'string')) {
      throw new TypeError('Nhập [mảng từ, chuỗi] / Expected [words, s].');
    }
    if (words.reduce((sum,w) => sum + w.length, 0) > 1000) {
      throw new RangeError('Tối đa 1000 ký tự trong words / Up to 1000 characters across words.');
    }
    return [words, s];
  }

  Object.assign(lesson, {
    titleVi: bi('Đếm các từ là tiền tố của chuỗi', lesson.title.en),
    statement: bi('Đếm các từ khớp từ đầu s. Mỗi lần xuất hiện tính riêng.',
      'Count the words that match the start of s. Count duplicate words separately.'),
    inputLabel: bi('[words, s] · tối đa 100 từ, tổng 1000 ký tự', '[words, s] · up to 100 words, 1000 letters total'),
    complexity: { time: 'O(n + L)', space: 'O(1)', note: bi(
      'n là số từ, L là tổng độ dài các từ.', 'n counts words and L is their total length.') },
    liveEditorDisabled: false,
    liveArgs: read,
    builder(input) {
      const [words, s] = read(input);
      const run = build(input);
      const lengths = words.map(word => [...word].length);
      const size = [...s].length;
      for (const step of run.steps) {
        const { line, branch, locals: x } = step.catalogLessonView;
        const phase = {
          3:'init', 5:branch ? 'pick' : 'end', 6:'length', 7:'long',
          9:branch ? 'letter' : 'complete', 10:branch ? 'different' : 'same',
          11:'stop', 13:'count', 15:'result',
        }[line];
        // The loop variables in Python survive the loop. Only mark active indices.
        const i = ['init','end','result'].includes(phase) ? null : x.i;
        const j = ['letter','same','different','stop'].includes(phase) ? x.j : null;
        const matched = phase === 'complete' || phase === 'count' ? lengths[i] :
          j === null ? 0 : j + Number(phase === 'same');
        step.prefix2255View = { phase, i, j, matched, size, length:i === null ? null : lengths[i] };
        step.title = bi(`Dòng ${line} · ${labels[phase].vi}`, `Line ${line} · ${labels[phase].en}`);
        step.vars = step.vars.filter(({name}) => name === 'count' ||
          (i !== null && ['i','word'].includes(name)) || (j !== null && ['j','ch'].includes(name)));
      }
      return run;
    },
  });
}
module.exports = { attachCountPrefixes };
