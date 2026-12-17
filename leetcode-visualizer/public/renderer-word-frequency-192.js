'use strict';

function renderWordFrequency192(step) {
  const host = $('treeView');
  const t = (vi,en)=>lang==='vi' ? vi : en;
  const samples = [
    [t('Mẫu','Example'),'the day is sunny the the\nthe sunny is is'],
    [t('Đồng hạng','Tied counts'),'sun rain wind\nrain sun'],
    [t('Khoảng trắng','Whitespace'),'   blue   sky\n\nblue\tblue   sky  '],
    [t('Trống','Empty'),''],
  ];
  const shell = step.codeBlock===2;
  const {active,processed,ranked,output} = step.frequency192View;
  const x = step.catalogLessonView?.locals;
  const words = shell ? step.frequency192View.words : x.words;
  const line = step.codeLines[0];
  const source = shell ? problemData.code2 : problemData.code;
  const stages = shell ? [[1,'tr'],[2,'sed'],[3,'sort'],[4,'uniq'],[5,'sort ↓'],[6,'awk']] :
    [[3,t('Tách từ','Split')],[5,t('Đếm','Count')],[8,t('Ghép cặp','Pairs')],[9,t('Xếp hạng','Rank')],[10,t('Kết quả','Result')]];
  const countSteps = [];
  const lines = new Map();
  steps.forEach((s,j)=>{
    const l = s.codeLines[0];
    if (!lines.has(l)) lines.set(l,j);
    if (!shell && l===6) countSteps.push(j);
  });
  const nav = stages.map(([l,label],j)=>{
    const current = line>=l && line<(stages[j+1]?.[0]??Infinity);
    return pictureReplayButton(label,lines.get(l),current);
  }).join('');

  const order = new Map();
  for (const w of words) if (!order.has(w)) order.set(w,order.size);
  const shade = word=>'wf-c'+(order.get(word)%6);
  const focus = active==null ? null : words[active];
  const text = shell ? step.frequency192View.text : x.text;
  const separators = text.split(shell ? /[^ \t\n\v\f\r]+/ : /[^\p{White_Space}\u001c-\u001f]+/u);
  const tokens = words.map((w,j)=>{
    const state = shell ? '' : active===j ? 'active' : j<processed ? 'seen' : 'pending';
    const match = w===focus ? 'matching' : '';
    const attrs = shell ? '' : `type="button" data-replay-step="${countSteps[j]}" aria-label="${j+1} · ${escapeHtml(w)}"`;
    const tag = shell ? 'span' : 'button';
    const separator = separators[j] || '';
    const gap = /[\r\n]/.test(separator) ? '<span class="wf-break" aria-hidden="true">↵</span>' :
      separator.includes('\t') ? '<small>⇥</small>' : separator.length>1 ? '<small>···</small>' : '';
    return `${gap}<${tag} ${attrs} class="wf-token ${shade(w)} ${state} ${match}">${escapeHtml(w)}</${tag}>`;
  }).join('');
  const empty = `<span class="wf-empty">∅</span>`;
  const progress = shell ? words.length : `${processed} / ${words.length}`;
  const file = `<section><header><b>words.txt</b><small>${progress}</small></header>
    <div class="wf-tokens">${tokens||empty}</div></section>`;

  const shellWords = shell && line<4;
  const counts = x?.counts??{};
  const rows = shell ? output : x.pairs ?? [...order.keys()].filter(w=>Object.hasOwn(counts,w)).map(w=>[w,counts[w]]);
  const max = Math.max(1,...words.map(w=>w.length));
  function chart() {
    if (shellWords) {
      const items = output.map(w=>w==='' ? `<b class="wf-blank">∅</b>` :
        `<span class="wf-token ${shade(w)}">${escapeHtml(w)}</span>`).join('');
      return `<div class="wf-tokens wf-stream">${items||empty}</div>`;
    }
    const peak = Math.max(4,...rows.map(([,n])=>n));
    const unitCount = Math.min(peak,12);
    const body = rows.map(([word,n],j)=>{
      const current = word===focus;
      const name = `<b>${escapeHtml(word)}</b>`;
      const count = `<strong>${n}</strong>`;
      const blocks = peak<=12 ? Array.from({length:n},()=>'<i></i>').join('') :
        `<i style="width:${100*n/peak}%"></i>`;
      const firstCount = shell && line!==6;
      return `<div class="wf-row ${shade(word)} ${current?'active':''}">
        ${ranked && !shell?`<small>${j+1}</small>`:''}
        <span class="wf-pair">${firstCount?count+name:name+count}</span>
        <div class="wf-meter ${peak>12?'continuous':''}">${blocks}</div>
      </div>`;
    }).join('');
    return `<div class="wf-chart ${ranked?'ranked':''}" style="--units:${unitCount};--letters:${Math.min(18,Math.max(5,max))}">${body||empty}</div>`;
  }
  function transition() {
    if (shell) return `<code>${escapeHtml(source[line-1].replace(/\s*\|$/,''))}</code>`;
    if (focus!==null) {
      const n = Object.hasOwn(counts,focus) ? counts[focus] : 0;
      const operation = line===6 ? `${n-1} + 1 = <strong>${n}</strong>` : `${n} + 1`;
      return `<b class="${shade(focus)}">${escapeHtml(focus)}</b> <span>${operation}</span>`;
    }
    if (ranked) return `<b>${t('Số lần','Count')} ↓</b><span>·</span><b>A → Z</b>`;
    if (line===3) return `<b>split() → ${words.length}</b>`;
    if (line===4) return '<b>counts = {}</b>';
    return `<b>${words.length} → ${rows.length} ${t('từ riêng biệt','distinct words')}</b>`;
  }
  const label = shell ? (step.final?'stdout':stages[line-1][1]) : step.final?'return':line>=8?'pairs':'counts';
  host.innerHTML = `<div class="wf192" data-mode="${shell?'shell':'python'}">
    ${pictureReplayExamples(samples.map(([label])=>label))}
    <nav class="wf-nav">${nav}</nav>
    ${file}
    <div class="wf-op">${transition()}</div>
    <section><header><b>${label}</b><small>${ranked?'↓':'× '+rows.length}</small></header>${chart()}</section>
  </div>`;
  pictureReplayBind(host,samples.map(([,text])=>()=>{
    stopPlay();
    $('arrInput').value=JSON.stringify([text]);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(samples[i][1]===text));
  });
  host.querySelectorAll('button').forEach(button=>{
    button.onkeydown=e=>{ if (e.key===' '||e.key==='Enter') e.stopPropagation(); };
  });
  for (const box of host.querySelectorAll('.wf-chart,.wf-tokens')) {
    const current = box.querySelector('.active');
    if (current && box.scrollHeight>box.clientHeight) {
      box.scrollTop = current.offsetTop-(box.clientHeight-current.offsetHeight)/2;
    }
  }
}
