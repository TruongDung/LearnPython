'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const p=require('../problems/binary-search')[1201];
function enumerate(n,a,b,c){for(let value=1,rank=0;;value++)if(value%a===0||value%b===0||value%c===0)if(++rank===n)return value;}
function gcd(a,b){while(b)[a,b]=[b,a%b];return a;}
function lcm(a,b){return a/gcd(a,b)*b;}
function exactCount(x,a,b,c){[a,b,c]=[a,b,c].map(BigInt);x=BigInt(x);return Number(x/a+x/b+x/c-x/lcm(a,b)-x/lcm(a,c)-x/lcm(b,c)+x/lcm(lcm(a,b),c));}
const cases=[[3,2,3,5],[5,2,3,5],[5,2,2,2],[1,1,1,1],[1,7,11,13],[12,2,4,8],[15,4,6,9],[1,1000000,1000000,1000000],[1000000,999979,999983,1000000]];
const runs=cases.map(([n,a,b,c])=>({n,a,b,c,run:p.builder([n],{a,b,c})}));

test('1201 real Python returns the nth distinct multiple, including identical/dividing divisors and large LCMs',()=>{
  for(const {n,a,b,c,run}of runs){if(n<100)assert.equal(run.answer,enumerate(n,a,b,c));assert.ok(exactCount(run.answer-1,a,b,c)<n);assert.ok(exactCount(run.answer,a,b,c)>=n);}
  for(let trial=0;trial<45;trial++){const n=trial%12+1,a=trial%5+1,b=(trial*3)%7+1,c=(trial*7)%9+1;assert.equal(p.builder([n],{a,b,c}).answer,enumerate(n,a,b,c));}
});

test('1201 every frame matches the executed Python line, scope, bounds, count arithmetic and branch',()=>{
  assert.equal(p.debugMode,'line-by-line');
  for(const {n,a,b,c,run}of runs){let stage=0,previousMid=null;const first=JSON.stringify(run.steps[0]);
    for(const step of run.steps){const v=step.ugly1201View,k=step.catalogLessonView,main=k.frames.find(f=>f.name==='nthUglyNumber').locals;
      assert.deepEqual(step.codeLines,[v.line]);assert.equal(p.code[v.line-1].trim(),v.source);assert.equal(v.scope,k.frames.at(-1).name);
      assert.deepEqual(v.pythonLocals,k.locals);assert.equal(v.lo,main.lo??null);assert.equal(v.hi,main.hi??null);assert.equal(v.mid,main.mid??null);
      if(v.event==='mid'){assert.equal(v.mid,Math.floor((v.lo+v.hi)/2));stage=0;previousMid=v.mid;assert.equal(v.count,null);}
      if(v.event==='add')stage=3;if(v.event==='subtract')stage=6;if(v.event==='restore')stage=7;
      if(!step.final)assert.equal(v.stage,stage);
      if(v.scope==='count'){
        assert.equal(v.pythonLocals.x,previousMid);assert.equal(v.total,v.pythonLocals.total);
        assert.equal(v.total,v.terms.slice(0,v.stage).reduce((sum,t)=>sum+(t.sign==='+'?t.value:-t.value),0));
      }
      if(v.event==='count')assert.equal(v.count,exactCount(v.mid,a,b,c));
      if(v.event==='decision')assert.equal(v.branch,v.count>=n);
      if(v.event==='move'){const h=v.history.at(-1);assert.ok(v.lo<=v.hi);assert.equal(v.lo,v.count>=n?h.lo:v.mid+1);assert.equal(v.hi,v.count>=n?v.mid:h.hi);assert.ok(v.hi-v.lo<h.hi-h.lo);}
      if(step.final){assert.equal(v.answer,run.answer);assert.equal(v.evaluationX,run.answer);assert.equal(v.total,exactCount(run.answer,a,b,c));assert.equal(v.total,v.terms.reduce((sum,t)=>sum+(t.sign==='+'?t.value:-t.value),0));assert.ok(v.proof.before<n&&v.proof.at>=n);}
      else assert.equal(v.answer,null);
    }
    assert.equal(JSON.stringify(run.steps[0]),first);
  }
});

test('1201 triple LCM remains exact in debug even beyond JSON safe integer precision',()=>{
  const {a,b,c,run}=runs.at(-1),abc=lcm(lcm(BigInt(a),BigInt(b)),BigInt(c)).toString();
  assert.ok(BigInt(abc)>BigInt(Number.MAX_SAFE_INTEGER));
  for(const step of run.steps.filter(s=>s.ugly1201View.lcms.abc!==null)){
    assert.equal(step.ugly1201View.lcms.abc,abc);assert.equal(step.vars.find(v=>v.name==='abc').value,abc);
  }
});

test('1201 renderer handles every trace state in VI/EN and exposes line, count stages and actual final proof',()=>{
  const host={innerHTML:'',querySelectorAll:()=>[]},context=vm.createContext({lang:'vi',$:()=>host,steps:runs[0].run.steps,stepIndex:0});
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-ugly-number-iii-1201.js'),'utf8'),context);
  for(const language of ['vi','en']){context.lang=language;for(const {run}of runs)for(const step of run.steps){context.renderUgly1201Pictures(step);assert.match(host.innerHTML,/u1201-range|u1201-wait/);assert.match(host.innerHTML,/u1201-terms/);assert.match(host.innerHTML,new RegExp(`L${step.ugly1201View.line} ·`));assert.doesNotMatch(host.innerHTML,/NaN|undefined|Infinity/);assert.equal(host.innerHTML.includes('class="u1201-result"'),step.final);}}
  context.renderUgly1201Pictures(runs[1].run.steps.find(s=>s.ugly1201View.event==='count'&&s.ugly1201View.mid===6));
  assert.match(host.innerHTML,/overlap-2/);assert.match(host.innerHTML,/data-u1201-number="6"/);assert.match(host.innerHTML,/−1<small>AB/);
  for(const event of ['mid','count','move','done']){const next=context.ugly1201Next(event);assert.ok(next>context.stepIndex);context.stepIndex=next;assert.ok(event==='done'?context.steps[next].final:context.steps[next].ugly1201View.event===event);}
});

test('1201 visual limits and live editor use the same validated argument order',()=>{
  assert.deepEqual(p.liveArgs([3],{a:2,b:3,c:5}),[3,2,3,5]);assert.deepEqual(p.liveArgs([3]),[3,2,3,5]);
  for(const [input,params]of [[[0],{}],[[1.5],{}],[[1,2],{}],[[1000001],{}],[[1],{a:-1}],[[1],{b:1000001}],[[1],{c:NaN}]])for(const fn of [p.builder,p.liveArgs])assert.throws(()=>fn(input,params),/1201/);
});
