"use strict";

window.flightBookings1109 = (() => {
  const presets = [
    [5,[[1,2,10],[2,3,20],[2,5,25]],"Ví dụ 1","Example 1"],
    [2,[[1,2,10],[2,2,15]],"Ví dụ 2","Example 2"],
    [5,[[1,5,12],[3,3,8]],"Một chuyến lẻ","Single stop"],
    [5,[[1,2,5],[4,5,15]],"Chuyến trống","Empty flight"],
    [4,[[1,2,20],[3,4,20]],"Bù trừ","Cancellation"],
    [1,[[1,1,10],[1,1,10]],"Trùng lượt đặt","Duplicate bookings"],
  ];
  const tone = state => state ? `data-study-state="${state}"` : "";
  const tr = language => (vi,en) => language==="vi" ? vi : en;
  const letter = k => String.fromCharCode(65+k);
  const signed = x => x>0 ? "+"+x : String(x);
  const badge = (state,label) => `<b class="fb-badge" data-study-state="${state}">${label}</b>`;
  const plane = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor"
    d="M21 15v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8l-8 5v2l8-2.5V18l-2.5 1.7V22l4-1 4 1v-2.3L13 18v-5.5z"/></svg>`;
  const view = step => step.sweepStudyView;
  const cache = new WeakMap();

  // Keep a separate visit for each booking, including repeated identical triples.
  function model(trace) {
    if (cache.has(trace)) return cache.get(trace);
    const {bookings,n} = view(trace[0]).original;
    const answer = view(trace.at(-1)).answer;
    const peak = Math.max(...answer), target = answer.indexOf(peak);
    const amounts = bookings.filter(([a,b])=>a<=target+1 && b>=target+1).map(b=>b[2]);
    const unit = amounts[0] ?? 1;
    const choices = [...new Set([peak,peak-unit,...answer,peak+unit,0,1,2].filter(x=>x>=0))]
      .slice(0,3).sort((a,b)=>a-b);
    const frames = [{index:0,kind:"predict"}], tickets = [], flights = [];
    let booking = -1;
    const rows = trace.map((step,index)=>{
      const v = view(step), {state:s,source,branch} = v;
      let kind = "init", col = null, lane = null;
      if (source.startsWith("for start") && branch) {
        kind = "book";
        tickets[++booking] = index;
        lane = booking;
        col = s.start-1;
      } else if (source.startsWith("diff[")) {
        kind = source.includes("+=") ? "add" : "stop";
        col = kind==="add" ? s.start-1 : s.end;
        lane = booking;
      } else if (source.startsWith("for i ") && branch) {
        kind = "visit";
        col = s.i;
      } else if (source.startsWith("active +=")) {
        kind = "sum";
        flights[s.i] = index;
        col = s.i;
      } else if (source.startsWith("result.append")) {
        kind = "save";
        col = s.i;
      } else if (v.final) kind = "result";
      else if (source.startsWith("for i ")) kind = "done";
      else if (index>0) kind = "ready";
      if (["add","stop","sum","result"].includes(kind)) frames.push({index,kind});
      return {v,index,kind,col,lane};
    });
    const data = {bookings,n,frames,rows,flights,tickets,peak,target,amounts,choices};
    cache.set(trace,data);
    return data;
  }

  function examples(m,t) {
    const selected = presets.findIndex(([n,rows])=>n===m.n && JSON.stringify(rows)===JSON.stringify(m.bookings));
    return `<span class="fb-example"><select data-fb-case aria-label="${t("Đổi ví dụ","Change example")}">
      ${selected<0?`<option selected disabled hidden>${t("Tùy chỉnh","Custom")}</option>`:""}
      ${presets.map(([n,rows,vi,en],k)=>`<option value="${k}" data-preview="n=${n} · ${rows.length} × 3" ${k===selected?"selected":""}>${t(vi,en)}</option>`).join("")}
    </select></span>`;
  }

  function grid(m,row,t,debug,pick) {
    const {n,bookings,peak} = m;
    const {kind,lane,v,index} = row, s = v.state;
    const quiz = kind==="predict", col = quiz ? m.target : row.col;
    const columns = Array.from({length:n},(_,i)=>i);
    const control = (content,jump,label) => debug ?
      `<button type="button" data-fb-jump="${jump}" aria-label="${label}">${content}</button>` : content;
    const heads = columns.map(i=>{
      const name = t("Chuyến","Flight")+" "+(i+1);
      return `<div class="fb-head" ${i===col?"data-focus":""}>
        ${control(plane+(i+1),m.flights[i],name)}${debug?`<small>[${i}]</small>`:""}</div>`;
    }).join("");
    const lanes = bookings.map(([a,b,count],k)=>{
      const current = k===lane;
      const label = `${letter(k)} · ${a}–${b} · ${count} ${t("ghế","seats")}`;
      const cells = columns.map(i=>{
        const inside = i>=a-1 && i<b;
        if (!inside) return `<div class="fb-gap" ${i===col?"data-column":""}></div>`;
        const state = current || (quiz && i===col) ? "current" :
          i===col && s.i!=null ? "correct" : quiz || index>m.tickets[k] ? "visited" : "";
        return `<div class="fb-span" ${tone(state)} ${i===a-1?"data-first":""} ${i===b-1?"data-last":""}>
          ${count}</div>`;
      }).join("");
      return `<div class="fb-row fb-lane" ${current?"data-lane":""}>
        <div class="fb-key">${control(letter(k),m.tickets[k],label)}</div>${cells}<div class="fb-tail"></div>
      </div>`;
    }).join("");
    const delta = s.diff.map((value,i)=>{
      const active = i===col;
      const state = active ? "current" : value!==0?"visited":"";
      return `<div class="fb-diff ${i===n?"fb-tail":""}"><span ${tone(state)}>${signed(value)}</span></div>`;
    }).join("");
    const totals = columns.map(i=>{
      const live = !debug && i===col && (kind==="sum" || (quiz && pick===peak));
      const value = live ? (quiz ? peak : s.active) : s.result?.[i];
      const state = v.final ? "best" : live ? "correct" : value!=null ? "visited" :
        quiz && i===col ? "current" : "";
      const height = value ? 100*value/peak : 0;
      return `<div class="fb-total" ${tone(state)}>
        <b>${value??(quiz && i===col?"?":"·")}</b><span class="fb-meter"><i style="height:${height}%"></i></span></div>`;
    }).join("");
    const widest = Math.max(peak,...bookings.map(b=>b[2]));
    return `<div class="fb-scroll"><div class="fb-grid" style="--n:${n};--digits:${String(widest).length}">
      <div class="fb-row fb-top"><div class="fb-key">${t("Chuyến","Flight")}</div>${heads}
        <div class="fb-head fb-tail" ${col===n?"data-focus":""}>${t("Ô phụ","Extra")}${debug?`<small>[${n}]</small>`:""}</div>
      </div>
      <div class="fb-lanes">${lanes}</div>
      ${quiz?"":`<div class="fb-row fb-changes"><div class="fb-key">${debug?"diff":"±"}</div>${delta}</div>`}
      <div class="fb-row fb-bars"><div class="fb-key">${debug?"result":t("Ghế","Seats")}</div>${totals}<div class="fb-tail"></div></div>
    </div></div>`;
  }

  function message(m,row,t) {
    const {kind,col,v,index,lane} = row, s = v.state;
    switch (kind) {
      case "book": return badge("current",letter(lane))+`${s.start} → ${s.end} · ${s.seats} ${t("ghế","seats")}`;
      case "add":
      case "stop": {
        const before = m.rows[index-1].v.state.diff[col];
        const label = kind==="add" ? t("Bắt đầu ở chuyến ","Start at flight ")+(col+1) :
          col===m.n ? t("Sau chuyến cuối · ô phụ","After the last flight · extra slot") :
          t("Dừng trước chuyến ","Stop before flight ")+(col+1);
        return label+badge("current",`${before} ${kind==="add"?"+":"−"} ${s.seats} = ${s.diff[col]}`);
      }
      case "ready": return t("Cộng dồn từ trái sang phải →","Sum from left to right →");
      case "visit": return t("Chuyến ","Flight ")+(col+1)+badge("current",signed(s.diff[col]));
      case "sum": {
        const change = s.diff[col], prev = s.active-change;
        return t("Chuyến ","Flight ")+(col+1)+badge("correct",`${prev} ${change<0?"−":"+"} ${Math.abs(change)} = ${s.active}`);
      }
      case "save": return t("Đã lưu","Saved")+badge("visited",`result[${col}] = ${s.active}`);
      case "done": return t("Dừng trước ô phụ","Stop before the extra slot");
      case "result": return badge("best",`[${v.answer.join(", ")}]`);
      default: return t("Mỗi hàng là một lượt đặt ghế.","Each row is one booking.");
    }
  }

  function quiz(m,pick,t) {
    const choices = m.choices.map(x=>`<button type="button" data-picture-move="${x}"
      aria-pressed="${x===pick}" data-study-state="${x===pick?(x===m.peak?"correct":"invalid"):""}">${x}</button>`).join("");
    const sum = m.amounts.length>1 ? m.amounts.join(" + ")+" = " : "";
    return choices + (pick===null?"":pick===m.peak?badge("correct","✓ "+sum+m.peak):
      badge("invalid",t("Thử cộng cột vàng","Add the yellow column")));
  }

  function scene(m,row,t,debug,pick=null) {
    const {v,kind,lane} = row, s = v.state;
    const predicting = kind==="predict";
    const title = predicting ? t(`Chuyến ${m.target+1} có bao nhiêu ghế đã đặt?`,`How many seats are booked on flight ${m.target+1}?`) :
      v.final ? t("Số ghế từng chuyến","Seats per flight") :
      lane!==null ? t(`Lượt ${letter(lane)} · ${s.seats} ghế`,`Booking ${letter(lane)} · ${s.seats} seats`) :
      kind==="init" ? t("Các lượt đặt ghế","Flight bookings") : t("Cộng dồn","Running total");
    const keys = lane!==null ? ["start","end","seats"] : kind==="init" ? ["n"] : ["i","active"];
    const stats = debug ? `<div class="fb-stats">${keys.map(k=>`<span>${k} = <b>${s[k]??"—"}</b></span>`).join("")}</div>` : "";
    return `<section class="fb1109" data-source-line="${v.line}">
      <header><strong>${title}</strong>${examples(m,t)}</header>${stats}
      ${grid(m,row,t,debug,pick)}
      <div class="fb-message" role="status">${predicting?quiz(m,pick,t):message(m,row,t)}</div>
    </section>`;
  }

  function center(root) {
    const scroller = root.querySelector(".fb-scroll");
    if (!scroller) return;
    const target = scroller.querySelector("[data-focus]");
    if (target) scroller.scrollLeft = target.offsetLeft+(target.offsetWidth-scroller.clientWidth)/2;
    const lane = scroller.querySelector("[data-lane]");
    if (lane) lane.parentNode.scrollTop = lane.offsetTop-(lane.parentNode.clientHeight-lane.offsetHeight)/2;
  }

  function lesson(trace) {
    const m = model(trace);
    let pick = null;
    return {
      frames:m.frames, snapToMilestones:true,
      goal:t=>t("Mỗi hàng là một lượt đặt. Cộng từng cột để tìm <b>số ghế mỗi chuyến</b>.",
        "Each row is one booking. Add each column to find <b>seats per flight</b>."),
      board(frame,guess,language) {
        return scene(m,{...m.rows[frame.index],kind:frame.kind},tr(language),false,pick);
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
    const host = document.getElementById("treeView"), m = model(steps);
    host.innerHTML = scene(m,m.rows[stepIndex],tr(lang),true);
    center(host);
  }
  const panel = document.getElementById("vizPanel");
  panel.addEventListener("click",event=>{
    const target = event.target.closest("[data-fb-jump]");
    if (!target) return;
    stopPlay();
    stepIndex = Number(target.dataset.fbJump);
    renderStep();
  });
  panel.addEventListener("change",event=>{
    if (!event.target.matches("[data-fb-case]")) return;
    stopPlay();
    const [n,bookings] = presets[Number(event.target.value)];
    document.getElementById("arrInput").value = JSON.stringify({bookings,n});
    runViz();
  });
  return {lesson,debug};
})();
