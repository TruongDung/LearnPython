'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const lesson = require('../problems').SUPPORTED[3500];
const build = args => lesson.builder(JSON.stringify(args));
const samples = [
  [JSON.parse(lesson.defaultInput), 110],
  [[[4,8,5,1,14,2,2,12,1],[7,2,8,4,2,2,1,1,2],7], 985],
  [[[2,1,2,1],[1,3,2,4],20], 260],
  [[[7,9,8,6],[5,5,5,5],1], 435],
  [[[1,1],[1,1],1], 6],
];

// Enumerate the cut masks using the original one-based segment charges.
function brute([nums, cost, k]) {
  let best = Infinity;
  for (let mask = 0; mask < 2 ** (nums.length - 1); mask++) {
    let prefix = 0, weight = 0, t = 1, total = 0;
    for (let i = 0; i < nums.length; i++) {
      prefix += nums[i];
      weight += cost[i];
      if (i === nums.length - 1 || mask & (1 << i)) {
        total += (prefix + k * t++) * weight;
        weight = 0;
      }
    }
    best = Math.min(best, total);
  }
  return best;
}

test('3500 reconstructs an optimal partition and links each segment to the winning update', () => {
  const cases = samples.slice();
  for (let seed = 1; seed <= 28; seed++) {
    const arr = factor => Array.from({length: seed % 7 + 1}, (_, i) => (seed + i * factor) % 11 + 1);
    const args = [arr(3),arr(7),seed % 5 + 1];
    cases.push([args, brute(args)]);
  }
  for (const [args, expected] of cases) {
    const { steps, answer } = build(args);
    assert.equal(answer, expected);
    assert.ok(steps.slice(0,-1).every(s => !s.partition3500View.segments));
    const { segments } = steps.at(-1).partition3500View;
    let pos = 0, total = 0;
    for (const { start, end, at, price } of segments) {
      assert.equal(start, pos);
      const { i, j } = steps[at].partition3500View;
      assert.deepEqual([steps[at].codeLines[0],i,j], [19,start,end]);
      total += price;
      pos = end;
    }
    assert.equal(pos, args[0].length);
    assert.equal(total, expected);
  }
});

test('3500 follows Python arithmetic and strict comparisons, including tied cuts', () => {
  for (const [args] of samples) {
    const { steps } = build(args);
    const best = [];
    let cuts = 0;
    for (const step of steps) {
      const { line, locals: x, branch } = step.catalogLessonView;
      const { i, j, bestEnd, previous } = step.partition3500View;
      assert.deepEqual(step.codeLines, [line]);
      if (line === 17) {
        cuts++;
        assert.equal(x.total, x.prefix[j] * (x.weight[j] - x.weight[i]) + x.fee + x.dp[j]);
        assert.equal(previous, x.dp[i]);
      }
      if (line === 18) assert.equal(branch, previous === '∞' || x.total < previous);
      if (line === 19) best[i] = j;
      if (i != null && line >= 12) assert.equal(bestEnd, best[i] ?? null);
    }
    assert.equal(cuts, args[0].length * (args[0].length + 1) / 2);
  }
});

test('3500 replays backwards in both languages without showing future trials', () => {
  const { steps } = build(samples[0][0]);
  const host = { querySelector: () => null, querySelectorAll: () => [] };
  const ctx = vm.createContext({ $: () => host, steps });
  for (const name of ['picture-replay-controls', 'renderer-partition-cost-3500']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/' + name + '.js'), 'utf8'), ctx);
  }
  for (const lang of ['vi','en']) {
    ctx.lang = lang;
    for (let at = steps.length - 1; at >= 0; at--) {
      ctx.stepIndex = at;
      ctx.renderPartitionCost3500(steps[at]);
      const html = host.innerHTML;
      assert.doesNotMatch(html, /undefined|NaN|Infinity|object Object/);
      const history = html.match(/class="pc-history">(.*?)<\/div>/)?.[1] || '';
      for (const [,target] of history.matchAll(/data-replay-step="(\d+)"/g)) {
        assert.ok(Number(target) <= at);
        assert.equal(steps[target].codeLines[0], 17);
        assert.equal(steps[target].partition3500View.i, steps[at].partition3500View.i);
      }
      if (steps[at].final) {
        for (const { at: target } of steps[at].partition3500View.segments) {
          assert.equal(html.split('data-replay-step="' + target + '"').length, 3);
        }
      }
    }
  }
});

test('3500 rejects invalid inputs before tracing', () => {
  for (const args of [[[],[],1], [[1],[1,2],1], [[1],[1],0], [[1],[1.5],2], [[1001],[1],1]]) {
    assert.throws(() => build(args));
  }
});
