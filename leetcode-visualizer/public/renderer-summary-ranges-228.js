"use strict";

window.summaryRanges228 = (() => {
  const presets = [
    [[0,1,2,4,5,7], "Ví dụ 1", "Example 1"],
    [[0,2,3,4,6,8,9], "Ví dụ 2", "Example 2"],
    [[-3,-2,-1,0,3], "Qua số 0", "Across zero"],
    [[2,3,4,5], "Liên tiếp", "One run"],
    [[1,3,6,8], "Rời nhau", "All separate"],
    [[7], "Một số", "One number"],
    [[], "Mảng rỗng", "Empty array"],
  ];
  const text = language => (vi,en) => language === "vi" ? vi : en;
  const view = step => step.sweepStudyView;
  const cache = new WeakMap();
  const scissors = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round"><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/>
    <path d="M8 16 20 3M16 16 4 3"/></svg>`;
  const chip = (state,label) => `<b class="sr-chip" data-study-state="${state}">${label}</b>`;

  // The same Python comparison and append events drive both modes and all seeks.
  function model(trace) {
    if (cache.has(trace)) return cache.get(trace);
    const nums = view(trace[0]).original.nums;
    const frames = [{kind:"predict",index:0}], comparisons = [], groups = [];
    let left = null;
    const rows = trace.map((step,index)=>{
      const v = view(step), {source,state,final} = v, {i} = state;
      let kind = "init";
      if (final) kind = "result";
      else if (source.startsWith("start =")) {
        left = i;
        kind = "start";
      } else if (source.startsWith("while i +") && v.branch) kind = "hasNext";
      else if (source.startsWith("while i +") || source.startsWith("if nums[")) {
        comparisons[i] = index;
        kind = "compare";
      } else if (source === "break") kind = "split";
      else if (source.startsWith("end =")) kind = "end";
      else if (source.startsWith("if start")) kind = "format";
      else if (source.startsWith("result.append")) {
        groups.push({left,right:i,index});
        kind = "save";
      } else if (source === "i += 1" && left !== null) kind = "extend";
      else if (i != null) kind = "next";
      if (["compare","save","result"].includes(kind)) frames.push({kind,index});
      const row = {v,index,kind,left};
      if (kind === "save") left = null;
      return row;
    });
    const data = {nums,frames,comparisons,groups,rows};
    cache.set(trace,data);
    return data;
  }

  function examples(nums,t) {
    const selected = presets.findIndex(([values])=>String(values)===String(nums));
    return `<select data-sr-case aria-label="${t("Đổi ví dụ","Change example")}">
      ${selected < 0 ? `<option selected disabled hidden>${t("Tùy chỉnh","Custom")}</option>` : ""}
      ${presets.map(([input,vi,en],i)=>`<option value="${i}" data-preview="[${input.join(",")}]" ${i===selected?"selected":""}>${t(vi,en)}</option>`).join("")}
    </select>`;
  }

  function strip(m,row,trial,t,debug) {
    const {nums,groups,comparisons} = m;
    if (!nums.length) return `<div class="sr-empty">[ ]</div>`;
    const {v,index,kind,left} = row, {i} = v.state;
    const comparing = kind === "compare" || kind === "split";
    const saved = groups.filter(group=>group.index<=index);
    const through = saved.at(-1)?.right ?? -1;
    const bands = [];
    const band = (a,b,state,label) => bands.push(
      `<div class="sr-band" data-study-state="${state}" style="grid-column:${2*a+1}/${2*b+2}"><span>${label}</span></div>`);
    let first = 0;
    const tiles = nums.map((n,j)=>{
      const focus = j===i, next = comparing && j===i+1;
      const state = j<=through ? "visited" : focus ? "current" :
        next ? (kind==="split" || v.branch?"invalid":"correct") : left!==null && j>=left && j<i ? "correct" : "";
      const tag = debug ? "button" : "div";
      const attrs = debug ? `type="button" data-sr-jump="${comparisons[j]}" aria-label="${t("Xét số","Inspect")} ${n}"` : "";
      const pointer = debug ? "i" : "↓";
      const tile = `<${tag} class="sr-tile" ${attrs} data-study-state="${state}" ${focus?"data-current":""}>
        <small>${focus?pointer:next?(debug?"i+1":t("kế","next")):j}</small><strong>${n}</strong>
      </${tag}>`;
      const last = j===nums.length-1;
      if (trial) {
        const cut = trial.cuts.has(j);
        const correct = last || cut === (nums[j+1]!==n+1);
        if (cut || last) {
          const consecutive = n-nums[first]===j-first;
          const status = trial.checked ? (consecutive && correct ? "correct":"invalid") : "current";
          band(first,j,status,!consecutive?"?":first===j?n:`${nums[first]} → ${n}`);
          first = j+1;
        }
        if (last) return tile;
        return tile+`<button class="sr-cut" type="button" data-picture-move="${j}" aria-pressed="${cut}"
          aria-label="${t("Ngắt giữa","Split between")} ${n} ${t("và","and")} ${nums[j+1]}"
          data-study-state="${trial.checked?(correct?"correct":"invalid"):cut?"current":""}">${scissors}</button>`;
      }
      if (last) return tile;
      const tested = comparisons[j]<=index, gap = tested && nums[j+1]!==n+1;
      const tone = !tested ? "" : gap ? "invalid" : j<=through ? "visited" : "correct";
      return tile+`<span class="sr-link" data-study-state="${tone}">${gap?scissors:tested?"+1":"···"}</span>`;
    }).join("");
    if (!trial) {
      saved.forEach(({left:a,right:b},k)=>band(a,b,v.final?"best":"visited",v.state.result[k].replace("->"," → ")));
      if (left!==null && kind!=="save") band(left,i,"current",left===i?nums[i]:`${nums[left]} → ${nums[i]}`);
    }
    const digits = Math.max(...nums.map(n=>String(n).length));
    return `<div class="sr-scroll"><div class="sr-strip" style="--count:${nums.length-1};--digits:${digits}">
      ${tiles}${bands.join("")}</div></div>`;
  }

  function message(m,row,t) {
    const {kind,v} = row, {nums} = m, {i,start,end,result} = v.state;
    switch(kind) {
      case "init": return t("Bắt đầu với kết quả rỗng","Start with an empty list");
      case "next": return i<nums.length ? t("Xét số tiếp theo","Read the next number")+" "+chip("current",nums[i]) : t("Hết mảng","End of array");
      case "start": return t("Mở nhóm tại","Start a run at")+" "+chip("current",start);
      case "hasNext": return t("Còn số tiếp theo","Next number")+" "+chip("current",nums[i+1]);
      case "split": return t("Dừng nhóm trước","Stop the run before")+" "+chip("invalid",nums[i+1]);
      case "compare":
        if (i+1===nums.length) return t("Đã đến cuối mảng · Chốt nhóm","End of array · Close the run");
        return chip(v.branch?"invalid":"correct",`${nums[i]} + 1 ${v.branch?"≠":"="} ${nums[i+1]}`)
          + (v.branch?t("Ngắt tại đây","Split here"):t("Nối tiếp","Extend"));
      case "extend": return t("Nối thêm","Include")+" "+chip("correct",nums[i]);
      case "end": return t("Kết thúc tại","End at")+" "+chip("current",end);
      case "format": return chip("current",`${start} ${v.branch?"=":"≠"} ${end}`)
        + (v.branch?t("Một số","Single number"):t("Một khoảng","Range"));
      case "save": return t("Đã lưu","Saved")+" "+chip("visited",result.at(-1));
      case "result": return chip("best",t("Số nhóm","Runs")+" · "+result.length);
    }
  }

  function quiz(m,trial,t) {
    if (m.nums.length<2) {
      return [0,1].map(k=>`<button data-picture-move="${k}" aria-pressed="${trial.pick===k}">${k}</button>`).join("")
        + (trial.pick===null ? "" : trial.pick===m.groups.length ? chip("correct",t("✓ Chính xác","✓ Correct")) : chip("invalid",t("Thử lại","Try again")));
    }
    const correct = m.nums.slice(1).every((n,i)=>trial.cuts.has(i)===(n!==m.nums[i]+1));
    const feedback = correct ? chip("correct",t("✓ Chính xác","✓ Correct")) :
      chip("invalid",t("Thử lại ở dấu kéo đỏ","Try the red scissors again"));
    return (trial.checked ? feedback : t("Chạm vào kéo để tách hoặc nối.","Tap scissors to split or join.")) +
      `<button data-picture-move="check">${t("Kiểm tra","Check")}</button>`;
  }

  function scene(m,row,t,trial=null,debug=false) {
    const {v} = row, {state} = v;
    const title = trial ? (m.nums.length<2?t("Có mấy nhóm?","How many runs?"):t("Ngắt dãy ở đâu?","Where would you split?")) :
      v.final ? t("Kết quả","Result") : t("Gom các số liên tiếp","Group consecutive numbers");
    const stats = debug ? `<div class="sr-stats">${["i","start","end"].map(name=>
      `<span>${name} = <b>${state[name]??"—"}</b></span>`).join("")}</div>` : "";
    const result = debug || v.final ? `<div class="sr-output"><small>${debug?"result":t("Đầu ra","Output")}</small>
      <code>${JSON.stringify(state.result).replaceAll('","','", "')}</code></div>` : "";
    return `<section class="sr228" data-source-line="${v.line}">
      <header><strong>${title}</strong>${examples(m.nums,t)}</header>${stats}
      ${strip(m,row,trial,t,debug)}
      <div class="sr-message" role="status">${trial?quiz(m,trial,t):message(m,row,t)}</div>${result}
    </section>`;
  }

  function center(root,focus) {
    const scroller = root.querySelector(".sr-scroll");
    const button = focus!=null && root.querySelector(`[data-picture-move="${focus}"]`);
    if (button) button.focus({preventScroll:true});
    if (!scroller) return;
    const target = button && scroller.contains(button) ? button : scroller.querySelector("[data-current]");
    if (target) scroller.scrollLeft = target.offsetLeft+(target.offsetWidth-scroller.clientWidth)/2;
  }

  function lesson(trace) {
    const m = model(trace), trial = {cuts:new Set(),checked:false,pick:null};
    let focus = null;
    return {
      frames:m.frames, snapToMilestones:true,
      goal:t=>t("Gom các số cách nhau đúng <b>1</b>. Số đứng riêng giữ nguyên.",
        "Group numbers exactly <b>1</b> apart. Keep single numbers as they are."),
      board(frame,guess,language) {
        return scene(m,m.rows[frame.index],text(language),frame.kind==="predict"?trial:null);
      },
      move(value) {
        focus = value;
        trial.checked = value==="check";
        if (trial.checked) return;
        const j = Number(value);
        if (m.nums.length<2) trial.pick = j;
        else if (trial.cuts.has(j)) trial.cuts.delete(j);
        else trial.cuts.add(j);
      },
      reset() { trial.cuts.clear(); trial.checked=false; trial.pick=null; focus=null; },
      center(root) { center(root,focus); focus=null; },
    };
  }

  function debug(step) {
    const host = document.getElementById("treeView"), m = model(steps);
    host.innerHTML = scene(m,m.rows[stepIndex],text(lang),null,true);
    center(host);
  }

  const panel = document.getElementById("vizPanel");
  panel.addEventListener("click",event=>{
    const target = event.target.closest("[data-sr-jump]");
    if (!target) return;
    stopPlay();
    stepIndex = Number(target.dataset.srJump);
    renderStep();
  });
  panel.addEventListener("change",event=>{
    if (!event.target.matches("[data-sr-case]")) return;
    stopPlay();
    document.getElementById("arrInput").value = JSON.stringify(presets[Number(event.target.value)][0]);
    runViz();
  });
  return {lesson,debug};
})();
