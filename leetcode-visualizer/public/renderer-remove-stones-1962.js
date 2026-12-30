'use strict';

function renderRemoveStones1962(step) {
  const host = $('treeView');
  const t = (vi,en)=>lang==='vi'?vi:en;
  const {piles,active,turn,total} = step.stones1962View;
  const {line,locals:x} = step.catalogLessonView;
  const {heap,k,value,removed,remaining} = x;
  const samples = [
    [t('Ví dụ 1','Example 1'),[5,4,9],2],
    [t('Ví dụ 2','Example 2'),[4,3,6,7],3],
    [t('Bằng nhau','Ties'),[6,6,6],3],
    [t('Một đống','One pile'),[7],4],
  ];
  const initial = x.piles.reduce((a,b)=>a+b,0);
  const scale = Math.max(...x.piles);
  const splitting = line>=8 && line<=10;
  const next = target=>steps.findIndex((s,i)=>i>stepIndex && s.codeLines[0]===target);
  const label = (name,n)=>`<span>${name} <strong>${n}</strong></span>`;

  function drawPile(size,i) {
    const selected = i===active;
    const before = selected && splitting && line!==10?value:size;
    const cut = selected && splitting && line!==10?removed:0;
    const top = scale<=20?Math.max(0,96-18*Math.max(3,Math.ceil(scale/4))):0;
    let drawing = '';
    if (scale<=20) {
      // Draw a full row from the bottom up, centering the last partial row.
      for (let j=0;j<before;j++) {
        const row = Math.floor(j/4);
        const cx = 42 + (j%4 - (Math.min(4,before-row*4)-1)/2)*20;
        const cy = 90-row*18;
        const taken = j>=before-cut;
        drawing += `<g transform="translate(${cx} ${cy})" class="${taken?'taken':'rock'}">
          <path d="M-9 2 -6 -5 1 -8 7 -5 9 2 5 7 -5 7Z" fill="currentColor"/>
          <path d="M-6 -3 1 -6 5 -4 -1 -1Z" fill="white" opacity=".38"/>
          ${taken?'<path d="M-3 -3 3 3 M3 -3 -3 3" stroke="white" stroke-width="1.8"/>':''}</g>`;
      }
    } else {
      const h = n=>Math.max(2,94*n/scale);
      drawing = `<rect x="17" width="50" rx="5" y="${97-h(before)}" height="${h(before)}" fill="currentColor" class="${cut?'taken':''}"/>
        <rect x="17" width="50" rx="5" y="${97-h(before-cut)}" height="${h(before-cut)}" fill="currentColor"/>`;
    }
    return `<div class="rs-pile ${selected?'selected':''}">
      <small>${selected && line<=7?'▼ ':''}#${i+1}</small>
      <svg viewBox="0 ${top} 84 ${100-top}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${drawing}</svg>
      <b>${size}</b>
    </div>`;
  }

  function operation() {
    if (line===3) return `piles · ${piles.length} ${t('đống','piles')}`;
    if (line===4) return `${x.piles[0]} → ${heap[0]}`;
    if (line===5 || (line===6 && active!=null)) return `heap[0] = ${heap[0]} → max = ${-heap[0]}`;
    if (line===7) return `pop · −(${-value}) = ${value}`;
    if (line===8) return `${t('Bỏ','Remove')} · ${value} // 2 = <span class="rs-cut">${removed}</span>`;
    if (line===9 || line===10) return `${value} − <span class="rs-cut">${removed}</span> = <span class="rs-keep">${remaining}</span>`;
    return line===11?`return −sum(heap) = ${total}`:`k = ${k} ✓`;
  }
  const heapCells = heap?.map((n,i)=>`<b class="${line>=5 && !i?'root':''}">${n}</b>`).join('');
  const transfer = line===7?`→ pop ${-value}`:line===10?`← push ${-remaining}`:'';
  host.innerHTML = `<div class="rs1962">
    ${pictureReplayExamples(samples.map(([name])=>name))}
    <section>
      <header>${label(t('Lượt','Turn'),turn+' / '+k)}
        ${label(t('Tổng','Total'),total===initial?total:initial+' → '+total)}
      </header>
      <div class="rs-board">${piles.map(drawPile).join('')}</div>
      <div class="rs-math ${step.final?'rs-keep':''}">${operation()}</div>
      <div class="rs-heap">
        <strong>heap</strong>
        <div class="rs-cells">${heapCells||(heap?'[ ]':'—')}</div>
        ${transfer?`<b class="rs-transfer">${transfer}</b>`:''}
      </div>
    </section>
    <nav class="rs-jump">
      ${pictureReplayButton(t('Lấy ra','Pop'),next(7))}
      ${pictureReplayButton(t('Bỏ nửa','Halve'),next(8))}
      ${pictureReplayButton(t('Đưa lại','Push'),next(10))}
      ${pictureReplayButton(t('Kết quả','Result'),steps.length-1,step.final)}
    </nav>
  </div>`;
  pictureReplayBind(host,samples.map(([,array,turns])=>()=>{
    stopPlay();
    $('arrInput').value=JSON.stringify([array,turns]);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((button,i)=>{
    const [,array,turns] = samples[i];
    button.setAttribute('aria-pressed',String(k===turns && x.piles.join()===array.join()));
  });
  host.querySelectorAll('button').forEach(button=>{
    button.onkeydown=e=>{if (e.key===' '||e.key==='Enter') e.stopPropagation();};
  });
  const board = host.querySelector('.rs-board');
  const current = host.querySelector('.rs-pile.selected');
  if (current) board.scrollLeft = current.offsetLeft+(current.offsetWidth-board.clientWidth)/2;
}
