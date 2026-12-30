'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {runTrace} = require('../problems/wasm-picture-trace');
const lesson = require('../problems').SUPPORTED[2208];
const build = nums=>lesson.builder(JSON.stringify([nums]));
const cases = [
  [[5,19,8,1],3], [[3,8,20],3], [[7],1], [[1,1,1],3],
  [[10000000,1],2], [[6,6,6],3], [[1,2,1],3],
];
const sum = a=>a.reduce((x,y)=>x+y,0);

test('2208 follows Python lines, heap contents and each reduction without rounding',()=>{
  assert.equal(lesson.debugMode,'line-by-line');
  for (const [nums,expected] of cases) {
    const {steps,answer} = build(nums);
    const trace = runTrace({code:lesson.code.join('\n'),method:'halveArray',args:[nums]});
    assert.equal(answer,expected);
    assert.deepEqual(steps.map(s=>s.codeLines),trace.events.map(e=>[e.line]));
    let count = 0;
    const a = nums.slice();
    steps.forEach((s,i)=>{
      const {line,locals:x,branch} = s.catalogLessonView;
      const {active,values} = s.halve2208View;
      for (const [key,v] of Object.entries(trace.events[i].locals)) assert.deepEqual(x[key],v);
      assert.equal(s.final,i===steps.length-1);
      if (line===10) {
        assert.equal(branch,sum(a)>sum(nums)/2);
        assert.equal(active,branch?a.indexOf(Math.max(...a)):null);
      }
      if (line===11) assert.equal(x.largest,Math.max(...a));
      if (line===12) assert.equal(x.half,a[active]/2);
      if (line===13) a[active]/=2;
      if (line===15) count++;
      assert.equal(x.ops??0,count);
      assert.deepEqual(values,a);
      assert.equal(sum(values),sum(nums)-(x.reduced??0));
      if (x.heap) {
        const heap = x.heap.map(n=>-n);
        if (line>=11 && line<=13) heap.push(values[active]);
        assert.deepEqual(heap.sort(),a.slice().sort());
      }
    });
    assert.equal(count,answer);
  }
});

test('2208 finds the minimum among every sequence of halvings on small arrays',()=>{
  // Halving every entry once is an upper bound, so search only shallower levels.
  function possible(nums,target,left) {
    if (sum(nums)<=target) return true;
    return left>0 && nums.some((_,i)=>possible(nums.map((n,j)=>j===i?n/2:n),target,left-1));
  }
  for (let a=1;a<=4;a++) for (let b=1;b<=5;b++) {
    const nums = [a,b,7];
    const expected = [1,2,3].find(n=>possible(nums,sum(nums)/2,n));
    assert.equal(build(nums).answer,expected);
  }
});

test('2208 rejects empty, nonpositive and non-integer inputs',()=>{
  for (const bad of [[],[0],[-1],[2.5],['3'],[null],3]) {
    assert.throws(()=>build(bad));
    assert.throws(()=>lesson.liveArgs(JSON.stringify([bad])));
  }
});

test('2208 Learn and Debug render the same trace in either direction and both languages',()=>{
  const host = {querySelector:()=>null,addEventListener(){}};
  const ctx = vm.createContext({window:{},document:{getElementById:()=>host},$:()=>host});
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-halve-array-2208.js'),'utf8'),ctx);
  const ui = ctx.window.halve2208;
  for (const [nums,expected] of cases) {
    const {steps} = build(nums);
    const snapshot = JSON.stringify(steps);
    const learn = ui.lesson(steps);
    assert.equal(learn.frames.length,expected+3);
    for (const lang of ['vi','en']) {
      const intro = learn.board(learn.frames[0],null,lang);
      learn.move(nums.indexOf(Math.max(...nums)));
      assert.match(learn.board(learn.frames[0],null,lang),/✓/);
      learn.reset();
      assert.equal(learn.board(learn.frames[0],null,lang),intro);
      for (const frame of learn.frames) {
        assert.doesNotMatch(learn.board(frame,null,lang),/undefined|NaN|\[object Object\]/);
      }
      for (const s of [...steps,...steps.slice().reverse()]) {
        ui.debug(s,lang);
        assert.equal((host.innerHTML.match(/class="ha-bar /g)||[]).length,nums.length);
        assert.equal(host.innerHTML.includes('return '),s.final);
        assert.doesNotMatch(host.innerHTML,/undefined|NaN|\[object Object\]/);
      }
    }
    assert.equal(JSON.stringify(steps),snapshot);
  }
});
