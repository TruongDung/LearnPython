'use strict';

function pyramidHTML(step, language) {
  const {pyramidView:d, catalogLessonView:v} = step;
  const t = (vi,en) => language === 'vi' ? vi : en;
  const {row:r,col:c,direction:dir,height:h,base} = d;
  const grid = v.args[0], m = grid.length, n = grid[0].length;
  const dp = d.initialized ? v.locals.dp : grid;
  const selected = c !== null, empty = selected && !grid[r][c];
  const presets = [
    [t('Mẫu','Example'),[[0,1,1,0],[1,1,1,1]]],
    ['▲ + ▼',[[0,1,0],[1,1,1],[0,1,0]]],
    ['h = 3',[[0,0,1,0,0],[0,1,1,1,0],[1,1,1,1,1]]],
    [t('Thiếu ô','Gap'),[[0,1,0],[1,0,1]]]
  ];
  const nav = presets.map(([title,data]) => `<button type="button" data-py-grid="${JSON.stringify(data)}"
    aria-pressed="${JSON.stringify(grid)===JSON.stringify(data)}">${title}</button>`).join('');
  function icon(height,direction) {
    const cells = [];
    for (let i=0;i<height;i++) {
      for (let j=-i;j<=i;j++) {
        cells.push(`<rect x="${(height-1+j)*8}" y="${(direction===1?i:height-1-i)*8}" width="7" height="7" rx="1.5"/>`);
      }
    }
    return `<svg class="py-icon" aria-hidden="true" viewBox="0 0 ${(2*height-1)*8} ${height*8}">${cells.join('')}</svg>`;
  }

  const tiles=[],arrows=[];
  for(let i=0;i<m;i++) {
    tiles.push(`<text class="py-index" x="9" y="${i*52+49}">${i}</text>`);
    for(let j=0;j<n;j++) {
      if(i===0) tiles.push(`<text class="py-index" x="${j*52+46}" y="11">${j}</text>`);
      const depth=(i-r)*dir, apex=selected && i===r && j===c;
      const neighbor=selected && !empty && depth===1 && Math.abs(j-c)<=1;
      const inside=h>1 && depth>=0 && depth<h && Math.abs(j-c)<=depth;
      const kind = apex ? 'apex' : neighbor && !grid[i][j] ? 'blocked' : inside ? 'inside' :
        neighbor ? 'neighbor' : grid[i][j] ? 'land' : 'dry';
      const num=dp[i][j];
      tiles.push(`<g class="py-tile ${kind}" transform="translate(${j*52+23} ${i*52+21})">
        <rect width="46" height="46" rx="9"/><text x="23" y="30">${num}</text>
        ${!grid[i][j]?'<path d="M6 38L39 6"/>':''}</g>`);
      if(neighbor && base) {
        const sx=c*52+46+(j-c)*13, sy=r*52+44+dir*16;
        const ex=j*52+46, ey=i*52+44-dir*15;
        arrows.push(`<path d="M${sx} ${sy}L${ex} ${ey}" marker-end="url(#py-arrow)"/>`);
      }
    }
  }
  const board = `<svg class="py-grid" role="img" aria-label="${d.initialized?'dp':'grid'} ${m} × ${n}"
    viewBox="0 0 ${n*52+22} ${m*52+20}" style="max-width:${n*64+22}px">
    <defs><marker id="py-arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z"/></marker></defs>
    ${tiles.join('')}<g class="py-arrows">${arrows.join('')}</g></svg>`;
  const count = d.upright+d.inverted;
  const stats = `<div class="py-stats"><div class="${dir===1?'focus':''}">${icon(2,1)}${d.upright}</div>
    + <div class="${dir===-1?'focus':''}">${icon(2,-1)}${d.inverted}</div>
    = <div class="py-count">${v.final?'✓ ':''}${count}</div></div>`;
  const heights = h > 1 ? Array.from({length:h-1},(_,i)=>`<span>${icon(i+2,dir)} h=${i+2}</span>`).join('') : '';
  let calc = '';
  if(empty) calc = `0 → ${t('Bỏ qua','Skip')}`;
  else if(base) {
    const min=Math.min(...base);
    const cells=base.map(num=>`<b class="${num===min?'minimum':''}">${num}</b>`);
    calc = `1 + min(${cells.join(', ')}) ${h!==null?'= '+h:''}`;
  } else if(selected) calc = `dp[${r}][${c}] ← 1 + min(↙ ↓ ↘)`.replace('↙ ↓ ↘',dir===1?'↙ ↓ ↘':'↖ ↑ ↗');
  else if(v.final) calc = `✓ ${t('Tổng','Total')} = ${v.result}`;
  else calc = `${icon(2,1)} ${icon(2,-1)} h ≥ 2`;
  function footprint(hit) {
    const cells = grid.map((row,i)=>row.map((value,j)=>{
      const depth=(i-hit.row)*hit.direction;
      const covered=depth>=0 && depth<hit.height && Math.abs(j-hit.col)<=depth;
      return `<rect x="${j*9}" y="${i*9}" width="8" height="8" rx="1.5"
        class="${covered ? depth ? 'shape' : 'tip' : value ? 'soil' : 'gap'}"/>`;
    }).join('')).join('');
    return `<svg class="py-footprint" aria-hidden="true" viewBox="0 0 ${9*n} ${9*m}">${cells}</svg>`;
  }
  const gallery = d.hits.map(hit => `<button type="button" data-py-step="${hit.index}">
    ${footprint(hit)} ${hit.direction===1?'▲':'▼'} [${hit.row},${hit.col}] <b>+${hit.height-1}</b></button>`).join('');
  return `<section class="py-viz">
    <nav>${nav}<button type="button" data-py-next="hit">${t('Hình tiếp','Next pyramid')} →</button>
    <button type="button" data-py-next="reverse">▼ ${t('Đảo chiều','Reverse')}</button></nav>
    ${stats}
    <div class="py-board">
      <div class="py-caption"><b>${d.initialized?'dp':'grid'}${selected?'['+r+']['+c+']':''}</b>
        <span>${dir===1?'▲ '+t('Quét ↑','Scan ↑'):dir===-1?'▼ '+t('Quét ↓','Scan ↓'):m+' × '+n}</span></div>
      ${board}
      <div class="py-legend"><span>■ ${t('Đất tốt','Fertile')}</span><span>⊘ 0</span>
        <span>◆ ${t('Đỉnh','Apex')}</span><span>▣ ${t('Ba ô kề','Neighbors')}</span></div>
    </div>
    ${v.final && gallery ? '' : `<div class="py-calc">${calc}</div>`}
    ${h!==null?`<div class="py-heights">${heights}<b>${h} − 1 = ${h-1}</b></div>`:''}
    ${gallery?`<div class="py-gallery">${gallery}</div>`:''}
  </section>`;
}

function renderFertilePyramids(step) {
  const host = $('treeView');
  host.innerHTML = pyramidHTML(step,lang);
  host.querySelectorAll('button').forEach(button => {
    button.onkeydown = e => {if (e.key===' ' || e.key==='Enter') e.stopPropagation();};
    const {pyGrid,pyStep,pyNext} = button.dataset;
    if (pyGrid) {
      button.onclick = () => {stopPlay(); $('arrInput').value=pyGrid; runViz();};
      return;
    }
    const target = pyStep !== undefined ? Number(pyStep) : steps.findIndex((s,i) => {
      const d=s.pyramidView;
      return i>stepIndex && d && (pyNext==='hit' ? d.event==='hit' : d.event==='pass' && d.direction===-1);
    });
    button.disabled=target<0 || target===stepIndex;
    button.onclick=()=>{if(target>=0){stopPlay();stepIndex=target;renderStep();}};
  });
}
