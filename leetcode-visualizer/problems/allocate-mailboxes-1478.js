'use strict';
const {runTrace}=require('./wasm-picture-trace');
const bi=(vi,en)=>({vi,en});
const CODE=`class Solution:
    def minDistance(self, houses, k):
        houses.sort()
        n = len(houses)
        cost = [[0] * n for _ in range(n)]
        for left in range(n):
            for right in range(left, n):
                mid = (left + right) // 2
                for house in range(left, right + 1):
                    cost[left][right] += abs(houses[house] - houses[mid])

        dp = [[float("inf")] * (n + 1) for _ in range(k + 1)]
        dp[0][0] = 0
        for boxes in range(1, k + 1):
            for end in range(boxes, n + 1):
                for start in range(boxes - 1, end):
                    if dp[boxes - 1][start] == float("inf"):
                        continue
                    candidate = dp[boxes - 1][start] + cost[start][end - 1]
                    if candidate < dp[boxes][end]:
                        dp[boxes][end] = candidate
        return dp[k][n]`;
const CODE2=`class Solution:
    def minDistance(self, houses, k):
        houses.sort()
        n = len(houses)

        cost = [[0] * n for _ in range(n)]

        for left in range(n - 1, -1, -1):
            for right in range(left + 1, n):
                cost[left][right] = (
                    cost[left + 1][right - 1]
                    + houses[right] - houses[left]
                )

        dp = [[float("inf")] * (n + 1)
              for _ in range(k + 1)]

        dp[0][0] = 0

        for boxes in range(1, k + 1):
            for end in range(boxes, n + 1):
                for start in range(boxes - 1, end):
                    dp[boxes][end] = min(
                        dp[boxes][end],
                        dp[boxes - 1][start]
                        + cost[start][end - 1]
                    )

        return dp[k][n]`;
