'use strict';
function sumQueries2736Next(kind){
  if(typeof steps==='undefined'||typeof stepIndex==='undefined')return -1;
  return steps.findIndex((s,i)=>i>stepIndex&&s.sumQueries2736View&&(kind==='frontier'?['pop','push','discard'].includes(s.sumQueries2736View.event):kind==='done'?s.final:s.sumQueries2736View.event===kind));
}
function renderSumQueries2736Pictures(step){
  const v=step.sumQueries2736View,host=$('treeView');if(!v||!host)return;
  const vi=lang==='vi',t=(a,b)=>vi?a:b,esc=s=>String(s??'…').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=n=>n>=1000000?`${Number((n/1e6).toPrecision(3))}M`:n>=10000?`${Number((n/1000).toPrecision(3))}k`:String(n);
  let selected=v.current?.id??(v.queryId!==null?v.witnesses[v.queryId]:null)??null;
  const winner=v.queryId!==null&&v.answered.includes(v.queryId)?v.witnesses[v.queryId]:null;
  const good=p=>v.query===null||p.a>=v.query[0]&&p.b>=v.query[1];
  const state=p=>p.id===winner?'winner':p.id===v.current?.id?'current':v.states[p.id];
  const eventText=()=>{
    if(v.final)return `[${v.answer.join(', ')}]`;
    if(v.event==='query')return `q${v.queryId}: a ≥ ${v.query[0]} · b ≥ ${v.query[1]}`;
    if(v.event==='pop')return `POP P${v.comparison.old.id} ← P${v.current.id}`;
    if(v.event==='discard')return `${t('Bỏ','Skip')} P${v.current.id} · ${t('đã có điểm tốt hơn','a better point exists')}`;
    if(v.event==='push')return `PUSH P${v.current.id} · (b=${v.current.b}, Σ=${v.current.sum})`;
    if(v.event==='compare')return `b[${v.mid}] = ${v.frontier[v.mid].b} ${v.branch?'<':'≥'} y = ${v.query[1]}`;
    if(v.event==='search-move')return `lo = ${v.lo} · hi = ${v.hi}`;
    if(v.event==='answer')return `answer[q${v.queryId}] = ${v.answers[v.queryId]}`;
    if(v.event==='point'||v.event==='value')return `P${v.current.id}: ${v.current.a} + ${v.current.b} = ${v.current.sum}`;
    if(v.event==='sort-points')return t('Xếp điểm theo a giảm dần','Sort points by descending a');
    if(v.event==='sort-queries')return t('Xếp query theo x giảm dần','Sort queries by descending x');
    if(v.searching)return `b ≥ ${v.query[1]} · ${t('tìm vị trí đầu tiên','find the first position')}`;
    return t('Quét a ↓ · giữ b ↑ và tổng ↓','Sweep a ↓ · keep b ↑ and sum ↓');
  };
  function plot(){
    const maxA=Math.max(...v.points.map(p=>p.a),...v.queries.map(q=>q[0]))*1.13,maxB=Math.max(...v.points.map(p=>p.b),...v.queries.map(q=>q[1]))*1.13;
    const sx=a=>50+410*a/maxA,sy=b=>226-184*b/maxB;
    const groups=new Map();for(const p of v.points){const key=`${p.a},${p.b}`;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);}
    const marks=[...groups.values()].map(group=>{
      const p=group.find(p=>p.id===winner)??group.find(p=>p.id===v.current?.id)??group.find(p=>v.states[p.id]==='frontier')??group[0];
      const ids=group.map(p=>p.id),active=ids.includes(selected),kind=state(p),x=sx(p.a),y=sy(p.b);
      return `<g class="q2736-dot ${kind} ${good(p)?'passes':'fails'} ${active?'is-selected':''}" role="button" tabindex="0" data-q2736-point="${p.id}" aria-label="P${p.id} (${p.a}, ${p.b}), ${t('tổng','sum')} ${p.sum}"><title>${group.map(p=>`P${p.id}: (${p.a},${p.b}), Σ=${p.sum}`).join('; ')}</title><circle cx="${x}" cy="${y}" r="9"/>${kind==='removed'?`<path d="M${x-4},${y-4} l8,8 m-8,0 l8,-8"/>`:''}<text x="${x+13}" y="${y-10}" text-anchor="${x>405?'end':'start'}">P${ids.join('/')}${winner!==null&&ids.includes(winner)?' ★':''}</text></g>`;
    }).join('');
    const qx=v.query?sx(v.query[0]):null,qy=v.query?sy(v.query[1]):null;
    return `<svg class="q2736-plot" viewBox="0 0 510 270" role="img" aria-label="${t('Đồ thị điểm và vùng a ≥ x, b ≥ y','Points and the region a ≥ x, b ≥ y')}">
      ${v.query?`<rect x="${qx}" y="28" width="${470-qx}" height="${qy-28}" rx="3" class="q2736-region"/><path d="M${qx},28 V226 M50,${qy} H470" class="q2736-threshold"/><text x="${qx}" y="246" text-anchor="middle" class="q2736-threshold-label">x=${fmt(v.query[0])}</text><text x="43" y="${qy+4}" text-anchor="end" class="q2736-threshold-label">${fmt(v.query[1])}</text>`:''}
      <path d="M50,25 V226 H478" class="q2736-axis"/><text x="30" y="20" class="q2736-axis-label">b · nums2</text><text x="480" y="263" text-anchor="end" class="q2736-axis-label">a · nums1 →</text><text x="40" y="244" class="q2736-axis-label">0</text>
      ${marks}
    </svg>`;
  }
  function inspect(){
    if(selected===null)return `<span class="q2736-muted">${t('Bấm một điểm để xem tọa độ và tổng','Select a point to inspect its coordinates and sum')}</span>`;
    const p=v.points[selected];
    return `<b>P${p.id} (${p.a}, ${p.b})</b><strong>Σ ${p.sum}</strong>${v.query?`<span class="${p.a>=v.query[0]?'is-pass':'is-fail'}">${p.a} ≥ ${v.query[0]} ${p.a>=v.query[0]?'✓':'×'}</span><span class="${p.b>=v.query[1]?'is-pass':'is-fail'}">${p.b} ≥ ${v.query[1]} ${p.b>=v.query[1]?'✓':'×'}</span>`:''}`;
  }
  function frontier(){
    const cells=v.frontier.map((p,i)=>`<button type="button" data-q2736-point="${p.id}" class="q2736-frontier-cell ${v.searching&&i>=v.lo&&i<v.hi?'in-range':''} ${v.searching&&i===v.mid?'is-mid':''} ${p.id===winner?'is-winner':''}"><small>${i===v.lo&&v.searching?'lo · ':''}${i===v.hi&&v.searching?'hi · ':''}#${i} · P${p.id}</small><b>b ${p.b}</b><strong>Σ ${p.sum}</strong>${v.searching?`<span class="${p.b>=v.query[1]?'is-pass':'is-fail'}">${p.b>=v.query[1]?'≥':'<'} ${v.query[1]}</span>`:''}</button>`).join('');
    return `${cells}${v.searching?`<span class="q2736-frontier-cell sentinel ${v.lo===v.frontier.length?'is-mid':''}"><small>#${v.frontier.length}${v.hi===v.frontier.length?' · hi':''}</small><b>∅</b></span>`:''}${!cells&&!v.searching?`<span class="q2736-empty">[ ]</span>`:''}`;
  }
  function comparison(){
    const c=v.comparison;if(!c||!['pop','discard'].includes(c.kind))return '';
    const left=c.kind==='pop'?c.old:c.incoming,right=c.kind==='pop'?c.incoming:c.old;
    return `<div class="q2736-compare"><div><small>${t('Bỏ','Remove')} P${left.id}</small><b>b ${left.b} · Σ ${left.sum}</b></div><span>→</span><div><small>${t('Giữ','Keep')} P${right.id}</small><b>b ${right.b} · Σ ${right.sum}</b></div><strong>${left.b} ≤ ${right.b} · ${left.sum} ≤ ${right.sum} ✓</strong></div>`;
  }
  function draw(){
    const phase=v.final?4:v.event==='answer'?3:v.searching?2:v.phase==='frontier'?1:0;
    host.innerHTML=`<section class="q2736-viz">
      <div class="q2736-phases">${[t('Lọc a ≥ x','Filter a ≥ x'),t('Giữ frontier','Keep frontier'),t('Tìm b ≥ y','Find b ≥ y'),t('Ghi kết quả','Write answer')].map((label,i)=>`<span class="${i===phase?'is-active':i<phase?'is-done':''}"><b>${i<phase?'✓':i+1}</b>${label}</span>`).join('<i>→</i>')}</div>
      <nav class="q2736-queries" aria-label="Queries">${v.queries.map(([x,y],i)=>`<button type="button" data-q2736-query="${i}" class="${v.queryId===i?'is-current':''}"><small>q${i} · (${x},${y})</small><b>${v.answered.includes(i)?v.answers[i]:'?'}</b></button>`).join('')}</nav>
      <div class="q2736-event"><small title="${t('Trạng thái sau dòng vừa chạy','State after the highlighted line executes')}">L${v.line}</small><strong>${esc(eventText())}</strong></div>
      <section class="q2736-card"><header><b>${v.query?`q${v.queryId} · a ≥ ${v.query[0]}, b ≥ ${v.query[1]}`:t('Mỗi điểm = một cặp (a,b)','Each point = one pair (a,b)')}</b><span>${v.query?t('Vùng tô = hợp lệ','Shaded = valid'):''}</span></header>${plot()}<div class="q2736-legend"><span class="frontier">● frontier</span><span class="current">● ${t('đang xét','current')}</span><span class="removed">× ${t('đã bỏ','removed')}</span><span class="winner">★ ${t('được chọn','chosen')}</span></div><div class="q2736-inspect">${inspect()}</div></section>
      <section class="q2736-card"><header><b>a ↓</b><span>${v.pointCursor??'…'} / ${v.points.length} ${t('đã xử lý','processed')}</span></header><div class="q2736-sweep">${v.sortedIds.map((id,i)=>`<button type="button" data-q2736-point="${id}" class="${v.states[id]} ${id===v.current?.id?'is-current':''} ${i===v.pointCursor?'is-cursor':''}"><small>P${id}</small><b>${v.points[id].a}</b>${i===v.pointCursor?'<i>↑ point</i>':''}</button>`).join('')}</div><div class="q2736-order">${t('Thứ tự query','Query order')}: ${v.order.map(id=>`<span class="${id===v.queryId?'is-current':''}">q${id}</span>`).join(' → ')}</div></section>
      <section class="q2736-card"><header><b>Frontier · b ↑ · Σ ↓</b><span>${v.searching?`[lo, hi) = [${v.lo}, ${v.hi})`:`${v.frontier.length} ${t('điểm','points')}`}</span></header>${comparison()}<div class="q2736-frontier">${frontier()}</div>${v.searching&&v.mid!==null?`<div class="q2736-search-status">mid = ${v.mid}${v.frontier[v.mid]?` · b = ${v.frontier[v.mid].b}`:''}</div>`:''}</section>
      ${v.final?`<section class="q2736-result"><small>${t('Đúng thứ tự query ban đầu','Original query order')}</small><b>[${v.answer.join(', ')}]</b></section>`:''}
      <nav class="q2736-controls">${[['point','Xét điểm','Next point'],['frontier','Đổi frontier','Change frontier'],['compare','So b với y','Compare b to y'],['answer','Ghi đáp án','Write answer'],['done','Kết quả','Result']].map(([kind,a,b])=>`<button type="button" data-q2736-jump="${kind}" ${sumQueries2736Next(kind)<0?'disabled':''}>${t(a,b)} →</button>`).join('')}</nav>
      <nav class="q2736-controls examples">${[t('Ví dụ mẫu','Sample'),t('Nhiều lần POP','Multiple POPs'),t('Không có điểm','No valid point')].map((label,i)=>`<button type="button" data-q2736-example="${i}">${label}</button>`).join('')}</nav>
    </section>`;
    host.querySelectorAll?.('[data-q2736-point]').forEach(button=>{const act=()=>{selected=Number(button.dataset.q2736Point);draw();};button.addEventListener('click',act);if(button.tagName?.toLowerCase()==='g')button.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act();}});});
    const seek=next=>{if(next<0)return;if(typeof stopPlay==='function')stopPlay();stepIndex=next;renderStep();};
    host.querySelectorAll?.('[data-q2736-jump]').forEach(button=>button.addEventListener('click',()=>seek(sumQueries2736Next(button.dataset.q2736Jump))));
    host.querySelectorAll?.('[data-q2736-query]').forEach(button=>button.addEventListener('click',()=>{if(typeof steps==='undefined')return;const id=Number(button.dataset.q2736Query),event=v.answered.includes(id)?'answer':'query';seek(steps.findIndex(s=>s.sumQueries2736View?.queryId===id&&s.sumQueries2736View.event===event));}));
    host.querySelectorAll?.('[data-q2736-example]').forEach(button=>button.addEventListener('click',()=>{const args=[['4,3,1,2','2,4,9,5','4,1;1,3;2,5'],['12,9,6,3,2','1,2,3,4,12','3,3;2,1;10,4'],['4,3,1,2','2,4,9,5','10,1;1,10;4,3']][Number(button.dataset.q2736Example)];$('arrInput').value=args[0];$('param-nums2').value=args[1];$('param-queries').value=args[2];runViz();}));
  }
  draw();
}
