'use strict';

function renderPrefixString1961(step) {
  const host = $('treeView');
  const t = (vi,en)=>lang==='vi'?vi:en;
  const {phase,index,count} = step.prefix1961View;
  const {locals:{s,words,prefix,word},branch} = step.catalogLessonView;
  const samples = [
    [t('Khớp','Match'),'iloveleetcode',['i','love','leetcode','apples']],
    [t('Giữa từ','Mid-word'),'ilov',['i','love','code']],
    [t('Sai chữ','Mismatch'),'ilove',['i','live','code']],
    [t('Hết từ','Too short'),'ilovecode',['i','love']],
  ];
  const appendAt = [];
  steps.forEach((frame,j)=>{
    const v = frame.prefix1961View;
    if (v.phase==='append') appendAt[v.index]=j;
  });
  const next = (...names)=>steps.findIndex((f,j)=>j>stepIndex && names.includes(f.prefix1961View.phase));
  const tone = i=>'ps-tone'+(i%4);
  const chips = words.map((w,i)=>{
    const state = i===index?'active':i<count?'used':'';
    return `<button type="button" class="${tone(i)} ${state}" data-replay-step="${appendAt[i]??''}"
      ${appendAt[i]==null?'disabled':''} ${i===index?'aria-current="step"':''}>
      <small>${i}</small><b>${escapeHtml(w)||'""'}</b></button>`;
  }).join('<span>+</span>');

  const goal = [...s], built = [...prefix];
  const preview = phase==='pick'?[...word]:[];
  const owners = words.slice(0,count).flatMap((w,i)=>[...w].map(()=>i));
  const mismatch = built.findIndex((c,i)=>c!==goal[i]);
  const focus = mismatch>=0?mismatch:Math.max(0,built.length-1);
  const size = Math.max(goal.length,built.length+preview.length,1);
  function column(i) {
    const actual = built[i], ghost = preview[i-built.length];
    const wrong = i===mismatch;
    const same = actual!=null && (mismatch<0 || i<mismatch);
    const owner = ghost!=null?index:owners[i];
    const style = owner==null?'':tone(owner);
    const state = wrong?'wrong':same?'same':'';
    return `<div class="ps-col ${style} ${state} ${i===focus?'focus':''}">
      <b class="${goal[i]==null?'blank':''}">${escapeHtml(goal[i]??'')}</b>
      <span>${wrong?'×':same?'✓':''}</span>
      <b class="part ${actual==null?'blank':''} ${ghost!=null?'ghost':''}">${escapeHtml(actual??ghost??'')}</b>
    </div>`;
  }
  const reason = {
    match:t('Khớp trọn từ','Whole words match'),
    extra:t('Dư ký tự · không cắt từ','Extra letters · whole words only'),
    mismatch:t('Sai ký tự','Character mismatch'),
    exhausted:t('Hết từ','No more words'),
  }[phase];
  function detail() {
    if (step.final) return `<span>${reason}</span><b>return ${phase==='match'?'True':'False'}</b>`;
    switch (phase) {
      case 'init': return `<b>prefix = ""</b>`;
      case 'pick': return `<b>word = words[${index}]</b><span>↓ ${escapeHtml(word)}</span>`;
      case 'append': return `<b>prefix += "${escapeHtml(word)}"</b>`;
      case 'equal': return `<b>prefix == s</b><span>${branch?'✓ True':'False'}</span>`;
      case 'check': return `<b>not s.startswith(prefix)</b><span>${branch?'True → '+t('Dừng','Stop'):'False → '+t('Tiếp tục','Continue')}</span>`;
      default: return reason;
    }
  }
  const color = step.final?(phase==='match'?'pass':'fail'):phase==='check'&&branch?'fail':'';
  host.innerHTML = `<div class="ps1961">
    ${pictureReplayExamples(samples.map(([label])=>label))}
    <section>
      <header><strong>words</strong><small>${count} / ${words.length} ${t('từ đã ghép','joined')}</small></header>
      <div class="ps-words">${chips||'[]'}</div>
      <div class="ps-compare">
        <div class="ps-labels"><b>s</b><b>prefix</b></div>
        <div class="ps-track ${size>8?'compact':''}">${Array.from({length:size},(_,i)=>column(i)).join('')}</div>
      </div>
      <div class="ps-status ${color}">${detail()}</div>
    </section>
    <nav class="ps-jump">
      ${pictureReplayButton(t('Ghép tiếp','Append next'),next('append'))}
      ${pictureReplayButton(t('So sánh','Compare'),next('equal','check'))}
      ${pictureReplayButton(t('Kết quả','Result'),steps.length-1,step.final)}
    </nav>
  </div>`;
  pictureReplayBind(host,samples.map(([,target,list])=>()=>{
    stopPlay();
    $('arrInput').value=JSON.stringify([target,list]);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((button,k)=>{
    const [,target,list] = samples[k];
    button.setAttribute('aria-pressed',String(s===target && JSON.stringify(words)===JSON.stringify(list)));
  });
  host.querySelectorAll('button').forEach(button=>{
    button.onkeydown=e=>{if (e.key===' '||e.key==='Enter') e.stopPropagation();};
  });
  const track = host.querySelector('.ps-track');
  const current = host.querySelector('.ps-col.focus');
  if (current) track.scrollLeft=current.offsetLeft-track.clientWidth/2;
}
