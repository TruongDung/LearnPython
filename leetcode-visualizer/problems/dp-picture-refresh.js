'use strict';
const {runTrace}=require('./wasm-picture-trace');
const BASE={...require('./dp'),...require('./easy-600-699')};
const bi=(vi,en)=>({vi,en});
const C279=`class Solution:
    def numSquares(self, n):
        dp = [float("inf")] * (n + 1)
        dp[0] = 0
        for total in range(1, n + 1):
            root = 1
            while root * root <= total:
                square = root * root
                previous = total - square
                candidate = dp[previous] + 1
                if candidate < dp[total]:
                    dp[total] = candidate
                root += 1
        return dp[n]`;
const C91=`class Solution:
    def numDecodings(self, s):
        n = len(s)
        dp = [0] * (n + 1)
        dp[0] = 1
        for i in range(1, n + 1):
            if s[i - 1] != "0":
                dp[i] += dp[i - 1]
            if i >= 2 and 10 <= int(s[i - 2:i]) <= 26:
                dp[i] += dp[i - 2]
        return dp[n]`;
const C91R=`class Solution:
    def numDecodings(self, s):
        if s[0] == "0":
            return 0
        prev2, prev1 = 1, 1
        for i in range(1, len(s)):
            cur = 0
            if s[i] != "0":
                cur += prev1
            two = int(s[i - 1:i + 1])
            if 10 <= two <= 26:
                cur += prev2
            prev2, prev1 = prev1, cur
        return prev1`;
const C1639=`class Solution:
    def numWays(self, words, target):
        MOD = 10**9 + 7
        cols, size = len(words[0]), len(target)
        freq = [{} for _ in range(cols)]
        for word in words:
            for col, ch in enumerate(word):
                freq[col][ch] = freq[col].get(ch, 0) + 1
        dp = [0] * (size + 1)
        dp[0] = 1
        for col in range(cols):
            for j in range(size - 1, -1, -1):
                count = freq[col].get(target[j], 0)
                added = dp[j] * count
                dp[j + 1] = (dp[j + 1] + added) % MOD
        return dp[size]`;
const C1937=`class Solution:
    def maxPoints(self, points):
        prev = points[0][:]
        for r in range(1, len(points)):
            left = [0] * len(prev)
            left[0] = prev[0]
            for c in range(1, len(prev)):
                left[c] = max(left[c - 1] - 1, prev[c])
            right = [0] * len(prev)
            right[-1] = prev[-1]
            for c in range(len(prev) - 2, -1, -1):
                right[c] = max(right[c + 1] - 1, prev[c])
            curr = [0] * len(prev)
            for c in range(len(prev)):
                curr[c] = points[r][c] + max(left[c], right[c])
            prev = curr
        return max(prev)`;
const C1143=`class Solution:
    def longestCommonSubsequence(self, text1, text2):
        m, n = len(text1), len(text2)
        dp = [[0] * (n + 1) for _ in range(m + 1)]
        for i in range(1, m + 1):
            for j in range(1, n + 1):
                if text1[i - 1] == text2[j - 1]:
                    dp[i][j] = dp[i - 1][j - 1] + 1
                else:
                    dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
        return dp[m][n]`;
const C583=`class Solution:
    def minDistance(self, word1, word2):
        m, n = len(word1), len(word2)
        dp = [[0] * (n + 1) for _ in range(m + 1)]
        for i in range(m + 1):
            dp[i][0] = i
        for j in range(n + 1):
            dp[0][j] = j
        for i in range(1, m + 1):
            for j in range(1, n + 1):
                if word1[i - 1] == word2[j - 1]:
                    dp[i][j] = dp[i - 1][j - 1]
                else:
                    dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1])
        return dp[m][n]`;
const C72=C583.replace('1 + min(dp[i - 1][j], dp[i][j - 1])','1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])');
const C72R=`class Solution:
    def minDistance(self, word1, word2):
        m, n = len(word1), len(word2)
        prev = list(range(n + 1))
        for i in range(1, m + 1):
            curr = [i] + [0] * n
            for j in range(1, n + 1):
                if word1[i - 1] == word2[j - 1]:
                    curr[j] = prev[j - 1]
                else:
                    curr[j] = 1 + min(prev[j], curr[j - 1], prev[j - 1])
            prev = curr
        return prev[n]`;
