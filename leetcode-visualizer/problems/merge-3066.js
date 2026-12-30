'use strict';

const {parseArguments} = require('./catalog-lesson');
const bi = (vi,en)=>({vi,en});
const titles = {
  4:bi('Các số ban đầu','Starting numbers'),
  5:bi('Sao chép mảng','Copy the array'),
  6:bi('Đưa số nhỏ nhất lên đỉnh','Move the minimum to the root'),
  7:bi('Chưa ghép lần nào','Start at zero operations'),
  8:bi('Kiểm tra số nhỏ nhất','Check the minimum'),
  9:bi('Lấy số nhỏ nhất','Pop the smallest number'),
  10:bi('Lấy số nhỏ thứ hai','Pop the second smallest'),
  11:bi('Nhân đôi số nhỏ hơn rồi cộng','Double the smaller number and add'),
  12:bi('Đưa số mới vào heap','Push the new number'),
  13:bi('Đếm một lần ghép','Count one merge'),
  14:bi('Đã đạt ngưỡng','Threshold reached'),
};

module.exports = function attachMerge(lesson) {
  const build = lesson.builder;
  function read(input) {
    const [a,k] = parseArguments(input,lesson.__catalog);
    const valid = n=>Number.isInteger(n) && n>=1 && n<=1e9;
    if (!Array.isArray(a) || !a.length || !a.every(valid) || !valid(k)) {
      throw new RangeError('Nhập các số nguyên dương và k / Use positive integers and k · [[2,11,10,1,3],10]');
    }
    return [a,k];
  }
  Object.assign(lesson,{
    titleVi:bi('Ghép hai số nhỏ nhất để đạt ngưỡng',lesson.title.en),
    statement:bi('Ghép hai số nhỏ nhất thành 2 × x + y với x ≤ y. Sau bao nhiêu lượt thì mọi số đều ≥ k?',
      'Merge the two smallest numbers into 2 × x + y, where x ≤ y. When will every number reach k?'),
    inputLabel:bi('Mảng và ngưỡng · [nums, k]','Numbers and threshold · [nums, k]'),
    complexity:{...lesson.complexity,time:'O(n log n)',space:'O(n)'},
    liveArgs:read,
    builder(input) {
      read(input);
      const run = build(input);
      for (const step of run.steps) {
        const {line,locals:x} = step.catalogLessonView;
        if (step.final && x.heap[0]<x.k) {
          throw new RangeError('Không thể đạt k với mảng này / This array cannot reach k.');
        }
        // Avoid showing stale operands from the previous Python loop iteration.
        const merging = line>=9 && line<=13;
        step.merge3066View = {
          x:merging?x.x:null, y:merging && line>=10?x.y:null,
          merged:merging && line>=11?x.merged:null,
        };
        const title = titles[line];
        step.title = bi('Dòng '+line+' · '+title.vi,'Line '+line+' · '+title.en);
        step.vars = step.vars.filter(v=>v.name!=='self' && v.name!=='nums');
      }
      return run;
    },
  });
};
