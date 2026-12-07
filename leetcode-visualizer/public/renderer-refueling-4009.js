'use strict';

const rf4009T = (vi, en) => lang === 'vi' ? vi : en;
const rf4009Examples = [
  [[6, 8, 4, 6, 5], [16, 13], 'Cả 5 xe', 'All 5 cars'],
  [[10, 15], [12, 17], 'Không chờ', 'No wait'],
  [[3, 1, 2, 9], [6, 2], 'Dừng giữa chừng', 'Queue stops'],
  [[10, 5], [8, 8], 'Không đủ xăng', 'No fuel fit']
];
const rf4009Car = '<i class="rf4009-car" aria-hidden="true"></i>';

function rf4009Queue(v) {
  const active = v.index < v.demand.length ? v.index : null;
  return `<div class="rf4009-queue" aria-label="${rf4009T('Hàng xe và nhu cầu xăng', 'Queue and fuel demand')}">
    ${v.demand.map((amount, i) => {
      const stop = v.plan[i];
      let state = '';
      if (stop) state = 'pump-' + stop.pump;
      if (i === active) state = v.final ? 'blocked' : 'inspecting';
      return `<div class="rf4009-tile ${state}" data-car="${i}">
        <small>#${i}</small>${rf4009Car}<b>${amount}</b>
      </div>`;
    }).join('')}
  </div>`;
}

function rf4009Timeline(v) {
  // Keep a stable time scale so cars don't shift horizontally between steps.
  const horizon = v.demand.reduce((sum, amount) => sum + amount, 0);
  const pct = time => (100 * time / horizon).toFixed(4) + '%';
  const tracked = v.trial || (v.plan.length && v.scope === 'run'
    ? v.plan.reduce((a, b) => a.wait >= b.wait ? a : b)
    : null);
  const ticks = [...new Set([0, Math.round(horizon / 4), Math.round(horizon / 2), Math.round(horizon * 3 / 4), horizon])];
  return `<div class="rf4009-timeline" aria-label="${rf4009T('Mỗi thanh là thời gian bơm của một xe', 'Each bar is one car’s refueling time')}">
    <header><span>${rf4009T('Trục thời gian', 'Timeline')}</span><small>${rf4009T('giây', 'seconds')}</small></header>
    ${[0, 1].map(pump => {
      const stops = v.plan.filter(stop => stop.pump === pump);
      if (v.trial?.pump === pump) stops.push(v.trial);
      const head = v.focus === pump ? ' focused' : '';
      return `<div class="rf4009-lane pump-${pump}${head}">
        <div class="rf4009-lane-label"><b>${rf4009T('Vòi', 'Pump')} ${pump}</b>
          <span>${v.remaining[pump]}/${v.fuel[pump]} <small>${rf4009T('xăng', 'fuel')}</small></span>
          <i class="rf4009-fuel-meter" aria-hidden="true" style="--fill:${v.fuel[pump] ? 100 * v.remaining[pump] / v.fuel[pump] : 0}%"></i>
        </div>
        <div class="rf4009-track">
          <i class="rf4009-time-marker" style="left:${pct(tracked?.allowed ?? v.allowed)}"></i>
          ${stops.map(stop => `<div class="rf4009-stop${stop === v.trial ? ' preview' : ''}" data-stop="${stop.car}"
            style="left:${pct(stop.start)};width:${pct(stop.amount)}"
            title="#${stop.car} · ${stop.start} → ${stop.end} · ${rf4009T('chờ', 'wait')} ${stop.wait}s"><span>#${stop.car}</span></div>`).join('')}
          ${tracked?.pump === pump && tracked.wait
            ? `<i class="rf4009-wait-band" style="left:${pct(tracked.allowed)};width:${pct(tracked.wait)}"></i>`
            : ''}
        </div>
      </div>`;
    }).join('')}
    <div class="rf4009-axis">${ticks.map(t => `<span style="left:${pct(t)}">${t}</span>`).join('')}</div>
    ${tracked ? `<div class="rf4009-clock">
      <span>#${tracked.car} · ${rf4009T('được phép', 'allowed')} <b>${tracked.allowed}</b></span>
      <span>${rf4009T('bắt đầu', 'start')} <b>${tracked.start}</b></span>
      <strong>${rf4009T('chờ', 'wait')} ${tracked.wait}s</strong>
    </div>` : ''}
  </div>`;
}

function rf4009Choices(v) {
  const amount = v.demand[v.index];
  if (v.scope !== 'assign' || amount === undefined) return '';
  return `<div class="rf4009-choices">${[0, 1].map(pump => {
    const option = v.options[pump];
    let value = `<span class="rf4009-fuel-test">${v.remaining[pump]} ${v.remaining[pump] >= amount ? '≥' : '&lt;'} ${amount}</span>`;
    if (option?.blocked) value = `<strong class="tp-bad">${v.remaining[pump]} &lt; ${amount} · ✕</strong>`;
    else if (option?.score) value = `<strong>${option.score[0]} ${rf4009T('xe', 'cars')} · ${option.score[1]}s</strong>`;
    else if (option) value = `<strong>${rf4009T('chờ', 'wait')} ${option.wait}s</strong>`;
    return `<div class="rf4009-option pump-${pump}${v.focus === pump ? ' focused' : ''}">
      <small>${rf4009T('Thử vòi', 'Try pump')} ${pump}</small>
      ${value}${v.chosen === pump ? '<span class="rf4009-picked" aria-label="best">✓</span>' : ''}
    </div>`;
  }).join('')}</div>`;
}