const LABELS=[bi('1. Cộng khoảng cách từng nhà','1. Sum individual house distances'),bi('2. Tối ưu · cost từ hai đầu','2. Optimized · cost from endpoints')];
function parse(input,live=false){
 let args=input;if(typeof input==='string')try{args=JSON.parse(input);}catch(_){args=null;}
 const [houses,k]=Array.isArray(args)?args:[],max=live?100:7;
 if(!Array.isArray(args)||args.length!==2||!Array.isArray(houses)||houses.length<1||houses.length>max||!Array.from(houses).every(x=>Number.isInteger(x)&&x>=1&&x<=10000)||new Set(houses).size!==houses.length||!Number.isInteger(k)||k<1||k>houses.length)throw new RangeError(`1478: nhập [houses, k], 1–${max} vị trí nguyên khác nhau trong [1,10000], 1 ≤ k ≤ n / invalid arguments.`);
 return[[...houses],k];
}
function groups(houses,cuts){return cuts.map(([left,right])=>{const mid=Math.floor((left+right)/2),position=houses[mid],distance=houses.slice(left,right+1).reduce((s,x)=>s+Math.abs(x-position),0);return{left,right,mid,position,distance};});}
function build(input){
 const [original,k]=parse(input),houses=[...original].sort((a,b)=>a-b),n=houses.length,native=runTrace({code:CODE,method:'minDistance',args:[original,k]}),code=CODE.split('\n'),paths=Array.from({length:k+1},()=>Array.from({length:n+1},()=>[])),written=Array.from({length:k+1},()=>Array(n+1).fill(null)),costDone=Array.from({length:n},()=>Array(n).fill(null));
 if(native.trace.truncated)throw new Error('1478: incomplete Python trace.');
 let left=null,right=null,mid=null,house=null,visited=[],boxes=null,end=null,start=null,candidate=null,before=null,accepted=null;
 const steps=native.events.map((event,index)=>{
  const x=event.locals,line=event.line;
  if(line===6){left=event.branch?x.left:null;right=mid=house=null;visited=[];}
  if(line===7){right=event.branch?x.right:null;mid=house=null;visited=[];}
  if(line===8)mid=x.mid;
  if(line===9){house=event.branch?x.house:null;if(event.branch===false)costDone[x.left][x.right]=index;}
  if(line===10)visited.push(x.house);
  if(line===13)written[0][0]=index;
  if(line===14){boxes=event.branch?x.boxes:null;end=start=candidate=before=accepted=null;}
  if(line===15){end=event.branch?x.end:null;start=candidate=before=accepted=null;}
  if(line===16){start=event.branch?x.start:null;candidate=before=accepted=null;}
  if(line===19){candidate=x.candidate;before=x.dp[x.boxes][x.end];}
  if(line===20)accepted=event.branch;
  if(line===21){written[x.boxes][x.end]=index;paths[x.boxes][x.end]=[...paths[x.boxes-1][x.start],[x.start,x.end-1]];}
  const v={line,source:code[line-1].trim(),condition:event.branch,final:event.returning,phase:line<=10?'cost':line<14?'init':event.returning?'result':'dp',
   houses:[...houses],original:[...original],k,n,left,right,mid,house,visited:[...visited],cost:x.cost?x.cost.map(a=>[...a]):null,costDone:costDone.map(a=>[...a]),
   boxes,end,start,candidate,before,accepted,dp:x.dp?x.dp.map(a=>[...a]):null,written:written.map(a=>[...a]),
   prefix:boxes!==null&&start!==null?groups(houses,paths[boxes-1][start]):[],plan:event.returning?groups(houses,paths[k][n]):null,answer:event.returning?native.answer:null};
  return{title:bi(`Dòng ${line} · ${v.source}`,`Line ${line} · ${v.source}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[line],final:event.returning,vars:Object.entries(x).map(([name,value])=>({name,value})),mailboxes1478View:v};
 });return{original,answer:native.answer,steps};
}
function buildOptimized(input){
 const [original,k]=parse(input),houses=[...original].sort((a,b)=>a-b),n=houses.length,native=runTrace({code:CODE2,method:'minDistance',args:[original,k]}),code=CODE2.split('\n'),paths=Array.from({length:k+1},()=>Array.from({length:n+1},()=>[])),written=Array.from({length:k+1},()=>Array(n+1).fill(null)),costDone=Array.from({length:n},()=>Array(n).fill(null));
 if(native.trace.truncated)throw new Error('1478: incomplete optimized Python trace.');
 let left=null,right=null,boxes=null,end=null,start=null,candidate=null,before=null,accepted=null,dpStage=null;
 const steps=native.events.map((event,index)=>{
  const x=event.locals,line=event.line;let dpAssigned=false;
  if(line===6)for(let l=0;l<n;l++)for(let r=0;r<=l;r++)costDone[l][r]=index;
  if(line===8){left=event.branch?x.left:null;right=null;}
  if(line===9)right=event.branch?x.right:null;
  if(line===10)costDone[x.left][x.right]=index;
  if(line===18)written[0][0]=index;
  if(line===20){boxes=event.branch?x.boxes:null;end=start=candidate=before=accepted=dpStage=null;}
  if(line===21){end=event.branch?x.end:null;start=candidate=before=accepted=dpStage=null;}
  if(line===22){start=event.branch?x.start:null;candidate=before=accepted=dpStage=null;}
  // Multiline expressions emit their real physical-line events. The first
  // line 23 reads the destination; the second occurs after min() is stored.
  if(line===23&&candidate===null){before=x.dp[x.boxes][x.end];dpStage='read';}
  if(line===25&&native.events[index-1]?.line===26){
   const prefix=x.dp[x.boxes-1][x.start];candidate=prefix==='∞'?'∞':prefix+x.cost[x.start][x.end-1];
   accepted=candidate!=='∞'&&(before==='∞'||candidate<before);dpStage='candidate';
  }
  if(line===23&&candidate!==null){dpAssigned=true;dpStage='write';if(accepted){written[x.boxes][x.end]=index;paths[x.boxes][x.end]=[...paths[x.boxes-1][x.start],[x.start,x.end-1]];}}
  const costUpdate=left!==null&&right!==null?{left,right,innerLeft:left+1,innerRight:right-1,inner:x.cost[left+1][right-1],span:houses[right]-houses[left],committed:line===10,result:line===10?x.cost[left][right]:null}:null;
  const v={method:2,line,source:code[line-1].trim(),condition:event.branch,final:event.returning,phase:line<=12?'cost':line<20?'init':event.returning?'result':'dp',
   houses:[...houses],original:[...original],k,n,left,right,mid:left===null||right===null?null:Math.floor((left+right)/2),house:null,visited:[],cost:x.cost?x.cost.map(a=>[...a]):null,costDone:costDone.map(a=>[...a]),costUpdate,
   boxes,end,start,candidate,before,accepted,dpStage,dpAssigned,dp:x.dp?x.dp.map(a=>[...a]):null,written:written.map(a=>[...a]),
   prefix:boxes!==null&&start!==null?groups(houses,paths[boxes-1][start]):[],plan:event.returning?groups(houses,paths[k][n]):null,answer:event.returning?native.answer:null};
  return{title:bi(`Dòng ${line} · ${v.source}`,`Line ${line} · ${v.source}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[line],codeBlock:2,final:event.returning,vars:Object.entries(x).map(([name,value])=>({name,value})),mailboxes1478View:v};
 });return{original,answer:native.answer,steps};
}
module.exports={1478:{id:1478,slug:'allocate-mailboxes',difficulty:'hard',category:{key:'dp',vi:'Quy hoạch động',en:'Dynamic Programming'},title:bi('Allocate Mailboxes','Allocate Mailboxes'),titleVi:bi('Đặt hòm thư trên phố','Place mailboxes on a street'),
 statement:bi('Đặt k hòm thư để tổng khoảng cách từ mỗi nhà tới hòm thư gần nhất nhỏ nhất. Các nhà có vị trí khác nhau.','Place k mailboxes to minimize the total distance from each house to its nearest mailbox. House positions are distinct.'),
 inputKind:'string',defaultInput:'[[1,4,8,10,20],3]',inputLabel:bi('[houses, k] · minh hoạ tối đa 7 nhà','[houses, k] · visualize up to 7 houses'),extraParams:[{key:'approach',type:'select',default:'1',label:bi('Cách giải','Approach'),options:LABELS.map((label,j)=>({value:String(j+1),label}))}],debugMode:'line-by-line',sourceLanguage:'python',code:CODE.split('\n'),codeLabel:LABELS[0],code2:CODE2.split('\n'),code2Label:LABELS[1],builder:(input,params={})=>Number(params.approach)===2?buildOptimized(input):build(input),builder2:buildOptimized,liveArgs:input=>parse(input,true),tags:[{key:'array',vi:'Mảng',en:'Array'},{key:'sorting',vi:'Sắp xếp',en:'Sorting'}],
 approach:[bi('Cách 2: cost[l][r] = cost[l+1][r−1] + houses[r] − houses[l]. Hai đầu nằm hai phía của trung vị; duyệt l từ phải sang trái.','Approach 2: cost[l][r] = cost[l+1][r−1] + houses[r] − houses[l]. The endpoints straddle the median; scan l from right to left.'),bi('Sắp nhà theo vị trí. Một nhóm liên tiếp dùng một hòm thư ở trung vị. dp[b][j] thử mọi chỗ tách để phục vụ j nhà đầu bằng b hòm thư.','Sort the houses. A consecutive group uses one mailbox at its median. dp[b][j] tries each split to serve the first j houses with b mailboxes.')],
 complexity2:{time:'O(n² + k · n²)',space:'O(n² + k · n)',note:bi('Tính cost mỗi đoạn O(1); tổng tiền xử lý O(n²). DP thử các chỗ tách: O(k · n²).','O(1) per interval cost; O(n²) preprocessing. Partition DP takes O(k · n²).')},
 complexity:{time:'O(n³ + k · n²)',space:'O(n² + k · n)',note:bi('Tính trực tiếp khoảng cách từng nhà để debug rõ. Minh hoạ tối đa 7 nhà; live code hỗ trợ 100 nhà.','Distances are summed explicitly for clear line debugging. Visualization: up to 7 houses; live code supports 100.')}}};
