'use strict';
function sumGame1927Next(kind){
  if(typeof steps==='undefined'||typeof stepIndex==='undefined')return -1;
  return steps.findIndex((s,i)=>i>stepIndex&&s.sumGame1927View&&(kind==='done'?s.final:kind==='count'?['digit','question'].includes(s.sumGame1927View.event):kind==='rule'?['turns','fixed','swing'].includes(s.sumGame1927View.event):false));
}
function renderSumGame1927Pictures(step){
  const v=step.sumGame1927View,host=$('treeView');if(!v||!host)return;
  const vi=lang==='vi',t=(a,b)=>vi?a:b,esc=value=>String(value??'…').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let digit=4,pairIndex=Math.max(0,v.pairs.findIndex(p=>p.kind==='complement'));
  const side=i=>`${i<v.half?'L':'R'}${i}`;
  const action=()=>{
    if(v.final)return v.answer?t('Alice có thể buộc hai tổng khác nhau','Alice can force different sums'):t('Bob luôn giữ được hai tổng bằng nhau','Bob can always force equal sums');
    if(v.event==='digit')return `${v.current<v.half?'left_sum':'right_sum'} += ${v.num[v.current]}`;
    if(v.event==='question')return `${v.current<v.half?'left_q':'right_q'} += 1`;
    if(v.event==='turns')return `${v.questions} ${t('ô ? → đếm lượt đi','? cells → count turns')}`;
    if(v.event==='parity')return v.questions%2?t('Số ? lẻ → Alice đi cuối','Odd ? count → Alice moves last'):t('Số ? chẵn → mỗi người cùng số lượt','Even ? count → equal turn counts');
    if(v.event==='fixed')return `fixed2 = 2 × (${v.leftSum} − ${v.rightSum}) = ${v.fixed2}`;
    if(v.event==='swing')return `swing2 = 9 × (${v.rightQ} − ${v.leftQ}) = ${v.swing2}`;
    return t('Chữ số → cộng tổng · ? → tăng bộ đếm','Digit → add to sum · ? → increment count');
  };
  function halves(){
    const activePair=v.pairs[pairIndex]?.cells??[];
    return `<div class="sg1927-halves">${[0,1].map(s=>{
      const start=s*v.half,sum=s?v.rightSum:v.leftSum,q=s?v.rightQ:v.leftQ;
      return `<section class="sg1927-half side${s}"><header><b>${s?t('Nửa phải','Right half'):t('Nửa trái','Left half')}</b><span>${start}…${start+v.half-1}</span></header><div class="sg1927-cells">${[...v.num.slice(start,start+v.half)].map((ch,j)=>{const i=start+j;return `<span class="sg1927-cell ${ch==='?'?'is-question':''} ${v.scanned.includes(i)?'is-scanned':'is-pending'} ${v.phase==='scan'&&v.current===i?'is-current':''} ${activePair.includes(i)?'is-pair':''}"><b>${ch}</b><small>${i}</small></span>`;}).join('')}</div><div class="sg1927-half-counts"><div><small>Σ ${t('đã quét','scanned')}</small><b>${esc(sum)}</b></div><div><small>? ${t('đã đếm','counted')}</small><b>${esc(q)}</b></div></div></section>`;
    }).join('')}</div>`;
  }
  function turns(){
    if(v.questions===null)return `<div class="sg1927-wait">Alice → Bob → Alice → Bob …</div>`;
    const q=v.questions,shown=q<=16?Array.from({length:q},(_,i)=>i):[0,1,2,3,4,5,null,q-3,q-2,q-1];
    return `<div class="sg1927-turns">${shown.map(i=>i===null?'<span>…</span>':`<span class="${i%2?'bob':'alice'} ${i===q-1?'is-last':''}"><b>${i%2?'B':'A'}</b><small>${i+1}</small></span>`).join('')||`<span class="sg1927-muted">${t('Không có lượt đi','No moves')}</span>`}</div><div class="sg1927-turn-counts"><span class="alice">Alice <b>${Math.ceil(q/2)}</b></span><span class="bob">Bob <b>${Math.floor(q/2)}</b></span>${q?`<strong>${q%2?'Alice':'Bob'} ${t('đi cuối','moves last')}</strong>`:''}</div>`;
  }
  function balance(){
    if(v.questions===null)return '';
    if(v.questions%2)return `<section class="sg1927-card"><header>${t('Ở lượt cuối của Alice','On Alice’s last move')}</header><div class="sg1927-last-options">${Array.from({length:10},(_,i)=>`<span>${i}</span>`).join('')}</div><div class="sg1927-rule">10 ${t('lựa chọn · tối đa 1 cách giữ hai tổng bằng nhau','choices · at most 1 keeps the sums equal')}</div></section>`;
    const ready=v.fixed2!==null&&v.swing2!==null;
    return `<section class="sg1927-card"><header>${t('Điều kiện Bob giữ cân bằng','Bob’s balance condition')}</header><div class="sg1927-equation"><div class="side0"><small>2 × (ΣL − ΣR)</small><b>${esc(v.fixed2)}</b><code>2 × (${v.leftSum} − ${v.rightSum})</code></div><strong>${ready?(v.fixed2===v.swing2?'=':'≠'):'?'}</strong><div class="side1"><small>9 × (?R − ?L)</small><b>${esc(v.swing2)}</b><code>9 × (${v.rightQ} − ${v.leftQ})</code></div></div>${ready?`<div class="sg1927-rule ${v.fixed2===v.swing2?'is-equal':'is-unequal'}">${v.fixed2} ${v.fixed2===v.swing2?'=':'≠'} ${v.swing2}</div>`:''}</section>`;
  }
  function pairing(){
    if(!v.final||v.answer)return '';
    const cross=Math.min(v.leftQ,v.rightQ),leftPairs=(v.leftQ-cross)/2,rightPairs=(v.rightQ-cross)/2;
    const proof=`<div class="sg1927-forced"><span class="side0">${v.leftSum} + ${leftPairs*9}</span><b>=</b><span class="side1">${v.rightSum} + ${rightPairs*9}</span><strong>✓</strong></div>`;
    if(!v.pairs.length)return `<section class="sg1927-card"><header>${t('Hai tổng cố định đã bằng nhau','The fixed sums already match')}</header>${proof}</section>`;
    const pair=v.pairs[pairIndex],response=pair.kind==='mirror'?digit:9-digit;
    return `<section class="sg1927-card"><header>${t('Một cặp lượt · Bob đáp lại Alice','One pair of moves · Bob responds to Alice')}</header><nav class="sg1927-pair-picker">${v.pairs.map((p,i)=>`<button type="button" data-sg1927-pair="${i}" aria-pressed="${i===pairIndex}">${side(p.cells[0])} ↔ ${side(p.cells[1])}</button>`).join('')}</nav><div class="sg1927-demo"><div class="alice"><small>Alice · ${side(pair.cells[0])}</small><b>${digit}</b></div><span>→</span><div class="bob"><small>Bob · ${side(pair.cells[1])}</small><b>${response}</b></div><strong>${pair.kind==='mirror'?`${digit} − ${response} = 0`:`${digit} + ${response} = 9`}</strong></div><div class="sg1927-digit-picker" aria-label="${t('Chữ số Alice chọn trong minh họa','Alice’s demonstration digit')}">${Array.from({length:10},(_,i)=>`<button type="button" data-sg1927-digit="${i}" aria-pressed="${i===digit}">${i}</button>`).join('')}</div><div class="sg1927-rule">${pair.kind==='mirror'?t('Khác nửa → Bob điền cùng chữ số','Opposite halves → Bob copies the digit'):t('Cùng nửa → Bob điền 9 − chữ số','Same half → Bob chooses 9 − digit')}</div>${proof}<small class="sg1927-muted">${t('Cặp khác nửa triệt tiêu; mỗi cặp còn lại cùng nửa bù đúng 9.','Cross-half pairs cancel; each remaining same-half pair adds exactly 9.')}</small></section>`;
  }
  function draw(){
    const phase=v.final?3:v.questions===null?0:v.fixed2===null?1:2;
    host.innerHTML=`<div class="sg1927-viz"><div class="sg1927-goals"><span class="alice">Alice <b>ΣL ≠ ΣR</b></span><span class="bob">Bob <b>ΣL = ΣR</b></span></div><div class="sg1927-phases">${[t('Quét hai nửa','Scan halves'),t('Đếm lượt','Count turns'),t('Cân bằng','Balance')].map((label,i)=>`<span class="${i===phase?'is-active':i<phase?'is-done':''}"><b>${i<phase?'✓':i+1}</b>${label}</span>`).join(' → ')}</div><div class="sg1927-event"><small title="${t('Trạng thái sau dòng vừa chạy','State after the highlighted line executes')}">L${v.line}</small><strong>${esc(action())}</strong></div>${halves()}<section class="sg1927-card"><header>${t('Lượt đi · A trước, B sau','Turns · A first, then B')}<span>${esc(v.questions)} ?</span></header>${turns()}</section>${balance()}${v.final?`<section class="sg1927-result ${v.answer?'alice':'bob'}"><b>${v.answer?'Alice':'Bob'} ${t('thắng','wins')}</b><span>return ${v.answer?'True':'False'}</span></section>`:''}${pairing()}<nav class="sg1927-controls">${[['count','Đếm tiếp','Next count'],['rule','Điều kiện','Next condition'],['done','Kết quả','Result']].map(([kind,a,b])=>`<button type="button" data-sg1927-jump="${kind}" ${sumGame1927Next(kind)<0?'disabled':''}>${t(a,b)} →</button>`).join('')}</nav><nav class="sg1927-controls examples">${[['?3295???','Bob bù 9','Bob adds 9'],['?0?0','Hai nửa đối xứng','Mirror halves'],['12?0','Alice đi cuối','Alice moves last'],['5023','Không có ?','No ?'],['1?2?','Hai tổng lệch','Unequal sums']].map(([num,a,b])=>`<button type="button" data-sg1927-example="${num}">${t(a,b)}</button>`).join('')}</nav></div>`;
    host.querySelectorAll?.('[data-sg1927-digit]').forEach(button=>button.addEventListener('click',()=>{digit=Number(button.dataset.sg1927Digit);draw();}));
    host.querySelectorAll?.('[data-sg1927-pair]').forEach(button=>button.addEventListener('click',()=>{pairIndex=Number(button.dataset.sg1927Pair);draw();}));
    host.querySelectorAll?.('[data-sg1927-jump]').forEach(button=>button.addEventListener('click',()=>{const next=sumGame1927Next(button.dataset.sg1927Jump);if(next<0)return;if(typeof stopPlay==='function')stopPlay();stepIndex=next;renderStep();}));
    host.querySelectorAll?.('[data-sg1927-example]').forEach(button=>button.addEventListener('click',()=>{$('arrInput').value=button.dataset.sg1927Example;runViz();}));
  }
  draw();
}
