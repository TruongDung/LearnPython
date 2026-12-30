"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const problem = require("../problems").SUPPORTED[1288];
const { runTrace } = require("../problems/wasm-picture-trace");
const host = {addEventListener(){},querySelector(){return null;}};
const ctx = vm.createContext({window:{},document:{getElementById:()=>host}});
vm.runInContext(fs.readFileSync(require.resolve("../public/renderer-covered-intervals-1288.js"),"utf8"),ctx);
const ui = ctx.window.coveredIntervals1288;
const cases = [
  ["1,4;3,6;2,8",2],["2,4;2,8;2,6",1],["4,7;1,7;2,5",1],
  ["1,4;3,6;5,8",3],["3,7;1,9;4,6;2,8",1],["1,2;2,3",2],
  ["[[9,10],[2,5],[5,8]]",3],["-10,-1;-9,-3;0,2",2],["0,1",1],
];

test("1288 Python events, including loop exit, both branches and separate count/edge updates",()=>{
  for(const [input,answer] of cases) {
    const result = problem.builder(input);
    const source = problem.tracePayload(input);
    const native = runTrace(source);
    assert.equal(source.code,problem.code.join("\n"));
    assert.deepEqual(problem.liveArgs(input),[result.original]);
    assert.equal(result.answer,answer);
    assert.equal(result.steps.length,native.events.length);
    let kept = 0, max = -Infinity;
    for (const [index,step] of result.steps.entries()) {
      const v = step.covered1288View, event = native.events[index];
      assert.deepEqual(step.codeLines,[event.line]);
      assert.deepEqual(Object.fromEntries(step.vars.map(x=>[x.name,x.value])),event.locals);
      if (v.action==="compare") assert.equal(v.branch,result.original[v.current][1]<=max);
      if (v.action==="keep") kept++;
      if (v.action==="extend") max = result.original[v.current][1];
      assert.equal(v.kept,kept);
      if (v.owner!==null) {
        assert.equal(v.maxEnd,max);
        assert.equal(result.original[v.owner][1],max);
      }
      if (v.action==="drop") {
        const [a,b]=result.original[v.current], [l,r]=result.original[v.owner];
        assert.ok(l<=a && b<=r);
      }
    }
    assert.equal(result.steps.at(-2).covered1288View.action,"done");
    assert.equal(result.steps.at(-1).covered1288View.result,answer);
  }
});

test("1288 stable labels, reversible VI/EN pictures, and multi-select predictions",()=>{
  for(const [input,answer] of cases) {
    const {steps,original} = problem.builder(input);
    const snapshot = JSON.stringify(steps);
    const lesson = ui.lesson(steps);
    const predict = ()=>lesson.board(lesson.frames[0],null,"vi");
    const initial = predict();
    const order = html=>[...html.matchAll(/data-ci-id="(\d+)"/g)].map(m=>Number(m[1]));
    assert.deepEqual(order(initial),original.map((_,i)=>i));
    const sorted = steps[0].covered1288View.order;
    assert.deepEqual(sorted.map(i=>original[i]),steps[1].vars.find(x=>x.name==="intervals").value);
    const hidden = original.flatMap(([l,r],i)=>original.some(([a,b],j)=>i!==j && a<=l && r<=b)?[i]:[]);
    assert.equal(original.length-hidden.length,answer);
    hidden.forEach(i=>lesson.move(String(i)));
    lesson.move("check");
    assert.match(predict(),/Chính xác/);
    lesson.move("0");
    lesson.move("check");
    assert.match(predict(),/Chưa đúng/);
    lesson.reset();
    assert.equal(predict(),initial);
    ctx.steps = steps;
    for (const language of ["vi","en"]) {
      ctx.lang = language;
      for (const frame of lesson.frames.slice(1)) {
        const html = lesson.board(frame,null,language);
        assert.deepEqual(order(html),sorted);
        assert.ok(html.includes(`data-source-line="${steps[frame.index].codeLines[0]}"`));
        assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
      }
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

test("1288 handles large inputs without repeating the interval array on every step",()=>{
  const input = Array.from({length:1000},(_,i)=>[i,1000]);
  const {answer,steps} = problem.builder(input);
  assert.equal(answer,1);
  assert.equal(steps.filter(s=>s.covered1288View.action==="drop").length,999);
  assert.equal(steps.filter(s=>s.covered1288View.original).length,1);
  assert.ok(steps.every(s=>s.vars.every(v=>v.name!=="intervals")));
});

test("1288 rejects malformed endpoints for both visualization and Practice",()=>{
  for(const invalid of ["","1,","1,2;5,4","[[3,3]]","[2,4]","<img>,4","1,Infinity","1,2,3"]) {
    assert.throws(()=>problem.builder(invalid));
    assert.throws(()=>problem.liveArgs(invalid));
  }
});
