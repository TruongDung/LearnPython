"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {spawnSync}=require("node:child_process");
const fs=require("node:fs");
const vm=require("node:vm");
const lesson=require("../problems").SUPPORTED[2056];
const chess=require("../public/chess-trace-2056");
const cases=[
  [["rook"],[[1,1]]], [["bishop"],[[4,3]]], [["queen"],[[1,1]]],
  [["rook","rook"],[[4,3],[4,5]]], [["rook","rook"],[[4,3],[4,4]]],
  [["rook","bishop","queen"],[[3,3],[6,6],[5,4]]],
  [["queen","rook","rook","bishop"],[[4,4],[1,3],[6,7],[5,5]]],
];
function renderer() {
  const env=vm.createContext({document:{getElementById:()=>({addEventListener(){}})}});
  env.window=env;
  for(const file of ["chess-trace-2056","renderer-chess-2056"]) {
    vm.runInContext(fs.readFileSync(require.resolve("../public/"+file+".js"),"utf8"),env);
  }
  return env.chess2056;
}

test("2056 matches CPython's executed lines and counts for one to four pieces",()=>{
  const python=`
import sys,json
src,cases=json.load(sys.stdin)
exec(src)
for args in cases:
    lines=[]
    def trace(frame,event,arg):
        if event == 'line' and frame.f_code.co_filename == '<string>':
            lines.append(frame.f_lineno)
        return trace
    sys.settrace(trace)
    result=Solution().countCombinations(*args)
    sys.settrace(None)
    print(json.dumps([result,lines]))
`;
  const output=spawnSync(process.env.PYTHON||"python3",["-c",python],{
    input:JSON.stringify([lesson.code.join("\n"),cases]), encoding:"utf8",maxBuffer:8*1024*1024,
  });
  assert.equal(output.status,0,output.stderr);
  const answers=output.stdout.trim().split("\n").map(line=>JSON.parse(line));
  assert.deepEqual(answers.slice(0,5).map(([count])=>count),[15,12,22,189,204]);
  for(const [idx,[count,lines]] of answers.entries()) {
    const run=chess.search(cases[idx]);
    assert.equal(run.answer,count);
    assert.equal(run.total,lines.length);
    for(let j=0;j<run.total;j++)assert.equal(run.frame(j).line,lines[j],`case ${idx}, step ${j}`);
  }
});

test("2056 distinguishes landing on a stopped piece, a simultaneous collision and swapping",()=>{
  const r=chess.search(cases[3]);
  const first=r.frame(r.jumps.hit[0]);
  assert.equal(first.selected[0],0);
  assert.equal(first.hit.t,2);
  assert.deepEqual(chess.coords(first.hit.cell),[4,3]);
  const swap=chess.search(cases[4]);
  const f=swap.frame(swap.landmarks.swap);
  assert.equal(f.line,33);
  assert.equal(f.hit,null);
  assert.equal(swap.paths[0][f.selected[0]][1],swap.paths[1][0][0]);
  assert.equal(swap.paths[1][f.selected[1]][1],swap.paths[0][0][0]);
  const render=renderer();
  const {steps}=lesson.builder(JSON.stringify(cases[3]));
  const learn=render.lesson(steps);
  const frame=learn.frames.find(x=>x.kind==="hit");
  const html=learn.board(frame,undefined,"en");
  assert.match(html,/Collision at \(4, 4\) at t = 1s/);
  assert.match(html,/data-study-state="invalid"/);
  assert.doesNotMatch(learn.board(learn.frames[0],undefined,"en"),/189 valid/);
  assert.match(learn.board(learn.frames.at(-1),undefined,"vi"),/189 cách hợp lệ/);
});

test("2056 compact replay supports random access and restores the previous frame",()=>{
  const render=renderer();
  const data=lesson.builder(JSON.stringify(cases.at(-1)));
  const frames=render.expand(data);
  assert.equal(frames.length,data.chessReplay);
  const view=i=>render.debug(frames,frames[i].catalogLessonView,"en");
  const before=view(27);
  assert.equal(frames.at(-1).catalogLessonView.result,58456);
  assert.match(view(frames.length-1),/58456 valid combinations/);
  assert.equal(view(27),before);
  assert.match(view(27),/data-code-line="18"/);
});

test("2056 rejects overlapping starts, out-of-range squares and unsupported piece sets",()=>{
  for (const input of [[[],[]],[["rook"],[[1,9]]],[["king"],[[1,1]]],[["bishop"],[[1.5,3]]],
    [["queen","queen"],[[1,1],[2,2]]],[["rook","rook"],[[4,4],[4,4]]],[["rook"],[]]]) {
    assert.throws(()=>lesson.builder(JSON.stringify(input)));
  }
});
