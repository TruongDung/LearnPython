'use strict';
const {runTrace}=require('./wasm-picture-trace');
const bi=(vi,en)=>({vi,en});
const CODE=`class Solution:
    def goodDaysToRobBank(self, security, time):
        n = len(security)
        before = [0] * n
        after = [0] * n
        for i in range(1, n):
            if security[i - 1] >= security[i]:
                before[i] = before[i - 1] + 1
        for i in range(n - 2, -1, -1):
            if security[i] <= security[i + 1]:
                after[i] = after[i + 1] + 1
        answer = []
        for i in range(time, n - time):
            left_ok = before[i] >= time
            right_ok = after[i] >= time
            if left_ok and right_ok:
                answer.append(i)
        return answer`;
function parse(input,live=false){
 let args=input;if(typeof input==='string')try{args=JSON.parse(input);}catch(_){args=null;}
 const security=args?.[0],time=args?.[1],max=live?100000:16;
 if(!Array.isArray(args)||args.length!==2||!Array.isArray(security)||security.length<1||security.length>max||!Array.from(security).every(x=>Number.isInteger(x)&&x>=0&&x<=100000)||!Number.isInteger(time)||time<0||time>100000)throw new RangeError(`2100: nhập [security, time], 1–${max} ngày; security[i], time nguyên trong [0,100000] / invalid arguments.`);
 return[[...security],time];
}
function build(input){
 const [security,time]=parse(input),n=security.length,native=runTrace({code:CODE,method:'goodDaysToRobBank',args:[security,time]}),code=CODE.split('\n'),leftSteps=Array(n).fill(null),rightSteps=Array(n).fill(null),checked=[];
 if(native.trace.truncated)throw new Error('2100: incomplete Python trace.');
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
  const previous=native.events[index-1]?.locals,kind=line===8?'before':line===11?'after':null,from=kind==='before'?x.i-1:x.i+1;
  const v={line,source:code[line-1].trim(),condition:event.branch,final:event.returning,security:[...security],time,phase,i:event.returning?null:i,pairCheck,
   before:x.before?[...x.before]:null,after:x.after?[...x.after]:null,leftSteps:[...leftSteps],rightSteps:[...rightSteps],leftOk,rightOk,
   update:kind?{kind,at:x.i,from,before:previous[kind][x.i],read:previous[kind][from],after:x[kind][x.i]}:null,
   checked:checked.map(h=>({...h})),answer:x.answer?[...x.answer]:null};
  return{title:bi(`Dòng ${line} · ${v.source}`,`Line ${line} · ${v.source}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[line],final:event.returning,vars:Object.entries(x).map(([name,value])=>({name,value})),bank2100View:v};
 });return{original:security,answer:native.answer,steps};
}
module.exports={2100:{id:2100,slug:'find-good-days-to-rob-the-bank',difficulty:'medium',category:{key:'dp',vi:'Quy hoạch động',en:'Dynamic Programming'},title:bi('Find Good Days to Rob the Bank','Find Good Days to Rob the Bank'),titleVi:bi('Tìm ngày có dãy bảo vệ phù hợp','Find days with the right guard pattern'),
 statement:bi('Ngày i cần đủ time ngày ở mỗi phía. Dãy bảo vệ không tăng từ i−time tới i, rồi không giảm từ i tới i+time. Cho phép các ngày bằng nhau; time=0 thì mọi ngày đều hợp lệ.','Day i needs time days on both sides. Guard counts must be non-increasing from i−time to i, then non-decreasing from i to i+time. Equality is allowed; time=0 makes every day valid.'),
 tags:[{key:'array',vi:'Mảng',en:'Array'},{key:'prefix-suffix',vi:'Tiền tố / Hậu tố',en:'Prefix / Suffix'}],inputKind:'string',defaultInput:'[[5,3,3,3,5,6,2],2]',inputLabel:bi('[security, time] · minh hoạ 1–16 ngày','[security, time] · visualize 1–16 days'),extraParams:[],debugMode:'line-by-line',sourceLanguage:'python',code:CODE.split('\n'),builder:build,liveArgs:input=>parse(input,true),
 approach:[bi('before[i] đếm bước không tăng kết thúc tại i; after[i] đếm bước không giảm bắt đầu tại i. Cần cả hai ≥ time. Ngày i được tính ở cả hai phía.','before[i] counts non-increasing steps ending at i; after[i] counts non-decreasing steps starting at i. Both must be ≥ time. Day i belongs to both comparisons.')],
 complexity:{time:'O(n)',space:'O(n)',note:bi('Đếm bước so sánh giữa hai ngày, không đếm số phần tử. Minh hoạ ≤16 ngày; live code hỗ trợ 100.000 ngày.','Count comparisons between days, rather than elements. Visualization: ≤16 days; live code supports 100,000.')}}};
