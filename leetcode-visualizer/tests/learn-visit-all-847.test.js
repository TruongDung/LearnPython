"use strict";

const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const problem=require("../problems").SUPPORTED[847];
const replay=require("../public/visit-all-trace-847");
const env=vm.createContext({});
vm.runInContext(fs.readFileSync(require.resolve("../public/learn-visit-all-847.js"),"utf8"),env);

test("847 keeps every node fixed and follows a shortest walk in both approaches",()=>{
  for (const input of [problem.defaultInput,"","1|0","1|0,2|1,3|2","1,2|0,2|1,0","1,2,3,4|0|0|0|0"]) {
    for (const approach of [1,2]) {
      const data=problem.builder(input,{approach});
      const {answer}=data;
      const steps=data.visitAllReplay?replay.expand(data):data.steps;
      const {frames,board}=env.visitAllLesson(steps);
      const {adjacency,n}=steps[0].visitAll847View;
      const positions=html=>Array.from(html.matchAll(/data-node="\d+" style="[^"]+"/g),m=>m[0]);
      const first=positions(board(frames[0],null,"vi"));
      assert.equal(first.length,n);
      assert.equal(frames.length,answer+2);
      assert.equal(frames.at(-1).index,steps.length-1);
      const visited=new Set();
      let previous;
      for(const frame of frames.slice(1)) {
        assert.ok(steps[frame.index]);
        const html=board(frame,null,"en");
        assert.deepEqual(positions(html),first);
        const path=Array.from(html.split('class="va-path"')[1].matchAll(/<span data-study-state="\w+">(\d+)<\/span>/g),m=>Number(m[1]));
        assert.equal(path.length,frame.distance+1);
        const current=path.at(-1);
        if(previous!=null) assert.ok(adjacency[previous].includes(current));
        visited.add(current);
        previous=current;
        assert.doesNotMatch(html,/🍊|orange|fruit/i);
        assert.ok(html.includes(`Visited ${visited.size} / ${n}`));
      }
      assert.equal(visited.size,n);
    }
  }
});

test("847 blocks jumps and lets a learner revisit a node without counting it twice",()=>{
  const {steps}=problem.builder(problem.defaultInput);
  const {frames,board,move,reset}=env.visitAllLesson(steps);
  const play=()=>board(frames[0],null,"vi");
  const start=play();
  move("1");move("2");
  assert.match(play(),/Không có cạnh/);
  move("0");move("2");move("0");
  assert.match(play(),/Đã thăm 3 \/ 4.*Số bước · 3/);
  move("3");
  assert.match(play(),/Đã thăm đủ 4 nút sau 4 bước/);
  move("undo");
  assert.match(play(),/Đã thăm 3 \/ 4/);
  reset();
  assert.equal(play(),start);
});

test("847 follows the executable Python lines in both approaches",()=>{
  const cases=[];
  for(const input of [problem.defaultInput,"","1|0|","1,2|0,2|0,1","1,2,3,4|0|0|0|0"]) {
    for(const approach of [1,2]) {
      const data=problem.builder(input,{approach});
      cases.push({data,code:(approach===1?problem.code:problem.code2).join("\n")});
    }
  }
  const python=`
import json, sys
for source, graph in json.load(sys.stdin):
    scope = {}
    exec(source, scope)
    lines = []
    def record(frame, event, arg):
        if frame.f_code.co_name == "shortestPathLength" and event == "line":
            lines.append(frame.f_lineno)
        return record
    sys.settrace(record)
    answer = scope["Solution"]().shortestPathLength(graph)
    sys.settrace(None)
    print(json.dumps([answer, lines]))
`;
  const result=require("node:child_process").spawnSync(process.env.PYTHON||"python3",["-c",python],{
    input:JSON.stringify(cases.map(({data,code})=>[code,data.adj])),encoding:"utf8",
  });
  assert.equal(result.status,0,result.stderr);
  result.stdout.trim().split("\n").forEach((out,i)=>{
    const {data}=cases[i];
    const [answer,lines]=JSON.parse(out);
    assert.equal(data.answer,answer);
    const steps=data.visitAllReplay?replay.expand(data):data.steps;
    // CPython 3.12+ can trace an inlined comprehension once per item.
    const expected=lines.filter((l,j)=>!(data.steps[0].codeBlock===2 && (l===7 || l===19) && lines[j-1]===l));
    assert.deepEqual(steps.map(s=>s.codeLines[0]),expected);
    for(const [j,s] of steps.entries()) {
      assert.equal(s.visitAll847View.answer,j===steps.length-1?answer:null);
      for(const lang of ["vi","en"]) {
        assert.doesNotMatch(env.visitAllDebug(s.visitAll847View,lang),/undefined|NaN|🍊|orange/i);
      }
    }
  });
});

test("847 can step backwards through a 12-node graph without dropping lines",()=>{
  const star=Array.from({length:12},(_,i)=>i?"0":"1,2,3,4,5,6,7,8,9,10,11").join("|");
  for(const approach of [1,2]) {
    const data=problem.builder(star,{approach});
    assert.equal(data.answer,20);
    assert.equal(data.steps.length,2);
    const steps=replay.expand(data);
    assert.ok(steps.length>8000);
    const route=steps.at(-1).visitAll847View.route;
    assert.equal(route.length,21);
    assert.equal(new Set(route.map(s=>s.node)).size,12);
    for(const [i,{node,index}] of route.entries()) {
      if(i) assert.ok(data.adj[route[i-1].node].includes(node));
      assert.equal(steps[index].codeLines[0],steps.lineAt(index));
    }
    assert.deepEqual(steps.at(0),data.steps[0]);
  }
});

test("847 distinguishes a DP subset from intermediate nodes on its shortest path",()=>{
  const {steps}=problem.builder(problem.defaultInput,{approach:2});
  const {visitAll847View:view}=steps.find(s=>s.visitAll847View.line===32 && s.visitAll847View.segment.length>2);
  assert.deepEqual(view.segment,[1,0,2]);
  assert.equal(view.next,0b0110);
  const html=env.visitAllDebug(view,"vi");
  assert.match(html,/Nút trong tập 2 \/ 4/);
  assert.equal(html.match(/class="va-arrow"/g).length,2);
});
