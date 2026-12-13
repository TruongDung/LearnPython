'use strict';

const R999_CASES = [
  ['........|...p....|...R...p|........|........|...p....|........|........', 'Ví dụ', 'Example'],
  ['...p....|...B....|........|p..R..Bp|........|...B....|...p....|........', 'Tượng chắn', 'Bishops'],
  ['........|.p.p.p..|...p....|.p.R.p..|...p....|.p.p.p..|........|........', 'Bốn hướng', 'Four ways'],
  ['R.......|........|........|........|........|........|........|.......p', 'Xe ở góc', 'Corner'],
];
const R999_DIRS = [['down','↓','Xuống'],['up','↑','Lên'],['right','→','Phải'],['left','←','Trái']];

function rook999Piece(piece) {
  if (piece === 'R') return '<path d="M-14 -15h7v6h4v-6h6v6h4v-6h7v12l-5 4v8l5 3v4h-28v-4l5-3V1l-5-4Z M-9 1H9 M-9 9H9"/>';
  if (piece === 'B') return '<circle cy="-14" r="3"/><path d="M-8 6Q-16-3 0-12Q16-3 8 6L14 12V15H-14V12Z M-8 6H8 M-4 0L4-8"/>';
  if (piece === 'p') return '<path d="M-5-3a7 7 0 1 1 10 0Q5 6 12 10v5h-24v-5Q-5 6-5-3Z"/>';
  return '';
}

function rook999Board(v, vi) {
  const at = n => 46 + n * 48;
  const seen = new Map(v.scanned.map(s => [s.row + ',' + s.col, s.direction]));
  const caught = new Set(v.captured.map(p => p.join(',')));
  const axes = v.board.map((_,i) => `<text x="${at(i)}" y="12">${i}</text><text x="11" y="${at(i)+4}">${i}</text>`).join('');
  const cells = v.board.flatMap((row,r) => row.map((piece,c) => {
    const key = r + ',' + c;
    const hit = caught.has(key);
    const blocked = piece === 'B' && v.directionStates[seen.get(key)] === 'blocked';
    const cls = [(r+c)%2 ? 'dark' : '', seen.has(key) ? 'seen' : '', hit ? 'hit' : blocked ? 'block' : '',
      key === v.current?.join(',') ? 'current' : '',piece === 'R' ? 'rook' : ''].join(' ');
    return `<g class="rook999-cell ${cls}" transform="translate(${at(c)} ${at(r)})"
        data-r999-cell="${key}" data-piece="${piece}" role="button" tabindex="0" aria-label="board[${r}][${c}] = ${piece}">
      <rect x="-23" y="-23" width="46" height="46" rx="4"/>
      <g class="r999-piece p-${piece}">${rook999Piece(piece)}</g>
      ${hit || blocked ? `<circle class="r999-badge" cx="15" cy="-14" r="9"/><text x="15" y="-9">${hit ? '✓' : '×'}</text>` : ''}
    </g>`;
  })).join('');
  const rays = v.rook ? R999_DIRS.map(([dir]) => {
    const last = v.scanned.filter(cell => cell.direction === dir).at(-1);
    if (!last) return '';
    const [r,c] = v.rook, dx = Math.sign(last.col-c), dy = Math.sign(last.row-r);
    const x = at(last.col) - (last.piece === '.' ? 0 : 17)*dx;
    const y = at(last.row) - (last.piece === '.' ? 0 : 17)*dy;
    return `<g class="r999-path ${v.directionStates[dir]}"><path d="M${at(c)+17*dx} ${at(r)+17*dy} L${x} ${y}"/>
      <path d="M${x-6*dx+5*dy} ${y-6*dy+5*dx} L${x} ${y} L${x-6*dx-5*dy} ${y-6*dy-5*dx}"/></g>`;
  }).join('') : '';
  return `<svg class="rook999-board" viewBox="0 0 414 414" role="group" aria-label="${vi ? 'Bàn cờ' : 'Chessboard'}">
    <g class="r999-axis">${axes}</g>${cells}${rays}</svg>`;
}

