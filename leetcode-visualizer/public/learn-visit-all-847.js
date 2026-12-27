"use strict";

// Both modes use the same coordinates. A star has a dedicated central hub.
function visitAllBoard(view,{path=[],play=false,current,neighbor,via,seen,rejected,final=false},t) {
  const {adjacency,n,edges}=view;
  const hub=n>3 && edges.length===n-1 ? adjacency.findIndex(row=>row.length===n-1) : -1;
  const ring=Array.from({length:n},(_,i)=>i).filter(i=>i!==hub);
  const positions=adjacency.map((_,i)=>{
    if (i===hub || n===1) return [50,50];
    const angle=2*Math.PI*ring.indexOf(i)/ring.length-(n===2?0:Math.PI/2);
    return [50+39*Math.cos(angle),50+37*Math.sin(angle)];
  });
  const segment=view.segment || [];
  const arrows=path.length>1 ? [path.at(-2),path.at(-1)] : [current,neighbor];
  const lines=edges.map(({u,v})=>{
    const [x,y]=positions[u],[a,b]=positions[v];
    const match=(p,q)=>(u===p && v===q)||(u===q && v===p);
    const hop=segment.findIndex((node,i)=>i>0 && match(segment[i-1],node));
    const active=hop>0 || (via!=null ? match(current,via)||match(via,neighbor) : match(...arrows));
    const used=path.some((p,i)=>i>0 && match(path[i-1],p));
    let arrow="";
    if (active && via==null) {
      const sign=(hop>0?segment[hop-1]:arrows[0])===u?1:-1;
      const angle=Math.atan2((b-y)*sign,(a-x)*1.47*sign);
      arrow=`<span class="va-arrow" style="left:${(x+a)/2}%;top:${(y+b)/2}%;transform:translate(-50%,-50%) rotate(${angle}rad)"></span>`;
    }
    return {line:`<line x1="${x}%" y1="${y}%" x2="${a}%" y2="${b}%" class="${active?"va-last":used?"va-used":""}"/>`,arrow,active};
  });
  const nodes=positions.map(([x,y],i)=>{
    const key=i===rejected?"invalid":i===current?(final?"best":"current")
      :i===via?"best":i===neighbor?"correct":seen.has(i)?"visited":"";
    const el=play?"button":"div";
    const label=t("Nút","Node")+" "+i+(seen.has(i)?t(" · đã thăm"," · visited"):"");
    return `<${el} class="va-node" data-node="${i}" style="left:${x}%;top:${y}%" aria-label="${label}"
      ${play?`type="button" data-picture-move="${i}"`:'role="img"'} ${key?`data-study-state="${key}"`:""}>
      ${i}${seen.has(i)?'<span aria-hidden="true">✓</span>':""}</${el}>`;
  }).join("");
  return `<div class="va-board" style="--size:${Math.min(13.5,169/ring.length)}%">
    <svg aria-hidden="true">${lines.sort((a,b)=>a.active-b.active).map(x=>x.line).join("")}</svg>
    ${lines.map(x=>x.arrow).join("")}${nodes}</div>`;
}

function visitAllMask(n,mask,changed,final=false,label="mask") {
  return `<div class="va-mask"><code>${label}</code>${Array.from({length:n},(_,j)=>{
    const i=n-1-j,on=(mask>>i)&1;
    const key=on?(final?"best":i===changed?"correct":"visited"):"";
    return `<span${key?` data-study-state="${key}"`:""}><small>${i}</small><b>${on}</b></span>`;
  }).join("")}</div>`;
}
function visitAllPath(path,final) {
  return `<div class="va-path">${path.map((p,i)=>`${i?" → ":""}<span data-study-state="${i===path.length-1?final?"best":"current":"visited"}">${p}</span>`).join("")}</div>`;
}

