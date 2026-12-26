'use strict';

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
  const affects = (b, i) => [true, i % 2 === 0, i % 2 === 1, i % 3 === 1][b];
  const popcount = m => [0,1,2,3].reduce((sum,b) => sum + ((m >> b) & 1), 0);
  const valid = m => popcount(m) <= v.presses && (v.presses - popcount(m)) % 2 === 0;
  const jump = (label, at, cls = '', current = false) =>
    '<button type="button" class="' + cls + '" data-b672-jump="' + (at ?? '') + '"' +
    (at == null ? ' disabled' : '') + (current ? ' aria-current="step"' : '') + '>' + label + '</button>';
  const lamp = on => '<span class="bs672-lamp ' + (on == null ? 'pending' : on ? 'on' : 'off') + '" aria-hidden="true"></span>';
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
  const names = [tr('Tất cả','All'),tr('Chẵn','Even'),tr('Lẻ','Odd'),'1, 4, 7…'];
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
