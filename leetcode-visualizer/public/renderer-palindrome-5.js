"use strict";
function palindrome5Jump(kind) {
    if (typeof steps === 'undefined' || typeof renderStep !== 'function') return;
    if (typeof stopPlay === 'function') stopPlay();
    const next = steps.findIndex((s,i)=>i>stepIndex && s.palindrome5View && (kind === 'best' ? s.palindrome5View.bestUpdated : kind === 'answer' ? s.final : (s.manacher5View ? s.manacher5View.checking : s.palindrome5View.line === (s.palindrome5View.mode === 'dp' ? 9 : 6))));
    if (next>=0) {stepIndex=next; renderStep();}
}
function renderPalindrome5(step) {
    if (step.manacher5View) return renderManacher5(step);
    const v=step.palindrome5View, vi=typeof lang!=='undefined'&&lang==='vi', t=(a,b)=>vi?a:b;
    const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
    const n=v.chars.length, pair=v.candidate, valid=i=>i>=0&&i<n, inside=(i,r)=>r&&i>=r[0]&&i<=r[1];
    const text=r=>r?v.chars.slice(Math.max(0,r[0]),Math.min(n,r[1]+1)).join(''):'';
    const inBounds=pair&&pair.every(valid), compared=v.checked!==null;
    const stopped=compared&&!v.checked;
    const status=v.final?t('Hoàn tất', 'Complete'):vi?v.phase.vi:v.phase.en;
    let explanation=t('Chọn một tâm rồi thử mở rộng. Chỉ đoạn đã khớp mới được dùng để cập nhật best.', 'Choose a center and expand. Only a confirmed matching range may update best.');
    if(v.mode==='dp') explanation=t('dp[i][j] cho biết đoạn s[i..j] có đối xứng hay không. Dấu · nghĩa là ô chưa xét.', 'dp[i][j] tells whether s[i..j] is a palindrome. A dot means the cell has not been tested.');
    if(pair) {
        if(!inBounds) explanation=t('Đã chạm biên chuỗi. Dừng mở rộng tại tâm này.', 'Reached a string boundary. Stop expanding this center.');
        else if(stopped) explanation=v.chars[pair[0]]!==v.chars[pair[1]]?t('Hai ký tự khác nhau → đoạn này không đối xứng.', 'The characters differ → this range is not a palindrome.'):t('Hai đầu giống nhau nhưng đoạn bên trong không đối xứng → loại.', 'The ends match, but the interior is not a palindrome → reject.');
        else if(v.checked) explanation=t('Hai đầu khớp và phần bên trong hợp lệ. Đoạn này đối xứng; so độ dài với best.', 'Matching ends and a valid interior confirm a palindrome. Compare its length with best.');
        else explanation=t('Đang chuẩn bị cặp ký tự tiếp theo. Chưa kết luận đoạn mới có đối xứng.', 'Preparing the next pair. The new range has not yet been confirmed.');
    }
    if(v.bestUpdated) explanation=t('Đoạn đã xác nhận dài hơn best cũ → lưu làm kết quả tốt nhất mới.', 'The confirmed range is longer than the old best → save the new best.');
    if(v.final) explanation=t('Đã thử hết các tâm / đoạn. Nếu có nhiều đáp án cùng độ dài, giữ đoạn gặp trước.', 'All centers / ranges have been tested. Ties keep the first range found.');
    const cells=v.chars.map((ch,i)=>{
        const left=pair&&pair[0]===i, right=pair&&pair[1]===i;
        return `<div class="p5-cell ${inside(i,v.accepted)?'confirmed':''} ${inside(i,v.best)?'best':''} ${left||right?'endpoint':''} ${stopped&&(left||right)?'mismatch':''}"><small>${i}</small><b>${esc(ch===' '?'␣':ch)}</b><em>${left&&right?'L · R':left?'L':right?'R':'&nbsp;'}</em>${v.mode==='center'&&v.center===i&&v.kind?`<span class="p5-center ${v.kind}">${v.kind==='odd'?'▲':'▲'}</span>`:''}</div>`;
    }).join('');
    const compare=pair?`<div class="p5-compare ${stopped?'stopped':''}"><div><small>${v.mode==='dp'?'i':'L'} = ${pair[0]}</small><b>${valid(pair[0])?esc(v.chars[pair[0]]):'∅'}</b></div><strong>${compared?(inBounds?(v.chars[pair[0]]===v.chars[pair[1]]?'=':'≠'):t('biên','edge')):'?'}</strong><div><small>${v.mode==='dp'?'j':'R'} = ${pair[1]}</small><b>${valid(pair[1])?esc(v.chars[pair[1]]):'∅'}</b></div><p>${compared?(v.checked?'✓ '+t('Đối xứng','Palindrome'):'✕ '+t('Dừng / loại','Stop / reject')):t('Chờ kiểm tra','Awaiting check')}</p></div>`:'';
    let table='';
    if(v.mode==='dp'&&v.table.length) {
        const tested=new Set(v.tested), dep=pair&&pair[1]-pair[0]>=2?[pair[0]+1,pair[1]-1]:null;
        table=`<section class="p5-dp"><div class="p5-recurrence"><b>dp[i][j] = (s[i] == s[j]) AND (j − i &lt; 2 OR dp[i+1][j−1])</b><span>${dep?`[${pair}] ← [${dep}] · ${t('đọc ô bên trong','read the interior cell')}`:t('Độ dài 1 hoặc 2: chỉ cần kiểm tra hai đầu.','Length 1 or 2: only the endpoints need checking.')}</span></div><div class="p5-table-scroll"><table><thead><tr><th>i ↓ / j →</th>${v.chars.map((ch,j)=>`<th>${j}<small>${esc(ch)}</small></th>`).join('')}</tr></thead><tbody>${v.chars.map((ch,i)=>`<tr><th>${i}<small>${esc(ch)}</small></th>${v.chars.map((_,j)=>{
            const known=tested.has(`${i},${j}`), value=known?(v.table[i][j]?'T':'F'):'·';
            return `<td class="${j<i?'unused':known?(v.table[i][j]?'yes':'no'):''} ${pair&&i===pair[0]&&j===pair[1]?'current':''} ${dep&&i===dep[0]&&j===dep[1]?'dependency':''}" aria-label="dp[${i}][${j}] ${j<i?'—':value}">${j<i?'—':value}</td>`;
        }).join('')}</tr>`).join('')}</tbody></table></div><small>T = ${t('đối xứng','palindrome')} · F = ${t('không đối xứng','not a palindrome')} · ${t('viền cam: ô đang xét · viền xanh dương: ô bên trong','orange outline: current cell · blue outline: interior dependency')}</small></section>`;
    }
    const buttons=[['check',t('Cặp tiếp →','Next check →')],['best',t('Best tiếp ↑','Next best ↑')],['answer',t('Đáp án ✓','Answer ✓')]].map(([kind,label])=>`<button type="button" data-p5-jump="${kind}"${v.final?' disabled':''}>${label}</button>`).join('');
    const host=typeof $==='function'?$('treeView'):document.getElementById('treeView');
    host.innerHTML=`<section class="p5-viz"><header class="p5-header"><span>#5 · ${v.mode==='dp'?'DP':t('Mở rộng từ tâm','Expand from center')}</span><strong>${esc(status)}</strong></header><div class="p5-rule">${v.mode==='center'?`<span><b>① ${t('Tâm lẻ','Odd center')}</b> a <u>b</u> a · L = R</span><span><b>② ${t('Tâm chẵn','Even center')}</b> a b <u>│</u> b a · R = L + 1</span>`:`<span>${t('Xét đoạn ngắn trước → dùng lại kết quả cho đoạn dài.','Process short ranges first → reuse their results for longer ranges.')}</span>`}</div>
        <div class="p5-string-scroll"><div class="p5-string">${cells||`<i>${t('Chuỗi rỗng','Empty string')}</i>`}</div></div>
        ${v.mode==='center'&&v.kind?`<div class="p5-center-label">▲ ${v.kind==='odd'?t('Tâm trên ký tự','Center on a character'):t('Tâm giữa hai ký tự','Center between characters')} ${v.kind==='odd'?v.center:`${v.center} | ${v.center+1}`} · ${t('mở rộng','expand')} ← L · R →</div>`:''}
        <div class="p5-legend"><span>🟠 L / R</span><span>🟢 ${t('Đoạn đã xác nhận','Confirmed range')}</span><span>🔵 ${t('Gạch dưới = best','Underline = best')}</span></div>
        ${compare}<p class="p5-explanation" role="status">${esc(explanation)}</p>
        <div class="p5-results"><div><small>${t('Đoạn đã xác nhận ở lần này','Confirmed in this attempt')}</small><b>${v.accepted?'“'+esc(text(v.accepted))+'”':'—'}</b><span>${v.accepted?`${t('độ dài','length')} ${v.accepted[1]-v.accepted[0]+1}`:''}</span></div><div class="p5-best ${v.bestUpdated?'updated':''}"><small>${v.final?t('ĐÁP ÁN','ANSWER'):t('TỐT NHẤT TỚI HIỆN TẠI','BEST SO FAR')}</small><b>“${esc(v.bestText)}”</b><span>${t('độ dài','length')} ${Math.max(0,v.best[1]-v.best[0]+1)} ${v.best[1]>=0?`· [${v.best}]`:''}</span></div></div>
        ${table}<nav class="p5-actions">${buttons}</nav><div class="p5-presets"><small>${t('Thử ví dụ','Try an example')}</small>${['babad','cbbd','racecar','aaaa'].map(s=>`<button type="button" data-p5-preset="${s}">${s}</button>`).join('')}</div>
        <details class="p5-source"><summary>L${v.line} · ${esc(status)}</summary><code>${esc(v.source)}</code></details></section>`;
    host.querySelectorAll('[data-p5-jump]').forEach(button=>button.addEventListener('click',()=>palindrome5Jump(button.dataset.p5Jump)));
    host.querySelectorAll('[data-p5-preset]').forEach(button=>button.addEventListener('click',()=>{const input=document.getElementById('arrInput'),run=document.getElementById('runBtn');if(input&&run){input.value=button.dataset.p5Preset;run.click();}}));
}

