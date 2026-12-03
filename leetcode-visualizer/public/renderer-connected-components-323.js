'use strict';
const cc323State = {key: null, selected: null};
const cc323T = (vi, en) => lang === 'vi' ? vi : en;
const cc323E = value => escapeHtml(String(value ?? '·'));
const cc323Color = key => `var(--cc323-${key % 12})`;
const cc323Card = (title, body) => `<section class="dpx-card"><header>${title}</header>${body}</section>`;
const cc323Nodes = members => `<span class="cc323-members">${members.map(node => `<b>${node}</b>`).join('')}</span>`;
const CC323_PRESETS = [
  [5, [[0,1],[1,2],[3,4]], ['2 nhóm', '2 components']],
  [5, [[0,1],[1,2],[2,3],[3,4]], ['1 nhóm', '1 component']],
  [5, [[0,1],[1,2],[2,0],[3,4]], ['Chu trình', 'Cycle']],
  [6, [[0,1],[2,3]], ['Đỉnh đứng riêng', 'Isolated vertices']],
  [8, [[0,1],[2,3],[4,5],[6,7],[0,2],[4,6],[0,4],[7,1]], ['Nén đường đi', 'Path halving']],
  [1, [], ['1 đỉnh', '1 vertex']],
];
function cc323Graph(v) {
  const groupOf = node => v.groups.find(group => group.members.includes(node));
  const point = node => v.n === 1 ? [200,155] : [200 + 143 * Math.cos(-Math.PI / 2 + node * 2 * Math.PI / v.n), 157 + 122 * Math.sin(-Math.PI / 2 + node * 2 * Math.PI / v.n)];
  return `<div class="dpx-scroll"><svg role="img" aria-label="${cc323T('Đồ thị vô hướng và các nhóm đang hình thành', 'Undirected graph and current components')}" viewBox="0 0 400 330" style="width:400px;height:330px">${v.edges.map(([a,b],index) => {
    const [x,y] = point(a), [xx,yy] = point(b), group = groupOf(a), same = group && groupOf(b)?.key === group.key;
    const active = v.state.edge === index, faded = cc323State.selected !== null && group?.key !== cc323State.selected;
    return `<path data-edge-index="${index}" class="cc323-road ${active ? 'active' : ''} ${faded ? 'faded' : ''}" style="--cc:${same ? cc323Color(group.key) : 'var(--tp-border)'}" d="M${x} ${y} L${xx} ${yy}"/>`;
  }).join('')}${Array.from({length:v.n}, (_,node) => {
    const [x,y] = point(node), group = groupOf(node), current = v.scope === 'find' ? v.x.x === node : v.mode === 2 && v.x.node === node;
    const active = current || v.state.edge !== null && v.edges[v.state.edge]?.includes(node);
    const faded = cc323State.selected !== null && group?.key !== cc323State.selected;
    return `<g class="cc323-node ${active ? 'active' : ''} ${faded ? 'faded' : ''}" style="--cc:${group ? cc323Color(group.key) : 'var(--tp-border)'}" data-cc323-node="${node}" role="button" tabindex="0" aria-label="${cc323T('Chọn đỉnh', 'Select vertex')} ${node}"><circle cx="${x}" cy="${y}" r="21"/><text x="${x}" y="${y+6}">${node}</text>${v.mode === 2 && v.x.visited?.[node] ? `<text class="cc323-small" x="${x+20}" y="${y-22}">✓</text>` : ''}</g>`;
  }).join('')}</svg></div>`;
}
function cc323Forest(v) {
  if (!v.x.parent) return '';
  const parent = v.x.parent, points = new Map();
  let offset = 22, depthMax = 0;
  for (const group of v.groups) {
    const levels = new Map(), width = Math.max(76, group.members.length * 48);
    for (const node of group.members) {
      let depth = 0, root = node;
      while (parent[root] !== root) {root = parent[root]; depth++;}
      depthMax = Math.max(depthMax, depth);
      if (!levels.has(depth)) levels.set(depth, []);
      levels.get(depth).push(node);
    }
    for (const [depth, nodes] of levels) nodes.forEach((node,index) => points.set(node, [offset + (index+.5)*width/nodes.length, 38+depth*67]));
    offset += width + 12;
  }
  const width = Math.max(340,offset+10), height = 85+depthMax*67;
  return cc323Card(cc323T('Cây parent · mũi tên tới cha, ★ là gốc', 'Parent forest · arrows point to parents, ★ marks roots'), `<div class="dpx-scroll"><svg role="img" aria-label="${cc323T('Cây cha Union-Find', 'Union-Find parent forest')}" viewBox="0 0 ${width} ${height}" style="width:${width}px;height:${height}px"><defs><marker id="cc323-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z"/></marker></defs>${parent.map((p,node) => {
    if (p === node) return '';
    const [x,y] = points.get(node), [xx,yy] = points.get(p), d = Math.hypot(xx-x,yy-y), dx = (xx-x)/d, dy = (yy-y)/d;
    return `<path class="cc323-parent ${v.change?.node === node ? 'changed' : ''}" data-parent="${node},${p}" d="M${x+dx*18} ${y+dy*18} L${xx-dx*21} ${yy-dy*21}" marker-end="url(#cc323-arrow)"/>`;
  }).join('')}${v.groups.map(group => group.members.map(node => {
    const [x,y] = points.get(node), root = parent[node] === node;
    return `<g class="cc323-node ${v.change?.node === node || v.scope === 'find' && v.x.x === node ? 'active' : ''}" style="--cc:${cc323Color(group.key)}"><circle cx="${x}" cy="${y}" r="18"/><text x="${x}" y="${y+5}">${node}</text>${root ? `<text class="cc323-small" x="${x}" y="${y-24}">★</text><text class="cc323-small" x="${x}" y="${y+35}">size ${v.x.size?.[node] ?? '·'}</text>` : ''}</g>`;
  }).join('')).join('')}</svg></div>`);
}
function cc323Operation(v) {
  if (v.mode === 2) {
    if (!v.x.stack) return '';
    return cc323Card('stack · '+cc323T('lấy từ bên phải', 'pop from the right'), `<div class="cc323-stack">${v.x.stack.length ? v.x.stack.map((node,index) => `<span>${node}${index === v.x.stack.length-1 ? '<small>↑ pop</small>' : ''}</span>`).join('') : '<b>∅</b>'}</div>`);
  }
  const merge = v.state.merge, find = v.state.find;
  const change = v.change?.kind === 'compress' ? `<div class="dpx-equation"><span>parent[${v.change.node}]</span><span>${v.change.from} → ${v.change.to}</span></div>` : '';
  const finding = find ? `<div class="cc323-find"><small>find(${find.start})</small><strong>${find.walk.join(' → ')}${find.root === null ? '' : ` · root ${find.root}`}</strong></div>` : '';
  if (!merge) return finding + change;
  return `<div class="cc323-merge ${merge.same ? 'same' : ''}">${cc323Nodes(merge.left)}<strong>${merge.same ? '＝' : '＋'}</strong>${cc323Nodes(merge.right)}<span>${merge.same ? cc323T('cùng gốc · giữ nguyên', 'same root · unchanged') : '→ '+cc323T('1 nhóm', '1 group')}</span></div>`+finding+change;
}
function renderConnectedComponents323(step) {
  const v = step.components323View, host = $('treeView'), key = JSON.stringify([v.mode,v.n,v.edges]);
  if (cc323State.key !== key) Object.assign(cc323State, {key,selected:null});
  if (cc323State.selected !== null && !v.groups.some(group => group.key === cc323State.selected)) cc323State.selected = null;
  const count = v.x.components ?? '·';
  const groups = `<div class="cc323-groups">${v.groups.map(group => `<button type="button" data-cc323-group="${group.key}" aria-pressed="${cc323State.selected === group.key}" style="--cc:${cc323Color(group.key)}">${cc323Nodes(group.members)}<small>${group.members.length} ${cc323T('đỉnh', 'vertices')}</small></button>`).join('') || '<span>∅</span>'}</div>`;
  const history = v.state.history.map((record,index) => `<button type="button" data-cc323-go="${record.step}" class="${record.merged === false ? 'same' : ''}"><small>${v.mode === 1 ? `${record.a} ↔ ${record.b}` : 'DFS '+record.start}</small><b>${record.count}</b><span>${v.mode === 1 ? record.merged ? '−1' : '＝' : '＋1'}</span></button>`).join('');
  host.innerHTML = `<section class="tp-viz lp-viz dpx-viz cc323-viz" data-source-line="${v.line}" data-code-block="${v.mode}"><header class="tp-head"><div><small>LEETCODE 323 · ${v.mode === 1 ? 'UNION-FIND' : 'DFS'}</small><h2>${cc323T('Có bao nhiêu nhóm kết nối?', 'How many connected components?')}</h2></div><div class="tp-total"><strong>${cc323E(count)}</strong><span>components</span></div></header>${cc323Graph(v)}${cc323Operation(v)}${cc323Card(cc323T('Các nhóm hiện tại · chạm để tô riêng', 'Current groups · select to focus'),groups)}${v.mode === 1 ? cc323Forest(v) : ''}${history ? `<div class="cc323-history">${history}</div>` : ''}<div class="tp-debug"><header><b>${cc323T('Dòng', 'Line')} ${v.line}</b><small>${cc323E(v.scope)}</small></header><div><code>${cc323E(v.source)}</code>${v.condition === null ? '' : `<b class="${v.condition ? 'tp-good' : 'tp-bad'}">${v.condition ? 'True' : 'False'}</b>`}</div></div><nav class="tp-actions">${[['reset',cc323T('Làm lại','Restart')],['line',cc323T('Dòng tiếp','Next line')+' <kbd>F10</kbd>'],['update',cc323T('Cập nhật tiếp','Next update')],['last',cc323T('Kết quả','Result')]].map(([action,label]) => `<button type="button" data-cc323-nav="${action}">${label}</button>`).join('')}</nav><nav class="tp-presets">${[1,2].map(mode => `<button type="button" data-cc323-mode="${mode}" aria-pressed="${mode === v.mode}">${mode === 1 ? 'Union-Find' : 'DFS + stack'}</button>`).join('')}${CC323_PRESETS.map((p,index) => `<button type="button" data-cc323-preset="${index}">${cc323T(...p[2])}</button>`).join('')}</nav></section>`;
  const go = index => {stopPlay();stepIndex=Math.min(index,steps.length-1);renderStep();};
  host.querySelectorAll('[data-cc323-nav]').forEach(button => button.addEventListener('click', () => {
    const action=button.dataset.cc323Nav, next=steps.findIndex((step,index) => index>stepIndex && step.components323View?.state.update);
    go(action==='reset'?0:action==='line'?stepIndex+1:action==='last'||next<0?steps.length-1:next);
  }));
  host.querySelectorAll('[data-cc323-go]').forEach(button => button.addEventListener('click', () => go(Number(button.dataset.cc323Go))));
  host.querySelectorAll('[data-cc323-mode]').forEach(button => button.addEventListener('click', () => {stopPlay();$('param-approach').value=button.dataset.cc323Mode;runViz();}));
  host.querySelectorAll('[data-cc323-preset]').forEach(button => button.addEventListener('click', () => {const[n,edges]=CC323_PRESETS[Number(button.dataset.cc323Preset)];stopPlay();$('param-n').value=n;$('arrInput').value=JSON.stringify([n,edges]);runViz();}));
  host.querySelectorAll('[data-cc323-group],[data-cc323-node]').forEach(button => {
    const select = () => {const key=button.hasAttribute('data-cc323-node')?v.groups.find(g=>g.members.includes(Number(button.dataset.cc323Node)))?.key:Number(button.dataset.cc323Group);if(key===undefined)return;cc323State.selected=cc323State.selected===key?null:key;stopPlay();renderStep();};
    button.addEventListener('click',select);
    if(button.hasAttribute('data-cc323-node'))button.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select();}});
  });
}
