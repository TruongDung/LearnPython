'use strict';

// Planting witnesses come from executed Python snapshots, including early returns.
function renderGardens2234(v, language) {
  const t = (vi, en) => language === 'vi' ? vi : en;
  const [flowers, budget, target, full, partial] = v.args;
  const g = v.garden2234, x = v.locals || {}, plan = v.final ? g.best : g.trial;
  const after = plan?.after || flowers, added = plan?.added || flowers.map(() => 0);
  const incomplete = after.filter(n => n < target);
  const minimum = incomplete.length ? Math.min(...incomplete) : 0;
  const complete = after.length - incomplete.length;
  const panel = (title, body) => `<section class="gd-panel"><h4>${title}</h4>${body}</section>`;
  const stages = [t('Sắp xếp', 'Sort'), t('Chi phí nâng sàn', 'Leveling cost'), t('Thử số vườn đủ', 'Try complete gardens'), t('Kết quả', 'Result')];
  const phase = ['sort', 'cost', 'trial', 'result'].indexOf(g.phase);
  let html = `<header class="gd-stages">${stages.map((s, i) => `<span class="${i === phase ? 'active' : ''}"><b>${i + 1}</b>${s}</span>`).join('')}</header>`;
  html += `<div class="gd-rule"><span>✿ ${t('Hoa thêm tối đa', 'Extra flowers available')} <b>${budget}</b></span><span>⚑ target <b>${target}</b></span></div>`;
  html += panel(v.final ? t('Một cách trồng tối ưu', 'An optimal planting') : plan ? t('Phương án đang thử', 'Current trial') : g.sorted ? t('Vườn thấp → cao', 'Gardens, low → high') : t('Các vườn ban đầu', 'Original gardens'), `<div class="gd-gardens">${g.order.map(id => {
    const value = after[id], isFull = value >= target, isMin = !isFull && value === minimum;
    const baseHeight = Math.min(flowers[id], target) / target * 90;
    const addedHeight = (Math.min(value, target) - Math.min(flowers[id], target)) / target * 90;
    const marks = target <= 8 ? Array.from({length: target}, (_, q) => `<line x1="40" x2="88" y1="${120 - (q + 1) / target * 90}" y2="${120 - (q + 1) / target * 90}" class="gd-tick"/>`).join('') : '';
    return `<article class="gd-garden ${isFull ? 'full' : ''} ${isMin ? 'minimum' : ''}" data-garden-id="${id}" data-garden-count="${value}" data-garden-added="${added[id]}">
      <div class="gd-garden-top"><small>#${id}</small><b>${isFull ? '✓' : isMin ? 'min' : '·'}</b></div>
      <svg viewBox="0 0 128 150" role="img" aria-label="#${id}: ${flowers[id]} + ${added[id]} = ${value}; target ${target}">
        <rect x="40" y="30" width="48" height="90" rx="5" class="gd-empty"/>
        <rect x="40" y="${120 - baseHeight}" width="48" height="${baseHeight}" class="gd-base"/>
        <rect x="40" y="${120 - baseHeight - addedHeight}" width="48" height="${addedHeight}" class="gd-add"/>
        ${marks}<line x1="21" x2="107" y1="30" y2="30" class="gd-target"/>
        <text x="64" y="18" class="gd-target-label">${target}</text>
        <path d="M33 121 H95 L88 139 H40 Z" class="gd-pot"/>
        <path d="M64 122 V111 M64 116 Q53 105 52 114 M64 116 Q75 105 76 114" class="gd-stem"/>
      </svg><strong>${value}</strong><span class="gd-add-label">${flowers[id]} <b>+${added[id]}</b></span></article>`;
  }).join('')}</div><div class="gd-legend"><span><i class="base"></i>${t('Đã có', 'Existing')}</span><span><i class="add"></i>${t('Trồng thêm', 'Added')}</span><span class="minimum">min = ${t('sàn chưa đủ', 'incomplete minimum')}</span></div>`);

  const used = plan?.used || 0, remaining = budget - used;
  html += `<div class="gd-budget" data-garden-used="${used}" data-garden-remaining="${remaining}"><div class="gd-budget-bar" role="img" aria-label="${t('Đã dùng', 'Used')} ${used}; ${t('Còn lại', 'Unused')} ${remaining}"><i class="complete" style="width:${budget ? (plan?.fullSpent || 0) / budget * 100 : 0}%"></i><i class="level" style="width:${budget ? (plan?.partialSpent || 0) / budget * 100 : 0}%"></i></div><div><span>✓ ${t('Làm đủ', 'Complete')}: <b>${plan?.fullSpent || 0}</b></span><span>↑ ${t('Nâng sàn', 'Raise floor')}: <b>${plan?.partialSpent || 0}</b></span><span>✿ ${t('Còn lại', 'Unused')}: <b>${remaining}</b></span></div></div>`;

  html += `<div class="gd-score"><div class="gd-term full"><small>${t('Vườn đủ', 'Complete gardens')}</small><b>${complete} × ${full}</b><strong>${complete * full}</strong></div><span>+</span><div class="gd-term minimum"><small>${t('Sàn chưa đủ · chỉ tính 1 lần', 'Incomplete minimum · counted once')}</small><b>${minimum} × ${partial}</b><strong>${minimum * partial}</strong></div><span>=</span><div class="gd-total"><small>${v.final ? t('Tối ưu', 'Optimum') : plan ? t('Đang thử', 'Trial') : t('Điểm ban đầu', 'Initial beauty')}</small><strong ${v.final ? `data-garden-result="${v.result}"` : `data-garden-trial="${complete * full + minimum * partial}"`}>${complete * full + minimum * partial}</strong></div></div>`;
  if (!incomplete.length) html += `<p class="gd-note">${t('Tất cả đã đủ → phần partial = 0', 'All gardens complete → partial term = 0')}</p>`;
  if (!v.final && Number.isFinite(x.ans)) html += `<div class="gd-best">${t('Tốt nhất đã chốt', 'Best committed')} <b data-garden-best="${x.ans}">${x.ans}</b>${v.line === 21 ? `<span>${t('Dòng tiếp theo mới cập nhật ans', 'Next line commits ans')}</span>` : ''}</div>`;

  if (Array.isArray(x.cost)) {
    const sorted = [...flowers].map(f => Math.min(f, target)).sort((a, b) => a - b);
    html += panel(t('Chi phí gom các vườn thấp lên cùng mức', 'Cost to level the lowest gardens'), `<div class="gd-scroll"><div class="gd-costs">${x.cost.map((cost, q) => `<div class="${g.search?.count === q + 1 ? 'active' : ''}" data-garden-cost-index="${q}"><small>${q + 1} ${t('vườn', 'gardens')} ↑ ${sorted[q]}</small><b>${q <= g.knownCost ? cost : '·'}</b><span>cost[${q}]</span></div>`).join('')}</div></div>`);
  }
  if (g.search) {
    const s = g.search;
    html += `<div class="gd-level-equation"><small>${t('Hoa còn cho phần chưa đủ', 'Flowers available for incomplete gardens')}: ${s.budget} · ${s.count} ${t('vườn thấp', 'lowest gardens')}</small><div>${s.base} + ⌊(${s.budget} − ${s.cost}) / ${s.count}⌋ ${v.line === 20 ? '= ?' : `= <b>${s.base + Math.floor((s.budget - s.cost) / s.count)}</b>`}</div></div>`;
  }
  if (x.leftFlowers < 0 && !v.final) html += `<p class="gd-stop">■ ${t('Không đủ hoa cho vườn đầy tiếp theo → dừng thử', 'Cannot fund another complete garden → stop trials')}</p>`;
  if (g.alternatives.length) {
    html += panel(t('Làm đủ tất cả chưa chắc tốt hơn', 'Completing every garden can score less'), `<div class="gd-options">${g.alternatives.map(a => `<div class="${a.score === v.result ? 'chosen' : ''}" data-garden-option="${a.name}"><small>${a.name === 'all' ? t('Tất cả đủ', 'All complete') : t('Giữ 1 vườn chưa đủ', 'Keep 1 incomplete')}</small><div class="gd-mini">${a.after.map(value => `<i class="${value >= target ? 'full' : 'minimum'}" style="height:${12 + Math.min(value, target) / target * 28}px"></i>`).join('')}</div><b>${a.complete} × ${full} + ${a.minimum} × ${partial} = ${a.score}</b><small>✿ ${t('Dùng', 'Used')} ${a.used} / ${budget}</small></div>`).join('')}</div>`);
  }
  return `<section class="iv-scene gardens2234" data-guided-id="2234" data-garden-phase="${g.phase}">${html}</section>`;
}
