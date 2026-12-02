'use strict';
const {define}=require('./catalog-lesson');
const bi=(vi,en)=>({vi,en});
const SOURCE=`from math import lcm
class Solution:
    def nthUglyNumber(self, n, a, b, c):
        ab, ac, bc = lcm(a,b), lcm(a,c), lcm(b,c)
        abc = lcm(ab, c)
        def count(x):
            total = x//a + x//b + x//c
            total -= x//ab + x//ac + x//bc
            total += x//abc
            return total
        lo, hi = 1, n * min(a,b,c)
        while lo < hi:
            mid = (lo + hi) // 2
            if count(mid) >= n:
                hi = mid
            else:
                lo = mid + 1
        return lo`;
const traceLesson=define(1201,'Ugly Number III','search',[3,2,3,5],4,SOURCE);
function gcd(a,b){while(b)[a,b]=[b,a%b];return a;}
function lcm(a,b){return a/gcd(a,b)*b;}
function readArgs(input,params={}){
  if(Array.isArray(input)&&input.length!==1)throw new RangeError('1201: nhập đúng một số n / enter exactly one n.');
  const args=[Array.isArray(input)?input[0]:input,params.a??2,params.b??3,params.c??5].map(Number);
  if(args.some(x=>!Number.isSafeInteger(x)||x<1||x>1000000))throw new RangeError('1201: n, a, b, c phải là số nguyên từ 1 đến 1,000,000 / must be integers from 1 to 1,000,000.');
  return args;
}
function attach(lesson){
  lesson.code=SOURCE.split('\n');lesson.debugMode='line-by-line';lesson.sourceLanguage='python';
  lesson.liveArgs=readArgs;lesson.maxInput=1000000;
  lesson.approach=[bi('Tô bội số → đếm mỗi số một lần → tìm x nhỏ nhất có đủ n số.','Color multiples → count each number once → find the smallest x with n numbers.')];
  lesson.statement=bi('Tìm số thứ n chia hết cho a hoặc b hoặc c. Một số thuộc nhiều tập vẫn chỉ tính một lần. Mô phỏng: n, a, b, c ≤ 1,000,000.','Find the nth number divisible by a, b, or c. Count a shared multiple only once. Visual limits: n, a, b, c ≤ 1,000,000.');
  lesson.builder=(input,params={})=>{
    const args=readArgs(input,params),[n,a,b,c]=args,run=traceLesson.builder(JSON.stringify(args));
    const big=[a,b,c].map(BigInt),ab=lcm(big[0],big[1]),ac=lcm(big[0],big[2]),bc=lcm(big[1],big[2]),abc=lcm(ab,big[2]);
    const divisors=[...big,ab,ac,bc,abc],signs=[1,1,1,-1,-1,-1,1];
    const count=x=>divisors.reduce((sum,d,i)=>sum+Number(BigInt(x)/d)*signs[i],0);
    // Python integers are exact. Keep a potentially huge triple LCM exact in JSON/debug too.
    const normalize=locals=>Object.fromEntries(Object.entries(locals).map(([key,value])=>[key,key==='abc'&&abc>BigInt(Number.MAX_SAFE_INTEGER)?String(abc):value]));
    let probe=null,stage=0,lastCount=null,history=[];
    for(const step of run.steps){
      const catalog=step.catalogLessonView;
      catalog.locals=normalize(catalog.locals);catalog.frames=catalog.frames.map(f=>({...f,locals:normalize(f.locals)}));
      const x=catalog.locals,main=catalog.frames.find(f=>f.name==='nthUglyNumber').locals,scope=catalog.frames.at(-1).name,source=catalog.source.trim();
      step.vars=step.vars.map(v=>v.name==='abc'&&typeof x.abc==='string'?{...v,value:x.abc,rawValue:x.abc}:v);
      let event='step',phase=scope==='count'?'count':'search';
      if(source.startsWith('ab, ac, bc')||source==='abc = lcm(ab, c)'){event='lcm';phase='setup';}
      if(source==='def count(x):'){phase='setup';event='define';}
      if(source==='lo, hi = 1, n * min(a,b,c)')event='init';
      if(source==='while lo < hi:')event='loop';
      if(source==='mid = (lo + hi) // 2'){
        probe={mid:main.mid,lo:main.lo,hi:main.hi};stage=0;lastCount=null;event='mid';
      }
      if(scope==='count'){
        phase='count';
        if(source==='total = x//a + x//b + x//c'){stage=3;event='add';}
        if(source==='total -= x//ab + x//ac + x//bc'){stage=6;event='subtract';}
        if(source==='total += x//abc'){stage=7;event='restore';}
        if(catalog.returning){lastCount=catalog.returned;event='count';}
      }
      if(source==='if count(mid) >= n:'){phase='decide';event='decision';}
      if(source==='hi = mid'||source==='lo = mid + 1'){
        phase='move';event='move';
        history=[...history,{...probe,count:lastCount,ok:lastCount>=n,nextLo:main.lo,nextHi:main.hi}];
      }
      if(step.final){phase='done';event='done';}
      const evaluationX=step.final?run.answer:probe?.mid??null;
      const terms=evaluationX===null?[]:divisors.map((d,i)=>({sign:signs[i]===1?'+':'−',label:['A','B','C','A∩B','A∩C','B∩C','A∩B∩C'][i],value:Number(BigInt(evaluationX)/d),divisor:String(d)}));
      const total=step.final?count(run.answer):scope==='count'?x.total??null:lastCount;
      const v={n,a,b,c,high:n*Math.min(a,b,c),line:catalog.line,source,scope,phase,event,timing:'after',
        lo:main.lo??null,hi:main.hi??null,mid:main.mid??null,probe:probe?{...probe}:null,
        stage:step.final?7:stage,total,count:step.final?count(run.answer):lastCount,evaluationX,terms:terms.map(term=>({...term})),
        lcms:{ab:main.ab??null,ac:main.ac??null,bc:main.bc??null,abc:main.abc??null},
        history:history.map(h=>({...h})),branch:catalog.branch,pythonLocals:{...x},
        final:step.final,answer:step.final?run.answer:null,
        proof:step.final?{before:count(run.answer-1),at:count(run.answer)}:null};
      step.ugly1201View=v;
      // Preserve the shared inclusion–exclusion view for existing consumers.
      step.multiplesIeView={mode:'binary',kind:'ugly-three',divisors:[a,b,c],target:n,targetLabel:`n = ${n}`,lo:v.lo,hi:v.hi,mid:step.final?run.answer:v.mid,
        phase:step.final?'done':v.count!==null?'count':'init',event:step.final?'answer':event,
        current:v.count===null?null:{count:v.count,ok:v.count>=n,terms:v.terms},answer:v.answer,history:v.history,formula:'A + B + C − AB − AC − BC + ABC'};
      step.title=bi(`Dòng ${v.line} · ${scope==='count'?'đếm bội số':event==='move'?'thu hẹp khoảng':event==='done'?`đáp án ${run.answer}`:'tìm số thứ n'}`,`Line ${v.line} · ${scope==='count'?'count multiples':event==='move'?'narrow range':event==='done'?`answer ${run.answer}`:'find the nth number'}`);
    }
    return {...run,input,original:Array.isArray(input)?[...input]:[input]};
  };
  return lesson;
}
module.exports={attach};
