'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const {SUPPORTED} = require('../problems');
const {runTrace} = require('../problems/wasm-picture-trace');
const build = (id,...args)=>SUPPORTED[id].builder(JSON.stringify(args));

function verifyTrace(id,args) {
  const p=SUPPORTED[id];
  const run=build(id,...args);
  const trace=runTrace({code:p.code.join('\n'),method:p.__catalog.method,args});
  assert.deepEqual(run.steps.map(s=>s.codeLines),trace.events.map(e=>[e.line]));
  run.steps.forEach((step,i)=>{
    assert.equal(step.final,i===run.steps.length-1);
    for (const [name,v] of Object.entries(trace.events[i].locals)) {
      assert.deepEqual(step.catalogLessonView.locals[name],v);
    }
  });
  return run;
}

test('2330 separates comparisons from increments and stops at mismatch three',()=>{
  for (const s of ['z','racecar','abcdba','abxyca','abcdef','aabbccdd','abaabbbaa']) {
    const {steps,answer}=verifyTrace(2330,[s]);
    const diff=[];
    let checked=0;
    for (const step of steps) {
      const {line,locals:x}=step.catalogLessonView;
      if (line===8) {
        assert.equal(x.left,checked++);
        assert.equal(x.right,s.length-1-x.left);
        if (s[x.left]!==s[x.right]) diff.push(x.left);
      }
      const v=step.mirror2330View;
      assert.equal(v.checked,checked);
      assert.deepEqual(v.mismatches,diff);
      assert.equal(x.changes,diff.length-Number(line===8 && s[x.left]!==s[x.right]));
    }
    assert.equal(answer,diff.length<=2);
    assert.equal(checked,answer?Math.floor(s.length/2):diff[2]+1);
  }
  for (const s of ['',null,'<img>',42]) assert.throws(()=>build(2330,s));
});

test('3066 matches repeated sorting, including ties and large numbers, with no stale operands',()=>{
  for (const [a,k] of [[[2,11,10,1,3],10],[[1,1,2,4,9],20],[[7,9,8],7],[[2,4],8],
    [[999999999,999999999],1e9],[[1,2,2,3,6,4,7],12]]) {
    const {answer,steps}=verifyTrace(3066,[a,k]);
    const sorted=a.slice().sort((a,b)=>a-b);
    let ops=0;
    for (const step of steps) {
      const {line,locals:p}=step.catalogLessonView;
      const {x,y,merged}=step.merge3066View;
      if (line===9) assert.equal(x,sorted.shift());
      if (line===10) assert.equal(y,sorted.shift());
      if (line===11) assert.equal(merged,2*x+y);
      if (line===12) {
        sorted.push(merged);
        sorted.sort((a,b)=>a-b);
      }
      if (line===13) ops++;
      if (line<=8 || step.final) assert.deepEqual([x,y,merged],[null,null,null]);
      if (line===9) assert.equal(y,null);
      if (line<=10) assert.equal(merged,null);
      if (line>=6) assert.deepEqual([...p.heap].sort((a,b)=>a-b),sorted);
      assert.equal(p.ops??0,ops);
    }
    assert.ok(sorted[0]>=k);
    assert.equal(answer,ops);
  }
  for (const args of [[[],2],[[0,2],4],[[1,1],4],[[1],-1]]) assert.throws(()=>build(3066,...args));
});

test('Learn selections and Debug replay stay reversible in both languages',()=>{
  const host={querySelector:()=>null,addEventListener(){}};
  const ctx=vm.createContext({window:{},document:{getElementById:()=>host},$:()=>host});
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-mirror-merge-pictures.js'),'utf8'),ctx);
  for (const [id,name,args] of [[2330,'mirror2330',['abcdba']],[2330,'mirror2330',['abcdef']],
    [2330,'mirror2330',['a'.repeat(30)]],[3066,'merge3066',[[2,4],8]],[3066,'merge3066',[[2,11,10,1,3],10]]]) {
    const {steps}=build(id,...args), before=JSON.stringify(steps);
    const ui=ctx.window[name], learn=ui.lesson(steps);
    for (const lang of ['vi','en']) {
      const start=learn.board(learn.frames[0],null,lang);
      assert.equal((start.match(/data-preview="/g)||[]).length,id===2330?5:4);
      assert.equal((start.match(/ selected>/g)||[]).length,1);
      assert.equal(start.includes('<option disabled hidden value="" selected>'),args[0]==='a'.repeat(30));
      learn.move('0');
      assert.match(learn.board(learn.frames[0],null,lang),/aria-pressed="true"/);
      learn.reset();
      assert.equal(learn.board(learn.frames[0],null,lang),start);
      for (const f of learn.frames) assert.doesNotMatch(learn.board(f,null,lang),/NaN|undefined/);
      for (const s of [...steps,...steps.slice().reverse()]) {
        ui.debug(s,lang);
        assert.doesNotMatch(host.innerHTML,/NaN|undefined|\[object Object\]/);
        if (id===3066) {
          const {heap,nums}=s.catalogLessonView.locals;
          assert.equal((host.innerHTML.match(/class="mm-node /g)||[]).length,(heap||nums).length);
        } else {
          assert.equal(host.innerHTML.includes('class="mm-fix"'),s.final && args[0]==='abcdba');
        }
      }
    }
    assert.equal(JSON.stringify(steps),before);
  }
});
