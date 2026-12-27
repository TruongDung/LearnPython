"use strict";

function vm9012Integer(value, minimum, maximum) {
  return Number.isSafeInteger(value) && value >= minimum && value <= maximum ? value : null;
}

function vm9012Normalize(step) {
  const raw = step && step.vending9012View && typeof step.vending9012View === "object"
    ? step.vending9012View
    : {};
  const price = vm9012Integer(raw.price, 0, Number.MAX_SAFE_INTEGER) ?? 0;
  const paid = vm9012Integer(raw.paid, 0, Number.MAX_SAFE_INTEGER) ?? 0;
  const change = vm9012Integer(raw.change, 0, 100000) ?? Math.max(0, paid - price);
  const coins = [...new Set((Array.isArray(raw.coins) ? raw.coins : [])
    .map((coin) => vm9012Integer(coin, 1, Number.MAX_SAFE_INTEGER))
    .filter((coin) => coin !== null))].sort((left, right) => left - right);
  const dpRaw = Array.isArray(raw.dp) ? raw.dp.slice(0, change + 1) : [];
  const pickRaw = Array.isArray(raw.pick) ? raw.pick.slice(0, change + 1) : [];
  const dp = Array.from({ length: Math.min(change + 1, dpRaw.length) }, (_unused, index) => {
    const value = dpRaw[index];
    return Number.isSafeInteger(value) && value >= -1 && value <= change + 1 ? value : -1;
  });
  const picks = Array.from({ length: Math.min(change + 1, pickRaw.length) }, (_unused, index) => {
    const value = pickRaw[index];
    return Number.isSafeInteger(value) && value >= -1 ? value : -1;
  });
  const amount = vm9012Integer(raw.amount, 0, change);
  const previousAmount = vm9012Integer(raw.previousAmount, 0, change);
  const coin = vm9012Integer(raw.coin, 1, Number.MAX_SAFE_INTEGER);
  const candidate = vm9012Integer(raw.candidate, 0, change + 2);
  const answer = Array.isArray(raw.answer)
    ? raw.answer.map((item) => vm9012Integer(item, 1, Number.MAX_SAFE_INTEGER)).filter((item) => item !== null)
    : null;
  const line = vm9012Integer(step && Array.isArray(step.codeLines) ? step.codeLines[0] : null, 1, 32) ?? 1;
  return {
    line,
    price,
    paid,
    change,
    coins,
    dp,
    picks,
    amount,
    previousAmount,
    coin,
    candidate,
    improved: typeof raw.improved === "boolean" ? raw.improved : null,
    reachable: typeof raw.reachable === "boolean" ? raw.reachable : null,
    answer,
    final: Boolean(step && step.final),
  };
}

function vm9012VisibleAmounts(state) {
  const size = state.dp.length;
  if (size <= 9) return Array.from({ length: size }, (_unused, index) => ({ index }));
  const visible = new Set();
  const addRange = (start, end) => {
    for (let index = Math.max(0, start); index <= Math.min(size - 1, end); index++) visible.add(index);
  };
  addRange(0, 1);
  addRange(size - 2, size - 1);
  if (state.amount !== null) addRange(state.amount - 1, state.amount + 1);
  if (state.previousAmount !== null) addRange(state.previousAmount - 1, state.previousAmount + 1);
  const ordered = [...visible].sort((left, right) => left - right);
  const result = [];
  ordered.forEach((index, position) => {
    if (position > 0 && index > ordered[position - 1] + 1) {
      result.push({ gap: index - ordered[position - 1] - 1 });
    }
    result.push({ index });
  });
  return result;
}

