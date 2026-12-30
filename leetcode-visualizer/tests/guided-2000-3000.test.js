'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const lessons=require('../problems/guided-2000-3000'),data=require('../problems/guided-2000-3000.json');
// Dedicated picture upgrades are covered separately; retain all legacy source replay checks.
const pictureUpgrades={...require('../problems/range-replay-lessons'),...require('../problems/hamster-buckets-2086'),...require('../problems/valid-arrangement-2097'),...require('../problems/dp-tree-picture-batch'),...require('../problems/graph-picture-batch'),2497:require('../problems/sequence-choice-pictures')[2497],...require('../problems/number-of-ways-2400'),...require('../problems/minimum-time-monsters-2403'),...require('../problems/good-indices-2420'),...require('../problems/good-days-bank-2100'),...require('../problems/descent-balance-corridor-pictures'),...require('../problems/minimum-average-difference-2256')};
const close=(a,b)=>typeof a==='number'&&typeof b==='number'?Math.abs(a-b)<=Math.max(1e-6,Math.abs(b)*1e-6):Array.isArray(a)&&Array.isArray(b)?a.length===b.length&&a.every((v,i)=>close(v,b[i])):a&&b&&typeof a==='object'&&typeof b==='object'?Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>close(a[k],b[k])):a===b;
test('837 new lessons complete the registry through 3000 and all default examples execute without truncation',()=>{
 const {SUPPORTED}=require('../problems');assert.equal(Object.keys(lessons).length,837);for(let id=1;id<=3000;id++)assert.equal(typeof SUPPORTED[id]?.builder,'function',`Missing ${id}`);
 let count=0;for(const p of Object.values(lessons)){assert.equal(pictureUpgrades[p.id]||p,SUPPORTED[p.id]);const r=p.builder(p.defaultInput);assert.ok(close(r.answer,p.__catalog.expected),`#${p.id}: ${JSON.stringify(r.answer)} != ${JSON.stringify(p.__catalog.expected)}`);assert.equal(r.steps.filter(s=>s.final).length,1);assert.equal(r.steps.at(-1).catalogLessonView.trace.truncated,false);assert.equal(p.__catalog.teaching.mode,'guided');for(const step of r.steps)assert.equal(step.catalogLessonView.source,p.code[step.codeLines[0]-1],`Line mismatch ${p.id}`);if(++count%100===0)process.stdout.write(`Checked ${count}/837 examples\n`);}
});
test('every new frame renders a safe scene in VI/EN; playback is reversible and does not mutate traces',()=>{
 const host={innerHTML:'',querySelectorAll:()=>[]},ctx=vm.createContext({lang:'vi',$:()=>host,problemData:{code:[]}});
 for(const file of ['../public/renderer-mountain-distinct-2909-2913.js','../public/renderer-guided-scenes.js','../public/renderer-catalog-lessons.js'])vm.runInContext(fs.readFileSync(require.resolve(file),'utf8'),ctx);
 function render(step) {
  if (step.mountainDistinctView) ctx.renderMountainDistinctPictures(step);
  else ctx.renderCatalogLesson(step);
 }
 let count=0,frames=0;for(const p of Object.values(lessons)){const r=p.builder(p.defaultInput),before=JSON.stringify(r);ctx.problemData=p;
  for(const language of['vi','en']){ctx.lang=language;for(const step of r.steps){render(step);
   const mountain = Boolean(step.mountainDistinctView);
   assert.match(host.innerHTML,new RegExp(mountain ? 'class="md-viz md-'+p.id+'"' : `data-guided-id="${p.id}"`));assert.doesNotMatch(host.innerHTML,/\[object Object\]|<script|<img|(?:cx|cy|rx|ry|width|height|x|y)="(?:NaN|undefined)"/);assert.equal(host.innerHTML.includes(mountain ? 'class="md-result"' : 'class="cl-result"'),step.final,`Future result ${p.id}`);frames++;}}
  render(r.steps[0]);const first=host.innerHTML;render(r.steps.at(-1));render(r.steps[0]);assert.equal(host.innerHTML,first);assert.equal(JSON.stringify(r),before);
  if(++count%50===0)process.stdout.write(`Rendered ${count}/837 lessons, ${frames} frames\n`);
 }
});
test('JavaScript instrumentation preserves actual uninstrumented V8 results and virtual completion times',()=>{
 const {runTrace}=require('../problems/wasm-picture-trace');for(const entry of data.filter(e=>e.engine==='javascript')){const payload={engine:'javascript',code:entry.code,harness:entry.harness,args:entry.sample,maxEvents:12000};const original=runTrace({...payload,noInstrumentation:true}),traced=runTrace(payload);assert.deepEqual(traced.answer,original.answer,`JavaScript result ${entry.id}`);assert.equal(traced.trace.virtualTime,original.trace.virtualTime,`Timer order ${entry.id}`);}
});
test('scene/table/timer assets are lazy and registered for all new IDs',()=>{
 const html=fs.readFileSync(require.resolve('../public/index.html'),'utf8');for(const asset of['guided-scenes.css','renderer-guided-scenes.js','catalog-lessons.css','renderer-catalog-lessons.js']){const line=html.split('\n').find(l=>l.includes(asset));const ids=new Set(line.match(/data-problem-ids="([^"]+)"/)[1].split(' '));for(const id of Object.keys(lessons))assert.ok(ids.has(id),`${asset} ${id}`);}
 const ctx=vm.createContext({});vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-guided-scenes.js'),'utf8'),ctx);const p=lessons[2627],r=p.builder(p.defaultInput),v=r.steps.find(s=>s.catalogLessonView.locals.pendingTimers?.length)?.catalogLessonView;assert.ok(v);assert.match(ctx.renderGuidedScene(v,'vi'),/Timer timeline/);
});
test('2076 renders current friend groups, restrictions and decisions as a compact graph',()=>{
 const p=lessons[2076],r=p.builder(p.defaultInput),ctx=vm.createContext({});vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-guided-scenes.js'),'utf8'),ctx);
 const blocked=r.steps.find(s=>s.catalogLessonView.locals.isValid===false&&s.catalogLessonView.locals.ans?.includes(false))?.catalogLessonView;
 assert.ok(blocked);assert.equal(p.__catalog.teaching.scene.compact,true);
 for(const language of['vi','en']){const html=ctx.renderGuidedScene(blocked,language);assert.match(html,/class="gs2076-graph"/);assert.match(html,/class="gs2076-ban active"/);assert.match(html,/class="gs2076-request rejected"/);assert.match(html,/class="accepted"/);assert.match(html,/class="rejected"/);assert.doesNotMatch(html,/<script|<img|\[object Object\]/);}
});
