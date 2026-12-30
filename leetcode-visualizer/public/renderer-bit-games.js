"use strict";

window.xorGame810 = (() => {
  const presets = [[1,1,2], [1,2,3], [1,2], [7], [0,4,4,7]];
  const translate = lang => (vi,en)=>lang==="vi" ? vi : en;
  const state = key => key ? ` data-study-state="${key}"` : "";
  const bits = (x,width) => x.toString(2).padStart(width,"0");

  function player(index, key, label) {
    const alice=index===0;
    const hair=alice ? "#693546" : "#332a48";
    return `<div class="x8-player"${state(key)}>
      <svg viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="28" r="27" fill="${alice?"#ffd6ae":"#bcddff"}"/>
        <path d="M8 46 Q28 24 48 46 Q28 64 8 46" fill="${alice?"#b34c58":"#3364aa"}"/>
        ${alice?`<circle cx="41" cy="13" r="10" fill="${hair}"/><path d="M11 36V22C11 0 46 1 45 23V36Z" fill="${hair}"/>`:""}
        <rect x="15" y="12" width="26" height="29" rx="13" fill="${alice?"#ffbc90":"#dea071"}"/>
        <path d="${alice?"M13 26Q8 5 29 7Q46 7 43 26Q37 25 33 15Q27 23 13 26":"M14 25Q7 16 15 10Q21 4 28 8Q45 2 44 22L40 25L38 17Q24 22 17 18Z"}" fill="${hair}"/>
        <path d="M22 26v2m12-2v2m-10 5q4 4 8 0" stroke="#33213c" stroke-width="2" fill="none" stroke-linecap="round"/>
      </svg>
      <div><b>${alice?"Alice":"Bob"}</b><small>${label}</small></div>
    </div>`;
  }

  function examples(nums,tr) {
    return `<div class="x8-presets" role="group" aria-label="${tr("Ví dụ","Examples")}">
      <small>${tr("Thử bảng","Try")}</small>
      ${presets.map((p,i)=>`<button type="button" data-x8-preset="${i}" aria-pressed="${String(p)===String(nums)}">[${p.join(",")}]</button>`).join("")}
    </div>`;
  }

  function safeMove(nums,removed,total) {
    const safe=nums.findIndex((x,i)=>!removed.has(i) && x!==total);
    return safe>=0 ? safe : nums.findIndex((_,i)=>!removed.has(i));
  }

  function game(nums) {
    const initial=nums.reduce((x,n)=>x^n,0);
    const removed=new Set(), moves=[];
    let total=initial;
    function reset() {removed.clear();moves.length=0;total=initial;}
    function move(action) {
      if (action==="reset") return reset();
      if (action==="undo") {
        const last=moves.pop();
        if (last) {removed.delete(last.index);total=last.before;}
        return;
      }
      const index=action==="reply"?safeMove(nums,removed,total):Number(action);
      if (!total || !Number.isInteger(index) || index<0 || index>=nums.length || removed.has(index)) return;
      moves.push({index,before:total});
      removed.add(index);
      total ^= nums[index];
    }
    function render(tr) {
      const turn=moves.length%2, last=moves.at(-1);
      const current=turn?"Bob":"Alice", other=turn?"Alice":"Bob";
      const done=total===0;
      const label=done ? tr("Thắng","Winner") : tr("Đến lượt","Your turn");
      const people=[0,1].map(i=>player(i,i===turn ? (done?"correct":"current") : done?"invalid":"",
        i===turn ? label : done ? tr("Thua","Lost") : tr("Chờ lượt","Waiting"))).join("");
      const message=done ? (last ? tr(`${other} xóa ${nums[last.index]} → XOR = 0. ${current} thắng!`,`${other} erased ${nums[last.index]} → XOR = 0. ${current} wins!`)
        : tr("XOR ban đầu = 0 · Alice thắng ngay","Starting XOR = 0 · Alice wins immediately"))
        : tr(`Chọn một số cho ${current} xóa. Có tránh được XOR = 0 không?`,`Pick a number for ${current} to erase. Can you avoid XOR = 0?`);
      const tiles=nums.map((n,i)=>{
        const gone=removed.has(i);
        const tone=gone ? (done && last.index===i?"invalid":"visited") : "";
        return `<button type="button" class="x8-tile" data-xor-move="${i}" ${done||gone?"disabled":""}${state(tone)}
          aria-label="${tr("Ô","Tile")} ${i+1} · ${n}">${gone?`<s>${n}</s>`:n}</button>`;
      }).join("");
      return `<div class="x8-match">${people}</div>
        <div class="x8-slate">
          <div class="x8-chalk">${tiles}</div>
          <div class="x8-fold" aria-live="polite">${last?`${other} <s>${nums[last.index]}</s> <i>·</i> ${last.before} ⊕ ${nums[last.index]} = <b>${total}</b>`:`XOR = <b>${total}</b>`}</div>
        </div>
        <div class="x8-caption" aria-live="polite">${message}</div>
        <div class="x8-actions">
          ${last?`<button data-xor-move="undo">↶ ${tr("Hoàn tác","Undo")}</button>`:""}
          ${!done?`<button data-xor-move="reply">${tr(`Đi giúp ${current}`,`Play for ${current}`)} →</button>`:""}
          ${last?`<button data-xor-move="reset">${tr("Ván mới","New game")}</button>`:""}
        </div>`;
    }
    return {render,move,reset};
  }

  function strip(nums,v,tr) {
    const active=v.phase==="visit" || v.phase==="xor";
    const start=Math.max(0,Math.min(nums.length-7,v.index-3));
    const tiles=nums.slice(start,start+7).map((x,j)=>{
      const i=j+start, focus=active && v.index===i;
      return `<span${state(focus?"current":i<v.processed?"visited":"")}><small>${i}</small><b>${x}</b></span>`;
    }).join("");
    return `<div class="x8-strip" aria-label="${tr("Mảng đầu vào","Input array")}">${start?"…":""}${tiles}${start+7<nums.length?"…":""}</div>`;
  }

  function folding(v,tr) {
    const pending=v.phase==="visit", show=v.phase==="xor" || pending;
    const row=(name,num,tone,op="")=>{
      const digits=num===null ? "?".repeat(v.width) : bits(num,v.width);
      return `<div class="x8-bits"><span>${op} ${name}</span>
        ${[...digits].map(bit=>`<b${state(tone)} data-bit="${bit}">${bit}</b>`).join("")}
        <strong>${num??"?"}</strong></div>`;
    };
    const label=show ? `${v.before} ⊕ ${v.value} = ${pending?"?":v.total}`
      : v.phase==="init"?tr("Bắt đầu từ 0","Start at 0"):tr(`XOR cả bảng = ${v.total}`,`Board XOR = ${v.total}`);
    return `<div class="x8-formula"><strong>${label}</strong><small>${v.processed} / ${v.n}</small></div>
      <div class="x8-scroll"><div class="x8-matrix" data-wide="${v.width>7}" style="--bits:${v.width}">
        ${row("xor_all",v.before,"visited")}
        ${show?row("num",v.value,"current","⊕")+row("xor_all",pending?null:v.total,pending?"":"correct","="):""}
      </div></div>
      <div class="x8-rule"><span>0 ⊕ 0 = 0</span><span>1 ⊕ 1 = 0</span><span>0 ⊕ 1 = 1</span><span>1 ⊕ 0 = 1</span></div>`;
  }

  // On a nonzero even board a safe move always exists. All safe moves
  // leave the same parity, so one example suffices to show optimal play.
  function optimalPlay(nums,total,tr) {
    if (!total || nums.length>6) return "";
    const removed=new Set(), turns=[];
    while (total) {
      const i=safeMove(nums,removed,total);
      const name=removed.size%2?"Bob":"Alice";
      removed.add(i);
      total ^= nums[i];
      turns.push(`<span${state(total?"visited":"invalid")}><b>${name} <s>${nums[i]}</s></b>XOR = ${total}</span>`);
    }
    return `<small>${tr("Một ván tối ưu","One optimal game")}</small><div class="x8-turns">${turns.join(" → ")}</div>`;
  }

  function verdict(nums,v,tr) {
    const zero=v.total===0, win=v.answer;

    const condition=(text,pass)=>`<span${state(pass?"correct":"invalid")}>${text} ${pass?"✓":"×"}</span>`;
    const why=zero ? tr("Alice thắng trước khi cần xóa số.","Alice wins before erasing a number.")
      : v.n===1 ? tr("Alice buộc phải xóa số cuối cùng.","Alice must erase the last number.")
      : win ? tr("Khi số ô chẵn và XOR khác 0, Alice luôn có thể xóa một số khác XOR.","An even count always allows a safe move. Alice leaves Bob an odd count.")
      : tr("Nếu Alice không thua ngay, Bob luôn nhận số ô chẵn nên có thể xóa an toàn.","If Alice survives, Bob has an even count and always has a safe move.");
    return `<div class="x8-verdict">
      <div class="x8-conditions"><small>XOR</small>${condition(`${v.total} == 0`,zero)}
        ${zero?`<small>${tr("Bỏ qua chẵn lẻ","Skip parity")}</small>`:`<small>${tr("hoặc","or")}</small>${condition(`${v.n} % 2 == 0`,win)}`}
      </div>
      ${optimalPlay(nums,v.total,tr)}
      ${player(win?0:1,"correct",tr("Thắng","Winner"))}
      <strong>xorGame → ${win?"True":"False"}</strong>
      <div class="x8-caption">${why}</div></div>`;
  }

  function diagram(nums,v,language,gameHtml) {
    const tr=translate(language);
    const body=gameHtml || strip(nums,v,tr)+(v.phase==="return"?verdict(nums,v,tr):folding(v,tr));
    return `<section class="x8" data-phase="${gameHtml?"play":v.phase}">${body}${examples(nums,tr)}</section>`;
  }
  function lesson(trace) {
    const nums=trace[0].arr, demo=game(nums);
    const frames=[{kind:"predict",index:0}];
    // Always show the first XOR, then sample through the final element.
    const samples=Math.min(5,nums.length);
    for (let i=0;i<samples;i++) {
      const index=Math.round(i*(nums.length-1)/Math.max(1,samples-1));
      frames.push({kind:"fold",index:2*(index+1)});
    }
    frames.push({kind:"result",index:trace.length-1});
    return {frames,move:demo.move,reset:demo.reset,board(frame,guess,lang) {
      const v=trace[frame.index].chalkboardXor810View;
      return diagram(nums,v,lang,frame.kind==="predict"?demo.render(translate(lang)):"");
    }};
  }
  document.getElementById("vizPanel").addEventListener("click",e=>{
    const button=e.target.closest(".x8 [data-x8-preset]");
    if (!button || currentProblemId!==810) return;
    $("arrInput").value=presets[button.dataset.x8Preset].join(",");
    runViz();
  });
  return {lesson,diagram};
})();

function renderChalkboardXor810(step) {
  $("treeView").innerHTML=xorGame810.diagram(steps[0].arr,step.chalkboardXor810View,lang);
}
