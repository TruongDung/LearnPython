'use strict';

const ds4016T = (vi, en) => lang === 'vi' ? vi : en;
const ds4016Examples = [
  { matrix: [[1,1,1,0],[1,1,1,1],[0,0,1,1]], vi: 'Cắt dọc', en: 'Vertical cut' },
  { matrix: [[1,1],[1,1],[0,0],[1,1],[1,1]], vi: 'Cắt ngang', en: 'Horizontal cut' },
  { matrix: [[0,1],[1,0]], vi: 'Hai ô chéo', en: 'Diagonal pair' },
  { matrix: [[0,0],[0,1]], vi: 'Chỉ một ô', en: 'One usable cell' }
];

function ds4016Board(matrix, v) {
  const rows = matrix.length, cols = matrix[0].length;
  const neighborKeys = new Set(v.neighbors.map(cell => cell.join(',')));
  const cells = matrix.flatMap((row, r) => Array.from(row, (cell, c) => {
    const active = v.active?.[0] === r && v.active?.[1] === c;
    const neighbor = neighborKeys.has(r + ',' + c);
    const index = v.axis === 'row' ? r * cols + c : c * rows + r;
    const digit = v.table?.[index];
    const value = digit && digit !== '.' ? parseInt(digit, 36) : null;
    const size = value === null ? '' : `<small class="ds4016-dp" title="DP = ${value}">${value}</small>`;
    return `<div class="ds4016-cell ${cell === '1' ? 'usable' : 'wall'}${active ? ' scanning' : ''}${neighbor ? ' neighbor' : ''}"
      title="(${r}, ${c}) · ${cell}${value === null ? '' : ' · DP = ' + value}" data-cell="${r},${c}"><b>${cell}</b>${size}</div>`;
  })).join('');
  const boxes = v.pair.map(({ row, col, side }, i) => `<div class="ds4016-square side-${i}" data-square="${i}"
    style="--r:${row};--c:${col};--k:${side}" title="${i === 0 ? 'A' : 'B'} · (${row}, ${col}) · ${side}×${side}"></div>`).join('');
  const offset = v.phase === 'prefix' ? v.size - 1 : 0;
  const growing = v.active && v.size > 1 ? `<div class="ds4016-square growing" aria-hidden="true"
    style="--r:${v.active[0] - offset};--c:${v.active[1] - offset};--k:${v.size}"></div>` : '';
  const cut = v.cut ? `<div class="ds4016-cut ${v.cut.axis}" style="--cut:${v.cut.at}"></div>` : '';
  return `<div class="ds4016-scroll"><div class="ds4016-board" style="--rows:${rows};--cols:${cols}">
    <div class="ds4016-cols" aria-hidden="true">${Array.from(matrix[0], (_, i) => `<span>${i}</span>`).join('')}</div>
    <div class="ds4016-rows" aria-hidden="true">${matrix.map((_, i) => `<span>${i}</span>`).join('')}</div>
    <div class="ds4016-grid" role="group" aria-label="${ds4016T('Ma trận và hai hình vuông', 'Matrix and two squares')}">
      ${cells}${growing}${boxes}${cut}
    </div>
  </div></div>`;
}

function ds4016Explain(v) {
  if (v.cut) {
    const { before, after, side } = v.cut;
    return `<div class="ds4016-formula">
      <span class="side-0"><b>A</b> ${before}</span>
      <span class="side-1"><b>B</b> ${after}</span>
      <strong>min(${before}, ${after}) = ${side ?? '?'}</strong>
      ${side === null ? '' : `<strong>${side}² = ${side * side}</strong>`}
    </div>`;
  }
  if (v.values) {
    return `<div class="ds4016-formula"><strong>DP = 1 + min(${v.values.join(', ')}) = ${v.size ?? '?'}</strong></div>`;
  }
  if (v.size === 0) return '<div class="ds4016-formula"><strong>0 → DP = 0</strong></div>';
  return '';
}

