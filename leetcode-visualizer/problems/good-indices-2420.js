'use strict';
const {runTrace}=require('./wasm-picture-trace');
const bi=(vi,en)=>({vi,en});
const CODE=`class Solution:
    def goodIndices(self, nums, k):
        n = len(nums)
        dec = [1] * n
        inc = [1] * n
        for i in range(1, n):
            if nums[i - 1] >= nums[i]:
                dec[i] = dec[i - 1] + 1
        for i in range(n - 2, -1, -1):
            if nums[i] <= nums[i + 1]:
                inc[i] = inc[i + 1] + 1
        answer = []
        for i in range(k, n - k):
            left_ok = dec[i - 1] >= k
            right_ok = inc[i + 1] >= k
            if left_ok and right_ok:
                answer.append(i)
        return answer`;
function parse(input,live=false){
 let args=input;if(typeof input==='string')try{args=JSON.parse(input);}catch(_){args=null;}
 const nums=args?.[0],k=args?.[1],max=live?100000:16;
 if(!Array.isArray(args)||args.length!==2||!Array.isArray(nums)||nums.length<3||nums.length>max||!Array.from(nums).every(x=>Number.isInteger(x)&&x>=1&&x<=1000000)||!Number.isInteger(k)||k<1||k>Math.floor(nums.length/2))throw new RangeError(`2420: nhập [nums, k]; nums gồm 3–${max} số nguyên 1–10⁶, 1 ≤ k ≤ n/2 / invalid arguments.`);
 return[[...nums],k];
}
function build(input){
 const [nums,k]=parse(input),n=nums.length,native=runTrace({code:CODE,method:'goodIndices',args:[nums,k]}),code=CODE.split('\n'),leftSteps=Array(n).fill(null),rightSteps=Array(n).fill(null),checked=[];
 if(native.trace.truncated)throw new Error('2420: incomplete Python trace.');
 let i=null,pairCheck=null,leftOk=null,rightOk=null;
 const steps=native.events.map((event,index)=>{
  const x=event.locals,line=event.line,phase=line<=5?'init':line<=8?'left':line<=11?'right':line<=17?'check':'done';
  if(line===4)leftSteps[0]=index;if(line===5)rightSteps[n-1]=index;
  if([6,9,13].includes(line)){i=event.branch?x.i:null;pairCheck=null;if(line===13){leftOk=null;rightOk=null;}}
  if(line===7||line===10)pairCheck=event.branch;
  if(line===7&&event.branch===false||line===8)leftSteps[x.i]=index;
  if(line===10&&event.branch===false||line===11)rightSteps[x.i]=index;
  if(line===14)leftOk=x.left_ok;if(line===15)rightOk=x.right_ok;
  if(line===16)checked.push({i:x.i,leftOk:x.left_ok,rightOk:x.right_ok,good:event.branch,step:index});
  if(line===17)checked.at(-1).step=index;
  const previous=native.events[index-1]?.locals,kind=line===8?'dec':line===11?'inc':null,from=kind==='dec'?x.i-1:x.i+1;
  const v={line,source:code[line-1].trim(),condition:event.branch,final:event.returning,nums:[...nums],k,phase,i:event.returning?null:i,pairCheck,
   dec:x.dec?[...x.dec]:null,inc:x.inc?[...x.inc]:null,leftSteps:[...leftSteps],rightSteps:[...rightSteps],leftOk,rightOk,
   update:kind?{kind,at:x.i,from,before:previous[kind][x.i],read:previous[kind][from],after:x[kind][x.i]}:null,
   checked:checked.map(h=>({...h})),answer:x.answer?[...x.answer]:null};
  return{title:bi(`Dòng ${line} · ${v.source}`,`Line ${line} · ${v.source}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[line],final:event.returning,vars:Object.entries(x).map(([name,value])=>({name,value})),goodIndices2420View:v};
 });return{original:nums,answer:native.answer,steps};
}
module.exports={2420:{id:2420,slug:'find-all-good-indices',difficulty:'medium',category:{key:'dp',vi:'Quy hoạch động',en:'Dynamic Programming'},title:bi('Find All Good Indices','Find All Good Indices'),titleVi:bi('Tìm các chỉ số tốt','Find every good index'),
 statement:bi('Chỉ số i hợp lệ khi k số ngay bên trái không tăng và k số ngay bên phải không giảm. Bỏ qua nums[i]; cho phép các số bằng nhau.','Index i is good when its k immediate left neighbors are non-increasing and its k immediate right neighbors are non-decreasing. Exclude nums[i]; equal values are allowed.'),
 tags:[{key:'array',vi:'Mảng',en:'Array'}],inputKind:'string',defaultInput:'[[2,1,1,1,3,4,1],2]',inputLabel:bi('[nums, k] · nums có 3–16 số','[nums, k] · nums has 3–16 values'),extraParams:[],debugMode:'line-by-line',sourceLanguage:'python',code:CODE.split('\n'),builder:build,liveArgs:input=>parse(input,true),
 approach:[bi('dec[j] đếm đoạn không tăng kết thúc ở j; inc[j] đếm đoạn không giảm bắt đầu ở j. Kiểm dec[i−1] ≥ k và inc[i+1] ≥ k.','dec[j] counts a non-increasing run ending at j; inc[j] counts a non-decreasing run starting at j. Check dec[i−1] ≥ k and inc[i+1] ≥ k.')],
 complexity:{time:'O(n)',space:'O(n)',note:bi('Hai lượt quét và một lượt kiểm tra. Minh hoạ tối đa 16 số; live code hỗ trợ 100.000 số.','Two preprocessing scans and one candidate scan. Visualization: up to 16 values; live code supports 100,000.')}}};
