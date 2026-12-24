'use strict';

// The timeline is immutable. Keep one set of jump targets instead of copying
// every previous dp value into every Python frame.
const appealRuns2262 = new WeakMap();
function appealIndex2262(timeline) {
  if (appealRuns2262.has(timeline)) return appealRuns2262.get(timeline);
  const sums = [], repeats = [];
  timeline.forEach((s,at)=>{
    const { phase, prev } = s.appeal2262View;
    if (phase === 'sum') sums.push(at);
    if (phase === 'gain' && prev >= 0) repeats.push(at);
  });
  const index = {sums,repeats};
  appealRuns2262.set(timeline,index);
  return index;
}

function renderAppeal2262(step) {
  const host = $('treeView');
  const tr = (vi,en) => lang === 'vi' ? vi : en;
  const {phase,i,prev,gain} = step.appeal2262View;
  const {line, args:[s], locals:{c,dp,ans}} = step.catalogLessonView;
  const {sums,repeats} = appealIndex2262(steps);
  const samples = ['abbca','code','aaaa','abc','abca'];
  const dpAt = p => steps[sums[p]].catalogLessonView.locals.dp;
  const distinct = (start,end) => end < start ? 0 : new Set(s.slice(start,end+1)).size;
  const done = step.final || phase === 'end';
  const counted = phase === 'gain' || phase === 'sum' || phase === 'record';
  const button = pictureReplayButton;

  function tape() {
    const cells = [...s].map((letter,p)=>{
      const ready = sums[p]<=stepIndex || p===i && counted;
      const active = p===i;
      const tone = active ? '' : p===prev ? 'prev' : i!==null && p>prev && p<i ? 'gain' : '';
      return `<button type="button" class="${tone}" data-replay-step="${sums[p]}"
        aria-label="s[${p}] = ${letter}" ${active?'aria-current="step"':''}>
        <small>${active?'i=':''}${p}</small><b>${letter}</b>
        <strong>${ready?dpAt(p):'·'}</strong></button>`;
    }).join('');
    return `<div class="ap-source">
      <div class="ap-label"><small>i</small><b>s</b><small>dp</small></div>
      <div class="ap-scroll"><div class="ap-track">${cells}</div></div></div>`;
  }

  function overview() {
    const n = s.length;
    const title = `${n*(n+1)/2} ${tr('chuỗi con','substrings')}`;
    if (n > 8) {
      const max = done ? Math.max(...sums.map((_,p)=>dpAt(p))) : 1;
      const bars = sums.map((at,p)=>{
        const value = done ? dpAt(p) : 0;
        return `<button type="button" data-replay-step="${at}">
          <small>${done?value:'·'}</small><span style="height:${done?Math.round(88*value/(max||1)):4}px"></span>
          <b>${s[p]}</b></button>`;
      }).join('');
      return `<header><b>${title}</b><small>dp</small></header>
        <div class="ap-scroll"><div class="ap-bars">${bars}</div></div>`;
    }
    const groups = sums.map((at,end)=>{
      const parts = Array.from({length:end+1},(_,start)=>{
        const letters = [...s.slice(start,end+1)].map(ch=>`<b>${ch}</b>`).join('');
        return `<span class="ap-mini">${letters}${done?`<em>${distinct(start,end)}</em>`:''}</span>`;
      }).join('');
      return `<button type="button" data-replay-step="${at}" data-ending="${end}">
        <small>i = ${end}</small>${parts}</button>`;
    }).join('');
    return `<header><b>${title}</b><small>${tr('số ký tự phân biệt','distinct characters')}</small></header>
      <div class="ap-scroll"><div class="ap-groups">${groups}</div></div>`;
  }

  // All rows end at i. Only starts after prev gain a distinct character.
  function suffixes(offset=0) {
    const size = 7, end = Math.min(i+1,offset+size);
    const pager = i<size ? '' : `<div class="ap-pages">
      <button type="button" data-ap-offset="${offset-size}" ${offset===0?'disabled':''}>←</button>
      <small>${offset+1}–${end} / ${i+1}</small>
      <button type="button" data-ap-offset="${end}" ${end===i+1?'disabled':''}>→</button></div>`;
    const rows = [];
    for (let start=offset;start<end;start++) {
      const before = distinct(start,i-1);
      const gained = start > prev;
      const tiles = [];
      if (start < i-9) tiles.push(`<small>…${i-9-start}…</small>`);
      for (let p=Math.max(start,i-9);p<=i;p++) {
        let tone = p===prev ? 'prev' : p>prev && p<i ? 'gain' : '';
        if (p===i) tone = counted && gained ? 'new' : phase==='pick' ? 'check' : 'last';
        tiles.push(`<b class="${tone}">${s[p]}</b>`);
      }
      const extra = counted && gained ? `${before} <b class="new">+1</b> =`
        : phase==='pick' && gained ? '<b class="check">+1 →</b>' : '';
      rows.push(`<div class="ap-row" data-start="${start}">
        <small>[${start}…${i}]</small><div>${tiles.join('')}</div>
        <span>${extra}</span><strong>${phase==='pick'?before:before+Number(counted&&gained)}</strong>
      </div>`);
    }
    return `<header><b>${tr('Kết thúc tại','Ending at')} i = ${i}</b>
      ${pager || `<small>${gain} ${tr('chuỗi con được +1','substrings gain +1')}</small>`}</header>
      <div class="ap-scroll"><div class="ap-rows">${rows.join('')}</div></div>`;
  }

  function equation() {
    switch (phase) {
      case 'init-ans': return 'ans = 0';
      case 'init-dp': return 'dp = 0';
      case 'init-last': return 'lastSeen = {}';
      case 'pick': return prev < 0
        ? `s[${i}] = ${c} · ${tr('chưa thấy','not seen yet')}`
        : `s[${i}] = ${c} · lastSeen = ${prev}`;
      case 'gain': return `dp += ${i} − (${prev}) = <b class="new">+${gain}</b> → ${dp}`;
      case 'sum': return `ans = ${ans-dp} + ${dp} = ${ans}`;
      case 'record': return `lastSeen['${c}'] = ${i}`;
      case 'end': return s.length<=8 ? sums.map((_,p)=>dpAt(p)).join(' + ')+' = '+ans : 'ans = '+ans;
      case 'result': return `return ${ans}`;
    }
  }

  host.innerHTML = `<div class="tp-viz ap2262" data-line="${line}" data-phase="${phase}">
    <header><b>dp = ${dp ?? '·'}</b><strong>ans = ${ans}</strong></header>
    ${tape()}
    <section>
      <div class="ap-picture">${i===null?overview():suffixes()}</div>
      <div class="ap-math ${done?'new':''}">${equation()}</div>
    </section>
    <nav class="ap-actions">
      ${button(tr('Làm lại','Restart'),0)}
      ${button(tr('Dòng tiếp','Next line')+' <kbd>F10</kbd>',step.final?null:stepIndex+1)}
      ${button(tr('Lần lặp tiếp','Next repeat')+' →',repeats.find(at=>at>stepIndex))}
      ${button(tr('Kết quả','Result'),steps.length-1,step.final)}
    </nav>
    ${pictureReplayExamples(samples)}
  </div>`;
  pictureReplayBind(host,samples.map(sample=>()=>{
    stopPlay();
    $('arrInput').value = JSON.stringify([sample]);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((el,k)=>{
    el.setAttribute('aria-pressed',String(s===samples[k]));
  });
  const picture = host.querySelector('.ap-picture');
  function bindPages() {
    picture.querySelectorAll('[data-ap-offset]').forEach(el=>{
      el.onclick = ()=>{
        stopPlay();
        picture.innerHTML = suffixes(Number(el.dataset.apOffset));
        bindPages();
      };
    });
    const rows = picture.querySelector('.ap-rows');
    if (rows) rows.parentElement.scrollLeft = rows.scrollWidth;
  }
  if (picture) bindPages();
  host.querySelectorAll('button').forEach(el=>{
    el.onkeydown = e => { if (e.key===' ' || e.key==='Enter') e.stopPropagation(); };
  });
  const current = host.querySelector('.ap-track [aria-current]');
  if (current) {
    const scroll = current.parentElement.parentElement;
    scroll.scrollLeft = current.offsetLeft - (scroll.clientWidth-current.offsetWidth)/2;
  }
}
