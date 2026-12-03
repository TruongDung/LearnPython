'use strict';
const {runTrace}=require('./wasm-picture-trace');
const BASE={714:require('./greedy')[714],...require('./dp'),...require('./easy-600-699'),...require('./easy-700-799'),...require('./count-different-palindromic-subsequences-730')};
const bi=(vi,en)=>({vi,en}),copy=x=>JSON.parse(JSON.stringify(x));
const CODE673=`class Solution:
    def findNumberOfLIS(self, nums):
        n = len(nums)
        length = [1] * n
        count = [1] * n
        for i in range(n):
            for j in range(i):
                if nums[j] < nums[i]:
                    if length[j] + 1 > length[i]:
                        length[i] = length[j] + 1
                        count[i] = count[j]
                    elif length[j] + 1 == length[i]:
                        count[i] += count[j]
        max_len = max(length)
        answer = 0
        for k in range(n):
            if length[k] == max_len:
                answer += count[k]
        return answer`;
const CODE691=`from collections import Counter
from functools import lru_cache

class Solution:
    def minStickers(self, stickers, target):
        n = len(target)
        full = (1 << n) - 1
        counts = [Counter(word) for word in stickers]
        @lru_cache(None)
        def solve(mask):
            if mask == full:
                return 0
            first = next(i for i in range(n) if not mask >> i & 1)
            best = float("inf")
            for index, sticker in enumerate(counts):
                if not sticker[target[first]]:
                    continue
                left = sticker.copy()
                next_mask = mask
                for pos, ch in enumerate(target):
                    if not next_mask >> pos & 1 and left[ch]:
                        next_mask |= 1 << pos
                        left[ch] -= 1
                candidate = 1 + solve(next_mask)
                best = min(best, candidate)
            return best
        answer = solve(0)
        return -1 if answer == float("inf") else answer`;
const CODE712=`class Solution:
    def minimumDeleteSum(self, s1, s2):
        m, n = len(s1), len(s2)
        dp = [[0] * (n + 1) for _ in range(m + 1)]
        for i in range(1, m + 1):
            dp[i][0] = dp[i - 1][0] + ord(s1[i - 1])
        for j in range(1, n + 1):
            dp[0][j] = dp[0][j - 1] + ord(s2[j - 1])
        for i in range(1, m + 1):
            for j in range(1, n + 1):
                if s1[i - 1] == s2[j - 1]:
                    dp[i][j] = dp[i - 1][j - 1]
                else:
                    delete1 = ord(s1[i - 1]) + dp[i - 1][j]
                    delete2 = ord(s2[j - 1]) + dp[i][j - 1]
                    dp[i][j] = min(delete1, delete2)
        return dp[m][n]`;
const CODE714=`class Solution:
    def maxProfit(self, prices, fee):
        cash, hold = 0, -prices[0]
        for day in range(1, len(prices)):
            old_cash, old_hold = cash, hold
            buy = old_cash - prices[day]
            sell = old_hold + prices[day] - fee
            hold = max(old_hold, buy)
            cash = max(old_cash, sell)
        return cash`;
const CODE718=`class Solution:
    def findLength(self, nums1, nums2):
        dp = [0] * (len(nums2) + 1)
        answer = 0
        for i, value in enumerate(nums1):
            following = [0] * (len(nums2) + 1)
            for j, other in enumerate(nums2, 1):
                if value == other:
                    following[j] = dp[j - 1] + 1
                else:
                    following[j] = 0
                answer = max(answer, following[j])
            dp = following
        return answer`;
const CODE727=`class Solution:
    def minWindow(self, s1, s2):
        if not s2:
            return ""
        dp = [-1] * len(s2)
        best = ""
        for i, ch in enumerate(s1):
            for j in range(len(s2) - 1, -1, -1):
                if ch == s2[j]:
                    dp[j] = i if j == 0 else dp[j - 1]
            if dp[-1] >= 0:
                candidate = s1[dp[-1]:i + 1]
                if not best or len(candidate) < len(best):
                    best = candidate
        return best`;