function renderRefueling4009(step) {
  const v = step.refueling4009View;
  const host = $('treeView');
  const best = v.best;
  let caption = rf4009T('Nhiều xe hơn → chờ ít hơn', 'More cars → smaller maximum wait');
  if (v.final) caption = v.answer === -1
    ? rf4009T('Xe đầu tiên không bơm được', 'The first car cannot refuel')
    : rf4009T('Lịch bơm tối ưu', 'Optimal schedule');
  else if (v.action === 'check' && v.condition) caption = rf4009T('Thiếu xăng → bỏ vòi này', 'Insufficient fuel → skip this pump');
  else if (v.action === 'compare' || v.action === 'choose') caption = rf4009T('So số xe trước, rồi so chờ tối đa', 'Compare cars first, then maximum wait');
  else if (v.trial) caption = rf4009T('Bắt đầu khi xe được phép và vòi đã rảnh', 'Start once the car is allowed and the pump is free');

  const nav = [
    ['reset', rf4009T('Làm lại', 'Restart')],
    ['line', rf4009T('Dòng tiếp', 'Next line') + ' <kbd>F10</kbd>'],
    ['check', rf4009T('Thử vòi tiếp', 'Next pump')],
    ['compare', rf4009T('So nhánh tiếp', 'Next comparison')],
    ['result', rf4009T('Kết quả', 'Result')]
  ];
  host.innerHTML = `<section class="tp-viz lp-viz dpx-viz rf4009-viz" data-source-line="${v.line}">
    <header class="tp-head">
      <div><small>4009 · DP</small><h2>${rf4009T('Xe nào vào vòi nào?', 'Which car goes to which pump?')}</h2></div>
      <div class="tp-total${v.answer === -1 ? ' rf4009-failed' : ''}">
        <strong>${v.final ? v.answer : best ? best[0] : '–'}</strong>
        <span>${v.final ? rf4009T('đáp án', 'answer') : rf4009T('xe từ đây', 'cars from here')}</span>
      </div>
    </header>
    <div class="rf4009-caption">${caption}</div>
    ${rf4009Queue(v)}
    ${rf4009Timeline(v)}
    ${rf4009Choices(v)}
    ${best ? `<div class="rf4009-score">
      <span>${rf4009Car}<b>${best[0]}</b> ${rf4009T('xe', 'cars')}</span>
      ${best[0] ? `<span>◷ <b>${best[1]}s</b> ${rf4009T('chờ tối đa', 'max wait')}</span>` : ''}
    </div>` : ''}
    <div class="tp-debug">
      <header><b>${rf4009T('Dòng', 'Line')} ${v.line}</b>
        <small>${v.scope === 'assign' ? 'assign · i = ' + v.index + ' · ↳ ' + v.depth : 'run'}</small></header>
      <div><code>${escapeHtml(v.source)}</code>${v.condition === null ? '' : `<b class="${v.condition ? 'tp-good' : 'tp-bad'}">${v.condition ? 'True' : 'False'}</b>`}</div>
    </div>
    <nav class="tp-actions">${nav.map(([action, label]) => `<button type="button" data-rf4009-nav="${action}">${label}</button>`).join('')}</nav>
    <nav class="tp-presets">${rf4009Examples.map((example, index) =>
      `<button type="button" data-rf4009-example="${index}">${rf4009T(example[2], example[3])}</button>`).join('')}</nav>
  </section>`;

  host.querySelectorAll('[data-rf4009-nav]').forEach(button => button.addEventListener('click', () => {
    stopPlay();
    const action = button.dataset.rf4009Nav;
    const last = steps.length - 1;
    if (action === 'reset') stepIndex = 0;
    else if (action === 'line') stepIndex = Math.min(stepIndex + 1, last);
    else if (action === 'result') stepIndex = last;
    else {
      const next = steps.findIndex((s, i) => i > stepIndex && s.refueling4009View?.action === action);
      stepIndex = next >= 0 ? next : last;
    }
    renderStep();
  }));
  host.querySelectorAll('[data-rf4009-example]').forEach(button => button.addEventListener('click', () => {
    stopPlay();
    $('arrInput').value = JSON.stringify(rf4009Examples[Number(button.dataset.rf4009Example)].slice(0, 2));
    runViz();
  }));
  const queue = host.querySelector('.rf4009-queue'), car = queue?.querySelector('.inspecting');
  if (car) queue.scrollLeft = Math.max(0, car.offsetLeft + (car.offsetWidth - queue.clientWidth) / 2);
}