const C1682=`from functools import lru_cache

class Solution:
    def longestPalindromeSubseq(self, s):
        chars = sorted(set(s))
        @lru_cache(None)
        def solve(left, right, outer):
            if left >= right:
                return 0
            best = 0
            for ch in chars:
                if ch == outer:
                    continue
                first = s.find(ch, left, right + 1)
                last = s.rfind(ch, left, right + 1)
                if first < 0 or first >= last:
                    continue
                candidate = 2 + solve(first + 1, last - 1, ch)
                best = max(best, candidate)
            return best
        return solve(0, len(s) - 1, "")`;
const C638=`from functools import lru_cache

class Solution:
    def shoppingOffers(self, price, special, needs):
        @lru_cache(None)
        def solve(state):
            best = sum(p * q for p, q in zip(price, state))
            for index, offer in enumerate(special):
                remaining = tuple(q - c for q, c in zip(state, offer))
                if min(remaining) < 0:
                    continue
                candidate = offer[-1] + solve(remaining)
                best = min(best, candidate)
            return best
        return solve(tuple(needs))`;
const json=input=>{if(typeof input!=='string')return input;try{return JSON.parse(input);}catch(_){return null;}};
function number(input,live=false){let n=json(input);if(Array.isArray(n)&&n.length===1)n=n[0];if(!Number.isInteger(n)||n<1||n>(live?10000:50))throw new RangeError(`279: n nguyên 1–${live?10000:50} / invalid n.`);return[n];}
function digits(input,live=false){let s=input;if(Array.isArray(s)&&s.length===1)s=s[0];if(typeof s==='string'&&s.startsWith('"'))s=json(s);if(typeof s!=='string'||!/^\d+$/.test(s)||s.length>(live?100:12))throw new RangeError('91: chuỗi chữ số, minh hoạ ≤12 ký tự / invalid digits.');return[s];}
function pairArgs(id,input,params={},live=false){let a=input,b=params[id===1143?'text2':'word2']??(id===1143?'ace':id===583?'eat':'ros');const args=typeof input==='string'&&input.trim().startsWith('[')?json(input):input;if(Array.isArray(args)){[a,b]=args;}
 const max=live?(id===1143?1000:500):10;if(typeof a!=='string'||typeof b!=='string'||a.length>max||b.length>max||!/^[a-z]*$/.test(a+b))throw new RangeError(`${id}: hai chuỗi a–z, mỗi chuỗi ≤${max} ký tự / invalid strings.`);return[a,b];}
