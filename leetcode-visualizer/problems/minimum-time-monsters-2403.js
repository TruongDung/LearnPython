'use strict';
const {runTrace}=require('./wasm-picture-trace');
const bi=(vi,en)=>({vi,en});
const CODE=`class Solution:
    def minimumTime(self, power):
        n = len(power)
        dp = [float("inf")] * (1 << n)
        dp[0] = 0
        for mask in range(1 << n):
            gain = mask.bit_count() + 1
            for i in range(n):
                if mask & (1 << i):
                    continue
                days = (power[i] + gain - 1) // gain
                nxt = mask | (1 << i)
                candidate = dp[mask] + days
                if candidate < dp[nxt]:
                    dp[nxt] = candidate
        return dp[-1]`;
function parse(input,live=false){
 let power=input;if(typeof input==='string')try{power=JSON.parse(input);}catch(_){power=null;}
 // Keep the previous JSON-argument form [[power...]] working too.
 if(Array.isArray(power)&&power.length===1&&Array.isArray(power[0]))power=power[0];
 const max=live?17:5;
 if(!Array.isArray(power)||power.length<1||power.length>max||!Array.from(power).every(x=>Number.isInteger(x)&&x>=1&&x<=1000000000))throw new RangeError(`2403: nhập 1–${max} sức mạnh, mỗi số từ 1–10⁹ / invalid monster powers.`);
 return [...power];
}
function plan(order,power){let total=0;return order.map((i,k)=>{const gain=k+1,days=Math.ceil(power[i]/gain),start=total;total+=days;return{i,power:power[i],gain,days,start,end:total};});}
function build(input){
 const power=parse(input),n=power.length,full=(1<<n)-1,native=runTrace({code:CODE,method:'minimumTime',args:[power]}),code=CODE.split('\n'),orders=Array.from({length:1<<n},()=>[]),written=Array(1<<n).fill(null),settled=[];
 if(native.trace.truncated)throw new Error('2403: incomplete Python trace.');
 let activeMask=null,activeI=null,gain=null,days=null,nextMask=null,candidate=null,before=null,accepted=null;
 const steps=native.events.map((event,index)=>{
  const x=event.locals,line=event.line;
  if(line===5)written[0]=index;
  if(line===6&&event.branch){activeMask=x.mask;activeI=null;gain=days=nextMask=candidate=before=accepted=null;}
  if(line===7)gain=x.gain;
  if(line===8&&event.branch){activeI=x.i;days=nextMask=candidate=before=accepted=null;}
  if(line===8&&event.branch===false){activeI=null;settled.push(x.mask);}
  if(line===11)days=x.days;
  if(line===12)nextMask=x.nxt;
  if(line===13){candidate=x.candidate;before=x.dp[x.nxt];}
  if(line===14)accepted=event.branch;
  if(line===15){orders[x.nxt]=[...orders[x.mask],x.i];written[x.nxt]=index;}
  const v={line,source:code[line-1].trim(),condition:event.branch,final:event.returning,power:[...power],full,mask:activeMask,i:activeI,gain,days,nextMask,candidate,before,accepted,
   dp:x.dp?[...x.dp]:null,written:[...written],settled:[...settled],order:activeMask===null?[]:[...orders[activeMask]],nextOrder:nextMask===null?null:[...orders[nextMask]],
   bestOrder:written[full]===null?null:[...orders[full]],plan:event.returning?plan(orders[full],power):null,answer:event.returning?native.answer:null};
  return{title:bi(`Dòng ${line} · ${v.source}`,`Line ${line} · ${v.source}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[line],final:event.returning,vars:Object.entries(x).map(([name,value])=>({name,value})),monsters2403View:v};
 });return{original:power,answer:native.answer,steps};
}
module.exports={2403:{id:2403,slug:'minimum-time-to-kill-all-monsters',difficulty:'hard',premium:true,category:{key:'dp',vi:'Quy hoạch động',en:'Dynamic Programming'},
 title:bi('Minimum Time to Kill All Monsters','Minimum Time to Kill All Monsters'),titleVi:bi('Ít ngày nhất để diệt hết quái','Minimum days to defeat every monster'),
 statement:bi('Bắt đầu với mana = 0, mỗi ngày hồi gain = 1. Đủ mana thì diệt một quái, mana về 0 và gain tăng 1. Tìm số ngày ít nhất để diệt hết quái.','Start with 0 mana and gain = 1 mana per day. Defeating a monster resets mana to 0 and increases gain by 1. Find the minimum days to defeat them all.'),
 inputKind:'string',defaultInput:'[3,1,4]',inputLabel:bi('power · JSON · 1–5 quái','power · JSON · 1–5 monsters'),extraParams:[],debugMode:'line-by-line',sourceLanguage:'python',code:CODE.split('\n'),builder:build,liveArgs:input=>[parse(input,true)],
 tags:[{key:'bitmask',vi:'Bitmask',en:'Bitmask'}],approach:[bi('mask đánh dấu quái đã diệt. Với gain = số quái đã diệt + 1, thử từng quái còn sống và giữ số ngày nhỏ nhất cho tập mới.','mask records defeated monsters. With gain = defeated count + 1, try each living monster and keep the fewest days for the new set.')],
 complexity:{time:'O(n · 2ⁿ)',space:'O(2ⁿ)',note:bi('days = ceil(power / gain), tính bằng số nguyên. Minh hoạ tối đa 5 quái; live code hỗ trợ 17 quái.','days = ceil(power / gain), computed with integers. Visualization: up to 5 monsters; live code supports 17.')}}};
