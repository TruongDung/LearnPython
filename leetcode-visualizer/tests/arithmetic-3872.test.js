'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {runTrace} = require('../problems/wasm-picture-trace');
const lesson = require('../problems').SUPPORTED[3872];
const build = nums=>lesson.builder(JSON.stringify([nums]));

// A run of length >= 3 has two unchanged positions. Enumerate every
// integral progression through such a pair and count the mismatches.
function oracle(nums) {
  let best = Math.min(nums.length,2);
  for (let start=0; start<nums.length; start++) {
    for (let end=start+best; end<nums.length; end++) {
      for (let a=start; a<end; a++) {
        for (let b=a+1; b<=end; b++) {
          const diff = (nums[b]-nums[a])/(b-a);
          if (!Number.isInteger(diff)) continue;
          let edits = 0;
          for (let j=start; j<=end; j++) {
            if (nums[j]!==nums[a]+(j-a)*diff) edits++;
          }
          if (edits<=1) best=end-start+1;
        }
      }
    }
  }
  return best;
}

function checkRun(nums,run) {
  const {start,end,index,value} = run;
  assert.ok(0<=start && start<=end && end<nums.length);
  const copy = nums.slice();
  if (index!==null) {
    assert.ok(start<=index && index<=end && Number.isInteger(value));
    copy[index]=value;
  }
  for (let j=start+2; j<=end; j++) assert.equal(copy[j]-copy[j-1],copy[j-1]-copy[j-2]);
  return end-start+1;
}

const cases = [[9,7,5,10,1],[1,2,6,7],[9,1,2,3,4],[4,4,4,4,4],[0],[1,-5],
  [1,2,100,4,5],[-10,-7,-4,2],[10,8,6,100,2,0,-2]];
test('3872 follows executed Python lines and shows a valid best run at each update',()=>{
  assert.equal(lesson.debugMode,'line-by-line');
  for (const nums of cases) {
    const result = build(nums);
    const trace = runTrace({method:'longestArithmetic',args:[nums],code:lesson.code.join('\n')});
    assert.deepEqual(result.steps.map(s=>s.codeLines),trace.events.map(e=>[e.line]));
    assert.equal(result.answer,oracle(nums));
    result.steps.forEach((s,j)=>{
      const {trial,best,i} = s.arithmetic3872View;
      const {line,locals:x,branch} = s.catalogLessonView;
      for (const [key,val] of Object.entries(trace.events[j].locals)) assert.deepEqual(x[key],val);
      assert.deepEqual(x.nums,nums);
      if (trial) checkRun(nums,trial);
      if (best) {
        assert.ok(best.at<=j);
        assert.equal(checkRun(nums,best),x.ans);
      } else assert.equal(x.ans,undefined);
      if (line===31) {
        assert.equal(Math.abs(x.gap%2),1);
        assert.equal(trial,null);
      }
      if ([5,9,15,21].includes(line) && !branch)assert.equal(i,null);
    });
  }
});

test('3872 handles a bridge, either endpoint, and no edit',()=>{
  for (const [nums,index,value] of [[cases[0],3,3],[cases[2],0,0],[cases[3],null,null],[cases[7],3,-1]]) {
    const {best} = build(nums).steps.at(-1).arithmetic3872View;
    assert.equal(best.index,index);
    assert.equal(best.value,value);
  }
});

test('3872 matches independent progression enumeration on signed arrays',()=>{
  let seed = 3872;
  const next = n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n);
  for (let k=0; k<60; k++) {
    const nums = Array.from({length:3+next(7)},()=>next(15)-7);
    const result = build(nums);
    assert.equal(result.answer,oracle(nums),JSON.stringify(nums));
    assert.equal(checkRun(nums,result.steps.at(-1).arithmetic3872View.best),result.answer);
  }
  const long = build(Array.from({length:80},(_,j)=>j-40));
  assert.equal(long.answer,80);
  assert.equal(long.steps.at(-1).catalogLessonView.trace.truncated,false);
  for (const bad of [[],[null],[false],[1,2.5,3],['1'],Array(81).fill(1)]) assert.throws(()=>build(bad));
});

test('3872 renders both languages, replays each index, and preserves snapshots',()=>{
  const host = {querySelector:()=>null,querySelectorAll:()=>[]};
  const ctx = vm.createContext({$:()=>host});
  for (const name of ['picture-replay-controls','renderer-arithmetic-3872']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/'+name+'.js'),'utf8'),ctx);
  }
  for (const nums of cases) {
    const {steps} = build(nums);
    ctx.steps=steps;
    const before=JSON.stringify(steps);
    for (const lang of ['vi','en']) {
      ctx.lang=lang;
      host.clientWidth=lang==='vi'?266:602;
      for (const s of [...steps].reverse()) {
        ctx.renderArithmetic3872(s);
        assert.doesNotMatch(host.innerHTML,/undefined|NaN|Infinity|object Object|<script/);
        assert.match(host.innerHTML,/<svg/);
        const links = [...host.innerHTML.matchAll(/data-replay-step="(\d+)" aria-label=/g)];
        assert.equal(links.length,nums.length);
        if (nums.length>=3) links.forEach((m,k)=>assert.equal(steps[m[1]].arithmetic3872View.i,k));
        if (s.final && nums===cases[0]) {
          assert.match(host.innerHTML,/9 → 7 → 5 → 3 → 1/);
          assert.match(host.innerHTML,/return = 5/);
        }
      }
    }
    assert.equal(JSON.stringify(steps),before);
  }
});
