'use strict';

const {parseArguments} = require('./catalog-lesson');
const bi = (vi,en)=>({vi,en});
const titles = {
  4:bi('Mảng ban đầu','Starting array'),
  5:bi('Điểm ban đầu','Starting score'),
  6:bi('Đổi dấu từng số','Negate each number'),
  7:bi('Số âm nhỏ nhất lên đầu','Smallest negative at the root'),
  8:bi('Chọn số lớn nhất','Choose the largest'),
  9:bi('Lấy ra khỏi heap','Pop from heap'),
  10:bi('Cộng điểm','Add to score'),
  11:bi('Chia ba, làm tròn lên','Divide by three, round up'),
  12:bi('Đưa lại vào heap','Push back into the heap'),
  13:bi('Điểm tối đa','Maximum score'),
};

module.exports = function attachScore(lesson) {
  const build = lesson.builder;
  function read(input) {
    const [a,k] = parseArguments(input,lesson.__catalog);
    if (!Array.isArray(a) || !a.length || !a.every(n=>Number.isInteger(n) && n>=1 && n<=1e9)
        || !Number.isInteger(k) || k<0) {
      throw new RangeError('Nhập số nguyên dương và số lượt ≥ 0 / Use positive integers and whole turns ≥ 0 · [[1,10,3],3]');
    }
    return [a,k];
  }
  Object.assign(lesson,{
    titleVi:bi('Điểm tối đa sau k lượt',lesson.title.en),
    statement:bi('Chọn một số để cộng điểm, rồi thay bằng một phần ba làm tròn lên. Sau k lượt được tối đa bao nhiêu điểm?',
      'Score a number and replace it with one third rounded up. What is the best score after k turns?'),
    inputLabel:bi('Mảng và số lượt · [nums, k]','Numbers and turns · [nums, k]'),
    complexity:{...lesson.complexity,time:'O(n + k log n)',space:'O(n)'},
    liveArgs:read,
    builder(input) {
      const [values,k] = read(input);
      const run = build(input);
      let active = null;
      for (const step of run.steps) {
        const {line,branch,locals:x} = step.catalogLessonView;
        const done = step.final || (line===8 && !branch);
        // Equal heap values are interchangeable. Preserve the array order on screen.
        if (line===7 || line===8) active = values.indexOf(-x.heap[0]);
        if (line===12) values[active] = x.third;
        if (done) active=null;
        step.score2530View = {active,values:values.slice(),turn:done?k:line<8?0:x.turn+1};
        const title = done && !step.final?bi('Đủ lượt','All turns complete'):titles[line];
        step.title = bi('Dòng '+line+' · '+title.vi,'Line '+line+' · '+title.en);
        step.vars = step.vars.filter(v=>v.name!=='self' && v.name!=='nums');
      }
      return run;
    },
  });
};