globalThis.vending9012 = (() => {
  const state = key => key ? ` data-study-state="${key}"` : "";
  const examples = [["1,5,10,25",65,100],["1,3,4",4,10],["4,6",5,10],["2,5",7,7]];
  function machine(s,t) {
    const slots=["#f8ae40","#ff8185","#80d4af","#ff8185","#80d4af","#f8ae40"].map((color,i)=>
      `<g transform="translate(${16+i%3*22} ${14+Math.floor(i/3)*29})">
        <rect width="14" height="21" rx="4" fill="${color}"/>
        <path d="M3 2h8M3 19h8" stroke="#fbfaf0" stroke-width="2"/>
        <circle cx="7" cy="10" r="4" fill="#fff" opacity=".75"/></g>`).join("");
    return `<div class="vm9012-payment">
      <svg viewBox="0 0 120 100" aria-hidden="true">
        <rect x="1" y="1" width="117" height="96" rx="10" fill="#516cb5"/>
        <rect x="8" y="7" width="74" height="64" rx="5" fill="#172741"/>
        ${slots}<path d="M10 38h70M10 67h70" stroke="#869bd4" stroke-width="3"/>
        <rect x="88" y="12" width="23" height="17" rx="3" fill="#a8efcd"/>
        <path d="M93 20h13M92 40h15" stroke="#203049" stroke-width="4"/>
        <circle cx="100" cy="57" r="6" fill="#ffdc70"/>
        <rect x="21" y="77" width="62" height="13" rx="5" fill="#19294a"/>
      </svg>
      <span>${t("Đã trả","Paid")}<b>${s.paid}</b></span>−
      <span>${t("Giá","Price")}<b>${s.price}</b></span>=
      <span${state("visited")}>${t("Tiền thừa","Change")}<b>${s.change}</b></span>
    </div>`;
  }

  function coin(value,tone="",control=false) {
    const el=control?"button":"span";
    return `<${el} class="vm9012-coin"${state(tone)}${control?` type="button" data-picture-move="${value}"`:""}>${value}</${el}>`;
  }
  function table(s,t) {
    if (!s.dp.length) return "";
    const cells=vm9012VisibleAmounts(s).map(({index:i,gap})=>{
      if (gap) return "<i>…</i>";
      const key=i===s.change && s.final ? s.reachable?"best":"invalid"
        : i===s.amount ? (s.line===22 || s.line===23?"correct":"current")
        : i===s.previousAmount?"visited":i===s.change?"best":"";
      return `<div data-amount="${i}"${state(key)}><small>${i}</small>
        <b>${s.dp[i]<0?"∞":s.dp[i]}</b><span>${s.picks[i]>0?s.picks[i]:"–"}</span></div>`;
    }).join("");
    return `<div class="vm9012-table-scroll"><div class="vm9012-table">
      <div><small>${t("Tiền","Sum")}</small><b>dp</b><span>pick</span></div>${cells}
    </div></div>`;
  }

  function transition(s,t) {
    const {amount:a,coin:c,line:l,candidate:d,previousAmount:prev}=s;
    if (s.final) return s.reachable ? t("TRẢ ĐỦ","EXACT CHANGE") : t("KHÔNG THỂ TRẢ ĐÚNG","EXACT CHANGE IMPOSSIBLE");
    if (l===16 && a===null) return t("Đã xét hết các số tiền","All amounts checked");
    if (l===17 && c===null) return t("Đã thử hết mệnh giá","All coins checked");
    if (l===18 || l===19) return c>a ? `${c} > ${a} ✕` : `${c} ≤ ${a} ✓`;
    if (l===20) return `dp[${prev}] + 1 = ${s.dp[prev]===-1?"∞":d}`;
    if (l===21) return `${d} ${s.improved?"&lt;":"≥"} ${s.dp[a]<0?s.change+1:s.dp[a]} ${s.improved?"✓":"✕"}`;
    if (l===22) return `dp[${a}] ← ${d}`;
    if (l===23) return `pick[${a}] ← ${c}`;
    if (l===24) return `dp[${s.change}] ${s.reachable?"≠":"="} ∞`;
    if (l===29) return `pick[${a}] → ${c}`;
    if (l===30) return `+ ${c} ↓`;
    if (l===31) return `${prev} − ${c} = ${a}`;
    if (l===28) return `${a} > 0 ${a>0?"✓":"✕"}`;
    if (l===12 || l===13) return `∞ = ${s.change+1}`;
    if (l===15) return "dp[0] = 0";
    if (a!=null) return t(`Cần trả ${a}`,`Make ${a}`);
    return t("Mỗi loại xu dùng được nhiều lần","Each coin type can be reused");
  }

  function render(step,language,play) {
    const t=(vi,en)=>language==="vi"?vi:en;
    const s=vm9012Normalize(step);
    const picked=play || s.answer || [];
    const sum=picked.reduce((a,b)=>a+b,0),left=s.change-sum;
    const tooLarge=(s.line===18 || s.line===19) && s.coin>s.amount;
    const key=play ? left<0?"invalid":left===0?"correct":"current"
      : s.final ? s.reachable?"best":"invalid" : tooLarge || s.line===21 && !s.improved?"invalid"
      : s.improved && s.line>=21?"correct":"current";
    const message=play ? left<0?t(`Dư ${-left} · Thử bỏ bớt xu`,`${-left} over · Undo a coin`)
      : left===0 && !picked.length?t("Vừa đủ · Không cần trả xu","Exact payment · No coins needed")
      : left===0?t("Vừa đủ! Có cách nào ít xu hơn?","Exact! Can you use fewer coins?")
      : t(`Chọn xu · Còn thiếu ${left}`,`Pick coins · ${left} left`) : transition(s,t);
    const coins=s.coins.map(n=>coin(n,!play && s.coin===n?key:"",!!play)).join("");
    const tray=picked.map(n=>coin(n,s.final?"best":"visited")).join("");
    const labels=[t("Trả 35","Make 35"),t("Thử thách 6","Make 6"),t("Chỉ xu chẵn","Even coins"),t("Vừa đủ","No change")];
    return `<section class="vm9012-viz">
      ${machine(s,t)}
      <div class="vm9012-rack">${coins}</div>
      <div class="vm9012-formula${s.improved?" is-improve":""}"${state(key)} aria-live="polite">
        ${!play && s.previousAmount!=null && s.line<=23?`<span>${s.previousAmount} + ${s.coin} → ${s.amount}</span>`:""}
        <b>${message}</b>
      </div>
      <div class="vm9012-dp">${play?"":table(s,t)}</div>
      <div class="vm9012-tray">
        <div>${tray || t("Khay trả xu","Coin tray")}</div>
        <strong>${picked.length} ${t("xu","coins")} · ${sum} / ${s.change}</strong>
      </div>
      ${play?`<div class="vm9012-controls"><button data-picture-move="undo" ${play.length?"":"disabled"}>↶ ${t("Bỏ xu cuối","Undo")}</button>
        <button data-picture-move="reset">↺ ${t("Làm lại","Reset")}</button></div>`:""}
      <div class="vm9012-examples">${examples.map(([coins,price,paid],i)=>
        `<button data-vm-example="${i}" aria-pressed="${coins===s.coins.join() && s.price===price && s.paid===paid}">${labels[i]}</button>`).join("")}</div>
    </section>`;
  }

  function lesson(trace) {
    const picked=[];
    const {coins,change}=trace[0].vending9012View;
    const indices=new Set([0]);
    const witnesses=trace.flatMap((step,i)=>{
      const {amount,coin}=step.vending9012View;
      return step.codeLines[0]===23 && (amount===change || coin===amount) ? [i] : [];
    });
    const back=trace.flatMap((step,i)=>step.codeLines[0]===31?[i]:[]);
    for (const group of [witnesses,back]) {
      const size=Math.min(group.length,group===back?3:5);
      for (let i=0;i<size;i++) indices.add(group[Math.round(i*(group.length-1)/Math.max(size-1,1))]);
    }
    if (!back.length) indices.add(trace.findIndex(s=>s.codeLines[0]===24));
    indices.add(trace.length-1);
    const frames=Array.from(indices,index=>({index,kind:!index?"predict":index===trace.length-1?"result":"walk"}));
    function reset(){picked.length=0;}
    function move(value) {
      if (value==="reset") return reset();
      if (value==="undo") return picked.pop();
      if (coins.includes(Number(value)) && picked.reduce((a,b)=>a+b,0)<change) picked.push(Number(value));
    }
    return {frames,reset,move,center,board(frame,guess,lang){
      return render(trace[frame.index],lang,frame.kind==="predict"?picked:null);
    }};
  }
  if (typeof document!=="undefined") document.getElementById("vizPanel").addEventListener("click",event=>{
    const button=event.target.closest("[data-vm-example]");
    if (!button || currentProblemId!==9012) return;
    const [coins,price,paid]=examples[button.dataset.vmExample];
    $("arrInput").value=coins;
    for (const [name,value] of Object.entries({price,paid})) {
      $("extraParams").querySelector(`[data-param="${name}"]`).value=value;
    }
    runViz();
  });
  function center(root) {
    const cell=root.querySelector?.('.vm9012-table [data-study-state="current"],.vm9012-table [data-study-state="correct"]');
    if (cell) {
      const row=cell.closest(".vm9012-table-scroll");
      row.scrollLeft=cell.offsetLeft+(cell.offsetWidth-row.clientWidth)/2;
    }
  }
  return {lesson,render,center};
})();

function renderVendingMachine9012View(step) {
  $("treeView").innerHTML=vending9012.render(step,lang);
  vending9012.center($("treeView"));
}
