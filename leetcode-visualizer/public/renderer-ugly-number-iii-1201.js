'use strict';
function ugly1201Next(kind){
  if(typeof steps==='undefined'||typeof stepIndex==='undefined')return -1;
  return steps.findIndex((s,i)=>i>stepIndex&&s.ugly1201View&&(kind==='done'?s.final:s.ugly1201View.event===kind));
}
function renderUgly1201Pictures(step){
  const v=step.ugly1201View,host=$('treeView');if(!v||!host)return;
  const vi=lang==='vi',t=(a,b)=>vi?a:b,esc=s=>String(s??'…').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ds=[v.a,v.b,v.c],x=v.final?v.answer:v.mid,letters=['A','B','C'],cellWidth=x>99999?92:x>999?60:x>99?42:30;
  let values=[];
  if(x!==null){
    if(x<=18)values=Array.from({length:x},(_,i)=>i+1);
    else{const chosen=new Set([1,2,3,4,Math.min(...ds),...Array.from({length:8},(_,i)=>x-7+i)]);const sorted=[...chosen].filter(i=>i>=1&&i<=x).sort((a,b)=>a-b);for(const i of sorted){if(values.length&&i>values.at(-1)+1)values.push(null);values.push(i);}}
  }
  const membership=i=>ds.map(d=>i%d===0);
  let selected=values.find(i=>i!==null&&membership(i).filter(Boolean).length>=2)??values.find(i=>i!==null&&membership(i).some(Boolean))??null;
  const eventText=()=>{
    if(v.final)return `${v.answer} · ${t('số thứ','number #')} ${v.n}`;
    if(v.event==='mid')return `mid = ⌊(${v.lo} + ${v.hi}) / 2⌋ = ${v.mid}`;
    if(v.event==='add')return `${t('Cộng 3 tập','Add 3 sets')} → total = ${v.total}`;
    if(v.event==='subtract')return `${t('Trừ phần đếm trùng','Remove pair overlaps')} → total = ${v.total}`;
    if(v.event==='restore')return `${t('Thêm lại giao cả 3','Restore triple overlap')} → total = ${v.total}`;
    if(v.event==='count'||v.event==='decision')return `count(${v.mid}) = ${v.count} ${v.count>=v.n?'≥':'<'} ${v.n}`;
    if(v.event==='move')return v.count>=v.n?`hi ← ${v.hi} · ${t('giữ mid','keep mid')}`:`lo ← ${v.lo} · ${t('bỏ cả mid','exclude mid')}`;
    if(v.event==='lcm')return t('LCM = bước nhảy tới bội chung','LCM = spacing between shared multiples');
    return t('Tìm x nhỏ nhất có đủ n số','Find the smallest x with n numbers');
  };
  function range(){
    if(v.lo===null)return `<div class="u1201-wait">lo … <span>→</span> hi …</div>`;
    const lower=v.probe?.lo??v.lo,upper=v.probe?.hi??v.hi,scale=value=>30+420*(value-lower)/Math.max(1,upper-lower);
    const l=scale(v.lo),h=scale(v.hi),m=v.mid===null?null:scale(v.mid);
    return `<svg viewBox="0 0 480 93" class="u1201-range" role="img" aria-label="lo ${v.lo}, hi ${v.hi}${v.mid===null?'':`, mid ${v.mid}`}">
      <rect x="30" y="36" width="420" height="12" rx="6" class="u1201-discard"/>
      <rect x="${l}" y="36" width="${Math.max(2,h-l)}" height="12" rx="6" class="u1201-keep"/>
      <circle cx="${l}" cy="42" r="5" class="u1201-bound"/><text x="${l}" y="70" text-anchor="${l<65?'start':'middle'}">${v.lo===v.hi?'lo = hi':'lo'} ${v.lo}</text>
      ${v.lo===v.hi?'':`<circle cx="${h}" cy="42" r="5" class="u1201-bound"/><text x="${h}" y="70" text-anchor="${h>410?'end':'middle'}">hi ${v.hi}</text>`}
      ${m===null?'':`<path d="M${m},22 v32" class="u1201-mid"/><text x="${m}" y="15" text-anchor="${m<85?'start':m>395?'end':'middle'}" class="u1201-mid-label">mid ${v.mid}</text>`}
      <text x="30" y="89" class="u1201-axis">${lower}</text><text x="450" y="89" text-anchor="end" class="u1201-axis">${upper}</text>
    </svg>`;
  }
  function rows(){
    if(!values.length)return `<div class="u1201-wait">1 … mid <span>→</span> ${t('chờ chọn mid','choose mid first')}</div>`;
    return `<div class="u1201-multiples-scroll"><div class="u1201-multiples" style="grid-template-columns:38px repeat(${values.length},${cellWidth}px)">${[...letters,'∪'].map((label,row)=>`<b class="u1201-row-label tone${row}" title="${row===3?t('Hợp · mỗi số đúng một lần','Union · each number once'):`${label}: ${t('bội của','multiples of')} ${ds[row]}`}">${label}</b>${values.map(i=>{
      if(i===null)return '<span class="u1201-gap">⋯</span>';
      const matches=membership(i),on=row===3?matches.some(Boolean):matches[row],overlap=matches.filter(Boolean).length;
      const body=`<b>${on?i:'·'}</b>${row===3&&on?`<span class="u1201-dots">${matches.map((yes,k)=>`<i class="tone${k} ${yes?'on':''}"></i>`).join('')}</span>`:''}`;
      return row===3&&on?`<button type="button" class="u1201-number tone3 overlap-${overlap} ${i===selected?'is-selected':''} ${v.final&&i===v.answer?'is-answer':''}" data-u1201-number="${i}" aria-label="${t('Xem số','Inspect number')} ${i}">${body}</button>`:`<span class="u1201-number tone${row} ${on?'is-on':'is-off'} ${i===selected?'is-selected':''}">${body}</span>`;
    }).join('')}`).join('')}</div></div>`;
  }
  function inspect(){
    if(selected===null)return '';
    const m=membership(selected),bits=[...m,m[0]&&m[1],m[0]&&m[2],m[1]&&m[2],m.every(Boolean)];
    return `<div class="u1201-inspect"><span>${t('Đếm riêng số','Count just')} <b>${selected}</b></span><div>${bits.map((yes,i)=>yes?`<span class="u1201-copy ${i<3?`tone${i}`:'tone3'}">${i<3||i===6?'+':'−'}1<small>${['A','B','C','AB','AC','BC','ABC'][i]}</small></span>`:'').join('')}<strong>= 1 ✓</strong></div></div>`;
  }
  function draw(){
    const complete=v.count!==null,phase=v.final?3:v.phase==='move'?2:complete?1:0;
    const shown=v.final&&!v.terms.length?0:v.stage;
    const countLabel=v.final?`count(${v.answer}) = ${v.proof.at}`:v.total===null?'total = …':`${complete?`count(${v.mid})`:'total'} = ${v.total}`;
    host.innerHTML=`<section class="u1201-viz">
      <div class="u1201-goal"><b>${t('Tìm số thứ','Find number #')} ${v.n}</b><div>${ds.map((d,i)=>`<span class="tone${i}">${letters[i]} <b>÷${d}</b></span>`).join('')}</div></div>
      <div class="u1201-phases">${[t('Đếm bội số','Count multiples'),t('So với n','Compare to n'),t('Thu hẹp','Narrow range')].map((name,i)=>`<span class="${i===phase?'is-active':i<phase?'is-done':''}"><b>${i<phase?'✓':i+1}</b>${name}</span>`).join('<i>→</i>')}</div>
      <div class="u1201-event"><small title="${t('Trạng thái sau dòng vừa chạy','State after the highlighted line executes')}">L${v.line} · ${v.scope==='count'?'count':'main'}</small><strong>${esc(eventText())}</strong></div>
      <section class="u1201-card"><header><b>${t('Khoảng còn giữ','Remaining interval')}</b><span>${v.lo===null?'…':`${v.hi-v.lo+1} ${t('ứng viên','candidates')}`}</span></header>${range()}${v.event==='move'?`<div class="u1201-move ${v.count>=v.n?'is-pass':'is-fail'}"><b>${v.count} ${v.count>=v.n?'≥':'<'} ${v.n}</b><span>→ ${v.count>=v.n?'hi = mid':'lo = mid + 1'}</span><strong>[${v.lo}, ${v.hi}]</strong></div>`:''}</section>
      <section class="u1201-card"><header><b>${x===null?t('Các tập bội số','Multiple sets'):`1 → ${x}`}</b><span>${x>18?t('Trích đoạn · cuộn ngang','Sample · scroll sideways'):t('Cùng cột = cùng một số','Same column = same number')}</span></header>${rows()}${inspect()}</section>
      <section class="u1201-card"><header><b>${esc(countLabel)}</b><span>${t('cần','need')} ${v.n}</span></header><div class="u1201-terms">${['A','B','C','AB','AC','BC','ABC'].map((label,i)=>`<div class="u1201-term ${i<3?`tone${i}`:'tone3'} ${i>=shown?'is-pending':''} ${v.event==='add'&&i<3||v.event==='subtract'&&i>=3&&i<6||v.event==='restore'&&i===6?'is-current':''}"><small>${i<3||i===6?'+':'−'} ${label}</small><b>${i<shown?v.terms[i]?.value??'…':'…'}</b></div>`).join('')}</div>
        ${complete||v.final?`<div class="u1201-verdict ${(v.final||v.count>=v.n)?'is-pass':'is-fail'}"><b>${v.final?v.proof.at:v.count} ${v.final||v.count>=v.n?'≥':'<'} ${v.n}</b><span>${v.final||v.count>=v.n?t('Đủ số ✓','Enough ✓'):t('Còn thiếu','Not enough')}</span></div>`:''}
        <details class="u1201-lcm" ${v.event==='lcm'?'open':''}><summary>${t('Bước nhảy bội chung · LCM','Shared-multiple spacing · LCM')}</summary><div>${Object.entries(v.lcms).map(([name,value])=>`<span>${name.toUpperCase()} <b>${esc(value)}</b></span>`).join('')}</div></details>
      </section>
      ${v.final?`<section class="u1201-result"><b>${v.answer}</b><span>${t('Số thứ','Number #')} ${v.n}<small>count(${v.answer-1}) = ${v.proof.before} &lt; ${v.n} ≤ ${v.proof.at} = count(${v.answer})</small></span></section>`:''}
      <nav class="u1201-controls">${[['mid','Chọn mid','Next mid'],['count','Đếm xong','Finish count'],['move','Thu hẹp','Narrow'],['done','Kết quả','Result']].map(([kind,a,b])=>`<button type="button" data-u1201-jump="${kind}" ${ugly1201Next(kind)<0?'disabled':''}>${t(a,b)} →</button>`).join('')}</nav>
      <nav class="u1201-controls u1201-examples">${[t('Có bội trùng','Shared multiples'),t('Cả 3 tập trùng','Three identical sets'),t('Ước lớn','Large divisors')].map((label,i)=>`<button type="button" data-u1201-example="${i}">${label}</button>`).join('')}</nav>
    </section>`;
    host.querySelectorAll?.('[data-u1201-number]').forEach(button=>button.addEventListener('click',()=>{selected=Number(button.dataset.u1201Number);draw();}));
    host.querySelectorAll?.('[data-u1201-jump]').forEach(button=>button.addEventListener('click',()=>{const next=ugly1201Next(button.dataset.u1201Jump);if(next<0)return;if(typeof stopPlay==='function')stopPlay();stepIndex=next;renderStep();}));
    host.querySelectorAll?.('[data-u1201-example]').forEach(button=>button.addEventListener('click',()=>{const example=[[6,2,3,5],[5,2,2,2],[1000000,999979,999983,1000000]][Number(button.dataset.u1201Example)];$('arrInput').value=String(example[0]);['a','b','c'].forEach((name,i)=>{$(`param-${name}`).value=String(example[i+1]);});runViz();}));
  }
  draw();
}
