'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const vm = require('node:vm');
const problem = require('../problems').SUPPORTED[792];
const variants = [[problem.builder, problem.code], [problem.builder2, problem.code2]];
const examples = [
  ['abcde', ['a','bb','acd','ace'], 3],
  ['a', ['aa','a','a','b'], 2],
  ['aaa', ['aa','aaaa','aaa','aaa'], 3],
  ['abc', ['ca','ddd','cb'], 0],
  ['dsahjpjauf', ['ahjpjau','ja','ahbwzgqnuk','tnmlanowax'], 2],
];

test('792 matches the executed lines of both Python snippets, including loop exits', () => {
  const cases = variants.flatMap(([,code]) => examples.map(([s,words]) => [code.join('\n'),s,words]));
  const results = JSON.parse(execFileSync(process.env.PYTHON || 'python3', ['-c', `
import json, sys
results = []
for source, s, words in json.load(sys.stdin):
    ns, lines = {}, []
    exec(source, ns)
    def record(frame, event, arg):
        if frame.f_code.co_name == "numMatchingSubseq" and event == "line":
            lines.append(frame.f_lineno)
        return record
    sys.settrace(record)
    answer = ns["Solution"]().numMatchingSubseq(s, words)
    sys.settrace(None)
    results.append([answer, lines])
print(json.dumps(results))
`], { input: JSON.stringify(cases), encoding: 'utf8' }));
  for (const [build] of variants) {
    for (const [s, words, expected] of examples) {
      const { steps, answer } = build(s, { words });
      const [pythonAnswer, lines] = results.shift();
      assert.equal(answer, expected);
      assert.equal(answer, pythonAnswer);
      assert.deepEqual(steps.map(step => step.codeLines), lines.map(line => [line]));
      assert.equal(steps.at(-1).matchSubseq792View.answer, expected);
      for (const { matchSubseq792View:v } of steps) {
        assert.equal(v.matched, v.status.filter(x => x === 'matched').length);
        v.positions.forEach((row,i) => {
          assert.ok(row.every((pos,j) => j === 0 || pos > row[j-1]));
          assert.equal(row.map(pos => s[pos]).join(''), words[i].slice(0,row.length));
        });
      }
    }
  }
});

test('792 detaches the current list before requeuing duplicate words and repeated letters', () => {
  const trace = problem.builder('ab', { words:'aa,aa,ab,a' }).steps.map(x => x.matchSubseq792View);
  assert.deepEqual(trace.find(v => v.phase === 'take').buckets.a, [0,1,2,3]);
  assert.deepEqual(trace.find(v => v.phase === 'clear').buckets.a, []);
  assert.deepEqual(trace.find(v => v.phase === 'batch').buckets, { a:[0,1], b:[2] });
  assert.deepEqual(trace.at(-1).positions, [[0],[0],[0,1],[0]]);
  assert.equal(trace.at(-1).answer, 2);
});

test('792 reuses the same tiles in Learn and Debug when stepping backwards in either language', () => {
  const host = {};
  const ui = vm.createContext({ $: () => host });
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderers-02.js'), 'utf8'), ui);
  for (const [build] of variants) {
    const {steps,answer} = build('abcde', { words:'a,bb,acd,ace' });
    const lesson = ui.match792Lesson(steps);
    assert.equal(lesson.frames.at(-1).index,steps.length - 1);
    for (const lang of ['vi','en']) {
      ui.lang = lang;
      assert.match(lesson.board(lesson.frames[0],answer,lang),/aria-pressed="true" data-study-state="correct"/);
      for (let index = steps.length - 1; index >= 0; index--) {
        ui.renderMatchSubseq792View(steps[index]);
        assert.doesNotMatch(host.innerHTML,/NaN|undefined|Infinity/);
        const frame = lesson.frames.find(f => f.index === index);
        if (frame && frame.kind !== 'predict') assert.equal(host.innerHTML, lesson.board(frame,undefined,lang));
      }
    }
  }
});
