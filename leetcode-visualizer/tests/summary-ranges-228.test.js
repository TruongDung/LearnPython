"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const problem = require("../problems").SUPPORTED[228];
const host = {addEventListener(){}, querySelector(){return null;}};
const ctx = vm.createContext({window:{}, document:{getElementById:()=>host}});
vm.runInContext(fs.readFileSync(require.resolve("../public/renderer-summary-ranges-228.js"),"utf8"),ctx);
const ui = ctx.window.summaryRanges228;

test("228 keeps every comparison and range in sync with Python in both directions",()=>{
  for (const [nums,expected] of [
    [[0,1,2,4,5,7],["0->2","4->5","7"]],
    [[0,2,3,4,6,8,9],["0","2->4","6","8->9"]],
    [[-2,-1,0,1],["-2->1"]], [[2,5],["2","5"]], [[7],["7"]], [[],[]],
    [[-2147483648,-2147483647,2147483647],["-2147483648->-2147483647","2147483647"]],
  ]) {
    const input = JSON.stringify(nums);
    assert.deepEqual(problem.liveArgs(input),[nums]);
    const {steps,answer} = problem.builder(input);
    assert.deepEqual(answer,expected);
    const snapshot = JSON.stringify(steps);
    const lesson = ui.lesson(steps);
    const comparisons = lesson.frames.filter(f=>f.kind==="compare");
    const saves = lesson.frames.filter(f=>f.kind==="save");
    assert.equal(comparisons.length,nums.length);
    assert.equal(saves.length,expected.length);
    comparisons.forEach((frame,i)=>{
      const v = steps[frame.index].sweepStudyView;
      assert.equal(v.state.i,i);
      const html = lesson.board(frame,null,"en");
      if (i===nums.length-1) assert.match(html,/End of array/);
      else {
        const split = nums[i+1]!==nums[i]+1;
        assert.equal(v.branch,split);
        assert.ok(html.includes(split?"Split here":"Extend"));
      }
    });
    saves.forEach((frame,k)=>{
      const v = steps[frame.index].sweepStudyView;
      assert.deepEqual(v.state.result,expected.slice(0,k+1));
      assert.ok(v.source.startsWith("result.append"));
    });
    assert.equal(lesson.frames.at(-1).index,steps.length-1);
    ctx.steps=steps;
    for (const lang of ["vi","en"]) {
      ctx.lang=lang;
      for (const frame of lesson.frames) {
        const html = lesson.board(frame,null,lang);
        assert.ok(html.includes(`data-source-line="${steps[frame.index].codeLines[0]}"`));
        assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
      }
      for (let i=steps.length-1;i>=0;i--) {
        ctx.stepIndex=i;
        ui.debug(steps[i]);
        const line=steps[i].codeLines[0];
        assert.equal(steps[i].sweepStudyView.source,problem.code[line-1].trim());
        assert.ok(host.innerHTML.includes(`data-source-line="${line}"`));
        assert.doesNotMatch(host.innerHTML,/undefined|NaN|\[object Object\]/);
      }
    }
    assert.equal(JSON.stringify(steps),snapshot);
  }
});

test("228 checks the chosen boundaries, allows a retry and resets the prediction",()=>{
  for (const [input,choices] of [["[0,1,2,4,5,7]",["2","4"]],["[2,3,4]",[]],["[1,3,6]",["0","1"]]]) {
    const lesson = ui.lesson(problem.builder(input).steps);
    const board = ()=>lesson.board(lesson.frames[0],null,"vi");
    const initial = board();
    choices.forEach(choice=>lesson.move(choice));
    lesson.move("check");
    assert.match(board(),/Chính xác/);
    lesson.move("0");
    lesson.move("check");
    assert.match(board(),/Thử lại/);
    lesson.reset();
    assert.equal(board(),initial);
  }
  for(const input of ["[]","[7]"]) {
    const lesson = ui.lesson(problem.builder(input).steps);
    lesson.move(String(JSON.parse(input).length));
    assert.match(lesson.board(lesson.frames[0],null,"en"),/Correct/);
  }
});

test("228 rejects invalid input before rendering",()=>{
  for (const input of ["[1,1]","[2,1]","[1.5]","[2147483648]",'["<svg>"]']) {
    assert.throws(()=>problem.builder(input),RangeError);
    assert.throws(()=>problem.liveArgs(input),RangeError);
  }
});
