'use strict';

const { parseArguments } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });
const titles = {
  3: bi('Độ dài hai chuỗi', 'String lengths'),
  4: bi('Mốc bắt đầu trong s', 'Start positions in s'),
  5: bi('Mốc kết thúc trong t', 'End positions in t'),
  6: bi('Khởi tạo độ dài lớn nhất', 'Initialize the maximum'),
  8: bi('Chọn chuỗi', 'Select a string'),
  9: bi('Độ dài chuỗi', 'String length'),
  10: bi('Khởi tạo bảng đối xứng', 'Initialize palindrome table'),
  11: bi('Chọn đầu trái', 'Pick the left end'),
  12: bi('Chọn đầu phải', 'Pick the right end'),
  13: bi('So sánh hai đầu', 'Compare endpoints'),
  14: bi('Hai đầu khác nhau', 'Different endpoints'),
  15: bi('Kiểm tra phần giữa', 'Check the center'),
  16: bi('Phần giữa không đối xứng', 'Center is not a palindrome'),
  17: bi('Đánh dấu đoạn đối xứng', 'Mark a palindrome'),
  18: bi('Đo độ dài đoạn', 'Measure the substring'),
  19: bi('Chọn bảng cần lưu', 'Choose the table'),
  20: bi('Lưu theo đầu trái', 'Store by left endpoint'),
  22: bi('Lưu theo đầu phải', 'Store by right endpoint'),
  23: bi('So với đoạn tốt nhất', 'Compare with the best'),
  25: bi('Khởi tạo bảng ghép cặp', 'Initialize pair counts'),
  26: bi('Chọn ký tự trong s', 'Pick a character in s'),
  27: bi('Duyệt ngược t', 'Scan t backwards'),
  28: bi('So sánh s và t', 'Compare s and t'),
  29: bi('Bỏ qua cặp khác nhau', 'Skip a mismatch'),
  30: bi('Thêm một cặp đối xứng', 'Add a mirrored pair'),
  31: bi('Lưu số cặp', 'Store the pair count'),
  32: bi('Chọn phần giữa dài hơn', 'Choose the longer center'),
  33: bi('Ghép hai đầu và phần giữa', 'Join the pairs and center'),
  34: bi('So với đoạn tốt nhất', 'Compare with the best'),
  36: bi('Đoạn đối xứng dài nhất', 'Longest palindrome'),
};

const rollingTitles = {
  ...titles,
  10: bi('Tạo hàng kiểm tra đối xứng', 'Initialize the palindrome row'),
  12: bi('Duyệt từ phải sang trái', 'Scan right to left'),
  14: bi('Kiểm tra phần giữa', 'Check the center'),
  15: bi('Ghi vào hàng pal', 'Write to the palindrome row'),
  16: bi('Đoạn đối xứng?', 'Palindrome?'),
  17: bi('Bỏ qua đoạn này', 'Skip this substring'),
  25: bi('Khởi tạo hàng ghép cặp', 'Initialize the pair row'),
  27: bi('Duyệt t từ trái sang phải', 'Scan t left to right'),
  28: bi('Đếm số cặp đối xứng', 'Count mirrored pairs'),
  29: bi('Ghi số cặp vào dp', 'Write the pair count'),
  30: bi('Có cặp đối xứng?', 'Any mirrored pairs?'),
  31: bi('Bỏ qua cặp khác nhau', 'Skip a mismatch'),
};

