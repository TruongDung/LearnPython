'use strict';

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