function wordsArgs(input,params={},live=false){let words=input,target=params.target??'aba';if(typeof input==='string'){if(input.trim().startsWith('['))words=json(input);else words=input.split(',').map(s=>s.trim());}if(Array.isArray(words)&&Array.isArray(words[0]))[words,target]=words;const max=live?1000:6;if(!Array.isArray(words)||words.length<1||words.length>(live?1000:4)||!words.every(s=>typeof s==='string'&&/^[a-z]+$/.test(s)&&s.length===words[0].length&&s.length<=max)||typeof target!=='string'||!/^[a-z]+$/.test(target)||target.length>max)throw new RangeError('1639: words cùng độ dài; minh hoạ ≤4 từ, ≤6 cột và 6 ký tự target / invalid dictionary.');return[[...words],target];}
function matrixArgs(input,live=false){let a=input;if(typeof input==='string')a=input.trim().startsWith('[')?json(input):input.split('|').map(row=>row.split(',').map(x=>x.trim()===''?NaN:Number(x)));if(!Array.isArray(a)||!a.length||!Array.isArray(a[0])||!a[0].length||a.length*a[0].length>(live?100000:30)||!live&&(a.length>5||a[0].length>6)||!a.every(row=>Array.isArray(row)&&row.length===a[0].length&&Array.from(row).every(x=>Number.isInteger(x)&&x>=0&&x<=100000)))throw new RangeError('1937: ma trận số nguyên không âm; minh hoạ ≤5×6 / invalid matrix.');return[a.map(row=>[...row])];}
function palindromeArgs(input,live=false){let s=input;if(Array.isArray(s)&&s.length===1)s=s[0];if(typeof s!=='string'||!/^[a-z]+$/.test(s)||s.length>(live?250:10))throw new RangeError('1682: chuỗi a–z, minh hoạ ≤10 ký tự / invalid string.');return[s];}
function shoppingArgs(input,live=false){const a=json(input),[price,special,needs]=Array.isArray(a)?a:[],n=price?.length;if(!Array.isArray(a)||a.length!==3||!Array.isArray(price)||n<1||n>(live?6:3)||!price.every(x=>Number.isInteger(x)&&x>=0&&x<=10)||!Array.isArray(needs)||needs.length!==n||!needs.every(x=>Number.isInteger(x)&&x>=0&&x<=(live?10:4))||!live&&needs.reduce((s,x)=>s+x,0)>8||!Array.isArray(special)||special.length>(live?100:4)||!special.every(o=>Array.isArray(o)&&o.length===n+1&&o.every(x=>Number.isInteger(x)&&x>=0&&x<=50)&&o.slice(0,n).some(x=>x>0)))throw new RangeError('638: [price,special,needs], minh hoạ ≤3 loại, ≤4 gói, tổng needs ≤8 / invalid cart.');return[[...price],special.map(o=>[...o]),[...needs]];}
function execute(code,method,args,key,make,block=1){const run=runTrace({code,method,args});if(run.trace.truncated)throw new Error('Incomplete DP trace.');const source=code.split('\n');return{answer:run.answer,steps:run.events.map((e,index)=>{const v=make(e,index,run.events);Object.assign(v,{line:e.line,source:source[e.line-1].trim(),condition:e.branch,final:e.returning&&e.scope===method,scope:e.scope});return{title:bi(`Dòng ${e.line} · ${v.source}`,`Line ${e.line} · ${v.source}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[e.line],codeBlock:block,final:v.final,vars:Object.entries(e.locals).map(([name,value])=>({name,value})),[key]:v};})};}
function build279(input){const[n]=number(input),orders=Array.from({length:n+1},()=>[]),written=Array(n+1).fill(null),settled=Array(n+1).fill(false);let total=null,square=null,previous=null,candidate=null,before=null,accepted=null;const r=execute(C279,'numSquares',[n],'squares279View',(e,index)=>{const x=e.locals,l=e.line;if(l===4){written[0]=index;settled[0]=true;}if(l===5){total=e.branch?x.total:null;square=previous=candidate=before=accepted=null;}if(l===7&&e.branch===false)settled[x.total]=true;if(l===8){square=x.square;previous=candidate=before=accepted=null;}if(l===9)previous=x.previous;if(l===10){candidate=x.candidate;before=x.dp[x.total];}if(l===11)accepted=e.branch;if(l===12){orders[x.total]=[...orders[x.previous],x.square];written[x.total]=index;}
 return{n,total,square,previous,candidate,before,accepted,dp:x.dp?[...x.dp]:null,written:[...written],settled:[...settled],order:total===null?[]:[...orders[total]],previousOrder:previous===null?[]:[...orders[previous]],plan:e.returning?[...orders[n]]:null,plans:e.returning?orders.map(a=>[...a]):null,answer:e.returning?x.dp[n]:null};});return{original:[n],...r};}
function build91(input,rolling=false){const[s]=digits(input),n=s.length,counts=Array(n+1).fill(null),paths=Array.from({length:n+1},()=>[]),written=Array(n+1).fill(null);let i=null,group=null;paths[0]=[[]];const r=execute(rolling?C91R:C91,'numDecodings',[s],'decode91View',(e,index)=>{const x=e.locals,l=e.line;let update=null;const add=(at,size)=>{const from=at-size,token=s.slice(from,at);paths[at].push(...paths[from].map(p=>[...p,{start:from,end:at,token,letter:String.fromCharCode(64+Number(token))}]));};
 if(!rolling){if(l===5){counts[0]=1;written[0]=index;}if(l===6){i=e.branch?x.i:null;group=null;}if(l===7||l===9){const size=l===7?1:2;group={start:x.i-size,end:x.i,token:s.slice(Math.max(0,x.i-size),x.i),valid:e.branch,from:x.i-size};}if(l===8||l===10){const size=l===8?1:2;add(x.i,size);counts[x.i]=x.dp[x.i];written[x.i]=index;update={from:x.i-size,to:x.i,amount:x.dp[x.i-size],total:x.dp[x.i]};}if(l===9&&!e.branch&&counts[x.i]===null){counts[x.i]=x.dp[x.i];written[x.i]=index;}}
 else{if(l===5){counts[0]=counts[1]=1;paths[1]=[[{start:0,end:1,token:s[0],letter:String.fromCharCode(64+Number(s[0]))}]];written[0]=written[1]=index;}if(l===6){i=e.branch?x.i+1:null;group=null;}if(l===7){counts[x.i+1]=0;paths[x.i+1]=[];}if(l===8||l===11){const size=l===8?1:2;group={start:x.i+1-size,end:x.i+1,token:s.slice(x.i+1-size,x.i+1),valid:e.branch,from:x.i+1-size};}if(l===9||l===12){const size=l===9?1:2;add(x.i+1,size);counts[x.i+1]=x.cur;update={from:x.i+1-size,to:x.i+1,amount:l===9?x.prev1:x.prev2,total:x.cur};}if(l===13){counts[x.i+1]=x.prev1;written[x.i+1]=index;}}
 const final=e.returning&&e.scope==='numDecodings';return{s,rolling,i,group,update,dp:rolling?[...counts]:x.dp?[...x.dp]:null,written:[...written],decodings:(final?paths[n]:paths[i??0]).slice(0,24).map(p=>p.map(a=>({...a}))),answer:final?e.returned:null};},rolling?2:1);return{original:[...s],...r};}
function build1639(input,params={}){const[words,target]=wordsArgs(input,params);let col=null,j=null,count=null,added=null;const written=Array(target.length+1).fill(null),snapshots=[];const r=execute(C1639,'numWays',[words,target],'columns1639View',(e,index,events)=>{const x=e.locals,l=e.line;if(l===7)col=e.branch?x.col:null;if(l===10)written[0]=index;if(l===11){col=e.branch?x.col:null;j=count=added=null;}if(l===12){j=e.branch?x.j:null;count=added=null;}if(l===13)count=x.count;if(l===14)added=x.added;const before=l===15?events[index-1].locals.dp[x.j+1]:null;if(l===15)written[x.j+1]=index;if(l===12&&e.branch===false)snapshots.push({col:x.col,dp:[...x.dp],step:index});return{words:[...words],target,col,j,count,added,before,dp:x.dp?[...x.dp]:null,freq:x.freq?x.freq.map(a=>({...a})):null,written:[...written],snapshots:snapshots.map(s=>({...s,dp:[...s.dp]})),answer:e.returning?x.dp[target.length]:null};});return{original:words,...r};}
const C639=BASE[639].code.join('\n');
const C651=`class Solution:
    def maxA(self, n):
        dp = list(range(n + 1))
        for presses in range(1, n + 1):
            for stop in range(1, presses - 2):
                copies = presses - stop - 1
                candidate = dp[stop] * copies
                if candidate > dp[presses]:
                    dp[presses] = candidate
        return dp[n]`;
const C656=BASE[656].code.join('\n');
function wildcardArgs(input,live=false){let s=input;if(typeof s==='string'&&/^[\["]/.test(s))s=json(s);if(Array.isArray(s)&&s.length===1)s=s[0];if(typeof s!=='string'||!/^[0-9*]+$/.test(s)||s.length>(live?100000:12))throw new RangeError('639: chữ số và *, minh hoạ ≤12 ký tự / invalid encoded string.');return[s];}
function keyboardArgs(input,live=false){let n=json(input);if(Array.isArray(n)&&n.length===1)n=n[0];if(!Number.isInteger(n)||n<1||n>(live?50:20))throw new RangeError('651: n nguyên 1–20 khi minh hoạ, live ≤50 / invalid n.');return[n];}
function jumpArgs(input,live=false){const a=json(input),coins=a?.[0],b=a?.[1];if(!Array.isArray(a)||a.length!==2||!Array.isArray(coins)||coins.length<1||coins.length>(live?1000:12)||!coins.every(c=>Number.isInteger(c)&&c>=-1&&c<=100)||!Number.isInteger(b)||b<1||b>100)throw new RangeError('656: [coins,maxJump], coins từ −1 đến 100; minh hoạ ≤12 ô / invalid path.');return[[...coins],b];}
function build1937(input){const[points]=matrixArgs(input),m=points.length,n=points[0].length,written=Array.from({length:m},()=>Array(n).fill(null)),scores=Array.from({length:m},()=>Array(n).fill(null)),routes=Array.from({length:m},()=>Array.from({length:n},()=>[]));let prevPaths=[],currPaths=[],lo=[],ro=[],r=0,c=null,phase='init',left=null,right=null,curr=null,origin=null;
 const out=execute(C1937,'maxPoints',[points],'points1937View',(e,index)=>{const x=e.locals,l=e.line;if(l===3){prevPaths=points[0].map((_,j)=>[j]);scores[0]=[...points[0]];routes[0]=prevPaths.map(p=>[...p]);written[0].fill(index);}if(l===4){r=e.branch?x.r:null;c=origin=null;left=right=curr=null;phase='row';}if(l===5){phase='left';left=[...x.left];lo=[];}if(l===6){lo[0]=0;left=[...x.left];c=0;}if(l===7||l===11||l===14)c=e.branch?x.c:null;if(l===8){lo[x.c]=x.prev[x.c]>=x.left[x.c-1]-1?x.c:lo[x.c-1];left=[...x.left];origin=lo[x.c];}if(l===9){phase='right';right=[...x.right];ro=[];}if(l===10){ro[n-1]=n-1;right=[...x.right];c=n-1;}if(l===12){ro[x.c]=x.prev[x.c]>=x.right[x.c+1]-1?x.c:ro[x.c+1];right=[...x.right];origin=ro[x.c];}if(l===13){phase='collect';curr=[...x.curr];currPaths=[];}if(l===15){origin=x.left[x.c]>=x.right[x.c]?lo[x.c]:ro[x.c];currPaths[x.c]=[...prevPaths[origin],x.c];scores[x.r][x.c]=x.curr[x.c];routes[x.r][x.c]=[...currPaths[x.c]];written[x.r][x.c]=index;curr=[...x.curr];}if(l===16)prevPaths=currPaths.map(p=>[...p]);const final=e.returning,endpoint=final?x.prev.indexOf(Math.max(...x.prev)):null;return{points:points.map(a=>[...a]),r,c,phase,origin,left:left&&[...left],right:right&&[...right],curr:curr&&[...curr],prev:x.prev?[...x.prev]:null,scores:scores.map(a=>[...a]),written:written.map(a=>[...a]),route:final?[...prevPaths[endpoint]]:r!==null&&c!==null?[...routes[r][c]]:[],routes:final?routes.map(row=>row.map(p=>[...p])):null,answer:final?e.returned:null};});return{original:points,...out};}
function alignment(a,b,dp,id){let i=a.length,j=b.length;const moves=[],cells=[[i,j]];while(i||j){let op;if(i&&j&&a[i-1]===b[j-1]){op={kind:'keep',a:a[i-1],b:b[j-1],i:i-1,j:j-1};i--;j--;}else if(id===1143){if(i&&(!j||dp[i-1][j]>=dp[i][j-1])){op={kind:'skipA',a:a[--i],b:'',i,j};}else op={kind:'skipB',a:'',b:b[--j],i,j};}else if(i&&(!j||dp[i-1][j]+1===dp[i][j])){op={kind:'deleteA',a:a[--i],b:'',i,j};}else if(id===72&&i&&j&&dp[i-1][j-1]+1===dp[i][j]){i--;j--;op={kind:'replace',a:a[i],b:b[j],i,j};}else{j--;op={kind:id===583?'deleteB':'insert',a:'',b:b[j],i,j};}moves.push(op);cells.push([i,j]);}return{moves:moves.reverse(),cells:cells.reverse()};}
function buildPair(id,input,params={},rolling=false){const[a,b]=pairArgs(id,input,params),m=a.length,n=b.length,written=Array.from({length:m+1},()=>Array(n+1).fill(null)),history=Array.from({length:m+1},()=>Array(n+1).fill(null));let i=null,j=null,equal=null;const code=rolling?C72R:id===1143?C1143:id===583?C583:C72;
 const out=execute(code,id===1143?'longestCommonSubsequence':'minDistance',[a,b],'alignView',(e,index,events)=>{const x=e.locals,l=e.line;let update=null;if(rolling){if(l===4){history[0]=[...x.prev];written[0].fill(index);}if(l===5){i=e.branch?x.i:null;j=equal=null;}if(l===6){history[x.i][0]=x.i;written[x.i][0]=index;}if(l===7){j=e.branch?x.j:null;equal=null;}if(l===8)equal=e.branch;if(l===9||l===11){history[x.i][x.j]=x.curr[x.j];written[x.i][x.j]=index;update={i:x.i,j:x.j,value:x.curr[x.j]};}}
 else{if(l===4&&id===1143){written[0].fill(index);for(let y=0;y<=m;y++)written[y][0]=index;}if(id!==1143&&l===6)written[x.i][0]=index;if(id!==1143&&l===8)written[0][x.j]=index;const il=id===1143?5:9,jl=il+1,check=il+2;if(l===il){i=e.branch?x.i:null;j=equal=null;}if(l===jl){j=e.branch?x.j:null;equal=null;}if(l===check)equal=e.branch;if(l===check+1||l===check+3){written[x.i][x.j]=index;update={i:x.i,j:x.j,value:x.dp[x.i][x.j]};}}
 const dp=rolling?history.map(a=>[...a]):x.dp?x.dp.map(a=>[...a]):null,final=e.returning;return{id,a,b,rolling,i,j,equal,update,dp,written:written.map(a=>[...a]),prev:x.prev?[...x.prev]:null,curr:x.curr?[...x.curr]:null,alignment:final?alignment(a,b,dp,id):null,answer:final?e.returned:null};},rolling?2:1);return{original:[...a],...out};}
function build1682(input){const[s]=palindromeArgs(input),memo=new Map(),working=new Map();let saved=null;const key=x=>JSON.stringify([x.left,x.right,x.outer]);const out=execute(C1682,'longestPalindromeSubseq',[s],'pal1682View',(e,index)=>{const x=e.locals,l=e.line;let frame=null;saved=null;if(e.scope==='solve'){const k=key(x);if(!working.has(k))working.set(k,{left:x.left,right:x.right,outer:x.outer,plan:[],ch:null,first:null,last:null,candidate:null,blocked:null,usable:null});frame=working.get(k);if(l===11){frame.ch=e.branch?x.ch:null;frame.first=frame.last=frame.candidate=frame.blocked=frame.usable=null;}if(l===12)frame.blocked=e.branch;if(l===14)frame.first=x.first;if(l===15)frame.last=x.last;if(l===16)frame.usable=!e.branch;if(l===18)frame.candidate=x.candidate;if(l===19){const child=memo.get(JSON.stringify([x.first+1,x.last-1,x.ch]));if(x.best>frame.plan.length)frame.plan=[x.first,...(child?.plan??[]),x.last];}if(e.returning){const entry={left:x.left,right:x.right,outer:x.outer,value:e.returned,plan:[...frame.plan],step:index};memo.set(k,entry);saved=k;}}
 const root=memo.get(JSON.stringify([0,s.length-1,'']));return{s,active:frame?{...frame,plan:[...frame.plan],best:x.best??0}:null,frames:e.frames.filter(f=>f.name==='solve').map(f=>({left:f.locals.left,right:f.locals.right,outer:f.locals.outer})),memo:[...memo.values()].map(v=>({...v,plan:[...v.plan]})),saved,plan:e.returning&&e.scope==='longestPalindromeSubseq'?[...(root?.plan??[])]:null,answer:e.returning&&e.scope==='longestPalindromeSubseq'?e.returned:null};});return{original:[...s],...out};}
function build638(input){const[price,special,needs]=shoppingArgs(input),memo=new Map(),working=new Map();const out=execute(C638,'shoppingOffers',[price,special,needs],'shop638View',(e,index)=>{const x=e.locals,l=e.line;let frame=null;if(e.scope==='solve'){const k=JSON.stringify(x.state);if(l===7)working.set(k,{state:[...x.state],best:x.best,proof:{offers:[],retail:[...x.state]},index:null,remaining:null,valid:null,candidate:null});frame=working.get(k)??{state:[...x.state],proof:{offers:[],retail:[...x.state]}};if(l===8){frame.index=e.branch?x.index:null;frame.remaining=frame.valid=frame.candidate=null;}if(l===9)frame.remaining=[...x.remaining];if(l===10)frame.valid=!e.branch;if(l===12)frame.candidate=x.candidate;if(l===13){if(x.best<frame.best){const child=memo.get(JSON.stringify(x.remaining));frame.proof={offers:[x.index,...child.proof.offers],retail:[...child.proof.retail]};}frame.best=x.best;}if(e.returning)memo.set(k,{state:[...x.state],cost:e.returned,proof:{offers:[...frame.proof.offers],retail:[...frame.proof.retail]},step:index});}
 const root=memo.get(JSON.stringify(needs)),final=e.returning&&e.scope==='shoppingOffers';return{price:[...price],special:special.map(a=>[...a]),needs:[...needs],active:frame?{...frame,state:[...frame.state],remaining:frame.remaining?[...frame.remaining]:null,proof:{offers:[...frame.proof.offers],retail:[...frame.proof.retail]}}:null,frames:e.frames.filter(f=>f.name==='solve').map(f=>[...f.locals.state]),memo:[...memo.values()].map(v=>({state:[...v.state],cost:v.cost,step:v.step})),proof:final?root.proof:null,answer:final?e.returned:null};});return{original:needs,...out};}
function tokenOptions(token){let options=[''];for(const ch of token)options=options.flatMap(p=>(ch==='*'?'123456789':ch).split('').map(c=>p+c));return options.filter(s=>s[0]!=='0'&&Number(s)>=1&&Number(s)<=26);}
function build639(input){const[s]=wildcardArgs(input),written=Array(s.length+1).fill(null);let i=null,group=null,amount=null;const out=execute(C639,'numDecodings',[s],'wild639View',(e,index)=>{const x=e.locals,l=e.line;if(l===3)written[0]=index;if(l===4){i=e.branch?x.i+1:null;group=amount=null;}if(l===5){group={start:x.i,end:x.i+1,token:s[x.i],options:tokenOptions(s[x.i]),factor:x.single,from:x.i};amount=null;}if(l===6)amount=x.ways;if(l===17){const token=s.slice(x.i-1,x.i+1);group={start:x.i-1,end:x.i+1,token,options:tokenOptions(token),factor:x.pair,from:x.i-1};amount=x.pair*x.dp[x.i-1];}if(l===18)written[x.i+1]=index;return{s,i,group:group?{...group,options:[...group.options]}:null,amount,ways:x.ways??null,dp:x.dp?[...x.dp]:null,written:[...written],answer:e.returning?e.returned:null};});return{original:[...s],...out};}
function replayKeys(plan){let screen=0,clipboard=0,selected=false;return[{screen,clipboard,selected,key:null},...plan.map(key=>{if(key==='A'){screen=screen+1;selected=false;}else if(key==='Ctrl-A')selected=true;else if(key==='Ctrl-C'){if(selected)clipboard=screen;}else{screen=screen+clipboard;selected=false;}return{screen,clipboard,selected,key};})];}
function build651(input){const[n]=keyboardArgs(input),plans=Array.from({length:n+1},(_,i)=>Array(i).fill('A')),written=Array(n+1).fill(null),settled=Array(n+1).fill(false);let presses=null,stop=null,copies=null,candidate=null,accepted=null;const out=execute(C651,'maxA',[n],'keys651View',(e,index)=>{const x=e.locals,l=e.line;if(l===3){written[0]=index;settled[0]=true;}if(l===4){presses=e.branch?x.presses:null;stop=copies=candidate=accepted=null;}if(l===5){stop=e.branch?x.stop:null;copies=candidate=accepted=null;if(!e.branch){settled[x.presses]=true;if(written[x.presses]===null)written[x.presses]=index;}}if(l===6)copies=x.copies;if(l===7)candidate=x.candidate;if(l===8)accepted=e.branch;if(l===9){plans[x.presses]=[...plans[x.stop],'Ctrl-A','Ctrl-C',...Array(x.presses-x.stop-2).fill('Ctrl-V')];written[x.presses]=index;}const final=e.returning;return{n,presses,stop,copies,candidate,accepted,dp:x.dp?[...x.dp]:null,written:[...written],settled:[...settled],plan:final?[...plans[n]]:presses!==null?[...plans[presses]]:[],preview:presses!==null?replayKeys(plans[presses]).at(-1):null,playback:final?replayKeys(plans[n]):null,answer:final?e.returned:null};});return{original:[n],...out};}
function build656(input){const[coins,maxJump]=jumpArgs(input),written=Array(coins.length).fill(null);let i=null,j=null,candidate=null,accepted=null;const out=execute(C656,'cheapestJump',[coins,maxJump],'jump656View',(e,index)=>{const x=e.locals,l=e.line;if(l===7)written[coins.length-1]=index;if(l===8){i=e.branch?x.i:null;j=candidate=accepted=null;}if(l===11){j=e.branch?x.j:null;candidate=accepted=null;}if(l===12)candidate=x.candidate;if(l===13)accepted=e.branch;if(l===14)written[x.i]=index;return{coins:[...coins],maxJump,i,j,candidate,accepted,cost:x.cost?[...x.cost]:null,paths:x.paths?x.paths.map(p=>[...p]):null,written:[...written],plan:e.returning?[...e.returned]:[],answer:e.returning?[...e.returned]:null};});return{original:coins,...out};}
// Keep existing metadata and alternatives; every frame comes from real Python.
function entry(id,code,method,builder,liveArgs,complexity,more={}){const pair=[72,583,1143].includes(id);return{...BASE[id],allowEmptyInput:pair,extraParams:(BASE[id].extraParams??[]).map(p=>pair&&p.type==='string'?{...p,allowEmpty:true}:p),debugSource:undefined,codeVi:undefined,codeEn:undefined,debugMode:'line-by-line',sourceLanguage:'python',code:code.split('\n'),builder,liveArgs,complexity,approach:[bi('Quan sát hình, nhấn F10 để chạy từng dòng Python.','Watch the picture; press F10 to execute each Python line.')],...more};}
const cx=(time,space)=>({time,space,note:bi('Input nhỏ để quan sát từng bước; Live code hỗ trợ input lớn.','Small inputs for step-by-step pictures; Live code supports larger inputs.')});
module.exports={
279:entry(279,C279,'numSquares',build279,input=>number(input,true),cx('O(n√n)','O(n)')),
91:entry(91,C91,'numDecodings',input=>build91(input),input=>digits(input,true),cx('O(n)','O(n)'),{code2:C91R.split('\n'),codeLabel:bi('DP theo tiền tố','Prefix DP'),code2Label:bi('Hai biến cuộn','Two rolling values'),builder2:input=>build91(input,true),complexity2:cx('O(n)','O(1)')}),
1639:entry(1639,C1639,'numWays',build1639,(input,p)=>wordsArgs(input,p,true),cx('O(wc + ct)','O(26c + t)')),
1937:entry(1937,C1937,'maxPoints',build1937,input=>matrixArgs(input,true),cx('O(mn)','O(n)')),
1143:entry(1143,C1143,'longestCommonSubsequence',(input,p)=>buildPair(1143,input,p),(input,p)=>pairArgs(1143,input,p,true),cx('O(mn)','O(mn)')),
583:entry(583,C583,'minDistance',(input,p)=>buildPair(583,input,p),(input,p)=>pairArgs(583,input,p,true),cx('O(mn)','O(mn)')),
72:entry(72,C72,'minDistance',(input,p)=>buildPair(72,input,p),(input,p)=>pairArgs(72,input,p,true),cx('O(mn)','O(mn)'),{code2:C72R.split('\n'),codeLabel:bi('Bảng DP','DP table'),code2Label:bi('Hai hàng cuộn','Two rolling rows'),builder2:(input,p)=>buildPair(72,input,p,true),complexity2:cx('O(mn)','O(n)')}),
1682:entry(1682,C1682,'longestPalindromeSubseq',build1682,input=>palindromeArgs(input,true),cx('O(n³C²)','O(n²C)')),
638:entry(638,C638,'shoppingOffers',build638,input=>shoppingArgs(input,true),cx('O(S × offers × types)','O(S × types)')),
639:entry(639,C639,'numDecodings',build639,input=>wildcardArgs(input,true),cx('O(n)','O(n)')),
651:entry(651,C651,'maxA',build651,input=>keyboardArgs(input,true),cx('O(n²)','O(n)')),
656:entry(656,C656,'cheapestJump',build656,input=>jumpArgs(input,true),cx('O(n²B)','O(n²)'))
};

// Replace the old catalog's generic trace instructions with the actual tasks.
Object.assign(module.exports[638], {statement:bi('Mua đúng giỏ hàng bằng món lẻ và các gói ưu đãi. Không được mua dư; mỗi gói dùng nhiều lần.', 'Buy the exact cart using individual items and repeatable offers. Oversupply is forbidden.'), inputLabel:bi('[price, special, needs] · ≤3 loại, ≤4 gói, tổng needs ≤8', '[price, special, needs] · ≤3 item types, ≤4 offers, total needs ≤8')});
Object.assign(module.exports[639], {statement:bi('Tách chuỗi thành các nhóm 1–26 để đổi sang A–Z. Mỗi * là một số từ 1–9; lấy số cách modulo 1.000.000.007.', 'Split the string into groups 1–26 for A–Z. Each * represents 1–9; count all decodings modulo 1,000,000,007.'), inputLabel:bi('[s] · chữ số và *, ≤12 ký tự', '[s] · digits and *, ≤12 characters')});
Object.assign(module.exports[651], {statement:bi('Dùng n phím A, Ctrl-A, Ctrl-C, Ctrl-V để có nhiều chữ A nhất. Ctrl-V nối thêm nội dung bộ nhớ vào màn hình.', 'Use n key presses of A, Ctrl-A, Ctrl-C and Ctrl-V to maximize As. Ctrl-V appends the clipboard to the screen.'), inputLabel:bi('[n] · minh hoạ 1–20 phím', '[n] · visualize 1–20 key presses')});
Object.assign(module.exports[656], {difficulty:'hard',statement:bi('Đi từ ô 1 tới ô cuối, nhảy sang phải tối đa maxJump ô. Ô −1 bị chặn. Trả đường ít xu nhất; đồng chi phí thì chọn thứ tự chỉ số nhỏ nhất.', 'Move from cell 1 to the last cell, jumping right by at most maxJump. Cells with −1 are blocked. Return the cheapest path, breaking cost ties lexicographically.'), inputLabel:bi('[coins, maxJump] · minh hoạ ≤12 ô', '[coins, maxJump] · visualize ≤12 cells')});
module.exports[638].complexity.note=bi('S = tích (needs[i]+1), số giỏ còn lại có thể gặp.', 'S = product of (needs[i]+1), the number of possible remaining carts.');
module.exports[1682].complexity.note=bi('C là số chữ khác nhau. find/rfind quét đoạn; cache theo (left, right, outer).', 'C is the alphabet size. find/rfind scan ranges; cache keys are (left, right, outer).');
module.exports[656].complexity.note=bi('B = maxJump. Mỗi lần cải thiện sao chép đường đi; không thay đường khi chi phí bằng nhau.', 'B = maxJump. Improvements copy paths; equal costs preserve the earlier next index.');
