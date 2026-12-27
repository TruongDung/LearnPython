"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const {spawnSync} = require("node:child_process");
const {SUPPORTED} = require("../problems");

const app = vm.createContext({document:{getElementById:()=>({addEventListener(){}})}});
app.window = app;
for (const file of ["renderer-trading-subsequence","renderer-vending-machine-change-9012","learn-oranges-994"]) {
  vm.runInContext(fs.readFileSync(require.resolve("../public/"+file+".js"),"utf8"),app);
}

test("994 keeps one Learn grid for prediction, completed minutes and result in either direction",()=>{
  for (const [input,counts,answer] of [
    ["2,1,1|1,1,0|0,1,1",[6,4,2,1,0],4],
    ["2,1,1,1,2",[3,1,0],2],
    ["2,1,0|0,0,1",[2,1,1],-1],
    ["0,1",[1,1],-1],["0,2",[0,0],0],
  ]) {
    for(const method of ["builder","builder2","builder3","builder4","builder5"]) {
      const {steps}=SUPPORTED[994][method](input);
      const {frames,board}=app.orangesLesson(steps);
      assert.equal(frames.length,counts.length);
      assert.equal(frames.at(-1).index,steps.length-1);
      const all=steps[0].rottingOrangesView.grid.flat().length;
      for (const lang of ["en","vi"]) {
        const pictures=Array.from(frames,frame=>board(frame,undefined,lang));
        for(let i=frames.length-1;i>=0;i--) {
          const html=board(frames[i],undefined,lang);
          assert.equal(html,pictures[i]);
          assert.equal(html.match(/class="og-tile"/g).length,all);
          assert.equal((html.match(/class="og-tile" data-value="1"/g)||[]).length,counts[i]);
        }
        assert.match(board(frames[0],answer,lang),/Correct!|Đúng rồi!/);
      }
    }
  }
});

const cases = [
  [4069,[[1,5,3],1,[2,0,1]],4],
  [4069,[[1,6,2,1,8],1,[0,1,2,3,4]],10],
  [4069,[[4,3,2],0,[0,0,0]],0],
  [4069,[[5],0,[0]],0],
  [4110,[[1,2,3,4,5],3],4],
  [4110,[[5,10,15],5],3],
  [4110,[[1,3,5,7,9],4],5],
  [4110,[[1,1,1],3],1],
  [9012,[[1,3,4],4,10],[3,3]],
  [9012,[[4,6],5,10],null],
  [9012,[[1,2],7,7],[]],
];
const run=(id,args)=> id===9012
  ? SUPPORTED[id].builder(args[0].join(),{price:args[1],paid:args[2]})
  : SUPPORTED[id].builder(JSON.stringify(args));

test("4069, 4110 and 9012 highlight exactly the lines executed by CPython",()=>{
  const python=`
import json, sys
for code, method, args in json.load(sys.stdin):
    scope = {}
    exec(compile(code, 'lesson.py', 'exec'), scope)
    lines = []
    def trace(frame, event, arg):
        if frame.f_code.co_filename == 'lesson.py' and event == 'line':
            lines.append(frame.f_lineno)
        return trace
    sys.settrace(trace)
    if method:
        result = getattr(scope['Solution'](), method)(*args)
    else:
        result = scope['VendingMachine'](args[0]).purchase(*args[1:])
    sys.settrace(None)
    print(json.dumps([result,lines]))
`;
  const input=cases.map(([id,args])=>[SUPPORTED[id].code.join("\n"),SUPPORTED[id].__catalog?.method,args]);
  const proc=spawnSync(process.env.PYTHON||"python3",["-c",python],{input:JSON.stringify(input),encoding:"utf8"});
  assert.equal(proc.status,0,proc.stderr);
  const rows=proc.stdout.trim().split("\n");
  cases.forEach(([id,args,expected],i)=>{
    const {steps,answer}=run(id,args);
    assert.deepEqual(answer,expected);
    assert.deepEqual([answer,steps.flatMap(s=>s.codeLines)],JSON.parse(rows[i]),String(id));
    assert.ok(steps.every(s=>s.codeLines.length===1));
    assert.equal(steps.filter(s=>s.final).length,1);
    assert.ok(steps.at(-1).final);
  });
});

test("bilingual DP lessons render each source line and keep Learn on real snapshots",()=>{
  for (const [id,args] of cases) {
    const {steps}=run(id,args);
    const saved=JSON.stringify(steps);
    const view=(id===9012?app.vending9012:app.tradingSubsequence).lesson(steps);
    assert.equal(view.frames[0].index,0);
    assert.equal(view.frames.at(-1).index,steps.length-1);
    assert.ok(view.frames.every((f,i)=>!i||f.index>view.frames[i-1].index));
    for (const lang of ["vi","en"]) {
      for (const s of steps) {
        const html=id===9012?app.vending9012.render(s,lang):app.tradingSubsequence.debug(s.catalogLessonView,lang);
        assert.doesNotMatch(html,/NaN|undefined|\[object Object\]/);
      }
      for (const frame of view.frames) assert.doesNotMatch(view.board(frame,null,lang),/NaN|undefined/);
      const start=()=>view.board(view.frames[0],null,lang);
      const before=start();
      view.move(id===9012?args[0][0]:0);
      view.reset();
      assert.equal(start(),before);
    }
    assert.equal(JSON.stringify(steps),saved);
  }
});

test("4069 subtracts the holding fee and resumes trading after the cooldown",()=>{
  const {steps}=run(4069,[[1,6,2,1,8],1,[0,1,2,3,4]]);
  const {frames,move,board}=app.tradingSubsequence.lesson(steps);
  move("0");move("1");
  const guess=board(frames[0],null,"en");
  assert.match(guess,/6 − 1 − 1 = \+4/);
  assert.match(guess,/Buy again ≥ D3/);
  assert.match(guess,/Rest<\/small>/);
  const result=board(frames.at(-1),null,"en");
  assert.match(result,/0 → 1 · \+4/);
  assert.match(result,/3 → 4 · \+6/);
  assert.match(result,/Max profit 10/);
});

test("4110 rejects a bad pair and reconstructs an optimal chain across skipped indices",()=>{
  const {frames,move,board}=app.tradingSubsequence.lesson(run(4110,[[1,2,3,4,5],3]).steps);
  move(0);move(1);move(2);
  assert.match(board(frames[0],null,"en"),/\(2 \+ 3\) % 3 ≠ 0/);
  move(3);move(4);
  assert.match(board(frames[0],null,"en"),/Taken 4/);
  const result=board(frames.at(-1),null,"en").split('class="ds-path"')[1];
  assert.deepEqual(Array.from(result.matchAll(/data-study-state="best">(\d+)/g),m=>Number(m[1])),[1,2,4,5]);
});

test("9012 lets the learner overpay, undo and compare with the minimum",()=>{
  const {frames,move,board}=app.vending9012.lesson(run(9012,[[1,3,4],4,10]).steps);
  move(4);move(3);
  assert.match(board(frames[0],null,"en"),/1 over/);
  move("undo");move(1);move(1);
  assert.match(board(frames[0],null,"en"),/3 coins · 6 \/ 6/);
  assert.match(board(frames.at(-1),null,"en"),/2 coins · 6 \/ 6/);
});

test("trading and remainder diagrams reject malformed numeric input",()=>{
  for (const args of [[[1,2],1,[0]],[[5],-1,[0]],[["a"],1,[0]]]) assert.throws(()=>run(4069,args));
  for (const args of [[[],2],[[1],0],[["a"],1]]) assert.throws(()=>run(4110,args));
});
