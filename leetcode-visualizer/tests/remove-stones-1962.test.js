'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const {runTrace} = require('../problems/wasm-picture-trace');
const lesson = require('../problems').SUPPORTED[1962];
const build = (piles,k)=>lesson.builder(JSON.stringify([piles,k]));
const cases = [
  [[5,4,9],2,12], [[4,3,6,7],3,12], [[6,6,6],3,9], [[7],4,1],
  [[1,1],3,2], [[8,3],0,11], [[10000,20],1,5020],
];

test('1962 traces Python statements and keeps a popped pile in the picture until the subtraction',()=>{
  assert.equal(lesson.debugMode,'line-by-line');
  for (const [piles,k,expected] of cases) {
    const {steps,answer} = build(piles,k);
    const trace = runTrace({code:lesson.code.join('\n'),method:'minStoneSum',args:[piles,k]});
    assert.equal(answer,expected);
    assert.deepEqual(steps.map(s=>s.codeLines),trace.events.map(e=>[e.line]));
    const current = piles.slice();
    steps.forEach((s,i)=>{
      const {line,locals:x} = s.catalogLessonView;
      const {active,total,turn} = s.stones1962View;
      for (const [key,v] of Object.entries(trace.events[i].locals)) assert.deepEqual(x[key],v);
      assert.equal(s.final,i===steps.length-1);
      if (line===7) {
        assert.equal(x.value,Math.max(...current));
        assert.equal(active,current.indexOf(x.value));
      }
      if (line===8) assert.equal(x.removed,Math.floor(current[active]/2));
      if (line===9) current[active]=Math.ceil(current[active]/2);
      assert.deepEqual(s.stones1962View.piles,current);
      assert.deepEqual(x.piles,piles);
      assert.equal(total,current.reduce((a,b)=>a+b,0));
      if (line>=4) {
        const inHeap = x.heap.map(n=>-n);
        if (line>=7 && line<=9) inHeap.push(current[active]);
        assert.deepEqual(inHeap.sort(),current.slice().sort());
      }
      if (s.final) {
        assert.equal(active,null);
        assert.equal(turn,k);
        assert.equal(total,expected);
      }
    });
  }
});

test('1962 matches the minimum over every choice of pile for small inputs',()=>{
  function minimum(piles,k) {
    if (!k) return piles.reduce((a,b)=>a+b,0);
    return Math.min(...piles.map((_,i)=>minimum(piles.map((n,j)=>i===j?Math.ceil(n/2):n),k-1)));
  }
  for (let a=1;a<=5;a++) for (let b=1;b<=5;b++) {
    const piles = [a,b,4];
    assert.equal(build(piles,3).answer,minimum(piles,3));
  }
});

test('1962 rejects invalid piles and turns in the editor and replay',()=>{
  for (const args of [[[],1],[[0],1],[[-1],2],[[1.5],2],[['4'],1],[[1],-1],[[1],0.5]]) {
    assert.throws(()=>build(...args));
    assert.throws(()=>lesson.liveArgs(JSON.stringify(args)));
  }
});

test('1962 replays in either direction with the correct number of marked stones',()=>{
  const host = {querySelectorAll:()=>[],querySelector:()=>null};
  const ctx = vm.createContext({$:()=>host});
  for (const name of ['picture-replay-controls','renderer-remove-stones-1962']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/'+name+'.js'),'utf8'),ctx);
  }
  for (const [piles,k] of cases) {
    const {steps} = build(piles,k);
    const before = JSON.stringify(steps);
    ctx.steps = steps;
    for (const lang of ['vi','en']) {
      ctx.lang = lang;
      for (const i of [...steps.keys(),...Array.from(steps.keys()).reverse()]) {
        ctx.stepIndex = i;
        ctx.renderRemoveStones1962(steps[i]);
        const {line,locals:x} = steps[i].catalogLessonView;
        const html = host.innerHTML;
        assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
        assert.equal(html.includes('return '),steps[i].final);
        assert.equal((html.match(/<svg /g)||[]).length,piles.length);
        if (Math.max(...piles)<=20) {
          assert.equal((html.match(/class="taken"/g)||[]).length,[8,9].includes(line)?x.removed:0);
        } else assert.match(html,/<rect /);
      }
    }
    assert.equal(JSON.stringify(steps),before);
  }
});
