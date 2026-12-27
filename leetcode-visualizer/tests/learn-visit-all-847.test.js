"use strict";

const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const problem=require("../problems").SUPPORTED[847];
const env=vm.createContext({});
vm.runInContext(fs.readFileSync(require.resolve("../public/learn-visit-all-847.js"),"utf8"),env);

test("847 keeps every node fixed and follows a shortest walk in both approaches",()=>{
  for (const input of [problem.defaultInput,"","1|0","1|0,2|1,3|2","1,2|0,2|1,0","1,2,3,4|0|0|0|0"]) {
    for (const approach of [1,2]) {
      const {steps,answer}=problem.builder(input,{approach});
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
        assert.ok(html.includes(`🍊 ${visited.size} / ${n}`));
      }
      assert.equal(visited.size,n);
    }
  }
});

test("847 blocks jumps and lets a learner revisit a node without collecting its orange twice",()=>{
  const {steps}=problem.builder(problem.defaultInput);
  const {frames,board,move,reset}=env.visitAllLesson(steps);
  const play=()=>board(frames[0],null,"vi");
  const start=play();
  move("1");move("2");
  assert.match(play(),/Không có cạnh/);
  move("0");move("2");move("0");
  assert.match(play(),/🍊 3 \/ 4.*Số bước · 3/);
  move("3");
  assert.match(play(),/Đã nhặt hết trong 4 bước/);
  move("undo");
  assert.match(play(),/🍊 3 \/ 4/);
  reset();
  assert.equal(play(),start);
});
