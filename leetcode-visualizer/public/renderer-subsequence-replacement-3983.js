'use strict';

function renderSubsequence3983(step) {
  const view = step.subsequence3983View;
  const { s, t } = steps[0].subsequence3983View.strings;
  const host = $('treeView');
  const text = (vi, en) => lang === 'vi' ? vi : en;
  const { j, plain, one, plainHead, oneHead, edit, compared, event, result } = view;

  function trail(head) {
    const pairs = new Map();
    for (let i = head; i !== null;) {
      const pair = steps[i].subsequence3983View.pair;
      pairs.set(pair.s, pair);
      i = pair.prev;
    }
    return pairs;
  }

  const plainPairs = trail(plainHead);
  const onePairs = trail(oneHead);
  const preferred = plain === s.length || event === 'plain-check' || event === 'plain-match' ? plainPairs : onePairs;
  const currentSource = Math.min(Math.max(plain, one), s.length - 1);
  const windowSize = 15;
  function windowStart(length, center) {
    return Math.max(0, Math.min(length - windowSize, center - Math.floor(windowSize / 2)));
  }
  const sStart = windowStart(s.length, currentSource);
  const tStart = windowStart(t.length, j ?? (step.final ? t.length - 1 : 0));
  const highlight = event === 'replace' ? edit.s : compared?.s;

  function row(label, source, start, renderCell) {
    if (!source.length) return '<div class="sr3983-row"><span class="sr3983-label">' + label + '</span><span>∅</span></div>';
    const end = Math.min(source.length, start + windowSize);
    return '<div class="sr3983-row"><span class="sr3983-label">' + label + '</span>' +
      (start > 0 ? '<span aria-hidden="true">…</span>' : '') +
      Array.from({ length: end - start }, (_, offset) => renderCell(source[start + offset], start + offset)).join('') +
      (end < source.length ? '<span aria-hidden="true">…</span>' : '') + '</div>';
  }

  const cell = (letter, note, classes, label) => '<span class="sr3983-cell ' + classes + '" title="' + label +
    '"><b>' + letter + '</b><small>' + note + '</small></span>';
  const targetMatches = new Set([...preferred.values()].map(pair => pair.t));
  const target = row('t', t, tStart, (letter, index) =>
    cell(letter, index, [index === j ? 'current' : '', targetMatches.has(index) ? 'matched' : ''].join(' '),
      't[' + index + '] = ' + letter));

  const sourceTrack = (label, pairs, oneTrack) => row(label, s, sStart, (letter, index) => {
    const pair = pairs.get(index);
    const isFocus = highlight === index &&
      (oneTrack ? ['one-check', 'replace'].includes(event) : event === 'plain-check');
    const classes = [pair ? 'matched' : '', pair?.replacement ? 'replacement' : '', isFocus ? 'current' : ''].join(' ');
    const rendered = pair?.replacement ? letter + '→' + t[pair.t] : letter;
    return cell(rendered, pair ? 't[' + pair.t + ']' : index, classes, 's[' + index + '] = ' + letter +
      (pair ? ' → t[' + pair.t + '] = ' + t[pair.t] : ''));
  });

  const stats = (label, count, style) =>
    '<div class="' + style + '"><small>' + label + '</small><b>' + count + ' / ' + s.length + '</b></div>';
  const editArt = edit ? '<div class="sr3983-change"><span>s[' + edit.s + ']</span><b>' +
    s[edit.s] + ' → ' + t[edit.t] + '</b><span>t[' + edit.t + ']</span></div>' : '';
  const compareArt = compared ? '<div class="sr3983-check"><code>s[' + compared.s + '] = ' + s[compared.s] +
    '</code><b>' + (compared.equal ? '=' : '≠') + '</b><code>t[' + compared.t + '] = ' + t[compared.t] + '</code></div>' : '';
  const resultArt = step.final ? '<div class="replay-result ' + (result ? '' : 'sr3983-fail') + '">' +
    (result ? '✓ true · ' + (plain === s.length ? text('Giữ nguyên s', 'Keep s unchanged') :
      text('Đổi một ký tự', 'Change one letter')) : '× false · ' +
      (s.length > t.length ? text('s dài hơn t', 's is longer than t') : text('Chưa ghép đủ s', 'Could not match all of s'))) + '</div>' : '';
  const next = eventName => steps.findIndex((frame, i) => i > stepIndex && frame.subsequence3983View.event === eventName);
  const go = (label, eventName) => pictureReplayButton(label, next(eventName));
  host.innerHTML = '<section class="lookup-replay sr3983-viz">' +
    '<div class="sr3983-counts">' +
      stats(text('Không đổi', 'No replacement'), plain, 'plain') +
      stats(text('Tối đa 1 lần đổi', 'At most one replacement'), one, 'one') +
    '</div><section class="replay-card sr3983-board">' + target +
    sourceTrack('s · 0', plainPairs, false) + sourceTrack('s · ≤1', onePairs, true) + '</section>' +
    (step.final ? result && plain < s.length ? editArt : '' : compareArt || editArt) + resultArt +
    '<nav class="replay-controls">' + go(text('Chữ kế tiếp →', 'Next letter →'), 'scan') +
    go(text('Lần đổi tiếp →', 'Next replacement →'), 'replace') +
    go(text('Kết quả →', 'Result →'), 'done') + '</nav>' +
    pictureReplayExamples([text('Mẫu', 'Sample'), text('Cần đổi', 'Needs replacement'), text('Bỏ qua chữ thừa', 'Skip extra letters'),
      text('Không thể', 'Impossible')]) + '</section>';
  pictureReplayBind(host, [['cat', 'chat'], ['cat', 'cht'], ['axbc', 'arzzbwwc'], ['plane', 'apple']]
    .map(input => () => { $('arrInput').value = JSON.stringify(input); }));
}
