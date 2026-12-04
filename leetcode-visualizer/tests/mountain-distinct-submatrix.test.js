'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const p=require('../problems').SUPPORTED,build=(id,args)=>p[id].builder(JSON.stringify(args));
const mountain=a=>{let best=Infinity;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)for(let k=j+1;k<a.length;k++)if(a[i]<a[j]&&a[j]>a[k])best=Math.min(best,a[i]+a[j]+a[k]);return best===Infinity?-1:best;};
const squares=a=>{let answer=0;for(let l=0;l<a.length;l++)for(let r=l;r<a.length;r++)answer+=new Set(a.slice(l,r+1)).size**2;return answer;};
function rectSum(matrix,r){let sum=0;for(let i=r.top;i<=r.bottom;i++)for(let j=r.left;j<=r.right;j++)sum+=matrix[i][j];return sum;}
function rectangles(matrix,target){let count=0;for(let top=0;top<matrix.length;top++)for(let bottom=top;bottom<matrix.length;bottom++)for(let left=0;left<matrix[0].length;left++)for(let right=left;right<matrix[0].length;right++)if(rectSum(matrix,{top,bottom,left,right})===target)count++;return count;}
let seed=2913;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
const cases={2909:[[[8,6,1,5,3]],[[5,4,8,7,10,2]],[[1,2,3,4]],[[4,3,2,1]],[[2,2,2]],[[1,2,1]],[[3,1,3,1,3]],[[100000000,99999999,100000000]]],2913:[[[1,2,1]],[[1,1,1]],[[1,2,3]],[[7]],[[1,2,3,4,5,6,7,8,9,10]]],1074:[[[[0,1,0],[1,1,1],[0,1,0]],0],[[[1,-1],[-1,1]],0],[[[0,0],[0,0]],0],[[[1,2],[3,4]],99],[[[3]],3],[[[1,-1,1]],0],[Array.from({length:4},()=>Array(5).fill(0)),0]]};
const runs=[];for(const id of [2909,2913,1074])for(const args of cases[id])runs.push({id,args,run:build(id,args)});

