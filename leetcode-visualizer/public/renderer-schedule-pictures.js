"use strict";

window.schedulePictures = (() => {
  const presets = {
    759:[
      [[[[1,2],[5,6]],[[1,3]],[[4,10]]],"Ví dụ 1","Example 1"],
      [[[[1,3],[6,7]],[[2,4]],[[2,5],[9,12]]],"Hai khoảng rảnh","Two gaps"],
      [[[[1,3]],[[3,5]]],"Chạm nhau","Touching"],
      [[[[1,8]],[[2,4],[9,10]]],"Lồng nhau","Nested"],
      [[[[0,3],[7,9]],[[0,3],[7,9]]],"Trùng ca","Same shifts"],
    ],
    1229:[
      [{slots1:[[10,50],[60,120],[140,210]],slots2:[[0,15],[60,70]],duration:8},"Ví dụ 1","Example 1"],
      [{slots1:[[10,50],[60,120],[140,210]],slots2:[[0,15],[60,70]],duration:12},"Không đủ giờ","Too short"],
      [{slots1:[[0,5],[8,12]],slots2:[[5,10]],duration:2},"Vừa đủ","Exact fit"],
      [{slots1:[[8,12],[1,6]],slots2:[[2,5],[7,10]],duration:3},"Chưa sắp xếp","Unsorted"],
      [{slots1:[[1,3],[6,8]],slots2:[[4,5]],duration:1},"Không giao","Disjoint"],
    ],
  };
  const view = step=>step.sweepStudyView;
  const cache = new WeakMap();
  const text = lang=>(vi,en)=>lang==="vi"?vi:en;
  const person = k=>String.fromCharCode(65+k);
  const span = (a,b)=>`${a}–${b}`;
  const chip = (state,value)=>`<b class="sc-chip" data-study-state="${state}">${value}</b>`;

  function model(trace) {
    if (cache.has(trace)) return cache.get(trace);
    const {id,original:o}=view(trace[0]), free=id===759;
    const schedule=free?o.schedule:[o.slots1,o.slots2];
    const input=free?o.schedule:o;
    const preset=presets[id].findIndex(([data])=>JSON.stringify(data)===JSON.stringify(input));
    const lanes=schedule.map((slots,k)=>slots.map(([a,b])=>({a,b,k})).sort((l,r)=>l.a-r.a));
    const sorted=lanes.flat().sort((l,r)=>l.a-r.a || l.b-r.b);
    const points=[...new Set(sorted.flatMap(r=>[r.a,r.b]))].sort((a,b)=>a-b);
    const parts=points.slice(1).map((b,i)=>{
      const a=points[i], busy=sorted.find(s=>s.a<=a && s.b>=b);
      return {a,b,busy};
    });
    const frames=[{kind:"predict",index:0}], answer=view(trace.at(-1)).answer;
    let pointer=0, employee=-1;
    const starts=new Set();
    const rows=trace.map((step,index)=>{
      const v=view(step), {source,branch,state:s}=v;
      let kind="init", active=[], selected=null;
      if (free) {
        if (source.startsWith("for employee") && branch) {
          employee++;
          kind="collect";
        }
        if (source.startsWith("intervals.extend")) kind="collect";
        if (kind==="collect") active=lanes[employee];
        if (source==="intervals.sort()") kind="sort";
        if (source.startsWith("merged =") || source==="end = merged[0][1]") {
          kind="first";
          sorted[0].jump??=index;
        }
        if (source.startsWith("for start") && branch) {
          pointer++;
          kind="visit";
        }
        if (source.startsWith("if start")) {
          kind="compare";
          sorted[pointer].jump=index;
        }
        if (source.startsWith("result.append")) kind="gap";
        if (source.startsWith("merged.append") || source.startsWith("merged[-1]")) kind="merge";
        if (source==="end = merged[-1][1]") kind="advance";
        if (["first","visit","compare","gap","merge","advance"].includes(kind)) active=[sorted[pointer]];
        if (kind==="gap" || (kind==="compare" && branch)) selected=[s.end,s.start];
        if (["sort","compare","gap","advance"].includes(kind) || source==="end = merged[0][1]") frames.push({kind,index});
      } else {
        if (source.includes(".sort()")) kind="sort";
        if (source.startsWith("while ")) kind=branch?"pair":"exhausted";
        if (source.startsWith("start =")) kind="start";
        if (source.startsWith("end =")) kind="end";
        if (source.startsWith("length =")) kind="length";
        if (source.startsWith("if length")) kind="compare";
        if (source.startsWith("if slots1")) kind="earlier";
        if (source==="i += 1" || source==="j += 1") kind="move";
        if (source.startsWith("result = [start")) kind="found";
        const a=lanes[0][s.i], b=lanes[1][s.j];
        if (a && b) active=[a,b];
        if (kind==="compare") {
          a.jump??=index;
          b.jump??=index;
          if (s.start<s.end) starts.add(s.start);
        }
        if (["end","length","compare","earlier","found"].includes(kind) && s.start<s.end) selected=[s.start,s.end];
        if (["compare","move"].includes(kind)) frames.push({kind,index});
      }
      if (v.final) {
        kind="result";
        active=[];
        frames.push({kind,index});
      }
      if (!free && s.result?.length) selected=s.result;
      return {v,kind,active,selected};
    });
    const choices=[...starts].slice(0,2);
    if (!free && answer.length && !choices.includes(answer[0])) choices.push(answer[0]);
    if (!free && !choices.length && sorted.length) choices.push(sorted[0].a);
    const compressed=parts.some(({a,b})=>b-a!==parts[0].b-parts[0].a);
    const data={id,free,lanes,parts,points,preset,frames,rows,answer,choices,duration:o.duration,compressed};
    cache.set(trace,data);
    return data;
  }

  function examples(m,t) {
    return `<span class="sc-example"><select data-sc-case data-id="${m.id}" aria-label="${t("Đổi ví dụ","Change example")}">
      ${m.preset<0?`<option selected disabled hidden>${t("Tùy chỉnh","Custom")}</option>`:""}
      ${presets[m.id].map(([input,vi,en],k)=>`<option value="${k}" data-preview="${m.id===759?input.map(row=>row.length).join(" + "):"d = "+input.duration}" ${k===m.preset?"selected":""}>${t(vi,en)}</option>`).join("")}
    </select></span>`;
  }

  function chart(m,row,t,debug,trial) {
    const {v,active,kind,selected}=row, s=v.state;
    if (!m.parts.length) return `<div class="sc-empty">∅</div>`;
    // A fixed column per pair of adjacent endpoints keeps short gaps selectable.
    const pos=n=>{
      const i=m.points.findIndex(x=>x>=n);
      if (i<=0 || m.points[i]===n) return i;
      return i-1+(n-m.points[i-1])/(m.points[i]-m.points[i-1]);
    };
    const place=(a,b)=>`left:${100*pos(a)/m.parts.length}%;width:${100*(pos(b)-pos(a))/m.parts.length}%`;
    const marks=m.points.map((n,i)=>`<b style="left:${100*i/m.parts.length}%">${n}</b>`).join("");
    const line=(label,content,cls="")=>`<div class="sc-row ${cls}"><div class="sc-key">${label}</div><div class="sc-track">${content}</div></div>`;
    const bar=(a,b,state,label,jump,focus=false)=>{
      const tag=debug && jump!=null?"button":"div";
      return `<${tag} class="sc-bar" style="${place(a,b)}" data-study-state="${state}"
        ${focus?"data-focus":""} ${tag==="button"?`type="button" data-sc-jump="${jump}"`:""}
        aria-label="${span(a,b)}" title="${span(a,b)}"><span class="${label===span(a,b)?("sc-range"+(String(label).length>4?" sc-long":"")):"sc-len"}" style="--len:${String(label).length}">${String(label).replace("–","–<wbr>")}</span></${tag}>`;
    };
    const wrong=trial?.checked && m.parts.find((p,i)=>p.busy && trial.selected.has(i));
    const lanes=m.lanes.map((slots,k)=>{
      const label=person(k);
      const bars=slots.map(slot=>{
        const current=active.includes(slot);
        const state=wrong?.busy===slot?"invalid":current?"current":"visited";
        return bar(slot.a,slot.b,state,span(slot.a,slot.b),slot.jump,current && !selected);
      }).join("");
      return line(`<b>${label}</b>`,bars,"sc-person");
    }).join("");
    let bottom="";
    if (m.free) {
      if (!trial) bottom=line(debug?"merged":t("Bận","Busy"),(s.merged||[]).map(([a,b])=>bar(a,b,"visited",span(a,b))).join(""),"sc-merged");
      const pieces=trial ? m.parts.map(({a,b,busy},i)=>{
        const picked=trial.selected.has(i);
        const state=trial.checked && picked?(busy?"invalid":"correct"):picked?"current":"";
        return `<button type="button" class="sc-pick" data-picture-move="${i}" aria-pressed="${picked}"
          aria-label="${span(a,b)}" style="${place(a,b)}" data-study-state="${state}">${picked?state==="invalid"?"×":"✓":"?"}</button>`;
      }).join("") : (s.result||[]).map(([a,b])=>bar(a,b,v.final?"best":"correct",span(a,b),null,kind==="gap" && b===s.start)).join("");
      bottom+=line(debug?"result":t("Rảnh","Free"),pieces,"sc-answer");
    } else {
      let overlap="";
      if (selected) {
        const [a,b]=selected;
        overlap=bar(a,b,s.result?.length?"best":b-a>=m.duration?"correct":"invalid",b-a,null,true);
      }
      bottom=line(t("Chung","Both"),overlap,"sc-answer");
    }
    const highlights=selected?[selected]:m.free?(s.result||[]):[];
    const shade=highlights.map(([a,b])=>`<div class="sc-shade" style="${place(a,b)}" data-focus></div>`).join("");
    const digits=Math.max(...m.points.map(n=>String(n).length));
    return `<div class="sc-scroll"><div class="sc-canvas" style="--parts:${m.parts.length};--digits:${digits}">
      ${line(m.free?t("Giờ","Time"):t("Phút","Min"),marks,"sc-axis")}
      <div class="sc-body"><div class="sc-guides">${shade}</div>${lanes}${bottom}</div>
    </div></div>`;
  }

  function prediction(m,trial,t) {
    if (!m.free) {
      const expected=m.answer.length?String(m.answer[0]):"none";
      return [...m.choices.map(String),"none"].map(choice=>{
        const selected=trial.pick===choice;
        return `<button data-picture-move="${choice}" aria-pressed="${selected}"
          data-study-state="${selected?choice===expected?"correct":"invalid":""}">${choice==="none"?t("Không có","None"):choice}</button>`;
      }).join("")+(trial.pick==null?"":trial.pick===expected?chip("correct","✓"):chip("invalid",t("Thử lại","Try again")));
    }
    const wrong=m.parts.find((p,i)=>p.busy && trial.selected.has(i));
    const missing=m.parts.some((p,i)=>!p.busy && !trial.selected.has(i));
    const feedback=wrong?chip("invalid",person(wrong.busy.k)+t(" còn bận"," is busy")):
      missing?chip("invalid",t("Còn thiếu khoảng rảnh","A gap is missing")):chip("correct",t("✓ Chính xác","✓ Correct"));
    return (trial.checked?feedback:t("Chạm ô ? ở hàng cuối.","Tap ? in the bottom row."))+
      `<button data-picture-move="check">${trial.selected.size?t("Kiểm tra","Check"):t("Không có","None")}</button>`;
  }

  function message(m,row,t) {
    const {kind,v,active}=row, s=v.state;
    if (v.final) {
      if (!v.answer.length) return chip("invalid",m.free?t("Không có khoảng rảnh chung","No common free time"):t("Không đủ thời gian","No slot fits"));
      if (!m.free) return chip("best",`[${v.answer.join(", ")}]`)+`${v.answer[0]} + ${m.duration} = ${v.answer[1]}`;
      return v.answer.map(([a,b])=>chip("best",`[${a}, ${b}]`)).join("");
    }
    if (kind==="sort") return t("Sắp xếp theo giờ bắt đầu →","Sort by start time →");
    if (m.free) {
      switch(kind) {
        case "collect": return t("Gom ca của ","Collect shifts for ")+person(active[0].k);
        case "first": return t("Bắt đầu với ca của ","Start with ")+person(active[0].k);
        case "compare": return chip(v.branch?"correct":"current",`${s.start} ${v.branch?">":"≤"} ${s.end}`)+
          (v.branch?t("Có khoảng rảnh","Gap found"):s.start===s.end?t("Chạm nhau · gộp","Touching · merge"):t("Gộp ca bận","Merge shifts"));
        case "gap": return t("Cùng rảnh","All free")+chip("correct",span(s.end,s.start));
        case "advance": case "merge": return t("Bận đến","Busy until")+chip("visited",s.merged.at(-1)[1]);
        case "visit": return t("Xét ca","Check shift")+chip("current",span(s.start,s.finish));
        default: return t("Gom tất cả ca bận","Collect all shifts");
      }
    }
    switch(kind) {
      case "start": return chip("current",`max(${active[0].a}, ${active[1].a}) = ${s.start}`);
      case "end": return chip("current",`min(${active[0].b}, ${active[1].b}) = ${s.end}`);
      case "compare": case "length":
        if (s.length<=0) return chip("invalid",s.length===0?t("Chỉ chạm nhau","Only touching"):t("Không giao nhau","No overlap"));
        return chip(s.length>=m.duration?"correct":"invalid",`${s.end} − ${s.start} = ${s.length} ${s.length>=m.duration?"≥":"<"} ${m.duration}`);
      case "earlier": return (v.branch?"A":"B")+t(" kết thúc trước hoặc cùng lúc"," ends first or at the same time");
      case "move": return chip("current",`${v.source.startsWith("i")?"A":"B"} →`)+t("Khung giờ kế tiếp","Next time slot");
      case "found": return chip("correct",span(...s.result));
      case "exhausted": return t("Đã hết khung giờ","No more slots");
      default: return t("So sánh hai khung giờ","Compare two slots");
    }
  }

  function scene(m,row,t,debug,trial=null) {
    const {v,active}=row,s=v.state;
    const title=trial?(m.free?t("Khi nào cả nhóm cùng rảnh?","When is everyone free?"):t("Họp sớm nhất lúc nào?","Earliest meeting start?")):
      m.free?(v.final?t("Giờ rảnh chung","Common free time"):active.length?`${person(active[0].k)} · ${span(active[0].a,active[0].b)}`:t("Lịch bận","Busy shifts")):
      t(`Họp ${m.duration} phút`,`${m.duration}-minute meeting`);
    const keys=m.free?["start","finish","end"]:["i","j","start","end","length"];
    const stats=debug?`<div class="sc-stats">${keys.map(k=>`<span>${k} = <b>${s[k]??"—"}</b></span>`).join("")}</div>`:"";
    return `<section class="sc-schedule" data-source-line="${v.line}">
      <header><strong>${title}</strong>${examples(m,t)}</header>${stats}
      ${chart(m,row,t,debug,trial)}
      ${m.compressed?`<small class="sc-scale">${t("Các mốc cách đều để dễ so sánh.","Time markers are evenly spaced for comparison.")}</small>`:""}
      <div class="sc-status" role="status">${trial?prediction(m,trial,t):message(m,row,t)}</div>
    </section>`;
  }

  function center(root) {
    const scroll=root.querySelector(".sc-scroll"), el=scroll?.querySelector("[data-focus]");
    if (el) scroll.scrollLeft+=el.getBoundingClientRect().left-scroll.getBoundingClientRect().left+(el.offsetWidth-scroll.clientWidth)/2;
  }
  function lesson(trace) {
    const m=model(trace),trial={selected:new Set(),checked:false,pick:null};
    return {
      frames:m.frames,snapToMilestones:true,
      goal:t=>m.free?t("Mỗi thanh là một ca <b>bận</b>. Tìm cột trống ở tất cả các hàng.",
        "Bars show <b>busy</b> shifts. Find columns clear across every row."):
        t(`A và B cần cùng <b>rảnh ${m.duration} phút</b> liên tục.`,
          `Bars show <b>availability</b>. A and B need <b>${m.duration} minutes</b> together.`),
      board(frame,guess,language){return scene(m,m.rows[frame.index],text(language),false,frame.kind==="predict"?trial:null);},
      move(value){
        if (!m.free) {trial.pick=String(value);return;}
        trial.checked=value==="check";
        if (!trial.checked) {
          const n=Number(value);
          if (trial.selected.has(n)) trial.selected.delete(n);
          else trial.selected.add(n);
        }
      },
      reset(){trial.selected.clear();trial.checked=false;trial.pick=null;},
      center(root){
        center(root);
        const pick=root.querySelector('.sc-pick[aria-pressed="true"]');
        if (pick) {
          const scroll=root.querySelector(".sc-scroll");
          scroll.scrollLeft+=pick.getBoundingClientRect().left-scroll.getBoundingClientRect().left+(pick.offsetWidth-scroll.clientWidth)/2;
        }
      },
    };
  }
  function debug(step) {
    const host=document.getElementById("treeView"),m=model(steps);
    host.innerHTML=scene(m,m.rows[stepIndex],text(lang),true);
    center(host);
  }
  const panel=document.getElementById("vizPanel");
  panel.addEventListener("click",event=>{
    const button=event.target.closest("[data-sc-jump]");
    if (!button) return;
    stopPlay();
    stepIndex=Number(button.dataset.scJump);
    renderStep();
  });
  panel.addEventListener("change",event=>{
    const el=event.target;
    if (!el.matches("[data-sc-case]")) return;
    stopPlay();
    document.getElementById("arrInput").value=JSON.stringify(presets[el.dataset.id][Number(el.value)][0]);
    runViz();
  });
  return {lesson,debug};
})();
