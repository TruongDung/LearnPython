'use strict';

const hb2086T = (vi, en) => lang === 'vi' ? vi : en;
const hb2086Esc = value => escapeHtml(String(value ?? ''));
const hb2086Examples = [
  ['.H.H.', 'Một xô, hai con', 'One bucket, two hamsters'],
  ['H..H', 'Hai xô', 'Two buckets'],
  ['.HH.', 'Phải dùng ô trái', 'Need the left cell'],
  ['.HHH.', 'Bị chặn', 'Blocked'],
  ['H.H.H', 'Dùng chung', 'Share buckets'],
  ['...', 'Không có hamster', 'No hamsters']
];

function hb2086Drawing(cell) {
  if (cell === 'H') return '<g class="hb2086-hamster"><circle cx="15" cy="16" r="11"/><circle cx="49" cy="16" r="11"/><circle class="ear" cx="15" cy="16" r="6"/><circle class="ear" cx="49" cy="16" r="6"/><path d="M8 36 Q6 15 32 16 Q58 15 56 36 L58 47 Q56 63 32 63 Q8 63 6 47Z"/><ellipse class="belly" cx="32" cy="49" rx="19" ry="13"/><circle class="eye" cx="21" cy="35" r="3"/><circle class="eye" cx="43" cy="35" r="3"/><path class="nose" d="M28 43 Q32 38 36 43 L32 48Z"/><path class="whisker" d="M20 46L2 42M20 50L2 52M44 46L62 42M44 50L62 52"/><rect class="tooth" x="28" y="51" width="8" height="7" rx="2"/></g>';
  if (cell === 'B') return '<g class="hb2086-bucket"><path class="handle" d="M11 36Q10 0 32 4Q54 0 53 36"/><path class="body" d="M9 25L16 62H48L55 25Z"/><ellipse class="rim" cx="32" cy="25" rx="24" ry="8"/><g class="food"><circle cx="20" cy="24" r="4"/><circle cx="30" cy="20" r="4"/><circle cx="40" cy="24" r="4"/><circle cx="32" cy="28" r="4"/></g><path class="shine" d="M20 38L23 53"/></g>';
  if (cell === null) return '<g class="hb2086-wall"><path d="M17 10V61M30 10V61M43 10V61"/><path d="M10 19L50 53M10 40L35 61M26 10L50 30"/></g>';
  return '<g class="hb2086-empty"><rect x="8" y="9" width="48" height="52" rx="9"/><circle cx="32" cy="35" r="4"/></g>';
}

function hb2086Icon(cell) {
  return `<svg viewBox="0 0 64 68" aria-hidden="true">${hb2086Drawing(cell)}</svg>`;
}

function hb2086Street(v) {
  const width = v.street.length * 76 + 24, focus = v.final && v.answer !== -1 ? null : v.x.i;
  const cells = v.street.map((cell, i) => {
    const x = 12 + i * 76, fed = v.fed.includes(i), current = i === focus;
    return `<g class="hb2086-cell${current ? ' is-current' : ''}${fed ? ' is-fed' : ''}${cell === 'B' ? ' is-bucket' : ''}${v.state.failed === i ? ' is-blocked' : ''}" data-cell="${i}" data-value="${cell}"${current ? ` data-hb2086-focus data-x="${x + 34}"` : ''}><title>${i}: ${cell}${fed ? hb2086T(' · có thức ăn', ' · fed') : ''}</title><rect x="${x}" y="30" width="68" height="101" rx="10"/><text class="hb2086-character" x="${x + 34}" y="46">${cell}</text><g transform="translate(${x + 8} 54) scale(.82)">${hb2086Drawing(cell)}</g><text class="hb2086-index" x="${x + 34}" y="150">${i}</text>${current ? `<text class="hb2086-cursor" x="${x + 34}" y="18">↓ i</text>` : ''}${fed ? `<circle class="hb2086-fed-dot" cx="${x + 58}" cy="121" r="8"/><text class="hb2086-fed-check" x="${x + 58}" y="125">✓</text>` : ''}${v.state.failed === i ? `<text class="hb2086-fail-mark" x="${x + 57}" y="124">✕</text>` : ''}</g>`;
  }).join('');
  const feeding = v.buckets.flatMap(bucket => [bucket - 1, bucket + 1].filter(i => v.street[i] === 'H').map(at => {
    const x = 46 + bucket * 76, xx = 46 + at * 76;
    return `<path class="hb2086-feeding" data-feeding="${bucket}-${at}" d="M${x} 161 Q${(x + xx) / 2} 193 ${xx} 161" marker-end="url(#hb2086-food-arrow)"/>`;
  })).join('');
  return `<div class="dpx-scroll hb2086-street${v.street.length > 6 ? ' dense' : ''}"><svg viewBox="0 0 ${width} 193" style="width:${width}px" role="img" aria-label="${hb2086T('Dãy hamster và xô; mũi tên xanh nối xô với hamster được ăn', 'Hamster row and buckets; green arrows connect buckets to fed hamsters')}"><defs><marker id="hb2086-food-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z"/></marker></defs>${cells}${feeding}</svg></div>`;
}

