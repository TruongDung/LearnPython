"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const problem = require("../problems").SUPPORTED[1109];
const host = {addEventListener(){},querySelector(){return null;}};
const ctx = vm.createContext({window:{},document:{getElementById:()=>host}});
vm.runInContext(fs.readFileSync(require.resolve("../public/renderer-flight-bookings-1109.js"),"utf8"),ctx);
const ui = ctx.window.flightBookings1109;

test("1109 shows both endpoints and every prefix sum at the corresponding Python event",()=>{
  for (const [bookings,n] of [
    [[[1,2,10],[2,3,20],[2,5,25]],5], [[[1,2,10],[2,2,15]],2],
    [[[1,1,10],[1,1,10]],1], [[[1,2,20],[3,4,20]],4],
    [[[4,5,15],[1,2,5]],5], [[],2], [[[1,24,10000],[23,24,10000]],24],
  ]) {
    const input = JSON.stringify({bookings,n});
    const {steps,answer} = problem.builder(input);
    const snapshot = JSON.stringify(steps);
    const expected = Array(n).fill(0);
    for(const [a,b,count] of bookings) for(let i=a-1;i<b;i++) expected[i]+=count;
    assert.deepEqual(answer,expected);
    assert.deepEqual(problem.liveArgs(input),[bookings,n]);
    const lesson = ui.lesson(steps);
    const diff = Array(n+1).fill(0);
    let ticket = 0, flight = 0;
    assert.equal(lesson.frames.length,2*bookings.length+n+2);
    for(const frame of lesson.frames) {
      const {state,source} = steps[frame.index].sweepStudyView;
      if(frame.kind==="add" || frame.kind==="stop") {
        const label = String.fromCharCode(65+ticket);
        const [a,b,count] = bookings[ticket];
        if(frame.kind==="add") diff[a-1]+=count;
        else {diff[b]-=count; ticket++;}
        assert.deepEqual(state.diff,diff);
        const html = lesson.board(frame,null,"en");
        if(b===n && frame.kind==="stop") assert.match(html,/extra slot/);
        assert.match(html,new RegExp(`data-lane[^>]*>\\s*<div class="fb-key">${label}<`));
      }
      if(frame.kind==="sum") {
        assert.equal(source,"active += diff[i]");
        assert.equal(state.i,flight);
        assert.equal(state.active,expected[flight]);
        assert.deepEqual(state.result,expected.slice(0,flight));
        flight++;
      }
      for(const lang of ["vi","en"]) {
        const html = lesson.board(frame,null,lang);
        assert.ok(html.includes(`data-source-line="${steps[frame.index].codeLines[0]}"`));
        assert.equal((html.match(/class="fb-total"/g)||[]).length,n);
        assert.doesNotMatch(html,/undefined|NaN|Infinity|\[object Object\]/);
      }
    }
    assert.equal(ticket,bookings.length);
    assert.equal(flight,n);
    ctx.steps=steps;
    for(const language of ["vi","en"]) {
      ctx.lang=language;
      for(let i=steps.length-1;i>=0;i--) {
        ctx.stepIndex=i;
        ui.debug(steps[i]);
        const line = steps[i].codeLines[0];
        assert.equal(problem.code[line-1].trim(),steps[i].sweepStudyView.source);
        assert.ok(host.innerHTML.includes(`data-source-line="${line}"`));
        assert.doesNotMatch(host.innerHTML,/undefined|NaN|Infinity|\[object Object\]/);
      }
    }
    assert.equal(JSON.stringify(steps),snapshot);
  }
});

test("1109 quiz asks about the overlapping bookings, gives feedback and resets",()=>{
  const {steps} = problem.builder(problem.defaultInput);
  const lesson = ui.lesson(steps);
  const board = ()=>lesson.board(lesson.frames[0],null,"vi");
  const initial = board();
  assert.match(initial,/Chuyến 2 có bao nhiêu ghế đã đặt/);
  assert.match(initial,/data-picture-move="55"/);
  lesson.move("45");
  assert.match(board(),/Thử cộng cột vàng/);
  lesson.move("55");
  assert.match(board(),/10 \+ 20 \+ 25 = 55/);
  lesson.reset();
  assert.equal(board(),initial);
});

test("1109 rejects invalid flights and nonpositive seat counts",()=>{
  for (const booking of [[0,1,10],[1,4,20],[2,1,10],[1,2,0],[1,2,"3"]]) {
    const input = JSON.stringify({bookings:[booking],n:3});
    assert.throws(()=>problem.liveArgs(input),RangeError);
    assert.throws(()=>problem.builder(input),RangeError);
  }
});
