'use strict';

function bitGameEscape(value) {
  return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}

function renderBulbSwitcher672(step) {
  const host = $('treeView');
  const x = step.catalogLessonView.locals;
  const v = step.bulbSwitcher672View;
  const tr = (vi,en) => lang === 'vi' ? vi : en;
  const count = Math.min(v.n || 0, 6);
  const mask = v.mask ?? 0;
  const chosen = Array.from({length:4}, (_,i)=>Boolean(mask & (1<<i)));
  const names = [
    [tr('Tất cả','All'),'∀'],
    [tr('Vị trí chẵn','Even'),'2'],
    [tr('Vị trí lẻ','Odd'),'1'],
    [tr('Mỗi thứ 3','Every 3'),'3'],
  ];
  const candidate = Array.from({length:count},(_,at)=>{
    const i=at+1;
    const effects=[true,i%2===0,i%2===1,i%3===1];
    const flips=effects.reduce((sum,on,b)=>sum+(chosen[b]&&on?1:0),0);
    return 1^(flips%2);
  });
  const bulbLine = candidate.map((on,i)=>`<div class="bg672-bulb ${on?'on':'off'} ${v.i===i+1?'active':''}"><span aria-hidden="true">${on?'💡':'⚫'}</span><small>${i+1}</small></div>`).join('');
  const states = v.states || [];
  const rows = states.map((state,i)=>{
    const key=state.join('');
    const target=v.firstSeen[key];
    return `<button type="button" class="bg672-state" data-replay-step="${target??''}" aria-label="${tr('Trạng thái','State')} ${i+1}"><small>#${i+1}</small><span>${state.map(bit=>bit?'💡':'⚫').join('')}</span></button>`;
  }).join('');
  const reason = v.phase==='skip'
    ? tr(`|mask| = ${v.used} · cần ≤ ${v.presses} và chẵn phần dư`, `|mask| = ${v.used} · need ≤ ${v.presses} with even remainder`)
    : v.phase==='accept' ? tr('✓ Tổ hợp dùng được','✓ Combination allowed')
    : v.phase==='save' ? tr(`set ${states.length} trạng thái`, `set has ${states.length} states`)
    : tr(`mask ${mask.toString(2).padStart(4,'0')} · ${v.used ?? '—'} công tắc`, `mask ${mask.toString(2).padStart(4,'0')} · ${v.used ?? '—'} switches`);
  host.innerHTML = `<div class="bg-picture bg672" data-phase="${v.phase}">
    <header class="bg-head"><b>💡 × ${v.n}</b><span>🔘 ${v.presses} ${tr('lượt','presses')}</span><strong>${states.length} ${tr('mẫu','states')}</strong></header>
    <div class="bg-switches">${names.map(([label,icon],i)=>`<div class="bg-switch ${chosen[i]?'selected':''}"><span>${chosen[i]?'●':'○'}</span><b>${icon}</b><small>${label}</small></div>`).join('')}</div>
    <div class="bg-bulbs">${bulbLine}</div>
    <div class="bg-caption">${reason}${v.n>6?` · ${tr('vẽ 6 bóng đại diện','showing 6 representative bulbs')}`:''}</div>
    <section class="bg-state-panel"><header><b>${tr('Trạng thái đã gặp','Seen states')}</b><span>${states.length} / 8</span></header><div class="bg-state-grid">${rows || `<small class="bg-empty">${tr('Chưa có trạng thái','No states yet')}</small>`}</div></section>
    ${step.final?`<div class="bg-answer">${tr('Có thể tạo','Reachable states')} <b>${step.catalogLessonView.result}</b> ${tr('trạng thái khác nhau','distinct states')}</div>`:''}
  </div>`;
  if (typeof pictureReplayBind === 'function') pictureReplayBind(host, []);
}

function renderChalkboardXor810(step) {
  const host = $('treeView');
  const v = step.chalkboardXor810View;
  const tr = (vi,en) => lang === 'vi' ? vi : en;
  const nums = v.nums || [];
  const width = Math.max(1,...nums.map(n=>Math.max(1,Number(n).toString(2).length)));
  const processed = v.phase==='xor' ? (v.index ?? -1)+1 : v.phase==='visit' ? (v.index ?? 0) : v.phase==='done'||v.phase==='result' ? nums.length : 0;
  const tiles = nums.map((num,i)=>`<div class="bg810-num ${i<processed?'done':''} ${i===v.index&&['visit','xor'].includes(v.phase)?'active':''}"><small>nums[${i}]</small><b>${num}</b><code>${Number(num).toString(2).padStart(width,'0')}</code>${i===v.index&&['visit','xor'].includes(v.phase)?'<em>↓</em>':''}</div>`).join('');
  const result = v.phase==='xor'||v.phase==='done'||v.phase==='result';
  const parity = nums.length%2===0;
  const wins = v.total===0 || parity;
  const decision = v.total===0
    ? tr('XOR = 0 → thắng','XOR = 0 → win')
    : parity ? tr('n chẵn → thắng','n even → win') : tr('XOR ≠ 0, n lẻ → thua','XOR ≠ 0, n odd → lose');
  const equation = v.phase==='xor' && v.value!=null
    ? `${v.total^v.value} ⊕ ${v.value} = ${v.total}`
    : `XOR = ${v.total}`;
  host.innerHTML = `<div class="bg-picture bg810" data-phase="${v.phase}">
    <header class="bg-head"><b>🎲 ${tr('Bảng số','Chalkboard')}</b><span>n = ${nums.length}</span><strong>${result?`XOR ${v.total}`:tr('đang tính','calculating')}</strong></header>
    <div class="bg810-board">${tiles}</div>
    <div class="bg810-fold"><span>${tr('Gộp các số','Fold values')}</span><b>${equation}</b></div>
    <div class="bg810-binary"><small>${tr('Bits','Bits')}</small>${Number(v.total).toString(2).padStart(width,'0').split('').map(bit=>`<i class="${bit==='1'?'one':''}">${bit}</i>`).join('')}</div>
    <div class="bg810-decision ${result?(wins?'win':'lose'):''}"><span>${result?(wins?'🏆':'🪨'):'⏳'}</span><b>${result?decision:tr('Đang XOR lần lượt','XOR each number in order')}</b></div>
    ${step.final?`<div class="bg-answer">${tr('Người đầu thắng?','First player wins?')} <b>${v.answer?'✅ True':'❌ False'}</b></div>`:''}
  </div>`;
}
