'use strict';

function arrayTraceTools(id, line) {
  const t = (vi, en) => lang === 'vi' ? vi : en;
  const next = predicate => steps.findIndex((s, i) => i > stepIndex && predicate(s));
  const cell = (value, tone = '', sub = '') => `<span class="at-cell ${tone}"><b>${value}</b>${sub !== '' ? `<small>${sub}</small>` : ''}</span>`;
  const row = (name, content) => `<div class="at-row"><strong>${name}</strong><div>${content || '∅'}</div></div>`;
  const card = html => `<section class="replay-card">${html}</section>`;
  const math = html => `<div class="at-math">${html}</div>`;
  function show(content, controls, examples) {
    const host = $('treeView');
    host.innerHTML = `<section class="lookup-replay at-viz" data-lesson="${id}" data-line="${line}">
      <nav class="replay-controls">
        ${controls.map(([label, target]) => pictureReplayButton(label + ' →', target)).join('')}
        ${pictureReplayButton(t('Kết quả →', 'Result →'), steps.length - 1, stepIndex === steps.length - 1)}
      </nav>
      ${content}
      ${pictureReplayExamples(examples.map(([label]) => label))}
    </section>`;
    pictureReplayBind(host, examples.map(([, input, params]) => () => {
      $('arrInput').value = input;
      for (const [key, value] of Object.entries(params || {})) $('param-' + key).value = value;
    }));
    for (const area of host.querySelectorAll('.at-scroll')) {
      const active = area.querySelector('[aria-current], .focus');
      if (active) area.scrollLeft = active.offsetLeft + (active.offsetWidth - area.clientWidth) / 2;
    }
  }
  return { t, next, cell, row, card, math, show };
}

function renderMaximum321(step) {
  const v = step.maximum321View;
  const { line, nums1, nums2, left, right, k, picking, cursor, take, best, merged, origins } = v;
  const { t, next, cell, row, card, math, show } = arrayTraceTools(321, line);
  const done = step.final || line === 15 && v.end;
  const splits = [], history = [];
  steps.forEach(({maximum321View: f}, index) => {
    if (f.line === 15 && f.branch) {
      const label = `<b class="A">${f.take}</b> + <b class="B">${k-f.take}</b>`;
      splits.push(pictureReplayButton(label, index, f.take === (done ? v.winningSplit : take)));
    }
    if (index <= stepIndex && f.line === 27) history.push(f);
  });
  const splitBar = `<nav class="replay-controls at-splits"><b>k = ${k}</b>${splits.join('')}</nav>`;
  const output = (values, from, mark = -1) => Array.from({length:k}, (_, i) =>
    cell(values[i] ?? '·', (from[i] || 'empty') + (i === mark ? ' focus' : ''))).join('');
  const a = left.map(i => nums1[i]), b = right.map(i => nums2[i]);
  const sourceLabel = name => `<span style="color:var(--tone)" class="${name}">${name}</span>`;
  const inputRow = (name, nums, kept, quota) => {
    const active = picking === name;
    const past = active && cursor != null ? cursor : active && line <= 5 ? 0 :
      take == null || line === 15 || name === 'B' && (picking === 'A' || line === 16) ? 0 : nums.length;
    return row(sourceLabel(name) + (quota == null ? '' : ' ×' + quota), nums.map((digit, i) => {
      const color = kept.includes(i) ? name : i < past ? 'gone' : '';
      return cell(digit, color + (active && cursor === i ? ' focus' : ''), i);
    }).join(''));
  };
  const input = inputRow('A', nums1, left, take) + inputRow('B', nums2, right, take == null ? null : k-take);
  let board;
  if (done) {
    board = card(history.map(f => row(f.take + '+' + (k - f.take) + (f.take === v.winningSplit ? ' ✓' : ''),
      output(f.merged, f.origins))).join(''));
  } else if (line < 18) {
    const digits = picking === 'A' ? a : b;
    const nums = picking === 'A' ? nums1 : nums2;
    let action = '';
    if (picking) {
      const top = digits.at(-1);
      const detail = line === 8 ? 'pop ' + nums[v.removed] + ' ↑' : line === 10 ? '↓ push ' + nums[cursor] :
        line === 7 ? (!v.drop ? t('Hết lượt bỏ', 'No drops left') : top == null ? '∅' :
          top + (v.branch ? ' < ' : ' ≥ ') + nums[cursor]) :
        line === 11 ? '✓ ' + (digits.join('') || '∅') : '';
      action = math(`<span>drop = ${v.drop}</span> ${detail}`) +
        row('stack', digits.map((d,i) => cell(d, picking + (i === digits.length-1 ? ' focus' : ''))).join(''));
    } else if (line === 16 || line === 17) {
      action = row('A ↓', a.map(d => cell(d, 'A')).join('')) +
        (line === 17 ? row('B ↓', b.map(d => cell(d, 'B')).join('')) : '');
    } else {
      action = math(`<span class="A">A</span> + <span class="B">B</span> → ${k}`);
    }
    board = card(input + action);
  } else if (line < 27 && (line !== 20 || v.branch)) {
    const x = a.slice(v.i), y = b.slice(v.j);
    let diff = 0;
    while (diff < x.length && x[diff] === y[diff]) diff++;
    const comparing = [21,22,25].includes(line);
    const lane = (name, digits, index) => row(sourceLabel(name) + '[' + index + ':]', digits.map((d, i) =>
      cell(d, name + (comparing && i === diff ? ' focus' : comparing && i < diff ? ' tied' : ''))).join(''));
    const chosen = line === 21 ? (v.branch ? 'A' : 'B') : line === 22 ? 'A' : 'B';
    const relation = x[diff] === y[diff] ? '=' : chosen === 'A' ? '>' : '<';
    board = card(lane('A',x,v.i) + lane('B',y,v.j) + math(comparing ?
      `${x[diff] ?? '∅'} ${relation} ${y[diff] ?? '∅'} → <span class="${chosen}">${chosen} ↓ ${chosen === 'A' ? x[0] : y[0]}</span>` :
      `↓ ${merged.length} / ${k}`) + row(t('Ghép','Merge'),output(merged,origins,merged.length-1)));
  } else {
    const diff = merged.findIndex((d,i) => d !== best[i]);
    board = card(row(t('Ghép','Merge'), output(merged, origins, diff)) +
      math(line === 28 ? '✓ best' : line === 27 ? (v.branch ? '> best' : diff < 0 ? '= best' : '< best') : '↓'));
  }
  const winner = card(row(done ? '✓ best' : 'best', output(best, v.bestOrigins)));
  const jump = lines => next(s => lines.includes(s.maximum321View.line));
  show(splitBar + board + winner, [
    [t('Thao tác','Action'),jump([8,10,11,22,25,28])],
    [t('Ghép','Merge'),jump([21])], [t('So sánh','Compare'),jump([27])],
  ], [
    [t('Ví dụ','Example'),'3,4,6,5',{nums2:'9,1,2,5,8,3',k:5}],
    [t('Trùng đầu','Tied heads'),'6,7',{nums2:'6,0,4',k:5}],
    [t('Bỏ chữ số','Drop digits'),'3,9',{nums2:'8,9',k:3}],
    [t('Toàn số 0','All zeros'),'0,0',{nums2:'0',k:2}],
  ]);
}

