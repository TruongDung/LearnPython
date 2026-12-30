'use strict';
const RK402_CASES=[['1432219',3,'Ví dụ chính','Main example'],['10200',1,'Bỏ 0 đầu','Leading zeroes'],['12345',2,'Cắt đuôi','Trim the tail'],['10',2,'Xóa hết','Remove all'],['112',1,'Chữ số trùng','Equal digits'],['1321',1,'Hết k giữa chừng','Budget exhausted early'],['0',0,'Giữ số 0','Keep zero']];
function rk402Esc(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

const rk402State = key => key ? ` data-study-state="${key}"` : "";
const rk402Text = lang => (vi,en) => lang==="vi" ? vi : en;
const rk402Number = raw => raw.replace(/^0+/,"") || "0";

function rk402Examples(v,t) {
  return `<label class="rk402-examples">${t("Ví dụ","Examples")}
    <select data-rk402-preset>
      <option disabled hidden ${RK402_CASES.some(([n,k])=>n===v.num && k===v.initialK)?"":"selected"}>${t("Tự nhập","Custom")}</option>
      ${RK402_CASES.map(([n,k,vi,en],i)=>`<option value="${i}" data-preview="${n} · k=${k}" ${n===v.num && k===v.initialK?"selected":""}>${t(vi,en)}</option>`).join("")}
    </select></label>`;
}

function rk402Quota(v,count,t) {
  const marks = Array.from({length:v.initialK},(_,i)=>`<i${rk402State(i<count?"invalid":"")}>${i<count?"×":""}</i>`);
  return `<div class="rk402-quota"><span>${t("Đã xóa","Removed")} <b>${count} / ${v.initialK}</b></span>
    <div aria-hidden="true">${marks.join("")}</div></div>`;
}

function rk402Input(v,t,mode,trial) {
  const cells = [...v.num].map((digit,i)=>{
    const removed = trial ? trial.has(i) : v.deleted.some(d=>d.index===i);
    const leading = v.leadingIds.includes(i);
    const current = i===v.current;
    const kept = v.stackIds.includes(i);
    const key = removed?"invalid":leading?"visited":current?"current":kept?"visited":"";
    const tag = mode==="walk"?"span":"button";
    const attrs = trial ? `type="button" data-picture-move="${i}" aria-pressed="${removed}"`
      : mode==="debug" ? `type="button" data-rk402-input="${i}"` : "";
    const name = trial ? removed?t("Khôi phục","Restore"):t("Xóa","Remove") : t("Xem bước đọc","Jump to");
    return `<${tag} class="rk402-digit" ${attrs} data-origin="${i}" data-removed="${removed}" data-leading="${leading}"
      ${current?"data-focus":""}${rk402State(key)} aria-label="${name} ${digit} · i=${i}">
      <small>${i}</small><b>${digit}</b><i>${removed?"×":leading?"0↦":current?"▲":kept?"✓":"·"}</i></${tag}>`;
  });
  return `<div class="rk402-input rk402-scroll">${cells.join("")}</div>`;
}

function rk402Stack(v,t) {
  const cells = v.stackIds.map((i,j)=>{
    const last=j===v.stackIds.length-1;
    const top=last && v.comparison?.evaluatedTop && v.source.line===5;
    const key=v.leadingIds.includes(i)?"visited":top?"current":last && v.change?.kind==="push"?"correct":"visited";
    return `<span class="rk402-slot" data-origin="${i}" ${last?"data-focus":""}${rk402State(key)}>
      <b>${v.num[i]}</b><small>${last?t("đỉnh","top"):i}</small></span>`;
  });
  return `<div class="rk402-stack"><small>stack</small><div class="rk402-scroll">${cells.join("")||"∅"}</div></div>`;
}

function rk402Action(v,t) {
  const token=(d,key)=>`<b${rk402State(key)}>${d}</b>`;
  const digit=token(v.num[v.current],"current");
  const c=v.comparison;
  const {line}=v.source;
  switch(line) {
    case 3: return `∅ → stack`;
    case 4: return v.branch ? `i = ${v.current} → ${digit}` : t("Đã đọc hết","Scan complete");
    case 5:
      if (!c.budget) return t("k = 0 · giữ các chữ số còn lại","k = 0 · keep the remaining digits");
      if (!c.hasStack) return `∅ ← ${digit}`;
      return `${token(c.left,c.pass?"invalid":"visited")} ${c.pass?"&gt;":c.left===c.right?"=":"&lt;"} ${digit}
        → ${c.pass?t(`Xóa ${c.left}`,`Remove ${c.left}`):t(`Giữ ${c.left}`,`Keep ${c.left}`)}`;
    case 6: return `${token(v.locals.removed,"invalid")} ↑ pop · k = ${v.k}`;
    case 7: return `${token("× "+v.num[v.change.index],"invalid")} k · ${v.change.before} → ${v.k}`;
    case 8: return `stack ← ${token(v.num[v.current],"correct")}`;
    case 9: return v.k ? t(`Còn ${v.k} lượt → xóa từ cuối`,`${v.k} left → trim the tail`) : t("k = 0 · giữ nguyên stack","k = 0 · keep the stack");
    case 10: return `${t("Xóa đuôi","Trim")} ${token(v.change.indices.map(i=>v.num[i]).join(""),"invalid")}`;
    case 11: return `stack → ${token(v.raw||"∅","correct")}`;
    case 12: return `${v.raw||"∅"} → ${token(v.stripped||"∅","correct")}`;
    case 13: return `${t("Nhỏ nhất","Minimum")} ${token(v.result,"best")}`;
  }
}

function rk402Hint(v,t) {
  if (v.source.line===5 && v.comparison?.pass) {
    const prefix=v.stack.slice(0,-1).join("");
    const suffix=v.current<v.num.length-1?"…":"";
    const short=prefix.length>5?"…"+prefix.slice(-5):prefix;
    return `<span class="rk402-choice"><strong>${short}${v.comparison.right}${suffix}</strong>
      &lt; <s>${short}${v.comparison.left}${suffix}</s></span>`;
  }
  if (v.source.line===12 && v.leadingIds.length) return t("Bỏ số 0 ở đầu không tốn lượt xóa.","Leading zeroes cost no removals.");
  if (v.result!==null && !v.stripped) return t("Chuỗi rỗng được viết là 0.","An empty string becomes 0.");
  if (v.change?.kind==="push" && !v.k) return t("Hết lượt xóa.","No removals left.");
  if (v.change?.kind==="trim") return t("Giữ phần bên trái nhỏ nhất.","Keep the smallest possible prefix.");
  return "";
}

function rk402Center(root) {
  for (const lane of root.querySelectorAll(".rk402-scroll")) {
    const focus=lane.querySelector("[data-focus]");
    if (focus) lane.scrollLeft=focus.offsetLeft-(lane.clientWidth-focus.offsetWidth)/2;
  }
}

function removeKDigitsLesson(trace) {
  const final=trace.at(-1).removeKDigits402View;
  const {num,initialK:k}=final;
  const trial=new Set();
  const frames=[{kind:"predict",index:0}];
  trace.forEach(({removeKDigits402View:v},index)=>{
    const kind=v.change?.kind;
    if (v.source.line===5 && v.comparison.pass || kind==="budget" || kind==="push"
      || v.source.line===9 && v.k>0 || kind==="trim" || kind==="normalize" && v.leadingIds.length || v.result!==null) {
      frames.push({kind:v.result!==null?"result":"walk",index});
    }
  });
  let focusIndex=null;
  function reset() { trial.clear(); focusIndex=null; }
  function move(value) {
    if (value==="reset") return reset();
    const i=Number(value);
    if (!Number.isInteger(i) || i<0 || i>=num.length) return;
    focusIndex=i;
    if (trial.has(i)) trial.delete(i);
    else if (trial.size<k) trial.add(i);
  }
  function board(frame,guess,lang) {
    const t=rk402Text(lang),v=trace[frame.index].removeKDigits402View;
    const play=frame.kind==="predict";
    let body;
    if (play) {
      const raw=[...num].filter((_,i)=>!trial.has(i)).join("");
      const candidate=rk402Number(raw), complete=trial.size===k, best=candidate===final.result;
      const label=complete ? best?t("✓ Nhỏ nhất","✓ Minimum"):t("Vẫn có thể nhỏ hơn. Chạm lại để đổi.","Try a smaller number. Tap again to restore.")
        :t(`Chạm để xóa thêm ${k-trial.size} chữ số.`,`Tap to remove ${k-trial.size} more digits.`);
      body=`${rk402Quota(v,trial.size,t)}
        ${rk402Input(v,t,"trial",trial)}
        <div class="rk402-preview"><span>↓</span><b${rk402State(complete?best?"best":"current":"visited")}>${candidate}</b></div>
        <div class="rk402-caption" aria-live="polite">${label}</div>
        <button type="button" class="rk402-reset" data-picture-move="reset" ${trial.size?"":"disabled"}>↺ ${t("Thử lại","Retry")}</button>`;
    } else {
      body=`${rk402Quota(v,v.deleted.length,t)}${rk402Input(v,t,"walk")}
        <div class="rk402-action">${rk402Action(v,t)}</div>${rk402Stack(v,t)}
        <div class="rk402-caption">${rk402Hint(v,t)}</div>`;
    }
    return `<section class="rk402-viz" data-source-line="${v.source.line}">${rk402Examples(v,t)}${body}</section>`;
  }
  function center(root) {
    rk402Center(root);
    if (focusIndex===null) return;
    const digit=root.querySelector(`[data-picture-move="${focusIndex}"]`);
    if (digit) {
      const lane=digit.parentElement;
      lane.scrollLeft=digit.offsetLeft-(lane.clientWidth-digit.offsetWidth)/2;
      digit.focus({preventScroll:true});
    }
  }
  return {frames,board,move,reset,center,snapToMilestones:true,
    goal:t=>t(`Xóa đúng <b>${k}</b> chữ số. Số nhỏ nhất còn lại là bao nhiêu?`,
      `Remove exactly <b>${k}</b> digits. What is the smallest number left?`)};
}

function rk402Next(kind) {
  if (typeof steps==="undefined") return -1;
  return steps.findIndex((s,i)=>i>stepIndex && s.removeKDigits402View &&
    (kind==="line" || kind==="result" && s.final || s.removeKDigits402View.change?.kind===kind));
}
function rk402Go(index) {
  if (index<0 || typeof steps==="undefined") return;
  stopPlay();
  stepIndex=index;
  renderStep();
}

function renderRemoveKDigits402(step) {
  const v=step.removeKDigits402View,host=document.getElementById("treeView");
  const t=rk402Text(lang);
  const open=host.querySelector(".rk402-tools")?.open;
  const localsOpen=host.querySelector(".rk402-tools details")?.open;
  const jumps=[["pop","pop"],["budget","k − 1"],["trim",t("Cắt đuôi","Trim")],["normalize","lstrip"],["result",t("Kết quả","Result")]];
  const deleted=v.deleted.map(d=>`<button type="button" data-rk402-step="${d.step}" data-study-state="invalid" title="i = ${d.index}">${d.digit}</button>`);
  host.innerHTML=`<section class="rk402-viz" data-problem-id="402" data-source-line="${v.source.line}">
    <div class="rk402-meta">${rk402Quota(v,v.deleted.length,t)}<code>k = ${v.k}</code></div>
    ${rk402Input(v,t,"debug")}
    <div class="rk402-action">${rk402Action(v,t)}</div>
    ${rk402Stack(v,t)}
    <div class="rk402-bin">${t("Đã xóa","Removed")} ${deleted.join("")||"∅"}</div>
    <div class="rk402-caption">${rk402Hint(v,t)}</div>
    <details class="rk402-tools" ${open?"open":""}><summary>${t("Chuyển bước và đổi ví dụ","Jump to step or change example")}</summary>
      <div>${jumps.map(([kind,label])=>`<button type="button" data-rk402-jump="${kind}" ${rk402Next(kind)<0?"disabled":""}>${label}</button>`).join("")}</div>
      ${rk402Examples(v,t)}
      <details ${localsOpen?"open":""}><summary>${t("Biến Python","Python locals")}</summary><pre>${rk402Esc(JSON.stringify(v.frames,null,2))}</pre></details>
    </details></section>`;
  rk402Center(host);
  for (const summary of host.querySelectorAll("summary")) {
    summary.addEventListener("keydown",event=>{
      if (event.key==="Enter" || event.key===" ") event.stopPropagation();
    });
  }
  const bind=(selector,fn)=>host.querySelectorAll(selector).forEach(el=>el.addEventListener("click",()=>fn(el)));
  bind("[data-rk402-input]",el=>rk402Go(steps.findIndex(s=>s.removeKDigits402View?.change?.kind==="visit" && s.removeKDigits402View.current===Number(el.dataset.rk402Input))));
  bind("[data-rk402-step]",el=>rk402Go(Number(el.dataset.rk402Step)));
  bind("[data-rk402-jump]",el=>rk402Go(rk402Next(el.dataset.rk402Jump)));
}

document.getElementById("vizPanel")?.addEventListener?.("change",event=>{
  if (!event.target.matches("[data-rk402-preset]")) return;
  const [num,k]=RK402_CASES[Number(event.target.value)];
  document.getElementById("arrInput").value=num;
  document.getElementById("param-k").value=k;
  runViz();
});
