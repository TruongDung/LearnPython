'use strict';

function greedyStepsPicture({ id, step, args, v, line, result, oldValues, end, t,
  chip, tile, row, card, board, active, inLoop, next }) {
  const history = l => steps.slice(0, stepIndex+1).filter(f => f.catalogLessonView.line === l)
    .map(f => f.catalogLessonView.locals);
  const groupColors = ['blue','purple','good'];
  const strip = (values, focus = [], color = () => '') => board([], values.length,
    i => tile(values[i], color(i)), focus);
  const math = (...terms) => `<div class="gs-math">${terms.join(' ')}</div>`;
  const bar = (base, extra, peak, tone) => `<div class="gs-bar ${tone}">
    <strong>${base+extra}</strong>
    ${extra ? `<i style="height:${100*extra/peak}px"></i>` : ''}
    <b style="height:${100*base/peak}px"></b></div>`;
  const examplesForArray = items => items.map(([name,a,customers]) => [name, () => {
    $('arrInput').value = a.join(',');
    if (customers != null) $('param-customers').value = customers;
  }]);

  function segments() {
    const [a,b] = args;
    const bitRun = (bit, count) => !count ? '' : `<b class="gs-bits b${bit}">${count <= 8 ? String(bit).repeat(count) : bit + '×' + count}</b>`;
    const i = active(5,13);
    const sorted = line >= 7;
    const order = sorted ? v.order.map(p => p[3]) : a.map((_,j) => j);
    const completed = history(13).length;
    const block = (j, cut = false) => `<span class="gs-block ${i === j ? 'current' : ''}">
      <small>#${j}</small><span>${bitRun(1,a[j])}${cut ? '' : bitRun(0,b[j])}</span></span>`;
    const built = order.slice(0,completed).map(j => block(j));
    if (line === 11 || line === 12) built.push(block(i,true));
    const live = line === 10 || line === 12 ? math('2<sup>' + (line === 10 ? a[i] : b[i]) + '</sup> =', line === 10 ? v.ones : v.zeros, '(mod)') :
      line === 11 ? math(oldValues.ans ?? v.ans, '×',v.ones,'+',v.ones-1,'≡',v.ans) :
      line === 13 ? math(oldValues.ans ?? v.ans,'×',v.zeros,'≡',v.ans) : '';
    return {
      ...next(t('Ghép tiếp','Next block'), 7, 13),
      view: card(t('Ban đầu','Input'),row(...a.map((_,j) => block(j)))) +
        (sorted ? card(t('Sau khi xếp','Sorted'),row(...order.map(j => block(j)))) : '') +
        (line >= 8 ? card('ans = ' + v.ans,row(...built) + live) :
          row(chip(t('Toàn 1','All ones'),'good'), '→',chip('1 ↓','blue'), '→',chip('0 ↑','purple'))),
      examples: [[t('Đảo hai đoạn','Reverse blocks'), [[1,2],[1,0]]],
        [t('Toàn 1 trước','Ones first'), [[1,0,3,2],[2,2,1,0]]],
        [t('Cùng số bit 1','Tied ones'), [[2,2,2],[3,1,2]]],
        [t('Lấy dư','Modulo'), [[40,1],[0,3]]]],
    };
  }

  function drops() {
    const [a] = args;
    const i = active(4,7);
    const raises = history(7);
    let sum = 0;
    const lifted = a.map((x,j) => {
      if (raises.some(r => r.i === j)) sum += a[j-1] - x;
      return sum;
    });
    const peak = Math.max(...a.map((x,j) => x + lifted[j]));
    const graph = board(['↑','nums'], a.length, j =>
      bar(a[j],lifted[j],peak,line === 7 && j >= i ? 'gold' : 'blue') +
      tile(a[j], j === i && a[j-1] > a[j] ? 'bad' : ''), [i-1,i]);
    return {
      ...next(t('Nâng tiếp','Next raise'),7),
      view: card(t('Độ cao sau khi nâng','Heights after raises'),graph) +
        (inLoop(5,7) ? math(a[i-1], '−', a[i], '=', v.drop, '→', chip(v.drop > 0 ? '+'+v.drop+' ['+i+'…'+(a.length-1)+']' : '+0','gold')) : '') +
        row(...raises.map(r => chip('+'+r.drop,'good')), chip('Σ '+v.cost,'blue')),
      examples: [[t('Hai bậc','Two drops'), [[3,3,2,1]]], [t('Nâng cả đoạn','Raise suffix'), [[5,1,2,3]]],
        [t('Không giảm','Sorted'), [[1,2,2,5]]], [t('Nhiều bậc','Multiple drops'), [[8,3,6,2,1]]]],
    };
  }

  function routes() {
    const [a,q] = args;
    const i = active(6,13);
    const query = line >= 15 && v.l != null;
    const forward = v.l <= v.r;
    const lo = Math.min(v.l,v.r), hi = Math.max(v.l,v.r);
    const route = a.map((x,j) => {
      const here = query ? j >= lo && j <= hi : i === j || i-1 === j;
      const stop = `<div class="gs-stop ${here ? 'current' : ''}">
        <small>[${j}]</small>${tile(x,here ? 'gold' : '')}
        ${tile(v.right?.[j] ?? '·','blue')}${tile(v.left?.[j] ?? '·','purple')}</div>`;
      if (j === a.length-1) return stop;
      const j2 = j+1;
      const edge = query ? j >= lo && j < hi : i === j2;
      const price = (prefix,cost,ready) => prefix?.[j2] != null ? prefix[j2]-prefix[j] :
        i === j2 && line >= ready ? cost : '·';
      return stop + `<div class="gs-edge">
        <small>Δ ${a[j2]-x}</small>
        <b class="blue ${edge && (!query || forward) ? 'lit' : ''}">${price(v.right,v.go,10)} →</b>
        <b class="purple ${edge && (!query || !forward) ? 'lit' : ''}">← ${price(v.left,v.back,11)}</b>
      </div>`;
    }).join('');
    const prefix = forward ? v.right : v.left;
    const detail = query ? math('['+v.l+'] → ['+v.r+']', chip(prefix[hi] + ' − ' + prefix[lo] +
      ([17,19,20].includes(line) || end ? ' = ' + (prefix[hi]-prefix[lo]) : ''),forward ? 'blue':'purple')) :
      inLoop(7,13) ? row(chip('Δ '+v.gap),line >= 8 ? chip('← '+v.prev,'purple') : '',line >= 9 ? chip(v.nxt+' →','blue') : '') : '';
    return {
      ...next(t('Truy vấn tiếp','Next query'),17,19),
      view: card(t('Phí từng chiều · hòa chọn trái','Directional costs · ties go left'),
        `<div class="gl-board gs-road replay-scroll"><div class="gs-stop gl-labels"><small>i</small>
          ${tile('nums')}${tile('Σ →','blue')}${tile('Σ ←','purple')}</div>${route}</div>` + detail) +
        row(...q.map(([l,r],j) => chip(l+'→'+r+' = '+(v.ans?.[j] ?? '·'),v.ans?.[j] != null ? 'good' : ''))),
      examples: [[t('Hai chiều','Both ways'),[[-5,-2,3],[[0,2],[2,0],[1,2]]]],
        [t('Hòa chọn trái','Ties go left'),[[1,4,7],[[1,0],[1,2],[1,1]]]],
        [t('Bốn điểm','Four stops'),[[0,2,3,9],[[3,0],[1,2],[2,0]]]]],
    };
  }

  function divisors() {
    const [a] = args;
    const best = new Map(v.best?.__pairs__ || []);
    const choosing = line >= 6 && line <= 12 && !(line === 6 && end);
    const hits = choosing && line >= 9 ? v.hits : [];
    const i = active(14,15);
    const focus = a.flatMap((x,j) => (i === j || choosing && (line === 11 ? x === v.x : x === v.d)) ? [j] : []);
    return {
      ...next(t('Gán tiếp','Next replacement'),11,15),
      view: board(['nums','↓','min'],a.length,j => {
        const x = a[j], assigned = best.get(x);
        return tile(x,hits.includes(x) ? 'gold':'') + tile(assigned ? '↓' : '·','symbol') +
          tile(assigned ?? '·',assigned ? 'good':'');
      },focus) + row(...[...v.pending].map(x => chip(x,x === v.d ? 'gold' : ''))) +
        (choosing ? card('d = ' + v.d, row(...hits.map(x => chip(x+' ÷ '+v.d+' = '+x/v.d,'blue'))) +
          (line === 11 ? math(v.x,'→',v.d) : '')) : '') +
        (line >= 13 ? math(history(15).map(x => best.get(x.x)).join(' + ') || '0','=',v.total) : ''),
      examples: [[t('Hai ước','Two divisors'),[[3,6,2]]], [t('Chung ước','Shared divisor'),[[4,2,8,3]]],
        [t('Có số 1','Contains one'),[[6,3,1,6]]], [t('Không đổi','Unchanged'),[[7,5,9]]]],
    };
  }

  function picks() {
    const [a,k,start] = args;
    const i = active(5,9);
    const picked = history(8);
    const grid = board([t('Xếp','Rank'),'×','+'],a.length,j =>
      tile(v.order[j],j >= k ? '' : 'blue') +
      tile(j >= k ? '—' : picked[j]?.factor ?? (i === j && line >= 6 ? v.factor : '·'),'purple') +
      tile(picked[j]?.gain ?? (i === j && line === 7 ? v.gain : '·'), picked[j] ? 'good' : ''),[i]);
    return {
      ...next(t('Lượt tiếp','Next pick'),8),
      view: card('nums',strip(a)) + card('↓ '+ k +' / '+ a.length,grid) +
        row(chip('mul = '+v.mul,'purple'), chip('Σ '+(v.total ?? '·'),'good')) +
        (inLoop(6,9) ? math(v.order[i],'× max(1, '+(start-i)+') =',v.order[i]*v.factor) : ''),
      examples: [[t('Hệ số về 0','Multiplier hits zero'), [[6,1,2,9],3,2]],
        [t('Hai lượt','Two picks'), [[3,7,5,2],2,4]], [t('Đồng hạng','Tied values'),[[4,4],1,1]]],
    };
  }

  function peaks() {
    const [n,s,m] = args;
    const indices = n <= 10 ? Array.from({length:n},(_,j)=>j) : [0,1,2,3,null,n-4,n-3,n-2,n-1];
    const peakIndex = n === 1 ? 0 : 2*Math.floor(n/2)-1;
    const value = j => s + Math.ceil(j/2)*m - Math.floor(j/2);
    const gap = Math.max(78,String(value(peakIndex)).length*9+16);
    const width = Math.max(300,gap*indices.length);
    const x = j => (j+.5)*width/indices.length;
    // Schematic vertical spacing keeps a one-unit drop visible even for large m.
    const y = j => 164 - (indices[j]%2 ? 55 : 0) - (m === 1 ? 0 : Math.floor(j/2)*18);
    const graph = indices.map((idx,j) => {
      if (idx === null) return `<text x="${x(j)}" y="90">…</text>`;
      const top = idx === peakIndex && step.final;
      const join = j && indices[j-1] !== null;
      const up = idx%2;
      return `<g class="${top ? 'good' : up ? 'blue' : 'purple'}">
        ${join ? `<path stroke="currentColor" stroke-width="3" d="M${x(j-1)} ${y(j-1)} L${x(j)} ${y(j)}"/>
          <text x="${(x(j)+x(j-1))/2}" y="${(y(j)+y(j-1))/2-6}">${up ? '+'+m : '−1'}</text>` : ''}
        <circle cx="${x(j)}" cy="${y(j)}" r="${top ? 8 : 5}" fill="currentColor"/>
        <text x="${x(j)}" y="${y(j)+(up ? -16 : 20)}">${idx === 0 || line >= 7 ? value(idx) : '?'}</text>
        <text x="${x(j)}" y="208" class="gl-index">${idx}</text></g>`;
    }).join('');
    return {
      ...next(t('Tính đỉnh','Compute peak'),7),
      view: card(t('Lên tối đa · xuống 1','Rise by m · drop by 1'),
        `<div class="gl-chart replay-scroll" data-focus="${step.final ? x(indices.indexOf(peakIndex)) : 0}">
          <svg role="img" aria-label="n=${n}, s=${s}, m=${m}" viewBox="0 0 ${width} 220" style="min-width:${width}px;max-height:260px">${graph}</svg></div>`) +
        row(chip('s = '+s),chip('↗ '+(v.ups ?? '·')+' × '+m,'blue'),chip('↘ '+(v.downs ?? '·')+' × 1','purple')) +
        (v.peak !== undefined ? math(s,'+',v.ups,'×',m,'−',v.downs,'=',v.peak) : ''),
      examples: [[t('Bốn điểm','Four points'),[4,3,5]], [t('Đỉnh áp chót','Penultimate peak'),[7,2,3]],
        [t('Bước đơn','Unit steps'),[6,1,1]], [t('Một điểm','One point'),[1,8,3]]],
    };
  }

  function partition() {
    const [a,lo,hi] = args;
    const group = x => x < lo ? 0 : x <= hi ? 1 : 2;
    const i = active(5,9);
    const count = step.final || end ? a.length : i < 0 ? 0 : i + Number(line >= 8);
    const sorted = a.slice(0,count).sort((x,y) => group(x)-group(y));
    const pos = sorted.findLastIndex(x => group(x) === v.group);
    const crossings = j => i >= 0 && j < i && line >= 6 && group(a[j]) > v.group;
    const classified = row(...['&lt; '+lo,lo+'…'+hi,'&gt; '+hi].map((name,j) => chip(name+' × '+v.counts[j],groupColors[j])));
    const before = board(['nums',''],a.length,j => tile(a[j],groupColors[group(a[j])]) +
      tile(crossings(j) ? '⇢' : j === i ? '↑' : '','symbol '+(crossings(j) ? 'bad' : 'gold')), [i]);
    return {
      ...next(t('Chèn tiếp','Next insertion'),8),
      view: classified + before +
        (inLoop(7,9) ? math(chip('← '+v.cross,'gold'),t('lần đổi','swaps'), '· Σ',v.swaps) : row(chip('Σ '+(v.swaps ?? 0),'blue'))) +
        card(t('Đoạn đã xếp','Partitioned prefix'), sorted.length ? strip(sorted,inLoop(8,9) ? [pos] : [],j => groupColors[group(sorted[j])]) : '∅'),
      examples: [[t('Một lần đổi','One swap'),[[1,3,2,4,5,6],3,4]],
        [t('Ngược nhóm','Reversed groups'),[[9,7,5,3],4,8]], [t('Đã xếp','Partitioned'),[[3,7,5,9],4,8]]],
    };
  }

  function lights() {
    const [p,signals,times] = args;
    const i = active(5,11);
    const completed = history(11);
    const r = inLoop(6,11) ? v.r : null;
    const wait = r === null ? 0 : r < v.green ? 0 : p-r;
    const cycle = (g,j) => `<div class="gs-cycle">
      <b>${g === v.green ? '★' : ''} #${j}</b>
      <div class="gs-lane" style="--green:${100*g/p}%">
        ${r === null ? '' : `<i class="gs-car" style="left:${100*r/p}%">▼</i>`}
        ${g === v.green && wait ? `<i class="gs-wait" style="width:${100*wait/p}%"></i>` : ''}
      </div><b>${g}s</b></div>`;
    const selected = signals.indexOf(v.green);
    return {
      ...next(t('Xe tiếp','Next car'),11),
      view: card('0 → '+p+'s',`<div class="gs-lights">${signals.map((g,j)=>[0,1,2,selected].includes(j) || signals.length <= 8 ? cycle(g,j) : '').join('')}</div>`+
        (signals.length > 8 ? row(chip('… '+signals.length)) : '') +
        row(chip('★ '+v.green+'s','good'),chip(t('Đỏ','Red')+' '+(p-v.green)+'s','bad'))) +
        (r !== null ? math(times[i], '%',p,'=',r, '→',chip(wait ? p+' − '+r+' = '+wait+'s' : t('Đi ngay','Go'),' '+(wait?'bad':'good'))) : '') +
        board([t('Đến','Arrive'),t('Chờ','Wait')],times.length,j => {
          const current = completed[j]?.wait ?? (i === j && [8,10].includes(line) ? v.wait : null);
          return tile(times[j])+tile(current ?? '·',current === null ? '' : current ? 'bad':'good');
        },[i]) + row(chip('max = '+(v.worst ?? '·')+'s','gold')),
      examples: [[t('Gặp đèn đỏ','Red light'),[8,[2,3],[2,5,8,11]]], [t('Xanh lâu','Long green'),[10,[3,6,8],[4,9,15]]],
        [t('Đúng lúc đổi','Phase boundary'),[5,[2],[2,3,4,5,6]]], [t('Không chờ','No wait'),[8,[5],[1,8,12]]]],
    };
  }

  function stations() {
    const [skill,station] = args;
    const late = v.late || [];
    const best = history(17).find(u => u.gap === v.best);
    const match = step.final || end && line === 13 ? best : inLoop(16,17) ? v : null;
    const j = match?.j ?? (inLoop(5,10) || inLoop(12,18) ? v.j : -1);
    const k = match ? late[match.i+1] : -1;
    const worker = match?.i ?? (inLoop(6,10) || inLoop(13,18) ? v.i : -1);
    const grid = board([t('Trạm','Station'),''],station.length,p => {
      const tone = p === j ? 'blue' : p === k ? 'purple' : '';
      return tile(station[p],tone) + tile(p === j ? '↑' : p === k ? '↑' : p > j && p < k ? '─' : '', 'symbol '+(tone || 'gold'));
    },[j,k]);
    return {
      ...next(t('Ghép tiếp','Next match'),9,17),
      view: board(['skill',t('Muộn','Late')],skill.length,p => tile(skill[p],p === worker ? 'blue' : '') +
        tile(late[p] ?? '·',late[p] == null ? '' : 'purple'),[worker]) +
        card(line < 11 ? t('← Ghép từ phải','← Match from right') : t('Ghép từ trái →','Match from left →'),grid) +
        (match ? math(chip(j,'blue'),'⟷',chip(k,'purple'),k,'−',j,'=',k-j) : '') +
        row(chip('max = '+(v.best ?? '·'),'good')),
      examples: [[t('Cùng chữ','Same letter'),['aa','aaaa']], [t('Ba kỹ năng','Three skills'),['xyz','xyzz']],
        [t('Nhiều cách','Several matches'),['cbc','cbcdbc']], [t('Một người','One worker'),['a','abc']]],
    };
  }

  function rentals() {
    const [stock,m] = args;
    const sales = history(13);
    const left = stock.slice();
    for (const sale of sales) left[sale.i]--;
    const focus = inLoop(11,15) ? v.i : -1;
    const peak = Math.max(1,...stock);
    const chart = board(['VM',''],left.length,j => bar(left[j],0,peak,j === focus ? 'gold' : 'blue') +
      tile(j === focus && line >= 13 ? '−1' : '', 'symbol good'),[focus]);
    return {
      ...next(t('Lượt thuê','Next rental'),13),
      view: card('VM · '+sales.length+' / '+m,chart) +
        card('Max-heap',row(...v.heap.map(([q,j],k) => chip('#'+j+' · '+(-q), k===0 && line>=6 ? 'gold' : 'blue'))) +
        (inLoop(11,14) ? row(chip('↑ #'+v.i),chip('+'+(-v.neg),'good')) : '')) +
        row(...sales.map(s => chip('+'+s.price,'good')),chip('Σ '+(v.revenue ?? '·'),'gold'),
          v.heap.length === 0 && sales.length<m && (line === 10 || step.final) ? chip(t('Hết máy','Sold out'),'bad') : ''),
      examples: examplesForArray([[t('Bằng nhau','Tied'),[2,2],3],[t('Nhiều kho','Three stocks'),[2,5,3],6],
        [t('Hết máy','Sold out'),[0,1,1],5],[t('Không có khách','No customers'),[3,4],0]]),
    };
  }

  function digits() {
    const [a] = args;
    const largest = [...a].sort((x,y)=>y-x);
    const {i,j} = v;
    return {
      ...next(t('Đổi chữ số','Swap digits'),12,13),
      view: card(t('Lớn nhất','Largest'),strip(largest,[],()=> 'blue')) +
        (i >= 0 ? row(chip('i = '+i,'gold'),j != null ? '⇄' : '', j != null ? chip('j = '+j,'purple') : '') : '') +
        card(line >= 13 ? t('Lớn nhì','Second largest') : t('Đang xét','Current'),
          strip(v.a,[i,j],p => p === i ? 'gold' : p === j ? 'purple' : line >= 13 && p > i ? 'good' : '')) +
        (line === 12 ? math(largest[i], '⇄',largest[j]) : '') +
        (line === 8 ? row(chip(t('Không có số khác','No distinct arrangement'),'bad')) : ''),
      examples: examplesForArray([[t('Đổi hai số','Swap two'),[7,9,6,3]],[t('Đuôi trùng','Repeated suffix'),[4,8,4,4]],
        [t('Có số 0','Zero'),[1,0,2]], [t('Giống nhau','All equal'),[7,7,7]]]),
    };
  }

  function jumps() {
    const [a] = args;
    const last = a.length-1;
    const i = v.i ?? 0;
    const blocked = i > v.farthest;
    const width = 68*a.length;
    const x = j => 34 + j*68;
    const path = [];
    // Recover a feasible route from the first scan that reached each index.
    if (result === true) {
      const parent = [0];
      for (const state of history(8)) {
        while (parent.length <= Math.min(last,state.farthest)) parent.push(state.i);
      }
      for (let j=last; j>0; j=parent[j]) path.unshift([parent[j],j]);
    } else if (!blocked && a[i] && i<last) path.push([i,Math.min(last,i+a[i])]);
    const arcs = path.map(([from,to]) => {
      const mid = (x(from)+x(to))/2;
      return `<g class="${step.final ? 'good' : 'blue'}">
        <path d="M${x(from)} 83 C${x(from)} 14 ${x(to)} 14 ${x(to)} 78" stroke="currentColor" stroke-width="3" fill="none"/>
        <path d="M${x(to)-6} 73 l6 10 6 -10Z" fill="currentColor"/>
        <text x="${mid}" y="23">+${to-from}</text></g>`;
    }).join('');
    const cells = a.map((value,j) => {
      const color = j === i && blocked ? 'bad' : j === i ? 'gold' : j <= v.farthest ? 'good' : '';
      return `<g class="${color}" transform="translate(${x(j)} 0)">
        <rect x="-28" y="88" width="56" height="45" rx="9" fill="currentColor" fill-opacity=".10" stroke="currentColor" stroke-width="${j===i ? 3 : 1}"/>
        <text y="115" class="gl-height">${value}</text>
        <text y="150" class="gl-index">${j}</text>
        ${j === i ? `<text y="184">${blocked ? '×' : '↑ i'}</text>` : ''}
        ${j === last ? '<text y="71" x="17">⚑</text>' : ''}
      </g>`;
    }).join('');
    const previous = oldValues.farthest ?? v.farthest;
    return {
      ...next(t('Bước nhảy tiếp','Next jump'),8,6),
      view: card(t('Tầm nhảy','Reachable range')+' · farthest = '+v.farthest,
        `<div class="gl-chart replay-scroll" data-focus="${x(i)}">
          <svg role="img" aria-label="i = ${i}, farthest = ${v.farthest}" viewBox="0 0 ${width} 194" style="min-width:${width}px; max-height:220px">
          ${arcs}${cells}<rect x="6" y="158" width="${x(Math.min(v.farthest,last))+22}" height="5" rx="2" fill="var(--replay-green)"/>
          </svg></div>`) +
        (blocked ? math(chip('i = '+i+' > '+v.farthest,'bad'), t('Kẹt','Blocked')) :
          line === 8 ? math('max('+previous+', '+v.reach+') =',chip(v.farthest,'good')) :
          line === 7 ? math(i,'+',a[i],'=',v.reach) :
          step.final ? math('0', ...path.map(([,to]) => '→ '+to)) :
          row(chip('i = '+i,'gold'),chip('0 … '+Math.min(last,v.farthest),'good'),chip('⚑ '+last))),
      examples: examplesForArray([[t('Tới đích','Reachable'),[2,3,1,1,4]],
        [t('Kẹt ở 0','Blocked by zero'),[3,2,1,0,4]],[t('Nhảy qua 0','Skip zeros'),[2,0,3,0,0,1]],
        [t('Một ô','Single cell'),[0]]]),
    };
  }

  function gasLoop() {
    const [gas,cost] = args;
    const n = gas.length;
    const sum = a => a.reduce((acc,x) => acc+x,0);
    const i = active(7,12);
    const start = v.start;
    const color = j => j === start && step.final ? 'good' : j === i ? 'gold' : j === start ? 'blue' : j < start ? 'bad' : '';
    const stations = gas.map((g,j) => {
      const theta = 2*Math.PI*j/n - Math.PI/2;
      const x = 220 + 164*Math.cos(theta), y = 144 + 105*Math.sin(theta);
      return `<g transform="translate(${x} ${y})" class="${color(j)}">
        <rect x="-42" y="-25" width="84" height="50" rx="10" fill="var(--replay-bg)" stroke="currentColor" stroke-width="${j===i || j===start ? 3 : 1}"/>
        <text y="-6">${j===start ? '⚑ ' : ''}#${j}</text>
        <text y="13"><tspan fill="var(--replay-green)">+${g}</tspan> <tspan fill="var(--replay-red)">−${cost[j]}</tspan></text>
      </g>`;
    }).join('');
    const tank = v.tank ?? 0;
    const diagram = n <= 10 ? `<div class="gl-chart"><svg viewBox="0 0 440 288" style="max-height:298px" role="img" aria-label="tank = ${tank}">
      <ellipse cx="220" cy="144" rx="164" ry="105" fill="none" stroke="var(--replay-border)" stroke-width="10"/>
      <ellipse cx="220" cy="144" rx="164" ry="105" fill="none" stroke="var(--replay-bg)" stroke-width="2" stroke-dasharray="7 7"/>
      <text x="220" y="113" class="gl-index">↻ tank</text>
      <text x="220" y="146" style="font-size:28px" class="${tank<0?'bad':'good'}">${tank}</text>
      <rect x="162" y="158" width="116" height="10" rx="4" fill="var(--replay-border)"/>
      <rect x="162" y="158" width="${116*Math.max(0,tank)/Math.max(1,sum(gas))}" height="10" rx="4" fill="var(--replay-green)"/>
      ${stations}</svg></div>` :
      board(['gas','cost'],n,j=>tile('+'+gas[j],color(j))+tile('−'+cost[j],color(j)),[i]);
    const delta = line === 8 ? gas[i] : line === 9 ? -cost[i] : null;
    const route = [];
    if (step.final && result >= 0) {
      let fuel = 0;
      for (let p=0;p<n;p++) {
        const j = (start+p)%n;
        fuel += gas[j]-cost[j];
        route.push(chip('#'+j+' → '+fuel,'good'));
      }
    }
    const examples = [[t('Đủ một vòng','Full lap'),[1,2,3,4,5],[3,4,5,1,2]],
      [t('Thiếu xăng','Shortfall'),[2,3,4],[3,4,3]], [t('Bỏ hai trạm','Skip two stops'),[3,1,6],[1,4,3]]];
    return {
      ...next(t('Trạm tiếp','Next station'),9),
      view: row(chip('Σ gas = '+sum(gas),'good'),chip('Σ cost = '+sum(cost),'bad'),chip('⚑ '+(start ?? '·'),'blue')) + diagram +
        (delta !== null ? math(tank-delta, line === 8 ? '+' : '−',Math.abs(delta),'=',chip(tank,tank<0?'bad':'good')) :
          row(chip('tank = '+tank,tank<0?'bad':'good'),line === 11 ? chip('⚑ '+oldValues.start+' → '+start,'gold') : '')) +
        (route.length ? card(t('Xăng sau mỗi chặng','Fuel after each leg'),row(...route)) : ''),
      examples: examples.map(([name,a,b])=>[name,()=>{ $('arrInput').value=a.join(','); $('param-cost').value=b.join(','); }]),
    };
  }

  function largest() {
    const [nums] = args;
    const {a,b,ab,ba,order} = v;
    const comparing = line >= 6 && line <= 8;
    const diff = ba && [...ab].findIndex((c,j) => c !== ba[j]);
    const pair = (left,right,text,win) => {
      const digits = [...text].map((c,j) => `<b class="${j === diff ? 'gs-different' : ''}">${c}</b>`).join('');
      return `<div class="gs-pair ${win ? 'good' : ''}">${chip(left,'blue')} + ${chip(right,'purple')} →
        <span>${digits}</span>${win ? ' ✓' : ''}</div>`;
    };
    return {
      ...next(t('So cặp tiếp','Next pair'),8,10),
      view: card('nums',strip(nums,[],j => String(nums[j])===a ? 'blue' : String(nums[j])===b ? 'purple' : '')) +
        (comparing ? card('a + b  ⇄  b + a',pair(a,b,ab,ba && ab>=ba) + (ba ? pair(b,a,ba,ba>=ab) : '')) :
          order ? card(t('Thứ tự ghép','Join order'),row(...order.map(x=>tile(x,'good')))) :
          row(chip('a + b','blue'),'⇄',chip('b + a','purple'))) +
        (line === 12 ? math('0'.repeat(nums.length),'→ 0') : ''),
      examples: examplesForArray([[t('Ví dụ','Example'),[3,30,34,5,9]],
        [t('Chung tiền tố','Shared prefix'),[121,12]],[t('Toàn số 0','All zero'),[0,0,0]]]),
    };
  }

  function shift() {
    const [s] = args;
    const i = active(4,8);
    const from = i<0 ? 0 : s.charCodeAt(i-1);
    const to = from + Number(s[i] ?? 0);
    const alphabet = i<0 ? '' : Array.from({length:to-from+1},(_,j) =>
      tile(String.fromCharCode(from+j),j===0?'blue':j===to-from?'good':'')).join(' → ');
    return {
      ...next(t('Thay tiếp','Next letter'),8),
      view: board(['s','↓','chars'],s.length,j => tile(s[j],j===i?'gold':j===i-1?'blue':'')+
        tile(j%2 ? '↓' : '', 'symbol')+tile(v.chars[j],v.chars[j]!==s[j]?'good':''),[i-1,i]) +
        (i>=0 ? card(s[i-1]+' + '+s[i],row(alphabet) +
          (line>=7 ? math(from,'+',v.shift,'=',v.code,'→',chip(String.fromCharCode(v.code),'good')) : '')) : '') +
        row(...history(8).map(x => chip(s[x.i-1]+' + '+x.shift+' → '+x.chars[x.i],'good'))),
      examples: [[t('Dịch một bước','One step'),['a1c1e1']],[t('Nhiều bước','Longer shifts'),['a1b2c3d4e']],
        [t('Giữ nguyên','No shift'),['z0a0']], [t('Đến z','Reach z'),['q9']]],
    };
  }

  function shiftingLetters() {
    const [s, shifts] = args;
    const i = active(5,9);
    const totals = new Map(history(6).map(u => [u.i,u.total]));
    const done = new Set(history(9).map(u => u.i));
    const grid = board(['s','shifts','Σ % 26',t('Kết quả','Output')],s.length,j =>
      tile(s[j],j === i ? 'blue' : '') +
      tile('+' + shifts[j],i >= 0 && j >= i ? 'gold' : '') +
      tile(totals.get(j) ?? '·',totals.has(j) ? 'purple' : '') +
      tile(done.has(j) ? v.answer[j] : '·',done.has(j) ? 'good' : ''),[i]);
    const pos = i < 0 ? -1 : s.charCodeAt(i)-97;
    const distance = inLoop(6,9) ? v.total : 0;
    const dest = line >= 8 && i >= 0 ? v.dest : -1;
    const letter = k => String.fromCharCode(97+k);
    function point(k,r) {
      const angle = k*Math.PI/13;
      return [125+r*Math.sin(angle),125-r*Math.cos(angle)];
    }
    const ring = Array.from({length:26},(_,k) => {
      const [x,y] = point(k,110);
      const tone = k === dest ? 'good' : k === pos ? 'blue' : '';
      return `<g class="${tone}">
        ${tone ? `<circle cx="${x}" cy="${y}" r="11" fill="currentColor" opacity=".18"/>` : ''}
        <text x="${x}" y="${y+5}">${letter(k)}</text></g>`;
    }).join('');
    const arc = distance ? `<path d="M${point(pos,91)} A91 91 0 ${distance>13 ? 1 : 0} 1 ${point(pos+distance,91)}"
      fill="none" stroke="var(--replay-gold)" stroke-width="4" marker-end="url(#shift848-arrow)"/>` : '';
    const previous = totals.get(i+1) ?? 0;
    const center = i < 0 ? 'a … z' : s[i] + ' → ' + (dest < 0 ? '?' : letter(dest));
    const wheel = `<svg class="gs-alphabet" viewBox="0 0 250 250" role="img" aria-label="${center}">
      <defs><marker id="shift848-arrow" markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto">
        <path d="M0 0 L4 2 L0 4Z" fill="var(--replay-gold)"/></marker></defs>
      <circle cx="125" cy="125" r="91" stroke="var(--replay-border)" fill="none" stroke-width="3"/>
      ${ring}${arc}
      <text x="125" y="122" class="gs-letters">${center}</text>
      <text x="125" y="149" class="gs-distance">${i < 0 ? '26' : line === 5 ? '…' : '+' + distance}</text>
    </svg>`;
    const detail = i >= 0 ? row(chip('i = '+i,'blue'),chip('+'+shifts[i],'gold')) +
      math('('+previous+' + '+shifts[i]+') % 26 =',line === 5 ? '?' : distance) +
      (line >= 7 ? math(s[i],'=',pos) : '') +
      (line >= 8 ? math('('+pos+' + '+distance+') % 26 =',dest,chip(letter(dest),'good')) : '') :
      row(chip('← '+t('Phải sang trái','Right to left'),'blue'),chip('z + 1 → a','good'));
    return {
      ...next(t('Dịch chữ tiếp','Next letter'),9),
      view: grid + (step.final ? row(...history(9).reverse().map(u=>chip(s[u.i]+' + '+u.total+' → '+u.answer[u.i],'good'))) :
        `<section class="replay-card gs-shift">${wheel}<div>${detail}</div></section>`),
      examples: [[t('Ví dụ','Example'),['abc',[3,5,9]]],
        [t('Qua z','Wrap around'),['xyz',[1,2,3]]],
        [t('Tròn một vòng','Full turn'),['az',[25,1]]],
        [t('Dịch lớn','Large shift'),['abc',[1000000000,0,26]]]],
    };
  }

  return ({55:jumps,134:gasLoop,179:largest,848:shiftingLetters,1844:shift,3897:segments,3914:drops,3919:routes,3927:divisors,3974:picks,3993:peaks,
    3994:partition,4025:lights,4026:stations,9003:rentals,9004:digits})[id]();
}