function attachPalindrome(lesson) {
  const rolling = lesson.id === 3504;
  const pairLine = rolling ? 28 : 30;
  const labels = rolling ? rollingTitles : titles;
  const build = lesson.builder;
  function read(input) {
    const args = parseArguments(input, lesson.__catalog);
    if (!args.every(x => typeof x === 'string' && /^[a-z]{1,30}$/.test(x))) {
      throw new RangeError('Mỗi chuỗi gồm 1–30 chữ thường a–z / Use 1–30 lowercase letters per string.');
    }
    return args;
  }

  Object.assign(lesson, {
    titleVi: bi('Ghép hai chuỗi con đối xứng ' + (rolling ? 'II' : 'I'), lesson.title.en),
    inputLabel: bi('[s, t] · 1–30 chữ thường mỗi chuỗi', '[s, t] · 1–30 lowercase letters each'),
    statement: bi('Ghép một đoạn của s với một đoạn của t theo thứ tự đó. Có thể lấy đoạn rỗng. Tìm độ dài đối xứng lớn nhất.',
      'Join a substring of s to one of t, in that order. Either can be empty. Find the longest palindrome length.'),
    complexity: {
      time: 'O(m² + n² + mn)', space: rolling ? 'O(m + n)' : 'O(m² + n² + mn)',
      note: rolling ? bi('Mỗi bảng DP chỉ giữ một hàng.', 'Each DP table keeps one row.') :
        bi('Hai bảng đối xứng và bảng ghép cặp.', 'Two palindrome scans and a pair table.'),
    },
    liveEditorDisabled: false,
    liveArgs: read,
    builder(input) {
      const [s, t] = read(input);
      const run = build(input);
      // Keep the two boundary tables, not a copy of the full matrices per frame.
      const start = Array(s.length + 1).fill(0), end = Array(t.length + 1).fill(0);
      let winner = null, row = null;
      run.steps.forEach((step, at) => {
        const { line, locals: x, branch } = step.catalogLessonView;
        const exhausted = [8,11,12,26,27].includes(line) && !branch;
        const phase = step.final ? 'done' : line >= 25 ? 'join' : x.side === 1 ? 't' : 's';
        const scanning = line >= 11 && line <= 23;
        const l = scanning && !(line === 11 && exhausted) ? x.l : null;
        const r = scanning && line >= 12 && !exhausted ? x.r : null;
        const i = phase === 'join' && line >= 26 && !(line === 26 && exhausted) ? x.i : null;
        const j = phase === 'join' && line >= 27 && !exhausted ? x.j : null;
        if (line === 20) start[l] = Math.max(start[l], x.length);
        if (line === 22) end[r+1] = Math.max(end[r+1], x.length);
        if (rolling) {
          if (line === 10) row = Array(x.size).fill(false);
          if (line === 15) row[r] = x.same && x.inner;
          if (line === 25) row = Array(t.length+1).fill(0);
          if (line === 29) row[j] = x.pairs;
        }

        // Each selection uses half-open ranges in s and t. The middle can
        // extend only one of them, so both substrings stay contiguous.
        let selection = null;
        if (r !== null) {
          selection = x.side === 0 ? { a:l, b:r+1, c:0, d:0, pairs:0 } :
            { a:0, b:0, c:l, d:r+1, pairs:0 };
        } else if (j !== null) {
          const pairs = line >= pairLine && x.pairs ? x.pairs : 1;
          const mid = line >= 32 ? x.middle : 0;
          const fromS = start[i+1] >= end[j];
          selection = { a:i+1-pairs, b:i+1+(fromS ? mid : 0), c:j-(fromS ? 0 : mid), d:j+pairs, pairs };
        }
        if ((line === 23 || line === 34) && x.best > (winner?.length ?? 0)) {
          winner = { ...selection, length:x.best, at };
        }
        const title = exhausted ? bi('Kết thúc vòng lặp', 'Loop complete') : labels[line];
        step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
        step.palindrome3503View = {
          ...(rolling && { rolling, row:line >= 10 && !step.final ? row.slice() : null }),
          phase, l, r, i, j, start:line >= 4 ? start.slice() : null,
          end:line >= 5 ? end.slice() : null, selection:step.final ? winner : selection, winner,
        };
        const active = scanning ? ['l','r','length','best'] : ['i','j','pairs','middle','length','best'];
        step.vars = step.vars.filter(v => active.includes(v.name) &&
          (v.name !== 'length' || line >= 18 && line <= 23 || line === 33 || line === 34) &&
          (v.name !== 'pairs' || line >= pairLine && line <= 34) &&
          (v.name !== 'middle' || line >= 32 && line <= 34) &&
          (![ 'l', 'r', 'i', 'j' ].includes(v.name) || step.palindrome3503View[v.name] != null));
      });
      return run;
    },
  });
}

module.exports = { attachPalindrome };
