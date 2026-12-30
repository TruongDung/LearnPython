'use strict';

const {parseArguments} = require('./catalog-lesson');
const bi = (vi,en)=>({vi,en});
const titles = {
  3:bi('Các đống đá ban đầu','Starting piles'),
  4:bi('Đổi dấu từng đống','Negate each pile size'),
  5:bi('Số âm nhỏ nhất lên đầu','Smallest negative at the root'),
  6:bi('Chọn đống lớn nhất','Choose the largest pile'),
  7:bi('Lấy đống lớn nhất ra','Pop the largest pile'),
  8:bi('Bỏ một nửa, làm tròn xuống','Remove half, rounded down'),
  9:bi('Tính số đá còn lại','Count the remaining stones'),
  10:bi('Đưa phần còn lại vào heap','Push the rest back'),
  11:bi('Tổng đá còn lại','Stones left'),
};

function attachRemoveStones1962(lesson) {
  const build = lesson.builder;
  function read(input) {
    const [piles,k] = parseArguments(input,lesson.__catalog);
    if (!Array.isArray(piles) || !piles.length || !piles.every(n=>Number.isSafeInteger(n) && n>0)
        || !Number.isSafeInteger(piles.reduce((a,b)=>a+b,0)) || !Number.isSafeInteger(k) || k<0) {
      throw new RangeError('Nhập số đá nguyên dương và số lượt nguyên ≥ 0 / Use positive pile sizes and whole turns ≥ 0 · [[5,4,9],2]');
    }
    return [piles,k];
  }
  Object.assign(lesson,{
    statement:bi('Mỗi lượt bỏ một nửa số đá ở một đống, làm tròn xuống. Sau k lượt, còn ít nhất bao nhiêu viên?',
      'Each turn removes half of one pile, rounded down. How few stones can remain after k turns?'),
    inputLabel:bi('Đống đá và số lượt · [piles, k]','Piles and turns · [piles, k]'),
    liveArgs:read,
    builder(input) {
      const [piles,k] = read(input);
      const run = build(input);
      // The heap stores sizes only. Keep the drawing in input order and break ties
      // left to right. A popped pile still counts toward the total.
      let active = null;
      for (const step of run.steps) {
        const {line,branch,locals:x} = step.catalogLessonView;
        const done = line===11 || (line===6 && !branch);
        if (line===5 || (line===6 && branch)) active = piles.indexOf(-x.heap[0]);
        if (line===7) active = piles.indexOf(x.value);
        if (line===9) piles[active] = x.remaining;
        if (done) active = null;
        step.stones1962View = {
          piles:piles.slice(), active,
          turn:done?k:line<6?0:x.operation+1,
          total:piles.reduce((a,b)=>a+b,0),
        };
        const title = line===6 && done?bi('Đã đủ lượt','All turns complete'):titles[line];
        step.title = bi('Dòng '+line+' · '+title.vi,'Line '+line+' · '+title.en);
        step.vars = step.vars.filter(v=>v.name!=='self' && v.name!=='piles');
      }
      return run;
    },
  });
}

module.exports = {attachRemoveStones1962};
