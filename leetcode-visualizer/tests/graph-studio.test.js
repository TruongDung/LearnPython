"use strict";

const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const {SUPPORTED} = require("../problems");

const host = {addEventListener(){},querySelector(){return null;}};
let fields = {};
const context = vm.createContext({window:{},document:{getElementById:id=>fields[id] || host}});
for (const name of ["tree-diameter-1245","graph-studio","design-excel-631"]) {
  vm.runInContext(fs.readFileSync(require.resolve("../public/renderer-"+name+".js"),"utf8"),context);
}

function check(id,input,params,answer) {
  fields={arrInput:{value:Array.isArray(input) && Array.isArray(input[0]) ? JSON.stringify(input) : String(input)}};
  for (const [key,value] of Object.entries(params)) fields["param-"+key]={value:String(value)};
  const problem=SUPPORTED[id], result=problem.builder(input,params);
  if (answer!==undefined) assert.deepEqual(result.answer,answer);
  assert.equal(problem.debugMode,"line-by-line");
  const {steps} = result;
  assert.ok(steps.every(s=>s.codeLines.length===1 && problem.code[s.codeLines[0]-1]?.trim()),id);
  const source=JSON.stringify(steps);
  const ui=id===631?context.window.excel631:context.window.graphStudio;
  const lesson=ui.lesson(steps);
  assert.equal(lesson.frames[0].index,0);
  assert.equal(lesson.frames.at(-1).index,steps.length-1);
  for (const language of ["vi","en"]) {
    let previous=-1;
    for (const frame of lesson.frames) {
      assert.ok(frame.index>previous);
      previous=frame.index;
      const html=lesson.board(frame,null,language);
      assert.ok(html.includes(`data-source-line="${steps[frame.index].codeLines[0]}"`));
      assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
    }
    if (id===631 || id===133) {
      Object.assign(context,{steps,lang:language});
      for (let index=steps.length-1;index>=0;index--) {
        context.stepIndex=index;
        ui.debug();
        assert.doesNotMatch(host.innerHTML,/undefined|NaN|\[object Object\]/);
      }
    }
  }
  assert.equal(JSON.stringify(steps),source);
  return {lesson,steps,board:(i=0)=>lesson.board(lesson.frames.at(i),null,"en")};
}

test("Learn milestones stay attached to Python lines for all ten lessons",()=>{
  for (const id of [133,207,631,913,1059,1136,1203,1245,1462,1591]) {
    const p=SUPPORTED[id];
    const params=Object.fromEntries((p.extraParams||[]).map(item=>[item.key,item.default]));
    const {lesson,board}=check(id,p.defaultInput,params);
    const initial=board();
    assert.match(initial,/data-picture-move/);
    assert.match(initial,/<option value="0" data-preview="[^"]+" selected>/);
    lesson.move(id===631?"A1":"0");
    assert.notEqual(board(),initial);
    lesson.reset();
    assert.equal(board(),initial);
  }
});

test("207 and 1136 distinguish parallel courses, an empty queue and cycles",()=>{
  const cycle=check(207,"1-0,0-1,3-2",{numCourses:4},false);
  assert.match(cycle.board(-1),/<option value="1" data-preview="1-0,0-1,3-2" selected>/);
  assert.deepEqual(cycle.steps.at(-1).courseSchedule207View.blocked,[0,1]);
  assert.match(cycle.board(-1),/Blocked courses/);
  const run=check(207,"1-0,2-0,3-1,3-2",{numCourses:4},true);
  const changes=run.steps.filter(x=>x.codeLines[0]===25);
  assert.deepEqual(changes.map(x=>x.courseSchedule207View.indegree[x.courseSchedule207View.activeEdge.to]),[0,0,1,0]);
  assert.match(check(207,"[]",{numCourses:2},true).board(),/<option disabled hidden selected>Custom/);
  const parallel=check(1136,"1-3,2-3",{n:3},2);
  assert.doesNotMatch(parallel.board(1),/data-study-state="invalid"/);
  assert.match(parallel.board(-1),/1 \+ 2/);
  check(1136,"1-2,2-1",{n:2},-1);
});

test("631 preserves overlapping ranges, recomputes nested formulas and removes overwritten links",()=>{
  const p=SUPPORTED[631];
  assert.equal(p.premium,true);
  const input="Set(A1,2); Sum(C3,A1,A1:B2); Sum(D3,C3,A1); Set(A1,3); Get(D3); Set(C3,-1); Get(D3)";
  const run=check(631,input,{},[
    {type:"sum",cell:"C3",value:4},{type:"sum",cell:"D3",value:6},
    {type:"get",cell:"D3",value:9},{type:"get",cell:"D3",value:2},
  ]);
  assert.deepEqual(p.prepareLiveDesign(input).operations[1].args,[3,"C",["A1","A1:B2"]]);
  run.lesson.move("D1");
  assert.match(run.board(),/D1 ✕/);
  for (const key of ["A1","B1","A2","B2"]) run.lesson.move(key);
  assert.match(run.board(),/C3 = 4 ✓/);
  assert.throws(()=>p.builder("Sum(A1,B1); Sum(B1,A1)"),/Circular/);
  check(631,"Get(A1)",{},[{type:"get",cell:"A1",value:0}]);
});

test("DFS witnesses preserve reusable nodes, back edges and unreachable terminals",()=>{
  const graph=check(133,"1,2;2,3;1,3",{n:3},[[2,3],[1,3],[1,2]]);
  assert.equal(graph.steps.filter(s=>s.clone133View.event==="create").length,3);
  assert.ok(graph.steps.some(s=>s.clone133View.event==="reuse"));
  check(133,"[]",{n:1},[[]]);
  const cycle=check(1059,"0>1,1>2,2>1,2>3",{},false);
  assert.deepEqual(cycle.steps.at(-1).allPathsDestination1059View.failureWitness,[0,1,2,1]);
  assert.match(cycle.board(-1),/Cycle/);
  assert.match(check(1059,"0>1,0>2,1>3",{},false).board(-1),/Wrong terminal/);
  check(1059,"[]",{n:1,source:0,destination:0},true);
});

test("Learn results handle forced wins, cycles, missing prerequisites and small trees",()=>{
  check(913,[[1,3],[0],[3],[0,2]],{},1);
  check(913,[[2],[2],[0,1]],{},2);
  check(1203,"|0|1",{n:3,m:2,group:"0,1,0"},[]);
  check(1245,[],{},0);
  check(1462,[2],{prerequisites:"[]",queries:"[[0,1]]"},[false]);
  check(1591,"1,2;2,1",{},false);
  check(1591,"1,1,1;1,2,2;1,2,3",{},true);
});
