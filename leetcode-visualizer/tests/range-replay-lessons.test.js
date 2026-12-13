'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const lessons=require('../problems/range-replay-lessons'),{runTrace}=require('../problems/wasm-picture-trace');
const expected={2424:[null,0,null,1,null,3],3410:7,3477:1,3479:1,3480:9,3501:[4,3,1,1],3515:[8,10,2],3520:2,3525:[2,2,2],3569:[3,4],3605:1,3624:[3,1,0],3691:12,3719:5,3721:5,3737:5,3739:5,3762:[1,2],3768:0,3777:[0,2],3841:[true,false]};
const renderer=vm.createContext({});vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-range-replay.js'),'utf8'),renderer);
const solve=(id,input)=>lessons[id].builder(JSON.stringify(input)).answer;
const prime=x=>{if(x<2)return false;for(let i=2;i*i<=x;i++)if(x%i===0)return false;return true;};
const gcd=(a,b)=>{while(b)[a,b]=[b,a%b];return a;};
function allRanges(nums,fn){const out=[];for(let l=0;l<nums.length;l++)for(let r=l;r<nums.length;r++)out.push(fn(nums.slice(l,r+1),l,r));return out;}
function maxSum(nums){return Math.max(...allRanges(nums,a=>a.reduce((s,v)=>s+v,0)));}
function fruit(fruits,baskets){const used=new Set();let unplaced=0;for(const f of fruits){const j=baskets.findIndex((b,j)=>b>=f&&!used.has(j));if(j<0)unplaced++;else used.add(j);}return unplaced;}
function balanced(nums){return Math.max(0,...allRanges(nums,a=>new Set(a.filter(x=>x%2===0)).size===new Set(a.filter(x=>x%2)).size?a.length:0));}
function majority(nums,target){return allRanges(nums,a=>a.filter(x=>x===target).length*2>a.length?1:0).reduce((a,b)=>a+b,0);}
function inversions(nums){let count=0;for(let i=0;i<nums.length;i++)for(let j=i+1;j<nums.length;j++)if(nums[i]>nums[j])count++;return count;}
function bruteStability(nums,maxC){let best=nums.length;for(let mask=0;mask<1<<nums.length;mask++){if(mask.toString(2).replaceAll('0','').length>maxC)continue;const a=nums.map((v,i)=>mask>>i&1?1:v);best=Math.min(best,Math.max(0,...allRanges(a,a=>a.reduce(gcd,0)>=2?a.length:0)));}return best;}
function tradeOracle(s,queries){return queries.map(([l,r])=>{const part='1'+s.slice(l,r+1)+'1';let best=part.split('1').length-1;for(let i=1;i<part.length-1;i++){if(part[i]!=='1'||part[i-1]!=='0')continue;let end=i;while(part[end]==='1')end++;if(part[end]!=='0')continue;const a=[...part];for(let j=i;j<end;j++)a[j]='0';for(let j=1;j<a.length-1;j++){if(a[j]!=='0'||a[j-1]!=='1')continue;let k=j;while(a[k]==='0')k++;if(a[k]!=='1')continue;const b=[...a];for(let q=j;q<k;q++)b[q]='1';best=Math.max(best,b.filter(c=>c==='1').length);}}return s.split('1').length-1-(part.split('1').length-1)+best;});}

