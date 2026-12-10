'use strict';

function pictureReplaySeek(index) {
  if (index == null || index < 0) return;
  stopPlay();
  stepIndex = index;
  renderStep();
}

function pictureReplayButton(label, target, selected = false) {
  return '<button type="button" data-replay-step="' + (target ?? '') + '"' +
    (target == null || target < 0 ? ' disabled' : '') +
    (selected ? ' aria-current="step"' : '') + '>' + label + '</button>';
}

function pictureReplayBind(host, examples) {
  host.querySelectorAll('[data-replay-step]').forEach(button => {
    button.onclick = () => pictureReplaySeek(Number(button.dataset.replayStep));
  });
  host.querySelectorAll('[data-replay-example]').forEach(button => {
    button.onclick = () => {
      examples[Number(button.dataset.replayExample)]();
      runViz();
    };
  });
}

function pictureReplayExamples(labels) {
  return '<nav class="replay-controls replay-examples">' + labels.map((label, i) =>
    '<button type="button" data-replay-example="' + i + '">' + label + '</button>').join('') + '</nav>';
}

function renderArrayLookupPictures(step) {
  const view = step.arrayLookupView;
  const host = $('treeView');
  const vi = lang === 'vi';
  const t = (a, b) => vi ? a : b;
  const next = phase => steps.findIndex((s, i) => i > stepIndex && s.arrayLookupView?.phase === phase);
  const display = value => value ?? '·';
  const isPermutation = view.id === 1920;
  const n = view.nums.length;
  let body, controls, examples, inputs;
  const oldScroll = host.querySelector('.replay-scroll')?.scrollLeft;
  if (isPermutation) {
    const width = Math.max(380, n * 47 + 22);
    const x = index => 11 + (index + .5) * (width - 22) / n;
    const row = (label, y, values, active, style) =>
      '<text class="replay-label" x="12" y="' + (y - 10) + '">' + label + '</text>' +
      view.nums.map((_, j) => {
        const classes = [j === active ? style : '', values[j] == null ? 'pending' : ''].join(' ');
        return '<g class="replay-cell ' + classes + '" transform="translate(' + x(j) + ',' + y + ')">' +
          '<rect x="-17" width="34" height="31" rx="6"/><text y="21">' + display(values[j]) +
          '</text><text class="replay-index" y="45">' + j + '</text></g>';
      }).join('');
    const arrow = (from, to, y, color) => '<path class="replay-arrow ' + color + '" d="M' +
      x(from) + ',' + y + ' C' + x(from) + ',' + (y + 25) + ' ' + x(to) + ',' + (y + 25) + ' ' +
      x(to) + ',' + (y + 42) + '" marker-end="url(#lookup-' + color + ')"/>';
    const mapArrow = view.index == null ? '' : arrow(view.i, view.index, 78, 'blue');
    const outArrow = view.phase === 'write' ? arrow(view.index, view.i, 171, 'green') : '';
    const chain = [
      ['i', view.i, 'gold'], ['nums[i]', view.index, 'blue'], ['nums[index]', view.value, 'green'],
    ].map(([label, value, color]) => '<div class="' + color + '"><small>' + label + '</small><b>' +
      display(value) + '</b></div>').join('<span aria-hidden="true">→</span>');
    body = '<div class="replay-chain">' + chain + '</div><div class="replay-card replay-scroll">' +
      '<svg role="img" aria-label="' + t('Hai lần đọc cùng một mảng nums', 'Read the same nums array twice') +
      '" viewBox="0 0 ' + width + ' 277" style="min-width:' + width + 'px"><defs>' +
      ['blue', 'green'].map(color => '<marker id="lookup-' + color +
        '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">' +
        '<path class="replay-marker ' + color + '" d="M0 0L10 5L0 10Z"/></marker>').join('') + '</defs>' +
      row('nums[i]', 32, view.nums, view.i, 'gold') +
      row('nums[index]', 125, view.nums, view.index, 'blue') +
      row('answer', 218, view.answer, view.phase === 'write' ? view.i : null, 'green') +
      mapArrow + outArrow + '</svg></div>';
    controls = [
      [t('Ô kế tiếp', 'Next cell'), next('select')], [t('Đọc chỉ số', 'Read index'), next('index')],
      [t('Đọc giá trị', 'Read value'), next('value')], [t('Ghi ô', 'Write cell'), next('write')],
    ];
    body += '<nav class="replay-controls replay-timeline">' +
      view.writes.map((target, i) => pictureReplayButton('answer[' + i + '] = ' + view.answer[i], target,
        view.i === i)).join('') + '</nav>';
    examples = [t('Mẫu', 'Sample'), t('Vòng 3 ô', '3-cell cycle'), t('Đảo ngược', 'Reversed'), t('Một ô', 'Single cell')];
    inputs = [[[0, 2, 1, 5, 3, 4]], [[1, 2, 0]], [[3, 2, 1, 0]], [[0]]];
  } else {
    const operation = view.operations[view.active] ?? [];
    const [oldValue, newValue] = operation;
    const row = values => '<div class="replay-array">' + values.map((value, i) =>
      '<span class="' + (i === view.index ? 'replay-hot' : '') + '"><b>' + value + '</b><small>' + i +
      '</small></span>').join('') + '</div>';
    const map = view.map.map(([key, index]) => '<span class="' +
      (key === oldValue || key === newValue ? 'replay-hot' : '') + '"><b>' + key +
      '</b><small>→</small><b>' + index + '</b></span>').join('');
    const operations = view.operations.map(([from, to], i) =>
      pictureReplayButton(from + ' → ' + to, view.starts[i], view.active === i)).join('');
    body = '<nav class="replay-controls replay-timeline" aria-label="' + t('Phép đổi', 'Operations') + '">' +
      operations + '</nav><div class="replay-chain"><div class="gold"><small>' + t('Cũ', 'Old') +
      '</small><b>' + display(oldValue) + '</b></div><span>→</span><div class="blue"><small>index</small><b>' +
      display(view.index) + '</b></div><span>→</span><div class="green"><small>' + t('Mới', 'New') +
      '</small><b>' + display(newValue) + '</b></div></div>' +
      '<div class="replay-card"><header>nums</header>' + row(view.nums) + '</div>' +
      '<div class="replay-card"><header>numToIndex · ' + t('giá trị → chỉ số', 'value → index') +
      '</header><div class="replay-map">' + map + '</div></div>';
    controls = [
      [t('Phép kế tiếp', 'Next operation'), next('select')], [t('Tra khóa', 'Look up'), next('lookup')],
      [t('Đổi số', 'Replace'), next('write')], [t('Đổi khóa', 'Update key'), next('insert')],
    ];
    examples = [t('Mẫu', 'Sample'), t('Đổi cùng ô', 'Same cell'), t('Dùng lại khóa cũ', 'Reuse old key')];
    inputs = [[[1, 2, 4, 6], [[1, 3], [4, 7], [6, 1]]],
      [[1, 2], [[1, 8], [8, 6], [6, 4]]], [[1, 2], [[1, 3], [2, 1], [3, 2]]]];
  }
  controls.push([t('Kết quả', 'Result'), next('done')]);
  const result = isPermutation ? view.answer : view.nums;
  host.innerHTML = '<section class="lookup-replay"><h4>' +
    (isPermutation ? 'nums[nums[i]]' : t('Tra ô → đổi số → đổi khóa', 'Find cell → replace → move key')) +
    '</h4>' + body +
    (step.final ? '<div class="replay-result">[' + result.join(', ') + ']</div>' : '') +
    '<nav class="replay-controls">' + controls.map(([label, target]) =>
      pictureReplayButton(label + ' →', target)).join('') + '</nav>' + pictureReplayExamples(examples) + '</section>';
  pictureReplayBind(host, inputs.map(input => () => { $('arrInput').value = JSON.stringify(input); }));
  const board = host.querySelector('.replay-scroll');
  if (board) {
    if (view.i !== null) {
      const center = (view.i + .5) * board.scrollWidth / n;
      board.scrollLeft = Math.max(0, center - board.clientWidth / 2);
    } else {
      board.scrollLeft = oldScroll ?? 0;
    }
  }
}

