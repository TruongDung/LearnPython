'use strict';
const BASE = {...require('./union-find'), ...require('./similar-string-groups-839')};
const {runTrace} = require('./wasm-picture-trace');
const bi=(vi,en)=>({vi,en}), copy=value=>JSON.parse(JSON.stringify(value));
const CODE={};
for(const id of [685,803,839,924,928])CODE[id]=BASE[id].code.join('\n');
CODE[261]=`class Solution:
    def validTree(self, n, edges):
        if len(edges) != n - 1:
            return False
        parent = list(range(n))
        size = [1] * n
        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x
        for index, (a, b) in enumerate(edges):
            ra = find(a)
            rb = find(b)
            if ra == rb:
                return False
            if size[ra] < size[rb]:
                ra, rb = rb, ra
            parent[rb] = ra
            size[ra] += size[rb]
        return True`;
CODE[721]=`class Solution:
    def accountsMerge(self, accounts):
        parent, size = {}, {}
        def find(email):
            if email not in parent:
                parent[email] = email
                size[email] = 1
            while parent[email] != email:
                parent[email] = parent[parent[email]]
                email = parent[email]
            return email
        def union(a, b):
            ra, rb = find(a), find(b)
            if ra == rb:
                return
            if size[ra] < size[rb]:
                ra, rb = rb, ra
            parent[rb] = ra
            size[ra] += size[rb]
        names = {}
        for account_index, account in enumerate(accounts):
            for email in account[1:]:
                names[email] = account[0]
                union(email, account[1])
        groups = {}
        for email in names:
            root = find(email)
            groups.setdefault(root, []).append(email)
        answer = []
        for root, emails in groups.items():
            answer.append([names[root]] + sorted(emails))
        return answer`;
CODE[947]=`class Solution:
    def removeStones(self, stones):
        parent, size = {}, {}
        def find(x):
            if x not in parent:
                parent[x] = x
                size[x] = 1
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x
        for row, col in stones:
            a = find(row)
            b = find(~col)
            if a != b:
                if size[a] < size[b]:
                    a, b = b, a
                parent[b] = a
                size[a] += size[b]
        components = len({find(row) for row, col in stones})
        return len(stones) - components`;
