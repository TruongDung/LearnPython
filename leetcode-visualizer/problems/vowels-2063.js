'use strict';

const { parseArguments } = require('./catalog-lesson');
const bi = (vi,en) => ({vi,en});
const labels = {
  init: bi('Khởi tạo ending','Initialize ending'),
  total: bi('Khởi tạo tổng','Initialize the total'),
  pick: bi('Chọn ký tự cuối','Pick the last character'),
  vowel: bi('Là nguyên âm','Vowel'),
  consonant: bi('Giữ nguyên ending','Keep ending unchanged'),
  add: bi('Mỗi đoạn thêm một nguyên âm','One more vowel per substring'),
  sum: bi('Cộng vào tổng','Add to the total'),
  end: bi('Đã duyệt hết chuỗi','Scan complete'),
  result: bi('Tổng số nguyên âm','Total vowels'),
};

function attachVowels2063(lesson) {
  const build = lesson.builder;
  function read(input) {
    const args = parseArguments(input,lesson.__catalog);
    if (typeof args[0] !== 'string' || !/^[a-z]+$/.test(args[0])) {
      throw new TypeError('Nhập chuỗi chữ thường a–z / Enter a nonempty lowercase word.');
    }
    return args;
  }

  Object.assign(lesson,{
    titleVi:bi('Đếm nguyên âm trong tất cả chuỗi con',lesson.title.en),
    statement:bi('Cộng số lần xuất hiện của a, e, i, o, u trong mọi chuỗi con liên tiếp.',
      'Sum the occurrences of a, e, i, o, u across all contiguous substrings.'),
    inputLabel:bi('["word"] · chữ thường a–z','["word"] · lowercase a–z'),
    complexity:{time:'O(n)',space:'O(1)',note:bi('Chỉ lưu ending và total.','Keep only ending and total.')},
    liveEditorDisabled:false,
    liveArgs:read,
    builder(input) {
      read(input);
      const run = build(input);
      for (const step of run.steps) {
        const {line,branch,locals:x} = step.catalogLessonView;
        const phase = {
          3:'init', 4:'total', 6:branch?'pick':'end', 7:branch?'vowel':'consonant',
          8:'add', 9:'sum', 11:'result',
        }[line];
        const i = line >= 6 && line <= 9 && phase !== 'end' ? x.i : null;
        step.vowels2063View = {phase,i};
        step.title = bi(`Dòng ${line} · ${labels[phase].vi}`, `Line ${line} · ${labels[phase].en}`);
        step.vars = step.vars.filter(({name}) =>
          ['ending','total'].includes(name) || i !== null && ['i','ch'].includes(name));
      }
      return run;
    },
  });
}

module.exports = {attachVowels2063};
