'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const lesson = require('../problems').SUPPORTED[3695];
const { runTrace } = require('../problems/wasm-picture-trace');
const build = args => lesson.builder(JSON.stringify(args));
const score = nums => nums.reduce((sum, v, i) => sum + (i % 2 ? -v : v), 0);

// Explore only actual allowed swaps, independently of the lesson's DSU.
function reachable(nums, swaps) {
  const queue = [nums];
  const seen = new Set([nums.join()]);
  for (const current of queue) {
    for (const [a, b] of swaps) {
      const next = current.slice();
      [next[a], next[b]] = [next[b], next[a]];
      if (seen.has(next.join())) continue;
      seen.add(next.join());
      queue.push(next);
    }
  }
  return { seen, best: Math.max(...queue.map(score)) };
}

const cases = [
  [[1,2,3], [[0,2],[1,2]]],
  [[1,2,3], [[1,2]]],
  [[1,1e9,1,1e9,1,1e9], []],
  [[2,9,4,7,5,1], [[0,1],[1,4],[2,3],[3,5]]],
  [[1,8,3,6], [[0,1],[1,2],[0,2]]],
  [[5,5,1,2], [[0,2],[1,3],[0,1]]],
];

test('3695 follows actual Python execution and draws each selected source before counting it', () => {
  for (const args of cases) {
    const [nums] = args;
    const { steps, answer } = build(args);
    const trace = runTrace({ code: lesson.code.join('\n'), args, method: 'maxAlternatingSum' });
    assert.deepEqual(steps.map(s => s.codeLines[0]), trace.events.map(e => e.line));
    const selected = nums.map(() => null);
    let total = 0;
    for (const [k, s] of steps.entries()) {
      const { line, locals, source } = s.catalogLessonView;
      const state = s.alternatingSwaps3695View;
      assert.equal(source, lesson.code[line - 1]);
      assert.equal(locals.answer, trace.events[k].locals.answer);
      if (line === 34 || line === 38) {
        assert.equal(selected[locals.i], null);
        assert.ok(!selected.includes(locals.j));
        selected[locals.i] = locals.j;
      }
      if (line === 36 || line === 40) total += (line === 36 ? 1 : -1) * nums[selected[locals.i]];
      assert.deepEqual(state.sources, selected);
      assert.equal(locals.answer ?? 0, total);
    }
    assert.equal(total, answer);
  }
});

test('3695 final arrows form a reachable optimal permutation, including tied values', () => {
  let seed = 3695;
  const pick = n => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) % n;
  for (let k = 0; k < 32; k++) {
    const nums = Array.from({ length: 2 + pick(5) }, () => pick(9) + 1);
    const swaps = [];
    for (let i = 0; i < nums.length; i++) {
      for (let j = i + 1; j < nums.length; j++) if (pick(3) === 1) swaps.push([i,j]);
    }
    const { steps, answer } = build([nums, swaps]);
    const { sources } = steps.at(-1).alternatingSwaps3695View;
    const { seen, best } = reachable(nums, swaps);
    assert.ok(seen.has(sources.map(i => nums[i]).join()));
    assert.equal(score(sources.map(i => nums[i])), best);
    assert.equal(answer, best);
  }
});

test('3695 renders all steps in reverse in VI and EN without changing the trace', () => {
  const host = { querySelector: () => null, querySelectorAll: () => [], clientWidth: 315 };
  const ctx = vm.createContext({ $: () => host });
  for (const file of ['picture-replay-controls', 'renderer-alternating-swaps-3695']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/' + file + '.js'), 'utf8'), ctx);
  }
  for (const args of cases) {
    const { steps } = build(args);
    ctx.steps = steps;
    const before = JSON.stringify(steps);
    for (const lang of ['vi', 'en']) {
      ctx.lang = lang;
      for (let k = steps.length - 1; k >= 0; k--) {
        ctx.stepIndex = k;
        ctx.renderAlternatingSwaps3695(steps[k]);
        assert.match(host.innerHTML, new RegExp('data-line="' + steps[k].codeLines[0] + '"'));
        assert.doesNotMatch(host.innerHTML, /undefined|NaN|Infinity|object Object|<script/);
        const placed = steps[k].alternatingSwaps3695View.sources.filter(i => i != null);
        assert.equal((host.innerHTML.match(/class="as-arrow /g) || []).length, placed.length);
      }
    }
    assert.equal(JSON.stringify(steps), before);
  }
});
