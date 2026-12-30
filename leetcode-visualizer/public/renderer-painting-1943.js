"use strict";

window.painting1943 = (() => {
  const presets = [
    [[[1,4,5],[4,7,7],[1,7,9]],"Ví dụ 1","Example 1"],
    [[[1,4,5],[1,4,7],[4,7,1],[4,7,11]],"Cùng tổng","Equal sums"],
    [[[1,3,8],[5,6,2]],"Có khoảng trống","Unpainted gap"],
    [[[1,7,3],[2,6,7],[3,5,4]],"Lồng nhau","Nested layers"],
    [[[1,4,3],[2,6,2],[4,7,1]],"Chồng lớp","Overlapping"],
    [[[2,6,8]],"Một màu","One color"],
  ];
  const text = language => (vi,en) => language==="vi" ? vi : en;
  const view = step => step.sweepStudyView;
  const signed = n => n>0?"+"+n:String(n);
  const range = (a,b) => `[${a}, ${b})`;
  const badge = (state,html) => `<b class="pt-badge" data-study-state="${state}">${html}</b>`;
  const cache = new WeakMap();

  function model(trace) {
    if (cache.has(trace)) return cache.get(trace);
    const layers = view(trace[0]).original.segments.map(([a,b,color],i)=>({
      a,b,color,ink:`hsl(${(174+137*i)%360} 72% 70%)`,
    }));
    // Keep every endpoint, even when the incoming and outgoing colors add up to the same value.
    const points = [...new Set(layers.flatMap(l=>[l.a,l.b]))].sort((a,b)=>a-b);
    const spans = points.slice(1).map((b,i)=>{
      const a = points[i];
      const paints = layers.filter(l=>l.a<=a && a<l.b);
      return {a,b,paints,sum:paints.reduce((sum,l)=>sum+l.color,0)};
    });
    const target = spans.reduce((best,s)=>s.paints.length>(best?.paints.length??0)?s:best,null);
    const choices = target ? [...new Set([target.sum,...target.paints.map(l=>l.color),
      ...spans.map(s=>s.sum),target.sum+1,0])].slice(0,3).sort((a,b)=>a-b) : [];
    const frames = [{index:0,kind:"predict"}], jumps = new Map();
    const rows = trace.map((step,index)=>{
      const v = view(step), {source,branch,state:s} = v;
      const delta = new Map(s.delta.__pairs__ || []);
      let kind="init", x=null, span=null, layer=null;
      if ((source.startsWith("for start") && branch) || source.startsWith("delta[")) {
        layer = layers.find(l=>l.color===s.color);
        kind = source.startsWith("for ") ? "layer" : source.includes("+=") ? "add":"remove";
        x = kind==="remove"?s.end:s.start;
        if (kind==="layer") layer.jump = index;
      } else if (v.final) kind="result";
      else if (s.x!=null && !(source.startsWith("for x") && !branch)) {
        x=s.x;
        if (source.startsWith("for x")) kind="visit";
        else if (source.startsWith("if prev")) kind=branch?"check":s.prev==null?"first":"gap";
        else if (source.startsWith("result.append")) kind="save";
        else if (source.startsWith("active +=")) kind="mix";
        else kind="move";
        // Before applying delta[x] the active sum belongs to the interval on the left.
        const after = kind==="mix" || kind==="move";
        span = spans.find(r=>(after?r.a:r.b)===x);
        if (kind==="mix") jumps.set(x,index);
      } else if (index>0) kind = s.x!=null?"done":"ready";
      if (["add","remove","save","mix","gap","result"].includes(kind)) frames.push({index,kind});
      return {v,kind,x,span,layer,delta};
    });
    const digits = Math.max(1,...spans.map(s=>String(s.sum).length));
    const data = {layers,points,spans,target,choices,frames,rows,jumps,digits};
    cache.set(trace,data);
    return data;
  }

  function examples(m,t) {
    const input = JSON.stringify(m.layers.map(l=>[l.a,l.b,l.color]));
    const selected = presets.findIndex(([segments])=>JSON.stringify(segments)===input);
    return `<span class="pt-example"><select data-pt-case aria-label="${t("Đổi ví dụ","Change example")}">
      ${selected<0?`<option selected disabled hidden>${t("Tùy chỉnh","Custom")}</option>`:""}
      ${presets.map(([input,vi,en],i)=>`<option value="${i}" data-preview="${input.map(([a,b])=>a+"–"+b).join(" · ")}" ${i===selected?"selected":""}>${t(vi,en)}</option>`).join("")}
    </select></span>`;
  }

  function picture(m,row,t,debug,pick) {
    const {layers,spans,points,digits} = m, {kind,v,delta,x,layer} = row;
    if (!layers.length) return `<div class="pt-empty">${t("Không có lớp màu","No paint layers")} · []</div>`;
    const quiz = kind==="predict", focus = quiz ? m.target : row.span;
    const tag = debug?"button":"div";
    const jump = (index,label)=>debug?`type="button" data-pt-jump="${index}" aria-label="${label}"`:"";
    const cols = (a,b)=>`grid-column:${points.indexOf(a)+1}/${points.indexOf(b)+1}`;
    const marks = points.map((p,i)=>{
      const last = i===spans.length;
      const change = delta.get(p);
      return `<${tag} class="pt-mark" style="grid-column:${last?i:i+1}" ${last?"data-end":""}
        ${jump(m.jumps.get(p),t("Quét tới","Sweep to")+" "+p)} ${x===p?"data-point":""}>
        <b>${p}</b>${quiz?"":`<small ${change!=null?'data-study-state="visited"':""}>${change==null?"·":signed(change)}</small>`}
      </${tag}>`;
    }).join("");
    const guide = spans.map(({a,b})=>`<i style="${cols(a,b)}" ${a===x?"data-left":""} ${b===x?"data-right":""}
      ${focus?.a===a?"data-interval":""}></i>`).join("");
    const lanes = layers.map(l=>{
      const dim = layer ? layer!==l : focus && !focus.paints.includes(l);
      const label = t("Màu","Color")+" "+l.color+" "+range(l.a,l.b);
      return `<div class="pt-row">
        <${tag} class="pt-stroke" style="${cols(l.a,l.b)};--ink:${l.ink}"
          ${jump(l.jump,label)} ${dim?"data-muted":""} ${layer===l?"data-layer":""}>
          <b>${l.color}</b></${tag}>
      </div>`;
    }).join("");
    const output = spans.map(s=>{
      const saved = v.state.result?.find(r=>r[0]===s.a);
      const current = s===focus;
      const reveal = saved || (current && (quiz ? pick===s.sum : s.sum>0));
      const state = v.final && saved?"best":saved?"visited":quiz && reveal?"correct":"current";
      const swatches = s.paints.map(l=>`<i style="background:${l.ink}"></i>`).join("");
      return `<div class="pt-mix" style="${cols(s.a,s.b)}" ${current?"data-focus":""}>
        ${reveal ? `<span class="pt-swatches">${swatches}</span>${badge(state,saved?.[2]??(quiz?s.sum:v.state.active))}` :
          current && quiz ? badge("current","?") : `<span class="pt-blank">${s.sum===0 && (current||v.final)?"∅":"·"}</span>`}
      </div>`;
    }).join("");
    const tracks = spans.map(s=>`minmax(var(--slot),${s.b-s.a}fr)`).join(" ");
    return `<div class="pt-scroll"><div class="pt-canvas" style="--tracks:${tracks};--digits:${digits};--slots:${spans.length}">
      <div class="pt-axis pt-row">${marks}</div>
      <div class="pt-paper">
        <div class="pt-guides pt-row">${guide}</div>
        <div class="pt-lanes">${lanes}</div>
        <div class="pt-output pt-row">${output}</div>
      </div>
    </div></div>`;
  }

  function formula(span) {
    return span.paints.map(l=>`<b class="pt-number" style="--ink:${l.ink}">${l.color}</b>`).join(" + ");
  }

  function message(row,t) {
    const {kind,x,span,delta,v} = row, s=v.state;
    switch(kind) {
      case "layer": return range(s.start,s.end)+badge("current",s.color);
      case "add":
      case "remove": {
        const amount = kind==="add"?s.color:-s.color, sum = delta.get(x);
        return t("Mốc ","At ")+x+badge("current",`${sum-amount} ${amount<0?"−":"+"} ${s.color} = ${sum}`);
      }
      case "ready": return t("Quét các mốc từ trái sang phải →","Sweep endpoints from left to right →");
      case "visit": return t("Đến mốc ","At ")+badge("current",x);
      case "first": return t("Mốc đầu tiên","First endpoint");
      case "gap": return range(span.a,span.b)+badge("invalid",t("Không có màu · bỏ qua","No paint · skip"));
      case "check": return range(span.a,span.b)+badge("correct",`${s.active} > 0`);
      case "save": return t("Đã lưu","Saved")+badge("visited",`[${s.prev}, ${x}, ${s.active}]`);
      case "mix":
        if (delta.get(x)===0) return badge("current","Δ = 0")+t("Khác màu, vẫn tách đoạn.","Different colors. Keep the split.");
        if (!span) return `${s.active-delta.get(x)} − ${-delta.get(x)} = 0`;
        if (!span.sum) return range(span.a,span.b)+" "+t("không có màu","is unpainted");
        return range(span.a,span.b)+`<span class="pt-equation">${formula(span)} = ${s.active}</span>`;
      case "move": return badge("current",`prev = ${s.prev}`);
      case "done": return t("Đã quét hết các mốc","Sweep complete");
      case "result": return v.answer.map(r=>badge("best",`[${r.join(", ")}]`)).join("") || "[]";
      default: return t("Mỗi hàng là một lớp màu.","Each row is one layer of paint.");
    }
  }

  function scene(m,row,t,debug,pick=null) {
    const {kind,v,layer,x} = row, s=v.state;
    const quiz = kind==="predict" && m.target;
    const title = quiz ? t(`Tổng màu ${range(quiz.a,quiz.b)} bằng mấy?`,`Color sum on ${range(quiz.a,quiz.b)}?`) :
      v.final ? t("Các đoạn đã tô","Painted intervals") :
      layer ? (kind==="add"?t("Thêm màu ","Add color "):kind==="remove"?t("Gỡ màu ","Remove color "):t("Màu ","Color "))+layer.color :
      x!==null ? t("Quét tới ","Sweep to ")+x : t("Các lớp màu","Paint layers");
    const keys = layer ? ["start","end","color"] : ["prev","x","active"];
    const stats = debug ? `<div class="pt-stats">${keys.map(k=>`<span>${k} = <b>${s[k]??"—"}</b></span>`).join("")}</div>`:"";
    let status = "";
    if (quiz) {
      status = m.choices.map(n=>`<button data-picture-move="${n}" aria-pressed="${n===pick}"
        data-study-state="${n===pick?(n===quiz.sum?"correct":"invalid"):""}">${n}</button>`).join("");
      if (pick===quiz.sum) status+=`<span class="pt-equation">${formula(quiz)} = ${pick} ✓</span>`;
      else if (pick!==null) status+=t("Cộng các lớp trong khung vàng.","Add the layers in yellow.");
    } else status=message(row,t);
    return `<section class="pt1943" data-source-line="${v.line}">
      <header><strong>${title}</strong>${examples(m,t)}</header>${stats}
      ${picture(m,row,t,debug,pick)}
      <div class="pt-status" role="status">${status}</div>
    </section>`;
  }

  function center(root) {
    const scroller = root.querySelector(".pt-scroll");
    if (!scroller) return;
    const target = scroller.querySelector("[data-focus]") || scroller.querySelector("[data-point]");
    if (target) {
      const rect = target.getBoundingClientRect();
      scroller.scrollLeft += rect.left-scroller.getBoundingClientRect().left+(rect.width-scroller.clientWidth)/2;
    }
    const layer = scroller.querySelector("[data-layer]");
    if (layer) {
      const list = scroller.querySelector(".pt-lanes");
      list.scrollTop = layer.offsetTop-(list.clientHeight-layer.offsetHeight)/2;
    }
  }

  function lesson(trace) {
    const m = model(trace);
    let pick=null;
    return {
      frames:m.frames, snapToMilestones:true,
      goal:t=>t("Cộng mã màu ở phần chồng lên nhau. <b>Đổi tập màu</b> thì tách đoạn.",
        "Add overlapping color values. <b>Split whenever the set of colors changes.</b>"),
      board(frame,guess,language) {
        return scene(m,{...m.rows[frame.index],kind:frame.kind},text(language),false,pick);
      },
      move(value) { pick=Number(value); },
      reset() { pick=null; },
      center(root) {
        center(root);
        if (pick!==null) root.querySelector(`[data-picture-move="${pick}"]`)?.focus({preventScroll:true});
      },
    };
  }
  function debug(step) {
    const host = document.getElementById("treeView"), m=model(steps);
    host.innerHTML = scene(m,m.rows[stepIndex],text(lang),true);
    center(host);
  }
  const panel = document.getElementById("vizPanel");
  panel.addEventListener("click",event=>{
    const button = event.target.closest("[data-pt-jump]");
    if (!button) return;
    stopPlay();
    stepIndex = Number(button.dataset.ptJump);
    renderStep();
  });
  panel.addEventListener("change",event=>{
    if (!event.target.matches("[data-pt-case]")) return;
    stopPlay();
    document.getElementById("arrInput").value=JSON.stringify(presets[Number(event.target.value)][0]);
    runViz();
  });
  return {lesson,debug};
})();
