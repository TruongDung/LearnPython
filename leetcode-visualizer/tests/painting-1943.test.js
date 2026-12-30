"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const problem = require("../problems").SUPPORTED[1943];
const host = {addEventListener(){},querySelector(){return null;}};
const ctx = vm.createContext({window:{},document:{getElementById:()=>host}});
vm.runInContext(fs.readFileSync(require.resolve("../public/renderer-painting-1943.js"),"utf8"),ctx);
const ui = ctx.window.painting1943;

test("1943 keeps zero-change endpoints, skips gaps and follows Python in either direction",()=>{
  for(const [segments,expected] of [
    [[[1,4,5],[1,4,7],[4,7,1],[4,7,11]],[[1,4,12],[4,7,12]]],
    [[[1,3,8],[5,6,2]],[[1,3,8],[5,6,2]]],
    [[[2,6,3],[3,5,7]],[[2,3,3],[3,5,10],[5,6,3]]],
    [[[1,100000,1000000000]],[[1,100000,1000000000]]], [[],[]],
  ]) {
    const {steps,answer} = problem.builder(JSON.stringify(segments));
    assert.deepEqual(answer,expected);
    const lesson = ui.lesson(steps);
    const snapshot = JSON.stringify(steps);
    assert.equal(lesson.frames.filter(f=>f.kind==="save").length,expected.length);
    const mixes=lesson.frames.filter(f=>f.kind==="mix");
    assert.equal(mixes.length,new Set(segments.flatMap(([a,b])=>[a,b])).size);
    if(segments.length===4) assert.match(lesson.board(mixes[1],null,"vi"),/Δ = 0/);
    if(segments[0]?.[2]===8) assert.ok(lesson.frames.some(f=>f.kind==="gap"));
    for(const frame of mixes) {
      const s=steps[frame.index].sweepStudyView.state;
      assert.equal(s.active,segments.reduce((sum,[a,b,c])=>sum+(a<=s.x && s.x<b?c:0),0));
    }
    ctx.steps=steps;
    for(const lang of ["en","vi"]) {
      ctx.lang=lang;
      for(const frame of lesson.frames) assert.doesNotMatch(lesson.board(frame,null,lang),/undefined|NaN|__pairs__/);
      for(let i=steps.length-1;i>=0;i--) {
        ctx.stepIndex=i;
        ui.debug(steps[i]);
        assert.ok(host.innerHTML.includes(`data-source-line="${steps[i].codeLines[0]}"`));
        assert.doesNotMatch(host.innerHTML,/undefined|NaN|__pairs__/);
      }
    }
    assert.equal(JSON.stringify(steps),snapshot);
  }
});
test("1943 asks about the actual colors on a half-open interval",()=>{
  const lesson=ui.lesson(problem.builder(problem.defaultInput).steps);
  const board=()=>lesson.board(lesson.frames[0],null,"vi");
  const initial=board();
  assert.match(initial,/\[1, 4\)/);
  lesson.move("5");
  assert.match(board(),/khung vàng/);
  lesson.move("14");
  assert.match(board(),/14 ✓/);
  lesson.reset();
  assert.equal(board(),initial);
});
