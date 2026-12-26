'use strict';

function bulbAffected672(b, i) {
  return [true, i % 2 === 0, i % 2 === 1, i % 3 === 1][b];
}

function bulbNames672(tr) {
  return [tr('Tất cả','All'), tr('Chẵn','Even'), tr('Lẻ','Odd'), '1, 4, 7…'];
}

function bulbLamp672(on) {
  return '<span class="bs672-lamp ' + (on == null ? 'pending' : on ? 'on' : 'off') + '" aria-hidden="true"></span>';
}

// Keep the example separate from the user's input and debugger.
function bulbHintDemo672(counts) {
  const bits = counts.map(count => count % 2);
  const mask = bits.slice().reverse().join('');
  const used = bits.reduce((sum, bit) => sum + bit, 0);
  const presses = counts.reduce((sum, count) => sum + count, 0);
  const bulbs = Array.from({ length: 12 }, (_, i) =>
    bits.reduce((on, bit, b) => on ^ (bit && bulbAffected672(b, i + 1) ? 1 : 0), 1));
  return { mask, used, presses, bulbs };
}

function renderBulbHint672() {
  const host = $('problemHint');
  host.querySelector('.bs672-hint')?.remove();
  if (Number(currentProblemId) !== 672) return;
  const tr = (vi, en) => lang === 'vi' ? vi : en;
  const state = host.bulbHint672 ??= { open: false, counts: [0, 0, 0, 0] };
  const buttons = bulbNames672(tr).map((name, b) =>
    '<button type="button" data-b672-press="' + b + '"><b>B' + (b + 1) + '</b>' +
    '<span>' + name + '</span><small></small></button>').join('');
  host.insertAdjacentHTML('beforeend',
    '<div class="bs672 bs672-hint">' +
    '<button type="button" class="bs672-hint-toggle" aria-controls="bs672-hint-body">💡 Hint</button>' +
    '<div id="bs672-hint-body" hidden>' +
    '<strong>' + tr('Vì sao chỉ cần 16 tổ hợp và 6 bóng?', 'Why only 16 masks and 6 bulbs?') + '</strong>' +
    '<p>' + tr('Thử bấm B2 hai lần. Các bóng chẵn tắt rồi sáng lại vì XOR với 1 hai lần trả về giá trị ban đầu.',
      'Try B2 twice. The even bulbs turn off, then back on. XOR with 1 twice restores the original bit.') + '</p>' +
    '<div class="bs672-hint-buttons">' + buttons + '</div>' +
    '<div class="bs672-hint-lights"></div>' +
    '<div class="bs672-hint-stats" aria-live="polite"></div>' +
    '<p>' + tr('Mỗi nút chỉ cần 1 bit (chẵn = 0, lẻ = 1). Bốn nút cho 2⁴ = 16 tổ hợp.',
      'Each button needs one bit (even = 0, odd = 1). Four buttons give 2⁴ = 16 masks.') + '</p>' +
    '<p>' + tr('Mỗi bit 1 cần một lượt bấm. Các lượt còn lại phải ghép được thành từng cặp trên cùng nút.',
      'Each 1 needs one press. All remaining presses must come in pairs on the same button.') + '</p>' +
    '<p>' + tr('Chẵn/lẻ lặp sau 2 bóng, B4 lặp sau 3. Vì vậy bóng 7–12 luôn giống bóng 1–6.',
      'Even and odd repeat every 2 bulbs, B4 every 3. So bulbs 7–12 always match bulbs 1–6.') + '</p>' +
    '<button type="button" data-b672-reset>' + tr('Đặt lại','Reset') + '</button></div></div>');
  const hint = host.querySelector('.bs672-hint');
  const toggle = hint.querySelector('.bs672-hint-toggle');
  const body = hint.querySelector('#bs672-hint-body');
  const switches = hint.querySelectorAll('[data-b672-press]');
  const update = () => {
    const { mask, used, presses, bulbs } = bulbHintDemo672(state.counts);
    toggle.setAttribute('aria-expanded', String(state.open));
    body.hidden = !state.open;
    switches.forEach((button, b) => {
      button.querySelector('small').textContent = '×' + state.counts[b];
      button.classList.toggle('odd', state.counts[b] % 2 === 1);
    });
    hint.querySelector('.bs672-hint-lights').innerHTML = [0, 6].map(start =>
      '<div>' + bulbs.slice(start, start + 6).map((on, i) =>
        '<span aria-label="' + tr('Bóng ', 'Bulb ') + (start + i + 1) + ' ' +
        (on ? tr('sáng', 'on') : tr('tắt', 'off')) + '">' + bulbLamp672(on) +
        '<small>' + (start + i + 1) + '</small></span>').join('') + '</div>').join('');
    hint.querySelector('.bs672-hint-stats').innerHTML =
      '<b>B4 B3 B2 B1 → ' + mask + '</b><span>presses = ' + presses + ' · used = ' + used + '</span>';
  };
  toggle.onclick = () => { state.open = !state.open; update(); };
  switches.forEach((button, b) => {
    button.onclick = () => { state.counts[b]++; update(); };
  });
  hint.querySelector('[data-b672-reset]').onclick = () => { state.counts.fill(0); update(); };
  hint.onkeydown = event => {
    if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
  };
  update();
}

