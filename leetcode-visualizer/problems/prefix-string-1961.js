'use strict';

const {parseArguments} = require('./catalog-lesson');
const bi = (vi,en)=>({vi,en});

const titles = {
  init: bi('Bắt đầu với chuỗi rỗng','Start with an empty string'),
  pick: bi('Lấy từ tiếp theo','Take the next word'),
  append: bi('Ghép cả từ','Append the whole word'),
  equal: bi('Đã bằng s chưa?','Equal to s?'),
  check: bi('Còn khớp đầu chuỗi?','Still a prefix of s?'),
  match: bi('Khớp trọn từ','Whole words match'),
  extra: bi('Không thể cắt bớt từ','Cannot split a word'),
  mismatch: bi('Sai ký tự','Character mismatch'),
  exhausted: bi('Hết từ','No more words'),
};

function attachPrefixString1961(lesson) {
  const build = lesson.builder;
  function read(input) {
    const [s,words] = parseArguments(input,lesson.__catalog);
    if (typeof s!=='string' || !Array.isArray(words) || !words.every(w=>typeof w==='string')) {
      throw new TypeError('Nhập chuỗi và mảng từ / Use a string and a list of words · ["abc",["a","bc"]]');
    }
    return [s,words];
  }
  Object.assign(lesson,{
    statement: bi('Ghép một hoặc nhiều từ liên tiếp từ đầu mảng có được đúng s không?',
      'Can you make s by joining one or more whole words from the start of the array?'),
    inputLabel: bi('Chuỗi và mảng từ · [s, words]','String and words · [s, words]'),
    liveArgs: read,
    builder(input) {
      read(input);
      const run = build(input);
      let count = 0;
      for (const step of run.steps) {
        const {line,branch,locals:x} = step.catalogLessonView;
        // Python keeps the last word in locals even after the loop ends.
        if (line===5) count++;
        const phase = {
          3:'init', 4:branch?'pick':'exhausted', 5:'append', 6:'equal',
          7:'match', 8:'check', 9:x.prefix.startsWith(x.s)?'extra':'mismatch', 10:'exhausted',
        }[line];
        const index = phase==='pick'?count:phase==='exhausted'?null:count-1;
        step.prefix1961View = {phase,count,index:index<0?null:index};
        step.title = bi('Dòng '+line+' · '+titles[phase].vi,'Line '+line+' · '+titles[phase].en);
        step.vars = step.vars.filter(v=>v.name!=='self' && v.name!=='words');
      }
      return run;
    },
  });
}

module.exports = {attachPrefixString1961};
