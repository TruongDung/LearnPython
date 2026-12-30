"use strict";

window.graphStudio = (() => {
  const examples = {
    207: [["1-0,2-0,3-1,3-2",{numCourses:4}],["1-0,0-1,3-2",{numCourses:4}],["[]",{numCourses:3}]],
    133: [["1,2;1,4;2,3;3,4",{n:4,start:1}],["1,2;2,3;1,3",{n:3,start:1}],["[]",{n:1,start:1}]],
    913: [["[[2,5],[3],[0,4,5],[1,4,5],[2,3],[0,2,3]]"],["[[1,3],[0],[3],[0,2]]"],["[[2],[2],[0,1]]"]],
    1059: [["0>1,0>2,1>3,2>3"],["0>1,1>2,2>1,2>3"],["0>1,0>2,1>3"]].map(([s])=>[s,{n:4,source:0,destination:3}]),
    1136: [["1-3,2-3",{n:3}],["1-2,1-3,2-4,3-4,4-5",{n:5}],["1-2,2-3,3-1",{n:3}]],
    1203: [["|6|5|6|3,6|||",{n:8,m:2,group:"-1,-1,1,0,0,1,0,-1"}],["|0|1",{n:3,m:2,group:"0,1,0"}],["|0||2",{n:4,m:2,group:"0,0,1,1"}]],
    1245: [["0,1;1,2;2,3;1,4;4,5"],["0,1;0,2;0,3;0,4"],["0,1;1,2;2,3"]],
    1462: [["4",{prerequisites:"[[0,1],[1,2],[2,3]]",queries:"[[0,3],[1,3],[3,0]]"}],
      ["3",{prerequisites:"[[0,1],[0,2]]",queries:"[[1,2],[0,2]]"}],["2",{prerequisites:"[]",queries:"[[1,0]]"}]],
    1591: [["1,1,1,1;1,2,2,1;1,2,2,1"],["1,2;2,1"],["1,1,1;1,2,2;1,2,3"]],
  };
  const fields = {
    207:"courseSchedule207View",133:"clone133View",913:"hardProblemView",1059:"allPathsDestination1059View",1136:"topologyLessonView",
    1203:"sortItemsGroups1203View",1245:"diameter1245View",1462:"course1462View",1591:"strangePrinterII1591View",
  };
  function identify(step) {
    if (step?.hardProblemView) return step.hardProblemView.catMouse913 ? 913 : 0;
    if (step?.topologyLessonView) return step.topologyLessonView.id===1136 ? 1136 : 0;
    return Number(Object.keys(fields).find(id=>step?.[fields[id]])) || 0;
  }
  const range = (n,start=0)=>Array.from({length:n},(_,i)=>i+start);
  const tag = tone=>tone ? `data-study-state="${tone}"` : "";
  const pill = (x,tone)=>`<b ${tag(tone)}>${x}</b>`;
  const chain = (list,tone="visited")=>list.map(x=>pill(x,tone)).join(" → ");
  const line = (...parts)=>`<div class="gs-line">${parts.join("")}</div>`;
  const cache = new WeakMap();
  const tr = language=>(vi,en)=>language==="vi"?vi:en;

  // Horizontally separate prerequisites from their successors. A cycle uses the circular layout.
  function layers(nodes,edges) {
    const pending = new Set(nodes), columns = [];
    while (pending.size) {
      const ready = [...pending].filter(x=>!edges.some(([a,b])=>b===x && pending.has(a)));
      if (!ready.length) return {};
      columns.push(ready);
      ready.forEach(x=>pending.delete(x));
    }
    const points = {};
    const height = Math.max(165,Math.max(...columns.map(col=>col.length))*72+14);
    const gap = columns.length<4 ? 132 : 98;
    columns.forEach((col,i)=>col.forEach((x,j)=>{
      points[x]=[42+gap*i,height/2+72*(j-(col.length-1)/2)];
    }));
    return {points,width:84+gap*(columns.length-1),height};
  }

  // Use the input topology throughout, so moving forward and backward never moves a vertex.
  function board(nodes,edges,{directed=true,tone=()=>"",label=String,path=[],points,width,height,ghost=()=>false}={}) {
    const size = nodes.length;
    if (!size) return line("∅");
    if (!points) {
      const rx = Math.max(96,size*14), ry = size<3 ? 0 : Math.max(72,size*10);
      width=2*rx+94;
      height=2*ry+104;
      points={};
      nodes.forEach((x,i)=>{
        const angle = i*2*Math.PI/size + (size>2?Math.PI/2:0);
        points[x]=[width/2+(size===1?0:rx*Math.cos(angle)),height/2-ry*Math.sin(angle)];
      });
    }
    const links = edges.map(([a,b])=>{
      const [x,y]=points[a], [u,v]=points[b];
      const hot=path.some((x,i)=>i && (path[i-1]===a && x===b || !directed && path[i-1]===b && x===a));
      const angle=Math.atan2(v-y,u-x);
      const back=directed && edges.some(([i,j])=>i===b && j===a);
      const bend=back ? 32 : directed && Math.abs(u-x)>190 && y===v ? -64 : 0;
      const cx=(x+u)/2-bend*Math.sin(angle), cy=(y+v)/2+bend*Math.cos(angle);
      const theta=Math.atan2(v-cy,u-cx);
      const toX=u-24*Math.cos(theta), toY=v-24*Math.sin(theta);
      const d=a===b?`M ${x-18} ${y-14} c -36 -37 72 -37 36 0`:
        `M ${x} ${y} Q ${cx} ${cy} ${toX} ${toY}`;
      const pos=a===b?`translate(${x+18} ${y-14}) rotate(135)`:`translate(${toX} ${toY}) rotate(${theta*180/Math.PI})`;
      return `<g class="gs-link ${hot?"gs-hot":""}"><path d="${d}" fill="none" stroke="currentColor" stroke-width="${hot?5:2.5}"/>
        ${directed?`<path transform="${pos}" d="M1 0L-11 -6V6Z" fill="currentColor"/>`:""}</g>`;
    }).join("");
    const vertices = nodes.map(x=>{
      const [a,b]=points[x], text=label(x);
      return `<g transform="translate(${a} ${b})" ${tag(tone(x))} opacity="${ghost(x) ? .24 : 1}">
        <circle r="23"/><text y="1" font-size="${text.length>3?15:19}">${text}</text></g>`;
    }).join("");
    return `<div class="gs-scroll"><svg role="img" viewBox="0 0 ${width} ${height}" style="width:${width*1.2}px;min-width:${width>550?width*.82:0}px;min-height:${height>420?height*.82:0}px">
      ${links}${vertices}</svg></div>`;
  }

  function model(trace) {
    if (cache.has(trace)) return cache.get(trace);
    const id=identify(trace[0]), key=fields[id];
    const views=trace.map(s=>s[key]), first=views[0], last=views.at(-1);
    const frames=[{index:0,kind:"predict"}], seen=new Set(), copies=[],links=[];
    const rows=views.map((v,index)=>{
      let show=false;
      const row={v,index,line:trace[index].codeLines[0],final:index===views.length-1};
      if (id===207) show=[11,18,22,25,28].includes(trace[index].codeLines[0]);
      if (id===133) {
        if (v.event==="create") copies.push(v.curr);
        if (v.event==="link") links.push([v.curr,v.nei]);
        row.copies=copies.slice();
        row.links=links.slice();
        show=["create","reuse","link"].includes(v.event);
      }
      if (id===913) {
        const g=v.catMouse913;
        if (["mouse-hole","cat-catch","winning-move","prune-move","forced-loss","draws"].includes(g.event) && !seen.has(g.event)) {
          seen.add(g.event);
          show=true;
        }
        if (g.activeParent?.mouse===1 && g.activeParent.cat===2 && g.activeParent.turn===0 &&
            ["winning-move","forced-loss"].includes(g.event)) show=true;
      }
      if (id===1059) show=["branch","leaf","cycle","good"].includes(v.phase);
      if (id===1136) show=["take","enqueue"].includes(v.event) || trace[index].codeLines[0]===12;
      if (id===1203) show=["group[item] = m","group_edges.add((source, target))","order.append(node)","result.extend(buckets[g])"].includes(v.source);
      if (id===1245) show=["start","farthest","bfs-return"].includes(v.event);
      if (id===1462) show=["direct","infer","query"].includes(v.event);
      if (id===1591) show=["box","edge","print"].includes(v.phase);
      if (index && (show || row.final)) frames.push({index,kind:row.final?"result":"walk"});
      return row;
    });
    const currentInput=document.getElementById("arrInput")?.value?.trim();
    const preset=examples[id].findIndex(([input,params={}])=>
      input===currentInput &&
      Object.entries(params).every(([key,value])=>String(value)===document.getElementById("param-"+key)?.value));
    const m={id,rows,first,last,frames,preset};
    if (id===207) m.layout=layers(range(first.n),first.edges.map(e=>[e.from,e.to]));
    if (id===1059) m.layout=layers(range(first.n),first.edges.map(e=>[e.u,e.v]));
    if (id===1136) m.layout=layers(range(first.n,1),first.edges);
    if (id===1245) m.layout=td1245Layout(first);
    if (id===1462) m.edges=last.edges.filter(e=>e.kind==="direct").map(e=>[e.from,e.to]);
    cache.set(trace,m);
    return m;
  }

  function clone(m,row,t,quiz) {
    const {v,copies,links,final}=row, {edges,n}=m.first;
    const nodes=range(n,1);
    const source=board(nodes,edges,{directed:false,tone:x=>x===v.curr?"current":copies.includes(x)?"visited":""});
    const target=board(nodes,links,{label:x=>x+"′",ghost:x=>!copies.includes(x),
      path:v.event==="link"?[v.curr,v.nei]:[],tone:x=>final?"best":x===v.curr?"correct":copies.includes(x)?"visited":""});
    const message=quiz ? t("Mỗi đỉnh gốc cần mấy bản sao?","How many copies per original node?") :
      final ? pill(`${copies.length} / ${n} ✓`,"best") :
      v.event==="link" ? chain([v.curr+"′",v.nei+"′"]) :
      v.curr ? (v.event==="reuse"?t("Dùng lại","Reuse"):v.event==="create"?t("Tạo mới","Create"):"DFS")+
        " "+pill(v.curr,"current")+(copies.includes(v.curr)?" → "+pill(v.curr+"′","correct"):"") :
        t("Bảng ánh xạ trống","Empty map");
    return `<div class="gs-pair"><div>${t("Gốc","Original")}${source}</div><div>${t("Bản sao","Copy")}${target}</div></div>`+
      line(message)+(quiz?"":line(...copies.map(x=>pill(`${x} ↦ ${x}′`,x===v.curr?"current":"visited"))));
  }

  function game(m,row,t,quiz) {
    const g=row.v.catMouse913, a=g.activeParent, b=g.activeChild;
    const {mouse,cat}=a || b;
    const path=g.activeEdge?[g.activeEdge.u,g.activeEdge.v]:[];
    const edges=g.edges.map(e=>[e.u,e.v]);
    const graph=board(range(g.nodeCount),edges,{directed:false,path,
      label:x=>x===mouse && x===cat?"🐭🐱":x===mouse?"🐭"+x:x===cat?"🐱"+x:x===0?"🕳0":String(x),
      tone:x=>x===mouse?"current":x===cat?"visited":x===0?"correct":""});
    const messages={
      "mouse-hole":t("Chuột vào hang 0","Mouse reaches hole 0"),
      "cat-catch":t("Mèo bắt được chuột","Cat catches mouse"),
      "winning-move":t("Một nước thắng là đủ","One winning move is enough"),
      "prune-move":t("Loại một nước thua","Eliminate a losing move"),
      "forced-loss":t("Hết nước thoát","All moves lose"),
      draws:t("Chưa phân thắng bại → hòa","Unresolved states → draw"),
    };
    const result=[t("Hòa","Draw"),t("Chuột thắng","Mouse wins"),t("Mèo thắng","Cat wins")];
    return graph+line(quiz?t("Chuột đi trước. Ai thắng?","Mouse moves first. Who wins?"):
      row.final?pill(`${result[m.last.answer]} · ${m.last.answer}`,"best"):messages[g.event])+
      (a?line(a.turn===0?"🐭":"🐱",chain(path,"current"),pill(`${t("Còn","Left")} ${a.degree}`,a.degree?"visited":"invalid")):"");
  }

  function paths(m,row,t,quiz) {
    const v=row.v, path=v.failureWitness.length ? v.failureWitness : row.final?v.witness:v.stack;
    const route=v.phase==="branch"?[...path,v.activeEdge.v]:path;
    const graph=board(range(v.n),v.edges.map(e=>[e.u,e.v]),{...m.layout,path:route,
      label:x=>x===v.destination?"🏁"+x:x===v.source?"S"+x:String(x),
      tone:x=>v.failureWitness.includes(x)?"invalid":v.color[x]===2 || row.final && x===v.destination && v.answer?"correct":
        route.includes(x)?"current":""});
    const reason=new Set(path).size<path.length?t("Chu trình","Cycle"):t("Sai đích","Wrong terminal");
    return graph+line(quiz?t(`Từ ${v.source}, mọi nhánh đều dừng ở ${v.destination}?`,`Do all paths from ${v.source} end at ${v.destination}?`):
      chain(route,v.failureWitness.length?"invalid":"visited"),
      v.failureWitness.length?pill(reason,"invalid"):row.final?pill("True","best"):"");
  }

  function schedule(m,row,t,quiz) {
    const v=row.v, e=v.activeEdge, done=v.completed;
    const graph=board(range(v.n),v.edges.map(x=>[x.from,x.to]),{...m.layout,
      path:e?[e.from,e.to]:[],
      tone:x=>v.blocked.includes(x)?"invalid":done.includes(x)?row.final && v.answer?"best":"visited":
        v.queue.includes(x)?"correct":x===v.activeCourse?"current":"",
    });
    if (quiz) return graph+line(t(`Học hết ${v.n} môn được không?`,`Can you finish all ${v.n} courses?`));
    const progress=line(...range(v.n).map(i=>pill(done.includes(i)?"✓":v.blocked.includes(i)?"×":"·",
      done.includes(i)?"visited":v.blocked.includes(i)?"invalid":"")),`${done.length} / ${v.n}`);
    if (row.final) return graph+progress+line(v.answer ? pill("True","best") :
      pill(t("Môn bị kẹt","Blocked courses")+" · "+v.blocked.join(", ")+" → False","invalid"));
    if (e) return graph+line(chain([e.from,e.to],"current"),
      pill(`${v.indegree[e.to]} ${t("điều kiện còn thiếu","unmet prerequisites")}`,v.indegree[e.to]?"visited":"correct"))+progress;
    return graph+line(t("Sẵn sàng","Ready"),...v.queue.map(x=>pill(x,"correct")),v.queue.length?"":"∅")+progress;
  }

  function terms(m,row,t,quiz) {
    const v=row.v, done=v.terms.flat(), blocked=row.final && v.answer===-1;
    const graph=board(range(v.n,1),v.edges,{...m.layout,tone:x=>done.includes(x)?"visited":blocked?"invalid":
      v.queue.includes(x)?"correct":""});
    return graph+(quiz?line(t("Cần ít nhất bao nhiêu học kỳ?","Minimum number of terms?")):
      line(...v.terms.map((list,i)=>pill(`${t("Kỳ","Term")} ${i+1} · ${list.join(" + ")}`,"visited")))+
      line(row.final ? pill(blocked?t("Chu trình → −1","Cycle → −1"):v.answer,blocked?"invalid":"best") :
        t("Sẵn sàng","Ready"),...v.queue.map(x=>pill(x,"correct"))));
  }

  function groups(m,row,t,quiz) {
    const {v}=row;
    const list=[...new Set(v.group)];
    const showOrder=v.topology?.order || [];
    const label=x=>v.layer==="group"?"G"+x:x;
    const cards=list.map(g=>{
      const items=range(v.n).filter(i=>v.group[i]===g);
      return `<div class="gs-group" ${tag(g===v.activeGroup?"current":"")}>
        <small>${g<0?t("Chưa xếp","Ungrouped"):"G"+g}</small>
        ${line(...items.map(i=>pill(i,v.activeItem===i?"current":v.result.includes(i)?"best":
          v.itemOrder.includes(i)?"visited":"")))}</div>`;
    });
    const relations=quiz?m.last.edges:v.groupEdges;
    const arrows=relations.map(e=>pill(quiz?`${e.from} → ${e.to}`:`G${e.from} → G${e.to}`,"visited"));
    return line(...cards)+line(...arrows)+(quiz?line(t("Có thể giữ mỗi nhóm liền nhau?","Can each group stay together?")):
      v.failed?line(pill(t("Chu trình","Cycle"),"invalid"),chain(v.cycle,"invalid")):
      v.result.length || row.final ? line(...v.groupOrder.filter(g=>v.buckets[g]?.some(x=>v.result.includes(x)))
        .map(g=>pill(`G${g} [${v.buckets[g].join(" ")}]`,"best"))) :
      v.phase==="topo"?line(chain(showOrder.map(label)),...v.topology.ready.map(x=>pill(label(x),"correct"))):
      line(t("Mỗi món −1 nhận một nhóm riêng","Each −1 gets a separate group")));
  }

  function diameter(m,row,t,quiz) {
    const v=row.v, pass=v.passes.at(-1);
    const path=row.final?v.finalPath:pass?.bestPath || [];
    const graph=board(range(v.n),v.edges,{...m.layout,directed:false,path,
      tone:x=>path.includes(x)?"best":pass?.visited.includes(x)?"visited":""});
    return graph+(quiz?line(t("Đường dài nhất có bao nhiêu cạnh?","How many edges in the longest path?")):
      line(`BFS ${v.passes.length || 1}`,chain(path,"best"),pill(`${pass?.farDist ?? 0} ${t("cạnh","edges")}`,"best")));
  }

  function courses(m,row,t,quiz) {
    const v=row.v, q=quiz?m.last.queries[0]:v.queries[v.queryIndex];
    let path=v.path;
    if (q?.result && !quiz) {
      const pending=[[q.from]],seen=new Set([q.from]);
      search: for (const route of pending) for (const [a,b] of m.edges) {
        if (a!==route.at(-1)) continue;
        if (b===q.to) {path=[...route,b];break search;}
        if (!seen.has(b)) {pending.push([...route,b]);seen.add(b);}
      }
    }
    const edges=quiz || q ? m.edges : v.edges.filter(e=>e.kind==="direct").map(e=>[e.from,e.to]);
    const graph=board(range(v.n),edges,{path,tone:x=>x===v.via?"current":path.includes(x)?"correct":
      x===q?.from || x===q?.to || x===v.from || x===v.to?"visited":""});
    if (row.final) return graph+line(...v.queries.map(x=>pill(`${x.from} → ${x.to} ${x.result?"✓":"×"}`,x.result?"correct":"invalid")));
    if (quiz) return graph+line(q?t(`Có cần học ${q.from} trước ${q.to}?`,`Must ${q.from} come before ${q.to}?`):t("Tìm đường gián tiếp","Find indirect paths"));
    return graph+line(chain(path.length?path:[v.from,v.to]),q?pill(q.result?"✓":"×",q.result?"correct":"invalid"):
      v.event==="infer"?pill(`${v.from} → ${v.to}`,"best"):"");
  }

  function paint(m,row,t,quiz) {
    const {v}=row;
    const colors=[...new Set(v.grid.flat())];
    const palette=["#2265bb","#ba4b16","#15816e","#8f45c4","#b32755","#5464cc","#95710e","#246981","#874b3d","#374758"];
    const contains=(box,r,c)=>box && r>=box.top && r<=box.bottom && c>=box.left && c<=box.right;
    function grid(target) {
      return `<div class="gs-paint" style="--w:${v.w};--h:${v.h}">${v.grid.map((list,r)=>list.map((x,c)=>{
        const value=target?x:v.order.filter(k=>contains(v.boxes[k],r,c)).at(-1);
        const active=target && contains(v.boxes[v.activeColor],r,c);
        return `<span style="--paint:${value?palette[colors.indexOf(value)]:"var(--gs-panel)"}" class="${active?"gs-outline":""} ${!value?"gs-blank":""}">${value??""}</span>`;
      }).join("")).join("")}</div>`;
    }
    const lastEdge=v.edges.at(-1);
    return `<div class="gs-pair"><div>${t("Cần in","Target")}${grid(true)}</div><div>${t("Đã in","Printed")}${grid(false)}</div></div>`+
      (quiz?line(t("Mỗi màu chỉ in một lần. Có in được không?","One rectangle per color. Possible?")):
        line(v.order.length?chain(v.order,"visited"):v.phase==="edge" && lastEdge?chain([lastEdge.from,lastEdge.to],"current"):
          v.activeColor?pill("▣ "+v.activeColor,"current"):"",
          row.final?pill(v.answer?"True":t("Chu trình → False","Cycle → False"),v.answer?"best":"invalid"):""));
  }

  const render={207:schedule,133:clone,913:game,1059:paths,1136:terms,1203:groups,1245:diameter,1462:courses,1591:paint};
  const goals={
    207:["A → B nghĩa là học A trước B. Bắt đầu từ môn không có mũi tên đi vào.","A → B means take A before B. Start with courses with no incoming arrows."],
    133:["Lưu bản sao trước khi đi sang đỉnh kề.","Save the copy before visiting neighbors."],
    913:["🐭 vào hang 0 là thắng. 🐱 phải bắt chuột và không được vào hang.","🐭 wins at hole 0. 🐱 must catch the mouse and cannot enter 0."],
    1059:["Đi theo tất cả mũi tên từ S. Chỉ được dừng ở 🏁.","Follow every arrow from S. Only 🏁 is a valid stop."],
    1136:["Các môn đủ điều kiện đầu kỳ có thể học cùng nhau.","Take all courses ready at the start of a term together."],
    1203:["Tôn trọng mũi tên và giữ các món cùng nhóm cạnh nhau.","Follow the arrows and keep items of each group together."],
    1245:["BFS tìm đầu xa nhất. BFS lần hai đo đường kính.","Find a far endpoint with BFS. Run BFS again to measure the diameter."],
    1462:["Một đường qua nhiều môn vẫn là quan hệ học trước.","A path through other courses still counts as a prerequisite."],
    1591:["In từng hình chữ nhật. Màu in sau phủ màu in trước.","Print rectangles one by one. Later colors cover earlier ones."],
  };
  function choices(m,t,guess) {
    let answer=m.last.answer, labels=[t("Không","No"),t("Có","Yes")];
    if (m.id===913) labels=[t("Hòa","Draw"),"🐭","🐱"];
    else if (m.id===133) {labels=[0,1,2];answer=1;}
    else if (m.id===1462) {
      if (!m.last.queries.length) return "";
      answer=m.last.queries[0].result;
    } else if (m.id===1203) answer=!m.last.failed;
    else if (m.id===1245 || m.id===1136) {
      labels=m.id===1245?[Math.max(0,answer-1),answer,answer+1]:[-1,1,2,Math.max(3,answer)];
      labels=[...new Set(labels)];
      answer=labels.indexOf(answer);
    }
    return line(...labels.map((label,i)=>`<button type="button" data-picture-move="${i}" ${tag(i===guess?guess===Number(answer)?"correct":"invalid":"")}>${label}</button>`),
      guess==null?"":guess===Number(answer)?"✓":t("Thử lại","Try again"));
  }
  function scene(m,row,t,quiz,guess) {
    const menu=`<select data-gs-case="${m.id}" aria-label="${t("Đổi ví dụ","Change example")}">
      <option disabled hidden ${m.preset<0?"selected":""}>${t("Tùy chỉnh","Custom")}</option>
      ${examples[m.id].map(([input],i)=>`<option value="${i}" data-preview="${input}" ${i===m.preset?"selected":""}>${t("Ví dụ","Example")} ${i+1}</option>`).join("")}</select>`;
    return `<section class="gs-view gs-${m.id}" data-source-line="${row.line}">${menu}${render[m.id](m,row,t,quiz)}${quiz?choices(m,t,guess):""}</section>`;
  }
  function lesson(trace) {
    const m=model(trace);
    let guess=null;
    return {frames:m.frames,snapToMilestones:true,goal:t=>t(...goals[m.id]),
      board(frame,unused,language){return scene(m,m.rows[frame.index],tr(language),frame.kind==="predict",guess);},
      move(value){guess=Number(value);},reset(){guess=null;}};
  }
  function debug() {
    const m=model(steps);
    document.getElementById("treeView").innerHTML=scene(m,m.rows[stepIndex],tr(lang),false);
  }
  document.getElementById("vizPanel").addEventListener("change",e=>{
    if (!e.target.matches("[data-gs-case]")) return;
    const [input,params={}]=examples[e.target.dataset.gsCase][Number(e.target.value)];
    stopPlay();
    document.getElementById("arrInput").value=input;
    for (const [k,value] of Object.entries(params)) document.getElementById("param-"+k).value=value;
    runViz();
  });
  return {lesson,debug,supports:step=>Boolean(identify(step))};
})();
