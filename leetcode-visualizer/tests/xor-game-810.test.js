"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {spawnSync} = require("node:child_process");
const fs = require("node:fs");
const vm = require("node:vm");
const lesson = require("../problems").SUPPORTED[810];

function renderer() {
  const env = vm.createContext({document:{getElementById:()=>({addEventListener(){}})}});
  env.window = env;
  vm.runInContext(fs.readFileSync(require.resolve("../public/renderer-bit-games.js"),"utf8"), env);
  return env.xorGame810;
}

test("810 traces every executed Python line and keeps the old XOR until line 5", () => {
  const cases = [[1,1,2], [1,2,3], [7], [0], [0,4,4,7], [65535,1], Array.from({length:50},(_,i)=>i)];
  const python = `
import json, sys
code, cases = json.load(sys.stdin)
exec(code)
def record(frame, event, arg):
    if frame.f_code.co_name == "xorGame" and event == "line":
        lines.append(frame.f_lineno)
    return record
for nums in cases:
    lines = []
    sys.settrace(record)
    result = Solution().xorGame(nums)
    sys.settrace(None)
    print(json.dumps([result, lines]))
`;
  const proc = spawnSync(process.env.PYTHON || "python3", ["-c",python], {
    input:JSON.stringify([lesson.code.join("\n"), cases]), encoding:"utf8",
  });
  assert.equal(proc.status,0,proc.stderr);
  const expected = proc.stdout.trim().split("\n").map(line=>JSON.parse(line));
  cases.forEach((nums,i) => {
    const {answer,steps} = lesson.builder(nums);
    assert.deepEqual([answer,steps.flatMap(s=>s.codeLines)],expected[i]);
    assert.ok(steps.every(s=>s.codeLines.length===1));
    assert.ok(steps.slice(0,-1).every(s=>s.chalkboardXor810View.answer===null));
    let xor=0;
    nums.forEach((num,j)=>{
      const visit=steps[2*j+1], update=steps[2*j+2];
      assert.deepEqual(visit.vars.map(v=>v.value),[xor,num]);
      assert.equal(update.chalkboardXor810View.before,xor);
      xor ^= num;
      assert.deepEqual(update.vars.map(v=>v.value),[xor,num]);
      assert.equal(update.chalkboardXor810View.total,xor);
    });
  });
});

test("810 optimal result agrees with playing every possible move on small boards", () => {
  const memo = new Map();
  function wins(nums) {
    if (nums.reduce((x,n)=>x^n,0)===0) return true;
    const key=nums.join();
    if (!memo.has(key)) memo.set(key,nums.some((_,i)=>!wins(nums.filter((_,j)=>j!==i))));
    return memo.get(key);
  }
  for (let n=1;n<=5;n++) {
    for (let bits=0;bits<4**n;bits++) {
      const nums=Array.from({length:n},(_,i)=>(bits>>(2*i))&3);
      assert.equal(lesson.builder(nums).answer,wins(nums),String(nums));
    }
  }
});

test("810 Learn handles duplicate tiles, undo, reset and optimal play independently of Debug", () => {
  const {steps}=lesson.builder([1,1,2]);
  const view=renderer().lesson(steps);
  const board=()=>view.board(view.frames[0],null,"vi");
  const start=board();
  view.move("2");
  assert.match(board(),/Bob thắng/);
  view.move("undo");
  assert.equal(board(),start);
  view.move("0");
  assert.match(board(),/2 ⊕ 1 = <b>3/);
  view.move("0");
  assert.equal(board().match(/<s>1<\/s>/g).length,2); // tile plus equation
  view.move("reply");
  assert.match(board(),/3 ⊕ 1 = <b>2/);
  view.move("reply");
  assert.match(board(),/Bob thắng/);
  view.reset();
  assert.equal(board(),start);
  assert.deepEqual(steps[0].arr,[1,1,2]);
  assert.match(view.board(view.frames.at(-1),null,"en"),/False/);
});

test("810 shows instant victory and short circuits parity, even and forced losses", () => {
  const ui=renderer();
  for (const nums of [[1,2,3],[7],[1,2],[3,3,3]]) {
    const {steps,answer}=lesson.builder(nums);
    const view=ui.lesson(steps);
    const final=view.board(view.frames.at(-1),null,"en");
    if (nums[0]===1 && nums.length===3) assert.match(final,/Skip parity/);
    for(let i=0;i<nums.length;i++) view.move("reply");
    const result=view.board(view.frames[0],null,"en");
    assert.match(result,answer?/Alice wins/:/Bob wins/);
    assert.match(final,answer?/True/:/False/);
  }
});

test("810 keeps all 1000 iterations in Debug, compact Learn and valid input limits", () => {
  const {steps}=lesson.builder(Array(1000).fill(65535));
  assert.equal(steps.length,2003);
  assert.equal(steps.reduce((n,s)=>n+s.arr.length,0),1000);
  assert.equal(steps[2000].chalkboardXor810View.width,16);
  const view=renderer().lesson(steps);
  assert.equal(view.frames.length,7);
  assert.equal(view.frames.at(-2).index,2000);
  for (const input of [[],[-1],[65536],[1.5],"1,,2",Array(1001).fill(1)]) {
    assert.throws(()=>lesson.builder(input));
  }
});
