'use strict';

function renderLonelyPixel531(step) {
  const host = $('treeView');
  const t = (vi,en)=>lang==='vi'?vi:en;
  const {phase,r,c} = step.pixel531View;
  const {line,locals:x} = step.catalogLessonView;
  const {picture,rows,cols,row_count:row,col_count:col,answer} = x;
  const samples = [
    [t('Đường chéo','Diagonal'),['WWB','WBW','BWW']],
    [t('Trùng hàng, cột','Shared rows & columns'),['BBWW','WWBW','WWBW','WWWB']],
    [t('Một hàng','Single row'),['WWBWW']],
    [t('Toàn trắng','All white'),['WWW','WWW']],
  ];
  const key = (a,b)=>a*cols+b;
  const starts = new Map(), checks = new Map(), outcomes = new Map();
  let nextBlack = -1;
  // Jump to real trace lines. Only reveal verdicts already reached in this replay.
  steps.forEach((frame,j)=>{
    const v = frame.pixel531View;
    const l = frame.codeLines[0];
    if (!starts.has(v.phase)) starts.set(v.phase,j);
    if (l===15 || l===17 || l===19 || l===20) {
      const id = key(v.r,v.c);
      checks.set(id,j);
      if (l!==15 && j<=stepIndex) outcomes.set(id,l===20?'pass':'fail');
    }
    if (j>stepIndex && nextBlack<0 && (l===9||l===16)) nextBlack=j;
  });
  const phases = [['count',t('1 · Đếm','1 · Count')],['check',t('2 · Kiểm tra','2 · Check')],['done',t('Kết quả','Result')]];
  const tabs = phases.map(([id,name])=>pictureReplayButton(name,starts.get(id),phase===id)).join('');
  const rowFail = (line===16||line===17) && row[r]!==1;
  const colFail = (line===18||line===19) && col[c]!==1;
  const selected = c!==null;
  const black = selected && picture[r][c]==='B';
  function pixel(a,b) {
    const id = key(a,b), dark = picture[a][b]==='B';
    const current = a===r && b===c;
    const conflict = dark && !current && ((rowFail && a===r)||(colFail && b===c));
    const outcome = outcomes.get(id);
    const classes = ['px-cell',dark?'black':'white',a===r?'along':'',b===c?'down':'',
      current?'current':'',conflict?'conflict':'',outcome||''].join(' ');
    const label = `[${a}, ${b}] · ${picture[a][b]}`;
    return `<button type="button" class="${classes}" data-replay-step="${checks.get(id)}"
      aria-label="${label}" title="${label}"><span>${outcome?outcome==='pass'?'✓':'×':''}</span></button>`;
  }
  function total(count,axis,active,updated,fail) {
    const style = fail?'fail':active?axis:'';
    return `<b class="px-total ${style} ${updated?'updated':''}">${count??'·'}</b>`;
  }
  const numbers = Array.from({length:cols},(_,j)=>j);
  const grid = `<div class="px-scroll"><div class="px-grid" style="--cols:${cols}">
    <small>r/c</small>${numbers.map(j=>`<small class="${j===c?'col':''}">${j}</small>`).join('')}
    <b class="row">→</b>
    ${picture.map((_,a)=>`<small class="${a===r?'row':''}">${a}</small>
      ${numbers.map(b=>pixel(a,b)).join('')}
      ${total(row?.[a],'row',a===r,a===r && line===9,a===r && rowFail)}`).join('')}
    <b class="col">↓</b>
    ${numbers.map(b=>total(col?.[b],'col',b===c,b===c && line===10,b===c && colFail)).join('')}<span></span>
  </div></div>`;
  function counter(axis,label,num,updated,checked) {
    const status = checked ? num===1?'pass':'fail' : '';
    const value = updated ? `${num-1} → ${num}` : num??'·';
    return `<span class="px-counter ${axis} ${updated?'updated':''}">
      ${label}
      <b>${value}</b>${checked?`<b class="${status}">${num===1?'✓':'✕'}</b>`:''}</span>`;
  }
  function detail() {
    if (step.final) {
      const hits = [...outcomes].filter(([,result])=>result==='pass').map(([id])=>
        pictureReplayButton(`[${Math.floor(id/cols)}, ${id%cols}]`,checks.get(id))).join('');
      return `<div class="px-hits">${hits||t('Không có ô cô đơn','No lonely pixels')}</div>`;
    }
    if (!selected) return `<small>${t('Bấm một ô để xem kết quả','Click a pixel to inspect it')}</small>`;
    const mark = line===20?'<strong class="pass">+1</strong>':!black && line>=14?'<strong>×</strong>':'';
    return `<div class="px-check">
      <b>[${r}, ${c}] ${black?'B':'W'}</b>
      ${counter('row',t('Hàng','Row'),row[r],line===9,line>=16)}
      ${counter('col',t('Cột','Col'),col[c],line===10,line>=18)}
      ${mark}</div>`;
  }
  const answerLabel = line===20?`${answer-1} → ${answer}`:answer??'·';
  host.innerHTML = `<div class="px531">
    ${pictureReplayExamples(samples.map(([label])=>label))}
    <nav class="px-tabs">${tabs}</nav>
    <section>
      <header><b>${rows} × ${cols}</b>
        <span class="row">→ row_count</span><span class="col">↓ col_count</span>
      </header>
      ${grid}
      <div class="px-detail">${detail()}</div>
    </section>
    <footer>${pictureReplayButton(t('Ô đen tiếp →','Next black →'),nextBlack)}
      <strong class="pass">${step.final?'return':'answer'} = ${answerLabel}</strong>
    </footer>
  </div>`;
  pictureReplayBind(host,samples.map(([,image])=>()=>{
    stopPlay();
    $('arrInput').value=JSON.stringify([image]);
  }));
  const image = picture.map(v=>typeof v==='string'?v:v.join(''));
  host.querySelectorAll('[data-replay-example]').forEach((button,k)=>{
    button.setAttribute('aria-pressed',String(image.join()===samples[k][1].join()));
  });
  host.querySelectorAll('button').forEach(button=>{
    button.onkeydown=e=>{if (e.key===' '||e.key==='Enter') e.stopPropagation();};
  });
  const scroll = host.querySelector('.px-scroll');
  const current = host.querySelector('.px-cell.current');
  if (current) {
    scroll.scrollLeft=current.offsetLeft+(current.offsetWidth-scroll.clientWidth)/2;
    scroll.scrollTop=current.offsetTop+(current.offsetHeight-scroll.clientHeight)/2;
  }
}
