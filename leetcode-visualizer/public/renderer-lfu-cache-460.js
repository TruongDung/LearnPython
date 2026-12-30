"use strict";

window.lfu460 = (() => {
  const presets = [
    [2,"put(1,1);put(2,2);get(1);put(3,3);get(2);get(3);put(4,4);get(1);get(3);get(4)","Ví dụ 1","Example 1"],
    [2,"put(1,10);put(2,20);put(3,30);get(1);get(2)","Cùng tần suất","Tie break"],
    [2,"put(1,10);put(2,20);put(1,99);put(3,30);get(1);get(2)","Ghi đè","Update"],
    [3,"put(5,50);put(7,70);put(9,90);get(7);get(9);get(7);put(3,30)","Ba hàng","Three rows"],
    [1,"put(4,8);get(4);put(6,9);get(4)","Một chỗ","One slot"],
    [0,"put(1,10);get(1)","Sức chứa 0","Zero capacity"],
  ];
  const text = language => (vi,en) => language==="vi"?vi:en;
  const badge = (state,label) => `<b class="lc-badge" data-study-state="${state}">${label}</b>`;
  const view = step => step.lfuCacheView;
  const cache = new WeakMap();

  function model(trace) {
    if (cache.has(trace)) return cache.get(trace);
    const {operations,capacity} = view(trace[0]);
    const ops = operations.map(op=>({...op}));
    const frames = [{kind:"start",index:0}];
    trace.forEach((step,index)=>{
      const v=view(step), op=ops[v.opIndex];
      if (!op) return;
      op.first ??= index;
      if (v.source.startsWith("if len(") && v.branch) {
        op.check = index;
        frames.push({index,kind:"predict"});
      }
      if (v.source.includes(".popitem(")) {
        op.victim = v.old;
        op.pop = index;
        frames.push({index,kind:"pop"});
      }
      if (v.scope==="_touch") op.from=v.f;
      if (v.complete) {
        op.last=index;
        op.output=v.output;
        frames.push({index,kind:step.final?"result":"complete"});
      }
    });
    if (!ops.length) frames.push({index:trace.length-1,kind:"result"});
    const input=ops.map(op=>op.label.replaceAll(" ","")).join(";");
    const preset=presets.findIndex(([n,s])=>n===capacity && s===input);
    const data={ops,frames,preset};
    cache.set(trace,data);
    return data;
  }

  function examples(m,t) {
    return `<span class="lc-example"><select data-lc-case aria-label="${t("Đổi ví dụ","Change example")}">
      ${m.preset<0?`<option selected disabled hidden>${t("Tùy chỉnh","Custom")}</option>`:""}
      ${presets.map(([capacity,ops,vi,en],i)=>`<option value="${i}" data-preview="cap=${capacity} · ${ops.split(";").length} ops" ${i===m.preset?"selected":""}>${t(vi,en)}</option>`).join("")}
    </select></span>`;
  }

  function timeline(m,v,index,debug,t) {
    const tag = debug?"button":"div";
    const items = m.ops.map((op,k)=>{
      const current = k===v.opIndex;
      const done = index>=op.last;
      const result = done && op.type==="get" ? ` → ${op.output}` : "";
      const state = current ? "current" : done ? "visited" : "";
      return `<${tag} class="lc-op" ${current?"data-current":""} data-study-state="${state}"
        ${debug?`type="button" data-lc-jump="${op.first}"`:""}>
        <small>${k+1}</small>${op.label}${result}</${tag}>`;
    }).join("");
    return `<div class="lc-ops" aria-label="${t("Thao tác","Operations")}">${items}</div>`;
  }

  function card(entry,state,quiz,selected,t) {
    const tag=quiz?"button":"div";
    const attrs=quiz?`type="button" data-picture-move="${entry.key}" aria-pressed="${selected}"`:"";
    return `<${tag} class="lc-card" data-study-state="${state}" ${attrs}>
      <strong>${t("Khóa","Key")} ${entry.key}</strong><small>${t("Giá trị","Value")} ${entry.value}</small>
    </${tag}>`;
  }

  function board(v,op,t,quiz,pick) {
    const items = new Map(v.entries.map(entry=>[entry.key,entry]));
    const rows = v.groups.filter(group=>!quiz || group.keys.length).map(({freq,keys})=>{
      const cards = keys.map(key=>{
        const selected=pick===key, entry=items.get(key);
        items.delete(key);
        const state = quiz ? selected ? (key===op.victim?"correct":"invalid") : "visited" :
          op?.key===key ? (v.complete?"correct":"current") : "visited";
        return card(entry,state,quiz,selected,t);
      }).join('<span class="lc-arrow">→</span>');
      return `<div class="lc-row" ${keys.includes(op?.key)?"data-active":""}>
        <div class="lc-count"><strong>${freq}×</strong>${freq===v.minFreq?"<small>min</small>":""}</div>
        <div class="lc-cards">${cards||"∅"}</div>
      </div>`;
    }).join("");
    const pending = [...items.values()].map(entry=>card(entry,entry.key===v.old?"invalid":"current",false,false,t)).join("");
    const loose = pending ? `<div class="lc-row" data-active>
      <span>${t("Đang xử lý","In transit")}</span><div class="lc-cards">${pending}</div></div>`:"";
    const empty = rows || loose ? "" : `<div class="lc-empty">${Array.from({length:Math.min(4,v.capacity)},()=>"<i>＋</i>").join("")}
      ${v.capacity>4?`+${v.capacity-4}`:v.capacity===0?"∅":""}</div>`;
    return `<div class="lc-board">
      <div class="lc-labels"><span>${t("Lượt dùng","Uses")}</span><span>${t("Cũ nhất","Oldest")} <i></i> → ${t("Mới nhất","Newest")}</span></div>
      <div class="lc-rows">${rows}${loose}${empty}</div>
    </div>`;
  }

  function status(v,op,index,t,quiz,pick) {
    if (!op) return t("Sức chứa","Capacity")+badge("current",v.capacity);
    if (quiz) {
      if (pick==null) return t("Chạm vào khóa sẽ bị loại.","Tap the key to evict.");
      const tied = v.groups.find(g=>g.freq===v.minFreq).keys.length>1;
      const why = tied?t("Cùng tần suất · chọn bên trái","Tie · choose the leftmost key"):
        t("Chọn hàng ít lượt nhất","Choose the lowest frequency");
      return (pick===op.victim?badge("correct","✓ "+pick):badge("invalid","× "+pick))+why;
    }
    if (v.complete) {
      const miss = v.source==="return -1";
      const out = op.type==="get" ? badge(miss?"invalid":"best",`${op.label} → ${v.output}`) : "";
      if (!v.capacity) return t("Không có chỗ lưu","No storage space")+out;
      if (miss) return t("Không tìm thấy","Not found")+out;
      if (op.from!=null) return badge("correct",`${op.from}× → ${op.from+1}×`)+out+
        (op.type==="put"?t("Đã cập nhật","Updated"):"");
      return (op.victim!=null?badge("invalid",`− ${op.victim}`):"")+badge("correct",`+ ${op.key}`)+t("Bắt đầu ở 1×","Starts at 1×");
    }
    if (index===op.pop) return badge("invalid",t("Loại khóa ","Evict key ")+v.old);
    if (v.branch!=null) return badge("current",v.branch?"True":"False");
    if (v.scope==="_touch") return badge("current",`${v.f}× → ${v.f+1}×`);
    if (v.source.startsWith("bucket =")) return t("Lấy hàng có ít lượt dùng nhất","Select the least-used row");
    if (v.source.startsWith("del ")) return t("Xóa khỏi","Remove from")+" "+v.source.slice(4).split("[")[0];
    return badge("current",`${t("Khóa","Key")} ${op.key}`);
  }

  function scene(m,step,index,t,debug,pick=null) {
    const v=view(step), op=m.ops[v.opIndex], quiz=!debug && index===op?.check;
    const title = quiz?t(`${op.label} · Loại khóa nào?`,`${op.label} · Which key goes?`):
      step.final?t("Bộ nhớ cuối cùng","Final cache"):op?.label??`LFUCache(${v.capacity})`;
    const stats = `<div class="lc-stats"><span>${t("Đã dùng","Used")} <b>${v.size} / ${v.capacity}</b></span>
      <span>${debug?"min_freq":t("Ít nhất","Minimum")} <b>${v.minFreq??"—"}</b></span>
      ${debug && op?`<span>key <b>${op.key}</b></span>`:""}</div>`;
    const reads = step.final?m.ops.filter(o=>o.type==="get").map(o=>o.output):[];
    return `<section class="lc460" data-source-line="${v.line}">
      <header><strong>${title}</strong>${examples(m,t)}</header>
      ${timeline(m,v,index,debug,t)}${stats}${board(v,op,t,quiz,pick)}
      <div class="lc-status" role="status">${status(v,op,index,t,quiz,pick)}</div>
      ${reads.length?`<div class="lc-reads">get → ${badge("best",`[${reads.join(", ")}]`)}</div>`:""}
    </section>`;
  }

  function center(root) {
    for (const selector of [".lc-op[data-current]",".lc-card[data-study-state='current']", ".lc-card[data-study-state='correct']"]) {
      const target=root.querySelector(selector);
      if (target) {
        const list=target.parentElement;
        list.scrollLeft=target.offsetLeft+(target.offsetWidth-list.clientWidth)/2;
      }
    }
    const row=root.querySelector(".lc-row[data-active]");
    if (row) row.parentElement.scrollTop=row.offsetTop+(row.offsetHeight-row.parentElement.clientHeight)/2;
  }

  function lesson(trace) {
    const m=model(trace), picks=new Map();
    let current;
    return {
      frames:m.frames, snapToMilestones:true,
      goal:t=>t("Khi đầy, loại khóa <b>ít dùng nhất</b>. Nếu hòa, loại khóa có <b>lần dùng cuối sớm nhất</b>.",
        "Evict the <b>least used</b> key when full. Break ties by <b>least recent use</b>."),
      board(frame,guess,language) {
        current=frame.index;
        return scene(m,trace[current],current,text(language),false,picks.get(current));
      },
      move(value) { picks.set(current,Number(value)); },
      reset() { picks.clear(); },
      center(root) {
        center(root);
        root.querySelector(".lc-card[aria-pressed=true]")?.focus({preventScroll:true});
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
    const target=event.target.closest("[data-lc-jump]");
    if (!target) return;
    stopPlay();
    stepIndex=Number(target.dataset.lcJump);
    renderStep();
  });
  panel.addEventListener("change",event=>{
    if (!event.target.matches("[data-lc-case]")) return;
    stopPlay();
    const [capacity,input]=presets[Number(event.target.value)];
    document.getElementById("param-capacity").value=capacity;
    document.getElementById("arrInput").value=input;
    runViz();
  });
  return {lesson,debug};
})();
