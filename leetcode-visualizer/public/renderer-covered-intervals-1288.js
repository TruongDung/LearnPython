"use strict";

window.coveredIntervals1288 = (() => {
  const presets = [
    ["1,4;3,6;2,8","Ví dụ 1","Example 1"],
    ["2,4;2,8;2,6","Trùng điểm đầu","Same start"],
    ["4,7;1,7;2,5","Trùng điểm cuối","Same end"],
    ["1,4;3,6;5,8","Giao một phần","Partial overlap"],
    ["3,7;1,9;4,6;2,8","Lồng nhau","Nested"],
  ];
  const text = language => (vi,en) => language === "vi" ? vi : en;
  const view = step => step.covered1288View;
  // Spreadsheet-style labels stay compact for inputs longer than 26 rows.
  const name = id => (id < 26 ? "" : name(Math.floor(id/26)-1)) + String.fromCharCode(65+id%26);
  const pair = ([l,r]) => `[${l}, ${r})`;
  const badge = (state,html) => `<strong class="ci-badge" data-study-state="${state}">${html}</strong>`;
  const cache = new WeakMap();

  // One shared axis and a stable row identity across prediction, sort and scan.
  // Record the actual Python events so jumping backwards needs no replay.
  function model(trace) {
    if (cache.has(trace)) return cache.get(trace);
    const {original,order} = view(trace[0]);
    const rows = original.map(([left,right],id)=>({id,left,right}));
    const frames = [{kind:"predict",index:0}];
    trace.forEach((step,index)=>{
      const v = view(step);
      if (v.action === "compare") rows[v.current].compare = index;
      if (v.action === "drop" || v.action === "keep") {
        rows[v.current].decision = index;
        rows[v.current].cover = v.action === "drop" ? v.owner : null;
      }
      if (["sort","compare","drop","extend","result"].includes(v.action)) {
        frames.push({kind:v.action,index});
      }
    });
    const points = [...new Set(original.flat())].sort((a,b)=>a-b);
    const min = points[0], span = points.at(-1)-min;
    // Avoid invisible short intervals when one coordinate is an outlier.
    const compressed = points.some((n,i)=>i && (n-points[i-1])/span < 0.035);
    const positions = new Map(points.map((n,i)=>[n,100*(compressed ? i/(points.length-1) : (n-min)/span)]));
    const ticks = [min];
    for (const value of points.slice(1,-1)) {
      const pos = positions.get(value);
      const space = Math.max(13, 5*String(value).length);
      if (pos - positions.get(ticks.at(-1)) >= space && pos <= 100-space) ticks.push(value);
    }
    ticks.push(points.at(-1));
    const data = {rows,original,order,frames,compressed,positions,ticks,
      key:original.map(iv=>iv.join(",")).join(";"),answer:view(trace.at(-1)).result};
    cache.set(trace,data);
    return data;
  }

  function examples(m,t) {
    const selected = presets.findIndex(([key])=>key===m.key);
    return `<select data-ci-case aria-label="${t("Đổi ví dụ","Change example")}">
      ${selected<0 ? `<option selected disabled hidden>${t("Tùy chỉnh","Custom")}</option>` : ""}
      ${presets.map(([input,vi,en],i)=>`<option value="${i}" data-preview="${input.replaceAll(";", " · ")}" ${i===selected?"selected":""}>${t(vi,en)}</option>`).join("")}
    </select>`;
  }

  function chart(m,v,index,t,trial,debug) {
    const pos = n=>m.positions.get(n);
    const axis = m.ticks.map(n=>`<span style="left:${pos(n)}%"><b>${n}</b></span>`).join("");
    const bound = v.owner === null ? "" :
      `<i class="ci-bound" style="left:${pos(v.maxEnd)}%"></i>`;
    const order = v.action==="init" ? m.rows.map(r=>r.id) : m.order;
    const tag = trial || debug ? "button" : "div";
    const rows = order.map(id=>{
      const row = m.rows[id], current = id===v.current;
      const decided = row.decision<=index, selected = trial?.selected.has(id);
      const witness = current && v.previous!==null ? m.rows[v.previous] : null;
      let state = "", symbol = "";
      if (trial) {
        if (selected) {state="current"; symbol="×";}
      } else if (decided && row.cover!==null) {state="invalid"; symbol="×";}
      else if (decided) {state=id===v.owner && !current && v.result===null ? "visited":"correct"; symbol="✓";}
      else if (current) {state="current"; symbol="?";}
      const label = `${name(id)} ${pair(m.original[id])}`;
      const attrs = trial ? `type="button" data-picture-move="${id}" aria-pressed="${selected}" aria-label="${label}"` :
        debug ? `type="button" data-ci-jump="${row.compare}" aria-label="${t("So sánh","Compare")} ${label}"` : "";
      const span = (r,cls)=>`<i class="${cls}" style="left:${pos(r.left)}%;width:${pos(r.right)-pos(r.left)}%"></i>`;
      return `<${tag} class="ci-row" data-ci-id="${id}" ${attrs} data-study-state="${state}" ${current?"data-current":""}>
        <span class="ci-id">${name(id)}</span><span class="ci-range">${pair(m.original[id])}</span>
        <span class="ci-track">${witness ? span(witness,"ci-shadow") : ""}${span(row,"ci-segment")}${bound}</span>
        <strong aria-hidden="true">${symbol}</strong>
      </${tag}>`;
    }).join("");
    return `<div class="ci-plot" ${m.compressed ? "data-compressed" : ""}>
      <div class="ci-axis"><span>${m.compressed?t("Thứ tự","Order"):t("Mốc","Axis")}</span><div>${axis}</div></div>
      ${rows}
    </div>`;
  }

  function summary(m,v,t,debug) {
    const id = v.current, prev = v.previous, row = m.rows[id];
    switch(v.action) {
      case "init": return t("Mỗi hàng là một đoạn.","Each row represents one interval.");
      case "sort": {
        const tied = m.order.find((id,i)=>i>0 && m.rows[m.order[i-1]].left===m.rows[id].left);
        if (tied!==undefined) {
          const group = m.order.filter(id=>m.rows[id].left===m.rows[tied].left);
          return `${badge("visited",group.slice(0,5).map(name).join(" → ")+(group.length>5?" …":""))}
          ${t("Cùng điểm đầu, đoạn dài đứng trước.","Same start, longer interval first.")}`;
        }
        return `${t("Điểm đầu tăng dần","Increasing starts")} ${badge("visited",m.order.slice(0,6).map(id=>name(id)).join(" → ")+(m.order.length>6?" …":""))}`;
      }
      case "limit": return badge("visited","max_end = −∞");
      case "visit": return badge("current",name(id)+" "+pair(m.original[id]));
      case "compare": {
        if (debug) return `<code>${row.right} ≤ ${v.maxEnd}</code> → ${badge(v.branch ? "invalid":"correct", v.branch ? "True · continue" : "False · kept + 1")}`;
        if (prev===null) return t("Chưa có đoạn nào đứng trước.","No earlier interval yet.");
        const old = m.rows[prev];
        return `${badge("visited",name(prev)+" "+pair(m.original[prev]))}
          ${badge("current",name(id)+" "+pair(m.original[id]))}
          <span>${row.right} ≤ ${old.right} ?</span>`;
      }
      case "drop": return `${badge("invalid","× "+t("Bỏ ","Drop ")+name(id))}
        <span>${name(id)} ${t("nằm trong","is inside")} ${name(prev)}</span>
        <span>${m.rows[prev].left} ≤ ${row.left} · ${row.right} ≤ ${m.rows[prev].right}</span>`;
      case "keep":
      case "extend": return `${badge("correct","✓ "+t("Giữ ","Keep ")+name(id))}
        ${prev===null ? t("Đoạn đầu tiên","First interval") :
          `<span>${row.right} &gt; ${m.rows[prev].right} · ${t("Vượt biên phải","Extends farther")}</span>`}`;
      case "done": return t("Đã xét hết các đoạn.","All intervals scanned.");
      case "result": return `${badge("best",t(`Còn ${v.result} đoạn`,`Remaining · ${v.result}`))}
        <span>${t("Đã bỏ","Removed")} · ${m.rows.length-v.result}</span>`;
    }
  }

  function scene(m,v,index,t,trial=null,debug=false) {
    const title = trial ? t("Chọn đoạn bị bao phủ","Select covered intervals") :
      v.action==="sort" ? t("Sắp xếp","Sort") : v.result!==null ? t("Kết quả","Result") :
      v.current!==null ? t("Xét đoạn ","Inspect ")+name(v.current) : t("Các đoạn","Intervals");
    const facts = trial ? "" : `<div class="ci-stats">
      ${badge("visited",`${debug?"max_end":t("Biên phải","Right edge")} = ${v.maxEnd??"—"}`)}
      ${badge("correct",`${debug?"kept":t("Đã giữ","Kept")} = ${v.kept}`)}
      </div>`;
    let message = "";
    if (trial) {
      const correct = m.rows.every(r=>trial.selected.has(r.id)===(r.cover!==null));
      message = trial.checked ? badge(correct?"correct":"invalid",correct?t("✓ Chính xác","✓ Correct"):
        t("Chưa đúng. Kiểm tra cả hai đầu.","Check both endpoints and try again.")) :
        t("Chạm vào từng đoạn để chọn hoặc bỏ chọn.","Tap a row to select or deselect it.");
      message += `<button data-picture-move="check">${t("Kiểm tra","Check")}</button>`;
    } else message = summary(m,v,t,debug);
    const scale = m.compressed ? `<small class="ci-scale">${t("Các mốc cách đều để dễ so sánh.","Endpoints spaced evenly for comparison.")}</small>` : "";
    return `<header class="ci-head"><strong>${title}</strong>${examples(m,t)}</header>
      ${facts}${chart(m,v,index,t,trial,debug)}${scale}
      <div class="ci-summary" role="status">${message}</div>`;
  }

  function center(root) {
    const plot = root.querySelector(".ci-plot"), current = plot?.querySelector("[data-current]");
    if (current) plot.scrollTop = current.offsetTop - (plot.clientHeight-current.offsetHeight)/2;
  }
  function lesson(trace) {
    const m = model(trace), trial={selected:new Set(),checked:false};
    let focus = null;
    return {
      frames:m.frames, snapToMilestones:true,
      goal:t=>t("Bỏ các đoạn <b>nằm trọn trong đoạn khác</b>. Còn lại bao nhiêu đoạn?",
        "Remove intervals <b>fully inside another</b>. How many remain?"),
      board(frame,guess,language) {
        const v = view(trace[frame.index]);
        return `<section class="ci1288" data-source-line="${v.line}">
          ${scene(m,v,frame.index,text(language),frame.kind==="predict"?trial:null)}</section>`;
      },
      move(value) {
        focus = value;
        trial.checked = value==="check";
        if (!trial.checked) {
          const id = Number(value);
          if (trial.selected.has(id)) trial.selected.delete(id);
          else trial.selected.add(id);
        }
      },
      reset() { trial.selected.clear(); trial.checked=false; focus=null; },
      center(root) {
        center(root);
        if (focus===null) return;
        const target = root.querySelector(`[data-picture-move="${focus}"]`);
        target?.focus({preventScroll:true});
        if (target?.classList.contains("ci-row")) target.parentElement.scrollTop = target.offsetTop - 100;
        focus=null;
      },
    };
  }

  function debug(step) {
    const host = document.getElementById("treeView"), v=view(step), t=text(lang);
    const jumps = [["drop",t("Bỏ","Drop")],["extend",t("Dời biên","Extend")],["result",t("Kết quả","Result")]];
    const buttons = jumps.map(([action,title])=>{
      const next = steps.findIndex((s,i)=>i>stepIndex && view(s).action===action);
      return `<button data-ci-jump="${next}" ${next<0?"disabled":""}>${title} ↗</button>`;
    }).join("");
    host.innerHTML = `<section class="ci1288" data-source-line="${v.line}">
      ${scene(model(steps),v,stepIndex,t,null,true)}
      <div class="ci-jumps">${buttons}</div></section>`;
    center(host);
  }

  const panel = document.getElementById("vizPanel");
  panel.addEventListener("click",event=>{
    const button = event.target.closest("[data-ci-jump]");
    if (!button || button.disabled) return;
    stopPlay();
    stepIndex = Number(button.dataset.ciJump);
    renderStep();
  });
  panel.addEventListener("change",event=>{
    if (!event.target.matches("[data-ci-case]")) return;
    stopPlay();
    document.getElementById("arrInput").value=presets[Number(event.target.value)][0];
    runViz();
  });
  return {lesson,debug};
})();
