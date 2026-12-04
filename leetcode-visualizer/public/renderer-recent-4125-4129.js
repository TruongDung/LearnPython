'use strict';

const r412T = (vi, en) => lang === 'vi' ? vi : en;
const r412Text = (x, y, text, cls = '') => `<text x="${x}" y="${y}" class="${cls}">${escapeHtml(String(text))}</text>`;
const r412Card = (label, body, cls = '') => `<article class="dpx-card ${cls}"><header>${label}</header>${body}</article>`;
const r412Svg = (width, height, label, body) => `<div class="dpx-scroll"><svg role="img" aria-label="${escapeHtml(label)}" viewBox="0 0 ${width} ${height}" style="width:${width}px;height:${height}px">${body}</svg></div>`;
function r412Tiles(values, active = [], label = 'i') {
  return `<div class="r412-tiles">${values.map((v, i) => `<div class="${active.includes(i) ? 'current' : ''}"><small>${label} ${i}</small><b>${escapeHtml(String(v))}</b></div>`).join('')}</div>`;
}
function r412Mirror(v) {
  const nums = v.args[0],
    s = v.state,
    p = s.current,
    seen = v.x.seen,
    unique = Array.isArray(seen) ? seen : [],
    w = Math.max(300, nums.length * 48 + 24);
  const diagram = r412Svg(w, 105, r412T('Các phần tử trong nums', 'Elements in nums'), nums.map((n, i) => `<g class="r412-node ${p?.value === n ? 'current' : ''}"><rect x="${12 + i * 48}" y="15" width="40" height="44" rx="8"/>${r412Text(32 + i * 48, 44, n)}${r412Text(32 + i * 48, 83, i, 'sub')}</g>`).join(''));
  const pair = p ? `<div class="r412-mirror"><div><small>${r412T('Số gốc', 'Original')}</small><b>${p.value}</b></div><strong>⇄</strong><div class="${p.found === false ? 'bad' : p.found === true ? 'good' : ''}"><small>${r412T('Đảo chữ số', 'Reverse digits')}</small><b>${p.reverse}</b></div><strong>${p.found === null ? '?' : p.found ? '✓' : '✕'}</strong></div>${p.value % 10 === 0 ? `<div class="r412-hint">${String(p.value).split('').reverse().join('')} → ${p.reverse}</div>` : ''}` : `<div class="r412-placeholder">${nums[0]} ⇄ ?</div>`;
  const set = `<div class="r412-set">${unique.length ? unique.map(n => `<span class="${p?.reverse === n ? 'good current' : ''}">${n}</span>`).join('') : '∅'}${p?.found === false ? `<span class="bad missing">${p.reverse} ✕</span>` : ''}</div>`;
  return diagram + pair + r412Card('seen = set(nums)', set) + `<div class="r412-history">${s.history.map(h => `<button type="button" data-r412-go="${h.step}" class="${h.found ? 'good' : 'bad'}">${h.value} → ${h.reverse} ${h.found ? '✓' : '✕'}</button>`).join('')}</div>` + (v.final ? `<div class="dpx-equation ${v.answer === -1 ? '' : 'bad'}">${v.answer === -1 ? r412T('✓ Không có ngoại lệ → −1', '✓ No exception → −1') : `${v.answer} → ${p.reverse} ∉ seen`}</div>` : '');
}
function r412Chains(v) {
  const [n, k] = v.args,
    x = v.x;
  const chains = Array.from({
    length: k
  }, (_, r) => Array.from({
    length: Math.ceil((n - r) / k)
  }, (_, j) => r + j * k));
  const w = Math.max(300, Math.ceil(n / k) * 105 + 70),
    h = chains.length * 100 + 35;
  const picture = r412Svg(w, h, r412T('Các chuỗi chỉ số cách nhau k', 'Index chains spaced by k'), chains.map((chain, row) => chain.map((i, j) => {
    const a = 54 + j * 105,
      b = 32 + row * 100;
    return (j ? `<path class="r412-edge" d="M${a - 69} ${b + 15} H${a - 26}"/>${r412Text(a - 51, b + 5, '≠', 'sub')}` : '') + `<g class="r412-node ${j ? '' : 'root'}"><rect x="${a - 24}" y="${b - 7}" width="48" height="43" rx="9"/>${r412Text(a, b + 21, j % 2 ? 'b' : 'a')}${r412Text(a, b - 15, 'i=' + i, 'sub')}${r412Text(a, b + 57, (j ? '25' : '26') + ' ' + r412T('cách', 'choices'), 'sub')}</g>`;
  }).join('')).join(''));
  const pow = x.result === undefined ? '' : r412Card(`${v.state.phase === 'roots' ? '26^k' : '25^(n−k)'} · ${r412T('Luỹ thừa nhị phân', 'Binary exponentiation')}`, `<div class="r412-power"><div><small>base</small><b>${x.base ?? '—'}</b></div><div class="${Number(x.exponent) & 1 ? 'current' : ''}"><small>exponent</small><b>${x.exponent ?? '—'}</b><code>${x.exponent === undefined ? '' : Number(x.exponent).toString(2)}₂</code></div><div><small>result</small><b>${x.result}</b></div></div><div class="r412-hint">${r412T('Bit 1 → nhân · Bình phương base · Chia đôi exponent', 'Bit 1 → multiply · Square base · Halve exponent')}</div>`);
  return `<div class="r412-hint">${r412T('Một chuỗi mẫu · Mỗi mũi tên nối hai chữ khác nhau', 'One sample string · Each arrow joins different letters')}</div>` + picture + `<div class="r412-factor"><span><b>${k}</b> × 26</span><span><b>${n - k}</b> × 25</span></div><div class="dpx-equation">26<sup>${k}</sup> × 25<sup>${n - k}</sup> mod 1 000 000 007</div>` + pow + (x.roots !== undefined ? `<div class="dpx-equation">${x.roots} × ${x.rest ?? '?'} ${v.final ? '≡ ' + v.answer : ''}</div>` : '');
}
function r412Street(v) {
  const [pos, rev, gap, boost] = v.args,
    s = v.state,
    x = v.x,
    n = pos.length;
  let plan = v.final ? s.bestPlan : s.phase === 'digital' ? s.current : s.phase === 'left' ? {
    cities: s.leftPlans[x.i + 1] ?? [],
    digital: null
  } : s.phase === 'right' ? {
    cities: s.rightPlans[x.i] ?? [],
    digital: null
  } : null;
  const selected = new Set(plan?.cities ?? []),
    digital = plan?.digital,
    hasDigital = Number.isInteger(digital),
    w = Math.max(340, n * 96 + 48),
    point = i => 50 + i * 96;
  const street = r412Svg(w, 226, r412T('Các thành phố và biển quảng cáo được chọn', 'Cities and selected billboards'), `<path class="r412-road" d="M15 146 H${w - 15}"/>${pos.map((p, i) => {
    const chosen = selected.has(i),
      d = i === digital,
      blocked = hasDigital && !d && Math.abs(p - pos[digital]) < 2 * gap,
      a = point(i);
    return `<g class="r412-bill ${d ? 'digital' : chosen ? 'chosen' : blocked ? 'blocked' : ''}">${blocked ? `<rect class="r412-blocked" x="${a - 40}" y="24" width="80" height="117" rx="10"/>` : ''}<path d="M${a} 88 V144"/><rect x="${a - 32}" y="44" width="64" height="44" rx="6"/>${r412Text(a, 73, d ? boost * rev[i] : rev[i])}${r412Text(a, 31, d ? '★ DIGITAL' : chosen ? '✓' : blocked ? '✕' : '', 'sub')}${r412Text(a, 173, 'x=' + p, 'sub')}${r412Text(a, 201, hasDigital && !d ? 'Δ=' + Math.abs(p - pos[digital]) : 'r=' + rev[i], 'sub')}</g>`;
  }).join('')}`);
  const tables = [['left', x.left], ['right', x.right]].filter(([, a]) => Array.isArray(a)).map(([name, a]) => r412Card(`${name} · ${r412T('chỉ biển thường', 'normal billboards only')}`, r412Tiles(a, [name === s.phase ? name === 'left' ? x.i + 1 : x.i : -1], name === 'left' ? '[0,i)' : '[i,n)'))).join('');
  const candidate = hasDigital ? `<div class="dpx-equation">${x.left?.[plan.l] ?? 'L'} + ${boost}×${rev[digital]} + ${x.right?.[plan.r] ?? 'R'} = ${plan.total}</div><div class="r412-hint">★ ↔ ${r412T('mọi biển khác', 'every other billboard')} ≥ ${2 * gap}</div>` : '';
  return street + `<div class="r412-hint">${r412T('Sơ đồ không theo tỉ lệ · Khoảng cách theo positions', 'Not to scale · Distances use positions')} · gap=${gap}</div>` + candidate + (v.final && plan ? `<div class="r412-witness">${plan.cities.map(i => `<span class="${i === digital ? 'digital' : ''}">${i === digital ? '★' : '▣'} ${i === digital ? boost * rev[i] : rev[i]}<small>x=${pos[i]}</small></span>`).join('<b>+</b>')}<b>= ${v.answer}</b></div>` : '') + tables + `<div class="r412-history">${s.history.map(h => `<button type="button" data-r412-go="${h.step}" class="${h.total === s.bestPlan?.total ? 'good' : ''}">★ ${pos[h.i]} <b>${h.total}</b></button>`).join('')}</div>` + (s.bestPlan ? `<div class="dpx-equation">best = ${s.bestPlan.total}${s.bestPlan.digital === null ? ' · ' + r412T('chỉ biển thường', 'all normal') : ''}</div>` : '');
}
function r412Fenwick(v) {
  const x = v.x,
    s = v.state,
    nums = x.nums ?? v.args[0],
    q = s.current?.query,
    n = nums.length,
    l = q?.[1],
    r = q?.[2],
    query = q?.[0] === 2,
    update = q?.[0] === 1,
    w = Math.max(330, n * 68 + 40),
    max = Math.max(...nums.map((a, i) => a * (query && i >= l && i <= r ? i - l + 1 : 1))),
    unit = 68;
  const bars = r412Svg(w, 225, r412T('Trọng số bắt đầu từ 1 tại l', 'Weights restart at 1 at l'), nums.map((a, i) => {
    const active = query && i >= l && i <= r,
      weight = active ? i - l + 1 : 1,
      height = Math.max(8, 100 * a * weight / max),
      cx = 44 + i * unit;
    return `<g class="r412-bar ${active ? 'chosen' : update && i === l ? 'current' : 'dim'}"><rect x="${cx - 23}" y="${153 - height}" width="46" height="${height}" rx="5"/>${r412Text(cx, 146 - height, active ? `${weight}×${a}` : a, 'sub')}${r412Text(cx, 178, i, 'sub')}${r412Text(cx, 207, active ? `=${weight * a}` : update && i === l ? `→ ${r}` : '', 'sub')}</g>`;
  }).join(''));
  const bits = [['a', x.a], ['b', x.b]].filter(([, a]) => Array.isArray(a)).map(([name, a]) => r412Card(`${name} · ${name === 'a' ? 'Σ nums[i]' : 'Σ (i+1)·nums[i]'}`, `<div class="r412-bits">${a.slice(1).map((value, i) => {
    const idx = i + 1,
      from = idx - (idx & -idx);
    return `<div class="${s.bitName === name && s.path.some(p => p.index === idx) && ['add', 'prefix'].includes(v.scope) ? 'current' : ''}"><small>${idx}</small><b>${value}</b><span>[${from},${idx - 1}]</span></div>`;
  }).join('')}</div>`)).join('');
  const helper = ['add', 'prefix'].includes(v.scope) ? r412Card(`${v.scope}(${s.bitName ?? 'bit'}, ${x.index ?? '?'})`, `<div class="r412-path">${s.path.map(p => `<span><b>${p.index}</b><small>[${p.from},${p.to}]</small><strong>${p.value}</strong></span>`).join('<b>→</b>')}</div><div class="dpx-equation">${v.scope === 'prefix' ? `total = ${x.total ?? 0}` : `delta = ${x.delta ?? '?'}`}</div>`) : '';
  const equation = query ? `<div class="dpx-equation">W[${l},${r}] − ${l} × S[${l},${r}]</div>${v.source === 'result = weighted - l * plain' || v.source === 'answer.append(result)' ? `<div class="dpx-equation">${x.weighted} − ${l}×${x.plain} = ${x.result}</div>` : ''}` : update ? `<div class="dpx-equation">nums[${l}] → ${r}${x.delta !== undefined ? ' · Δ=' + x.delta : ''}</div>` : '';
  return `<div class="r412-query-list">${v.args[1].map((q, i) => `<span class="${i === s.queryIndex ? 'current' : i > s.queryIndex ? 'pending' : ''}"><small>#${i}</small>${q[0] === 1 ? '✎' : 'Σ'} [${q.slice(1)}]</span>`).join('')}</div>` + bars + equation + bits + helper + `<div class="r412-history">${s.history.map(h => `<button type="button" data-r412-go="${h.step}">Σ [${h.query[1]},${h.query[2]}] <b>${h.result}</b></button>`).join('')}</div>`;
}
function r412Products(v) {
  const [k, l, r] = v.args,
    x = v.x,
    s = v.state,
    p = s.current,
    found = Array.isArray(x.found) ? x.found : [],
    set = new Set(found),
    path = Array.isArray(x.path) ? x.path : [],
    factors = (v.final || v.source === 'found.add(value)') && p ? p.factors : path;
  const low = x.low,
    high = x.high;
  const chain = `${v.final && p ? `<div class="r412-hint">${r412T('Một phân tích đã tìm', 'One recorded factorization')}</div>` : ''}<div class="r412-product-path">${factors.length ? factors.map((f, i) => `<span class="${i === factors.length - 1 && factors.length === k ? 'good' : ''}"><small>${i + 1}/${k}</small><b>${f}</b></span>`).join('<strong>×</strong>') : '<b>1 × 2 × … × k</b>'}${factors.length === k && p ? `<strong>= ${p.value}</strong>` : ''}</div>`;
  const grid = `<div class="r412-number-grid">${Array.from({
    length: r - l + 1
  }, (_, i) => {
    const value = l + i,
      proof = s.history.find(h => h.value === value);
    return `<button type="button" ${proof ? `data-r412-go="${proof.step}"` : 'disabled'} class="${set.has(value) ? 'good' : ''} ${p?.value === value ? 'current' : ''}" title="${proof ? proof.factors.join(' × ') + ' = ' + value : String(value)}">${value}</button>`;
  }).join('')}</div>`;
  const state = x.minimum !== undefined ? `<div class="dpx-equation">min = ${x.minimum} ${x.minimum > r ? ' > ' + r + ' ✂' : ' ≤ ' + r}</div>` : '';
  return chain + (low !== undefined ? `<div class="dpx-equation">${r412T('Thừa số cuối', 'Last factor')} ∈ [${low},${high ?? '?'}]</div>` : '') + state + r412Card(`[${l}, ${r}] · ${r412T('mỗi số đếm một lần', 'each number counts once')}`, grid) + `<div class="dpx-equation">${set.size} ${r412T('giá trị khác nhau', 'distinct values')}${p ? ` · ${p.first ? '✓ +1' : '↺ ' + r412T('đã có', 'already counted')}` : ''}</div><div class="r412-history">${s.history.map(h => `<button type="button" data-r412-go="${h.step}" class="${h.first ? 'good' : ''}"><small>${h.factors.join('×')}</small><b>${h.value} ${h.first ? '✓' : '↺'}</b></button>`).join('')}</div>` + (v.final && !v.answer ? `<div class="r412-hint">${r412T('Ngay cả tích nhỏ nhất 1×2×…×k cũng vượt r', 'Even the minimum product 1×2×…×k exceeds r')}</div>` : '');
}
const r412Presets = {
  4125: [[19, 18, 18, 18, 91], [7], [10, 1], [12, 21, 22], [100, 1]],
  4126: [[3, 1], [3, 2], [7, 3], [8, 1], [8, 7]],
  4127: [[[1, 5, 9], [2, 3, 4], 4, 2], [[1, 3, 5], [2, 6, 3], 2, 2], [[1, 3, 5], [2, 3, 2], 2, 2], [[2, 6, 10, 14], [3, 8, 4, 6], 4, 3]],
  4128: [[[1, 2, 3, 4, 5], [[2, 0, 2], [1, 2, 6], [2, 1, 3], [2, 3, 4]]], [[10, 20], [[1, 0, 5], [1, 1, 15]]], [[2, 3, 3, 6], [[2, 0, 3], [2, 3, 3], [1, 3, 4], [2, 0, 3], [2, 1, 3]]], [[5], [[2, 0, 0], [1, 0, 2], [2, 0, 0]]]],
  4129: [[3, 1, 12], [4, 120, 128], [3, 30, 40], [5, 1, 100], [3, 1, 24]]
};
function renderRecent412x(step) {
  const v = step.recent412xView,
    host = $('treeView'),
    titles = {
      4125: r412T('Số nào thiếu “ảnh gương”?', 'Which number has no mirror?'),
      4126: r412T('Cách k bước → khác chữ', 'k steps apart → different letters'),
      4127: r412T('Đặt biển ở đâu?', 'Where should billboards go?'),
      4128: r412T('Trọng số chạy từ 1', 'Weights start at 1'),
      4129: r412T('Ghép các thừa số khác nhau', 'Build with distinct factors')
    },
    renderers = {
      4125: r412Mirror,
      4126: r412Chains,
      4127: r412Street,
      4128: r412Fenwick,
      4129: r412Products
    };
  const output = v.final ? Array.isArray(v.answer) ? '[' + v.answer.join(', ') + ']' : v.answer : v.id === 4127 ? v.state.bestPlan?.total ?? '?' : v.id === 4129 ? Array.isArray(v.x.found) ? v.x.found.length : '?' : '?';
  host.innerHTML = `<section class="tp-viz lp-viz dpx-viz r412-viz" data-lesson="${v.id}" data-source-line="${v.line}"><header class="tp-head"><div><small>LEETCODE ${v.id}</small><h2>${titles[v.id]}</h2></div><div class="tp-total"><strong>${output}</strong><span>${v.final ? r412T('Kết quả', 'Result') : r412T('Đang chạy', 'Running')}</span></div></header>${renderers[v.id](v)}<div class="tp-debug"><header><b>${r412T('Dòng', 'Line')} ${v.line}</b><small>${escapeHtml(v.scope)}</small></header><div><code>${escapeHtml(v.source)}</code>${v.condition === null ? '' : `<b class="${v.condition ? 'tp-good' : 'tp-bad'}">${v.condition ? 'True' : 'False'}</b>`}</div></div><nav class="tp-actions">${[['reset', r412T('Làm lại', 'Restart')], ['line', r412T('Dòng tiếp', 'Next line') + ' <kbd>F10</kbd>'], ['change', r412T('Thay đổi tiếp', 'Next change')], ['last', r412T('Kết quả', 'Result')]].map(([action, label]) => `<button type="button" data-r412-nav="${action}">${label}</button>`).join('')}</nav><nav class="tp-presets">${r412Presets[v.id].map((args, i) => `<button type="button" data-r412-preset="${i}">${r412T('Ví dụ', 'Example')} ${i + 1}</button>`).join('')}</nav></section>`;
  const go = index => {
    stopPlay();
    stepIndex = Math.min(index, steps.length - 1);
    renderStep();
  };
  host.querySelectorAll('[data-r412-go]').forEach(b => b.addEventListener('click', () => go(Number(b.dataset.r412Go))));
  host.querySelectorAll('[data-r412-nav]').forEach(b => b.addEventListener('click', () => {
    const action = b.dataset.r412Nav,
      next = steps.findIndex((s, j) => j > stepIndex && s.recent412xView?.update);
    go(action === 'reset' ? 0 : action === 'line' ? stepIndex + 1 : action === 'last' || next < 0 ? steps.length - 1 : next);
  }));
  host.querySelectorAll('[data-r412-preset]').forEach(b => b.addEventListener('click', () => {
    stopPlay();
    $('arrInput').value = JSON.stringify(r412Presets[v.id][Number(b.dataset.r412Preset)]);
    runViz();
  }));
}
