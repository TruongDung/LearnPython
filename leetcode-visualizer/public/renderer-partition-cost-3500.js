'use strict';

function renderPartitionCost3500(step) {
  const host = $('treeView');
  const t = (vi, en) => lang === 'vi' ? vi : en;
  const { line, args, locals: x, branch } = step.catalogLessonView;
  const [nums, cost, k] = args;
  const { n, prefix, weight, dp } = x;
  const { phase, i, j, previous, bestEnd, segments } = step.partition3500View;
  const prefixing = phase === 'prefix';
  const trial = j != null;
  const samples = [
    [t('Mẫu 1','Sample 1'), [[3,1,4],[4,6,6],1]],
    [t('Mẫu 2','Sample 2'), [[4,8,5,1,14,2,2,12,1],[7,2,8,4,2,2,1,1,2],7]],
    [t('Một đoạn','One segment'), [[2,1,2,1],[1,3,2,4],20]],
    [t('Cắt từng ô','Split each'), [[7,9,8,6],[5,5,5,5],1]],
  ];
  const dpStart = steps.findIndex(s => s.codeLines[0] === 10);
  const nextCut = steps.findIndex((s, at) => at > stepIndex && s.codeLines[0] === 17);
  const tabs = [
    [t('Tổng tiền tố','Prefix sums'), 0, 'prefix'],
    [t('Thử cắt','Try cuts'), dpStart, 'dp'],
    [t('Kết quả','Result'), steps.length - 1, 'done'],
  ].map(([label, at, key]) => pictureReplayButton(label, at, key === phase)).join('');

  const columns = Array.from({ length: n + 1 }, (_, col) => col);
  const tone = index => 'pc-color' + (index % 4);
  const number = (value, style) => `<b class="${style}">${value}</b>`;
  const label = name => `<small class="pc-label">${name}</small>`;
  const cell = (value, style = '') => `<span class="pc-cell ${style}">${value ?? '·'}</span>`;
  function board() {
    const header = columns.map(col => {
      const current = col === i, cut = col === j;
      const name = current ? 'i=' + col : cut ? 'j=' + col : col;
      return `<small class="${current ? 'green' : cut ? 'violet' : ''}">${name}</small>`;
    }).join('');
    const values = (arr, kind) => columns.map(col => {
      const input = kind === 'nums' || kind === 'cost';
      if (input && col === n) return col === j ? cell('', 'cut pc-end') : '<span></span>';
      const styles = [];
      if (prefixing && i !== null) {
        if (input && col === i) styles.push(kind === 'nums' ? 'blue' : 'gold');
        if (!input && col === i + 1 && (kind === 'prefix' && line === 7 || kind === 'weight' && line === 8)) {
          styles.push('green');
        }
        if (col === i && !input) styles.push(kind === 'prefix' ? 'blue' : 'gold');
      }
      if (phase === 'dp') {
        if (input && col === j) styles.push('cut');
        if (trial && kind === 'nums' && col < j) styles.push('blue');
        if (trial && kind === 'cost' && col >= i && col < j) styles.push('gold');
        if (trial && kind === 'prefix' && col === j) styles.push('blue');
        if (i != null && kind === 'weight' && (col === i || col === (j ?? n))) styles.push('gold');
        if (kind === 'dp' && (col === i || line === 11 && col === n)) styles.push('green');
        if (kind === 'dp' && col === j) styles.push('violet');
      }
      return cell(arr?.[col], styles.join(' '));
    }).join('');
    const fees = !prefixing ? label('fee') + columns.map(col =>
      col < n && i != null && line >= 13 && col >= i ? cell('+' + k, 'fee') : '<span></span>'
    ).join('') : '';
    return `<div class="pc-grid" style="--slots:${n+1}">
      ${label('index')}${header}
      ${label('nums')}${values(nums, 'nums')}
      ${label('cost')}${values(cost, 'cost')}
      ${fees}
      ${label('prefix')}${values(prefix, 'prefix')}
      ${label('weight')}${values(weight, 'weight')}
      ${prefixing ? '' : label('dp') + values(dp, 'dp')}
    </div>`;
  }

  function maths() {
    if (prefixing) {
      if (line === 7) return `prefix[${i+1}] = ${prefix[i]} + ${number(nums[i],'blue')} = ${number(prefix[i+1],'green')}`;
      if (line === 8) return `weight[${i+1}] = ${weight[i]} + ${number(cost[i],'gold')} = ${number(weight[i+1],'green')}`;
      if (line === 6) return branch ? `i = ${i}` : 'prefix ✓ &nbsp; weight ✓';
      if (line === 3) return 'n = ' + n;
      return `${line === 4 ? 'prefix' : 'weight'} = [0] × ${n + 1}`;
    }
    if (line === 10) return 'dp = [∞] × ' + (n + 1);
    if (line === 11) return `dp[${n}] = 0`;
    if (i === null) return 'dp ✓';
    if (line === 12) return `i = ${i} &nbsp; ←`;
    if (line === 13) return `fee = ${k} × (${weight[n]} − ${weight[i]}) = ${number(x.fee,'mint')}`;
    if (!trial) return `dp[${i}] = ${number(dp[i],'green')} &nbsp; · &nbsp; j = ${bestEnd}`;
    if (line === 14) return `[${i} … ${j-1}] &nbsp; + &nbsp; dp[${j}]`;
    if (line === 15) return `part = ${weight[j]} − ${weight[i]} = ${number(x.part,'gold')}`;
    if (line === 16) return `base = ${number(prefix[j],'blue')} × ${number(x.part,'gold')} = ${x.base}`;
    let compare = '';
    if (line === 18) compare = `<div class="${branch ? 'green' : 'muted'}">${x.total} ${branch ? '&lt;' : '≥'} ${previous} ${branch ? '✓' : '✕'}</div>`;
    if (line === 19) compare = `<div class="green">dp[${i}] &nbsp; ${previous} → ${dp[i]}</div>`;
    return `<div>${number(prefix[j],'blue')} × ${number(x.part,'gold')} + ${number(x.fee,'mint')} + ${number(dp[j],'violet')} = ${x.total}</div>${compare}`;
  }

  function cutHistory() {
    if (phase !== 'dp' || i === null) return '';
    const trials = [];
    for (let at = stepIndex; at >= 0; at--) {
      const s = steps[at];
      if (s.partition3500View.i !== i) break;
      if (s.codeLines[0] !== 17) continue;
      const { j: end, total } = s.catalogLessonView.locals;
      trials.push(pictureReplayButton(`j=${end} <b>${total}</b>${end === bestEnd ? ' ✓' : ''}`, at, end === j));
    }
    return trials.length ? `<div class="pc-history">${trials.reverse().join('')}</div>` : '';
  }

  function resultBoard() {
    const groups = segments.map(({ start, end, at }, order) => {
      const row = arr => arr.slice(start, end).map(v => `<b>${v}</b>`).join('');
      return `<button type="button" data-replay-step="${at}" class="pc-group ${tone(order)}" style="flex-grow:${end-start}">
        <small>t = ${order + 1}</small><span>${row(nums)}</span><span>${row(cost)}</span></button>`;
    }).join('');
    const terms = segments.map(({ prefix, weight, price, at }, order) =>
      `<button type="button" class="pc-term ${tone(order)}" data-replay-step="${at}">
        <b>t${order+1}</b><span>(${prefix} + ${k} × ${order+1}) × ${weight}</span><strong>${price}</strong>
      </button>`
    ).join('');
    const sum = segments.map(({ price }, order) => number(price,tone(order))).join(' + ');
    return `<div class="pc-partition"><div class="pc-axis"><small>nums</small><small>cost</small></div>
      ${groups}</div>
      <div class="pc-terms">${terms}</div>
      ${segments.length === 1 ? '' : `<div class="pc-sum">${sum} = ${number(dp[0],'green')}</div>`}`;
  }

  const content = step.final ? resultBoard() :
    `<div class="pc-scroll">${board()}</div><div class="pc-math">${maths()}</div>${cutHistory()}`;
  const active = trial ? `[${i}, ${j})` : 'n = ' + n;
  host.innerHTML = `<div class="tp-viz pc3500" data-line="${line}">
    <nav class="pc-phases">${tabs}</nav>
    <section><header><b>k = ${k}</b>
      <span>${step.final ? t('Chi phí từng đoạn','Segment costs') : active}</span>
      <strong>${step.final ? 'return ' + dp[0] : phase === 'dp' && i != null ? 'dp[' + i + '] = ' + dp[i] : 'O(n²)'}</strong>
    </header>${content}</section>
    <nav class="pc-actions">
      ${pictureReplayButton(t('Làm lại','Restart'), 0)}
      ${pictureReplayButton(t('Dòng tiếp','Next line') + ' <kbd>F10</kbd>', step.final ? null : stepIndex + 1)}
      ${pictureReplayButton(t('Điểm cắt tiếp','Next cut') + ' →', nextCut)}
    </nav>
    ${pictureReplayExamples(samples.map(([name]) => name))}
  </div>`;
  pictureReplayBind(host, samples.map(([, sample]) => () => {
    stopPlay();
    $('arrInput').value = JSON.stringify(sample);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((button, index) => {
    button.setAttribute('aria-pressed', String(JSON.stringify(samples[index][1]) === JSON.stringify(args)));
  });
  const scroll = host.querySelector('.pc-scroll');
  const focus = host.querySelector('.pc-grid small.violet') || host.querySelector('.pc-grid small.green');
  if (scroll && focus) scroll.scrollLeft = focus.offsetLeft - (scroll.clientWidth - focus.offsetWidth) / 2;
  const history = host.querySelector('.pc-history');
  if (history) history.scrollLeft = history.scrollWidth;
}
