'use strict';

function renderKSumPairs1679(step) {
  const host = $('treeView');
  const tr = (vi,en) => lang === 'vi' ? vi : en;
  const { args:[nums,k], line, locals:x, branch } = step.catalogLessonView;
  const { i, partner, pairs, waiting } = step.pairs1679View;
  const samples = [
    [tr('Mẫu 1','Sample 1'), [[1,2,3,4],5]],
    [tr('Mẫu 2','Sample 2'), [[3,1,3,4,3],6]],
    [tr('Hai cặp trùng','Two equal pairs'), [[2,2,2,2,2],4]],
    [tr('Không có cặp','No match'), [[1,3,5],7]],
  ];
  const next = steps.findIndex((s,at) => at > stepIndex && s.codeLines[0] === 10);
  const targets = steps.flatMap((s,at) => s.codeLines[0] === 6 && s.catalogLessonView.branch ? [at] : []);
  const used = new Set();
  const paths = pairs.map(({ left,right,at }) => {
    used.add(left);
    used.add(right);
    targets[left] = targets[right] = at;
    return [left,right];
  });
  if (partner !== null && line < 10) paths.push([partner,i]);
  const queued = new Set(waiting.flat());
  const slot = Math.max(51, Math.max(...nums).toString().length * 10 + 14);
  const cells = nums.map((num,pos) => {
    const tone = pos === partner || pos === i && partner !== null ? 'match' :
      pos === i ? 'active' : used.has(pos) ? 'used' : queued.has(pos) ? 'queued' : '';
    return `<button type="button" data-replay-step="${targets[pos]}" class="${tone}" aria-label="nums[${pos}] = ${num}">
      <b>${num}</b><small>${pos === i ? 'i=' : ''}${pos}</small></button>`;
  }).join('');
  const arcs = paths.map(([left,right]) => {
    const a = 24+left*48, b = 24+right*48, y = 42-37*(right-left)/nums.length;
    return `<path class="${right === i ? 'match' : ''}" d="M${a} 58 V${y+6} Q${a} ${y} ${a+6} ${y} H${b-6} Q${b} ${y} ${b} ${y+6} V58"/>`;
  }).join('');
  const queue = waiting.map(indices => {
    const value = nums[indices[0]];
    return `<span class="${indices.includes(partner)?'match':''}">${value} × ${indices.length}<small>[${indices.join(', ')}]</small></span>`;
  }).join('');
  const completed = pairs.map(({left,right,at}) => pictureReplayButton(
    `<small>[${left}, ${right}]</small> ${nums[left]} + ${nums[right]}`, at, right === i
  )).join('');
  const count = value => waiting.find(ids => nums[ids[0]] === value)?.length || 0;
  function equation() {
    if (step.final) return 'return ' + x.answer;
    if (line === 3) return 'waiting = {}';
    if (line === 4 || i === null) return 'answer = ' + x.answer;
    if (line === 6) return `nums[${i}] = ${x.value}`;
    if (line === 7) return `other = ${k} − ${x.value} = ${x.other}`;
    if (line === 8) return `waiting.get(${x.other}, 0) = ${count(x.other)} ${branch?'✓':'✕'}`;
    if (line === 9) return `waiting[${x.other}] &nbsp; ${count(x.other)+1} → ${count(x.other)}`;
    if (line === 10) return `answer &nbsp; ${x.answer-1} → ${x.answer}`;
    return `waiting[${x.value}] &nbsp; ${count(x.value)-1} → ${count(x.value)}`;
  }
  const focus = i !== null && line >= 7
    ? `<strong>${x.value}</strong> + <strong class="${partner===null?'missing':'match'}">${x.other}</strong> = ${k}`
    : `<strong>?</strong> + <strong>?</strong> = ${k}`;
  host.innerHTML = `<div class="tp-viz ks1679" data-line="${line}">
    <header><b>k = ${k}</b><strong>answer = ${x.answer ?? '·'}</strong></header>
    <section>
      <div class="ks-scroll"><div class="ks-track" style="min-width:${nums.length*slot}px">
        <svg aria-hidden="true" viewBox="0 0 ${48*nums.length} 60" preserveAspectRatio="none">${arcs}</svg>
        <div>${cells}</div>
      </div></div>
      <div class="ks-focus">${step.final ? `✓ &nbsp; ${x.answer} ${tr('cặp','pair(s)')}` : focus}</div>
      <div class="ks-math">${equation()}</div>
      <div class="ks-row"><small>waiting</small><div>${queue || '∅'}</div></div>
      <div class="ks-row"><small>${tr('Đã ghép','Pairs')}</small><div>${completed || '∅'}</div></div>
    </section>
    <nav>
      ${pictureReplayButton(tr('Làm lại','Restart'),0)}
      ${pictureReplayButton(tr('Dòng tiếp','Next line')+' <kbd>F10</kbd>',step.final?null:stepIndex+1)}
      ${pictureReplayButton(tr('Cặp tiếp','Next pair')+' →',next)}
      ${pictureReplayButton(tr('Kết quả','Result'),steps.length-1,step.final)}
    </nav>
    ${pictureReplayExamples(samples.map(([label])=>label))}
  </div>`;
  pictureReplayBind(host,samples.map(([,args])=>()=>{
    stopPlay();
    $('arrInput').value = JSON.stringify(args);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((button,idx)=>{
    button.setAttribute('aria-pressed',String(JSON.stringify(samples[idx][1])===JSON.stringify([nums,k])));
  });
  const scroll = host.querySelector('.ks-scroll');
  if (scroll && i !== null) scroll.scrollLeft = (i+0.5)*slot - scroll.clientWidth/2;
  const row = host.querySelector('.ks-row:last-child > div');
  if (row) row.scrollLeft = row.scrollWidth;
}