function rook999Jump(kind) {
  const event = {rook:'rook-found',read:'read-piece',capture:'capture',result:'return'}[kind];
  const target = steps.findIndex((s,i) => i > stepIndex && (kind === 'step' || s.rook999View.event === event));
  rook999Seek(target < 0 ? steps.length-1 : target);
}

function rook999Seek(index) {
  if (index < 0) return;
  stopPlay();
  stepIndex = index;
  renderStep();
}

function renderAvailableCapturesForRook999View(step) {
  const v = step.rook999View;
  const host = typeof document === 'undefined' ? $('treeView') : document.getElementById('treeView');
  const vi = lang === 'vi';
  const t = (a,b) => vi ? a : b;
  const labels = {pending:'·', active:'…', captured:'+1 ✓', blocked:t('Chặn','Block'), edge:t('Biên','Edge')};
  const directions = R999_DIRS.map(([key,arrow,name]) => {
    const status = v.directionStates[key];
    return `<button type="button" class="${status}" data-r999-direction="${key}" aria-label="${t(name,key)}">
      <b>${arrow}</b><span>${labels[status]}</span></button>`;
  }).join('');
  const actions = [['rook', t('Tìm xe','Find rook')], ['read',t('Ô tiếp','Next cell')],
    ['capture',t('Bắt tốt','Capture')],['result',t('Kết quả','Result')]];
  const state = v.direction ? v.direction.symbol + ' ' + (v.current ? '[' + v.current.join(',') + ']' : labels[v.directionStates[v.direction.key]]) :
    v.phase === 'locate' ? (v.current ? '[' + v.current.join(',') + ']' : 'R') : '↓ ↑ → ←';
  const path = v.direction ? v.scanned.filter(s => s.direction === v.direction.key) : [];
  host.innerHTML = `<article class="rook999-viz lookup-replay" data-source-line="${v.line}" data-phase="${v.phase}">
    <nav class="replay-controls">${actions.map(([key,label]) =>
      `<button type="button" data-r999-jump="${key}" ${v.final || (key === 'rook' && v.rook) ? 'disabled' : ''}>${label} →</button>`).join('')}</nav>
    <div class="r999-main">
      ${rook999Board(v,vi)}
      <aside>
        <output class="rook999-result${v.final ? ' is-final' : ''}"><small>${v.final ? 'return' : 'captures'}</small>
          <strong>${v.captures ?? '–'}</strong></output>
        <div class="rook999-directions">${directions}</div>
        <div class="rook999-ray">
          <strong>${state}</strong>
          <span>${path.map(s => s.piece === '.' ? '•' : s.piece).join(' ')}</span>
          ${v.branch == null ? '' : `<b>${v.branch ? 'True ✓' : 'False ×'}</b>`}
        </div>
      </aside>
    </div>
    <nav class="replay-controls replay-examples">${R999_CASES.map((item,index) =>
      `<button type="button" data-r999-case="${index}">${item[vi ? 1 : 2]}</button>`).join('')}</nav>
  </article>`;
  const bind = (selector, action) => host.querySelectorAll?.(selector).forEach(el => {
    el.onclick = () => action(el.dataset);
    if (el.dataset.r999Cell) el.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        action(el.dataset);
      }
    };
  });
  bind('[data-r999-jump]', d => rook999Jump(d.r999Jump));
  bind('[data-r999-direction]', d => rook999Seek(steps.findIndex(s =>
    s.rook999View.event === 'direction-start' && s.rook999View.direction.key === d.r999Direction)));
  bind('[data-r999-cell]', d => {
    const find = event => steps.findIndex(s => s.rook999View.event === event && s.rook999View.current?.join(',') === d.r999Cell);
    const read = find('read-piece');
    rook999Seek(read >= 0 ? read : find('rook-check'));
  });
  bind('[data-r999-case]', d => {
    document.getElementById('arrInput').value = R999_CASES[Number(d.r999Case)][0];
    runViz();
  });
}
