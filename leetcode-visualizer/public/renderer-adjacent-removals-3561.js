'use strict';

const ar3561T = (vi, en) => lang === 'vi' ? vi : en;
const ar3561Esc = value => escapeHtml(String(value ?? ''));
function ar3561Strip(v, ids, original = false) {
  const state = v.state,
    current = state.current,
    removed = new Set(state.removed),
    width = Math.max(300, ids.length * 47 + 25);
  const focus = !state.consumed ? v.x.i : state.stackIds.at(-1),
    left = current?.left,
    right = current?.right;
  return `<div class="dpx-scroll ar3561-strip" data-ar3561-scroll><svg role="img" aria-label="${original ? ar3561T('Chuỗi gốc và các ký tự đã xoá', 'Original string and removed letters') : ar3561T('Chuỗi hiện tại sau khi đóng khoảng trống', 'Current string after closing removed gaps')}" viewBox="0 0 ${width} 112" style="width:${width}px;height:112px">${ids.map((id, j) => {
    const x = 36 + j * 47,
      deleted = original && removed.has(id),
      pair = current && [left, right].includes(id),
      incoming = !state.consumed && id === v.x.i;
    return `<g class="ar3561-letter ${deleted ? 'deleted' : incoming ? 'incoming' : state.stackIds.includes(id) ? 'kept' : 'unread'} ${pair && current.match === true && !state.consumed ? 'matching' : ''}" ${id === focus ? 'data-ar3561-focus' : ''} data-x="${x}"><rect x="${x - 19}" y="28" width="38" height="43" rx="8"/><text x="${x}" y="57">${v.s[id]}</text><text class="ar3561-small" x="${x}" y="93">${id}</text>${deleted ? `<path class="ar3561-cross" d="M${x - 14} 37 L${x + 14} 62 M${x + 14} 37 L${x - 14} 62"/>` : ''}${incoming ? `<text class="ar3561-small ar3561-arrow" x="${x}" y="18">↓ i</text>` : ''}</g>`;
  }).join('')}${ids.length ? '' : `<text class="ar3561-empty" x="${width / 2}" y="65">∅</text>`}</svg></div>`;
}
function ar3561Alphabet(current, s) {
  const a = current?.left === null || current?.left === undefined ? null : s.charCodeAt(current.left) - 97,
    b = current ? s.charCodeAt(current.right) - 97 : null,
    point = (i, radius = 108) => [145 + radius * Math.sin(i * 2 * Math.PI / 26), 137 - radius * Math.cos(i * 2 * Math.PI / 26)],
    active = new Set([a, b].filter(i => i !== null));
  return `<div class="dpx-scroll ar3561-alphabet"><svg role="img" aria-label="${ar3561T('Vòng bảng chữ cái: a cũng kề z', 'Alphabet circle: a also neighbors z')}" viewBox="0 0 290 276" style="width:290px;height:276px">${Array.from({
    length: 26
  }, (_, i) => {
    const next = (i + 1) % 26,
      [x, y] = point(i),
      [xx, yy] = point(next),
      pair = active.has(i) && active.has(next) && a !== b;
    return `<path class="ar3561-alpha-edge ${pair ? 'selected' : ''} ${i === 25 ? 'wrap' : ''}" d="M${x} ${y} L${xx} ${yy}"/>`;
  }).join('')}${Array.from({
    length: 26
  }, (_, i) => {
    const [x, y] = point(i),
      [codeX, codeY] = point(i, 81),
      letter = String.fromCharCode(97 + i);
    return `<g class="ar3561-alpha-letter ${i === a ? 'top-letter' : ''} ${i === b ? 'new-letter' : ''}"><title>${letter}: ${97 + i}</title><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y + 4}">${letter}</text><text class="ar3561-alpha-code" x="${codeX}" y="${codeY + 3}">${97 + i}</text></g>`;
  }).join('')}<text class="ar3561-alpha-center" x="145" y="132">a ↔ z</text><text class="ar3561-small" x="145" y="157">|Δ| = 1 ${ar3561T('hoặc', 'or')} 25</text></svg></div>`;
}
function renderAdjacentRemovals3561(step) {
  const v = step.adjacentRemovals3561View,
    state = v.state,
    c = state.current,
    host = $('treeView'),
    answer = v.final ? `“${v.answer}”` : '?',
    left = c?.left === null || c?.left === undefined ? null : v.s[c.left],
    right = c ? v.s[c.right] : v.x.char;
  const stack = `<div class="ar3561-stack">${state.stackIds.map((id, i) => `<span class="${i === state.stackIds.length - 1 ? 'top' : ''}"><small>#${id}</small><b>${v.s[id]}</b>${i === state.stackIds.length - 1 ? '<em>top ↑</em>' : ''}</span>`).join('') || '<strong>∅</strong>'}</div>`;
  const compare = `<div class="ar3561-compare ${c?.match === true ? 'match' : c?.match === false && left ? 'mismatch' : ''}"><div><small>${state.consumed ? ar3561T('top trước', 'prior top') : 'top'}</small><b>${left ?? '∅'}</b></div><strong>${left ? '↔' : '←'}</strong><div><small>s[${v.x.i ?? '?'}]</small><b>${right ?? '?'}</b></div></div>`;
  const decision = c ? `<div class="ar3561-decision">${left === null ? c.match === null ? ar3561T('Stack rỗng · chờ kiểm tra', 'Empty stack · checking') : ar3561T('Stack rỗng → push', 'Empty stack → push') : `|${left} − ${right}| = ${c.difference} ${c.match === null ? '?' : c.match ? '✓ pop' : '✕ push'}`}</div>` : '';
  host.innerHTML = `<section class="tp-viz lp-viz dpx-viz ar3561-viz" data-source-line="${v.line}"><header class="tp-head"><div><small>LEETCODE 3561</small><h2>${ar3561T('Hai chữ nào biến mất tiếp?', 'Which two letters disappear next?')}</h2></div><div class="tp-total"><strong>${ar3561Esc(answer)}</strong><span>${v.final ? v.answer.length + ' ' + ar3561T('ký tự', 'letters') : `${(v.x.i ?? -1) + 1}/${v.s.length}`}</span></div></header><article class="dpx-card"><header>${ar3561T('Chuỗi hiện tại · khoảng trống đã đóng', 'Current string · removed gaps closed')}</header>${ar3561Strip(v, v.remaining)}</article><div class="ar3561-panels"><article class="dpx-card"><header>stack · ${v.x.stack?.length ?? 0}</header>${stack}${compare}${decision}</article><article class="dpx-card"><header>${ar3561T('Hai hàng xóm trong bảng chữ cái', 'Neighbors in the alphabet')}</header>${ar3561Alphabet(c, v.s)}</article></div><details class="ar3561-original"><summary>${ar3561T('Vị trí gốc và các chữ đã xoá', 'Original positions and removed letters')} · ${state.removed.length}/${v.s.length}</summary>${ar3561Strip(v, Array.from({
    length: v.s.length
  }, (_, i) => i), true)}</details><div class="ar3561-history">${state.history.map((pair, i) => `<button type="button" data-ar3561-go="${pair.step}"><small>${i + 1} · #${pair.left},#${pair.right}</small><b><del>${v.s[pair.left]}${v.s[pair.right]}</del> → ∅</b></button>`).join('')}</div>${v.final ? `<div class="dpx-equation ar3561-result">${v.answer ? ar3561Esc(v.answer) : '∅'} · ${state.history.length} ${ar3561T('cặp đã xoá', 'pairs removed')}</div>` : ''}<div class="tp-debug"><header><b>${ar3561T('Dòng', 'Line')} ${v.line}</b><small>${ar3561Esc(v.scope)}</small></header><div><code>${ar3561Esc(v.source)}</code>${v.condition === null ? '' : `<b class="${v.condition ? 'tp-good' : 'tp-bad'}">${v.condition ? 'True' : 'False'}</b>`}</div></div><nav class="tp-actions">${[['reset', ar3561T('Làm lại', 'Restart')], ['line', ar3561T('Dòng tiếp', 'Next line') + ' <kbd>F10</kbd>'], ['check', ar3561T('So sánh tiếp', 'Next comparison')], ['update', ar3561T('Push / pop tiếp', 'Next push / pop')], ['last', ar3561T('Kết quả', 'Result')]].map(([action, label]) => `<button type="button" data-ar3561-nav="${action}">${label}</button>`).join('')}</nav><nav class="tp-presets">${['adcb', 'abc', 'zadb', 'zaaz', 'aaaa', 'abcyz'].map(s => `<button type="button" data-ar3561-preset="${s}">${s}</button>`).join('')}</nav></section>`;
  const go = index => {
    stopPlay();
    stepIndex = Math.min(index, steps.length - 1);
    renderStep();
  };
  host.querySelectorAll('[data-ar3561-go]').forEach(button => button.addEventListener('click', () => go(Number(button.dataset.ar3561Go))));
  host.querySelectorAll('[data-ar3561-nav]').forEach(button => button.addEventListener('click', () => {
    const action = button.dataset.ar3561Nav,
      next = steps.findIndex((s, i) => i > stepIndex && (action === 'check' ? s.adjacentRemovals3561View?.checking : s.adjacentRemovals3561View?.update));
    go(action === 'reset' ? 0 : action === 'line' ? stepIndex + 1 : action === 'last' || next < 0 ? steps.length - 1 : next);
  }));
  host.querySelectorAll('[data-ar3561-preset]').forEach(button => button.addEventListener('click', () => {
    stopPlay();
    $('arrInput').value = JSON.stringify([button.dataset.ar3561Preset]);
    runViz();
  }));
  host.querySelectorAll('[data-ar3561-scroll]').forEach(scroll => {
    const focus = scroll.querySelector('[data-ar3561-focus]');
    if (focus) scroll.scrollLeft = Math.max(0, Number(focus.dataset.x) - scroll.clientWidth * .6);
  });
}
