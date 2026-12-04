'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const p=require('../problems/monotonic-stack')[2736];
const cases=[[[4,3,1,2],[2,4,9,5],[[4,1],[1,3],[2,5]]],[[12,9,6,3,2],[1,2,3,4,12],[[3,3],[2,1],[10,4]]],[[9,8,7],[9,1,2],[[1,1],[8,2],[1,10]]],[[5,5,4,3],[2,2,6,1],[[5,2],[4,6],[6,1]]],[[4,3],[2,3],[[1,1],[4,2],[3,3]]],[[1],[1],[[1,1],[2,1],[1,2]]],[[1000000000,1],[1000000000,999999999],[[1000000000,1000000000],[1,999999999]]],[[4,3,1,2],[2,4,9,5],[[10,1],[1,10],[4,3]]]];
const build=([nums1,nums2,queries])=>p.builder(nums1.join(','),{nums2:nums2.join(','),queries:queries.map(q=>q.join(',')).join(';')});
const oracle=([a,b,queries])=>queries.map(([x,y])=>Math.max(-1,...a.map((value,i)=>value>=x&&b[i]>=y?value+b[i]:-1)));
const runs=cases.map(args=>({args,run:build(args)}));

test('2736 real Python agrees with a direct scan for every query, including duplicates, no matches and large coordinates',()=>{
  for(const {args,run}of runs)assert.deepEqual(run.answer,oracle(args));
  let seed=2736;const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
  for(let trial=0;trial<65;trial++){const n=1+random(8),q=1+random(8),args=[Array.from({length:n},()=>1+random(14)),Array.from({length:n},()=>1+random(14)),Array.from({length:q},()=>[1+random(17),1+random(17)])];assert.deepEqual(build(args).answer,oracle(args));}
  assert.deepEqual(runs[0].run.answer,[6,10,7]);assert.deepEqual(runs[1].run.answer,[9,14,-1]);
});

test('2736 every frame reflects the exact Python line, frontier, cursor, search and written answer',()=>{
  assert.equal(p.debugMode,'line-by-line');
  for(const {args:[a,b,queries],run}of runs){const first=JSON.stringify(run.steps[0]);let written=0;
    for(const step of run.steps){const v=step.sumQueries2736View,c=step.catalogLessonView,x=c.locals;
      assert.deepEqual(step.codeLines,[v.line]);assert.equal(p.code[v.line-1].trim(),v.source);assert.deepEqual(v.pythonLocals,x);
      assert.deepEqual(v.frontier.map(p=>[p.b,p.sum]),x.frontier??[]);assert.equal(v.pointCursor,x.point??null);assert.deepEqual(v.answers,x.answer??null);
      for(let i=1;i<v.frontier.length;i++){assert.ok(v.frontier[i-1].b<v.frontier[i].b);assert.ok(v.frontier[i-1].sum>v.frontier[i].sum);}
      for(const f of v.frontier){assert.equal(f.a,a[f.id]);assert.equal(f.b,b[f.id]);assert.equal(v.states[f.id],'frontier');}
      if(v.searching){assert.equal(v.lo,x.lo);assert.equal(v.hi,x.hi);assert.ok(v.lo>=0&&v.lo<=v.hi&&v.hi<=v.frontier.length);if(v.event==='mid'||v.event==='compare'){assert.equal(v.mid,x.mid);assert.ok(v.mid>=v.lo&&v.mid<v.hi);}}
      if(v.event==='compare')assert.equal(v.branch,v.frontier[v.mid].b<v.query[1]);
      if(v.event==='pop'){const c=v.comparison;assert.ok(c.old.b<=c.incoming.b&&c.old.sum<=c.incoming.sum);assert.ok(c.old.a>=v.query[0]&&c.incoming.a>=v.query[0]);assert.equal(v.states[c.old.id],'removed');}
      if(v.event==='discard'){const c=v.comparison;assert.ok(c.old.b>=c.incoming.b&&c.old.sum>c.incoming.sum);assert.equal(v.states[c.incoming.id],'removed');}
      if(v.event==='answer'){written++;assert.equal(v.answers[v.queryId],oracle([a,b,queries])[v.queryId]);const id=v.witnesses[v.queryId];if(id!==null){assert.ok(a[id]>=v.query[0]&&b[id]>=v.query[1]);assert.equal(a[id]+b[id],v.answers[v.queryId]);}else assert.equal(v.answers[v.queryId],-1);}
      assert.equal(v.answered.length,written);assert.equal(v.answer===null,!step.final);
    }
    assert.equal(written,queries.length);assert.equal(JSON.stringify(run.steps[0]),first);
  }
});

test('2736 preserves original query indices and can pop several frontier points for one incoming point',()=>{
  const run=runs[1].run,pops=run.steps.filter(s=>s.sumQueries2736View.event==='pop');
  assert.equal(pops.filter(s=>s.sumQueries2736View.current.id===4).length,4);
  assert.deepEqual(run.steps.filter(s=>s.sumQueries2736View.event==='answer').map(s=>s.sumQueries2736View.queryId),[2,0,1]);
  const before=run.steps.find(s=>s.sumQueries2736View.event==='query').sumQueries2736View;assert.deepEqual(before.answered,[]);assert.deepEqual(before.answers,[-1,-1,-1]);
});

test('2736 renderer handles every Python frame in both languages and navigation points to real events',()=>{
  const host={innerHTML:'',querySelectorAll:()=>[]},context=vm.createContext({lang:'vi',$:()=>host,steps:runs[0].run.steps,stepIndex:0});
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-maximum-sum-queries-2736.js'),'utf8'),context);
  for(const language of ['vi','en']){context.lang=language;for(const {run}of runs)for(const step of run.steps){context.renderSumQueries2736Pictures(step);assert.match(host.innerHTML,/q2736-plot/);assert.match(host.innerHTML,/q2736-frontier/);assert.match(host.innerHTML,new RegExp(`L${step.sumQueries2736View.line}<`));assert.doesNotMatch(host.innerHTML,/NaN|undefined|Infinity/);assert.equal(host.innerHTML.includes('class="q2736-result"'),step.final);}}
  for(const event of ['point','frontier','compare','answer','done']){const next=context.sumQueries2736Next(event);assert.ok(next>context.stepIndex);context.stepIndex=next;const v=context.steps[next].sumQueries2736View;assert.ok(event==='done'?v.final:event==='frontier'?['pop','push','discard'].includes(v.event):v.event===event);}
});

test('2736 builder and live editor share validated argument order, bounds and visual limits',()=>{
  assert.deepEqual(p.liveArgs('4,3,1,2',{nums2:'2,4,9,5',queries:'4,1;1,3;2,5'}),cases[0]);
  for(const [input,params]of [['',{nums2:''}],['1,2',{nums2:'1'}],['0',{nums2:'1',queries:'1,1'}],['1.2',{nums2:'1',queries:'1,1'}],['1',{nums2:'1000000001',queries:'1,1'}],['1',{nums2:'1',queries:'1'}],['1',{nums2:'1',queries:'1,1,2'}],[Array(13).fill(1),{nums2:Array(13).fill(1),queries:[[1,1]]}],['1',{nums2:'1',queries:Array.from({length:13},()=>[1,1])}]])for(const fn of [p.builder,p.liveArgs])assert.throws(()=>fn(input,params),/2736/);
  const args=[Array(12).fill(2),Array(12).fill(3),Array.from({length:12},(_,i)=>[i+1,i+1])];assert.deepEqual(build(args).answer,oracle(args));
});
