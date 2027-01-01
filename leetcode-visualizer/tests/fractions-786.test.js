'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const problem = require('../problems').SUPPORTED[786];
const host = {};
const ui = vm.createContext({ $: () => host });
vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-fractions-786.js'), 'utf8'), ui);
const build = (arr, k) => problem.builder(JSON.stringify([arr, k]));

test('786 pops the exact fractions in order and stops at rank k', () => {
  for (const arr of [[1,2], [1,2,3,5], [1,3,7,11,17,23], [1,2,3,5,7,11,13,17,19]]) {
    const sorted = arr.flatMap((d,j) => arr.slice(0,j).map(a => [a,d]))
      .sort(([a,b],[c,d]) => a*d-b*c);
    for (const k of new Set([1,Math.ceil(sorted.length / 2),sorted.length])) {
      const { steps, answer } = build(arr,k);
      assert.deepEqual(answer,sorted[k-1]);
      const popped = [];
      for (const {catalogLessonView:v,codeLines} of steps) {
        assert.deepEqual(codeLines,[v.line]);
        assert.equal(v.source,problem.code[v.line-1]);
        if (v.line === 13) {
          popped.push([arr[v.locals.i],arr[v.locals.j]]);
          assert.equal(v.locals.rank,popped.length);
        }
        const heap = v.locals.heap ?? [];
        assert.equal(new Set(heap.map(entry => entry[2])).size,heap.length);
        if (heap.length && v.line >= 10) {
          const [,i,j] = heap[0];
          assert.ok(heap.every(([,a,b]) => arr[i]*arr[b] <= arr[a]*arr[j]));
        }
      }
      assert.deepEqual(popped,sorted.slice(0,k));
      assert.equal(steps.at(-1).catalogLessonView.line,15);
    }
  }
});

test('786 shows the same fraction tiles, heap and ranks in Learn and Debug when replaying in either direction', () => {
  const { steps } = build([1,2,3,5],3);
  const lesson = ui.fraction786Lesson(steps);
  assert.equal(lesson.frames.at(-1).index,steps.length - 1);
  assert.equal(lesson.frames.at(-1).kind,'result');
  const original = JSON.stringify(steps);
  ui.steps = steps;
  for (const lang of ['vi','en']) {
    ui.lang = lang;
    const question = lesson.board(lesson.frames[0],7,lang);
    assert.match(question,/aria-pressed="true"\s+data-study-state="correct"/);
    assert.equal((question.match(/data-pair=/g)||[]).length,6);
    for (let index = steps.length-1; index >= 0; index--) {
      ui.stepIndex = index;
      ui.renderFraction786View(steps[index]);
      assert.doesNotMatch(host.innerHTML,/NaN|undefined|Infinity/);
      const frame = lesson.frames.find(f => f.index === index);
      if (frame && frame.kind !== 'predict') assert.equal(host.innerHTML,lesson.board(frame,undefined,lang));
      if (index === steps.length - 1) assert.match(host.innerHTML,/data-pair="2\/5" data-study-state="best"/);
      if (index === 0) assert.doesNotMatch(host.innerHTML,/data-study-state="(?:best|correct|visited)"/);
    }
  }
  assert.equal(JSON.stringify(steps),original);
});

test('786 rejects invalid fractions or ranks before running Python', () => {
  for (const args of [[[1,2],0],[[1,2],2],[[1,2,4],1],[[1,3,2],1],[[1,2,2],2],[[1,'x'],1]]) {
    assert.throws(() => build(...args));
  }
});
