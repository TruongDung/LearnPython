'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const lesson = require('../problems').SUPPORTED[1679];
const build = (nums,k) => lesson.builder(JSON.stringify([nums,k]));
const cases = [
  [[1,2,3,4],5], [[3,1,3,4,3],6], [[2,2,2,2,2],4], [[1,3,5],7],
  [[1],2], [[1,999999999,1000000000],1e9], [Array(80).fill(7),14],
];

function twoPointers(nums,k) {
  const a = nums.slice().sort((a,b) => a-b);
  let i = 0, j = a.length-1, n = 0;
  while (i < j) {
    const sum = a[i]+a[j];
    if (sum === k) n++;
    if (sum <= k) i++;
    if (sum >= k) j--;
  }
  return n;
}

test('1679 consumes each index once and tracks exact Python counts at every line', () => {
  for (const [nums,k] of cases) {
    const {steps,answer} = build(nums,k);
    assert.equal(answer,twoPointers(nums,k));
    steps.forEach((step,at) => {
      const { line, source, locals } = step.catalogLessonView;
      const { i, partner, waiting, pairs } = step.pairs1679View;
      assert.equal(lesson.code[line-1],source);
      assert.deepEqual(step.codeLines,[line]);
      assert.equal(pairs.length,locals.answer ?? 0);
      const ids = waiting.flat();
      const counts = new Map(locals.waiting.__pairs__);
      assert.equal(ids.length,[...counts.values()].reduce((sum,count)=>sum+count,0));
      for (const group of waiting) {
        assert.equal(counts.get(nums[group[0]]),group.length);
        assert.ok(group.every(index => nums[index] === nums[group[0]]));
      }
      for (const pair of pairs) {
        assert.ok(pair.at <= at && pair.left < pair.right);
        assert.equal(nums[pair.left]+nums[pair.right],k);
        ids.push(pair.left,pair.right);
      }
      assert.equal(new Set(ids).size,ids.length);
      if (line === 9) {
        assert.equal(nums[i]+nums[partner],k);
        assert.ok(!ids.includes(partner));
      }
      if (step.final) assert.equal(ids.length,nums.length);
    });
  }
});

test('1679 replays matches, remaining duplicates and empty results in both languages', () => {
  const host = {querySelectorAll:()=>[],querySelector:()=>null};
  const ctx = vm.createContext({$:()=>host});
  for (const name of ['picture-replay-controls','renderer-k-sum-pairs-1679']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/'+name+'.js'),'utf8'),ctx);
  }
  for (const [nums,k] of cases.slice(0,-1)) {
    const {steps,answer} = build(nums,k);
    ctx.steps = steps;
    for (const lang of ['vi','en']) {
      ctx.lang = lang;
      for (let at=steps.length-1; at>=0; at--) {
        ctx.stepIndex = at;
        ctx.renderKSumPairs1679(steps[at]);
        assert.doesNotMatch(host.innerHTML,/undefined|NaN|null|object Object/);
        if (steps[at].final) {
          assert.ok(host.innerHTML.includes('return '+answer));
          assert.equal((host.innerHTML.match(/<path /g)||[]).length,answer);
        }
      }
    }
  }
});

test('1679 rejects invalid inputs before replay', () => {
  for (const args of [[[],3], [[0],1], [[1,1],0], [[1.5],2], [Array(81).fill(1),2]]) {
    assert.throws(()=>build(...args));
    assert.throws(()=>lesson.liveArgs(JSON.stringify(args)));
  }
});
