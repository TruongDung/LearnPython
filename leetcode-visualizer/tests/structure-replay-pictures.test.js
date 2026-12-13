'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const lessons=require('../problems/structure-replay-pictures');
const context=vm.createContext({lang:'en',escapeHtml:value=>String(value),steps:[],stepIndex:0,$:()=>context.host,host:{innerHTML:''}});
vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-structure-replay.js'),'utf8'),context);
for(const id of[380,384,406,1834])test(`${id}: bilingual renderer, source lines, final state and stable history`,()=>{
  const p=lessons[id],run=p.builder(p.defaultInput),saved=JSON.stringify(run);context.steps=run.steps;
  assert.equal(p.debugMode,'line-by-line');
  for(const lang of['en','vi']){context.lang=lang;run.steps.forEach((step,i)=>{context.stepIndex=i;context.renderStructureReplay(step);assert.match(context.host.innerHTML,new RegExp(`data-sr-id="${id}"`));assert.doesNotMatch(context.host.innerHTML,/undefined|NaN|object Object/);assert.equal(step.structureReplay.source,p.code[step.codeLines[0]-1].trim());});}
  assert.equal(JSON.stringify(run),saved);assert.ok(run.steps.at(-1).final);
});
test('380 map/array invariants hold when each operation returns, including tail and sole removals',()=>{
  for(const input of['insert 1 | insert 2 | insert 3 | remove 1 | getRandom','insert 1 | remove 1 | insert 2 | getRandom','insert 1 | insert 2 | remove 2 | insert 2 | remove 99']){
    const run=lessons[380].builder(input,{seed:9});
    for(const {structureReplay:v}of run.steps)if(v.event==='return'&&v.scope!=='run'){
      assert.equal(v.values.length,new Set(v.values).size);assert.equal(v.mapping.length,v.values.length);
      for(const[value,index]of v.mapping)assert.equal(v.values[index],value);
      if(v.scope==='getRandom')assert.ok(v.values.includes(v.returned));
    }
    assert.deepEqual(run.answer,lessons[380].builder(input,{seed:9}).answer);
  }
  assert.deepEqual(lessons[380].builder('insert 1 | insert 1 | remove 2 | remove 1').answer,[true,false,false,true]);
  assert.throws(()=>lessons[380].builder('getRandom'),/nonempty/);
});
test('384 Fisher–Yates draws within the eligible range, fixes suffix positions and resets a fresh copy',()=>{
  const live=lessons[384].prepareLiveDesign([1,2,3],{seed:7});
  assert.equal(live.className,'Solution');assert.equal(live.operations[0].name,'run');
  assert.deepEqual(live.operations[0].args,[[1,2,3],['shuffle','reset','shuffle'],7]);
  for(const nums of[[7],[1,2],[1,2,3,4,5]])for(const seed of[0,1,7,42]){
    const p=lessons[384],params={seed,operations:'shuffle,reset,shuffle'},run=p.builder(nums,params);
    assert.deepEqual(run.answer,p.builder(nums,params).answer);assert.deepEqual(run.answer[1],nums);
    for(const output of run.answer)assert.deepEqual([...output].sort((a,b)=>a-b),[...nums].sort((a,b)=>a-b));
    for(const {structureReplay:v}of run.steps){
      if(v.event==='draw')assert.ok(v.j>=0&&v.j<=v.i);
      if(v.event==='swap')assert.ok(v.fixed.includes(v.i));
      assert.deepEqual(v.original,nums);
    }
  }
  const outcomes=new Set();for(let seed=0;seed<80;seed++)outcomes.add(lessons[384].builder([1,2,3],{seed,operations:'shuffle'}).answer[0].join(','));assert.equal(outcomes.size,6);
});
test('406 completed insertion prefixes satisfy every k, including equal and zero heights',()=>{
  for(const input of[lessons[406].defaultInput,'[[5,2],[5,0],[5,1]]','[[0,0],[2,0],[1,1]]']){
    const run=lessons[406].builder(input);
    for(const {structureReplay:v}of run.steps)if(v.event==='insert'||v.final)v.queue.forEach(([h,k],i)=>assert.equal(v.queue.slice(0,i).filter(p=>p[0]>=h).length,k));
  }
});
test('1834 chooses the true minimum (duration,index) without preemption and keeps idle gaps',()=>{
  for(const[nums,answer]of[[[[1,2],[2,4],[3,2],[4,1]],[0,2,3,1]],[[[7,2],[7,2],[7,1]],[2,0,1]],[[[1,8],[2,1],[3,2]],[0,1,2]],[[[2,2],[10,1]],[0,1]]]){
    const run=lessons[1834].builder(JSON.stringify(nums));assert.deepEqual(run.answer,answer);
    for(const {structureReplay:v}of run.steps){
      if(v.choice)assert.deepEqual(v.choice.popped,[...v.choice.before].sort((a,b)=>a[0]-b[0]||a[1]-b[1])[0]);
      if(v.event==='run')assert.equal(v.selected.end-v.selected.start,nums[v.selected.id][1]);
    }
    const timeline=run.steps.at(-1).structureReplay.timeline;assert.equal(timeline.filter(row=>row.kind==='task').length,nums.length);
    timeline.forEach((row,i)=>{assert.ok(row.end>row.start);assert.equal(row.start,i?timeline[i-1].end:0);});
  }
});
test('structure lessons reject invalid calls, duplicate shuffle values and noninteger seeds',()=>{
  assert.throws(()=>lessons[380].builder('insert 1.2'),RangeError);assert.throws(()=>lessons[380].builder('insert 1',{seed:''}),RangeError);
  assert.throws(()=>lessons[384].builder([1,1]),RangeError);assert.throws(()=>lessons[384].builder([1],{operations:'remove'}),RangeError);
});
