'use strict';

function pairDifferencesHTML(step,language) {
  const {pairDifferencesView:d,catalogLessonView:v}=step;
  const [a,b]=v.args, x=v.locals, n=a.length;
  const t=(vi,en)=>language==='vi'?vi:en;
  const presets=[
    [t('Mẫu','Example'),[[2,1,2,1],[1,2,1,2]]],
    [t('Nhiều cặp','Many pairs'),[[4,8,2,6,2],[2,3,5,3,4]]],
    [t('Tổng 0','Zero sum'),[[1,2,3],[3,2,1]]],
    [t('Một cột','One column'),[[5],[1]]]
  ];
  const nav=presets.map(([name,args])=>`<button type="button" data-pd-input="${JSON.stringify(args)}"
    aria-pressed="${JSON.stringify(args)===JSON.stringify(v.args)}">${name}</button>`).join('');
  const jumps=[['sort',t('Sắp xếp','Sort')],['compare',t('So sánh','Compare')],['decision',t('Đếm / bỏ','Count / skip')]];
  const controls=jumps.map(([event,label])=>`<button type="button" data-pd-next="${event}">${label} →</button>`).join('');
  const {left:L,right:R}=x, check=d.check;
  const sign=value=>value>0?'+'+value:String(value);
  const width=74+n*68, pos=i=>106+i*68;
  const cells=[],links=[],arcs=[],labels=[];
  function cell(i,y,value,style) {
    return `<g class="pd-cell ${style}" transform="translate(${pos(i)} ${y})">
      <rect x="-30" y="-16" width="60" height="32" rx="7"/>
      <text y="1" style="font-size:${String(value).length>5?13:17}px">${value}</text></g>`;
  }
  const label=(y,text)=>`<text x="34" y="${y}" class="pd-label">${text}</text>`;
  labels.push(label(40,'nums1'),label(80,'− nums2'),label(125,'diff'));
  if(d.sorted)labels.push(label(216,t('Tăng ↑','Sorted')));
  for(let i=0;i<n;i++){
    const src=d.sorted?d.order[i]:i;
    const focused=d.column===i;
    const selected=d.sorted && (d.order[L]===i || d.order[R]===i);
    const original=focused?'active':selected?'endpoint':'';
    labels.push(`<text class="pd-label" x="${pos(i)}" y="10">[${i}]</text>`);
    cells.push(cell(i,40,a[i],original),cell(i,80,b[i],original));
    const difference=d.sorted ? a[i]-b[i] : x.diff?.[i];
    cells.push(cell(i,125,difference===undefined?'·':sign(difference),original));
    if(!d.sorted)continue;
    const endpoint=i===L||i===R;
    const style=endpoint?'active':i<L||i>R?'past':'';
    links.push(`<path class="${endpoint?'endpoint':''}" d="M${pos(src)} 141 C${pos(src)} 172 ${pos(i)} 172 ${pos(i)} 199"/>`);
    cells.push(cell(i,216,sign(x.diff[i]),style));
    const marker=i===L&&i===R?'L=R':i===L?'L':i===R?'R':'';
    if(marker)labels.push(`<text class="pd-pointer" x="${pos(i)}" y="248">${marker}</text>`);
  }
  // The smaller endpoint decides whether an entire block can be counted.
  if(check){
    const good=check.sum>0;
    for(let k=0;k<R-L;k++){
      const i=good?L+k:L, j=good?R:R-k;
      const h=268+Math.round(42*(j-i)/(R-L));
      arcs.push(`<path class="${good?'accept':'reject'}" d="M${pos(i)} 258 Q${(pos(i)+pos(j))/2} ${2*h-258} ${pos(j)} 258"/>
        <circle cx="${pos(i)}" cy="258" r="3"/><circle cx="${pos(j)}" cy="258" r="3"/>`);
    }
  }
  const height=check?324:d.sorted?266:151;
  const svg=`<svg class="pd-grid" role="img" aria-label="${t('Hiệu theo cột','Column differences')}"
    viewBox="0 0 ${width} ${height}" style="min-width:${n<=5?0:width*.78}px;max-width:${width*1.23}px">
    ${links.join('')}${cells.join('')}${labels.join('')}
    <g class="${check?.sum>0?'accept':'reject'}">${arcs.join('')}</g></svg>`;
  let equation='';
  if(d.column!==null){
    const i=d.column;
    equation=`${a[i]} − ${b[i]} = <b>${x.diff[i]??'?'}</b>`;
  } else if(check){
    const ok=check.sum>0, [i,j]=[d.order[L],d.order[R]].sort((u,w)=>u-w);
    equation=`<small>[${i}, ${j}] · ${a[i]} + ${a[j]} ${ok?'>':'≤'} ${b[i]} + ${b[j]}</small>
      <strong class="${ok?'accept':'reject'}">${x.diff[L]} + (${x.diff[R]}) = ${check.sum} ${ok?'>':'≤'} 0</strong>
      <b>${ok?`${R} − ${L} = ${R-L} ${t('cặp','pairs')}`:t('Bỏ L →','Skip L →')}</b>`;
  } else if(v.final) equation=`✓ ${x.answer} ${t('cặp','pairs')}`;
  else if(d.event==='skip')equation='L → '+L;
  else if(v.source.trim()==='right -= 1')equation='R ← '+R;
  else equation=d.sorted?'diff[L] + diff[R] > 0 ?':'nums1 − nums2 → diff';
  const trail=d.history.map(item=>`<button type="button" class="${item.gain?'accept':'reject'}" data-pd-index="${item.index}">
    L${item.left} · R${item.right} ${item.gain?'+'+item.gain:'×'}</button>`).join('');
  const pairs=[];
  if(v.final && x.answer && x.answer<=36) {
    for(const item of d.history) {
      for(let i=0;i<item.gain;i++) {
        const [u,w]=[d.order[item.left+i],d.order[item.right]].sort((p,q)=>p-q);
        pairs.push(`<button type="button" data-pd-index="${item.index}"><b>[${u}, ${w}]</b> ${a[u]+a[w]} &gt; ${b[u]+b[w]}</button>`);
      }
    }
  }
  return `<section class="pd-viz"><nav>${nav}</nav>
    <div class="pd-board">
      <header><span>${d.sorted?t('Hai con trỏ','Two pointers'):t('Trừ từng cột','Subtract columns')}</span>
      <b>answer = ${x.answer??'·'}</b></header>
      <div class="pd-scroll">${svg}</div>
      <div class="pd-equation">${equation}</div>
    </div>${pairs.length?`<div class="pd-history pd-pairs">${pairs.join('')}</div>`:''}
    ${v.final?'':`<nav>${controls}</nav>`}${trail?`<div class="pd-history">${trail}</div>`:''}</section>`;
}

function renderPairDifferences1885(step) {
  const host=$('treeView');
  const scroll=host.querySelector('.pd-scroll')?.scrollLeft??0;
  host.innerHTML=pairDifferencesHTML(step,lang);
  const viewport=host.querySelector('.pd-scroll');
  viewport.scrollLeft=stepIndex===0?0:scroll;
  host.querySelectorAll('button').forEach(button=>{
    button.onkeydown=e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation();};
    const {pdInput,pdNext,pdIndex}=button.dataset;
    if(pdInput){
      button.onclick=()=>{stopPlay();$('arrInput').value=pdInput;runViz();};
      return;
    }
    const target=pdIndex!==undefined?Number(pdIndex):steps.findIndex((s,i)=>{
      const event=s.pairDifferencesView?.event;
      return i>stepIndex && (pdNext==='decision' ? event==='count'||event==='skip' : event===pdNext);
    });
    button.disabled=target<0||target===stepIndex;
    button.onclick=()=>{if(target>=0){stopPlay();stepIndex=target;renderStep();}};
  });
}
