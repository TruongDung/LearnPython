"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const {SUPPORTED}=require("../problems");
const host={addEventListener(){},querySelector(){return null;}};
const ctx=vm.createContext({window:{},document:{getElementById:()=>host}});
for (const name of ["schedule-pictures","loud-rich-851"]) {
  vm.runInContext(fs.readFileSync(require.resolve("../public/renderer-"+name+".js"),"utf8"),ctx);
}

function check(id,input,params,expected) {
  const p=SUPPORTED[id],{steps,answer}=p.builder(input,params);
  const ui=id===851?ctx.window.loudRich851:ctx.window.schedulePictures;
  assert.deepEqual(answer,expected);
  const snapshot=JSON.stringify(steps);
  const lesson=ui.lesson(steps);
  assert.equal(lesson.frames.at(-1).index,steps.length-1);
  ctx.steps=steps;
  for (const lang of ["en","vi"]) {
    ctx.lang=lang;
    for(const frame of lesson.frames) {
      const html=lesson.board(frame,null,lang);
      assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
      assert.ok(html.includes(`data-source-line="${steps[frame.index].codeLines[0]}"`));
    }
    for(let i=steps.length-1;i>=0;i--){
      ctx.stepIndex=i;
      ui.debug(steps[i]);
      assert.ok(host.innerHTML.includes(`data-source-line="${steps[i].codeLines[0]}"`));
      assert.doesNotMatch(host.innerHTML,/undefined|NaN|\[object Object\]/);
    }
  }
  assert.equal(JSON.stringify(steps),snapshot);
  return lesson;
}

test("759 predicts finite gaps and reveals who is still busy",()=>{
  const lesson=check(759,SUPPORTED[759].defaultInput,{},[[3,4]]);
  const board=()=>lesson.board(lesson.frames[0],null,"vi");
  const initial=board();
  lesson.move("0");
  lesson.move("check");
  assert.match(board(),/A còn bận/);
  lesson.move("0");
  lesson.move("2");
  lesson.move("check");
  assert.match(board(),/Chính xác/);
  lesson.reset();
  assert.equal(board(),initial);
  const touching=check(759,"[[[1,2]],[[2,3]]]",{},[]);
  touching.move("check");
  assert.match(touching.board(touching.frames[0],null,"en"),/Correct/);
  check(759,"[[[1,3],[6,7]],[[2,4]],[[2,5],[9,12]]]",{},[[5,6],[7,9]]);
  check(759,"[[[1,2],[9,100000000]],[[1,2]]]",{},[[2,9]]);
  check(759,"[[[4,6]]]",{},[]);
  for(const input of ["[]","[[[1,2],[1,3]]]","[[[4,4]]]"]) assert.throws(()=>SUPPORTED[759].builder(input),RangeError);
});

test("1229 compares slot lengths and moves the pointer with the earlier end",()=>{
  const lesson=check(1229,SUPPORTED[1229].defaultInput,{},[60,68]);
  const board=()=>lesson.board(lesson.frames[0],null,"vi");
  lesson.move("10");
  assert.match(board(),/Thử lại/);
  lesson.move("60");
  assert.match(board(),/✓/);
  assert.match(lesson.board(lesson.frames[1],null,"vi"),/15 − 10 = 5 < 8/);
  assert.match(lesson.board(lesson.frames[2],null,"vi"),/B →/);
  for(const [slots1,slots2,duration,expected] of [
    [[[1,2]],[[2,3]],1,[]], [[],[],3,[]],
    [[[8,12],[1,6]],[[2,5],[7,10]],3,[2,5]],
    [[[0,5],[8,12]],[[5,10]],2,[8,10]],
  ]) {
    const testCase=check(1229,JSON.stringify({slots1,slots2,duration}),{},expected);
    testCase.move(expected.length?String(expected[0]):"none");
    assert.match(testCase.board(testCase.frames[0],null,"en"),/✓/);
  }
});

test("851 shows real quiet comparisons and validates ancestry for all five methods",()=>{
  for(let approach=1;approach<=5;approach++){
    const lesson=check(851,SUPPORTED[851].defaultInput,{approach},[5,5,2,5,4,5,6,7]);
    const board=()=>lesson.board(lesson.frames[0],null,"en");
    const initial=board();
    assert.match(initial,/P0/);
    lesson.move("7");
    assert.match(board(),/Outside this group/);
    lesson.move("5");
    assert.match(board(),/✓ P5/);
    lesson.reset();
    assert.equal(board(),initial);
    assert.ok(lesson.frames.some(frame=>frame.kind==="compare"));
    check(851,"[]",{approach,quiet:"0"},[0]);
    check(851,"1-0,2-0,3-1,3-2",{approach,quiet:"3,2,1,0"},[3,3,3,3]);
  }
});