function visitAllLesson(trace) {
  const end=trace.length-1;
  const view=trace[end].visitAll847View;
  const {adjacency,n,answer,route}=view;
  if (!route) return null;
  const walk=route.map(s=>s.node);
  const frames=[{kind:"predict",index:0}];
  route.forEach(({index},distance)=>{
    frames.push({kind:distance===answer?"result":"walk",distance,index});
  });
  if (!route.length) frames.push({kind:"result",index:end,distance:0});

  const trial=[];
  let rejected=null;
  function reset(){trial.length=0;rejected=null;}
  function move(value) {
    rejected=null;
    if (value==="reset") return reset();
    if (value==="undo") return trial.pop();
    const node=Number(value);
    if (!Number.isInteger(node) || node<0 || node>=n) return;
    if (trial.length && !adjacency[trial.at(-1)].includes(node)) rejected=node;
    else trial.push(node);
  }
  const goal=t=>t("Đi qua tất cả các nút cần ít nhất mấy bước? Có thể bắt đầu ở bất kỳ nút nào và đi lại qua nút cũ.",
    "How few moves can visit every node? Start anywhere and revisit nodes if needed.");
  function board(frame,guess,lang) {
    const t=(vi,en)=>lang==="vi"?vi:en;
    const play=frame.kind==="predict",final=frame.kind==="result";
    const path=play?trial:walk.slice(0,frame.distance+1);
    const seen=new Set(path),current=path.at(-1);
    const distance=Math.max(0,path.length-1);
    const again=path.indexOf(current)<path.length-1;
    const caption=final ? answer<0?t("Không có đường đi qua mọi nút · −1","No walk covers all nodes · −1")
      : t(`Đường ngắn nhất · ${answer} bước`,`Shortest walk · ${answer} moves`)
      : play && rejected!=null ? t(`Không có cạnh ${current} → ${rejected}`,`No edge ${current} → ${rejected}`)
      : play && seen.size===n ? t(`Đã thăm đủ ${n} nút sau ${distance} bước!`,`Visited all ${n} nodes in ${distance} moves!`)
      : play ? path.length?t("Chọn một nút kề để đi tiếp.","Choose a neighbor to continue."):t("Chạm một nút để bắt đầu.","Tap a node to start.")
      : again ? t(`Quay lại nút ${current} · thêm 1 bước, không thêm nút`,`Revisit ${current} · one more move, no new node`)
      : distance===0?t(`Bắt đầu ở nút ${current} · chưa đi bước nào`,`Start at node ${current} · zero moves`)
      : t(`Đến nút ${current} · bật bit ${current}`,`Visit node ${current} · set bit ${current}`);
    return `<section class="va847">
      <div class="va-stats"><b>${t("Đã thăm","Visited")} ${seen.size} / ${n}</b><b>${t("Số bước","Moves")} · ${distance}</b></div>
      ${visitAllBoard(view,{path,play,current,seen,rejected:play?rejected:null,final},t)}
      <div class="va-feedback" aria-live="polite">${caption}</div>
      ${visitAllPath(path,final)}
      <div class="va-actions">${play?`<button data-picture-move="undo" ${trial.length?"":"disabled"}>↶ ${t("Lùi một nút","Undo")}</button>
        <button data-picture-move="reset">↺ ${t("Thử lại","Retry")}</button>`:
        visitAllMask(n,path.reduce((mask,u)=>mask|(1<<u),0),again?null:current,final)}</div>
    </section>`;
  }
  function center(root) {
    const row=root.querySelector(".va-path");
    if (row) row.scrollLeft=row.scrollWidth;
  }
  return {frames,board,goal,move,reset,center,snapToMilestones:true};
}

