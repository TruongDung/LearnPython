'use strict';

function renderKDiff532(step) {
  const host = $('treeView');
  const t = (vi, en) => lang === 'vi' ? vi : en;
  const { line, branch, locals, args, result } = step.catalogLessonView;
  const [nums, k] = args;
  const { x, y, freq, answer } = locals;
  const { active, processed, scanning, pairs, phase } = step.kDiff532View;
  const counts = new Map(locals.counts?.__pairs__ || []);
  const keys = Array.from(counts.keys());
  const lookup = line >= 16 && line <= 18;
  const testing = line === 13 || line === 17;
  const counted = line === 14 || line === 18;
  const focus = active != null || scanning ? x : null;
  const partner = lookup ? y : scanning && k === 0 ? x : null;
  const first = nums.indexOf(focus);
  const second = partner == null ? -1 : nums.indexOf(partner, partner === focus ? first + 1 : 0);
  const matched = new Set(pairs.flatMap(pair => [pair.a, pair.b]));
  const samples = [
    [t('Mẫu', 'Sample'), [[3,1,4,1,5],2]],
    [t('Số trùng', 'Duplicates') + ' · k = 0', [[1,3,1,5,4,1,3],0]],
    [t('Số âm', 'Negatives'), [[-3,-1,1,3,-1],2]],
    [t('Không có cặp', 'No match'), [[1,4,7,10],2]],
  ];

  const firstSearch = steps.findIndex(s => s.codeLines[0] === 11 && s.catalogLessonView.branch);
  const nextCheck = steps.findIndex((s, i) => i > stepIndex && [13,17].includes(s.codeLines[0]));
  const phases = [
    [t('Đếm tần suất', 'Count values'), 0, 'count'],
    [t('Tìm cặp', 'Find pairs'), firstSearch, 'search'],
    [t('Kết quả', 'Result'), steps.length - 1, 'done'],
  ];
  const nav = phases.map(([label, index, key]) => pictureReplayButton(label, index, key === phase)).join('');

  // One stream per original position. Only executed writes reach the dictionary.
  const available = (host.clientWidth || 600) - 48;
  const compact = available < 440;
  const digits = Math.max(1, ...nums.map(num => String(num).length));
  const box = Math.max(compact ? 36 : 48, digits * 11 + 12);
  const pitch = Math.max(box + (compact ? 8 : 18), Math.min(100, available / Math.max(nums.length, 1)));
  const width = Math.max(190, pitch * nums.length);
  const position = (i, length) => width / 2 + (i - (length - 1) / 2) * pitch;
  const inputX = i => position(i, nums.length);
  // Keep a new bucket under its first occurrence on scrollable arrays.
  const bucketPositions = new Map(keys.map((value, i) => [
    value, width > available ? inputX(nums.indexOf(value)) : position(i, keys.length),
  ]));
  const color = value => {
    if (step.final && matched.has(value)) return 'good';
    if (value === focus) return 'source';
    if (value === partner) return 'target';
    return '';
  };
  const links = nums.slice(0, processed).map((num, i) => {
    const from = inputX(i), to = bucketPositions.get(num);
    const witness = scanning && (i === first || i === second);
    const emphasis = i === active || witness ? 'strong' : '';
    return `<path class="kd-flow ${color(num)} ${emphasis}" d="M${from} 61 C${from} 99 ${to} 87 ${to} 124"/>`;
  }).join('');
  const inputs = nums.map((num, i) => {
    const highlighted = i === active || (scanning && (i === first || i === second));
    const style = highlighted ? (i === second ? 'target' : 'source') : i < processed ? 'read' : '';
    return `<g class="kd-num ${style}" transform="translate(${inputX(i)} 0)">
      <text class="kd-index" y="14">${i}</text>
      <rect x="${-box/2}" y="23" width="${box}" height="38" rx="9"/>
      <text y="48">${num}</text></g>`;
  }).join('');
  const buckets = keys.map(num => {
    const count = counts.get(num);
    const stacked = count > 1 ? `<rect class="kd-back" x="${-box/2+3}" y="120" width="${box}" height="56" rx="11"/>` : '';
    return `<g class="kd-bucket ${color(num)}" transform="translate(${bucketPositions.get(num)} 0)">
      ${stacked}<rect x="${-box/2}" y="125" width="${box}" height="56" rx="11"/>
      <text y="148">${num}</text><text class="kd-freq" y="170">×${count}</text></g>`;
  }).join('');
  const empty = `<g class="kd-empty">
    <path d="M${width/2} 73v32m-5 -5l5 5 5 -5"/>
    <rect x="${width/2-70}" y="125" width="140" height="56" rx="11"/>
    <text x="${width/2}" y="158">counts = { }</text></g>`;
  const height = 190;
  const board = `<svg role="img" aria-label="${t('Số và số lần xuất hiện', 'Numbers and frequencies')}"
    width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    ${links}${inputs}${buckets || empty}</svg>`;

  function equation() {
    if (step.final) return `<b class="good">return ${result}</b>`;
    if (line === 3) return `k = ${k} ${branch ? '&lt;' : '≥'} 0`;
    if (line === 6) return `0 / ${nums.length}`;
    if (active != null) {
      const n = counts.get(x) || 0;
      if (line === 7) return `nums[${active}] = <b class="source">${x}</b>`;
      return `counts[${x}] &nbsp; ${n-1} → <b class="source">${n}</b>`;
    }
    if (line === 10) return 'answer = 0';
    if (!scanning) return line === 7 ? `${processed} / ${nums.length} ✓` : t('Đã xét hết ✓','Scan complete ✓');
    const status = testing ? (branch ? '<b class="good">✓</b>' : '<b class="miss">✕</b>') :
      counted ? '<b class="kd-gain good">✓ +1</b>' : '';
    if (k === 0) {
      const test = line >= 13 ? (freq >= 2 ? '≥ 2' : '&lt; 2') : '';
      return `counts[${x}] = <b class="source">${freq}</b> ${test} ${status}`;
    }
    const target = lookup ? y : '?';
    const tone = testing && !branch ? 'miss' : 'target';
    return `<b class="source">${x}</b><span class="kd-hop">+${k}</span><b class="${tone}">${target}</b>${status}`;
  }

  const badges = pairs.map(({ a, b, index }) =>
    pictureReplayButton(`<b>${a}</b><span> ↔ </span><b>${b}</b>`, index, index === stepIndex)
  ).join('');
  const total = step.final ? result : answer ?? '·';
  host.innerHTML = `<div class="tp-viz kd532" data-line="${line}">
    <nav class="kd-phases">${nav}</nav>
    <section>
      <header><b>nums</b><span>k = ${k}</span><strong>answer = ${total}</strong></header>
      <div class="kd-board">${board}</div>
      <div class="kd-equation">${equation()}</div>
      <div class="kd-results"><span>${t('Cặp đã đếm','Pairs found')}</span>
        <div class="kd-pairs">${badges || '∅'}</div>
      </div>
    </section>
    <nav class="kd-actions">
      ${pictureReplayButton(t('Làm lại','Restart'), 0)}
      ${pictureReplayButton(t('Dòng tiếp','Next line') + ' <kbd>F10</kbd>', step.final ? null : stepIndex + 1)}
      ${pictureReplayButton(t('Kiểm tra tiếp','Next check') + ' →', nextCheck)}
    </nav>
    ${pictureReplayExamples(samples.map(([name]) => name))}
  </div>`;
  pictureReplayBind(host, samples.map(([, sample]) => () => {
    stopPlay();
    $('arrInput').value = JSON.stringify(sample);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((button, i) => {
    button.setAttribute('aria-pressed', String(JSON.stringify(samples[i][1]) === JSON.stringify(args)));
  });
  const scroll = host.querySelector('.kd-board');
  if (scroll && focus != null) {
    const center = active != null ? inputX(active) : bucketPositions.get(focus);
    scroll.scrollLeft = center - scroll.clientWidth / 2;
  }
  const found = host.querySelector('.kd-pairs');
  if (found && !step.final) found.scrollLeft = found.scrollWidth;
}
