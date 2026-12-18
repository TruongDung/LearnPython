'use strict';

function renderBeautifulSubarrays2588(step, selectedStart) {
  const host = $('treeView');
  const t = (vi, en) => lang === 'vi' ? vi : en;
  const { line, args: [nums], locals: x } = step.catalogLessonView;
  const { i, boundaries } = step.xor2588View;
  const samples = [
    [t('Mẫu 1','Sample 1'), [4,3,1,2,4]],
    [t('Mẫu 2','Sample 2'), [1,10,4]],
    [t('Trùng XOR','Repeated XOR'), [5,5,5,5]],
    [t('Toàn số 0','All zeros'), [0,0,0]],
  ];
  const right = boundaries.length - 1;
  const checking = line >= 9 && line <= 11;
  const starts = checking ? nums.flatMap((_, b) =>
    b < right && boundaries[b] === x.prefix ? [b] : []) : [];
  const left = starts.includes(selectedStart) ? selectedStart : starts[0];
  const hit = left != null;
  const height = Math.max(3, Math.max(...nums).toString(2).length);
  const digits = Math.max(...nums, ...boundaries).toString().length;
  const matched = (s) => s.codeLines[0] === 10 && s.catalogLessonView.locals.matches > 0;
  const next = steps.findIndex((s, at) => at > stepIndex && matched(s));

  // Two half-columns per number let XOR boundaries fall in the gaps.
  function board() {
    const slot = (pos, span = 2) => `grid-column:${pos} / span ${span}`;
    const row = (label, cells) => `<div class="bx-row"><small>${label}</small><div>${cells}</div></div>`;
    const inRange = p => p >= (left ?? 0) && p < right;
    const numbers = nums.map((num, p) =>
      `<div style="${slot(2*p+2)}" class="bx-num ${p === i ? 'current' : ''} ${hit && inRange(p) ? 'inside' : ''}">
        <small>${p === i ? 'i=' : ''}${p}</small><b>${num}</b></div>`
    ).join('');
    const bits = Array.from({ length: height }, (_, idx) => {
      const bit = height - idx - 1;
      let open = null;
      const cells = nums.map((num, p) => {
        const one = (num >> bit) & 1;
        let wire = '';
        if (one && inRange(p)) {
          if (open == null) open = p;
          else {
            wire = `<span class="bx-wire" style="${slot(2*open+3, 2*(p-open))}"></span>`;
            open = null;
          }
        }
        const tone = !inRange(p) ? 'dim' : one ? (hit ? 'good' : 'blue') : '';
        return `${wire}<b class="bx-bit ${tone} bit${one}" style="${slot(2*p+2)}">${one}</b>`;
      }).join('');
      return row(`2<sup>${bit}</sup>`, cells);
    }).join('');
    const nodes = Array.from({ length: nums.length + 1 }, (_, b) => {
      const active = hit && (b === left || b === right);
      const tone = active ? 'good' : b === right ? 'blue' : starts.includes(b) ? 'other' : '';
      const attrs = `class="bx-node ${tone}" style="${slot(2*b+1)}"`;
      return starts.length > 1 && starts.includes(b)
        ? `<button type="button" ${attrs} data-left="${b}" aria-pressed="${b === left}" aria-label="${t('Bắt đầu','Start')} ${b}">${boundaries[b]}</button>`
        : `<b ${attrs}>${boundaries[b] ?? '·'}</b>`;
    }).join('');
    const link = hit ? row('', `<span class="bx-link" style="${slot(2*left+2, 2*(right-left))}"></span>`) : '';
    return `<div class="bx-scroll"><div class="bx-board ${hit ? 'paired' : ''}" style="--cols:${2*(nums.length+1)};--half:${Math.max(22, 9+digits*5)}px">
      ${row('nums', numbers)}<div class="bx-bits">${bits}</div>
      <div class="bx-bottom">${row('XOR',nodes)}${link}</div>
    </div></div>`;
  }

  function equation() {
    if (step.final) return `return ${x.ans}`;
    if (line === 3) return 'ans = 0';
    if (line === 4) return 'XOR(∅) = 0';
    if (line === 5) return 'freq[0] = 1';
    if (i == null) return `ans = ${x.ans}`;
    if (line === 7) return `nums[${i}] = ${x.num}`;
    if (line === 8) return `${boundaries[i]} ⊕ ${x.num} = <b>${x.prefix}</b>`;
    if (line === 9) return `freq.get(${x.prefix}, 0) = <b>${x.matches}</b>`;
    if (line === 10) return `ans = ${x.ans - x.matches} + ${x.matches} = <b>${x.ans}</b>`;
    return `freq[${x.prefix}] = ${x.matches} + 1 = <b>${x.matches+1}</b>`;
  }

  function frequency() {
    const pairs = x.freq?.__pairs__ ?? [];
    const chips = pairs.map(([value, count]) =>
      `<span class="${value === x.prefix ? 'blue' : ''}">${value} <b>×${count}</b></span>`
    ).join('');
    return `<div class="bx-freq"><small>freq</small><div>${chips || '∅'}</div></div>`;
  }

  function results() {
    if (!x.ans) return `<div class="bx-empty">∅ · ${t('Không có đoạn XOR = 0','No zero-XOR subarrays')}</div>`;
    // Group by right endpoint so even 80 zeros need only 80 replay buttons.
    const rows = steps.flatMap((s, at) => {
      if (!matched(s)) return [];
      const { i: end, boundaries: values } = s.xor2588View;
      const start = values.indexOf(values.at(-1));
      const count = s.catalogLessonView.locals.matches;
      const bar = nums.map((num, p) =>
        `<b class="${p >= start && p <= end ? 'inside' : ''}">${num}</b>`
      ).join('');
      const label = count === 1 ? `[${start}…${end}]` : `i = ${end}`;
      return [pictureReplayButton(`<span>${label}</span><span class="bx-bar">${bar}</span><strong>+${count}</strong>`, at)];
    });
    return `<div class="bx-results">${rows.join('')}</div>`;
  }

  const interval = hit ? `<span class="good">[${left}…${i}] &nbsp; ${x.prefix} ⊕ ${x.prefix} = 0</span>` : '';
  const bitScroll = host.querySelector('.bx-scroll')?.scrollTop || 0;
  host.innerHTML = `<div class="tp-viz bx2588" data-line="${line}">
    <header><b>⊕ &nbsp;${t('XOR tiền tố','Prefix XOR')}</b><span>prefix = ${x.prefix ?? '·'}</span><strong>ans = ${x.ans}</strong></header>
    <section>
      ${board()}
      <div class="bx-math">${interval}<span>${equation()}</span></div>
      ${step.final ? results() : frequency()}
    </section>
    <nav class="bx-actions">
      ${pictureReplayButton(t('Làm lại','Restart'), 0)}
      ${pictureReplayButton(t('Dòng tiếp','Next line') + ' <kbd>F10</kbd>', step.final ? null : stepIndex + 1)}
      ${pictureReplayButton(t('Đoạn đẹp tiếp','Next match') + ' →', next)}
      ${pictureReplayButton(t('Kết quả','Result'), steps.length - 1, step.final)}
    </nav>
    ${pictureReplayExamples(samples.map(([name]) => name))}
  </div>`;
  pictureReplayBind(host, samples.map(([, sample]) => () => {
    stopPlay();
    $('arrInput').value = JSON.stringify([sample]);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((button, idx) => {
    button.setAttribute('aria-pressed', String(samples[idx][1].join() === nums.join()));
  });
  host.querySelectorAll('[data-left]').forEach(button => {
    button.onclick = () => {
      stopPlay();
      renderBeautifulSubarrays2588(step, Number(button.dataset.left));
    };
  });
  const boardScroll = host.querySelector('.bx-scroll');
  if (boardScroll && stepIndex > 0) boardScroll.scrollTop = bitScroll;
  for (const selector of ['.bx-num.current', '.bx-freq .blue']) {
    const target = host.querySelector(selector);
    if (!target) continue;
    const scroller = target.closest('.bx-scroll, .bx-freq > div');
    scroller.scrollLeft = target.offsetLeft - (scroller.clientWidth - target.offsetWidth) / 2;
  }
}
