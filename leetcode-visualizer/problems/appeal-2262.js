'use strict';

const { parseArguments } = require('./catalog-lesson');
const bi = (vi,en) => ({vi,en});
const labels = {
  'init-ans': bi('Khởi tạo ans','Initialize ans'),
  'init-dp': bi('Khởi tạo dp','Initialize dp'),
  'init-last': bi('Khởi tạo lastSeen','Initialize lastSeen'),
  pick: bi('Chọn ký tự cuối','Pick the last character'),
  gain: bi('Chuỗi con được +1','Substrings that gain +1'),
  sum: bi('Cộng dp vào ans','Add dp to ans'),
  record: bi('Ghi vị trí mới nhất','Record the latest position'),
  end: bi('Đã duyệt hết chuỗi','Scan complete'),
  result: bi('Tổng appeal','Total appeal'),
};

function attachAppeal2262(lesson) {
  const build = lesson.builder;
  function read(input) {
    const args = parseArguments(input,lesson.__catalog);
    if (typeof args[0] !== 'string' || !/^[a-z]+$/.test(args[0])) {
      throw new TypeError('Nhập chuỗi chữ thường a–z / Enter a nonempty lowercase string.');
    }
    return args;
  }

  Object.assign(lesson,{
    titleVi:bi('Tổng appeal của chuỗi',lesson.title.en),
    statement:bi('Appeal của một chuỗi con là số ký tự phân biệt trong nó. Cộng appeal của mọi chuỗi con liên tiếp.',
      'The appeal of a substring is its number of distinct characters. Sum the appeal of all contiguous substrings.'),
    inputLabel:bi('["s"] · chữ thường a–z','["s"] · lowercase a–z'),
    approach:[bi('dp là tổng appeal của các chuỗi con kết thúc tại i. s[i] chỉ làm tăng appeal của các chuỗi con bắt đầu sau lần xuất hiện trước của nó, nên dp += i − lastSeen[s[i]].',
      'dp is the total appeal of substrings ending at i. s[i] only raises the appeal of substrings starting after its previous occurrence, so dp += i − lastSeen[s[i]].')],
    complexity:{time:'O(n)',space:'O(1)',note:bi('lastSeen tối đa 26 chữ cái.','lastSeen holds at most 26 letters.')},
    liveEditorDisabled:false,
    liveArgs:read,
    builder(input) {
      read(input);
      const run = build(input);
      let prev = null;
      for (const step of run.steps) {
        const {line,branch,locals:x} = step.catalogLessonView;
        const phase = {
          4:'init-ans', 5:'init-dp', 6:'init-last', 7:branch?'pick':'end',
          8:'gain', 9:'sum', 10:'record', 11:'result',
        }[line];
        const i = line >= 7 && line <= 10 && phase !== 'end' ? x.i : null;
        // lastSeen still holds the previous occurrence until line 10 rewrites it.
        if (phase === 'pick') prev = x.lastSeen?.[x.c] ?? -1;
        step.appeal2262View = {phase,i,prev:i===null?null:prev,gain:i===null?null:i-prev};
        step.title = bi(`Dòng ${line} · ${labels[phase].vi}`, `Line ${line} · ${labels[phase].en}`);
        step.vars = step.vars.filter(({name}) =>
          ['ans','dp'].includes(name) || i !== null && ['i','c'].includes(name));
      }
      return run;
    },
  });
}

module.exports = {attachAppeal2262};
