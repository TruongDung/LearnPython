'use strict';

const va2097T = (vi, en) => lang === 'vi' ? vi : en;
const va2097Esc = value => escapeHtml(String(value ?? ''));
const va2097Examples = [
  { vi: 'Có nhánh', en: 'Branch', pairs: [[1, 2], [1, 3], [2, 1]] },
  { vi: 'Ví dụ 1', en: 'Example 1', pairs: [[5, 1], [4, 5], [11, 9], [9, 4]] },
  { vi: 'Chu trình', en: 'Cycle', pairs: [[1, 3], [3, 2], [2, 1]] },
  { vi: 'Hai vòng', en: 'Two loops', pairs: [[0, 1], [1, 0], [0, 2], [2, 3], [3, 0]] },
  { vi: 'Một cạnh', en: 'One edge', pairs: [[0, 1000000000]] }
];

function va2097Graph(v) {
  const positions = new Map(v.nodes.map((node, i) => {
    const angle = -Math.PI / 2 + i * 2 * Math.PI / v.nodes.length;
    return [node, [260 + 164 * Math.cos(angle), 219 + 164 * Math.sin(angle)]];
  }));
  const state = v.state, stack = v.x.stack || [], top = stack.at(-1);
  const edges = v.pairs.map(([u, w], id) => {
    const [x, y] = positions.get(u), [xx, yy] = positions.get(w), dx = xx - x, dy = yy - y, distance = Math.hypot(dx, dy);
    const bend = v.pairs.some(([a, b]) => a === w && b === u) ? 35 : 0;
    const cx = (x + xx) / 2 - dy / distance * bend, cy = (y + yy) / 2 + dx / distance * bend;
    const startLength = Math.hypot(cx - x, cy - y), endLength = Math.hypot(xx - cx, yy - cy);
    const sx = x + (cx - x) / startLength * 40, sy = y + (cy - y) / startLength * 25;
    const ex = xx - (xx - cx) / endLength * 43, ey = yy - (yy - cy) / endLength * 27;
    const tone = state.closed.includes(id) ? 'closed' : state.used.includes(id) ? 'used' : state.built.includes(id) ? 'ready' : 'pending';
    const active = state.activeEdge === id;
    const color = tone === 'closed' ? 'var(--tp-good)' : tone === 'used' ? 'var(--va-take)' : 'var(--tp-border)';
    const labelX = (x + 2 * cx + xx) / 4, labelY = (y + 2 * cy + yy) / 4;
    return `<g class="va2097-edge ${tone}${active ? ' active' : ''}" data-edge-id="${id}"><title>#${id}: ${u} → ${w}</title><defs><marker id="va2097-arrow-${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="${active ? 'var(--tp-active)' : color}"/></marker></defs><path class="va2097-link" d="M${sx} ${sy} Q${cx} ${cy} ${ex} ${ey}" marker-end="url(#va2097-arrow-${id})"/><rect x="${labelX - 13}" y="${labelY - 10}" width="26" height="19" rx="5"/><text x="${labelX}" y="${labelY + 4}">#${id}</text></g>`;
  }).join('');
  const nodes = v.nodes.map(node => {
    const [x, y] = positions.get(node), active = top === node || v.phase === 'start' && v.x.node === node;
    return `<g class="va2097-node${node === v.x.start ? ' start' : ''}${active ? ' active' : ''}" data-node="${node}" transform="translate(${x} ${y})"><title>${node}${node === v.x.start ? ' · start' : ''}</title><ellipse rx="43" ry="25"/><text y="5" class="${String(node).length > 6 ? 'long' : String(node).length > 3 ? 'medium' : 'short'}">${node}</text>${node === v.x.start ? '<text class="va2097-start-label" y="-33">★ start</text>' : ''}${top === node ? '<text class="va2097-top-label" y="42">top ↑</text>' : ''}</g>`;
  }).join('');
  return `<div class="dpx-scroll va2097-graph${v.nodes.length > 6 ? ' dense' : ''}"><svg viewBox="0 0 520 440" role="img" aria-label="${va2097T('Mỗi cặp là một cạnh có hướng; vàng là cạnh hiện tại, xanh dương đã đi, xanh đã chốt', 'Every pair is a directed edge; yellow is current, blue traversed, green finalized')}">${edges}${nodes}</svg></div>`;
}

