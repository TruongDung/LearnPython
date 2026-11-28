'use strict';

function renderPalindromic4053(v, language) {
  const t = (vi,en) => language === 'vi' ? vi : en;
  const nums = v.args[0], p = v.palindromic4053, x = v.locals || {};
  const current = p.index >= 0 ? nums[p.index] : null;
  const panel = (title,body) => `<section class="pp-panel"><h4>${title}</h4>${body}</section>`;
  function mirror(number) {
    const digits = [...String(number)], width = digits.length * 34 + 16;
    const pairs = Math.floor(digits.length / 2);
    return `<svg class="pp-mirror" viewBox="0 0 ${width} 100" role="img" aria-label="${number}: ${t('đọc xuôi = đọc ngược','reads the same forwards and backwards')}">${digits.map((d,i) => {
      const pair = Math.min(i,digits.length - 1 - i), color = pair === pairs && digits.length % 2 ? 'middle' : `pair-${pair % 3}`;
      return `<g class="${color}"><rect x="${8 + i * 34}" y="54" width="29" height="35" rx="6"/><text x="${22.5 + i * 34}" y="77">${d}</text></g>`;
    }).join('')}${Array.from({length:pairs},(_,i) => `<path class="pair-${i % 3}" d="M${22.5 + i * 34} 50 Q${width / 2} ${-30 + i * 14} ${22.5 + (digits.length - 1 - i) * 34} 50"/>`).join('')}</svg>`;
  }
  function route(selection) {
    const {value,target,cost} = selection, direction = Math.sign(target - value), increment = direction * 2;
    if (cost > 5) return `<div class="pp-long-route" role="img" aria-label="${value} → ${target}; ${cost} ${t('lần nhảy','jumps')}"><b>${value}</b><div><span>${increment > 0 ? '+2' : '−2'} × ${cost}</span><strong>↓</strong></div><b class="end">${target}</b></div><div class="pp-distance">|${value} − ${target}| ÷ 2 = <b>${cost}</b></div>`;
    const points = Array.from({length:cost + 1},(_,i) => value + i * increment);
    return `<div class="pp-route-scroll"><div class="pp-route" role="img" aria-label="${value} → ${target}; ${cost} ${t('lần nhảy','jumps')}">${points.map((n,i) => `${i ? `<span class="pp-hop">${n === null || points[i-1] === null ? '⋯' : increment > 0 ? '+2 →' : '−2 →'}</span>` : ''}${n === null ? `<span class="pp-omitted">${t('nhảy tiếp','more jumps')}</span>` : `<b class="${n === target ? 'end' : ''}">${n}</b>`}`).join('')}</div></div><div class="pp-distance">|${value} − ${target}| ÷ 2 = <b>${cost}</b></div>`;
  }
  let html = `<header class="pp-rule"><div><b>−2</b><span>← n →</span><b>+2</b></div><span>${t('Số đích dương · giữ nguyên chẵn/lẻ','Positive target · preserve parity')}</span></header>`;
  html += `<div class="pp-inputs">${nums.map((value,i) => {
    const done = p.done.find(a => a.index === i);
    return `<article class="${i === p.index && !v.final ? 'active' : ''} ${done ? 'done' : ''}" data-pal-index="${i}"><small>#${i}</small><b>${value}</b><span>↓</span><strong data-pal-target="${done?.target ?? 'pending'}">${done?.target ?? '?'}</strong><small>${done ? `${done.cost} ${t('lần','moves')}` : t('chưa chốt','pending')}</small></article>`;
  }).join('')}</div>`;

  if (current !== null && !v.final) {
    const parity = current % 2;
    const reachable = Array.from({length:5},(_,i) => current + (i - 2) * 2).filter(n => n > 0);
    const blocked = Array.from({length:4},(_,i) => current - 3 + i * 2).filter(n => n > 0);
    html += panel(`${t('Đang xét','Inspecting')} #${p.index}: ${current} · ${parity ? t('lẻ','odd') : t('chẵn','even')}`, `<div class="pp-lanes"><div class="reachable"><small>±2 ✓</small><div>${reachable.map(n => `<b class="${n === current ? 'here' : ''}">${n}</b>`).join('<span>↔</span>')}</div></div><div class="blocked"><small>${t('Khác chẵn/lẻ','Other parity')} ×</small><div>${blocked.map(n => `<s>${n}</s>`).join('')}</div></div></div>`);
    if ([9,10,11].includes(v.line) && Number.isInteger(x.leading)) {
      const allowed = x.leading % 2 === parity;
      html += `<div class="pp-leading ${allowed ? 'allowed' : 'blocked'}"><b>${x.leading}</b><span>…</span><b>${x.leading}</b><span>${allowed ? '✓' : '×'} ${allowed ? t('Cùng chẵn/lẻ','Matching parity') : t('Khác chẵn/lẻ → bỏ qua','Other parity → skip')}</span></div>`;
    }
    const gen = p.generation;
    if (gen?.text) {
      const reflected = gen.text.slice(0,Math.floor(gen.length / 2)).split('').reverse().join('');
      html += panel(gen.added ? t('Đã thêm ứng viên','Candidate added') : t('Phản chiếu nửa đầu','Mirror the first half'), `<div class="pp-build"><div><small>prefix</small><b>${gen.text}</b></div><span>↶</span><div><small>${t('phần phản chiếu','reflected part')}</small><b>${reflected || '∅'}</b></div></div>${gen.palindrome !== null ? mirror(gen.palindrome) : `<p class="pp-pending">${t('Dòng kế tiếp ghép thành số đối xứng','Next line constructs the palindrome')}</p>`}`);
    } else if (v.line === 14 || (v.line === 15 && v.branch === true)) {
      html += `<div class="pp-bounds"><small>${t('Khoảng nửa đầu cùng chữ số đầu','Prefix interval with this first digit')}</small><div>${x.low} ≤ <b>${x.center}</b> ≤ ${x.high}</div></div>`;
    }
    if (p.candidates.length) {
      const ranked = [...p.candidates].sort((a,b) => Math.abs(a-current) - Math.abs(b-current) || a-b);
      const visible = ranked.slice(0,6), latest = gen?.added ? gen.palindrome : null;
      if (latest !== null && !visible.includes(latest)) visible.push(latest);
      html += panel(p.selected ? t('Ứng viên được chọn','Chosen candidate') : t('Gần nhất trong các số đã thử','Closest among candidates tried so far'), `<div class="pp-candidates">${visible.map(n => `<div class="${n === (p.selected?.target ?? ranked[0]) ? 'closest' : ''} ${n === latest ? 'new' : ''}" data-pal-candidate="${n}"><b>${n}</b><small>|Δ| / 2 = ${Math.abs(n-current) / 2}</small></div>`).join('')}</div>${p.candidates.length > visible.length ? `<p class="pp-note">${visible.length} / ${p.candidates.length} ${t('ứng viên đã tạo','generated candidates')}</p>` : ''}`);
    }
    if (p.selected) html += panel(t('Đường đi tới số đối xứng được chọn','Path to the chosen palindrome'), `${mirror(p.selected.target)}${route(p.selected)}`);
  }
  const total = x.answer ?? 0;
  html += `<footer class="pp-total ${v.final ? 'final' : ''}"><small>${v.final ? t('Tổng số lần ít nhất','Minimum total moves') : t('answer · tổng đã cộng','answer · committed total')}</small><strong ${v.final ? `data-pal-result="${v.result}"` : `data-pal-answer="${total}"`}>${v.final ? v.result : total}</strong>${p.done.length ? `<span>${p.done.map(a => a.cost).join(' + ')} = ${total}</span>` : ''}${v.line === 19 ? `<span class="pending">+ ${p.selected.cost} · ${t('dòng sau mới cộng','added on the next line')}</span>` : ''}</footer>`;
  if (v.final && p.done.length === 1) html += panel(t('Số đối xứng đã chọn','Chosen palindrome'), `${mirror(p.done[0].target)}${route(p.done[0])}`);
  if (!v.final && typeof steps !== 'undefined' && typeof stepIndex !== 'undefined') {
    const buttons = [[17,t('Ghép ứng viên','Build candidate')],[19,t('Tính phí số này','Cost for this value')]].map(([line,label]) => {
      const next = steps.findIndex((s,i) => i > stepIndex && s.catalogLessonView?.palindromic4053?.index === p.index && s.catalogLessonView?.line === line);
      return next > stepIndex ? `<button type="button" data-iv-step="${next-stepIndex}">${label}</button>` : '';
    }).join('');
    if (buttons) html += `<div class="pp-shortcuts">${buttons}</div>`;
  }
  return `<section class="iv-scene palindromic4053" data-guided-id="4053" data-pal-phase="${v.final ? 'result' : p.selected ? 'cost' : p.generation?.text ? 'mirror' : 'search'}">${html}</section>`;
}
