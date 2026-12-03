'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{spawnSync}=require('node:child_process');
const {SUPPORTED}=require('../problems'),course=SUPPORTED[1494],mail=SUPPORTED[1478],stone=SUPPORTED[1510];
const cv=s=>s.courses1494View,mv=s=>s.mailboxes1478View,sv=s=>s.stones1510View;
const courseCases=[[4,[[2,1],[3,1],[1,4]],2],[5,[[2,1],[3,1],[4,1],[1,5]],2],[5,[[3,4],[4,5]],2],[4,[[1,2],[2,3],[3,4]],4],[6,[],3],[4,[[2,1],[3,1],[1,4]],1],[1,[],1]],mailCases=[[[1,4,8,10,20],3],[[2,3,5,12,18],2],[[20,1,10,8,4],3],[[1,2,3,10000],1],[[1,10],1],[[1,4,8],3],[[5],1]],stoneCases=[1,2,4,7,15,17,18,60];
function courseOracle([n,edges,k]){
 const queue=[[]],dist=new Map([['',0]]),byMask=Array(1<<n).fill('∞');
 for(let head=0;head<queue.length;head++){const completed=queue[head],d=dist.get(completed.join(','));byMask[completed.reduce((m,c)=>m|1<<(c-1),0)]=d;
  const available=Array.from({length:n},(_,i)=>i+1).filter(c=>!completed.includes(c)&&edges.filter(e=>e[1]===c).every(e=>completed.includes(e[0])));
  function choose(at,picked){if(picked.length){const next=[...completed,...picked].sort((a,b)=>a-b),key=next.join(',');if(!dist.has(key)){dist.set(key,d+1);queue.push(next);}}if(picked.length===k)return;for(let i=at;i<available.length;i++)choose(i+1,[...picked,available[i]]);}
  choose(0,[]);
 }return{answer:byMask.at(-1),byMask};
}
function mailboxOracle(input,k){const a=[...input].sort((a,b)=>a-b),n=a.length;if(!n)return k===0?0:Infinity;if(k<1||k>n)return Infinity;let best=Infinity;
 function split(start,left,total){if(left===0){if(start===n)best=Math.min(best,total);return;}for(let end=start;end<=n-left;end++){const group=a.slice(start,end+1),price=Math.min(...group.map(box=>group.reduce((sum,h)=>sum+Math.abs(h-box),0)));split(end+1,left-1,total+price);}}
 split(0,k,0);return best;
}
function grundy(limit){const g=Array(limit+1).fill(0);for(let n=1;n<=limit;n++){const seen=new Set();for(let r=1;r*r<=n;r++)seen.add(g[n-r*r]);while(seen.has(g[n]))g[n]++;}return g;}
let seed=1494;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n;};

