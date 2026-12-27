"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const {SUPPORTED} = require("../problems");
const ctx = {debugVariableName: variable => variable.name};
const tools = fs.readFileSync(require.resolve("../public/study-tools.js"), "utf8");
vm.runInNewContext(tools.split("window.studyTools =")[0],ctx);

function values(id,input,params={}) {
  const rows = ctx.studyComparison(id,input,params,(_,en)=>en);
  return rows && Array.from(rows,row=>row.value);
}

test("Counting stops at the first match and handles worst-case and duplicate pairs",()=>{
  assert.deepEqual(values(1,"2,7,11,15",{target:9}),[1,2]);
  assert.deepEqual(values(1,[3,3],{target:6}),[1,2]);
  assert.deepEqual(values(1,[1,2,3,4],{target:7}),[6,4]);
  assert.deepEqual(values(1,[1,2,3,4],{target:10}),[6,4]);
  assert.deepEqual(values(217,[8,8,8]),[1,2]);
  assert.deepEqual(values(167,[1,3,7,8],{target:9}),[3,1]);
});

test("Reference counts use the operations named by each strategy",()=>{
  assert.deepEqual(values(3,"aaaa"),[7,4]);
  assert.deepEqual(values(5,"aaaa"),[7,6]);
  assert.deepEqual(values(11,[1,2,3,4]),[6,3]);
  assert.deepEqual(values(121,[4,3,2,1]),[6,4]);
  assert.deepEqual(values(300,[1,2,3,4]),[6,4]);
  assert.equal(values(300,[1,2,3],{approach:4}),null);
  assert.deepEqual(values(704,[-1,0,3,5,9,12],{target:9}),[5,2]);
  assert.deepEqual(values(1570,"0,3,1|8,0,5"),[3,1]);
  assert.deepEqual(values(1524,[1,2,3]),[6,3]);
  assert.deepEqual(values(2873,[1,2,3,4,5]),[10,5]);
  assert.deepEqual(values(3171,[1,1,1]),[6,3]);
  assert.deepEqual(values(3181,[1,1,2]),[3,2]);
  const graph = {n:3, edges:[[0,1,1],[1,2,2]], queries:[[0,2],[0,1]]};
  assert.deepEqual(values(3108,JSON.stringify(graph)),[8,2]);
  assert.deepEqual(values(1697,JSON.stringify({edgeList:graph.edges,queries:[[0,2,2]]})),[3,1]);
});

test("Every explicitly labelled brute force option has a comparison for its example",()=>{
  const brute = Object.values(SUPPORTED).filter(p => p.extraParams?.find(q=>q.key==="approach")
    ?.options?.some(o=>/brute force|brute-force/i.test(o.label.en)));
  assert.ok(brute.length>=7);
  for (const p of brute) {
    const params = Object.fromEntries(p.extraParams.map(q=>[q.key,q.default]));
    assert.equal(values(p.id,p.defaultInput,params)?.length,2, String(p.id));
  }
});

test("Trace statistics distinguish visits, highlight counts, and changed values across adjacent frames",()=>{
  const stats = ctx.studyStats([
    {codeLines:[1,2],vars:[{name:"a",value:[1]}],catalogLessonView:{trace:{truncated:true}}},
    {codeLines:[2],vars:[{name:"a",value:[1]},{name:"b",value:2}]},
    {codeLines:[3],vars:[{name:"a",value:[2]},{name:"b",value:3}]},
    {codeBlock:2,codeLines:[2],vars:[]},
  ]);
  assert.equal(stats.steps,4);
  assert.equal(stats.changes,2);
  assert.equal(stats.lines,5);
  assert.equal(stats.truncated,true);
  assert.deepEqual(Array.from(stats.hot[0]),["1/2",2]);
});
