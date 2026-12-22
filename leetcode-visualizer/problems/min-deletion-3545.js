'use strict';

const { parseArguments } = require('./catalog-lesson');
const bi = (vi,en) => ({vi,en});
const titles = {
  init: bi('Tạo bảng tần suất','Create the frequency map'),
  read: bi('Đọc một chữ','Read a letter'),
  count: bi('Tăng tần suất','Increment the frequency'),
  scanned: bi('Đã đếm hết','Scan complete'),
  extra: bi('Số loại chữ vượt k','Distinct letters over k'),
  test: bi('Cần xóa không?', 'Any deletions needed?'),
  sort: bi('Xếp từ ít đến nhiều','Sort by increasing frequency'),
  reset: bi('Khởi tạo số lần xóa','Initialize deletion count'),
  pick: bi('Chọn chữ ít gặp','Pick a least frequent letter'),
  remove: bi('Xóa mọi lần xuất hiện','Remove all occurrences'),
  enough: bi('Đã đủ k loại chữ','Reached k distinct letters'),
  result: bi('Số lần xóa ít nhất','Minimum deletions'),
};

function attachMinDeletion3545(lesson) {
  const build = lesson.builder;
  function read(input) {
    const args = parseArguments(input,lesson.__catalog);
    const [s,k] = args;
    if (typeof s !== 'string' || !/^[a-z]+$/.test(s) || !Number.isInteger(k) || k<1 || k>26) {
      throw new RangeError('Nhập chuỗi chữ thường a–z và số nguyên k từ 1 đến 26. / Use a nonempty lowercase string and an integer k from 1 to 26.');
    }
    return args;
  }

  Object.assign(lesson,{
    titleVi:bi('Xóa ít nhất để còn tối đa k ký tự khác nhau',lesson.title.en),
    statement:bi('Mỗi lượt xóa một ký tự. Cần ít nhất bao nhiêu lượt để còn tối đa k ký tự khác nhau?',
      'Delete one character per move. Find the fewest moves to leave at most k distinct characters.'),
    inputLabel:bi('["s", k] · chữ thường a–z · 1 ≤ k ≤ 26','["s", k] · lowercase a–z · 1 ≤ k ≤ 26'),
    complexity:{time:'O(n + d log d)',space:'O(d)',note:bi('d là số ký tự khác nhau, tối đa 26.','d is the number of distinct letters, at most 26.')},
    liveEditorDisabled:false,
    liveArgs:read,
    builder(input) {
      read(input);
      const run = build(input);
      let scanned = 0, removed = 0;
      for (const step of run.steps) {
        const {line,branch} = step.catalogLessonView;
        const phase = {
          3:'init', 4:branch?'read':'scanned', 5:'count', 7:'extra', 8:'test',
          9:'result', 11:'sort', 12:'reset', 13:branch?'pick':'enough',
          14:'remove', 16:'result',
        }[line];
        // A letter is only counted or removed once Python writes the new value.
        const index = phase==='read' || phase==='count' ? scanned : null;
        if (phase==='count') scanned++;
        if (phase==='remove') removed++;
        step.deletion3545View = {phase,index,scanned,removed};
        step.title = bi(`Dòng ${line} · ${titles[phase].vi}`, `Line ${line} · ${titles[phase].en}`);
        step.vars = step.vars.filter(({name})=>['k','freq','extra','order','deleted'].includes(name) ||
          (name==='ch' && (index!==null || phase==='pick' || phase==='remove')));
      }
      return run;
    },
  });
}

module.exports = {attachMinDeletion3545};
