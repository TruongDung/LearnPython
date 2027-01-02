'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const problem = require('../problems').SUPPORTED[1796];
const host = {};
const ui = vm.createContext({ $: () => host });
vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-second-digit-1796.js'),'utf8'), ui);
const build = s => problem.builder(JSON.stringify([s]));
const cases = ['dfa12321afd','abc','7','aaaa999','0033','8157980','98a888','9a0','a102b'];

test('1796 tracks two distinct maxima after every digit, including zero and duplicates', () => {
  for (const s of cases) {
    const {steps,answer} = build(s);
    const maxima = str => [...new Set(str.match(/[0-9]/g) || [])].map(Number).sort((a,b) => b-a);
    assert.equal(answer,maxima(s)[1] ?? -1);
    for (const {catalogLessonView:v,codeLines} of steps) {
      assert.deepEqual(codeLines,[v.line]);
      assert.equal(v.source,problem.code[v.line-1]);
      const {i,first,second} = v.locals;
      if (v.line === 5) {
        const [a=-1,b=-1] = maxima(v.branch ? s.slice(0,i) : s);
        assert.deepEqual([first,second],[a,b]);
      }
    }
  }
  assert.equal(build('9'.repeat(499)+'8').answer,8);
  for (const bad of ['',null,'a!3','a'.repeat(501)]) assert.throws(() => build(bad));
});

test('1796 preserves the same strip and ranks in Learn and Debug across reverse steps', () => {
  for (const s of cases) {
    const {steps,answer} = build(s);
    const lesson = ui.secondDigit1796Lesson(steps);
    const before = JSON.stringify(steps);
    assert.equal(lesson.frames.at(-1).kind,'result');
    for (const lang of ['vi','en']) {
      ui.lang = lang;
      assert.match(lesson.board(lesson.frames[0],answer,lang),/aria-pressed="true" data-study-state="correct"/);
      for (let i=steps.length-1;i>=0;i--) {
        ui.renderSecondDigit1796View(steps[i]);
        assert.doesNotMatch(host.innerHTML,/undefined|NaN|Infinity/);
        assert.equal(host.innerHTML.match(/class="d1796-char"/g).length,s.length);
        const frame = lesson.frames.find(f => f.index === i);
        if (frame && i) assert.equal(host.innerHTML,lesson.board(frame,undefined,lang));
        if (steps[i].final) assert.ok(host.innerHTML.includes('return '+answer));
      }
    }
    assert.equal(JSON.stringify(steps),before);
  }
});
