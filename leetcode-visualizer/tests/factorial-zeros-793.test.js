'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const p = require('../problems').SUPPORTED[793];
const host = {};
const ui = vm.createContext({ $: () => host });
vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-factorial-zeros-793.js'),'utf8'), ui);
const build = k => p.builder(JSON.stringify([k]));

test('793 finds the exact half-open interval, including skipped counts and zero', () => {
  const counts = [];
  let factorial = 1n;
  for (let n = 0; n <= 160; n++) {
    if (n) factorial *= BigInt(n);
    counts.push(factorial.toString().match(/0*$/)[0].length);
  }
  for (const k of [0,1,3,4,5,6,10,11,12,28,29,30,31]) {
    const {steps,answer} = build(k);
    const {first,after} = steps.at(-1).catalogLessonView.locals;
    assert.equal(first, counts.findIndex(n => n >= k));
    assert.equal(after, counts.findIndex(n => n > k));
    assert.equal(answer, counts.filter(n => n === k).length);
    for (const step of steps) {
      const v = step.catalogLessonView;
      assert.deepEqual(step.codeLines,[v.line]);
      assert.equal(v.source,p.code[v.line-1]);
      if (v.line === 14) assert.equal(v.locals.count,counts[v.locals.mid]);
      if (v.line === 16) assert.equal(v.locals.left,v.locals.mid+1);
      if (v.line === 18) assert.equal(v.locals.right,v.locals.mid);
    }
  }
});

test('793 draws the same three plateaus for each Learn and Debug snapshot in both languages', () => {
  for (const k of [0,5,6,30]) {
    const {steps,answer} = build(k);
    const lesson = ui.factorial793Lesson(steps);
    assert.equal(lesson.frames.at(-1).index, steps.length-1);
    assert.equal(lesson.frames.at(-1).kind,'result');
    const before = JSON.stringify(steps);
    for (const lang of ['vi','en']) {
      ui.lang = lang;
      const quiz = lesson.board(lesson.frames[0],answer,lang);
      assert.match(quiz,/aria-pressed="true"\s+data-study-state="correct"/);
      for (let index = steps.length-1; index >= 0; index--) {
        ui.renderFactorial793View(steps[index]);
        const html = host.innerHTML;
        assert.doesNotMatch(html,/NaN|undefined|Infinity/);
        assert.equal(html.match(/class="fz793-group"/g).length,3);
        const frame = lesson.frames.find(f => f.index === index);
        if (frame && index > 0) assert.equal(html, lesson.board(frame,undefined,lang));
        if (index === steps.length-1) {
          assert.equal(html.includes('fz793-gap'),answer === 0);
          assert.equal(html.includes('data-study-state="correct"'),answer === 5);
          assert.match(html,new RegExp('data-study-state="best">'+answer+'</b>'));
        }
      }
    }
    assert.equal(JSON.stringify(steps),before);
  }
});

test('793 validates inputs and traces the largest k without building a table of factorials', () => {
  for (const k of [-1,1.5,1e9+1,'5',null]) assert.throws(() => build(k));
  const {steps,answer} = build(1e9);
  assert.equal(answer,5);
  const v = steps.at(-1).catalogLessonView;
  assert.equal(v.trace.truncated,false);
  assert.ok(v.locals.first > 2 ** 31);
  assert.match(ui.factorial793Board(v,'en'),/data-zeros="1000000000"/);
  assert.ok(ui.factorial793Lesson(steps).frames.length < 25);
});
