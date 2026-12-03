'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{spawnSync}=require('node:child_process');
const p=require('../problems').SUPPORTED[1203];
const defaults=()=>Object.fromEntries(p.extraParams.map(e=>[e.key,e.default]));
const run=(input=p.defaultInput,params=defaults())=>p.builder(input,params);
function valid(order,input){if(order.length!==input.n||new Set(order).size!==input.n||order.some(i=>!Number.isInteger(i)||i<0||i>=input.n))return false;const position=new Map(order.map((n,i)=>[n,i]));if(input.beforeItems.some((a,i)=>a.some(j=>position.get(j)>=position.get(i))))return false;for(let g=0;g<input.m;g++){const members=order.flatMap((item,i)=>input.group[item]===g?[i]:[]);if(members.length&&members.at(-1)-members[0]+1!==members.length)return false;}return true;}
function* permutations(a){if(a.length===0){yield[];return;}for(let i=0;i<a.length;i++)for(const tail of permutations(a.filter((_,j)=>i!==j)))yield[a[i],...tail];}
const cases=[
 {n:8,m:2,group:[-1,-1,1,0,0,1,0,-1],beforeItems:[[],[6],[5],[6],[3,6],[],[],[]]},
 {n:4,m:2,group:[0,1,1,0],beforeItems:[[],[],[0],[1]]},
 {n:3,m:1,group:[0,0,0],beforeItems:[[1],[0],[]]},
 {n:3,m:1,group:[-1,-1,-1],beforeItems:[[],[0],[1]]},
 {n:4,m:3,group:[0,0,1,1],beforeItems:[[],[],[0,1],[0,1]]},
 {n:1,m:1,group:[0],beforeItems:[[]]},
 {n:1,m:0,group:[-1],beforeItems:[[]]},
 {n:6,m:3,group:[0,1,0,2,1,2],beforeItems:[[],[2],[0],[4],[1],[3]]},
];
test('1203 respects every dependency and keeps each group contiguous, including DAGs with group cycles',()=>{
 for(const input of cases){const before=JSON.stringify(input),r=run(input);assert.equal(JSON.stringify(input),before);if(r.answer.length)assert.ok(valid(r.answer,input));else assert.ok(![...permutations(Array.from({length:input.n},(_,i)=>i))].some(order=>valid(order,input)));assert.equal(r.steps.filter(s=>s.final).length,1);assert.deepEqual(r.steps.at(-1).sortItemsGroups1203View.answer,r.answer);}
 assert.equal(run(cases[1]).steps.at(-1).sortItemsGroups1203View.failed,'group');assert.equal(run(cases[2]).steps.at(-1).sortItemsGroups1203View.failed,'item');
});
test('1203 agrees with exhaustive ordering on deterministic small graphs and arbitrary group assignments',()=>{
 let seed=1203;const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
 for(let trial=0;trial<100;trial++){const n=2+trial%5,m=1+trial%n,group=Array.from({length:n},()=>next()%(m+1)-1),beforeItems=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>j).filter(j=>i!==j&&next()%6===0)),input={n,m,group,beforeItems},r=run(input);let exists=false;for(const order of permutations(Array.from({length:n},(_,i)=>i)))if(valid(order,input)){exists=true;break;}assert.equal(r.answer.length>0,exists,JSON.stringify(input));if(exists)assert.ok(valid(r.answer,input));}
});
test('1203 records graph mutations and queue/pop/order changes on their actual Python lines',()=>{
 const r=run(cases[4]),views=r.steps.map(s=>s.sortItemsGroups1203View),beforeIncrement=views.find(v=>v.line===17),afterIncrement=views.find(v=>v.line===18);assert.equal(beforeIncrement.edges.length,1);assert.equal(beforeIncrement.itemIn[2],0);assert.equal(afterIncrement.itemIn[2],1);
 const built=views.find(v=>v.line===25);assert.equal(built.groupEdges.length,1);assert.deepEqual(built.groupIn,[0,1,0]);
 const popped=views.find(v=>v.line===28),appended=views.find(v=>v.line===29);assert.equal(popped.topology.node,0);assert.ok(!popped.topology.ready.includes(0));assert.deepEqual(popped.topology.order,[]);assert.deepEqual(appended.topology.order,[0]);
 const decremented=views.find(v=>v.line===31);assert.equal(decremented.topology.indegree[1],0);assert.ok(!decremented.topology.ready.includes(1));const queued=views.find(v=>v.line===33);assert.ok(queued.topology.ready.includes(1));
 assert.ok(views.some(v=>v.scope==='topo'&&v.topology.layer==='group'));assert.ok(views.some(v=>v.scope==='topo'&&v.topology.layer==='item'));assert.ok(views.some(v=>v.line===27&&v.condition===false));
 for(const input of [cases[1],cases[2]]){const v=run(input).steps.at(-1).sortItemsGroups1203View,graph=v.failed==='group'?v.groupGraph:v.itemGraph;assert.ok(v.cycle.length>2);assert.equal(v.cycle[0],v.cycle.at(-1));for(let i=0;i<v.cycle.length-1;i++)assert.ok(graph[v.cycle[i]].includes(v.cycle[i+1]));}
});
function python(){return(process.env.PYTHON?[process.env.PYTHON]:['python3','/opt/homebrew/bin/python3','python3.14','python3.12','python3.11']).find(command=>{const r=spawnSync(command,['-c','import sys; print(sys.version_info.major*100+sys.version_info.minor)'],{encoding:'utf8'});return r.status===0&&Number(r.stdout.trim())>=310;});}
test('1203 every executed statement and post-statement local matches CPython for both topologies and both cycle returns',()=>{
 const payloads=cases.map(input=>({code:p.code.join('\n'),method:'sortItems',args:p.liveArgs(input)})),source="import json,sys,runpy\nf=runpy.run_path('problems/picture-trace.py')['picture_trace']\nprint(json.dumps([json.loads(f(p)) for p in json.load(sys.stdin)]))";assert.ok(python());const result=spawnSync(python(),['-c',source],{cwd:require('node:path').resolve(__dirname,'..'),input:JSON.stringify(payloads),encoding:'utf8',maxBuffer:16e6});assert.equal(result.status,0,result.stderr);
 JSON.parse(result.stdout).forEach((expected,i)=>{const r=run(cases[i]);assert.deepEqual(r.answer,expected.answer);assert.equal(r.steps.length,expected.events.length);r.steps.forEach((s,j)=>assert.deepEqual({line:s.codeLines[0],locals:Object.fromEntries(s.vars.map(v=>[v.name,v.value]))},{line:expected.events[j].line,locals:expected.events[j].locals},`case ${i}, event ${j}`));});
});
test('1203 parser handles pipe and JSON inputs, an empty dependency cell, and full live bounds',()=>{
 assert.deepEqual(p.liveArgs(p.defaultInput,defaults()),[cases[0].n,cases[0].m,cases[0].group,cases[0].beforeItems]);assert.deepEqual(run('',{n:1,m:1,group:'0'}).answer,[0]);assert.deepEqual(run('[[],[0],[1]]',{n:3,m:1,group:'[-1,-1,-1]'}).answer,[0,1,2]);
 for(const input of [{...cases[3],group:[-1,-1]},{...cases[3],beforeItems:[[0],[],[]]},{...cases[3],beforeItems:[[],[0,0],[]]},{...cases[3],beforeItems:[[],[4],[]]},{...cases[3],group:[1,0,0]},{...cases[3],beforeItems:[[],null,[]]}])assert.throws(()=>run(input),/1203/);
 assert.throws(()=>run('|0,|1',{n:3,m:1,group:'-1,-1,-1'}),/1203/);assert.throws(()=>run(Array(11).fill([]),{n:11,m:1,group:Array(11).fill(0)}),/1203/);
 const large={n:30000,m:1,group:Array(30000).fill(-1),beforeItems:Array.from({length:30000},()=>[])},args=p.liveArgs(large);assert.equal(args[0],30000);assert.equal(args[2].length,30000);const source="import json,sys\np=json.load(sys.stdin)\ns={}\nexec(p['code'],s)\nr=s['Solution']().sortItems(*p['args'])\nprint(json.dumps({'size':len(r),'unique':len(set(r)),'head':r[:3],'tail':r[-3:]}))",result=spawnSync(python(),['-c',source],{input:JSON.stringify({code:p.code.join('\n'),args}),encoding:'utf8'});assert.equal(result.status,0,result.stderr);assert.deepEqual(JSON.parse(result.stdout),{size:30000,unique:30000,head:[0,1,2],tail:[29997,29998,29999]});
});
test('1203 VI/EN figures render every captured statement without mutating data or showing invalid markup',()=>{
 const host={innerHTML:'',querySelectorAll:()=>[]},c={lang:'vi',$:()=>host,steps:[],stepIndex:0,escapeHtml:x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')};vm.createContext(c);vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-sort-items-groups-1203.js'),'utf8'),c);
 for(const input of cases){const r=run(input),original=JSON.stringify(r.steps);c.steps=r.steps;for(const lang of ['vi','en']){c.lang=lang;r.steps.forEach((s,i)=>{c.stepIndex=i;c.renderSortItemsGroups1203View(s);assert.doesNotMatch(host.innerHTML,/undefined|NaN|Infinity|object Object/);assert.match(host.innerHTML,new RegExp(`data-source-line="${s.codeLines[0]}"`));});}assert.equal(JSON.stringify(r.steps),original);}
});
test('1203 uses lazy picture assets, correct live arguments and independent light/dark code themes',()=>{
 const html=fs.readFileSync(require.resolve('../public/index.html'),'utf8'),active=html.replace(/<template[\s\S]*?<\/template>/g,'');for(const name of ['sort-items-groups-1203.css','renderer-sort-items-groups-1203.js']){assert.equal(html.split(name).length-1,1);assert.ok(!active.includes(name));}
 assert.equal(p.debugMode,'line-by-line');assert.equal(p.allowEmptyInput,true);assert.match(html,/trie-picture-ui\.js[^>]+data-problem-ids="[^"]*\b1203\b/);assert.match(html,/requested-picture-lessons\.css[^>]+data-problem-ids="[^"]*\b1203\b/);assert.doesNotMatch(p.code.join('\n'),/all groups|items in group|skip dups/);
});
