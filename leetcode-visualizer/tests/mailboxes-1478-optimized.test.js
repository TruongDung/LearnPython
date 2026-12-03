'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{spawnSync}=require('node:child_process');
const p=require('../problems').SUPPORTED[1478],view=s=>s.mailboxes1478View,cases=[[[1,4,8,10,20],3],[[2,3,5,12,18],2],[[20,1,10,8,4],3],[[1,10],1],[[1,4,8],3],[[5],1],[[1,2,3,10000],1]];
const python=['/opt/homebrew/bin/python3','python3'].find(c=>spawnSync(c,['-c','import sys;assert sys.version_info >= (3,10)']).status===0);
function oracle(a,k){a=[...a].sort((a,b)=>a-b);const cost=(l,r)=>Math.min(...a.slice(l,r+1).map(box=>a.slice(l,r+1).reduce((s,h)=>s+Math.abs(h-box),0)));function solve(i,b){if(b===0)return i===a.length?0:Infinity;let best=Infinity;for(let end=i;end<=a.length-b;end++)best=Math.min(best,cost(i,end)+solve(end+1,b-1));return best;}return solve(0,k);}
test('1478 both approaches match exhaustive partitions and identical interval costs',()=>{
 let seed=1478;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n;};const inputs=[...cases,...Array.from({length:20},()=>{const n=1+rand(6),h=new Set();while(h.size<n)h.add(1+rand(30));return[[...h].reverse(),1+rand(n)];})];
 for(const args of inputs){const saved=JSON.stringify(args),a=p.builder(args),b=p.builder2(args),v=view(b.steps.at(-1));assert.equal(b.answer,oracle(...args));assert.equal(a.answer,b.answer);assert.deepEqual(v.cost,view(a.steps.at(-1)).cost);assert.deepEqual(v.dp,view(a.steps.at(-1)).dp);assert.equal(v.plan.length,args[1]);assert.equal(v.plan.reduce((s,g)=>s+g.distance,0),b.answer);assert.equal(JSON.stringify(args),saved);assert.ok(b.steps.every(s=>s.codeBlock===2));}
 assert.equal(p.builder(cases[0],{approach:2}).answer,5);
});
test('1478 optimized costs read previously completed inner intervals, including empty pairs, and commit on line 10',()=>{
 const r=p.builder2(cases[0]);let previous=null,pairs=0;for(const s of r.steps){const v=view(s);if(v.line===6)for(let l=0;l<v.n;l++)for(let h=0;h<=l;h++){assert.equal(v.cost[l][h],0);assert.notEqual(v.costDone[l][h],null);}
 if(v.costUpdate){const u=v.costUpdate;assert.equal(u.inner,v.cost[u.innerLeft][u.innerRight]);assert.notEqual(v.costDone[u.innerLeft][u.innerRight],null);if(u.committed){assert.equal(u.result,u.inner+u.span);pairs++;}else assert.equal(u.result,null);}
 if(previous?.cost&&v.cost){const changed=v.cost.flatMap((row,l)=>row.flatMap((c,h)=>c===previous.cost[l][h]?[]:[[l,h]]));assert.deepEqual(changed,v.line===10?[[v.left,v.right]]:[]);}previous=v;
 }assert.equal(pairs,10);assert.equal(view(r.steps.at(-1)).cost[0][4],25);
});
test('1478 multiline min reads its operands before the real assignment and preserves strict-improvement witnesses',()=>{
 const r=p.builder2(cases[0]);let previous=null,rejected=0;for(const s of r.steps){const v=view(s);if(v.line===22){assert.equal(v.candidate,null);assert.equal(v.dpAssigned,false);}if(v.dpAssigned){assert.equal(v.line,23);assert.equal(v.dpStage,'write');const expected=v.before==='∞'?v.candidate:v.candidate==='∞'?v.before:Math.min(v.before,v.candidate);assert.equal(v.dp[v.boxes][v.end],expected);if(v.accepted)assert.equal(v.written[v.boxes][v.end],r.steps.indexOf(s));else rejected++;}
 if(previous?.dp&&v.dp){const changed=v.dp.flatMap((row,b)=>row.flatMap((c,j)=>c===previous.dp[b][j]?[]:[[b,j]]));if(v.dpAssigned&&v.accepted)assert.deepEqual(changed,[[v.boxes,v.end]]);else if(v.line!==18)assert.deepEqual(changed,[]);}previous=v;}assert.ok(rejected>0);
});
test('1478 optimized physical lines and statement effects match CPython across compiler versions',()=>{
 const payload=cases.slice(0,6).map(args=>({code:p.code2.join('\n'),method:'minDistance',args})),r=spawnSync(python,['-c',"import json,sys,runpy\nf=runpy.run_path('problems/picture-trace.py')['picture_trace']\nprint(json.dumps([json.loads(f(p)) for p in json.load(sys.stdin)]))"],{input:JSON.stringify(payload),encoding:'utf8',cwd:require('node:path').resolve(__dirname,'..'),maxBuffer:28e6});assert.equal(r.status,0,r.stderr);
 // CPython 3.12 and 3.14 emit different completion events for the wrapped
 // list comprehension on lines 15–16. Compare its completed value once;
 // all other physical-line events and locals must agree exactly.
 function normalize(events){const out=[];let initialized=false;for(const e of events){if(e.line===15||e.line===16){if(e.locals.dp&&!initialized){out.push({line:15,branch:null,locals:e.locals});initialized=true;}continue;}out.push(e);}return out;}
 JSON.parse(r.stdout).forEach((ref,i)=>{const actual=p.builder2(cases[i]),a=normalize(actual.steps.map(s=>({line:s.codeLines[0],branch:view(s).condition,locals:Object.fromEntries(s.vars.map(v=>[v.name,v.value]))}))),b=normalize(ref.events.map(e=>({line:e.line,branch:e.branch,locals:e.locals})));assert.equal(actual.answer,ref.answer);assert.deepEqual(a,b);});
});
test('1478 optimized pictures render every frame in both languages and enable approach selection',()=>{
 const host={innerHTML:'',querySelectorAll:()=>[]},ctx={lang:'vi',$:()=>host,steps:[],stepIndex:0,escapeHtml:x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;')};vm.createContext(ctx);vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-allocate-mailboxes-1478.js'),'utf8'),ctx);for(const args of cases){const r=p.builder2(args),saved=JSON.stringify(r);ctx.steps=r.steps;for(const lang of ['vi','en']){ctx.lang=lang;r.steps.forEach((s,j)=>{ctx.stepIndex=j;ctx.renderAllocateMailboxes1478(s);assert.doesNotMatch(host.innerHTML,/undefined|NaN|Infinity|object Object/);assert.match(host.innerHTML,new RegExp(`data-source-line="${s.codeLines[0]}"`));if(view(s).costUpdate)assert.match(host.innerHTML,/mb-recurrence/);});}assert.equal(JSON.stringify(r),saved);}assert.equal(p.extraParams.find(x=>x.key==='approach').options.length,2);assert.match(p.complexity2.time,/n²/);assert.match(p.code2.join('\n'),/cost\[left \+ 1\]\[right - 1\]/);
});
test('1478 optimized code accepts 100-house live input and agrees with the original method',()=>{
 const args=p.liveArgs([Array.from({length:100},(_,i)=>1+i*100),1]),script="import sys,json\np=json.load(sys.stdin)\nresults=[]\nfor code in p['codes']:\n ns={}\n exec(code,ns)\n results.append(ns['Solution']().minDistance(*p['args']))\nprint(json.dumps(results))",r=spawnSync(python,['-c',script],{input:JSON.stringify({codes:[p.code.join('\n'),p.code2.join('\n')],args}),encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.deepEqual(JSON.parse(r.stdout),[250000,250000]);
});
