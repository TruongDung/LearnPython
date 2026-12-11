'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { SUPPORTED } = require('../problems');
const problem = SUPPORTED[3983];
const build = (s, t) => problem.builder(JSON.stringify([s, t]));

function oracle(s, t, i = 0, j = 0, budget = 1) {
  if (i === s.length) return true;
  if (j === t.length) return false;
  const change = Number(s[i] !== t[j]);
  return (change <= budget && oracle(s, t, i + 1, j + 1, budget - change)) ||
    oracle(s, t, i, j + 1, budget);
}

test('3983 agrees with exhaustive matching for all short binary strings', () => {
  const strings = [''];
  for (let length = 1; length <= 3; length++) {
    for (let bits = 0; bits < 2 ** length; bits++) {
      strings.push(Array.from({ length }, (_, i) => bits & (1 << i) ? 'a' : 'b').join(''));
    }
  }
  for (const s of strings) {
    for (const t of strings) assert.equal(build(s, t).answer, oracle(s, t), JSON.stringify([s, t]));
  }
});

test('3983 records one replacement and skips unrelated target letters in a real matching path', () => {
  const run = build('axbc', 'arzzbwwc');
  assert.equal(run.answer, true);
  const final = run.steps.at(-1).subsequence3983View;
  const pairs = [];
  for (let head = final.oneHead; head !== null;) {
    const pair = run.steps[head].subsequence3983View.pair;
    pairs.unshift([pair.s, pair.t, Boolean(pair.replacement)]);
    head = pair.prev;
  }
  assert.deepEqual(pairs, [[0, 0, false], [1, 1, true], [2, 4, false], [3, 7, false]]);
  assert.equal(build('plane', 'apple').answer, false);
  for (const step of run.steps) {
    assert.equal(step.catalogLessonView.source, problem.code[step.codeLines[0] - 1]);
    if (!step.final) assert.equal(step.subsequence3983View.result, null);
  }
});
