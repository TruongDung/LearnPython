'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {runTrace}=require('../problems/wasm-picture-trace');
const lesson=require('../problems').SUPPORTED[1878];
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-rhombus-1878.js'),'utf8'),ctx);

// Enumerate rings by Manhattan distance from a center, independently of
// the Python walk starting at the top vertex.
function rings(grid) {
  const sums=new Set();
  grid.forEach((row,i)=>row.forEach((value,j)=>{
    const limit=Math.min(i,j,grid.length-i-1,row.length-j-1);
    for(let size=0;size<=limit;size++){
      let sum=0;
      grid.forEach((cells,r)=>cells.forEach((n,c)=>{
        if(Math.abs(r-i)+Math.abs(c-j)===size)sum+=n;
      }));
      sums.add(sum);
    }
  }));
  return [...sums].sort((a,b)=>b-a).slice(0,3);
}
test('1878 only counts border cells once and keeps the three largest distinct sums',()=>{
  const examples=[[[7]],[[7,7,7]],[[2,2,2,2],[2,2,2,2],[2,2,2,2]],[[1,2,3],[4,100000,6],[7,8,9]]];
  for(let i=0;i<18;i++){
    examples.push(Array.from({length:1+i%7},(_,r)=>Array.from({length:1+(i*5)%7},(_,c)=>
      1+(27*r*c+17*i+c+2*r)%53)));
  }
  examples.push(Array.from({length:7},()=>Array(7).fill(100000)));
  for(const grid of examples){
    const result=lesson.builder(JSON.stringify(grid));
    assert.deepEqual(result.answer,rings(grid));
    const seen=new Set(grid.flat());
    for(const step of result.steps){
      const d=step.rhombusView;
      if(d.event!=='save')continue;
      const {top,col,size}=d.shape;
      assert.equal(new Set(d.path.map(String)).size,4*size);
      assert.equal(d.path.length,4*size);
      assert.deepEqual(d.cursor,[top,col]);
      let sum=0;
      for(const [r,c] of d.path){
        assert.equal(Math.abs(r-top-size)+Math.abs(c-col),size);
        sum+=grid[r][c];
      }
      assert.equal(step.catalogLessonView.locals.total,sum);
      assert.equal(d.duplicate,seen.has(sum));
      seen.add(sum);
      assert.deepEqual(d.ranks.map(hit=>hit.value),[...seen].sort((a,b)=>b-a).slice(0,3));
    }
  }
});

test('1878 uses real Python events and rank buttons point to earlier insertion steps',()=>{
  const grid=[[3,4,5,1,3],[3,3,4,2,3],[20,30,200,40,10],[1,5,5,4,1],[4,3,2,2,5]];
  const result=lesson.builder(JSON.stringify([grid]));
  assert.deepEqual(result.answer,[228,216,211]);
  assert.deepEqual(lesson.liveArgs(JSON.stringify(grid)),[grid]);
  const trace=runTrace({code:lesson.code.join('\n'),method:'getBiggestThree',args:[grid]});
  assert.deepEqual(result.steps.map(s=>s.codeLines),trace.events.map(e=>[e.line]));
  const before=JSON.stringify(result);
  for(const [index,step] of result.steps.entries()){
    const d=step.rhombusView;
    for(const [key,value] of Object.entries(trace.events[index].locals))assert.deepEqual(step.catalogLessonView.locals[key],value);
    for(const rank of d.ranks){
      assert.ok(rank.index<=index);
      const hit=result.steps[rank.index];
      assert.equal(rank.value,rank.size?hit.catalogLessonView.locals.total:grid[rank.top][rank.col]);
      assert.ok(['singles','save'].includes(hit.rhombusView.event));
    }
    for(const lang of ['vi','en']){
      const html=ctx.rhombusHTML(step,lang);
      assert.match(html,/rh-grid/);
      assert.doesNotMatch(html,/NaN|undefined|object Object|<script/);
    }
  }
  assert.equal(JSON.stringify(result),before);
});

test('1878 rejects invalid dimensions, unsafe markup and out-of-range values',()=>{
  for(const input of ['x','[]','[[]]','[[1],[1,2]]','[[0]]','[[1.2]]','[[100001]]','[["<img>"]]','[[1,2,3,4,5,6,7,8]]']){
    assert.throws(()=>lesson.builder(input),RangeError);
    assert.throws(()=>lesson.liveArgs(input),RangeError);
  }
});
