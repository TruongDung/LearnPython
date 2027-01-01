'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const problem = require('../problems').SUPPORTED[754];
const host = {};
const ui = vm.createContext({ $: () => host });
vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-reach-number-754.js'), 'utf8'), ui);

test('754 reaches each target with the minimum number of signed jumps', () => {
  // Enumerate reachable coordinates independently of the parity rule.
  let positions = new Set([0]);
  const shortest = new Map([[0,0]]);
  for (let jump = 1; jump <= 14; jump++) {
    positions = new Set([...positions].flatMap(x => [x + jump, x - jump]));
    for (const x of positions) if (!shortest.has(x)) shortest.set(x, jump);
  }
  for (let target = -60; target <= 60; target++) {
    const { answer, steps } = problem.builder(JSON.stringify([target]));
    assert.equal(answer, shortest.get(target));
    const { positions } = ui.reach754Walk(target, answer);
    assert.equal(positions.at(-1), target);
    assert.equal(positions.length, answer + 1);
    for (let i = 1; i <= answer; i++) assert.equal(Math.abs(positions[i] - positions[i-1]), i);
    const lesson = ui.reach754Lesson(steps);
    assert.match(lesson.board(lesson.frames[0], answer, 'en'), /aria-pressed="true" data-study-state="correct"/);
  }
});

test('754 uses executed lines and the same number line for Learn and Debug', () => {
  for (const target of [0, 1, 2, -2, 3, -5, 12, 999]) {
    const { steps } = problem.builder(JSON.stringify([target]));
    const lesson = ui.reach754Lesson(steps);
    assert.equal(lesson.frames.at(-1).index, steps.length - 1);
    assert.equal(lesson.frames.at(-1).kind, 'result');
    ui.steps = steps;
    for (const lang of ['vi','en']) {
      ui.lang = lang;
      for (const step of steps) {
        const v = step.catalogLessonView;
        ui.renderReach754View(step);
        assert.deepEqual(step.codeLines, [v.line]);
        assert.equal(v.source, problem.code[v.line-1]);
        assert.doesNotMatch(host.innerHTML, /NaN|undefined|Infinity/);
        const coordinate = v.final ? target : Math.sign(target) * (v.locals.total || 0);
        assert.match(host.innerHTML, new RegExp(`data-position="${coordinate}"`));
      }
      for (const frame of lesson.frames.slice(1)) {
        ui.renderReach754View(steps[frame.index]);
        assert.equal(lesson.board(frame, undefined, lang), host.innerHTML);
      }
      if (target === 2) {
        assert.match(host.innerHTML, /0 \+1 -2 \+3 = 2/);
        assert.match(host.innerHTML, /data-jump="-2"/);
      }
    }
  }
});

test('754 keeps the visualization limit outside the Python solution', () => {
  assert.ok(!problem.code.join('\n').includes('1000000'));
  for (const input of ['[1000001]', '[-1000001]', '[0.1]', '["x"]']) assert.throws(() => problem.builder(input));
});
