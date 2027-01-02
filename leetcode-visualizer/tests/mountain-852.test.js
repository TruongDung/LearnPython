'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const problem = require('../problems').SUPPORTED[852];
const host = {};
const ui = vm.createContext({ $: () => host });
vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-mountain-852.js'),'utf8'), ui);
const build = arr => problem.builder(JSON.stringify([arr]));

test('852 retains the peak and halves the search interval for every executed update', () => {
  for (const n of [3,4,5,8,9,16,80]) {
    for (const peak of new Set([1,Math.floor(n/2),n-2])) {
      const arr = Array.from({length:n}, (_,i) => 1000000 - Math.abs(i-peak));
      const {steps,answer} = build(arr);
      assert.equal(answer,peak);
      let remaining = n;
      for (const {catalogLessonView:v,codeLines} of steps) {
        const {left,right,mid} = v.locals;
        assert.deepEqual(codeLines,[v.line]);
        assert.equal(v.source, problem.code[v.line-1]);
        assert.ok(left <= peak && peak <= right);
        if (v.line === 8) {
          assert.match(v.source,/if arr\[mid\]/);
          assert.equal(mid,Math.floor((left+right)/2));
          assert.ok(mid+1 <= right);
          assert.equal(v.branch,arr[mid] < arr[mid+1]);
        }
        if (v.line === 9 || v.line === 11) {
          if (v.line === 9) assert.equal(left,mid+1);
          else assert.equal(right,mid);
          assert.ok(right-left+1 <= Math.ceil(remaining/2));
          remaining = right-left+1;
        }
      }
      assert.equal(remaining,1);
    }
  }
});

test('852 Learn and Debug keep all coordinates fixed while seeking in both languages', () => {
  for (const arr of [[0,1,0],[0,2,1,0],[1,3,6,8,14,9,2],[0,1,2,3,4,5,8,2]]) {
    const {steps,answer} = build(arr);
    const before = JSON.stringify(steps);
    const lesson = ui.mountain852Lesson(steps);
    assert.equal(lesson.frames.at(-1).index,steps.length-1);
    assert.equal(lesson.frames.at(-1).kind,'result');
    for (const lang of ['vi','en']) {
      ui.lang = lang;
      const predict = guess => lesson.board(lesson.frames[0],guess,lang);
      const initial = predict(undefined);
      assert.equal((initial.match(/data-action="guess"/g)||[]).length,arr.length);
      assert.doesNotMatch(initial,/data-study-state="(?:best|correct)"/);
      assert.match(predict(0),/aria-pressed="true"[^>]+data-study-state="invalid"/);
      assert.match(predict(answer),/aria-pressed="true"[^>]+data-study-state="correct"/);
      const outline = html => html.match(/class="mt852-outline" points="([^"]+)"/)[1];
      for (let i=steps.length-1; i>=0; i--) {
        const step = steps[i];
        ui.renderMountain852View(step);
        assert.doesNotMatch(host.innerHTML,/NaN|undefined|Infinity/);
        assert.equal(outline(host.innerHTML),outline(initial));
        const {left,right} = step.catalogLessonView.locals;
        assert.equal((host.innerHTML.match(/data-outside/g)||[]).length,arr.length-(right-left+1));
        if (step.catalogLessonView.line === 8) {
          assert.equal(host.innerHTML.match(/data-probe/g).length,2);
          assert.match(host.innerHTML,/mt852-slope/);
        }
        if (step.final) assert.match(host.innerHTML,new RegExp('data-study-state="best">'+answer+'</b>'));
        const frame = lesson.frames.find(f => f.index === i);
        if (i && frame) assert.equal(host.innerHTML,lesson.board(frame,undefined,lang));
      }
    }
    assert.equal(JSON.stringify(steps),before);
  }
});

test('852 validates strict mountain inputs before tracing', () => {
  for (const arr of [null,[],[0,1],[0,1,2],[2,1,0],[0,2,2,1],[0,3,1,2,0],[0,3,1,1],[0,1.2,0],[-1,2,0],[0,1000001,0]]) {
    assert.throws(() => build(arr));
    assert.throws(() => problem.liveArgs(JSON.stringify([arr])));
  }
});
