'use strict';

const {parseArguments} = require('./catalog-lesson');
const bi = (vi,en)=>({vi,en});
const titles = {
  4:bi('Các từ ban đầu','Starting words'),
  5:bi('Đếm từng chữ','Count each letter'),
  6:bi('Gom các cặp giống nhau','Collect matching pairs'),
  7:bi('Từ ngắn trước','Shortest first'),
  8:bi('Bắt đầu đếm từ đối xứng','Start counting palindromes'),
  9:bi('Chọn độ dài tiếp theo','Pick the next length'),
  10:bi('Mỗi hai ô cần một cặp','One pair per two slots'),
  11:bi('Đủ cặp không?','Enough pairs?'),
  12:bi('Thiếu cặp, dừng lại','Too few pairs, stop'),
  13:bi('Đặt các cặp đối xứng','Place the matching pairs'),
  14:bi('Thêm một từ đối xứng','Count one more palindrome'),
  15:bi('Kết quả · một cách xếp','Result · one possible arrangement'),
};

module.exports = function attachPalindromePairs(lesson) {
  const build = lesson.builder;
  function read(input) {
    const [words] = parseArguments(input,lesson.__catalog);
    if (!Array.isArray(words) || !words.length || !words.every(w=>typeof w==='string' && /^[a-z]+$/.test(w))) {
      throw new RangeError('Nhập các từ gồm chữ thường a–z / Use nonempty lowercase words · [["abc","ab"]]');
    }
    return [words];
  }
  Object.assign(lesson,{
    titleVi:bi('Tối đa số từ đối xứng',lesson.title.en),
    statement:bi('Đổi chỗ hai chữ bất kỳ, kể cả giữa các từ. Tạo được nhiều nhất bao nhiêu từ đọc xuôi ngược như nhau?',
      'Swap any two letters, even across words. How many words can read the same both ways?'),
    inputLabel:bi('Danh sách từ · [words]','Word list · [words]'),
    complexity:{time:'O(m + n log n)',space:'O(m + n)',note:bi('n từ, m chữ cái.','n words, m letters.')},
    liveArgs:read,
    builder(input) {
      read(input);
      const run = build(input);
      for (const step of run.steps) {
        const {line,locals:x,branch} = step.catalogLessonView;
        const exhausted = line===9 && !branch;
        // Line 13 spends the pairs one statement before ans is incremented.
        const filled = (x.ans??0) + Number(line===13);
        const active = line<9 || exhausted || step.final ? null : line===14?x.ans-1:x.ans;
        const short = line===12 || (line===11 && branch);
        step.pairs3035View = {active,filled,short};
        const title = exhausted ? bi('Đã xét hết các từ','All words checked') : titles[line];
        step.title = bi('Dòng '+line+' · '+title.vi,'Line '+line+' · '+title.en);
        step.vars = step.vars.filter(v=>v.name!=='self' && v.name!=='words');
      }
      return run;
    },
  });
};
