'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const lesson=require('../problems/easy-1200-1299')[1202];
const samples=[['dcab',[[0,3],[1,2]]],['dcab',[[0,3],[1,2],[0,2]]],['cba',[[0,1],[1,2]]],['dcab',[]],['a',[]],['a',[[0,0]]],['baba',[[0,2],[1,3],[0,1],[0,1]]],['zyxwv',[[0,1],[1,2],[2,3],[3,4],[0,4]]]];
const runs=samples.map(args=>({args,run:lesson.builder(JSON.stringify(args))}));
function reachable(s,pairs){const visited=new Set([s]),queue=[s];for(let k=0;k<queue.length;k++)for(const [a,b]of pairs){const chars=[...queue[k]];[chars[a],chars[b]]=[chars[b],chars[a]];const next=chars.join('');if(!visited.has(next)){visited.add(next);queue.push(next);}}return [...visited].sort()[0];}
function components(n,pairs){const adj=Array.from({length:n},()=>[]);for(const [a,b]of pairs){adj[a].push(b);adj[b].push(a);}const seen=new Set(),out=[];for(let i=0;i<n;i++){if(seen.has(i))continue;const q=[i];seen.add(i);for(let k=0;k<q.length;k++)for(const j of adj[q[k]])if(!seen.has(j)){seen.add(j);q.push(j);}out.push(q.sort((a,b)=>a-b));}return out;}

test('1202: real trace agrees with all reachable swap strings, including bridges, duplicates and no pairs',()=>{
  for(const {args:[s,pairs],run}of runs){assert.equal(run.answer,reachable(s,pairs));assert.equal(run.steps.at(-1).swaps1202View.answer,run.answer);}
  assert.equal(runs[0].run.answer,'bacd');assert.equal(runs[1].run.answer,'abcd');assert.equal(runs[3].run.answer,'dcab');
});

test('1202: each picture follows its exact Python line, nested call and current parent/output state',()=>{
  for(const {args:[s,pairs],run}of runs){let sorts=0,placements=0;const initial=JSON.stringify(run.steps[0].swaps1202View);
    for(const step of run.steps){const v=step.swaps1202View,c=step.catalogLessonView,main=c.frames.find(f=>f.name==='smallestStringWithSwaps').locals;
      assert.deepEqual(step.codeLines,[v.line]);assert.equal(lesson.code[v.line-1].trim(),v.source);
      assert.deepEqual(v.parent,c.locals.parent);assert.equal(v.scope,c.frames.at(-1).name);
      assert.deepEqual(v.groups.map(g=>g.indices),components(s.length,pairs.slice(0,v.processed)));
      assert.deepEqual(v.output,main.answer??null);assert.equal(v.answer,step.final?run.answer:null);
      if(v.event==='sort')sorts++;if(v.event==='place')placements++;
      assert.equal(v.sortedGroups.length,sorts);assert.equal(v.placed.length,placements);
      if(!sorts)assert.equal(v.letters,null);
      if(v.event==='select-group')assert.equal(v.letters,null,'no preview of a future sorted list');
      if(v.find){assert.equal(v.find.node,c.locals.i);assert.equal(v.parent[v.find.path.at(-1)],v.find.path.at(-1));if(v.event==='root')assert.equal(v.find.root,c.returned);}
      if(v.event==='place'){assert.equal(v.change.after,main.ch);assert.equal(v.activeIndex,main.i);}
    }
    assert.equal(JSON.stringify(run.steps[0].swaps1202View),initial,'later frames never mutate earlier snapshots');
  }
});

test('1202: renderer works at every source line in both languages and navigation seeks real trace events',()=>{
  const host={innerHTML:'',querySelectorAll:()=>[]};let rendered=0,stopped=0;
  const context=vm.createContext({lang:'vi',$:()=>host,steps:runs[0].run.steps,stepIndex:0,stopPlay:()=>stopped++,renderStep:()=>rendered++});
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-smallest-string-swaps-1202.js'),'utf8'),context);
  for(const lang of ['vi','en']){context.lang=lang;for(const {run}of runs)for(const step of run.steps){context.renderSmallestStringSwaps1202View(step);assert.match(host.innerHTML,/ss1202-graph/);assert.match(host.innerHTML,/ss1202-groups/);assert.match(host.innerHTML,new RegExp(`L${step.swaps1202View.line} ·`));assert.doesNotMatch(host.innerHTML,/undefined|NaN|Infinity/);assert.equal(host.innerHTML.includes('ss1202-result'),step.final);}}
  for(const kind of ['union','sort','place','done']){context.swaps1202Jump(kind);const step=context.steps[context.stepIndex];assert.ok(kind==='done'?step.final:step.swaps1202View.event===kind);}
  assert.equal(rendered,4);assert.equal(stopped,4);
});

test('1202: builder and live editor reject invalid indices/oversized input consistently',()=>{
  for(const args of [['',[]],['Ab',[]],['ab',[[0,2]]],['ab',[[0,-1]]],['ab',[[0,1.5]]],['ab',[[0]]],['a'.repeat(19),[]],['ab',Array.from({length:37},()=>[0,1])]])for(const parse of [lesson.builder,lesson.liveArgs])assert.throws(()=>parse(JSON.stringify(args)),/1202/);
  for(const {args}of runs)assert.deepEqual(lesson.liveArgs(JSON.stringify(args)),args);
});

test('1202: visual bounds allow 18 letters and 36 pairs without merging unrelated component colors',()=>{
  const s='rqponmlkjihgfedcba',pairs=Array.from({length:36},(_,i)=>[i%17,(i%17)+1]);
  const run=lesson.builder(JSON.stringify([s,pairs]));
  assert.equal(run.answer,[...s].sort().join(''));assert.equal(run.steps.at(-1).swaps1202View.processed,36);
  const host={innerHTML:'',querySelectorAll:()=>[]},context=vm.createContext({lang:'vi',$:()=>host});
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-smallest-string-swaps-1202.js'),'utf8'),context);
  context.renderSmallestStringSwaps1202View(run.steps[0]);
  const colors=[...host.innerHTML.matchAll(/class="ss1202-group " style="--group:([^\"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(colors).size,18);
});
