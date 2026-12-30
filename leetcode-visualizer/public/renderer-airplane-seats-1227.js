'use strict';

const airplaneChoices1227 = new WeakMap();

function renderAirplaneSeats1227(step) {
  const host = $('treeView');
  const tr = (vi, en) => lang === 'vi' ? vi : en;
  const { n, p_own, p_middle } = step.catalogLessonView.locals;
  const { phase } = step.airplane1227View;
  const cases = n === 1 ? ['own'] : n === 2 ? ['own','last'] : ['own','middle','last'];
  const suggested = ['middle','result'].includes(phase) && n > 2 ? 'middle' : 'own';
  const choice = cases.includes(airplaneChoices1227.get(step)) ? airplaneChoices1227.get(step) : suggested;
  const info = {
    own: { seat: 1, weight: '1/' + n, win: '1', label: tr('Ghế 1','Seat 1') },
    middle: { seat: 2, weight: (n-2) + '/' + n, win: '½', label: tr('Ghế giữa','Middle seat') },
    last: { seat: n, weight: '1/' + n, win: '0', label: tr('Ghế n','Seat n') },
  };
  function seat(number, passenger = '', tone = '') {
    return '<div class="as1227-seat ' + tone + '">' +
      '<svg viewBox="0 0 48 54" aria-hidden="true"><rect class="seat-back" x="8" y="3" width="32" height="34" rx="9"/>' +
      '<rect class="seat-base" x="5" y="30" width="38" height="15" rx="6"/>' +
      (passenger ? '<circle class="pass-head" cx="24" cy="13" r="6"/><path class="pass-body" d="M13 31 Q13 19 24 19 Q35 19 35 31 Z"/>' : '') +
      '</svg><b>' + (passenger || '·') + '</b><small>' + number + '</small></div>';
  }
  const visible = n <= 7 ? Array.from({length:n},(_,i)=>i+1) : [1,2,3,null,n-1,n];
  const cabin = visible.map(number => number == null
    ? '<div class="as1227-gap">···</div>'
    : seat(number, number === info[choice].seat ? 'P1' : '', number === info[choice].seat ? 'first' : number === n ? 'last' : '')).join('');
  const outcome = choice === 'middle'
    ? '<div class="as1227-split"><div>' + seat(n,'Pn','win') + '<strong>½ ✓</strong></div><span>↔</span><div>' +
      seat(1,'Pn','lose') + '<strong>½ ×</strong></div></div>'
    : '<div class="as1227-split"><div>' + seat(choice === 'own' ? n : 1,'Pn',choice === 'own' ? 'win' : 'lose') +
      '<strong>' + (choice === 'own' ? '✓' : '×') + '</strong></div></div>';
  const branches = cases.map(key =>
    '<button type="button" class="as1227-branch ' + key + (key === choice ? ' selected' : '') +
    '" data-as1227-case="' + key + '" aria-pressed="' + (key === choice) + '">' +
    '<small>' + info[key].label + '</small><b>' + info[key].weight + '</b><span>× ' + info[key].win + ' ' +
    tr('cơ hội thắng','win chance') + '</span></button>').join('');
  const fraction = n === 1 ? '1' : '1/' + n + ' + (' + (n-2) + '/' + n + ') × ½';
  const formula = phase === 'check' ? 'n = ' + n + ' · n == 1 ' + (n === 1 ? '✓' : '×') :
    phase === 'base' ? 'return 1.0' :
    phase === 'own' ? 'p_own = 1/' + n :
    phase === 'middle' ? 'p_middle = (' + n + ' − 2)/' + n :
    fraction + ' = 0.5';
  const samples = [1,2,4,8,100000];
  const jump = (label, at) => '<button type="button" data-as1227-jump="' + (at ?? '') + '"' +
    (at == null ? ' disabled' : '') + '>' + label + '</button>';
  host.innerHTML = '<div class="as1227" data-phase="' + phase + '">' +
    '<header class="as1227-head"><b>✈ ' + tr('Ghế máy bay','Airplane seats') + '</b><strong>n = ' + n + '</strong></header>' +
    '<section><header><b>' + tr('P1 chọn ghế','P1 picks a seat') + '</b><small>' + tr('Chọn nhánh để xem','Select a branch') +
    '</small></header><div class="as1227-branches">' + branches + '</div>' +
    '<div class="as1227-cabin">' + cabin + '</div></section>' +
    '<section><header><b>' + tr('Ghế của người cuối','Last passenger’s seat') + '</b><small>' +
    (choice === 'middle' ? tr('Hai ghế đối xứng','Two symmetric seats') : tr('Kết quả nhánh','Branch outcome')) +
    '</small></header>' + (choice === 'middle' ? '<div class="as1227-chain"><b>P2</b><span>→</span>' +
      (n > 3 ? '<b>…</b><span>→</span>' : '') + '<b>{1, n}</b></div>' : '') + outcome + '</section>' +
    '<div class="as1227-math">' + formula + '</div>' +
    (step.final ? '<div class="as1227-answer">✓ ' + tr('Xác suất','Probability') + ' <b>' + step.catalogLessonView.result + '</b></div>' : '') +
    '<nav class="as1227-nav">' + jump(tr('Làm lại','Restart'),0) +
    jump(tr('Dòng tiếp','Next line') + ' →',step.final ? null : stepIndex+1) +
    jump(tr('Kết quả','Result'),steps.length-1) + '</nav>' +
    '<nav class="as1227-nav as1227-examples">' + samples.map(value =>
      '<button type="button" data-as1227-example="' + value + '" aria-pressed="' + (value === n) + '">n = ' + value + '</button>').join('') +
    '</nav></div>';
  host.querySelectorAll('[data-as1227-case]').forEach(button => {
    button.onclick = () => {
      stopPlay();
      airplaneChoices1227.set(step, button.dataset.as1227Case);
      renderAirplaneSeats1227(step);
    };
  });
  host.querySelectorAll('[data-as1227-jump]').forEach(button => {
    button.onclick = () => {
      if (button.disabled || button.dataset.as1227Jump === '') return;
      stopPlay();
      stepIndex = Number(button.dataset.as1227Jump);
      renderStep();
    };
  });
  host.querySelectorAll('[data-as1227-example]').forEach(button => {
    button.onclick = () => {
      stopPlay();
      $('arrInput').value = JSON.stringify([Number(button.dataset.as1227Example)]);
      runViz();
    };
  });
  host.querySelectorAll('button').forEach(button => {
    button.onkeydown = event => {
      if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
    };
  });
}
