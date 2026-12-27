"use strict";

window.subsetSum4041 = (() => {
  const language = lang => (vi,en) => lang === "vi" ? vi : en;
  const state = key => key ? ` data-study-state="${key}"` : "";
  const block = (value,key,label="") => `<span class="ss-block"${state(key)}>${label?`<small>${label}</small>`:""}<b>${value}</b></span>`;
  const row = html => `<div class="ss-row">${html}</div>`;
  const show = x => x >= 1e9 ? "∞" : x;
  const samples = [[[10,2],13],[[6,3],8],[[2,2],7]];
  const choices = args => `<div class="ss-examples">${samples.map(([xs,s],i)=>
    `<button type="button" data-ss-example="${i}" aria-pressed="${JSON.stringify(args)===JSON.stringify(samples[i])}">[${xs}] → ${s}</button>`).join("")}</div>`;
  function center(root) {
    for (const box of root.querySelectorAll(".ss4041 .ss-scroll")) {
      const active = box.querySelector("[data-focus]");
      if (active) box.scrollLeft = active.offsetLeft - (box.clientWidth-active.offsetWidth)/2;
      else if (box.classList.contains("ss-chain")) box.scrollLeft = box.scrollWidth;
    }
  }

  function chain(x,halves,doubles,key) {
    const nodes = [x],ops = [];
    for (let k=0;k<halves+doubles;k++) {
      const halve=k<halves;
      ops.push(halve?"÷2":"×2");
      x=halve?Math.floor(x/2):x*2;
      nodes.push(x);
    }
    return `<div class="ss-chain ss-scroll">${nodes.map((value,i)=>
      (i?`<span class="ss-arrow">${ops[i-1]}<b>⟶</b></span>`:"")+block(value,i===nodes.length-1?key:"visited")).join("")}</div>`;
  }

  function table(v,t,w,from) {
    const {f,inf}=v.locals;
    if (!f) return "";
    return `<div class="ss-legend">${t("Trên là tổng, dưới là số phép","Top: sum, bottom: operations")} · ∞ = ${t("chưa ghép được","unreachable")}</div>
      <div class="ss-table ss-scroll">${f.map((cost,i)=>{
        const key=i===w ? v.final ? cost===inf?"invalid":"best" : v.changed.includes("f") && v.line!==5?"correct":"current"
          : i===from ? cost===inf?"invalid":"visited" : cost!==inf?"visited":"";
        return `<span${i===w?" data-focus":""}${state(key)}><small>${i}</small><b>${show(cost)}</b></span>`;
      }).join("")}</div>`;
  }

  function meter(parts,target,key,t) {
    const total=parts.reduce((a,b)=>a+b,0);
    const width=Math.max(1,target,total);
    const status=total===target?key:total>target?"invalid":"current";
    const marks=width<=36?`<i style="--unit:${100/width}%"></i>`:"";
    return `<div class="ss-meter">
      <div class="ss-readout"><span>${t("Tổng","Sum")} <b${state(status)}>${total}</b></span>
        <strong>${total===target?"✓":total<target?`+${target-total}`:`−${total-target}`}</strong>
        <span>${t("Đích","Goal")} <b>${target}</b></span></div>
      <div class="ss-track">${parts.map((x,i)=>`<span style="width:${100*x/width}%"${state(total>target?"invalid":i===parts.length-1?status:"visited")}></span>`).join("")}
        ${marks}<em style="left:${100*target/width}%"></em></div></div>`;
  }

  function solution(plan,nums,target,answer,t) {
    const chosen=new Map(plan.map(p=>[p.item,p]));
    const rows=nums.map((x,i)=>{
      const p=chosen.get(i);
      return p ? `<div class="ss-proof">${chain(x,p.halves,p.doubles,"correct")}<strong>${p.halves+p.doubles} ${t("phép","ops")}</strong></div>`:"";
    });
    const skipped=nums.filter((_,i)=>!chosen.has(i));
    const parts=plan.map(p=>p.value);
    return `<div class="ss-proofs">${rows.join("")}</div>
      ${skipped.length?`<div class="ss-legend">${t("Bỏ qua","Skip")} · ${skipped.join(", ")}</div>`:""}
      ${meter(parts,target,"best",t)}
      ${row(block(`${parts.join(" + ")||0} = ${target}`,"correct")+block(answer,"best",t("Ít nhất","Minimum ops")))}`;
  }

  function lesson(trace) {
    const last=trace.at(-1).catalogLessonView;
    const {args,plan,result}=last;
    const [nums,target]=args;
    const frames=[{kind:"predict",index:0}];
    if (result<0) {
      trace.forEach(({catalogLessonView:v},index)=>{
        if (v.line===7 && !v.branch) frames.push({kind:"range",index});
      });
    } else {
      // Follow the actual operations used by the winning writes, in input order.
      for (const p of plan) {
        let start=p.index;
        while (start>0 && trace[start].catalogLessonView.line!==8) start--;
        const hops=[];
        for (let k=start+1;k<p.index;k++) {
          const {line,locals}=trace[k].catalogLessonView;
          // Other candidate branches in this same w iteration do not belong to the solution.
          const divide=line===13 || line===21;
          const double=p.halves===0 ? line===12 : line===19 && locals.i===p.halves;
          if (divide || double) hops.push(k);
        }
        frames.push({kind:"take",index:hops.length ? start : p.index,p,done:0});
        hops.forEach((index,i)=>frames.push({kind:"take",index:i===hops.length-1?p.index:index,p,done:i+1}));
      }
    }
    frames.push({kind:"result",index:trace.length-1});
    let trial=[],history=[];
    function reset() {
      trial=nums.map(x=>({x,used:true,cost:0}));
      history=[];
    }
    reset();
    function move(value) {
      if (value==="reset") return reset();
      if (value==="undo") {
        const change=history.pop();
        if (change) trial[change.index]=change.before;
        return;
      }
      const [op,id]=value.split("-");
      const index=Number(id), before=trial[index];
      if (!before || !["take","half","double"].includes(op)) return;
      const x=op==="half"?Math.floor(before.x/2):before.x*2;
      if (op!=="take" && (!before.used || !x || !Number.isSafeInteger(x))) return;
      history.push({index,before});
      trial[index]=op==="take"?{...before,used:!before.used}:{x,used:true,cost:before.cost+1};
    }

    function play(t) {
      const used=trial.filter(a=>a.used),parts=used.map(a=>a.x);
      const cost=used.reduce((n,a)=>n+a.cost,0);
      const total=parts.reduce((n,x)=>n+x,0);
      const cards=trial.map(({x,used,cost},i)=>{
        const btn=(op,text,disabled=false)=>`<button type="button" data-picture-move="${op}-${i}" aria-label="${text} · nums[${i}]" ${disabled?"disabled":""}>${text}</button>`;
        return `<div class="ss-card"${state(used?"visited":"")}>
          <button type="button" class="ss-toggle" data-picture-move="take-${i}" aria-pressed="${used}">
            ${used?"✓":"○"} nums[${i}] · ${nums[i]}</button>
          <strong>${used?x:"—"}</strong>
          <div>${btn("half","÷2",!used||x<2)}${btn("double","×2",!used||!Number.isSafeInteger(x*2))}</div>
          <small>${used?`${cost} ${t("phép","ops")}`:t("Bỏ qua","Skipped")}</small>
        </div>`;
      }).join("");
      const feedback=total===target?t(`Đủ ${target} · ${cost} phép`,`Target reached · ${cost} operations`)
        : t("Chạm ✓ để bỏ qua số. Chia đôi lấy phần nguyên.","Tap ✓ to skip a number. Halving rounds down.");
      return `${choices(args)}<div class="ss-cards">${cards}</div>${meter(parts,target,"correct",t)}
        <div class="ss-caption" aria-live="polite"${state(total===target?"correct":"")}>${feedback}</div>
        ${row(`<button data-picture-move="undo" ${history.length?"":"disabled"}>↶ ${t("Hoàn tác","Undo")}</button>
          <button data-picture-move="reset">↺ ${t("Thử lại","Retry")}</button>`)}`;
    }
    function walk(frame,t) {
      const v=trace[frame.index].catalogLessonView;
      const final=frame.kind==="result";
      if (result<0) {
        const xs=nums.map((x,i)=>`<div${i===v.item?" data-focus":""}>${block(x,i===v.item && !final?"current":i<=v.item?"visited":"",`nums[${i}]`)}</div>`).join("");
        const reach=v.locals.f.flatMap((cost,i)=>cost<v.locals.inf?[i]:[]);
        return `<div class="ss-input ss-scroll">${xs}</div>`+`<div class="ss-caption">${t("Các tổng ghép được","Reachable sums")}</div>`
          +`<div class="ss-input ss-scroll">${reach.map(x=>block(x,"visited")).join("")}</div>`
          +row(block(t(`Chưa ghép được ${target}`,`Cannot reach ${target}`),"invalid")+(final?block("−1","best",t("Không thể","Impossible")):""))
          +table(v,t,target);
      }
      if (final) return solution(plan,nums,target,result,t);
      const {p,done}=frame;
      const before=plan.filter(a=>a.item<p.item);
      const halves=Math.min(done,p.halves),doubles=done-halves;
      const x=nums[p.item],value=Math.floor(x/2**halves)*2**doubles;
      const ready=done===p.halves+p.doubles;
      const parts=before.map(a=>a.value);
      if (ready) parts.push(value);
      const sum=parts.reduce((a,b)=>a+b,0);
      const cost=before.reduce((n,a)=>n+a.halves+a.doubles,0)+done;
      return `<div class="ss-input ss-scroll">${nums.map((x,i)=>
        `<div${i===p.item?" data-focus":""}>${block(x,i===p.item?"current":before.some(a=>a.item===i)?"visited":"",`nums[${i}]`)}</div>`).join("")}</div>`
        +chain(x,halves,doubles,ready?"correct":"current")
        +`<div class="ss-caption">${ready?t(`Ghép thêm ${value}`,`Take ${value}`)
          :t(`Đang đổi số ${x}`,`Transforming ${x}`)}</div>`
        +meter(parts,target,"correct",t)
        +row(block(parts.length>1?`${parts.join(" + ")} = ${sum}`:sum,"visited",t("Đã ghép","Subtotal"))+block(cost,"current",t("Số phép","Operations")));
    }
    return {frames,move,reset,center,snapToMilestones:true,
      goal:t=>t(`Chọn các số để ghép đúng <b>${target}</b>. Cần ít nhất mấy lần ×2 hoặc ÷2 lấy phần nguyên?`,
        `Choose numbers to reach <b>${target}</b>. How few doubles or floor halvings do you need?`),
      board(frame,guess,lang) {
        const t=language(lang);
        return `<section class="ss4041">${frame.kind==="predict"?play(t):walk(frame,t)}</section>`;
      }};
  }

  function debug(v,lang) {
    const t=language(lang);
    const {args,locals:a,line:l,item,branch,final,result}=v;
    const [nums,target]=args;
    const active=l>=6 && l<=21 && !(l===6 && !branch);
    const w=active && (l>7 || l===7 && branch)?a.w:null;
    const source=nums.map((x,i)=>`<div${i===item?" data-focus":""}>${block(x,i===item && active?"current":i<=item?"visited":"",`nums[${i}]`)}</div>`).join("");
    let picture=`<div class="ss-input ss-scroll">${source}</div>`;
    let from=null;
    if (final) {
      picture=result<0 ? row(block(`f[${target}] = ∞`,"invalid")+"→"+block("−1","best",t("Không thể","Impossible")))
        : solution(v.plan,nums,target,result,t);
    } else if (w==null) {
      picture+=row(block(target,"current",t("Đích","Target"))+block(l===4?"∞":show(a.f[target]),"visited",l===4?"inf":`f[${target}]`));
    } else {
      picture+=row(block(`${target} → 0`,"",t("Duyệt ngược","Reverse order"))+block(w,"current",t("Tổng w","Sum w")));
      if (l>=8) {
        const post=l>=15 && l<=19;
        const halves=l<13?0:a.i-(l===20?1:0);
        const doubles=post?a.j-(l===18?1:0):l<13?a.i-(l===11?1:0):0;
        const value=post?a.z:a.y;
        const fits=value>0 && value<=w;
        const check=l===9 || l===14 || l===16;
        const update=l===10 || l===17;
        const key=check?(branch?"correct":"invalid"):update?(v.changed.includes("f")?"correct":"current"):"current";
        picture+=chain(a.x,halves,doubles,key);
        if (check) {
          const condition=l===14?`${value} > 0`:`${value} ≤ ${w}`;
          picture+=row(block(`${condition} ${branch?"✓":"✕"}`,key));
        } else if (update) {
          from=w-value;
          const old=(v.oldValues.f||a.f)[w],base=a.f[from],cost=halves+doubles;
          const changed=a.f[w]<old;
          picture+=`<div class="ss-caption">${from} + ${value} = ${w}</div>`
            +row(block(show(base),base===a.inf?"invalid":"visited",`f[${from}]`)+"+"
              +block(cost,"current",t("Phí đổi","Cost"))+"→"
              +block(`${show(old)} ${changed?"→":"="} ${show(a.f[w])}`,changed?"correct":"",`f[${w}]`))
            +`<div class="ss-caption">${base===a.inf?t(`Chưa ghép được ${from}`,`Sum ${from} is unreachable`)
              :`min(${show(old)}, ${base+cost}) = ${a.f[w]}`}</div>`;
        } else if (l===11 || l===18 || l===20) {
          picture+=row(block(l===18?`j = ${a.j}`:`i = ${a.i}`,"current"));
        } else if (fits) {
          from=w-value;
          picture+=row(block(from,"visited")+"+"+block(value,"current")+"="+block(w,""));
        }
      }
    }
    return `<section class="ss4041 ss-debug" data-guided-id="4041" data-code-line="${l}">
      ${picture}${table(v,t,final?target:w,from)}</section>`;
  }
  document.getElementById("vizPanel").addEventListener("click",event=>{
    const button=event.target.closest("[data-ss-example]");
    if (!button || Number(currentProblemId)!==4041) return;
    $("arrInput").value=JSON.stringify(samples[button.dataset.ssExample]);
    runViz();
  });
  return {lesson,debug,center};
})();
