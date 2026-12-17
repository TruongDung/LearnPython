'use strict';

function renderLonelyPixel533(step) {
  const host = $('treeView');
  const t = (vi, en) => lang === 'vi' ? vi : en;
  const { line, locals, args } = step.catalogLessonView;
  const { rows, cols, target, row_count: row, col_count: col, copies, answer } = locals;
  const { phase, r, c, registered, verdict } = step.pixel533View;
  const picture = args[0].map(p => typeof p === 'string' ? p : p.join(''));
  const samples = [
    [t('Mẫu', 'Sample'), ['WBWBBW','WBWBBW','WBWBBW','WWBWBW'], 3],
    [t('Khác mẫu hàng', 'Different rows'), ['BBW','BWB','WBB'], 2],
    [t('Hai nhóm', 'Two groups'), ['BBWW','BBWW','WWBB','WWBB'], 2],
    [t('Đường chéo', 'Diagonal'), ['WWB','WBW','BWW'], 1],
  ];

  // A pixel links to its own verdict. Jumping back must hide later verdicts.
  const links = new Map(), outcomes = new Map();
  const passedByCol = new Map();
  let firstCheck = -1, nextBlack = -1;
  steps.forEach((s, i) => {
    const v = s.pixel533View;
    if (firstCheck < 0 && v.phase === 'check') firstCheck = i;
    if (!v.verdict) return;
    const id = v.r * cols + v.c;
    links.set(id, i);
    if (v.verdict === 'white') return;
    if (i > stepIndex) {
      if (nextBlack < 0) nextBlack = i;
      return;
    }
    outcomes.set(id, v.verdict);
    if (v.verdict === 'pass') passedByCol.set(v.c, (passedByCol.get(v.c) || 0) + 1);
  });
  const phases = [
    [t('Đếm', 'Count'), 0, 'count'],
    [t('Kiểm tra', 'Check'), firstCheck, 'check'],
    [t('Kết quả', 'Result'), steps.length - 1, 'done'],
  ];
  const nav = phases.map(([label, index, key]) => pictureReplayButton(label, index, key === phase)).join('');
  const columns = Array.from({ length: cols }, (_, i) => i);
  const keys = Object.keys(copies || {});
  const pattern = i => keys.indexOf(picture[i]);
  const name = id => id < 26 ? String.fromCharCode(65 + id) : '#' + (id + 1);
  const black = c != null && picture[r][c] === 'B';
  const checkRow = black && line >= 23;
  const checkCol = black && line >= 25;
  const checkPattern = black && line >= 27;
  const same = r != null && r < registered ? copies[picture[r]] : null;
  const mismatch = checkPattern && same !== target;
  const different = mismatch ? picture.findIndex(p => p[c] === 'B' && p !== picture[r]) : -1;

  function pixel(i, j) {
    const id = i * cols + j;
    const dark = picture[i][j] === 'B';
    const current = i === r && j === c;
    const outcome = outcomes.get(id);
    const conflict = different >= 0 && (i === r || i === different) && picture[r][j] !== picture[different][j];
    const styles = [
      dark ? 'black' : 'white', i === r ? 'along' : '', j === c ? 'down' : '',
      current ? 'current' : '', conflict ? 'conflict' : '',
      outcome ? outcome === 'pass' ? 'pass' : 'fail' : '',
    ].filter(Boolean).join(' ');
    const label = `[${i}, ${j}] · ${picture[i][j]}`;
    const mark = outcome ? outcome === 'pass' ? '✓' : '×' : '';
    return `<button type="button" class="lp-pixel ${styles}" data-replay-step="${links.get(id)}"
      title="${label}" aria-label="${label}"><span>${mark}</span></button>`;
  }

  function total(count, axis, active, updated, checked) {
    const status = checked ? count === target ? 'pass' : 'fail' : active ? axis : '';
    return `<b class="lp-total ${status} ${updated ? 'updated' : ''}">${count ?? '·'}</b>`;
  }

  function patternBadge(i) {
    if (i >= registered) return '<span class="lp-wait">·</span>';
    const id = pattern(i);
    const matching = r != null && i < registered && picture[i] === picture[r];
    const status = i === different ? 'fail' : matching ? 'matching' : '';
    return `<span class="lp-tag band${id % 4} ${status}"><b>${name(id)}</b> ×${copies[picture[i]]}</span>`;
  }

  const grid = `<div class="lp-scroll"><div class="lp-grid" style="--cols:${cols}">
    <small>r/c</small>${columns.map(j => `<small class="${j === c ? 'col' : ''}">${j}</small>`).join('')}
    <small class="row">→</small><small>${t('Mẫu','Pattern')}</small>
    ${picture.map((_, i) => `<small class="${i === r ? 'row' : ''}">${i}</small>
      ${columns.map(j => pixel(i, j)).join('')}
      ${total(row?.[i], 'row', i === r, i === r && line === 13, i === r && checkRow)}
      ${patternBadge(i)}`).join('')}
    <small class="col">↓</small>
    ${columns.map(j => total(col?.[j], 'col', j === c, j === c && line === 14, j === c && checkCol)).join('')}
  </div></div>`;

  function check(label, count, checked, axis) {
    const ok = count === target;
    const state = checked ? ok ? 'pass' : 'fail' : axis;
    const mark = checked ? ok ? '✓' : '✕' : '';
    return `<span class="lp-check ${state}">${label} <b>${count ?? '·'} ${mark}</b></span>`;
  }
  function strip(i, compare) {
    const dots = Array.from(picture[i], (color, j) => {
      const diff = compare >= 0 && picture[compare][j] !== color;
      return `<i class="${color} ${diff ? 'diff' : ''}"></i>`;
    }).join('');
    return `<span class="lp-strip"><b>r${i}</b>${dots}</span>`;
  }
  function detail() {
    if (step.final) {
      const parts = [...passedByCol].map(([j, n]) => `<span>c${j} <b class="pass">×${n}</b></span>`);
      return parts.length ? parts.join(' + ') + ` = <strong class="pass">${answer}</strong>`
        : t('Không có ô hợp lệ', 'No qualifying pixels');
    }
    if (r === null) return t('Bấm vào ô để xem cách kiểm tra', 'Click a pixel to inspect it');
    if (c === null) {
      const tag = r < registered ? `<b>${name(pattern(r))} ×${same}</b>` : '';
      return strip(r, -1) + tag;
    }
    if (phase === 'count') {
      const update = (value, changed) => changed ? `${value - 1} → ${value}` : value;
      return `<b>[${r}, ${c}] ${picture[r][c]}</b>
        ${check(t('Hàng','Row'), update(row[r], line === 13), false, 'row')}
        ${check(t('Cột','Col'), update(col[c], line === 14), false, 'col')}`;
    }
    if (!black) return `<b>[${r}, ${c}] W</b> · ${t('Ô trắng', 'White pixel')}`;
    return check(t('Hàng','Row'), row[r], checkRow, 'row') +
      check(t('Cột','Col'), col[c], checkCol, 'col') +
      check(t('Hàng giống','Identical rows'), same, checkPattern, '') +
      (verdict === 'pass' ? '<strong class="pass">+1</strong>' : '');
  }

  const comparison = different < 0 ? '' : `<div class="lp-comparison">
    ${strip(r, different)}<strong class="fail">≠</strong>${strip(different, r)}</div>`;
  host.innerHTML = `<div class="tp-viz lp533" data-line="${line}">
    <nav class="lp-phases">${nav}</nav>
    <section>
      <header><b>target = ${target}</b><span class="row">→ ${t('Hàng','Row')}</span>
        <span class="col">↓ ${t('Cột','Col')}</span><strong>${step.final ? 'return' : 'answer'} = ${answer ?? '·'}</strong>
      </header>
      ${grid}
      <div class="lp-detail">${detail()}</div>${comparison}
    </section>
    <nav class="lp-actions">
      ${pictureReplayButton(t('Làm lại','Restart'), 0)}
      ${pictureReplayButton(t('Dòng tiếp','Next line') + ' <kbd>F10</kbd>', step.final ? null : stepIndex + 1)}
      ${pictureReplayButton(t('Ô đen tiếp','Next black') + ' →', nextBlack)}
    </nav>
    ${pictureReplayExamples(samples.map(([label]) => label))}
  </div>`;
  pictureReplayBind(host, samples.map(([, image, n]) => () => {
    stopPlay();
    $('arrInput').value = JSON.stringify([image, n]);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((button, i) => {
    button.setAttribute('aria-pressed', String(samples[i][2] === target && samples[i][1].join() === picture.join()));
  });
  const scroll = host.querySelector('.lp-scroll');
  const current = host.querySelector('.lp-pixel.current') || host.querySelector('.lp-pixel.along');
  if (current) {
    scroll.scrollLeft = current.offsetLeft + (current.offsetWidth - scroll.clientWidth) / 2;
    scroll.scrollTop = current.offsetTop + (current.offsetHeight - scroll.clientHeight) / 2;
  }
}
