'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const lesson = require('../problems').SUPPORTED[532];
const build = args => lesson.builder(JSON.stringify(args));

const examples = [
  [[3,1,4,1,5], 2], [[1,2,3,4,5], 1], [[1,3,1,5,4,1,3], 0],
  [[-3,-1,1,3,-1], 2], [[1,4,7,10], 2], [[9,9,9,9], 0],
  [[1], 0], [[1,1], -1], [[], 0],
];

function bruteForce(nums, k) {
  const found = new Set();
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      const a = Math.min(nums[i], nums[j]);
      const b = Math.max(nums[i], nums[j]);
      if (b - a === k) found.add([a,b].join());
    }
  }
  return found;
}

test('532 records exactly one replay link per unique pair on a Python increment', () => {
  for (const [nums, k] of examples) {
    const { steps, answer } = build([nums,k]);
    const expected = bruteForce(nums,k);
    assert.equal(answer, expected.size);
    for (const [i, step] of steps.entries()) {
      const { line, locals, source } = step.catalogLessonView;
      const { processed, pairs, active } = step.kDiff532View;
      assert.equal(source, lesson.code[line - 1]);
      if (active != null) assert.equal(nums[active], locals.x);
      const counts = new Map();
      for (const x of nums.slice(0,processed)) counts.set(x, (counts.get(x) || 0) + 1);
      assert.deepEqual(new Map(locals.counts?.__pairs__), counts);
      assert.equal(pairs.length, locals.answer ?? 0);
      for (const {a,b,index} of pairs) {
        assert.ok(index <= i);
        assert.equal(steps[index].catalogLessonView.source.trim(), 'answer += 1');
        assert.ok(expected.has([a,b].join()));
      }
    }
    const final = steps.at(-1).kDiff532View;
    assert.deepEqual(new Set(final.pairs.map(({a,b}) => [a,b].join())), expected);
  }
});

test('532 renders every recorded count and no future pair when stepping backwards', () => {
  const host = { clientWidth: 310, querySelector: () => null, querySelectorAll: () => [] };
  const ctx = vm.createContext({ $: () => host });
  for (const name of ['picture-replay-controls', 'renderer-k-diff-pairs-532']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/' + name + '.js'), 'utf8'), ctx);
  }
  for (const args of examples) {
    const { steps } = build(args);
    const before = JSON.stringify(steps);
    ctx.steps = steps;
    for (const lang of ['vi','en']) {
      ctx.lang = lang;
      for (let i = steps.length - 1; i >= 0; i--) {
        ctx.stepIndex = i;
        ctx.renderKDiff532(steps[i]);
        const { processed, pairs } = steps[i].kDiff532View;
        assert.doesNotMatch(host.innerHTML, /undefined|NaN|Infinity|object Object|<script/);
        assert.equal((host.innerHTML.match(/class="kd-flow /g) || []).length, processed);
        assert.equal((host.innerHTML.match(/<span> ↔ <\/span>/g) || []).length, pairs.length);
      }
    }
    assert.equal(JSON.stringify(steps), before);
  }
});