function va2097Trail(nodes, reversed = false) {
  return `<div class="va2097-trail${reversed ? ' reversed' : ''}">${nodes.map((node, i) => `${i ? '<i>→</i>' : ''}<b class="${i === nodes.length - 1 ? 'last' : ''}">${node}</b>`).join('') || '<span class="va2097-empty">∅</span>'}</div>`;
}

function renderValidArrangement2097(step) {
  const v = step.arrangement2097View, x = v.x, state = v.state, host = $('treeView');
  const phases = [['build', va2097T('Dựng cạnh', 'Build')], ['start', 'start'], ['walk', va2097T('Đi / lùi', 'Walk / backtrack')], ['reverse', va2097T('Đảo', 'Reverse')], ['answer', va2097T('Ghép', 'Join')]];
  const currentPair = state.activeEdge === null ? null : v.pairs[state.activeEdge];
  const captions = {
    build: va2097T('1 cặp = 1 mũi tên', '1 pair = 1 arrow'),
    start: 'out − in = 1 → start',
    walk: v.action === 'backtrack' ? va2097T('Hết cạnh → pop stack → path', 'No edges → pop stack → path') : v.action === 'take' ? `graph[${x.u}].pop() → ${x.v}` : va2097T('Còn cạnh → đi tiếp; hết cạnh → lùi', 'Edges left → walk; no edges → backtrack'),
    reverse: 'path.reverse()',
    answer: va2097T('Hai nút liền nhau → một cặp', 'Two adjacent nodes → one pair')
  };
  const pairCards = v.pairs.map(([u, w], id) => {
    const tone = state.closed.includes(id) ? 'closed' : state.used.includes(id) ? 'used' : state.built.includes(id) ? 'ready' : 'pending';
    return `<div class="va2097-pair ${tone}${state.activeEdge === id ? ' active' : ''}" data-pair-id="${id}"><small>#${id}</small><b>${u}<i>→</i>${w}</b></div>`;
  }).join('');
  const balance = v.nodes.map(node => `<div class="${x.balance?.[node] === 1 ? 'positive' : ''}${v.phase === 'start' && x.node === node ? ' active' : ''}"><b>${node}</b><span>${x.balance?.[node] ?? '·'}</span></div>`).join('');
  const history = state.history.filter(h => h.action === 'take' || h.action === 'backtrack').slice(-6).map(h => `<button type="button" data-va2097-go="${h.step}"><small>${h.action === 'take' ? '→' : '↩'} ${h.edge === null ? 'start' : '#' + h.edge}</small><b>${h.action === 'take' ? v.pairs[h.edge].join(' → ') : h.node}</b></button>`).join('');
  host.innerHTML = `<section class="tp-viz lp-viz dpx-viz va2097-viz" data-source-line="${v.line}"><header class="tp-head"><div><small>2097 · HIERHOLZER</small><h2>${va2097T('Ghép đủ mọi mũi tên', 'Join every arrow')}</h2></div><div class="tp-total"><strong>${state.used.length}/${v.pairs.length}</strong><span>${va2097T('cạnh đã đi', 'edges traversed')}</span></div></header><div class="va2097-phases">${phases.map(([key, label]) => `<span class="${key === v.phase ? 'active' : ''}">${label}</span>`).join('<i>›</i>')}</div><div class="va2097-caption">${va2097Esc(captions[v.phase])}${currentPair && v.action === 'take' ? `<small>#${state.activeEdge}</small>` : ''}</div><div class="va2097-pairs">${pairCards}</div>${va2097Graph(v)}<div class="va2097-legend"><span class="ready">● ${va2097T('Còn cạnh', 'Available')}</span><span class="used">● ${va2097T('Đã đi', 'Traversed')}</span><span class="closed">● ${va2097T('Đã chốt', 'Finalized')}</span></div><details class="va2097-degrees"${v.phase === 'start' ? ' open' : ''}><summary>balance = out − in${x.start !== undefined ? ` · start = ${x.start}` : ''}</summary><div>${balance}</div><small>${va2097T('Tất cả bằng 0 → có thể bắt đầu tại đầu cặp đầu tiên.', 'All zero → start at the first pair’s source.')}</small></details><article class="dpx-card"><header><b>stack</b><small>top → ${x.stack?.at(-1) ?? '∅'}</small></header>${va2097Trail(x.stack || [])}</article><article class="dpx-card${state.reversed ? ' good' : ''}"><header><b>path</b><small>${state.reversed ? va2097T('✓ đã đảo', '✓ reversed') : va2097T('thu ngược khi lùi', 'collected on backtrack')}</small></header>${va2097Trail(x.path || [], state.reversed)}${!state.reversed && x.path?.length ? `<div class="va2097-reverse-hint">↶ ${va2097T('Sẽ đảo ở dòng 27', 'Reversed on line 27')}</div>` : ''}</article>${x.answer ? `<article class="dpx-card va2097-answer"><header><b>${v.final ? '✓ ' : ''}answer</b><small>${x.answer.length}/${v.pairs.length}</small></header><div>${x.answer.map(([u, w], i) => `<span><small>${i}</small><b>[${u}, ${w}]</b></span>`).join('') || '<span>∅</span>'}</div></article>` : ''}<div class="va2097-history">${history}</div><div class="tp-debug"><header><b>${va2097T('Dòng', 'Line')} ${v.line}</b><small>${va2097Esc(v.scope)}</small></header><div><code>${va2097Esc(v.source)}</code>${v.condition === null ? '' : `<b class="${v.condition ? 'tp-good' : 'tp-bad'}">${v.condition ? 'True' : 'False'}</b>`}</div></div><nav class="tp-actions">${[['reset', va2097T('Làm lại', 'Restart')], ['line', va2097T('Dòng tiếp', 'Next line') + ' <kbd>F10</kbd>'], ['take', va2097T('Đi cạnh', 'Take edge')], ['backtrack', va2097T('Lùi stack', 'Backtrack')], ['reverse', va2097T('Đảo path', 'Reverse path')], ['last', va2097T('Kết quả', 'Result')]].map(([action, label]) => `<button type="button" data-va2097-nav="${action}">${label}</button>`).join('')}</nav><nav class="tp-presets">${va2097Examples.map((example, i) => `<button type="button" data-va2097-preset="${i}">${va2097T(example.vi, example.en)}</button>`).join('')}</nav></section>`;
  const go = index => { stopPlay(); stepIndex = Math.min(index, steps.length - 1); renderStep(); };
  host.querySelectorAll('[data-va2097-go]').forEach(button => button.addEventListener('click', () => go(Number(button.dataset.va2097Go))));
  host.querySelectorAll('[data-va2097-nav]').forEach(button => button.addEventListener('click', () => {
    const action = button.dataset.va2097Nav;
    const next = steps.findIndex((s, i) => i > stepIndex && s.arrangement2097View?.action === action);
    go(action === 'reset' ? 0 : action === 'line' ? stepIndex + 1 : action === 'last' || next < 0 ? steps.length - 1 : next);
  }));
  host.querySelectorAll('[data-va2097-preset]').forEach(button => button.addEventListener('click', () => {
    stopPlay(); $('arrInput').value = JSON.stringify(va2097Examples[Number(button.dataset.va2097Preset)].pairs); runViz();
  }));
}