test('2909 optimized prefix/suffix method agrees with all triples, with strict inequalities and large values',()=>{
  for(const {args,run}of runs.filter(r=>r.id===2909))assert.equal(run.answer,mountain(args[0]));
  for(let trial=0;trial<65;trial++){const nums=Array.from({length:3+rand(8)},()=>1+rand(12));assert.equal(build(2909,[nums]).answer,mountain(nums));}
});
test('2913 incremental set counts agree with independent sets of every subarray, retaining all duplicate occurrences',()=>{
  for(const {args,run}of runs.filter(r=>r.id===2913))assert.equal(run.answer,squares(args[0]));
  for(let n=1;n<=5;n++)for(let mask=0;mask<2**n;mask++){const nums=Array.from({length:n},(_,i)=>1+((mask>>i)&1));assert.equal(build(2913,[nums]).answer,squares(nums));}
});
test('1074 compressed prefix counts agree with every rectangle, including negatives, all zeros and missing targets',()=>{
  for(const {args,run}of runs.filter(r=>r.id===1074))assert.equal(run.answer,rectangles(...args));
  for(let trial=0;trial<40;trial++){const matrix=Array.from({length:1+rand(3)},()=>Array.from({length:1},()=>0)),cols=1+rand(4);for(let r=0;r<matrix.length;r++)matrix[r]=Array.from({length:cols},()=>rand(5)-2);const target=rand(7)-3;assert.equal(build(1074,[matrix,target]).answer,rectangles(matrix,target));}
});
test('2909 pictures use only initialized minima and preserve valid i<j<k witnesses at exactly the updating code line',()=>{
  for(const {id,args:[nums],run}of runs.filter(r=>r.id===2909)){const first=JSON.stringify(run.steps[0]);for(const step of run.steps){const v=step.mountainDistinctView,c=step.catalogLessonView;assert.deepEqual(step.codeLines,[v.line]);assert.equal(p[id].code[v.line-1].trim(),v.source);assert.deepEqual(v.locals,c.locals);assert.deepEqual(v.prefix,c.locals.prefix??null);assert.deepEqual(v.suffix,c.locals.suffix??null);
      for(let i=0;i<nums.length;i++){if(v.prefix?.[i]!==null&&v.prefix?.[i]!==undefined){assert.equal(v.prefix[i],Math.min(...nums.slice(0,i+1)));assert.ok(v.prefixIds[i]<=i);assert.equal(nums[v.prefixIds[i]],v.prefix[i]);}if(v.suffix?.[i]!==null&&v.suffix?.[i]!==undefined){assert.equal(v.suffix[i],Math.min(...nums.slice(i)));assert.ok(v.suffixIds[i]>=i);assert.equal(nums[v.suffixIds[i]],v.suffix[i]);}}
      if(v.candidate?.i!==null&&v.candidate?.i!==undefined&&v.candidate?.k!==null){const {i,j,k,valid,total}=v.candidate;assert.ok(i<j&&j<k);if(valid!==null)assert.equal(valid,nums[i]<nums[j]&&nums[j]>nums[k]);if(total!==null)assert.equal(total,nums[i]+nums[j]+nums[k]);}
      if(v.best){const {i,j,k,total}=v.best;assert.ok(i<j&&j<k&&nums[i]<nums[j]&&nums[k]<nums[j]);assert.equal(total,v.answer);}
      assert.equal(v.result===null,!step.final);
    }assert.equal(JSON.stringify(run.steps[0]),first);}
});
test('2913 each displayed set, square and cumulative ledger matches the executed source; no square appears before assignment',()=>{
  for(const {id,args:[nums],run}of runs.filter(r=>r.id===2913))for(const step of run.steps){const v=step.mountainDistinctView,x=step.catalogLessonView.locals;assert.deepEqual(step.codeLines,[v.line]);assert.equal(p[id].code[v.line-1].trim(),v.source);assert.deepEqual(v.seen,x.seen??[]);assert.equal(v.answer,x.answer??null);assert.equal(v.ledger.reduce((sum,r)=>sum+r.square,0),v.answer??0);
    if(v.event==='extend'){assert.equal(v.count,null);assert.equal(v.square,null);}if(v.count!==null)assert.equal(v.count,new Set(nums.slice(v.range[0],v.range[1]+1)).size);if(v.square!==null)assert.equal(v.square,v.count**2);
    for(const r of v.ledger){assert.equal(r.distinct,new Set(nums.slice(r.left,r.right+1)).size);assert.equal(r.square,r.distinct**2);assert.equal(run.steps[r.step].mountainDistinctView.event,'add');}
  }
});
test('1074 every committed rectangle is unique, nonempty and equal to target; counts insert only after looking up earlier prefixes',()=>{
  for(const {args:[matrix,target],run}of runs.filter(r=>r.id===1074)){const first=JSON.stringify(run.steps[0]);for(const step of run.steps){const v=step.submatrix1074View,c=step.catalogLessonView,x=c.locals;assert.deepEqual(step.codeLines,[v.line]);assert.equal(p[1074].code[v.line-1].trim(),v.source);assert.deepEqual(v.locals,x);assert.deepEqual(v.columns,x.columns??null);assert.equal(v.ledger.length,v.answer??0);
      assert.equal(new Set(v.ledger.map(r=>[r.top,r.bottom,r.left,r.right].join(','))).size,v.ledger.length);for(const r of v.ledger){assert.ok(r.top<=r.bottom&&r.left<=r.right);assert.equal(rectSum(matrix,r),target);assert.equal(run.steps[r.step].submatrix1074View.event,'add');}
      if(['prefix','done'].includes(v.phase)&&x.counts){const raw=x.counts.__pairs__??Object.entries(x.counts).map(([key,value])=>[Number(key),value]);assert.deepEqual(v.buckets.map(b=>[b.value,b.indices.length]).sort((a,b)=>a[0]-b[0]),raw.sort((a,b)=>a[0]-b[0]));}
      if(v.event==='lookup'){assert.equal(v.matches,v.starts.length);assert.ok(v.starts.every(start=>start<=v.right));for(const start of v.starts)assert.equal(v.prefix-v.prefixes.find(p=>p.boundary===start).value,target);}
      if(v.phase==='prefix')for(const prefix of v.prefixes)assert.equal(prefix.value,v.columns.slice(0,prefix.boundary).reduce((a,b)=>a+b,0));
    }assert.equal(JSON.stringify(run.steps[0]),first);}
});
test('all three scenes render every trace in VI/EN, with real line numbers, correct result visibility and trace-based jump controls',()=>{
  const host={innerHTML:'',querySelectorAll:()=>[]},context=vm.createContext({lang:'vi',$:()=>host,steps:[],stepIndex:0});for(const file of ['renderer-mountain-distinct-2909-2913.js','renderer-submatrix-target-1074.js'])vm.runInContext(fs.readFileSync(require.resolve('../public/'+file),'utf8'),context);
  for(const language of ['vi','en']){context.lang=language;for(const {id,run}of runs){context.steps=run.steps;context.stepIndex=0;for(const step of run.steps){const v=id===1074?step.submatrix1074View:step.mountainDistinctView;context[id===1074?'renderSubmatrix1074Pictures':'renderMountainDistinctPictures'](step);assert.match(host.innerHTML,new RegExp(`L${v.line} ·`));assert.doesNotMatch(host.innerHTML,/NaN|undefined|Infinity|\[object Object\]/);assert.equal(host.innerHTML.includes('class="md-result"'),step.final);}assert.equal(context[id===1074?'submatrix1074Next':'mountainDistinctNext']('done'),run.steps.length-1);}}
});
test('live editor and picture builder enforce the same shape and documented visual limits',()=>{
  const bad={2909:[[[1,2]],[[1,0,2]],[Array(17).fill(1)]],2913:[[[]],[[0]],[Array(11).fill(1)]],1074:[[[[1,2],[3]],0],[[[]],0],[Array.from({length:5},()=>[0]),0],[[[1001]],0],[[[0]],100000001]]};
  for(const id of [2909,2913,1074]){for(const args of bad[id])for(const fn of [p[id].builder,p[id].liveArgs])assert.throws(()=>fn(JSON.stringify(args)),new RegExp(String(id)));for(const args of cases[id])assert.deepEqual(p[id].liveArgs(JSON.stringify(args)),args);}
});
