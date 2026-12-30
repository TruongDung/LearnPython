"use strict";

window.calendar732 = (() => {
  const presets = [
    ["10,20;50,60;10,40;5,15;5,10;25,55","Ví dụ 1","Example 1"],
    ["0,10;10,20;20,30","Chạm đầu mút","Touching"],
    ["10,20;10,20;10,20","Trùng hoàn toàn","Identical"],
    ["0,40;5,35;10,30;15,25","Lồng nhau","Nested"],
    ["0,10;10,20;5,15;12,20","Bắc cầu","Bridging"],
    ["0,1000000000;999999999,1000000000","Sát biên","Boundary"],
  ];
  const text = language => (vi,en)=>language==="vi"?vi:en;
  const view = step=>step.calendarThreeView;
  const interval = (a,b)=>`[${a}, ${b})`;
  const badge = (state,label)=>`<b class="mc-badge" data-study-state="${state}">${label}</b>`;
  const cache = new WeakMap();

  function model(trace) {
    if (cache.has(trace)) return cache.get(trace);
    const {bookings}=view(trace[0]);
    const points=[...new Set(bookings.flat())].sort((a,b)=>a-b);
    const bars=bookings.map(([a,b])=>({a,b,left:points.indexOf(a),right:points.indexOf(b)}));
    const frames=[{kind:"predict",index:0}], covers=[], pulls=[];
    const counts=points.slice(1).map(()=>0);
    trace.forEach((step,index)=>{
      const v=view(step),bar=bars[v.current];
      if (v.phase==="book") bar.first=index;
      if (v.phase==="cover") covers.push(index);
      if (v.phase==="pull") pulls.push(index);
      if (v.phase!=="result") return;
      // All frames use the same columns. No allocation depends on the size of a timestamp.
      for(let i=bar.left;i<bar.right;i++) counts[i]++;
      bar.counts=counts.slice();
      bar.output=v.output;
      bar.last=index;
      frames.push({kind:step.final?"result":"book",index});
    });
    if (!bars.length) frames.push({kind:"result",index:trace.length-1});
    const peak=bars.at(-1)?.output??0;
    const choices=[...new Set([peak,peak-1,peak+1,bars.length,1,2].filter(n=>n>=0))].slice(0,3).sort((a,b)=>a-b);
    const preset=presets.findIndex(([input])=>input===bookings.map(b=>b.join(",")).join(";"));
    const digits=Math.max(1,...points.map(x=>String(x).length));
    const widths=points.slice(1).map((p,i)=>p-points[i]);
    const compressed=widths.some(w=>w*points.length*3 < points.at(-1)-points[0]);
    const data={frames,points,bars,covers,pulls,peak,choices,preset,digits,widths,compressed};
    cache.set(trace,data);
    return data;
  }

  function examples(m,t) {
    return `<span class="mc-example"><select data-mc-case aria-label="${t("Đổi ví dụ","Change example")}">
      ${m.preset<0?`<option selected disabled hidden>${t("Tùy chỉnh","Custom")}</option>`:""}
      ${presets.map(([input,vi,en],i)=>`<option value="${i}" data-preview="${input.replaceAll(";", " · ")}" ${i===m.preset?"selected":""}>${t(vi,en)}</option>`).join("")}
    </select></span>`;
  }

  function plot(m,v,t,debug,quiz,pick) {
    if (!m.bars.length) return `<div class="mc-empty">${t("Chưa có lịch","No bookings")}</div>`;
    const reveal=quiz && pick===m.peak;
    const done=quiz ? (reveal?m.bars.length-1:-1) : v.current-(v.phase==="result"?0:1);
    const summary=m.bars[done];
    const ticks=m.points.map((p,i)=>{
      const end=i===m.points.length-1;
      return `<span style="grid-column:${end?i:i+1}" ${end?"data-end":""}>${p}</span>`;
    }).join("");
    const tag=debug?"button":"div";
    const bars=m.bars.map(({a,b,left,right,first},i)=>{
      const current=!quiz && i===v.current;
      const state=current?"current":i<=done || quiz?"visited":"";
      const attrs=debug?`type="button" data-mc-jump="${first}" aria-label="book(${a}, ${b})"`:"";
      return `<div class="mc-line" ${current?"data-now":""}>
        <span class="mc-id">${i+1}</span>
        <${tag} class="mc-bar" style="grid-column:${left+1}/${right+1}" ${attrs}
          ${state?`data-study-state="${state}"`:""}><i></i><i></i></${tag}>
      </div>`;
    }).join("");
    const guidelines=m.widths.map((_,i)=>{
      const peak=summary && summary.counts[i]===summary.output;
      return `<span ${peak?"data-peak":""}></span>`;
    }).join("");
    const histogram=m.widths.map((_,i)=>{
      const n=summary?.counts[i]??0;
      const state=n===summary?.output?"best":"visited";
      return `<div class="mc-total">${n?`<b data-study-state="${state}" style="--height:${n/summary.output}">${n}</b>`:""}</div>`;
    }).join("");
    const tracks=m.widths.map(w=>`minmax(var(--slot),${w}fr)`).join(" ");
    return `<div class="mc-scroll"><div class="mc-canvas" style="--tracks:${tracks};--n:${m.widths.length};--digits:${m.digits}">
      <div class="mc-ticks">${ticks}</div>
      <div class="mc-plot"><div class="mc-grid">${guidelines}</div>
        <div class="mc-lanes">${bars}</div>
        ${!debug && summary?`<div class="mc-hist">${histogram}</div>`:""}
      </div>
    </div></div>`;
  }

  function outputs(m,v,t,debug) {
    const tag=debug?"button":"span";
    const values=m.bars.map((bar,i)=>{
      const seen=i<v.current || (i===v.current && v.phase==="result");
      const state=seen?(i===v.current||v.current===m.bars.length-1 && v.phase==="result"?"best":"visited"):"";
      const jump=debug?`type="button" data-mc-jump="${bar.last}" aria-label="${t("Kết quả","Result")} ${i+1}"`:"";
      return `<${tag} ${jump} ${state?`data-study-state="${state}"`:""} ${v.current===i?"data-result":""}>${seen?bar.output:"·"}</${tag}>`;
    }).join("");
    return `<div class="mc-values"><small>${t("Kết quả","Results")}</small><div>${values||"[]"}</div></div>`;
  }

  function detail(m,v,index,t) {
    const mid=Math.floor((v.lo+v.hi)/2);
    const leaf=v.hi-v.lo===1;
    const part=(a,b,n)=>`<span><small>${interval(a,b)}</small><b>${n}</b></span>`;
    const links=`<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true">
      <path d="M100 0 V8 H50 V20 M100 8 H150 V20" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;
    const tree=`<div class="mc-tree">
      <div class="mc-parent">${part(v.lo,v.hi,v.value)}</div>
      ${leaf?"":links+`<div class="mc-children">${part(v.lo,mid,v.a)}${part(mid,v.hi,v.b)}</div>`}
    </div>`;
    let label=`lazy = ${v.base}`;
    if (v.phase==="pull") label=`${v.base} + max(${v.a}, ${v.b}) = ${v.value}`;
    if (v.phase==="cover" || v.phase==="full") label=t("Phủ trọn · +1","Full cover · +1");
    if (v.phase==="partial") label=t("Chia đôi","Split");
    if (v.phase==="result") label=`return ${v.output}`;
    const next=(indices,title)=>{
      const target=indices.find(i=>i>index && i<=(m.bars[v.current]?.last??m.bars[0]?.last));
      return `<button type="button" data-mc-jump="${target??-1}" ${target==null?"disabled":""}>${title} ↗</button>`;
    };
    return `<div class="mc-info">${badge("current",label)}${badge("best",`tree[1] = ${v.root}`)}</div>
      ${tree}<div class="mc-jumps">${next(m.covers,t("Phủ trọn","Cover"))}${next(m.pulls,t("Gộp","Merge"))}</div>`;
  }

  function scene(m,step,index,t,debug,predict=false,pick=null) {
    const v=view(step), bar=m.bars[v.current], quiz=predict && m.bars.length>0;
    const title=quiz?t("Nhiều nhất bao nhiêu lịch cùng lúc?","How many events overlap at most?"):
      bar?`#${v.current+1} · ${interval(bar.a,bar.b)}`:t("Lịch trống","Empty calendar");
    let footer="";
    if (quiz) {
      footer=m.choices.map(n=>`<button type="button" data-picture-move="${n}" aria-pressed="${n===pick}"
        data-study-state="${n===pick?(n===m.peak?"correct":"invalid"):""}">${n}</button>`).join("");
      if (pick!=null) footer+=pick===m.peak?badge("correct",t("✓ Chính xác","✓ Correct")):t("Đếm theo cột dọc.","Count down a column.");
    } else if (bar && !debug) {
      const first=bar.counts.indexOf(bar.output);
      let end=first+1;
      while (bar.counts[end]===bar.output) end++;
      footer=badge("best",interval(m.points[first],m.points[end]))+`${bar.output} ${t("lịch cùng lúc",bar.output===1?"event":"simultaneous events")}`;
    }
    return `<section class="mc732" data-source-line="${step.codeLines[0]}" ${debug?"data-debug":""}>
      <header><strong>${title}</strong>${examples(m,t)}</header>
      ${plot(m,v,t,debug,quiz,pick)}
      ${m.compressed?`<small class="mc-scale">${t("Các khoảng ngắn được phóng rộng.","Short spans are enlarged.")}</small>`:""}
      ${footer?`<div class="mc-status" role="status">${footer}</div>`:""}
      ${quiz?"":outputs(m,v,t,debug)}
      ${debug?detail(m,v,index,t):""}
    </section>`;
  }

  function center(root) {
    const lane=root.querySelector(".mc-line[data-now]");
    if (lane) {
      const bar=lane.querySelector(".mc-bar"), list=lane.parentElement, scroll=root.querySelector(".mc-scroll");
      list.scrollTop=lane.offsetTop+(lane.offsetHeight-list.clientHeight)/2;
      scroll.scrollLeft+=bar.getBoundingClientRect().left-scroll.getBoundingClientRect().left+(bar.offsetWidth-scroll.clientWidth)/2;
    }
    const result=root.querySelector("[data-result]");
    if (result) result.parentElement.scrollLeft=result.offsetLeft+(result.offsetWidth-result.parentElement.clientWidth)/2;
  }

  function lesson(trace) {
    const m=model(trace);
    let pick=null;
    return {
      frames:m.frames,snapToMilestones:true,
      goal:t=>t("Đếm các thanh chồng nhau theo chiều dọc. <b>●</b> tính điểm đầu, <b>○</b> bỏ điểm cuối.",
        "Count bars vertically. <b>●</b> includes the start, <b>○</b> excludes the end."),
      board(frame,guess,language) {
        return scene(m,trace[frame.index],frame.index,text(language),false,frame.kind==="predict",pick);
      },
      move(value){pick=Number(value);},
      reset(){pick=null;},
      center(root){
        center(root);
        if (pick!==null) root.querySelector(`[data-picture-move="${pick}"]`)?.focus({preventScroll:true});
      },
    };
  }

  function debug(step) {
    const host=document.getElementById("treeView");
    host.innerHTML=scene(model(steps),step,stepIndex,text(lang),true);
    center(host);
  }
  const panel=document.getElementById("vizPanel");
  panel.addEventListener("click",event=>{
    const button=event.target.closest("[data-mc-jump]");
    if (!button || button.disabled) return;
    stopPlay();
    stepIndex=Number(button.dataset.mcJump);
    renderStep();
  });
  panel.addEventListener("change",event=>{
    if (!event.target.matches("[data-mc-case]")) return;
    stopPlay();
    document.getElementById("arrInput").value=presets[Number(event.target.value)][0];
    runViz();
  });
  return {lesson,debug};
})();
