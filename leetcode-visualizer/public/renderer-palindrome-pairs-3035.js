'use strict';

window.pairs3035 = (() => {
  const samples = [
    [['abbb','ba','aa'],'Ví dụ 1','Example 1'],
    [['abc','ab'],'Từ lẻ','Odd length'],
    [['cd','ef','a'],'Thiếu cặp','No pairs'],
    [['aa','ab','bc','de'],'Dừng sớm','Early stop'],
    [['aaa','a'],'Tách cặp','Split a pair'],
  ];
  const tone = c=>'pp-tone'+((c.charCodeAt(0)-97)%6);
  const letter = c=>`<b class="pp-letter ${tone(c)}">${c}</b>`;
  const pair = (c,style='')=>`<span class="pp-pair ${tone(c)} ${style}">${c}${c}</span>`;

  // Construct one witness using the number of pairs actually spent in Python.
  // Centers wait until the end so even an unused pair can supply two centers.
  function layout(step) {
    const {locals:{words,count,lengths}} = step.catalogLessonView;
    const {filled} = step.pairs3035View;
    const order = words.map((w,i)=>i);
    if (lengths) order.sort((a,b)=>words[a].length-words[b].length);
    const pool = [], singles = [], bins = [];
    for (const [c,n] of Object.entries(count||{})) {
      if (n>=2) bins.push({c,left:Math.floor(n/2)});
      if (n%2) singles.push(c);
    }
    // Alternate letters when possible to make mirrored positions easy to spot.
    while (bins.length) {
      const bin = bins.shift();
      pool.push(bin.c);
      if (--bin.left) bins.push(bin);
    }
    let spent=0;
    const rows = order.map((id,i)=>{
      const source=words[id], size=source.length, need=Math.floor(size/2);
      const slots = Array(size).fill('');
      if (i<filled) {
        for (let j=0;j<need;j++) slots[j]=slots[size-1-j]=pool[spent++];
      }
      return {id,source,need,slots};
    });
    if (step.final) {
      const rest=singles.concat(pool.slice(spent).flatMap(c=>[c,c]));
      let next=0;
      for (const {slots} of rows) {
        for (let i=0;i<slots.length;i++) if (!slots[i]) slots[i]=rest[next++];
      }
    }
    return {rows,pool,singles,spent};
  }

  function board(step,lang,choice) {
    const t = (vi,en)=>lang==='vi'?vi:en;
    const {line,locals:{words,count,pairs,ans,size,need},branch} = step.catalogLessonView;
    const {active,short} = step.pairs3035View;
    const {rows,pool,singles,spent} = layout(step);
    const predict = line===4 && choice!==undefined;
    const wanted = line>=10 && line<=12?need:0;
    const preset = samples.findIndex(([a])=>a.join()===words.join());
    const options = samples.map(([a,vi,en],i)=>
      `<option value="${i}" data-preview="${a.join(" · ")}" ${i===preset?'selected':''}>${t(vi,en)}</option>`).join('');
    function caption() {
      if (predict && choice==null) return t('Chọn từ cần ít cặp nhất','Pick a word needing the fewest pairs');
      if (predict) {
        const cost=rows[choice].need;
        const best=cost===Math.min(...rows.map(r=>r.need));
        return `${words[choice].length} // 2 = ${cost} · ${best?t('✓ Ít nhất','✓ Minimum'):t('Thử từ ngắn hơn','Try a shorter word')}`;
      }
      switch (line) {
        case 4: return t('Gom chữ từ mọi từ','Pool all letters');
        case 5: return t('Đếm từng chữ','Count each letter');
        case 6: return `${pool.length} ${t('cặp','pairs')} · ${singles.length} ${t('chữ lẻ','singles')}`;
        case 7: return t('Ngắn → dài','Shortest → longest');
        case 8: return 'ans = 0';
        case 9: return branch?`${size} ${t('chữ',size===1?'letter':'letters')}`:t('Đã xét hết','All checked');
        case 10: return `${size} // 2 = ${need} ${t('cặp',need===1?'pair':'pairs')}${size%2?t(' · ☆ ở giữa',' · ☆ center'):''}`;
        case 11: return short?`${pairs} &lt; ${need} · ${t('Thiếu cặp','Too few')}`:`${pairs} ≥ ${need} · ${t('Đủ cặp','Enough')}`;
        case 12: return t('Các từ sau cũng thiếu cặp','Longer words also need more pairs');
        case 13: return `${pairs+need} − ${need} = ${pairs} ${t('cặp còn lại','pairs left')}`;
        case 14: return `✓ ans = ${ans}`;
        case 15: return `${t('Một cách xếp','One arrangement')} · ✓ ${ans} / ${words.length}`;
      }
    }
    function bank() {
      if (!count) return '';
      if (step.final) {
        const centers = rows.slice(0,step.pairs3035View.filled)
          .filter(r=>r.slots.length%2).map(r=>r.slots[r.need]);
        if (!centers.length) return '';
        const split = Math.ceil(Math.max(0,centers.length-singles.length)/2);
        const source = singles.map(letter).join('')+pool.slice(spent,spent+split).map(c=>pair(c)).join('');
        return `<div class="pp-bank"><strong>${t('Chữ giữa','Centers')}</strong>
          ${split?source+' → ':''}${centers.map(c=>`<b class="pp-letter center ${tone(c)}">${c}</b>`).join('')}</div>`;
      }
      const counts=Object.entries(count).map(([c,n])=>`<span class="pp-count">${letter(c)} × ${n}</span>`).join('');
      if (line===5) return `<div class="pp-bank">${counts}</div>`;
      const available=pool.slice(spent);
      const chips = available.length<=18
        ? available.map((c,i)=>pair(c,i<wanted?'pp-reserved':'')).join('')
        : [...new Set(available)].map(c=>`<span class="pp-count">${pair(c)} × ${available.filter(v=>v===c).length}</span>`).join('');
      return `<div class="pp-bank">
        <strong>${t('Cặp','Pairs')} ${pairs}</strong>${chips||'∅'}
        ${singles.length?`<span class="pp-singles">☆ ${singles.map(letter).join('')}</span>`:''}
      </div>`;
    }
    function wordRow({id,source,slots},i) {
      const selected = predict?i===choice:i===active;
      const passed = i<(ans??0);
      const failed = (short && selected) || (step.final && !passed);
      const state = failed?'fail':selected?'current':passed?'pass':'';
      const target = slots.map((c,j)=>{
        const center = 2*j===slots.length-1;
        const depth = Math.min(j,slots.length-1-j);
        if (c) return `<b class="pp-letter ${tone(c)} ${center?'center':''}">${c}</b>`;
        const preview = selected && depth<wanted && !center && pool[spent+depth];
        return `<b class="pp-letter slot ${center?'center':preview?tone(preview):''}">${center?'☆':preview||'·'}</b>`;
      }).join('');
      const tag=predict?'button':'div';
      const hint = passed?'✓':failed?'×':selected?'▶':'';
      return `<${tag} class="pp-row ${state}" ${predict?`type="button" data-picture-move="${i}" aria-pressed="${selected}"`:''}>
        <small>${id}</small><span class="pp-word">${[...source].map(letter).join('')}</span>
        <strong>→</strong><span class="pp-word">${target}</span><strong>${hint}</strong>
      </${tag}>`;
    }
    return `<div class="pp3035">
      <div class="pp-head">
        <select data-pp-case aria-label="${t('Ví dụ','Examples')}"><option disabled hidden ${preset<0?"selected":""}>${t('Tùy chỉnh','Custom')}</option>${options}</select>
        <b>${t('Đối xứng','Palindromes')} ${ans??0} / ${words.length}</b>
      </div>
      ${bank()}
      <div class="pp-list">${rows.map(wordRow).join('')}</div>
      <div class="pp-eq ${short?'fail':step.final?'pass':''}">${caption()}</div>
    </div>`;
  }
  function center(root) {
    const list=root.querySelector('.pp-list');
    const current=list?.querySelector('.current,.fail');
    if (current) list.scrollTop=current.offsetTop+(current.offsetHeight-list.clientHeight)/2;
  }
  function lesson(trace) {
    let choice=null;
    const frames=[];
    trace.forEach((s,index)=>{
      const {line,branch}=s.catalogLessonView;
      if ([4,6,7,10,14,15].includes(line) || (line===11 && branch)) {
        frames.push({index,kind:s.final?'result':index?'walk':'predict'});
      }
    });
    return {
      frames,center,board:(frame,guess,lang)=>board(trace[frame.index],lang,choice),
      move:i=>{choice=Number(i);},reset:()=>{choice=null;},
    };
  }
  function debug(step,lang) {
    const host=$('treeView');
    host.innerHTML=board(step,lang);
    center(host);
  }
  document.getElementById('vizPanel').addEventListener('change',event=>{
    if (!event.target.matches('[data-pp-case]')) return;
    stopPlay();
    $('arrInput').value=JSON.stringify([samples[Number(event.target.value)][0]]);
    runViz();
  });
  return {lesson,debug,layout};
})();
