'use strict';

function budgetRange2557Segments(n, blocked, cutoff) {
  const segments = [];
  function allowed(first, last) {
    if (first > last) return;
    if (first <= cutoff) segments.push({ first, last: Math.min(last, cutoff), state: 'inside' });
    if (last > cutoff) segments.push({ first: Math.max(first, cutoff + 1), last, state: 'outside' });
  }
  let start = 1;
  for (const value of blocked) {
    allowed(start, value - 1);
    segments.push({ first: value, last: value, state: 'blocked' });
    start = value + 1;
  }
  allowed(start, n);
  return segments;
}

function renderBudgetRange2557(step) {
  const view = step.budgetRange2557View;
  const host = $('treeView');
  const vi = lang === 'vi';
  const text = (a, b) => vi ? a : b;
  const { n, budget, blocked, trial, result, lo, hi } = view;
  const cutoff = step.final ? lo : trial?.mid ?? 0;
  const segments = budgetRange2557Segments(n, blocked, cutoff);
  const number = value => value ?? '·';
  const fullCost = (first, last) => ((BigInt(first) + BigInt(last)) * BigInt(last - first + 1) / 2n).toString();
  const diagram = segments.flatMap(segment => n > 24 || segment.state === 'blocked' ? [segment] :
    Array.from({ length: segment.last - segment.first + 1 }, (_, i) =>
      ({ first: segment.first + i, last: segment.first + i, state: segment.state })));
  const strip = diagram.map(({ first, last, state }) => {
    const label = first === last ? first : first + '…' + last;
    const title = state === 'blocked' ? text('Số cấm ', 'Banned value ') + first :
      text('Đoạn ', 'Range ') + label + ' · Σ ' + fullCost(first, last);
    const checkedBan = state === 'blocked' && first <= cutoff ? ' subtracted' : '';
    return '<span class="range2557-slot ' + state + checkedBan + (last === cutoff ? ' cutoff' : '') +
      '" title="' + title + '"><b>' + label + '</b><small>' + (state === 'blocked' ? '×' :
        first === last ? (state === 'inside' ? '✓' : '·') : 'Σ ' + fullCost(first, last)) + '</small></span>';
  }).join('');
  const pointer = (label, value) => '<span><small>' + label + '</small><b>' + number(value) + '</b></span>';
  const comparison = trial?.fits === undefined ? '' : trial.fits ? ' is-fit' : ' is-over';
  const cost = trial?.cost;
  const fill = cost == null ? 0 : budget === 0 ? (Number(cost) > 0 ? 100 : 0) :
    Math.min(100, 100 * Number(cost) / budget);
  const verdict = trial?.fits === true ? text('✓ Đủ', '✓ Fits') :
    trial?.fits === false ? text('× Vượt', '× Over') : '·';
  const next = event => steps.findIndex((frame, i) => i > stepIndex && frame.budgetRange2557View?.event === event);
  const history = view.history.map(entry => pictureReplayButton('<b>' + entry.mid + '</b><small>' +
    entry.cost + ' ' + (entry.fits ? '✓' : '×') + '</small>', entry.step, entry.mid === trial?.mid)).join('');
  const chosen = step.final ? segments.filter(segment => segment.state === 'inside')
    .map(({ first, last }) => first === last ? first : first + '…' + last).join(' · ') : '';
  host.innerHTML = '<section class="lookup-replay range2557-viz">' +
    '<div class="range2557-top">' + pointer('lo', lo) + pointer('mid', trial?.mid) + pointer('hi', hi) +
    pointer('maxSum', budget) + '</div>' +
    '<section class="replay-card"><header>' + (step.final ? text('Các số được chọn', 'Chosen values') :
      text('Các số đến mid', 'Values through mid')) + '</header>' +
    '<div class="range2557-strip">' + strip + '</div><div class="range2557-key">' +
    '<span>× ' + text('Cấm', 'Banned') + '</span><span>✓ ' +
    (step.final ? text('Đã chọn', 'Chosen') : text('Được tính tổng', 'Counted in sum')) + '</span>' +
    (trial?.count == null ? '' : '<b>' + text('Số cấm đến mid', 'Banned through mid') + ' · ' + trial.count + '</b>') +
    '</div></section>' +
    (!step.final ? '<section class="replay-card range2557-equation' + comparison + '">' +
      '<div class="range2557-top">' + pointer('Σ(1…mid)', trial?.triangle) +
      '<i>−</i>' + pointer('Σ banned', trial?.bannedSum) + '<i>=</i>' + pointer('cost', cost) + '</div>' +
      '<div class="range2557-budget"><span><i style="width:' + fill + '%"></i></span><b>' + verdict + '</b></div></section>' :
      '<div class="replay-result">' + result + ' ' + text('số', 'values') + ' · ' + (chosen || '∅') + '</div>') +
    (history ? '<nav class="replay-controls range2557-history" aria-label="' + text('Các mốc đã thử', 'Tested cutoffs') +
      '">' + history + '</nav>' : '') +
    '<nav class="replay-controls">' +
    pictureReplayButton(text('Thử mid →', 'Try mid →'), next('mid')) +
    pictureReplayButton(text('So ngân sách →', 'Compare budget →'), next('compare')) +
    pictureReplayButton(text('Kết quả →', 'Result →'), next('done')) + '</nav>' +
    pictureReplayExamples([text('Mẫu', 'Sample'), text('Nhiều đoạn', 'Multiple ranges'),
      text('Thiếu ngân sách', 'Too little budget'), text('N rất lớn', 'Large n')]) + '</section>';
  pictureReplayBind(host, [
    [[1, 4, 6], 6, 4], [[3, 6, 7, 10], 13, 31], [[1, 2], 8, 2], [[2, 5, 1000], 1000000000, 1000000000000000],
  ].map(input => () => { $('arrInput').value = JSON.stringify(input); }));
}
