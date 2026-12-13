'use strict';

function renderCalculator224(step) {
  const host = $('treeView');
  const t = (vi, en) => lang === 'vi' ? vi : en;
  const { s, line, locals: v, branch, end, previousNum, previousResult, answer } = step.calculator224View;
  const { result, sign, num, stack = [] } = v;
  const focus = step.final || end ? s.length : v.i ?? -1;
  const op = value => value < 0 ? '−' : '+';
  const tone = depth => ['blue', 'purple', 'green'][depth % 3];
  const actions = [7, 11, 13, 18];
  const targets = [];
  let next = -1, nextGroup = -1;
  steps.forEach((frame, index) => {
    const f = frame.calculator224View;
    if ((f.line === 5 && !f.end) || actions.includes(f.line)) targets[f.locals.i] = index;
    if (index > stepIndex && next < 0 && actions.includes(f.line)) next = index;
    if (index > stepIndex && nextGroup < 0 && [13, 17, 18].includes(f.line)) nextGroup = index;
  });

  // Match the two ends of each group, keeping its color aligned with its stack depth.
  const pairs = [], opens = [], colors = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') opens.push(i);
    if (s[i] === ')') {
      const start = opens.pop();
      const depth = opens.length;
      colors[start] = colors[i] = tone(depth);
      pairs.push({ start, stop: i, depth });
    }
  }
  const arcs = pairs.map(({ start, stop, depth }) => `<span aria-hidden="true"
    class="bc-arc ${tone(depth)} ${start <= focus && focus <= stop ? 'inside' : ''}"
    style="left:calc(var(--cell) * ${start + 0.5});width:calc(var(--cell) * ${stop - start});height:${33 - 6 * Math.min(4, depth)}px"></span>`).join('');
  const tiles = Array.from(s, (ch, i) => `<button type="button" data-replay-step="${targets[i]}"
    class="${colors[i] || ''} ${i < focus ? 'past' : ''}" ${i === focus ? 'aria-current="step"' : ''}>
    <small>${i}</small><b>${ch === ' ' ? '␣' : ch === '-' ? '−' : ch}</b></button>`).join('');

  const register = (name, value, active) => `<div class="${active ? 'changed' : ''}">
    <small>${name}</small><b>${value}</b></div>`;
  const registers = register('result', result, [3, 9, 14, 18].includes(line)) +
    register('sign', op(sign) + '1', [3, 10, 14, 19].includes(line)) +
    register('num', num, [3, 7, 11, 19].includes(line));

  const pending = (total, factor, n) => `${total} ${op(factor)} ${n}`;
  const equals = value => ` = <strong>${value}</strong>`;
  const saved = (total, factor) => `${total} ${op(factor)} (□)`;
  function equation() {
    if (step.final) return `<small>return</small> ${num ? pending(result, sign, num) + equals(answer) : `<strong>${answer}</strong>`}`;
    if (end) return pending(result, sign, num);
    switch (line) {
      case 5: return `s[${v.i}] → <strong>${v.ch === ' ' ? '␣' : v.ch}</strong>`;
      case 6: case 8: case 12: case 15:
        return `${v.ch === ' ' ? '␣' : v.ch} ∈ ${{6:'0…9', 8:'{+, −}', 12:'{ ( }', 15:'{ ) }'}[line]}
          <strong class="${branch ? '' : 'miss'}">${branch ? '✓' : '×'}</strong>`;
      case 7: return `${previousNum} × 10 + ${v.ch}${equals(num)}`;
      case 9: return pending(previousResult, sign, num) + equals(result);
      case 10: case 11: return `${result} ${op(sign)} □`;
      case 13: return `${saved(result, sign)} ↓ stack`;
      case 14: return `( <strong>0</strong> + □ )`;
      case 16: return `(${pending(result, sign, num)})${equals(v.inner)}`;
      case 17: return `${v.outer} ${op(v.op)} (<strong>${v.inner}</strong>)`;
      case 18: case 19: return `${v.outer} ${op(v.op)} (${v.inner})${equals(result)}`;
      default: return pending(result, sign, num);
    }
  }
  const rows = stack.map(([total, factor], depth) => `<div class="bc-frame ${tone(depth)}">
    <small>#${depth + 1}</small><b>${saved(total, factor)}</b></div>`).reverse();
  const operation = line === 13 ? '↓ push' : line === 17 ? '↑ pop' : '';
  const examples = [
    [t('Ngoặc lồng', 'Nested'), '12-(5-(2+1))'],
    [t('Số âm', 'Negative'), '-(3-8)'],
    [t('Nhiều chữ số', 'Multiple digits'), '123 - 45 + 6'],
    ['LeetCode', '(1+(4+5+2)-3)+(6+8)'],
  ];
  host.innerHTML = `<section class="lookup-replay bc224" data-lesson="224" data-line="${line}">
    <nav class="replay-controls">
      ${pictureReplayButton(t('Phép tính tiếp →', 'Next operation →'), next)}
      ${pictureReplayButton(t('Ngoặc tiếp →', 'Next group step →'), nextGroup)}
      ${pictureReplayButton(t('Kết quả →', 'Result →'), steps.length - 1, step.final)}
    </nav>
    <div class="bc-scroll replay-scroll">
      <div class="bc-tape">${tiles}${arcs}</div>
    </div>
    <div class="bc-body">
      <section class="replay-card bc-work">
        <div class="bc-registers">${registers}</div>
        <div class="bc-equation ${step.final ? 'done' : ''}">${equation()}</div>
      </section>
      <section class="replay-card bc-stack">
        <header>stack [${stack.length}] <b>${operation}</b></header>
        <div class="bc-frames">${rows.join('') || '<span>∅</span>'}</div>
      </section>
    </div>
    ${pictureReplayExamples(examples.map(([name]) => name))}
  </section>`;
  pictureReplayBind(host, examples.map(([, input]) => () => { $('arrInput').value = input; }));
  const scroll = host.querySelector('.bc-scroll');
  const active = scroll.querySelector('[aria-current]');
  if (active) scroll.scrollLeft = active.offsetLeft + (active.offsetWidth - scroll.clientWidth) / 2;
  else if (focus === s.length) scroll.scrollLeft = scroll.scrollWidth;
}
