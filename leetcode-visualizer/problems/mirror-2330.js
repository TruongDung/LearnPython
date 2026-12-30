'use strict';

const {parseArguments} = require('./catalog-lesson');
const bi = (vi,en)=>({vi,en});
const titles = {
  4:bi('Chưa đổi chữ nào','Start at zero changes'),
  5:bi('Đặt con trỏ trái','Set the left pointer'),
  6:bi('Đặt con trỏ phải','Set the right pointer'),
  7:bi('Còn cặp nào không?','Any pairs left?'),
  8:bi('So hai chữ','Compare opposite letters'),
  9:bi('Cần đổi một chữ','One more change needed'),
  10:bi('Quá hai lần đổi?','More than two changes?'),
  11:bi('Cặp lệch thứ ba','Third mismatch'),
  12:bi('Tiến bên trái','Move left pointer in'),
  13:bi('Lùi bên phải','Move right pointer in'),
  14:bi('Đủ lượt đổi','Within the limit'),
};

module.exports = function attachMirror(lesson) {
  const build = lesson.builder;
  function read(input) {
    const [s] = parseArguments(input,lesson.__catalog);
    if (typeof s!=='string' || !/^[a-z]+$/.test(s)) {
      throw new RangeError('Nhập chuỗi chữ thường a–z / Enter a lowercase string · ["abcdba"]');
    }
    return [s];
  }
  Object.assign(lesson,{
    titleVi:bi('Đổi tối đa hai chữ để tạo chuỗi đối xứng',lesson.title.en),
    statement:bi('Đổi tối đa hai ký tự, có thể làm chuỗi đọc xuôi và ngược giống nhau không?',
      'Can you make the string read the same both ways by replacing at most two letters?'),
    inputLabel:bi('Chuỗi · [s]','String · [s]'),
    complexity:{...lesson.complexity,time:'O(n)',space:'O(1)'},
    liveArgs:read,
    builder(input) {
      read(input);
      const run = build(input);
      const mismatches = [];
      let checked = 0;
      for (const step of run.steps) {
        const {line,locals:x,branch} = step.catalogLessonView;
        // The comparison is visible one line before Python increments changes.
        if (line===8) {
          checked++;
          if (branch) mismatches.push(x.left);
        }
        step.mirror2330View = {checked,mismatches:mismatches.slice()};
        const title = titles[line];
        step.title = bi('Dòng '+line+' · '+title.vi,'Line '+line+' · '+title.en);
        step.vars = step.vars.filter(v=>v.name!=='self' && v.name!=='s');
      }
      return run;
    },
  });
};
