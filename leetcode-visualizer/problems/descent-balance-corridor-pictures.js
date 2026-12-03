'use strict';
const {runTrace}=require('./wasm-picture-trace');
const bi=(vi,en)=>({vi,en});
const C2110=`class Solution:
    def getDescentPeriods(self, prices):
        length = 0
        answer = 0
        for i in range(len(prices)):
            if i > 0 and prices[i - 1] - prices[i] == 1:
                length += 1
            else:
                length = 1
            answer += length
        return answer`;
const C2143=`class Solution:
    def countSubranges(self, nums1, nums2):
        MOD = 10**9 + 7
        answer = 0
        dp = {}
        for i in range(len(nums1)):
            a, b = nums1[i], nums2[i]
            next_dp = {}
            next_dp[a] = (next_dp.get(a, 0) + 1) % MOD
            next_dp[-b] = (next_dp.get(-b, 0) + 1) % MOD
            for total, count in dp.items():
                next_dp[total + a] = (next_dp.get(total + a, 0) + count) % MOD
                next_dp[total - b] = (next_dp.get(total - b, 0) + count) % MOD
            dp = next_dp
            answer = (answer + dp.get(0, 0)) % MOD
        return answer`;
const C2147=`class Solution:
    def numberOfWays(self, corridor):
        MOD = 10**9 + 7
        seats = []
        for i, ch in enumerate(corridor):
            if ch == "S":
                seats.append(i)
        if len(seats) == 0 or len(seats) % 2 == 1:
            return 0
        answer = 1
        for j in range(2, len(seats), 2):
            gap = seats[j] - seats[j - 1]
            answer = (answer * gap) % MOD
        return answer`;
