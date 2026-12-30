"use strict";
// Learn follows the winning branch of the Python replay. Debug retains every
// event, including rejected choices, repeated states and recursive returns.
window.searchPictures = (() => {
  const text = language => (vi,en) => language === "vi" ? vi : en;
  const item = (value, state) => `<b class="sp-tag" data-study-state="${state}">${value}</b>`;
  const label = str => `<div class="sp-label">${str}</div>`;
  const view = step => step.catalogLessonView;
  const ids = pairs => pairs.filter(([,n]) => n !== 0).map(([id]) => id);
  const signed = n => n > 0 ? "+" + n : String(n).replace("-", "−");
  const samples = {
    465: [
      [[ [0,1,10],[2,0,5] ]],
      [[ [0,1,10],[1,0,1],[1,2,5],[2,0,5] ]],
      [[ [0,1,5],[2,3,7],[1,3,2] ]],
      [[ [0,1,6],[1,2,6],[2,0,6] ]],
    ],
    488: [["WWRRBBWW","WRBRW"], ["RRGGRR","G"], ["G","GGGGG"], ["WRRBBW","RB"], ["RRWWRRBBRR","WB"]],
  };
  function heading(v,t,phase) {
    const names = v.id === 488
      ? [t("Ví dụ 1","Example 1"),t("Dây chuyền","Cascade"),t("Một màu","One color"),t("Thiếu bi","Too few"),t("Tách cặp","Split a pair")]
      : [t("Ví dụ 1","Example 1"),t("Bù trừ","Netting"),t("Thử nhiều cặp","Alternatives"),t("Vòng tròn","Cycle")];
    const current = samples[v.id].findIndex(a => JSON.stringify(a) === JSON.stringify(v.args));
    return `<div class="sp-head"><strong>${phase}</strong>
      <select aria-label="${t("Đổi ví dụ","Change example")}" data-sp-case="${v.id}">
        ${current < 0 ? `<option selected disabled hidden>${t("Tùy chỉnh","Custom")}</option>` : ""}
        ${names.map((s,i) => `<option value="${i}" data-preview="${v.id===488?samples[v.id][i][0]:samples[v.id][i][0].length+" × 3"}" ${i === current ? "selected" : ""}>${s}</option>`).join("")}
      </select></div>`;
  }
  const wrap = (v, body) => `<section class="sp-viz" data-lesson-id="${v.id}" data-source-line="${v.line}">${body}</section>`;

  // A negative balance was paid out earlier. It receives money now. A
  // positive balance pays it back; the DFS may reverse the sign of j.
  const person = id => `<span class="sp-person">P${id}</span>`;
  function transfer([from,to,amount],state="visited") {
    return `<div class="sp-transfer" data-study-state="${state}">${person(from)}
      <span class="sp-arrow"><b>${amount}</b><i></i></span>${person(to)}</div>`;
  }
  function ledger(pairs,t,active=[],done=0,totals=null) {
    const max = Math.max(1,...pairs.map(([,n]) => Math.abs(n)));
    return `<div class="sp-key"><span>− ${t("Cần nhận","Receives")}</span><span>+ ${t("Cần trả","Pays")}</span></div>
      <div class="sp-ledger">${pairs.map(([id,n],i) => {
        const amount = i < done ? 0 : n;
        const status = active.includes(i) ? "current" : !amount ? "correct" : "visited";
        return `<div class="sp-account" data-study-state="${status}">${person(id)}
          ${totals ? `<small>${totals.get(id).received} − ${totals.get(id).sent}</small>` : ""}
          <div class="sp-track"><i class="${amount < 0 ? "sp-neg" : "sp-pos"}" style="width:${50*Math.abs(amount)/max}%"></i></div>
          <strong>${amount ? signed(amount) : "✓ 0"}</strong></div>`;
      }).join("") || item(t("Không còn nợ","All settled"),"correct")}</div>`;
  }
  function payment(v) {
    const x = v.locals, people = ids(x.balance.__pairs__);
    const n = x.debts[x.start];
    return [people[n < 0 ? x.j : x.start], people[n < 0 ? x.start : x.j], Math.abs(n)];
  }
  function balances(v,t) {
    const x = v.locals, pairs = x.balance?.__pairs__ || [];
    if (!x.debts) return ledger(pairs,t,pairs.flatMap(([id],i) =>
      (v.line === 8 && id === x.sender || v.line === 9 && id === x.receiver) ? [i] : []));
    const settled = v.line >= 26 && v.line <= 28;
    const active = [x.start,x.j].filter(i => i != null && i < x.debts.length);
    return ledger(ids(pairs).map((id,i) => [id,x.debts[i]]),t,active,(x.start ?? 0) + Number(settled));
  }
  function accounts(trace) {
    const first = view(trace[0]), transfers = first.args[0], answer = view(trace.at(-1)).result;
    const people = [...new Set(transfers.flatMap(([a,b])=>[a,b]))];
    const net = trace.findIndex(s => view(s).line === 11);
    const totals = new Map(people.map(id=>[id,{received:0,sent:0}]));
    for (const [from,to,amount] of transfers) {
      totals.get(from).sent += amount;
      totals.get(to).received += amount;
    }
    const initialDebts = view(trace[net]).locals.debts;
    const payers = initialDebts.filter(n=>n>0).length, recipients = initialDebts.length-payers;
    const lowerBound = Math.max(payers,recipients);
    // The start prefix is implicit in Python. Only a completed recursive
    // branch (return 0) is a valid sequence of transfers.
    const path = [];
    let best = null, guess = null;
    trace.forEach((step,index) => {
      const v = view(step);
      if (v.line === 26) path.push(index);
      if (v.line === 30) path.pop();
      if (v.line === 18 && (!best || path.length < best.length)) best = path.slice();
    });
    const frames = [{kind:"predict",index:0},{kind:"net",index:net},
      ...best.map((index,i)=>({kind:"pay",index,i})),{kind:"result",index:trace.length-1}];
    function board(frame,_,language) {
      const t = text(language), v = view(trace[frame.index]);
      if (frame.kind === "predict") {
        const choices = Array.from({length:Math.max(3,people.length > 10 ? 10 : people.length)},(_,i)=>i);
        return wrap(v,heading(v,t,t("Đã chuyển","Past transfers")) +
          `<div class="sp-flows">${transfers.map(a=>transfer(a)).join("") || "∅"}</div>
          <div class="sp-question">${t("Cần thêm mấy giao dịch?","How many more transfers?")}</div>
          <div class="sp-choices">${choices.map(i => `<button data-picture-move="${i}" aria-pressed="${guess===i}" data-study-state="${guess===i?i===answer?"correct":"invalid":"visited"}">${i}</button>`).join("")}</div>
          <div role="status">${guess === null ? t("Mũi tên chỉ hướng chuyển tiền.","Arrows show who paid whom.") :
            guess === answer ? item(t("✓ Chính xác","✓ Correct"),"correct") : item(guess < answer ? t("Thử nhiều hơn","Try more") : t("Thử ít hơn","Try fewer"),"invalid")}</div>`);
      }
      if (frame.kind === "result") {
        return wrap(v,heading(v,t,t("Cách trả ngắn nhất","Shortest settlement")) +
          `<div class="sp-flows">${best.map(i=>transfer(payment(view(trace[i])),"correct")).join("")}</div>
          ${ledger(people.map(id=>[id,0]),t)}
          ${answer && lowerBound===answer ? label(payers>=recipients ?
            t(`${payers} người phải trả → cần ít nhất ${answer} giao dịch.`,`${payers} payers → at least ${answer} transfers.`) :
            t(`${recipients} người phải nhận → cần ít nhất ${answer} giao dịch.`,`${recipients} recipients → at least ${answer} transfers.`)) : ""}
          ${item(t(`Tối thiểu ${answer} giao dịch`,`Minimum transfers · ${answer}`),"best")}`);
      }
      if (frame.kind === "net") return wrap(v,heading(v,t,t("Số dư sau khi bù trừ","Net balances")) +
        label(t("Đã nhận − đã gửi = số dư","Received − sent = balance")) +
        ledger(v.locals.balance.__pairs__ || [],t,[],0,totals) +
        (initialDebts.length ? item(t("Ghép hai người trái dấu","Pair opposite signs"),"current") : item(t("Đã cân bằng","Already balanced"),"correct")));
      const {old,debts,j,start} = v.locals;
      return wrap(v,heading(v,t,t(`Giao dịch ${frame.i + 1}`,`Transfer ${frame.i + 1}`)) +
        transfer(payment(v),"current") + balances(v,t) +
        item(`${signed(old)} ${debts[start]<0?"−":"+"} ${Math.abs(debts[start])} = ${signed(debts[j])}`,"correct"));
    }
    return {frames,board,move:value=>{guess=Number(value);},reset:()=>{guess=null;},snapToMilestones:true,
      goal:t=>t("Chuyển tiền ít lần nhất để số dư của mọi người về <b>0</b>.",
        "Bring everyone's balance to <b>0</b> in the fewest transfers.")};
  }

  function debugAccounts(v,t) {
    const x = v.locals, line = v.line;
    const net = x.balance?.__pairs__ || [];
    const pair = line >= 22 && line <= 32 && x.j != null;
    const title = line === 30 ? t("Hoàn tác","Undo") : v.final ? t("Tối thiểu","Minimum") :
      !x.debts ? t("Giao dịch ban đầu","Original transfers") : t("Thử ghép số dư","Try pairing balances");
    let focus;
    if (v.final) focus = item(t(`${v.result} giao dịch`,`Transfers · ${v.result}`),"best");
    else if (!x.debts) focus = x.sender != null && !(line === 6 && !v.branch) ?
      transfer([x.sender,x.receiver,x.amount],"current") :
      `<div class="sp-flows">${v.args[0].map(a=>transfer(a)).join("") || "∅"}</div>`;
    else if (line === 22 && !v.branch) focus = item(x.debts[x.start]*x.debts[x.j] >= 0 ?
      t("Không trái dấu","Not opposite signs") : t("Đã thử số dư này","Already tried"),"invalid");
    else if (line === 30) focus = item(`↶ debts[${x.j}] = ${signed(x.old)}`,"visited");
    else if (line === 18 || line === 33) focus = item(`return ${v.returned}`,"correct");
    else if (pair) focus = transfer(payment(v),line === 26 ? "correct" : "current");
    else focus = item(`${t("Độ sâu","Depth")} · ${v.frames.length-1}`,"visited");
    const calls = v.frames.slice(1).map(f=>`settle(${f.locals.start})`);
    const progress = ["start","j","candidate","best"].filter(k=>x[k]!=null).map(k=>
      item(`${k} = ${x[k]}`,k==="best"?"best":v.changed.includes(k)?"current":"visited")).join("");
    return heading(v,t,title) + focus +
      (v.final ? ledger(net.map(([id])=>[id,0]),t) : net.length || x.debts ? balances(v,t) : "") +
      `<div class="sp-stats">${progress}</div>${calls.length ? label(calls.join(" → ")) : ""}`;
  }

  const runs = /R{3,}|Y{3,}|B{3,}|G{3,}|W{3,}/g;
  function marble(c,extra="") {
    return `<span class="sp-ball sp-${c} ${extra}">${c}</span>`;
  }
  function lane(row,t,{at=-1,pop=false,select=false}={}) {
    const removed = new Set();
    if (pop) for (const m of row.matchAll(runs)) {
      for (let i=0; i<m[0].length; i++) removed.add(m.index + i);
    }
    const balls = [...row].map((c,i) => {
      const ball = marble(c,removed.has(i) ? "sp-pop" : i === at ? "sp-at" : "");
      return select ? `<button data-picture-move="hand-${i}" aria-pressed="${i===at}" aria-label="${t("Chọn","Pick")} ${c}">${ball}</button>` : ball;
    }).join("");
    return `<div class="sp-lane">${balls || `<span class="sp-empty">∅ · ${t("Trống","Empty")}</span>`}</div>`;
  }
  function change(before,after,t,options) {
    return `<div class="sp-reaction">${lane(before,t,options)}
      <div class="sp-down">↓ ${item(`−${before.length-after.length}`,"correct")}</div>${lane(after,t)}</div>`;
  }
  function zuma(trace) {
    const first = view(trace[0]), [board,hand] = first.args, answer = view(trace.at(-1)).result;
    // Mirror just the parent links of the BFS queue. Store indexes of the
    // actual insert and collapse events, never infer the path from color counts.
    const queue = [];
    let head = 0, path = [], branch = [], lastPath = [], prune = -1;
    trace.forEach((step,index) => {
      const v = view(step), x = v.locals;
      if (v.line === 15) queue.push(branch);
      if (v.line === 19) { path = queue[head++]; lastPath = path; }
      if (v.line === 24 && v.branch && prune < 0) prune = index;
      if (v.line === 38) branch = [...path,index];
      if (v.line === 8 && x.text !== x.after) branch.push(index);
      if (v.line === 46) queue.push(branch);
    });
    const route = answer < 0 ? lastPath : branch;
    const layers = Array.from({length:answer + 1},(_,i)=>item(i===answer?`${i} ✓`:i,i===answer?"best":"visited"));
    const frames = [{kind:"predict",index:0}];
    for (const index of route) frames.push({kind:view(trace[index]).line === 38 ? "insert":"remove",index});
    if (answer < 0 && !route.length && prune >= 0) frames.push({kind:"short",index:prune});
    frames.push({kind:"result",index:trace.length-1});
    let pick = 0, gap = null;
    function move(value) {
      const [kind,num] = value.split("-");
      if (kind === "hand") pick = Number(num);
      if (kind === "gap") gap = Number(num);
    }
    function trial(t) {
      const controls = Array.from({length:board.length+1},(_,i) => `<button data-picture-move="gap-${i}"
          aria-label="${t("Chèn vào khe","Insert at gap")} ${i}" aria-pressed="${i===gap}">+</button>`).join("");
      const groups = board.replace(runs,"") !== board;
      if (!board || !hand || groups) return label(t("Hàng bi","Board")) + lane(board,t,{pop:groups}) +
        label(t("Bi trên tay","Hand")) + lane(hand,t);
      let preview = "";
      if (gap != null) {
        const placed = board.slice(0,gap)+hand[pick]+board.slice(gap);
        let after = placed;
        while (true) {
          const next = after.replace(runs,"");
          if (next === after) break;
          after = next;
        }
        preview = lane(placed,t,{at:gap}) + (after !== placed ? `<div class="sp-down">↓</div>${lane(after,t)}` :
          item(t("Chưa đủ 3 bi liền nhau","No run of 3 yet"),"current"));
      }
      return `${label(t("① Chọn một bi trên tay","① Choose one ball from your hand"))}
        ${lane(hand,t,{at:pick,select:true})}
        ${label(t("② Chọn dấu + để thử chèn","② Tap + to preview an insertion"))}
        <div class="sp-board">${lane(board,t)}<div class="sp-gaps">${controls}</div></div>
        <div aria-live="polite">${preview || `<div class="sp-rule">${marble("R")}${marble("R")}${marble("R")} → ∅</div>`}</div>`;
    }
    function render(frame,_,language) {
      const t = text(language), v = view(trace[frame.index]), x = v.locals;
      if (frame.kind === "predict") return wrap(v,heading(v,t,t("Thử một lượt","Try one insertion"))+trial(t));
      if (frame.kind === "result") {
        const moves = route.map(i=>view(trace[i])).filter(s=>s.line===38);
        return wrap(v,heading(v,t,t("Kết quả BFS","BFS result")) + lane(board,t) +
          (answer > 0 ? `<div class="sp-stats">${t("Số lần chèn","Insertions")} ${layers.join(" → ")}</div>` : "") +
          (answer < 0 ? `${label(t("Bi trên tay","Hand"))}${lane(hand,t)}${item(t("−1 · Không còn cách xóa hết","−1 · No way to clear the row"),"invalid")}` :
            `<div class="sp-plan">${moves.map(s=>`<span>+ ${marble(s.locals.ball)}</span>`).join("")} → ∅</div>
              ${item(t(`Ít nhất ${answer} lần chèn`,`Minimum insertions · ${answer}`),"best")}`));
      }
      if (frame.kind === "short") return wrap(v,heading(v,t,t("Thiếu bi","Not enough balls"))+shortage(x,t));
      const title = frame.kind === "insert" ? t(`Lượt ${x.depth+1} · Chèn ${x.ball}`,`Move ${x.depth+1} · Insert ${x.ball}`)
        : t("Xóa nhóm cùng màu","Remove matching runs");
      const body = frame.kind === "insert" ?
        `${lane(x.row,t)}<div class="sp-down">↓ ${item(`+ ${x.ball}`,"current")}</div>${lane(x.placed,t,{at:x.i})}` :
        change(x.text,x.after,t,{pop:true});
      return wrap(v,heading(v,t,title) + body + label(t("Còn trên tay","Remaining hand")) + lane(x.rest ?? hand,t));
    }
    function center(root) {
      // Long rows still scroll inside their track. Follow the chosen gap
      // and the next highlighted run when moving through the solution.
      if (gap != null) centerInLane(root.querySelector(".sp-board"), root.querySelector(`[data-picture-move="gap-${gap}"]`));
      centerRows(root);
    }
    return {frames,board:render,move,center,reset:()=>{pick=0;gap=null;},snapToMilestones:true,
      goal:t=>t("<b>3+ bi cùng màu liền nhau</b> sẽ biến mất. Cần chèn ít nhất mấy bi để xóa hết hàng?",
        "Runs of <b>3 or more</b> matching balls disappear. How few insertions can clear the row?")};
  }
  function shortage(x,t) {
    const balls = [...(x.row+x.left)];
    const color = [...x.row].find(c => balls.filter(b=>b===c).length < 3);
    const all = balls.filter(c=>c===color);
    return lane(x.row,t) + label(t("Bi trên tay","Hand")) + lane(x.left,t) +
      `<div class="sp-plan">${marble(color)} ${item(`${all.length} < 3`,"invalid")}</div>`;
  }
  function debugZuma(v,t) {
    const x = v.locals, line = v.line, [board,hand] = v.args;
    const row = x.row ?? x.board ?? board;
    const insideClean = x.text !== undefined;
    const placed = line >= 38 && line <= 46;
    const selecting = line >= 27 && line <= 36 && !(line === 27 && !v.branch);
    const short = line === 25 || line === 24 && v.branch;
    const left = x.left ?? x.hand ?? hand;
    const gap = line >= 29 && line <= 36 && !(line === 29 && !v.branch);
    const title = v.final ? t("Kết quả","Result") : short ? t("Bỏ nhánh thiếu bi","Prune this state") :
      insideClean ? t("Kiểm tra dây chuyền","Check for a cascade") :
      placed ? t("Sau khi chèn","After insertion") : selecting ? t("Thử vị trí","Try a position") : t("Hàng đang xét","Current row");
    let body;
    if (v.final) body = lane(v.result < 0 ? board : "",t) + item(v.result < 0 ?
      t("−1 · Không có lời giải","−1 · Impossible") : t(`Tối thiểu ${v.result} lượt`,`Minimum · ${v.result}`),v.result<0?"invalid":"best");
    else if (short) body = shortage(x,t);
    else {
      if (insideClean) {
        body = x.after != null && x.text !== x.after ? change(x.text,x.after,t,{pop:true}) : lane(x.text,t);
      } else if (placed) {
        body = line === 38 ? lane(x.placed,t,{at:x.i}) : lane(x.following,t);
        if (line === 44 && !v.branch) body += item(t("Đã duyệt","Already seen"),"visited");
      } else {
        body = lane(row,t,{at:gap?x.i:-1});
        if (gap) body += item(`i = ${x.i}`, "current");
        if ([31,36].includes(line)) body += item(line===31?t("Trùng vị trí","Equivalent gap"):t("Bỏ qua","Skip"),"invalid");
      }
      body += label(t("Trên tay","Hand")) + lane((placed || insideClean && x.placed) ? x.rest : left,t,
        {at:selecting ? left.indexOf(x.ball) : -1});
    }
    const queue = x["list(queue)[:2]"] || [];
    const stats = [];
    if (x.depth != null) stats.push(item(`depth = ${x.depth}`,"current"));
    if (x["len(queue)"] != null) stats.push(item(`queue · ${x["len(queue)"]}`,"visited"));
    if (x["len(seen)"] != null) stats.push(item(`seen · ${x["len(seen)"]}`,"visited"));
    return heading(v,t,title) + body + `<div class="sp-stats">${stats.join("")}</div>` +
      (queue.length && !v.final ? `<div class="sp-front">${label(t("Đầu hàng đợi","Queue front"))}${queue.map(([s,,d])=>`<div>${d} → ${lane(s,t)}</div>`).join("")}</div>` : "");
  }


  function centerInLane(lane,node) {
    if (!lane || !node || lane.scrollWidth <= lane.clientWidth) return;
    lane.scrollLeft += node.getBoundingClientRect().left - lane.getBoundingClientRect().left -
      (lane.clientWidth - node.offsetWidth)/2;
  }
  function centerRows(root) {
    for (const lane of root.querySelectorAll(".sp-lane")) centerInLane(lane,lane.querySelector(".sp-at,.sp-pop"));
  }

  function debug(step) {
    const v = view(step), t = text(lang);
    const host = document.getElementById("treeView");
    const jumps = v.id === 465 ? [[26,t("Ghép","Pair")],[30,t("Hoàn tác","Undo")],[28,t("Cập nhật","Update best")]] :
      [[38,t("Chèn","Insert")],[8,t("Xóa","Remove")],[19,t("Lấy từ queue","Dequeue")]];
    const buttons = jumps.map(([line,name])=>{
      let next = -1;
      for (let i=stepIndex+1; i<steps.length; i++) {
        const candidate = view(steps[i]);
        if (candidate.line !== line) continue;
        if (v.id===488 && line===8 && candidate.locals.text===candidate.locals.after) continue;
        next = i;
        break;
      }
      return `<button type="button" data-sp-next="${next}" ${next<0?"disabled":""}>${name} ↗</button>`;
    });
    host.innerHTML = wrap(v,(v.id === 465 ? debugAccounts(v,t) : debugZuma(v,t)) +
      `<div class="sp-jumps">${buttons.join("")}</div>`);
    centerRows(host);
  }
  const panel = document.getElementById("vizPanel");
  panel.addEventListener("change",event=>{
    const id = event.target.dataset.spCase;
    if (!id) return;
    stopPlay();
    document.getElementById("arrInput").value = JSON.stringify(samples[id][Number(event.target.value)]);
    runViz();
  });
  panel.addEventListener("click",event=>{
    const button = event.target.closest("[data-sp-next]");
    if (!button || button.disabled) return;
    stopPlay();
    stepIndex = Number(button.dataset.spNext);
    renderStep();
  });
  return {accounts,zuma,debug};
})();
