"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const { SUPPORTED } = require("../problems");
const host = {addEventListener(){}, querySelector(){return null;}};
const context = vm.createContext({window:{}, document:{getElementById:()=>host}});
vm.runInContext(fs.readFileSync(require.resolve("../public/renderer-topological-graphs.js"),"utf8"),context);
const {topoGraphs} = context.window;

function check(id,input,params,expected) {
  const p = SUPPORTED[id];
  const {steps,answer} = p.builder(input,params);
  assert.deepEqual(answer,expected);
  const snapshot = JSON.stringify(steps);
  const lesson = topoGraphs.lesson(steps);
  assert.equal(lesson.frames.at(-1).index,steps.length-1);
  assert.equal(steps.filter(s=>s.final).length,1);
  context.steps = steps;
  for (const lang of ["en","vi"]) {
    context.lang = lang;
    for (const frame of lesson.frames) {
      const html = lesson.board(frame,null,lang);
      assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
      assert.ok(html.includes(`data-source-line="${steps[frame.index].codeLines[0]}"`));
    }
    for (let i=steps.length-1; i>=0; i--) {
      const step = steps[i];
      const [line] = step.codeLines;
      assert.deepEqual(step.codeLines,[line]);
      assert.equal(p.code[line-1].trim(),step.topoView?.source ?? step.floodBatchView.source.text);
      context.stepIndex = i;
      topoGraphs.debug(step);
      assert.ok(host.innerHTML.includes(`data-source-line="${line}"`));
      assert.doesNotMatch(host.innerHTML,/undefined|NaN|\[object Object\]/);
    }
  }
  assert.equal(JSON.stringify(steps),snapshot);
  return (move,index=0) => {
    if (move!=null) lesson.move(String(move));
    return lesson.board(lesson.frames.at(index),null,"en");
  };
}

test("210 accepts alternate course orders and blocks unmet prerequisites",()=>{
  const board = check(210,SUPPORTED[210].defaultInput,{},[0,1,2,3]);
  assert.match(board(3),/1, 2 → 3/);
  for (const x of [0,2,1]) board(x);
  assert.match(board(3),/✓/);
  assert.match(check(210,[[0,1],[1,0]],{n:2},[])(null,-1),/Cycle/);
  check(210,"[]",{n:1},[0]);
  assert.throws(()=>SUPPORTED[210].builder("1-2",{n:2}));
});

test("269 compares the first difference, deduplicates edges and rejects bad prefixes and cycles",()=>{
  const board = check(269,SUPPORTED[269].defaultInput,{},"wertf");
  assert.match(board(0),/t → f/);
  assert.match(board(1),/Try again/);
  check(269,"za,zb,ca,cb",{},"zacb");
  check(269,"abc,abc",{},"abc");
  check(269,"a",{},"a");
  assert.match(check(269,"abc,ab",{},"")(null,-1),/Invalid prefix/);
  assert.match(check(269,"z,x,z",{},"")(null,-1),/Cycle/);
});

test("310 measures height and keeps node positions across peeling rounds",()=>{
  const board = check(310,SUPPORTED[310].defaultInput,{},[1,3]);
  const positions = html=>html.match(/left:[^"]+px/g);
  assert.match(board(1),/h = 2/);
  assert.match(board(0),/h = 3/);
  assert.deepEqual(positions(board()),positions(board(null,-1)));
  check(310,"[]",{n:1},[0]);
  check(310,"0-1",{n:2},[0,1]);
  check(310,"0-1,1-2,2-3,3-4",{n:5},[2]);
});

test("444 only accepts complete unique reconstructions and shows both choices",()=>{
  const show = (sequences,answer)=>check(444,"1,2,3",{sequences},answer);
  assert.match(show("1,2; 1,2; 2,3",true)(0),/✓/);
  const ambiguous = show("1,2; 1,3",false);
  assert.match(ambiguous(1),/✓/);
  const orders = ambiguous(null,-1).replace(/<[^>]*>/g,"");
  assert.match(orders,/Order 1123Order 2132/);
  assert.match(show("1,2",false)(null,-1),/Missing values/);
  assert.match(show("1,3; 3,2",false)(null,-1),/Order mismatch/);
  assert.match(show("1,2; 2,3; 3,1",false)(null,-1),/Cycle/);
  check(444,"1",{sequences:"1"},true);
});

test("Practice allows all valid orders but rejects missing, repeated and misplaced items",()=>{
  const source = fs.readFileSync(require.resolve("../public/practice.js"),"utf8");
  const matches = vm.runInNewContext("("+source.slice(source.indexOf("function practiceMatches("),
    source.indexOf("function createPracticeSession("))+")");
  const courses = order => matches(210,[3,[[2,1]]],[0,1,2],order);
  assert.ok(courses([1,2,0]));
  assert.ok(!courses([0,2,1]) && !courses([1,1,2]));
  const alien = order => matches(269,[["za","zb","ca","cb"]],"zacb",order);
  assert.ok(alien("abzc"));
  assert.ok(!alien("abcz") && !alien("abc"));
  assert.ok(matches(310,[],[1,3],[3,1]));
  assert.ok(!matches(310,[],[1,3],[3,3]));
});
