'use strict';
const base=require('./topology-lessons')[3812];
const {runTrace}=require('./wasm-picture-trace');
const bi=(vi,en)=>({vi,en});
const CODE=`class Solution:
    def minimumFlips(self, n, edges, start, target):
        graph = [[] for _ in range(n)]
        for edge_index, (u, v) in enumerate(edges):
            graph[u].append((v, edge_index))
            graph[v].append((u, edge_index))
        need = [int(a) ^ int(b) for a, b in zip(start, target)]
        parent = [-1] * n
        parent_edge = [-1] * n
        order = [0]
        for u in order:
            for v, edge_index in graph[u]:
                if v == parent[u]:
                    continue
                parent[v] = u
                parent_edge[v] = edge_index
                order.append(v)
        answer = []
        for v in reversed(order[1:]):
            u = parent[v]
            edge_index = parent_edge[v]
            if need[v]:
                answer.append(edge_index)
                need[u], need[v] = need[u] ^ 1, need[v] ^ 1
        if need[0]:
            return [-1]
        return sorted(answer)`;
function parse(input,p={},live=false){
 if(!p||typeof p!=='object'||Array.isArray(p))throw new TypeError('3812: invalid parameters.');
 const start=p.start??'0011000',target=p.target??'0010001',n=start?.length,max=live?100000:15;let edges=input;
 if(typeof edges==='string'){const value=edges.trim();try{edges=JSON.parse(value);}catch(_){edges=value?value.split(',').map(edge=>{const m=edge.trim().match(/^(\d+)\s*-\s*(\d+)$/);return m?[Number(m[1]),Number(m[2])]:null;}):[];}}
 if(typeof start!=='string'||typeof target!=='string'||n<2||n>max||target.length!==n||!/^[01]+$/.test(start)||!/^[01]+$/.test(target)||!Array.isArray(edges)||edges.length!==n-1)throw new RangeError(`3812: cần cây 2–${max} node và start/target là chuỗi bit cùng độ dài / invalid tree or bits.`);
 const graph=Array.from({length:n},()=>[]),seen=new Set();
 edges.forEach((e,i)=>{if(!Array.isArray(e)||e.length!==2||!e.every(v=>Number.isInteger(v)&&v>=0&&v<n)||e[0]===e[1])throw new RangeError('3812: invalid edge.');const [u,v]=e,key=[u,v].sort((a,b)=>a-b).join(',');if(seen.has(key))throw new RangeError('3812: duplicate edge.');seen.add(key);graph[u].push([v,i]);graph[v].push([u,i]);});
 const parent=Array(n).fill(-1),parentEdge=Array(n).fill(-1),order=[0],visited=new Set([0]);for(let j=0;j<order.length;j++)for(const [v,i]of graph[order[j]])if(!visited.has(v)){visited.add(v);parent[v]=order[j];parentEdge[v]=i;order.push(v);}
 if(order.length!==n)throw new RangeError('3812: edges phải tạo thành cây liên thông / disconnected tree.');
 return{n,edges:edges.map(e=>[...e]),start,target,parent,parentEdge};
}
function build(input,p={}){
 const data=parse(input,p),{n,edges,start,target,parent,parentEdge}=data,native=runTrace({code:CODE,method:'minimumFlips',args:[n,edges,start,target]}),code=CODE.split('\n'),initial=[...start].map((bit,i)=>Number(bit)^Number(target[i])),history=[],done=new Set();
 if(native.trace.truncated)throw new Error('3812: incomplete Python trace.');
 const steps=native.events.map((event,index)=>{
  const x=event.locals,line=event.line,current=initial.map((bit,i)=>Number(start[i])^bit^(x.need?.[i]??bit));
  if(line===24){const u=x.u,v=x.v;history.push({edge:x.edge_index,u,v,before:[current[u]^1,current[v]^1],after:[current[u],current[v]],step:index});done.add(v);}
  if(line===22&&event.branch===false)done.add(x.v);
  const solving=line>=19&&line<=24&&!(line===19&&event.branch===false),child=solving?x.v:null,node=solving?parent[child]:line>=25?0:null;
  const view={line,source:code[line-1].trim(),condition:event.branch,final:event.returning,n,edges:edges.map(e=>[...e]),start,target,parent:[...parent],parentEdge:[...parentEdge],phase:line<=6?'build':line<=17?'root':'solve',
   current,need:x.need?[...x.need]:null,order:[...(x.order??[])],node,child,edge:solving?parentEdge[child]:null,builtEdges:line<=6?(x.graph??[]).flatMap((a,u)=>a.filter(([v])=>u<v).map(([,i])=>i)):edges.map((_,i)=>i),
   chosen:[...(x.answer??[])],applied:history.map(h=>h.edge),pending:line===23?x.edge_index:null,done:[...done],history:history.map(h=>({...h,before:[...h.before],after:[...h.after]})),result:event.returning?native.answer:null};
  return{title:bi(`Dòng ${line} · ${view.source}`,`Line ${line} · ${view.source}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[line],final:event.returning,vars:Object.entries(x).map(([name,value])=>({name,value})),edgeToggles3812View:view};
 });return{original:edges,answer:native.answer,steps};
}
module.exports={3812:{...base,difficulty:'hard',debugMode:'line-by-line',code:CODE.split('\n'),builder:build,statement:bi('Lật một cạnh đổi cả hai bit ở hai đầu. Trả các chỉ số cạnh tăng dần, ít nhất để start thành target; không thể thì [-1]. Minh hoạ tối đa 15 node.','Toggling an edge flips both endpoint bits. Return the fewest edge indices in increasing order, or [-1] if impossible. Visualization: up to 15 nodes.'),inputLabel:bi('edges · JSON hoặc 0-1,1-2','edges · JSON or 0-1,1-2'),extraParams:base.extraParams.map(p=>p.key==='start'?{...p,label:bi('start · 2–15 bit','start · 2–15 bits')}:p),
 liveArgs:(input,p)=>{const d=parse(input,p,true);return[d.n,d.edges,d.start,d.target];},
 approach:[bi('Đi từ lá lên gốc. Con còn lệch thì bắt buộc lật cạnh nối cha; cả hai đầu cùng đổi bit. Gốc còn lệch → [-1].','Work from leaves to root. A mismatched child forces its parent edge to flip, toggling both endpoints. A mismatched root means [-1].')],
 complexity:{time:'O(n log n)',space:'O(n)',note:bi('Duyệt cây O(n), sắp xếp chỉ số cạnh O(n log n). Duyệt lặp, không đệ quy; live code tới 100.000 node.','Tree traversal O(n); sorting edge indices O(n log n). Iterative traversal; live code supports 100,000 nodes.')}}};
