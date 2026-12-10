'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { SUPPORTED } = require('../problems');
const problem = SUPPORTED[2036];
const build = nums => problem.builder(JSON.stringify([nums]));

function score(nums, start, end) {
  return nums.slice(start, end + 1).reduce((sum, x, i) => sum + (i % 2 ? -x : x), 0);
}

function oracle(nums) {
  let best = -Infinity;
  for (let start = 0; start < nums.length; start++) {
    for (let end = start; end < nums.length; end++) best = Math.max(best, score(nums, start, end));
  }
  return best;
}

test('2036 finds the best nonempty segment for negative, tied, restarted, and minus-ending examples', () => {
  const cases = [
    [3, -1, 1, 2], [-7], [5, -4, -8], [-8, 5, -3, 4], [0, 0, 0], [-4, -3, -2],
    Array.from({ length: 80 }, (_, i) => i % 2 ? -1e9 : 1e9),
  ];
  let seed = 2036;
  for (let trial = 0; trial < 24; trial++) {
    cases.push(Array.from({ length: 1 + trial % 8 }, () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed % 13 - 6;
    }));
  }
  for (const nums of cases) {
    const run = build(nums);
    assert.equal(run.answer, oracle(nums), JSON.stringify(nums));
    for (const step of run.steps) {
      assert.equal(step.catalogLessonView.source, problem.code[step.codeLines[0] - 1]);
      const { plus, minus, best } = step.alternating2036View;
      for (const range of [plus, minus, best].filter(Boolean)) {
        assert.equal(range.sum, score(nums, range.start, range.end));
      }
      if (plus) assert.equal((plus.end - plus.start) % 2, 0);
      if (minus) assert.equal((minus.end - minus.start) % 2, 1);
    }
  }
});

test('2036 calculates both candidates from the previous cell before committing either state', () => {
  const { steps } = build([5, -4, -8]);
  const frames = steps.map(step => step.alternating2036View).filter(view => view.i === 2);
  const selected = frames.find(v => v.event === 'select');
  assert.equal(selected.candidates.extend, undefined);
  assert.equal(selected.candidates.subtract, undefined);
  const plus = frames.find(v => v.event === 'plus');
  assert.deepEqual(plus.plus, { start: 0, end: 2, sum: 1 });
  assert.deepEqual(plus.minus, { start: 0, end: 1, sum: 9 });
  const minus = frames.find(v => v.event === 'minus');
  assert.deepEqual(minus.minus, { start: 1, end: 2, sum: 4 });
  assert.deepEqual(steps.at(-1).alternating2036View.best, { start: 0, end: 1, sum: 9 });
});
