'use strict';

window.halve2208 = (() => {
  const cases = [
    [[5,19,8,1],'Ví dụ 1','Example 1'],
    [[3,8,20],'Ví dụ 2','Example 2'],
    [[6,6,6],'Bằng nhau','Ties'],
    [[7],'Một số','Single'],
  ];
  const fmt = n=>String(n);
  function board(step,language,debug,choice) {
    const t = (vi,en)=>language==='vi'?vi:en;
    const {line,locals:x,branch} = step.catalogLessonView;
    const {values,active} = step.halve2208View;
    const {nums,heap,largest,half,ops=0,reduced=0} = x;
    const sum = nums.reduce((a,b)=>a+b,0);
    const peak = Math.max(...nums);
    const target = sum/2;
    const reached = reduced>=target;
    const predict = !debug && line===4;
    const focus = predict?choice:active;
    const good = choice!=null && values[choice]===peak;
    const pct = n=>100*n/peak+'%';
    const preset = cases.findIndex(([a])=>a.join()===nums.join());
    const samples = cases.map(([a,vi,en],i)=>
      `<option value="${i}" data-preview="[${a.join(",")}]" ${i===preset?'selected':''}>${t(vi,en)}</option>`).join('');

    function bar(n,i) {
      const selected = i===focus;
      const split = selected && line>=12 && line<=15;
      const kept = split?half:n;
      const tag = predict?'button':'div';
      const attrs = predict?`type="button" data-picture-move="${i}" aria-pressed="${selected}"`:'';
      const state = selected?(predict && !good?'retry':'picked'):'';
      return `<${tag} class="ha-bar ${state}" ${attrs}>
        <strong>${fmt(n)}</strong>
        <span class="ha-stack">
          <i class="ha-origin" style="height:${pct(nums[i])}"></i>
          <i class="ha-kept" style="height:${pct(kept)}"></i>
          ${split?`<i class="ha-cut" style="bottom:${pct(half)};height:${pct(half)}"></i>`:''}
        </span>
        <small>${selected?'▲ ':''}${i}</small>
      </${tag}>`;
    }
    function equation() {
      if (predict) {
        if (choice==null) return t('Chọn cột để giảm tổng nhiều nhất','Pick a bar for the biggest reduction');
        return `${values[choice]} ÷ 2 = ${fmt(values[choice]/2)} · ${good?t('✓ Lớn nhất','✓ Largest'):t('Thử cột cao hơn','Try a taller bar')}`;
      }
      switch (line) {
        case 4: return `Σ = ${sum}`;
        case 5: return `target = ${sum} ÷ 2 = ${target}`;
        case 6: return 'reduced = 0';
        case 7: return 'ops = 0';
        case 8: return `${nums[0]} → ${-nums[0]}`;
        case 9: return `heap[0] = ${heap[0]} → max = ${-heap[0]}`;
        case 10: return `${reduced} ${branch?'&lt;':'≥'} ${target} → ${branch?t('Tiếp tục','Continue'):t('Dừng','Stop')}`;
        case 11: return `pop(${-largest}) → ${largest}`;
        case 12: return `${largest} ÷ 2 = ${half}`;
        case 13: return `${reduced-half} + ${half} = ${reduced}`;
        case 14: return `push(${-half})`;
        case 15: return debug?`ops = ${ops-1} + 1 = ${ops}`:`${largest} ÷ 2 = ${half} · ${t('Giảm','Removed')} ${half}`;
        case 16: return debug?`return ${ops}`:`✓ ${ops} ${t('lượt',ops===1?'operation':'operations')}`;
      }
    }
    const cells = heap?.map((n,i)=>`<b class="${i===0 && line>=9?'ha-root':''}">${n}</b>`).join('');
    return `<div class="ha2208">
      <div class="ha-top">
        <select aria-label="${t('Ví dụ','Examples')}" data-ha-example>
          <option disabled hidden ${preset<0?"selected":""}>${t('Tùy chỉnh','Custom')}</option>${samples}
        </select>
        <span>${t('Tổng','Sum')} <b>${sum}${reduced?' → '+fmt(sum-reduced):''}</b></span>
        <span>${t('Lượt','Ops')} <b>${ops}</b></span>
      </div>
      <div class="ha-chart">${values.map(bar).join('')}</div>
      <div class="ha-eq ${step.final?'ha-ok':''}">${equation()}</div>
      <div class="ha-meter">
        <div><span>${t('Đã giảm','Removed')} <b>${fmt(reduced)}</b></span>
          <span class="${reached?'ha-ok':''}">${reached?'✓ ':''}${t('Mục tiêu','Target')} <b>${target}</b></span></div>
        <div class="ha-track" role="progressbar" aria-label="${t('Đã giảm','Removed')}" aria-valuenow="${reduced}" aria-valuemax="${sum}">
          <i style="width:${100*reduced/sum}%"></i><b>½</b>
        </div>
      </div>
      ${debug?`<div class="ha-heap"><strong>heap</strong><div>${cells||(heap?'[ ]':'—')}</div></div>`:''}
    </div>`;
  }

  function center(root) {
    const chart = root.querySelector('.ha-chart');
    const selected = chart?.querySelector('.picked,.retry');
    if (selected) chart.scrollLeft = selected.offsetLeft+(selected.offsetWidth-chart.clientWidth)/2;
  }
  function lesson(trace) {
    let choice = null;
    const frames = [];
    trace.forEach((step,index)=>{
      const line = step.catalogLessonView.line;
      if ([4,5,15,16].includes(line)) frames.push({index,kind:step.final?'result':line===4?'predict':'walk'});
    });
    return {
      frames,center,
      board:(frame,guess,lang)=>board(trace[frame.index],lang,false,choice),
      move:i=>{choice=Number(i);},
      reset:()=>{choice=null;},
    };
  }
  function debug(step,lang) {
    const host = $('treeView');
    host.innerHTML = board(step,lang,true,null);
    center(host);
  }
  document.getElementById('vizPanel').addEventListener('change',event=>{
    if (!event.target.matches('[data-ha-example]')) return;
    stopPlay();
    $('arrInput').value = JSON.stringify([cases[Number(event.target.value)][0]]);
    runViz();
  });
  return {lesson,debug};
})();
