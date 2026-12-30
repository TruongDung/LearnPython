"use strict";

window.tradingSubsequence = (() => {
  const tr = lang => (vi,en) => lang === "vi" ? vi : en;
  const state = name => name ? ` data-study-state="${name}"` : "";
  const tag = (text,key="") => `<span class="ds-tag"${state(key)}>${text}</span>`;
  const line = (...tags) => `<div class="ds-line">${tags.join("")}</div>`;
  const signed = x => x>0 ? "+"+x : String(x);
  const mod = (x,k) => {
    const remainder=x%k;
    return remainder<0 ? remainder+k : remainder;
  };
  const presets = {
    4069:[[[1,5,3],1,[2,0,1]],[[1,6,2,1,8],1,[0,1,2,3,4]],[[7,5,3,1],0,[0,0,0,0]]],
    4110:[[[1,2,3,4,5],3],[[5,10,15],5],[[1,3,5,7,9],4],[[1,1,1],3]],
  };
  function examples(v,t) {
    const names=v.id===4069 ? [t("Một lượt","One trade"),t("Hai lượt","Two trades"),t("Giá giảm","Falling prices")] : null;
    return `<div class="ds-examples">${presets[v.id].map((args,i)=>
      `<button type="button" data-ds-example="${i}" aria-pressed="${JSON.stringify(args)===JSON.stringify(v.args)}">${names?.[i] || `[${args[0]}] · k=${args[1]}`}</button>`).join("")}</div>`;
  }

  // Recover one optimal set of non-overlapping trades from the final DP row.
  function trades(v) {
    const [prices,wait,fees]=v.args, {dp}=v.locals, n=prices.length;
    const plan=[];
    for (let buy=0;buy<n;) {
      if (dp[buy]===dp[buy+1]) {buy++;continue;}
      let sell=buy+1;
      for (;sell<n;sell++) {
        const profit=prices[sell]-prices[buy]-fees[sell-buy];
        if (profit+dp[Math.min(n,sell+wait+1)]===dp[buy]) {
          plan.push({buy,sell,profit});
          break;
        }
      }
      buy=sell+wait+1;
    }
    return plan;
  }

  function trading(v,t,play) {
    const [prices,wait,fees]=v.args, n=prices.length;
    const {line:l,locals:x,branch,final}=v;
    const active=l>=6 && l<=13 && !(l===6 && !branch);
    const buy=play ? play[0] : active ? x.buy : undefined;
    const sell=play ? play[1] : active && (l>8 || l===8 && branch) ? x.sell : undefined;
    const plan=final ? trades(v) : buy==null ? [] : [{buy,sell}];
    const peak=Math.max(1,...prices);
    const bars=prices.map((p,i)=>{
      const action=plan.find(a=>i===a.buy || i===a.sell || (i>a.sell && i<=a.sell+wait));
      const [label,key]=!action ? ["",""] : i===action.buy ? [t("Mua","Buy"),final?"best":"current"]
        : i===action.sell ? [t("Bán","Sell"),"correct"] : [t("Nghỉ","Rest"),"invalid"];
      const el=play?"button":"div";
      return `<${el} class="ds-day"${play?` type="button" data-picture-move="${i}"`:""}${state(key)}>
        <small>${label}</small><b>${p}</b><i style="height:${Math.max(3,Math.round(p/peak*85))}px"></i>
        <small>${t("N","D")}${i}</small></${el}>`;
    }).join("");
    let formula="",detail="";
    if (final) {
      formula=line(...plan.map(a=>tag(`${a.buy} → ${a.sell} · ${signed(a.profit)}`,"correct")),
        tag(t(`Lãi tối đa ${v.result}`,`Max profit ${v.result}`),"best"));
      if (!plan.length) detail=t("Không mua bán","No trade needed");
    } else if (sell!=null) {
      const days=sell-buy, fee=fees[days], net=prices[sell]-prices[buy]-fee;
      const next=Math.min(n,sell+wait+1);
      const old=v.oldValues.dp?.[buy] ?? x.dp?.[buy];
      formula=line(tag(t(`Giữ ${days} ngày`,`Hold ${days} day(s)`),"visited"),
        play||l>=9 ? tag(`costs[${days}] = ${fee}`,"current") : "",
        play||l>=10 ? tag(next<n?t(`Mua lại ≥ N${next}`,`Buy again ≥ D${next}`):t("Hết lịch","End")):"");
      if (play || l>=11) formula+=line(tag(`${prices[sell]} − ${prices[buy]} − ${fee} = ${signed(net)}`,net>0?"correct":net===0?"visited":"invalid"));
      if (l===12) detail=`${t("Lãi","Net")} ${net} + dp[${next}] = ${x.total}`;
      if (l===13) detail=`dp[${buy}] = max(${old}, ${net} + ${x.dp[next]}) = ${x.dp[buy]}`;
    } else if (play) {
      detail=buy==null ? t("Chọn ngày mua, rồi chọn ngày bán.","Choose a buy day, then a sell day.")
        : buy===n-1 ? t("Đã là ngày cuối. Chọn ngày mua sớm hơn.","Last day. Pick an earlier buy day.")
        : t(`Mua giá ${prices[buy]}. Bán vào ngày nào?`,`Bought at ${prices[buy]}. When will you sell?`);
    } else if (l===7) detail=`dp[${buy}] ← dp[${buy+1}] = ${x.dp[buy]}`;
    else if (l===8 && !branch) detail=`dp[${buy}] = ${x.dp[buy]} ✓`;
    else if (l===6 && branch) detail=t(`Mua ngày ${buy} hay bỏ qua?`,`Buy on day ${buy} or skip?`);
    else detail=l===3 ? `n = ${n}` : t("← Tính từ ngày cuối về đầu","← Work back from the last day");
    const dp=x.dp ? `<div class="ds-dp"><b>dp</b>${x.dp.map((d,i)=>{
      const key=(final && !i) || (l===13 && i===buy) ? "best" : i===buy ? "current"
        : (l===7 && i===buy+1 || l>=10 && l<=13 && x.next_buy===i) ? "correct"
        : i===n || i>buy || final ? "visited" : "";
      return `<span${state(key)}><small>${i}</small>${d}</span>`;
    }).join("")}</div>`:"";
    return line(tag(t(`Nghỉ ${wait} ngày sau bán`,`Rest ${wait} day(s) after selling`)),tag(t("Giá theo ngày","Daily price"))) +
      `<div class="ds-chart">${bars}</div>${formula}<div class="ds-detail">${detail}</div>${dp}`;
  }

  // f[i] is a length, not a pointer. Recover predecessors by walking
  // backward to the most recent complementary remainder of length f[i]-1.
  function chain(nums,k,f,i) {
    const ids=[i];
    for (let j=i-1;j>=0 && f[i]>1;j--) {
      if (f[j]+1===f[i] && mod(nums[j],k)===(k-mod(nums[i],k))%k) {
        ids.unshift(j);
        i=j;
      }
    }
    return ids;
  }

  function sequence(v,t,play) {
    const [nums,k]=v.args, {line:l,locals:x,branch,final}=v;
    const scan=l>=7 && l<=14 && !(l===7 && !branch);
    const i=scan?x.i:null;
    const best=final || (l===7 && !branch);
    const selected=play?.ids ?? (best ? chain(nums,k,x.f,x.f.indexOf(x.ans))
      : scan && l>=12 ? chain(nums,k,x.f,i) : scan && l===11 ? chain(nums,k,x.f,x.j) : []);
    const tiles=nums.map((n,index)=>{
      const focus=play ? index===play.error : index===i;
      const key=focus ? (play?"invalid":"current") : selected.includes(index)?best?"best":"correct"
        : !play && (best || index<i)?"visited":"";
      const el=play?"button":"div";
      const f=play ? "" : `<small>f = ${x.f[index]}</small>`;
      return `<${el} class="ds-number"${state(key)}${play?` type="button" data-picture-move="${index}"`:""}>
        <small>${index}</small><b>${n}</b><span>${mod(n,k)}</span>${f}</${el}>`;
    }).join("");
    const nodes=selected.map((j,a)=>{
      const sum=BigInt(nums[selected[a-1]??j])+BigInt(nums[j]);
      return (a?`<span class="ds-arrow">${sum}<br>⟶</span>`:"")+tag(nums[j],best?"best":"correct");
    }).join("");
    let detail="";
    const prev=selected.at(-1);
    if (play) {
      if (play.error!=null) detail=play.error<=prev ? t("Chọn số ở bên phải.","Choose a number to the right.")
        : `(${nums[prev]} + ${nums[play.error]}) % ${k} ≠ 0 ✕`;
      else if (prev===nums.length-1) detail=t(`Hết dãy · Đã chọn ${selected.length} số`,`End · ${selected.length} selected`);
      else if (prev!=null) detail=t(`Tìm số bên phải có dư ${(k-mod(nums[prev],k))%k}`,`Find remainder ${(k-mod(nums[prev],k))%k} on the right`);
      else detail=t("Chạm một số để bắt đầu nối dãy.","Tap a number to start a chain.");
    } else if (best) detail=t(`Dài nhất · ${x.ans} số`,`Longest · ${x.ans} numbers`);
    else if (l===4) detail=t("Mỗi số đứng riêng có độ dài 1.","Each number starts at length 1.");
    else if (l===5) detail="last = {}";
    else if (l===6) detail="ans = 1";
    else if (l===7) detail=`nums[${i}] = ${x.x}`;
    else if (l===8) detail=`${nums[i]} % ${k} = ${x.x}`;
    else if (l===9) detail=`(${k} − ${x.x}) % ${k} = ${x.y}`;
    else if (l===10) detail=`${x.y} ∈ last ? ${branch?"✓":"✕"}`;
    else if (l===11) detail=`j = last[${x.y}] = ${x.j}`;
    else if (l===12) detail=`f[${i}] = f[${x.j}] + 1 = ${x.f[i]}`;
    else if (l===13) detail=`ans = max(${v.oldValues.ans??x.ans}, ${x.f[i]}) = ${x.ans}`;
    else if (l===14) {
      const link=selected.length>1 ? `(${nums[selected.at(-2)]} + ${nums[i]}) % ${k} = 0 ✓`
        : t(`Chưa có dư ${x.y}`,`No remainder ${x.y} yet`);
      detail=`${link} · last[${x.x}] ← ${i}`;
    }
    const pairs=x.last?.__pairs__ ?? [];
    const memory=play || !pairs.length || best ? "" : `<div class="ds-map"><b>last</b>${pairs.map(([r,j])=>
      tag(`${r} → ${j}`,l===14 && r===x.x?"visited":l>=9 && l<=13 && r===x.y?"correct":"")).join("")}</div>`;
    return line(tag(`k = ${k}`),tag(t("Số ↓ phần dư","Value ↓ remainder")),
      play ? tag(t(`Đã nối ${selected.length}`,`Taken ${selected.length}`),"correct") : x.ans!=null?tag(`ans = ${x.ans}`,"best"):"")+
      `<div class="ds-numbers">${tiles}</div><div class="ds-detail">${detail}</div>${memory}`+
      (nodes ? `<div class="ds-path">${nodes}</div>` : "");
  }

  function center(root) {
    for (const row of root.querySelectorAll(".ds-chart,.ds-dp,.ds-numbers,.ds-map,.ds-path")) {
      const focus=row.querySelector('[data-study-state="current"]') || row.querySelector('[data-study-state="correct"]');
      if (focus) row.scrollLeft=focus.offsetLeft+(focus.offsetWidth-row.clientWidth)/2;
      else if (row.classList.contains("ds-path")) row.scrollLeft=row.scrollWidth;
    }
  }

  function render(v,lang,play) {
    const t=tr(lang);
    return `<section class="ds-picture" data-guided-id="${v.id}" data-code-line="${v.line}">
      ${v.id===4069?trading(v,t,play):sequence(v,t,play)}
      ${play?line(`<button type="button" data-picture-move="reset">↺ ${t("Thử lại","Retry")}</button>`):""}
      ${examples(v,t)}
    </section>`;
  }

  function lesson(trace) {
    const first=trace[0].catalogLessonView;
    const stock=first.id===4069, [nums,k]=first.args;
    let play;
    function reset(){play=stock ? [] : {ids:[],error:null};}
    reset();
    function move(action) {
      if (action==="reset") return reset();
      const i=Number(action);
      if (!Number.isInteger(i) || i<0 || i>=nums.length) return;
      if (stock) {
        play=play.length===1 && i>play[0] ? [play[0],i] : [i];
      } else {
        const j=play.ids.at(-1);
        if (j!=null && (i<=j || mod(nums[i],k)!==(k-mod(nums[j],k))%k)) {
          play.error=i;
          return;
        }
        play.error=null;
        play.ids.push(i);
      }
    }
    const milestones=[];
    trace.forEach(({catalogLessonView:v},index)=>{
      if (stock ? v.line===13 : v.line===14) milestones.push(index);
    });
    const indices=new Set([0]);
    if (stock && milestones.length) {
      // Show a complete fee, cooldown and profit calculation before comparing alternatives.
      const chosen=milestones.find(i=>trace[i].catalogLessonView.changed.includes("dp")) ?? milestones[0];
      indices.add(milestones[0]);
      for (let i=chosen-4;i<=chosen;i++) indices.add(i);
      const best=milestones.filter(i=>trace[i].catalogLessonView.changed.includes("dp")).at(-1);
      if (best!=null) indices.add(best);
      indices.add(milestones.at(-1));
    } else {
      const count=Math.min(7,milestones.length);
      for (let j=0;j<count;j++) indices.add(milestones[Math.round(j*(milestones.length-1)/Math.max(1,count-1))]);
    }
    indices.add(trace.length-1);
    const frames=Array.from(indices).sort((a,b)=>a-b).map(index=>({
      index,kind:index===0?"predict":index===trace.length-1?"result":"walk",
    }));
    return {frames,move,reset,center,board(frame,guess,lang){
      return render(trace[frame.index].catalogLessonView,lang,frame.kind==="predict"?play:null);
    }};
  }

  document.getElementById("vizPanel").addEventListener("click",event=>{
    const button=event.target.closest("[data-ds-example]");
    if (!button || !presets[currentProblemId]) return;
    $("arrInput").value=JSON.stringify(presets[currentProblemId][button.dataset.dsExample]);
    runViz();
  });
  return {debug:render,lesson,center};
})();
