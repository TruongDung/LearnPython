"use strict";

window.chess2056 = (() => {
  const {search, step, coords, square} = chessTrace2056;
  const examples = [
    [["rook"],[[1,1]]], [["bishop"],[[4,3]]], [["queen"],[[1,1]]],
    [["rook","rook"],[[4,3],[4,5]]], [["rook","rook"],[[4,3],[4,4]]],
  ];
  const icons = {
    rook:'<path d="M7 5h5v5h5V5h6v5h5V5h5v10l-5 4v10H12V19l-5-4Z"/><path d="M12 19h16M9 29h22l2 6H7Z"/>',
    bishop:'<circle cx="20" cy="5" r="3"/><path d="M20 8Q4 21 14 26h12Q36 21 20 8ZM14 26l-5 5h22l-5-5M8 31h24l2 4H6ZM18 15l5 7m-6-1 7-5"/>',
    queen:'<path d="M11 26 5 10l9 8 6-12 6 12 9-8-6 16ZM11 26h18l2 5H9ZM9 31h22l2 4H7Z"/><circle cx="5" cy="9" r="3"/><circle cx="20" cy="5" r="3"/><circle cx="35" cy="9" r="3"/>',
  };
  const at = s => "("+coords(s).join(", ")+")";
  const runs = new WeakMap();
  function get(trace) {
    if (!runs.has(trace)) runs.set(trace,search(trace[0].catalogLessonView.args));
    return runs.get(trace);
  }

  function expand(data) {
    const run = search(data.original);
    if (run.total !== data.chessReplay || run.answer !== data.answer) throw Error("Inconsistent chess replay");
    const teaching = data.steps[0].catalogLessonView.teaching;
    // Preserve normal array indexing for the debugger without allocating
    // every frame. Only materialize a snapshot when the user visits it.
    const frames = new Proxy(new Array(run.total), {
      get(target,key,receiver) {
        if (typeof key==="string" && /^\d+$/.test(key) && +key<run.total) return step(run,+key,teaching);
        return Reflect.get(target,key,receiver);
      },
      has(target,key) {
        return typeof key==="string" && /^\d+$/.test(key) && +key<run.total || Reflect.has(target,key);
      },
    });
    runs.set(frames,run);
    return frames;
  }

  function lesson(trace) {
    const run=get(trace), {prep,jumps,landmarks,total}=run;
    const frames=[{kind:"predict",index:0}];
    const i=prep.findIndex(f=>f.line===19 && f.d>=3 && (f.dr || f.dc));
    frames.push({kind:"stand",index:prep.findIndex(f=>f.line===19)});
    frames.push({kind:"move",index:i});
    if (jumps.hit.length) {
      const moving=jumps.hit.find(k=>{
        const {selected,hit,i}=run.frame(k);
        return selected[i]>0 && selected[hit.j]>0 && (!landmarks.swap || k<landmarks.swap);
      });
      frames.push({kind:"hit",index:moving ?? jumps.hit[0]});
    }
    if (landmarks.swap) frames.push({kind:"swap",index:landmarks.swap});
    const valid=jumps.valid.find(k=>k>frames.at(-1).index && run.frame(k).selected.some(m=>m>1));
    if (valid) frames.push({kind:"valid",index:valid});
    frames.push({kind:"result",index:total-1});
    return {frames,board:(frame,guess,lang)=>board(run,frame.index,lang,frame.kind,guess)};
  }

  function grid(run, paths, t, targets, collision, tr) {
    const [pieces,positions]=run.args;
    const x=s=>34+s%8*40, y=s=>34+Math.floor(s/8)*40;
    const result = [];
    for (let i=0;i<8;i++) {
      result.push(`<text x="${34+i*40}" y="10">${i+1}</text><text x="6" y="${38+i*40}">${i+1}</text>`);
    }
    for(let s=0;s<64;s++) {
      const dark=(Math.floor(s/8)+s)%2;
      result.push(`<rect x="${x(s)-20}" y="${y(s)-20}" width="40" height="40" fill="var(--ch-tile${dark})"/>`);
      if (targets.includes(s)) result.push(`<circle cx="${x(s)}" cy="${y(s)}" r="5.5" fill="var(--visited-line)" stroke="var(--visited-ink)"/>`);
    }
    paths.forEach((path,i)=>{
      if (!path) return;
      const a=path[0],b=path[7];
      const tone=i===paths.findLastIndex(Boolean)?"current":"visited";
      result.push(`<path d="M${x(a)} ${y(a)} L${x(b)} ${y(b)}" stroke="var(--${tone}-line)" stroke-width="4" stroke-linecap="round" stroke-dasharray="4 6"/>
        <rect x="${x(b)-17}" y="${y(b)-17}" width="34" height="34" rx="8" stroke="var(--${tone}-line)" fill="none" stroke-width="3"/>`);
    });
    const occupied = new Map();
    pieces.forEach((piece,i)=>{
      const s=paths[i]?.[t] ?? square(...positions[i]);
      if (!occupied.has(s)) occupied.set(s,[]);
      occupied.get(s).push(i);
    });
    for (const [s,ids] of occupied) {
      const clash=collision===s;
      if (clash) result.push(`<rect data-study-state="invalid" x="${x(s)-20}" y="${y(s)-20}" width="40" height="40" rx="5" fill="var(--invalid-bg)" stroke="var(--invalid-line)" stroke-width="3"/>`);
      ids.forEach((i,index)=>{
        const scale=ids.length===1 ? .87 : .5;
        const dx=ids.length===1?0:(index%2?9:-9),dy=ids.length<=2?0:(index<2?-9:9);
        result.push(`<g transform="translate(${x(s)+dx} ${y(s)+dy}) scale(${scale}) translate(-20 -20)"
          fill="${i%2?'#26334c':'#fffdf4'}" stroke="${i%2?'#faf7ed':'#1d2d46'}" stroke-width="2.2" stroke-linejoin="round">
          <title>${pieces[i]} ${i+1} · ${at(s)}</title>${icons[pieces[i]]}</g>`);
        if (pieces.length>1 && ids.length===1) result.push(`<circle cx="${x(s)+12}" cy="${y(s)+12}" r="8" fill="#26334c"/>
          <text class="ch-number" x="${x(s)+12}" y="${y(s)+16}">${i+1}</text>`);
      });
      if (clash) result.push(`<circle cx="${x(s)+15}" cy="${y(s)-15}" r="10" fill="var(--invalid-line)"/><path d="M${x(s)+11} ${y(s)-19}l8 8m-8 0 8-8" stroke="var(--invalid-bg)" stroke-width="3"/>`);
    }
    return `<svg class="ch-grid" viewBox="0 0 338 338" role="img" aria-label="${tr('Bàn cờ','Chessboard')} · ${t}s">${result.join("")}</svg>`;
  }

  function board(run,index,language,kind,guess,second) {
    const tr=(vi,en)=>language==="vi"?vi:en;
    const {args:[pieces,positions],paths,answer,jumps}=run;
    const names={rook:tr("Xe","Rook"),queen:tr("Hậu","Queen"),bishop:tr("Tượng","Bishop")};
    const f=run.frame(index), {line,selected,hit}=f;
    const solo=pieces.length===1, predict=kind==="predict", final=line===36, debug=kind==="debug";
    const i=final?0:Math.min(f.i??0,pieces.length-1);
    const shown=paths.map((options,j)=>options[selected?.[j]] || null);
    const outside=f.x!==undefined && (f.x<1 || f.x>8 || f.y<1 || f.y>8);
    if (!outside && f.x!==undefined) {
      const dest=square(f.x,f.y);
      shown[i]=paths[i].find(p=>p[7]===dest);
    }
    const last=Math.max(0,...shown.map(p=>p? p.indexOf(p[7]):0));
    const time=second ?? hit?.t ?? f.t ?? last;
    const targets=predict || final && solo ? paths[0].map(p=>p[7])
      : !selected && f.size ? paths[i].slice(0,f.size).map(p=>p[7]) : [];
    const clash=hit && shown[i][time]===shown[hit.j][time] ? shown[i][time] : null;
    let message, state="";
    if (predict) {
      message=solo ? tr("Có bao nhiêu ô đích, kể cả ô ban đầu?","How many destinations, including staying put?")
        : tr(`Quân 1 có bao nhiêu ô đích trước khi xét va chạm?`,"How many destinations can piece 1 try before checking collisions?");
    } else if (final) {
      message=tr(`${answer} cách hợp lệ`,`${answer} valid combinations`); state="correct";
    } else if (hit) {
      message=tr(`Trùng ô ${at(hit.cell)} ở giây ${hit.t}`,`Collision at ${at(hit.cell)} at t = ${hit.t}s`);state="invalid";
    } else if (kind==="swap" || index===run.landmarks.swap) {
      message=tr("Đổi chỗ trong 1 giây vẫn hợp lệ","Swapping in one second is valid");state="correct";
    } else if (kind==="stand") {
      message=tr("Đứng yên cũng là một cách","Staying put counts too");
    } else if (line===28 || line===29) {
      message=tr("Không trùng ô · cộng 1","No collision · add 1");state="correct";
    } else if (outside) {
      message=tr(`(${f.x}, ${f.y}) ngoài bàn cờ`,`(${f.x}, ${f.y}) is off the board`);state="invalid";
    } else if (line===31 || line===33) {
      message=tr("Đường đi không trùng ô cùng lúc","No shared square at the same time");state="correct";
    } else if (line<=7) {
      message=tr("Xe ↕ ↔   ·   Tượng ⤢ ⤡   ·   Hậu cả hai","Rook ↕ ↔   ·   Bishop ⤢ ⤡   ·   Queen both");
    } else if (line<=22) {
      message=tr(`${names[pieces[i]]} · ${f.size??0} đường đã lưu`,`${names[pieces[i]]} · ${f.size??0} paths saved`);
      if (kind==="move") message=tr("Mỗi giây đi một ô, tới đích thì dừng","One square per second, then stop");
    } else message=tr("Lần lượt chọn đường cho từng quân","Choose one path per piece");

    const cards=positions.map(([r,c],j)=>{
      const path=shown[j], dest=path?.[7];
      return `<div class="ch-piece" ${!final && (i===j || path)?`data-study-state="${hit && (i===j||hit.j===j)?'invalid':i===j?'current':'visited'}"`:""}>
        <b>${j+1} · ${names[pieces[j]]}</b>
        <span>(${r}, ${c})${path ? ` → ${at(dest)}` : ""}</span>
      </div>`;
    }).join("");
    const clock=shown.some(Boolean)?`<div class="ch-clock"><small>${tr("Giây","Time")} · ${time}s</small>
      <div>${Array.from({length:8},(_,t)=>`<button data-ch-time="${t}" aria-pressed="${time===t}">${t}</button>`).join("")}</div></div>`:"";
    const count=paths[0].length;
    let breakdown="";
    if (solo && final) {
      const [r,c]=positions[0];
      const totals=[0,0,0,0];
      for(const path of paths[0]) {
        const [x,y]=coords(path[7]);
        totals[x===r && y===c ? 0 : r===x ? 1 : c===y ? 2 : 3]++;
      }
      breakdown=`<div class="ch-sum">${totals.map((n,j)=>n ? `<span>${[tr("Dừng","Stay"),"↔","↕","⤢ ⤡"][j]} <b>${n}</b></span>` : "").filter(Boolean).join(" + ")}</div>`;
    }
    const choices=predict ? `<div class="ch-quiz">${[count-1,count,count+1].sort((a,b)=>(a*17%11)-(b*17%11)).map(n=>
      `<button data-action="guess" data-value="${n}" aria-pressed="${guess===n}" ${guess===n?`data-study-state="${n===count?"correct":"invalid"}"`:""}>${n}${guess===n?(n===count?" ✓":" ×"):""}</button>`).join("")}</div>`:"";
    const tally=debug && !final && line>=24 ? `<div class="ch-total" data-study-state="visited">${tr("Đã đếm","Counted")} <b>${f.count}</b></div>`:"";
    const jump=(to,label)=>`<button data-ch-jump="${to}" ${to===undefined?'disabled':''}>${label}</button>`;
    const shortcuts=debug?`<div class="ch-jumps">
      ${jump(run.prep.length,tr("Tới DFS","Jump to DFS"))}
      ${jump(jumps.valid.find(n=>n>index),tr("+1 tiếp","+1 next"))}
      ${jumps.hit.length?jump(jumps.hit.find(n=>n>index),tr("Va chạm","Collision")):""}
      ${run.landmarks.swap?jump(run.landmarks.swap,tr("Đổi chỗ","Swap")):""}
    </div>`:"";
    const presets=[names.rook,names.bishop,names.queen,tr("Hai xe","Two rooks"),tr("Đổi chỗ","Swap")];
    return `<section class="ch2056" data-guided-id="2056" data-ch-kind="${kind}" data-ch-index="${index}" data-code-line="${line}" aria-live="polite">
      <div class="ch-body">${grid(run,shown,time,targets,clash,tr)}
        <div class="ch-side">
          <div class="ch-heading" ${state?`data-study-state="${state}"`:""}>${message}</div>
          <div class="ch-pieces">${cards}</div>
          ${predict?`<small class="ch-key">● ${tr("Ô có thể đến","Possible destination")}</small>`:""}
          ${choices}${breakdown}${clock}${tally}${shortcuts}
        </div>
      </div>
      <div class="ch-presets">${presets.map((label,k)=>`<button data-ch-example="${k}" aria-pressed="${JSON.stringify(run.args)===JSON.stringify(examples[k])}">${label}</button>`).join("")}</div>
    </section>`;
  }
  const panel=document.getElementById("vizPanel");
  panel.addEventListener("click",event=>{
    const button=event.target.closest(".ch2056 button");
    if (!button || currentProblemId!==2056) return;
    const {chExample,chJump,chTime}=button.dataset;
    if (chExample!==undefined) {
      $("arrInput").value=JSON.stringify(examples[+chExample]);
      runViz();
    } else if (chTime!==undefined) {
      stopPlay();
      const host=button.closest(".ch2056");
      const {chKind,chIndex}=host.dataset;
      const parent=host.parentElement;
      host.outerHTML=board(get(steps),+chIndex,lang,chKind,undefined,+chTime);
      parent.querySelector(`[data-ch-time="${chTime}"]`)?.focus({preventScroll:true});
    } else if (chJump!==undefined) {
      stopPlay(); stepIndex=+chJump; renderStep();
    }
  });
  return {expand,lesson,debug:(trace,v,lang)=>board(get(trace),v.chessIndex,lang,"debug")};
})();
