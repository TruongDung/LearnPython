"use strict";

const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const {spawnSync} = require("node:child_process");
const problem = require("../problems").SUPPORTED[4041];

const app = vm.createContext({document:{getElementById:()=>({addEventListener(){}})}});
app.window = app;
vm.runInContext(fs.readFileSync(require.resolve("../public/renderer-subset-sum-4041.js"),"utf8"),app);
const {lesson,debug} = app.subsetSum4041;

const examples = [
  [[10,2],13,3], [[6,3],8,2], [[2,2],7,-1], [[7],6,2], [[1,3,3],6,0],
  [[9,5,7],0,0], [[10],3,-1], [[20],16,6], [[16,7,3],5,3],
];

test("4041 follows the real Python loop and preserves raw watch values",()=>{
  const python=`
import sys,json
scope={}
exec(json.load(sys.stdin),scope)
lines=[]
def record(frame,event,arg):
    if frame.f_code.co_name=="minOperations" and event=="line":
        lines.append(frame.f_lineno)
    return record
sys.settrace(record)
scope['Solution']().minOperations([10,2],13)
sys.settrace(None)
print(json.dumps(lines))
`;
  const run=spawnSync(process.env.PYTHON||"python3",["-c",python],{
    input:JSON.stringify(problem.code.join("\n")),encoding:"utf8",
  });
  assert.equal(run.status,0,run.stderr);
  const {steps}=problem.builder(problem.defaultInput);
  assert.deepEqual(steps.map(s=>s.codeLines[0]),JSON.parse(run.stdout));
  assert.equal(steps[1].vars.find(x=>x.name==="f").value[1],"∞");
  assert.equal(steps[1].vars.find(x=>x.name==="f").rawValue[1],1e9);
  const before=JSON.stringify(steps);
  for(const step of steps) {
    const v=step.catalogLessonView;
    assert.equal(v.source,problem.code[v.line-1]);
    assert.equal(v.trace.truncated,false);
    if (!v.final) assert.ok(!v.plan && v.result===null);
    for(const lang of ["vi","en"]) {
      const html=debug(v,lang);
      assert.ok(html.includes(`data-code-line="${v.line}"`));
      assert.doesNotMatch(html,/undefined|NaN|Infinity|1000000000/);
    }
  }
  assert.equal(JSON.stringify(steps),before);
});

test("4041 reconstructs a minimum-cost subset without reusing an input",()=>{
  for(const [nums,target,answer] of examples) {
    const result=problem.builder(JSON.stringify([nums,target]));
    assert.equal(result.answer,answer,JSON.stringify([nums,target]));
    const {steps}=result;
    const {plan}=steps.at(-1).catalogLessonView;
    let total=0,cost=0,item=-1;
    for(const p of plan) {
      assert.ok(p.item>item);
      item=p.item;
      assert.equal(Math.floor(nums[item]/2**p.halves)*2**p.doubles,p.value);
      total+=p.value;
      cost+=p.halves+p.doubles;
      const v=steps[p.index].catalogLessonView;
      assert.equal(v.locals.w,total);
      assert.equal(v.locals.f[total],cost);
    }
    if(answer<0) assert.deepEqual(plan,[]);
    else assert.deepEqual([total,cost],[target,answer]);
    const {frames,board}=lesson(steps);
    assert.equal(frames[0].index,0);
    assert.equal(frames.at(-1).index,steps.length-1);
    assert.equal(frames.filter(f=>f.done>0).length,cost);
    for(const [i,f] of frames.entries()) {
      if(i) assert.ok(f.index>frames[i-1].index);
      for(const lang of ["vi","en"]) assert.doesNotMatch(board(f,null,lang),/undefined|NaN|Infinity/);
    }
    if(answer<0) assert.match(board(frames.at(-1),null,"vi"),/Không thể/);
  }
});

test("4041 trial controls support floor division, skipping, undo and reset",()=>{
  const {frames,board,move,reset}=lesson(problem.builder("[[6,3],8]").steps);
  const play=()=>board(frames[0],null,"vi");
  const first=play();
  move("half-1");move("double-1");
  assert.match(play(),/Đủ 8 · 2 phép/);
  move("take-1");
  assert.doesNotMatch(play(),/Đủ 8/);
  move("undo");
  assert.match(play(),/Đủ 8 · 2 phép/);
  reset();
  assert.equal(play(),first);
});

test("4041 rejects nonpositive items before entering the doubling loop",()=>{
  for(const input of ["[[0],2]","[[-2],3]","[[2],-1]","[[],0]","[[1],1000000000]"]) {
    assert.throws(()=>problem.builder(input));
  }
});
