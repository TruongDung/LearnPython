'use strict';

function renderNondecreasing3738(step) {
  const host = $('treeView');
  const t = (vi,en) => lang==='vi' ? vi : en;
  const {line, locals:x, branch} = step.catalogLessonView;
  const {phase, i, trial, best, a, b} = step.run3738View;
  const {nums, n, left, right, ans} = x;
  const samples = [
    [t('Mẫu','Example'), [1,2,3,1,2]],
    [t('Nối hai bên','Join both'), [1,2,8,3,4]],
    [t('Giảm dần','Descending'), [5,4,3,2,1]],
    [t('Bằng nhau','Equal'), [2,2,2,2,2]],
  ];
  const controls = pictureReplayExamples(samples.map(s=>s[0]));
  const target = new Map();
  const lines = new Map();
  steps.forEach((s,j)=>{
    const l = s.codeLines[0];
    if (!lines.has(l)) lines.set(l,j);
    if (l===17) target.set(s.run3738View.i,j);
  });
  const tabs = [[7,'left →','left'],[10,'← right','right'],[14,t('Thử thay','Replace'),'try'],[21,t('Kết quả','Result'),'done']]
    .map(([l,name,key])=>pictureReplayButton(name, lines.get(l),phase===key)).join('');
  const scanning = phase==='left'||phase==='right';
  const forward = phase==='left';
  const neighbor = scanning && i!==null ? i+(forward?-1:1) : null;
  const show = trial || (phase==='base'||step.final ? best : null);
  const focus = i ?? show?.index ?? show?.to ?? null;
  const min = Math.min(...nums), max = Math.max(...nums);
  const height = v => max===min ? 62 : 29+68*(v-min)/(max-min);
  const inRun = (j,run) => run && j>=run.from && j<=run.to;
  const valueAt = (j,run) => run && j===run.index ? run.value : nums[j];
  function color(j) {
    if (j===show?.index || (phase==='try' && j===i)) return 'pivot';
    if (show && !inRun(j,show)) return 'muted';
    if (show && (step.final||phase==='base')) return 'good';
    if (phase==='try' && i!==null) {
      if (j<i && a!==null && j>=i-a) return 'left';
      if (j>i && b!==null && j<=i+b) return 'right';
    }
    if (neighbor!==null) {
      const inPrevious = forward ? j>=i-left[i-1] && j<i : j<=i+right[i+1] && j>i;
      if (j===i) return branch===false ? 'bad' : phase;
      if (inPrevious) return phase;
    }
    return '';
  }
  const dpCell = (row, key, j) => {
    const current = phase===key && j===i;
    const used = phase==='try' && i!==null && (key==='left' ? a!==null && j===i-1 : b!==null && j===i+1);
    const winner = show===best && best && (best.index===null ? key==='left' && j===best.to :
      inRun(j,best) && j===best.index+(key==='left'?-1:1));
    const source = phase===key && j===neighbor;
    return `<span class="nd-cell ${current||used||source||winner?key:''} ${current||used||winner?'picked':''}">${row?.[j]??'·'}</span>`;
  };
  const bars = nums.map((v,j)=>{
    const num = valueAt(j,show);
    const changed = v!==num;
    const ok = num<=valueAt(j+1,show);
    const sign = j===n-1 ? '' : `<i class="${ok?'':'bad'}">${ok?'≤':'&gt;'}</i>`;
    return `<div class="nd-col" data-nd-index="${j}">
      <button type="button" data-replay-step="${target.get(j)}" aria-label="${t('Thử thay','Try replacing')} nums[${j}]"
        class="nd-bar ${color(j)} ${j===focus?'picked':''}">
        <small>${j===i?'i=':''}${j}</small>
        <span class="nd-track">
          ${changed?`<span class="nd-ghost" style="height:${height(v)}%"></span>`:''}
          <b style="height:${height(num)}%">${num}</b>
        </span>
      </button>${sign}
      ${dpCell(left,'left',j)}${dpCell(right,'right',j)}
    </div>`;
  }).join('');
  const width = Math.max(43, 18+Math.max(...nums.map(v=>String(v).length))*10);
  const chart = `<div class="nd-scroll"><div class="nd-chart" style="--columns:${n};--cell:${width}px">
    <div class="nd-labels"><span>nums</span><b class="left">left →</b><b class="right">← right</b></div>
    ${bars}</div></div>`;

  function explain() {
    if (step.final && best.index!==null) {
      const l = best.index-best.from, r = best.to-best.index;
      return `<span><b class="left">${l}</b> + <b class="pivot">1</b> + <b class="right">${r}</b> = <b class="good">${ans}</b></span>`;
    }
    if (step.final || line===13) return `max(left) = ${ans}`;
    if (phase==='init') return line===4 ? `n = ${n}` : `${line===5?'left':'right'} = [1] × ${n}`;
    if (i===null) return `${phase==='try'?'ans':phase} ✓`;
    if (scanning) {
      const first = Math.min(i,neighbor);
      const dp = forward ? left : right;
      if (line===9 || line===12) return `${phase}[${i}] = ${dp[neighbor]} + 1 = <b class="${phase}">${dp[i]}</b>`;
      const test = line===8 || line===11;
      return `<span>${nums[first]} ≤ ${nums[first+1]} ${!test?'?':branch?'<b class="good">✓</b>':`<b class="bad">✕</b> · ${phase}[${i}] = 1`}</span>`;
    }
    if (!trial) return `<b class="left">a = ${a??'·'}</b> <b class="pivot">[ ${nums[i]} ]</b> <b class="right">b = ${b??'·'}</b>`;
    const check = !a || !b ? t('Ở biên','Edge') : trial.split ?
      `<b class="bad">${nums[i-1]} &gt; ${nums[i+1]} ✕</b>` :
      `<b class="good">${nums[i-1]} ≤ ${nums[i+1]} ✓</b>`;
    const l = `<b class="left">${a}</b>`, r = `<b class="right">${b}</b>`;
    const lengths = trial.split ? `max(${l}, ${r}) + 1` : `${l} + 1 + ${r}`;
    return `${check} <span>${lengths} = <b>${trial.to-trial.from+1}</b></span>`;
  }

  const change = run => run?.index!=null && nums[run.index]!==run.value ?
    `<b class="pivot"><s>${nums[run.index]}</s> → ${run.value}</b>` : '';
  const tiles = best ? nums.slice(best.from,best.to+1).map((v,k)=>{
    const j = best.from+k;
    return `<b class="${j===best.index?'pivot':'good'}">${valueAt(j,best)}</b>`;
  }).join('') : '';
  const record = best ? `<div class="nd-best"><header>
    <b>${t('Dài nhất','Longest')} · [${best.from}…${best.to}]</b>
    ${change(best)||t('Giữ nguyên','Unchanged')}<strong class="good">${step.final?'return':'ans'} = ${ans}</strong>
    </header><div class="nd-tiles">${tiles}</div></div>` : '';
  host.innerHTML = `<section class="nd3738" data-guided-id="3738" data-code-line="${line}" aria-current="step">
    ${controls}
    <nav class="nd-tabs">${tabs}</nav>
    <div class="nd-card"><header><b>${change(show)?t('Sau khi thay','After replacement'):'nums'}</b>
      ${change(show)||`<small>${t('Bấm cột để thử thay','Click a bar to try a change')}</small>`}</header>
      ${chart}<div class="nd-math">${explain()}</div>
    </div>${record}
  </section>`;
  pictureReplayBind(host,samples.map(([,arr])=>()=>{
    stopPlay();
    $('arrInput').value=JSON.stringify([arr]);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((btn,k)=>{
    btn.setAttribute('aria-pressed',String(samples[k][1].join()===nums.join()));
  });
  const scroll = host.querySelector('.nd-scroll');
  const current = host.querySelector('.nd-bar.picked');
  if (current && scroll.scrollWidth>scroll.clientWidth) {
    scroll.scrollLeft=current.getBoundingClientRect().left-scroll.getBoundingClientRect().left
      +current.offsetWidth/2-scroll.clientWidth/2;
  }
}
