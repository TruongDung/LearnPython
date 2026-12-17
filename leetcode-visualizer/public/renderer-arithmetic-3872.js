'use strict';

function renderArithmetic3872(step) {
  const host = $('treeView');
  const t = (vi,en)=>lang==='vi'?vi:en;
  const {line,locals:x,branch} = step.catalogLessonView;
  const {nums,n,d,left,right,ans} = x;
  const {i,phase,trial,best} = step.arithmetic3872View;
  const show = step.final ? best : trial;
  const focus = i ?? show?.index ?? null;
  const samples = [
    [t('Mẫu','Example'),[9,7,5,10,1]],
    [t('Hiệu lẻ','Odd gap'),[1,2,6,7]],
    [t('Thay đầu','Endpoint'),[9,1,2,3,4]],
    [t('Giữ nguyên','No change'),[4,4,4,4,4]],
  ];
  const lines = new Map(), targets = new Map();
  steps.forEach((frame,j)=>{
    const l = frame.codeLines[0];
    if (!lines.has(l)) lines.set(l,j);
    const pos = frame.arithmetic3872View.i;
    if ([23,25,30,32].includes(l)) targets.set(pos,j);
  });
  const phases = [
    ['d',5,t('Hiệu','Diff')],['left',9,'left →'],['right',15,'← right'],
    ['try',21,t('Thử thay','Replace')],['done',39,t('Kết quả','Result')],
  ];
  const nav = phases.map(([key,l,label])=>pictureReplayButton(label,lines.get(l),phase===key)).join('');
  const signed = v=>v>0?'+'+v:String(v);
  const wrap = v=>v<0?'('+v+')':String(v);
  const value = (j,run)=>j===run?.index ? run.value : nums[j];
  const changed = show?.index!=null && show.value!==nums[show.index];
  const changeLabel = changed ? `<b class="amber"><s>${nums[show.index]}</s> → ${show.value}</b>` : '';
  const highlighted = j=>{
    if (show) return j>=show.start && j<=show.end;
    if (i===null) return false;
    if (phase==='d') return j===i || j===i-1;
    if (phase==='left') return j<=i && j>=i-left[i]+1;
    if (phase==='right') return j>=i && j<=i+right[i]-1;
    return Math.abs(j-i)<=1;
  };
  const color = j=>j===focus && (phase==='try'||changed) ? 'amber' :
    highlighted(j) ? show ? 'green' : phase==='right' ? 'violet' : 'blue' : '';

  // Equal differences make a straight line. Keep the original point and
  // the proposed point on the same numeric scale, even for negative values.
  const values = nums.map((_,j)=>value(j,show));
  const lo = Math.min(...nums,...values), hi = Math.max(...nums,...values);
  const digits = Math.max(...[...values,...nums].map(v=>String(v).length));
  const available = host.clientWidth||600;
  const compact = available<=420;
  const nodeWidth = compact ? Math.max(29,12+digits*9) : Math.max(38,18+digits*10);
  const stride = Math.max(nodeWidth+(compact?9:22),Math.min(106,(available-(compact?51:71))/n));
  const width = stride*n, cx = j=>(j+.5)*stride;
  const cy = v=>hi===lo ? 86 : 24+124*(hi-v)/(hi-lo);
  const links = values.slice(1).map((num,j)=>{
    const active = highlighted(j) && highlighted(j+1);
    return `<line class="ar-link ${active?(show?'green':phase==='right'?'violet':'blue'):''}"
      x1="${cx(j)}" y1="${cy(values[j])}" x2="${cx(j+1)}" y2="${cy(num)}"/>`;
  }).join('');
  const guides = values.map((_,j)=>`<line class="ar-guide" x1="${cx(j)}" x2="${cx(j)}" y1="10" y2="168"/>`).join('');
  const rect = (j,v,style)=>`<g class="ar-point ${style}" transform="translate(${cx(j)} ${cy(v)})">
    <rect x="${-nodeWidth/2}" y="-15" width="${nodeWidth}" height="30" rx="9"/>
    <text y="5">${v}</text></g>`;
  let ghost='';
  if (changed) {
    const k = show.index, old = cy(nums[k]), y = cy(show.value), sign = Math.sign(y-old);
    ghost = [k-1,k+1].filter(j=>j>=0&&j<n).map(j=>
      `<line class="ar-old" x1="${cx(j)}" y1="${cy(nums[j])}" x2="${cx(k)}" y2="${old}"/>`).join('');
    if (Math.abs(y-old)>42) {
      ghost += rect(k,nums[k],'old')+`<path class="ar-arrow" d="M${cx(k)} ${old+17*sign}V${y-19*sign}m-4 ${-5*sign}l4 ${5*sign}l4 ${-5*sign}"/>`;
    }
  }
  const points = values.map((v,j)=>rect(j,v,color(j))).join('');
  const graph = `<svg width="${width}" height="174" viewBox="0 0 ${width} 174" role="img"
    aria-label="${values.join(' → ')}">${guides}${ghost}${links}${points}</svg>`;
  const cells = nums.map((_,j)=>{
    const target = targets.get(j)??lines.get(20);
    const computed = phase!=='d' || (line===5&&!branch) || (i!==null && j<i) || (j===i&&line===6);
    const diff = j>0 && computed ? signed(d[j]) : '·';
    const usingLeft = (phase==='left' && j===i) || (show?.index!=null && j===show.index-1 && j>=show.start);
    const usingRight = (phase==='right' && j===i) || (show?.index!=null && j===show.index+1 && j<=show.end);
    const compare = j>0 && i!==null && (phase==='d' && j===i || phase==='left' && (j===i||j===i-1)
      || phase==='right' && (j===i+1||j===i+2) || line===34 && j===i-1 || line===36 && j===i+2);
    return `<div class="ar-col">
      <button type="button" data-replay-step="${target}" aria-label="${t('Thử ô','Try index')} ${j}" class="${j===focus?'selected':''}">${j===focus?'i=':''}${j}</button>
      <b class="${compare?'blue':''}">${diff}</b>
      <b class="${usingLeft?'blue':''}">${left?.[j]??'·'}</b>
      <b class="${usingRight?'violet':''}">${right?.[j]??'·'}</b>
    </div>`;
  }).join('');
  const board = `<div class="ar-board">
    <div class="ar-labels"><span>i</span><b>${changed?t('d gốc','orig d'):'d'}</b><b class="blue">left</b><b class="violet">right</b></div>
    <div class="ar-scroll"><div class="ar-data" style="width:${width}px">
      ${graph}<div class="ar-cols">${cells}</div></div></div>
    </div>`;
  function explain() {
    const test = (a,b)=>`${a} ${branch?'=':'≠'} ${b} <b class="${branch?'green':'red'}">${branch?'✓':'✕'}</b>`;
    if (step.final) return n>1 ? `${t('Công sai','Step')} = <b class="green">${signed(value(best.start+1,best)-value(best.start,best))}</b>` : 'n = 1';
    if (line===3) return 'n = '+n;
    if (line===20) return 'max(left) = '+ans;
    if (i===null) return [4,8,14].includes(line)?phase+' × '+n:phase+' ✓';
    if (phase==='d') return `${nums[i]} − ${wrap(nums[i-1])} = ${line===6?signed(d[i]):'?'}`;
    if (phase==='left') {
      if (line===11 && i>1) return test(d[i],d[i-1]);
      if (line===12) return `${left[i-1]} + 1 = ${left[i]}`;
      return `left[${i}] = ${left[i]}`;
    }
    if (phase==='right') {
      if (line===17 && i+2<n) return test(d[i+1],d[i+2]);
      if (line===18) return `1 + ${right[i+1]} = ${right[i]}`;
      return `right[${i}] = ${right[i]}`;
    }
    if (line===23) return `${nums[i-1]} + ${wrap(d[i-1])} = ${trial.value}`;
    if (line===25) return `${nums[i+1]} − ${wrap(d[i+2])} = ${trial.value}`;
    if (line===29) return `${nums[i+1]} − ${wrap(nums[i-1])} = ${x.gap}`;
    if (line===30 || line===31) return `${x.gap} ÷ 2 = ${x.gap/2} <b class="${x.gap%2?'red':'green'}">${x.gap%2?'✕':'✓'}</b>`;
    if (line===32) return `step = ${x.gap} ÷ 2 = ${x.step}`;
    if (line===34 && i>=2) return test(d[i-1],x.step);
    if (line===36 && i+2<n) return test(d[i+2],x.step);
    if (line>=33) return `<b class="blue">${x.a}</b> + 1 + <b class="violet">${x.b}</b> = ${x.a+1+x.b}`;
    if (line===22 || line===24 || line===27) return `${line===22?'←':line===24?'→':t('Biên','Endpoint')} ${branch?'✓':'✕'}`;
    return `nums[${i}] = ${nums[i]}`;
  }
  function strip(run) {
    return nums.slice(run.start,run.end+1).map((_,k)=>{
      const j = run.start+k;
      const delta = k ? `<small>${signed(value(j,run)-value(j-1,run))}</small>` : '';
      return delta+`<b class="${j===run.index?'amber':'green'}">${value(j,run)}</b>`;
    }).join('');
  }
  const record = best ? `<section><header><b>${t('Dài nhất','Longest')} · [${best.start}…${best.end}]</b>
    <strong class="green">${step.final?'return':'ans'} = ${ans}</strong></header>
    <button type="button" class="ar-strip" data-replay-step="${best.at}">${strip(best)}</button></section>`:'';
  host.innerHTML = `<div class="ar3872">
    ${pictureReplayExamples(samples.map(([name])=>name))}
    <nav class="ar-phases">${nav}</nav>
    <section><header><b>${changed?t('Sau khi thay','After replacement'):'nums'}</b>
      ${changeLabel||`<small>${t('Bấm chỉ số để thử','Pick an index')}</small>`}</header>
      ${board}<div class="ar-math">${explain()}</div>
    </section>${record}
  </div>`;
  pictureReplayBind(host,samples.map(([,arr])=>()=>{
    stopPlay();
    $('arrInput').value=JSON.stringify([arr]);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((button,k)=>{
    button.setAttribute('aria-pressed',String(samples[k][1].join()===nums.join()));
  });
  host.querySelectorAll('button').forEach(button=>{
    button.onkeydown=e=>{ if(e.key===' '||e.key==='Enter') e.stopPropagation(); };
  });
  const scroll = host.querySelector('.ar-scroll');
  const center = focus ?? show?.start;
  if (center!=null && scroll) scroll.scrollLeft=cx(center)-scroll.clientWidth/2;
}
