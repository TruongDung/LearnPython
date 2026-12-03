'use strict';
const {runTrace} = require('./wasm-picture-trace');
const bi = (vi,en) => ({vi,en});
const CODE = `class Solution:
    def minNumberOfSemesters(self, n, relations, k):
        pre = [0] * n
        for before, after in relations:
            pre[after - 1] |= 1 << (before - 1)

        full = (1 << n) - 1
        dp = [float("inf")] * (1 << n)
        dp[0] = 0
        for mask in range(1 << n):
            if dp[mask] == float("inf"):
                continue

            available = 0
            for course in range(n):
                if mask & (1 << course):
                    continue
                if pre[course] & mask == pre[course]:
                    available |= 1 << course

            subset = available
            while subset:
                count = subset.bit_count()
                if count <= k:
                    nxt = mask | subset
                    candidate = dp[mask] + 1
                    if candidate < dp[nxt]:
                        dp[nxt] = candidate
                subset = (subset - 1) & available
        return dp[full]`;
const code = CODE.split('\n');
const sources = {
    edge:'for before, after in relations:',preWrite:'pre[after - 1] |= 1 << (before - 1)',
    init:'dp[0] = 0',mask:'for mask in range(1 << n):',unreachable:'if dp[mask] == float("inf"):',
    available:'available = 0',course:'for course in range(n):',doneCheck:'if mask & (1 << course):',
    preCheck:'if pre[course] & mask == pre[course]:',unlock:'available |= 1 << course',
    subset:'subset = available',loop:'while subset:',count:'count = subset.bit_count()',
    capacity:'if count <= k:',target:'nxt = mask | subset',candidate:'candidate = dp[mask] + 1',
    compare:'if candidate < dp[nxt]:',write:'dp[nxt] = candidate',advance:'subset = (subset - 1) & available',result:'return dp[full]'
};
const actions = Object.fromEntries(Object.entries(sources).map(([action,source]) => [code.findIndex(line => line.trim() === source)+1,action]));
function parse(input,live=false) {
    let args=input;
    if(typeof input === 'string')try{args=JSON.parse(input);}catch(_){args=null;}
    const [n,relations,k]=Array.isArray(args)?args:[],max=live?15:6;
    const valid=Array.isArray(args)&&args.length===3&&Number.isInteger(n)&&n>=1&&n<=max&&Number.isInteger(k)&&k>=1&&k<=n
        &&Array.isArray(relations)&&relations.length<=n*(n-1)/2
        &&Array.from(relations).every(edge=>Array.isArray(edge)&&edge.length===2&&Array.from(edge).every(x=>Number.isInteger(x)&&x>=1&&x<=n)&&edge[0]!==edge[1])
        &&new Set(relations.map(edge=>edge.join(','))).size===relations.length;
    if(!valid)throw new RangeError(`1494: nhập [n, relations, k], 1 ≤ k ≤ n ≤ ${max}; mỗi cạnh [a,b] duy nhất, 1 ≤ a,b ≤ n / invalid arguments.`);
    const indegree=Array(n).fill(0),graph=Array.from({length:n},()=>[]);
    for(const [a,b] of relations){graph[a-1].push(b-1);indegree[b-1]++;}
    const queue=indegree.flatMap((d,i)=>d===0?[i]:[]);
    for(let head=0;head<queue.length;head++)for(const child of graph[queue[head]])if(--indegree[child]===0)queue.push(child);
    if(queue.length!==n)throw new RangeError('1494: tiên quyết phải là DAG, không có chu trình / prerequisites must be acyclic.');
    return[n,relations.map(edge=>[...edge]),k];
}
function ready(n,pre,mask){let result=0;for(let i=0;i<n;i++)if(!(mask&1<<i)&&(pre[i]&mask)===pre[i])result|=1<<i;return result;}
function build(input) {
    const [n,relations,k]=parse(input),full=(1<<n)-1,native=runTrace({code:CODE,method:'minNumberOfSemesters',args:[n,relations,k]});
    if(native.trace.truncated)throw new Error('1494: incomplete Python trace.');
    const written=Array(1<<n).fill(null),orders=Array.from({length:1<<n},()=>[]);
    let mask=null,course=null,available=null,subset=null,count=null,nxt=null,candidate=null,before=null,accepted=null,eligible=null,fits=null,edge=null;
    const clearChoice=()=>{count=nxt=candidate=before=accepted=fits=null;};
    const steps=native.events.map((event,index)=>{
        const x=event.locals,line=event.line,action=actions[line]??'init';
        if(action==='edge')edge=event.branch?[x.before,x.after]:null;
        if(action==='init')written[0]=index;
        if(action==='mask'){mask=event.branch?x.mask:null;course=available=subset=eligible=null;clearChoice();}
        if(action==='available')available=x.available;
        if(action==='course'){course=event.branch?x.course:null;eligible=null;}
        if(action==='preCheck')eligible=event.branch;
        if(action==='unlock')available=x.available;
        if(action==='subset'||action==='advance'){subset=x.subset;clearChoice();}
        if(action==='count')count=x.count;
        if(action==='capacity')fits=event.branch;
        if(action==='target')nxt=x.nxt;
        if(action==='candidate'){candidate=x.candidate;before=x.dp[x.nxt];}
        if(action==='compare')accepted=event.branch;
        if(action==='write'){orders[x.nxt]=[...orders[x.mask],x.subset];written[x.nxt]=index;}
        let plan=null;
        if(event.returning){let completed=0;plan=orders[full].map((take,j)=>{const stage={semester:j+1,completed,available:ready(n,x.pre,completed),take};completed|=take;return stage;});}
        const v={line,source:code[line-1].trim(),condition:event.branch,action,final:event.returning,n,k,relations:relations.map(edge=>[...edge]),full,
            edge,pre:x.pre?[...x.pre]:null,mask,course,available,subset,count,nxt,candidate,before,accepted,eligible,fits,
            dp:x.dp?[...x.dp]:null,written:[...written],order:mask===null?[]:[...orders[mask]],
            nextOrder:nxt===null?null:[...orders[nxt]],plan,answer:event.returning?native.answer:null};
        return{title:bi(`Dòng ${line} · ${v.source}`,`Line ${line} · ${v.source}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[line],
            final:event.returning,vars:Object.entries(x).map(([name,value])=>({name,value})),courses1494View:v};
    });
    return{original:relations,n,k,answer:native.answer,steps};
}
module.exports={1494:{id:1494,slug:'parallel-courses-ii',difficulty:'hard',category:{key:'dp',vi:'Quy hoạch động',en:'Dynamic Programming'},
    title:bi('Parallel Courses II','Parallel Courses II'),titleVi:bi('Xếp môn học theo học kỳ','Schedule courses by semester'),
    statement:bi('Mỗi học kỳ học tối đa k môn. Mọi môn tiên quyết phải hoàn thành từ các học kỳ trước. Tìm số học kỳ ít nhất để học hết n môn.','Take at most k courses per semester. Every prerequisite must be completed in an earlier semester. Minimize the semesters needed to finish all n courses.'),
    inputKind:'string',defaultInput:'[4,[[2,1],[3,1],[1,4]],2]',inputLabel:bi('[n, relations, k] · minh hoạ n ≤ 6','[n, relations, k] · visualization n ≤ 6'),extraParams:[],
    debugMode:'line-by-line',sourceLanguage:'python',code,builder:build,liveArgs:input=>parse(input,true),
    tags:[{key:'bitmask',vi:'Bitmask',en:'Bitmask'},{key:'graph',vi:'Đồ thị',en:'Graph'},{key:'topological-sort',vi:'Sắp xếp topo',en:'Topological Sort'}],
    approach:[bi('dp[mask] là số kỳ ít nhất để học xong tập mask. Lọc các môn đủ tiên quyết, thử từng nhóm không quá k môn rồi cập nhật tập mới.','dp[mask] is the minimum semesters for the completed set mask. Find eligible courses, try each group of at most k, and update the new completed set.')],
    complexity:{time:'O(n · 2ⁿ + 3ⁿ)',space:'O(2ⁿ + n)',note:bi('Minh hoạ n ≤ 6 để xem từng dòng; live code hỗ trợ n ≤ 15. Mũi tên a → b: phải học a trước b.','Visualization: n ≤ 6 for statement replay; live code supports n ≤ 15. An edge a → b means a must precede b.')}}};