const CODE730=BASE[730].code.join('\n');
const CODE750=`class Solution:
    def countCornerRectangles(self, grid):
        pairs, answer = {}, 0
        for r, row in enumerate(grid):
            columns = [c for c, value in enumerate(row) if value]
            for i, left in enumerate(columns):
                for right in columns[i + 1:]:
                    key = (left, right)
                    answer += pairs.get(key, 0)
                    pairs[key] = pairs.get(key, 0) + 1
        return answer`;
const CODE764=BASE[764].code.filter(line=>!line.includes('assert')).join('\n');
function json(x){if(typeof x!=='string')return x;try{return JSON.parse(x);}catch(_){return null;}}
function parse(id,input,params={},live=false){let a=json(input);const fail=message=>{throw new RangeError(`${id}: ${message}`);};if(id===673){if(!Array.isArray(a)||a.length<1||a.length>(live?2000:12)||!a.every(n=>Number.isInteger(n)&&Math.abs(n)<=1000000))fail('nums: số nguyên; minh hoạ ≤12, live ≤2000.');return[[...a]];}
 if(id===691){if(!Array.isArray(a)||a.length!==2||!Array.isArray(a[0])||a[0].length<1||a[0].length>(live?50:4)||!a[0].every(s=>typeof s==='string'&&/^[a-z]{1,10}$/.test(s))||typeof a[1]!=='string'||!/^[a-z]+$/.test(a[1])||a[1].length>(live?15:7))fail('[stickers,target]: minh hoạ ≤4 sticker, target ≤7; live ≤50 và 15.');return[[...a[0]],a[1]];}
 if(id===712||id===727){if(id===712&&!Array.isArray(a))a=[input,params.s2??'eat'];const max1=live?(id===727?20000:1000):(id===727?16:8),max2=live?(id===727?100:1000):8;if(!Array.isArray(a)||a.length!==2||!a.every(s=>typeof s==='string'&&/^[a-z]*$/.test(s))||a[0].length>max1||a[1].length>max2)fail(`hai chuỗi a–z, minh hoạ ≤${max1} và ${max2} ký tự.`);return[...a];}
 if(id===714){let prices=a,fee=params.fee??2;if(Array.isArray(a)&&Array.isArray(a[0]))[prices,fee]=a;if(!Array.isArray(prices)||!prices.length||prices.length>(live?50000:12)||!prices.every(n=>Number.isInteger(n)&&n>=1&&n<50000)||!Number.isInteger(fee)||fee<0||fee>=50000)fail('prices: 1–49999; fee: 0–49999; minh hoạ ≤12 ngày.');return[[...prices],fee];}
 if(id===718){if(!Array.isArray(a)||a.length!==2||!a.every(row=>Array.isArray(row)&&row.length>=1&&row.length<=(live?1000:8)&&row.every(n=>Number.isInteger(n)&&n>=0&&n<=100)))fail('[nums1,nums2]: số 0–100, minh hoạ ≤8 số mỗi mảng.');return a.map(row=>[...row]);}
 if(id===730){let s=typeof input==='string'?input:a;if(Array.isArray(s)&&s.length===1)s=s[0];if(typeof s!=='string'||!/^[a-d]+$/.test(s)||s.length>(live?1000:10))fail('chuỗi a–d, minh hoạ ≤10 ký tự; live ≤1000.');return[s];}
 if(id===750){const g=a?.[0];if(!Array.isArray(a)||a.length!==1||!Array.isArray(g)||g.length<1||g.length>(live?200:6)||!Array.isArray(g[0])||!g[0].length||g[0].length>(live?200:6)||!g.every(row=>Array.isArray(row)&&row.length===g[0].length&&row.every(n=>n===0||n===1)))fail('[grid]: ma trận 0/1; minh hoạ ≤6×6, live ≤200×200.');return[g.map(row=>[...row])];}
 if(id===764){const[n,mines]=a??[];if(!Array.isArray(a)||a.length!==2||!Number.isInteger(n)||n<1||n>(live?500:7)||!Array.isArray(mines)||mines.length>5000||!mines.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isInteger(v)&&v>=0&&v<n))||new Set(mines.map(p=>p.join(','))).size!==mines.length)fail('[n,mines]: toạ độ khác nhau; minh hoạ n≤7, live n≤500.');return[n,mines.map(p=>[...p])];}}
