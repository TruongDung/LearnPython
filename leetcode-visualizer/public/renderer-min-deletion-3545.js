'use strict';

const deletionRuns3545 = new WeakMap();
function deletionStops3545(timeline) {
  if (deletionRuns3545.has(timeline)) return deletionRuns3545.get(timeline);
  const counts = [], lastCount = new Map(), removals = new Map();
  let sort = -1;
  timeline.forEach((step,at)=>{
    const {phase} = step.deletion3545View;
    const {ch} = step.catalogLessonView.locals;
    if (phase==='count') {
      counts.push(at);
      lastCount.set(ch,at);
    }
    if (phase==='sort') sort = at;
    if (phase==='remove') removals.set(ch,at);
  });
  const stops = {counts,lastCount,sort,removals};
  deletionRuns3545.set(timeline,stops);
  return stops;
}

function renderMinDeletion3545(step) {
  const host = $('treeView');
  const tr = (vi,en) => lang==='vi' ? vi : en;
  const {line,args:[s,k],locals:{freq,ch,order,extra,deleted},branch,result} = step.catalogLessonView;
  const {phase,index,scanned,removed} = step.deletion3545View;
  const {counts,lastCount,sort,removals} = deletionStops3545(steps);
  const original = [...lastCount.keys()];
  const colors = new Map(original.map((letter,p)=>[letter,'hue'+p%5]));
  const letters = order ?? original;
  const distinct = Object.keys(freq).length;
  const remaining = distinct-removed;
  const gone = new Set(order?.slice(0,removed));
  const choosing = phase==='pick' || phase==='remove';
  const active = index!==null || choosing ? ch : null;
  const samples = [
    [tr('Nhiều nhóm','Mixed'),'abracadabra',2],
    [tr('Bằng nhau','Tie'),'abc',2],
    [tr('Không cần xóa','No deletion'),'aabb',2],
    ['k = 1','yyyzzzz',1],
    [tr('Xen kẽ','Interleaved'),'abacabad',2],
  ];
  const button = pictureReplayButton;

  function input() {
    const cells = [...s].map((letter,p)=>{
      const state = gone.has(letter) ? 'gone' : choosing && ch===letter ? 'picked' :
        p===index ? 'cursor' : p<scanned ? 'read' : '';
      return `<button type="button" data-replay-step="${counts[p]}" aria-label="s[${p}] = ${letter}"
        class="${colors.get(letter)} ${state}" ${index===p?'aria-current="step"':''}>
        <small>${p}</small><b>${letter}</b></button>`;
    }).join('');
    return `<div class="md-scroll"><div class="md-word">${cells}</div></div>`;
  }

  function histogram() {
    const max = Math.max(1,...Object.values(freq));
    const columns = letters.map((letter,p)=>{
      const count = freq[letter] ?? 0;
      const discard = order && p<extra;
      const tone = gone.has(letter) ? 'gone' : discard ? 'cut' :
        order || step.final ? 'keep' : count ? 'read' : '';
      const target = discard ? removals.get(letter) : lastCount.get(letter);
      const icon = gone.has(letter) ? '×' : discard ? '−' : order || step.final ? '✓' : '';
      const blocks = max <= 7
        ? '<i></i>'.repeat(count)
        : `<i style="height:calc((100% - 25px) * ${count/max})"></i>`;
      return `<button type="button" data-replay-step="${target}" data-letter="${letter}" data-freq="${count}"
        class="${colors.get(letter)} ${tone} ${letter===active?'focus':''} ${order && p===extra?'boundary':''}"
        aria-label="freq[${letter}] = ${count}">
        <div class="md-bar"><strong>${count || '·'}</strong><div>${blocks}</div></div>
        <b>${letter} <span>${icon}</span></b></button>`;
    }).join('');
    const label = order
      ? `<small><b class="cut">− ${extra}</b> &nbsp;│&nbsp; <b class="keep">✓ ${k}</b></small>`
      : `<small>${scanned} / ${s.length}</small>`;
    return `<header><b>${order?'freq ↑':'freq'}</b>${label}</header>
      <div class="md-scroll"><div class="md-chart" style="--levels:${Math.min(7,Math.max(max,4))}">${columns}</div></div>`;
  }

  function formula() {
    switch (phase) {
      case 'init': return 'freq = {}';
      case 'read': return `s[${index}] = '${ch}'`;
      case 'count': return `freq['${ch}'] = ${freq[ch]-1} + 1 = ${freq[ch]}`;
      case 'scanned': return `len(freq) = ${distinct}`;
      case 'extra': return `extra = ${distinct} − ${k} = ${extra}`;
      case 'test': return `${extra} ≤ 0 ${branch?'✓':'×'}`;
      case 'sort': return `${tr('Xóa','Remove')} ${extra} · ${tr('Giữ','Keep')} ${k}`;
      case 'reset': return 'deleted = 0';
      case 'pick': return `'${ch}' × ${freq[ch]}`;
      case 'remove': return `deleted = ${deleted-freq[ch]} + ${freq[ch]} = ${deleted}`;
      case 'enough': return `${distinct} − ${removed} = ${remaining} ≤ k`;
      case 'result': return gone.size>1 ? `${[...gone].map(c=>freq[c]).join(' + ')} = ${result}` : 'return '+result;
    }
  }

  function kept() {
    const cells = [...s].filter(letter=>!gone.has(letter)).map(letter=>`<b>${letter}</b>`);
    return `<div class="md-kept"><small>${tr('Còn lại','Kept')}</small>
      <div class="md-scroll"><div>${cells.join('')}</div></div></div>`;
  }

  const next = [...removals.values()].find(at=>at>stepIndex);
  host.innerHTML = `<div class="tp-viz md3545" data-line="${line}" data-phase="${phase}">
    <header>
      <b>k = ${k}</b>
      <span>${tr('Loại chữ','Distinct')} <b>${remaining}</b></span>
      <strong>${tr('Đã xóa','Deleted')} ${deleted ?? result ?? 0}</strong>
    </header>
    ${input()}
    <section>
      ${histogram()}
      <div class="md-math ${step.final?'keep':''}">${formula()}</div>
      ${step.final?kept():''}
    </section>
    <nav class="md-actions">
      ${button(tr('Làm lại','Restart'),0)}
      ${button(tr('Dòng tiếp','Next line')+' <kbd>F10</kbd>',step.final?null:stepIndex+1)}
      ${button(tr('Sắp xếp','Sort'),sort,phase==='sort')}
      ${button(tr('Xóa tiếp','Next deletion')+' →',next)}
      ${button(tr('Kết quả','Result'),steps.length-1,step.final)}
    </nav>
    ${pictureReplayExamples(samples.map(([label])=>label))}
  </div>`;
  pictureReplayBind(host,samples.map(([,word,limit])=>()=>{
    stopPlay();
    $('arrInput').value = JSON.stringify([word,limit]);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((el,p)=>{
    el.setAttribute('aria-pressed',String(s===samples[p][1] && k===samples[p][2]));
  });
  host.querySelectorAll('button').forEach(el=>{
    el.onkeydown = e => { if (e.key===' ' || e.key==='Enter') e.stopPropagation(); };
  });
  host.querySelectorAll('.md-scroll').forEach(scroll=>{
    const cursor = scroll.querySelector('.cursor,.picked,.focus') || scroll.querySelector('.boundary');
    if (cursor) scroll.scrollLeft = cursor.offsetLeft-(scroll.clientWidth-cursor.offsetWidth)/2;
  });
}
