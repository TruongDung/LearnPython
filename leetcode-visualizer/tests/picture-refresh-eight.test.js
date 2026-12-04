'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const all={...require('../problems/easy-1400-1500'),...require('../problems/easy-1501-1599')},ids=[1446,1451,1455,1507,1508,1509,1511,1512];
const build=(id,args)=>all[id].builder(JSON.stringify(args));
const scenarios={1446:[['leetcode'],['abbcccddddeeeeedcba'],['a'],['aaaa'],['ababab']],1451:[['Leetcode is cool'],['Keep calm and code on'],['To be or not to be'],['A a a aa'],['One']],1455:[['i love eating burger','burg'],['i love eating burger','urg'],['burg burger bur','bur'],['a aa aaa','aaaa'],['aba ab','ab'],['abc abd','abd']],1507:[['20th Oct 2052'],['3rd Jun 2020'],['1st Jan 2000'],['29th Feb 2000']],1508:[[[1,2,3,4],4,1,5],[[2,2,2],3,2,5],[[1],1,1,1],[[1000000000,1000000000],2,1,3]],1509:[[[5,3,2,4]],[[1,5,0,10,14]],[[6,6,0,1,1,4,6]],[[-100,0,1,2,100]],[[1]]],1511:[JSON.parse(all[1511].defaultInput),[[{customer_id:1,name:'A'},{customer_id:2,name:'B'}],[{product_id:1,price:50}],[{customer_id:1,product_id:1,order_date:'2020-06-01',quantity:2},{customer_id:1,product_id:1,order_date:'2020-07-01',quantity:2},{customer_id:2,product_id:1,order_date:'2020-08-01',quantity:10}]],[[{customer_id:1,name:'A'}],[{product_id:1,price:99},{product_id:2,price:100}],[{customer_id:1,product_id:1,order_date:'2020-06-01',quantity:1},{customer_id:1,product_id:2,order_date:'2020-07-01',quantity:1}]],[[{customer_id:1,name:'A'}],[{product_id:1,price:1}],[]]],1512:[[[1,2,3,1,1,3]],[[1,1,1,1]],[[1,2,3]],[[7]],[[1000000000,1000000000]]]},runs=[];
for(const id of ids)for(const args of scenarios[id])runs.push({id,args,run:build(id,args)});
function power(s){let best=0;for(let i=0;i<s.length;i++)for(let j=i+1;j<=s.length;j++)if(new Set(s.slice(i,j)).size===1)best=Math.max(best,j-i);return best;}
function arrange(s){const w=s.toLowerCase().split(' ').map((word,i)=>({word,i})).sort((a,b)=>a.word.length-b.word.length||a.i-b.i).map(p=>p.word).join(' ');return w[0].toUpperCase()+w.slice(1);}
function sums(nums,left,right){const out=[];for(let i=0;i<nums.length;i++)for(let j=i;j<nums.length;j++)out.push(nums.slice(i,j+1).reduce((a,b)=>a+b,0));out.sort((a,b)=>a-b);return Number(out.slice(left-1,right).reduce((s,n)=>s+BigInt(n),0n)%1000000007n);}
function gap(nums){if(nums.length<=4)return 0;let best=Infinity;for(let mask=0;mask<2**nums.length;mask++){const kept=nums.filter((_,i)=>mask&(1<<i));if(kept.length>=nums.length-3)best=Math.min(best,Math.max(...kept)-Math.min(...kept));}return best;}
function pairs(nums){let out=0;for(let i=0;i<nums.length;i++)for(let j=i+1;j<nums.length;j++)if(nums[i]===nums[j])out++;return out;}
function spending(customers,products,orders){return customers.filter(c=>['2020-06','2020-07'].every(month=>orders.filter(o=>o.customer_id===c.customer_id&&o.order_date.slice(0,7)===month).reduce((total,o)=>total+products.find(p=>p.product_id===o.product_id).price*o.quantity,0)>=100));}

