'use strict';

const base = require('./guided-3000-4000')[3561];
const {
  runTrace
} = require('./wasm-picture-trace');
const bi = (vi, en) => ({
  vi,
  en
});
const clone = value => JSON.parse(JSON.stringify(value));
const code = `class Solution:
    def resultingString(self, s):
        stack = []

        for i, char in enumerate(s):
            difference = abs(ord(stack[-1]) - ord(char)) if stack else 0
            if stack and difference in (1, 25):
                stack.pop()
            else:
                stack.append(char)

        return "".join(stack)`.split('\n');
function parse(input, live = false) {
  let s = input;
  try {
    if (typeof s === 'string' && /^[\["]/.test(s.trim())) s = JSON.parse(s);
    if (Array.isArray(s) && s.length === 1) s = s[0];
  } catch (_) {
    s = null;
  }
  const limit = live ? 100000 : 24;
  if (typeof s !== 'string' || !s.length || s.length > limit || !/^[a-z]+$/.test(s)) throw new RangeError('#3561: nhập s hoặc [s], 1–' + limit + ' chữ thường / enter s or [s], 1–' + limit + ' lowercase letters.');
  return s;
}
function builder(input) {
  const s = parse(input),
    native = runTrace({
      code: code.join('\n'),
      method: 'resultingString',
      args: [s],
      maxEvents: 1000,
      failOnTruncate: true
    });
  const state = {
    stackIds: [],
    removed: [],
    history: [],
    actions: [],
    current: null,
    consumed: false
  };
  const steps = native.events.map((event, index) => {
    const x = event.locals,
      line = event.line,
      source = code[line - 1].trim(),
      final = event.returning;
    if (source === 'for i, char in enumerate(s):' && event.branch) {
      state.current = null;
      state.consumed = false;
    }
    if (source.startsWith('difference =')) {
      const left = state.stackIds.at(-1) ?? null;
      state.current = {
        left,
        right: x.i,
        difference: left === null ? null : x.difference,
        match: null,
        step: index
      };
    }
    if (source === 'if stack and difference in (1, 25):') state.current = {
      ...state.current,
      match: event.branch,
      step: index
    };
    if (source === 'stack.pop()') {
      const left = state.stackIds.pop(),
        pair = {
          left,
          right: x.i,
          difference: x.difference,
          step: index
        };
      state.removed.push(left, x.i);
      state.history.push(pair);
      state.actions.push({
        kind: 'pop',
        ...pair
      });
      state.consumed = true;
    }
    if (source === 'stack.append(char)') {
      state.stackIds.push(x.i);
      state.actions.push({
        kind: 'push',
        right: x.i,
        step: index
      });
      state.consumed = true;
    }
    const unread = x.i === undefined ? 0 : x.i + (state.consumed ? 1 : 0),
      remaining = [...state.stackIds, ...Array.from({
        length: s.length - unread
      }, (_, i) => i + unread)];
    const view = {
      s,
      x: clone(x),
      line,
      source,
      scope: event.scope,
      condition: event.branch,
      state: clone(state),
      remaining,
      unread,
      checking: source === 'if stack and difference in (1, 25):',
      update: source === 'stack.pop()' || source === 'stack.append(char)',
      final,
      answer: final ? native.answer : null
    };
    return {
      arr: [],
      highlight: [],
      mark: [],
      codeLines: [line],
      final,
      title: bi('Dòng ' + line + ' · ' + source, 'Line ' + line + ' · ' + source),
      note: bi('', ''),
      vars: Object.entries(x).map(([name, value]) => ({
        name,
        value
      })),
      adjacentRemovals3561View: view
    };
  });
  return {
    original: s,
    answer: native.answer,
    steps
  };
}
module.exports = {
  3561: {
    ...base,
    __catalog: undefined,
    code,
    codeVi: undefined,
    codeEn: undefined,
    builder,
    liveArgs: input => [parse(input, true)],
    sourceLanguage: 'python',
    debugMode: 'line-by-line',
    liveEditorDisabled: false,
    inputKind: 'string',
    defaultInput: '["adcb"]',
    extraParams: [],
    tags: [{
      key: 'stack',
      vi: 'Ngăn xếp',
      en: 'Stack'
    }, {
      key: 'string',
      vi: 'Chuỗi',
      en: 'String'
    }, {
      key: 'simulation',
      vi: 'Mô phỏng',
      en: 'Simulation'
    }],
    titleVi: bi('Xoá cặp kề nhau theo vòng chữ cái', 'Remove adjacent alphabet neighbors'),
    inputLabel: bi('s hoặc [s] · 1–24 chữ thường', 's or [s] · 1–24 lowercase letters'),
    statement: bi('Luôn xoá cặp hợp lệ ngoài cùng bên trái. Hai chữ phải liền nhau trong bảng chữ cái, kể cả a ↔ z.', 'Always remove the leftmost eligible pair. Its letters must be alphabet neighbors, including a ↔ z.'),
    approach: [bi('Đọc từ trái sang phải. Ký tự mới kề đỉnh stack → pop; còn lại → push.', 'Scan left to right. If the new letter neighbors the stack top, pop; otherwise push.')],
    complexity: {
      time: 'O(n)',
      space: 'O(n)'
    }
  }
};
