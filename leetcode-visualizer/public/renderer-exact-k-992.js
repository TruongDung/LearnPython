'use strict';

function renderExactK992View(step) {
  const v = step.exactK992View;
  const { nums, k, right, line, leftK, leftKm1, freqK, freqKm1, added, ans, exactStarts, ready } = v;
  const { t, next, card, math, show } = arrayTraceTools(992, line);
  const counts = [];
  steps.forEach(({exactK992View: frame}, index) => {
    if (frame.line === 23) counts.push({ index, right: frame.right, added: frame.added, exactStarts: frame.exactStarts });
  });
  const jump = (...lines) => next(s => !s.exactK992View.end && lines.includes(s.exactK992View.line));
  const side = line === 8 || (line >= 10 && line <= 15) ? 'A' :
    line === 9 || (line >= 16 && line <= 21) ? 'B' : '';
  const width = Math.max(38, ...nums.map(n => 16 + String(n).length * 10));
  const grid = body => `<div class="at-scroll"><div class="ek-grid" style="--size:${width}px;--n:${Math.max(1, nums.length)}">${body}</div></div>`;
  const head = `<strong>nums</strong>` + nums.map((n, i) => {
    const label = `<small>${i === right ? 'R↓' : ''}${i}</small><b>${n}</b>`;
    return pictureReplayButton(label, counts[i].index, i === right);
  }).join('');
  function windowRow(name, left, bound) {
    const a = name === 'A';
    // Reading x and updating the two maps happen on three separate lines.
    const waiting = !v.end && (line === 7 || !a && line === 8);
    const stop = waiting ? right - 1 : right;
    const removing = a ? line >= 11 && line <= 14 : line >= 17 && line <= 20;
    const cells = nums.map((n, i) => {
      const inside = i >= left && i <= stop;
      const removingHere = removing && i === left;
      const cls = [inside ? name : 'off', inside && i === left ? 'edge' : '',
        removingHere ? 'out' : '', inside && i === right ? 'right' : ''].join(' ');
      return `<b class="${cls}">${inside ? n : '·'}</b>`;
    }).join('');
    return `<strong class="${name}">${name} ≤ ${bound}</strong>${cells}`;
  }
  const startRow = `<strong class="C">${t('Bắt đầu','Start')}</strong>` + nums.map((_,i) =>
    exactStarts.includes(i) ? `<b class="C valid">✓</b>` : `<b class="off">${ready ? '·' : ''}</b>`).join('');
  const windows = grid(head + windowRow('A', leftK, k) + windowRow('B', leftKm1, k-1) + startRow);
  function counter(name, freq, left, bound) {
    const entries = Object.entries(freq);
    const badges = entries.map(([n,c]) => `<span class="${c ? '' : 'out'}">${n} × ${c}</span>`).join('');
    return `<div class="ek-counter ${name} ${side === name ? 'active' : ''}">
      <header>${name} · left = ${left}<b class="${entries.length > bound ? 'warn' : ''}">${entries.length} / ${bound}</b></header>
      <div>${badges || '∅'}</div></div>`;
  }
  const counters = `<div class="ek-counters">${counter('A',freqK,leftK,k)}${counter('B',freqKm1,leftKm1,k-1)}</div>`;
  const equation = ready ? `<span class="B">${leftKm1}</span> − <span class="A">${leftK}</span> = <span class="C">+${added}</span>` :
    `<span class="A">atMost(${k})</span> − <span class="B">atMost(${k-1})</span>`;
  const subarrays = exactStarts.map(start =>
    `<strong>[${start}…${right}]</strong>` + nums.map((n,i) =>
      i >= start && i <= right ? `<b class="C${i === right ? ' focus' : ''}">${n}</b>` : '<i></i>').join('')).join('');
  const timeline = counts.map(({index, right:r, added:n}) => {
    const number = index <= stepIndex ? '+' + n : '·';
    return pictureReplayButton(`<small>R${r}</small><b>${number}</b>`, index, right === r && !step.final);
  }).join('');
  const total = `<div class="ek-total"><nav class="at-scroll replay-controls">${timeline}</nav>
    <strong>ans = ${ans}</strong></div>`;
  function finalBoard() {
    const summary = counts.map(({right:r, exactStarts: starts, added:n}) =>
      `<strong>R${r} +${n}</strong>` + nums.map((_,i) =>
        i > r ? '<i></i>' : starts.includes(i) ? '<b class="C valid">✓</b>' : '<b class="off">·</b>').join('')).join('');
    return card(`<header>${t('Mỗi ✓ là một đoạn · cột bắt đầu, hàng kết thúc','One ✓ per subarray · column = start, row = end')}</header>` +
      grid(`<strong>k = ${k}</strong>` + nums.map((n,i) => `<b><small>${i}</small>${n}</b>`).join('') + summary));
  }
  const body = step.final ? total + finalBoard() : card(windows) + counters + math(equation) + total +
    (subarrays ? card(grid(subarrays)) : '');
  show(body, [
    [t('Dịch phải','Advance R'),jump(7)],
    [t('Thu hẹp','Shrink'),jump(15,21)],
    [t('Đếm','Count'),jump(23)],
  ], [
    [t('Ví dụ','Example'),'1,2,1,2,3',{k:2}],
    ['k = 1','4,4,4,2,2',{k:1}],
    ['k = 3','1,2,1,3,4',{k:3}],
    [t('Không đủ','Too few'),'1,2,1,2',{k:3}],
  ]);
}
