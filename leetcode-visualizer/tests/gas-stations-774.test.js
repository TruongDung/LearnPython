'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const problem = require('../problems').SUPPORTED[774];
const host = {};
const ui = vm.createContext({ $: () => host });
vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-gas-stations-774.js'), 'utf8'), ui);
const build = (stations, k) => problem.builder(JSON.stringify([stations, k]));

// Enumerate all ways to distribute a small budget, independently of binary search.
function best(gaps, k, index = 0) {
  if (index === gaps.length - 1) return gaps[index] / (k + 1);
  let answer = Infinity;
  for (let n = 0; n <= k; n++) {
    answer = Math.min(answer, Math.max(gaps[index] / (n+1), best(gaps, k-n, index+1)));
  }
  return answer;
}

test('774 reconstructs a feasible final road even if the last probe failed or there are spare stations', () => {
  for (const [stations, k] of [
    [[0,6,14],3], [[0,4,8],1], [[1,4,11],0], [[0,1,9,10,12],4],
    [[0,5,12,30],8], [[0,100000000],3], [[0,1],1000000],
  ]) {
    const { answer, steps } = build(stations,k);
    const { gaps, additions } = ui.gas774Layout(steps.at(-1).catalogLessonView);
    assert.equal(additions.reduce((a,b) => a + b), k);
    assert.ok(additions.every(n => Number.isInteger(n) && n >= 0));
    assert.ok(Math.abs(best(gaps,k) - answer) < 1e-6);
    assert.ok(Math.abs(Math.max(...gaps.map((d,i) => d / (1 + additions[i]))) - answer) < 1e-6);
    const html = ui.gas774Board(steps.at(-1).catalogLessonView, 'en');
    assert.ok(html.length < 20000);
  }
});

test('774 uses real Python statements, synchronized layouts and exact budget comparisons', () => {
  const { steps } = build([0,6,14],3);
  const lesson = ui.gas774Lesson(steps);
  assert.equal(lesson.frames.at(-1).index, steps.length - 1);
  assert.equal(lesson.frames.at(-1).kind, 'result');
  const decisions = steps.filter(s => s.catalogLessonView.line === 14);
  assert.equal(decisions.length, 50);
  assert.deepEqual(decisions.slice(0,3).map(({catalogLessonView: v}) =>
    [v.locals.mid,v.locals.required,v.branch]), [[4,2,true],[2,5,false],[3,3,true]]);
  assert.equal(decisions.at(-1).catalogLessonView.branch, false);
  assert.deepEqual([...ui.gas774Layout(steps.at(-1).catalogLessonView).additions],[1,2]);
  for (const lang of ['vi','en']) {
    ui.lang = lang;
    assert.match(lesson.board(lesson.frames[0], 2, lang), /aria-pressed="true" data-study-state="correct"/);
    for (const step of steps) {
      const v = step.catalogLessonView;
      assert.deepEqual(step.codeLines,[v.line]);
      assert.equal(v.source, problem.code[v.line-1]);
      ui.renderGas774View(step);
      assert.doesNotMatch(host.innerHTML, /NaN|undefined|Infinity/);
      if (v.line === 14) {
        const n = [...host.innerHTML.matchAll(/data-added="(\d+)"/g)].reduce((a,m) => a + Number(m[1]), 0);
        assert.equal(n, v.locals.required);
        assert.equal(n <= 3, v.branch);
      }
    }
    for (const frame of lesson.frames.slice(1)) {
      ui.renderGas774View(steps[frame.index]);
      assert.equal(host.innerHTML, lesson.board(frame,undefined,lang));
    }
  }
});

test('774 rejects invalid coordinates and budgets before running the trace', () => {
  for (const args of [[[0],2],[[2,1],2],[[0,0],1],[[1,2],-1],[[1,2],1.5]]) {
    assert.throws(() => build(...args));
  }
});
