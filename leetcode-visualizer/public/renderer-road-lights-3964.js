"use strict";

window.roadLights3964 = (() => {
  const examples=[
    [[0,0,0,1,0,0,0,0],"Hai đoạn tối","Two dark runs"],
    [[0,0,0,0],"4 ô tối","4 dark cells"],
    [[0,0,0,2,0],"Đèn bán kính 2","Radius 2"],
    [[0,2,0,0,1,0,0],"Vùng chồng nhau","Overlap"],
    [[1,0,1],"Đã sáng hết","Fully lit"],
  ];
  const tFor=language=>(vi,en)=>language==="vi"?vi:en;
  const state=tone=>tone?`data-study-state="${tone}"`:"";
  const pill=(label,tone)=>`<b ${state(tone)}>${label}</b>`;
  const signed=x=>x>0?"+"+x:String(x);
  const skyline=Array.from({length:18},(_,i)=>{
    const y=[66,48,76,54,35,63,46][i%7];
    return `<g transform="translate(${i*40-4} ${y})"><rect width="36" height="95" rx="2"/>
      <path d="M7 11h5m8 0h6M7 23h5m8 0h6M7 35h5m8 0h6M7 47h5" stroke="#aac8ef" stroke-width="4" opacity=".35"/></g>`;
  }).join("");
  const pole=`<svg class="rl-pole" aria-hidden="true" viewBox="0 0 46 86">
    <path d="M13 82V26Q13 9 28 9" fill="none" stroke="#141e35" stroke-width="7"/>
    <path d="M13 82V26Q13 9 28 9" fill="none" stroke="#b1c7dd" stroke-width="3"/>
    <path d="M6 84h14l-3-10H9Z" fill="#7992ac"/><circle cx="28" cy="17" r="7" fill="currentColor"/>
    <path d="M15 16Q16 4 28 4T41 16Z" fill="#293653" stroke="#b9d2ef" stroke-width="1.6"/>
    <path d="M16 17h24" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  </svg>`;

  function street(v,t,trial) {
    const lights=v.args[0], {focus,coverage}=v.road;
    const placed=trial?[...trial.picks]:v.road.placed;
    const count=lights.map(()=>0);
    const beams=[];
    lights.forEach((radius,i)=>{
      const extra=placed.includes(i);
      if (!radius && !extra) return;
      const r=extra?1:radius;
      const left=Math.max(0,i-r), right=Math.min(lights.length-1,i+r);
      for (let k=left;k<=right;k++) count[k]++;
      const peak=(i+.5-left)/(right-left+1)*100;
      beams.push(`<i class="rl-beam ${extra?"rl-new":""}" style="left:${100*left/lights.length}%;width:${100*(right-left+1)/lights.length}%;--peak:${peak}%"></i>`);
    });
    const road=lights.map((radius,i)=>{
      const extra=placed.includes(i), lamp=radius || extra;
      const active=!trial && i===focus;
      const tone=active?"current":extra?"best":radius?"visited":count[i]?"correct":
        !trial && coverage[i]===0?"invalid":"";
      const label=t("Ô ","Cell ")+i+" · "+(extra?t("Gỡ đèn","Remove light"):
        radius?t("Bán kính ","Radius ")+radius:trial?t("Đặt đèn","Place light"):count[i]?t("Sáng","Lit"):t("Tối","Dark"));
      const action=trial && !radius ? `data-picture-move="${i}" aria-pressed="${!!extra}"` : "";
      const tag=action?"button":"div";
      return `<${tag} class="rl-cell ${extra?"rl-new":""}" ${action} title="${label}" aria-label="${label}"
        data-lit="${count[i]>0}" data-lamp="${extra?"new":radius?"fixed":"none"}" ${(trial?trial.last===i:Math.min(v.road.marker??focus??-1,lights.length-1)===i)?"data-focus":""}>
        ${lamp?`<small>${extra?"+1":"r="+radius}</small>${pole}`:trial?'<span class="rl-plus">+</span>':""}
        <strong ${state(tone)}>${i}</strong>
      </${tag}>`;
    }).join("");
    const html=`<div class="rl-town">
      <svg class="rl-back" viewBox="0 0 710 119" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 67L78 29L165 65L285 22L380 60L483 42L570 61L662 28L710 45V119H0Z" fill="#425981" opacity=".42"/>
        <g fill="#172540">${skyline}</g></svg>
      <div class="rl-asphalt"></div>${beams.join("")}<div class="rl-row">${road}</div></div>`;
    return {html,missing:count.filter(n=>n===0).length};
  }

  function chart(v,t,trial,debug) {
    const lights=v.args[0], l=v.locals, {focus,phase,marker,coverage,jump,placed}=v.road;
    const {html,missing}=street(v,t,trial);
    const n=lights.length;
    const diff=debug && l.diff ? `<small class="rl-label">diff
      <span ${state(marker===n?"current":"")}>diff[${n}] = ${signed(l.diff[n])} · ${t("sau ô cuối","past end")}</span></small>
      <div class="rl-row rl-series">${l.diff.slice(0,n).map((x,i)=>{
        const done=i<coverage.length;
        const tone=(marker??focus)===i?"current":done?(x?"correct":"invalid"):x?"visited":"";
        return `<span ${state(tone)}>${done?x:signed(x)}</span>`;
      }).join("")}</div>`:"";
    const preset = examples.findIndex(([a])=>a.join()===lights.join());
    const menu=`<select data-road-case aria-label="${t("Ví dụ","Example")}"><option disabled hidden ${preset<0?"selected":""}>${t("Tùy chỉnh","Custom")}</option>${examples.map(([a,vi,en],i)=>
      `<option value="${i}" data-preview="${a.join("")}" ${i===preset?"selected":""}>${t(vi,en)}</option>`).join("")}</select>`;
    let status="";
    if (trial) {
      const size=trial.picks.size;
      status=pill(`${t("Đã thêm","Added")} ${size}`,"best")+
        (missing?pill(`${t("Còn tối","Dark")} ${missing}`,"current"):size===trial.minimum?
          pill(t("✓ Tối ưu","✓ Minimum"),"correct"):pill(t("Thử bớt đèn","Try fewer lights"),"invalid"))+
        `<button type="button" data-picture-move="clear" ${size?"":"disabled"}>↺ ${t("Đặt lại","Reset")}</button>`;
    } else if (v.final) {
      status=pill(`✓ ${lights.length}/${lights.length} ${t("ô sáng","lit")}`,"correct")+pill(`${t("Thêm","Add")} ${v.result} ${t("đèn","lights")}`,"best");
    } else if (phase==="greedy") {
      if (jump) status=pill(`i = ${l.i-jump} → ${l.i}`,"current");
      else if (v.source.trim()==="ans += 1") status=pill(`${t("Đặt đèn ở ô","Lamp at")} ${placed.at(-1)}`,"best");
      else if (focus!=null) {
        const x=l.diff[focus];
        status=pill(debug?`diff[${focus}] = ${x}`:
          `${t("Ô","Cell")} ${focus} · ${x?t("Sáng","Lit"):t("Tối","Dark")}`,x?"correct":"invalid");
      } else if (l.i>=n) status=pill(`i = ${l.i} ≥ ${n}`,"visited");
      status+=pill(`${debug?"ans":t("Đã thêm","Added")} = ${l.ans}`,"best");
    } else if (phase==="prefix") {
      if (focus==null) status=t("Đã tính xong độ phủ","Coverage complete");
      else if (debug) {
        const prev=l.diff[focus-1], sum=coverage[focus]??(l.diff[focus]+prev);
        status=pill(`diff[${focus}]`,"current")+`${sum-prev} + ${prev} = ${coverage[focus]??"?"}`;
      } else status=pill(`${t("Ô","Cell")} ${focus}`,"current")+
        pill(`${t("Độ phủ","Coverage")} = ${coverage[focus]}`,coverage[focus]?"correct":"invalid");
    } else if (focus!=null && l.v) {
      status=pill(`${focus} ± ${l.v}`,"current")+" → "+
        pill(`[${Math.max(0,focus-l.v)}…${Math.min(lights.length-1,focus+l.v)}]`,"visited")+
        (debug && marker!=null?`diff[${marker}] = ${signed(l.diff[marker])}`:"");
    } else if (focus!=null) {
      status=pill(`lights[${focus}] = 0`,"current")+t("Không có đèn","No lamp here");
    } else status=t("Tìm các đèn có sẵn","Find the existing lights");
    const key=debug && diff ? `<small>${t("Chỉ tính đèn có sẵn","Existing lamps only")}</small>` :
      trial ? `<small>${t("Bấm ô để đặt hoặc gỡ đèn","Tap a cell to add or remove a light")}</small>` :
      `<small><i></i> ${t("Có sẵn","Existing")}　<i class="rl-new"></i> ${t("Đèn mới","New")}</small>`;
    return `<section class="rl3964" data-guided-id="3964" data-study-state="" data-code-line="${v.line}" aria-current="step">
      <header>${menu}${key}</header>
      <div class="rl-scroll"><div class="rl-strip" style="--n:${lights.length};--min:${lights.length*38}px">
        ${html}${diff}</div></div>
      <div class="rl-status" role="status">${status}</div>
    </section>`;
  }

  function lesson(trace) {
    const trial={picks:new Set(),minimum:trace.at(-1).catalogLessonView.result};
    const frames=[{kind:"predict",index:0}];
    trace.forEach((step,index)=>{
      const v=step.catalogLessonView, source=v.source.trim();
      if (v.final || v.road.jump || source==="diff[right + 1] -= 1" ||
          source==="diff[i] += diff[i - 1]" || source==="if diff[i] > 0:" ||
          source==="ans += 1") {
        frames.push({kind:v.final?"result":"walk",index});
      }
    });
    return {
      frames,snapToMilestones:true,
      goal:t=>t("Mỗi đèn mới chiếu ô đặt đèn và hai ô kề. Cần ít nhất bao nhiêu đèn?",
        "Each new lamp lights its cell and both neighbors. How few can light the whole road?"),
      board(frame,guess,lang) {
        return chart(trace[frame.index].catalogLessonView,tFor(lang),frame.kind==="predict"?trial:null,false);
      },
      move(value) {
        if (value==="clear") {
          trial.last=null;
          trial.picks.clear();
        }
        else {
          const i=Number(value);
          trial.last=i;
          if (!trial.picks.delete(i)) trial.picks.add(i);
        }
      },
      reset(){trial.picks.clear();trial.last=null;},
      center,
    };
  }
  function center(root) {
    const box=root.querySelector(".rl-scroll");
    const node=box?.querySelector("[data-focus]");
    if (node) box.scrollLeft=node.offsetLeft+node.clientWidth/2-box.clientWidth/2;
  }
  document.getElementById("vizPanel").addEventListener("change",e=>{
    if (!e.target.matches("[data-road-case]")) return;
    stopPlay();
    document.getElementById("arrInput").value=JSON.stringify([examples[Number(e.target.value)][0]]);
    runViz();
  });
  return {lesson,center,debug:(v,lang)=>chart(v,tFor(lang),null,true)};
})();
