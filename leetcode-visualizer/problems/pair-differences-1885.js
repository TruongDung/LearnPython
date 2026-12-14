'use strict';

const bi = (vi,en) => ({vi,en});

module.exports = function attach(lesson) {
  const build = lesson.builder, parse = lesson.liveArgs;
  lesson.premium = true;
  lesson.inputLabel = bi('[nums1, nums2] · cùng độ dài, tối đa 80 số','[nums1, nums2] · equal length, up to 80 numbers');
  lesson.statement = bi('Đếm cặp i < j có nums1[i] + nums1[j] > nums2[i] + nums2[j].',
    'Count pairs i < j where nums1[i] + nums1[j] > nums2[i] + nums2[j].');
  lesson.approach = [bi('Trừ theo cột → sắp tăng → tìm cặp có tổng dương.',
    'Subtract each column → sort → count pairs with positive sum.')];
  lesson.liveArgs = input => {
    const args = parse(input);
    if (!args.every(a=>Array.isArray(a) && a.length && a.length===args[0].length &&
        a.every(n=>Number.isInteger(n) && n>=1 && n<=100000))) {
      throw new RangeError('Hai mảng cùng độ dài / Equal nonempty arrays · 1 ≤ nums[i] ≤ 100000.');
    }
    return args;
  };
  lesson.builder = input => {
    const [a,b] = lesson.liveArgs(input);
    const run = build(input);
    // Python sort is stable. Preserve the source column even for equal differences.
    const order = a.map((_,i)=>i).sort((i,j)=>(a[i]-b[i])-(a[j]-b[j]));
    let sorted = false, column = null, check = null;
    const history = [];
    run.steps.forEach((step,index)=>{
      const {locals:x,source,branch} = step.catalogLessonView;
      const line = source.trim();
      let event = '';
      if (line.startsWith('for a,')) column = branch ? x.diff.length : null;
      if (line.startsWith('diff.append')) event = 'diff';
      if (line==='diff.sort()') {
        sorted = true;
        event = 'sort';
      }
      if (line.startsWith('pair_sum =')) {
        check = {left:x.left,right:x.right,sum:x.pair_sum,index};
        event = 'compare';
      }
      if (line.startsWith('answer +=') || line==='left += 1') {
        const gain = check.sum>0 ? check.right-check.left : 0;
        history.push({...check,gain,index:gain ? index : check.index});
        event = gain ? 'count' : 'skip';
      }
      if (line==='right -= 1' || line==='left += 1') check = null;
      step.pairDifferencesView = {sorted,order,column,check,history:[...history],event};
    });
    return run;
  };
};
