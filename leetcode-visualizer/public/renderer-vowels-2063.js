'use strict';

// The timeline is immutable. Keep one set of jump targets instead of copying
// every previous ending count into every Python frame.
const vowelRuns2063 = new WeakMap();
function vowelIndex2063(timeline, word) {
  if (vowelRuns2063.has(timeline)) return vowelRuns2063.get(timeline);
  const sums = [], additions = [], prefix = [0];
  timeline.forEach((s,at)=>{
    const { phase } = s.vowels2063View;
    if (phase === 'add') additions.push(at);
    if (phase === 'sum') sums.push(at);
  });
  for (const ch of word) prefix.push(prefix.at(-1) + Number('aeiou'.includes(ch)));
  const index = {sums,additions,prefix};
  vowelRuns2063.set(timeline,index);
  return index;
}

function renderVowels2063(step) {
  const host = $('treeView');
  const tr = (vi,en) => lang === 'vi' ? vi : en;
  const {phase,i} = step.vowels2063View;
  const {line, args:[word], locals:{ch,ending,total}} = step.catalogLessonView;
  const {sums,additions,prefix} = vowelIndex2063(steps,word);
  const samples = [
    ['aba','aba'], ['abc','abc'], [tr('Toàn nguyên âm','All vowels'),'aeiou'],
    [tr('Không nguyên âm','No vowels'),'ltcd'], ['noosabasboosa','noosabasboosa'],
  ];
  const vowel = p => prefix[p+1] > prefix[p];
  const valueAt = p => steps[sums[p]].catalogLessonView.locals.ending;
  const done = step.final || phase === 'end';
  const added = phase === 'add' || phase === 'sum' && vowel(i);
  const button = pictureReplayButton;

  function tape() {
    const cells = [...word].map((letter,p)=>{
      const ready = sums[p]<=stepIndex || p===i && added;
      const active = p===i;
      return `<button type="button" class="${vowel(p)?'vowel':''}" data-replay-step="${sums[p]}"
        aria-label="word[${p}] = ${letter}" ${active?'aria-current="step"':''}>
        <small>${active?'i=':''}${p}</small><b>${letter}</b>
        <strong>${ready?valueAt(p):'·'}</strong></button>`;
    }).join('');
    return `<div class="vw-source">
      <div class="vw-label"><small>i</small><b>word</b><small>ending</small></div>
      <div class="vw-scroll"><div class="vw-track">${cells}</div></div></div>`;
  }

  function overview() {
    const n = word.length;
    const title = `${n*(n+1)/2} ${tr('chuỗi con','substrings')}`;
    if (n > 8) {
      const max = done ? valueAt(n-1) : n;
      const bars = sums.map((at,p)=>{
        const value = done ? valueAt(p) : p+1;
        return `<button type="button" data-replay-step="${at}" class="${vowel(p)?'vowel':''}">
          <small>${value}</small><span style="height:${Math.round(88*value/(max||1))}px"></span>
          <b>${word[p]}</b></button>`;
      }).join('');
      return `<header><b>${title}</b><small>${done?'ending':'i + 1'}</small></header>
        <div class="vw-scroll"><div class="vw-bars">${bars}</div></div>`;
    }
    const groups = sums.map((at,end)=>{
      const parts = Array.from({length:end+1},(_,start)=>{
        const letters = [...word.slice(start,end+1)].map((c,k)=>
          `<b class="${vowel(start+k)?'vowel':''}">${c}</b>`).join('');
        return `<span class="vw-mini">${letters}${done?`<em>${prefix[end+1]-prefix[start]}</em>`:''}</span>`;
      }).join('');
      return `<button type="button" data-replay-step="${at}" data-ending="${end}">
        <small>i = ${end}</small>${parts}</button>`;
    }).join('');
    return `<header><b>${title}</b><small class="vowel">a e i o u</small></header>
      <div class="vw-scroll"><div class="vw-groups">${groups}</div></div>`;
  }

  // All rows end at i. The rightmost column alone accounts for the increment.
  function suffixes(offset=0) {
    const size = 7, end = Math.min(i+1,offset+size);
    const pager = i<size ? '' : `<div class="vw-pages">
      <button type="button" data-vw-offset="${offset-size}" ${offset===0?'disabled':''}>←</button>
      <small>${offset+1}–${end} / ${i+1}</small>
      <button type="button" data-vw-offset="${end}" ${end===i+1?'disabled':''}>→</button></div>`;
    const rows = [];
    for (let start=offset;start<end;start++) {
      const before = prefix[i]-prefix[start];
      const tiles = [];
      if (start < i-9) tiles.push(`<small>…${i-9-start}…</small>`);
      for (let p=Math.max(start,i-9);p<=i;p++) {
        let tone = vowel(p)?'vowel':'';
        if (p===i) tone = added?'new':phase==='vowel'?'check':'last';
        tiles.push(`<b class="${tone}">${word[p]}</b>`);
      }
      const extra = added ? `${before} <b class="new">+1</b> =` : phase==='vowel' ? '<b class="check">+1 →</b>' : '';
      rows.push(`<div class="vw-row" data-start="${start}">
        <small>[${start}…${i}]</small><div>${tiles.join('')}</div>
        <span>${extra}</span><strong>${phase==='vowel'?'·':before+Number(added)}</strong>
      </div>`);
    }
    return `<header><b>${tr('Kết thúc tại','Ending at')} i = ${i}</b>
      ${pager || `<small>${i+1} ${tr('chuỗi con','substring'+(i?'s':''))}</small>`}</header>
      <div class="vw-scroll"><div class="vw-rows">${rows.join('')}</div></div>`;
  }

  function equation() {
    switch (phase) {
      case 'init': return 'ending = 0';
      case 'total': return 'total = 0';
      case 'pick': return `word[${i}] = ${ch} · ending = ${ending}`;
      case 'vowel': return `${ch} ∈ aeiou → +${i+1}`;
      case 'consonant': return `${ch} ∉ aeiou → +0`;
      case 'add': return `ending = ${ending-i-1} <b class="new">+ ${i+1}</b> = ${ending}`;
      case 'sum': return `total = ${total-ending} + ${ending} = ${total}`;
      case 'end': return word.length<=8 ? sums.map((_,p)=>valueAt(p)).join(' + ')+' = '+total : 'total = '+total;
      case 'result': return `return ${total}`;
    }
  }

  host.innerHTML = `<div class="tp-viz vw2063" data-line="${line}" data-phase="${phase}">
    <header><b>ending = ${ending}</b><strong>total = ${total ?? '·'}</strong></header>
    ${tape()}
    <section>
      <div class="vw-picture">${i===null?overview():suffixes()}</div>
      <div class="vw-math ${done?'new':''}">${equation()}</div>
    </section>
    <nav class="vw-actions">
      ${button(tr('Làm lại','Restart'),0)}
      ${button(tr('Dòng tiếp','Next line')+' <kbd>F10</kbd>',step.final?null:stepIndex+1)}
      ${button(tr('Nguyên âm tiếp','Next vowel')+' →',additions.find(at=>at>stepIndex))}
      ${button(tr('Kết quả','Result'),steps.length-1,step.final)}
    </nav>
    ${pictureReplayExamples(samples.map(([label])=>label))}
  </div>`;
  pictureReplayBind(host,samples.map(([,sample])=>()=>{
    stopPlay();
    $('arrInput').value = JSON.stringify([sample]);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((el,k)=>{
    el.setAttribute('aria-pressed',String(word===samples[k][1]));
  });
  const picture = host.querySelector('.vw-picture');
  function bindPages() {
    picture.querySelectorAll('[data-vw-offset]').forEach(el=>{
      el.onclick = ()=>{
        stopPlay();
        picture.innerHTML = suffixes(Number(el.dataset.vwOffset));
        bindPages();
      };
    });
    const rows = picture.querySelector('.vw-rows');
    if (rows) rows.parentElement.scrollLeft = rows.scrollWidth;
  }
  if (picture) bindPages();
  host.querySelectorAll('button').forEach(el=>{
    el.onkeydown = e => { if (e.key===' ' || e.key==='Enter') e.stopPropagation(); };
  });
  const current = host.querySelector('.vw-track [aria-current]');
  if (current) {
    const scroll = current.parentElement.parentElement;
    scroll.scrollLeft = current.offsetLeft - (scroll.clientWidth-current.offsetWidth)/2;
  }
}
