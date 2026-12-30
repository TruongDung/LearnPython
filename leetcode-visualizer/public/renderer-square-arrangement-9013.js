'use strict';

function square9013PictureModel(step) {
  const view=step.square9013View;
  const {operation,probe,path,focus,attempted,candidates}=view;
  let pair=null;
  if(probe) pair=[probe.a,probe.b];
  else if(operation==='build-candidates' && candidates.length) pair=[focus,candidates[0]];
  else if((operation==='candidate-loop' && view.condition.result) || operation==='child-result' ||
      operation==='child-check' || view.reason==='child-success') pair=[focus,attempted];
  else if(operation==='path-pop' && path.length) pair=[path.at(-1),focus];
  else if(path.length>1) pair=path.slice(-2);
  return square9013ProofModel(view,pair);
}

function square9013ProofModel(view,pair) {
  const sum=pair?pair[0]+pair[1]:0;
  return {view,pair,root:pair?Math.ceil(Math.sqrt(sum)):null,
    isSquare:pair?Number.isInteger(Math.sqrt(sum)):null,distinct:pair?pair[0]!==pair[1]:null};
}

const square9013 = (() => {
  const presets=[[15,'Xếp đủ','Full path'],[14,'Quay lui','Backtrack'],[7,'Tách nhóm','Disconnected'],
    [16,'Thêm số 16','One more'],[1,'Một số','Single']];
  const words=language=>(vi,en)=>language==='vi'?vi:en;
  const numbers=n=>Array.from({length:n},(_,i)=>i+1);
  const chip=(value,cls='')=>`<b class="sq-chip ${cls}">${value}</b>`;
  const label=(title,info='')=>`<header><span>${title}</span><strong>${info}</strong></header>`;

  function menu(n,t) {
    const custom=!presets.some(([size])=>size===n);
    return `<select data-sq-size aria-label="${t('Ví dụ','Examples')}">
      ${custom?`<option disabled hidden selected>n = ${n}</option>`:''}
      ${presets.map(([size,vi,en])=>`<option value="${size}" data-preview="n = ${size}" ${size===n?'selected':''}>${t(vi,en)}</option>`).join('')}
    </select>`;
  }

  function proof({view,pair,root,isSquare,distinct},t) {
    if(!pair) return '';
    const [a,b]=pair,sum=a+b;
    const tiles=Array.from({length:root*root},(_,i)=>`<i class="${i>=sum?'empty':i<a?'one':'two'}"></i>`).join('');
    const undo=view.operation==='path-pop';
    const verdict=undo?t('Bỏ cạnh ↶','Undo link ↶'):!distinct?t('Trùng số ×','Same number ×'):
      isSquare?`${root} × ${root} ✓`:t(`Thiếu ${root*root-sum} ô ×`,`${root*root-sum} missing ×`);
    return `<div class="sq-proof ${!undo&&distinct&&isSquare?'yes':'no'}" role="status">
      <div class="sq-equation">${chip(a,'one')} + ${chip(b,'two')} = <strong>${sum}</strong></div>
      <div class="sq-mosaic" style="--side:${root}" aria-hidden="true">${tiles}</div>
      <b>${verdict}</b></div>`;
  }

  // Fixed positions keep the graph still between steps. For 1..16 the only
  // cycle is 1–15–10–6–3–1. Draw only the edges discovered so far.
  function network(v,pair,t,blocked) {
    const {n,path,edges,operation,focus}=v;
    const rows=n>=13?[[8,1,15,10,0,16],[12,13,3,6,0,9],[4,5,11,14,2,7]]:
      [[8,1,3,6,10],[2,7,9],[11,5,4,12]].map(row=>row.filter(x=>x<=n)).filter(row=>row.length);
    const cols=Math.max(3,...rows.map(row=>row.length));
    const positions=new Map();
    rows.forEach((row,j)=>row.forEach((x,i)=>{
      if(x&&x<=n) positions.set(x,{x:36+(i+(cols-row.length)/2)*78,y:32+j*68});
    }));
    const line=(a,b,cls)=>{
      const from=positions.get(a),to=positions.get(b);
      return `<line class="sq-edge ${cls}" x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}"/>`;
    };
    const links=edges.map(({u,v:other,inPath,current})=>{
      const active=pair?.includes(u)&&pair.includes(other);
      return line(u,other,active&&operation==='path-pop'?'removed':active||current?'active':inPath?'linked':'');
    }).join('');
    const removed=operation==='path-pop';
    const dots=Array.from(positions,([value,{x,y}])=>{
      const onPath=path.includes(value);
      const next=v.source.scope==='dfs'&&v.candidates.includes(value)&&!v.tried.includes(value)&&!onPath;
      const cls=blocked.includes(value)||(removed&&focus===value)?'removed':value===pair?.[0]?'one':value===pair?.[1]?'two':
        onPath?'linked':focus===value&&v.phase!=='done'?'one':next?'next':'';
      return `<g class="sq-dot ${cls}" data-node="${value}">
        ${value===focus&&v.phase!=='done'?`<circle class="sq-ring" cx="${x}" cy="${y}" r="26"/>`:''}
        <circle cx="${x}" cy="${y}" r="20"/><text x="${x}" y="${y+6}">${value}</text></g>`;
    }).join('');
    return `<svg class="sq-net" viewBox="0 0 ${72+(cols-1)*78} ${64+(rows.length-1)*68}" role="img"
      aria-label="${t('Các cặp đã nối','Connected pairs')} · ${edges.map(e=>e.u+'–'+e.v).join(', ')||'∅'}">${links}${dots}</svg>`;
  }

  function chain(v,pair,t,interactive) {
    const {path,n,operation,focus}=v;
    const nodes=path.map((value,i)=>{
      const cls=pair?.[0]===value?'one':pair?.[1]===value?'two':v.used?.includes(value)?'linked':'pending';
      const before=i?`<small>→</small>`:'';
      const content=interactive&&i?`<button type="button" class="sq-chip ${cls}" data-picture-move="link-${i}"
        aria-label="${path[i-1]} + ${value}" aria-pressed="${pair?.[1]===value}">${value}</button>`:chip(value,cls);
      return `<span class="sq9013-chain-node ${cls}">${before}${content}</span>`;
    }).join('');
    const ghost=operation==='path-pop'?`<span class="sq-removed">↶ <s>${focus}</s></span>`:'';
    return `<section class="sq-path">${label(interactive?t('Chọn một số để kiểm tra cặp','Pick a number to check a pair'):'path',path.length+' / '+n)}
      <div class="sq-strip">${nodes||'[]'}${ghost}</div></section>`;
  }

  function intro(v,t,choice) {
    if(v.n===1) return `<div class="sq-single">${chip(1,'one')} ${t('Không cần ghép cặp','No pair needed')} ✓</div>`;
    const pair=[1,choice??(v.n>=8?8:Math.min(3,v.n))];
    const buttons=numbers(v.n).slice(1).map(x=>`<button type="button" class="sq-chip ${x===pair[1]?'two':''}"
      aria-pressed="${x===pair[1]}" data-picture-move="try-${x}">${x}</button>`).join('');
    return `<div class="sq-prompt">${t('Thử ghép 1 với một số khác','Try pairing 1 with another number')}</div>
      ${proof(square9013ProofModel(v,pair),t)}
      <div class="sq-strip sq-options">${buttons}</div>`;
  }

  function candidates(v,t) {
    const start=v.source.scope==='arrange';
    if(start&&!v.locals.starts || !start&&!v.locals.candidates) return '';
    const values=v.candidates.map(x=>{
      const tried=v.tried.includes(x);
      const current=v.operation==='build-candidates'?x===v.candidates[0]:
        v.attempted===x && !(v.condition?.result===false && v.operation.endsWith('loop'));
      const count=v.locals.graph[x].length;
      const degree=!start&&v.operation==='build-candidates'&&v.candidates.length>1
        ? `<small>${count} ${t('cạnh',count===1?'edge':'edges')}</small>`:'';
      return chip(x+(tried?' ×':'')+degree,tried?'removed':current?'two':'');
    }).join('');
    return `<div class="sq-strip"><code>${start?'starts':'candidates'}</code>
      ${values||`<b class="sq-removed">∅ · ${t('Ngõ cụt','Dead end')} ↶</b>`}</div>`;
  }

  function state(v,t) {
    const {used,stack,focus}=v;
    const pool=used===null?'':`<div class="sq-strip sq-pool"><code>used</code>${numbers(v.n).map(x=>
      chip(x,(used.includes(x)?'linked':'')+(x===focus?' focus':''))).join('')}</div>`;
    const calls=stack.length?`<div class="sq-strip"><code>DFS</code>${stack.length>4?'… → ':''}${stack.slice(-4).map(s=>s.value).join(' → ')}</div>`:'';
    return `<section class="sq-state">${pool}${candidates(v,t)}${calls}</section>`;
  }

  function caption(v,t) {
    const {operation:op,focus:x,condition,locals,probe}=v;
    if(condition?.result===false && op.endsWith('loop')) return t('Hết lựa chọn','No choices left');
    switch(op) {
      case 'define-is-square': return 'a + b = k²';
      case 'build-values': return '1 … '+v.n;
      case 'build-graph': return 'graph = {}';
      case 'graph-row': return x?'a = '+x:t('Đã duyệt hết','All rows checked');
      case 'graph-row-init': return `graph[${x}] = []`;
      case 'graph-pair': return probe?`a = ${probe.a} · b = ${probe.b}`:t('Hết hàng','Row complete');
      case 'graph-check': return t('Nối được không?','Can we connect them?');
      case 'graph-add': return `graph[${probe.a}].append(${probe.b})`;
      case 'path-init': return 'path = []';
      case 'used-init': return 'used = set()';
      case 'define-dfs': return 'dfs(value)';
      case 'sort-starts': return t('Ưu tiên số ít cạnh','Fewest neighbors first');
      case 'start-loop': return t('Bắt đầu từ ','Start at ')+x;
      case 'path-append': return `path.append(${x})`;
      case 'mark-used': return t('Đã dùng ','Mark used · ')+x;
      case 'complete-check': return `len(path) = ${v.path.length} / ${v.n}`;
      case 'build-candidates': return v.candidates.length?t('Từ '+x+' đi tiếp đến đâu?','Where next from '+x+'?'):t('Ngõ cụt tại ','Dead end at ')+x;
      case 'candidate-loop': return t('Thử nối ','Try ')+x+' → '+v.attempted;
      case 'child-result': case 'child-check': return 'child_ok = '+(locals.child_ok?'True':'False');
      case 'unmark-used': return `used.remove(${x})`;
      case 'path-pop': return t('Quay lui · bỏ ','Backtrack · remove ')+x;
      case 'return-true': return 'return True ✓';
      case 'return-false': return 'return False ↶';
      case 'dfs-result': case 'found-check': return 'found = '+(locals.found?'True':'False');
      case 'return-path': return t('Xếp đủ các số ✓','All numbers linked ✓');
      case 'return-empty': return t('Không có cách xếp','No arrangement');
    }
  }

  function graphRow(v) {
    const a=v.focus;
    if(!v.locals.graph?.[a]) return '';
    return `<div class="sq-strip"><code>graph[${a}]</code> → ${v.locals.graph[a].map(x=>chip(x,'two')).join('')||'[]'}</div>`;
  }

  function failure(v,t) {
    const isolated=v.nodes.filter(node=>!node.degree);
    const forced=isolated.length?isolated:v.nodes.filter(node=>node.degree===1);
    const blocked=forced.map(node=>node.value);
    const reason=isolated.length?t('Số màu đỏ không có số nào để ghép.','Red nodes have no possible neighbor.'):
      t(`${blocked.length} số phải đứng ở đầu hoặc cuối, nhưng chỉ có 2 vị trí.`,
        `${blocked.length} numbers need an endpoint, but a path has only 2.`);
    return {blocked,html:`<div class="sq-strip">${blocked.map(x=>chip(x,'removed')).join('')}</div>
      <div class="sq-fail"><b>[]</b><span>${reason}</span></div>`};
  }

  function board(step,language,frame,choice) {
    const t=words(language),v=step.square9013View;
    const first=frame?.kind==='predict',learn=!!frame,done=v.phase==='done',building=v.phase==='graph';
    const inspect=done&&learn&&v.path.length>1;
    const model=inspect&&choice.link?square9013ProofModel(v,v.path.slice(choice.link-1,choice.link+1)):square9013PictureModel(step);
    const {pair}=model;
    const head=`<div class="sq-top">${menu(v.n,t)}<strong>${first?'1 … '+v.n:caption(v,t)}</strong>
      ${learn?'':`<code>${v.source.scope} · L${v.source.line}</code>`}</div>`;
    let body='';
    if(first) body=intro(v,t,choice.try);
    else {
      const condition=!learn&&v.condition?`<div class="sq-condition"><code>${v.condition.expression}</code>
        <b class="${v.condition.result?'yes':'no'}">${v.condition.result?'True ✓':'False ×'}</b></div>`:'';
      const failed=done&&!v.solution?failure(v,t):null;
      const map=network(v,pair,t,failed?.blocked??[]);
      const route=building?graphRow(v):failed?.html??chain(v,pair,t,inspect);
      const clue=pair?proof(model,t):building?`<div class="sq-strip sq-squares">${numbers(Math.floor(Math.sqrt(2*v.n-1))).slice(1).map(x=>chip(x+'² = '+x*x,'linked')).join('')||'∅'}</div>`:'';
      const extra=done||building?'':learn?
        (['build-candidates','sort-starts'].includes(v.operation)?candidates(v,t):''):state(v,t);
      body=condition+map+route+clue+extra;
    }
    return `<section class="sq9013-viz" data-source-line="${v.source.line}" data-op="${v.operation}">${head}${body}</section>`;
  }

  function lesson(trace) {
    const choice={},frames=[{index:0,kind:'predict'}];
    // Show a failed sum, the first link and the real DFS branch. On large
    // unsuccessful searches, show the first retreat and the next branch.
    let rejected=false,added=false,pops=0,shownChoice=false,branch=false;
    trace.forEach(({square9013View:v,final},index)=>{
      if(!index) return;
      const op=v.operation;
      let show=final||op==='sort-starts';
      if(op==='graph-check'&&v.probe.distinct&&!v.probe.square&&!rejected) { show=true; rejected=true; }
      if(op==='graph-add'&&!added) { show=true; added=true; }
      if(op==='mark-used'&&(!pops || pops<=3&&!branch)) {
        show=true;
        if(pops) branch=true;
      }
      if(op==='build-candidates'&&!pops) {
        if(!v.candidates.length) show=true;
        if(v.candidates.length>1&&!shownChoice) { show=true; shownChoice=true; }
      }
      if(op==='path-pop') {
        pops++;
        if(pops<=3&&!branch) show=true;
      }
      if(show) frames.push({index,kind:final?'result':'walk'});
    });
    return {frames,snapToMilestones:true,
      goal:t=>t('Xếp các số từ 1 đến '+trace[0].square9013View.n+' sao cho tổng mỗi cặp kề nhau là số chính phương.',
        'Arrange 1 to '+trace[0].square9013View.n+' so each neighboring pair sums to a square.'),
      board:(frame,guess,language)=>board(trace[frame.index],language,frame,choice),
      move(value){const [key,num]=value.split('-'); choice[key]=Number(num);},
      reset(){delete choice.try;delete choice.link;},
    };
  }

  const stops=new WeakMap();
  function jumps(trace,language) {
    if(!stops.has(trace)) {
      const at=op=>trace.findIndex(s=>s.square9013View.operation===op);
      stops.set(trace,[
        [at('graph-check'),'Thử cặp','Test pair'],[at('graph-add'),'Nối cạnh','Link'],
        [at('sort-starts'),'DFS','DFS'],[at('path-pop'),'Quay lui','Backtrack'],
      ]);
    }
    const t=words(language);
    return `<nav class="sq-jumps">${stops.get(trace).filter(([i])=>i>=0).map(([i,vi,en])=>
      `<button type="button" data-sq-jump="${i}" ${i===stepIndex?'disabled':''}>${t(vi,en)}</button>`).join('')}</nav>`;
  }

  if(typeof document!=='undefined') {
    const panel=document.getElementById('vizPanel');
    panel.addEventListener('change',event=>{
      if(!event.target.matches('[data-sq-size]')) return;
      stopPlay();
      $('arrInput').value=event.target.value;
      runViz();
    });
    panel.addEventListener('click',event=>{
      const btn=event.target.closest('[data-sq-jump]');
      if(!btn) return;
      stopPlay();
      stepIndex=Number(btn.dataset.sqJump);
      renderStep();
    });
  }
  return {lesson,board,jumps};
})();
if(typeof window!=='undefined') window.square9013=square9013;

function renderSquareArrangement9013View(step) {
  const host=$('treeView');
  if(!host||!step.square9013View) return;
  host.innerHTML=square9013.board(step,lang)+(typeof steps!=='undefined'?square9013.jumps(steps,lang):'');
}
