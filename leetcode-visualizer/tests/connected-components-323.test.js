'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{spawnSync}=require('node:child_process');
const p=require('../problems/connected-components-323')[323],{SUPPORTED}=require('../problems');
const python='/opt/homebrew/bin/python3',clone=x=>JSON.parse(JSON.stringify(x)),view=step=>step.components323View;
const fixtures=[[5,[[0,1],[1,2],[3,4]]],[5,[[0,1],[1,2],[2,0],[3,4]]],[6,[[0,1],[2,3]]],[8,[[0,1],[2,3],[4,5],[6,7],[0,2],[4,6],[0,4],[7,1]]],[5,[]],[1,[]]];
let seed=323;const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n;};
const pairs=n=>Array.from({length:n},(_,a)=>Array.from({length:n-a-1},(_,j)=>[a,a+j+1])).flat();
function oracle(n,edges){const seen=new Set(),groups=[];for(let start=0;start<n;start++)if(!seen.has(start)){const queue=[start];seen.add(start);for(let i=0;i<queue.length;i++)for(const[a,b]of edges){const next=a===queue[i]?b:b===queue[i]?a:-1;if(next>=0&&!seen.has(next)){seen.add(next);queue.push(next);}}groups.push(queue.sort((a,b)=>a-b));}return groups;}
function run(args,mode=1){return p.builder(args,{approach:mode});}
function execute(cases,trace=false){const payload=cases.map(([args,mode])=>({code:p[mode===1?'code':'code2'].join('\n'),method:'countComponents',args:p.liveArgs(args),maxEvents:30000,failOnTruncate:true}));const source=trace?"import json,sys,runpy\nf=runpy.run_path('problems/picture-trace.py')['picture_trace']\nprint(json.dumps([json.loads(f(p)) for p in json.load(sys.stdin)]))":"import json,sys\nresults=[]\nfor p in json.load(sys.stdin):\n ns={}\n exec(p['code'],ns)\n results.append(getattr(ns['Solution'](),p['method'])(*p['args']))\nprint(json.dumps(results))";const result=spawnSync(python,['-c',source],{input:JSON.stringify(payload),encoding:'utf8',maxBuffer:64e6});assert.equal(result.status,0,result.stderr);return JSON.parse(result.stdout);}
test('323 registers both real Python debuggers, preserves legacy input and includes isolated nodes',()=>{
 assert.equal(SUPPORTED[323],p);assert.equal(p.debugMode,'line-by-line');assert.equal(p.allowEmptyInput,true);
 for(const mode of [1,2])for(const args of fixtures){const saved=JSON.stringify(args),r=run(args,mode);assert.equal(r.answer,oracle(...args).length);assert.equal(r.steps.filter(s=>s.final).length,1);assert.equal(r.steps.at(-1).final,true);assert.ok(r.steps.every(s=>s.codeBlock===mode));assert.equal(JSON.stringify(args),saved);assert.deepEqual(view(r.steps.at(-1)).groups.map(g=>g.members),oracle(...args));}
 assert.deepEqual(p.liveArgs('0,1;1,2;3,4',{n:5}),fixtures[0]);assert.equal(p.builder('',{n:5}).answer,5);assert.equal(p.builder('[]',{n:5,approach:2}).answer,5);
});
test('both algorithms equal independent BFS for every undirected simple graph through five vertices',()=>{
 const cases=[];for(let n=1;n<=5;n++){const possible=pairs(n);for(let mask=0;mask<2**possible.length;mask++){const args=[n,possible.filter((_,j)=>mask>>j&1)];for(const mode of [1,2])cases.push([args,mode]);}}
 execute(cases).forEach((actual,i)=>assert.equal(actual,oracle(...cases[i][0]).length,JSON.stringify(cases[i])));
});
const randomCases=[...fixtures,...Array.from({length:24},()=>{const n=1+random(12);return[n,pairs(n).filter(()=>random(4)===0).slice(0,24)];})];
test('Union-Find pictures equal actual processed-edge connectivity after every line; merges and cycle skips count correctly',()=>{
 let compressions=0,skipped=0;
 for(const args of randomCases){const r=run(args),accepted=[];let previous=null;for(const step of r.steps){const v=view(step),x=v.x;if(v.source==='parent[rb] = ra')accepted.push(args[1][x.index]);if(x.parent){assert.deepEqual(v.groups.map(g=>g.members),oracle(args[0],accepted));for(let node=0;node<args[0];node++){let at=node,steps=0;while(x.parent[at]!==at){at=x.parent[at];assert.ok(++steps<args[0]);}}}
  if(v.source==='components -= 1'){assert.equal(x.components,v.groups.length);assert.equal(x.components,previous.x.components-1);}
  if(v.source==='parent[rb] = ra')assert.equal(x.components,previous.x.components);
  if(v.source==='if ra != rb:'&&!v.condition){skipped++;assert.equal(v.state.history.at(-1).merged,false);assert.equal(x.components,previous.x.components);}
  if(v.change?.kind==='compress'&&v.change.from!==v.change.to){compressions++;assert.equal(previous.x.parent[v.change.node],v.change.from);assert.equal(x.parent[v.change.node],v.change.to);assert.equal(x.components,previous.x.components);}
  previous=v;
 }}assert.ok(compressions>0);assert.ok(skipped>0);
});
test('DFS pictures show only visited vertices, real stack contents and one completed component per start',()=>{
 for(const args of randomCases){const r=run(args,2);let previous=Array(args[0]).fill(false);for(const step of r.steps){const v=view(step),x=v.x;if(!x.visited)continue;assert.deepEqual(v.state.labels.map(group=>group!==null),x.visited);const changed=x.visited.flatMap((seen,node)=>seen!==previous[node]?[node]:[]);assert.equal(changed.length,/^visited\[(start|nei)\] = True$/.test(v.source)?1:0);if(x.stack&&v.source!=='stack = [start]')assert.ok(x.stack.every(node=>x.visited[node]));assert.equal(new Set(x.stack??[]).size,(x.stack??[]).length);previous=x.visited;}
  const final=view(r.steps.at(-1));assert.equal(final.state.history.length,r.answer);assert.deepEqual(final.state.history.map(record=>record.members),oracle(...args));
 }
});
test('every source line, scope, branch and local in both debuggers matches standalone CPython',()=>{
 const cases=fixtures.flatMap(args=>[1,2].map(mode=>[args,mode]));execute(cases,true).forEach((ref,i)=>{const [args,mode]=cases[i],r=run(args,mode);assert.deepEqual(r.answer,ref.answer);assert.deepEqual(r.steps.map(s=>({line:s.codeLines[0],scope:view(s).scope,branch:view(s).condition,locals:Object.fromEntries(s.vars.map(v=>[v.name,v.value]))})),ref.events.map(e=>({line:e.line,scope:e.scope,branch:e.branch,locals:e.locals})));});
});
test('every preset renders forward and backward in VI and EN without mutating states or showing invalid geometry',()=>{
 const host={innerHTML:'',querySelectorAll:()=>[]},ctx=vm.createContext({lang:'vi',$:()=>host,steps:[],stepIndex:0,escapeHtml:x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;')});vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-connected-components-323.js'),'utf8'),ctx);
 const presets=JSON.parse(vm.runInContext('JSON.stringify(CC323_PRESETS)',ctx));for(const[n,edges]of presets)for(const mode of [1,2]){const r=run([n,edges],mode),saved=JSON.stringify(r);ctx.steps=r.steps;for(const lang of ['vi','en']){ctx.lang=lang;for(const j of [...r.steps.keys(),...r.steps.keys()].reverse()){ctx.stepIndex=j;ctx.renderConnectedComponents323(r.steps[j]);assert.match(host.innerHTML,new RegExp(`data-source-line="${r.steps[j].codeLines[0]}"`));assert.match(host.innerHTML,new RegExp(`data-code-block="${mode}"`));assert.match(host.innerHTML,/<svg role="img"/);assert.doesNotMatch(host.innerHTML,/undefined|NaN|Infinity|object Object|<script|<img/);}}assert.equal(JSON.stringify(r),saved);}
});
test('inputs reject malformed or oversized graphs; both live solutions handle a 100,000-vertex chain',()=>{
 for(const args of [[0,[]],[13,[]],[3,[[0,0]]],[3,[[0,1],[1,0]]],[3,[[0,3]]],[3,[[0,.5]]],[3,[[0,1,2]]],[3,null]])assert.throws(()=>run(args),/323/);
 for(const input of ['bad','0,1;','0,','[3,[','<script>'])assert.throws(()=>p.builder(input),/323/);
 assert.throws(()=>p.builder('',{n:5,approach:3}),/323/);
 const n=100000,chain=Array.from({length:n-1},(_,i)=>[i,i+1]);assert.deepEqual(execute([[[n,chain],1],[[n,chain],2],[[n,[]],1],[[n,[]],2]]),[1,1,n,n]);
});
test('323 lazy assets, renderer priority and independent light/dark code theme are integrated',()=>{
 const html=fs.readFileSync(require.resolve('../public/index.html'),'utf8'),active=html.replace(/<template[\s\S]*?<\/template>/g,'');for(const asset of ['connected-components-323.css','renderer-connected-components-323.js','dp-picture-refresh.css','renderer-dp-picture-refresh.js','trie-picture-ui.css','trie-picture-ui.js','requested-picture-lessons.css'])assert.match(html,new RegExp(asset.replaceAll('.','\\.')+'[^>]+data-problem-ids="[^"]*\\b323\\b'));
 for(const asset of ['connected-components-323.css','renderer-connected-components-323.js'])assert.ok(!active.includes(asset));for(const file of ['app-core.js','trie-picture-ui.js'])assert.match(fs.readFileSync(require.resolve('../public/'+file),'utf8'),/\b323\b/);assert.match(fs.readFileSync(require.resolve('../public/script.js'),'utf8'),/step\.components323View/);
});
