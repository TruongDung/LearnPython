"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const lesson=require("../problems/easy-1200-1299")[1202];

test("1202 shows connected positions, sorted letters, and the result as a compact visual",()=>{
  const host={innerHTML:"",querySelectorAll:()=>[]};
  const context=vm.createContext({lang:"vi",$:()=>host,problemData:{code:lesson.code}});
  vm.runInContext(fs.readFileSync(require.resolve("../public/renderer-catalog-lessons.js"),"utf8"),context);
  const run=lesson.builder(lesson.defaultInput);
  assert.equal(run.answer,"bacd");
  for(const lang of ["vi","en"]){
    context.lang=lang;
    for(const step of run.steps){
      context.renderCatalogLesson(step);
      assert.match(host.innerHTML,/ssw1202-scene/);
      assert.match(host.innerHTML,/ssw1202-pair/);
      assert.match(host.innerHTML,/ssw1202-groups/);
      assert.match(host.innerHTML,/cl-teaching/);
      assert.doesNotMatch(host.innerHTML,/NaN|undefined|Infinity/);
      assert.equal(host.innerHTML.includes('class="cl-result"'),step.final);
    }
  }
  context.lang="vi";
  context.renderCatalogLesson(run.steps.find(step=>Array.isArray(step.catalogLessonView.locals.letters)));
  assert.match(host.innerHTML,/ssw1202-component/);
  context.renderCatalogLesson(run.steps.at(-1));
  assert.match(host.innerHTML,/ssw1202-result/);
  for(const letter of ["b","a","c","d"])assert.ok(host.innerHTML.includes(`<b>${letter}</b>`));
});
