'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const lesson = require('../problems').SUPPORTED[322];
const build = (coins, amount) => lesson.builder(coins, { amount });
const examples = [
  [[1,2,5], 11, 3], [[1,3,4], 6, 2], [[2], 3, -1],
  [[1], 0, 0], [[1,5,10,25], 11, 2], [[5,2,2,1], 8, 3],
];

// Shortest paths from zero, with one edge per coin.
function bfs(coins, target) {
  const counts = [0], queue = [0];
  for (const sum of queue) {
    for (const c of coins) {
      const next = sum + c;
      if (next > target || counts[next] != null) continue;
      counts[next] = counts[sum] + 1;
      queue.push(next);
    }
  }
  return counts;
}

test('322 every finalized cell agrees with BFS, including ties and unreachable amounts', () => {
  for (let mask = 1; mask < 32; mask++) {
    const coins = [5,2,4,1,3].filter((_,j) => mask & (1 << j));
    const expected = bfs(coins, 12);
    const { steps, answer } = build(coins, 12);
    const current = [0];
    const seen = [];
    for (const s of steps) {
      const { currentIndex: i, coinIndex, currentCoin, sourceIndex, candidate, branch } = s.coinChangeView;
      assert.equal(s.codeLines.length, 1);
      const [line] = s.codeLines;
      if (line === 7 && branch) {
        assert.equal(coins[coinIndex], currentCoin);
        seen.push(currentCoin);
      }
      if (line === 8) assert.equal(branch, currentCoin > i);
      if (line === 11) {
        assert.equal(sourceIndex, i - currentCoin);
        assert.equal(candidate, expected[sourceIndex] == null ? '∞' : expected[sourceIndex] + 1);
      }
      if (line === 12) assert.equal(branch, candidate < (current[i] ?? Infinity));
      if (line === 13) current[i] = candidate;
      if (line === 7 && !branch) {
        assert.deepEqual(seen.splice(0), coins);
        assert.equal(current[i], expected[i]);
      }
    }
    assert.equal(answer, expected[12] ?? -1);
  }
});

test('322 emits the exact Python lines for zero, skipped coins and return branches', () => {
  assert.deepEqual(build([1],0).steps.map(s => s.codeLines[0]), [3,4,6,15,17]);
  assert.deepEqual(build([2],1).steps.map(s => s.codeLines[0]), [3,4,6,7,8,9,7,6,15,16]);
  for (const [coins, amount, expected] of examples) {
    const { answer, steps } = build(coins, amount);
    assert.equal(answer, expected);
    assert.equal(steps.at(-1).coinChangeView.answer, expected);
    assert.equal(steps.filter(s => s.final).length, 1);
    assert.equal(steps.at(-1).codeLines[0], expected < 0 ? 16 : 17);
  }
});

test('322 replays in both languages without future cells and links each coin to its winning assignment', () => {
  const host = { querySelector: () => null, querySelectorAll: () => [] };
  const ctx = vm.createContext({ $: () => host });
  for (const script of ['picture-replay-controls', 'renderers-05']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/' + script + '.js'), 'utf8'), ctx);
  }
  for (const [coins, amount, answer] of examples) {
    const { steps } = build(coins, amount);
    ctx.steps = steps;
    const before = JSON.stringify(steps);
    for (const lang of ['vi','en']) {
      ctx.lang = lang;
      for (let at = steps.length - 1; at >= 0; at--) {
        ctx.stepIndex = at;
        ctx.renderCoinChangeView(steps[at]);
        const html = host.innerHTML;
        assert.doesNotMatch(html, /undefined|NaN|Infinity|object Object/);
        const values = Array(amount + 1).fill('∞');
        for (const s of steps.slice(0, at+1)) {
          if (s.codeLines[0] === 4) values[0] = 0;
          if (s.codeLines[0] === 13) values[s.coinChangeView.currentIndex] = s.coinChangeView.candidate;
        }
        const labels = [...html.matchAll(/aria-label="dp\[\d+\] = (\d+|∞)"/g)].map(m => m[1]);
        assert.deepEqual(labels, values.map(String));
        if (steps[at].final) {
          const path = html.match(/class="cc-path">(.*?)<\/div>/)?.[1] || '';
          const hops = [...path.matchAll(/data-replay-step="(\d+)"/g)].map(m => steps[Number(m[1])]);
          assert.equal(hops.length, Math.max(0, answer));
          let sum = 0;
          for (const s of hops) {
            assert.equal(s.codeLines[0], 13);
            assert.equal(s.coinChangeView.sourceIndex, sum);
            sum += s.coinChangeView.currentCoin;
          }
          if (answer >= 0) assert.equal(sum, amount);
        }
      }
    }
    assert.equal(JSON.stringify(steps), before);
  }
});

test('322 rejects invalid coins and amounts', () => {
  for (const coins of [[], [0], [-2], [1.5], [2147483648]]) assert.throws(() => build(coins, 2));
  for (const amount of [-1, 1.2, 10001]) assert.throws(() => build([1], amount));
});
