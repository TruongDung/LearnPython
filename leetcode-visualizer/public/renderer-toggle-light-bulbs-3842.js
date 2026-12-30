'use strict';

const bulbTimelines3842 = new WeakMap();

// The hint has its own bulb, so experimenting never changes the trace.
function bulbHintDemo3842(presses, tr) {
  const bit = presses % 2;
  const previous = 1 - bit;
  const equation = presses === 0 ? 'st[x] = 0' : previous + ' ^ 1 = ' + bit;
  return '<span class="lb3842-hint-lamp ' + (bit ? 'lit' : '') + '" aria-hidden="true">' + bit + '</span>' +
    '<div><b>' + equation + '</b><small>' + tr('Số lần bấm', 'Presses') + ' ' + presses + ' · ' +
    (bit ? tr('Lẻ → sáng', 'Odd → on') : tr('Chẵn → tắt', 'Even → off')) + '</small></div>';
}

function bulbHintMarkup3842(tr) {
  return '<div class="lb3842 lb3842-hint">' +
    '<button type="button" class="lb3842-hint-toggle" data-b3842-hint aria-expanded="false">💡 Hint</button>' +
    '<div class="lb3842-hint-body" hidden>' +
    '<strong>' + tr('Vì sao dùng XOR?', 'Why XOR?') + '</strong>' +
    '<p>' + tr('Mỗi lần bấm, bóng đổi 0 ↔ 1. XOR với 1 làm đúng việc đó.',
      'Each press flips 0 ↔ 1. XOR with 1 does exactly that.') + '</p>' +
    '<div class="lb3842-hint-rules"><span>0 ^ 1 = <b>1</b> 💡</span><span>1 ^ 1 = <b>0</b> ◯</span></div>' +
    '<code>st[x] ^= 1</code>' +
    '<div class="lb3842-hint-demo" data-b3842-demo aria-live="polite"></div>' +
    '<div class="lb3842-hint-actions"><button type="button" data-b3842-press>' + tr('Bấm bóng thử', 'Try a press') +
    '</button><button type="button" data-b3842-reset>' + tr('Đặt lại', 'Reset') + '</button></div>' +
    '<p>' + tr('Hai lần bấm triệt tiêu nhau. Lẻ lần thì sáng, chẵn lần thì tắt.',
      'Two presses cancel. Odd counts leave the bulb on, even counts leave it off.') + '</p>' +
    '</div></div>';
}

function bindBulbHint3842(host, tr) {
  const hint = host.querySelector('.lb3842-hint');
  const toggle = hint.querySelector('[data-b3842-hint]');
  const body = hint.querySelector('.lb3842-hint-body');
  const demo = hint.querySelector('[data-b3842-demo]');
  const state = host.bulbHint3842 || (host.bulbHint3842 = { open: false, presses: 0 });
  const update = () => {
    toggle.setAttribute('aria-expanded', String(state.open));
    body.hidden = !state.open;
    demo.innerHTML = bulbHintDemo3842(state.presses, tr);
  };
  hint.onkeydown = event => {
    if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
  };
  toggle.onclick = () => { state.open = !state.open; update(); };
  hint.querySelector('[data-b3842-press]').onclick = () => { state.presses++; update(); };
  hint.querySelector('[data-b3842-reset]').onclick = () => { state.presses = 0; update(); };
  update();
}

function renderBulbHint3842() {
  const host = $('problemHint');
  host.querySelector('.lb3842-hint')?.remove();
  if (Number(currentProblemId) !== 3842) return;
  const tr = (vi, en) => lang === 'vi' ? vi : en;
  host.insertAdjacentHTML('beforeend', bulbHintMarkup3842(tr));
  bindBulbHint3842(host, tr);
}

// On first selection the renderer loads after the problem description.
if (typeof registerProblemHint === 'function') registerProblemHint(3842, renderBulbHint3842);

function bulbStops3842(timeline) {
  if (bulbTimelines3842.has(timeline)) return bulbTimelines3842.get(timeline);
  const toggles = [], byBulb = new Map(), scans = new Map(), adds = new Map();
  timeline.forEach((frame, at) => {
    const v = frame.bulb3842View;
    if (!v) return;
    if (v.phase === 'toggle') {
      toggles[v.inputIndex] = at;
      if (!byBulb.has(v.bulb)) byBulb.set(v.bulb, []);
      byBulb.get(v.bulb).push(at);
    }
    if (v.phase === 'check') scans.set(v.bulb, at);
    if (v.phase === 'add') adds.set(v.bulb, at);
  });
  const stops = { toggles, byBulb, scans, adds };
  bulbTimelines3842.set(timeline, stops);
  return stops;
}

