'use strict';

function triePictureGraph(nodes, current, path = [], created = null, paired = false) {
  const byId=new Map(nodes.map(n=>[n.id,n])), children=new Map(nodes.map(n=>[n.id,[]]));
  nodes.forEach(n=>{if(byId.has(n.parent))children.get(n.parent).push(n.id);});
  const positions=new Map();let leaves=0,maxDepth=0;
  function place(id,depth) {
    maxDepth=Math.max(depth,maxDepth);
    const ys=children.get(id).map(child=>place(child,depth+1));
    const y=ys.length?(ys[0]+ys.at(-1))/2:42+leaves++*78;
    positions.set(id,[42+depth*92,y]);return y;
  }
  nodes.filter(n=>!byId.has(n.parent)).forEach(n=>place(n.id,0));
  const width=Math.max(250,90+maxDepth*92),height=Math.max(110,84+(leaves-1)*78);
  const active=new Set(path);
  const edges=nodes.filter(n=>byId.has(n.parent)).map(n=>{
    const [x,y]=positions.get(n.parent),[xx,yy]=positions.get(n.id),mid=(x+xx)/2;
    const label=paired?`(${n.pair?.join(',')??'?'})`:n.ch;
    return `<g class="tp-edge${active.has(n.id)?' active':''}${n.id===created?' created':''}"><path d="M${x+22} ${y} C${mid} ${y} ${mid} ${yy} ${xx-22} ${yy}"/><text x="${mid}" y="${(y+yy)/2-9}">${escapeHtml(label)}</text></g>`;
  }).join('');
  const circles=nodes.map(n=>{
    const [x,y]=positions.get(n.id),end=paired?n.terminal>0:n.isWord;
    return `<g class="tp-node${n.id===current?' current':''}${active.has(n.id)?' active':''}${end?' terminal':''}${n.id===created?' created':''}" data-tp-node="${n.id}" data-x="${x}" data-y="${y}" transform="translate(${x} ${y})"><title>#${n.id}${paired?' · terminal = '+(n.terminal??'—'):' · '+(n.prefix||'root')}${end?' · ★':''}</title><circle r="22"/>${end?'<circle class="tp-end-ring" r="27"/>':''}<text class="tp-node-label" y="6">${paired?n.terminal??'—':n.id===0?'•':escapeHtml(n.ch)}</text><text class="tp-node-id" y="-31">${n.id===0?'root':'#'+n.id}${end?' ★':''}</text></g>`;
  }).join('');
  return `<div class="tp-graph"><svg role="img" aria-label="${paired?'Paired-character trie':'Trie'}" viewBox="0 0 ${width} ${height}" style="width:${width}px;height:${height}px">${edges}${circles}${nodes.length?'':`<text class="tp-empty" x="125" y="60">∅</text>`}</svg></div>`;
}
function centerTriePictureGraph(host,current) {
  const graph=host.querySelector('.tp-graph'),node=graph?.querySelector(`[data-tp-node="${current}"]`);
  if(node){graph.scrollLeft=Math.max(0,Number(node.dataset.x)-graph.clientWidth/2);graph.scrollTop=Math.max(0,Number(node.dataset.y)-graph.clientHeight/2);}
}
function setupTriePictureCodeTheme(problemId) {
  const old=document.getElementById('triePictureCodeTheme'),panel=$('codePanel');
  // Preserve the preference keys used by the original lesson-specific toolbars.
  const legacy = {2124:"ab2124CodeTheme", 1653:"bs1653CodeTheme", 3331:"s3331CodeTheme"};
  const wasPictureLesson = [402, 4041, 847, 4069, 4110, 9012, 1227,3842,672,810,3545,2063,2060,2255,1679,3504,2104,3503,322,2588,3500,532,533,3695,275,278,285,352,448,542,1162,1489,1765,1920,2036,2295,2557,3732,3734,3745,3752,3763,3764,3767,3776,3780,3781,3785,3789,3796,3800,3810,3816,3854,3868,55,134,179,224,321,381,548,992,995,999,848,1844,3897,3914,3919,3927,3947,3974,3993,3994,4000,4025,4026,9003,9004,3982,3983,3984,3985,4016,4009,1989,2021,2086,2097,3561,2569,2646,2681,2684,2707,2712,2713,2719,2741,2742,2745,2746,2750,2770,2771,2786,2787,2801,2809,2811,4125,4126,4127,4128,4129,3884,5,261,685,721,803,839,924,928,947,323,3015,3017,3018,3112,3123,3141,3235,3243,3244,2503,2508,2556,2596,2608,2612,2662,2714,2737,2814,2852,2924,2959,2976,2977,2998,673,691,712,714,718,727,730,750,764,2493,2497,279,91,1639,1937,1143,583,1682,72,638,639,651,656,1,11,15,16,18,26,80,205,208,217,219,383,588,917,1203,1224,1268,1352,1504,1526,1804,1947,2354,2832,3020,3045,3212,3411,3799,4060,2110,2143,2147,2100,1494,1478,1510,4053,2402,2420,2403,2400,2246,3812,9018,9019].includes(Number(problemId));
  const key = legacy[problemId] || (wasPictureLesson ? "triePictureCodeTheme" : "snippetTheme") + problemId;
  const t=(vi,en)=>lang==="vi"?vi:en;
  let saved=null;try{saved=localStorage.getItem(key);}catch(_){}
  const selected=['light','dark'].includes(saved)?saved:document.documentElement.dataset.theme==='light'?'light':'dark';
  const bar=old||document.createElement('div');bar.id='triePictureCodeTheme';bar.className='tp-code-theme';
  bar.setAttribute('role','group');bar.setAttribute('aria-label',t('Theme code','Code theme'));
  bar.innerHTML=`<button type="button" data-tp-theme="light" title="${t('Nền code sáng','Light code theme')}" aria-label="${t('Nền code sáng','Light code theme')}"><span aria-hidden="true">☀</span></button><button type="button" data-tp-theme="dark" title="${t('Nền code tối','Dark code theme')}" aria-label="${t('Nền code tối','Dark code theme')}"><span aria-hidden="true">☾</span></button>`;
  panel.parentElement.querySelector('.code-mode-bar').appendChild(bar);
  const apply=theme=>{panel.dataset.triePictureTheme=theme;$("vizPanel").dataset.snippetTheme=theme;bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tpTheme===theme)));};
  bar.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{apply(b.dataset.tpTheme);try{localStorage.setItem(key,b.dataset.tpTheme);}catch(_){}}));apply(selected);
}
