'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const {SUPPORTED} = require('../problems');
const {runTrace} = require('../problems/wasm-picture-trace');
const lesson = SUPPORTED[3738];
const build = nums => lesson.builder(JSON.stringify([nums]));

// Replacing with a neighbor's value is sufficient for any feasible run.
function bruteForce(nums) {
  let best = 1;
  for (let i=0; i<nums.length; i++) {
    for (const value of new Set(nums)) {
      const copy = nums.slice();
      copy[i] = value;
      let length = 1;
      for (let j=1; j<copy.length; j++) {
        length = copy[j]>=copy[j-1] ? length+1 : 1;
        best = Math.max(best,length);
      }
    }
  }
  return best;
}

function checkRun(nums,run) {
  const {from,to,index,value} = run;
  assert.ok(0<=from && from<=to && to<nums.length);
  const arr = nums.slice();
  if (index!==null) {
    assert.ok(from<=index && index<=to);
    arr[index] = value;
  }
  for (let j=from+1; j<=to; j++) assert.ok(arr[j-1]<=arr[j]);
  return to-from+1;
}

test('3738 follows every executed Python line and never reuses stale loop values',()=>{
  assert.equal(lesson.debugMode,'line-by-line');
  for (const nums of [[1,2,3,1,2],[1,2,8,3,4],[7],[3,2,1],[2,2,2,2,2]]) {
    const run = build(nums);
    const trace = runTrace({code:lesson.code.join('\n'),method:'longestSubarray',args:[nums]});
    assert.deepEqual(run.steps.map(s=>s.codeLines),trace.events.map(e=>[e.line]));
    assert.equal(run.steps.filter(s=>s.final).length,1);
    assert.equal(run.steps.at(-1).catalogLessonView.trace.truncated,false);
    run.steps.forEach((step,k)=>{
      const {line,source,locals,branch} = step.catalogLessonView;
      const {i,a,b,best,trial} = step.run3738View;
      assert.equal(source,lesson.code[line-1]);
      for (const [key,value] of Object.entries(trace.events[k].locals)) assert.deepEqual(locals[key],value);
      assert.deepEqual(locals.nums,nums);
      if (line===14) {
        assert.equal(i,branch?locals.i:null);
        assert.equal(a,null);
        assert.equal(b,null);
      }
      if (line===15)assert.equal(b,null);
      if (line===17) {
        assert.equal(trial.split,branch);
        assert.equal(checkRun(nums,trial),branch?Math.max(a,b)+1:a+b+1);
      }
      if (best) assert.equal(checkRun(nums,best),locals.ans);
      else assert.equal(locals.ans,undefined);
    });
  }
});

test('3738 previews both joins and one-sided fixes, including unchanged arrays',()=>{
  const join = build([1,2,8,3,4]).steps.at(-1).run3738View.best;
  assert.deepEqual(join,{from:0,to:4,index:2,value:3,split:false});
  const split = build([1,2,3,1,2]).steps.at(-1).run3738View.best;
  assert.deepEqual(split,{from:0,to:3,index:3,value:3,split:true});
  assert.equal(build([2,2,2]).steps.at(-1).run3738View.best.index,null);
});

test('3738 draws the trace in both languages and links each bar to its own comparison',()=>{
  const host = {querySelector:()=>null, querySelectorAll:()=>[]};
  const {steps} = build([1,2,8,3,4]);
  const before = JSON.stringify(steps);
  const ctx = vm.createContext({steps, $:()=>host});
  for (const file of ['picture-replay-controls','renderer-nondecreasing-3738']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/'+file+'.js'),'utf8'),ctx);
  }
  for (const language of ['vi','en']) {
    ctx.lang = language;
    for (const step of steps) {
      ctx.renderNondecreasing3738(step);
      assert.doesNotMatch(host.innerHTML,/undefined|NaN|object Object|<script/);
      const links = [...host.innerHTML.matchAll(/data-replay-step="(\d+)" aria-label=/g)];
      assert.equal(links.length,5);
      links.forEach((match,i)=>{
        const frame = steps[Number(match[1])];
        assert.equal(frame.run3738View.i,i);
        assert.equal(frame.catalogLessonView.line,17);
      });
      if (step.final)assert.match(host.innerHTML,/return = 5/);
    }
  }
  assert.equal(JSON.stringify(steps),before);
});

test('3738 agrees with exhaustive replacements on short signed arrays and handles the size limit',()=>{
  for (let k=0; k<81; k++) {
    const nums = Array.from({length:4},(_,j)=>Math.floor(k/3**j)%3-1);
    const run = build(nums);
    assert.equal(run.answer,bruteForce(nums));
    assert.equal(checkRun(nums,run.steps.at(-1).run3738View.best),run.answer);
  }
  const long = build(Array.from({length:80},(_,j)=>j-40));
  assert.equal(long.answer,80);
  assert.equal(long.steps.at(-1).catalogLessonView.trace.truncated,false);
  for (const nums of [[],[null],[1.5],['1'],[false],Array(81).fill(2)])assert.throws(()=>build(nums));
});