test('1446: longest uniform substring agrees with exhaustive substring checks',()=>{
  for(const {args,run}of runs.filter(r=>r.id===1446))assert.equal(run.answer,power(args[0]));
  for(let n=1;n<=6;n++)for(let mask=0;mask<2**n;mask++){const s=Array.from({length:n},(_,i)=>mask&(1<<i)?'a':'b').join('');assert.equal(build(1446,[s]).answer,power(s));}
});
test('1451: length order is stable for ties and duplicate words, with only the new first character capitalized',()=>{for(const {args,run}of runs.filter(r=>r.id===1451))assert.equal(run.answer,arrange(args[0]));});
test('1455: returns the first prefix word, skips internal substrings and handles a prefix longer than every word',()=>{for(const {args:[s,prefix],run}of runs.filter(r=>r.id===1455)){const i=s.split(' ').findIndex(w=>w.slice(0,prefix.length)===prefix);assert.equal(run.answer,i<0?-1:i+1);}});
test('1507: all month names and single-digit days convert to padded YYYY-MM-DD',()=>{
  for(const [month,i]of 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').map((m,i)=>[m,i]))for(const day of ['1st','2nd','3rd','11th','21st','28th'])assert.equal(build(1507,[`${day} ${month} 2000`]).answer,`2000-${String(i+1).padStart(2,'0')}-${day.slice(0,-2).padStart(2,'0')}`);
});
test('1508: every subarray occurrence is retained, ranked from 1, and summed modulo 1e9+7',()=>{for(const {args:[nums,n,left,right],run}of runs.filter(r=>r.id===1508))assert.equal(run.answer,sums(nums,left,right));for(let k=1;k<=20;k++){const nums=Array.from({length:k%5+1},(_,i)=>(k+i*3)%9+1),size=nums.length*(nums.length+1)/2,left=k%size+1,right=size;assert.equal(build(1508,[nums,nums.length,left,right]).answer,sums(nums,left,right));}});
test('1509: four extreme-removal cases agree with all subsets achievable in three changes',()=>{for(const {args:[nums],run}of runs.filter(r=>r.id===1509))assert.equal(run.answer,gap(nums));for(let k=0;k<25;k++){const nums=Array.from({length:5+k%4},(_,i)=>(k*7+i*i)%31-15);assert.equal(build(1509,[nums]).answer,gap(nums));}});
test('1511: joins prices, aggregates by month and requires at least 100 in both June and July 2020',()=>{for(const {args,run}of runs.filter(r=>r.id===1511))assert.deepEqual(run.answer,spending(...args));});
test('1512: counts distinct i<j pairs, adding prior occurrences before inserting the current index',()=>{for(const {args:[nums],run}of runs.filter(r=>r.id===1512))assert.equal(run.answer,pairs(nums));for(let k=0;k<40;k++){const nums=Array.from({length:k%10+1},(_,i)=>(k+i*i)%4+1);assert.equal(build(1512,[nums]).answer,pairs(nums));}});

test('all eight lessons expose one exact executed source line per frame without future aggregate values or mutated snapshots',()=>{
  for(const {id,args,run}of runs){const p=all[id],first=JSON.stringify(run.steps[0]);assert.equal(p.debugMode,'line-by-line');assert.deepEqual(p.liveArgs(JSON.stringify(args)),args);
    for(const step of run.steps){const v=step.refreshPictureView,c=step.catalogLessonView,x=v.locals;assert.deepEqual(step.codeLines,[v.line]);assert.equal(p.code[v.line-1],v.source);assert.deepEqual(x,c.locals);assert.equal(v.result===null,!step.final);
      if(id===1446){assert.equal(v.bestSpan?v.bestSpan[1]-v.bestSpan[0]+1:0,x.best);if(v.bestSpan)assert.equal(new Set(args[0].slice(v.bestSpan[0],v.bestSpan[1]+1)).size,1);}
      if(id===1455&&v.event==='word')assert.equal(v.prefixCursor,null);
      if(id===1508){const expected=v.segments.map(s=>s.sum);if(v.sorted)expected.sort((a,b)=>a-b);assert.deepEqual(x.sums??[],expected);if(x.selected)assert.deepEqual(x.selected,x.sums.slice(args[2]-1,args[3]));}
      if(id===1509&&v.bestTrial!==null)assert.equal(v.trials.find(t=>t.left===v.bestTrial).gap,x.best??x.answer);
      if(id===1509&&step.final&&args[0].length>4)assert.notEqual(v.bestTrial,null);
      if(id===1512){assert.equal(v.pairs.length,x.answer);for(const [i,j]of v.pairs){assert.ok(i<j);assert.equal(args[0][i],args[0][j]);}assert.equal(new Set(v.pairs.map(p=>p.join(','))).size,v.pairs.length);}
    }
    assert.equal(JSON.stringify(run.steps[0]),first);
  }
});
test('every picture renders all source frames in VI/EN, including early returns, failed prefixes, empty SQL result and infinite initial best',()=>{
  const host={innerHTML:'',querySelectorAll:()=>[]},context=vm.createContext({lang:'vi',$:()=>host,steps:runs[0].run.steps,stepIndex:0});vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-picture-refresh-1446-1512.js'),'utf8'),context);
  for(const language of ['vi','en']){context.lang=language;for(const {id,run}of runs)for(const step of run.steps){context.renderRefreshPictures(step);assert.match(host.innerHTML,new RegExp(`rf-${id}`));assert.match(host.innerHTML,new RegExp(`L${step.refreshPictureView.line} ·`));assert.doesNotMatch(host.innerHTML,/NaN|undefined|Infinity|\[object Object\]/);assert.equal(host.innerHTML.includes('class="rf-result"'),step.final);}}
  for(const event of ['change','record','done']){const index=context.refreshPictureNext(event);assert.ok(index>context.stepIndex);context.stepIndex=index;if(event==='record')assert.equal(context.steps[index].refreshPictureView.event,'record');}
});
test('invalid or oversized input is rejected consistently by builder and live editor',()=>{
  const bad={1446:[[''],['A'],['a'.repeat(81)]],1451:[['two Words'],['A  cat']],1455:[['a  b','a'],['a','']],1507:[['31st Feb 2020'],['1th Jan 2020'],['1st Jan 1800']],1508:[[[1,2],1,1,2],[[1,2],2,0,2],[[1,2],2,1,4]],1509:[[[]],[Array(13).fill(1)]],1511:[[[{customer_id:1,name:'A'}],[{product_id:1,price:2}],[{customer_id:1,product_id:2,order_date:'2020-06-01',quantity:1}]]],1512:[[[0]],[[1.5]],[Array(13).fill(1)]]};
  for(const id of ids)for(const args of bad[id])for(const fn of [all[id].builder,all[id].liveArgs])assert.throws(()=>fn(JSON.stringify(args)),new RegExp(String(id)));
});
