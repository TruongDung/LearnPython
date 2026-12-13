'use strict';

function renderBitFlips995(step) {
  const { nums, k, line, i, parity, bit, flips, answer, result, end } = step.bitFlips995View;
  const { t, next, card, math, show } = arrayTraceTools(995, line);
  const failed = result === -1;
  const preview = bit === 0 && line <= 11;
  const applied = line === 12 || line === 13;
  const n = nums.length;
  const short = preview && i+k > n;
  const diff = Array(n+1).fill(0);
  for (const {start} of flips) {
    diff[start]++;
    diff[start+k]--;
  }
  let count = 0;
  const hits = nums.map((_,j) => count += diff[j]);
  const bits = nums.map((x,j) => x ^ (hits[j] % 2));
  const indices = [];
  steps.forEach((s,index) => {
    const frame = s.bitFlips995View;
    if (frame.line === 8) indices[frame.i] = index;
  });
  const tiles = nums.map((x,j) => {
    const current = j === i;
    const range = (preview || applied) && j >= i && j < i+k;
    const cls = range ? (short ? 'bad' : applied ? 'flipped' : 'preview') : '';
    const mark = `<small>${current ? '↓' : ''}${j}</small><b>${x}</b>`;
    return `<div class="bf-column ${cls}">
      ${pictureReplayButton(mark, indices[j], current)}
      <small class="${hits[j] % 2 ? 'odd' : ''}">${hits[j] ? '×' + hits[j] : '·'}</small>
      <b class="bf-bit ${bits[j] ? 'one' : 'zero'}">${bits[j]}</b>
    </div>`;
  }).join('');
  const bar = (start, index, target, pending = false) => {
    const size = Math.min(k, n-start);
    const label = pending ? (short ? '×' : '↻') : '#' + (index+1);
    const active = pending || (applied && start === i);
    const expired = line === 7 && start === i-k;
    return `<div class="bf-track"><small>${label}</small>
      <button type="button" class="${pending ? 'pending' : ''} ${active ? 'active' : ''} ${expired ? 'expired' : ''}"
        data-replay-step="${target}" style="grid-column:${start+2}/span ${size}" ${pending ? 'disabled' : ''}>
        ${size === 1 ? '↻' : `${start} ↻ ${start+size-1}`}
      </button></div>`;
  };
  const tracks = flips.map(({start,step},index) => bar(start,index,step)).join('') +
    (preview ? bar(i,flips.length,'',true) : '');
  const board = `<div class="at-scroll"><div class="bf-board ${short ? 'short' : ''}" style="--n:${n}">
    <div class="bf-row"><div class="bf-label"><b>nums</b><small>${t('Lật','Flips')}</small><b>${t('Hiện tại','Now')}</b></div>${tiles}</div>
    <div class="bf-tracks">${tracks}</div>
  </div></div>`;
  let action = '0 ↔ 1';
  if (step.final || end) action = failed ? `${n-i} < ${k} → <span class="bf-no">−1</span>` :
    `✓ <span class="C">return ${answer}</span>`;
  else if (line === 7) {
    const expired = Number(flips.some(f => f.start === i-k));
    action = `parity = ${parity ^ expired} ⊕ ${expired} = ${parity}`;
  }
  else if (applied) action = `[${i}…${i+k-1}] ↻ <span class="C">0 → 1</span>`;
  else if (line === 10) action = `${i} + ${k} ${short ? '>' : '≤'} ${n}`;
  else if (bit != null) action = `${nums[i]} ⊕ ${parity} = ${bit} → ${bit ? t('Giữ','Keep') : t('Lật','Flip')}`;
  const stats = `<div class="bf-stats"><span>k <b>${k}</b></span><span>parity <b>${parity}</b></span>
    <span>answer <b>${result ?? answer}</b></span></div>`;
  const jump = (...lines) => next(s => lines.includes(s.bitFlips995View.line));
  show(stats + card(board) + math(action), [
    [t('Bit tiếp','Next bit'),jump(8)], [t('Lật tiếp','Next flip'),jump(12,11)],
    [t('Hết hiệu lực','Expire'),next(s => {
      const f = s.bitFlips995View;
      return f.line === 7 && f.flips.some(item => item.start === f.i - k);
    })],
  ], [
    [t('Chồng nhau','Overlap'),'0,0,0,1,0,1,1,0',{k:3}],
    ['k = 1','0,1,0',{k:1}],
    [t('Thiếu ô','Too short'),'1,1,0',{k:2}],
    [t('Toàn 1','All ones'),'1,1,1,1',{k:3}],
  ]);
}
