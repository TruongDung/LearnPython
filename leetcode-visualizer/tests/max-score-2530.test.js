'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {runTrace} = require('../problems/wasm-picture-trace');
const lesson = require('../problems').SUPPORTED[2530];
const build = (nums,k)=>lesson.builder(JSON.stringify([nums,k]));

test('2530 synchronizes each Python statement with pop, score, round up and push',()=>{
  for (const [a,k,answer] of [[[10,10,10,10,10],5,50],[[1,10,3,3,3],3,17],[[30,4,2],4,48],[[1],3,3],[[5],0,0]]) {
    const run = build(a,k);
    const trace = runTrace({code:lesson.code.join('\n'),method:'maxKelements',args:[a,k]});
    assert.deepEqual(run.steps.map(s=>s.codeLines),trace.events.map(e=>[e.line]));
    assert.equal(run.answer,answer);
    const values = a.slice();
    let score = 0;
    for (const step of run.steps) {
      const {line,locals:x} = step.catalogLessonView;
      const {active} = step.score2530View;
      if (line===9) assert.equal(values[active],Math.max(...values));
      if (line===10) score+=values[active];
      if (line===11) assert.equal(x.third,Math.ceil(values[active]/3));
      if (line===12) values[active]=x.third;
      assert.deepEqual(step.score2530View.values,values);
      assert.equal(x.score??0,score);
      if (x.heap) {
        const inHeap = x.heap.map(n=>-n);
        if (line>=9 && line<=11) inHeap.push(x.largest);
        assert.deepEqual(inHeap.sort(),values.slice().sort());
      }
    }
    assert.equal(run.steps.at(-1).score2530View.active,null);
  }
});

test('2530 matches every possible choice on small inputs',()=>{
  function best(a,k) {
    if (!k) return 0;
    return Math.max(...a.map((n,i)=>n+best(a.map((v,j)=>i===j?Math.ceil(v/3):v),k-1)));
  }
  for (let n=1;n<=12;n++) assert.equal(build([n,5,2],4).answer,best([n,5,2],4));
  for (const a of [[[],1],[[0],2],[[1.5],1],[[3],-1]]) assert.throws(()=>build(...a));
});
