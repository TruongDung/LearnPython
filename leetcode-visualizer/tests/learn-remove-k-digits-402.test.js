"use strict";

const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const problem=require("../problems").SUPPORTED[402];
const app=vm.createContext({document:{getElementById:()=>null}});
vm.runInContext(fs.readFileSync(require.resolve("../public/renderer-remove-k-digits-402.js"),"utf8"),app);

function load(num,k) {
  const {steps,answer}=problem.builder(num,{k});
  const picture=app.removeKDigitsLesson(steps);
  return {...picture,steps,answer,play:()=>picture.board(picture.frames[0],null,"vi")};
}

test("402 trial keeps equal digits separate and accepts either minimum",()=>{
  const {play,move,reset}=load("1432219",3);
  const first=play();
  assert.doesNotMatch(first,/1219/);
  for (const i of [1,2,4]) move(String(i));
  assert.match(play(),/1219/);
  assert.match(play(),/✓ Nhỏ nhất/);
  const full=play();
  move("0");
  assert.equal(play(),full);
  move("4"); move("3");
  assert.match(play(),/✓ Nhỏ nhất/);
  assert.match(play(),/data-origin="3" data-removed="true"/);
  assert.match(play(),/data-origin="4" data-removed="false"/);
  move("3"); move("0");
  assert.match(play(),/Vẫn có thể nhỏ hơn/);
  reset();
  assert.equal(play(),first);
});

test("402 Learn follows real source lines, with one step per removal and a stable input row",()=>{
  const cases=vm.runInContext("RK402_CASES",app);
  for(const [num,k] of [...cases,["100000000000000000",1],["987654321",8]]) {
    const {steps,frames,board,answer}=load(num,k);
    assert.equal(frames.at(-1).index,steps.length-1);
    assert.ok(frames.length<steps.length);
    const first=board(frames[0],null,"en");
    for (let j=0;j<frames.length;j++) {
      const frame=frames[j],v=steps[frame.index].removeKDigits402View;
      if (j) assert.ok(frame.index>frames[j-1].index);
      for (const lang of ["vi","en"]) {
        const html=board(frame,null,lang);
        assert.doesNotMatch(html,/undefined|NaN|null|object Object/);
        assert.ok(html.includes(`data-source-line="${v.source.line}"`));
        assert.equal(html.match(/data-removed=/g).length,num.length);
        assert.equal((html.match(/data-removed="true"/g)||[]).length,v.deleted.length);
        if (v.result!==null) assert.ok(html.includes(`data-study-state="best">${answer}</b>`));
      }
    }
    assert.equal(board(frames[0],null,"en"),first);
  }
});

test("402 distinguishes comparisons, tail trimming and leading zeroes",()=>{
  const main=load("1432219",3);
  const show=(run,line)=>run.board(run.frames.find(f=>run.steps[f.index].codeLines[0]===line),null,"vi");
  assert.match(show(main,5),/13….*\n.*14…/);
  assert.match(show(main,7),/3 → 2/);
  const zero=load("10200",1);
  zero.move("0");
  assert.match(zero.play(),/>200<\/b>/);
  assert.match(show(zero,12),/không tốn lượt/);
  assert.match(show(load("12345",2),10),/>45<\/b>/);
  assert.match(show(load("10",2),13),/Chuỗi rỗng/);
});