function renderRandomizedCollection381View(step) {
  const v = step.randomizedCollection381View;
  const { line, operations, activeOpIndex, results, values, indexEntries, hole, last, tail } = v;
  const { t, next, cell, row, card, math, show } = arrayTraceTools(381, line);
  const valueText = n => n == null ? 'None' : n === true ? 'True' : n === false ? 'False' : n;
  const color = n => ['A','B','C','D'][Math.abs(n) % 4];
  const events = steps.map(s => s.randomizedCollection381View);
  const timeline = operations.map((op, i) => {
    const target = events.findIndex(e => e.activeOpIndex === i && e.returning);
    return pictureReplayButton(`${op}<small>${i < results.length ? valueText(results[i]) : '·'}</small>`, target, i === activeOpIndex);
  }).join('');
  const current = v.index ?? hole ?? (line === 11 ? values.length : line === 12 || line === 13 ? values.length - 1 : null);
  const move = last != null && last !== hole && line >= 21 && line <= 26;
  const tiles = values.map((n,i) => {
    const crossed = i === hole && line < 24 || i === last && line >= 24;
    const tone = color(n) + (i === current ? ' focus' : '') + (crossed ? ' gone' : '');
    return cell(n, tone, '[' + i + ']');
  });
  if (line === 11) tiles.push(cell(v.val,'empty focus','[' + current + ']'));
  const width = Math.max(42,...values.map(n => String(n).length * 11 + 16),String(v.val ?? '').length*11+16);
  const arrow = move ? `<span class="at-transfer" style="left:${width * (hole+.5)}px;width:${width * (last-hole)}px">← ${tail}</span>` : '';
  const array = `<div class="at-scroll"><div class="at-values" style="--width:${width}px">${arrow}${tiles.join('') || '∅'}</div></div>`;
  const map = indexEntries.map(e => row(cell(e.value,color(e.value)), e.indices.map(i =>
    cell('[' + i + ']', color(e.value) + (i === current ? ' focus' : ''))).join(''))).join('');
  const counts = new Map();
  for (const n of values) counts.set(n, (counts.get(n) || 0) + 1);
  const odds = Array.from(counts, ([n, count]) =>
    `<div class="${color(n)}" style="flex:${count}"><b>${n}</b><small>${count}/${values.length}</small></div>`).join('');
  let caption = operations[activeOpIndex] || 'RandomizedCollection()';
  if (v.returning && activeOpIndex >= 0) caption += ' → ' + valueText(v.result);
  else if (move) caption = `[${last}] → [${hole}]`;
  else if (line === 36) caption = `[${v.index}] → ${values[v.index]}`;
  else if (line === 10) caption = 'is_new = ' + valueText(v.is_new);
  else if (line === 16 || line === 23 || line === 29 || line === 34) caption += v.branch ? ' ✓' : ' ×';
  const body = `<nav class="at-scroll at-ops replay-controls">${timeline}</nav>` +
    card(math(caption) + array) +
    `<div class="at-pair">${card(`<header>indices ${v.invariantOk ? '✓' : '↻'}</header>${map || '∅'}`)}
    ${card(`<header>getRandom()</header><div class="at-odds">${v.invariantOk ? odds || '∅' : '↻'}</div>`)}</div>`;
  show(body, [
    [t('Thao tác tiếp','Next call'),next(s => s.randomizedCollection381View.activeOpIndex > activeOpIndex)],
    [t('Lấp ô','Fill slot'),next(s => s.randomizedCollection381View.line === 24)],
    [t('Chạy đến return','Run to return'),next(s => s.randomizedCollection381View.returning && s.randomizedCollection381View.activeOpIndex >= 0)],
  ], [
    [t('Trùng giá trị','Duplicates'),'insert 1 | insert 1 | insert 2 | getRandom | remove 1 | getRandom'],
    [t('Cùng giá trị cuối','Same tail'),'insert 7 | insert 3 | insert 7 | remove 7'],
    [t('Xóa cuối','Pop tail'),'insert 5 | insert 8 | remove 8'],
    [t('Không có','Missing'),'insert 2 | remove 3 | getRandom'],
  ]);
}

