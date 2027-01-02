'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const problem = require('../problems').SUPPORTED[826];
const host = {};
const ui = vm.createContext({ $: () => host });
vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-assign-work-826.js'),'utf8'), ui);
const build = args => problem.builder(JSON.stringify(args));
const cases = [
  JSON.parse(problem.defaultInput),
  [[6,4,2,9],[8,15,10,30],[2,1,5,6,6]],
  [[5,9],[30,5],[1,2,3]],
  [[3,3,7,1],[7,9,9,3],[7,7,2,2,3,10]],
  [[1],[100000],[1,1,10]],
];

test('826 links each worker to a feasible maximum, including ties, re-use and no match', () => {
  for (const [difficulty,profit,worker] of cases) {
    const {steps,answer} = build([difficulty,profit,worker]);
    const skills = [...worker].sort((a,b) => a-b);
    const gains = skills.map(skill => Math.max(...difficulty.map((d,i) => d <= skill ? profit[i] : 0)));
    assert.equal(answer, gains.reduce((a,b) => a+b,0));
    const { paid } = ui.assign826State(steps,steps.length-1);
    assert.deepEqual(Array.from(paid,r => r.gain),gains);
    const {jobs} = steps.at(-1).catalogLessonView.locals;
    paid.forEach(({job,gain},i) => {
      if (!gain) assert.equal(job,-1);
      else {
        assert.ok(jobs[job][0] <= skills[i]);
        assert.equal(jobs[job][1],gain);
      }
    });
    let assigned = 0;
    for (const [i,step] of steps.entries()) {
      const v = step.catalogLessonView;
      assert.deepEqual(step.codeLines,[v.line]);
      assert.equal(v.source,problem.code[v.line-1]);
      if (v.source.trim() === 'answer += best') assigned++;
      assert.equal(ui.assign826State(steps,i).paid.length,assigned);
    }
  }
});

test('826 Learn and Debug use identical assignments at every shared step in both languages', () => {
  for (const args of cases) {
    const {steps,answer} = build(args);
    const lesson = ui.assign826Lesson(steps);
    const before = JSON.stringify(steps);
    assert.equal(lesson.frames.at(-1).index, steps.length-1);
    assert.equal(lesson.frames.at(-1).kind,'result');
    ui.steps = steps;
    for (const lang of ['vi','en']) {
      ui.lang = lang;
      const quiz = lesson.board(lesson.frames[0],answer,lang);
      assert.match(quiz,/aria-pressed="true" data-study-state="correct"/);
      assert.equal((quiz.match(/data-action="guess"/g)||[]).length,3);
      for (let i = steps.length - 1; i >= 0; i--) {
        ui.stepIndex = i;
        ui.renderAssign826View(steps[i]);
        assert.doesNotMatch(host.innerHTML,/NaN|undefined|Infinity|\[object Object\]/);
        const frame = lesson.frames.find(f => f.index === i);
        if (i && frame) assert.equal(host.innerHTML,lesson.board(frame,undefined,lang));
        if (!i) assert.doesNotMatch(host.innerHTML,/data-from=/);
        if (steps[i].final) {
          const expected = ui.assign826State(steps,i).paid.filter(r => r.job >= 0).length;
          assert.equal((host.innerHTML.match(/data-from=/g)||[]).length,expected);
        }
      }
    }
    assert.equal(JSON.stringify(steps),before);
  }
});

test('826 rejects missing, mismatched or invalid job and worker data', () => {
  for (const input of [[[],[],[3]],[[1,2],[3],[1]],[[1],[2],[]],[[1],[0],[1]],[[1],[2],[1.5]],[[2],[5],null]]) {
    assert.throws(() => build(input));
  }
});
