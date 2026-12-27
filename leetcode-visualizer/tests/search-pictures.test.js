"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { SUPPORTED } = require("../problems");

const host = {addEventListener(){}, querySelectorAll(){return [];}};
const ctx = vm.createContext({ window:{}, document:{getElementById:()=>host} });
vm.runInContext(fs.readFileSync(require.resolve("../public/renderer-search-pictures.js"),"utf8"),ctx);
const ui = ctx.window.searchPictures;

function check(id,args,expected) {
  const problem = SUPPORTED[id];
  const input = JSON.stringify(args);
  assert.deepEqual(problem.liveArgs(input),args);
  const {steps,answer} = problem.builder(input);
  assert.equal(answer,expected);
  const lesson = (id===465 ? ui.accounts : ui.zuma)(steps);
  const {frames} = lesson;
  assert.equal(frames[0].index,0);
  assert.equal(frames.at(-1).index,steps.length-1);
  assert.ok(frames.every((f,i)=>!i || f.index>frames[i-1].index));
  const snapshot = JSON.stringify(steps);
  ctx.steps = steps;
  function verify(html,step) {
    assert.match(html,new RegExp(`data-source-line="${step.codeLines[0]}"`));
    assert.doesNotMatch(html,/undefined|NaN|\[object Object\]|<script/);
    assert.equal(problem.code[step.codeLines[0]-1],step.catalogLessonView.source);
  }
  for (const language of ["vi","en"]) {
    ctx.lang = language;
    for (const frame of frames) verify(lesson.board(frame,null,language),steps[frame.index]);
    for (let i=steps.length-1;i>=0;i--) {
      ctx.stepIndex = i;
      ui.debug(steps[i]);
      verify(host.innerHTML,steps[i]);
    }
  }
  assert.equal(JSON.stringify(steps),snapshot);
  return {steps,lesson,frames};
}

test("465 follows a shortest complete DFS branch, and shows the actual undo lines",()=>{
  for (const [transactions,answer] of [
    [[[0,1,10],[2,0,5]],2], [[[0,1,10],[1,0,1],[1,2,5],[2,0,5]],1],
    [[[8,4,5],[2,5,7],[4,5,2]],3], [[[0,1,6],[1,2,6],[2,0,6]],0], [[],0],
    [[[3,0,3],[2,1,5],[4,0,2]],3],
  ]) {
    const {steps,lesson,frames} = check(465,[transactions],answer);
    const moves = frames.filter(f=>f.kind==="pay");
    assert.equal(moves.length,answer);
    const balance = new Map();
    function transfer(a,b,n) {
      balance.set(a,(balance.get(a)||0)-n);
      balance.set(b,(balance.get(b)||0)+n);
    }
    transactions.forEach(row=>transfer(...row));
    for (const frame of moves) {
      const html = lesson.board(frame,null,"vi");
      const people = [...html.matchAll(/class="sp-person">P(\d+)/g)].map(m=>Number(m[1]));
      transfer(people[0],people[1],Number(html.match(/sp-arrow"><b>(\d+)/)[1]));
    }
    assert.ok([...balance.values()].every(n=>n===0));
    for (const {catalogLessonView:v} of steps) if (v.line===30) {
      assert.equal(v.locals.debts[v.locals.j],v.locals.old);
    }
    lesson.move(String(answer));
    assert.match(lesson.board(frames[0],null,"en"),/✓ Correct/);
    lesson.reset();
    assert.doesNotMatch(lesson.board(frames[0],null,"en"),/✓ Correct/);
  }
});

test("488 uses actual BFS parent states, shows each pop and supports splitting a different color",()=>{
  for (const [board,hand,answer] of [
    ["WWRRBBWW","WRBRW",2], ["RRWWRRBBRR","WB",2], ["G","GGGGG",2],
    ["RRGGRR","G",1], ["WRRBBW","RB",-1], ["RBRB","RB",-1], ["","R",0], ["BBB","",0],
  ]) {
    const {steps,lesson,frames} = check(488,[board,hand],answer);
    if (answer<0) {
      assert.match(lesson.board(frames.at(-1),null,"en"),/Impossible|No way/);
      continue;
    }
    let row = board, left = [...hand].sort().join("");
    for (const frame of frames.slice(1,-1)) {
      const x = steps[frame.index].catalogLessonView.locals;
      if (frame.kind==="insert") {
        assert.equal(x.row,row);
        assert.equal(x.left,left);
        assert.ok(left.includes(x.ball));
        left = left.replace(x.ball,"");
        row = row.slice(0,x.i)+x.ball+row.slice(x.i);
        assert.equal(row,x.placed);
      } else {
        assert.equal(row,x.text);
        row = row.replace(/(.)\1{2,}/g,"");
        assert.equal(row,x.after);
      }
    }
    assert.equal(row,"");
    assert.equal(hand.length-left.length,answer);
    if (board==="RRGGRR") {
      assert.equal(frames.filter(f=>f.kind==="remove").length,2);
      lesson.move("hand-0");
      lesson.move("gap-2");
      assert.match(lesson.board(frames[0],null,"en"),/∅ · Empty/);
      lesson.reset();
      assert.doesNotMatch(lesson.board(frames[0],null,"en"),/∅ · Empty/);
    }
  }
});

test("invalid transaction and ball inputs are rejected before rendering or live execution",()=>{
  for (const [id,args] of [[465,[[[0,"<img>",5]]]],[465,[[[1,2,-1]]]],[488,["<script>","G"]],[488,["WW","BBBBBB"]]]) {
    for (const run of [SUPPORTED[id].builder,SUPPORTED[id].liveArgs]) assert.throws(()=>run(JSON.stringify(args)));
  }
});
