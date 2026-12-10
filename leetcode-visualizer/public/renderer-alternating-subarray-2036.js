'use strict';

function renderAlternating2036(step) {
  const view = step.alternating2036View;
  const host = $('treeView');
  const text = (vi, en) => lang === 'vi' ? vi : en;
  const { nums, i, event, plus, minus, best, candidates, previous, comparison } = view;

  function lane(label, description, segment, tone) {
    const slots = nums.map((_, index) => {
      const inside = segment && index >= segment.start && index <= segment.end;
      const negative = inside && (index - segment.start) % 2 === 1;
      const classes = [
        'as2036-sign', inside ? 'picked' : '', index === i ? 'current' : '',
        negative ? 'negative' : 'positive',
      ];
      return '<span class="' + classes.join(' ') + '">' + (inside ? negative ? '−' : '+' : '·') + '</span>';
    }).join('');
    const title = segment ? description + ' [' + segment.start + '…' + segment.end + ']' : description;
    return '<div class="as2036-row ' + tone + '" aria-label="' + title + '">' +
      '<span class="as2036-label"><small>' + label + '</small><b>' + (segment?.sum ?? '·') + '</b></span>' +
      slots + '</div>';
  }

  const array = nums.map((value, index) =>
    '<span class="as2036-cell' + (index === i ? ' current' : '') + '" data-as2036-index="' + index + '">' +
      '<b>' + value + '</b><small>' + index + '</small></span>').join('');
  const value = v => v === undefined ? '·' : v === null ? '∅' : String(v);
  const operand = v => v < 0 ? '(' + v + ')' : v;
  const evaluated = (prior, operator, result) => {
    if (result === undefined) return '·';
    if (result === null) return '∅';
    return operand(prior.sum) + ' ' + operator + ' ' + operand(candidates.x) + ' = ' + result;
  };
  const choice = (label, contents, tone, selected) =>
    '<div class="as2036-choice ' + tone + (selected ? ' selected' : '') + '"><small>' + label +
      '</small><b>' + contents + '</b></div>';

  let calculation = '';
  if (candidates) {
    const restart = candidates.restart;
    calculation = '<div class="as2036-choices">' +
      choice(text('Bắt đầu tại i', 'Start at i'), value(candidates.x), 'as2036-plus', restart === true) +
      choice(text('Đoạn − trước + x', 'Previous − segment + x'),
        evaluated(previous.minus, '+', candidates.extend), 'as2036-plus', restart === false) +
      choice(text('Đoạn + trước − x', 'Previous + segment − x'),
        evaluated(previous.plus, '−', candidates.subtract), 'as2036-minus', event === 'minus' && minus !== null) +
      '</div>';
  }

  const compareLane = event === 'compare-plus' ? plus : event === 'compare-minus' ? minus : null;
  const checkLabel = !compareLane ? text('Chưa có đoạn −', 'No − segment yet') :
    !best ? text('Đoạn hợp lệ đầu tiên', 'First valid segment') : compareLane.sum + ' &gt; ' + best.sum;
  const check = comparison === null ? '' :
    '<div class="as2036-check">' + checkLabel + ' <b>' + (comparison ? '✓' : '×') + '</b></div>';

  const next = predicate => steps.findIndex((frame, index) => index > stepIndex && predicate(frame.alternating2036View?.event));
  const go = (label, eventName) => pictureReplayButton(label, next(event => event === eventName));
  const result = step.final ? '<div class="replay-result">' + best.sum + ' · [' + best.start + '…' + best.end + ']</div>' : '';
  host.innerHTML = '<section class="lookup-replay as2036-viz">' +
    '<div class="replay-card as2036-scroll"><div class="as2036-board" style="--cells:' + nums.length + '">' +
      '<div class="as2036-row"><span class="as2036-label"><small>nums</small></span>' + array + '</div>' +
      lane('+', text('Kết thúc bằng +', 'Ends with +'), plus, 'as2036-plus') +
      lane('−', text('Kết thúc bằng −', 'Ends with −'), minus, 'as2036-minus') +
      lane('★', text('Đoạn tốt nhất', 'Best segment'), best, 'as2036-best') +
    '</div></div>' +
    '<div class="as2036-key"><span class="as2036-plus">+ ' + text('Đoạn kết thúc bằng +', 'Ends with +') +
    '</span><span class="as2036-minus">− ' + text('Đoạn kết thúc bằng −', 'Ends with −') +
    '</span><span class="as2036-best">★ ' + text('Tốt nhất', 'Best') + '</span></div>' +
    calculation + check + result +
    '<nav class="replay-controls">' +
    go(text('Ô kế tiếp →', 'Next cell →'), 'select') +
    go(text('Cập nhật hai đoạn →', 'Update both segments →'), 'minus') +
    pictureReplayButton(text('Kỷ lục →', 'New best →'), next(event => event?.startsWith('record-'))) +
    go(text('Kết quả →', 'Result →'), 'done') + '</nav>' +
    pictureReplayExamples([text('Mẫu', 'Sample'), text('Bắt đầu lại', 'Restart'),
      text('Đoạn thắng kết thúc bằng −', 'Best ends with −'), text('Một số âm', 'One negative')]) +
    '</section>';

  pictureReplayBind(host, [[3, -1, 1, 2], [-8, 5, -3, 4], [5, -4, -8], [-7]]
    .map(nums => () => { $('arrInput').value = JSON.stringify([nums]); }));
  const track = host.querySelector('.as2036-scroll');
  const focus = i ?? best?.start ?? 0;
  const cell = track.querySelector('[data-as2036-index="' + focus + '"]');
  if (cell) track.scrollLeft = Math.max(0, cell.offsetLeft - track.clientWidth / 2 + cell.offsetWidth / 2);
}