function manacher5Jump(kind) {
    if (typeof steps==='undefined' || typeof renderStep!=='function') return;
    const next=steps.findIndex((step,index)=>index>stepIndex && step.manacher5View && (kind==='copy'?step.manacher5View.source.startsWith('p[i] = min('):step.manacher5View.source==='for i in range(1, n - 1):' && step.manacher5View.condition));
    if(next>=0){stopPlay();stepIndex=next;renderStep();}
}
function renderManacher5(step) {
    const v=step.manacher5View,x=v.x,vi=typeof lang!=='undefined'&&lang==='vi',t=(a,b)=>vi?a:b;
    const esc=value=>String(value??'·').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
    const chars=[...(x.t??'')],unit=40,width=Math.max(320,chars.length*unit+24),point=index=>24+index*unit;
    const i=x.i??null,radius=i===null?null:x.p?.[i]??0,mirror=v.seed?.mirror??null,complete=new Set(v.completed),records=new Map(v.records.map(r=>[r.i,r]));
    const left=x.center===undefined||x.right===undefined?null:2*x.center-x.right;
    const svg=`<div class="dpx-scroll m5-scroll"><svg role="img" aria-label="${t('Chuỗi đã biến đổi, tâm, gương, biên phải và bán kính p','Transformed string, center, mirror, right boundary and radius array')}" viewBox="0 0 ${width} 245" style="width:${width}px;height:245px">${left!==null&&left<=x.right?`<rect class="m5-boundary" x="${point(left)-18}" y="89" width="${(x.right-left)*unit+36}" height="63" rx="8"/>`:''}${i!==null?`<rect class="m5-radius" x="${point(i-radius)-17}" y="97" width="${2*radius*unit+34}" height="51" rx="7"/>`:''}${mirror!==null?`<path class="m5-mirror-arc" d="M${point(mirror)} 88 Q${(point(mirror)+point(i))/2} 15 ${point(i)} 88"/><text class="m5-label mirror" x="${point(mirror)}" y="76">j=${mirror}</text>`:''}${x.center===undefined?'':`<text class="m5-label center" x="${point(x.center)}" y="27">C=${x.center}</text><path class="m5-center-line" d="M${point(x.center)} 35 V86"/>`}${x.right===undefined?'':`<text class="m5-label right" x="${point(x.right)}" y="53">R=${x.right}</text><path class="m5-right-line" d="M${point(x.right)} 58 V222"/>`}${chars.map((ch,j)=>{const checked=v.checked&&(v.checked.left===j||v.checked.right===j);return `<g class="m5-char ${ch==='#'||j===0||j===chars.length-1?'separator':''} ${checked?v.checked.match?'match':'mismatch':''} ${i===j?'active':''}"><rect x="${point(j)-16}" y="102" width="32" height="38" rx="5"/><text x="${point(j)}" y="127">${esc(ch===' '?'␣':ch)}</text><text class="m5-index" x="${point(j)}" y="160">${j}</text></g>`;}).join('')}${i===null?'':`<text class="m5-label active" x="${point(i)}" y="184">↑ i</text>`}<text class="m5-row-label" x="10" y="217">p</text>${chars.map((_,j)=>{const record=records.get(j),value=x.p?.[j],visible=complete.has(j)||j===i;return `<g class="m5-p ${j===i?'active':''} ${j===mirror?'mirror':''} ${visible?'':'pending'}" ${record?`data-m5-go="${record.step}" role="button" tabindex="0" aria-label="p[${j}] = ${value}"`:''}><rect x="${point(j)-16}" y="195" width="32" height="31" rx="5"/><text x="${point(j)}" y="217">${visible?value??'·':'·'}</text></g>`;}).join('')}</svg></div>`;
    const original=`<div class="m5-original">${v.chars.map((ch,j)=>`<span class="${j>=v.best[0]&&j<=v.best[1]?'best':''}"><small>${j}</small><b>${esc(ch===' '?'␣':ch)}</b></span>`).join('')||`<i>${t('Chuỗi rỗng','Empty string')}</i>`}</div>`;
    const card=(title,body)=>`<section class="dpx-card"><header>${title}</header>${body}</section>`;
    const seed=v.seed?`<div class="m5-copy"><div><small>j = 2 × ${v.seed.center} − ${v.seed.i}</small><b>${v.seed.mirror}</b></div><strong>→</strong><div><small>min(p[j], R−i)</small><b>min(${v.seed.mirrorRadius}, ${v.seed.limit}) = ${v.seed.value}</b></div></div>`:`<div class="dpx-equation">${i===null?'?':`i=${i}`} · ${v.inside===null?'?':v.inside?t('trong biên R','inside R'):t('ngoài biên R · bắt đầu từ 0','outside R · start at 0')}</div>`;
    const compare=v.checked?`<div class="dpx-equation ${v.checked.match?'good':'bad'}"><span>t[${v.checked.left}] ${esc(chars[v.checked.left])}</span><strong>${v.checked.match?'＝':'≠'}</strong><span>t[${v.checked.right}] ${esc(chars[v.checked.right])}</span><b>${v.checked.match?'✓':'✕'}</b></div>`:'';
    const host=typeof $==='function'?$('treeView'):document.getElementById('treeView');
    host.innerHTML=`<section class="tp-viz lp-viz dpx-viz m5-viz" data-source-line="${v.line}" data-code-block="3"><header class="tp-head"><div><small>LEETCODE 5 · MANACHER · O(n)</small><h2>${t('Mượn bán kính qua gương','Borrow a mirrored radius')}</h2></div><div class="tp-total p5-best"><strong>“${esc(v.bestText)}”</strong><span>${v.best[1]-v.best[0]+1} ${t('ký tự','characters')}</span></div></header>${original}${card('t · ^#…#$',svg)}${card(t('Mượn kết quả từ tâm đối xứng','Reuse the mirrored center'),seed)}${compare}<div class="m5-registers">${['center','right','start','max_len'].map(name=>`<span><small>${name}</small><b>${x[name]??'·'}</b></span>`).join('')}</div><div class="tp-debug"><header><b>${t('Dòng','Line')} ${v.line}</b><small>${t('so sánh','comparisons')} ${v.comparisons} · ${t('mượn','copies')} ${v.copies}</small></header><div><code>${esc(v.source)}</code>${v.condition===null?'':`<b class="${v.condition?'tp-good':'tp-bad'}">${v.condition?'True':'False'}</b>`}</div></div><nav class="tp-actions"><button type="button" data-m5-step>${t('Dòng tiếp','Next line')} <kbd>F10</kbd></button><button type="button" data-m5-jump="center">${t('Tâm tiếp','Next center')}</button><button type="button" data-m5-jump="copy">${t('Mượn tiếp','Next copy')}</button><button type="button" data-p5-jump="check">${t('So sánh tiếp','Next comparison')}</button><button type="button" data-p5-jump="best">${t('Best tiếp','Next best')}</button><button type="button" data-p5-jump="answer">${t('Kết quả','Result')}</button></nav><nav class="tp-presets">${['babad','cbbd','abacaba','aaaa','abacdfgdcaba'].map(s=>`<button type="button" data-m5-preset="${s}">${s}</button>`).join('')}</nav></section>`;
    const go=index=>{if(typeof steps==='undefined'||typeof renderStep!=='function')return;stopPlay();stepIndex=Math.min(index,steps.length-1);renderStep();};
    host.querySelectorAll('[data-m5-go]').forEach(button=>{const select=()=>go(Number(button.dataset.m5Go));button.addEventListener('click',select);button.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select();}});});
    host.querySelectorAll('[data-m5-step]').forEach(button=>button.addEventListener('click',()=>go(stepIndex+1)));
    host.querySelectorAll('[data-m5-jump]').forEach(button=>button.addEventListener('click',()=>manacher5Jump(button.dataset.m5Jump)));
    host.querySelectorAll('[data-p5-jump]').forEach(button=>button.addEventListener('click',()=>palindrome5Jump(button.dataset.p5Jump)));
    host.querySelectorAll('[data-m5-preset]').forEach(button=>button.addEventListener('click',()=>{stopPlay();$('arrInput').value=button.dataset.m5Preset;runViz();}));
    const scroll=host.querySelector?.('.m5-scroll');if(scroll&&i!==null)scroll.scrollLeft=Math.max(0,(point(Math.min(i-radius,mirror??i))+point(Math.max(i+radius,x.right??i)))/2-scroll.clientWidth/2);
}
