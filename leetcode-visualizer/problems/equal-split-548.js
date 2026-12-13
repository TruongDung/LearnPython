'use strict';

const captions = [
  ['Bắt đầu từ 0', 'Start at zero'], ['Đọc một số', 'Read a number'],
  ['Cộng dồn', 'Extend the prefix sum'], ['Đếm số ô', 'Count cells'],
  ['Cắt giữa tại j', 'Middle cut at j'], ['Xóa các tổng cũ', 'Clear previous sums'],
  ['Thử cắt tại i', 'Try cut i'], ['Hai tổng trái bằng nhau?', 'Equal left sums?'],
  ['Lưu tổng bên trái', 'Save a left sum'], ['Thử cắt tại k', 'Try cut k'],
  ['Tính tổng đoạn ba', 'Sum the third part'], ['Cả bốn tổng bằng nhau?', 'Four equal sums?'],
  ['Tìm thấy ba vị trí cắt', 'Found three cuts'], ['Không có cách chia', 'No valid split'],
];

module.exports = function attach(lesson) {
  const build = lesson.builder;
  lesson.statement = {
    vi: 'Bỏ ba ô i, j, k để bốn đoạn còn lại đều khác rỗng và có cùng tổng. Nhập [[1,2,1,2,1,2,1]].',
    en: 'Remove i, j, k to leave four nonempty parts with equal sums. Enter [[1,2,1,2,1,2,1]].',
  };
  lesson.approach = [{ vi: 'Cố định j. Lưu các tổng bằng nhau bên trái rồi tìm tổng khớp bên phải.',
    en: 'Fix j. Save equal sums on the left, then look for a matching sum on the right.' }];
  lesson.builder = (input, params) => {
    const [nums] = lesson.liveArgs(input, params);
    if (!Array.isArray(nums) || !nums.length || !nums.every(n => Number.isInteger(n) && Math.abs(n) <= 1e6)) {
      throw new Error('#548 · Nhập mảng số nguyên / Enter integers [[1,2,1,2,1,2,1]].');
    }
    const run = build(input, params);
    // A Python set remembers only sums. Retain a witness cut for each sum for the diagram.
    const cuts = new Map();
    for (const step of run.steps) {
      const { line, locals: v, branch } = step.catalogLessonView;
      const end = [4,7,9,12].includes(line) && !branch;
      if (line === 7 && branch) cuts.clear();
      if (line === 11) cuts.set(v.prefix[v.i], v.i);
      const right = line >= 12 && line <= 15 && !end;
      const sum = right ? v.prefix[v.k] - v.prefix[v.j + 1] : null;
      const [vi, en] = end ? ['Hết lượt', 'Loop complete'] : captions[line - 3];
      step.title = {vi: 'Dòng ' + line + ' · ' + vi, en: 'Line ' + line + ' · ' + en};
      step.equalSplit548View = {
        line, end, saved: Array.from(cuts),
        i: right ? cuts.get(sum) ?? null : line >= 9 && line <= 11 && !end ? v.i : null,
        j: line >= 7 && line <= 15 && !(line === 7 && end) ? v.j : null,
        k: right ? v.k : null,
      };
    }
    return run;
  };
};
