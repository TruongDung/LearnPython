'use strict';

function digitPicturesHTML(step, language) {
  const {digitView: d, catalogLessonView: v} = step;
  const x = v.locals, t = (vi, en) => language === 'vi' ? vi : en;
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const pal = v.id === 564, input = String(v.args[0]);
  const examples = pal ? ['123', '1221', '1000', '999', '1'] : ['12345', '315', '1000019', '2147483647', '0'];
  const jumps = pal
    ? [['mirror', t('Phản chiếu', 'Mirror')], ['gap', t('So khoảng cách', 'Compare gaps')]]
    : [['word', t('Thêm từ', 'Add word')], ['group', t('Xong nhóm', 'Finish group')]];
  const nav = `<nav>${examples.map(n => `<button type="button" data-dg-input="${n}" aria-pressed="${n === input}">${n}</button>`).join('')}
    <span></span>${jumps.map(([event, text]) => `<button type="button" data-dg-jump="${event}">${text} →</button>`).join('')}</nav>`;

  function mirrorDiagram() {
    const size = input.length, half = Math.ceil(size / 2);
    const best = x.best ? String(x.best[1]) : null;
    const width = best ? best.length : size;
    const validLeft = d.left.length === half && d.left !== '0';
    const ready = best || d.right || (size === 1 && validLeft);
    const digits = best || (validLeft ? d.left + (d.right || input.slice(half)) : input);
    // Join each digit to its reflected partner, leaving an odd center unpaired.
    const pairs = Math.floor(width / 2), height = 53 + pairs * 8;
    const tiles = [...digits].map((digit, i) => {
      const kind = i < pairs ? 'dg-blue' : i < width - pairs ? 'dg-gold' : ready ? 'dg-green' : 'dg-muted';
      return `<g class="${kind}" transform="translate(${i*38+2} ${height-44})">
        <rect width="34" height="40" rx="7"/><text x="17" y="27">${escape(digit)}</text></g>`;
    });
    const arcs = Array.from({length:pairs}, (_,i) => {
      const a = i*38+19, b = (width-i)*38-19, y = height-46, top = 4+i*8;
      return `<path d="M${a} ${y}V${top+6}Q${a} ${top} ${a+6} ${top}H${b-6}Q${b} ${top} ${b} ${top+6}V${y}m-4 -5l4 5 4 -5"/>`;
    });
    const hero = `<div class="dg-panel">
      <div class="dg-line"><b>n = ${escape(input)}</b><span>${best ? t('Gần nhất hiện tại','Closest so far') : t('Nửa trái → phải','Left → right')}</span></div>
      <svg role="img" aria-label="${escape(digits)}" style="max-width:${width*48}px" viewBox="0 0 ${width*38} ${height}">${arcs.join('')}${tiles.join('')}</svg>
      <div class="dg-line dg-center">${width%2 ? `<span class="dg-gold">● ${t('Giữ chữ số giữa','Keep the center')}</span>` : ''}<span class="dg-blue">${t('Trái','Left')}</span> ↷ <span class="dg-green">${t('Đảo ngược','Reversed')}</span></div>
    </div>`;
    const trials = [-1,0,1].map((shift,i) => {
      const m = d.mirrors.find(item => item.shift === shift) ?? (d.shift === shift ? d : null);
      const name = ['− 1', '', '+ 1'][i];
      return `<div class="dg-trial ${d.shift === shift ? 'dg-active' : ''}"><small>prefix ${name}</small>
        <strong class="${m?.skipped ? 'dg-out' : ''}"><span class="dg-blue">${escape(m?.left || '·')}</span><span class="dg-green">${escape(m?.right || '')}</span></strong>
        ${m?.skipped ? `<small>${t('Đổi độ dài','Width change')}</small>` : ''}</div>`;
    });
    const candidates = (x.candidates ?? []).map(String);
    const maxGap = Math.max(1, ...Object.values(d.gaps).map(Number));
    const tie = best && Object.values(d.gaps).filter(gap => gap === d.gaps[best]).length > 1;
    const rows = [...candidates].sort((a,b) => a.length - b.length || a.localeCompare(b)).map(n => {
      const gap = d.gaps[n], excluded = n === input && d.excluded;
      const edge = candidates.indexOf(n) < 2;
      // Keep small gaps distinguishable even next to a power-of-ten boundary.
      const percent = gap ? Math.log1p(Number(gap)) * 100 / Math.log1p(maxGap) : 0;
      return `<div class="dg-row ${n===d.candidate?'dg-active':''} ${best===n?'dg-win':''}">
        <span class="${excluded?'dg-out':''}">${best===n?'✓ ':edge?'◇ ':''}${escape(n)}</span>
        <div class="dg-bar"><i style="width:${percent}%"></i></div>
        <span>${excluded ? '× n' : escape(gap ?? '·')}</span></div>`;
    });
    return hero + `<div class="dg-trials ${size > 9 ? 'dg-long' : ''}">${trials.join('')}</div>
      <div class="dg-panel ${size > 9 ? 'dg-long' : ''}"><div class="dg-line"><b>◇ ${t('Mốc đổi độ dài','Length boundaries')}</b><span>log</span><b>|n − candidate|</b></div>
        ${rows.join('') || '<div class="dg-empty">···</div>'}
        ${tie ? `<div class="dg-gold">${t('Cùng khoảng cách → chọn số nhỏ hơn','Equal gaps → smaller number')}</div>` : ''}
      </div>` + (best ? `<div class="dg-answer">${escape(input)} → ${escape(best)} <small>Δ ${escape(x.best[0])}</small></div>` : '');
  }

  function placeValues(value, parts, index) {
    const rest = value % 100;
    const tens = Math.floor(rest / 10), ones = rest % 10;
    const terms = [value-rest, ...(rest < 20 ? [rest] : [tens*10,ones])].filter(Boolean);
    const blocks = terms.map(term => {
      const shapes = [];
      if (term >= 100) {
        const count = term / 100;
        for (let i=0;i<count;i++) {
          const cols = Math.min(count,3), rows = Math.ceil(count/3);
          shapes.push(`<rect x="${(3-cols)*14+2+i%3*28}" y="${(3-rows)*14+2+Math.floor(i/3)*28}" width="25" height="25" rx="2" fill="url(#dg-hundred)" stroke="currentColor"/>`);
        }
      } else {
        const bars = Math.floor(term/10), dots = term%10;
        for (let i=0;i<bars;i++) {
          shapes.push(`<rect x="${(9-bars)*4.5+2+i*9-(dots?21:0)}" y="7" width="7" height="70" rx="2" fill="url(#dg-ten)" stroke="currentColor"/>`);
        }
        for (let i=0;i<dots;i++) {
          const x = (bars ? 55 : 42) + (i%3-(Math.min(dots,3)-1)/2)*(bars ? 17 : 21);
          shapes.push(`<circle cx="${x}" cy="${42-11*(Math.ceil(dots/3)-1)+Math.floor(i/3)*22}" r="7"/>`);
        }
      }
      const part = parts.find(p=>p.value===term);
      return `<div class="dg-place ${part && part===parts.at(-1)?'dg-active':''}">
        <svg role="img" aria-label="${term}" viewBox="0 0 84 84">${shapes.join('')}</svg>
        <b>${term}</b><strong>${part ? escape(part.word) : '…'}</strong></div>`;
    });
    return `<div class="dg-places">
      <svg width="0" height="0" aria-hidden="true"><defs>
        <pattern id="dg-hundred" width="2.5" height="2.5" patternUnits="userSpaceOnUse">
          <rect width="2" height="2" fill="currentColor"/></pattern>
        <pattern id="dg-ten" width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="7" height="6" fill="currentColor"/></pattern>
      </defs></svg>
      ${blocks.join('<span>+</span>')}
      ${index<3 && parts.some(p=>typeof p.value==='string') ? `<strong>× 10<sup>${(3-index)*3}</sup> → ${escape(parts.at(-1).word)}</strong>` : ''}
    </div>`;
  }

  function lookupDiagram() {
    const line=v.source.trim();
    const setup=/^(small|tens) (\+?=)/.exec(line);
    if (setup) {
      const name=setup[1], table=x[name];
      const start=v.oldValues[name]?.length ?? 0;
      const entries=table.slice(start).map((word,i)=>
        `<span><small>[${start+i}]</small>${escape(word)}</span>`);
      return `<div class="dg-lookup"><code>${name}</code><div class="dg-table">${entries.join('')}</div></div>`;
    }
    if (line==='rest %= 10') {
      return `<div class="dg-lookup"><code>${v.oldValues.rest} % 10</code> → <b>${x.rest}</b></div>`;
    }
    if (!line.startsWith('parts.append')) return '';
    const hundreds=line.includes('hundreds'), tens=line.includes('tens'), label=line.includes('label');
    const name=label?'labels':tens?'tens':'small';
    const index=label?x.i:tens?Math.floor(x.rest/10):hundreds?x.hundreds:x.rest;
    const table=x[name];
    const start=Math.max(0,Math.min(index-1,table.length-3));
    const entries=table.slice(start,start+3).map((word,i)=>
      `<span class="${start+i===index?'dg-active':''}"><small>[${start+i}]</small>${escape(word||'∅')}</span>`);
    const key=tens?`${x.rest} // 10 → `:hundreds?`${x.count} // 100 → `:'';
    return `<div class="dg-lookup"><code>${key}${name}[${index}]${hundreds?' + " Hundred"':''}</code>
      <div class="dg-table">${entries.join('')}</div></div>`;
  }

  function wordsDiagram() {
    const labels = ['Billion', 'Million', 'Thousand', t('Đơn vị','Units')];
    const groups = input.padStart(12,'0').match(/.{3}/g);
    const colors = ['dg-purple', 'dg-blue', 'dg-gold', 'dg-green'];
    const cards = groups.map((digits, i) => {
      const current = d.group === i, done = d.done.includes(i);
      const skip = done && digits === '000';
      const text = i === 0 || (Number(digits) && groups.findIndex(g => Number(g)) === i) ? String(Number(digits)) : digits;
      const tag = input==='0' ? 'div' : 'button';
      const attrs = tag==='button' ? `type="button" data-dg-group="${i}" title="${t('Xem nhóm','Show group')} · ${labels[i]}"` : '';
      return `<${tag} ${attrs} class="dg-trial ${current?'dg-active':''} ${digits==='000'&&!current?'dg-muted':colors[i]}">
        <small>${labels[i]}</small><strong class="${skip?'dg-out':''}">${escape(text)}</strong>
        <span>${skip?'×':done?'✓':current?'▼':'·'}</span></${tag}>`;
    });
    const hero = `<div class="dg-panel">
      <div class="dg-line"><b>${Number(input).toLocaleString('en-US')}</b><span>${input==='0'?'':t('Chọn nhóm để xem lại','Select a group to replay')}</span></div>
      <div class="dg-trials dg-groups">${cards.join('')}</div></div>`;
    const focus = d.group ?? d.groups.at(-1)?.group ?? groups.findIndex(g=>Number(g));
    const value = Number(groups[focus] ?? 0);
    const parts = d.group !== null ? d.parts : d.groups.at(-1)?.parts ?? [];
    const diagram = value ? placeValues(value, parts, focus) :
      `<div class="dg-empty dg-sum">${input==='0'?'0':'000 → ∅ ' + t('Bỏ qua','Skip')}</div>`;
    const words = (x.words ?? []).map((word, i) => `<span class="${colors[d.groups[i].group]}">${escape(word)}</span>`);
    if (input === '0' && v.final) words.push('<span class="dg-green">Zero</span>');
    // Keep the current parts visibly separate until words.append executes.
    const draft = d.group!==null && !d.done.includes(d.group) && parts.length
      ? `<span class="dg-draft ${colors[focus]}"><small>parts</small> ${parts.map(p=>escape(p.word)).join(' ')}</span>` : '';
    const split = d.group!==null && d.count!==null && d.count>0 && !parts.length
      ? `<div class="dg-split"><span>${(d.count*x.scale+x.num).toLocaleString('en-US')} ÷ ${x.scale.toLocaleString('en-US')}</span>
        <b class="${colors[focus]}">count = ${d.count}</b>
        <span>${t('Dư','Remainder')} ${x.num.toLocaleString('en-US')}</span></div>` : '';
    const lookup = lookupDiagram();
    return hero + `<div class="dg-place-box ${colors[focus]??'dg-green'}">
      ${focus>=0?`<b>${value} · ${labels[focus]}</b>`:''}${split}${diagram}${lookup}</div>` +
      `<div class="dg-answer"><small>${v.final ? '✓' : 'words'}</small> ${words.join(' ') || (draft?'∅':'···')}
        ${draft?' + '+draft:''}</div>`;
  }

  return `<section class="dg-viz" data-dg-id="${v.id}">${nav}${pal ? mirrorDiagram() : wordsDiagram()}
    <div class="dg-source"><b>${t('Dòng','Line')} ${v.line}</b><code>${escape(v.source.trim())}</code></div></section>`;
}

function renderDigitPictures(step) {
  const host = $('treeView');
  host.innerHTML = digitPicturesHTML(step, lang);
  host.querySelectorAll('button').forEach(button => {
    button.onkeydown = event => {
      if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
    };
    const input = button.dataset.dgInput;
    if (input !== undefined) {
      button.onclick = () => {
        stopPlay();
        $('arrInput').value = input;
        runViz();
      };
      return;
    }
    const group = button.dataset.dgGroup;
    const next = group === undefined
      ? steps.findIndex((s,i) => i > stepIndex && s.digitView?.event === button.dataset.dgJump)
      : steps.findIndex(s => s.digitView?.group === Number(group) && s.digitView.event === 'group');
    button.disabled = next < 0 || next === stepIndex;
    button.onclick = () => {
      if (next < 0) return;
      stopPlay();
      stepIndex = next;
      renderStep();
    };
  });
}