function renderToggleLightBulbs3842(step) {
  const host = $('treeView');
  const tr = (vi, en) => lang === 'vi' ? vi : en;
  const v = step.bulb3842View;
  const { bulbs, st, answer } = step.catalogLessonView.locals;
  const state = st || [];
  const output = answer || [];
  const { toggles, byBulb, scans, adds } = bulbStops3842(steps);
  const scanning = ['scan','check','add','scanDone','result'].includes(v.phase);
  const lamp = (on) => '<span class="lb3842-lamp ' + (on ? 'lit' : '') + '" aria-hidden="true"></span>';
  const jump = (label, target, active = false) =>
    '<button type="button" data-b3842-jump="' + (target ?? '') + '"' +
    (target == null ? ' disabled' : '') + (active ? ' aria-current="step"' : '') + '>' + label + '</button>';

  const input = bulbs.map((number, index) => {
    const active = v.inputIndex === index;
    const done = index < v.processed;
    return '<button type="button" class="lb3842-input ' + (active ? 'active' : done ? 'done' : '') +
      '" data-b3842-jump="' + toggles[index] + '" aria-label="bulbs[' + index + '] = ' + number + '">' +
      '<small>' + index + '</small><b>' + number + '</b></button>';
  }).join('');

  const grid = Array.from({ length: 100 }, (_, index) => {
    const number = index + 1, on = Boolean(state[number]);
    const active = v.bulb === number;
    const checked = scanning && (v.phase === 'scanDone' || v.phase === 'result' ||
      (v.bulb != null && number < v.bulb) || (number === v.bulb && ['check','add'].includes(v.phase)));
    const visits = byBulb.get(number) || [];
    const target = scanning ? scans.get(number) : visits.filter(at => at <= stepIndex).at(-1) ?? visits[0];
    const cls = [on ? 'on' : 'off', active ? 'active' : '', checked ? 'checked' : ''].join(' ');
    return '<button type="button" class="lb3842-cell ' + cls + '" data-b3842-jump="' + (target ?? '') + '"' +
      (target == null ? ' disabled' : '') + ' aria-label="' + tr('Bóng ', 'Bulb ') + number +
      ', ' + (on ? tr('sáng','on') : tr('tắt','off')) + '">' + lamp(on) + '<b>' + number + '</b></button>';
  }).join('');

  const onCount = state.slice(1,101).filter(Boolean).length;
  const number = v.bulb;
  let equation = 'st = [0] × 101';
  if (v.phase === 'read') equation = 'x = ' + number;
  if (v.phase === 'toggle') equation = 'st[' + number + '] : ' + (1 - state[number]) + ' → ' + state[number];
  if (v.phase === 'answer') equation = 'answer = []';
  if (v.phase === 'scan') equation = 'i = ' + number;
  if (v.phase === 'check') equation = 'st[' + number + '] = ' + state[number] + (state[number] ? ' ✓' : ' ×');
  if (v.phase === 'add') equation = 'answer.append(' + number + ')';
  if (v.phase === 'readDone') equation = '✓ ' + bulbs.length + ' / ' + bulbs.length;
  if (v.phase === 'scanDone') equation = '✓ 100 / 100';
  if (v.phase === 'result') equation = 'return [' + output.join(', ') + ']';

  const result = output.map(n => jump(lamp(true) + '<b>' + n + '</b>', adds.get(n))).join('');
  const nextToggle = toggles.find(at => at > stepIndex);
  const nextLit = [...adds.values()].find(at => at > stepIndex);
  const examples = [
    [tr('Lặp bóng','Repeated'), [10,30,20,10]],
    [tr('Tắt hết','All off'), [100,100]],
    [tr('Sáng cả','All on'), [1,2,3,4]],
    [tr('Đảo nhiều','Multiple flips'), [2,2,2,5,5,8]],
  ];
  host.innerHTML = '<div class="lb3842" data-phase="' + v.phase + '">' +
    '<header class="lb3842-head"><b>💡 ' + tr('Bóng sáng','Lit bulbs') + '</b><strong>' + onCount +
    ' / 100</strong><small>' + tr('Lượt bấm','Toggles') + ' ' + v.processed + '/' + bulbs.length + '</small></header>' +
    '<section><header><b>bulbs</b><small>' + tr('Thứ tự bấm','Toggle order') + '</small></header>' +
    '<div class="lb3842-inputs">' + input + '</div></section>' +
    '<section><header><b>' + tr('Bảng đèn','Bulb board') + '</b><span class="lb3842-key"><i></i> 0 <i class="lit"></i> 1</span></header>' +
    '<div class="lb3842-grid">' + grid + '</div></section>' +
    '<div class="lb3842-math">' + equation + '</div>' +
    '<section><header><b>answer</b><small>' + tr('Bóng đã chọn','Collected bulbs') + '</small></header>' +
    '<div class="lb3842-output">' + (result || '<small>∅</small>') + '</div></section>' +
    '<nav class="lb3842-nav">' + jump(tr('Làm lại','Restart'),0) +
    jump(tr('Dòng tiếp','Next line') + ' →',step.final ? null : stepIndex+1) +
    jump(tr('Bấm tiếp','Next toggle'),nextToggle) + jump(tr('Thêm tiếp','Next add'),nextLit) +
    jump(tr('Kết quả','Result'),steps.length-1,step.final) + '</nav>' +
    '<nav class="lb3842-nav lb3842-examples">' + examples.map(([label],i) =>
      '<button type="button" data-b3842-example="' + i + '">' + label + '</button>').join('') + '</nav></div>';

  host.querySelectorAll('[data-b3842-jump]').forEach(button => {
    button.onclick = () => {
      if (button.disabled || button.dataset.b3842Jump === '') return;
      stopPlay();
      stepIndex = Number(button.dataset.b3842Jump);
      renderStep();
    };
  });
  host.querySelectorAll('[data-b3842-example]').forEach(button => {
    button.onclick = () => {
      stopPlay();
      $('arrInput').value = JSON.stringify([examples[Number(button.dataset.b3842Example)][1]]);
      runViz();
    };
  });
  host.querySelectorAll('button').forEach(button => {
    button.onkeydown = event => {
      if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
    };
  });
}