function visitAllDebug(view,lang) {
  const t=(vi,en)=>lang==="vi"?vi:en;
  const {n,node:u,neighbor:v,via:k,phase,line:l,mask,next,dist,answer}=view;
  const final=answer!=null,bfs=phase==="bfs",floyd=phase==="floyd";
  const bits=m=>m.toString(2).padStart(n,"0");
  const path=view.route?.map(s=>s.node) || [];
  const shown=final && answer>=0?(1<<n)-1:next??mask??0;
  const seen=new Set(Array.from({length:n},(_,i)=>i).filter(i=>shown & (1<<i)));
  const repeated=bfs?view.repeated:l===28 || (l===27 && (mask & (1<<v)));
  const diagram=visitAllBoard(view,{path,seen,final,current:path.at(-1)??u,neighbor:final?null:v,via:k,rejected:repeated?v:null},t);
  let focus="",body="";
  if(final) {
    focus=answer===-1?t("Không có đường đi · −1","No covering walk · −1"):t(`Ngắn nhất · ${answer} bước`,`Shortest · ${answer} moves`);
    body=visitAllPath(path,true);
  } else if (bfs) {
    if (l===8) focus=`full = ${bits((1<<n)-1)}`;
    if (l===11 || l===17) focus=(l===11?u:v)==null ? t("Hết vòng lặp","Loop finished") : l===11?`u = ${u}`:`${u} → ${v}`;
    if (l===12) focus=`1 << ${u} = ${bits(mask)}`;
    if (l===13 || l===24) focus=`+ (${v??u}, ${bits(next??mask)}, ${l===13?0:dist+1}) → queue`;
    if (l===14 || l===23) focus=`+ (${v??u}, ${bits(next??mask)}) → seen`;
    if (l===15) focus=`queue · ${view.queueSize}`;
    if (l===16) focus=`(${u}, ${bits(mask)}, ${dist}) ← queue`;
    if (l===18) focus=`${bits(mask)} | ${bits(1<<v)} = ${bits(next)}`;
    if (l===19) focus=`${bits(next)} ${next===(1<<n)-1?"=":"≠"} ${bits((1<<n)-1)}`;
    if (l===21 || l===22) focus=`(${v}, ${bits(next)}) ${repeated?"∈":"∉"} seen · ${repeated?t("Bỏ qua","Skip"):t("Mới","New")}`;
    if (l>=9) body=`<div class="va-queue"><small>queue · ${view.queueSize}</small>${view.queue.map(s=>
      `<code>${s.node} · ${bits(s.mask)} · ${s.dist}</code>`).join("") || "∅"}${view.queueSize>4?"…":""}</div>`;
  } else if (floyd && view.matrix) {
    focus=k!=null ? [u,k,v].map(i=>i??"·").join(" → ") : u!=null?`u = ${u}`:"d";
    if (l>=15) focus=`${view.matrix[u][k]} + ${view.matrix[k][v]} = ${view.cost}`;
    if (l===16) focus+=` ${view.cost!=="∞" && (view.matrix[u][v]==="∞" || view.cost<view.matrix[u][v])?"&lt;":"≥"} ${view.matrix[u][v]}`;
    body=`<div class="va-table"><table><thead><tr><th>d</th>${view.matrix.map((_,i)=>`<th>${i}</th>`).join("")}</tr></thead>
      <tbody>${view.matrix.map((row,i)=>`<tr><th>${i}</th>${row.map((d,j)=>{
        const key=i===u && j===(v??u)?(l===17 || l===11 || l===9?"correct":"current")
          : i===u && j===k || i===k && j===v?"visited":"";
        return `<td${key?` data-study-state="${key}"`:""}>${d}</td>`;
      }).join("")}</tr>`).join("")}</tbody></table></div>`;
  } else if (phase==="dp") {
    focus=mask==null?`full = ${bits((1<<n)-1)}`:`mask = ${bits(mask)}`;
    if(u!=null && mask!=null) focus=`dp[${bits(mask)}][${u}] = ${dist}`;
    if(l===26 && v!=null) focus=`u = ${u} · v = ${v}`;
    if(l===27 || l===28) focus=`${v} ${repeated?"∈":"∉"} ${bits(mask)}`;
    if(l===29) focus=`${bits(mask)} | ${bits(1<<v)} = ${bits(next)}`;
    if(l===30 || l===31) focus=`${dist} + ${view.jump} = ${view.cost}`;
    if(l===31) focus+=` ${view.cost!=="∞" && (view.row[v]==="∞" || view.cost<view.row[v])?"&lt;":"≥"} ${view.row[v]}`;
    if(l===32) focus=`dp[${bits(next)}][${v}] ← ${view.cost}`;
    if(view.segment?.length>2) focus=`${view.segment.join(" → ")} · ${focus}`;
    if(l===33) focus=`min(dp[full]) = ${dist}`;
    if(view.row) body=`<div class="va-mask"><code>dp[${bits(shown)}]</code>${view.row.map((x,i)=>
      `<span${i===(next==null?u:v)?` data-study-state="${l===21||l===32?"correct":"current"}"`:""}><small>${i}</small><b>${x}</b></span>`).join("")}</div>`;
  }
  const stats=bfs?(l<10?"BFS":`seen · ${view.size}`):floyd?"Floyd–Warshall":"DP";
  const label=phase==="dp" && !final ? t("Nút trong tập","In subset") : t("Đã thăm","Visited");
  const count=floyd && !final ? k!=null?`k = ${k}`:`n = ${n}`
    : `${label} ${seen.size} / ${n}`;
  return `<section class="va847 va-debug">
    <div class="va-stats"><b>${stats}</b><b>${count}</b></div>
    ${diagram}
    <div class="va-feedback">${focus || `n = ${n}`}</div>
    ${floyd && !final?"":visitAllMask(n,shown,next!=null && next!==mask?v:null,final,next!=null?"nxt":"mask")}
    ${body}</section>`;
}
