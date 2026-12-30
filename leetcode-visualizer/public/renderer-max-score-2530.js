'use strict';

window.score2530 = (() => {
  const samples = [
    [[10,10,10,10,10],5,'Ví dụ 1','Example 1'],
    [[1,10,3,3,3],3,'Ví dụ 2','Example 2'],
    [[30,4,2],4,'Chọn lại','Repeat'],
    [[1],3,'Một số','Single'],
  ];
  function board(step,lang,debug,choice) {
    const t = (vi,en)=>lang==='vi'?vi:en;
    const {values,active,turn} = step.score2530View;
    const {line,locals:{nums,k,score=0,heap,largest,third}} = step.catalogLessonView;
    const predict = !debug && line===4 && k>0;
    const selected = predict?choice:active;
    const peak = Math.max(...nums);
    const updated = line===12;
    const preset = samples.findIndex(([a,n])=>a.join()===nums.join() && k===n);
    const options = samples.map(([a,n,vi,en],i)=>
      `<option value="${i}" data-preview="[${a.join(",")}] · k=${n}" ${i===preset?'selected':''}>${t(vi,en)}</option>`).join('');
    function bar(value,i) {
      const chosen = selected===i;
      const state = chosen?(predict && value<peak?'retry':'pick'):'';
      const tag = predict?'button':'div';
      const before = chosen && updated?largest:value;
      return `<${tag} class="ms-bar ${state}" ${predict?`type="button" data-picture-move="${i}" aria-pressed="${chosen}"`:''}>
        <strong>${value}</strong>
        <span class="ms-well">
          <i class="ms-old" style="height:${100*before/peak}%"></i>
          <i class="ms-now" style="height:${100*value/peak}%"></i>
        </span>
        <small>${chosen?'▲ ':''}${i}</small>
      </${tag}>`;
    }
    function equation() {
      if (predict) {
        if (choice==null) return t('Chọn số để ghi nhiều điểm nhất','Pick the highest score');
        return `+${nums[choice]} · ${nums[choice]===peak?t('✓ Lớn nhất','✓ Largest'):t('Thử số lớn hơn','Try a larger number')}`;
      }
      switch (line) {
        case 4: return `k = ${k}`;
        case 5: return 'score = 0';
        case 6: return `${nums[0]} → ${-nums[0]}`;
        case 7: return `heap[0] = ${heap[0]} → max = ${-heap[0]}`;
        case 8: return active==null?`${k} / ${k} ✓`:`max = ${-heap[0]}`;
        case 9: return `pop(${-largest}) → ${largest}`;
        case 10: return `${score-largest} + ${largest} = ${score}`;
        case 11: return `(${largest} + 2) // 3 = ${third}`;
        case 12: return `⌈${largest} ÷ 3⌉ = ${third} → ${debug?'push('+-third+')':t('Thay vào','Replace')}`;
        case 13: return debug?`return ${score}`:`★ ${score} ${t('điểm','points')}`;
      }
    }
    const showGain = line>=10 && line<=12;
    const cells = heap?.map((n,i)=>`<b class="${line>=7&&!i?'ms-root':''}">${n}</b>`).join('');
    return `<div class="ms2530">
      <div class="ms-head">
        <select data-ms-case aria-label="${t('Ví dụ','Examples')}">
          <option disabled hidden ${preset<0?"selected":""}>${t('Tùy chỉnh','Custom')}</option>${options}
        </select>
        <span>${t('Lượt','Turn')} <b>${turn} / ${k}</b></span>
        <strong>★ ${score}</strong>
      </div>
      <div class="ms-chart">${values.map(bar).join('')}</div>
      <div class="ms-eq">${equation()}</div>
      ${active!=null && line>=9?`<div class="ms-flow">
        <b>${largest}</b> → <span>★ ${showGain?'+'+largest:'?'}</span>
        <span>↺ ${line>=11?third:'?'}</span>
      </div>`:''}
      ${debug?`<div class="ms-heap">heap<div>${cells||(heap?'[ ]':'—')}</div></div>`:''}
    </div>`;
  }
  function center(root) {
    const chart = root.querySelector('.ms-chart');
    const bar = chart?.querySelector('.pick,.retry');
    if (bar) chart.scrollLeft = bar.offsetLeft+(bar.offsetWidth-chart.clientWidth)/2;
  }
  function lesson(trace) {
    let choice = null;
    const frames = [];
    const stride = Math.max(1,Math.ceil(trace[0].catalogLessonView.locals.k/20));
    trace.forEach((s,index)=>{
      const {line,locals:x} = s.catalogLessonView;
      if (line===4 || line===7 || s.final || ([10,12].includes(line) && (x.turn%stride===0 || x.turn===x.k-1))) {
        frames.push({index,kind:s.final?'result':line===4?'predict':'walk'});
      }
    });
    return {
      frames,center,
      board:(frame,guess,lang)=>board(trace[frame.index],lang,false,choice),
      move:i=>{choice=Number(i);},reset:()=>{choice=null;},
    };
  }
  function debug(step,lang) {
    const host = $('treeView');
    host.innerHTML = board(step,lang,true,null);
    center(host);
  }
  document.getElementById('vizPanel').addEventListener('change',event=>{
    if (!event.target.matches('[data-ms-case]')) return;
    stopPlay();
    $('arrInput').value=JSON.stringify(samples[Number(event.target.value)].slice(0,2));
    runViz();
  });
  return {lesson,debug};
})();
