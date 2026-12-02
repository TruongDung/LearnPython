function swaps1202Jump(kind){
  if(typeof steps==='undefined'||typeof renderStep!=='function')return;
  if(typeof stopPlay==='function')stopPlay();
  const next=steps.findIndex((s,i)=>i>stepIndex&&s.swaps1202View&&(kind==='done'?s.final:s.swaps1202View.event===kind));
  if(next>=0){stepIndex=next;renderStep();}
}

function renderSmallestStringSwaps1202View(step){
  const v=step.swaps1202View,host=$('treeView');
  if(!v||!host)return;
  const vi=lang==='vi',t=(a,b)=>vi?a:b;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const color=i=>i<6?`var(--ss1202-c${i})`:`hsl(${(i*137.508)%360} var(--ss1202-saturation) var(--ss1202-lightness))`;
  const groupAt=i=>v.groups.find(g=>g.indices.includes(i));
  const tone=i=>`--group:${color(groupAt(i).color)}`;
  const chip=(ch,i,extra='')=>`<span class="ss1202-tile ${extra}" style="${tone(i)}"><b>${esc(ch)}</b><small>${i}</small></span>`;
  const phaseNames=[['connect','Nối vị trí','Connect'],['collect','Gom nhóm','Group'],['sort','Sắp chữ','Sort'],['place','Đặt lại','Place']];
  const phaseIndex=v.final?4:phaseNames.findIndex(p=>p[0]===v.phase);
  const width=Math.max(360,v.s.length*62+30),gap=(width-80)/Math.max(1,v.s.length-1),px=i=>v.s.length===1?width/2:40+i*gap;
  const edges=v.pairs.map(([a,b],j)=>{
    const active=j===v.pairIndex,done=j<v.processed;
    const x=px(a),y=px(b),lift=Math.min(110,24+Math.abs(a-b)*16+(j%3)*8);
    const path=a===b?`M${x-12},151 C${x-46},108 ${x+46},108 ${x+12},151`:`M${x},151 C${x},${151-lift} ${y},${151-lift} ${y},151`;
    return `<path d="${path}" class="ss1202-edge ${active?'is-active':done?'is-done':''}" style="--group:${color(groupAt(a).color)}"><title>${a} ↔ ${b}${done?' ✓':''}</title></path>`;
  }).join('');
  const nodes=[...v.s].map((ch,i)=>`<g class="ss1202-node ${v.pair?.includes(i)||v.activeIndex===i||v.find?.node===i?'is-active':''}" style="${tone(i)}"><rect x="${px(i)-24}" y="151" width="48" height="48" rx="13"/><text x="${px(i)}" y="182" class="ss1202-char">${ch}</text><text x="${px(i)}" y="220" class="ss1202-index">${i}</text></g>`).join('');
  const pairChips=v.pairs.length?v.pairs.map(([a,b],j)=>`<span class="ss1202-pair ${j===v.pairIndex?'is-active':''} ${j<v.processed?'is-done':''}">${a} ↔ ${b}${j<v.processed?' ✓':''}</span>`).join(''):`<span class="ss1202-muted">${t('Không có cặp đổi chỗ','No swap pairs')}</span>`;
  const groups=v.groups.map(g=>{
    const sorted=v.sortedGroups.find(h=>h.indices[0]===g.indices[0]);
    const active=g.indices[0]===v.activeIndices[0];
    return `<div class="ss1202-group ${active?'is-active':''}" style="--group:${color(g.color)}"><div class="ss1202-group-label">${t('Vị trí','Indices')} ${g.indices.join(' · ')}</div><div class="ss1202-chips">${g.indices.map(i=>chip(v.s[i],i,v.collected.includes(i)?'is-collected':'')).join('')}${sorted?`<span class="ss1202-arrow">→</span>${sorted.letters.map((ch,k)=>chip(ch,g.indices[k],v.placed.includes(g.indices[k])?'is-placed':'is-sorted')).join('')}`:''}</div></div>`;
  }).join('');
  const action=(()=>{
    if(v.final)return t('Nhỏ nhất trong từng nhóm → nhỏ nhất cả chuỗi','Smallest in each group → smallest string');
    if(v.find)return v.event==='root'?`find(${v.find.start}) → ${v.find.root}`:v.event==='compress'?`parent[${v.change.node}]: ${v.change.before} → ${v.change.after}`:`find(${v.find.start}) · i = ${v.find.node}`;
    if(v.event==='union')return v.change?`${v.pair.join(' ↔ ')} · ${t('gộp nhóm','merge groups')}`:t('Đã cùng nhóm ✓','Already connected ✓');
    if(v.event==='pair')return `${t('Xét cặp','Pair')} ${v.pair.join(' ↔ ')}`;
    if(v.event==='collect')return `${t('Gom vị trí','Collect index')} ${v.activeIndex} → ${t('nhóm','group')} ${groupAt(v.activeIndex).root}`;
    if(v.event==='select-group')return `${t('Chọn nhóm vị trí','Select indices')} ${v.activeIndices.join(' · ')}`;
    if(v.event==='sort')return `${v.activeIndices.map(i=>v.s[i]).join(' ')} → ${v.letters.join(' ')}`;
    if(v.event==='place')return `${v.change.after} → answer[${v.change.index}]`;
    if(v.event==='select-letter')return `${v.letters[v.activeIndices.indexOf(v.activeIndex)]} → ${t('vị trí','index')} ${v.activeIndex}`;
    return t('Cùng màu = chữ có thể đổi chỗ cho nhau','Same color = letters can exchange positions');
  })();
  const find=v.find?`<div class="ss1202-find"><b>find(${v.find.start})</b><span>${v.find.path.map(i=>`<span class="ss1202-root ${i===v.find.node?'is-active':''}" style="${tone(i)}">${i}</span>`).join('<span class="ss1202-arrow">→</span>')}<span class="ss1202-muted">${t('gốc','root')} ${v.find.path.at(-1)}</span></span></div>`:'';
  const output=v.output?`<div class="ss1202-chips ss1202-answer">${v.output.map((ch,i)=>chip(ch,i,`${v.placed.includes(i)?'is-placed':''} ${v.activeIndex===i&&v.phase==='place'?'is-current':''}`)).join('')}</div>`:`<div class="ss1202-chips ss1202-answer">${[...v.s].map((_,i)=>chip('·',i,'is-empty')).join('')}</div>`;
  host.innerHTML=`<div class="ss1202-viz">
    <div class="ss1202-pipeline">${phaseNames.map(([phase,a,b],i)=>`<span class="${i===phaseIndex?'is-active':i<phaseIndex?'is-complete':''}"><b>${i<phaseIndex?'✓':i+1}</b>${t(a,b)}</span>`).join('<i>→</i>')}</div>
    <div class="ss1202-event"><span class="ss1202-line" title="${t('Trạng thái sau dòng vừa chạy','State after the highlighted line executes')}">L${v.line} · ${esc(v.scope==='find'?'find':'main')}</span><strong>${esc(action)}</strong></div>
    <section class="ss1202-card"><header><b>${t('Vị trí nối nhau ↔ đổi chữ tự do','Connected positions ↔ letters move freely')}</b><span>${v.processed}/${v.pairs.length} ${t('cặp','pairs')}</span></header>
      <div class="ss1202-graph-scroll"><svg class="ss1202-graph" viewBox="0 50 ${width} 186" style="min-width:${Math.max(360,v.s.length*52)}px" role="img" aria-label="${t('Đồ thị các vị trí và cặp đổi chỗ','Graph of positions and swap pairs')}">${edges}${nodes}</svg></div>
      <div class="ss1202-pairs">${pairChips}</div>${find}
      <details class="ss1202-parent" ${v.event==='compress'?'open':''}><summary>parent[i] ${t('· xem con trỏ','· inspect pointers')}</summary><div class="ss1202-chips">${v.parent.map((p,i)=>chip(p,i,v.change?.node===i?'is-current':'')).join('')}</div></details>
    </section>
    <section class="ss1202-card"><header><b>${t('Mỗi màu là một nhóm','One color, one component')}</b><span>${v.groups.length} ${t('nhóm','groups')}</span></header><div class="ss1202-groups">${groups}</div><div class="ss1202-rule">${t('Chữ nhỏ nhất ↓ vị trí nhỏ nhất','Smallest letter ↓ smallest index')}</div></section>
    <section class="ss1202-card ${v.final?'ss1202-result':''}"><header><b>${v.final?t('Chuỗi nhỏ nhất','Smallest string'):'answer'}</b><span>${v.final?'✓':`${v.placed.length}/${v.s.length} ${t('vị trí đã đặt','positions placed')}`}</span></header>${output}</section>
    <nav class="ss1202-nav" aria-label="${t('Đi đến bước','Jump to step')}">${[['union','Gộp tiếp','Next merge'],['sort','Sắp nhóm','Next sort'],['place','Đặt chữ','Next placement'],['done','Kết quả','Result']].map(([kind,a,b])=>`<button type="button" data-swaps1202-jump="${kind}" ${typeof steps!=='undefined'&&!steps.some((s,i)=>i>stepIndex&&s.swaps1202View&&(kind==='done'?s.final:s.swaps1202View.event===kind))?'disabled':''}>${t(a,b)} →</button>`).join('')}</nav>
  </div>`;
  host.querySelectorAll?.('[data-swaps1202-jump]').forEach(button=>button.addEventListener('click',()=>swaps1202Jump(button.dataset.swaps1202Jump)));
}
