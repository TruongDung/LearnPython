'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const p = require('../problems').SUPPORTED[992];

function check(nums, k) {
  const run = p.builder(nums, {k});
  const counts = run.steps.filter(s => s.exactK992View.line === 23);
  assert.equal(counts.length, nums.length);
  let total = 0;
  counts.forEach(({exactK992View:v}, right) => {
    const expected = [];
    for (let start = 0; start <= right; start++) {
      if (new Set(nums.slice(start, right+1)).size === k) expected.push(start);
    }
    total += expected.length;
    assert.equal(v.right, right);
    assert.deepEqual(v.exactStarts, expected);
    assert.equal(v.added, expected.length);
    assert.equal(v.ans, total);
    for (const [left, freq, limit] of [[v.leftK,v.freqK,k],[v.leftKm1,v.freqKm1,k-1]]) {
      const table = {};
      for (const n of nums.slice(left,right+1)) table[n] = (table[n] || 0) + 1;
      assert.deepEqual(freq,table);
      assert.ok(Object.keys(freq).length <= limit);
    }
  });
  assert.equal(run.answer,total);
  assert.equal(run.steps.filter(s => s.final).length,1);
  assert.equal(run.steps.at(-1).exactK992View.ans,total);
  return run;
}

test('#992 matches direct enumeration for each right edge and both window maps', () => {
  assert.equal(p.debugMode,'line-by-line');
  assert.equal(check(p.defaultInput,2).answer,7);
  assert.equal(check([1,2,1,3,4],3).answer,3);
  assert.equal(check(Array(14).fill(1),1).answer,105);
  assert.equal(check([1,2,1,2],3).answer,0);
  assert.equal(check([],1).answer,0);
  let seed = 992;
  const next = () => seed = (Math.imul(1664525,seed) + 1013904223) >>> 0;
  for (let n=1;n<=14;n++) for (let k=1;k<=5;k++) {
    check(Array.from({length:n},()=>1+next()%Math.min(n,5)),k);
  }
});

test('#992 highlights one executed line and exposes starts only after both windows settle', () => {
  const run = check(p.defaultInput,2);
  const host = {querySelectorAll: () => []};
  const ctx = vm.createContext({steps:run.steps, $: () => host});
  for (const file of ['picture-replay-controls','renderer-array-traces','renderer-exact-k-992']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/'+file+'.js'),'utf8'),ctx);
  }
  const before = JSON.stringify(run);
  for (const lang of ['vi','en']) run.steps.forEach((s,stepIndex) => {
    const v = s.exactK992View;
    Object.assign(ctx,{stepIndex,lang});
    ctx.renderExactK992View(s);
    assert.deepEqual(s.codeLines,[v.line]);
    assert.ok(p.code[v.line-1].trim());
    assert.ok(s.title[lang].includes(String(v.line)));
    assert.doesNotMatch(host.innerHTML,/undefined|NaN|\[object Object\]/);
    if (!v.ready) assert.deepEqual(v.exactStarts,[]);
    const checks = host.innerHTML.match(/class="C valid"/g) || [];
    assert.equal(checks.length,s.final ? run.answer : v.exactStarts.length);
    if (v.line === 23 && v.right === 3) {
      for (const start of [0,1,2]) assert.ok(host.innerHTML.includes('[' + start + '…3]'));
      assert.ok(host.innerHTML.includes('ans = 6'));
    }
  });
  assert.equal(JSON.stringify(run),before);
});

test('#992 validates k and retains the existing visualization limit', () => {
  for (const k of [0,-1,1.2]) assert.throws(()=>p.builder([1],{k}),/992/);
  assert.throws(()=>p.builder(Array(15).fill(2),{k:2}),/14/);
  assert.deepEqual(p.liveArgs([1,2],{k:1}),[[1,2],1]);
});
