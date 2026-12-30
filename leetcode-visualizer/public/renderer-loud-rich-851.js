"use strict";

window.loudRich851 = (() => {
  const presets=[
    ["1-0,2-1,3-1,3-7,4-3,5-3,6-3","3,2,5,4,6,1,7,0","Ví dụ 1","Example 1"],
    ["1-0,2-1","2,1,0","Bắc cầu","Chain"],
    ["0-2,1-2,2-3","2,0,3,1","Hai nhánh","Two branches"],
    ["1-0,2-0,3-1,3-2","3,2,1,0","Hình thoi","Diamond"],
    ["[]","2,0,1","Độc lập","Isolated"],
  ];
  const methods=["DFS + memo","BFS · Kahn","DFS · stack","Set","Topo DP"];
  const text=language=>(vi,en)=>language==="vi"?vi:en;
  const view=step=>step.journeyView;
  const badge=(state,label)=>`<b class="lr-chip" data-study-state="${state}">${label}</b>`;
  const cache=new WeakMap();

  function model(trace) {
    if (cache.has(trace)) return cache.get(trace);
    const {model:m,method}=view(trace[0]),answer=view(trace.at(-1)).answer;
    const edges=m.edges.map(e=>`${e.u}-${e.v}`).join(",") || "[]";
    const preset=m.cropped?-1:presets.findIndex(([es,qs])=>es===edges && qs===m.quiet.join(","));
    const levels=[];
    for (const id of m.ids) (levels[m.levels[id]]??=[]).push(id);
    const positions=new Map(),height=Math.max(160,Math.max(...levels.map(col=>col.length))*73);
    const width=Math.max(328,(levels.length-1)*116+88);
    levels.forEach((column,k)=>column.forEach((id,j)=>positions.set(id,{
      x:levels.length===1?width/2:44+k*(width-88)/(levels.length-1),
      y:height*(j+0.5)/column.length,
    })));
    // Choose a visible person with a multi-hop example when possible.
    const target=m.ids.reduce((a,b)=>m.levels[a]>m.levels[b]?a:b);
    const eligible=new Set([target]);
    for(const id of m.ids.slice().reverse()) {
      if (eligible.has(id)) for(const e of m.edges) if(e.v===id) eligible.add(e.u);
    }
    const frames=[{index:0,kind:"predict"}], jumps=new Map();
    const rows=trace.map((step,index)=>{
      const v=view(step), q=v.proposal?.line===v.source.line?v.proposal:null;
      const change=v.change;
      const id=q?.to??change?.node??(v.scope==="dfs"?v.locals.node:v.active);
      const kind=step.final?"result":q?"compare":change?"write":"visit";
      if (q || change || step.final) frames.push({kind,index});
      if (id!=null && (!jumps.has(id) || change)) jumps.set(id,index);
      if (q && !jumps.has(q.from)) jumps.set(q.from,index);
      return {v,id,q,kind,change};
    });
    const data={m,answer,method,positions,width,height,target,eligible,frames,rows,jumps,preset};
    cache.set(trace,data);
    return data;
  }

  function options(data,t) {
    const menu=(name,label,options)=>`<span class="lr-menu"><select aria-label="${label}" data-lr-${name}>${options}</select></span>`;
    const examples=presets.map(([,quiet,vi,en],k)=>`<option value="${k}" data-preview="[${quiet}]" ${k===data.preset?"selected":""}>${t(vi,en)}</option>`);
    if (data.preset<0) examples.unshift(`<option selected disabled hidden>${t("Tùy chỉnh","Custom")}</option>`);
    return menu("case",t("Đổi ví dụ","Change example"),examples.join(""))+
      menu("method",t("Cách giải","Approach"),methods.map((name,i)=>`<option value="${i+1}" ${i+1===data.method?"selected":""}>${name}</option>`).join(""));
  }

  function graph(data,row,trial,debug) {
    const {m,positions,width,height,target,eligible}=data,{q,id,v,change}=row;
    const selected=trial?target:id;
    const edge=(e)=>{
      const a=positions.get(e.u),b=positions.get(e.v);
      const active=q && q.from===e.u && q.to===e.v;
      const color=active?"current":trial && eligible.has(e.u) && eligible.has(e.v)?"visited":"plain";
      const x=a.x+35,end=b.x-39,mid=(x+end)/2;
      return `<path class="lr-edge" data-tone="${color}" marker-end="url(#lr-${color})"
        d="M${x} ${a.y} C${mid} ${a.y},${mid} ${b.y},${end} ${b.y}"/>`;
    };
    const arrows=["current","visited","plain"].map(tone=>`<marker id="lr-${tone}" data-tone="${tone}" markerWidth="7" markerHeight="7"
      refX="6" refY="3.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L7 3.5L0 7Z"/></marker>`).join("");
    const nodes=m.ids.map(n=>{
      const {x,y}=positions.get(n);
      let state="";
      if (trial) {
        if (n===trial.pick) state=n===data.answer[target]?"correct":"invalid";
        else if (n===target) state="current";
        else if (eligible.has(n)) state="visited";
      } else if (v.answer) state=data.answer[target]===n?"best":"visited";
      else if (change?.person===n) state="correct";
      else if (n===q?.person) state=q.accepted?"correct":"invalid";
      else if (n===selected) state="current";
      else if (v.done.includes(n) || n===q?.oldPerson) state="visited";
      const jump=data.jumps.get(n);
      const tag=trial || (debug && jump!=null)?"button":"div";
      const attrs=trial?`data-picture-move="${n}" aria-pressed="${trial.pick===n}"`:
        tag==="button"?`data-lr-jump="${jump}"`:"";
      return `<${tag} class="lr-person" ${attrs} style="left:${100*x/width}%;top:${100*y/height}%"
        ${state?`data-study-state="${state}"`:""} ${selected===n?"data-focus":""}>
        <strong>P${n}</strong><small>q = ${m.quietById[n]}</small>
      </${tag}>`;
    }).join("");
    return `<div class="lr-scroll"><div class="lr-graph" style="--w:${width}px;--h:${height}px">
      <svg viewBox="0 0 ${width} ${height}" aria-hidden="true" preserveAspectRatio="none">
        <defs>${arrows}</defs>${m.edges.map(edge).join("")}
      </svg>${nodes}</div></div>`;
  }

  function status(data,row,t,trial) {
    const {v,q,change}=row;
    if (trial) {
      if (trial.pick==null) return t("Chọn một người trên sơ đồ.","Pick a person in the graph.");
      if (!data.eligible.has(trial.pick)) return badge("invalid",t("Không thuộc nhóm đang xét","Outside this group"));
      if (trial.pick!==data.answer[data.target]) return badge("invalid",t("Còn người có q nhỏ hơn","Someone has a smaller q"));
      return badge("correct",`✓ P${trial.pick} · q = ${data.m.quietById[trial.pick]}`);
    }
    if (v.answer) return badge("best",`P${data.target} → P${v.answer[data.target]}`);
    if (q) return badge(q.accepted?"correct":"invalid",`P${q.person} · ${q.quiet}`)+
      (q.quiet<q.oldQuiet?"<":q.quiet===q.oldQuiet?"=":">")+badge("visited",`P${q.oldPerson} · ${q.oldQuiet}`)+
      `<strong>→ P${q.accepted?q.person:q.oldPerson}</strong>`;
    if (change) return badge("correct",`answer[${change.node}] = ${change.person}`);
    if (v.scope==="dfs") return `dfs(${v.locals.node})`;
    return methods[data.method-1];
  }

  function scene(data,row,t,trial=null,debug=false) {
    const {m}=data,{v,q,change}=row;
    const title=trial?t(`Ai ít nói nhất trong nhóm của P${data.target}?`,`Who is quietest in P${data.target}’s group?`):
      v.answer?t("Kết quả","Result"):q?t(`So sánh cho P${q.to}`,`Compare for P${q.to}`):
      change?t(`Lưu cho P${change.node}`,`Save for P${change.node}`):t("Quan hệ giàu hơn","Wealth order");
    const answer=v.answer??v.locals.answer??v.outer.answer??[];
    const cells=Array.from({length:Math.min(m.n,14)},(_,i)=>{
      const val=answer[i];
      const tone=v.answer?"best":i===row.id?"current":val>=0?"visited":"";
      return `<span><small>P${i}</small><b ${tone?`data-study-state="${tone}"`:""}>${val>=0?val:"·"}</b></span>`;
    }).join("");
    return `<section class="lr851" data-source-line="${v.source.line}">
      <header>${options(data,t)}</header><strong>${title}</strong>
      <div class="lr-key">${t("Giàu hơn → Nghèo hơn","Richer → Poorer")} · q = quiet</div>
      ${graph(data,row,trial,debug)}
      ${m.cropped?`<small>${t("Sơ đồ rút gọn","Partial graph")} · ${m.ids.length}/${m.n}</small>`:""}
      <div class="lr-status" role="status">${status(data,row,t,trial)}</div>
      ${trial?"":`<div class="lr-answer">${cells}${m.n>14?"…":""}</div>`}
    </section>`;
  }

  function center(root) {
    const el=root.querySelector(".lr-person[data-focus]"), box=root.querySelector(".lr-scroll");
    if (el && box) {
      box.scrollTop=el.offsetTop-box.clientHeight/2;
      box.scrollLeft=el.offsetLeft-box.clientWidth/2;
    }
  }
  function lesson(trace) {
    const data=model(trace), trial={pick:null};
    return {
      frames:data.frames,snapToMilestones:true,
      goal:t=>t("Xét mình và người giàu hơn. <b>q nhỏ = ít nói.</b>",
        "Include yourself and everyone richer. <b>Lower q means quieter.</b>"),
      board(frame,guess,language) {
        const predict=frame.kind==="predict" && !data.m.cropped;
        return scene(data,data.rows[frame.index],text(language),predict?trial:null);
      },
      move(value){trial.pick=Number(value);},
      reset(){trial.pick=null;},
      center(root){
        center(root);
        if(trial.pick!=null) root.querySelector(`[data-picture-move="${trial.pick}"]`)?.focus({preventScroll:true});
      },
    };
  }
  function debug(step) {
    const host=document.getElementById("treeView"), data=model(steps);
    host.innerHTML=scene(data,data.rows[stepIndex],text(lang),null,true);
    center(host);
  }

  const panel=document.getElementById("vizPanel");
  panel.addEventListener("click",event=>{
    const button=event.target.closest("[data-lr-jump]");
    if (!button) return;
    stopPlay();
    stepIndex=Number(button.dataset.lrJump);
    renderStep();
  });
  panel.addEventListener("change",event=>{
    const el=event.target;
    if (el.matches("[data-lr-method]")) {
      stopPlay();
      const selector=document.getElementById("param-approach");
      selector.value=el.value;
      selector.dispatchEvent(new Event("change",{bubbles:true}));
    }
    if (el.matches("[data-lr-case]")) {
      stopPlay();
      const [edges,quiet]=presets[Number(el.value)];
      document.getElementById("arrInput").value=edges;
      document.getElementById("param-quiet").value=quiet;
      runViz();
    }
  });
  return {lesson,debug};
})();