test('1494 every subset and semester witness match breadth-first course-set scheduling',()=>{
 const cases=[...courseCases,...Array.from({length:24},()=>{const n=2+rand(4),edges=[];for(let a=1;a<=n;a++)for(let b=a+1;b<=n;b++)if(rand(4)===0)edges.push([a,b]);return[n,edges,1+rand(n)];})];
 for(const args of cases){const saved=JSON.stringify(args),r=course.builder(args),v=cv(r.steps.at(-1)),ref=courseOracle(args);assert.equal(r.answer,ref.answer);assert.deepEqual(v.dp,ref.byMask);assert.equal(v.plan.length,r.answer);let done=[];for(const term of v.plan){const selected=Array.from({length:args[0]},(_,i)=>i+1).filter(c=>term.take&1<<(c-1));assert.ok(selected.length>0&&selected.length<=args[2]);for(const c of selected){assert.ok(!done.includes(c));assert.ok(args[1].filter(e=>e[1]===c).every(e=>done.includes(e[0])));}done.push(...selected);}assert.equal(done.length,args[0]);assert.equal(JSON.stringify(args),saved);}
 assert.equal(course.builder(courseCases[2]).answer,3);assert.equal(course.builder(courseCases[3]).answer,4);
});
test('1494 eligibility, capacity and strict improvements are shown only on their actual Python statements',()=>{
 const r=course.builder([5,[],2]);let previous=null,over=0,rejected=0;
 for(const s of r.steps){const v=cv(s);if(v.action==='mask'){assert.equal(v.available,null);assert.equal(v.subset,null);assert.equal(v.course,null);}if(v.action==='course')assert.equal(v.eligible,null);
 if(v.action==='preCheck')assert.equal(v.eligible,(v.pre[v.course]&v.mask)===v.pre[v.course]);if(v.action==='capacity'){assert.equal(v.fits,v.count<=v.k);over+=!v.fits;}
 if(v.action==='compare'){assert.equal(v.accepted,v.before==='∞'||v.candidate<v.before);rejected+=!v.accepted;}
 if(previous?.dp&&v.dp){const changed=v.dp.flatMap((value,m)=>value===previous.dp[m]?[]:[m]);if(v.action==='write'){assert.deepEqual(changed,[v.nxt]);assert.equal(v.dp[v.nxt],v.dp[v.mask]+1);assert.equal(v.nxt,v.mask|v.subset);assert.equal(v.written[v.nxt],r.steps.indexOf(s));}else if(v.action!=='init')assert.deepEqual(changed,[]);}previous=v;
 }assert.ok(over>0&&rejected>0);
});
test('1478 every group cost, DP prefix and optimal mailbox plan match complete partition enumeration',()=>{
 const cases=[...mailCases,...Array.from({length:22},()=>{const n=1+rand(6),set=new Set();while(set.size<n)set.add(1+rand(30));return[[...set].reverse(),1+rand(n)];})];
 for(const args of cases){const saved=JSON.stringify(args),r=mail.builder(args),v=mv(r.steps.at(-1)),a=v.houses;assert.equal(r.answer,mailboxOracle(...args));for(let l=0;l<a.length;l++)for(let h=l;h<a.length;h++)assert.equal(v.cost[l][h],mailboxOracle(a.slice(l,h+1),1));v.dp.forEach((row,b)=>row.forEach((value,j)=>assert.equal(value=== '∞'?Infinity:value,mailboxOracle(a.slice(0,j),b))));
 assert.equal(v.plan.length,args[1]);assert.equal(v.plan[0].left,0);assert.equal(v.plan.at(-1).right,a.length-1);v.plan.forEach((g,j)=>{if(j)assert.equal(g.left,v.plan[j-1].right+1);assert.equal(g.position,a[Math.floor((g.left+g.right)/2)]);assert.equal(g.distance,mailboxOracle(a.slice(g.left,g.right+1),1));});assert.equal(v.plan.reduce((s,g)=>s+g.distance,0),r.answer);assert.equal(a.reduce((s,h)=>s+Math.min(...v.plan.map(g=>Math.abs(h-g.position))),0),r.answer);assert.equal(JSON.stringify(args),saved);}
});
test('1478 distance additions, unfinished cost cells and DP assignments respect line-by-line execution',()=>{
 const r=mail.builder(mailCases[0]);let previous=null;for(const s of r.steps){const v=mv(s);if(v.line===7){assert.equal(v.mid,null);assert.deepEqual(v.visited,[]);}if(v.line===16){assert.equal(v.candidate,null);assert.equal(v.accepted,null);}if(v.line===10){assert.equal(v.cost[v.left][v.right],v.visited.reduce((sum,i)=>sum+Math.abs(v.houses[i]-v.houses[v.mid]),0));assert.equal(v.costDone[v.left][v.right],null);}if(v.line===9&&v.condition===false)assert.notEqual(v.costDone[v.left][v.right],null);
 if(previous?.dp&&v.dp){const changed=v.dp.flatMap((row,b)=>row.flatMap((value,j)=>value===previous.dp[b][j]?[]:[[b,j]]));if(v.line===21){assert.deepEqual(changed,[[v.boxes,v.end]]);assert.equal(v.candidate,v.dp[v.boxes-1][v.start]+v.cost[v.start][v.end-1]);assert.equal(v.dp[v.boxes][v.end],v.candidate);}else if(v.line!==13)assert.deepEqual(changed,[]);}previous=v;}
});
test('1510 every winning state and winning move match independent Sprague-Grundy values',()=>{
 const ref=grundy(60);for(const n of stoneCases){const r=stone.builder(n),v=sv(r.steps.at(-1));assert.equal(r.answer,ref[n]!==0);assert.deepEqual(v.dp,ref.slice(0,n+1).map(x=>x!==0));assert.ok(v.known.every(Boolean));assert.equal(v.dp[0],false);for(let i=1;i<=n;i++){if(v.dp[i]){const take=v.winning[i];assert.equal(Math.sqrt(take)%1,0);assert.ok(take>=1&&take<=i);assert.equal(v.dp[i-take],false);}else for(let x=1;x*x<=i;x++)assert.equal(v.dp[i-x*x],true);}}
 assert.equal(stone.builder(2).answer,false);assert.equal(stone.builder(7).answer,false);assert.equal(stone.builder(4).answer,true);
});
test('1510 provisional False stays unknown until all moves fail, while a winning assignment settles immediately',()=>{
 for(const n of [7,17]){const r=stone.builder(n);let previous=null;for(const s of r.steps){const v=sv(s);if(v.line===4){assert.equal(v.remaining,null);assert.equal(v.square,null);assert.deepEqual(v.options,[]);}if(v.line===9){assert.equal(v.known[v.remaining],true);assert.equal(v.opponent,v.dp[v.remaining]);assert.equal(v.condition,!v.opponent);}if(previous){const changed=v.dp.flatMap((value,i)=>value===previous.dp[i]?[]:[i]);assert.deepEqual(changed,v.line===10?[v.i]:[]);v.known.forEach((known,i)=>{if(known&&!previous.known[i])assert.ok(v.line===10&&i===v.i||v.line===6&&v.condition===false&&i===v.i);});}previous=v;}}
});
const python=(process.env.PYTHON?[process.env.PYTHON]:['/opt/homebrew/bin/python3','python3']).find(p=>spawnSync(p,['-c','import sys;assert sys.version_info >= (3,10)']).status===0);
for(const [id,p,args,method,view]of [[1494,course,[courseCases[0],courseCases[2],[3,[],2]],'minNumberOfSemesters',cv],[1478,mail,[mailCases[0],mailCases[4],mailCases[5]],'minDistance',mv],[1510,stone,[[2],[7],[17]],'winnerSquareGame',sv]])test(`${id} every executed line, branch and post-statement local matches CPython`,()=>{
 const payload=args.map(a=>({code:p.code.join('\n'),method,args:a})),r=spawnSync(python,['-c',"import json,sys,runpy\nf=runpy.run_path('problems/picture-trace.py')['picture_trace']\nprint(json.dumps([json.loads(f(p)) for p in json.load(sys.stdin)]))"],{input:JSON.stringify(payload),encoding:'utf8',cwd:require('node:path').resolve(__dirname,'..'),maxBuffer:28e6});assert.equal(r.status,0,r.stderr);JSON.parse(r.stdout).forEach((ref,i)=>{const actual=p.builder(args[i]);assert.equal(actual.answer,ref.answer);assert.equal(actual.steps.length,ref.events.length);actual.steps.forEach((s,j)=>assert.deepEqual({line:s.codeLines[0],condition:view(s).condition,locals:Object.fromEntries(s.vars.map(v=>[v.name,v.value]))},{line:ref.events[j].line,condition:ref.events[j].branch,locals:ref.events[j].locals}));});
});
test('all three lessons reject invalid visual inputs and keep the official live input bounds',()=>{
 for(const args of [[0,[],1],[7,[],2],[3,[],0],[3,[],4],[3,[[1,1]],2],[3,[[1,4]],2],[3,[[1,2],[1,2]],2],[3,[[1,2],[2,1]],2],[3,[[1,2],[2,3],[3,1]],2],null,'abc'])assert.throws(()=>course.builder(args),/1494/);
 for(const args of [[[],1],[[1,1],1],[[0,2],1],[[10001],1],[[1,2],0],[[1,2],3],[Array.from({length:8},(_,i)=>i+1),1],null])assert.throws(()=>mail.builder(args),/1478/);
 for(const n of [0,-1,1.5,61,[],[1,2],true,null,'','7x'])assert.throws(()=>stone.builder(n),/1510/);
 assert.deepEqual(course.liveArgs([15,[],15]),[15,[],15]);assert.throws(()=>course.liveArgs([16,[],1]),/1494/);assert.deepEqual(mail.liveArgs([[1,2,3],1]),[[1,2,3],1]);assert.equal(mail.liveArgs([Array.from({length:100},(_,i)=>i+1),1])[0].length,100);assert.deepEqual(stone.liveArgs('100000'),[100000]);assert.throws(()=>stone.liveArgs(100001),/1510/);
});
test('full-size live Python runs support 15 courses, 100 houses and 100,000 stones',()=>{
 const cases=[{code:course.code.join('\n'),method:'minNumberOfSemesters',args:[15,Array.from({length:14},(_,i)=>[i+1,i+2]),15],expected:15},{code:mail.code.join('\n'),method:'minDistance',args:[Array.from({length:100},(_,i)=>1+i*100),1],expected:250000},{code:stone.code.join('\n'),method:'winnerSquareGame',args:[100000],expected:grundy(100000).at(-1)!==0}];
 const r=spawnSync(python,['-c',"import json,sys\nout=[]\nfor p in json.load(sys.stdin):\n ns={}\n exec(p['code'],ns)\n out.append(getattr(ns['Solution'](),p['method'])(*p['args']))\nprint(json.dumps(out))"],{input:JSON.stringify(cases),encoding:'utf8',maxBuffer:1e6});assert.equal(r.status,0,r.stderr);assert.deepEqual(JSON.parse(r.stdout),cases.map(c=>c.expected));
});
for(const [id,p,inputs,view,name,fn]of [[1494,course,courseCases,cv,'parallel-courses-1494','renderParallelCourses1494'],[1478,mail,mailCases,mv,'allocate-mailboxes-1478','renderAllocateMailboxes1478'],[1510,stone,stoneCases,sv,'stone-game-iv-1510','renderStoneGameIV1510']])test(`${id} VI/EN pictures render all source frames and preserve rewind snapshots`,()=>{
 const host={innerHTML:'',querySelectorAll:()=>[]},ctx={lang:'vi',$:()=>host,steps:[],stepIndex:0,escapeHtml:x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;')};vm.createContext(ctx);vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-'+name+'.js'),'utf8'),ctx);
 for(const input of inputs){const r=p.builder(input),saved=JSON.stringify(r);ctx.steps=r.steps;for(const lang of ['vi','en']){ctx.lang=lang;r.steps.forEach((s,j)=>{ctx.stepIndex=j;ctx[fn](s);assert.doesNotMatch(host.innerHTML,/undefined|NaN|Infinity|object Object/);assert.match(host.innerHTML,new RegExp(`data-source-line="${s.codeLines[0]}"`));assert.match(host.innerHTML,/<svg role="img"/);if(s.final&&id===1494)assert.equal((host.innerHTML.match(/data-pc-term=/g)||[]).length,r.answer);if(s.final&&id===1478)assert.equal((host.innerHTML.match(/data-mb-group=/g)||[]).length,view(s).k);});}assert.equal(JSON.stringify(r),saved);}
});
test('lazy assets, independent code themes and registry overrides are scoped to the requested lessons',()=>{
 const html=fs.readFileSync(require.resolve('../public/index.html'),'utf8'),active=html.replace(/<template[\s\S]*?<\/template>/g,''),upgrades={...require('../problems/parallel-courses-1494'),...require('../problems/allocate-mailboxes-1478')},legacy=Object.assign({},...['1000-1099','1100-1199','1200-1299','1300-1399','1400-1500'].map(g=>require('../problems/easy-'+g)));
 for(const p of Object.values(legacy))assert.equal(SUPPORTED[p.id],upgrades[p.id]||p);
 for(const [id,p,name]of [[1494,course,'parallel-courses-1494'],[1478,mail,'allocate-mailboxes-1478'],[1510,stone,'stone-game-iv-1510']]){assert.equal(p.debugMode,'line-by-line');assert.equal(typeof p.liveArgs,'function');for(const file of [name+'.css','renderer-'+name+'.js']){assert.equal(html.split(file).length-1,1);assert.ok(!active.includes(file));}for(const asset of ['trie-picture-ui.css','trie-picture-ui.js','requested-picture-lessons.css'])assert.match(html,new RegExp(asset.replaceAll('.','\\.')+'[^>]+data-problem-ids="[^"]*\\b'+id+'\\b'));}
});
