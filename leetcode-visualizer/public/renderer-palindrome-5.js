"use strict";
function palindrome5Jump(kind) {
    if (typeof steps === 'undefined' || typeof renderStep !== 'function') return;
    if (typeof stopPlay === 'function') stopPlay();
    const next = steps.findIndex((s,i)=>i>stepIndex && s.palindrome5View && (kind === 'best' ? s.palindrome5View.bestUpdated : kind === 'answer' ? s.final : (s.manacher5View ? s.manacher5View.checking : s.palindrome5View.checking)));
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
    const dp = v.mode === 'dp';
    const names = dp ? ['i', 'j'] : ['L', 'R'];
    const method = dp ? t('Bảng DP', 'DP table') : v.kind === 'even' ?
        t('Tâm giữa hai ký tự', 'Center between characters') : v.kind === 'odd' ?
        t('Tâm trên ký tự', 'Center on a character') : t('Mở rộng từ tâm', 'Expand from center');
    const position = dp && pair ? 'dp[' + pair[0] + '][' + pair[1] + ']' :
        v.center == null ? '' : v.kind === 'even' ? v.center + ' | ' + (v.center + 1) : v.center;
    let message = dp ? t('Xét từ đoạn ngắn nhất.', 'Start with the shortest range.') :
        t('Chọn một ký tự hoặc một khe làm tâm.', 'Choose a letter or a gap as the center.');
    if (pair) {
        if (!inBounds) message = t('Đã chạm biên chuỗi.', 'Reached the edge of the string.');
        else if (stopped && dp && v.chars[pair[0]] === v.chars[pair[1]])
            message = t('Hai đầu khớp, phần giữa không đối xứng.', 'The ends match, but the inside is not a palindrome.');
        else if (stopped) message = t('Hai đầu khác nhau.', 'The two ends differ.');
        else if (v.checked) message = t('Đoạn này đối xứng.', 'This range is a palindrome.');
        else message = t('So sánh hai đầu.', 'Compare the two ends.');
    }
    if (v.bestUpdated) message = t('Đã tìm thấy đoạn dài hơn.', 'Found a longer palindrome.');
    if (v.final) message = t('Đã xét xong toàn bộ chuỗi.', 'The search is complete.');
    const comparison = inBounds ? [esc(v.chars[pair[0]]), compared ?
        (v.chars[pair[0]] === v.chars[pair[1]] ? '=' : '≠') : '?', esc(v.chars[pair[1]])].join(' ') : '';
    const cells=v.chars.map((ch,i)=>{
        const left=pair&&pair[0]===i, right=pair&&pair[1]===i;
        return `<div class="p5-cell ${inside(i,v.accepted)?'confirmed':''} ${inside(i,v.best)?'best':''} ${left||right?'endpoint':''} ${stopped&&(left||right)?'mismatch':''}"><small>${i}</small><b>${esc(ch===' '?'␣':ch)}</b><em>${left&&right?names.join('·'):left?names[0]:right?names[1]:'&nbsp;'}</em>${v.mode==='center'&&v.center===i&&v.kind?`<span class="p5-center ${v.kind}">▲</span>`:''}</div>`;
    }).join('');
    let table='';
    if(v.mode==='dp'&&v.table.length) {
        const tested=new Set(v.tested), dep=pair&&pair[1]-pair[0]>=2&&v.chars[pair[0]]===v.chars[pair[1]]?[pair[0]+1,pair[1]-1]:null;
        table=`<section class="p5-dp">${dep ? `<div class="p5-recurrence">dp[${pair[0]}][${pair[1]}] ← dp[${dep[0]}][${dep[1]}] = ${v.table[dep[0]][dep[1]]?'T':'F'}</div>` : ''}<div class="p5-table-scroll"><table><thead><tr><th>i ↓ / j →</th>${v.chars.map((ch,j)=>`<th>${j}<small>${esc(ch)}</small></th>`).join('')}</tr></thead><tbody>${v.chars.map((ch,i)=>`<tr><th>${i}<small>${esc(ch)}</small></th>${v.chars.map((_,j)=>{
            const known=tested.has(`${i},${j}`), value=known?(v.table[i][j]?'T':'F'):'';
            return `<td class="${j<i?'unused':known?(v.table[i][j]?'yes':'no'):''} ${pair&&i===pair[0]&&j===pair[1]?'current':''} ${dep&&i===dep[0]&&j===dep[1]?'dependency':''}" aria-label="dp[${i}][${j}] ${j<i?'—':value}">${j<i?'—':value}</td>`;
        }).join('')}</tr>`).join('')}</tbody></table></div><small>T = ${t('đối xứng','palindrome')} · F = ${t('không đối xứng','not a palindrome')} · ${t('ô trống chưa xét','blank = untested')}</small></section>`;
    }
    const buttons=[['check',t('Cặp tiếp →','Next check →')],['best',t('Đoạn dài hơn','Next best')],['answer',t('Đáp án','Answer')]].map(([kind,label])=>`<button type="button" data-p5-jump="${kind}"${v.final?' disabled':''}>${label}</button>`).join('');
    const host=typeof $==='function'?$('treeView'):document.getElementById('treeView');
    // The active range can move before Python assigns the next length.
    // Keep the actual local values visible between assignments.
    const namesToWatch = dp ? ['length', 'best_start', 'best_end']
        : ['left', 'right', 'current_length', 'best_start', 'best_end', 'best_length'];
    const pinned = namesToWatch.map(name => {
        const variable = step.vars.find(item => item.name === name);
        const value = variable?.rawValue ?? variable?.value;
        const state = name.startsWith('best_') ? 'best' : 'current';
        return `<div data-p5-var="${name}"><dt>${name}</dt><dd class="p5-value-${state}">${esc(value ?? '—')}</dd></div>`;
    }).join('');
    const length = range => range ? Math.max(0, range[1]-range[0]+1) : 0;
    host.innerHTML=`<section class="p5-viz">
        <header class="p5-header"><strong>${method} ${position}</strong><small>${t('Dòng','Line')} ${v.line}</small></header>
        <div class="p5-string-scroll"><div class="p5-string">${cells||`<i>${t('Chuỗi rỗng','Empty string')}</i>`}</div></div>
        <dl class="p5-locals" aria-label="${t('Biến đang theo dõi','Watched variables')}">${pinned}</dl>
        <div class="p5-feedback ${stopped?'stop':v.checked?'match':''}" role="status">
          ${comparison?`<b>${comparison}</b>`:''}<span>${message}</span>
        </div>
        ${table}
        <div class="p5-results">
            <div><small>${t('Vừa khớp','Matched')}</small><b>${v.accepted?esc(text(v.accepted)):'—'}</b><span>${length(v.accepted)}</span></div>
            <div class="p5-best"><small>${v.final?t('Đáp án','Answer'):t('Dài nhất','Longest')}</small><b>${esc(v.bestText)||'—'}</b><span>${length(v.best)}</span></div>
        </div>
        <nav class="p5-actions">${buttons}</nav>
        <div class="p5-presets"><small>${t('Ví dụ','Examples')}</small>${['babad','cbbd','racecar','aaaa'].map(s=>`<button type="button" data-p5-preset="${s}">${s}</button>`).join('')}</div>
    </section>`;
    const strip = host.querySelector?.('.p5-string-scroll');
    if (strip && n) {
        const focus = pair || (v.final ? v.best : [v.center || 0, v.center || 0]);
        const unit = strip.querySelector('.p5-cell').offsetWidth + 5;
        strip.scrollLeft = Math.max(0, (focus[0] + focus[1] + 1) * unit / 2 - strip.clientWidth / 2);
    }
    const grid = host.querySelector?.('.p5-table-scroll');
    const current = grid?.querySelector('.current');
    if (current) {
        grid.scrollLeft = current.offsetLeft - grid.clientWidth / 2;
        grid.scrollTop = current.offsetTop - grid.clientHeight / 2;
    }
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
    const chars=[...(x.t??'')],unit=38,width=chars.length*unit+28,point=index=>34+index*unit;
    const i=x.i??null,radius=i===null?null:x.p?.[i]??0,mirror=v.line===11?v.seed?.mirror??null:null,complete=new Set(v.completed),records=new Map(v.records.map(r=>[r.i,r]));
    const left=x.center===undefined||x.right===undefined?null:2*x.center-x.right;
    const svg=`<div class="dpx-scroll m5-scroll"><svg role="img" aria-label="${t('Chuỗi đã biến đổi, tâm, gương, biên phải và bán kính p','Transformed string, center, mirror, right boundary and radius array')}" viewBox="0 0 ${width} 245" style="width:${width}px;min-width:${Math.round(width*0.81)}px">${left!==null&&left<=x.right?`<rect class="m5-boundary" x="${point(left)-18}" y="89" width="${(x.right-left)*unit+36}" height="63" rx="8"/>`:''}${i!==null?`<rect class="m5-radius" x="${point(i-radius)-17}" y="97" width="${2*radius*unit+34}" height="51" rx="7"/>`:''}${mirror!==null?`<path class="m5-mirror-arc" d="M${point(mirror)} 88 Q${(point(mirror)+point(i))/2} 15 ${point(i)} 88"/><text class="m5-label mirror" x="${point(mirror)}" y="76">j=${mirror}</text>`:''}${x.center===undefined?'':`<text class="m5-label center" x="${point(x.center)}" y="27">C=${x.center}</text><path class="m5-center-line" d="M${point(x.center)} 35 V86"/>`}${x.right===undefined?'':`<text class="m5-label right" x="${point(x.right)}" y="53">R=${x.right}</text><path class="m5-right-line" d="M${point(x.right)} 58 V222"/>`}${chars.map((ch,j)=>{const checked=v.checking&&v.checked&&(v.checked.left===j||v.checked.right===j);return `<g class="m5-char ${ch==='#'||j===0||j===chars.length-1?'separator':''} ${checked?v.checked.match?'match':'mismatch':''} ${i===j?'active':''}"><rect x="${point(j)-16}" y="102" width="32" height="38" rx="5"/><text x="${point(j)}" y="127">${esc(ch===' '?'␣':ch)}</text><text class="m5-index" x="${point(j)}" y="160">${j}</text></g>`;}).join('')}${i===null?'':`<text class="m5-label active" x="${point(i)}" y="184">↑ i</text>`}<text class="m5-row-label" x="7" y="217">p</text>${chars.map((_,j)=>{const record=records.get(j),value=x.p?.[j],visible=complete.has(j)||j===i;return `<g class="m5-p ${j===i?'active':''} ${j===mirror?'mirror':''} ${visible?'':'pending'}" ${record?`data-m5-go="${record.step}" role="button" tabindex="0" aria-label="p[${j}] = ${value}"`:''}><rect x="${point(j)-16}" y="195" width="32" height="31" rx="5"/><text x="${point(j)}" y="217">${visible?value??'·':'·'}</text></g>`;}).join('')}</svg></div>`;
    const original=`<div class="m5-original">${v.chars.map((ch,j)=>`<span class="${j>=v.best[0]&&j<=v.best[1]?'best':''}"><small>${j}</small><b>${esc(ch===' '?'␣':ch)}</b></span>`).join('')||`<i>${t('Chuỗi rỗng','Empty string')}</i>`}</div>`;
    let action=t('Chèn # giữa các ký tự để dùng chung một kiểu tâm.', 'Use # to give odd and even ranges the same kind of center.');
    if (i !== null) action = `i = ${i} · p[${i}] = ${radius}`;
    if (v.line === 10) action = v.inside ? t('Trong biên phải, có thể dùng vị trí đối xứng.', 'Inside the right edge, use the mirror.') :
        t('Từ biên phải trở đi, bắt đầu với bán kính 0.', 'At or beyond the right edge, start at radius 0.');
    if (v.line === 11 && v.seed) action = `j = ${v.seed.mirror} → p[${i}] = min(${v.seed.mirrorRadius}, ${v.seed.limit}) = ${v.seed.value}`;
    if (v.checking && v.checked) action = `t[${v.checked.left}] ${v.checked.match?'=':'≠'} t[${v.checked.right}] · ${v.checked.match?t('Mở rộng','Expand'):t('Dừng','Stop')}`;
    if (v.bestUpdated || v.final) action = `s[${v.best[0]}:${v.best[1]+1}] = “${esc(v.bestText)}”`;
    const host=typeof $==='function'?$('treeView'):document.getElementById('treeView');
    host.innerHTML=`<section class="tp-viz m5-viz p5-viz" data-source-line="${v.line}" data-code-block="3">
        <header class="p5-header"><strong>Manacher</strong><small>${t('Dòng','Line')} ${v.line}</small></header>
        ${original}
        ${svg}
        <div class="p5-feedback" role="status">${action}</div>
        <div class="p5-results">
            <div><small>${t('Bán kính','Radius')}</small><b>${i===null?'—':'p['+i+']'}</b><span>${radius??'—'}</span></div>
            <div class="p5-best"><small>${v.final?t('Đáp án','Answer'):t('Dài nhất','Longest')}</small><b>${esc(v.bestText)||'—'}</b><span>${v.best[1]-v.best[0]+1}</span></div>
        </div>
        <nav class="p5-actions">
            <button type="button" data-m5-jump="center">${t('Tâm tiếp','Next center')}</button>
            <button type="button" data-m5-jump="copy">${t('Đối xứng','Next mirror')}</button>
            <button type="button" data-p5-jump="check">${t('So sánh','Compare')}</button>
            <button type="button" data-p5-jump="best">${t('Đoạn dài hơn','Next best')}</button>
            <button type="button" data-p5-jump="answer">${t('Đáp án','Answer')}</button>
        </nav>
        <div class="p5-presets"><small>${t('Ví dụ','Examples')}</small>${['babad','cbbd','abacaba','aaaa','abacdfgdcaba'].map(s=>`<button type="button" data-m5-preset="${s}">${s}</button>`).join('')}</div>
    </section>`;
    const go=index=>{if(typeof steps==='undefined'||typeof renderStep!=='function')return;stopPlay();stepIndex=Math.min(index,steps.length-1);renderStep();};
    host.querySelectorAll('[data-m5-go]').forEach(button=>{const select=()=>go(Number(button.dataset.m5Go));button.addEventListener('click',select);button.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select();}});});
    host.querySelectorAll('[data-m5-jump]').forEach(button=>button.addEventListener('click',()=>manacher5Jump(button.dataset.m5Jump)));
    host.querySelectorAll('[data-p5-jump]').forEach(button=>button.addEventListener('click',()=>palindrome5Jump(button.dataset.p5Jump)));
    host.querySelectorAll('[data-m5-preset]').forEach(button=>button.addEventListener('click',()=>{stopPlay();$('arrInput').value=button.dataset.m5Preset;runViz();}));
    const scroll = host.querySelector?.('.m5-scroll');
    if (scroll && i !== null) {
        const target = mirror === null ? i : (i + mirror) / 2;
        scroll.scrollLeft = point(target) * scroll.scrollWidth / width - scroll.clientWidth / 2;
    }
}

