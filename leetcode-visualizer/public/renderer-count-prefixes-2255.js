'use strict';

const prefix2255Runs = new WeakMap();
function prefix2255Stops(timeline) {
  if (!prefix2255Runs.has(timeline)) {
    const stops = [];
    timeline.forEach(({prefix2255View:v},at) => {
      if (['count','stop','long'].includes(v.phase)) {
        stops.push({ at, index:v.i, pass:v.phase === 'count' });
      }
    });
    prefix2255Runs.set(timeline,stops);
  }
  return prefix2255Runs.get(timeline);
}

function renderCountPrefixes2255(step) {
  const host = $('treeView');
  const tr = (vi,en) => lang === 'vi' ? vi : en;
  const { args:[words,s], locals:{count}, line, branch } = step.catalogLessonView;
  const { phase,i,j,matched,length,size } = step.prefix2255View;
  const samples = [
    [tr('Mẫu 1','Sample 1'), ['a','b','c','ab','bc','abc'], 'abc'],
    [tr('Từ trùng','Duplicates'), ['a','a','aa','a'], 'aa'],
    [tr('Lệch giữa','Mismatch'), ['car','cart','cat','ca'], 'cat'],
    [tr('Quá dài','Too long'), ['apple','apps','pp'], 'app'],
  ];
  const stops = prefix2255Stops(steps);
  const next = stops.find(stop => stop.at > stepIndex);
  const total = i === null && phase !== 'init';
  const goal = [...s], word = i === null ? [] : [...words[i]];
  const mismatch = phase === 'different' || phase === 'stop';
  const tooLong = phase === 'long' || phase === 'length' && branch;
  const success = phase === 'count' || phase === 'complete';
  const tone = mismatch || tooLong ? 'fail' : success || total || phase === 'same' ? 'pass' : '';
  const chips = stops.map(({at,index,pass}) => {
    const state = at > stepIndex ? '' : pass ? 'pass' : 'fail';
    return `<button type="button" data-replay-step="${at}" class="${state}" ${index===i?'aria-current="step"':''}>
      <small>${index}</small><b>${escapeHtml(words[index]) || '∅'}</b><span>${state ? pass ? '✓' : '×' : '·'}</span></button>`;
  }).join('');

  function comparison() {
    const n = Math.max(size,length,1);
    const columns = Array.from({length:n},(_,p) => {
      const bad = mismatch && p === j || tooLong && p >= size;
      const cursor = p === (tooLong ? size : j);
      const state = bad ? 'fail' : p < matched ? 'pass' : cursor ? 'check' : '';
      const mark = bad ? '×' : p < matched ? '✓' : cursor ? '?' : p < word.length ? '┊' : '';
      return `<div class="cp-col ${state} ${cursor?'cursor':''}">
        <small>${cursor && j !== null ? 'j=' : ''}${p}</small>
        <b class="${p>=size?'empty':''}">${escapeHtml(goal[p] ?? '')}</b>
        <span>${mark}</span>
        <b class="${p>=word.length?'empty':''}">${escapeHtml(word[p] ?? '')}</b></div>`;
    }).join('');
    return `<div class="cp-labels"><b>s</b><b>word</b></div><div class="cp-scroll">
      <div class="cp-columns">${columns}</div></div>`;
  }

  function result() {
    const letters = chars => chars.map(ch => `<b>${escapeHtml(ch)}</b>`).join('') || '<b>∅</b>';
    const rows = stops.filter(stop=>stop.pass).map(({at,index}) =>
      `<button type="button" data-replay-step="${at}"><small>[${index}]</small>${letters([...words[index]])}<span>✓</span></button>`);
    return `<div class="cp-scroll cp-results">
      <div><small>s</small>${letters(goal)}</div>
      ${rows.join('') || `<strong>∅ · ${tr('Không có tiền tố','No prefixes')}</strong>`}
    </div>`;
  }

  function formula() {
    switch (phase) {
      case 'init': return 'count = 0';
      case 'pick': return `word = words[${i}]`;
      case 'length': case 'long': return `${length} ${tooLong?'&gt;':'≤'} ${size} → ${tooLong?'continue':'✓'}`;
      case 'letter': return `word[${j}] ↔ s[${j}]`;
      case 'different': case 'same': case 'stop':
        return `${escapeHtml(word[j])} ${mismatch?'≠':'='} ${escapeHtml(goal[j])} ${mismatch?'→ break':'✓'}`;
      case 'complete': return `${matched} / ${length} ✓ → else`;
      case 'count': return `count = ${count-1} + 1 = ${count}`;
      case 'end': return tr('Đã xét hết','Checked') + ` · ${words.length} / ${words.length}`;
      case 'result': return `return ${count}`;
    }
  }

  host.innerHTML = `<div class="tp-viz cp2255" data-line="${line}" data-phase="${phase}">
    <header><b>words <small>${i === null ? total ? words.length : 0 : i+1} / ${words.length}</small></b>
      <strong>count = ${count}</strong></header>
    <div class="cp-words">${chips || '[]'}</div>
    <section>
      <div class="cp-stage ${total?'done':''}">${total ? result() : comparison()}</div>
      <div class="cp-math ${tone}">${formula()}</div>
    </section>
    <nav class="cp-actions">
      ${pictureReplayButton(tr('Làm lại','Restart'),0)}
      ${pictureReplayButton(tr('Dòng tiếp','Next line')+' <kbd>F10</kbd>',step.final?null:stepIndex+1)}
      ${pictureReplayButton(tr('Xét xong từ','Finish word')+' →',next?.at)}
      ${pictureReplayButton(tr('Kết quả','Result'),steps.length-1,step.final)}
    </nav>
    ${pictureReplayExamples(samples.map(([label])=>label))}
  </div>`;
  pictureReplayBind(host,samples.map(([,list,target])=>()=>{
    stopPlay();
    $('arrInput').value = JSON.stringify([list,target]);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((button,k)=>{
    const [,list,target] = samples[k];
    button.setAttribute('aria-pressed',String(s===target && JSON.stringify(list)===JSON.stringify(words)));
  });
  host.querySelectorAll('button').forEach(button=>{
    button.onkeydown = e => { if (e.key===' ' || e.key==='Enter') e.stopPropagation(); };
  });
  const cursor = host.querySelector('.cursor');
  const track = host.querySelector('.cp-scroll');
  if (cursor) track.scrollLeft = cursor.offsetLeft - (track.clientWidth-cursor.offsetWidth)/2;
  const chip = host.querySelector('.cp-words [aria-current]');
  if (chip) chip.parentElement.scrollTop = chip.offsetTop - (chip.parentElement.clientHeight-chip.offsetHeight)/2;
}