function trace(id,code,method,args,make){const native=runTrace({code,method,args,maxEvents:30000,failOnTruncate:true});if(native.trace.truncated)throw new Error(`${id}: trace incomplete; use smaller input.`);const source=code.split('\n');return{answer:native.answer,steps:native.events.map((e,index)=>{const v=make(e,index,native.events);Object.assign(v,{id,line:e.line,scope:e.scope,source:source[e.line-1].trim(),condition:e.branch,final:e.returning&&e.scope===method});return{title:bi(`Dòng ${e.line} · ${v.source}`,`Line ${e.line} · ${v.source}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[e.line],final:v.final,vars:Object.entries(e.locals).map(([name,value])=>({name,value})),sequenceChoiceView:v};})};}
function build673(input){const[nums]=parse(673,input),n=nums.length,paths=nums.map((_,j)=>[[j]]),parents=nums.map(()=>[]),written=nums.map(()=>null),contributions=[];let i=null,j=null,valid=null,decision=null;const r=trace(673,CODE673,'findNumberOfLIS',[nums],(e,index)=>{const x=e.locals,l=e.line;if(l===5)written.fill(index);if(l===6){i=e.branch?x.i:null;j=valid=decision=null;}if(l===7){j=e.branch?x.j:null;valid=decision=null;}if(l===8)valid=e.branch;if(l===9)decision=e.branch?'replace':'compare';if(l===12)decision=e.branch?'add':'skip';if(l===11){paths[x.i]=paths[x.j].map(p=>[...p,x.i]);parents[x.i]=[x.j];written[x.i]=index;}if(l===13){paths[x.i].push(...paths[x.j].map(p=>[...p,x.i]));parents[x.i].push(x.j);written[x.i]=index;}if(l===18)contributions.push({i:x.k,count:x.count[x.k],total:x.answer,step:index});const final=e.returning;return{nums:[...nums],i,j,valid,decision,length:x.length?[...x.length]:null,count:x.count?[...x.count]:null,parents:parents.map(p=>[...p]),written:[...written],paths:(final?paths.flatMap((p,j)=>x.length[j]===x.max_len?p:[]):i===null?[]:paths[i]).slice(0,24).map(p=>[...p]),contributions:copy(contributions),maxLen:x.max_len??null,total:x.answer??null,answer:final?e.returned:null};});return{original:nums,...r};}
function build691(input){const[stickers,target]=parse(691,input),memo=new Map(),working=new Map();const r=trace(691,CODE691,'minStickers',[stickers,target],(e,index)=>{const x=e.locals,l=e.line;let active=null;if(e.scope==='solve'){if(l===14)working.set(x.mask,{mask:x.mask,first:x.first,best:x.best,plan:[],index:null,next:null,pos:null,used:[],candidate:null});active=working.get(x.mask)??{mask:x.mask,plan:[],used:[],index:null,next:null,pos:null,candidate:null,best:null,first:null};if(l===15){active.index=e.branch?x.index:null;active.next=active.pos=active.candidate=null;active.used=[];}if(l===19)active.next=x.next_mask;if(l===20)active.pos=e.branch?x.pos:null;if(l===22){active.next=x.next_mask;active.used.push(x.pos);}if(l===24)active.candidate=x.candidate;if(l===25){if(x.best!==active.best&&x.best!=='∞'){const child=memo.get(x.next_mask);active.plan=[{index:x.index,from:x.mask,to:x.next_mask,used:[...active.used]},...(child?.plan??[])];}active.best=x.best;}if(e.returning)memo.set(x.mask,{mask:x.mask,value:e.returned,plan:copy(active.plan),step:index});}const final=e.returning&&e.scope==='minStickers',root=memo.get(0);return{stickers:[...stickers],target,active:active?copy(active):null,frames:e.frames.filter(f=>f.name==='solve').map(f=>f.locals.mask),memo:[...memo.values()].map(m=>({mask:m.mask,value:m.value,step:m.step})),plan:final?copy(root?.plan??[]):[],answer:final?e.returned:null};});return{original:[...target],...r};}
function deletePlan(a,b,dp){let i=a.length,j=b.length;const moves=[],cells=[[i,j]];while(i||j){if(i&&j&&a[i-1]===b[j-1]){moves.push({kind:'keep',a:a[--i],b:b[--j],i,j,cost:0});}else if(i&&(!j||dp[i][j]===dp[i-1][j]+a.charCodeAt(i-1))){i--;moves.push({kind:'delete1',a:a[i],b:'',i,j,cost:a.charCodeAt(i)});}else{j--;moves.push({kind:'delete2',a:'',b:b[j],i,j,cost:b.charCodeAt(j)});}cells.push([i,j]);}return{moves:moves.reverse(),cells:cells.reverse()};}
function build712(input,params){const[a,b]=parse(712,input,params),written=Array.from({length:a.length+1},()=>Array(b.length+1).fill(null));let i=null,j=null,equal=null,delete1=null,delete2=null;const r=trace(712,CODE712,'minimumDeleteSum',[a,b],(e,index)=>{const x=e.locals,l=e.line;let update=false;if(l===4)written[0][0]=index;if(l===6)written[x.i][0]=index;if(l===8)written[0][x.j]=index;if(l===9){i=e.branch?x.i:null;j=equal=delete1=delete2=null;}if(l===10){j=e.branch?x.j:null;equal=delete1=delete2=null;}if(l===11)equal=e.branch;if(l===14)delete1=x.delete1;if(l===15)delete2=x.delete2;if(l===12||l===16){written[x.i][x.j]=index;update=true;}return{a,b,i,j,equal,delete1,delete2,update,dp:x.dp?x.dp.map(row=>[...row]):null,written:copy(written),plan:e.returning?deletePlan(a,b,x.dp):null,answer:e.returning?e.returned:null};});return{original:[...a],...r};}
function build714(input,params){const[prices,fee]=parse(714,input,params),history=[];let cashPlan=[],holdPlan=[{day:0,kind:'buy',price:prices[0]}],oldCashPlan=[],oldHoldPlan=[],day=null,buy=null,sell=null;const r=trace(714,CODE714,'maxProfit',[prices,fee],(e,index)=>{const x=e.locals,l=e.line;if(l===3)history.push({day:0,cash:x.cash,hold:x.hold,step:index});if(l===4){day=e.branch?x.day:null;buy=sell=null;}if(l===5){oldCashPlan=copy(cashPlan);oldHoldPlan=copy(holdPlan);}if(l===6)buy=x.buy;if(l===7)sell=x.sell;if(l===8&&x.buy>x.old_hold)holdPlan=[...copy(oldCashPlan),{day:x.day,kind:'buy',price:prices[x.day]}];if(l===9){if(x.sell>x.old_cash)cashPlan=[...copy(oldHoldPlan),{day:x.day,kind:'sell',price:prices[x.day],fee}];history.push({day:x.day,cash:x.cash,hold:x.hold,step:index});}return{prices:[...prices],fee,day,buy,sell,cash:x.cash??null,hold:x.hold??null,oldCash:x.old_cash??null,oldHold:x.old_hold??null,cashPlan:copy(cashPlan),holdPlan:copy(holdPlan),history:copy(history),plan:e.returning?copy(cashPlan):null,answer:e.returning?e.returned:null};});return{original:prices,...r};}
function build718(input){const[a,b]=parse(718,input),history=Array.from({length:a.length+1},()=>Array(b.length+1).fill(null)),written=history.map(r=>r.map(()=>null));let i=null,j=null,equal=null,best={length:0,endA:0,endB:0},known=null;const r=trace(718,CODE718,'findLength',[a,b],(e,index)=>{const x=e.locals,l=e.line;if(l===3){history[0].fill(0);written[0].fill(index);}if(l===5){i=e.branch?x.i:null;j=equal=null;known=null;}if(l===6){history[x.i+1][0]=0;written[x.i+1][0]=index;known=Array(b.length+1).fill(false);known[0]=true;}if(l===7){j=e.branch?x.j:null;equal=null;}if(l===8)equal=e.branch;if(l===9||l===11){history[x.i+1][x.j]=x.following[x.j];written[x.i+1][x.j]=index;known[x.j]=true;}if(l===12&&x.answer>best.length)best={length:x.answer,endA:x.i+1,endB:x.j};return{a:[...a],b:[...b],i,j,equal,best:{...best},dp:x.dp?[...x.dp]:null,following:x.following?[...x.following]:null,known:known&&[...known],history:copy(history),written:copy(written),answer:e.returning?e.returned:null};});return{original:a,...r};}
function build727(input){const[s1,s2]=parse(727,input),paths=Array.from({length:s2.length},()=>[]),written=Array(s2.length).fill(null),windows=[];let i=null,j=null,candidate=null,best=null;const r=trace(727,CODE727,'minWindow',[s1,s2],(e,index)=>{const x=e.locals,l=e.line;if(l===7){i=e.branch?x.i:null;j=candidate=null;}if(l===8)j=e.branch?x.j:null;if(l===10){paths[x.j]=x.dp[x.j]<0?[]:x.j===0?[x.i]:[...paths[x.j-1],x.i];written[x.j]=index;}if(l===12){candidate={start:x.dp.at(-1),end:x.i+1,text:x.candidate,path:[...paths.at(-1)]};windows.push({...candidate,step:index});}if(l===14)best=copy(candidate);return{s1,s2,i,j,dp:x.dp?[...x.dp]:null,written:[...written],paths:copy(paths),candidate:candidate&&copy(candidate),best:best&&copy(best),windows:copy(windows),answer:e.returning?e.returned:null};});return{original:[...s1],...r};}
function palindromes(s,left,right){if(left>right)return[];const map=new Map(),n=right-left+1;for(let mask=1;mask<2**n;mask++){const indices=[];for(let j=0;j<n;j++)if(mask>>j&1)indices.push(left+j);const word=indices.map(j=>s[j]).join('');if(word===[...word].reverse().join('')&&!map.has(word))map.set(word,{word,indices});}return[...map.values()].sort((a,b)=>a.word.length-b.word.length||a.word.localeCompare(b.word));}
function build730(input){const[s]=parse(730,input),written=Array.from({length:s.length},()=>Array(s.length).fill(null)),evidence={};let i=null,j=null,low=null,high=null,rule=null,reads=[];const r=trace(730,CODE730,'countPalindromicSubsequences',[s],(e,index)=>{const x=e.locals,l=e.line;if(l===6){i=e.branch?x.i:null;j=low=high=rule=null;reads=[];}if(l===7){written[x.i][x.i]=index;evidence[`${x.i},${x.i}`]=palindromes(s,x.i,x.i);}if(l===8){j=e.branch?x.j:null;low=high=rule=null;reads=[];}if([10,12,14].includes(l)){low=x.low;high=x.high;}if([17,19,21,23].includes(l)){rule=l===17?'none':l===19?'one':l===21?'many':'different';reads=l===23?[[x.i+1,x.j],[x.i,x.j-1],[x.i+1,x.j-1]]:[[x.i+1,x.j-1],...(l===21?[[x.low+1,x.high-1]]:[])];written[x.i][x.j]=index;evidence[`${x.i},${x.j}`]=palindromes(s,x.i,x.j);}const final=e.returning,entries=final?evidence[`0,${s.length-1}`]:i!==null?evidence[`${i},${j??i}`]??[]:[];return{s,i,j,low,high,rule,reads:copy(reads),dp:x.dp?copy(x.dp):null,written:copy(written),entries:copy(entries??[]),evidence:final?copy(evidence):null,answer:final?e.returned:null};});return{original:[...s],...r};}
function build750(input){const[grid]=parse(750,input),rows=new Map(),rectangles=[];let r=null,left=null,right=null,added=null;const result=trace(750,CODE750,'countCornerRectangles',[grid],(e,index)=>{const x=e.locals,l=e.line;if(l===4){r=e.branch?x.r:null;left=right=added=null;}if(l===6){left=e.branch?x.left:null;right=added=null;}if(l===7){right=e.branch?x.right:null;added=null;}const k=`${x.left},${x.right}`;if(l===9){added=(rows.get(k)??[]).length;for(const top of rows.get(k)??[])rectangles.push({top,bottom:x.r,left:x.left,right:x.right,step:index});}if(l===10)rows.set(k,[...(rows.get(k)??[]),x.r]);return{grid:copy(grid),r,left,right,added,total:x.answer??null,rows:[...rows].map(([pair,rows])=>({pair,rows:[...rows]})),rectangles:copy(rectangles),answer:e.returning?e.returned:null};});return{original:grid,...result};}
function build764(input){const[n,mines]=parse(764,input),arms=Array.from({length:4},()=>Array.from({length:n},()=>Array(n).fill(null))),written=Array.from({length:n},()=>Array(n).fill(null));let direction=null,r=null,c=null;const result=trace(764,CODE764,'orderOfLargestPlusSign',[n,mines],(e,index)=>{const x=e.locals,l=e.line;const dir={9:0,13:1,18:2,22:3}[l];if(dir!==undefined){direction=dir;r=x.r;c=x.c;arms[dir][r][c]=x.run;written[r][c]=index;}const final=e.returning,centers=[];if(final)for(let y=0;y<n;y++)for(let z=0;z<n;z++)if(x.dp[y][z]===e.returned&&e.returned>0)centers.push([y,z]);return{n,mines:copy(mines),r,c,direction,run:x.run??null,dp:x.dp?copy(x.dp):null,arms:copy(arms),written:copy(written),centers,answer:final?e.returned:null};});return{original:mines,...result};}
const configs={673:[CODE673,build673,'O(n²)','O(n)'],691:[CODE691,build691,'O(2ᵗ · S · t)','O(2ᵗ · t)'],712:[CODE712,build712,'O(mn)','O(mn)'],714:[CODE714,build714,'O(n)','O(1)'],718:[CODE718,build718,'O(mn)','O(n)'],727:[CODE727,build727,'O(mn)','O(n)'],730:[CODE730,build730,'O(n³)','O(n²)'],750:[CODE750,build750,'O(rows · cols²)','O(cols²)'],764:[CODE764,build764,'O(n²)','O(n²)']};
module.exports=Object.fromEntries(Object.entries(configs).map(([id,[code,builder,time,space]])=>[id,{...BASE[id],code:code.split('\n'),codeVi:undefined,codeEn:undefined,builder,liveArgs:(input,params)=>parse(Number(id),input,params,true),debugMode:'line-by-line',sourceLanguage:'python',allowEmptyInput:Number(id)===712,extraParams:(BASE[id].extraParams??[]).map(p=>Number(id)===712?{...p,allowEmpty:true}:p),approach:[bi('Nhấn F10 để xem dòng Python tiếp theo; chạm vào kết quả trung gian để quay lại bước tạo ra nó.','Press F10 for the next Python line; select a recorded result to revisit its update.')],complexity:{time,space,note:bi('Giới hạn minh hoạ dùng input nhỏ; Live code hỗ trợ giới hạn lớn của bài.','Small inputs keep the pictures readable; Live code accepts the larger problem limits.')}}]));
module.exports[691].difficulty='hard';
module.exports[691].statement=bi('Cắt chữ từ các sticker để ghép target. Mỗi loại có vô hạn bản; tìm số sticker ít nhất hoặc −1 nếu thiếu chữ.','Cut letters from repeatable stickers to form target. Return the fewest stickers, or −1 if impossible.');
module.exports[691].inputLabel=bi('[stickers,target] · ≤4 sticker, target ≤7 chữ','[stickers,target] · ≤4 stickers, target ≤7 letters');
module.exports[718].statement=bi('Tìm đoạn liên tiếp dài nhất xuất hiện trong cả hai mảng. Hai số khác nhau làm độ dài nối tiếp trở về 0.','Find the longest contiguous block in both arrays. A mismatch resets the run to zero.');
module.exports[718].inputLabel=bi('[nums1,nums2] · mỗi mảng ≤8 số','[nums1,nums2] · ≤8 numbers per array');
module.exports[727].statement=bi('Tìm đoạn ngắn nhất của s1 chứa các chữ s2 đúng thứ tự. Cho phép bỏ qua chữ trong đoạn; đồng độ dài thì lấy đoạn bên trái.','Find the shortest window of s1 containing s2 in order. Gaps are allowed; ties keep the leftmost window.');
module.exports[727].inputLabel=bi('[s1,s2] · ≤16 và 8 chữ','[s1,s2] · ≤16 and 8 letters');
module.exports[750].statement=bi('Đếm hình chữ nhật có bốn góc đều bằng 1. Các ô bên trong không cần bằng 1.','Count rectangles whose four corners are 1. Interior cells may have either value.');
module.exports[750].inputLabel=bi('[grid] · ma trận 0/1 ≤6×6','[grid] · binary matrix ≤6×6');
module.exports[764].statement=bi('Tìm dấu cộng lớn nhất không chạm ô mìn. Bậc k tính cả tâm: bốn cánh dài k−1.','Find the largest plus sign avoiding mines. Order k includes the center and four arms of length k−1.');
module.exports[764].inputLabel=bi('[n,mines] · n ≤7','[n,mines] · n ≤7');
const GROUP_BASE=require('./magnificent-groups-2493')[2493];
const CODE2493=GROUP_BASE.code.join('\n');
const CODE2497=`class Solution:
    def maxStarSum(self, vals, edges, k):
        n = len(vals)
        graph = [[] for _ in range(n)]
        for u, v in edges:
            graph[u].append(v)
            graph[v].append(u)
        best = max(vals)
        for center in range(n):
            positive = []
            for nei in graph[center]:
                if vals[nei] > 0:
                    positive.append(nei)
            positive.sort(key=lambda node: vals[node], reverse=True)
            chosen = positive[:k]
            total = vals[center]
            for nei in chosen:
                total += vals[nei]
            best = max(best, total)
        return best`;
function graphArgs(id,input,params={},live=false){const a=json(input),bad=()=>{throw new RangeError(`${id}: đồ thị đơn, không khuyên/cạnh trùng; minh hoạ ≤12 đỉnh / invalid simple graph.`);};let n,edges,vals,k;if(id===2493){n=params.n??6;edges=a;if(Array.isArray(a)&&a.length===2&&Number.isInteger(a[0]))[n,edges]=a;if(!Number.isInteger(n)||n<1||n>(live?500:12))bad();}else{if(!Array.isArray(a)||a.length!==3)bad();[vals,edges,k]=a;n=vals?.length;if(!Array.isArray(vals)||!n||n>(live?100000:12)||!vals.every(v=>Number.isInteger(v)&&Math.abs(v)<=10000)||!Number.isInteger(k)||k<0||k>=n)bad();}const base=id===2493?1:0;if(!Array.isArray(edges)||edges.length>(live?(id===2493?10000:100000):66)||!edges.every(e=>Array.isArray(e)&&e.length===2&&e.every(v=>Number.isInteger(v)&&v>=base&&v<n+base)&&e[0]!==e[1])||new Set(edges.map(([a,b])=>[Math.min(a,b),Math.max(a,b)].join(','))).size!==edges.length)bad();return id===2493?[n,edges.map(e=>[...e])]:[[...vals],edges.map(e=>[...e]),k];}
const pairs=x=>x?.__pairs__??Object.entries(x??{});
function build2493(input,params){const[n,edges]=graphArgs(2493,input,params),trials=[],winners=new Map();let start=null,node=null,edge=null,conflict=null,dist={},queue=[];const r=trace(2493,CODE2493,'magnificentSets',[n,edges],(e,index)=>{const x=e.locals,source=CODE2493.split('\n')[e.line-1].trim();if(source==='for start in range(1, n + 1):'){start=e.branch?x.start:null;node=edge=null;dist={};queue=[];}if(source==='dist = {start: 0}'||source==='dist[nei] = dist[node] + 1')dist=Object.fromEntries(pairs(x.dist));if(source==='queue = deque([start])'||source==='node = queue.popleft()'||source==='queue.append(nei)')queue=[...x.queue];if(source==='node = queue.popleft()'){node=x.node;edge=null;}if(source==='for nei in graph[node]:')edge=e.branch?[x.node,x.nei]:null;if(source==='elif abs(dist[nei] - dist[node]) != 1:'&&e.branch)conflict=[x.node,x.nei];if(source.startsWith('best[component] =')){const trial={start:x.start,component:x.component,groups:x.groups,dist:{...dist},step:index};trials.push(trial);if(!winners.has(x.component)||winners.get(x.component).groups<x.groups)winners.set(x.component,trial);edge=null;}const final=e.returning,groups={};if(final&&e.returned!==-1){let offset=1;for(const w of [...winners.values()].sort((a,b)=>a.component-b.component)){for(const[node,d]of Object.entries(w.dist))groups[node]=offset+d;offset+=w.groups;}}return{n,edges:copy(edges),start,node,edge:edge&&[...edge],conflict:conflict&&[...conflict],dist:{...dist},queue:[...queue],trials:copy(trials),winners:copy([...winners.values()]),groups,answer:final?e.returned:null};});return{original:edges,...r};}
function build2497(input){const[vals,edges,k]=graphArgs(2497,input),history=[];let center=null,nei=null,positive=null,chosen=null,picked=[],bestPlan={center:vals.indexOf(Math.max(...vals)),picked:[],total:Math.max(...vals)};const r=trace(2497,CODE2497,'maxStarSum',[vals,edges,k],(e,index)=>{const x=e.locals,l=e.line;if(l===9){center=e.branch?x.center:null;nei=positive=chosen=null;picked=[];}if(l===10)positive=[];if(l===11)nei=e.branch?x.nei:null;if(l===13||l===14)positive=[...x.positive];if(l===15)chosen=[...x.chosen];if(l===18)picked.push(x.nei);if(l===19){const h={center:x.center,picked:[...picked],total:x.total,step:index};history.push(h);if(h.total>bestPlan.total)bestPlan={center:h.center,picked:[...picked],total:h.total};}return{vals:[...vals],edges:copy(edges),k,center,nei,positive:positive&&[...positive],chosen:chosen&&[...chosen],picked:[...picked],total:x.total??null,best:x.best??null,history:copy(history),bestPlan:copy(bestPlan),answer:e.returning?e.returned:null};});return{original:vals,...r};}
module.exports[2493]={...GROUP_BASE,code:CODE2493.split('\n'),builder:build2493,liveArgs:(input,p)=>graphArgs(2493,input,p,true),sourceLanguage:'python',approach:[bi('Mỗi lớp BFS là một nhóm. Chọn gốc tốt nhất cho từng thành phần rồi cộng số nhóm.','Each BFS layer is a group. Keep the best root per component, then add their group counts.')]};
module.exports[2497]={id:2497,slug:'maximum-star-sum-of-a-graph',difficulty:'medium',category:{key:'graph',vi:'Đồ thị',en:'Graph'},title:bi('Maximum Star Sum of a Graph','Maximum Star Sum of a Graph'),titleVi:bi('Chọn tâm và tối đa k hàng xóm','Choose a center and at most k neighbors'),statement:bi('Chọn một tâm và tối đa k hàng xóm để tổng giá trị lớn nhất. Có thể bỏ mọi hàng xóm âm hoặc bằng 0.','Choose a center and at most k neighbors to maximize the sum. Nonpositive neighbors can be skipped.'),inputKind:'string',defaultInput:'[[1,2,3,4,10,-10,-20],[[0,1],[1,2],[1,3],[3,4],[3,5],[3,6]],2]',inputLabel:bi('[vals,edges,k] · minh hoạ ≤12 đỉnh','[vals,edges,k] · visualize ≤12 nodes'),extraParams:[],code:CODE2497.split('\n'),builder:build2497,liveArgs:input=>graphArgs(2497,input,{},true),debugMode:'line-by-line',sourceLanguage:'python',approach:[bi('Thử từng tâm, lấy tối đa k hàng xóm dương có giá trị lớn nhất.','Try each center, taking at most k largest positive neighbors.')],complexity:{time:'O(n + E log n)',space:'O(n + E)'}};
