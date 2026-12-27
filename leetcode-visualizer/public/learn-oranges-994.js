"use strict";

function orangesLesson(trace) {
  const at = i => trace[i].rottingOrangesView;
  const end = trace.length - 1;
  const {answer,grid,cols,rows} = at(end);
  const fruitCells = grid.flat();
  const lastMinute = Math.max(0,...fruitCells.map(c=>c.rottenMinute));
  const frames = [{kind:"predict",index:0,minute:0}];
  // DFS may revisit a fruit with a shorter time. Use final infection times
  // for the picture, and keep a corresponding source position for Debug.
  const amounts=Array(lastMinute+1).fill(0);
  for (const c of fruitCells) if (c.rottenMinute>0) amounts[c.rottenMinute]++;
  let index=0, infected=0;
  const layered=trace.some(s=>s.rottingOrangesView.event==="minute-complete");
  for (let minute=1;minute<=lastMinute;minute++) {
    if (answer>=0 && minute===lastMinute) break;
    infected+=amounts[minute];
    while (++index<end) {
      const v=at(index);
      if (layered ? v.event==="minute-complete" && v.minutes===minute
        : v.grid.flat().filter(c=>c.rottenMinute>0).length>=infected) break;
    }
    if (index<end) frames.push({kind:"minute",index,minute});
  }
  frames.push({kind:"result",index:end,minute:lastMinute});
  const choices = [...new Set([-1,0,Math.max(1,answer-1),Math.max(2,answer),Math.max(3,answer+1)])];
  const goal = tr => tr("Mỗi phút, cam thối lây sang các ô kề ↑ ↓ ← →. Sau bao lâu thì hết cam tươi?",
    "Each minute, rot spreads to neighbors ↑ ↓ ← →. How long until no fresh oranges remain?");
  function board(frame,guess,lang) {
    const tr=(vi,en)=>lang==="vi"?vi:en;
    const minute=frame.minute;
    const result=frame.kind==="result", predict=frame.kind==="predict";
    const cells=fruitCells.map(c=>c.rottenMinute>minute ? {...c,value:1} : c);
    const fresh=cells.filter(c=>c.value===1).length;
    const labels=[tr("Trống","Empty"),tr("Tươi","Fresh"),tr("Thối","Rotten")];
    function fruit(value) {
      if (!value) return "·";
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <path fill="${value===1?"#469543":"#716542"}" d="M24 12Q9 14 9 2Q23 1 24 12M24 13Q25 3 36 4Q36 11 24 13"/>
        <circle cx="24" cy="27" r="17.5" fill="${value===1?"#ffab2e":"#966349"}" stroke="${value===1?"#ca660f":"#5b392b"}" stroke-width="1.5"/>
        ${value===1?'<path d="M12 24Q14 17 20 16" stroke="#ffe7ad" stroke-width="4" stroke-linecap="round" fill="none"/>'
          :'<path d="M15 19L33 35M15 35L33 19" stroke="#ffebe2" stroke-width="4" stroke-linecap="round"/>'}
      </svg>`;
    }
    const tiles=cells.map(({value,row,col,rottenMinute})=>{
      const changed=value===2 && minute>0 && rottenMinute===minute;
      const state=changed?"current":value===2?"visited":value===1 && result?"invalid":"";
      return `<span class="og-tile" data-value="${value}" ${state?`data-study-state="${state}"`:""}
        role="img" aria-label="${row}, ${col} · ${labels[value]}">${fruit(value)}</span>`;
    }).join("");
    const feedback=result ? (answer<0 ? tr("−1 · Còn cam tươi bị cách ly","−1 · Isolated fresh fruit remains")
      : tr(`${answer} phút · Không còn cam tươi`,`${answer} min · No fresh oranges left`))
      : predict ? (guess===undefined ? tr("Chọn số phút để dự đoán","Predict the minutes") :
          guess===answer ? tr("Đúng rồi!","Correct!") : tr("Thử lại hoặc xem từng phút","Try again or step through"))
        : tr("Viền vàng · vừa thối trong phút này","Yellow border · just turned rotten");
    return `<section class="og994" style="--cols:${cols};--rows:${rows}">
      <div class="og-stats"><b>${tr("Phút","Minute")} ${minute}</b>
        ${fruit(1)} ${labels[1]} ${fresh} ${fruit(2)} ${labels[2]} ${cells.filter(c=>c.value===2).length}</div>
      <div class="og-board">${tiles}</div>
      <div class="og-info" aria-live="polite"><b>${feedback}</b>
        ${predict?`<div>${choices.map(v=>`<button data-action="guess" data-value="${v}" aria-pressed="${guess===v}">${v===-1?tr("Không thể","Impossible"):v}</button>`).join("")}</div>`:""}
      </div>
    </section>`;
  }
  return {frames,goal,board,snapToMilestones:true};
}
