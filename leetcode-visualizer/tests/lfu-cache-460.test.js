"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { runTrace } = require("../problems/wasm-picture-trace");
const { prepareDesignLiveRun } = require("../live-args");
const problem = require("../problems").SUPPORTED[460];
const host = {addEventListener(){},querySelector(){return null;}};
const ctx = vm.createContext({window:{},document:{getElementById:()=>host}});
vm.runInContext(fs.readFileSync(require.resolve("../public/renderer-lfu-cache-460.js"),"utf8"),ctx);
const ui = ctx.window.lfu460;

test("460 replays Python statements and preserves LFU and recency order after every operation",()=>{
  for(const [capacity,input,expected] of [
    [2,problem.defaultInput,[null,null,1,null,-1,3,null,-1,3,4]],
    [2,"put(1,10)\nput(2,20)\nput(1,99)\nput(3,30)\nget(1)\nget(2)",[null,null,null,null,99,-1]],
    [1,"put(0,0);get(0);put(3,9);get(0);get(3)",[null,0,null,-1,9]],
    [0,"put(4,4);get(4)",[null,-1]],
    [2,"get(3),put(3, 12),get(3)",[-1,null,12]],
    [2,"",[]],
  ]) {
    const params={capacity};
    const {steps,answer}=problem.builder(input,params);
    const payload=problem.tracePayload(input,params);
    const design=prepareDesignLiveRun(problem,input,params);
    assert.deepEqual(design.operations.map(({name,args})=>({method:name,args})),payload.calls);
    assert.deepEqual(answer,expected);
    const {events}=runTrace(payload);
    assert.equal(steps.length,events.length);
    assert.equal(steps.filter(s=>s.final).length,1);
    const snapshot=JSON.stringify(steps);
    const lesson=ui.lesson(steps);
    const ref=new Map();
    for(const [index,step] of steps.entries()) {
      const v=step.lfuCacheView;
      assert.deepEqual(step.codeLines,[events[index].line]);
      assert.equal(v.source,problem.code[v.line-1].trim());
      assert.ok(!v.source.includes(";"));
      if(!v.complete) continue;
      const {name,args:[key,value]}=design.operations[v.opIndex];
      const entry=ref.get(key);
      if(name==="put" && !entry && ref.size===capacity && capacity) {
        const [old]=[...ref].sort(([,a],[,b])=>a.count-b.count||a.time-b.time)[0];
        ref.delete(old);
      }
      if(capacity && (name==="put" || entry)) {
        ref.set(key,{value:value??entry.value,count:(entry?.count||0)+1,time:v.opIndex});
      }
      assert.equal(v.size,ref.size);
      const counts=[...new Set([...ref.values()].map(x=>x.count))].sort((a,b)=>a-b);
      assert.equal(v.minFreq,counts[0]??0);
      assert.deepEqual(v.groups,counts.map(freq=>({freq,keys:[...ref].filter(([,e])=>e.count===freq)
        .sort(([,a],[,b])=>a.time-b.time).map(([k])=>k)})));
      assert.equal(v.output,expected[v.opIndex]);
    }
    ctx.steps=steps;
    for(const lang of ["en","vi"]) {
      ctx.lang=lang;
      for(const frame of lesson.frames) assert.doesNotMatch(lesson.board(frame,null,lang),/undefined|NaN|\[object Object\]/);
      for(let i=steps.length-1;i>=0;i--) {
        ctx.stepIndex=i;
        ui.debug(steps[i]);
        assert.ok(host.innerHTML.includes(`data-source-line="${steps[i].codeLines[0]}"`));
        assert.doesNotMatch(host.innerHTML,/undefined|NaN|\[object Object\]/);
      }
    }
    assert.equal(JSON.stringify(steps),snapshot);
  }
});

test("460 asks about the actual victim before popping it, including a frequency tie",()=>{
  const {steps}=problem.builder(problem.defaultInput);
  const lesson=ui.lesson(steps);
  const questions=lesson.frames.filter(f=>f.kind==="predict");
  assert.equal(questions.length,2);
  for(const [i,frame] of questions.entries()) {
    const correct=[2,1][i];
    const board=()=>lesson.board(frame,null,"vi");
    const initial=board();
    assert.match(initial,/Loại khóa nào/);
    lesson.move(String([1,3][i]));
    assert.match(board(),/× [13]/);
    lesson.move(String(correct));
    assert.ok(board().includes("✓ "+correct));
    assert.match(board(),i===0?/ít lượt nhất/:/Cùng tần suất/);
    lesson.reset();
    assert.equal(board(),initial);
  }
});

test("460 validates capacity and operation arguments",()=>{
  for(const input of ["get()","put(1)","get(1,2)","get(<script>)","pop(1)"]) {
    assert.throws(()=>problem.builder(input),RangeError);
  }
  assert.throws(()=>problem.builder("get(1)",{capacity:-1}),RangeError);
});
