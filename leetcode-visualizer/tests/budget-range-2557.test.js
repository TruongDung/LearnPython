'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { SUPPORTED } = require('../problems');
const problem = SUPPORTED[2557];

test('2557 picks the smallest allowed integers even with repeated bans or an unaffordable first value', () => {
  for (const [banned, n, budget] of [
    [[1, 4, 6], 6, 4], [[2, 2, 9], 6, 10], [[1], 1, 0], [[], 1, 0], [[1, 2], 8, 2], [[], 10, 100],
  ]) {
    let remaining = budget;
    let count = 0;
    for (let value = 1; value <= n; value++) {
      if (banned.includes(value)) continue;
      if (value > remaining) break;
      remaining -= value;
      count++;
    }
    const run = problem.builder(JSON.stringify([banned, n, budget]));
    assert.equal(run.answer, count);
    for (const frame of run.steps) {
      assert.equal(frame.catalogLessonView.source, problem.code[frame.codeLines[0] - 1]);
    }
  }
});

test('2557 shows exact sums above JavaScript safe integer range and only reveals comparisons on the condition line', () => {
  const run = problem.builder('[[2,5,1000],1000000000,1000000000000000]');
  assert.equal(run.answer, 44721356);
  const cost = run.steps.find(step => step.budgetRange2557View.event === 'cost');
  assert.equal(cost.budgetRange2557View.trial.fits, undefined);
  assert.equal(cost.vars.find(variable => variable.name === 'cost').value, '125000000249998993');
  const check = run.steps.find(step => step.budgetRange2557View.event === 'compare');
  assert.equal(check.catalogLessonView.source.trim(), 'if cost <= maxSum:');
  assert.equal(check.budgetRange2557View.trial.cost, '125000000249998993');
  assert.equal(check.budgetRange2557View.trial.fits, false);
});