function renderDisjointSquares4016(step) {
  const v = step.disjointSquares4016View;
  const host = $('treeView');
  const walkthrough = {
    setup: ds4016T('Tìm đường cắt giữa hai hình vuông', 'Find a cut between the squares'),
    prefix: ds4016T('↘ Quét xuôi · DP neo ở góc dưới phải', '↘ Forward · DP ends at the bottom right'),
    suffix: ds4016T('↖ Quét ngược · DP neo ở góc trên trái', '↖ Backward · DP starts at the top left'),
    cut: ds4016T('Chọn cạnh nhỏ hơn để hai hình bằng nhau', 'Use the smaller side so the squares match'),
    result: v.answer ? ds4016T('Diện tích mỗi hình', 'Area of each square') : ds4016T('Không đủ hai hình vuông', 'No pair of squares')
  };
  const inspecting = v.cut?.axis ?? v.axis;
  const modes = [
    ['row', '↧', ds4016T('Cắt ngang', 'Horizontal'), v.horizontal],
    ['col', '↦', ds4016T('Cắt dọc', 'Vertical'), v.vertical]
  ];
  const buttons = [
    ['reset', ds4016T('Làm lại', 'Restart')],
    ['line', ds4016T('Dòng tiếp', 'Next line') + ' <kbd>F10</kbd>'],
    ['cell', ds4016T('Ô DP tiếp', 'Next DP cell')],
    ['cut', ds4016T('Đường cắt tiếp', 'Next cut')],
    ['result', ds4016T('Kết quả', 'Result')]
  ];

  host.innerHTML = `<section class="tp-viz lp-viz dpx-viz ds4016-viz" data-source-line="${v.line}">
    <header class="tp-head">
      <div><small>4016</small><h2>${ds4016T('Hai hình vuông cùng cỡ', 'Two equal squares')}</h2></div>
      <div class="tp-total"><strong>${v.answer ?? '–'}</strong><span>${ds4016T('diện tích', 'area')}</span></div>
    </header>
    <div class="ds4016-modes">${modes.map(([axis, arrow, label, area]) =>
      `<div class="${inspecting === axis ? ' inspecting' : ''}"><span aria-hidden="true">${arrow}</span> ${label} <b>${area ?? '–'}</b></div>`).join('')}</div>
    <div class="ds4016-caption">${walkthrough[v.phase]}</div>
    ${ds4016Board(v.tiles, v)}
    ${ds4016Explain(v)}
    <div class="tp-debug">
      <header><b>${ds4016T('Dòng', 'Line')} ${v.line}</b><small>${escapeHtml(v.scope)}</small></header>
      <div><code>${escapeHtml(v.source)}</code>${v.condition === null ? '' : `<b class="${v.condition ? 'tp-good' : 'tp-bad'}">${v.condition ? 'True' : 'False'}</b>`}</div>
    </div>
    <nav class="tp-actions">${buttons.map(([action, label]) =>
      `<button type="button" data-ds4016-nav="${action}">${label}</button>`).join('')}</nav>
    <nav class="tp-presets">${ds4016Examples.map(({ vi, en }, i) =>
      `<button type="button" data-ds4016-example="${i}">${ds4016T(vi, en)}</button>`).join('')}</nav>
  </section>`;

  host.querySelectorAll('[data-ds4016-nav]').forEach(button => button.addEventListener('click', () => {
    stopPlay();
    const action = button.dataset.ds4016Nav;
    const last = steps.length - 1;
    if (action === 'reset') stepIndex = 0;
    else if (action === 'line') stepIndex = Math.min(stepIndex + 1, last);
    else if (action === 'result') stepIndex = last;
    else {
      const next = steps.findIndex((s, i) => i > stepIndex && s.disjointSquares4016View?.action === action);
      stepIndex = next >= 0 ? next : last;
    }
    renderStep();
  }));
  host.querySelectorAll('[data-ds4016-example]').forEach(button => button.addEventListener('click', () => {
    stopPlay();
    $('arrInput').value = JSON.stringify(ds4016Examples[Number(button.dataset.ds4016Example)].matrix);
    runViz();
  }));
  const scroll = host.querySelector('.ds4016-scroll');
  const focus = scroll?.querySelector('.scanning, .ds4016-square');
  if (focus) {
    const frame = scroll.getBoundingClientRect(), cell = focus.getBoundingClientRect();
    scroll.scrollLeft += cell.left - frame.left + (cell.width - frame.width) / 2;
    scroll.scrollTop += cell.top - frame.top + (cell.height - frame.height) / 2;
  }
}
