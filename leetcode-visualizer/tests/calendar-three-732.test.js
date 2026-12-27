"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const {runTrace}=require("../problems/wasm-picture-trace");
const {prepareDesignLiveRun}=require("../live-args");
const problem=require("../problems").SUPPORTED[732];
const host={addEventListener(){},querySelector(){return null;}};
const ctx=vm.createContext({window:{},document:{getElementById:()=>host}});
vm.runInContext(fs.readFileSync(require.resolve("../public/renderer-calendar-three-732.js"),"utf8"),ctx);
const ui=ctx.window.calendar732;

test("732 traces each Python line, sparse tree updates and independent interval counts",()=>{
  for(const input of [
    problem.defaultInput,"0,10;10,20;20,30",[[7,8],[7,8],[7,8]],"[[0,40],[5,35],[10,30],[15,25]]",
    "0,1000000000;999999999,1000000000;0,1", [10,20,15,25], [],
  ]) {
    const {steps,original,answer}=problem.builder(input);
    const design=prepareDesignLiveRun(problem,input);
    assert.deepEqual(design.operations.map(op=>op.args),original);
    const native=runTrace(problem.tracePayload(input));
    assert.equal(steps.length,native.events.length);
    assert.equal(steps.filter(s=>s.final).length,1);
    const expected=original.map((_,index)=>{
      const prefix=original.slice(0,index+1);
      return Math.max(...prefix.map(([x])=>prefix.filter(([a,b])=>a<=x && x<b).length));
    });
    assert.deepEqual(answer,expected);
    const results=[];
    for(const [i,step] of steps.entries()){
      const v=step.calendarThreeView, event=native.events[i];
      assert.deepEqual(step.codeLines,[event.line]);
      assert.ok(problem.code[event.line-1].trim());
      if(event.scope==="update"){
        const {lo,hi,start,end,node}=event.locals;
        assert.deepEqual([v.lo,v.hi,v.node],[lo,hi,node]);
        assert.ok(lo<end && start<hi);
        if(v.phase==="cover") assert.ok(start<=lo && hi<=end);
        if(v.phase==="pull" || v.phase==="cover") assert.equal(v.value,v.base+Math.max(v.a,v.b));
      }
      if(v.phase==="result"){
        assert.equal(v.root,v.output);
        results.push(v.output);
      }
    }
    assert.deepEqual(results,expected);
    assert.equal(steps.filter(s=>s.calendarThreeView.bookings).length,1);
  }
});

test("732 Learn predictions and Debug seek are reversible in Vietnamese and English",()=>{
  const {steps}=problem.builder(problem.defaultInput);
  const snapshot=JSON.stringify(steps);
  const lesson=ui.lesson(steps);
  assert.equal(lesson.frames.length,7);
  const board=()=>lesson.board(lesson.frames[0],null,"vi");
  const initial=board();
  assert.match(initial,/Ví dụ 1/);
  lesson.move("2");
  assert.match(board(),/cột dọc/);
  lesson.move("3");
  assert.match(board(),/Chính xác/);
  lesson.reset();
  assert.equal(board(),initial);
  assert.match(lesson.board(lesson.frames[4],null,"vi"),/\[10, 15\)/);
  ctx.steps=steps;
  for(const lang of ["vi","en"]){
    ctx.lang=lang;
    for(const frame of lesson.frames){
      const html=lesson.board(frame,null,lang);
      assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
      assert.equal((html.match(/class="mc-bar"/g)||[]).length,6);
    }
    for(let i=steps.length-1;i>=0;i--){
      ctx.stepIndex=i;
      ui.debug(steps[i]);
      assert.ok(host.innerHTML.includes(`data-source-line="${steps[i].codeLines[0]}"`));
      assert.doesNotMatch(host.innerHTML,/undefined|NaN|\[object Object\]/);
    }
  }
  assert.equal(JSON.stringify(steps),snapshot);
});

test("732 rejects malformed, empty-length and out-of-domain intervals",()=>{
  for(const input of ["10,10","10,1","-1,5","0,1000000001","0,1.5","1,2,3","[[5]]",[1,2,3]]) {
    assert.throws(()=>problem.builder(input),RangeError);
    assert.throws(()=>prepareDesignLiveRun(problem,input),RangeError);
  }
});
