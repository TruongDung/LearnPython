"use strict";

const assert = require("node:assert/strict");
const {test} = require("node:test");
const vm = require("node:vm");
const fs = require("node:fs");
const core = fs.readFileSync(require.resolve("../public/app-core.js"),"utf8");
const functions = core.slice(core.indexOf("async function requestLesson("),core.indexOf("// Render problem description panel"))
  + core.slice(core.indexOf("async function runViz()"),core.indexOf("// ---- Step-by-step controls"));
const noop = () => {};
const response = (body,status=200) => ({ok:status===200,status,json:async()=>body});
const success = () => response({steps:[{codeLines:[5]}],answer:4});

function fixture(fetch) {
  const errors=[], displays=[];
  const fields={arrInput:{value:"1,2,3|0|0|0"},extraParams:{querySelectorAll:()=>[]},vizPanel:{scrollIntoView:noop},problemId:{value:"847"}};
  const env=vm.createContext({
    fetch, setTimeout:fn=>fn(), console:{error:noop}, currentProblemId:847, problemData:{inputKind:"string"},
    $:id=>fields[id], hide:noop, show:noop, showError:(id,text)=>errors.push([id,text]),
    t:()=>({errConn:"connection",errRender:"render",errResponse:"invalid JSON",errAsset:"asset"}),
    ensureBaseVisualizationRuntime:noop, ensureSharedVisualizationAssets:noop, ensureProblemVisualizationAssets:noop,
    stopPlay:noop, shouldUseLineByLineDebug:()=>false, resetBreakpoints:noop, resetSnippetVisibility:noop,
    renderCatalogJumpNav:noop, renderCode:noop, renderStep:()=>displays.push(env.answerValue),
    window:{studyTools:{capture:noop},learnMode:{start:noop}},
  });
  vm.runInContext(functions,env);
  return {env,errors,displays};
}

test("an interrupted solve retries once and keeps the submitted input",async()=>{
  const calls=[];
  const {env,errors,displays}=fixture(async(url,opts)=>{
    calls.push([url,opts.body]);
    if(calls.length===1) throw new TypeError("Failed to fetch");
    return success();
  });
  await env.runViz();
  assert.equal(calls.length,2);
  assert.deepEqual(calls[0],calls[1]);
  assert.deepEqual(errors,[]);
  assert.deepEqual(displays,[4]);
});

test("unreachable lesson and solver APIs stop after two attempts each",async()=>{
  let calls=0;
  const {env,errors}=fixture(async()=>{calls++;throw new TypeError("Failed to fetch");});
  assert.equal(await env.loadProblem(),false);
  await env.runViz();
  assert.equal(calls,4);
  assert.deepEqual(errors,[["searchError","#847 · connection"],["runError","#847 · connection"]]);
});

test("invalid input, non-JSON HTTP errors, assets and renderer failures are distinct",async()=>{
  let calls=0;
  const {env,errors}=fixture(async()=>{calls++;return response({error:"Bad graph"},400);});
  await env.runViz();
  assert.equal(calls,1);
  env.fetch=async()=>new Response("<html>Unavailable</html>",{status:503});
  await env.runViz();
  env.fetch=async()=>success();
  env.ensureProblemVisualizationAssets=async()=>{throw Object.assign(new Error("asset"),{lessonError:"errAsset"});};
  await env.runViz();
  env.ensureProblemVisualizationAssets=noop;
  env.renderStep=()=>{throw new TypeError("Missing renderer");};
  await env.runViz();
  assert.deepEqual(errors.map(([,text])=>text),["Bad graph","#847 · invalid JSON (HTTP 503)","#847 · asset","#847 · render"]);
});

test("a stale solve cannot replace a newer visualization",async()=>{
  let resolve;
  const {env,displays,errors}=fixture(()=>new Promise(done=>{resolve=done;}));
  const slow=env.runViz();
  env.fetch=async()=>success();
  await env.runViz();
  resolve(response({steps:[],answer:9}));
  await slow;
  assert.deepEqual(displays,[4]);
  assert.deepEqual(errors,[]);
});
