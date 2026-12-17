'use strict';

function renderAlternatingSwaps3695(step) {
  const host = $('treeView');
  const t = (vi, en) => lang === 'vi' ? vi : en;
  const { line, branch, locals: x, args, oldValues } = step.catalogLessonView;
  const [nums, swaps] = args;
  const { phase, sources, target, activeEdge, processed } = step.alternatingSwaps3695View;
  const edge = swaps[activeEdge];
  const picking = phase === 'place' && target != null;
  const source = picking ? sources[target] : null;
  const sign = i => i % 2 ? '−' : '+';
  const tone = i => i % 2 ? 'minus' : 'plus';
  const wrap = v => v < 0 ? '(' + v + ')' : String(v);
  const phases = [
    ['union', t('Nối cặp', 'Connect')], ['group', t('Gom nhóm', 'Group')],
    ['place', t('Xếp số', 'Place')], ['done', t('Kết quả', 'Result')],
  ];
  const first = {}, edgeSteps = [], groupSteps = new Map();
  steps.forEach((s, k) => {
    const v = s.alternatingSwaps3695View;
    if ([3, 26, 34, 38, 42].includes(s.codeLines[0])) first[v.phase] ??= k;
    if (v.activeEdge >= 0 && edgeSteps[v.activeEdge] == null) edgeSteps[v.activeEdge] = k;
    if (s.codeLines[0] === 30) groupSteps.set(s.catalogLessonView.locals.indices[0], k);
  });
  const nav = phases.map(([key, label]) => pictureReplayButton(label, first[key], phase === key)).join('');
  const samples = [
    [t('Mẫu', 'Sample'), [[1,2,3], [[0,2],[1,2]]]],
    [t('Hai nhóm', 'Two groups'), [[2,9,4,7,5,1], [[0,1],[1,4],[2,3],[3,5]]]],
    [t('Cùng nhóm', 'Redundant edge'), [[1,8,3,6], [[0,1],[1,2],[0,2]]]],
    [t('Không đổi', 'No swaps'), [[1,8,2,7], []]],
  ];

  const roots = nums.map((_, i) => {
    while (x.parent && x.parent[i] !== i) i = x.parent[i];
    return i;
  });
  const groups = x.groups?.__pairs__ || [];
  const groupColor = i => 'g' + (roots[i] % 5);
  const focus = x.x ?? source ?? target ?? edge?.[0];
  const compact = (host.clientWidth || 600) < 440;
  const digits = Math.max(...nums.map(v => String(v).length));
  const tile = Math.max(compact ? 44 : 58, digits * 11 + 23);
  const stride = Math.max(tile + (compact ? 10 : 18), Math.min(128, ((host.clientWidth || 600) - 56) / nums.length));
  const width = stride * nums.length;
  const cx = i => (i + 0.5) * stride;
  const top = swaps.length ? 79 : 27;
  const bottom = top + 123;
  const height = bottom + 53;
  const edges = swaps.map(([a, b], k) => {
    const y = top - 22;
    const lift = 15 + 47 * Math.abs(a - b) / Math.max(1, nums.length - 1);
    const status = k === activeEdge ? 'active' : k < processed ? groupColor(a) : 'pending';
    return `<path class="as-edge ${status}" d="M${cx(a)} ${y} C${cx(a)} ${y-lift} ${cx(b)} ${y-lift} ${cx(b)} ${y}">
      <title>${a} ↔ ${b}</title></path>`;
  });
  // Keep the currently inspected edge on top of all crossing edges.
  if (edge) edges.push(...edges.splice(activeEdge, 1));
  const arrows = sources.map((j, i) => {
    if (j === null) return '';
    const mid = (top + bottom + 4) / 2;
    const path = `M${cx(j)} ${top+46} C${cx(j)} ${mid+16} ${cx(i)} ${mid+2} ${cx(i)} ${bottom-23}`;
    return `<g class="as-arrow ${tone(i)} ${picking && i !== target ? 'faded' : ''}">
      <path class="as-halo" d="${path}"/><path d="${path}"/>
      <path d="M${cx(i)-4} ${bottom-28}l4 5 4 -5"/></g>`;
  });
  if (source != null) arrows.push(...arrows.splice(target, 1));
  const cells = nums.map((v, i) => {
    const j = sources[i];
    const highlight = i === x.x || i === source || edge?.includes(i) || (phase === 'group' && i === target);
    const marked = highlight ? 'marked' : '';
    const assigned = j != null;
    const value = assigned ? wrap(nums[j]) : '';
    const hint = phase === 'place' || phase === 'done' ? '' :
      `<text class="as-parent" y="66">${x.parent ? 'p=' + x.parent[i] : ''}</text>`;
    return `<g transform="translate(${cx(i)} ${top})">
      <g class="as-num ${groupColor(i)} ${marked}">
        <text class="as-index" y="-7">${i}</text>
        <rect x="${-tile/2}" y="0" width="${tile}" height="43" rx="11"/>
        <text y="28">${v}</text>${hint}
      </g>
      <g class="as-slot ${tone(i)} ${assigned ? 'filled' : ''} ${picking && i===target ? 'marked' : ''}" transform="translate(0 123)">
        <rect x="${-tile/2}" y="-18" width="${tile}" height="43" rx="11"/>
        <text y="10">${sign(i)}${value}</text>
      </g>
    </g>`;
  }).join('');
  const svg = `<svg role="img" aria-label="${t('Vị trí gốc và các ô xen kẽ','Original indices and alternating slots')}"
    width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    ${edges.join('')}${arrows.join('')}${cells}</svg>`;

  function detail() {
    if (phase === 'union') {
      return swaps.length ? swaps.map(([u,v], k) =>
        pictureReplayButton(`${u} ↔ ${v}${k < processed ? ' ✓' : ''}`, edgeSteps[k], k === activeEdge)
      ).join('') : t('Không có cặp đổi', 'No swap edges');
    }
    if (line >= 30 && line <= 40) {
      return x.order.map((j, k) => {
        const used = sources.includes(j);
        const flags = [];
        if (line >= 31 && k === x.lo) flags.push('lo');
        if (line >= 31 && k === x.hi) flags.push('hi');
        return `<span class="as-tile ${j===source ? tone(target) : used ? 'used' : ''}">
          <small>${flags.join('·') || '#' + j}</small><b>${nums[j]}</b></span>`;
      }).join('');
    }
    return groups.map(([root, members]) =>
      pictureReplayButton(`<span class="${groupColor(root)}">●</span> [${members.join(', ')}]`,
        groupSteps.get(members[0]), members.includes(target) || (line===29 && branch && members[0]===x.indices[0]))
    ).join('') || '∅';
  }

  function formula() {
    if (step.final) {
      return sources.map((j, i) => `<span class="${tone(i)}">${i ? sign(i) : ''}${wrap(nums[j])}</span>`).join(' ') +
        ' = <b>' + x.answer + '</b>';
    }
    const check = branch ? '✓' : '✕';
    if (line === 3) return 'n = ' + nums.length;
    if (line === 4) return 'parent[i] = i';
    if (line === 5) return 'size[i] = 1';
    if (line === 7) return 'find(i) → root';
    if (line === 8) return `parent[${x.x}] ≠ ${x.x}  ${check}`;
    if (line === 9) return `parent[${x.x}] ← ${x.parent[x.x]}`;
    if (line === 10) return `x ← ${x.x}`;
    if (line === 11) return 'root = ' + x.x;
    if (line === 13 && branch) return `u = ${x.u}  ↔  v = ${x.v}`;
    if (line === 14) return `find(${x.u}) = ${x.a}`;
    if (line === 15) return `find(${x.v}) = ${x.b}`;
    if (line === 16) return `${x.a} = ${x.b}  ${check}`;
    if (line === 17) return 'a = b = ' + x.a;
    if (line === 18) return `${x.size[x.a]} &lt; ${x.size[x.b]}  ${check}`;
    if (line === 19) return `a = ${x.a}  ·  b = ${x.b}`;
    if (line === 20) return `parent[${x.b}] ← ${x.a}`;
    if (line === 21) return `size[${x.a}] = ${x.size[x.a]}`;
    if (line === 23) return 'groups = {}';
    if (line === 24 && branch) return 'i = ' + x.i;
    if (line === 25) return `find(${x.i}) = ${x.root}`;
    if (line === 26) return `groups[${x.root}] ← ${x.i}`;
    if (line === 28) return 'answer = 0';
    if (line === 29 && branch) return 'i ∈ [' + x.indices.join(', ') + ']';
    if (line === 30) return t('Nhỏ → lớn', 'Small → large');
    if (line === 31 || line === 35 || line === 39) return `lo = ${x.lo}  ·  hi = ${x.hi}`;
    if (line === 32 && branch) return `i = ${target}  →  ${sign(target)}`;
    if (line === 33) return `${target} % 2 = 0  ${check}`;
    if (line === 34 || line === 38) return `nums[${source}] = ${nums[source]}  →  ${sign(target)}`;
    if (line === 36 || line === 40) return `${oldValues.answer ?? x.answer} ${sign(target)} ${wrap(nums[source])} = ${x.answer}`;
    return '✓ ' + t('Hết vòng lặp', 'Loop complete');
  }

  const label = phase === 'union' ? 'swaps' : line >= 30 && line <= 40 ? 'nums[order[k]]' : 'groups';
  const next = steps.findIndex((s, k) => k > stepIndex && [17, 20, 26, 36, 40, 42].includes(s.codeLines[0]));
  host.innerHTML = `<div class="tp-viz as3695" data-line="${line}">
    <nav class="as-phases">${nav}</nav>
    <section>
      <header><strong>nums</strong><span class="plus">+ ${t('chẵn','even')}</span>
        <span class="minus">− ${t('lẻ','odd')}</span><b>answer = ${x.answer ?? '·'}</b></header>
      <div class="as-board">${svg}</div>
      <div class="as-detail"><small>${label}</small><div class="as-strip">${detail()}</div></div>
      <div class="as-math">${formula()}</div>
    </section>
    <nav class="as-controls">
      ${pictureReplayButton(t('Làm lại','Restart'),0)}
      ${pictureReplayButton(t('Dòng tiếp','Next line') + ' <kbd>F10</kbd>', step.final ? null : stepIndex + 1)}
      ${pictureReplayButton(t('Thao tác tiếp','Next action') + ' →', next)}
    </nav>
    ${pictureReplayExamples(samples.map(([name]) => name))}
  </div>`;
  pictureReplayBind(host, samples.map(([, args]) => () => {
    stopPlay();
    $('arrInput').value = JSON.stringify(args);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((button, k) => {
    button.setAttribute('aria-pressed', String(JSON.stringify(samples[k][1]) === JSON.stringify(args)));
  });
  const board = host.querySelector('.as-board');
  if (board && focus != null) board.scrollLeft = cx(focus) - board.clientWidth / 2;
  const selected = host.querySelector('.as-strip [aria-current], .as-tile:is(.plus,.minus)');
  if (selected) selected.parentElement.scrollLeft = selected.offsetLeft - (selected.parentElement.clientWidth - selected.offsetWidth) / 2;
}
