'use strict';

const { parseArguments } = require('./catalog-lesson');
const bi = (vi,en) => ({vi,en});
const titles = {
  init: bi('Độ dài hai chuỗi','String lengths'),
  setup: bi('Ghi nhớ kết quả DFS','Memoize DFS results'),
  enter: bi('Xét trạng thái mới','Enter a new state'),
  end: bi('Còn ký tự chưa khớp?', 'Any unmatched characters?'),
  test: bi('Có thể đọc số?', 'Can we read a number?'),
  digit: bi('Tìm chữ số tiếp theo','Look for the next digit'),
  number: bi('Thử độ dài','Try a length'),
  retry: bi('Quay lui','Backtrack'),
  consume: bi('Ghép chữ với ô trống','Match a letter to a blank'),
  equal: bi('So hai chữ','Compare letters'),
  cache: bi('Dùng kết quả đã nhớ','Reuse a cached result'),
  done: bi('Trả kết quả nhánh','Return from this branch'),
  result: bi('Kết quả','Result'),
};

function attachEncodedStrings(lesson) {
  const build = lesson.builder;
  function read(input) {
    const args = parseArguments(input, lesson.__catalog);
    if (!args.every(s => typeof s === 'string' && /^[a-z1-9]{1,40}$/.test(s) && !/\d{4}/.test(s))) {
      throw new RangeError('Mỗi chuỗi dài 1–40, gồm a–z và 1–9, tối đa 3 chữ số liên tiếp. / Use 1–40 letters a–z or digits 1–9 and at most 3 consecutive digits.');
    }
    return args;
  }

  Object.assign(lesson, {
    titleVi: bi('Hai chuỗi mã hóa có thể cùng chuỗi gốc?', lesson.title.en),
    statement: bi('Mỗi số thay cho từng ấy ký tự bất kỳ. Có thể tách 12 thành 1 và 2. Hai chuỗi có thể cùng mã hóa một chuỗi gốc không?',
      'Each number stands for that many letters. 12 can also mean 1 then 2. Can both encodings describe the same string?'),
    inputLabel: bi('[s1, s2] · a–z, 1–9 · tối đa 3 chữ số liền nhau','[s1, s2] · a–z, 1–9 · up to 3 digits in a row'),
    complexity: { time:'O(m · n · D)', space:'O(m · n · D)', note:bi(
      'D là số giá trị diff có thể có, từ −999 đến 999.',
      'D counts possible differences from −999 to 999.') },
    liveEditorDisabled:false,
    liveArgs:read,
    builder(input) {
      read(input);
      const run = build(input);
      const stack = [], memo = new Map();
      let leaf = null, states = 0;
      run.steps.forEach((step, at) => {
        const {line,locals:x,branch,frames,returning,returned} = step.catalogLessonView;
        const depth = frames.length - 1;
        // Trace events occur after a statement. On return, discard the child's
        // stack entry before drawing the caller. Cache hits never add a frame.
        stack.length = depth;
        if (line === 9) {
          stack[depth-1] = at;
          states++;
        }
        const entry = stack.at(-1) ?? null;
        const parent = stack.at(-2) ?? null;
        const side = line >= 12 && line <= 20 ? 1 : line >= 22 && line <= 30 ? 2 : null;
        const digit = [14,24].includes(line) ? branch : [15,16,17,18,19,25,26,27,28,29].includes(line);
        const probe = digit ? (side === 1 ? x.p : x.q) : null;
        const length = [17,18,19,27,28,29].includes(line) ? x.num : null;
        let child;
        if (line === 18) child = [x.p+1,x.j,x.diff+x.num];
        if (line === 28) child = [x.i,x.q+1,x.diff-x.num];
        if (line === 33) child = [x.i,x.j+1,x.diff-1];
        if (line === 35) child = [x.i+1,x.j,x.diff+1];
        if (line === 38) child = [x.i+1,x.j+1,0];
        const previous = run.steps[at-1]?.catalogLessonView;
        const cachedAt = child && !previous.returning ? memo.get(child.join(',')) : null;
        if (returning && depth) memo.set([x.i,x.j,x.diff].join(','),at);
        if (line === 10 || line === 39) leaf = at;

        let phase = 'digit';
        if (step.final) phase = 'result';
        else if (line === 5) phase = 'init';
        else if (line < 9) phase = 'setup';
        else if (line === 9) phase = 'enter';
        else if (line === 10) phase = 'end';
        else if (cachedAt != null) phase = 'cache';
        else if (returning) phase = 'done';
        else if ([12,22].includes(line)) phase = 'test';
        else if ([17,27].includes(line)) phase = 'number';
        else if ([18,28].includes(line)) phase = branch ? 'done' : 'retry';
        else if ([32,34].includes(line)) phase = 'consume';
        else if ([36,37].includes(line)) phase = 'equal';
        step.encoded2060View = {
          phase,entry,parent,side,probe,length,states,cachedAt,
          leaf:step.final ? leaf : null,
        };
        const title = titles[phase];
        step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
        step.vars = step.vars.filter(({name}) => ['i','j','diff'].includes(name) ||
          (name === 'num' && (length != null || line === 13 || line === 23 || probe !== null)) ||
          (probe !== null && name === (side === 1 ? 'p' : 'q')) ||
          (!depth && !step.final && ['m','n'].includes(name)));
        if (returning) step.vars.push({name:'return',value:returned});
      });
      return run;
    },
  });
}
module.exports = { attachEncodedStrings };
