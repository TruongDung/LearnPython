'use strict';
function mountainDistinctNext(kind){
  if(typeof steps==='undefined'||typeof stepIndex==='undefined')return -1;
  return steps.findIndex((s,i)=>i>stepIndex&&s.mountainDistinctView&&(kind==='done'?s.final:s.mountainDistinctView.event===kind));
}
function renderMountainDistinctPictures(step){
  const v=step.mountainDistinctView,host=$('treeView');if(!v||!host)return;
  const vi=lang==='vi',t=(a,b)=>vi?a:b,esc=s=>String(s??'…').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const metric=(label,value,tone='')=>`<div class="md-metric ${tone}"><small>${label}</small><b>${esc(value)}</b></div>`;
  const card=(title,body)=>`<section class="md-card"><header>${title}</header>${body}</section>`;
  const chosen=v.final?v.best:v.candidate,x=v.locals,nums=v.nums,n=nums.length;
  const unique=[...new Set(nums)],color=value=>`hsl(${(190+unique.indexOf(value)*137.508)%360} 65% var(--md-lightness))`;
  function bars(){
    const width=Math.max(460,n*47+50),px=i=>35+i*(width-70)/Math.max(1,n-1),base=195,max=Math.max(...nums),top=value=>base-140*value/max;
    const marked=chosen?[chosen.i,chosen.j,chosen.k].filter(i=>i!==null):[];
    const cursor=v.phase==='prefix'?x.i??0:v.phase==='suffix'?x.i??n-1:null;
    return `<div class="md-plot-scroll"><svg class="md-mountain" viewBox="0 0 ${width} 235" style="min-width:${width}px" role="img" aria-label="${t('Chiều cao phần tử và bộ ba hình núi','Array heights and mountain triplet')}"><path class="md-axis" d="M15,${base} H${width-15}"/>
      ${chosen&&chosen.i!==null&&chosen.k!==null?`<path class="md-mountain-path ${chosen.valid===false?'is-invalid':''}" d="M${px(chosen.i)},${top(nums[chosen.i])} L${px(chosen.j)},${top(nums[chosen.j])} L${px(chosen.k)},${top(nums[chosen.k])}"/>`:''}
      ${nums.map((value,i)=>{const role=chosen?.j===i?'peak':chosen?.i===i?'left':chosen?.k===i?'right':'';return `<g class="md-bar ${role} ${i===cursor?'is-current':''} ${marked.length&&!marked.includes(i)?'is-dim':''}"><rect x="${px(i)-13}" y="${top(value)}" width="26" height="${base-top(value)}" rx="5"/><text x="${px(i)}" y="${top(value)-9}">${value}</text><text class="md-index" x="${px(i)}" y="215">${i}${role?` · ${role==='peak'?'j':role==='left'?'i':'k'}`:''}</text></g>`;}).join('')}
    </svg></div>`;
  }
  function minRow(label,values,selected,kind){
    return `<div class="md-min-row" style="grid-template-columns:65px repeat(${n},38px)"><b>${label}</b>${nums.map((_,i)=>`<span class="${i===selected?'is-current':''} ${v.phase===kind&&i===(x.i??(kind==='prefix'?0:n-1))?'is-building':''}"><strong>${esc(values?.[i])}</strong><small>${i}</small></span>`).join('')}</div>`;
  }
  function mountain(){
    const i=chosen?.i,j=chosen?.j,k=chosen?.k,total=chosen?.total;
    const details=chosen?`<div class="md-triplet"><span class="left"><small>i = ${esc(i)}</small><b>${i!==null?nums[i]:'…'}</b></span><strong>&lt;</strong><span class="peak"><small>j = ${j}</small><b>${nums[j]}</b></span><strong>&gt;</strong><span class="right"><small>k = ${esc(k)}</small><b>${k!==null?nums[k]:'…'}</b></span><em>${chosen.valid===null?'…':chosen.valid?'✓':'×'}</em></div><div class="md-formula">${i===null?'…':nums[i]} + ${nums[j]} + ${k===null?'…':nums[k]} = <b>${esc(total)}</b></div>`:`<div class="md-wait">i &lt; j &lt; k · nums[i] &lt; nums[j] &gt; nums[k]</div>`;
    return card(t('Hai đầu thấp · đỉnh ở giữa','Low endpoints · a peak between them'),bars())+card(t('Min đã tính · loại chính vị trí đỉnh','Computed minima · exclude the peak itself'),`<div class="md-min-scroll">${minRow('prefix →',v.prefix,j===undefined||j===null?null:j-1,'prefix')}${minRow('← suffix',v.suffix,j===undefined||j===null?null:j+1,'suffix')}</div>`)+card(chosen?`${t('Xét đỉnh','Peak')} j = ${j}`:t('Chờ chọn đỉnh','Choose a peak next'),details)+metric('answer',v.answer,'md-best')+(v.peaks.length?card(t('Các đỉnh đã kiểm tra','Checked peaks'),`<nav class="md-ledger">${v.peaks.map(p=>`<button type="button" data-md-step="${p.step}" class="${v.best?.j===p.j?'is-best':''} ${v.candidate?.j===p.j?'is-current':''}"><small>j=${p.j}</small><b>[${nums[p.i]}, ${nums[p.j]}, ${nums[p.k]}] ${p.valid?'✓':'×'}</b><span>Σ ${esc(p.total)}</span></button>`).join('')}</nav>`):'');
  }
  function squares(){
    const [left,right]=v.range??[],hasRange=!!v.range,d=v.count;
    const array=`<div class="md-array">${nums.map((value,i)=>`<span class="md-value ${hasRange&&i>=left&&i<=right?'is-in-range':''} ${hasRange&&i===right?'is-current':''}" style="--tone:${color(value)}"><b>${value}</b><small>${i}${i===left?' · L':''}${i===right?' · R':''}</small></span>`).join('')}</div>`;
    const seen=`<div class="md-seen">${v.seen.map(value=>`<span style="--tone:${color(value)}" class="${hasRange&&value===nums[right]?'is-current':''}">${value}</span>`).join('')||'∅'}</div>${v.repeat!==null?`<div class="md-note">${nums[right]} · ${v.repeat?t('đã có trong seen','already in seen'):t('giá trị mới','new value')}</div>`:''}`;
    const square=v.square===null?'<div class="md-wait">d × d = …</div>':`<div class="md-square-demo"><div class="md-square-grid" style="grid-template-columns:repeat(${d},9px)" role="img" aria-label="${d} × ${d} = ${v.square}">${Array.from({length:v.square},()=>'<i></i>').join('')}</div><b>${d} × ${d} = ${v.square}</b></div>`;
    const matrix=`<div class="md-table-scroll"><table class="md-matrix"><thead><tr><th>L / R</th>${nums.map((_,i)=>`<th>${i}</th>`).join('')}</tr></thead><tbody>${nums.map((_,i)=>`<tr><th>${i}</th>${nums.map((_,j)=>{const row=v.ledger.find(r=>r.left===i&&r.right===j);return `<td class="${j<i?'is-empty':''} ${i===left&&j===right?'is-current':''}">${j<i?'':row?`<button type="button" data-md-step="${row.step}"><small>${row.distinct}²</small><b>${row.square}</b></button>`:'·'}</td>`;}).join('')}</tr>`).join('')}</tbody></table></div>`;
    return card(hasRange?`${t('Đoạn đang xét','Current subarray')} [${left}, ${right}]`:'nums',array)+card('seen · '+t('mỗi giá trị chỉ một lần','each value once'),seen)+`<div class="md-metrics">${metric('distinct',v.count,'md-count')}${metric('square',v.square,'md-square')}${metric('answer',v.answer,'md-best')}</div>`+card(t('Một ô cho mỗi giá trị khác nhau ở mỗi chiều','d distinct values along each dimension'),square)+card(t('Đóng góp đã cộng · hàng L, cột R','Added contributions · row L, column R'),matrix)+(v.final?card(t('Mỗi đoạn con được cộng đúng một lần','Each subarray is added once'),`<div class="md-formula">${v.ledger.map(r=>r.square).join(' + ')} = <b>${v.result}</b></div>`):'');
  }
  const action=(()=>{
    if(v.final)return `${t('Kết quả','Result')}: ${v.result}`;
    if(v.event==='prefix')return `prefix[${x.i??0}] = ${x.prefix[x.i??0]}`;
    if(v.event==='suffix'){const i=v.source==='suffix[n-1] = nums[n-1]'?n-1:x.i;return `suffix[${i}] = ${x.suffix[i]}`;}
    if(v.event==='check')return v.branch?t('Hai đầu đều thấp hơn đỉnh ✓','Both endpoints are lower ✓'):t('Có đầu không thấp hơn đỉnh ×','An endpoint is not lower ×');
    if(v.event==='record')return `answer ← ${v.answer}`;
    if(v.event==='repeat')return `${nums[v.range[1]]} · ${t('lặp lại, seen không tăng','repeated; seen does not grow')}`;
    if(v.event==='count')return `distinct = ${v.count}`;
    if(v.event==='square')return `${v.count}² = ${v.square}`;
    if(v.event==='add')return `answer += ${v.square} → ${v.answer}`;
    return esc(v.source);
  })();
  const nav=v.id===2909?[['prefix','Min trái','Left min'],['suffix','Min phải','Right min'],['check','Xét đỉnh','Check peak'],['record','Kỷ lục','Record'],['done','Kết quả','Result']]:[['extend','Mở rộng','Extend'],['count','Đếm distinct','Count distinct'],['add','Cộng bình phương','Add square'],['done','Kết quả','Result']];
  const examples=v.id===2909?[[[8,6,1,5,3],'Mẫu','Sample'],[[5,4,8,7,10,2],'Nhiều đỉnh','Several peaks'],[[1,2,3,4,5],'Không có núi','No mountain'],[[2,2,2],'Bằng nhau','Equal values']]:[[[1,2,1],'Có phần tử lặp','Repeated value'],[[1,1,1],'Toàn giống','All equal'],[[1,2,3],'Toàn khác','All distinct'],[[7],'Một phần tử','One value']];
  host.innerHTML=`<div class="md-viz md-${v.id}"><div class="md-event"><small>L${v.line} · ${esc(v.phase)}</small><strong>${action}</strong></div>${v.id===2909?mountain():squares()}${v.final?`<section class="md-result"><small>${v.id===2909&&v.result===-1?t('Không có i < j < k thỏa hình núi','No valid mountain triplet'):t('Kết quả','Result')}</small><b>${v.result}</b></section>`:''}<nav class="md-controls">${nav.map(([kind,a,b])=>`<button type="button" data-md-jump="${kind}" ${mountainDistinctNext(kind)<0?'disabled':''}>${t(a,b)} →</button>`).join('')}</nav><nav class="md-controls examples">${examples.map(([_,a,b],i)=>`<button type="button" data-md-example="${i}">${t(a,b)}</button>`).join('')}</nav></div>`;
  const seek=index=>{if(index<0)return;if(typeof stopPlay==='function')stopPlay();stepIndex=index;renderStep();};
  host.querySelectorAll?.('[data-md-step]').forEach(button=>button.addEventListener('click',()=>seek(Number(button.dataset.mdStep))));
  host.querySelectorAll?.('[data-md-jump]').forEach(button=>button.addEventListener('click',()=>seek(mountainDistinctNext(button.dataset.mdJump))));
  host.querySelectorAll?.('[data-md-example]').forEach(button=>button.addEventListener('click',()=>{$('arrInput').value=JSON.stringify([examples[Number(button.dataset.mdExample)][0]]);runViz();}));
}
