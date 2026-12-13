'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const p = require('../problems').SUPPORTED[995];

function bruteForce(nums, k) {
  let best = Infinity;
  for (let mask = 0; mask < 2 ** (nums.length-k+1); mask++) {
    const bits = nums.slice();
    let count = 0;
    for (let i = 0; i+k <= bits.length; i++) {
      if (!(mask & (1 << i))) continue;
      count++;
      for (let j = i; j < i+k; j++) bits[j] ^= 1;
    }
    if (bits.every(Boolean)) best = Math.min(count, best);
  }
  return best === Infinity ? -1 : best;
}

test('#995 matches all flip combinations for small inputs and each bit read', () => {
  assert.equal(p.debugMode, 'line-by-line');
  for (let n = 1; n <= 5; n++) for (let k = 1; k <= n; k++) {
    for (let mask = 0; mask < 2 ** n; mask++) {
      const nums = Array.from({length:n}, (_,i) => (mask >> i) & 1);
      const run = p.builder(nums, {k});
      assert.equal(run.answer, bruteForce(nums,k));
      const bits = nums.slice();
      run.steps.forEach(({bitFlips995View:v, codeLines}, index) => {
        assert.deepEqual(codeLines,[v.line]);
        if (v.line === 8) assert.equal(v.bit, bits[v.i]);
        if (v.line === 12) {
          assert.deepEqual(v.flips.at(-1), {start:v.i, step:index});
          assert.equal(bits[v.i], 0);
          for (let j = v.i; j < v.i+k; j++) bits[j] ^= 1;
        }
      });
      assert.equal(run.steps.filter(s => s.final).length, 1);
      assert.equal(run.steps.at(-1).bitFlips995View.result, run.answer);
    }
  }
});

test('#995 shows overlapping flips and failed windows in both languages without mutating frames', () => {
  const host = {querySelectorAll: () => []};
  const ctx = vm.createContext({$: () => host});
  for (const file of ['picture-replay-controls','renderer-array-traces','renderer-bit-flips-995']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/'+file+'.js'),'utf8'),ctx);
  }
  for (const [nums,k,expected] of [[p.defaultInput,3,3],[[1,1,0],2,-1],[[0,1,0],1,2],[[1,1,1,1],3,0]]) {
    const run = p.builder(nums,{k});
    const before = JSON.stringify(run);
    assert.equal(run.answer,expected);
    ctx.steps = run.steps;
    for (const lang of ['vi','en']) run.steps.forEach((s,stepIndex) => {
      Object.assign(ctx,{lang,stepIndex});
      ctx.renderBitFlips995(s);
      assert.doesNotMatch(host.innerHTML,/undefined|NaN|\[object Object\]/);
      assert.equal((host.innerHTML.match(/class="bf-bit /g) || []).length, nums.length);
      if (s.final && expected === -1) assert.match(host.innerHTML,/bf-no/);
      if (s.final && expected === 3) {
        assert.deepEqual(s.bitFlips995View.flips.map(f=>f.start),[0,4,5]);
        assert.equal((host.innerHTML.match(/×2/g) || []).length, 2);
        assert.equal((host.innerHTML.match(/bf-bit one/g) || []).length, nums.length);
      }
    });
    assert.equal(JSON.stringify(run),before);
  }
});

test('#995 rejects invalid bit sequences and invalid window lengths', () => {
  for (const k of [0,-1,1.5]) assert.throws(() => p.builder([1],{k}), /995/);
  for (const nums of [[],[0,2],['0']]) assert.throws(() => p.builder(nums,{k:1}), /995/);
});
