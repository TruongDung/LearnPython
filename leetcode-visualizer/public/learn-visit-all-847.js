"use strict";

// Debug samples a different state on each level. For Learn, keep a single
// shortest walk and replay its prefixes, including every repeated vertex.
function visitAllLesson(trace) {
  const {adjacency,n,edges,approach}=trace[0].visitAll847View;
  const end=trace.length-1,answer=trace[end].visitAll847View.answer;
  if (!n || n>15 || !Number.isInteger(answer) || answer<0) return null;

  function shortestWalk() {
    // Encode a state as mask * n + node. Store the first predecessor only.
    const full=(1<<n)-1;
    const parent=new Int32Array((full+1)*n);
    const queue=new Int32Array(parent.length);
    let head=0,tail=0;
    for(let i=0;i<n;i++) {
      const start=(1<<i)*n+i;
      parent[start]=-1;
      queue[tail++]=start;
    }
    while (head<tail) {
      const id=queue[head++],node=id%n,mask=Math.floor(id/n);
      if (mask===full) {
        const walk=[];
        for(let p=id;p!==-1;p=parent[p]) walk.push(p%n);
        return walk.reverse();
      }
      for (const next of adjacency[node]) {
        const child=(mask | (1<<next))*n+next;
        if (parent[child]) continue;
        parent[child]=id;
        queue[tail++]=child;
      }
    }
    return [];
  }
  const walk=shortestWalk();
  if (walk.length!==answer+1) return null;
  const frames=[{kind:"predict",index:0}];
  const visited=new Set();
  walk.forEach((node,distance)=>{
    visited.add(node);
    const final=distance===answer;
    const index=approach===2
      ? trace.findIndex(s=>s.visitAll847View.popcount===visited.size)
      : trace.findIndex(s=>s.visitAll847View.dist===distance);
    frames.push({kind:final?"result":"walk",distance,index:final?end:index<0?end-1:index});
  });

  // Fixed coordinates, shared by the interactive board and the walkthrough.
  const hub=n>3 && edges.length===n-1 ? adjacency.findIndex(row=>row.length===n-1) : -1;
  const ring=Array.from({length:n},(_,i)=>i).filter(i=>i!==hub);
  const positions=adjacency.map((_,i)=>{
    if (i===hub || n===1) return [50,50];
    const angle=2*Math.PI*ring.indexOf(i)/ring.length-(n===2?0:Math.PI/2);
    return [50+39*Math.cos(angle),50+37*Math.sin(angle)];
  });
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

  const goal=t=>t("Mỗi nút có một quả cam. Bắt đầu ở nút bất kỳ, đi ít nhất mấy bước để nhặt hết cam?",
    "Each node holds an orange. Start anywhere. How many edges must you cross to collect them all?");
  function board(frame,guess,lang) {
    const t=(vi,en)=>lang==="vi"?vi:en;
    const play=frame.kind==="predict",final=frame.kind==="result";
    const path=play?trial:walk.slice(0,frame.distance+1);
    const seen=new Set(path),current=path.at(-1),from=path.at(-2);
    const distance=Math.max(0,path.length-1);
    const again=path.indexOf(current)<path.length-1;
    const lines=edges.map(({u,v})=>{
      const [x,y]=positions[u],[a,b]=positions[v];
      const active=(from===u && current===v)||(from===v && current===u);
      const used=path.some((p,i)=>i>0 && ((p===u && path[i-1]===v)||(p===v && path[i-1]===u)));
      return `<line x1="${x}%" y1="${y}%" x2="${a}%" y2="${b}%" class="${active?"va-last":used?"va-used":""}"/>`;
    }).join("");
    const nodes=positions.map(([x,y],i)=>{
      const key=play && rejected===i?"invalid":i===current?(final?"best":"current"):seen.has(i)?"visited":"";
      const el=play?"button":"div";
      const label=t("Nút","Node")+" "+i+(seen.has(i)?t(" · đã nhặt"," · collected"):t(" · còn cam"," · orange"));
      return `<${el} class="va-node" data-node="${i}" style="left:${x}%;top:${y}%" aria-label="${label}"
        ${play?`type="button" data-picture-move="${i}"`:'role="img"'} ${key?`data-study-state="${key}"`:""}>
        ${i}<span aria-hidden="true">${seen.has(i)?"✓":"🍊"}</span></${el}>`;
    }).join("");
    const caption=final ? t(`Đường ngắn nhất · ${answer} bước`,`Shortest walk · ${answer} moves`)
      : play && rejected!=null ? t(`Không có cạnh ${current} → ${rejected}`,`No edge ${current} → ${rejected}`)
      : play && seen.size===n ? t(`Đã nhặt hết trong ${distance} bước!`,`All collected in ${distance} moves!`)
      : play ? path.length?t("Chọn một nút kề để đi tiếp.","Choose a neighbor to continue."):t("Chạm một nút để bắt đầu.","Tap a node to start.")
      : again ? t(`Quay lại nút ${current} · không có cam mới`,`Back to node ${current} · no new fruit`)
      : distance===0?t(`Bắt đầu ở nút ${current} · chưa đi bước nào`,`Start at node ${current} · zero moves`)
      : t(`Đến nút ${current} · nhặt thêm 1 quả`,`Reach node ${current} · pick up 1 orange`);
    return `<section class="va847" style="--size:${Math.min(18,185/Math.max(1,ring.length))}%">
      <div class="va-stats"><b>🍊 ${seen.size} / ${n}</b><b>${t("Số bước","Moves")} · ${distance}</b></div>
      <div class="va-board"><svg aria-hidden="true">${lines}</svg>${nodes}</div>
      <div class="va-feedback" aria-live="polite">${caption}</div>
      <div class="va-path">${path.map((p,i)=>`${i?" → ":""}<span data-study-state="${i===path.length-1?final?"best":"current":"visited"}">${p}</span>`).join("")}</div>
      <div class="va-actions">${play?`<button data-picture-move="undo" ${trial.length?"":"disabled"}>↶ ${t("Lùi một nút","Undo")}</button>
        <button data-picture-move="reset">↺ ${t("Thử lại","Retry")}</button>`:`<code>${t("Đã thăm","Visited")} · ${Array.from({length:n},(_,i)=>+seen.has(n-1-i)).join("")}</code>`}</div>
    </section>`;
  }
  function center(root) {
    const row=root.querySelector(".va-path");
    if (row) row.scrollLeft=row.scrollWidth;
  }
  return {frames,board,goal,move,reset,center,snapToMilestones:true};
}