function json(input){if(typeof input!=='string')return input;try{return JSON.parse(input);}catch(_){return null;}}
function parse2110(input,live=false){let a=json(input);if(Array.isArray(a)&&a.length===1&&Array.isArray(a[0]))a=a[0];const max=live?100000:16;if(!Array.isArray(a)||a.length<1||a.length>max||!Array.from(a).every(x=>Number.isInteger(x)&&x>=1&&x<=100000))throw new RangeError(`2110: 1–${max} giá nguyên trong [1,100000] / invalid prices.`);return[[...a]];}
function parse2143(input,live=false){const a=json(input),max=live?100:6;if(!Array.isArray(a)||a.length!==2||!Array.isArray(a[0])||!Array.isArray(a[1])||a[0].length<1||a[0].length>max||a[0].length!==a[1].length||!a.every(row=>Array.from(row).every(x=>Number.isInteger(x)&&x>=0&&x<=100)))throw new RangeError(`2143: [nums1, nums2], cùng 1–${max} số nguyên trong [0,100] / invalid arrays.`);return a.map(row=>[...row]);}
function parse2147(input,live=false){let a=input;if(typeof input==='string'&&(input.trim().startsWith('[')||input.trim().startsWith('"')))a=json(input);if(Array.isArray(a)&&a.length===1)a=a[0];const max=live?100000:24;if(typeof a!=='string'||a.length<1||a.length>max||!/^[SP]+$/.test(a))throw new RangeError(`2147: chuỗi 1–${max} ký tự S/P / invalid corridor.`);return[a];}
function stepsFor(code,method,args,key,make){const native=runTrace({code,method,args});if(native.trace.truncated)throw new Error('Incomplete Python trace.');const lines=code.split('\n');return{answer:native.answer,steps:native.events.map((event,index)=>{const v=make(event,index,native.events);Object.assign(v,{line:event.line,source:lines[event.line-1].trim(),condition:event.branch,final:event.returning});return{title:bi(`Dòng ${event.line} · ${v.source}`,`Line ${event.line} · ${v.source}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[event.line],final:event.returning,vars:Object.entries(event.locals).map(([name,value])=>({name,value})),[key]:v};})};}
function build2110(input){const [prices]=parse2110(input),history=[];let i=null,length=null,linked=null;const r=stepsFor(C2110,'getDescentPeriods',[prices],'descent2110View',(e,index)=>{const x=e.locals,l=e.line;if(l===5){i=e.branch?x.i:null;length=linked=null;}if(l===6)linked=e.branch;if(l===7||l===9)length=x.length;if(l===10)history.push({i:x.i,length:x.length,total:x.answer,step:index});return{prices:[...prices],i,length,linked,history:history.map(h=>({...h})),answer:x.answer??null,committed:l===10};});return{original:prices,...r};}
const pairs=x=>(x?.__pairs__??Object.entries(x??{})).map(([sum,count])=>[Number(sum),count]).sort((a,b)=>a[0]-b[0]);
function build2143(input){const [nums1,nums2]=parse2143(input);let i=null,total=null,update=null,dpPaths=new Map(),nextPaths=new Map();const balanced=[];const add=(target,paths)=>nextPaths.set(target,[...(nextPaths.get(target)??[]),...paths]);const r=stepsFor(C2143,'countSubranges',[nums1,nums2],'balance2143View',(e,index)=>{const x=e.locals,l=e.line;update=null;if(l===6){i=e.branch?x.i:null;total=null;}if(l===8)nextPaths=new Map();if(l===11)total=e.branch?x.total:null;
 if(l===9||l===10){const side=l===9?0:1,target=side===0?x.a:-x.b;add(target,[{left:x.i,picks:[side]}]);update={kind:'start',side,from:0,target,amount:1};}
 if(l===12||l===13){const side=l===12?0:1,target=x.total+(side===0?x.a:-x.b);add(target,(dpPaths.get(x.total)??[]).map(p=>({left:p.left,picks:[...p.picks,side]})));update={kind:'extend',side,from:x.total,target,amount:x.count};}
 if(l===14)dpPaths=nextPaths;if(l===15)balanced.push(...(dpPaths.get(0)??[]).map(p=>({...p,right:x.i,step:index})));
 return{nums1:[...nums1],nums2:[...nums2],i,total,update,dp:pairs(x.dp),next:pairs(x.next_dp),answer:x.answer??null,added:l===14||l===15?(dpPaths.get(0)??[]).length:null,balanced:balanced.slice(0,24).map(p=>({...p,picks:[...p.picks]})),balancedCount:balanced.length};});return{original:nums1,...r};}
function build2147(input){const [corridor]=parse2147(input),factors=[];let i=null,j=null,gap=null,valid=null;const r=stepsFor(C2147,'numberOfWays',[corridor],'corridor2147View',(e,index,events)=>{const x=e.locals,l=e.line;if(l===5)i=e.branch?x.i:null;if(l===8)valid=!e.branch;if(l===11){j=e.branch?x.j:null;gap=null;}if(l===12)gap=x.gap;if(l===13)factors.push({left:x.seats[x.j-1],right:x.seats[x.j],gap:x.gap,before:events[index-1].locals.answer,result:x.answer,step:index});return{corridor,i,j,gap,valid,seats:x.seats?[...x.seats]:[],answer:e.returning?e.returned:x.answer??null,factors:factors.map(f=>({...f}))};});return{original:corridor,...r};}
const base=(id,slug,title,vi,code,method,parse,build)=>({id,slug,difficulty:id===2110?'medium':'hard',category:{key:'dp',vi:'Quy hoạch động',en:'Dynamic Programming'},title:bi(title,title),titleVi:bi(vi,title),inputKind:'string',extraParams:[],debugMode:'line-by-line',sourceLanguage:'python',code:code.split('\n'),builder:build,liveArgs:input=>parse(input,true),tags:[{key:'array',vi:'Mảng',en:'Array'}]});
module.exports={
 2110:{...base(2110,'number-of-smooth-descent-periods-of-a-stock','Number of Smooth Descent Periods of a Stock','Đếm đoạn giá giảm đúng 1',C2110,'getDescentPeriods',parse2110,build2110),defaultInput:'[[3,2,1,4]]',inputLabel:bi('[prices] · 1–16 ngày','[prices] · 1–16 days'),statement:bi('Đếm mọi đoạn liên tiếp không rỗng có giá giảm đúng 1 mỗi ngày. Một ngày riêng lẻ luôn hợp lệ.','Count nonempty contiguous periods whose prices drop by exactly 1 each day. Every single day is valid.'),approach:[bi('length là độ dài chuỗi giảm đúng 1 kết thúc hôm nay. Có đúng length đoạn mới kết thúc tại ngày này.','length is the current descending run length. Exactly length new periods end on this day.')],complexity:{time:'O(n)',space:'O(1)',note:bi('Minh hoạ tối đa 16 giá; live code hỗ trợ 100.000 giá.','Visualize up to 16 prices; live code supports 100,000.')}},
 2143:{...base(2143,'choose-numbers-from-two-arrays-in-range','Choose Numbers From Two Arrays in Range','Chọn mỗi cột một số, cân bằng hai tổng',C2143,'countSubranges',parse2143,build2143),premium:true,defaultInput:'[[1,2,5],[2,6,3]]',inputLabel:bi('[nums1, nums2] · mỗi hàng 1–6 số','[nums1, nums2] · 1–6 values per row'),statement:bi('Chọn một đoạn cột liên tiếp. Mỗi cột lấy đúng một số từ một trong hai hàng. Đếm các cách có tổng chọn ở hàng 1 bằng tổng chọn ở hàng 2, modulo 10⁹+7. Cùng đoạn nhưng chọn khác hàng vẫn là cách khác.','Choose a contiguous column range and exactly one value per column. Count choices with equal sums from the two rows, modulo 10⁹+7. Different row choices in the same range count separately.'),approach:[bi('Chọn hàng 1: cộng a; chọn hàng 2: trừ b. DP đếm theo hiệu tổng của các đoạn kết thúc tại i. Mỗi cột vừa mở đoạn mới, vừa nối đoạn trước.','Choose row 1: add a; choose row 2: subtract b. DP counts ending-at-i ranges by sum difference. Start a new range or extend the previous column.')],complexity:{time:'O(n · S)',space:'O(S)',note:bi('S là miền hiệu tổng có thể đạt. Minh hoạ ≤6 cột; live code ≤100 cột, giá trị 0–100.','S is the reachable difference range. Visualize ≤6 columns; live code supports ≤100 columns, values 0–100.')}},
 2147:{...base(2147,'number-of-ways-to-divide-a-long-corridor','Number of Ways to Divide a Long Corridor','Ghép hai ghế, chọn chỗ đặt vách',C2147,'numberOfWays',parse2147,build2147),tags:[{key:'string',vi:'Chuỗi',en:'String'},{key:'combinatorics',vi:'Tổ hợp',en:'Combinatorics'}],defaultInput:'SSPPSPS',inputLabel:bi('corridor · 1–24 ký tự S/P','corridor · 1–24 characters S/P'),statement:bi('Mỗi phần hành lang phải có đúng 2 ghế S và tuỳ ý cây P. Đếm các cách đặt vách giữa hai ô, modulo 10⁹+7. Hai đầu đã có vách.','Each corridor section needs exactly 2 seats S and any number of plants P. Count divider placements between cells, modulo 10⁹+7. Both outer dividers already exist.'),approach:[bi('Ghép các ghế thành từng cặp theo thứ tự. Giữa ghế cuối cặp trước và ghế đầu cặp sau có gap chỗ đặt vách; nhân các gap. Không có ghế hoặc số ghế lẻ thì trả 0.','Pair seats in order. The gap between adjacent pairs gives the divider choices; multiply the gaps. Zero or odd seat counts give 0.')],complexity:{time:'O(n)',space:'O(n)',note:bi('Lưu vị trí ghế để nhìn rõ khoảng cách giữa các cặp. Minh hoạ ≤24 ô; live code ≤100.000 ô.','Store seat positions to show gaps between pairs. Visualize ≤24 cells; live code supports ≤100,000.')}}
};
