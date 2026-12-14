'use strict';

function rhombusHTML(step, language) {
  const {rhombusView:d, catalogLessonView:v} = step;
  const t = (vi,en)=>language==='vi'?vi:en;
  const grid=v.args[0], m=grid.length, n=grid[0].length;
  const examples = [
    ['3 × 3',[[1,2,3],[4,5,6],[7,8,9]]],
    ['5 × 5',[[3,4,5,1,3],[3,3,4,2,3],[20,30,200,40,10],[1,5,5,4,1],[4,3,2,2,5]]],
    [t('Trùng tổng','Ties'),[[2,2,2,2],[2,2,2,2],[2,2,2,2]]],
    [t('Một hàng','One row'),[[7,7,7]]]
  ];
  const presets=examples.map(([name,g])=>`<button type="button" data-rh-grid="${JSON.stringify(g)}"
    aria-pressed="${JSON.stringify(g)===JSON.stringify(grid)}">${name}</button>`).join('');
  const shape = v.final ? d.ranks[0] : d.shape;
  const distance = (a,i,j)=>Math.abs(i-a.top-a.size)+Math.abs(j-a.col);
  const isBorder = (a,i,j)=>distance(a,i,j)===a.size;
  const point = ([i,j])=>[44+56*j,44+56*i];
  const corners = shape && shape.size ? [[shape.top,shape.col],[shape.top+shape.size,shape.col+shape.size],
    [shape.top+2*shape.size,shape.col],[shape.top+shape.size,shape.col-shape.size]] : [];
  const line = points=>points.map(position=>point(position).join(',')).join(' ');
  const path = d.path.slice();
  if (path.length && d.cursor) path.push(d.cursor);
  const tiles = grid.flatMap((row,i)=>row.map((num,j)=>{
    const [x,y]=point([i,j]);
    const border=shape && isBorder(shape,i,j);
    const cursor=d.cursor && d.cursor[0]===i && d.cursor[1]===j && d.event!=='save';
    const used=d.path.some(([r,c])=>r===i&&c===j);
    const style=cursor ? 'cursor' : used || (border&&v.final) ? 'used' : border ? 'edge' :
      shape && distance(shape,i,j)<shape.size ? 'inside' : d.singleRow===i ? 'singles' : '';
    return `<g transform="translate(${x} ${y})" class="rh-tile ${style}">
      <rect x="-22" y="-22" width="44" height="44" rx="9"/>
      <text style="font-size:${Math.min(20,64/String(num).length)}px" y="1">${num}</text>
      ${used?'<circle cx="15" cy="-15" r="2.8"/>':''}</g>`;
  }));
  const axes=[...grid.map((_,i)=>`<text x="9" y="${44+56*i}">${i}</text>`),
    ...grid[0].map((_,j)=>`<text x="${44+56*j}" y="8">${j}</text>`)];
  const gridPicture=`<svg role="img" aria-label="${t('Lưới','Grid')} ${m} × ${n}" class="rh-grid"
      viewBox="0 0 ${n*56+16} ${m*56+16}" style="max-width:${Math.min(n*74+16,470)}px">
      ${axes.join('')}
      ${corners.length?`<polygon class="${v.final?'complete':''}" points="${line(corners)}"/>`:''}
      ${path.length>1?`<polyline points="${line(path)}"/>`:''}
      ${tiles.join('')}</svg>`;
  const moves = ['↘','↙','↖','↗'];
  const currentMove = v.locals.moves?.findIndex(([dr,dc])=>dr===d.move?.[0] && dc===d.move?.[1]);
  const arrows = moves.map((arrow,i)=>`<span class="${currentMove===i?'current':''}">${arrow}</span>`).join('');
  const values = (v.final ? shape.path ?? [] : d.path).map(([r,c])=>grid[r][c]);
  const equation = values.length && (!v.final || shape.size) ? `<div class="rh-sum">${values.length===1?'0 + ':''}${values.map(value=>`<span>${value}</span>`).join(' + ')} = <b>${v.final ? shape.value : v.locals.total}</b>
    ${d.duplicate?`<small>× ${t('Đã có','Duplicate')}</small>`:''}</div>` : '';
  const cards = Array.from({length:3},(_,i)=>{
    const rank=d.ranks[i];
    if (!rank) return `<div class="rh-blank">#${i+1} · —</div>`;
    const mini=grid.flatMap((row,r)=>row.map((_,c)=>`<rect x="${c*9}" y="${r*9}" width="8" height="8" rx="1.5"
      class="${isBorder(rank,r,c)?'on':''}"/>`)).join('');
    return `<button type="button" data-rh-index="${rank.index}">
      <small>#${i+1}</small><svg aria-hidden="true" viewBox="0 0 ${n*9} ${m*9}">${mini}</svg><b>${rank.value}</b></button>`;
  });
  const stage=v.final ? '✓ '+t('Lớn nhất','Largest') :
    d.singleRow>=0 ? t('Mỗi ô là một hình','One cell per shape') :
    shape ? `size = ${shape.size} · ${values.length}/${4*shape.size}` : t('Chỉ cộng viền','Border only');
  return `<section class="rh-viz">
    <nav>${presets}<button type="button" data-rh-next="cell">${t('Cộng ô','Add cell')} →</button>
      <button type="button" data-rh-next="save">${t('Chốt tổng','Save sum')} →</button></nav>
    <div class="rh-paper">
      <header><b>${stage}</b><div class="rh-moves">${shape?.size && !v.final?arrows:''}</div></header>
      ${gridPicture}
      <div class="rh-legend"><span>■ ${t('Đang xét','Current')}</span><span>■ ${t('Đã cộng','Counted')}</span>
      <span>◇ ${t('Viền','Border')}</span></div>
    </div>
    ${equation}
    <div class="rh-ranks">${cards.join('')}</div>
  </section>`;
}

function renderRhombus1878(step) {
  const host=$('treeView');
  host.innerHTML=rhombusHTML(step,lang);
  host.querySelectorAll('button').forEach(button=>{
    button.onkeydown=e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation();};
    const {rhGrid,rhIndex,rhNext}=button.dataset;
    if (rhGrid) {
      button.onclick=()=>{stopPlay();$('arrInput').value=rhGrid;runViz();};
      return;
    }
    const target=rhIndex!==undefined?Number(rhIndex):steps.findIndex((s,i)=>i>stepIndex && s.rhombusView?.event===rhNext);
    button.disabled=target<0||target===stepIndex;
    button.onclick=()=>{if(target>=0){stopPlay();stepIndex=target;renderStep();}};
  });
}