function mstClassificationGraph(view, tree, baseline, final) {
  const { n, edges, candidate, inspected, mode, critical, pseudo } = view;
  const labels = !baseline && (final || candidate !== null);
  const chosen = new Set(tree?.chosen ?? []);
  const points = Array.from({ length: n }, (_, i) => {
    const angle = 2 * Math.PI * i / n - Math.PI / 2;
    return [155 + (n > 1 ? Math.cos(angle) * 107 : 0), 109 + (n > 1 ? Math.sin(angle) * 77 : 0)];
  });
  const byPair = new Map();
  for (const [u, v] of edges) {
    const key = [Math.min(u, v), Math.max(u, v)].join('-');
    byPair.set(key, (byPair.get(key) ?? 0) + 1);
  }
  const offsets = new Map();
  const drawn = edges.map(([a, b, cost], index) => {
    const u = Math.min(a, b), v = Math.max(a, b);
    const [x1, y1] = points[u], [x2, y2] = points[v];
    const dx = x2 - x1, dy = y2 - y1, length = Math.hypot(dx, dy);
    const key = u + '-' + v;
    const occurrence = offsets.get(key) ?? 0;
    offsets.set(key, occurrence + 1);
    const offset = (occurrence - (byPair.get(key) - 1) / 2) * 18;
    const cx = (x1 + x2) / 2 - dy / length * offset;
    const cy = (y1 + y2) / 2 + dx / length * offset;
    const state = final ? critical.includes(index) ? 'critical' : pseudo.includes(index) ? 'pseudo' : 'unused' :
      !baseline && index === candidate && mode === 'remove' ? 'removed' :
      !baseline && index === candidate && mode === 'force' ? 'forced' :
      chosen.has(index) ? 'chosen' : 'unused';
    return { index, cost, state, path: 'M' + x1 + ',' + y1 + ' Q' + cx + ',' + cy + ' ' + x2 + ',' + y2,
      lx: (x1 + 2 * cx + x2) / 4 - dy / length * 8,
      ly: (y1 + 2 * cy + y2) / 4 + dx / length * 8,
      active: !baseline && !final && inspected === index };
  });
  return '<svg viewBox="0 0 310 218" role="img" aria-label="' +
    (baseline ? 'Baseline MST' : 'MST edge test') + '">' +
    [...drawn].sort((a, b) => Number(a.state !== 'unused') - Number(b.state !== 'unused'))
      .map(e => '<path class="mst-edge ' + e.state + (e.active ? ' active' : '') + '" d="' + e.path + '"><title>#' +
        e.index + ' · ' + e.cost + '</title></path>').join('') +
    drawn.filter(e => final ? e.state !== 'unused' : chosen.has(e.index) || e.active || labels && candidate === e.index)
      .map(e => '<text class="mst-weight" x="' + e.lx + '" y="' + e.ly + '">#' + e.index + '·' +
        e.cost + '</text>').join('') +
    points.map(([x, y], i) => '<g class="mst-node" transform="translate(' + x + ',' + y +
      ')"><circle r="13"/><text y="4">' + i + '</text></g>').join('') + '</svg>';
}

