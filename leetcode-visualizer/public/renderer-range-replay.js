function rangeReplayHTML(v, language) {
  const t=(vi,en)=>language==='vi'?vi:en, e=value=>String(value??'—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const x=v.state,o=v.original,id=v.id;
  const py=value=>value===true?'True':value===false?'False':value===null?'None':Array.isArray(value)?`[${value.map(py).join(', ')}]`:String(value??'—');
  const cells=(values,{active=[],good=[],bad=[],muted=[],labels=[],offset=0}={})=>`<div class="rr-cells">${values.map((value,i)=>`<span class="rr-cell ${active.includes(i)?'current':''} ${good.includes(i)?'good':''} ${bad.includes(i)?'bad':''} ${muted.includes(i)?'muted':''}"><small>[${i+offset}]</small><b>${e(value)}</b>${labels[i]!==undefined?`<small>${e(labels[i])}</small>`:''}</span>`).join('')||'∅'}</div>`;
  const panel=(title,body,side='')=>`<section class="rr-panel"><header><b>${title}</b><small>${side}</small></header>${body}</section>`;
  const stat=(name,value,kind='')=>`<article class="${kind}"><small>${e(name)}</small><b>${e(py(value))}</b></article>`;
  const metrics=items=>`<div class="rr-metrics">${items.map(row=>stat(...row)).join('')}</div>`;
  const pairs=value=>value?.__pairs__??[];
  const array=Array.isArray(x.nums)?x.nums:o.nums;
  const indices=n=>Array.from({length:n},(_,i)=>i);
  const gcd=(a,b)=>{while(b)[a,b]=[b,a%b];return a;};
  const prime=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true;};
  const activeRange=(left,right,n)=>indices(n).filter(i=>i>=left&&i<=right);
  const query=o.queries?.[v.opIndex]??x.query??null;
  let diagram='',detail='';
  function segmentTree(tree,size,format=value=>py(value),current=null){
    if(!Array.isArray(tree)||!size)return'<div class="rr-empty">…</div>';
    const width=Math.max(320,size*60),height=(Math.log2(size)+1)*65+25;
    const pos=p=>{const d=Math.floor(Math.log2(p)),a=2**d;return{x:(p-a+.5)*width/a,y:25+d*65};};
    const edges=tree.slice(2,2*size).map((_,i)=>{const p=i+2,a=pos(p),b=pos(Math.floor(p/2));return`<path d="M${b.x} ${b.y}L${a.x} ${a.y}"/>`;}).join('');
    return `<div class="rr-scroll" tabindex="0"><svg viewBox="0 0 ${width} ${height}" style="min-width:${width}px;height:${Math.min(380,height)}px" role="img" aria-label="Segment tree">${edges}${tree.slice(1).map((value,i)=>{
      const p=i+1;if(p>=2*size)return'';const a=pos(p);
      return`<g class="${p===current?'current':''}"><rect x="${a.x-25}" y="${a.y-16}" width="50" height="32" rx="9"/><text x="${a.x}" y="${a.y+4}" text-anchor="middle">${e(format(value))}</text><text class="rr-node-index" x="${a.x}" y="${a.y+29}" text-anchor="middle">${p>=size?'['+(p-size)+']':'p='+p}</text></g>`;
    }).join('')}</svg></div>`;
  }
  function rootedTree(n,edges,labels,oneBased,focus=[],affected=[],weights=null){
    const start=oneBased?1:0,graph=Array.from({length:n+start},()=>[]),parent=[],depth=[],order=[start];parent[start]=-1;depth[start]=0;
    for(const [a,b,w]of edges){graph[a].push([b,w]);graph[b].push([a,w]);}
    for(let h=0;h<order.length;h++)for(const[b]of graph[order[h]])if(b!==parent[order[h]]){parent[b]=order[h];depth[b]=depth[order[h]]+1;order.push(b);}
    const levels=[];order.forEach(u=>(levels[depth[u]]??=[]).push(u));const width=Math.max(320,...levels.map(l=>l.length*70)),height=levels.length*85+15,positions={};
    levels.forEach((level,d)=>level.forEach((u,i)=>positions[u]={x:(i+.5)*width/level.length,y:30+d*85}));
    return `<div class="rr-scroll"><svg viewBox="0 0 ${width} ${height}" style="min-width:${width}px;height:${Math.min(380,height)}px" role="img" aria-label="${t('Cây có đường đi và cây con được tô','Tree with highlighted path and subtree')}">${edges.map(([u,w,weight])=>{const a=positions[u],b=positions[w],child=parent[u]===w?u:w;return`<path class="${focus.includes(u)&&focus.includes(w)?'good':''}" d="M${a.x} ${a.y}L${b.x} ${b.y}"/>${weight!==undefined?`<text class="rr-edge-label" x="${(a.x+b.x)/2+10}" y="${(a.y+b.y)/2}">${weights?.[child]??weight}</text>`:''}`;}).join('')}${order.map(u=>{const p=positions[u];return`<g class="${focus.includes(u)?'good':affected.includes(u)?'current':''}"><circle cx="${p.x}" cy="${p.y}" r="22"/><text x="${p.x}" y="${p.y+4}" text-anchor="middle">${e(labels?.[u]??u)}</text><text class="rr-node-index" x="${p.x}" y="${p.y+37}" text-anchor="middle">#${u}</text></g>`;}).join('')}</svg></div>`;
  }
  if(id===2424){
    const state=v.uploadedState,prefix=state.prefix??0,uploaded=state.uploaded??[];
    diagram=panel(t('Video đã tải','Uploaded videos'),cells(indices(o.n).map(i=>i+1),{offset:1,good:indices(prefix),active:[prefix],muted:indices(o.n).filter(i=>!uploaded.includes(i+1)),labels:indices(o.n).map(i=>uploaded.includes(i+1)?'✓':'○')}));
    detail=metrics([['prefix',prefix,'good'],[t('Chờ video','Waiting for video'),prefix<o.n?prefix+1:'✓']])+panel(t('Các lần gọi','Calls'),`<div class="rr-tags">${o.operations.map((op,i)=>`<span class="${i===v.opIndex?'current':''}">${e(op[0])}(${op.slice(1).join(',')})</span>`).join('')}</div>`);
  }else if(id===3477||id===3479){
    const placed=new Map(v.placements.map(p=>[p.basket,p.fruit])),fruit=x.fruit;
    diagram=panel('🍎 fruits',cells(o.fruits,{active:[x.i],good:v.placements.map(p=>p.fruit),labels:o.fruits.map((_,i)=>v.placements.some(p=>p.fruit===i)?'✓':'')}));
    detail=panel('🧺 baskets · '+t('chọn trái nhất','choose leftmost'),cells(o.baskets,{active:[x.j],good:[...placed.keys()],muted:[...placed.keys()],labels:o.baskets.map((_,i)=>placed.has(i)?`🍎 ${o.fruits[placed.get(i)]}`:'○')}))+metrics([['fruit',fruit],['basket index',x.j],['unplaced',x.unplaced??0]]);
    if(id===3477&&x.j!==undefined)detail+=`<div class="rr-equation">${x.used?.[x.j]?'🧺 ✓':`🧺 ${o.baskets[x.j]} ${o.baskets[x.j]>=fruit?'≥':'<'} 🍎 ${fruit}`}</div>`;
    if(id===3479&&x.tree)detail+=panel('max(left) ≥ fruit → ←',segmentTree(x.tree,x.size,value=>value,x.p),t('0 = đã dùng / ô đệm','0 = used / padding'));
  }else if(id===3410){
    const removed=new Set(v.removed),filtered=o.nums.filter((_,i)=>!removed.has(i));
    diagram=panel('nums',cells(o.nums,{bad:[...removed],active:[x.i],labels:o.nums.map((_,i)=>removed.has(i)?'✕':'')}));
    detail=panel(t('Sau khi bỏ mọi x','After removing every x'),cells(filtered))+metrics([['x',x.removed],['answer',x.answer],['tree.best',x.tree?.[1]?.[3]]]);
    if(x.tree)detail+=panel('(sum, prefix, suffix, best)',segmentTree(x.tree,x.size,value=>value?.[3]??'—',x.p),t('Mỗi ô hiện best của đoạn','Each node shows its range best'));
  }else if(id===3480){
    const right=x.right??0,first=x.first??0,second=x.second??0;
    diagram=panel('nums = 1…n',cells(indices(o.n).map(i=>i+1),{good:indices(o.n).filter(i=>i+1>first&&i+1<=right),bad:indices(o.n).filter(i=>i+1<=first),active:[right-1],labels:indices(o.n).map(i=>i+1===first?'first':i+1===second?'second':'')}));
    detail=metrics([['right',right],['first',first],['second',second],['base',x.base],['+ gain',Math.max(0,...(x.gain??[]))]])+panel(t('Xóa đúng một cặp','Remove exactly one pair'),`<div class="rr-tags">${o.conflictingPairs.map((p,i)=>`<span class="${i===x.owner?'current':''}">#${i} (${p})<b>+${x.gain?.[i]??0}</b></span>`).join('')}</div>`)+`<div class="rr-equation">${right} − ${first} = ${right-first} · Δ = ${first-second}</div>`;
  }else if(id===3719||id===3721){
    const right=x.right??-1,left=id===3721&&v.event==='record'?x.start??0:x.left??x.start??0;
    diagram=panel('nums',cells(array,{active:activeRange(left,right,array.length),labels:array.map(value=>value%2===0?t('chẵn','even'):t('lẻ','odd'))}));
    if(id===3719)detail=panel(t('Giá trị khác nhau','Distinct values'),`<div class="rr-two"><div class="good">even${cells(x.even??[])}</div><div class="current">odd${cells(x.odd??[])}</div></div>`)+metrics([['even.size',x.even?.length],['odd.size',x.odd?.length],['answer',x.answer??0]]);
    else{
      const tree=x.tree?.low&&x.tree?.lazy?x.tree:x.self?.low&&x.self?.lazy?x.self:null;
      if(tree){const balances=[],walk=(p,l,r,carry)=>{if(l===r){balances[l]=tree.low[p]+carry;return;}const m=(l+r)>>1;walk(p*2,l,m,carry+tree.lazy[p]);walk(p*2+1,m+1,r,carry+tree.lazy[p]);};walk(1,0,array.length-1,0);detail=panel('balance(start) = distinct even − distinct odd',cells(balances,{good:balances.map((value,i)=>value===0&&i<=right?i:-1),muted:indices(array.length).filter(i=>i>right)}));}
      detail+=metrics([['right',right],['last[x] + 1',x.left],['delta',x.delta],['start',x.start],['answer',x.answer??0]]);
    }
  }else if(id===3737||id===3739){
    const right=x.right??-1,left=id===3737?(x.left??0):0,transformed=array.map(value=>value===o.target?1:-1);
    diagram=panel(`target = ${o.target}`,cells(array,{active:activeRange(left,right,array.length),good:array.map((value,i)=>value===o.target?i:-1),labels:transformed.map(value=>value>0?'+1':'−1')}));
    detail=metrics(id===3737?[['target count',x.count],['length',right-left+1],['answer',x.answer??0]]:[['balance',x.balance],['answer',x.answer??0]])+`<div class="rr-equation">${id===3737?t('count × 2 > length','count × 2 > length'):t('prefix trước < prefix hiện tại','earlier prefix < current prefix')}</div>`;
    if(id===3739){const prefix=[0];transformed.forEach(value=>prefix.push(prefix.at(-1)+value));detail+=panel('prefix sum',cells(prefix.slice(0,Math.max(1,right+2))));}
  }else if(id===3520){
    const i=x.i??-1,value=array[i],threshold=x.threshold??x.mid??x.high,eligible=[];
    for(let j=0;j<i;j++)if(array[j]>value&&array[j]-value<=threshold)eligible.push(j);
    diagram=panel('nums',cells(array,{active:[i],good:eligible,muted:indices(array.length).filter(j=>j>i)}));
    detail=metrics([['low',x.low],['mid / threshold',threshold],['high',x.high],['count',x.total],['k',o.k]])+panel(t('Cặp hợp lệ đang thêm','Eligible pairs being counted'),`<div class="rr-tags">${eligible.map(j=>`<span>(${j},${i}) · ${array[j]} − ${value} = ${array[j]-value} ≤ ${threshold}</span>`).join('')||'∅'}</div>`);
  }else if(id===3768){
    const right=x.right??-1,left=Math.max(0,right-o.k+1),window=activeRange(left,right,array.length),pairsIn=[];
    window.forEach(a=>window.forEach(b=>{if(a<b&&array[a]>array[b])pairsIn.push([a,b]);}));
    diagram=panel(`window · k=${o.k}`,cells(array,{active:window,labels:array.map((_,i)=>i===left?'L':i===right?'R':'')}));
    detail=panel(t('Các cặp trong cửa sổ','Pairs in the window'),`<div class="rr-tags">${pairsIn.map(([a,b])=>`<span>[${a}] ${array[a]} > [${b}] ${array[b]}</span>`).join('')||'∅'}</div>`)+metrics([['inversions (code)',x.inversions],['answer',x.answer]]);
  }else if(id===3605){
    const length=x.length??x.mid,right=x.right,left=x.left,covered=x.covered??-1;
    diagram=panel('nums',cells(array,{active:activeRange(left,right,array.length),bad:covered>=0?[covered]:[],labels:array.map((_,i)=>i===covered?'→ 1':'')}));
    const g=left===undefined||right===undefined?null:array.slice(left,right+1).reduce(gcd,0);
    detail=metrics([['low',x.low],['length',length],['high',x.high],['GCD',g],['changes',x.changes],['maxC',o.maxC]])+`<div class="rr-equation">${t('Kiểm tra cửa sổ dài','Check windows of length')} ${length===undefined?'…':length+1} · GCD ≥ 2 → ✕</div>`;
  }else if(id===3624){
    const depths=x.depths??[];diagram=panel('nums → depth',cells(array,{active:[x.i],labels:depths}));
    if(x.chain)detail+=panel('popcount → 1',`<div class="rr-equation">${x.chain.map(value=>`<b>${value}</b>`).join('<span>→</span>')}</div>`,t('Mỗi mũi tên = một bước','Each arrow = one step'));
    detail+=metrics([['left',x.left],['right',x.right],['depth k',x.k],['query',query?py(query):'—']]);
    if(x.trees)detail+=panel(t('6 nhóm độ sâu','6 depth groups'),`<div class="rr-tags">${x.trees.map((_,d)=>`<span class="${d===x.k?'current':''}">depth ${d}<b>${depths.filter(value=>value===d).length}</b></span>`).join('')}</div>`);
  }else if(id===3569){
    diagram=panel('nums · '+t('chỉ đếm số nguyên tố','count only primes'),cells(array,{active:[x.index],good:array.map((value,i)=>prime(value)?i:-1)}));
    const scores=indices(array.length-1).map(i=>{const a=new Set(array.slice(0,i+1).filter(prime)),b=new Set(array.slice(i+1).filter(prime));return a.size+b.size;});
    detail=panel(t('Điểm cho mỗi vị trí chia','Score at each split'),cells(scores,{labels:scores.map((_,i)=>`[0…${i}] | [${i+1}…]`)}))+metrics([['distinct',x.distinct],['overlap max',x.tree?.high?.[1]??x.self?.high?.[1]]]);
    detail+=panel(t('Vị trí xuất hiện của từng prime','Occurrences of each prime'),`<div class="rr-tags">${pairs(x.positions).map(([p,positions])=>`<span>${p}<b>${py(positions)}</b></span>`).join('')||'∅'}</div>`);
  }else if(id===3691){
    diagram=panel('nums',cells(array,{active:activeRange(x.left,x.right,array.length)}));
    detail=panel(t('Các đoạn đã chọn · không trùng l,r','Chosen ranges · unique l,r'),`<div class="rr-tags">${v.chosen.map(p=>`<span>[${p.left},${p.right}]<b>+${p.value}</b></span>`).join('')||'∅'}</div>`)+metrics([['selected',v.chosen.length],['k',o.k],['total',x.answer??0]]);
    if(x.heap)detail+=panel('heap · (−value, left, right)',cells(x.heap.slice(0,12).map(row=>py(row))));
  }else if(id===3762){
    const left=x.left??query?.[0],right=x.right??query?.[1],range=left===undefined?[]:array.slice(left,right+1),median=x.median;
    diagram=panel('nums',cells(array,{active:activeRange(left,right,array.length),labels:array.map(value=>`% ${o.k} = ${value%o.k}`)}));
    detail=panel(t('Đoạn đang xét · sắp tăng','Current range · ascending'),cells([...range].sort((a,b)=>a-b),{labels:[...range].sort((a,b)=>a-b).map(value=>median===undefined?'':`${Math.abs(value-median)}/${o.k}`)}))+metrics([['median',median],['cost / k',x.cost===undefined?null:x.cost/o.k]]);
    if(x.roots)detail+=panel(t('Phiên bản prefix bất biến','Immutable prefix versions'),`<div class="rr-tags">${x.roots.map((root,i)=>`<span>v${i}<small>root #${root}</small><b>count ${x.nodes?.[root]?.[2]??0}</b></span>`).join('')}</div>`);
  }else if(id===3525){
    const start=x.start??0,mod=o.k,target=x.x,results=[];let remainder=1%mod;
    if(x.start!==undefined)for(let end=start;end<array.length;end++){remainder=remainder*(array[end]%mod)%mod;results.push({end,remainder});}
    diagram=panel('nums',cells(array,{active:[x.index],muted:indices(array.length).filter(i=>i<start),labels:array.map(value=>`%${mod} = ${value%mod}`)}));
    detail=panel(`start=${start} · product % ${mod} = ${e(target)}`,`<div class="rr-tags">${results.map(row=>`<span class="${row.remainder===target?'good':''}">[${start}…${row.end}]<b>r=${row.remainder} ${row.remainder===target?'✓':''}</b></span>`).join('')||'…'}</div>`);
    if(x.prod)detail+=panel('prod · cnt[r]',cells(x.prod.slice(1,Math.min(16,x.prod.length)),{offset:1,labels:(x.cnt??[]).slice(1,16).map(py)}));
  }else if(id===3777){
    const chars=x.chars??[...o.s],left=x.left??0,right=x.right??chars.length-1,bad=[];
    for(let i=left+1;i<=right;i++)if(chars[i]===chars[i-1])bad.push(i);
    diagram=panel('s',cells(chars,{active:activeRange(left,right,chars.length),bad,labels:chars.map((_,i)=>bad.includes(i)?'= ←':'' )}));
    detail=metrics([[t('Cặp bằng nhau trong đoạn','Equal neighbors in range'),bad.length],['query',py(query)],['flip index',x.j]]);
  }else if(id===3501){
    const s=o.s,left=x.l??0,right=x.r??s.length-1,runs=[];
    for(let i=left;i<=right;){const start=i,ch=s[i];while(i<=right&&s[i]===ch)i++;runs.push({start,end:i-1,ch,length:i-start});}
    diagram=panel('s',cells([...s],{active:activeRange(left,right,s.length),good:indices(s.length).filter(i=>s[i]==='1')}));
    detail=panel(t('Các khối trong query','Runs within query'),`<div class="rr-tags"><span>1<small>${t('ảo','virtual')}</small></span>${runs.map(run=>`<span class="${run.ch==='1'?'good':''}">${run.ch} × ${run.length}<small>[${run.start},${run.end}]</small></span>`).join('')}<span>1<small>${t('ảo','virtual')}</small></span></div>`)+metrics([['ones',x.ones??x.cnt1],['gain',x.gain??x.bestGain],['query',`[${left},${right}]`]]);
    if(v.event==='record'){
      const candidates=runs.map((run,i)=>run.ch==='1'&&runs[i-1]?.ch==='0'&&runs[i+1]?.ch==='0'?{run,left:runs[i-1],right:runs[i+1],gain:runs[i-1].length+runs[i+1].length}:null).filter(Boolean).sort((a,b)=>b.gain-a.gain);
      if(candidates.length){const best=candidates[0],off=[...s],on=[...s];for(let i=best.run.start;i<=best.run.end;i++)off[i]='0';for(let i=best.left.start;i<=best.right.end;i++)on[i]='1';detail+=panel('1 → 0',cells(off,{bad:activeRange(best.run.start,best.run.end,s.length)}))+panel('0 → 1',cells(on,{good:activeRange(best.left.start,best.right.end,s.length)}));}
    }
    if(x.tree)detail+=panel('max gain',segmentTree(x.tree,x.size));
  }else if(id===3515||id===3841){
    const one=id===3515,start=one?1:0,n=o.n,parent=Array(n+start),graph=Array.from({length:n+start},()=>[]),order=[start];parent[start]=-1;
    for(const[a,b]of o.edges){graph[a].push(b);graph[b].push(a);}for(let i=0;i<order.length;i++)for(const b of graph[order[i]])if(b!==parent[order[i]]){parent[b]=order[i];order.push(b);}
    let focus=[],affected=[];
    if(one){const node=x.node;if(node!==undefined){for(let u=node;u!==-1;u=parent[u])focus.push(u);}if(x.child!==undefined)affected=order.filter(u=>x.tin?.[u]>=x.tin?.[x.child]&&x.tin?.[u]<=x.tout?.[x.child]);}
    else if(typeof query==='string'&&query.startsWith('query')){const[,a,b]=query.split(' '),ancestors=[];for(let u=Number(a);u!==-1;u=parent[u])ancestors.push(u);const tail=[];let u=Number(b);while(!ancestors.includes(u)){tail.push(u);u=parent[u];}focus=ancestors.slice(0,ancestors.indexOf(u)+1).concat(tail.reverse());}
    diagram=panel(t('Cây · đường đang hỏi','Tree · queried path'),rootedTree(n,o.edges,one?null:x.chars??[...o.s],one,focus,affected,x.weight_to_parent));
    if(x.tin&&x.timer===n){const euler=indices(n).map(()=>null);order.forEach(u=>euler[x.tin[u]]=u);detail+=panel('Euler order',cells(euler,{good:euler.map((u,i)=>focus.includes(u)?i:-1),active:euler.map((u,i)=>affected.includes(u)?i:-1)}));}
    if(one)detail+=metrics([['child',x.child],['delta',x.delta],['base distance',x.distance?.[x.node]],['query',py(query)]]);
    else {const chars=x.chars??[...o.s],counts={};focus.forEach(u=>counts[chars[u]]=(counts[chars[u]]??0)+1);detail+=panel(t('Ký tự trên đường đi','Path characters'),cells(focus.map(u=>chars[u])))+panel(t('Số lần lẻ','Odd counts'),`<div class="rr-tags">${Object.entries(counts).map(([ch,count])=>`<span class="${count%2?'current':'good'}">${ch}<b>${count}</b></span>`).join('')}</div>`)+metrics([['odd',Object.values(counts).filter(value=>value%2).length],['mask',x.mask],['LCA',x.ancestor]]);}
  }
  const rawBit=x.bit?.bit??x.self?.bit;
  if(Array.isArray(rawBit))detail+=panel('Fenwick · '+t('khối tổng','block sums'),cells(rawBit.slice(1),{offset:1,active:[(x.i??0)-1],labels:rawBit.slice(1).map((_,i)=>`[${i+2-((i+1)&-(i+1))}…${i+1}]`)}));
  const answers=x.answer??x.ans;
  const answer= v.final?panel('✓ answer',`<div class="rr-answer">${e(py(v.answer))}</div>`):Array.isArray(answers)?panel('answer',cells(answers.map(py))):'';
  const buttons=['record','update'].map(event=>`<button type="button" data-rr-event="${event}">${event==='record'?t('Kết quả tiếp','Next result'):t('Cập nhật tiếp','Next update')} →</button>`).join('');
  return `<section class="rr-viz" data-rr-id="${id}"><header><b>#${id}</b><small>${t('Dòng','Line')} ${v.line} · ${e(v.scope)}</small></header><div class="rr-buttons">${buttons}<button type="button" data-rr-example>${t('Ví dụ mặc định','Default example')}</button><button type="button" data-rr-edge>${t('Case đặc biệt','Edge case')}</button></div><small>${e(v.hint?.[language]??v.hint?.en)}</small>${query!==null?`<div class="rr-query">${t('Query','Query')} #${v.opIndex}: ${e(py(query))}</div>`:''}${diagram}${detail}${answer}<div class="rr-stack">${v.frames.map(frame=>`<span>${e(frame.name)}</span>`).join('→')}</div><code class="rr-source">${e(v.source)}</code></section>`;
}
function renderRangeReplay(step){
  const host=$('treeView');host.innerHTML=rangeReplayHTML(step.rangeReplay,lang);
  const later=event=>steps.findIndex((s,i)=>i>stepIndex&&s.rangeReplay?.event===event);
  host.querySelectorAll?.('button').forEach(button=>button.addEventListener('keydown',event=>{if(event.key===' '||event.key==='Enter')event.stopPropagation();}));
  host.querySelectorAll?.('[data-rr-event]').forEach(button=>{const index=later(button.dataset.rrEvent);button.disabled=index<0;button.addEventListener('click',()=>{if(index>=0){stepIndex=index;renderStep();}});});
  host.querySelector?.('[data-rr-example]')?.addEventListener('click',()=>{$('arrInput').value=problemData.defaultInput;runViz();});
  host.querySelector?.('[data-rr-edge]')?.addEventListener('click',()=>{
    const examples={2424:{n:3,operations:[['upload',3],['upload',2],['longest'],['upload',1],['longest']]},3410:{nums:[-4,-2,-7]},3477:{fruits:[3,6,1],baskets:[6,4,7]},3479:{fruits:[3,6,1],baskets:[6,4,7]},3480:{n:3,conflictingPairs:[[1,2],[1,2]]},3501:{s:'10001',queries:[[0,4]]},3515:{n:1,edges:[],queries:[[2,1]]},3520:{nums:[1,2,3],k:1},3525:{nums:[2,3],k:1,queries:[[0,4,0,0]]},3569:{nums:[1,4,6],queries:[[0,9]]},3605:{nums:[1,1,1],maxC:0},3624:{nums:[1],queries:[[1,0,0,0],[2,0,7],[1,0,0,3]]},3691:{nums:[4,4,4],k:3},3719:{nums:[2,2,3,3]},3721:{nums:[2,2,3,3]},3737:{nums:[1,1],target:2},3739:{nums:[1,1],target:2},3762:{nums:[1,2],k:2,queries:[[0,1]]},3768:{nums:[5,3,1],k:1},3777:{s:'A',queries:[[2,0,0],[1,0],[2,0,0]]},3841:{n:1,edges:[],s:'a',queries:['query 0 0','update 0 z','query 0 0']}};
    $('arrInput').value=JSON.stringify(examples[step.rangeReplay.id]);runViz();
  });
}
