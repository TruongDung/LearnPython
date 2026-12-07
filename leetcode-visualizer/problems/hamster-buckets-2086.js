'use strict';

const base = require('./guided-2000-3000')[2086];
const { runTrace } = require('./wasm-picture-trace');
const bi = (vi, en) => ({ vi, en });
const clone = value => JSON.parse(JSON.stringify(value));
const code = `class Solution:
    def minimumBuckets(self, hamsters: str) -> int:
        street = list(hamsters)

        for i, cell in enumerate(street):
            if cell != "H":
                continue
            if i > 0 and street[i - 1] == "B":
                continue
            if i + 1 < len(street) and street[i + 1] == ".":
                street[i + 1] = "B"
            elif i > 0 and street[i - 1] == ".":
                street[i - 1] = "B"
            else:
                return -1

        return street.count("B")`.split('\n');
const checkSources = {
  'if i > 0 and street[i - 1] == "B":': 'reuse',
  'if i + 1 < len(street) and street[i + 1] == ".":': 'right',
  'elif i > 0 and street[i - 1] == ".":': 'left'
};

function parse(input, live = false) {
  let s = input;
  try {
    if (typeof s === 'string' && /^[\["]/.test(s.trim())) s = JSON.parse(s);
    if (Array.isArray(s) && s.length === 1) s = s[0];
  } catch (_) { s = null; }
  const limit = live ? 100000 : 18;
  if (typeof s !== 'string' || !s.length || s.length > limit || !/^[H.]+$/.test(s)) throw new RangeError('#2086: nhập hamsters hoặc [hamsters], 1–' + limit + ' ký tự H và . / enter hamsters or [hamsters], using H and . only.');
  return s;
}

function builder(input) {
  const s = parse(input);
  const native = runTrace({ code: code.join('\n'), method: 'minimumBuckets', args: [s], maxEvents: 1000, failOnTruncate: true });
  const state = { checks: [], history: [], action: 'scan', target: null, processed: [], failed: null };
  const steps = native.events.map((event, index) => {
    const x = event.locals, line = event.line, source = code[line - 1].trim(), final = event.returning;
    let decision = null;
    if (source === 'for i, cell in enumerate(street):' && event.branch) {
      state.checks = []; state.action = 'scan'; state.target = null;
    }
    if (checkSources[source]) {
      state.checks.push({ key: checkSources[source], result: event.branch, step: index });
      state.action = 'check';
    }
    if (source === 'continue') {
      decision = x.cell === 'H' ? 'reuse' : 'skip';
      state.action = decision;
      if (decision === 'reuse') state.target = x.i - 1;
    }
    if (source === 'street[i + 1] = "B"' || source === 'street[i - 1] = "B"') {
      decision = source.includes('+ 1') ? 'right' : 'left';
      state.action = decision;
      state.target = x.i + (decision === 'right' ? 1 : -1);
    }
    if (source === 'return -1') {
      decision = 'fail'; state.action = 'fail'; state.failed = x.i;
    }
    if (decision && decision !== 'skip') {
      state.processed.push(x.i);
      state.history.push({ action: decision, at: x.i, target: state.target, step: index });
    }
    const street = x.street || [...s];
    const buckets = street.flatMap((cell, i) => cell === 'B' ? [i] : []);
    const fed = street.flatMap((cell, i) => cell === 'H' && (street[i - 1] === 'B' || street[i + 1] === 'B') ? [i] : []);
    return {
      arr: [], highlight: [], mark: [], codeLines: [line], final,
      title: bi('Dòng ' + line + ' · ' + source, 'Line ' + line + ' · ' + source),
      note: bi('', ''), vars: Object.entries(x).map(([name, value]) => ({ name, value })),
      hamsterBuckets2086View: { s, x: clone(x), street: street.slice(), buckets, fed, state: clone(state), line, source, scope: event.scope, condition: event.branch, decision, final, answer: final ? native.answer : null }
    };
  });
  return { original: s, answer: native.answer, steps };
}

module.exports = { 2086: {
  ...base, __catalog: undefined, code, codeVi: undefined, codeEn: undefined, builder,
  liveArgs: input => [parse(input, true)], sourceLanguage: 'python', debugMode: 'line-by-line', liveEditorDisabled: false,
  inputKind: 'string', defaultInput: '[".H.H."]', extraParams: [],
  titleVi: bi('Đặt ít xô nhất để hamster được ăn', 'Feed every hamster with the fewest buckets'),
  inputLabel: bi('hamsters hoặc [hamsters] · 1–18 ký tự H / .', 'hamsters or [hamsters] · 1–18 characters H / .'),
  statement: bi('H là hamster, . là ô trống. Mỗi hamster cần xô ngay bên trái hoặc bên phải; một xô có thể nuôi hai con.', 'H is a hamster; . is empty. Each hamster needs an adjacent bucket; one bucket can feed two.'),
  approach: [bi('Có xô trái → dùng lại. Chưa có → ưu tiên ô phải, rồi ô trái. Cả hai bị chặn → −1.', 'Reuse a left bucket. Otherwise prefer the right empty cell, then the left. Both blocked → −1.')],
  complexity: { time: 'O(n)', space: 'O(n)' },
  tags: [{ key: 'greedy', vi: 'Tham lam', en: 'Greedy' }, { key: 'string', vi: 'Chuỗi', en: 'String' }]
} };