for(const[id,p]of Object.entries(lessons))test(`${id}: default, exact Python locals, immutable snapshots and bilingual diagrams`,()=>{
  const run=p.builder(p.defaultInput),saved=JSON.stringify(run);
  assert.deepEqual(run.answer,expected[id]);assert.equal(p.debugMode,'line-by-line');
  const args=p.liveArgs(p.defaultInput),method=p.code.join('\n').match(/class Solution:[\s\S]*?def (\w+)\(self/)[1];
  const trace=runTrace({code:p.code.join('\n'),method,args,stateClasses:['Fenwick','RangeAdd','LUPrefix','SegmentTree'],objectClasses:['Fenwick','RangeAdd','SegmentTree'],sequenceClasses:['SortedList'],packages:Number(id)===3569?['sortedcontainers']:[]});
  assert.equal(run.steps.length,trace.events.length);
  run.steps.forEach((step,i)=>{
    const v=step.rangeReplay,r=trace.events[i];assert.deepEqual(step.codeLines,[r.line]);assert.equal(v.source,p.code[r.line-1].trim());
    assert.deepEqual(step.vars,Object.entries(r.locals).map(([name,value])=>({name,value})));
    for(const lang of ['en','vi']){const html=renderer.rangeReplayHTML(v,lang);assert.match(html,new RegExp(`data-rr-id="${id}"`));assert.doesNotMatch(html,/undefined|NaN|object Object/);assert.match(html,/rr-cells|<svg/);}
  });
  assert.equal(run.steps.filter(s=>s.final).length,1);assert.deepEqual(run.steps.at(-1).rangeReplay.answer,run.answer);assert.equal(JSON.stringify(run),saved);
});

test('3410, fruits, balanced, majority, stability, inversion and top-k agree with exhaustive small cases',()=>{
  let seed=3410;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
  for(let trial=0;trial<15;trial++){
    const n=1+rand(7),nums=Array.from({length:n},()=>1+rand(6)),signed=nums.map(x=>x-4),k=1+rand(n),target=1+rand(6);
    const best=Math.max(maxSum(signed),...[...new Set(signed)].map(x=>signed.filter(v=>v!==x)).filter(a=>a.length).map(maxSum));
    assert.equal(solve(3410,{nums:signed}),best);
    const baskets=Array.from({length:n},()=>1+rand(6));for(const id of[3477,3479])assert.equal(solve(id,{fruits:nums,baskets}),fruit(nums,baskets));
    for(const id of[3719,3721])assert.equal(solve(id,{nums}),balanced(nums));
    for(const id of[3737,3739])assert.equal(solve(id,{nums,target}),majority(nums,target));
    assert.equal(solve(3605,{nums,maxC:k-1}),bruteStability(nums,k-1));
    const window=Array.from({length:n-k+1},(_,i)=>inversions(nums.slice(i,i+k)));assert.equal(solve(3768,{nums,k}),Math.min(...window));
    const values=allRanges(nums,a=>Math.max(...a)-Math.min(...a)).sort((a,b)=>b-a);assert.equal(solve(3691,{nums,k}),values.slice(0,k).reduce((a,b)=>a+b,0));
    const diffs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(nums[i]>nums[j])diffs.push(nums[i]-nums[j]);diffs.sort((a,b)=>a-b);
    assert.equal(solve(3520,{nums,k}),diffs[k-1]??-1);
  }
});
test('3480 handles repeated conflicting pairs and exactly one removal',()=>{
  for(const input of[{n:4,conflictingPairs:[[2,3],[1,4]]},{n:5,conflictingPairs:[[1,2],[2,5],[3,5]]},{n:3,conflictingPairs:[[1,2],[1,2]]},{n:2,conflictingPairs:[[1,2]]}]){
    const {n,conflictingPairs:p}=input;const counts=p.map((_,skip)=>{let count=0;for(let l=1;l<=n;l++)for(let r=l;r<=n;r++)if(p.every(([a,b],i)=>i===skip||!(l<=a&&a<=r&&l<=b&&b<=r)))count++;return count;});
    assert.equal(solve(3480,input),Math.max(...counts));
  }
});
test('3501 both source algorithms agree with legal two-stage trades and independent queries',()=>{
  for(const s of['0','1','01','0100','1000100','01010','000111000','1010101']){
    const queries=[];for(let l=0;l<s.length&&queries.length<8;l++)for(let r=l;r<s.length&&queries.length<8;r++)queries.push([l,r]);
    const input=JSON.stringify({s,queries}),expected=tradeOracle(s,queries);
    assert.deepEqual(lessons[3501].builder(input).answer,expected);assert.deepEqual(lessons[3501].builder2(input).answer,expected);
  }
});
test('3525 updates persist, k=1, zeros modulo k and arbitrary suffix endpoints use exact products',()=>{
  for(const k of[1,2,3,5]){
    const nums=[1,2,5,7],queries=[[2,3,0,0],[0,8,1,k-1],[1,5,0,1%k]],a=[...nums],expected=[];
    for(const[i,value,start,x]of queries){a[i]=value;let product=1n,count=0;for(let end=start;end<a.length;end++){product*=BigInt(a[end]);if(product%BigInt(k)===BigInt(x))count++;}expected.push(count);}
    assert.deepEqual(solve(3525,{nums,k,queries}),expected);
  }
});
test('3569 prime occurrences and 3762 persistent median queries agree with literal splits/ranges',()=>{
  for(const nums of[[2,1,3,1,2],[1,1,1],[2,2],[2,3,5,7],[4,6,8,9]]){
    const queries=[[0,3],[1,2],[0,1]],a=[...nums],expected=[];for(const[i,v]of queries){a[i]=v;expected.push(Math.max(...Array.from({length:a.length-1},(_,j)=>new Set(a.slice(0,j+1).filter(prime)).size+new Set(a.slice(j+1).filter(prime)).size)));}
    assert.deepEqual(solve(3569,{nums,queries}),expected);
  }
  for(const[nums,k]of[[[1,4,7],3],[[1,2,4],2],[[5],9],[[10,4,16,7],3]]){
    const queries=[[0,nums.length-1],[0,0]],expected=queries.map(([l,r])=>{const a=nums.slice(l,r+1);if(a.some(v=>v%k!==a[0]%k))return-1;return Math.min(...a.map(m=>a.reduce((s,v)=>s+Math.abs(v-m)/k,0)));});
    assert.deepEqual(solve(3762,{nums,k,queries}),expected);
  }
});
test('3624 handles the 1 base case, large exact integers and repeated changes',()=>{
  const nums=[1,7,1e15],queries=[[1,0,2,0],[2,0,3],[1,0,1,2],[2,1,1],[1,0,2,1]],a=[...nums],expected=[];
  const depth=n=>{let d=0;while(n!==1){n=n.toString(2).replaceAll('0','').length;d++;}return d;};
  for(const q of queries)if(q[0]===2)a[q[1]]=q[2];else expected.push(a.slice(q[1],q[2]+1).filter(v=>depth(v)===q[3]).length);
  assert.deepEqual(solve(3624,{nums,queries}),expected);
});
test('3515 supports either orientation of an update, repeated edge changes and root queries',()=>{
  const input={n:4,edges:[[1,2,2],[1,3,4],[3,4,1]],queries:[[2,1],[2,4],[1,4,3,7],[2,4],[1,3,4,3],[2,2],[2,4]]};
  assert.deepEqual(solve(3515,input),[0,5,11,2,7]);
  assert.deepEqual(solve(3515,{n:1,edges:[],queries:[[2,1]]}),[0]);
});
test('3841 path parity uses the LCA once, supports updates and a one-node tree',()=>{
  assert.deepEqual(solve(3841,{n:4,edges:[[0,1],[0,2],[0,3]],s:'abca',queries:['query 1 2','update 0 b','query 2 3','update 3 a','query 1 3']}),[false,false,true]);
  assert.deepEqual(solve(3841,{n:1,edges:[],s:'a',queries:['query 0 0','update 0 z','query 0 0']}),[true,true]);
});
test('3777 counts equal adjacent boundaries without mutating the string during queries',()=>{
  for(const s of['A','ABBA','AAAA','BABA']){
    const queries=[[2,0,s.length-1],[1,0],[2,0,s.length-1],[1,s.length-1],[2,0,s.length-1]],a=[...s],expected=[];
    for(const q of queries)if(q[0]===1)a[q[1]]=a[q[1]]==='A'?'B':'A';else expected.push(a.slice(q[1]+1,q[2]+1).filter((c,i)=>c===a[q[1]+i]).length);
    assert.deepEqual(solve(3777,{s,queries}),expected);
  }
});
test('2424 longest never skips holes, including reverse uploads and repeated longest calls',()=>{
  assert.deepEqual(solve(2424,{n:3,operations:[['upload',3],['longest'],['upload',2],['longest'],['upload',1],['longest'],['longest']]}),[null,0,null,0,null,3,3]);
});
test('all lessons reject invalid input before running Python',()=>{
  for(const p of Object.values(lessons)){assert.throws(()=>p.builder('{broken'),RangeError);assert.throws(()=>p.builder('{}'),RangeError);}
  for(const [id,input]of[[3477,{fruits:[1,2],baskets:[3]}],[3480,{n:3,conflictingPairs:[[1,1]]}],[3515,{n:3,edges:[[1,2,1],[2,1,2]],queries:[[2,2]]}],[3624,{nums:[0],queries:[[1,0,0,0]]}],[3768,{nums:[1,2],k:3}],[3841,{n:1,edges:[],s:'aa',queries:['query 0 0']}],[2424,{n:2,operations:[['upload',1],['upload',1]]}]])assert.throws(()=>solve(id,input),RangeError);
});
