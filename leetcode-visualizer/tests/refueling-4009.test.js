'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { spawnSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const lesson = require('../problems/refueling-4009')[4009];

// Enumerate absolute-time schedules independently of the memoized Python state.
function bestSchedule(demand, fuel) {
  let best = [0, 0];
  function visit(i, remaining, free, allowed, worst) {
    if (i > best[0] || (i === best[0] && worst < best[1])) best = [i, worst];
    if (i === demand.length) return;
    for (let pump = 0; pump < 2; pump++) {
      const amount = demand[i];
      if (remaining[pump] < amount) continue;
      const start = Math.max(allowed, free[pump]);
      const nextFuel = [...remaining], nextFree = [...free];
      nextFuel[pump] -= amount;
      nextFree[pump] = start + amount;
      visit(i + 1, nextFuel, nextFree, start, Math.max(worst, start - allowed));
    }
  }
  visit(0, fuel, [0, 0], 0, 0);
  return best;
}

test('4009 uses the best legal served prefix, then the smallest maximum wait', () => {
  let seed = 4009;
  const random = n => { seed = seed * 48271 % 2147483647; return seed % n; };
  const cases = Array.from({ length: 150 }, () => [
    Array.from({ length: 1 + random(8) }, () => 1 + random(8)),
    [random(30), random(30)]
  ]);
  const expected = cases.map(([demand, fuel]) => {
    const [served, wait] = bestSchedule(demand, fuel);
    return served ? wait : -1;
  });
  cases.push([Array(50).fill(1), [50, 50]]);
  expected.push(1);
  const program = "import json,sys\np=json.load(sys.stdin); ns={}; exec(p['code'],ns)\nprint(json.dumps([ns['Solution']().run(*args) for args in p['cases']]))";
  const python = spawnSync(process.env.PYTHON || 'python3', ['-c', program], {
    input: JSON.stringify({ code: lesson.code.join('\n'), cases }), encoding: 'utf8'
  });
  assert.equal(python.status, 0, python.stderr);
  assert.deepEqual(JSON.parse(python.stdout), expected);
});

test('4009 replay reflects each call’s actual pump state and reconstructs a legal optimal schedule', () => {
  assert.equal(require('../problems').SUPPORTED[4009], lesson);
  const source = readFileSync(require.resolve('../public/renderer-refueling-4009.js'), 'utf8');
  const host = { innerHTML: '', querySelectorAll: () => [], querySelector: () => null };
  const ctx = vm.createContext({ lang: 'vi', $: () => host, escapeHtml: s => s.replaceAll('<', '&lt;') });
  vm.runInContext(source, ctx);
  const cases = [
    [[6, 8, 4, 6, 5], [16, 13], 6],
    [[10, 15], [12, 17], 0],
    [[10, 5], [8, 8], -1],
    [[3, 1, 2, 9], [6, 2], 3],
    [Array(12).fill(1), [6, 6], 1]
  ];
  for (const [demand, fuel, answer] of cases) {
    const result = lesson.builder([demand, fuel]);
    assert.equal(result.answer, answer);
    assert.equal(result.steps.filter(step => step.final).length, 1);
    for (const step of result.steps) {
      const v = step.refueling4009View;
      assert.deepEqual(step.codeLines, [v.line]);
      assert.equal(v.source, lesson.code[v.line - 1].trim());
      assert.equal(v.index, v.plan.length);
      const remaining = [...fuel], free = [0, 0];
      let allowed = 0;
      for (const [i, stop] of v.plan.entries()) {
        const { car, pump, amount, start, end, wait } = stop;
        assert.equal(car, i);
        assert.equal(amount, demand[i]);
        assert.ok(remaining[pump] >= amount);
        assert.equal(stop.allowed, allowed);
        assert.equal(start, Math.max(allowed, free[pump]));
        assert.equal(wait, start - allowed);
        assert.equal(end, start + amount);
        remaining[pump] -= amount;
        free[pump] = end;
        allowed = start;
      }
      assert.deepEqual(v.remaining, remaining);
      assert.deepEqual(v.busy, free.map(end => Math.max(0, end - allowed)));
      if (v.trial) {
        assert.equal(v.trial.car, v.index);
        assert.equal(v.trial.wait, v.busy[v.trial.pump]);
      }
      if (!step.final) assert.equal(v.answer, null);
      else {
        assert.deepEqual(v.best, bestSchedule(demand, fuel));
        assert.equal(v.plan.length, v.best[0]);
        assert.equal(v.plan.length ? Math.max(...v.plan.map(stop => stop.wait)) : -1, answer);
      }
      for (const language of ['vi', 'en']) {
        ctx.lang = language;
        ctx.renderRefueling4009(step);
        assert.doesNotMatch(host.innerHTML, /undefined|NaN|\[object Object\]/);
        assert.match(host.innerHTML, new RegExp(`data-source-line="${v.line}"`));
      }
    }
  }
});