// Fixed examples let the reader try each idea without moving the debugger.
function palindromeHintExample5(approach, alternate, tr) {
    if (approach === 2) {
        const word = alternate ? 'abca' : 'abba';
        const inner = word[1] === word[2];
        return {
            title: tr('Hai đầu giống nhau đã đủ chưa?', 'Are matching ends enough?'),
            note: tr('Tính đoạn ngắn trước. Với đoạn dài hơn 2, hai đầu phải khớp và phần giữa phải đối xứng.',
                'Start with short ranges. For a length above 2, the ends must match and the inside must be a palindrome.'),
            word, options: ['abba', 'abca'],
            frames: [
                { pair:[1,2], match:inner, formula:'dp[1][2] = ' + (inner ? 'True' : 'False'),
                  text:inner ? tr('“bb” đối xứng.', '“bb” is a palindrome.') : tr('“bc” không đối xứng.', '“bc” is not a palindrome.') },
                { pair:[0,3], match:true, inside:inner, formula:'dp[0][3] = True and dp[1][2] → ' + (inner ? 'True' : 'False'),
                  text:inner ? tr('Ghép hai chữ a vào “bb” được “abba”.', 'Wrap “bb” in two a’s to get “abba”.')
                    : tr('Hai chữ a khớp, nhưng “bc” ở giữa vẫn không đối xứng.', 'The a’s match, but “bc” still breaks the symmetry.') },
            ],
        };
    }
    if (approach === 3) {
        return {
            title: tr('Manacher tận dụng đối xứng thế nào?', 'How does Manacher reuse symmetry?'),
            note: tr('Chèn # để cả đoạn chẵn và lẻ đều có một tâm. Trong “abab”, ta đã biết “aba” đối xứng quanh C.',
                'Insert # so even and odd ranges both have one center. In “abab”, we already know “aba” is symmetric around C.'),
            word:'^#a#b#a#b#$', labels:{2:'M', 4:'C', 6:'i', 7:'R'},
            frames:[
                { pair:[1,7], match:true, inside:true, formula:'M = 2 × C − i = 2 × 4 − 6 = 2',
                  text:tr('i = 6 nằm trong vùng đã biết. Qua tâm C = 4, vị trí đối xứng là M = 2.',
                    'i = 6 lies inside the known range. Its mirror across C = 4 is M = 2.') },
                { pair:[5,7], match:true, inside:true, formula:'p[6] = min(7 − 6, p[2]) = 1',
                  text:tr('Lấy bán kính của M, giới hạn ở biên phải R = 7. Ta có ngay “#a#”.',
                    'Copy the mirror radius up to the right edge R = 7. That gives us “#a#”.') },
                { pair:[3,9], match:true, inside:true, formula:'p[6] = 3 → bab',
                  text:tr('So tiếp hai chữ b rồi hai dấu #. Bỏ dấu #, ta được “bab”.',
                    'Compare the two b’s, then the two # signs. Remove the separators to get “bab”.') },
            ],
        };
    }
    const word = alternate ? 'xabbay' : 'xabay';
    const right = alternate ? 3 : 2;
    return {
        title:tr('Vì sao cần thử hai kiểu tâm?', 'Why try two kinds of centers?'),
        note:tr('Đoạn lẻ có tâm trên một ký tự. Đoạn chẵn có tâm giữa hai ký tự. Mỗi lần hai đầu khớp, mở rộng thêm một ô mỗi bên.',
            'Odd lengths center on a letter, even lengths on a gap. When both ends match, move one position outward on each side.'),
        word, options:[tr('Tâm lẻ', 'Odd center'),tr('Tâm chẵn', 'Even center')],
        frames:[0,1,2].map(radius => {
            const l = 2 - radius, r = right + radius, match = word[l] === word[r];
            const best = match ? word.slice(l,r+1) : word.slice(l+1,r);
            return { pair:[l,r], match, inside:true,
                formula:'s[' + l + '] ' + (match ? '=' : '≠') + ' s[' + r + '] → ' + best,
                text:!match ? tr('x khác y. Dừng tại tâm này.', 'x and y differ. Stop at this center.')
                    : radius ? tr('Hai chữ a khớp. Thử cặp tiếp theo.', 'Both a’s match. Try the next pair.')
                    : alternate ? tr('Bắt đầu giữa hai chữ b.', 'Start between the two b’s.') : tr('Bắt đầu ở chữ b.', 'Start on b.') };
        }),
    };
}

