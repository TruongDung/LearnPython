'use strict';
const plpT = (vi, en) => lang === 'vi' ? vi : en, plpEsc = value => escapeHtml(String(value ?? ''));
const plpExamples = {
  1989: [
    { vi: 'Ghép được', en: 'Match', input: [[0, 1, 0, 1, 0], 3] },
    { vi: 'Bỏ người chạy', en: 'Skip runner', input: [[0, 0, 0, 1], 1] },
    { vi: 'Bỏ người đuổi', en: 'Skip catcher', input: [[1, 1, 1, 0], 1] },
    { vi: 'Không có người chạy', en: 'No runners', input: [[1, 1, 1], 1] }
  ],
  2021: [
    { vi: 'Hoà độ sáng', en: 'Brightness tie', input: [[-3, 2], [1, 2], [3, 3]] },
    { vi: 'Cùng một điểm', en: 'Same point', input: [[1, 0], [0, 1]] },
    { vi: 'Một đèn', en: 'One lamp', input: [[1, 2]] },
    { vi: 'Gom sự kiện', en: 'Group events', input: [[0, 1], [2, 1], [1, 0]] }
  ]
};
function plpTagPicture(v) {
  const c = v.state.current, width = v.team.length * 61 + 32, matches = v.state.history.filter(h => h.action === 'match');
  const used = new Set(matches.flatMap(h => [h.runner, h.catcher]));
  const skipped = new Set(v.state.history.filter(h => h.action !== 'match').map(h => h.action === 'skip-runner' ? h.runner : h.catcher));
  const px = i => 46 + i * 61;
  const range = c?.catcher !== null && c?.catcher !== undefined ? `<rect class="plp-range" x="${px(Math.max(0, c.catcher - v.dist)) - 27}" y="84" width="${(Math.min(v.team.length - 1, c.catcher + v.dist) - Math.max(0, c.catcher - v.dist)) * 61 + 54}" height="91" rx="10"/>` : '';
  const arcs = matches.map(h => `<path class="plp-match-link" data-match="${h.catcher}-${h.runner}" d="M${px(h.catcher)} 81 Q${(px(h.catcher) + px(h.runner)) / 2} 6 ${px(h.runner)} 81"/><text class="plp-link-check" x="${(px(h.catcher) + px(h.runner)) / 2}" y="42">✓</text>`).join('');
  const people = v.team.map((role, i) => `<g class="plp-person ${role ? 'catcher' : 'runner'}${used.has(i) ? ' paired' : ''}${skipped.has(i) ? ' skipped' : ''}${c && [c.runner, c.catcher].includes(i) ? ' focused' : ''}" data-person="${i}" transform="translate(${px(i)} 105)"><title>${i}: ${role ? plpT('người đuổi', 'catcher') : plpT('người chạy', 'runner')}</title><circle cy="0" r="10"/><path d="M-15 39V22Q-15 12 0 12Q15 12 15 22V39Z"/><text class="plp-role" y="31">${role}</text><text class="plp-index" y="62">${i}</text>${skipped.has(i) ? '<path class="plp-cross" d="M-20 -12L20 42"/>' : ''}</g>`).join('');
  const focus = c?.catcher ?? c?.runner;
  return `<div class="dpx-scroll plp-tag-graph${v.team.length > 6 ? ' dense' : ''}"${focus === null || focus === undefined ? '' : ` data-plp-center="${px(focus)}"`}><svg role="img" aria-label="${plpT('Hàng người: 0 chạy, 1 đuổi; vùng tô là khoảng có thể bắt', 'People: 0 runner, 1 catcher; the shaded area is catchable')}" viewBox="0 0 ${width} 190" style="width:${width}px">${range}${arcs}${people}</svg></div>`;
}
function plpRoster(name, values, pointer, history, role) {
  const done = new Set(history.flatMap(h => h.action === 'match' || h.action === 'skip-' + role ? [h[role]] : []));
  return `<article class="dpx-card plp-roster"><header><b>${name}</b><small>${role === 'runner' ? 'i' : 'j'} = ${pointer ?? '·'}</small></header><div>${(values || []).map((at, i) => `<span class="${i === pointer ? 'selected' : ''}${done.has(at) ? ' done' : ''}"><small>${i}</small><b>${at}</b></span>`).join('') || '<span>∅</span>'}</div></article>`;
}
function plpTagBody(v) {
  const c = v.state.current, h = v.state.history.at(-1);
  let caption = plpT('Ghép từ trái sang phải →', 'Match from left to right →');
  if (v.action === 'match') caption = plpT('✓ Ghép đôi · mỗi người dùng một lần', '✓ Pair · use each person once');
  if (v.action === 'skip-runner') caption = plpT('Người chạy quá xa bên trái → i + 1', 'Runner too far left → i + 1');
  if (v.action === 'skip-catcher') caption = plpT('Người đuổi quá xa bên trái → j + 1', 'Catcher too far left → j + 1');
  return `<div class="plp-legend"><span class="runner">● 0 ${plpT('chạy', 'runner')}</span><span class="catcher">● 1 ${plpT('đuổi', 'catcher')}</span><b>dist = ${v.dist}</b></div>${plpTagPicture(v)}${c?.gap !== null && c?.gap !== undefined ? `<div class="dpx-equation">|${c.runner} − ${c.catcher}| = ${c.gap}<b class="${c.match === null ? '' : c.match ? 'plp-good' : 'plp-bad'}">${c.match === null ? '?' : c.match ? '≤' : '>'} dist ${c.match === null ? '' : c.match ? '✓' : '✕'}</b></div>` : ''}<div class="plp-caption">${caption}</div><div class="plp-rosters">${plpRoster('runners · 0', v.x.runners, v.x.i, v.state.history, 'runner')}${plpRoster('catchers · 1', v.x.catchers, v.x.j, v.state.history, 'catcher')}</div><div class="plp-history">${v.state.history.map(event => `<button type="button" data-plp-go="${event.step}"><small>${event.action === 'match' ? '✓' : '→'}</small><b>${event.action === 'match' ? event.catcher + ' ↔ ' + event.runner : (event.action === 'skip-runner' ? 'i: ' + event.runner : 'j: ' + event.catcher)}</b></button>`).join('')}</div>${v.final ? `<div class="plp-result">✓ ${v.answer} ${plpT('cặp', 'pairs')}</div>` : ''}`;
}
function plpLightPicture(v) {
  const points = [...new Set(v.lights.flatMap(([p, r]) => [p - r, p + r + 1]))].sort((a, b) => a - b), width = Math.max(360, points.length * 82 + 60);
  const px = x => {
    if (x <= points[0]) return 45;
    for (let i = 1; i < points.length; i++) if (x <= points[i]) return 45 + (i - 1 + (x - points[i - 1]) / (points[i] - points[i - 1])) * (width - 90) / (points.length - 1);
    return width - 45;
  };
  const axis = 55 + v.lights.length * 64, bottom = axis + 98, x = v.x.x;
  const lanes = v.lights.map(([position, radius], i) => {
    const left = position - radius, stop = position + radius + 1, y = 32 + i * 64, built = v.state.ends.includes(i);
    return `<g class="plp-lamp-lane${built ? ' built' : ''}"><text class="plp-lamp-id" x="13" y="${y + 17}">#${i}</text><path class="plp-beam" d="M${px(left)} ${y + 22}H${px(stop)}"/><g class="plp-lamp" transform="translate(${px(position)} ${y})"><path d="M0 0V24M-9 24H9"/><circle cy="-4" r="7"/></g><circle class="plp-endpoint" cx="${px(left)}" cy="${y + 22}" r="4"/><circle class="plp-endpoint open" cx="${px(stop)}" cy="${y + 22}" r="4"/>${v.state.starts.includes(i) ? `<text class="plp-plus" x="${px(left)}" y="${y + 9}">+1</text>` : ''}${built ? `<text class="plp-minus" x="${px(stop)}" y="${y + 9}">−1</text>` : ''}</g>`;
  }).join('');
  const bars = points.slice(0, -1).map((at, i) => {
    const row = v.state.history.find(h => h.at === at), height = row ? row.active / v.lights.length * 60 : 0;
    return row ? `<g class="plp-brightness${v.state.chosen && v.x.answer === at ? ' chosen' : ''}"><rect x="${px(at) + 2}" y="${bottom - height}" width="${px(points[i + 1]) - px(at) - 4}" height="${Math.max(1, height)}"/><text x="${(px(at) + px(points[i + 1])) / 2}" y="${bottom - height - 8}">${row.active}</text></g>` : '';
  }).join('');
  const ticks = points.map(at => `<g><path class="plp-tick" d="M${px(at)} ${axis - 4}V${axis + 5}"/><text class="plp-axis-label" x="${px(at)}" y="${axis + 23}">${at}</text></g>`).join('');
  return `<div class="dpx-scroll plp-lights-graph"${x === undefined ? '' : ` data-plp-center="${px(x)}"`}><svg role="img" aria-label="${plpT('Các khoảng ánh sáng; trục nén theo mốc sự kiện, cột sáng chỉ hiện sau khi đã quét', 'Light intervals; event coordinates are compressed, brightness bars appear only after being swept')}" viewBox="0 0 ${width} ${bottom + 32}" style="width:${width}px">${lanes}<path class="plp-axis" d="M35 ${axis}H${width - 35}"/>${ticks}${bars}${x === undefined ? '' : `<path class="plp-sweep-line" d="M${px(x)} 8V${bottom + 10}"/><text class="plp-sweep-label" x="${px(x)}" y="${bottom + 26}">x=${x}</text>`}</svg></div><small class="plp-axis-note">${plpT('Trục mốc sự kiện · khoảng cách được nén', 'Event coordinates · distances are compressed')}</small>`;
}
function plpLightsBody(v) {
  const history = v.state.history, row = history.at(-1), delta = v.delta, at = v.x.x;
  const caption = at === undefined ? plpT('Bật ở left · tắt ở right + 1', 'On at left · off at right + 1') : row?.at === at && row.tie ? plpT('Bằng best → giữ tọa độ nhỏ hơn', 'Equal to best → keep the smaller coordinate') : v.action === 'best' ? plpT('Sáng hơn → đổi answer', 'Brighter → update answer') : plpT('Gom sự kiện rồi cộng dồn →', 'Group events, then accumulate →');
  const math = at === undefined ? '' : row?.at === at ? `${row.before} + (${row.delta}) = ${row.active}` : `${v.x.active ?? 0} + (${delta[at]}) = ?`;
  return `<div class="plp-caption">${caption}</div>${plpLightPicture(v)}<div class="plp-events">${Object.keys(delta).map(Number).sort((a, b) => a - b).map(key => `<span class="${key === at ? 'selected' : ''}" data-event="${key}"><small>${key}</small><b>${delta[key] > 0 ? '+' : ''}${delta[key]}</b></span>`).join('') || '<span>Δ = ∅</span>'}</div>${math ? `<div class="dpx-equation">active: ${math}</div>` : ''}<div class="plp-light-stats"><div><small>active</small><b>${v.x.active ?? '·'}</b></div><div><small>best</small><b>${v.x.best ?? '·'}</b></div><div><small>answer</small><b>${v.state.chosen ? v.x.answer : '·'}</b></div></div><div class="plp-history">${history.map(h => `<button type="button" data-plp-go="${h.step}"><small>x = ${h.at}</small><b>${h.active} ☀</b>${h.tie ? '<small>= best</small>' : ''}</button>`).join('')}</div>${v.final ? `<div class="plp-result">★ ${v.answer} · ${v.x.best} ${plpT('đèn', 'lamps')}</div>` : ''}`;
}
function renderPeopleLightsPictures(step) {
  const v = step.peopleLightsView, host = $('treeView'), tag = v.id === 1989;
  const total = tag ? v.x.answer ?? 0 : v.x.best ?? 0;
  host.innerHTML = `<section class="tp-viz lp-viz dpx-viz plp-viz" data-source-line="${v.line}"><header class="tp-head"><div><small>${v.id} · ${tag ? 'TWO POINTERS' : 'SWEEP LINE'}</small><h2>${tag ? plpT('Ai bắt được ai?', 'Who can catch whom?') : plpT('Điểm nào sáng nhất?', 'Where is it brightest?')}</h2></div><div class="tp-total"><strong>${total}</strong><span>${tag ? plpT('cặp đã ghép', 'pairs matched') : 'best'}</span></div></header>${tag ? plpTagBody(v) : plpLightsBody(v)}<div class="tp-debug"><header><b>${plpT('Dòng', 'Line')} ${v.line}</b><small>${plpEsc(v.scope)}</small></header><div><code>${plpEsc(v.source)}</code>${v.condition === null ? '' : `<b class="${v.condition ? 'tp-good' : 'tp-bad'}">${v.condition ? 'True' : 'False'}</b>`}</div></div><nav class="tp-actions">${[['reset', plpT('Làm lại', 'Restart')], ['line', plpT('Dòng tiếp', 'Next line') + ' <kbd>F10</kbd>'], ['action', tag ? plpT('Quyết định tiếp', 'Next decision') : plpT('Quét mốc tiếp', 'Next event')], ['last', plpT('Kết quả', 'Result')]].map(([action, label]) => `<button type="button" data-plp-nav="${action}">${label}</button>`).join('')}</nav><nav class="tp-presets">${plpExamples[v.id].map((example, i) => `<button type="button" data-plp-preset="${i}">${plpT(example.vi, example.en)}</button>`).join('')}</nav></section>`;
  const go = index => { stopPlay(); stepIndex = Math.min(index, steps.length - 1); renderStep(); };
  host.querySelectorAll('[data-plp-go]').forEach(button => button.addEventListener('click', () => go(Number(button.dataset.plpGo))));
  host.querySelectorAll('[data-plp-nav]').forEach(button => button.addEventListener('click', () => {
    const action = button.dataset.plpNav, next = steps.findIndex((s, i) => i > stepIndex && (tag ? ['match', 'skip-runner', 'skip-catcher'].includes(s.peopleLightsView?.action) : s.peopleLightsView?.action === 'sweep'));
    go(action === 'reset' ? 0 : action === 'line' ? stepIndex + 1 : action === 'last' || next < 0 ? steps.length - 1 : next);
  }));
  host.querySelectorAll('[data-plp-preset]').forEach(button => button.addEventListener('click', () => { stopPlay(); $('arrInput').value = JSON.stringify(plpExamples[v.id][Number(button.dataset.plpPreset)].input); runViz(); }));
  host.querySelectorAll('[data-plp-center]').forEach(scroll => {
    if (scroll.scrollWidth > scroll.clientWidth) scroll.scrollLeft = Math.max(0, Number(scroll.dataset.plpCenter) - scroll.clientWidth / 2);
  });
}