const METHODS={261:'validTree',685:'findRedundantDirectedConnection',721:'accountsMerge',803:'hitBricks',839:'numSimilarGroups',924:'minMalwareSpread',928:'minMalwareSpread',947:'removeStones'};
const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
function decoded(input,kind='pairs'){
 if(typeof input!=='string')return copy(input);
 const raw=input.trim();if(!raw)return[];
 if(raw.startsWith('['))return JSON.parse(raw);
 if(kind==='words')return raw.split(',').map(x=>x.trim());
 if(kind==='accounts')return raw.split(';').map(row=>{const split=row.indexOf(':');if(split<1)throw new Error();return[row.slice(0,split).trim(),...row.slice(split+1).split(',').map(x=>x.trim())];});
 return raw.split(/[;|]/).map(row=>row.split(',').map(x=>x.trim()===''?NaN:Number(x)));
}
function rooted(n,edges,skip){const degree=Array(n+1).fill(0),g=Array.from({length:n+1},()=>[]);edges.forEach(([a,b],i)=>{if(i!==skip){degree[b]++;g[a].push(b);}});const roots=Array.from({length:n},(_,i)=>i+1).filter(i=>degree[i]===0);if(roots.length!==1||degree.slice(1).some(d=>d>1))return null;const queue=[roots[0]],seen=new Set(queue);for(let i=0;i<queue.length;i++)for(const b of g[queue[i]]){if(seen.has(b))return null;seen.add(b);queue.push(b);}return seen.size===n?roots[0]:null;}
function parse(id,input,params={},live=false){
 const bad=()=>{throw new RangeError(`#${id}: input không hợp lệ hoặc quá lớn để minh hoạ / invalid or oversized input.`);};let args;
 try{
  if(id===261||id===685||id===947){let edges=decoded(input),n=Number(params.n??5);if(id===261&&Array.isArray(edges)&&edges.length===2&&Number.isInteger(edges[0])&&Array.isArray(edges[1]))[n,edges]=edges;
   if(!Array.isArray(edges))bad();if(id===685)n=edges.length;
   const bound=id===685?n-1:n-1,base=id===685?1:0;
   if(id!==947&&!int(n,id===685?2:1,live?100000:12)||edges.length>(live?200000:id===685?12:24)||edges.some(e=>!Array.isArray(e)||e.length!==2||e.some(v=>!int(v,base,id===947?1000000000:id===685?n:bound))||id!==947&&e[0]===e[1]))bad();
   const keys=edges.map(e=>(id===261?[...e].sort((a,b)=>a-b):e).join(','));if(new Set(keys).size!==keys.length)bad();
   if(id===685){const incoming=Array.from({length:n+1},()=>[]);edges.forEach((e,i)=>incoming[e[1]].push(i));const twice=incoming.filter(v=>v.length===2);if(incoming.some(v=>v.length>2)||twice.length>1)bad();if(twice.length){if(twice[0].every(i=>rooted(n,edges,i)===null))bad();}else{const g=Array.from({length:n+1},()=>[]);for(const[a,b]of edges){g[a].push(b);g[b].push(a);}const seen=new Set([1]),q=[1];for(let i=0;i<q.length;i++)for(const b of g[q[i]])if(!seen.has(b)){seen.add(b);q.push(b);}if(seen.size!==n)bad();}}
   if(id===947&&(!edges.length||edges.length>(live?100000:12)||!live&&(new Set(edges.map(e=>e[0])).size>6||new Set(edges.map(e=>e[1])).size>6)))bad();
   args=id===261?[n,edges]:[edges];
  }else if(id===721){const accounts=decoded(params.accounts??input,'accounts');if(!Array.isArray(accounts)||!accounts.length||accounts.length>(live?1000:6)||accounts.some(a=>!Array.isArray(a)||a.length<2||a.length>(live?10:6)||typeof a[0]!=='string'||!a[0].trim()||a[0].length>40||a.slice(1).some(e=>typeof e!=='string'||e.length>100||!/^[-+\w.]+@[-\w.]+\.[A-Za-z]{2,}$/.test(e))))bad();const names=new Map();for(const[name,...emails]of accounts)for(const email of emails){if(names.has(email)&&names.get(email)!==name)bad();names.set(email,name);}if(!live&&names.size>12)bad();args=[accounts];
  }else if(id===839){const words=decoded(input,'words');if(!Array.isArray(words)||!words.length||words.length>(live?300:10)||words.some(w=>typeof w!=='string'||!w.length||w.length>(live?300:12)||!/^[a-z]+$/.test(w)))bad();args=[words];
  }else if(id===803){const grid=decoded(input),hits=decoded(params.hits??'[[1,0]]');const rows=grid?.length,cols=grid?.[0]?.length;if(!int(rows,1,live?200:6)||!int(cols,1,live?200:6)||grid.some(r=>!Array.isArray(r)||r.length!==cols||r.some(v=>v!==0&&v!==1))||!Array.isArray(hits)||!hits.length||hits.length>(live?40000:8)||hits.some(h=>!Array.isArray(h)||h.length!==2||!int(h[0],0,rows-1)||!int(h[1],0,cols-1)))bad();args=[grid,hits];
  }else{const graph=decoded(input),n=graph?.length;let initial=params.initial??BASE[id].extraParams[0].default;if(typeof initial==='string')initial=initial.trim().startsWith('[')?JSON.parse(initial):initial.split(',').map(v=>v.trim()===''?NaN:Number(v));if(!int(n,1,live?300:8)||graph.some(row=>!Array.isArray(row)||row.length!==n||row.some(v=>v!==0&&v!==1))||graph.some((row,a)=>row[a]!==1||row.some((v,b)=>v!==graph[b][a]))||!Array.isArray(initial)||!initial.length||initial.length>(live?n:Math.min(5,n))||new Set(initial).size!==initial.length||initial.some(v=>!int(v,0,n-1)))bad();args=[graph,[...initial]];}
 }catch(_){bad();}return copy(args);
}
const asObject=value=>value?.__pairs__?Object.fromEntries(value.__pairs__):value;
function root(parent,node){const p=asObject(parent);if(!p||!Object.hasOwn(p,node))return null;let at=node;while(p[at]!==at)at=p[at];return at;}
function groups(parent,items){const found=new Map();for(const[node,key]of items){const r=root(parent,key);if(r===null)continue;if(!found.has(r))found.set(r,[]);found.get(r).push(node);}return[...found].map(([r,members])=>({root:r,members,size:members.length,key:members[0]})).sort((a,b)=>a.key-b.key);}
function route(edges,a,b){const prev=new Map([[a,null]]),q=[a];for(let i=0;i<q.length&&!prev.has(b);i++)for(const[x,y]of edges){const next=x===q[i]?y:y===q[i]?x:null;if(next!==null&&!prev.has(next)){prev.set(next,q[i]);q.push(next);}}if(!prev.has(b))return[];const path=[];for(let at=b;at!==null;at=prev.get(at))path.push(at);return path.reverse();}
function roofCells(grid){if(!grid)return[];const m=grid.length,n=grid[0].length,seen=new Set(),q=[];for(let c=0;c<n;c++)if(grid[0][c]){seen.add(c);q.push([0,c]);}for(let i=0;i<q.length;i++){const[r,c]=q[i];for(const[a,b]of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]])if(a>=0&&a<m&&b>=0&&b<n&&grid[a][b]&&!seen.has(a*n+b)){seen.add(a*n+b);q.push([a,b]);}}return q;}
function forwardBricks(grid,hits){const work=copy(grid),records=[];for(const hit of hits){const[r,c]=hit,before=copy(work),stable=roofCells(work),effective=work[r][c]===1;work[r][c]=0;const after=new Set(roofCells(work).map(p=>p.join(','))),fallen=effective?stable.filter(([a,b])=>(a!==r||b!==c)&&!after.has([a,b].join(','))):[];for(const[a,b]of fallen)work[a][b]=0;records.push({hit,before,after:copy(work),fallen,effective});}return records;}
function stonePlan(stones,components){const plan=[],keepers=[];for(const component of components){const start=component.members[0],q=[start],parent=new Map([[start,null]]);keepers.push(start);for(let i=0;i<q.length;i++)for(const b of component.members)if(!parent.has(b)&&(stones[b][0]===stones[q[i]][0]||stones[b][1]===stones[q[i]][1])){parent.set(b,q[i]);q.push(b);}for(const node of q.slice(1).reverse())plan.push({node,anchor:parent.get(node)});}return{plan,keepers};}
function build(id,input,params={}){const args=parse(id,input,params),code=CODE[id],source=code.split('\n'),native=runTrace({code,method:METHODS[id],args,maxEvents:30000,failOnTruncate:true});
 const state={update:false,phase:'init',edge:null,index:-1,accepted:[],history:[],comparisons:[],cycle:[],records:[],pair:null,find:null,merge:null,reason:null,stable:[],before:null,after:null,forward:[],plan:[],keepers:[]};let previousParent=null,previousScope=null;
 const n=id===261?args[0]:id===685||id===721||id===839||id===947?args[0].length:id===803?args[0].length*args[0][0].length:args[0].length;
 const emails=id===721?[...new Set(args[0].flatMap(a=>a.slice(1)))]:[];
 const steps=native.events.map((e,index)=>{const x={...e.outer,...e.locals},statement=source[e.line-1].trim(),final=e.returning&&e.scope===METHODS[id];state.update=false;let change=null;
  const p=id===685?x.uf:x.parent;
  if(e.scope==='find'){
   const node=id===721?x.email:x.x??x.node;
   if(previousScope!=='find')state.find={start:node,walk:[node],root:null};
   if(/^(parent|uf)\[.*\] = (parent|uf)\[/.test(statement)&&previousParent){const old=asObject(previousParent),now=asObject(p);if(old?.[node]!==now?.[node]){change={node,from:old?.[node]??null,to:now?.[node]??null};state.update=true;}}
   if(/^(x|node|email) = (parent|uf)\[/.test(statement))state.find.walk.push(node);
   if(e.returning)state.find.root=e.returned;
  }
  if(id===261){if(statement==='if len(edges) != n - 1:'&&e.branch)state.reason='edge-count';if(statement.startsWith('for index, (a, b)')&&e.branch){state.edge=x.index;state.find=null;}if(statement==='if ra == rb:'&&e.branch){state.cycle=[...route(state.accepted,x.a,x.b),x.a];state.reason='cycle';state.update=true;}if(statement==='parent[rb] = ra'){state.accepted.push([x.a,x.b]);state.history.push({a:x.a,b:x.b,step:index});state.update=true;}if(final&&native.answer)state.reason='tree';}
  if(id===685){if(statement==='uf = list(range(n + 1))'){state.phase='union';state.edge=null;}if(statement==='for u, v in edges:'&&e.branch){state.edge=args[0].findIndex(([a,b])=>a===x.u&&b===x.v);state.find=null;}if(statement==='candidate2 = [u, v]          # second edge'){state.update=true;}if(statement==='if root_u == root_v:'&&e.branch){state.cycle=[...route(state.accepted,x.u,x.v),x.u];state.update=true;}if(statement==='uf[root_v] = root_u'){state.accepted.push([x.u,x.v]);state.history.push({a:x.u,b:x.v,step:index});state.update=true;}}
  if(id===721){if(statement==='parent[rb] = ra'){state.history.push({a:x.a,b:x.b,account:x.account_index,step:index});state.update=true;}if(statement==='names[email] = account[0]'){state.phase='accounts';state.update=true;}if(statement==='groups.setdefault(root, []).append(email)'){state.phase='groups';state.update=true;}if(statement==='answer.append([names[root]] + sorted(emails))'){state.records.push({root:x.root,emails:[...x.emails].sort(),step:index});state.update=true;}}
  if(id===839){if(statement.startsWith('for j in range(')&&e.branch)state.pair={i:x.i,j:x.j,mismatch:[],similar:null};if(statement.startsWith('mismatch = ')){if(state.pair)state.pair.mismatch=[...x.mismatch];state.update=true;}if(e.scope==='similar'&&e.returning){const pair={i:e.outer.i,j:e.outer.j,mismatch:[...(x.mismatch??[])],similar:e.returned,step:index,status:e.returned?'similar':'different'};state.pair=pair;state.comparisons.push(pair);state.update=true;}if(statement==='parent[rb] = ra'){state.history.push({i:e.outer.i,j:e.outer.j,step:index});state.update=true;}if(e.scope==='union'&&statement==='if ra == rb:'&&e.branch)state.update=true;}
  if(id===803){if(statement==='roof = rows * cols')state.phase='build';if(statement.startsWith('for i in range(len(hits)')&&e.branch){state.phase='restore';state.before=state.after=null;}if(statement==='before = size[find(roof)]'){state.before=x.before;state.stableBefore=[...state.stable];}if(statement==='after = size[find(roof)]')state.after=x.after;if(statement==='work[r][c] = 1')state.update=true;
   if(x.work&&x.parent){const roof=root(x.parent,x.roof);state.stable=[];for(let r=0;r<x.work.length;r++)for(let c=0;c<x.work[0].length;c++)if(x.work[r][c]&&root(x.parent,r*x.work[0].length+c)===roof)state.stable.push([r,c]);}
   if(statement==='answer[i] = max(0, after - before - 1)'){const before=new Set((state.stableBefore??[]).map(p=>p.join(',')));state.records.push({index:x.i,hit:args[1][x.i],before:x.before,after:x.after,fallen:x.answer[x.i],gain:state.stable.filter(p=>!before.has(p.join(','))&&(p[0]!==x.r||p[1]!==x.c)),effective:true,step:index});state.update=true;}
   if(statement==='if not effective[i]:'&&e.branch){state.records.push({index:x.i,hit:args[1][x.i],fallen:0,effective:false,gain:[],step:index});state.update=true;}
   if(final)state.forward=forwardBricks(...args);
  }
  if(id===924&&statement==='if infected[root] == 1 and size[root] > saved:'){state.records.push({node:x.node,root:x.root,sources:x.infected[x.root],size:x.size[x.root],saved:x.infected[x.root]===1?x.size[x.root]:0,wins:e.branch,step:index});state.update=true;}
  if(id===928){if(statement==='infected.add(neighbor)')state.update=true;if(statement==='if len(infected) < best_infected:'){state.records.push({node:x.removed,infected:[...x.infected],count:x.infected.length,wins:e.branch,step:index});state.update=true;}}
  if(id===947){if(statement==='for row, col in stones:'&&e.branch)state.index++;if(statement==='parent[b] = a'){state.history.push({stone:state.index,row:x.row,col:x.col,step:index});state.update=true;}}
  const items=id===721?emails.map((email,i)=>[i,email]):id===947?args[0].map(([r],i)=>[i,r]):Array.from({length:n},(_,i)=>[i+(id===685?1:0),i+(id===685?1:0)]),components=id===803||id===928?[]:groups(p,items);
  if(id===947&&final)Object.assign(state,stonePlan(args[0],components));
  const v={id,n,args,emails,line:e.line,source:statement,scope:e.scope,condition:e.branch,returning:e.returning,returned:e.returned,final,answer:final?native.answer:null,x:copy(x),state:copy(state),groups:components,change};
  const step={title:bi(`Dòng ${e.line} · ${statement}`,`Line ${e.line} · ${statement}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[e.line],final,vars:Object.entries(e.locals).map(([name,value])=>({name,value})),unionPictureView:v};
  if(id===685)step.directed685View={answer:final?native.answer:null};
  if(id===839)step.similar839View={strings:args[0],parent:copy(x.parent??[]),size:copy(x.size??[]),components,comparisons:copy(state.comparisons),activePair:state.pair?[state.pair.i,state.pair.j]:null,mismatch:[...(state.pair?.mismatch??[])],activeRoots:[],union:null,phase:final?'done':'compare',event:statement==='parent[rb] = ra'?'union-merge':e.scope==='union'&&statement==='if ra == rb:'&&e.branch?'union-skip':'step',answer:final?native.answer:null};
  previousParent=copy(p??null);previousScope=e.scope;return step;
 });return{original:copy(args[0]),...(id===839?{strings:args[0]}:{}),answer:native.answer,steps};
}
const META={261:['O((n+E) · α(n))','O(n)','Cây = n−1 cạnh và không có chu trình.','A tree has n−1 edges and no cycle.'],685:['O(n log n)','O(n)','Giữ hướng mũi tên: tìm hai cha, rồi kiểm tra chu trình khi bỏ cạnh đến sau.','Keep edge directions: find two parents, then check for a cycle without the later edge.'],721:['O(T · α(T) + T log T)','O(T)','Email chung nối các tài khoản; trùng tên chưa đủ để gộp.','A shared email connects accounts. Matching names alone do not merge them.'],803:['O((R·C+H) · α(R·C))','O(R·C+H)','Thêm gạch ngược thứ tự. Chỉ gạch nối với mái mới ổn định.','Restore bricks in reverse. Only bricks connected to the roof are stable.'],839:['O(n²L + n²α(n))','O(n+L)','Hai chuỗi nối nhau nếu giống hệt hoặc đổi chéo hai vị trí sẽ bằng nhau.','Connect equal strings or strings made equal by swapping two positions.'],924:['O(n²+nα(n))','O(n)','Bỏ một nguồn khỏi initial; đỉnh và cạnh vẫn còn, có thể bị lây lại.','Remove one initial source. Its vertex and edges remain, so it can be reinfected.'],928:['O(k·n²)','O(n)','Xoá hẳn một đỉnh nhiễm và các cạnh nối với nó; thử từng lựa chọn.','Delete one infected vertex and its edges; try every candidate.'],947:['O(N · α(N))','O(N)','Cùng hàng hoặc cột → cùng nhóm. Mỗi nhóm giữ lại một viên đá.','Shared rows or columns connect stones. Keep one stone per component.']};
module.exports=Object.fromEntries(Object.entries(META).map(([key,[time,space,vi,en]])=>{const id=Number(key),p={...BASE[id],code:CODE[id].split('\n'),builder:(input,params)=>build(id,input,params),liveArgs:(input,params)=>parse(id,input,params,true),debugMode:'line-by-line',sourceLanguage:'python',liveEditorDisabled:false,statement:bi(vi,en),approach:[bi('F10: dòng tiếp · chạm kết quả để xem lại hình.','F10: next source line · select a result to inspect it.')],complexity:{time,space},allowEmptyInput:id===261};
 if(id===261)p.extraParams=[{key:'n',type:'number',label:bi('n · số đỉnh','n · vertices'),default:5,min:1,max:12}];
 p.inputLabel=bi(id===261?'a,b;a,b hoặc [n,edges] · n≤12':id===685?'u,v;u,v hoặc JSON edges · ≤12 cạnh':id===721?'Tên:email,email;… hoặc JSON accounts · ≤6 tài khoản, 12 email':id===803?'Grid JSON · tối đa 6×6, 8 hits':id===839?'strs · ≤10 từ, ≤12 ký tự':id===947?'r,c;r,c hoặc JSON stones · ≤12 đá, ≤6 hàng/cột':'graph · n≤8, ≤5 nút nhiễm',id===261?'a,b;a,b or [n,edges] · n≤12':id===685?'u,v;u,v or JSON edges · ≤12 edges':id===721?'Name:emails;… or JSON accounts · ≤6 accounts, 12 emails':id===803?'Grid JSON · up to 6×6, 8 hits':id===839?'strs · ≤10 words, ≤12 letters':id===947?'r,c;r,c or JSON stones · ≤12 stones, ≤6 rows/columns':'graph · n≤8, ≤5 infected nodes');return[id,p];}));
