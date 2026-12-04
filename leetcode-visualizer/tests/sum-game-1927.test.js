'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const p=require('../problems/string')[1927];
const samples=['1?2?','?3295???','12?0','5023','?0?0','25??','??','00','09','9?','?9','????','0?9?','99??','??99','??????','123456'];
const runs=samples.map(input=>({input,run:p.builder(input)}));
const memo=new Map();
function minimax(left,right,diff,alice=true){
  if(!left&&!right)return diff!==0;
  const key=[left,right,diff,alice].join(',');if(memo.has(key))return memo.get(key);
  for(const side of [0,1])if(side?right:left)for(let digit=0;digit<=9;digit++){
    const wins=minimax(left-(side===0?1:0),right-(side===1?1:0),diff+(side===0?digit:-digit),!alice);
    if(wins===alice){memo.set(key,alice);return alice;}
  }
  memo.set(key,!alice);return !alice;
}
function oracle(input){const half=input.length/2;let l=0,r=0,diff=0;[...input].forEach((ch,i)=>{if(ch==='?'){if(i<half)l++;else r++;}else diff+=(i<half?1:-1)*Number(ch);});return minimax(l,r,diff);}

test('1927 actual Python formula agrees with optimal minimax play, including odd moves, unequal ? counts and no moves',()=>{
  for(const {input,run}of runs)assert.equal(run.answer,oracle(input),input);
  for(let mask=0;mask<81;mask++){let k=mask;const input=Array.from({length:4},()=>{const ch='01?'[k%3];k=Math.floor(k/3);return ch;}).join('');assert.equal(p.builder(input).answer,oracle(input),input);}
  assert.equal(p.builder('?3295???').answer,false);assert.equal(p.builder('25??').answer,true);
});
test('1927 each picture follows its executed line and counts only cells whose addition has happened',()=>{
  assert.equal(p.debugMode,'line-by-line');
  for(const {input,run}of runs){const first=JSON.stringify(run.steps[0]);for(const step of run.steps){const v=step.sumGame1927View,c=step.catalogLessonView;
    assert.deepEqual(step.codeLines,[v.line]);assert.equal(v.source,p.code[v.line-1].trim());assert.deepEqual(v.locals,c.locals);
    let ls=0,rs=0,lq=0,rq=0;for(const i of v.scanned){if(input[i]==='?'){if(i<v.half)lq++;else rq++;}else if(i<v.half)ls+=Number(input[i]);else rs+=Number(input[i]);}
    if(v.leftSum!==null){assert.equal(v.leftSum,ls);assert.equal(v.rightSum,rs);}if(v.leftQ!==null){assert.equal(v.leftQ,lq);assert.equal(v.rightQ,rq);}
    if(v.questions!==null){assert.equal(v.questions,lq+rq);assert.equal(v.scanned.length,input.length);}
    if(v.fixed2!==null)assert.equal(v.fixed2,2*(ls-rs));if(v.swing2!==null)assert.equal(v.swing2,9*(rq-lq));
    assert.equal(v.answer,step.final?run.answer:null);if(!step.final||run.answer)assert.deepEqual(v.pairs,[]);
    if(step.final&&v.questions%2){assert.equal(v.answer,true);assert.equal(v.fixed2,null);assert.equal(v.swing2,null);}
  }assert.equal(JSON.stringify(run.steps[0]),first);}
});
test('1927 Bob demonstration pairs every ? once and forces a tie for either Alice choice of cell and all digits',()=>{
  for(const {input,run}of runs.filter(r=>!r.run.answer)){const v=run.steps.at(-1).sumGame1927View,indices=v.pairs.flatMap(p=>p.cells);assert.equal(indices.length,v.questions);assert.equal(new Set(indices).size,indices.length);assert.ok(indices.every(i=>input[i]==='?'));
    for(let trial=0;trial<20;trial++){const chars=[...input];for(let i=0;i<v.pairs.length;i++){const pair=v.pairs[i],d=(trial+i*3)%10,[a,b]=(trial+i)%2?[...pair.cells].reverse():pair.cells;chars[a]=String(d);chars[b]=String(pair.kind==='mirror'?d:9-d);assert.equal(pair.kind==='mirror',Math.floor(a/v.half)!==Math.floor(b/v.half));}const left=chars.slice(0,v.half).reduce((s,c)=>s+Number(c),0),right=chars.slice(v.half).reduce((s,c)=>s+Number(c),0);assert.equal(left,right,input);}
  }
});
test('1927 every trace renders in both languages without predicting the winner, and jump controls seek actual source events',()=>{
  const host={innerHTML:'',querySelectorAll:()=>[]},context=vm.createContext({lang:'vi',$:()=>host,steps:runs[0].run.steps,stepIndex:0});
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-sum-game-1927.js'),'utf8'),context);
  for(const lang of ['vi','en']){context.lang=lang;for(const {run}of runs)for(const step of run.steps){context.renderSumGame1927Pictures(step);assert.match(host.innerHTML,/sg1927-halves/);assert.match(host.innerHTML,new RegExp(`L${step.sumGame1927View.line}<`));assert.doesNotMatch(host.innerHTML,/NaN|undefined|Infinity|\[object Object\]/);assert.equal(host.innerHTML.includes('sg1927-result '),step.final);assert.equal(host.innerHTML.includes('data-sg1927-digit'),step.final&&!run.answer&&step.sumGame1927View.questions>0);}}
  for(const kind of ['count','rule','done']){const next=context.sumGame1927Next(kind);assert.ok(next>context.stepIndex);context.stepIndex=next;}
});
test('1927 rejects invalid input without silently discarding characters and supports the visual boundary',()=>{
  for(const input of ['', '?', '123','?0x0',' ?0','00\n','0'.repeat(66),null,42])for(const fn of [p.builder,p.liveArgs])assert.throws(()=>fn(input),/1927/);
  const input='?'.repeat(64),run=p.builder(input);assert.equal(run.answer,false);assert.equal(run.steps.at(-1).sumGame1927View.pairs.length,32);assert.deepEqual(p.liveArgs(input),[input]);
});
