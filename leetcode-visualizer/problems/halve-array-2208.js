'use strict';

const {parseArguments} = require('./catalog-lesson');
const bi = (vi,en)=>({vi,en});
const titles = {
  4:bi('Mảng ban đầu','Starting array'),
  5:bi('Mục tiêu giảm','Reduction target'),
  6:bi('Chưa giảm tổng','Start at zero reduction'),
  7:bi('Khởi tạo bộ đếm','Start the counter'),
  8:bi('Đổi dấu để dùng min-heap','Negate values for a min-heap'),
  9:bi('Số âm nhỏ nhất lên đầu','Smallest negative at the root'),
  10:bi('Cần giảm thêm','More reduction needed'),
  11:bi('Lấy số lớn nhất','Pop the largest value'),
  12:bi('Chia đôi, không làm tròn','Halve without rounding'),
  13:bi('Cộng phần vừa giảm','Accumulate the reduction'),
  14:bi('Đưa nửa còn lại vào heap','Push the other half back'),
  15:bi('Thêm một lượt','Count the operation'),
  16:bi('Số lượt tối thiểu','Minimum operations'),
};

module.exports = function attachHalveArray(lesson) {
  const build = lesson.builder;
  const read = input=>{
    const [nums] = parseArguments(input,lesson.__catalog);
    if (!Array.isArray(nums) || !nums.length || !nums.every(n=>Number.isInteger(n) && n>=1 && n<=1e7)) {
      throw new RangeError('Nhập mảng số nguyên từ 1 đến 10⁷ / Enter integers from 1 to 10⁷ · [[5,19,8,1]]');
    }
    return [nums];
  };
  Object.assign(lesson,{
    titleVi:bi('Giảm tổng mảng còn một nửa',lesson.title.en),
    statement:bi('Mỗi lượt chia đôi một số. Cần ít nhất bao nhiêu lượt để tổng còn tối đa một nửa?',
      'Halve one number per turn. How few turns bring the sum down to half or less?'),
    inputLabel:bi('Mảng số dương · [nums]','Positive integers · [nums]'),
    complexity:{...lesson.complexity,time:'O(n log n)',space:'O(n)'},
    liveArgs:read,
    builder(input) {
      const [values] = read(input);
      const run = build(input);
      // Heap entries contain no indices. Keep the original bar order, using
      // the leftmost equal value for a deterministic picture on ties.
      let active = null;
      for (const step of run.steps) {
        const {line,branch,locals:x} = step.catalogLessonView;
        if (line===9 || line===10) active = branch===false?null:values.indexOf(-x.heap[0]);
        if (line===11) active = values.indexOf(x.largest);
        if (line===13) values[active] = x.half;
        if (line===16) active = null;
        step.halve2208View = {values:values.slice(),active};
        const title = line===10 && !branch ? bi('Đã đạt mục tiêu','Target reached') : titles[line];
        step.title = bi('Dòng '+line+' · '+title.vi,'Line '+line+' · '+title.en);
        step.vars = step.vars.filter(v=>v.name!=='self' && v.name!=='nums');
      }
      return run;
    },
  });
};
