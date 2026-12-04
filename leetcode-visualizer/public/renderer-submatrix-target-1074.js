'use strict';
function submatrix1074Next(kind){
  if(typeof steps==='undefined'||typeof stepIndex==='undefined')return -1;
  return steps.findIndex((s,i)=>i>stepIndex&&s.submatrix1074View&&(kind==='done'?s.final:s.submatrix1074View.event===kind));
}
function renderSubmatrix1074Pictures(step){
  const v=step.submatrix1074View,host=$('treeView');if(!v||!host)return;
  const vi=lang==='vi',t=(a,b)=>vi?a:b,esc=s=>String(s??'…'),rows=v.matrix.length,cols=v.matrix[0].length;
  const card=(title,body)=>`<section class="md-card"><header>${title}</header>${body}</section>`;
  let selected=v.added[0]?.id??(v.final?v.ledger.at(-1)?.id:null)??null;
  const seek=index=>{if(index<0)return;if(typeof stopPlay==='function')stopPlay();stepIndex=index;renderStep();};
  const action=()=>v.event==='add'?`answer += ${v.matches} → ${v.answer}`:v.event==='lookup'?`counts[${v.needed}] → ${v.matches}`:v.event==='needed'?`needed = ${v.prefix} − ${v.target} = ${v.needed}`:v.event==='column'?`columns[${v.locals.col}] = ${v.columns[v.locals.col]}`:v.final?`${t('Kết quả','Result')}: ${v.result}`:v.source;
  function matrix(){
    const rect=v.ledger.find(r=>r.id===selected);
    return `<div class="md-table-scroll"><table class="sm1074-matrix"><thead><tr><th>r / c</th>${v.matrix[0].map((_,c)=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${v.matrix.map((row,r)=>`<tr><th>${r}</th>${row.map((value,c)=>{const inBand=v.band&&r>=v.band[0]&&r<=v.band[1],inside=rect&&r>=rect.top&&r<=rect.bottom&&c>=rect.left&&c<=rect.right,classes=[inBand?'is-band':'',inside?'is-rectangle':'',v.phase==='compress'&&r===v.band?.[1]&&c===v.locals.col?'is-current':'',value<0?'is-negative':''];return `<td class="${classes.join(' ')}" style="${inside?`${r===rect.top?'border-top:3px solid var(--md-good);':''}${r===rect.bottom?'border-bottom:3px solid var(--md-good);':''}${c===rect.left?'border-left:3px solid var(--md-good);':''}${c===rect.right?'border-right:3px solid var(--md-good);':''}`:''}">${value}</td>`;}).join('')}</tr>`).join('')}</tbody></table></div>${rect?`<div class="sm1074-coordinates">[${rect.top},${rect.left}] → [${rect.bottom},${rect.right}] · Σ = ${v.target}</div>`:''}`;
  }
  function columns(){
    return `<div class="sm1074-columns">${Array.from({length:cols},(_,c)=>`<span class="${v.updated.includes(c)?'is-updated':''} ${v.right===c?'is-current':''}"><b>${esc(v.columns?.[c])}</b><small>${c}${v.updated.includes(c)?' ✓':''}</small></span>`).join('')}</div>`;
  }
  function prefixes(){
    if(!v.prefixes.length)return '<div class="md-wait">P[0] = 0 → …</div>';
    const width=Math.max(400,(cols+1)*66),px=i=>30+i*(width-60)/cols;
    const arrows=v.starts.map(start=>`<path class="sm1074-prefix-link" d="M${px(start)},78 C${px(start)},18 ${px(v.right+1)},18 ${px(v.right+1)},78"/>`).join('');
    return `<div class="sm1074-prefix-scroll"><svg class="sm1074-prefixes" viewBox="0 0 ${width} 140" style="min-width:${width}px" role="img" aria-label="${t('Các biên prefix có hiệu bằng target','Prefix boundaries whose difference is target')}">${arrows}${v.prefixes.map(p=>`<g class="sm1074-prefix ${!p.inserted?'is-new':''} ${v.starts.includes(p.boundary)?'is-match':''}"><rect x="${px(p.boundary)-23}" y="78" width="46" height="34" rx="8"/><text x="${px(p.boundary)}" y="100">${p.value}</text><text class="sm1074-prefix-index" x="${px(p.boundary)}" y="132">P${p.boundary}</text></g>`).join('')}</svg></div><div class="sm1074-lookup">${esc(v.prefix)} − ${esc(v.needed)} = <b>${v.needed===null?'…':v.target}</b><span>→ ${esc(v.matches)} ${t('biên trái','left boundaries')}</span></div>`;
  }
  function buckets(){
    return `<div class="sm1074-buckets">${v.buckets.map(b=>`<span class="${b.value===v.needed?'is-current':''}"><small>prefix ${b.value}</small><b>× ${b.indices.length}</b><em>${b.indices.map(i=>'P'+i).join(' · ')}</em></span>`).join('')||'∅'}</div>`;
  }
  function draw(){
    const records=[...new Set(v.ledger.map(r=>r.step))].map(step=>({step,rects:v.ledger.filter(r=>r.step===step)}));
    const window=records.length<=16?records:[...records.slice(0,4),null,...records.slice(-12)];
    host.innerHTML=`<div class="md-viz sm1074-viz"><div class="md-event"><small>L${v.line} · ${v.phase}</small><strong>${action().replace(/</g,'&lt;')}</strong></div>${card(`target = ${v.target} · ${v.band?`${t('hàng','rows')} ${v.band[0]}…${v.band[1]}`:t('chọn dải hàng','choose a row band')}`,matrix())}<div class="sm1074-down">↓ ${t('Cộng theo cột','Compress columns')}</div>${card('columns',columns())}<div class="sm1074-metrics">${[['prefix',v.prefix],['needed',v.needed],['matches',v.matches],['answer',v.answer]].map(([label,value])=>`<div class="md-metric ${label==='answer'?'md-best':''}"><small>${label}</small><b>${esc(value)}</b></div>`).join('')}</div>${card('P[right + 1] − P[left] = target',prefixes())}${card(t('Prefix đã lưu · chèn sau khi đếm','Stored prefixes · insert after counting'),buckets())}${v.added.length?card(`${v.added.length} ${t('hình vừa được cộng','rectangles just added')}`,`<nav class="md-controls">${v.added.map(r=>`<button type="button" data-sm1074-rect="${r.id}" class="${selected===r.id?'is-current':''}">c ${r.left}…${r.right}</button>`).join('')}</nav>`):''}${records.length?card(t('Các lần đã tìm thấy hình chữ nhật','Recorded matches'),`<nav class="sm1074-ledger">${window.map(record=>record?`<button type="button" data-sm1074-step="${record.step}"><small>r ${record.rects[0].top}…${record.rects[0].bottom} · R${record.rects[0].right}</small><b>+${record.rects.length}</b></button>`:'<span>…</span>').join('')}</nav>`):''}${v.final?`<section class="md-result"><small>${t('Hình chữ nhật có tổng bằng target','Submatrices equal to target')}</small><b>${v.result}</b></section>`:''}<nav class="md-controls">${[['band','Đổi dải hàng','Next row band'],['lookup','Tra prefix','Look up prefix'],['add','Cộng hình','Add matches'],['done','Kết quả','Result']].map(([kind,a,b])=>`<button type="button" data-sm1074-jump="${kind}" ${submatrix1074Next(kind)<0?'disabled':''}>${t(a,b)} →</button>`).join('')}</nav><nav class="md-controls examples">${[t('Mẫu','Sample'),t('Số âm','Negative values'),t('Nhiều số 0','All zeros'),t('Không có hình','No matches')].map((label,i)=>`<button type="button" data-sm1074-example="${i}">${label}</button>`).join('')}</nav></div>`;
    host.querySelectorAll?.('[data-sm1074-rect]').forEach(button=>button.addEventListener('click',()=>{selected=Number(button.dataset.sm1074Rect);draw();}));
    host.querySelectorAll?.('[data-sm1074-step]').forEach(button=>button.addEventListener('click',()=>seek(Number(button.dataset.sm1074Step))));
    host.querySelectorAll?.('[data-sm1074-jump]').forEach(button=>button.addEventListener('click',()=>seek(submatrix1074Next(button.dataset.sm1074Jump))));
    host.querySelectorAll?.('[data-sm1074-example]').forEach(button=>button.addEventListener('click',()=>{const examples=[[[[0,1,0],[1,1,1],[0,1,0]],0],[[[1,-1],[-1,1]],0],[[[0,0],[0,0]],0],[[[1,2],[3,4]],99]];$('arrInput').value=JSON.stringify(examples[Number(button.dataset.sm1074Example)]);runViz();}));
  }
  draw();
}
