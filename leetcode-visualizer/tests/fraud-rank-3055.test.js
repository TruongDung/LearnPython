'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {SUPPORTED} = require('../problems');
const lesson = SUPPORTED[3055];
const build = a=>lesson.builder(JSON.stringify([{Fraud:a}]));
const row = (policy_id,state,fraud_score)=>({policy_id,state,fraud_score});

test('3055 walks the displayed SQL and uses SQLite ranks and ordered results',()=>{
  const {steps,answer} = lesson.builder(lesson.defaultInput);
  assert.equal(lesson.sourceLanguage,'sql');
  assert.deepEqual(answer,lesson.__catalog.expected);
  assert.deepEqual(steps.map(s=>s.catalogLessonView.source),lesson.code);
  assert.deepEqual(steps.map(s=>s.codeLines[0]),lesson.code.map((_,i)=>i+1));
  assert.ok(steps.slice(0,-1).every(s=>!s.final && s.catalogLessonView.result===null));
  assert.deepEqual(steps.at(-1).catalogLessonView.locals.rows,answer);
  assert.deepEqual(build([]).answer,[]);
});

test('3055 rounds up per state, includes ties and skips the following ranks',()=>{
  for (const n of [1,19,20,21,39,40,41,80]) {
    const rows = Array.from({length:n},(_,i)=>row(i,'A',n-i));
    assert.deepEqual(build(rows).answer,rows.slice(0,Math.ceil(n/20)));
  }
  const a = Array.from({length:40},(_,i)=>row(i,'Texas',i===2?39:40-i));
  const b = [row(41,'Florida',0.8),row(42,'Florida',0.8),row(43,'Florida',0.4)];
  const run = build([...a,...b].reverse());
  assert.deepEqual(run.answer,[b[0],b[1],a[0],a[1],a[2]]);
  assert.deepEqual(run.steps[6].catalogLessonView.locals.rows.slice(0,7).map(r=>r.rk),[1,1,3,1,2,2,4]);
  assert.throws(()=>build([a[0],a[0]]));
  assert.throws(()=>build([row(1,'Texas','0.5')]));
});

test('2530 and 3055 render reversible bilingual Learn and Debug frames and escape input',()=>{
  const host = {querySelector:()=>null,addEventListener(){}};
  const ctx = vm.createContext({window:{},document:{getElementById:()=>host},$:()=>host});
  const source = name=>fs.readFileSync(require.resolve('../public/'+name+'.js'),'utf8');
  const core = source('app-core');
  vm.runInContext(core.slice(core.indexOf('function escapeHtml('),core.indexOf('function shouldUseLineByLineDebug(')),ctx);
  for (const [id,file,name] of [[3055,'fraud-rank-3055','fraud3055'],[2530,'max-score-2530','score2530']]) {
    ctx.problemData = SUPPORTED[id];
    vm.runInContext(source('renderer-'+file),ctx);
    const {steps} = id===3055?build([row(1,'<img>',0.9)]):ctx.problemData.builder(ctx.problemData.defaultInput);
    const before = JSON.stringify(steps);
    const ui = ctx.window[name], learn = ui.lesson(steps);
    for (const lang of ['vi','en']) {
      for (const frame of learn.frames) assert.doesNotMatch(learn.board(frame,null,lang),/<img>|undefined|NaN/);
      for (const s of [...steps,...steps.slice().reverse()]) {
        ui.debug(s,lang);
        assert.doesNotMatch(host.innerHTML,/<img>|undefined|NaN|\[object Object\]/);
        if (id===3055) assert.match(host.innerHTML,/&lt;img&gt;/);
      }
    }
    assert.equal(JSON.stringify(steps),before);
  }
});
