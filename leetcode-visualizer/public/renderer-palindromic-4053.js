'use strict';

function renderPalindromic4053(v, language, inspectIndex = 0) {
  const t = (vi,en) => language === 'vi' ? vi : en;
  const nums = v.args[0], p = v.palindromic4053, x = v.locals || {};
  const current = v.final ? nums[inspectIndex] : p.index >= 0 ? nums[p.index] : null;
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
  const focus=v.final?p.done[inspectIndex]:p.selected;
  let html=`<header class="tp-head"><div><small>LEETCODE 4053 · ±2</small><h2>${t('Nhảy tới số đối xứng','Jump to a palindrome')}</h2></div><div class="tp-total"><strong>${v.final?v.result:x.answer??0}</strong><span>${t('tổng số lần','total moves')}</span></div></header>`;
  html+=`<div class="pp-inputs">${nums.map((value,i)=>{const done=p.done.find(a=>a.index===i),active=v.final?i===inspectIndex:i===p.index;return `<button type="button" class="pp-number ${active?'active':''} ${done?'done':''}" data-pal-index="${i}" aria-label="${t('Xem số ở vị trí','Inspect number at index')} ${i}"><small>#${i}</small><b>${value}</b><span>↓</span><strong data-pal-target="${done?.target??'pending'}">${done?.target??'?'}</strong><small>${done?`${done.cost} ${t('lần','moves')}`:'·'}</small></button>`;}).join('')}</div>`;
  if(current!==null){
    const parity=current%2,reachable=Array.from({length:5},(_,i)=>current+(i-2)*2).filter(n=>n>0),blocked=Array.from({length:4},(_,i)=>current-3+i*2).filter(n=>n>0);
    html+=`<div class="pp-parity"><header><b>${parity?t('Lẻ','Odd'):t('Chẵn','Even')}</b><span>±2 → ${t('giữ chẵn/lẻ','same parity')}</span></header><div class="pp-lanes"><div class="reachable"><div>${reachable.map(n=>`<b class="${n===current?'here':''}">${n}</b>`).join('<span>↔</span>')}</div></div><div class="blocked"><div>${blocked.map(n=>`<s>${n}</s>`).join('<span>×</span>')}</div></div></div></div>`;
    if(!v.final){
      if([9,10,11,12,13,14].includes(v.line)&&Number.isInteger(x.leading)&&!(v.line===9&&!v.branch)){
        html+=`<div class="pp-leading-digits">${Array.from({length:9},(_,i)=>i+1).map(d=>`<span class="${d%2===parity?'allowed':'blocked'} ${d===x.leading?'current':''}">${d}</span>`).join('')}<small>${x.leading}…${x.leading} ${x.leading%2===parity?'✓':'×'}</small></div>`;
      }
      const gen=p.generation;
      if(gen?.text){const reflected=gen.text.slice(0,Math.floor(gen.length/2)).split('').reverse().join('');html+=panel(`${t('Phản chiếu','Mirror')} · ${gen.length} ${t('chữ số','digits')}`,`<div class="pp-build"><div><small>prefix</small><b>${gen.text}</b></div><span>↶</span><div><small>${t('phản chiếu','reflection')}</small><b>${reflected||'∅'}</b></div><span>=</span><div><small>palindrome</small><b>${gen.palindrome??'?'}</b></div></div>${gen.palindrome===null?'':mirror(gen.palindrome)}<div class="pp-commit">${gen.added?'✓ candidates.add':'○ candidates.add'}</div>`);}
      else if([14,15].includes(v.line)&&x.low!==undefined){html+=`<div class="pp-bounds"><small>prefix</small><div>${x.low} ≤ <b>${x.center??'?'}</b> ≤ ${x.high??'?'}</div></div>`;}
      if(p.candidates.length){
        const ranked=[...p.candidates].sort((a,b)=>Math.abs(a-current)-Math.abs(b-current)||a-b),visible=ranked.slice(0,6),latest=gen?.added?gen.palindrome:null;
        if(latest!==null&&!visible.includes(latest))visible.push(latest);
        const closest=p.selected?.target??ranked[0];
        const near=[...new Set([current,...ranked.slice(0,3)])].sort((a,b)=>a-b),min=near[0],range=Math.max(1,near.at(-1)-min),px=n=>45+(n-min)/range*510;
        html+=panel(`${t('Ứng viên đã thử','Candidates tried')} · ${p.candidates.length}`,`<div class="pp-axis-scroll"><svg class="pp-axis" viewBox="0 0 600 101" style="width:600px;height:101px" role="img" aria-label="${t('Khoảng cách tới ba ứng viên gần nhất đã thử','Distance to the three nearest tried candidates')}"><path d="M25 49 H575"/>${near.map(n=>`<g class="${n===current?'value':n===closest?'closest':''}"><circle cx="${px(n)}" cy="49" r="${n===current?7:5}"/><text x="${px(n)}" y="${n===current?24:77}">${n}</text></g>`).join('')}</svg></div><div class="pp-candidates">${visible.map(n=>`<button type="button" class="${n===closest?'closest':''} ${n===latest?'new':''}" data-pal-candidate="${n}" aria-label="${t('Xem lúc tạo ứng viên','Inspect candidate creation')} ${n}"><b>${n}</b><span class="pp-distance-bar"><i style="width:${100/(1+Math.abs(n-current)/2)}%"></i></span><small>÷2 → ${Math.abs(n-current)/2} ${t('lần','moves')}</small></button>`).join('')}</div>${p.candidates.length>visible.length?`<p class="pp-note">${visible.length}/${p.candidates.length} · ${t('gần nhất + vừa tạo','nearest + just created')}</p>`:''}`);
      }
    }
    if(focus)html+=panel(t('Đường nhảy tối ưu','Shortest jump route'),`${mirror(focus.target)}${route(focus)}`);
  }
  const total=x.answer??0;
  html+=`<footer class="pp-total ${v.final?'final':''}"><small>${v.final?t('Tổng ít nhất','Minimum total'):'answer'}</small><strong ${v.final?`data-pal-result="${v.result}"`:`data-pal-answer="${total}"`}>${v.final?v.result:total}</strong>${p.done.length?`<span>${p.done.map(a=>a.cost).join(' + ')} = ${total}</span>`:''}${v.line===19?`<span class="pending">+ ${p.selected.cost} · ${t('chờ cộng','pending addition')}</span>`:''}</footer>`;
  return `<section class="tp-viz lp-viz iv-scene palindromic4053" data-source-line="${v.line}" data-guided-id="4053" data-pal-phase="${v.final?'result':p.selected?'cost':p.generation?.text?'mirror':'search'}">${html}</section>`;
}
let pal4053Inspection={key:null,index:0};
function renderPalindromic4053Pictures(step){
 const v=step.catalogLessonView,p=v.palindromic4053,host=$('treeView'),t=(vi,en)=>lang==='vi'?vi:en,key=JSON.stringify(v.args);
 if(pal4053Inspection.key!==key)pal4053Inspection={key,index:0};
 const next=line=>steps.findIndex((s,i)=>i>stepIndex&&s.catalogLessonView?.line===line);
 const nav=[['reset',t('Làm lại','Restart')],['back','←'],['line',t('Dòng tiếp','Next line')+' <kbd>F10</kbd>'],['candidate',t('Ghép số tiếp','Next palindrome')],['cost',t('Tính phí','Next cost')],['last',t('Kết quả','Result')]];
 const presets=[[[10,12,14,16],t('Ví dụ 1','Example 1')],[[9,10,11,10],t('Ví dụ 2','Example 2')],[[125],'125 → 121'],[[10],t('11 khác chẵn/lẻ','11 has wrong parity')],[[1,2,3,4,5,6],t('Đã đối xứng','Already palindromes')],[[9998,10000],t('Qua mốc 10⁴','Crossing 10⁴')],[[1000000000],t('Số lớn','Large number')]];
 const controls=`<div class="tp-debug"><header><b>${t('Dòng','Line')} ${v.line}</b><span>run</span></header><div><code>${escapeHtml(v.source.trim())}</code>${v.branch===null?'':`<b>${v.branch?'True':'False'}</b>`}</div></div><nav class="tp-actions">${nav.map(([a,label])=>`<button type="button" data-pal-nav="${a}"${(a==='reset'||a==='back'?stepIndex===0:a==='candidate'?next(17)<0:a==='cost'?next(19)<0:stepIndex===steps.length-1)?' disabled':''}>${label}</button>`).join('')}</nav><nav class="tp-presets">${presets.map(([nums,label],j)=>`<button type="button" data-pal-preset="${j}">${label}</button>`).join('')}</nav>`;
 host.innerHTML=renderPalindromic4053(v,lang,pal4053Inspection.index).replace(/<\/section>$/,controls+'</section>');
 const go=i=>{if(i<0)return;stopPlay();stepIndex=i;renderStep();};
 host.querySelectorAll('[data-pal-nav]').forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.palNav;go(a==='reset'?0:a==='back'?Math.max(0,stepIndex-1):a==='line'?Math.min(steps.length-1,stepIndex+1):a==='candidate'?next(17):a==='cost'?next(19):steps.length-1);}));
 host.querySelectorAll('[data-pal-index]').forEach(b=>b.addEventListener('click',()=>{const index=Number(b.dataset.palIndex);if(v.final){pal4053Inspection.index=index;stopPlay();renderStep();}else go(steps.findIndex(s=>s.catalogLessonView?.line===4&&s.catalogLessonView.branch===true&&s.catalogLessonView.palindromic4053.index===index));}));
 host.querySelectorAll('[data-pal-candidate]').forEach(b=>b.addEventListener('click',()=>go(steps.findIndex(s=>s.catalogLessonView?.line===18&&s.catalogLessonView.palindromic4053.index===p.index&&s.catalogLessonView.locals.palindrome===Number(b.dataset.palCandidate)))));
 host.querySelectorAll('[data-pal-preset]').forEach(b=>b.addEventListener('click',()=>{stopPlay();$('arrInput').value=JSON.stringify([presets[Number(b.dataset.palPreset)][0]]);pal4053Inspection.key=null;runViz();}));
}
