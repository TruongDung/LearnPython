'use strict';

const contest398xText = (vi, en) => lang === 'vi' ? vi : en;
const contest398xValue = value => value ?? '—';

function contest398xTile(value, note, ...styles) {
  return '<span class="ct398x-tile ' + styles.filter(Boolean).join(' ') + '">' +
    '<b>' + value + '</b><small>' + note + '</small></span>';
}

function contest398xRow(values, focus, renderCell, width = 12) {
  const start = Math.max(0, Math.min(values.length - width, (focus ?? 0) - Math.floor(width / 2)));
  const end = Math.min(values.length, start + width);
  return '<div class="ct398x-row replay-scroll">' +
    (start > 0 ? '<span aria-hidden="true">…</span>' : '') +
    values.slice(start, end).map((value, offset) => renderCell(value, start + offset)).join('') +
    (end < values.length ? '<span aria-hidden="true">…</span>' : '') + '</div>';
}

function contest398xCard(label, content) {
  return '<section class="replay-card ct398x-card"><header>' + label + '</header>' + content + '</section>';
}

function contest398xStats(items) {
  return '<div class="replay-chain ct398x-stats">' + items.map(([label, value, tone]) =>
    '<div class="' + tone + '"><small>' + label + '</small><b>' + contest398xValue(value) + '</b></div>'
  ).join('') + '</div>';
}

function contest398xInRange(index, interval) {
  return interval && index >= interval.start && index <= interval.end;
}

function contest398xSpan(nums, interval) {
  if (!interval) return '—';
  return contest398xRow(nums, interval.start, (value, index) =>
    contest398xTile(value, index, contest398xInRange(index, interval) && 'green'));
}

