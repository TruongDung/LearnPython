'use strict';
const {runTrace}=require('./wasm-picture-trace');
const bi=(vi,en)=>({vi,en});
const CODE=`from collections import deque


class Solution:
    def sortItems(self, n, m, group, beforeItems):
        group = group[:]
        # Give ungrouped items their own group.
        for item in range(n):
            if group[item] == -1:
                group[item] = m
                m += 1

        # Build item and group dependencies.
        item_graph = [[] for _ in range(n)]
        group_graph = [[] for _ in range(m)]
        item_in = [0] * n
        group_in = [0] * m
        group_edges = set()

        for item in range(n):
            for prev in beforeItems[item]:
                item_graph[prev].append(item)
                item_in[item] += 1
                source, target = group[prev], group[item]
                if source != target and (source, target) not in group_edges:
                    group_graph[source].append(target)
                    group_in[target] += 1
                    group_edges.add((source, target))

        def topo(graph, indegree):
            ready = deque(
                node
                for node in range(len(graph))
                if indegree[node] == 0
            )
            order = []

            while ready:
                node = ready.popleft()
                order.append(node)
                for nxt in graph[node]:
                    indegree[nxt] -= 1
                    if indegree[nxt] == 0:
                        ready.append(nxt)

            return order

        # Sort groups and items independently.
        group_order = topo(group_graph, group_in)
        if len(group_order) != m:
            return []

        item_order = topo(item_graph, item_in)
        if len(item_order) != n:
            return []

        # Keep each group together in the final order.
        buckets = [[] for _ in range(m)]
        for item in item_order:
            buckets[group[item]].append(item)

        result = []
        for g in group_order:
            result.extend(buckets[g])

        return result`;
