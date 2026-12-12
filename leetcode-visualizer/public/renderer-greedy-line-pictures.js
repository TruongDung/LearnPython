'use strict';

function renderGreedyLinePicture(step) {
  const { id, end } = step.greedyLineView;
  const { args, locals: v, line, result, oldValues, branch } = step.catalogLessonView;
  const t = (vi, en) => lang === 'vi' ? vi : en;
  const chip = (text, tone = '') => `<span class="gl-chip ${tone}">${text}</span>`;
  const row = (...items) => `<div class="gl-row">${items.join('')}</div>`;
  const card = (title, content) => `<section class="replay-card"><header>${title}</header>${content}</section>`;
  const done = step.final ? `<div class="gl-answer ${result === -1 ? 'bad' : ''}"><small>return</small>
    <strong>${Array.isArray(result) ? JSON.stringify(result) : result ?? 'None'}</strong></div>` : '';
  const inLoop = (lo, hi) => !end && line >= lo && line <= hi;
  const active = (lo, hi) => inLoop(lo, hi) ? v.i : -1;
  const next = (label, ...lines) => ({
    label: label + ' →',
    jumpTo: frame => !frame.greedyLineView.end && lines.includes(frame.catalogLessonView.line),
  });
  const tile = (value, cls = '') => `<b class="gl-tile ${cls}">${value}</b>`;
  function board(labels, size, draw, focus = []) {
    return `<div class="gl-board replay-scroll">
      <div class="gl-labels"><small>i</small>${labels.map(x => `<span>${x}</span>`).join('')}</div>
      ${Array.from({length: size}, (_, i) => `<div class="gl-column ${focus.includes(i) ? 'current' : ''}">
      <small>${i}</small>${draw(i)}</div>`).join('')}
    </div>`;
  }
  function compare(a, b, labels, focus, sameGood = true, previous) {
    const change = (before, after, tone) => before !== undefined && before !== after
      ? tile(`<span><s>${before}</s> → ${after}</span>`, tone)
      : tile(after, tone);
    return board([labels[0], '', labels[1]], a.length, i => {
      const good = (a[i] === b[i]) === sameGood;
      const tone = good ? 'good' : 'bad';
      return change(previous?.a[i], a[i], tone) + tile(good ? '✓' : '×', 'symbol ' + tone)
        + change(previous?.b[i], b[i], tone);
    }, focus);
  }

  // The Python solutions count operations. On return, show one concrete
  // optimal sequence separately, without injecting synthetic debugger steps.
  const moves = [];
  function demo(a, b, labels, sameGood, action, focus = [], cost = 0) {
    moves.push({ a: [...a], b: [...b], labels, sameGood, action, focus, cost });
  }
  function forbidden() {
    const [a, b] = args;
    const checking = line >= 7 && line <= 9;
    const i = active(12, 15);
    const conflicts = v.bad?.__pairs__ ?? [];
    const copies = a.filter(y => y === v.x).length;
    const blocked = b.filter(y => y === v.x).length;
    const overflow = copies + blocked > a.length;
    const capacity = checking ? row(chip('x = ' + v.x, 'blue'),
      chip(copies + ' + ' + blocked +
        (overflow ? ' > ' : ' ≤ ') + a.length, overflow ? 'bad' : 'good')) : '';
    if (step.final && result > 0) {
      const nums = a.slice();
      const groups = new Map();
      nums.forEach((x, j) => {
        if (x !== b[j]) return;
        if (!groups.has(x)) groups.set(x, []);
        groups.get(x).push(j);
      });
      const swap = (j, k) => {
        [nums[j], nums[k]] = [nums[k], nums[j]];
        demo(nums, b, ['nums', 'forbidden'], false, '[' + j + '] ⇄ [' + k + ']', [j,k], 1);
      };
      // Pair the two largest distinct conflicts. Leftovers of a single
      // value need a donor that neither contains nor forbids that value.
      while (groups.size) {
        const [first, second] = [...groups.values()].sort((x,y) => y.length - x.length);
        const j = first.pop();
        const k = second ? second.pop() : nums.findIndex((x, p) => x !== nums[j] && b[p] !== nums[j]);
        if (!first.length) groups.delete(b[j]);
        if (second && !second.length) groups.delete(b[k]);
        swap(j, k);
      }
    }
    return {
      ...next(t('Ô trùng tiếp', 'Next conflict'), 14),
      view: compare(a, b, ['nums', 'forbidden'], [i], false) + capacity +
        (v.freq && !v.bad && !checking ? row(...v.freq.__pairs__.map(([x, n]) => chip(x + ' × ' + n))) : '') +
        (v.bad ? card(t('Ô trùng', 'Conflicts') + ' · ' + (v.total ?? 0),
          row(...conflicts.map(([x, n]) => chip(x + ' × ' + n, i >= 0 && x === v.x ? 'gold' : 'bad'))) +
          row(chip('⌈' + (v.total ?? 0) + '/2⌉ = ' + (v.pairs ?? '?'), 'blue'),
            chip(t('Nhóm lớn nhất', 'Largest group') + ' = ' + (v.largest ?? '?'), 'purple'))) : ''),
      examples: [[t('Một ô trùng', 'Single conflict'), [[1,2,3],[3,2,1]]],
        [t('Ba ô trùng', 'Three conflicts'), [[4,6,6,5],[4,6,5,5]]],
        [t('Một nhóm lớn', 'Large group'), [[2,2,2,3,4,5],[2,2,2,4,5,3]]],
        [t('Vô nghiệm', 'Impossible'), [[7,7],[8,7]]], [t('Đã đúng', 'Already valid'), [[1,2],[2,1]]]],
    };
  }

  function heights() {
    const [n, restrictions, diff] = args;
    const caps = new Map(restrictions);
    const h = v.h;
    const direction = inLoop(9,11) ? 1 : inLoop(12,14) ? -1 : 0;
    const i = line === 6 ? 0 : step.final ? h.indexOf(result) : active(7,14);
    const from = i - direction;
    const width = Math.max(360, n * 50);
    const gap = width / n;
    const x = j => (j + 0.5) * gap;
    const max = Math.max(1, ...h.filter(Number.isFinite), ...(oldValues.h || []).filter(Number.isFinite));
    const y = value => 188 - 133 * value / max;
    const height = value => Number.isFinite(value) ? value : '∞';
    const plot = h.map((value, j) => {
      const known = Number.isFinite(value);
      const top = known ? y(value) : 58;
      const color = step.final && value === result ? 'good' : j === i ? 'gold' : 'blue';
      const cap = caps.get(j);
      const prev = oldValues.h?.[j];
      return `<g class="${color}" transform="translate(${x(j)} 0)">
        ${j === i ? '<rect x="-22" y="3" width="44" height="211" rx="8" fill="currentColor" opacity=".11"/>' : ''}
        ${cap ? `<text class="gl-cap" y="20">≤${cap}</text>` : ''}
        ${known ? `<rect x="-16" y="${top}" width="32" height="${190-top}" fill="currentColor" opacity=".18" rx="3"/>` : ''}
        ${Number.isFinite(prev) && prev > value ? `<rect x="-16" y="${y(prev)}" width="32" height="${top-y(prev)}" fill="none" stroke="currentColor" stroke-dasharray="3 3"/>` : ''}
        ${known && Number.isFinite(h[j+1]) ? `<path d="M0 ${top} L${gap} ${y(h[j+1])}" stroke="currentColor" stroke-width="2"/>` : ''}
        ${known ? `<circle cy="${top}" r="4" fill="currentColor"/>` : ''}
        <text y="${top-10}" class="gl-height">${height(value)}</text>
        <text y="207" class="gl-index">${j}</text>
        ${j < n-1 ? `<text x="${gap/2}" y="231" class="${direction && Math.min(i,from) === j ? 'gold' : 'gl-index'}">${diff[j]}</text>` : ''}
      </g>`;
    }).join('');
    const old = oldValues.h?.[i] ?? h[i];
    const math = direction ? row(chip(direction > 0 ? 'h[' + from + '] → h[' + i + ']' : 'h[' + i + '] ← h[' + from + ']', 'gold'),
      chip(h[from] + ' + ' + diff[Math.min(i,from)] + (line === 9 || line === 12 ? '' : ' = ' + v.limit), 'blue'),
      line === 11 || line === 14 ? chip('min(' + height(old) + ', ' + v.limit + ') = ' + h[i], 'good') : '') : '';
    return {
      label: t('Mốc tiếp →', 'Next stage →'),
      jumpTo: frame => {
        const {line: l, locals: u} = frame.catalogLessonView;
        return !frame.greedyLineView.end && (l === 8 || l === 9 && u.i === 1 || l === 12 && u.i === n-2);
      },
      view: card(t('Độ cao', 'Height') + ' · ' + t('Giới hạn ≤', 'Ceiling ≤') + ' · diff',
        `<div class="gl-chart replay-scroll" data-focus="${x(i)}"><svg viewBox="0 0 ${width} 240" style="min-width:${width}px;max-height:300px" role="img"
          aria-label="h = ${h.map(height).join(', ')}">${plot}</svg></div>` + math),
      examples: [[t('Hai trần', 'Two caps'), [10,[[3,1],[8,1]],[2,2,3,1,4,5,1,1,2]]],
        [t('Đỉnh cuối', 'Peak at end'), [8,[[3,2]],[3,5,2,4,2,3,1]]],
        [t('Hạ từ phải', 'Lower from right'), [6,[[5,1]],[3,2,2,1,1]]]],
    };
  }

  function binary() {
    const [s, target, flip, swap, cross] = args;
    const a = [...s], b = [...target];
    const labels = ['s', 't'];
    const i = active(4,6);
    const groups = [[], []];
    a.forEach((bit, j) => { if (bit !== b[j]) groups[+bit].push(j); });
    const initial = compare(a, b, labels, [i]);
    if (step.final && result > 0) {
      const turn = j => {
        a[j] = b[j];
        demo(a,b,labels,true,'↻ [' + j + ']',[j],flip);
      };
      function pair(j, k) {
        const same = a[j] === a[k];
        if (2 * flip <= swap + (same ? cross : 0)) {
          turn(j);
          turn(k);
          return;
        }
        if (same) {
          [a[j], b[j]] = [b[j], a[j]];
          demo(a,b,labels,true,'↕ [' + j + ']',[j],cross);
        }
        [a[j], a[k]] = [a[k], a[j]];
        demo(a,b,labels,true,'[' + j + '] ⇄ [' + k + ']',[j,k],swap);
      }
      while (groups[0].length && groups[1].length) pair(groups[0].pop(), groups[1].pop());
      const left = groups.flat();
      while (left.length >= 2) pair(left.pop(), left.pop());
      if (left.length) turn(left[0]);
    }
    const [zeros, ones] = v.count;
    const price = (op, unit) => chip(op + ' × ' + unit, 'blue');
    return {
      ...next(t('Nhóm tiếp', 'Next group'), 6, 7, 9, 11, 12),
      view: row(price('↻ ' + t('Lật', 'Flip'), flip), price('⇄ ' + t('Ngang', 'Swap'), swap),
        price('↕ ' + t('Dọc', 'Cross'), cross)) + initial +
        row(chip('0↓1 × ' + zeros, 'blue'), chip('1↓0 × ' + ones, 'purple'),
          v.cost != null ? chip('cost = ' + v.cost, 'good') : '') +
        (line >= 7 ? card(t('Ghép cặp', 'Pairing'),
          row(chip('01 ⇄ 10', 'blue'), chip(v.opposite + ' × min(' + swap + ', ' + 2*flip + ')', line === 9 ? 'gold' : '')) +
          (line >= 10 ? row(chip('↕ + ⇄', 'purple'), chip(Math.floor(v.left/2) + ' × min(' + (cross+swap) + ', ' + (2*flip) + ')', line <= 11 ? 'gold' : '')) : '') +
          (line >= 12 ? row(chip('↻'), chip((v.left%2) + ' × ' + flip, 'gold')) : '')) : ''),
      examples: [[t('Ba thao tác', 'All three'), ['01000','10111',10,2,2]],
        [t('Chỉ lật', 'Flip only'), ['001','110',2,100,100]], [t('Đổi ngang', 'Swap'), ['01','10',5,1,4]],
        [t('Đã bằng nhau', 'Equal'), ['1010','1010',5,5,5]]],
    };
  }

  function targetGroups() {
    const [a,b] = args;
    const i = active(4,6);
    const labels = ['nums','target'];
    const groups = v.needed.map(x => {
      const indices = a.flatMap((y,j) => y === x && y !== b[j] ? [j] : []);
      return row(chip('x = ' + x, v.x === x && i >= 0 ? 'gold' : 'blue'), '→',
        ...indices.map(j => chip('[' + j + '] ' + a[j] + ' → ' + b[j], 'good')));
    });
    if (step.final) {
      const current = a.slice();
      for (const x of v.needed) {
        const focus = [];
        current.forEach((y,j) => {
          if (y === x) {
            current[j] = b[j];
            focus.push(j);
          }
        });
        demo(current,b,labels,true,'x = ' + x,focus,1);
      }
    }
    return {
      ...next(t('Lần thêm tiếp', 'Next insertion'), 6),
      view: compare(a,b,labels,[i]) + card('needed · ' + v.needed.length, groups.join('') || '∅') +
        (line === 6 ? row(chip(oldValues.needed ? '+ ' + v.x : t('Đã có trong tập', 'Already in set'), 'gold')) : ''),
      examples: [[t('Đổi chéo', 'Crossed targets'), [[1,2,3],[2,1,3]]],
        [t('Hai số 7', 'Two sevens'), [[7,3,7],[5,5,9]]],
        [t('Một ô đã đúng', 'One already correct'), [[4,1,4],[5,1,4]]],
        [t('Giống nhau', 'Identical'), [[2,2],[2,2]]]],
    };
  }

  function letters() {
    const [s] = args;
    const stack = v.stack ?? [];
    const top = stack.at(-1);
    const i = active(7,13);
    const removed = [11,12,15,16].includes(line);
    const tokens = [];
    const deleted = new Set();
    for (const frame of steps.slice(0,stepIndex+1)) {
      const { line: l, locals } = frame.catalogLessonView;
      if (l === 13) tokens.push(locals.i);
      if (l === 11 || l === 15) deleted.add(tokens.pop());
    }
    const check = line === 8 && !top ? '∅' : line === 8 && top ? top + ' > ' + v.c :
      (line === 9 || line === 14) && top ? top + ' × ' + v.count[top] + (line === 9 ? ' = 1' : ' > 1') : '';
    return {
      ...next(t('Thêm / xóa', 'Push / pop'), 11, 13, 15),
      view: board(['s'],s.length,j => tile(s[j],deleted.has(j) ? 'deleted' : tokens.includes(j) ? 'blue' : ''),[i]) +
        card('stack → ' + t('đỉnh','top'), row(...stack.map((c,j) => tile(c, j === stack.length-1 ? 'gold' : 'blue')),
          stack.length ? '' : '∅', removed ? chip('− ' + v.removed, 'bad') : '',
          i >= 0 && line !== 13 ? chip('← ' + v.c, 'purple') : '') +
          (check ? row(chip(check, 'gold'), chip(line === 8 && !top ? '→ push' : branch ? '✓' : '×')) : '')) +
        card('count', row(...Object.entries(v.count).map(([c,n]) =>
          chip(c + ' × ' + n, removed && c === v.removed ? 'bad' : c === top ? 'gold' : '')))),
      examples: [[t('Giữ hai a', 'Keep both a’s'), ['aaccb']], [t('Xóa đuôi', 'Trim tail'), ['abbb']],
        [t('Xóa liên tiếp', 'Repeated pops'), ['cbacb']], [t('Một chữ', 'One letter'), ['z']]],
    };
  }

  function parity() {
    const [a] = args;
    const i = inLoop(7,10) || inLoop(12,14) ? v.i : -1;
    const name = p => p ? t('Lẻ','Odd') : t('Chẵn','Even');
    const plans = steps.slice(0,stepIndex+1).filter(frame => frame.catalogLessonView.line === 16)
      .map(frame => frame.catalogLessonView.locals);
    const current = step.final || (line === 4 && end) ? plans.find(p => p.span === v.best[1] && p.changed.length === v.best[0]) : v;
    const start = current.start ?? 0;
    const output = (line === 4 && !end) || line === 3 ? a : current.a;
    const chart = board(['nums', t('Mẫu','Goal'), 'a'], a.length, j => {
      const p = (start + j) % 2;
      const delta = output[j] - a[j];
      return tile(a[j]) + tile(name(p), p ? 'purple' : 'blue') +
        tile(output[j] + (delta ? (delta > 0 ? ' ↑' : ' ↓') : ''), Math.abs(output[j]%2) === p ? 'good' : 'bad');
    },[i]);
    return {
      ...next(t('Ô sửa tiếp', 'Next edit'), 10, 14, 16),
      view: chart + (line >= 11 && !step.final ? row(chip('min = ' + current.low, 'blue'),
        chip('max = ' + Math.max(...output), 'purple'), chip('Δ = ' + (Math.max(...output) - current.low), 'gold')) : '') +
        card(t('Lượt đổi · Khoảng', 'Moves · Range'), [0,1].map(p => {
          const plan = plans[p];
          const winner = plan && plan.span === v.best[1] && plan.changed.length === v.best[0];
          return row(chip(name(p) + ' → ' + name(1-p), p === start ? 'gold' : ''),
            plan ? chip('[' + plan.changed.length + ', ' + plan.span + ']' + (winner ? ' ✓' : ''), winner ? 'good' : '') : '…');
        }).join('')),
      examples: [[t('Số âm', 'Negatives'), [[-2,-3,1,4]]], [t('Ba số chẵn','All even'), [[0,2,-2]]],
        [t('Cùng giá trị','Identical'), [[3,3,3,3]]], [t('Một ô', 'One cell'), [[7]]]],
    };
  }

  function balance() {
    const [a,b] = args;
    const labels = ['nums1','nums2'];
    const pairs = v.balance.__pairs__ ?? [];
    const current = inLoop(8,12) ? v.x : null;
    const freq = new Map(pairs);
    const tint = x => x === current ? 'gold' : !freq.get(x) ? 'good' : freq.get(x) > 0 ? 'blue' : 'purple';
    const grid = board(labels, a.length, j => tile(a[j], tint(a[j])) + tile(b[j], line === 5 ? '' : tint(b[j])),
      a.flatMap((x,j) => x === current || b[j] === current ? [j] : []));
    if (step.final && result !== -1) {
      const top = a.slice(), bottom = b.slice();
      const surplus = [], deficit = [];
      for (const [x,d] of pairs) for (let k=0; k<Math.abs(d)/2; k++) (d > 0 ? surplus : deficit).push(x);
      surplus.forEach((x,k) => {
        const j = top.indexOf(x), p = bottom.indexOf(deficit[k]);
        if (p !== j) {
          [bottom[j],bottom[p]] = [bottom[p],bottom[j]];
          demo(top,bottom,labels,true,'⇄ [' + j + ', ' + p + ']',[j,p]);
        }
        [top[j],bottom[j]] = [bottom[j],top[j]];
        demo(top,bottom,labels,true,'↕ [' + j + ']',[j],1);
      });
      if (bottom.some((x,j) => x !== top[j])) demo(top,top,labels,true,t('⇄ Xếp lại hàng dưới','⇄ Reorder bottom row'));
    }
    return {
      ...next(t('Số tiếp','Next value'), 8),
      view: row(chip('⇄ 0','blue'),chip('↕ 1','purple'),chip('cost = ' + (v.cost ?? '·'),'good')) +
        grid + card(line === 5 ? 'nums1' : 'nums1 − nums2',
          row(...pairs.map(([x,d]) => chip(x + '  (' + (d>0 ? '+' : '') + d + ')',tint(x)))) +
          (current != null ? row(chip('Δ = ' + v.d, 'gold'),
            chip(v.d % 2 ? t('Lẻ ×','Odd ×') : t('Chẵn ✓','Even ✓'),v.d%2 ? 'bad' : 'good'),
            line === 12 ? chip('+' + v.d/2,'good') : '') : '')),
      examples: [[t('Miễn phí','Free reorder'), [[10,20],[20,10]]],
        [t('Đổi dọc','Vertical swap'), [[10,10],[20,20]]],
        [t('Hai lượt','Two swaps'), [[1,1,2,2],[3,3,4,4]]],
        [t('Vô nghiệm','Impossible'), [[10,20],[30,40]]]],
    };
  }

  const render = {3785: forbidden, 3796: heights, 3800: binary, 3810: targetGroups,
    3816: letters, 3854: parity, 3868: balance}[id];
  const picture = render ? render() : greedyStepsPicture({
    id, step, args, v, line, result, oldValues, branch, end, t, chip, tile, row, card, board, active, inLoop, next,
  });
  const player = moves.length ? '<section class="replay-card gl-demo"></section>' : '';
  renderGreedyNumberPicture({id, event: 'line-' + line, ...picture,
    view: done + player + (player ? '<details><summary>' + t('Dữ liệu ban đầu','Original input') + '</summary>' + picture.view + '</details>' : picture.view)});
  const host = $('treeView');
  function center() {
    for (const area of host.querySelectorAll('.gl-board, .gl-chart')) {
      const column = area.querySelector('.current');
      const point = column ? column.offsetLeft + column.offsetWidth/2 : Number(area.dataset.focus);
      if (point >= 0) area.scrollLeft = point - area.clientWidth/2;
    }
  }
  if (moves.length) {
    const panel = host.querySelector('.gl-demo');
    const show = index => {
      const m = moves[index];
      const spent = moves.slice(0,index+1).reduce((sum, move) => sum + move.cost, 0);
      panel.innerHTML = `<header>${t('Minh họa','Example')} · ${index+1}/${moves.length}</header>
        ${row(chip(m.action,'gold'), chip('+' + m.cost), chip('Σ ' + spent, 'good'))}
        ${compare(m.a,m.b,m.labels,m.focus,m.sameGood,moves[index-1])}
        <nav class="replay-controls">
          <button type="button" data-prev ${index ? '' : 'disabled'}>← ${t('Trước','Previous')}</button>
          <button type="button" data-next ${index+1 < moves.length ? '' : 'disabled'}>${t('Tiếp','Next')} →</button>
        </nav>`;
      panel.querySelector('[data-prev]').onclick = () => show(index-1);
      panel.querySelector('[data-next]').onclick = () => show(index+1);
      center();
    };
    const { labels, sameGood } = moves[0];
    moves.unshift({a: args[0], b: args[1], labels, sameGood, focus: [], action: t('Ban đầu','Start'), cost: 0});
    show(moves.length-1);
  } else center();
}
