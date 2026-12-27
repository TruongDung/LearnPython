"use strict";

// A trace can contain over a million Python lines. Store loop indices and
// queue cursors in pages, and only build the visible frame on demand.
const visitAllTrace = (() => {
  const INF=Infinity;
  const show=x=>x===INF?"∞":x;
  const bits=(mask,n)=>mask.toString(2).padStart(n,"0");
  function log() {
    const pages=[];
    let length=0;
    function add(line,a=-1,b=-1,c=-1,d=-1) {
      const offset=length%4096;
      if (!offset) pages.push(new Int32Array(4096*5));
      const page=pages.at(-1),p=offset*5;
      page[p]=line;page[p+1]=a;page[p+2]=b;page[p+3]=c;page[p+4]=d;
      return length++;
    }
    function read(i) {
      const p=(i%4096)*5;
      return pages[Math.floor(i/4096)].subarray(p,p+5);
    }
    return {add,read,get length(){return length;}};
  }

  function bfs(graph,events) {
    const n=graph.length,full=(1<<n)-1,queue=[],seen=new Map();
    let head=0,answer=-1,route=[];
    const emit=(line,v=-1)=>events.add(line,head,queue.length,v,seen.size);
    function finish(last,index) {
      answer=last.dist;
      for(let s=last;s;s=queue[s.parent]) route.push({node:s.node,index:s.index});
      route.reverse();
      route.at(-1).index=index;
    }
    function search() {
      emit(5);emit(6);
      if (n===1) return finish({node:0,dist:0},emit(7));
      emit(8);emit(9);emit(10);
      for(let u=0;u<n;u++) {
        emit(11,u);emit(12,u);
        const mask=1<<u;
        queue.push({node:u,mask,dist:0,index:events.length});
        emit(13,u);
        seen.set(mask*n+u,events.length);
        emit(14,u);
      }
      emit(11);
      while(head<queue.length) {
        emit(15);
        const {node,mask,dist}=queue[head++];
        emit(16);
        for(const v of graph[node]) {
          emit(17,v);
          const next=mask | (1<<v);
          emit(18,v);emit(19,v);
          const state={node:v,mask:next,dist:dist+1,parent:head-1};
          if(next===full) return finish(state,emit(20,v));
          emit(21,v);
          const key=next*n+v;
          if(seen.has(key)) {emit(22,v);continue;}
          seen.set(key,events.length);
          emit(23,v);
          queue.push({...state,index:events.length});
          emit(24,v);
        }
        emit(17);
      }
      emit(15);emit(25);
    }
    search();
    return {answer,route,read(index){
      const [l,h,tail,v,size]=events.read(index);
      const source=l>=16 && l<=24 ? queue[h-1] : null;
      const neighbor=source && v>=0?v:null;
      const u=source?.node ?? (l===7?0:l<=14 && v>=0?v:null);
      const mask=source?.mask ?? (u!=null && l!==11?1<<u:null);
      const next=l>=18 && neighbor!=null?mask | (1<<neighbor):null;
      const repeated=l>=21 && next!=null && seen.get(next*n+neighbor)<index && l<=22;
      const dist=source?.dist ?? (l===7?0:null);
      const vars={n};
      if(l>=8) vars.full=full;
      if(u!=null) vars.u=u;
      if(mask!=null) vars.mask=bits(mask,n);
      if(dist!=null) vars.d=dist;
      if(neighbor!=null) vars.v=neighbor;
      if(next!=null) vars.nxt=bits(next,n);
      if(l>=9) vars["len(queue)"]=tail-h;
      if(l>=10) vars["len(seen)"]=size;
      return {vars,phase:"bfs",node:u,neighbor,mask,next,dist,repeated,size,
        queue:queue.slice(h,Math.min(tail,h+4)).map(({node,mask,dist})=>({node,mask,dist})),
        queueSize:tail-h};
    }};
  }

  function dynamic(graph,events) {
    const n=graph.length,full=(1<<n)-1;
    const d=graph.map(()=>Array(n).fill(INF));
    const hop=graph.map(()=>Array(n).fill(-1));
    // Matrix snapshots are shared by all lines between two writes.
    const matrices=[];
    function matrix(line,a=-1,b=-1,c=-1,change=false) {
      if(change) matrices.push(d.map(row=>row.map(show)));
      return events.add(line,a,b,c,matrices.length-1);
    }
    const values=new Float64Array((full+1)*n).fill(INF);
    const history=new Map();
    function write(mask,u,value,prev,line) {
      const key=mask*n+u;
      values[key]=value;
      if(!history.has(key)) history.set(key,[]);
      history.get(key).push({value,prev,index:line});
    }
    function readCell(key,index) {
      const writes=history.get(key);
      if(writes) for(let i=writes.length-1;i>=0;i--) if(writes[i].index<=index) return writes[i].value;
      return INF;
    }
    const emit=events.add;
    let answer=-1,route=[],best=-1;
    function segment(u,v) {
      if (hop[u][v]<0) return [];
      const path=[u];
      while (u!==v) {
        u=hop[u][v];
        path.push(u);
      }
      return path;
    }
    function search() {
      emit(3);emit(4);
      if(n===1) {answer=0;route=[{node:0,index:emit(5)}];return;}
      emit(6);matrix(7,-1,-1,-1,true);
      for(let u=0;u<n;u++) {
        matrix(8,u);
        d[u][u]=0;matrix(9,u,-1,-1,true);
        for(const v of graph[u]) {
          matrix(10,u,v);
          d[u][v]=1;hop[u][v]=v;
          matrix(11,u,v,-1,true);
        }
        matrix(10,u);
      }
      matrix(8);
      for(let k=0;k<n;k++) {
        matrix(12,-1,-1,k);
        for(let u=0;u<n;u++) {
          matrix(13,u,-1,k);
          for(let v=0;v<n;v++) {
            matrix(14,u,v,k);
            const cost=d[u][k]+d[k][v];
            matrix(15,u,v,k);matrix(16,u,v,k);
            if(cost<d[u][v]) {
              d[u][v]=cost;hop[u][v]=hop[u][k];matrix(17,u,v,k,true);
            }
          }
          matrix(14,u,-1,k);
        }
        matrix(13,-1,-1,k);
      }
      matrix(12);emit(18);emit(19);
      for(let u=0;u<n;u++) {
        emit(20,-1,u);
        write(1<<u,u,0,-1,emit(21,1<<u,u));
      }
      emit(20);
      for(let mask=0;mask<=full;mask++) {
        emit(22,mask);
        for(let u=0;u<n;u++) {
          emit(23,mask,u);emit(24,mask,u);
          const from=mask*n+u;
          if(values[from]===INF) {emit(25,mask,u);continue;}
          for(let v=0;v<n;v++) {
            emit(26,mask,u,v);emit(27,mask,u,v);
            if(mask & (1<<v)) {emit(28,mask,u,v);continue;}
            const next=mask | (1<<v);
            emit(29,mask,u,v);
            const cost=values[from]+d[u][v];
            emit(30,mask,u,v);emit(31,mask,u,v);
            if(cost<values[next*n+v]) write(next,v,cost,from,emit(32,mask,u,v));
          }
          emit(26,mask,u);
        }
        emit(23,mask);
      }
      emit(22);
      const row=values.subarray(full*n);
      const value=Math.min(...row);
      best=row.indexOf(value);
      emit(33,full,best);emit(34,full,best);
      if(value===INF) return;
      answer=value;
      // A DP transition can cover multiple real edges. Expand the shortest
      // segments so Learn counts revisits as moves, not as newly visited nodes.
      const chain=[];
      for(let key=full*n+best;key!==-1;) {
        const {prev,index}=history.get(key).at(-1);
        chain.unshift({node:key%n,index});
        key=prev;
      }
      route=[chain[0]];
      for(const {node,index} of chain.slice(1)) {
        for(const via of segment(route.at(-1).node,node).slice(1)) route.push({node:via,index});
      }
      route.at(-1).index=events.length-1;
    }
    search();
    return {answer,route,read(index){
      const [l,a,b,c,snapshot]=events.read(index);
      const vars={n};
      if(l<=17) {
        const matrix=matrices[snapshot]??null;
        if(l>=6) vars.INF="∞";
        if(c>=0) vars.k=c;
        if(a>=0) vars.u=a;
        if(b>=0) vars.v=b;
        if(l>=15) {
          const left=matrix[a][c],right=matrix[c][b];
          vars.cost=left==="∞" || right==="∞" ? "∞" : left+right;
        }
        return {phase:"floyd",node:l===5?0:vars.u,neighbor:vars.v,via:vars.k,matrix,vars,mask:l===5?1:null};
      }
      vars.full=full;
      const mask=a<0?null:a, next=l>=29 && l<=32?a | (1<<c):null;
      if(mask!=null) vars.mask=bits(mask,n);
      if(b>=0) vars.u=b;
      if(c>=0) vars.v=c;
      if(next!=null) vars.nxt=bits(next,n);
      const from=mask!=null && b>=0 ? readCell(mask*n+b,index):null;
      if(l>=30 && l<=32) vars.cost=show(from+d[b][c]);
      if(l>=33) vars.ans=answer<0?"∞":answer;
      const row=mask==null?null:graph.map((_,u)=>show(readCell((next??mask)*n+u,index)));
      return {vars,phase:"dp",node:vars.u,neighbor:vars.v,mask,next,row,dist:show(from),
        segment:next==null?[]:segment(b,c),jump:next==null?null:show(d[b][c])};
    }};
  }

  function titleFor(phase,line) {
    const [vi,en]=phase==="bfs"
      ? line<=10 ? ["Khởi tạo BFS","Set up BFS"]
      : line<=14 ? ["Xuất phát từ mọi nút","Start at every node"]
      : line<=16 ? ["Đầu hàng đợi","Front of queue"]
      : line<=18 ? ["Thử một cạnh","Try an edge"]
      : line<=20 ? ["Đã thăm đủ nút?","All nodes visited?"]
      : line<=22 ? ["Trạng thái đã gặp?","Seen state?"]
      : line<=24 ? ["Lưu trạng thái mới","Save new state"]
      : ["Không có đường đi","No covering walk"]
      : phase==="floyd" ? line<=11 ? ["Khoảng cách ban đầu","Initial distances"] : ["Đi qua nút k","Via node k"]
      : line<=21 ? ["Khởi tạo DP","Set up DP"]
      : line<=25 ? ["Xét tập nút","Check subset"]
      : line<=29 ? ["Thêm nút","Add a node"]
      : line<=32 ? ["So sánh khoảng cách","Compare distances"]
      : ["Khoảng cách nhỏ nhất","Minimum distance"];
    return {vi,en};
  }

  function run(graph,approach) {
    const events=log();
    const n=graph.length, edges=[];
    graph.forEach((row,u)=>row.forEach(v=>{
      if (v>u || !graph[v].includes(u)) edges.push({u,v});
    }));
    const data=approach===2 ? dynamic(graph,events) : bfs(graph,events);
    const total=events.length;
    function step(index) {
      const line=events.read(index)[0],final=index===total-1;
      const {vars,...view}=data.read(index);
      return {arr:[],codeLines:[line],codeBlock:approach,final,
        title:titleFor(view.phase,line),note:{vi:"",en:""},
        vars:Object.entries(vars).map(([name,value])=>({name,value})),
        visitAll847View:{...view,cost:vars.cost??null,n,edges,adjacency:graph,approach,line,
          answer:final?data.answer:null,route:final?data.route:null}};
    }
    return {step,total,answer:data.answer,lineAt:i=>events.read(i)[0]};
  }

  function expand(data) {
    const {adjacency,approach}=data.steps[0].visitAll847View;
    const replay=run(adjacency,approach);
    if(replay.total!==data.visitAllReplay || replay.answer!==data.answer) throw Error("Inconsistent 847 trace");
    return new Proxy(new Array(replay.total),{
      get(target,key,receiver) {
        if(key==="lineAt") return replay.lineAt;
        if(typeof key==="string" && /^\d+$/.test(key) && +key<replay.total) return replay.step(+key);
        return Reflect.get(target,key,receiver);
      },
      has(target,key) {
        return typeof key==="string" && /^\d+$/.test(key) && +key<replay.total || Reflect.has(target,key);
      },
    });
  }
  return {run,expand};
})();
if (typeof module!=="undefined") module.exports=visitAllTrace;