function renderEqualSplit548(step) {
  const { line, end } = step.equalSplit548View;
  const { args: [nums], locals: v, result } = step.catalogLessonView;
  const { t, next, cell, row, card, math, show } = arrayTraceTools(548, line);
  const lastTrial = step.final && !result && steps.findLast(s => s.equalSplit548View.line === 14);
  const { i: match, j, k, saved } = (lastTrial || step).equalSplit548View;
  const i = lastTrial && match == null ? lastTrial.catalogLessonView.locals.i : match;
  const { prefix } = v;
  const building = line <= 6;
  const cuts = [i, j, k];
  const groups = [[0,i],[i == null ? null : i+1,j],[j == null ? null : j+1,k],[k == null ? null : k+1,nums.length]];
  const colors = ['A','B','C','D'];
  const sums = groups.map(([l,r]) => l == null || r == null ? null : prefix[r] - prefix[l]);
  const active = building ? (end || line === 6 ? null : prefix.length - (line === 4 ? 1 : 2)) :
    line === 7 ? j : line < 12 ? i : k;
  const cells = nums.map((n, index) => {
    const cut = cuts.indexOf(index);
    const group = groups.findIndex(([l,r]) => l != null && r != null && index >= l && index < r);
    const tone = cut >= 0 ? 'cut' : colors[group] || (index < prefix.length-1 && building ? 'A' : '');
    const sub = cut >= 0 ? 'ijk'[cut] + ' = ' + index : index;
    return `<div>${cell(n, tone + (index === active ? ' focus' : ''), sub)}
      <small>${prefix[index+1] ?? '·'}</small></div>`;
  }).join('');
  const grid = `<div class="at-scroll"><div class="at-prefix"><div><b>nums</b><small>Σ 0</small></div>${cells}</div></div>`;
  const totals = `<div class="at-totals">${sums.map((n,index) => {
    const [l,r] = groups[index];
    return `<section class="${colors[index]}"><small>${n == null ? 'Σ ' + (index+1) : prefix[r] + ' − ' + prefix[l]}</small><b>${n ?? '?'}</b></section>`;
  }).join('')}</div>`;
  const savedRow = row('sums', saved.map(([sum, pos]) => cell(sum, sum === sums[2] ? 'C focus' : 'B', 'i=' + pos)).join(''));
  let formula = 'Σ → ' + prefix.at(-1);
  if (!building) formula = cuts.map((pos,index) => 'ijk'[index] + ' = ' + (pos ?? '?')).join(' · ');
  if (i != null && k == null) formula = sums[0] + (sums[0] === sums[1] ? ' = ' : ' ≠ ') + sums[1];
  if (k != null) formula = sums[2] + (sums[2] === sums[3] ? ' = ' : ' ≠ ') + sums[3] +
    ' · ' + sums[2] + (i != null ? ' ∈ ' : ' ∉ ') + 'sums';
  if (step.final) formula = result ? sums.join(' = ') + ' ✓ True' : lastTrial ?
    t('Lần thử cuối', 'Last attempt') + ' · × False' : 'n < 7 · × False';
  const jump = lines => next(s => !s.equalSplit548View.end && lines.includes(s.equalSplit548View.line));
  show(card(grid) + totals + card(math(formula) + savedRow), [
    [t('Cắt giữa','Middle'),jump([7])], [t('So trái','Left pair'),jump([10])], [t('So phải','Right pair'),jump([14])],
  ], [
    [t('Ví dụ','Example'),'[[1,2,1,2,1,2,1]]'],
    [t('Nhiều cách cắt','More cuts'),'[[1,2,8,3,7,2,1,5,3]]'],
    [t('Số âm','Negatives'),'[[-1,0,-1,2,-1,0,-1]]'],
    [t('Không khớp','No match'),'[[1,2,1,2,1,2,2]]'],
  ]);
}