const mstReplayTrials = new WeakMap();

function renderMstClassificationPictures(step) {
  const view = { ...step.mstClassificationView, edges: steps[0].mstClassificationView.edges };
  const host = $('treeView');
  if (!mstReplayTrials.has(steps)) {
    const trials = new Map();
    steps.forEach((frame, i) => {
      const { candidate, event } = frame.mstClassificationView;
      if (event === 'candidate') trials.set(candidate, { start: i });
      if (event === 'compareRemove' || event === 'compareForce') trials.get(candidate)[event] = i;
    });
    mstReplayTrials.set(steps, trials);
  }
  const trials = mstReplayTrials.get(steps);
  const t = (vi, en) => lang === 'vi' ? vi : en;
  const next = event => steps.findIndex((s, i) => i > stepIndex && s.mstClassificationView?.event === event);
  const weight = tree => tree ? (tree.weight ?? '∞') : '·';
  const final = step.final;
  const card = (title, tree, baseline, classified = false) =>
    '<figure class="replay-card mst-card"><figcaption>' + title + '<b>' +
    (classified ? '' : weight(tree)) + '</b></figcaption>' +
    mstClassificationGraph(view, tree, baseline, classified) + '</figure>';
  const edgeList = view.edges.map(([u, v, cost], i) => {
    const style = view.critical.includes(i) ? 'critical' : view.pseudo.includes(i) ? 'pseudo' : '';
    return pictureReplayButton('<span class="mst-chip ' + style + '"><b>#' + i + '</b> ' + u + '—' + v +
      ' <small>· ' + cost + '</small></span>', trials.get(i)?.start, !final && view.candidate === i);
  }).join('');
  const modeLabel = view.mode === 'force' ? t('Ép', 'Force') : t('Bỏ', 'Remove');
  const comparison = view.candidate === null || final ? '' :
    '<div class="replay-chain"><div><small>MST</small><b>' + weight(view.baseTree) +
    '</b></div><div class="gold"><small>' + t('Bỏ', 'Remove') + ' #' + view.candidate + '</small><b>' +
    weight(view.without) + '</b></div><div class="blue"><small>' + t('Ép', 'Force') + ' #' + view.candidate +
    '</small><b>' + weight(view.withEdge) + '</b></div></div>';
  const trial = trials.get(view.candidate);
  const actions = [
    [t('Cạnh kế tiếp', 'Next edge'), next('candidate')],
    [t('So sánh bỏ', 'Compare removal'), trial?.compareRemove > stepIndex ? trial.compareRemove : next('compareRemove')],
    [t('So sánh ép', 'Compare force'), trial?.compareForce > stepIndex ? trial.compareForce : next('compareForce')],
    [t('Phân loại', 'Classify'), next('classify')],
    [t('Kết quả', 'Result'), next('done')],
  ];
  host.innerHTML = '<section class="lookup-replay"><nav class="replay-controls replay-timeline mst-timeline">' + edgeList +
    '</nav>' + comparison + '<div class="mst-graphs">' +
    card('MST ' + t('gốc', 'baseline'), view.baseTree ?? (view.mode === 'base' ? view.current : null), true) +
    (final ? card(t('Phân loại', 'Classification'), null, false, true) :
      view.candidate !== null ? card(modeLabel + ' #' + view.candidate, view.current, false) : '') + '</div>' +
    '<div class="mst-legend"><span class="critical">● Critical [' + view.critical.join(', ') +
    ']</span><span class="pseudo">● Pseudo-critical [' + view.pseudo.join(', ') + ']</span></div>' +
    '<nav class="replay-controls">' + actions.map(([label, target]) => pictureReplayButton(label + ' →', target)).join('') +
    '</nav>' + pictureReplayExamples([t('Mẫu', 'Sample'), t('Có cầu', 'Bridge'), t('Đồng trọng số', 'Equal weights')]) + '</section>';
  pictureReplayBind(host, [
    [5, '0,1,1;1,2,1;2,3,2;0,3,2;0,4,3;3,4,3;1,4,6'],
    [4, '0,1,1;1,2,1;2,0,1;2,3,2'],
    [4, '0,1,1;1,2,1;2,3,1;3,0,1'],
  ].map(([n, edges]) => () => {
    $('arrInput').value = n;
    $('extraParams').querySelector('[data-param="edges"]').value = edges;
  }));
}
