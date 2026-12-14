'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {SUPPORTED} = require('../problems');
const {runTrace} = require('../problems/wasm-picture-trace');
const lesson = SUPPORTED[2088];
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-fertile-pyramids-2088.js'),'utf8'),ctx);

function enumerate(grid) {
  const found = [];
  for (const direction of [1,-1]) {
    grid.forEach((row,r) => row.forEach((value,c) => {
      if (!value) return;
      for (let depth=1;grid[r+direction*depth];depth++) {
        for (let j=c-depth;j<=c+depth;j++) if (!grid[r+direction*depth][j]) return;
        found.push([r,c,direction,depth+1]);
      }
    }));
  }
  return found.sort();
}

test('2088 matches every footprint on all 2×3 grids and larger overlapping pyramids',()=>{
  const grids = Array.from({length:64},(_,mask)=>Array.from({length:2},(_,r)=>
    Array.from({length:3},(_,c)=>mask>>(3*r+c)&1)));
  grids.push([[1]],[[1,1,1]],[[1],[1]],[[0,1,0],[1,1,1],[0,1,0]]);
  for (let i=0;i<24;i++) {
    grids.push(Array.from({length:3+i%3},(_,r)=>Array.from({length:5+i%4},(_,c)=>
      Number((i*17+r*3+c*c+5*r*c)%11>1))));
  }
  grids.push(Array.from({length:5},()=>Array(9).fill(1)));
  for (const grid of grids) {
    const expected = enumerate(grid);
    const result = lesson.builder(JSON.stringify(grid));
    const last = result.steps.at(-1).pyramidView;
    const actual = last.hits.flatMap(hit=>Array.from({length:hit.height-1},(_,i)=>
      [hit.row,hit.col,hit.direction,i+2]));
    assert.deepEqual(actual.sort(),expected);
    assert.equal(result.answer,expected.length);
    assert.equal(last.upright,expected.filter(h=>h[2]===1).length);
    assert.equal(last.inverted,expected.filter(h=>h[2]===-1).length);
  }
});

test('2088 highlights the executed Python line, resets local highlights and renders both directions',()=>{
  const grid=[[0,0,1,0,0],[0,1,1,1,0],[1,1,1,1,1]];
  const result=lesson.builder(JSON.stringify([grid]));
  const trace=runTrace({method:'countPyramids',code:lesson.code.join('\n'),args:[grid]});
  assert.equal(result.answer,6);
  assert.equal(lesson.liveEditorDisabled,false);
  assert.deepEqual(lesson.liveArgs(JSON.stringify(grid)),[grid]);
  assert.deepEqual(result.steps.map(s=>s.codeLines),trace.events.map(e=>[e.line]));
  const snapshot=JSON.stringify(result);
  for (const [index,step] of result.steps.entries()) {
    const {pyramidView:d,catalogLessonView:v}=step;
    for (const [name,value] of Object.entries(trace.events[index].locals)) assert.deepEqual(v.locals[name],value);
    assert.equal(d.upright+d.inverted,v.locals.total??0);
    if (d.base) assert.deepEqual(d.base,v.locals.dp[d.row+d.direction].slice(d.col-1,d.col+2));
    if (d.height!==null) assert.equal(d.height,1+Math.min(...d.base));
    if (d.col===null) assert.equal(d.height,null);
    if (d.event==='hit') assert.equal(d.hits.at(-1).index,index);
    for (const lang of ['vi','en']) {
      const html=ctx.pyramidHTML(step,lang);
      assert.doesNotMatch(html,/NaN|undefined|object Object|<script/);
      assert.match(html,/py-grid/);
      if (d.height===3) assert.match(html,/h=2.*h=3/);
      if (step.final) assert.match(html,/py-footprint/);
    }
  }
  assert.equal(JSON.stringify(result),snapshot);
});

test('2088 rejects malformed or oversized examples in both entry points',()=>{
  for (const invalid of ['x','[]','[[]]','[[1,2]]','[[1],[1,0]]','[[true]]',JSON.stringify([Array(12).fill(1)])]) {
    assert.throws(()=>lesson.builder(invalid),RangeError);
    assert.throws(()=>lesson.liveArgs(invalid),RangeError);
  }
});
