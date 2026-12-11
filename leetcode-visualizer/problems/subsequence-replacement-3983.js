'use strict';

const { define, parseArguments } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });
const CODE = [
  'class Solution:',
  '    def canMakeSubsequence(self, s, t):',
  '        if not s:',
  '            return True',
  '        if len(s) > len(t):',
  '            return False',
  '        plain = one = 0',
  '        for j, ch in enumerate(t):',
  '            if s[one] == ch:',
  '                one += 1',
  '            one = max(one, plain + 1)',
  '            if s[plain] == ch:',
  '                plain += 1',
  '            if one == len(s):',
  '                return True',
  '        return False',
];

const EVENTS = {
  3: ['empty-check', 'Kiểm tra chuỗi nguồn', 'Check source string'],
  5: ['length-check', 'So độ dài', 'Compare lengths'],
  7: ['init', 'Khởi tạo hai con trỏ', 'Initialize both pointers'],
  8: ['scan', 'Đọc ký tự tiếp theo', 'Read the next character'],
  9: ['one-check', 'So ký tự ở nhánh ≤1 lần đổi', 'Compare on the ≤1 replacement track'],
  10: ['one-match', 'Ghép ký tự trùng', 'Match equal letters'],
  11: ['replace-check', 'So hai cách ghép', 'Compare the two options'],
  12: ['plain-check', 'So ký tự ở nhánh không đổi', 'Compare on the unchanged track'],
  13: ['plain-match', 'Tiến nhánh không đổi', 'Advance the unchanged track'],
  14: ['complete-check', 'Kiểm tra đã ghép đủ', 'Check for a complete match'],
};

function attachSubsequenceReplacement(lesson) {
  const entry = lesson.__catalog;
  const tracer = (summarizeLocals = {}) => define(3983, entry.title, 'string', entry.sample, entry.expected, CODE.join('\n'), {
    teaching: { ...entry.teaching, focus: ['j', 'ch', 'plain', 'one'] },
    traceOptions: { maxEvents: 18000, summarizeLocals },
  });
  const full = tracer();
  const compact = tracer({ s: 0, t: 0 });
  const read = input => {
    const args = parseArguments(input, entry);
    if (!args.every(value => typeof value === 'string' && /^[a-z]*$/.test(value))) {
      throw new TypeError('3983: s và t chỉ gồm chữ thường a–z / s and t use lowercase letters a–z.');
    }
    return args;
  };
  Object.assign(lesson, {
    code: CODE, liveArgs: read, debugMode: 'line-by-line',
    statement: bi('Có thể đổi tối đa một ký tự trong s. Kiểm tra s có là dãy con của t sau khi đổi hay không.',
      'Decide whether s can become a subsequence of t by changing at most one letter in s.'),
    approach: [
      bi('Quét t từ trái sang phải, theo dõi hai nhánh: không đổi và được đổi tối đa một ký tự.',
        'Scan t left to right with two tracks: no replacement and at most one replacement.'),
      bi('Muốn dùng lượt đổi tại chữ đang đọc, nối chữ đó vào nhánh không đổi trước khi nhánh này tiến.',
        'To use the replacement at the current letter, append it to the unchanged track before that track advances.'),
    ],
    complexity: { time: 'O(|t|)', space: 'O(1)', note: bi('Không tính lịch sử debug.', 'Excludes debug history.') },
  });
  lesson.builder = input => {
    const args = read(input);
    const [s, t] = args;
    const large = s.length + t.length > 120;
    const run = (large ? compact : full).builder(JSON.stringify(args));
    let plain = 0, one = 0, plainHead = null, oneHead = null, edit = null, j = null;
    for (const [position, step] of run.steps.entries()) {
      const frame = step.catalogLessonView;
      const { line, locals, branch } = frame;
      let [event, vi, en] = EVENTS[line] ?? ['done', 'Kết quả', 'Result'];
      let pair = null;
      let compared = null;
      if (event === 'scan') {
        j = branch ? locals.j : null;
        if (!branch) [event, vi, en] = ['end-scan', 'Đã quét hết t', 'End of scan'];
      } else if (event === 'one-check' || event === 'plain-check') {
        const pointer = event === 'one-check' ? one : plain;
        compared = { s: pointer, t: j, equal: branch };
      } else if (event === 'one-match') {
        pair = { s: one, t: j, prev: oneHead };
        oneHead = position;
      } else if (event === 'replace-check' && locals.one > one) {
        // Use the previous unchanged track. It has not consumed t[j] yet.
        pair = { s: plain, t: j, prev: plainHead, replacement: true };
        oneHead = position;
        edit = { s: plain, t: j };
        [event, vi, en] = ['replace', 'Đổi một ký tự', 'Replace one letter'];
      } else if (event === 'plain-match') {
        pair = { s: plain, t: j, prev: plainHead };
        plainHead = position;
      }
      plain = locals.plain ?? plain;
      one = locals.one ?? one;
      step.subsequence3983View = {
        strings: position === 0 ? { s, t } : undefined,
        j, plain, one, plainHead, oneHead, pair, edit, compared, event,
        result: step.final ? run.answer : null,
      };
      if (large) frame.args = [];
      step.title = bi(`Dòng ${line} · ${vi}`, `Line ${line} · ${en}`);
    }
    return run;
  };
}

module.exports = { attachSubsequenceReplacement };