function contest398xDigits(step, nums) {
  const { index, consumed, lo, hi, remaining, spread, bestRange, answer } = step.contest398xView;
  const ranges = new Map();
  let winners = new Set();
  for (let i = 0; i <= stepIndex; i++) {
    const frame = steps[i];
    const view = frame.contest398xView;
    const line = frame.codeLines[0];
    if (line === 15) ranges.set(view.index, view.spread);
    if (line === 18) winners = new Set([view.index]);
    if (line === 20) winners.add(view.index);
  }

  const numbers = contest398xRow(nums, step.final ? winners.values().next().value : index, (value, position) => {
    const note = (ranges.has(position) ? 'Δ ' + ranges.get(position) : '#' + position) +
      (winners.has(position) ? ' ✓' : '');
    return contest398xTile(value, note, position === index && !step.final && 'pointer', winners.has(position) && 'green');
  });
  const digits = Array.from(String(nums[index ?? 0]), Number);
  const picked = digits.length - consumed;
  const strip = contest398xRow(digits, picked, (digit, position) =>
    contest398xTile(digit, position === picked ? '↓ % 10' : '&nbsp;',
      position === picked && 'pointer', position > picked && 'faded'));
  const ruler = contest398xRow([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 0, digit =>
    contest398xTile(digit, digit === lo && digit === hi ? 'min/max' : digit === lo ? 'min' : digit === hi ? 'max' : '&nbsp;',
      digit === lo ? 'blue' : digit === hi ? 'gold' : '',
      lo != null && hi != null && digit > lo && digit < hi && 'in-range'));
  const equation = spread == null ? '' :
    '<div class="ct398x-equation">' + hi + ' − ' + lo + ' = <strong>' + spread + '</strong></div>';

  if (step.final) {
    return contest398xCard(contest398xText('Các số được cộng', 'Numbers included'), numbers) +
      '<div class="replay-result">Σ = ' + answer + '</div>';
  }
  return contest398xCard('nums', numbers) +
    contest398xCard(contest398xText('Tách chữ số từ phải sang trái ←', 'Peel off digits right to left ←'), strip +
      contest398xStats([['remaining', remaining, 'blue'], ['min', lo, 'blue'], ['max', hi, 'gold']])) +
    contest398xCard(contest398xText('Khoảng cách chữ số', 'Digit range'), ruler + equation) +
    contest398xStats([['Δ max', bestRange < 0 ? null : bestRange, 'gold'], ['Σ', answer, 'green']]);
}

function contest398xGame(step, nums) {
  const view = step.contest398xView;
  const { k, index, signedThrough, active, leading, champion, remainder, restart } = view;
  const tried = new Map();
  let candidates = [];
  for (let i = 0; i <= stepIndex; i++) {
    const frame = steps[i];
    const snapshot = frame.contest398xView;
    if (snapshot.candidates) candidates = snapshot.candidates;
    if (frame.codeLines[0] === 23) tried.set(snapshot.k, snapshot.leading.score);
  }
  const divisors = candidates.length ? contest398xRow(candidates, candidates.indexOf(step.final ? champion.k : k), value =>
    contest398xTile(value, tried.get(value) ?? 'k', value === k && !step.final && 'pointer', value === champion?.k && 'green')) : '—';
  const candidateCard = contest398xCard(contest398xText('Giá trị k cần thử', 'Candidate values of k'), divisors);

  if (step.final) {
    return candidateCard +
      contest398xCard(contest398xText('Đoạn thắng', 'Winning subarray') + ' · k = ' + champion.k,
        contest398xSpan(nums, champion)) +
      '<div class="replay-result">(' + champion.k + ' × ' + champion.score + ') mod 10⁹+7 = ' +
        step.catalogLessonView.result + '</div>';
  }

  const cells = contest398xRow(nums, index, (value, position) => {
    const seen = position <= signedThrough;
    const alice = seen && value % k === 0;
    const score = seen ? (alice ? '+' : '−') + value : '·';
    return contest398xTile(value, score, seen && (alice ? 'blue' : 'red'),
      contest398xInRange(position, active) && 'underlined',
      contest398xInRange(position, leading) && 'in-range', position === index && 'pointer');
  });
  const factor = view.trial == null ? '' : '<div class="ct398x-equation">' +
    view.trial + ' → ' + view.number + (view.discovered ? ' → <strong>k = ' + view.discovered + '</strong>' : '') + '</div>';
  const check = remainder == null ? '' : '<div class="ct398x-equation">' + nums[index] + ' % ' + k +
    ' = ' + remainder + ' → <strong>' + (remainder === 0 ? 'Alice +' : 'Bob −') + '</strong></div>';
  const activeLabel = restart == null ? contest398xText('Đoạn đang xét', 'Current subarray') :
    restart ? contest398xText('↺ Bắt đầu đoạn mới', '↺ Start a new subarray') :
      contest398xText('→ Nối tiếp đoạn', '→ Extend subarray');

  return candidateCard + (k === null ? contest398xCard('nums', cells + factor) :
    contest398xCard('k = ' + k + ' · <span class="ct398x-blue">Alice +</span> / <span class="ct398x-red">Bob −</span>',
      cells + check) + contest398xStats([
      [activeLabel, active?.score, 'purple'],
      [contest398xText('Tốt nhất với k này', 'Best for this k'), leading?.score, 'gold'],
      [champion ? 'k = ' + champion.k : contest398xText('Kỷ lục', 'Record'), champion?.score, 'green'],
    ]));
}

function contest398xPalindrome(step, nums) {
  const { index, radius, mirror, compared, window, total, champion, edge, outer, prefix } = step.contest398xView;
  const winner = contest398xCard(contest398xText('Đoạn đối xứng tốt nhất', 'Best palindrome'),
    contest398xSpan(nums, champion));
  if (step.final) return winner + '<div class="replay-result">Σ = ' + champion.score + '</div>';

  const slots = Array.from({ length: nums.length * 2 + 1 }, (_, i) => i % 2 ? nums[(i - 1) / 2] : '·');
  const cells = contest398xRow(slots, index, (value, position) => {
    const pair = compared && (position === compared.left || position === compared.right);
    const current = position === index;
    const mirrored = position === mirror;
    const inside = index != null && Math.abs(position - index) <= radius;
    const note = [
      current ? contest398xText('tâm', 'center') : '',
      mirrored ? contest398xText('gương', 'mirror') : '',
      outer?.right === position ? 'R' : '',
    ].filter(Boolean).join(' · ');
    return contest398xTile(value, note || '&nbsp;', position % 2 === 0 && 'separator', inside && 'blue',
      pair && (compared.match ? 'green' : 'red'), current && 'pointer', mirrored && 'gold');
  }, 19);

  let equation = '';
  if (prefix) {
    equation = 'P[' + (window.end + 1) + '] − P[' + window.start + '] = ' + prefix.to + ' − ' + prefix.from +
      ' = <strong>' + total + '</strong>';
  } else if (compared) {
    equation = '← &nbsp;' + slots[compared.left] + (compared.match ? ' = ' : ' ≠ ') +
      slots[compared.right] + '&nbsp; →';
  } else if (edge) {
    equation = contest398xText('⏹ Chạm biên', '⏹ Reached an edge');
  } else if (mirror != null) {
    equation = 'r ← ' + radius + ' · ' + contest398xText('tâm gương', 'mirror center') + ' ' + mirror;
  }
  const label = index == null ? contest398xText('Dãy có ô ngăn cách', 'Array with separators') :
    index % 2 === 0 ? contest398xText('Tâm giữa hai ô · chẵn', 'Between cells · even') :
      contest398xText('Tâm trên một ô · lẻ', 'On a cell · odd');

  return contest398xCard(label, cells +
    '<div class="ct398x-key"><span>◆ ' + contest398xText('Tâm', 'Center') + '</span>' +
    '<span class="ct398x-blue">━ ' + contest398xText('Đối xứng', 'Palindrome') + '</span>' +
    '<span class="ct398x-gold">◇ ' + contest398xText('Tâm gương', 'Mirror center') + '</span></div>' +
    (equation ? '<div class="ct398x-equation">' + equation + '</div>' : '')) +
    contest398xStats([
      ['r', index == null ? null : radius, 'blue'],
      ['Σ', total, 'gold'],
      ['Σ max', champion?.score, 'green'],
    ]) + (champion ? winner : '');
}

const CONTEST_398X_SCENES = {
  3982: {
    render: contest398xDigits,
    jumps: [['number', 'Số tiếp →', 'Next number →'], ['digit', 'Chữ số tiếp →', 'Next digit →']],
    examples: [
      [[5724, 111, 350], 'Mẫu', 'Sample'],
      [[90, 900, 33], 'Đồng hạng', 'Tie'],
      [[11, 34, 19, 55], 'Kỷ lục mới', 'New record'],
    ],
  },
  3984: {
    render: contest398xGame,
    jumps: [['factor', 'Ước tiếp →', 'Next factor →'], ['divisor', 'Thử k →', 'Try k →'],
      ['signed', 'Chấm ô tiếp →', 'Score next cell →']],
    examples: [
      [[1, 4, 6, 8], 'Mẫu', 'Sample'],
      [[5, 1, 10, 5, 3], 'Nối đoạn qua ô −', 'Extend across a −'],
      [[6], 'Hai k cùng điểm', 'Tied k values'],
      [[1, 1, 1], 'Bob lấy mọi ô', 'Bob takes every cell'],
    ],
  },
  3985: {
    render: contest398xPalindrome,
    jumps: [['center', 'Tâm tiếp →', 'Next center →'], ['expand', 'Mở rộng →', 'Expand →'],
      ['mirror', 'Dùng tâm gương →', 'Use mirror →']],
    examples: [
      [[10, 10], 'Tâm chẵn', 'Even center'],
      [[1, 2, 3, 2, 1, 5, 6], 'Tâm lẻ', 'Odd center'],
      [[3, 1, 3, 1, 3, 1, 3], 'Tâm gương', 'Mirror center'],
      [[1, 2, 3, 4, 5], 'Một ô thắng', 'Single cell wins'],
    ],
  },
};

function renderContest398x(step) {
  const { id } = step.contest398xView;
  const [nums] = steps[0].catalogLessonView.args;
  const { render, jumps, examples } = CONTEST_398X_SCENES[id];
  const buttons = jumps.map(([event, vi, en]) => {
    const next = steps.findIndex((frame, i) => i > stepIndex && frame.contest398xView.event === event);
    return pictureReplayButton(contest398xText(vi, en), next);
  }).join('') + pictureReplayButton(contest398xText('Kết quả →', 'Result →'), steps.length - 1, step.final);
  const host = $('treeView');
  host.innerHTML = '<section class="lookup-replay ct398x-viz" data-contest-lesson="' + id + '">' +
    render(step, nums) + '<nav class="replay-controls">' + buttons + '</nav>' +
    pictureReplayExamples(examples.map(([, vi, en]) => contest398xText(vi, en))) + '</section>';
  pictureReplayBind(host, examples.map(([values]) => () => { $('arrInput').value = JSON.stringify([values]); }));
}
