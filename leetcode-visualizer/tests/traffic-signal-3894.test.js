"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const problem = require("../problems").SUPPORTED[3894];
const host = {innerHTML:"", addEventListener(){}};
const env = vm.createContext({lang:"vi", $:()=>host, document:{getElementById:()=>host}});
env.window = env;
for (const name of ["renderer-traffic-signal-3894","renderer-catalog-lessons"]) {
  vm.runInContext(fs.readFileSync(require.resolve("../public/"+name+".js"),"utf8"),env);
}

test("3894 follows the Python branches and stops at the first matching rule",()=>{
  for (const [timer,answer,lines] of [
    [0,"Green",[4,5]], [1,"Invalid",[4,6,8,10]], [5,"Invalid",[4,6,8,10]],
    [29,"Invalid",[4,6,8,10]], [30,"Orange",[4,6,7]], [31,"Red",[4,6,8,9]],
    [60,"Red",[4,6,8,9]], [90,"Red",[4,6,8,9]], [91,"Invalid",[4,6,8,10]],
    [1000,"Invalid",[4,6,8,10]],
  ]) {
    const result = problem.builder(JSON.stringify([timer]));
    assert.equal(result.answer,answer);
    assert.deepEqual(result.steps.flatMap(step=>step.codeLines),lines);
    const checked=[];
    for (const step of result.steps) {
      const view = step.catalogLessonView;
      assert.equal(problem.code[view.line-1],view.source);
      assert.deepEqual(step.vars.map(v=>v.name),["timer"]);
      if (!step.final) checked.push(view.branch);
      assert.deepEqual(view.signalChecks,checked);
      env.renderCatalogLesson(step);
      assert.ok(host.innerHTML.includes(`data-code-line="${view.line}"`));
      if (!step.final || answer === "Invalid") assert.doesNotMatch(host.innerHTML,/data-on="true"/);
      else assert.ok(host.innerHTML.includes(`data-light="${answer}" data-on="true"`));
    }
    env.renderCatalogLesson(result.steps[0]);
    assert.doesNotMatch(host.innerHTML,/data-on="true"/);
  }
});

test("3894 distinguishes malformed input from valid times with no signal",()=>{
  for (const input of ["[-1]","[1001]","[2.5]",'["30"]',"[true]","[]"]) {
    assert.throws(()=>problem.builder(input));
  }
});

test("3894 Learn reveals the lamp only on a correct prediction or return",()=>{
  const result=problem.builder("[60]");
  const picture=(lang,guess)=>env.traffic3894.board(result.steps[0].catalogLessonView,lang,"predict",guess,result.answer);
  assert.match(picture("vi"),/Còn 60 giây/);
  assert.match(picture("en"),/60 seconds left/);
  assert.doesNotMatch(picture("vi"),/data-on="true"|data-code-line/);
  assert.match(picture("vi",0),/data-study-state="invalid"/);
  assert.doesNotMatch(picture("vi",0),/data-on="true"/);
  assert.match(picture("en",2),/data-light="Red" data-on="true"/);
});