if (typeof registerProblemHint === 'function') registerProblemHint(672, renderBulbHint672);

const bulbSwitcherStops672 = new WeakMap();
function bulbMaskStops672(timeline) {
  if (bulbSwitcherStops672.has(timeline)) return bulbSwitcherStops672.get(timeline);
  const masks = new Map(), saves = [];
  timeline.forEach((frame, at) => {
    const v = frame.bulbSwitcher672View;
    if (v?.phase === 'mask') masks.set(v.mask, at);
    if (v?.phase === 'save' && v.fresh) saves.push(at);
  });
  const stops = { masks, saves };
  bulbSwitcherStops672.set(timeline, stops);
  return stops;
}

function renderBulbSwitcher672(step) {
  const host = $('treeView');
  const tr = (vi, en) => lang === 'vi' ? vi : en;
  const v = step.bulbSwitcher672View;
  const { masks, saves } = bulbMaskStops672(steps);
  const count = Math.min(v.n, 6);
  const mask = v.mask;
  const bits = Array.from({length:4}, (_,b) => mask != null && Boolean(mask & (1 << b)));
  const affects = bulbAffected672;
  const popcount = m => [0,1,2,3].reduce((sum,b) => sum + ((m >> b) & 1), 0);
  const valid = m => popcount(m) <= v.presses && (v.presses - popcount(m)) % 2 === 0;
  const jump = (label, at, cls = '', current = false) =>
    '<button type="button" class="' + cls + '" data-b672-jump="' + (at ?? '') + '"' +
    (at == null ? ' disabled' : '') + (current ? ' aria-current="step"' : '') + '>' + label + '</button>';
  const lamp = bulbLamp672;
  const inPattern = ['start','bulb','flips','on','button','check','flip','buttonsDone','append','bulbsDone','save'].includes(v.phase);
  const stored = inPattern ? v.bulbs : [];
  const lamps = Array.from({length:count}, (_,p) => {
    const i = p + 1;
    const active = v.bulb === i;
    const value = p < stored.length ? stored[p] : active ? v.on : null;
    return '<div class="bs672-bulb ' + (active ? 'active ' : '') + (p < stored.length ? 'recorded' : '') +
      '" aria-label="' + tr('Bóng ', 'Bulb ') + i + ', ' + (value == null ? tr('chờ','pending') : value) + '">' +
      lamp(value) + '<b>' + i + '</b><small>' + (value == null ? '·' : value) + '</small></div>';
  }).join('');
  const names = bulbNames672(tr);
  const matrix = names.map((name,b) => {
    const cells = Array.from({length:count}, (_,p) => {
      const i = p + 1, hit = affects(b,i), active = v.bulb === i;
      return '<span class="bs672-hit ' + (hit ? 'hit ' : '') + (bits[b] && hit ? 'selected ' : '') +
        (active ? 'column ' : '') + '" aria-label="' + i + ': ' + (hit ? '1' : '0') + '">' + (hit ? '●' : '·') + '</span>';
    }).join('');
    return '<div class="bs672-matrix-row b' + b + ' ' + (bits[b] ? 'chosen ' : '') + (v.button === b ? 'current' : '') +
      '"><div class="bs672-switch"><b>B' + (b+1) + '</b><small>' + name + '</small><i>' + (bits[b] ? '●' : '○') +
      '</i></div>' + cells + '</div>';
  }).join('');
  const masksHtml = Array.from({length:16}, (_,m) =>
    jump(m.toString(2).padStart(4,'0'), masks.get(m), 'bs672-mask ' + (valid(m) ? 'valid ' : 'invalid ') + (mask === m ? 'selected' : ''), mask === m)
  ).join('');
  const states = v.states.map(state => {
    const key = state.join('');
    return jump(state.map(lamp).join('') + '<small>' + key + '</small>', v.firstSeen[key],
      'bs672-state ' + (v.phase === 'save' && key === v.bulbs.join('') ? 'current' : ''));
  }).join('');
  let formula = 'states = ∅';
  switch (v.phase) {
    case 'mask': formula = 'mask = ' + mask.toString(2).padStart(4,'0'); break;
    case 'used': formula = 'used = popcount(' + mask.toString(2).padStart(4,'0') + ') = ' + v.used; break;
    case 'valid': formula = v.used + ' ≤ ' + v.presses + ' · (' + v.presses + ' − ' + v.used + ') % 2 = 0 ✓'; break;
    case 'skip': formula = v.used > v.presses ? v.used + ' > ' + v.presses + ' ×' :
      '(' + v.presses + ' − ' + v.used + ') % 2 = 1 ×'; break;
    case 'start': formula = 'bulbs = []'; break;
    case 'bulb': formula = 'i = ' + v.bulb; break;
    case 'flips': formula = 'flips = [' + Array.from({length:4},(_,b)=>Number(affects(b,v.bulb))).join(', ') + ']'; break;
    case 'on': formula = 'on = 1'; break;
    case 'button': formula = 'b = ' + v.button; break;
    case 'check': formula = 'B' + (v.button+1) + ' · ' + (bits[v.button] ? '1' : '0') + ' ∧ ' +
      Number(affects(v.button,v.bulb)) + (v.affects ? ' → ✓' : ' → ×'); break;
    case 'flip': formula = 'on = ' + (1-v.on) + ' → ' + v.on; break;
    case 'buttonsDone': formula = 'on = ' + v.on; break;
    case 'append': formula = 'bulbs = [' + v.bulbs.join(', ') + ']'; break;
    case 'bulbsDone': formula = '[' + v.bulbs.join(', ') + ']'; break;
    case 'save': formula = (v.fresh ? tr('Thêm','Add') : tr('Trùng','Duplicate')) + ' [' + v.bulbs.join(', ') + ']'; break;
    case 'done': case 'result': formula = 'len(states) = ' + v.states.length; break;
  }
  const nextMask = [...masks.values()].find(at => at > stepIndex);
  const nextSave = saves.find(at => at > stepIndex);
  const samples = [[1,0],[1,1],[2,1],[3,1],[6,2],[10,3],[1000,1000]];
  host.innerHTML = '<div class="bs672" data-phase="' + v.phase + '">' +
    '<header class="bs672-head"><b>💡 n = ' + v.n + '</b><span>↻ ' + tr('Lượt bấm','Presses') + ' ' + v.presses +
    '</span><strong>' + v.states.length + ' ' + tr('mẫu','states') + '</strong></header>' +
    '<section><header><b>' + tr('Tổ hợp nút','Button masks') + '</b><small>B4 B3 B2 B1</small></header>' +
    '<div class="bs672-masks">' + masksHtml + '</div></section>' +
    '<section><header><b>' + tr('Nút tác động bóng','Button effects') + '</b><small>● ' + tr('đảo','flip') +
    (v.n > 6 ? ' · ' + tr('lặp mỗi 6 bóng','repeats every 6 bulbs') : '') + '</small></header>' +
    '<div class="bs672-matrix" style="--cols:' + count + '"><div class="bs672-matrix-head"><span></span>' +
    Array.from({length:count},(_,p)=>'<b>' + (p+1) + '</b>').join('') + '</div>' + matrix + '</div></section>' +
    '<section><header><b>' + tr('Dãy đang tính','Current pattern') + '</b><small>1 = ' + tr('sáng','on') +
    ' · 0 = ' + tr('tắt','off') + '</small></header><div class="bs672-lamps">' + lamps + '</div></section>' +
    '<div class="bs672-math">' + formula + '</div>' +
    '<section><header><b>states</b><strong>' + v.states.length + '</strong></header><div class="bs672-states">' +
    (states || '<small>∅</small>') + '</div></section>' +
    (step.final ? '<div class="bs672-result">✓ ' + tr('Số trạng thái','Distinct states') + ' <b>' + step.catalogLessonView.result + '</b></div>' : '') +
    '<nav class="bs672-nav">' + jump(tr('Làm lại','Restart'),0) +
    jump(tr('Dòng tiếp','Next line') + ' →',step.final ? null : stepIndex+1) +
    jump(tr('Tổ hợp tiếp','Next mask'),nextMask) + jump(tr('Mẫu mới','Next state'),nextSave) +
    jump(tr('Kết quả','Result'),steps.length-1) + '</nav>' +
    '<nav class="bs672-nav bs672-examples">' + samples.map(([n,p],i) =>
      '<button type="button" data-b672-example="' + i + '">n=' + n + ' · ' + tr('bấm','press') + '=' + p + '</button>').join('') +
    '</nav></div>';
  host.querySelectorAll('[data-b672-jump]').forEach(button => {
    button.onclick = () => {
      if (button.disabled || button.dataset.b672Jump === '') return;
      stopPlay();
      stepIndex = Number(button.dataset.b672Jump);
      renderStep();
    };
  });
  host.querySelectorAll('[data-b672-example]').forEach(button => {
    button.onclick = () => {
      stopPlay();
      $('arrInput').value = JSON.stringify(samples[Number(button.dataset.b672Example)]);
      runViz();
    };
  });
  host.querySelectorAll('button').forEach(button => {
    button.onkeydown = event => {
      if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
    };
  });
}
