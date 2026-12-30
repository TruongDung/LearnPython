'use strict';

window.fraud3055 = (() => {
  const esc = value=>escapeHtml(String(value));
  function examples() {
    const rows = JSON.parse(problemData.defaultInput)[0].Fraud;
    const ties = [['Texas',.98],['Florida',.94],['Texas',.98],['Florida',.91],['Texas',.68]]
      .map(([state,fraud_score],i)=>({policy_id:i+1,state,fraud_score}));
    const many = Array.from({length:40},(_,i)=>({policy_id:i+1,state:'Texas',fraud_score:(60+i)/100}));
    return [rows,ties,many,[]];
  }
  function board(step,lang) {
    const t = (vi,en)=>lang==='vi'?vi:en;
    const {line,args,locals:{rows}} = step.catalogLessonView;
    const input = args[0].Fraud;
    const cases = [t('Ví dụ','Example'),t('Đồng hạng','Ties'),t('40 dòng','40 rows'),t('Bảng trống','Empty')];
    const inputs = examples();
    const selected = inputs.findIndex(a=>JSON.stringify(a)===JSON.stringify(input));
    const options = cases.map((name,i)=>`<option value="${i}" data-preview="${inputs[i].length} ${t('dòng','rows')}" ${i===selected?'selected':''}>${name}</option>`).join('');
    const max = Math.max(1,...input.map(r=>r.fraud_score));
    const groups = new Map();
    for (const row of rows) {
      const key = line<4?'Fraud':row.state;
      if (!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(row);
    }
    const filter = line===12;
    const ranked = line>=6 && !step.final;
    const count = line>=7 && !step.final;
    const kept = rows.filter(r=>r.rk<=Math.ceil(r.n/20)).length;
    function policy(row) {
      const keep = filter && row.rk<=Math.ceil(row.n/20);
      const state = keep || step.final?'yes':filter?'no':'';
      const width = Math.max(0,100*row.fraud_score/max);
      return `<div class="fr-row ${state}">
        <b>${filter?keep?'✓ ':'× ':''}#${row.policy_id}</b>
        ${line<4?`<span>${esc(row.state)}</span>`:''}
        <span class="fr-rail"><i style="width:${width}%"></i></span>
        <strong>${row.fraud_score}</strong>
        ${ranked?`<small>${row.rk}</small>`:''}
      </div>`;
    }
    const sections = Array.from(groups,([state,list])=>{
      const n = list[0].n;
      const limit = filter?`⌈${n} × 5%⌉ = ${Math.ceil(n/20)}`:count?`n = ${n}`:'';
      return `<section><div class="fr-state"><b>${esc(state)}</b><span>${limit}</span>${ranked?'<small>rk</small>':''}</div>
        <div class="fr-rows">${list.map(policy).join('')}</div></section>`;
    }).join('');
    const caption = [
      'Fraud → ranked','policy_id · state · fraud_score','RANK()',
      t('Mỗi bang một nhóm','One group per state'),'fraud_score ↓',
      t('Đồng điểm → đồng hạng','Equal scores → equal rank'),
      t('n = số dòng mỗi bang','n = rows per state'),'Fraud → ranked','ranked ✓',
      'policy_id · state · fraud_score','ranked → rk',
      `rk ≤ ⌈n × 5%⌉ · ${kept} / ${rows.length}`,
      'state ↑ · fraud_score ↓ · policy_id ↑',
    ][line-1];
    return `<div class="fr3055">
      <div class="fr-top">
        <select data-fr-case aria-label="${t('Ví dụ','Examples')}"><option disabled hidden ${selected<0?'selected':''}>${t('Tùy chỉnh','Custom')}</option>${options}</select>
        <b>${step.final?'✓ '+rows.length+' / '+input.length:line<4?'Fraud · '+rows.length:groups.size+' '+t('bang',groups.size===1?'state':'states')}</b>
      </div>
      <div class="fr-caption">${caption}</div>
      <div class="fr-grid ${ranked?'ranked':''} ${line<4?'raw':''} ${groups.size===1?'single':''}">
        ${sections||t('∅ Không có dữ liệu','∅ No rows')}
      </div>
    </div>`;
  }
  function lesson(trace) {
    const frames = [];
    trace.forEach((s,index)=>{
      if ([1,4,5,6,7,12,13].includes(s.catalogLessonView.line)) {
        frames.push({index,kind:s.final?'result':index?'walk':'predict'});
      }
    });
    return {
      frames,
      goal:t=>t('Chọn top 5% theo từng bang, giữ cả đồng hạng.','Take the top 5% per state, including ties.'),
      board:(frame,guess,lang)=>board(trace[frame.index],lang),
    };
  }
  document.getElementById('vizPanel').addEventListener('change',event=>{
    if (!event.target.matches('[data-fr-case]')) return;
    stopPlay();
    $('arrInput').value=JSON.stringify([{Fraud:examples()[Number(event.target.value)]}]);
    runViz();
  });
  return {lesson,debug(step,lang){$('treeView').innerHTML=board(step,lang);}};
})();
