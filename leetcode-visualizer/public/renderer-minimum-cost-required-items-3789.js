'use strict';

function renderMinimumCost3789View(step) {
  const v = step.cost3789View;
  const host = $('treeView');
  const t = (vi, en) => lang === 'vi' ? vi : en;
  const { cost1, cost2, costBoth, need1, need2 } = v.inputs;
  const plan = v.candidate ?? v.candidates.find(p => p.bothCount === v.winner);
  const both = plan?.bothCount ?? 0;
  const one = '<i class="cost3789-one">◆</i>';
  const two = '<i class="cost3789-two">●</i>';
  const pack = '<span class="cost3789-pack">' + one + two + '</span>';
  const label = n => n === 0 ? t('Không mua gói đôi', 'No type-3 items') :
    n === v.matched ? t('Đáp ứng nhu cầu nhỏ hơn', 'Meet the smaller need') :
      t('Đáp ứng nhu cầu lớn hơn', 'Cover the larger need');
  function rail(type, need, single, icon) {
    const filled = both + (single ?? 0);
    const extra = Math.max(0, filled - need);
    const slots = Math.max(need, filled);
    const pieces = slots <= 10 ? Array.from({length: slots}, (_, i) =>
      `<span class="${i < both ? 'bundle' : ''} ${i >= need ? 'extra' : ''} ${i >= filled ? 'empty' : ''}">${icon}</span>`).join('') :
      `<div class="cost3789-track"><b style="width:${100*both/slots}%"></b><em style="width:${100*(single??0)/slots}%"></em></div>`;
    return `<div class="cost3789-rail ${v.action === 'remaining'+type ? 'active' : ''}"
      aria-label="${t('Nhu cầu loại ' + type, 'Type-' + type + ' requirement')}">
      ${icon}<div class="cost3789-pieces">${pieces || '∅'}</div>
      <strong>${filled}/${need} ${extra ? '+' + extra : filled >= need ? '✓' : ''}</strong></div>`;
  }
  const largest = Math.max(1, ...v.candidates.map(p => p.cost ?? 0));
  const plans = v.candidates.map(p => {
    const win = p.status === 'winner';
    const pct = 100 * (p.cost ?? 0) / largest;
    return `<div class="cost3789-plan ${p.bothCount === v.active ? 'active' : ''} ${win ? 'winner' : ''}"
        title="${label(p.bothCount)}">
      <span>${pack} × ${p.bothCount}</span>
      <div class="cost3789-track"><b style="width:${pct}%"></b></div>
      <strong>${p.cost ?? '…'} ${win ? '<small>✓ ' + t('RẺ NHẤT', 'CHEAPEST') + '</small>' : ''}</strong>
    </div>`;
  }).join('');
  const calc = {
    matched: `min(${need1}, ${need2}) = ${v.matched}`,
    cover: `max(${need1}, ${need2}) = ${v.cover}`,
    choices: '→ [ ' + v.candidates.map(p => p.bothCount).join(', ') + ' ]',
    init: 'best = None', initPlan: 'best_plan = None',
    candidate: pack + ' × ' + both,
    remaining1: `max(${need1} − ${both}, 0) = ${plan?.only1}`,
    remaining2: `max(${need2} − ${both}, 0) = ${plan?.only2}`,
    test: v.best === null ? 'best = None' : `${plan?.cost} ${v.branch ? '&lt;' : '≥'} ${v.best}`,
    best: 'best = ' + v.best,
    save: `${pack} × ${both} + ${one} × ${plan?.only1} + ${two} × ${plan?.only2}`,
  }[v.action] ?? `${both} × ${costBoth} + ${plan?.only1} × ${cost1} + ${plan?.only2} × ${cost2} = ${plan?.cost}`;
  const next = steps.findIndex((frame,i) => i > stepIndex && frame.cost3789View.action === 'candidate');
  const examples = [[t('Gói đôi','Bundles'), '3,2,1,3,2'], [t('Mua lẻ','Singles'), '5,4,15,2,3'],
    [t('Kết hợp','Mix'), '4,5,6,4,2'], [t('Không cần mua','No items'), '5,4,15,0,0']];
  host.innerHTML = `<section class="lookup-replay cost3789-viz">
    <nav class="replay-controls">
      ${pictureReplayButton(t('Phương án tiếp →','Next plan →'),next)}
      ${pictureReplayButton(t('Kết quả →','Result →'),steps.length-1,v.final)}
    </nav>
    <div class="cost3789-prices">
      <span>${one} × ${cost1}</span><span>${two} × ${cost2}</span><span>${pack} × ${costBoth}</span>
    </div>
    <section class="replay-card" aria-label="${t('Nhu cầu','Requirements')}">
      ${rail(1,need1,plan?.only1,one)}${rail(2,need2,plan?.only2,two)}
      <div class="cost3789-math">${calc}</div>
    </section>
    <section class="replay-card" aria-label="${t('So chi phí','Compare costs')}">
      ${plans}
      ${plan?.cost != null ? '<small>✓ ' + t('Đủ cả hai loại','Both needs are met') + '</small>' : ''}
    </section>
    ${v.final ? `<div class="replay-result">${t('CHI PHÍ NHỎ NHẤT','MINIMUM TOTAL COST')} · ${v.answer}</div>` : ''}
    ${pictureReplayExamples(examples.map(([name]) => name))}
  </section>`;
  pictureReplayBind(host, examples.map(([,input]) => () => { $('arrInput').value = input; }));
}
