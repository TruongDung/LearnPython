'use strict';

function digitPicturesHTML(step, language) {
  const {digitView: d, catalogLessonView: v} = step;
  const x = v.locals, t = (vi, en) => language === 'vi' ? vi : en;
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const pal = v.id === 564, input = String(v.args[0]);
  const examples = pal ? ['123', '1221', '1000', '999', '1'] : ['12345', '1000019', '2147483647', '0'];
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

  function wordsDiagram() {
    const labels = ['Billion', 'Million', 'Thousand', t('Đơn vị','Units')];
    const groups = input.padStart(12,'0').match(/.{3}/g);
    const colors = ['dg-purple', 'dg-blue', 'dg-gold', 'dg-green'];
    const cards = groups.map((digits, i) => {
      const current = d.group === i, done = d.done.includes(i);
      const skip = done && digits === '000';
      const text = i === 0 || (Number(digits) && groups.findIndex(g => Number(g)) === i) ? String(Number(digits)) : digits;
      return `<div class="dg-trial ${current?'dg-active':''} ${digits==='000'&&!current?'dg-muted':colors[i]}">
        <small>${labels[i]}</small><strong class="${skip?'dg-out':''}">${escape(text)}</strong>
        <span>${skip?'×':done?'✓':current?'▼':'·'}</span></div>`;
    });
    const hero = `<div class="dg-panel">
      <div class="dg-line"><b>num = ${Number(input).toLocaleString('en-US')}</b><span>${t('Từng nhóm 3 chữ số','Groups of 3')}</span></div>
      <div class="dg-trials dg-groups">${cards.join('')}</div></div>`;
    const chunks = d.groups.slice();
    if (d.group !== null && !d.done.includes(d.group)) chunks.push({group:d.group,parts:d.parts});
    const rows = chunks.map(({group, parts}) => {
      const current = group === d.group;
      const values = parts.map(({value, word}, i) => `<div class="dg-word ${current && i===parts.length-1 && d.event==='word'?'dg-active':''}">
        <b>${typeof value === 'string' ? '×10<sup>' + (3-group)*3 + '</sup>' : escape(value)}</b><span>↓</span><strong>${escape(word)}</strong></div>`);
      const skipped = current && d.count === 0;
      return `<div class="dg-breakdown ${colors[group]}"><b>${Number(groups[group])}</b><span>→</span>
        <div>${skipped ? '∅ ' + t('Bỏ qua','Skip') : values.join('') || '···'}</div></div>`;
    });
    const words = (x.words ?? []).map((word, i) => `<span class="${colors[d.groups[i].group]}">${escape(word)}</span>`);
    if (input === '0' && v.final) words.push('<span class="dg-green">Zero</span>');
    const hint = d.group === null && !v.final && !rows.length ? groups.map((digits,i) => Number(digits) ? `<b class="${colors[i]}">${Number(digits)}${i<3?' × 10<sup>'+3*(3-i)+'</sup>':''}</b>` : '').filter(Boolean).join(' + ') : '';
    return hero + (hint ? `<div class="dg-line dg-center dg-sum">${hint}</div>` : '') + rows.join('') +
      `<div class="dg-answer"><small>${v.final ? '✓' : 'words'}</small> ${words.join(' ') || '···'}</div>`;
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
    const next = steps.findIndex((s,i) => i > stepIndex && s.digitView?.event === button.dataset.dgJump);
    button.disabled = next < 0;
    button.onclick = () => {
      if (next < 0) return;
      stopPlay();
      stepIndex = next;
      renderStep();
    };
  });
}
