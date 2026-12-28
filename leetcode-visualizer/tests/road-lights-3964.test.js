"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const p=require("../problems").SUPPORTED[3964];
const host={addEventListener(){},querySelector(){return null;}};
const ctx=vm.createContext({document:{getElementById:()=>host},$:()=>host});
ctx.window=ctx;
for (const file of ["renderer-road-lights-3964","renderer-catalog-lessons"]) {
  vm.runInContext(fs.readFileSync(require.resolve("../public/"+file+".js"),"utf8"),ctx);
}
const run=lights=>p.builder(JSON.stringify([lights]));
const visible=(a,placed,i)=>a.some((r,j)=>r>0 && Math.abs(i-j)<=r) || placed.some(j=>Math.abs(i-j)<=1);

function minimum(a) {
  let best=a.length;
  for (let mask=0;mask<2**a.length;mask++) {
    const picks=a.flatMap((_,i)=>mask & (1<<i)?[i]:[]);
    if (picks.length<best && a.every((_,i)=>visible(a,picks,i))) best=picks.length;
  }
  return best;
}

test("3964 Python totals and illustrated placements agree with exhaustive placement search",()=>{
  const cases=[[0],[1],[0,0,0,0],[0,0,0,2,0],[1,0,1],[0,2,0,0,1,0,0],[0,0,0,1,0,0,0,0,0]];
  for (let n=1;n<=5;n++) for (let mask=0;mask<2**n;mask++) {
    cases.push(Array.from({length:n},(_,i)=>mask & (1<<i)?1+(i%2):0));
  }
  for (const lights of cases) {
    const {steps,answer}=run(lights);
    assert.equal(answer,minimum(lights),lights.join());
    const {placed,coverage}=steps.at(-1).catalogLessonView.road;
    assert.equal(placed.length,answer);
    assert.ok(lights.every((_,i)=>visible(lights,placed,i)));
    assert.deepEqual(coverage,lights.map((_,i)=>lights.filter((r,j)=>r>0 && Math.abs(i-j)<=r).length));
    for (const step of steps) {
      const v=step.catalogLessonView;
      assert.equal(v.source,p.code[v.line-1]);
      assert.deepEqual(step.codeLines,[v.line]);
      assert.equal(v.road.placed.length,v.locals.ans??0);
      assert.ok(!step.vars.some(x=>x.name==="self"));
    }
  }
});

test("3964 Learn places and removes lamps without modifying Python playback",()=>{
  const {steps}=run([0,0,0,0]);
  const snapshot=JSON.stringify(steps);
  const lesson=ctx.roadLights3964.lesson(steps);
  const board=()=>lesson.board(lesson.frames[0],null,"en");
  assert.match(board(),/Dark 4/);
  lesson.move("1");
  assert.match(board(),/Dark 1/);
  lesson.move("3");
  assert.match(board(),/Minimum/);
  lesson.move("2");
  assert.match(board(),/Try fewer lights/);
  lesson.move("1");
  assert.match(board(),/Dark 1/);
  lesson.move("clear");
  assert.match(board(),/Dark 4/);
  assert.equal(JSON.stringify(steps),snapshot);
});

test("3964 all Learn milestones and Debug lines render reversibly in Vietnamese and English",()=>{
  for (const input of [p.defaultInput,"[[0,2,0,0,1,0,0]]","[[0]]","[[1]]"]) {
    const {steps}=p.builder(input);
    const snapshot=JSON.stringify(steps);
    const lesson=ctx.roadLights3964.lesson(steps);
    assert.equal(lesson.frames.at(-1).index,steps.length-1);
    for(const lang of ["vi","en"]) {
      ctx.lang=lang;
      for(const frame of lesson.frames) {
        const html=lesson.board(frame,null,lang);
        assert.doesNotMatch(html,/undefined|NaN|object Object/);
        assert.ok(html.includes(`data-code-line="${steps[frame.index].codeLines[0]}"`));
      }
      for(const step of [...steps].reverse()) {
        ctx.renderCatalogLesson(step);
        assert.ok(host.innerHTML.includes(`data-code-line="${step.codeLines[0]}"`));
        assert.doesNotMatch(host.innerHTML,/undefined|NaN|object Object/);
      }
    }
    assert.equal(JSON.stringify(steps),snapshot);
  }
});

test("3964 bounds, clipped endpoints and trailing dark run",()=>{
  for(const input of ["[]","[[]]","[[1.5]]","[[true]]","[[-1]]","[[2]]","[0]"]) {
    assert.throws(()=>p.builder(input));
    assert.throws(()=>p.liveArgs(input));
  }
  const long=run(Array(80).fill(0));
  assert.equal(long.answer,27);
  assert.equal(long.steps.at(-1).catalogLessonView.road.placed.at(-1),79);
  assert.equal(long.steps.at(-1).catalogLessonView.locals.i,81);
  assert.equal(run([3,0,0]).answer,0);
});

test("3964 keeps the end marker separate and steps through both greedy branches",()=>{
  const views=run([0,0,0,1,1,0,0]).steps.map(s=>s.catalogLessonView);
  const prefix=views.filter(v=>v.source.trim()==="diff[i] += diff[i - 1]");
  assert.equal(prefix.length,6);
  assert.deepEqual(prefix.at(-1).locals.diff,[0,0,1,2,2,1,0,0]);
  assert.deepEqual(views.filter(v=>v.road.jump).map(v=>[v.road.jump,v.locals.i]),[[3,3],[1,4],[1,5],[1,6],[3,9]]);
  assert.deepEqual(views.at(-1).road.placed,[1,6]);
  const end=run([0,1,0]).steps.find(s=>s.catalogLessonView.road.marker===3);
  const html=ctx.roadLights3964.debug(end.catalogLessonView,"en");
  assert.match(html,/diff\[3\] = -1/);
  assert.equal(html.split('class="rl-row rl-series"')[1].match(/<span/g).length,3);
});

test("3964 localizes the three algorithm headings without shifting Debug lines",()=>{
  assert.equal(p.category.key,"array");
  assert.deepEqual(p.tags.map(tag=>tag.key),["difference-array","prefix-sum","greedy"]);
  for (const [lines,step,names] of [
    [p.codeVi,"Bước",["Mảng hiệu","Tổng tiền tố","Tham lam"]],
    [p.codeEn,"Step",["Difference Array","Prefix Sum","Greedy"]],
  ]) {
    assert.equal(lines.length,p.code.length);
    let index=0;
    p.code.forEach((line,i)=>{
      if (!line.trimStart().startsWith("#")) assert.equal(lines[i],line);
      else {
        assert.equal(lines[i].trim(),`# ${step} ${index+1}: ${names[index]}`);
        index++;
      }
    });
    assert.equal(index,3);
  }
});