function renderPalindromeHint5() {
    const host = $('problemHint');
    host.querySelector('.p5-hint')?.remove();
    if (Number(currentProblemId) !== 5) return;
    const tr = (vi,en) => lang === 'vi' ? vi : en;
    const approach = Number($('param-approach')?.value || 1);
    const state = host.palindromeHint5 ??= { open:false };
    if (state.approach !== approach) Object.assign(state, { approach, alternate:false, index:0 });
    const demo = palindromeHintExample5(approach, state.alternate, tr);
    const options = (demo.options || []).map((label, i) =>
        '<button type="button" data-p5-option="' + i + '" aria-pressed="' + (i === Number(state.alternate)) + '">' + label + '</button>').join('');
    host.insertAdjacentHTML('beforeend',
        '<div class="p5-hint"><button type="button" class="p5-hint-toggle" aria-controls="p5-hint-body">💡 Hint</button>' +
        '<div id="p5-hint-body" hidden><strong>' + demo.title + '</strong><p>' + demo.note + '</p>' +
        (options ? '<div class="p5-hint-options">' + options + '</div>' : '') +
        '<div class="p5-hint-demo" aria-live="polite"></div>' +
        '<div class="p5-hint-nav"><button type="button" data-p5-prev>← ' + tr('Lùi','Back') + '</button>' +
        '<small></small><button type="button" data-p5-next></button></div></div></div>');
    const hint = host.querySelector('.p5-hint');
    const toggle = hint.querySelector('.p5-hint-toggle');
    const prev = hint.querySelector('[data-p5-prev]');
    const next = hint.querySelector('[data-p5-next]');
    const update = () => {
        const { pair:[l,r], match, inside, formula, text } = demo.frames[state.index];
        const cells = [...demo.word].map((ch,i) => {
            const endpoint = i === l || i === r;
            const active = endpoint || (i > l && i < r);
            const valid = endpoint ? match : inside;
            const cls = (active ? valid ? 'good' : 'bad' : '') + (endpoint ? ' edge' : '');
            return '<span class="' + cls + '"><small>' + i + '</small><b>' + ch + '</b><em>' +
                (demo.labels ? demo.labels[i] || '' : endpoint ? (l === r ? 'L/R' : i === l ? 'L' : 'R') : '') + '</em></span>';
        }).join('');
        toggle.setAttribute('aria-expanded',String(state.open));
        hint.querySelector('#p5-hint-body').hidden = !state.open;
        hint.querySelector('.p5-hint-demo').innerHTML = '<div class="p5-hint-cells">' + cells +
            '</div><code>' + formula + '</code><p>' + text + '</p>';
        prev.disabled = !state.index;
        hint.querySelector('.p5-hint-nav small').textContent = (state.index + 1) + ' / ' + demo.frames.length;
        next.textContent = state.index === demo.frames.length - 1 ? tr('Làm lại','Restart') : tr('Tiếp →','Next →');
    };
    hint.querySelectorAll('[data-p5-option]').forEach((button,i) => {
        button.onclick = () => {
            state.alternate = Boolean(i);
            state.index = 0;
            renderPalindromeHint5();
            host.querySelector('[data-p5-option="' + i + '"]').focus({preventScroll:true});
        };
    });
    hint.onkeydown = event => {
        if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
    };
    toggle.onclick = () => { state.open = !state.open; update(); };
    prev.onclick = () => { if (state.index > 0) state.index--; update(); };
    next.onclick = () => { state.index = (state.index + 1) % demo.frames.length; update(); };
    update();
}

if (typeof registerProblemHint === 'function') registerProblemHint(5, renderPalindromeHint5);