const lines=CODE.split('\n');
function parse(input,params={},live=false){
 if(!params||typeof params!=='object'||Array.isArray(params))throw new TypeError('1203: invalid parameters.');
 let n=params.n??8,m=params.m??2,groups=params.group??'-1,-1,1,0,0,1,0,-1',before=input;
 if(input&&typeof input==='object'&&!Array.isArray(input))({n=n,m=m,group:groups=groups,beforeItems:before=''}=input);
 if(typeof groups==='string')try{groups=groups.trim().startsWith('[')?JSON.parse(groups):groups.split(',').map(s=>/^-?\d+$/.test(s.trim())?Number(s):NaN);}catch(_){groups=null;}
 if(typeof before==='string')try{before=before.trim().startsWith('[')?JSON.parse(before):before.split('|').map(row=>row.trim()===''?[]:row.split(',').map(s=>/^\d+$/.test(s.trim())?Number(s):NaN));}catch(_){before=null;}
 const max=live?30000:10;
 if(!Number.isInteger(n)||n<1||n>max||!Number.isInteger(m)||m<0||m>n||!Array.isArray(groups)||groups.length!==n||!Array.from(groups).every(g=>Number.isInteger(g)&&g>=-1&&g<m)||!Array.isArray(before)||before.length!==n||!Array.from(before).every((row,i)=>Array.isArray(row)&&row.length<n&&Array.from(row).every(j=>Number.isInteger(j)&&j>=0&&j<n&&j!==i)&&new Set(row).size===row.length)||!live&&before.reduce((sum,row)=>sum+row.length,0)>30)throw new RangeError(`1203: n=1–${max}, m=0…n; dùng n nhóm và n ô beforeItems cách bởi |, không lặp/cạnh tự nối / invalid groups or dependencies.`);
 return{n,m,group:[...groups],beforeItems:before.map(row=>[...row])};
}
function graphEdges(graph){return(graph??[]).flatMap((targets,from)=>targets.map(to=>({from,to})));}
function blockedCycle(graph,remaining){
 const allowed=new Set(remaining),color=new Map(),stack=[];let found=[];
 function visit(node){color.set(node,1);stack.push(node);for(const next of graph[node]??[]){if(!allowed.has(next))continue;if(color.get(next)===1){found=[...stack.slice(stack.indexOf(next)),next];return true;}if(!color.has(next)&&visit(next))return true;}stack.pop();color.set(node,2);return false;}
 for(const node of remaining)if(!color.has(node)&&visit(node))break;
 return found;
}
function build(input,params={}){
 const initial=parse(input,params),native=runTrace({code:CODE,method:'sortItems',args:[initial.n,initial.m,initial.group,initial.beforeItems]});
 if(native.trace.truncated)throw new Error('1203: incomplete Python trace.');
 let topology=null,failed=null,cycle=[],activeEdge=null;
 const steps=native.events.map((event,index)=>{
  const x=event.locals,main=event.scope==='topo'?event.outer:x,line=event.line,source=lines[line-1].trim(),final=event.scope==='sortItems'&&event.returning;
  const layer=event.scope==='topo'?Object.hasOwn(main,'group_order')?'item':'group':line>=53?'item':'group';
  const phase=line<14?'grouping':line<30?'edges':line<=55?'topo':line<=60?'buckets':'output';
  if(event.scope==='topo'){
   const hasNode=line>=39&&line<=44,hasEdge=line>=41&&line<=44&&!(line===41&&event.branch===false);
   topology={layer,ready:[...(x.ready??[])],order:[...(x.order??[])],node:hasNode?x.node??null:null,next:hasEdge?x.nxt??null:null,indegree:[...(x.indegree??[])],graph:(x.graph??[]).map(a=>[...a])};
  }
  if(line===50&&event.branch||line===54&&event.branch){failed=line===50?'group':'item';const graph=failed==='group'?main.group_graph:main.item_graph,order=failed==='group'?main.group_order:main.item_order;cycle=blockedCycle(graph,graph.map((_,i)=>i).filter(i=>!order.includes(i)));}
  activeEdge=line>=21&&line<=28&&!(line===21&&event.branch===false)?{from:x.prev,to:x.item}:null;
  const view={line,source,scope:event.scope,condition:event.branch,final,n:initial.n,m:main.m??initial.m,initialGroup:[...initial.group],group:[...(main.group??initial.group)],
   itemGraph:(main.item_graph??[]).map(a=>[...a]),groupGraph:(main.group_graph??[]).map(a=>[...a]),itemIn:[...(main.item_in??[])],groupIn:[...(main.group_in??[])],
   phase,layer:topology?.layer??layer,topology:topology?{...topology,ready:[...topology.ready],order:[...topology.order],indegree:[...topology.indegree],graph:topology.graph.map(a=>[...a])}:null,
   activeItem:phase==='grouping'&&line>=8&&!(line===8&&event.branch===false)?x.item??null:phase==='edges'&&line>=20&&!(line===20&&event.branch===false)?x.item??null:phase==='buckets'&&line>=59&&!(line===59&&event.branch===false)?x.item??null:null,
   activeGroup:phase==='output'&&line>=63&&!(line===63&&event.branch===false)?x.g??null:null,
   activeEdge:activeEdge?{...activeEdge}:null,groupOrder:[...(main.group_order??[])],itemOrder:[...(main.item_order??[])],buckets:(main.buckets??[]).map(a=>[...a]),result:[...(main.result??[])],
   edges:graphEdges(main.item_graph),groupEdges:graphEdges(main.group_graph),failed,cycle:[...cycle],answer:final?[...native.answer]:null};
  return{title:bi(`Dòng ${line} · ${source}`,`Line ${line} · ${source}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[line],final,
   vars:Object.entries(x).map(([name,value])=>({name,value})),sortItemsGroups1203View:view};
 });
 return{original:initial,answer:native.answer,steps};
}
module.exports={1203:{
 id:1203,slug:'sort-items-by-groups-respecting-dependencies',difficulty:'hard',category:{key:'graph',vi:'Đồ thị',en:'Graph'},
 tags:[{key:'graph',vi:'Đồ thị',en:'Graph'},{key:'topological-sort',vi:'Sắp xếp topo',en:'Topological Sort'}],
 title:bi('Sort Items by Groups Respecting Dependencies','Sort Items by Groups Respecting Dependencies'),titleVi:bi('Xếp món theo nhóm và phụ thuộc','Sort items by groups and dependencies'),
 statement:bi('Xếp mọi món sao cho mũi tên phụ thuộc đi từ trước tới sau và các món cùng nhóm đứng liền nhau. Không xếp được thì trả [].','Order all items so every dependency points forward and each group stays contiguous. Return [] when no valid order exists.'),
 defaultInput:'|6|5|6|3,6|||',inputKind:'string',allowEmptyInput:true,inputLabel:bi('beforeItems · n ô cách bởi | · ví dụ |6|5|6|3,6|||','beforeItems · n cells separated by | · e.g. |6|5|6|3,6|||'),
 extraParams:[{key:'n',type:'number',default:8,min:1,max:10,label:bi('n · số món','n · items')},{key:'m',type:'number',default:2,min:0,max:10,label:bi('m · nhóm ban đầu','m · initial groups')},{key:'group',type:'string',default:'-1,-1,1,0,0,1,0,-1',label:bi('group · -1 = chưa có nhóm','group · -1 = ungrouped')}],
 debugMode:'line-by-line',code:lines,builder:build,liveArgs:(input,params)=>{const p=parse(input,params,true);return[p.n,p.m,p.group,p.beforeItems];},
 approach:[bi('Xếp topo nhóm và topo món riêng. Gom món theo nhóm, rồi nối các nhóm theo thứ tự topo. Món -1 được cấp nhóm riêng.','Topologically sort groups and items separately. Bucket items by group, then join buckets in group order. Give each -1 item its own group.')],
 complexity:{time:'O(n + m + E)',space:'O(n + m + E)',note:bi('Minh hoạ tối đa 10 món, 30 phụ thuộc. Live code hỗ trợ 30.000 món.','Visualization: up to 10 items and 30 dependencies. Live code accepts 30,000 items.')}}};
