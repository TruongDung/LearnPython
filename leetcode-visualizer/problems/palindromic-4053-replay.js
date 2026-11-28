'use strict';
const {parseArguments} = require('./catalog-lesson');
const bi = (vi, en) => ({vi, en});

function attachPalindromicReplay(lesson) {
  const execute = lesson.builder;
  lesson.builder = input => {
    const [nums] = parseArguments(input, lesson.__catalog);
    if (!Array.isArray(nums) || !nums.length || nums.length > 6 || nums.some(n => !Number.isInteger(n) || n < 1 || n > 1e9) || nums.reduce((sum,n) => sum + String(n).length, 0) > 14) {
      throw Error('#4053: 1–6 số nguyên trong [1, 10⁹], tổng tối đa 14 chữ số / 1–6 integers in [1, 10⁹], at most 14 digits in total.');
    }
    const run = execute(input);
    let index = -1, candidates = [], generation = null, selected = null;
    const done = [];
    for (const step of run.steps) {
      const v = step.catalogLessonView, x = v.locals;
      if (v.line === 4 && v.branch === true) {
        index++; candidates = []; generation = null; selected = null;
      }
      if (v.line === 5 || v.line === 18) candidates = [...x.candidates].sort((a,b) => a - b);
      if ((v.line === 6 || v.line === 9) && v.branch === true) generation = null;
      if (v.line === 15) generation = v.branch === true ? {prefix:x.prefix,length:x.length,text:null,palindrome:null,added:false} : null;
      if (v.line === 16) generation = {...generation,text:x.text};
      if (v.line === 17) generation = {...generation,palindrome:x.palindrome};
      if (v.line === 18) generation = {...generation,added:true};
      if (v.line === 19) {
        const target = candidates.reduce((best,n) => Math.abs(x.value - n) < Math.abs(x.value - best) ? n : best,candidates[0]);
        selected = {index,value:x.value,target,cost:x.cost};
        if (target <= 0 || String(target) !== [...String(target)].reverse().join('') || target % 2 !== x.value % 2 || Math.abs(target - x.value) / 2 !== x.cost) throw Error('Invalid positive palindrome witness');
      }
      if (v.line === 20) done.push({...selected});
      if (v.final && (done.length !== nums.length || done.reduce((sum,a) => sum + a.cost,0) !== v.result)) throw Error('Palindrome costs do not match the executed answer');
      v.palindromic4053 = {index,candidates:[...candidates],generation:generation && {...generation},selected:selected && {...selected},done:done.map(a => ({...a}))};
    }
    return run;
  };
  delete lesson.code2; delete lesson.code2Label;
  lesson.statement = bi('Mỗi lần tăng hoặc giảm một phần tử đi 2. Tìm tổng số lần ít nhất để mỗi phần tử trở thành một số đối xứng dương; các phần tử có thể về các số khác nhau. Mô phỏng: 1–6 số trong [1, 10⁹], tổng tối đa 14 chữ số.', 'Each operation increases or decreases one element by 2. Minimize the total operations to make every element a positive palindrome; different elements may reach different palindromes. Visualization: 1–6 numbers in [1, 10⁹], at most 14 digits in total.');
  lesson.approach = [bi('Nhảy ±2 → giữ nguyên chẵn/lẻ.', 'Jump by ±2 → parity stays the same.'),bi('Thử độ dài và chữ số đầu cùng chẵn/lẻ; phản chiếu nửa đầu.', 'Try lengths and first digits of matching parity; mirror the first half.'),bi('Chọn số đối xứng gần nhất cho từng phần tử, rồi cộng số lần nhảy.', 'Choose the closest palindrome for each element, then add the jump counts.')];
  lesson.complexity = {time:'O(n · D²)',space:'O(D)',note:bi('D ≤ 10 là số chữ số lớn nhất. Không tính lịch sử mô phỏng.', 'D ≤ 10 is the largest digit count. Excludes replay history.')};
}
module.exports = {attachPalindromicReplay};
