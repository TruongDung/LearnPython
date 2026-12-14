'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const {runTrace} = require('../problems/wasm-picture-trace');
const lesson = require('../problems').SUPPORTED[1885];
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-pair-differences-1885.js'),'utf8'),ctx);

test('1885 is marked as LeetCode Premium',()=>{
  assert.equal(lesson.premium,true);
});

test('1885 counts the original index pairs exactly once, including ties and equal differences',()=>{
  const examples = [
    [[1],[1]], [[2,1,2,1],[1,2,1,2]], [[4,8,2,6,2],[2,3,5,3,4]],
    [[1,2,3],[3,2,1]], [[100000,100000,100000],[1,1,1]], [[1,1],[100000,100000]]
  ];
  let seed=1885;
  const sample=()=>1+((seed=(Math.imul(seed,1664525)+1013904223)>>>0)%11);
  for(let i=0;i<48;i++) {
    const n=sample();
    examples.push([Array.from({length:n},sample),Array.from({length:n},sample)]);
  }
  for(const [a,b] of examples) {
    const expected=[];
    for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){
      if(a[i]+a[j]>b[i]+b[j])expected.push([i,j]);
    }
    const result=lesson.builder(JSON.stringify([a,b]));
    const {history,order}=result.steps.at(-1).pairDifferencesView;
    const pairs=[];
    for(const {left,right,sum,gain,index} of history){
      assert.equal(gain,sum>0?right-left:0);
      assert.equal(result.steps[index].pairDifferencesView.check.sum,sum);
      for(let i=left;i<left+gain;i++)pairs.push([order[i],order[right]].sort((u,v)=>u-v));
    }
    assert.deepEqual(pairs.sort(),expected.sort());
    assert.equal(result.answer,expected.length);
    const html=ctx.pairDifferencesHTML(result.steps.at(-1),'vi');
    if(expected.length<=36)for(const [i,j] of expected)assert.ok(html.includes('['+i+', '+j+']'));
  }
});

test('1885 steps match Python and diagrams use only the current snapshot',()=>{
  const args=lesson.liveArgs(lesson.defaultInput);
  const trace=runTrace({code:lesson.code.join('\n'),method:'countPairs',args});
  const result=lesson.builder(lesson.defaultInput);
  assert.deepEqual(result.steps.map(step=>step.codeLines),trace.events.map(e=>[e.line]));
  const before=JSON.stringify(result);
  for(const [i,step] of result.steps.entries()) {
    const d=step.pairDifferencesView, x=step.catalogLessonView.locals;
    for (const [key,value] of Object.entries(trace.events[i].locals)) assert.deepEqual(x[key],value);
    assert.equal(d.history.reduce((sum,h)=>sum+h.gain,0),x.answer??0);
    if(d.check)assert.equal(d.check.sum,x.diff[x.left]+x.diff[x.right]);
    if(d.sorted)assert.deepEqual(x.diff,d.order.map(j=>args[0][j]-args[1][j]));
    for(const language of ['vi','en']){
      const html=ctx.pairDifferencesHTML(step,language);
      assert.match(html,/pd-grid/);
      assert.doesNotMatch(html,/NaN|undefined|object Object|<script/);
      if(d.check?.sum===0)assert.match(html,/class="reject"/);
    }
  }
  assert.equal(JSON.stringify(result),before);
});

test('1885 rejects mismatched, empty and malformed arrays in both modes',()=>{
  for(const input of ['[]','[[],[]]','[[1],[2,3]]','[[1],["2"]]','[[1],[0]]','[[2],[3.2]]','[[1],[100001]]']){
    assert.throws(()=>lesson.builder(input));
    assert.throws(()=>lesson.liveArgs(input));
  }
});
