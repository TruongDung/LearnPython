'use strict';

// Each edge in the Python call stack consumes a letter or one chunk of digits.
// Keep those chunk boundaries: "12" can occupy 12 cells, or 1 + 2 cells.
function encoding2060Path(frame) {
  const {args,frames} = frame.catalogLessonView;
  const calls = frames.slice(1).map(f => f.locals);
  const rows = args.map((s,side) => {
    const key = side === 0 ? 'i' : 'j';
    const parts = [];
    let text = '';
    for (let k=1; k<calls.length; k++) {
      const from = calls[k-1][key], to = calls[k][key];
      if (to === from) continue;
      const token = s.slice(from,to);
      parts.push({from, to, token});
      text += Number(token) ? '?'.repeat(Number(token)) : token;
    }
    return {s,head:calls.at(-1)?.[key] ?? 0,parts,text};
  });
  return rows;
}

function renderEncodedStrings2060(step) {
  const host = $('treeView');
  const tr = (vi,en) => lang === 'vi' ? vi : en;
  const v = step.encoded2060View;
  const {args,line,locals:x,branch,returning,returned} = step.catalogLessonView;
  const current = step.final ? steps[v.leaf] : step;
  const view = current.encoded2060View;
  const rows = encoding2060Path(current);
  const [{head:i,s:s1},{head:j,s:s2}] = rows;
  const diff = rows[0].text.length-rows[1].text.length;
  const preview = v.phase === 'number';
  const mismatch = (step.final || line === 37 || line === 39) &&
    diff === 0 && i < s1.length && j < s2.length && s1[i] !== s2[j];
  const failed = mismatch || v.phase === 'retry' || returning && !returned ||
    v.phase === 'cache' && !branch;
  const sign = n => n>0 ? '+'+n : String(n);
  const bool = value => value ? 'True' : 'False';
  const samples = [
    ['i18n','internationalization','i18n'],
    [tr('Tách 123','Split 123'),'l123e','44'],
    [tr('Ghép 12','Join 12'),'12','9abc'],
    [tr('Sai chữ','Mismatch'),'a5b','c5b'],
    ['Cache','a12b','a12c'],
  ];

  function source({s,head,parts},side) {
    const key = side === 0 ? 'i' : 'j';
    const cursor = view.side === side+1 && view.probe != null ? view.probe : head;
    const cells = [...s,'∎'].map((ch,pos) => {
      const part = parts.find(p=>p.from<=pos && pos<p.to);
      const selected = pos >= head && pos <= cursor;
      const style = part ? 'used' : selected ? mismatch ? 'bad' : 'active' : '';
      const label = pos === head && view.entry !== null ? key+'='+pos : pos;
      return `<span class="es-char ${style} ${pos===cursor?'cursor':''}">
        <small>${label}</small><b>${ch}</b></span>`;
    }).join('');
    return `<div class="es-source side${side}">
      <strong>s${side+1}</strong><div class="es-scroll"><div class="es-tape">${cells}</div></div></div>`;
  }

  function alignment() {
    const text = rows.map((row,side)=>{
      if (preview && side+1===v.side) return row.text+'?'.repeat(v.length);
      return row.text;
    });
    const committed = rows.map(row=>row.text.length);
    const compare = !preview && (mismatch || line === 37 || line === 32 && branch ||
      line === 34 && branch || !text[0] && !text[1] && !Number(s1[i]) && !Number(s2[j]));
    if (compare) {
      if (diff <= 0 && i<s1.length) text[0] += s1[i];
      if (diff >= 0 && j<s2.length) text[1] += s2[j];
    }
    const width = Math.max(text[0].length,text[1].length);
    const balance = text[0].length-text[1].length;
    const positions = [];
    for (let p=0;p<width;p++) {
      if (width>25 && p===5) {
        positions.push(null);
        p=width-13;
      } else positions.push(p);
    }
    const cells = positions.map(pos=>{
      if (pos===null) return `<div class="es-gap">⋯<small>+${width-17}</small>⋯</div>`;
      const a = text[0][pos], b = text[1][pos];
      const pending = pos >= Math.min(...committed);
      const conflict = mismatch && a && b && a!=='?' && b!=='?' && a!==b;
      const status = conflict ? 'bad' : !a || !b ? 'pending' : pending ? 'trial' : 'ok';
      const mark = conflict ? '×' : !a || !b ? '┊' : pending ? '↕' : '✓';
      const cell = (ch,side) => `<b class="side${side} ${ch==='?'?'wild':!ch?'blank':''}">${ch ?? ''}</b>`;
      return `<div class="es-col ${status}">${cell(a,0)}<span>${mark}</span>${cell(b,1)}</div>`;
    }).join('');
    const idle = `<div class="es-idle">s1[${i}] &nbsp; ↕ &nbsp; s2[${j}]</div>`;
    const caption = step.final && !returned ? tr('Nhánh thất bại','Failed branch') :
      preview ? tr('Thử','Try') : tr('Đã đọc','Decoded');
    return `<div class="es-panel">
      <header><small>${caption}</small>
        <div class="es-diff">diff = <b class="side0">${committed[0]}</b> − <b class="side1">${committed[1]}</b>
          = <strong>${sign(diff)}</strong>${preview ? ' → '+sign(balance) : ''}</div></header>
      <div class="es-scroll es-align"><div class="es-tape">${cells || idle}</div></div>
      <div class="es-formula ${failed ? 'bad' : returning ? 'ok' : ''}">${formula()}</div>
    </div>`;
  }

  function formula() {
    const outcome = bool(returned);
    const test = branch ? '✓' : '×';
    if (step.final) return 'return '+outcome;
    if (v.phase === 'cache') return 'cache → '+bool(returning ? returned : branch);
    if (line === 10) return `${diff} == 0 → ${outcome}`;
    if (returning) return `dfs(${i}, ${j}, ${diff}) → ${outcome}`;
    if (line === 5) return `m = ${x.m} · n = ${x.n}`;
    if (line < 9) return '@cache · dfs(i, j, diff)';
    if (line === 9) return `dfs(${i}, ${j}, ${diff})`;
    if (line === 12 || line === 22) {
      const row = rows[v.side-1];
      if (v.side===1 ? diff>0 : diff<0) return `diff = ${sign(diff)} · ${v.side===1?'s2':'s1'} →`;
      if (row.head === row.s.length) return v.side===1 ? 'i == m · ∎' : 'j == n · ∎';
      return `s${v.side}[${row.head}] = ${row.s[row.head]} · isdigit() ${test}`;
    }
    if (line === 13 || line === 23) return 'num = 0';
    if (line === 14 || line === 24) return branch ? (line===14?'p':'q')+' = '+v.probe : tr('Hết cách tách','No more splits');
    if (line === 15 || line === 25) return `${args[v.side-1][v.probe]} ${branch?'∉':'∈'} 1…9`;
    if (line === 16 || line === 26) return 'break';
    if (preview) return `s${v.side} · ${v.length} → ? × ${v.length} &nbsp; · &nbsp; ${diff} ${v.side===1?'+':'−'} ${v.length} = ${diff+(v.side===1?1:-1)*v.length}`;
    if (line === 18 || line === 28) return `num = ${v.length} → ${branch?'True':tr('Quay lui','Backtrack')}`;
    if (line === 32) return branch ? `? ↔ ${s2[j]} · ${diff} − 1 = ${diff-1}` : 'diff &gt; 0 ∧ j &lt; n ×';
    if (line === 34) return branch ? `${s1[i]} ↔ ? · ${diff} + 1 = ${diff+1}` : 'diff &lt; 0 ∧ i &lt; m ×';
    if (line === 36) return `diff == 0 ∧ i &lt; m ∧ j &lt; n ${test}`;
    return `${s1[i]} ${branch?'=':'≠'} ${s2[j]} ${test}`;
  }

  function history() {
    const chain = [];
    let at = view.entry;
    while (at != null) {
      const entry = steps[at], prev = entry.encoded2060View.parent;
      const a = entry.catalogLessonView.locals;
      let label = '0';
      if (prev != null) {
        const b = steps[prev].catalogLessonView.locals;
        const l = s1.slice(b.i,a.i), r = s2.slice(b.j,a.j);
        label = `<b class="side0">${l || '·'}</b> / <b class="side1">${r || '·'}</b>`;
      }
      chain.push(pictureReplayButton(label,at,at===view.entry));
      at = prev;
    }
    return `<div class="es-history"><small>DFS</small><div class="es-scroll"><div class="es-tape">
      ${chain.reverse().join(' → ') || '∅'}</div></div></div>`;
  }

  const next = phases => steps.findIndex((s,k) => k>stepIndex && phases.includes(s.encoded2060View.phase));
  const hit = v.cachedAt != null ? pictureReplayButton('↩ cache',v.cachedAt) : '';
  host.innerHTML = `<div class="tp-viz es2060" data-line="${line}" data-phase="${v.phase}">
    <header><strong>dfs(i, j, diff)</strong><small>${tr('Trạng thái','States')} · ${v.states}</small></header>
    <section>${rows.map(source).join('')}</section>
    ${alignment()}
    ${history()}
    <nav class="es-actions">
      ${pictureReplayButton('↺',0)}
      ${pictureReplayButton(tr('Dòng tiếp','Next line')+' <kbd>F10</kbd>',step.final?null:stepIndex+1)}
      ${pictureReplayButton(tr('Số tiếp','Next number')+' →',next(['number']))}
      ${pictureReplayButton('DFS →',next(['enter','cache']))}
      ${hit}
      ${pictureReplayButton(tr('Kết quả','Result'),steps.length-1,step.final)}
    </nav>
    ${pictureReplayExamples(samples.map(([label])=>label))}
  </div>`;
  pictureReplayBind(host,samples.map(([,a,b])=>()=>{
    stopPlay();
    $('arrInput').value = JSON.stringify([a,b]);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((button,k)=>{
    button.setAttribute('aria-pressed',String(s1===samples[k][1] && s2===samples[k][2]));
  });
  host.querySelectorAll('button').forEach(button=>{
    button.onkeydown = e => { if (e.key===' ' || e.key==='Enter') e.stopPropagation(); };
  });
  host.querySelectorAll('.es-scroll').forEach(scroll=>{
    const cursor = scroll.querySelector('.cursor');
    scroll.scrollLeft = cursor ? cursor.offsetLeft-(scroll.clientWidth-cursor.offsetWidth)/2 : scroll.scrollWidth;
  });
}
