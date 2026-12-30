'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const lesson = require('../problems').SUPPORTED[672];
const affects = (b, i) => [true, i % 2 === 0, i % 2 === 1, i % 3 === 1][b];

test('672 replays each button and bulb write from the Python trace', () => {
  for (const [n, presses] of [[1,0],[1,1],[2,1],[3,1],[6,2],[8,3],[1000,1000]]) {
    const run = lesson.builder(JSON.stringify([n, presses]));
    const masks = new Set();
    for (const step of run.steps) {
      const v = step.bulbSwitcher672View;
      assert.equal(step.catalogLessonView.source, lesson.code[step.codeLines[0]-1]);
      assert.ok(step.catalogLessonView.teaching);
      if (v.phase === 'mask') masks.add(v.mask);
      if (v.phase === 'check') {
        assert.equal(v.affects, Boolean((v.mask >> v.button & 1) && affects(v.button, v.bulb)));
      }
      if (v.phase === 'flip') {
        let on = 1;
        for (let b = 0; b <= v.button; b++) if ((v.mask >> b & 1) && affects(b, v.bulb)) on ^= 1;
        assert.equal(v.on, on);
      }
      if (v.phase === 'append') {
        let on = 1;
        for (let b = 0; b < 4; b++) if ((v.mask >> b & 1) && affects(b, v.bulb)) on ^= 1;
        assert.equal(v.bulbs.at(-1), on);
      }
    }
    assert.equal(masks.size, 16);
    assert.equal(run.answer, run.steps.at(-1).bulbSwitcher672View.states.length);
  }
});

test('672 renders every frame without invalid values in both languages', () => {
  const host = { innerHTML:'', querySelectorAll:()=>[] };
  const ctx = vm.createContext({ $:()=>host, lang:'vi', stepIndex:0 });
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-bulb-switcher-672.js'),'utf8'), ctx);
  ctx.steps = lesson.builder('[3,1]').steps;
  for (const lang of ['vi','en']) {
    ctx.lang = lang;
    for (let i=0; i<ctx.steps.length; i++) {
      ctx.stepIndex = i;
      ctx.renderBulbSwitcher672(ctx.steps[i]);
      assert.doesNotMatch(host.innerHTML, /undefined|NaN/);
      assert.equal((host.innerHTML.match(/class="bs672-mask /g) || []).length, 16);
    }
  }
});

test('672 hint matches direct presses and repeats the first six bulbs for all masks', () => {
  const ctx = vm.createContext({});
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-bulb-switcher-672.js'), 'utf8'), ctx);
  for (let mask = 0; mask < 16; mask++) {
    const counts = [0,1,2,3].map(b => (mask >> b) & 1);
    const demo = ctx.bulbHintDemo672(counts);
    const bulbs = Array(12).fill(1);
    for (const b of [0,1,2,3]) {
      if (!counts[b]) continue;
      for (let i = 1; i <= 12; i++) if (affects(b, i)) bulbs[i - 1] ^= 1;
    }
    assert.equal(demo.mask, mask.toString(2).padStart(4, '0'));
    assert.deepEqual([...demo.bulbs], bulbs);
    assert.deepEqual(demo.bulbs.slice(0,6), demo.bulbs.slice(6));
    counts[1] += 2;
    const paired = ctx.bulbHintDemo672(counts);
    assert.equal(paired.presses, demo.used + 2);
    assert.equal(paired.used, demo.used);
    assert.equal(paired.mask, demo.mask);
    assert.deepEqual(paired.bulbs, demo.bulbs);
  }
});