function hb2086Window(v) {
  if (v.x.i === undefined || v.final && v.answer !== -1) return '';
  const i = v.x.i;
  return `<div class="hb2086-window">${[i - 1, i, i + 1].map((at, offset) => {
    const cell = at < 0 || at >= v.street.length ? null : v.street[at];
    return `<div class="${offset === 1 ? 'is-current' : ''}${at === v.state.target ? ' is-target' : ''}"><small>${offset === 1 ? `i = ${i}` : offset === 0 ? 'i − 1' : 'i + 1'}</small>${hb2086Icon(cell)}<b>${cell ?? hb2086T('biên', 'edge')}</b></div>`;
  }).join('')}</div>`;
}

function renderHamsterBuckets2086(step) {
  const v = step.hamsterBuckets2086View, host = $('treeView'), state = v.state;
  const total = [...v.s].filter(c => c === 'H').length;
  const shared = v.buckets.filter(i => v.street[i - 1] === 'H' && v.street[i + 1] === 'H');
  const captions = {
    scan: v.x.i === undefined ? hb2086T('Quét từ trái sang phải →', 'Scan left to right →') : hb2086T('Xét ô ', 'Inspect cell ') + v.x.i,
    skip: hb2086T('Không phải H → đi tiếp', 'Not H → continue'),
    reuse: hb2086T('Dùng lại xô trái · không thêm xô', 'Reuse the left bucket · no new bucket'),
    right: hb2086T('Đặt xô bên phải →', 'Place a bucket on the right →'),
    left: hb2086T('← Đặt xô bên trái', '← Place a bucket on the left'),
    fail: hb2086T('Hai bên đều bị chặn → −1', 'Both sides blocked → −1')
  };
  let caption = captions[state.action] || '';
  if (state.action === 'check') caption = ({ reuse: hb2086T('Có xô ngay bên trái?', 'A bucket directly on the left?'), right: hb2086T('Ô phải còn trống?', 'Is the right cell empty?'), left: hb2086T('Ô trái còn trống?', 'Is the left cell empty?') })[state.checks.at(-1).key];
  if (v.final) caption = v.answer === -1 ? captions.fail : total ? hb2086T('✓ Mọi hamster đều có thức ăn', '✓ Every hamster is fed') : hb2086T('Không có hamster → 0 xô', 'No hamsters → 0 buckets');
  const checks = [['reuse', 'B ← H', hb2086T('Dùng xô trái', 'Reuse left')], ['right', 'H → .', hb2086T('Ưu tiên phải', 'Prefer right')], ['left', '. ← H', hb2086T('Thử bên trái', 'Try left')]].map(([key, picture, label], index) => {
    const check = state.checks.find(c => c.key === key);
    return `<div class="${check ? check.result ? 'yes' : 'no' : 'waiting'}"><small>${index + 1} · ${label}</small><b>${picture}</b><strong>${check ? check.result ? '✓' : '✕' : '·'}</strong></div>`;
  }).join('');
  const history = state.history.map(h => `<button type="button" data-hb2086-go="${h.step}" class="${h.action === 'fail' ? 'blocked' : ''}"><small>H[${h.at}]</small><b>${h.action === 'fail' ? '✕' : h.action === 'reuse' ? '↶ B[' + h.target + ']' : '+ B[' + h.target + ']'}</b></button>`).join('');
  host.innerHTML = `<section class="tp-viz lp-viz dpx-viz hb2086-viz" data-source-line="${v.line}"><header class="tp-head"><div><small>2086 · GREEDY</small><h2>${hb2086T('Một xô nuôi được mấy con?', 'How many hamsters can one bucket feed?')}</h2></div><div class="tp-total${v.answer === -1 ? ' blocked' : ''}"><strong>${v.final ? v.answer : v.buckets.length}</strong><span>${v.final ? v.answer === -1 ? hb2086T('không thể', 'impossible') : hb2086T('xô tối thiểu', 'minimum buckets') : hb2086T('xô đã đặt', 'buckets placed')}</span></div></header><div class="hb2086-caption${v.answer === -1 ? ' blocked' : ''}">${hb2086Esc(caption)}</div>${hb2086Street(v)}<div class="hb2086-progress"><span>${hb2086Icon('H')}<b>${v.fed.length}/${total}</b><small>${hb2086T('được ăn', 'fed')}</small></span><span>${hb2086Icon('B')}<b>${v.buckets.length}</b></span>${shared.length ? `<strong>1 ${hb2086T('xô', 'bucket')} → 2 H ✓</strong>` : ''}</div>${hb2086Window(v)}${v.x.cell === 'H' && (!v.final || v.answer === -1) ? `<div class="hb2086-checks">${checks}</div>` : ''}${v.final ? `<div class="hb2086-result${v.answer === -1 ? ' blocked' : ''}">${v.answer === -1 ? '✕ H[' + state.failed + '] ' + hb2086T('không có ô đặt xô', 'has no adjacent space') : v.buckets.length ? v.buckets.map(at => `<span>${hb2086Icon('B')}<b>B[${at}]</b></span>`).join('') : '<b>0</b>'}</div>` : ''}<div class="hb2086-history">${history}</div><div class="tp-debug"><header><b>${hb2086T('Dòng', 'Line')} ${v.line}</b><small>${hb2086Esc(v.scope)}</small></header><div><code>${hb2086Esc(v.source)}</code>${v.condition === null ? '' : `<b class="${v.condition ? 'tp-good' : 'tp-bad'}">${v.condition ? 'True' : 'False'}</b>`}</div></div><nav class="tp-actions">${[['reset', hb2086T('Làm lại', 'Restart')], ['line', hb2086T('Dòng tiếp', 'Next line') + ' <kbd>F10</kbd>'], ['hamster', 'H ' + hb2086T('tiếp', 'next')], ['decision', hb2086T('Quyết định tiếp', 'Next decision')], ['last', hb2086T('Kết quả', 'Result')]].map(([action, label]) => `<button type="button" data-hb2086-nav="${action}">${label}</button>`).join('')}</nav><nav class="tp-presets">${hb2086Examples.map((example, i) => `<button type="button" data-hb2086-preset="${i}" title="${example[0]}">${hb2086T(example[1], example[2])}</button>`).join('')}</nav></section>`;
  const go = index => { stopPlay(); stepIndex = Math.min(index, steps.length - 1); renderStep(); };
  host.querySelectorAll('[data-hb2086-go]').forEach(button => button.addEventListener('click', () => go(Number(button.dataset.hb2086Go))));
  host.querySelectorAll('[data-hb2086-nav]').forEach(button => button.addEventListener('click', () => {
    const action = button.dataset.hb2086Nav;
    const next = steps.findIndex((s, i) => {
      const nextView = s.hamsterBuckets2086View;
      return i > stepIndex && (action === 'hamster' ? nextView?.source === 'for i, cell in enumerate(street):' && nextView.condition && nextView.x.cell === 'H' : nextView?.decision && nextView.decision !== 'skip');
    });
    go(action === 'reset' ? 0 : action === 'line' ? stepIndex + 1 : action === 'last' || next < 0 ? steps.length - 1 : next);
  }));
  host.querySelectorAll('[data-hb2086-preset]').forEach(button => button.addEventListener('click', () => {
    stopPlay(); $('arrInput').value = JSON.stringify([hb2086Examples[Number(button.dataset.hb2086Preset)][0]]); runViz();
  }));
  const scroll = host.querySelector('.hb2086-street.dense'), focus = scroll?.querySelector('[data-hb2086-focus]');
  if (focus) scroll.scrollLeft = Math.max(0, Number(focus.dataset.x) - scroll.clientWidth / 2);
}
