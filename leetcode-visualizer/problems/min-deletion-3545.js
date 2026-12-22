'use strict';

const { define, parseArguments } = require('./catalog-lesson');
const bi = (vi,en) => ({vi,en});
const titles = {
  init: bi('Tạo bảng tần suất','Create the frequency map'),
  read: bi('Đọc một chữ','Read a letter'),
  count: bi('Tăng tần suất','Increment the frequency'),
  scanned: bi('Đã đếm hết','Scan complete'),
  extra: bi('Số loại chữ vượt k','Distinct letters over k'),
  test: bi('Cần xóa không?', 'Any deletions needed?'),
  sort: bi('Xếp từ ít đến nhiều','Sort by increasing frequency'),
  pairs: bi('Ghép tần suất với chữ','Pair counts with letters'),
  heapify: bi('Đưa tần suất nhỏ nhất lên gốc','Move the minimum to the root'),
  check: bi('Còn hơn k loại chữ?', 'More than k distinct letters?'),
  pop: bi('Lấy chữ ở gốc','Pop the root'),
  reset: bi('Khởi tạo số lần xóa','Initialize deletion count'),
  pick: bi('Chọn chữ ít gặp','Pick a least frequent letter'),
  remove: bi('Xóa mọi lần xuất hiện','Remove all occurrences'),
  enough: bi('Đã đủ k loại chữ','Reached k distinct letters'),
  result: bi('Số lần xóa ít nhất','Minimum deletions'),
};

function attachMinDeletion3545(lesson) {
  const build = lesson.builder;
  const {id,title,group,sample,expected,names,engine} = lesson.__catalog;
  const heap = define(id,title,group,sample,expected,`from heapq import heapify, heappop

class Solution:
    def minDeletion(self, s: str, k: int) -> int:
        freq = {}
        for ch in s:
            freq[ch] = freq.get(ch, 0) + 1

        heap = [(freq[c], c) for c in freq]
        heapify(heap)

        deleted = 0
        while len(heap) > k:
            count, ch = heappop(heap)
            deleted += count

        return deleted`, {names,engine});
  const sortLabel = bi('1. Sắp xếp','1. Sorting');
  const heapLabel = bi('2. Priority Queue · Min-heap','2. Priority Queue · Min-heap');

  function read(input) {
    const args = parseArguments(input,lesson.__catalog);
    const [s,k] = args;
    if (typeof s !== 'string' || !/^[a-z]+$/.test(s) || !Number.isInteger(k) || k<1 || k>26) {
      throw new RangeError('Nhập chuỗi chữ thường a–z và số nguyên k từ 1 đến 26. / Use a nonempty lowercase string and an integer k from 1 to 26.');
    }
    return args;
  }

  function replay(input,block) {
    read(input);
    const run = block===2 ? heap.builder(input) : build(input);
    let scanned = 0, removed = 0;
    for (const step of run.steps) {
      const {line,branch} = step.catalogLessonView;
      const phase = block===2 ? {
        5:'init', 6:branch?'read':'scanned', 7:'count', 9:'pairs', 10:'heapify',
        12:'reset', 13:'check', 14:'pop', 15:'remove', 17:'result',
      }[line] : {
        3:'init', 4:branch?'read':'scanned', 5:'count', 7:'extra', 8:'test',
        9:'result', 11:'sort', 12:'reset', 13:branch?'pick':'enough',
        14:'remove', 16:'result',
      }[line];
      // Only commit a removal once Python adds its cost to deleted.
      const index = phase==='read' || phase==='count' ? scanned : null;
      if (phase==='count') scanned++;
      if (phase==='remove') removed++;
      step.codeBlock = block;
      step.deletion3545View = {phase,index,scanned,removed};
      step.title = bi(`Dòng ${line} · ${titles[phase].vi}`, `Line ${line} · ${titles[phase].en}`);
      step.vars = step.vars.filter(({name})=>['k','freq','extra','order','heap','deleted'].includes(name) ||
        (['ch','count'].includes(name) && (index!==null || ['pick','pop','remove'].includes(phase))));
    }
    return run;
  }

  Object.assign(lesson,{
    titleVi:bi('Xóa ít nhất để còn tối đa k ký tự khác nhau',lesson.title.en),
    statement:bi('Mỗi lượt xóa một ký tự. Cần ít nhất bao nhiêu lượt để còn tối đa k ký tự khác nhau?',
      'Delete one character per move. Find the fewest moves to leave at most k distinct characters.'),
    inputLabel:bi('["s", k] · chữ thường a–z · 1 ≤ k ≤ 26','["s", k] · lowercase a–z · 1 ≤ k ≤ 26'),
    complexity:{time:'O(n + d log d)',space:'O(d)',note:bi('d là số ký tự khác nhau, tối đa 26.','d is the number of distinct letters, at most 26.')},
    liveEditorDisabled:false,
    liveArgs:read,
    tags:[{key:'heap',vi:'Heap',en:'Heap'}],
    extraParams:[{key:'approach',type:'select',label:bi('Cách giải','Approach'),default:1,
      options:[{value:1,label:sortLabel},{value:2,label:heapLabel}]}],
    codeLabel:sortLabel,
    code2:heap.code,
    code2Label:heapLabel,
    complexity2:{time:'O(n + d + m log d)',space:'O(d)',note:bi(
      'd là số loại chữ. Tạo heap trong O(d), lấy ra m = max(0, d − k) lần.',
      'd distinct letters. Build in O(d), then pop m = max(0, d − k) times.')},
    builder:input=>replay(input,1),
    builder2:input=>replay(input,2),
  });
}

module.exports = {attachMinDeletion3545};
