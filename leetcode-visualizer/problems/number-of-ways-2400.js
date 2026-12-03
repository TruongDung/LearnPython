'use strict';
const {runTrace}=require('./wasm-picture-trace');
const bi=(vi,en)=>({vi,en});
const CODE=`class Solution:
    def numberOfWays(self, startPos, endPos, k):
        MOD = 1_000_000_007
        delta = endPos - startPos
        if abs(delta) > k:
            return 0
        if (k + delta) % 2:
            return 0
        right = (k + delta) // 2
        left = k - right
        choose = min(left, right)
        dp = [1] + [0] * choose
        for used in range(1, k + 1):
            for j in range(min(used, choose), 0, -1):
                dp[j] += dp[j - 1]
                dp[j] %= MOD
        return dp[choose]`;
function parse(input,live=false){
 let args=input;if(typeof input==='string')try{args=JSON.parse(input);}catch(_){args=null;}
 const max=live?1000:12;
 if(!Array.isArray(args)||args.length!==3||!Array.from(args).every(Number.isInteger)||args[0]<1||args[0]>1000||args[1]<1||args[1]>1000||args[2]<1||args[2]>max)throw new RangeError(`2400: nhập [startPos, endPos, k]; start/end từ 1–1000, k từ 1–${max} / invalid arguments.`);
 return [...args];
}
function build(input){
 const args=parse(input),[startPos,endPos,k]=args,native=runTrace({code:CODE,method:'numberOfWays',args}),code=CODE.split('\n'),rows=[];
 if(native.trace.truncated)throw new Error('2400: incomplete Python trace.');
 let used=0,previous=null,update=null,failure=null;
 const steps=native.events.map((event,index)=>{
  const x=event.locals,line=event.line;
  if(line===5&&event.branch)failure='distance';if(line===7&&event.branch)failure='parity';
  if(line===12)rows.push({used:0,values:[...x.dp],steps:x.dp.map(()=>index)});
  if(line===13&&event.branch){used=x.used;previous=[...x.dp];update=null;rows.push({used,values:x.dp.map((_,j)=>j===0?1:j>used?0:null),steps:x.dp.map((_,j)=>j===0||j>used?index:null)});}
  if(line===14&&event.branch)update={j:x.j,a:previous[x.j],b:previous[x.j-1],sum:null,value:null,reduced:false};
  if(line===15){update.sum=x.dp[x.j];update.value=x.dp[x.j];rows.at(-1).values[x.j]=x.dp[x.j];}
  if(line===16){update.value=x.dp[x.j];update.reduced=true;rows.at(-1).values[x.j]=x.dp[x.j];rows.at(-1).steps[x.j]=index;}
  const v={line,source:code[line-1].trim(),condition:event.branch,final:event.returning,startPos,endPos,k,delta:x.delta??null,right:x.right??null,left:x.left??null,choose:x.choose??null,failure,
   used,j:line===14&&event.branch||line===15||line===16?x.j:null,dp:x.dp?[...x.dp]:null,previous:previous?[...previous]:null,update:update?{...update}:null,
   rows:rows.map(row=>({...row,values:[...row.values],steps:[...row.steps]})),answer:event.returning?native.answer:null};
  return{title:bi(`Dòng ${line} · ${v.source}`,`Line ${line} · ${v.source}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[line],final:event.returning,vars:Object.entries(x).map(([name,value])=>({name,value})),ways2400View:v};
 });return{original:args,answer:native.answer,steps};
}
module.exports={2400:{id:2400,slug:'number-of-ways-to-reach-a-position-after-exactly-k-steps',difficulty:'medium',category:{key:'dp',vi:'Quy hoạch động',en:'Dynamic Programming'},
 title:bi('Number of Ways to Reach a Position After Exactly k Steps','Number of Ways to Reach a Position After Exactly k Steps'),titleVi:bi('Đếm cách đi tới đích sau đúng k bước','Count walks reaching the target in exactly k steps'),
 statement:bi('Mỗi bước đi 1 ô sang trái hoặc phải trên trục số vô hạn, kể cả số âm. Đếm các thứ tự đi tới đích sau đúng k bước, modulo 10⁹ + 7.','Each step moves one unit left or right on an infinite number line, including negative positions. Count step orders reaching the target in exactly k moves, modulo 10⁹ + 7.'),
 tags:[{key:'math',vi:'Toán học',en:'Math'},{key:'combinatorics',vi:'Tổ hợp',en:'Combinatorics'}],inputKind:'string',defaultInput:'[1,2,3]',inputLabel:bi('[startPos, endPos, k] · k ≤ 12','[startPos, endPos, k] · k ≤ 12'),extraParams:[],debugMode:'line-by-line',code:CODE.split('\n'),builder:build,liveArgs:input=>parse(input,true),
 approach:[bi('R + L = k, R − L = end − start. Chọn vị trí của min(L, R) bước bằng DP Pascal; cập nhật từ phải sang trái.','R + L = k, R − L = end − start. Choose the slots for min(L, R) moves with Pascal DP, updating right to left.')],
 complexity:{time:'O(k · (min(L, R) + 1))',space:'O(min(L, R) + 1)',note:bi('Không tới được hoặc sai chẵn/lẻ → 0. Minh hoạ k ≤ 12; live code hỗ trợ k ≤ 1000.','Unreachable distance or wrong parity → 0. Visualization k ≤ 12; live code supports k ≤ 1000.')}}};
