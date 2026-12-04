'use strict';

const pbT = (vi, en) => lang === 'vi' ? vi : en,
  pbE = x => escapeHtml(String(x ?? '—')),
  pbState = {
    key: null,
    trip: 0,
    node: null,
    stage: 0
  };
const pbCard = (title, body, cls = '') => `<article class="dpx-card ${cls}"><header>${title}</header>${body}</article>`;
const pbEq = body => `<div class="dpx-equation">${body}</div>`;
const pbText = (x, y, value, cls = '') => `<text x="${x}" y="${y}" class="${cls}" ${!cls && String(value).length > 4 ? 'textLength="48" lengthAdjust="spacingAndGlyphs"' : ''}>${pbE(value)}</text>`;
const pbSvg = (w, h, label, body) => `<div class="dpx-scroll pb-graph"><svg role="img" aria-label="${pbE(label)}" viewBox="0 0 ${w} ${h}" style="width:${w}px;height:${h}px">${body}</svg></div>`;
const pbTiles = (values, active = [], label = 'i') => `<div class="pb-tiles">${values.map((v, i) => `<span class="${active.includes(i) ? 'current' : ''}"><small>${label} ${i}</small><b>${pbE(v)}</b></span>`).join('')}</div>`;
const pbHistory = (history, label) => `<div class="pb-history">${history.map((h, i) => `<button type="button" data-pb-go="${h.step}">${label(h, i)}</button>`).join('')}</div>`;
function pbArray(values, options = {}) {
  const w = Math.max(300, values.length * 72 + 20),
    point = i => [45 + i * 72, 86];
  return pbSvg(w, options.height ?? 190, options.label ?? pbT('Các giá trị và đường đi', 'Values and path'), (options.edges ?? []).map(e => {
    const a = point(e.from),
      b = point(e.to),
      mid = (a[0] + b[0]) / 2;
    return `<path class="pb-edge ${e.cls ?? ''}" d="M${a[0]} 62 Q${mid} ${e.to - e.from > 1 ? 8 : 37} ${b[0]} 62"/>${e.label ? pbText(mid, 35, e.label, 'small') : ''}`;
  }).join('') + values.map((value, i) => {
    const [a, b] = point(i),
      o = options.node?.(i) ?? {};
    return `<g class="pb-node ${o.cls ?? ''}" data-pb-node="${i}"><rect x="${a - 26}" y="${b - 24}" width="52" height="48" rx="10"/>${pbText(a, b + 6, value)}${pbText(a, b + 47, i, 'small')}${o.sub !== undefined ? pbText(a, b + 73, o.sub, 'small') : ''}${o.top ? pbText(a, b - 33, o.top, 'small') : ''}</g>`;
  }).join(''));
}
function pbGrid(mat, options = {}) {
  const rows = mat.length,
    cols = mat[0].length,
    w = Math.max(300, cols * 75 + 85),
    h = rows * 76 + 75,
    point = ([r, c]) => [52 + c * 75, 52 + r * 76];
  return pbSvg(w, h, pbT('Ma trận và các trạng thái DP', 'Matrix and DP states'), (options.edges ?? []).map(e => {
    const [a, b] = point(e.from),
      [c, d] = point(e.to);
    return `<path class="pb-edge ${e.cls ?? ''}" d="M${a} ${b} L${c} ${d}"/>`;
  }).join('') + Array.from({
    length: cols
  }, (_, c) => pbText(52 + c * 75, 15, options.colBest?.[c] === undefined ? 'c' + c : 'c' + c + ' · ' + options.colBest[c], 'small')).join('') + mat.map((row, r) => pbText(12, 57 + r * 76, 'r' + r, 'small') + row.map((value, c) => {
    const [a, b] = point([r, c]),
      o = options.cell?.(r, c) ?? {};
    return `<g class="pb-cell ${o.cls ?? ''}"><rect x="${a - 30}" y="${b - 26}" width="60" height="55" rx="8"/>${pbText(a, b + 1, value)}${o.sub !== undefined ? pbText(a, b + 20, o.sub, 'small') : ''}</g>`;
  }).join('') + (options.rowBest?.[r] !== undefined ? pbText(50 + cols * 75, 57 + r * 76, options.rowBest[r], 'small') : '')).join(''));
}
function pbTree(v) {
  const [n, edges, price, trips] = v.args,
    x = v.x,
    s = v.state,
    graph = Array.from({
      length: n
    }, () => []);
  for (const [a, b] of edges) {
    graph[a].push(b);
    graph[b].push(a);
  }
  const points = [],
    parents = Array(n).fill(-1);
  let leaf = 0,
    depth = 0;
  function place(a, p, d) {
    parents[a] = p;
    depth = Math.max(depth, d);
    const child = graph[a].filter(b => b !== p).map(b => place(b, a, d + 1)),
      left = child.length ? (child[0] + child.at(-1)) / 2 : 60 + leaf++ * 100;
    points[a] = [left, 55 + d * 106];
    return left;
  }
  place(0, -1, 0);
  const w = Math.max(320, leaf * 100 + 30),
    h = depth * 106 + 130,
    discount = new Set(x.discount ?? []),
    path = v.final ? s.history[pbState.trip]?.path ?? [] : s.phase === 'trips' ? x.path ?? [] : [],
    active = v.final ? pbState.node : x.vertex ?? x.node,
    route = new Set(path.slice(1).map((a, i) => [a, path[i]].sort((a, b) => a - b).join(',')));
  const tree = pbSvg(w, h, pbT('Đường đi, lượt ghé và nút giảm nửa', 'Trip paths, visit counts and discounted nodes'), edges.map(([a, b]) => {
    const [u, z] = points[a],
      [xx, yy] = points[b];
    return `<path class="pb-edge ${route.has([a, b].sort((a, b) => a - b).join(',')) ? 'active' : ''}" d="M${u} ${z} L${xx} ${yy}"/>`;
  }).join('') + points.map(([a, b], i) => `<g class="pb-node ${i === active ? 'current' : ''} ${discount.has(i) ? 'chosen' : ''} ${path.includes(i) ? 'on-path' : ''}" role="button" tabindex="0" data-pb-select-node="${i}" aria-label="${pbT('Xem nút', 'Inspect node')} ${i}"><circle cx="${a}" cy="${b}" r="24"/>${pbText(a, b + 6, i)}${pbText(a, b + 45, `${price[i]} × ${x.usage?.[i] ?? 0}`, 'small')}${discount.has(i) ? pbText(a + 26, b - 24, '½', 'badge') : ''}</g>`).join(''));
  const buttons = `<div class="pb-trips">${trips.map(([a, b], i) => `<button type="button" ${v.final ? `data-pb-trip="${i}"` : s.history[i] ? `data-pb-go="${s.history[i].step}"` : 'disabled'} class="${v.final && i === pbState.trip || !v.final && x.trip_index === i ? 'current' : ''}"><small>#${i}</small>${a} → ${b}</button>`).join('')}</div>`;
  const node = v.final ? pbState.node ?? 0 : x.node,
    done = s.done.includes(node),
    tuple = v.final || done ? x.cost?.[node] : null,
    full = e => pbE(e),
    costs = s.phase !== 'trips' && (x.full !== undefined || tuple) ? pbCard(`${v.final ? pbT('Xem nút', 'Inspect node') : pbT('Nút đang xử lý', 'Current node')} ${node ?? 0}`, `<div class="pb-two"><div><small>${pbT('Giữ giá', 'Full price')}</small><b>${full(tuple?.[0] ?? x.full)}</b><span>+ min(child)</span></div><div class="discount"><small>½ ${pbT('Giảm nửa', 'Half price')}</small><b>${full(tuple?.[1] ?? x.half)}</b><span>🔒 child full</span></div></div>${s.combine && !v.final ? pbEq(`child ${s.combine.child}: min(${s.combine.full}, ${s.combine.half}) / 🔒 ${s.combine.full}`) : ''}`) : '';
  const receipt = v.final ? pbCard(pbT('Chi phí sau giảm', 'Cost after discounts'), `<div class="pb-receipt">${price.map((p, i) => `<div class="${discount.has(i) ? 'good' : ''}"><span>#${i} ${discount.has(i) ? '½' : ''}</span><span>${x.usage[i]} × ${discount.has(i) ? p / 2 : p}</span><b>${x.usage[i] * (discount.has(i) ? p / 2 : p)}</b></div>`).join('')}<div><strong>Σ</strong><b>${v.answer}</b></div></div>`) : '';
  return buttons + tree + `<div class="pb-legend"><span>→ ${pbT('chuyến đi', 'trip')}</span><span>½ ${pbT('không kề nhau', 'non-adjacent')}</span><span>price × usage</span></div>` + costs + receipt;
}
function pbHeroes(v) {
  const nums = v.x.nums ?? [...v.args[0]].sort((a, b) => a - b),
    s = v.state,
    x = v.x,
    i = s.current?.i,
    groups = [];
  if (i !== undefined) for (let mask = 0; mask < 2 ** i; mask++) {
    const indices = Array.from({
      length: i
    }, (_, j) => j).filter(j => mask >> j & 1);
    indices.push(i);
    groups.push({
      indices,
      min: nums[indices[0]],
      power: String(BigInt(nums[i]) ** 2n * BigInt(nums[indices[0]]))
    });
  }
  const prefix = s.current?.before ?? x.prefix ?? 0;
  return pbArray(nums, {
    node: j => ({
      cls: j === i ? 'current' : j < i ? 'chosen' : '',
      sub: j === i ? 'max' : j < i ? 'min ?' : ''
    })
  }) + pbEq(i === undefined ? 'min × max²' : `${nums[i]}² × (${nums[i]} + ${prefix}) ${s.current?.contribution !== undefined ? '≡ ' + s.current.contribution + ' (mod)' : ''}`) + `<div class="pb-groups">${groups.map(g => `<div><div>${g.indices.map(j => `<span class="${j === i ? 'maximum' : ''}"><small>#${j}</small>${nums[j]}</span>`).join('')}</div><b>${g.min} × ${nums[i]}² = ${g.power}</b></div>`).join('')}</div>` + pbCard('prefix → 2·prefix + value', `<div class="pb-two"><div><small>${pbT('Nhóm cũ: không lấy / lấy max mới', 'Old groups: exclude / include new max')}</small><b>2 × ${prefix}</b></div><div><small>${pbT('Nhóm một phần tử', 'Singleton')}</small><b>+ ${nums[i] ?? '?'}</b></div></div>`) + pbHistory(s.history, h => `<small>max=${h.value}</small><b>+ ${h.contribution}</b>`);
}
function pbMoves(v) {
  const mat = v.args[0],
    x = v.x,
    s = v.state,
    rows = mat.length,
    cols = mat[0].length,
    done = new Set(s.done.map(p => p.join(','))),
    path = [];
  if (v.final) {
    let row = 0;
    for (let r = 1; r < rows; r++) if (x.dp[r][0] > x.dp[row][0]) row = r;
    let col = 0;
    path.push([row, col]);
    while (x.dp[row][col] > 0) {
      const nr = [row - 1, row, row + 1].find(r => r >= 0 && r < rows && mat[r][col + 1] > mat[row][col] && x.dp[r][col + 1] === x.dp[row][col] - 1);
      if (nr === undefined) break;
      row = nr;
      col++;
      path.push([row, col]);
    }
  }
  const current = s.current,
    edges = v.final ? path.slice(1).map((p, i) => ({
      from: path[i],
      to: p,
      cls: 'active'
    })) : current ? [{
      from: [current.row, current.col],
      to: [current.neighbor, current.col + 1],
      cls: current.valid ? 'active' : 'bad'
    }] : [];
  return pbGrid(mat, {
    edges,
    cell: (r, c) => ({
      cls: path.some(p => p[0] === r && p[1] === c) ? 'chosen' : r === x.row && c === x.col ? 'current' : done.has(r + ',' + c) ? 'done' : '',
      sub: done.has(r + ',' + c) || r === x.row && c === x.col ? `dp ${x.dp?.[r]?.[c] ?? 0}` : '?'
    })
  }) + pbEq(v.final ? `${path.length} ${pbT('ô', 'cells')} − 1 = ${v.answer} ${pbT('bước', 'moves')}` : current ? `${mat[current.row][current.col]} ${current.valid ? '＜' : '≮'} ${mat[current.neighbor][current.col + 1]} · ${current.valid ? '✓' : '✕'}` : '↗ → ↘') + `<div class="pb-legend">${pbT('Tính DP từ phải sang trái · Đường đi bắt đầu ở cột 0', 'Compute DP right to left · Paths start in column 0')}</div>`;
}
function pbWords(v) {
  const [s, dict] = v.args,
    x = v.x,
    c = v.state.current,
    parts = [];
  if (v.final) {
    let end = s.length;
    while (end > 0) {
      const start = x.previous[end];
      parts.push({
        start,
        end,
        word: x.picked[end]
      });
      end = start;
    }
    parts.reverse();
  }
  return `<div class="pb-string">${[...s].map((ch, i) => `<span class="${c && i >= c.start && i < c.end ? 'current' : ''} ${v.final ? parts.find(p => i >= p.start && i < p.end)?.word ? 'chosen' : 'extra' : ''}"><small>${i}</small><b>${ch}</b></span>`).join('')}</div><div class="pb-dictionary">${dict.map(w => `<span class="${c?.word === w ? 'chosen' : ''}">${w}</span>`).join('')}</div>` + (c ? pbEq(`[${c.start},${c.end}) “${pbE(c.word)}” ${c.match === null ? '?' : c.match ? '✓' : '✕'}`) : '') + (x.dp ? pbCard('dp[end] · ' + pbT('ít ký tự thừa nhất', 'minimum extra characters'), pbTiles(x.dp, [x.end], 'end')) : '') + (v.final ? `<div class="pb-segments">${parts.map(p => `<span class="${p.word ? 'chosen' : 'extra'}">${s.slice(p.start, p.end)}<small>${p.word ? '✓' : '＋1'}</small></span>`).join('')}</div>` : '') + pbHistory(v.state.history, h => `<small>[${h.start},${h.end})</small><b>${h.word} ✓</b>`);
}
function pbFlips(v) {
  const original = v.args[0],
    x = v.x,
    s = v.state,
    i = x.i,
    c = s.current;
  const bits = (text, active = []) => `<div class="pb-string">${[...text].map((b, j) => `<span class="${active.includes(j) ? 'current' : ''} ${b === '1' ? 'one' : ''}"><small>${j}</small><b>${b}</b></span>`).join('')}</div>`;
  return pbCard(pbT('Chuỗi gốc', 'Original string'), bits(original, i === undefined ? [] : [i - 1, i])) + (i !== undefined ? `<div class="pb-two"><div class="${i <= original.length - i ? 'chosen' : ''}"><small>prefix [0,${i - 1}]</small><b>${i}</b></div><div class="${i > original.length - i ? 'chosen' : ''}"><small>suffix [${i},${original.length - 1}]</small><b>${original.length - i}</b></div></div>` : '') + pbCard(pbT('Sau các lần lật đã thực hiện', 'After recorded flips'), bits(s.bits, c ? Array.from({
    length: c.right - c.left + 1
  }, (_, j) => j + c.left) : [])) + pbHistory(s.history, h => `<small>[${h.left},${h.right}] ↺</small><b>+${h.price} → ${h.cost}</b>`) + pbEq(`Σ = ${x.cost ?? 0}${v.final ? ' · ' + pbT('mọi bit bằng nhau', 'all bits equal') : ''}`);
}
function pbIncreasing(v) {
  const mat = v.args[0],
    s = v.state,
    x = v.x,
    path = [];
  if (v.final) {
    let key = s.bestEnd;
    while (key !== null && key !== undefined) {
      const c = s.cells[key];
      path.unshift([c.row, c.col]);
      key = c.prev;
    }
  }
  const active = Number.isInteger(x.row) && Number.isInteger(x.col) ? [x.row, x.col] : null;
  return pbGrid(mat, {
    rowBest: x.row_best,
    colBest: x.col_best,
    edges: path.slice(1).map((p, i) => ({
      from: path[i],
      to: p,
      cls: 'active'
    })),
    cell: (r, c) => {
      const data = s.cells[r + ',' + c];
      return {
        cls: path.some(p => p[0] === r && p[1] === c) ? 'chosen' : active?.[0] === r && active?.[1] === c ? 'current' : data?.committed ? 'done' : data ? 'pending' : '',
        sub: data ? `${data.committed ? '✓' : '⌛'} ${data.length}` : '?'
      };
    }
  }) + pbEq(v.final ? `${v.answer} ${pbT('ô', 'cells')}` : x.value === undefined ? '↑ ↔ ↓' : `${pbT('Nhóm bằng nhau', 'Equal-value group')}: ${x.value} · ${s.phase === 'pending' ? '⌛ pending' : '✓ commit'}`) + (x.pending ? pbCard('pending · ' + pbT('tính hết rồi mới cập nhật', 'compute all before committing'), `<div class="pb-pending">${x.pending.map(([r, c, n]) => `<span>(${r},${c}) → <b>${n}</b></span>`).join('')}</div>`) : '') + pbEq(x.length === undefined ? '1 + max(row_best, col_best)' : `length = ${x.length}`);
}
function pbDigits(v) {
  const x = v.x,
    s = v.state,
    isSum = v.id === 2719,
    lower = v.args[0],
    upper = v.args[1],
    bound = x.bound ?? upper,
    stack = v.stack ?? [],
    digits = stack.slice(0, -1).map(frame => frame.digit).filter(Number.isInteger),
    position = x.position ?? 0,
    total = x.total ?? 0,
    previous = x.previous ?? -1,
    tight = x.tight,
    limit = x.limit;
  const examples = [];
  if (v.final) {
    for (let n = Number(lower); n <= Number(upper) && examples.length < 35; n++) {
      const chars = String(n).split('').map(Number);
      if (isSum ? chars.reduce((a, b) => a + b, 0) >= v.args[2] && chars.reduce((a, b) => a + b, 0) <= v.args[3] : chars.every((d, i) => !i || Math.abs(d - chars[i - 1]) === 1)) examples.push(n);
    }
  }
  return `<div class="pb-bound"><small>F(${bound})</small><div class="pb-string">${[...String(bound)].map((d, i) => `<span class="${i === position ? 'current' : ''}"><small>${i}</small><b>${d}</b></span>`).join('')}</div></div><div class="pb-digit-path">${digits.map(d => `<b>${d}</b>`).join('<span>→</span>')}${digits.length ? '<span>→</span>' : ''}<b>?</b><span>${tight === undefined ? '' : tight ? '🔒 tight' : '🔓 free'}</span></div><div class="pb-digit-options">${Array.from({
    length: 10
  }, (_, d) => `<span class="${d === x.digit ? 'current' : ''} ${limit !== undefined && d > limit ? 'blocked' : !isSum && x.started && Math.abs(d - previous) !== 1 ? 'blocked' : ''}">${d}</span>`).join('')}</div>` + pbEq(isSum ? `${v.args[2]} ≤ Σ digits ${x.total === undefined ? '' : `= ${total}`} ≤ ${v.args[3]}` : previous < 0 ? pbT('Bỏ qua số 0 ở đầu', 'Ignore leading zeros') : `|next − ${previous}| = 1`) + `<div class="pb-two"><div><small>F(${upper})</small><b>${pbE(x.upper)}</b></div><div><small>F(${lower} − 1)</small><b>${pbE(x.lower)}</b></div></div>` + (v.final ? pbEq(`${x.upper} − ${x.lower} ≡ ${v.answer} (mod 10⁹+7)`) + pbCard(pbT('Các số được đếm · tối đa 35 ví dụ', 'Counted numbers · up to 35 examples'), `<div class="pb-number-samples">${examples.map(n => `<span>${n}</span>`).join('') || '∅'}</div>`) : '') + `<details><summary>${s.history.length} ${pbT('trạng thái đã trả về', 'returned states')}</summary>${pbHistory(s.history.slice(-30), h => `<small>${h.bound} · pos ${h.position} · ${isSum ? 'Σ ' + h.total : 'prev ' + h.previous} · ${h.tight ? '🔒' : '🔓'}</small><b>${h.ways}</b>`)}</details>`;
}
function pbPermutations(v) {
  const nums = v.args[0],
    x = v.x,
    n = nums.length,
    mask = x.mask ?? 0,
    current = v.state.current,
    edges = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (nums[i] % nums[j] === 0 || nums[j] % nums[i] === 0) edges.push({
    from: i,
    to: j,
    cls: i === x.last && j === x.next_index || j === x.last && i === x.next_index ? 'active' : ''
  });
  const completions = [];
  if (v.final) {
    const walk = path => {
      if (completions.length >= 12) return;
      if (path.length === n) {
        completions.push(path);
        return;
      }
      for (let j = 0; j < n; j++) if (!path.includes(j) && (!path.length || nums[j] % nums[path.at(-1)] === 0 || nums[path.at(-1)] % nums[j] === 0)) walk([...path, j]);
    };
    walk([]);
  }
  return pbArray(nums, {
    edges,
    node: i => ({
      cls: i === x.last ? 'current' : mask >> i & 1 ? 'chosen' : '',
      sub: i === x.last ? 'last' : mask >> i & 1 ? '✓' : '',
      top: i === x.next_index ? 'next' : ''
    })
  }) + pbEq(`mask = ${mask.toString(2).padStart(n, '0')}₂ ${x.last === undefined ? '' : `· last #${x.last}`}`) + (current ? pbEq(`dp[${current.nextMask.toString(2).padStart(n, '0')}][${current.next}] ← +${current.ways} = ${current.after}`) : '') + (x.dp ? pbCard('dp[mask][last]', `<div class="pb-state-table">${x.dp.map((row, i) => row.some(Boolean) ? `<div class="${mask === i ? 'current' : ''}"><code>${i.toString(2).padStart(n, '0')}</code>${row.map((value, j) => `<span class="${j === x.last && mask === i ? 'chosen' : ''}"><small>#${j}</small>${value}</span>`).join('')}</div>` : '').join('')}</div>`) : '') + (v.final ? pbCard(pbT('Hoán vị hợp lệ · tối đa 12 ví dụ', 'Valid permutations · up to 12 examples'), `<div class="pb-permutations">${completions.map(p => `<div>${p.map(i => `<b>${nums[i]}</b>`).join('<span>→</span>')}</div>`).join('') || '∅'}</div>`) : '');
}
function pbPaint(v) {
  const [cost, time] = v.args,
    s = v.state,
    x = v.x,
    n = cost.length,
    plan = v.final ? s.plans[n] : s.current?.plan ?? [],
    selected = new Set(plan),
    free = cost.map((_, i) => i).filter(i => !selected.has(i));
  let assigned = 0;
  const schedule = plan.map(i => {
    const walls = free.slice(assigned, assigned + time[i]);
    assigned += walls.length;
    return {
      i,
      walls
    };
  });
  return `<div class="pb-jobs">${cost.map((c, i) => `<span class="${x.i === i ? 'current' : ''} ${selected.has(i) ? 'chosen' : ''}"><small>#${i}</small><b>▥ ${c}</b><small>1 + ${time[i]} free</small></span>`).join('')}</div>` + (x.dp ? pbCard('dp[covered] · ' + pbT('chi phí nhỏ nhất', 'minimum cost'), pbTiles(x.dp, [x.painted, x.destination], 'covered')) : '') + (s.current ? pbEq(`${s.current.from} + (1 + ${time[s.current.i]}) → ${s.current.to} · cost ${s.current.cost}`) : '') + (v.final ? pbCard(pbT('Lịch sơn hợp lệ', 'Valid painting schedule'), `<div class="pb-painters">${schedule.map(({
    i,
    walls
  }) => `<div><span class="pb-paid">▥ #${i}<b>${cost[i]}</b><small>time ${time[i]}</small></span><span>→</span><div>${walls.map(j => `<b class="pb-free">▥ #${j}<small>free</small></b>`).join('') || '<span>∅</span>'}</div></div>`).join('')}</div>`) + pbEq(`Σ cost = ${plan.map(i => cost[i]).join(' + ')} = ${v.answer}`) : '');
}
function pbBlocks(v) {
  const [x, y, z] = v.args,
    vars = v.x,
    pairs = vars.pairs,
    blocks = [];
  if (v.final) {
    if (y > x) blocks.push('BB');
    for (let j = 0; j < z; j++) blocks.push('AB');
    for (let j = 0; j < Math.min(x, y); j++) blocks.push('AA', 'BB');
    if (x > y) blocks.push('AA');
  }
  return `<div class="pb-block-bags">${[['AA', x], ['BB', y], ['AB', z]].map(([word, n]) => `<div><b>${word}</b><strong>× ${n}</strong><div>${Array.from({
    length: n
  }, () => `<span>${word}</span>`).join('')}</div></div>`).join('')}</div>` + (pairs === undefined ? '' : `<div class="pb-block-chain">${Array.from({
    length: pairs
  }, () => '<span>AA</span><span>BB</span>').join('')}</div>`) + pbEq(`2 × ${pairs ?? '?'} ${vars.extra === undefined ? '' : `+ ${vars.extra}`} + ${z} ${v.final ? '= ' + vars.blocks + ' blocks' : ''}`) + (v.final ? pbCard(pbT('Một cách ghép tối ưu', 'One optimal construction'), `<div class="pb-block-chain">${blocks.map(b => `<span>${b}</span>`).join('')}</div><div class="pb-legend">✓ AAA ✕ · BBB ✕ · ${blocks.length} × 2 = ${v.answer}</div>`) : '');
}
function pbConcat(v) {
  const words = v.args[0],
    x = v.x,
    s = v.state,
    c = s.current,
    useNext = !v.final && Object.keys(s.nextPlans).length > 0,
    plans = useNext ? s.nextPlans : s.plans,
    minimum = v.final ? v.answer : null;
  return `<div class="pb-dictionary">${words.map((w, i) => `<span class="${x.i === i ? 'current' : ''}"><small>#${i}</small>${w}</span>`).join('')}</div>` + (c ? pbCard(c.back ? pbT('Ghép vào cuối', 'Join at the back') : pbT('Ghép vào đầu', 'Join at the front'), `<div class="pb-join"><span>${pbE(c.back ? c.old : c.word)}</span><b>+</b><span>${pbE(c.back ? c.word : c.old)}</span><strong>→</strong><span class="chosen">${pbE(c.joined)}</span></div>${pbEq(`${c.old.length} + ${c.word.length} − ${c.overlap ? 1 : 0} = ${c.length}`)}`) : '') + pbCard(useNext ? 'next_dp[first, last]' : 'dp[first, last]', `<div class="pb-concat-states">${Object.entries(plans).map(([key, w]) => `<span class="${w.length === minimum ? 'chosen' : ''}"><small>${pbE(JSON.parse(key).join('…'))}</small><b>${pbE(w)}</b><strong>${w.length}</strong></span>`).join('') || `<span>${words[0]}</span>`}</div>`) + pbHistory(s.history, h => `<small>${pbT('Sau từ', 'After word')} #${h.i}</small><b>${Math.min(...Object.values(h.plans).map(w => w.length))}</b>`);
}
function pbCuts(v) {
  const nums = v.args[0],
    s = v.state,
    x = v.x,
    gaps = s.history,
    edges = gaps.map(g => ({
      from: g.left,
      to: g.right,
      cls: 'active',
      label: '× ' + g.gap
    }));
  return pbArray(nums, {
    edges,
    node: i => ({
      cls: nums[i] ? 'chosen' : i === x.i ? 'current' : '',
      sub: nums[i] ? '●' : ''
    }),
    height: 200
  }) + `<div class="pb-cut-gaps">${gaps.map(g => `<div><small>${g.left} ↔ ${g.right}</small><div>${Array.from({
    length: g.gap
  }, (_, i) => `<span>✂<small>${g.left + i}|${g.left + i + 1}</small></span>`).join('')}</div><b>${g.gap} ${pbT('chỗ cắt', 'cuts')}</b></div>`).join('')}</div>` + pbEq(v.final && v.answer === 0 ? pbT('Không có số 1 → 0 cách', 'No 1 → 0 ways') : `${gaps.map(g => g.gap).join(' × ') || '1'} ${v.final ? '= ' + v.answer : ''}`) + `<div class="pb-legend">${pbT('Mỗi cặp số 1 liên tiếp chọn đúng một chỗ cắt', 'Choose exactly one cut between each consecutive pair of ones')}</div>`;
}
function pbJumps(v) {
  const [nums, target] = v.args,
    x = v.x,
    s = v.state,
    c = s.current,
    path = v.final ? s.plans[nums.length - 1] ?? [] : [],
    edges = v.final ? path.slice(1).map((to, i) => ({
      from: path[i],
      to,
      cls: 'active'
    })) : c ? [{
      from: c.start,
      to: c.end,
      cls: c.valid ? 'active' : 'bad'
    }] : [];
  return pbArray(nums, {
    edges,
    node: i => ({
      cls: path.includes(i) ? 'chosen' : i === x.end ? 'current' : x.dp?.[i] === -1 ? 'unreachable' : '',
      sub: x.dp ? `dp ${x.dp[i]}` : '?'
    })
  }) + pbEq(c && !v.final ? `|${nums[c.end]} − ${nums[c.start]}| = ${Math.abs(nums[c.end] - nums[c.start])} ${c.valid ? '≤' : '>'} ${target}` : v.final ? path.length ? path.join(' → ') : pbT('Không tới được chỉ số cuối → −1', 'Last index unreachable → −1') : `|Δ| ≤ ${target}`);
}
function pbTwoArrays(v) {
  const arrays = v.args,
    x = v.x,
    s = v.state,
    i = x.i ?? 0,
    path = v.final ? s.best : [],
    w = Math.max(320, arrays[0].length * 72 + 65),
    point = ([r, c]) => [53 + c * 72, 64 + r * 105],
    edges = [];
  if (v.final) for (let j = 1; j < path.length; j++) edges.push({
    from: path[j - 1],
    to: path[j],
    valid: true
  });else if (i > 0) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) edges.push({
    from: [a, i - 1],
    to: [b, i],
    valid: arrays[b][i] >= arrays[a][i - 1]
  });
  return pbSvg(w, 250, pbT('Chọn một trong hai hàng tại mỗi chỉ số', 'Choose one of two rows at each index'), edges.map(e => {
    const [a, b] = point(e.from),
      [c, d] = point(e.to);
    return `<path class="pb-edge ${e.valid ? 'active' : 'bad'}" d="M${a + 25} ${b} L${c - 25} ${d}"/>`;
  }).join('') + arrays.map((row, r) => row.map((value, c) => {
    const [a, b] = point([r, c]);
    return `<g class="pb-node ${v.final && path.some(p => p[0] === r && p[1] === c) ? 'chosen' : !v.final && c === i ? 'current' : ''}"><rect x="${a - 25}" y="${b - 23}" width="50" height="46" rx="8"/>${pbText(a, b + 6, value)}${pbText(a, b + 42, c, 'small')}</g>`;
  }).join('')).join('')) + `<div class="pb-two"><div><small>end nums1</small><b>${pbE(x.a)}</b></div><div><small>end nums2</small><b>${pbE(x.b)}</b></div></div>` + pbEq(`best = ${x.best ?? 1}`) + (v.final ? pbEq(path.map(([r, c]) => arrays[r][c]).join(' ≤ ')) : '') + pbHistory(s.history, h => `<small>i=${h.i}</small><b>${h.a} / ${h.b}</b>`);
}
function pbParity(v) {
  const [nums, fee] = v.args,
    x = v.x,
    s = v.state,
    score = value => value === '−∞' ? -Infinity : Number(value),
    chosen = x.best ? score(x.best[0]) >= score(x.best[1]) ? 0 : 1 : nums[0] % 2,
    path = v.final ? s.plans[chosen] ?? [] : s.current ? s.plans[s.current.parity] ?? [] : [],
    edges = path.slice(1).map((to, i) => ({
      from: path[i],
      to,
      cls: 'active',
      label: nums[path[i]] % 2 !== nums[to] % 2 ? '−' + fee : ''
    }));
  return pbArray(nums, {
    edges,
    node: i => ({
      cls: path.includes(i) ? 'chosen' : i === x.i ? 'current' : '',
      sub: nums[i] % 2 ? pbT('lẻ', 'odd') : pbT('chẵn', 'even')
    })
  }) + `<div class="pb-two"><div><small>even</small><b>${pbE(x.best?.[0])}</b></div><div><small>odd</small><b>${pbE(x.best?.[1])}</b></div></div>` + (s.current ? pbEq(`${nums[s.current.i]} + max(${pbE(s.current.same)}, ${pbE(s.current.switch)}) = ${s.current.score}`) : pbEq(pbT('Bắt buộc lấy vị trí 0', 'Index 0 is mandatory'))) + pbHistory(s.history, h => `<small>#${h.i} ${h.parity ? 'odd' : 'even'}</small><b>${h.score}</b>`);
}
function pbPowers(v) {
  const [n, x] = v.args,
    vars = v.x,
    powers = vars.powers ?? [],
    samples = [];
  if (v.final) {
    const walk = (start, total, path) => {
      if (samples.length >= 12) return;
      if (total === n) {
        samples.push(path);
        return;
      }
      for (let i = start; i < powers.length && total + powers[i] <= n; i++) walk(i + 1, total + powers[i], [...path, i]);
    };
    walk(0, 0, []);
  }
  return `<div class="pb-power-cards">${powers.map((p, i) => `<span class="${p === vars.power ? 'current' : ''}"><small>${i + 1}<sup>${x}</sup></small><b>${p}</b></span>`).join('')}</div>` + (vars.dp ? pbCard('dp[sum] · ' + pbT('số cách', 'number of ways'), pbTiles(vars.dp, [vars.total, v.state.current?.from], 'sum')) : '') + (v.state.current ? pbEq(`dp[${v.state.current.total}] += dp[${v.state.current.from}] → ${v.state.current.ways}`) : pbEq(pbT('Mỗi luỹ thừa dùng tối đa một lần · cập nhật từ phải sang trái', 'Use each power once · update right to left'))) + (v.final ? pbCard(pbT('Các cách cộng · tối đa 12 ví dụ', 'Representations · up to 12 examples'), `<div class="pb-permutations">${samples.map(path => `<div>${path.map(i => `<b>${i + 1}<sup>${x}</sup></b>`).join('<span>+</span>')}<strong>= ${n}</strong></div>`).join('') || '∅'}</div>`) : '');
}
function pbReset(v) {
  const [a, b, limit] = v.args,
    x = v.x,
    s = v.state,
    t = v.final && v.answer >= 0 ? v.answer : x.seconds ?? 0,
    plan = s.plans[t] ?? [],
    when = new Map(plan.map((id, j) => [id, j + 1])),
    values = a.map((value, i) => when.has(i) ? (t - when.get(i)) * b[i] : value + t * b[i]);
  return `<div class="pb-jobs">${a.map((value, i) => `<span class="${x.index === i ? 'current' : ''}"><small>#${i}</small><b>${value}</b><small>+${b[i]}/s</small></span>`).join('')}</div>` + (x.jobs ? pbCard(pbT('Sắp xếp tốc độ tăng', 'Sort growth rates'), `<div class="pb-reset-order">${x.jobs.map(([growth, value, id]) => `<span>#${id}<b>+${growth}/s</b></span>`).join('')}</div>`) : '') + (x.dp ? pbCard('dp[t] · ' + pbT('giảm được nhiều nhất', 'maximum reduction'), pbTiles(x.dp, [x.seconds], 't')) : '') + pbHistory(s.history, h => `<small>t=${h.seconds}</small><b>${h.remaining} ${h.pass ? '≤' : '>'} ${limit} ${h.pass ? '✓' : '✕'}</b>`) + (v.final ? pbCard(pbT('Lịch reset ở thời điểm đang xét', 'Reset schedule at the inspected time'), `<div class="pb-reset-order">${plan.map((id, j) => `<span><small>t=${j + 1}</small><b>#${id} → 0</b></span>`).join('') || '∅'}</div>${pbArray(values, {
    node: i => ({
      cls: when.has(i) ? 'chosen' : '',
      sub: when.has(i) ? 'reset t=' + when.get(i) : 'no reset'
    })
  })}${pbEq(`Σ = ${values.reduce((p, c) => p + c, 0)} · x = ${limit}`)}`) : '');
}
function pbSplit(v) {
  const [nums, m] = v.args,
    c = v.state.current,
    pivot = c?.valid ? c.i : null,
    stages = [[[0, nums.length - 1]]];
  if (v.final && v.answer) {
    let l = 0,
      r = nums.length - 1,
      leaves = [];
    const add = () => stages.push([...leaves, [l, r]].sort((a, b) => a[0] - b[0]));
    if (nums.length <= 2) {
      if (nums.length === 2) stages.push([[0, 0], [1, 1]]);
    } else {
      while (l < pivot) {
        leaves.push([l, l]);
        l++;
        add();
      }
      while (r > pivot + 1) {
        leaves.push([r, r]);
        r--;
        add();
      }
      stages.push(nums.map((_, i) => [i, i]));
    }
  }
  const index = Math.min(pbState.stage, stages.length - 1),
    parts = stages[index];
  return pbArray(nums, {
    edges: c ? [{
      from: c.i,
      to: c.i + 1,
      cls: c.valid ? 'active' : 'bad',
      label: String(c.sum)
    }] : [],
    node: i => ({
      cls: pivot !== null && [pivot, pivot + 1].includes(i) ? 'chosen' : ''
    })
  }) + pbEq(nums.length <= 2 ? `n=${nums.length} ≤ 2 → ✓` : c ? `${nums[c.i]} + ${nums[c.i + 1]} = ${c.sum} ${c.valid ? '≥' : '<'} ${m}` : `pair sum ≥ ${m}`) + pbHistory(v.state.history, h => `<small>${h.i},${h.i + 1}</small><b>${h.sum} ${h.valid ? '✓' : '✕'}</b>`) + (v.final && v.answer ? pbCard(`${pbT('Kế hoạch tách', 'Splitting plan')} · ${index}/${stages.length - 1}`, `<div class="pb-segments">${parts.map(([l, r]) => `<span class="chosen">${nums.slice(l, r + 1).join(',')}<small>${l === r ? '1 item' : 'Σ=' + nums.slice(l, r + 1).reduce((a, b) => a + b, 0)} ✓</small></span>`).join('')}</div><div class="tp-actions"><button type="button" data-pb-stage="0">↺</button><button type="button" data-pb-stage="${Math.min(index + 1, stages.length - 1)}">${pbT('Tách tiếp', 'Next split')} →</button></div>`) : '');
}
function pbSumQueries(v) {
  const s = v.state,
    x = v.x,
    [nums1, nums2, queries] = v.args,
    q = queries[s.queryIndex],
    n = nums1.length,
    points = {},
    segments = {},
    edges = [];
  let leaves = 0,
    depth = 0;
  function place(node, lo, hi, d, pending) {
    const mid = Math.floor((lo + hi) / 2);
    let a;
    if (lo === hi) a = 45 + leaves++ * 70;else {
      const l = place(node * 2, lo, mid, d + 1, pending || Boolean(x.lazy?.[node])),
        r = place(node * 2 + 1, mid + 1, hi, d + 1, pending || Boolean(x.lazy?.[node]));
      a = (l + r) / 2;
      edges.push([node, node * 2], [node, node * 2 + 1]);
    }
    points[node] = [a, 48 + d * 87];
    segments[node] = {
      lo,
      hi,
      pending
    };
    depth = Math.max(depth, d);
    return a;
  }
  place(1, 0, n - 1, 0, false);
  const width = Math.max(320, leaves * 70 + 30),
    height = depth * 87 + 115;
  const tree = pbSvg(width, height, pbT('Cây đếm bit 1 và cờ lật chưa đẩy', 'One-count tree and pending flip flags'), edges.map(([a, b]) => `<path class="pb-edge ${s.active.includes(b) ? 'active' : ''}" d="M${points[a][0]} ${points[a][1] + 18} L${points[b][0]} ${points[b][1] - 18}"/>`).join('') + Object.entries(points).map(([id, [a, b]]) => {
    const node = Number(id),
      range = segments[node],
      ready = s.ready.includes(node),
      current = x.node === node && ['build', 'push', 'flip'].includes(v.scope);
    return `<g class="pb-node ${current ? 'current' : ''} ${range.pending ? 'sq2569-stale' : ''}"><rect x="${a - 24}" y="${b - 20}" width="48" height="40" rx="8"/>${pbText(a, b + 7, ready ? x.ones?.[node] : '?')}${pbText(a, b + 40, `[${range.lo},${range.hi}]`, 'small')}${pbText(a, b - 27, '#' + node, 'small')}${x.lazy?.[node] ? pbText(a + 28, b - 17, '↺', 'badge') : ''}</g>`;
  }).join(''));
  const timeline = `<div class="pb-trips">${queries.map(([kind, a, b], i) => {
    const past = s.history.find(h => h.index === i);
    return `<button type="button" ${past ? `data-pb-go="${past.step}"` : 'disabled'} class="${s.queryIndex === i ? 'current' : ''}"><small>#${i}</small>${kind === 1 ? `↺ [${a},${b}]` : kind === 2 ? `+ ${a}·ones` : 'Σ ?'}</button>`;
  }).join('')}</div>`;
  const ones = x.ones?.[1],
    total = x.total;
  return timeline + pbCard('nums1', pbTiles(s.bits, q?.[0] === 1 ? Array.from({
    length: q[2] - q[1] + 1
  }, (_, i) => q[1] + i) : [])) + tree + `<div class="pb-legend"><span>↺ ${pbT('chưa đẩy lệnh lật xuống con', 'flip pending on children')}</span><span>${pbT('Ô mờ: con còn giữ số đếm cũ', 'Dim node: child stores an older count')}</span></div><div class="pb-two"><div><small>ones[1]</small><b>${pbE(ones)}</b></div><div><small>total</small><b>${pbE(total)}</b></div></div>` + (q?.[0] === 2 ? pbEq(`total += ${q[1]} × ${ones ?? '?'} = +${q[1] * (ones ?? 0)}`) : q?.[0] === 1 ? pbEq(`${pbT('Lật đoạn', 'Flip range')} [${q[1]},${q[2]}] · count → length − count`) : '') + pbCard(pbT('nums2 tương đương · code chỉ giữ tổng', 'Equivalent nums2 · code stores its total'), pbTiles(s.values)) + (x.answer ? pbEq('answer = [' + x.answer.join(', ') + ']') : '');
}
const PB_DRAW = {
  2569: pbSumQueries,
  2646: pbTree,
  2681: pbHeroes,
  2684: pbMoves,
  2707: pbWords,
  2712: pbFlips,
  2713: pbIncreasing,
  2719: pbDigits,
  2741: pbPermutations,
  2742: pbPaint,
  2745: pbBlocks,
  2746: pbConcat,
  2750: pbCuts,
  2770: pbJumps,
  2771: pbTwoArrays,
  2786: pbParity,
  2787: pbPowers,
  2801: pbDigits,
  2809: pbReset,
  2811: pbSplit
};
const PB_TITLES = {
  2569: ['Lật một đoạn, đếm bao nhiêu bit 1?', 'Flip a range, count the ones'],
  2646: ['Giảm giá ở nút nào?', 'Which nodes should get half price?'],
  2681: ['Mỗi anh hùng làm max một lượt', 'Each hero takes a turn as maximum'],
  2684: ['Ba hướng sang cột tiếp', 'Three moves to the next column'],
  2707: ['Từ nào khớp, chữ nào thừa?', 'Which words fit, which letters remain?'],
  2712: ['Lật bên ngắn hơn', 'Flip the shorter side'],
  2713: ['Cùng hàng/cột → số lớn hơn', 'Same row/column → larger value'],
  2719: ['Đi từng chữ số, giữ tổng hợp lệ', 'Build digits with a valid sum'],
  2741: ['Nối các số chia hết cho nhau', 'Join divisible numbers'],
  2742: ['Trả phí một, thêm lượt sơn miễn phí', 'Pay for one, gain free painting time'],
  2745: ['AA ↔ BB, thêm AB', 'AA ↔ BB, plus AB'],
  2746: ['Ghép đầu hay ghép cuối?', 'Join at the front or back?'],
  2750: ['Cắt giữa hai số 1', 'Cut between consecutive ones'],
  2770: ['Nhảy xa, đếm nhiều bước', 'Reach the end with more jumps'],
  2771: ['Chọn một số ở mỗi cột', 'Choose one value per column'],
  2786: ['Cùng parity hay trả phí đổi?', 'Keep parity or pay to switch?'],
  2787: ['Mỗi luỹ thừa dùng một lần', 'Use each power once'],
  2801: ['Hai chữ số kề nhau chênh 1', 'Adjacent digits differ by one'],
  2809: ['Reset số tăng nhanh vào lúc nào?', 'When should fast-growing values reset?'],
  2811: ['Giữ cặp tốt, tách hai bên', 'Keep a good pair, peel the ends']
};
const PB_PRESETS = {
  2569: [[[1, 0, 1], [0, 0, 0], [[1, 1, 1], [2, 1, 0], [3, 0, 0]]], [[1], [5], [[2, 0, 0], [3, 0, 0]]], [[1, 0, 0, 1], [2, 1, 3, 4], [[1, 0, 3], [2, 3, 0], [1, 1, 2], [2, 5, 0], [3, 0, 0]]], [[0, 1, 0], [1, 1, 1], [[1, 0, 2], [1, 0, 2], [2, 2, 0], [3, 0, 0]]]],
  2646: [[4, [[0, 1], [1, 2], [1, 3]], [2, 2, 10, 6], [[0, 3], [2, 1], [2, 3]]], [2, [[0, 1]], [2, 2], [[0, 0]]], [4, [[0, 1], [0, 2], [0, 3]], [40, 6, 6, 6], [[1, 2], [2, 3], [1, 3]]], [1, [], [8], [[0, 0], [0, 0]]]],
  2681: [[2, 1, 4], [1, 1, 1], [3], [1, 2, 3, 4]],
  2684: [[[2, 4, 3, 5], [5, 4, 9, 3], [3, 4, 2, 11], [10, 9, 13, 15]], [[3, 2, 4], [2, 1, 9], [1, 1, 7]], [[1, 2, 3], [1, 1, 1]]],
  2707: [['leetscode', ['leet', 'code', 'leetcode']], ['sayhelloworld', ['hello', 'world']], ['aaaa', ['a', 'aa']], ['abc', ['xyz']]],
  2712: ['0011', '010101', '1111', '100001'],
  2713: [[[3, 1], [3, 4]], [[1, 1], [1, 1]], [[3, 1, 6], [-9, 5, 7]]],
  2719: [['1', '12', 1, 8], ['1', '5', 1, 5], ['90', '125', 1, 9]],
  2741: [[2, 3, 6], [1, 4, 3], [2, 3], [1, 2, 4, 8]],
  2742: [[[1, 2, 3, 2], [1, 2, 3, 2]], [[2, 3, 4, 2], [1, 1, 1, 1]], [[9, 1, 8], [1, 5, 1]]],
  2745: [[2, 5, 1], [3, 2, 2], [2, 2, 2]],
  2746: [['aa', 'ab', 'bc'], ['ab', 'b'], ['aaa', 'c', 'aba'], ['ab', 'ca', 'dd']],
  2750: [[0, 1, 0, 0, 1], [0, 1, 0], [0, 0, 0], [1, 0, 1, 0, 0, 1]],
  2770: [[[1, 3, 6, 4, 1, 2], 2], [[1, 3, 6, 4, 1, 2], 3], [[1, 3, 6, 4, 1, 2], 0]],
  2771: [[[2, 3, 1], [1, 2, 1]], [[1, 3, 2, 1], [2, 2, 3, 4]], [[1, 1], [2, 2]]],
  2786: [[[2, 3, 6, 1, 9, 2], 5], [[2, 4, 6, 8], 3], [[1, 2], 100]],
  2787: [[10, 2], [4, 1], [1, 5], [17, 2]],
  2801: [['1', '11'], ['90', '101'], ['10', '15']],
  2809: [[[1, 2, 3], [1, 2, 3], 4], [[1, 2, 3], [3, 3, 3], 4], [[1, 2], [0, 0], 3]],
  2811: [[[2, 2, 1], 4], [[2, 1, 3], 5], [[2, 3, 3, 2, 3], 6], [[1, 1], 200]]
};
function renderDpTreePictureBatch(step) {
  const v = step.pictureBatchView,
    host = $('treeView'),
    key = JSON.stringify([v.id, v.args]);
  if (pbState.key !== key) Object.assign(pbState, {
    key,
    trip: 0,
    node: null,
    stage: 0
  });
  host.innerHTML = `<section class="tp-viz lp-viz dpx-viz pb-viz" data-lesson="${v.id}" data-source-line="${v.line}"><header class="tp-head"><div><small>LEETCODE ${v.id}</small><h2>${pbT(...PB_TITLES[v.id])}</h2></div><div class="tp-total"><strong>${v.final ? pbE(Array.isArray(v.answer) ? JSON.stringify(v.answer) : v.answer) : '?'}</strong><span>${v.final ? pbT('Kết quả', 'Result') : pbT('Đang chạy', 'Running')}</span></div></header>${PB_DRAW[v.id](v)}<div class="tp-debug"><header><b>${pbT('Dòng', 'Line')} ${v.line}</b><small>${pbE(v.scope)}</small></header><div><code>${pbE(v.source)}</code>${v.condition === null ? '' : `<b class="${v.condition ? 'tp-good' : 'tp-bad'}">${v.condition ? 'True' : 'False'}</b>`}</div></div><nav class="tp-actions">${[['reset', pbT('Làm lại', 'Restart')], ['line', pbT('Dòng tiếp', 'Next line') + ' <kbd>F10</kbd>'], ['update', pbT('Thay đổi tiếp', 'Next change')], ['last', pbT('Kết quả', 'Result')]].map(([a, label]) => `<button type="button" data-pb-nav="${a}">${label}</button>`).join('')}</nav><nav class="tp-presets">${PB_PRESETS[v.id].map((_, i) => `<button type="button" data-pb-preset="${i}">${pbT('Ví dụ', 'Example')} ${i + 1}</button>`).join('')}</nav></section>`;
  const go = index => {
    stopPlay();
    stepIndex = Math.min(index, steps.length - 1);
    renderStep();
  };
  host.querySelectorAll('[data-pb-go]').forEach(b => b.addEventListener('click', () => go(Number(b.dataset.pbGo))));
  host.querySelectorAll('[data-pb-nav]').forEach(b => b.addEventListener('click', () => {
    const a = b.dataset.pbNav,
      next = steps.findIndex((s, j) => j > stepIndex && s.pictureBatchView?.update);
    go(a === 'reset' ? 0 : a === 'line' ? stepIndex + 1 : a === 'last' || next < 0 ? steps.length - 1 : next);
  }));
  host.querySelectorAll('[data-pb-preset]').forEach(b => b.addEventListener('click', () => {
    stopPlay();
    const args = PB_PRESETS[v.id][Number(b.dataset.pbPreset)];
    let input = args,
      params = {};
    if (v.id === 2569) {
      input = args[0];
      params = {
        nums2: args[1].join(','),
        queries: JSON.stringify(args[2])
      };
    }
    if (v.id === 2646) {
      input = args[1];
      params = {
        price: JSON.stringify(args[2]),
        trips: JSON.stringify(args[3])
      };
    }
    if (v.id === 2742) {
      input = args[0];
      params = {
        time: args[1].join(',')
      };
    }
    if (v.id === 2771) {
      input = args[0];
      params = {
        nums2: args[1].join(',')
      };
    }
    if (v.id === 2787) {
      input = args[0];
      params = {
        x: args[1]
      };
    }
    $('arrInput').value = JSON.stringify(input);
    for (const [k, val] of Object.entries(params)) $('param-' + k).value = val;
    runViz();
  }));
  host.querySelectorAll('[data-pb-trip]').forEach(b => b.addEventListener('click', () => {
    stopPlay();
    pbState.trip = Number(b.dataset.pbTrip);
    renderStep();
  }));
  host.querySelectorAll('[data-pb-select-node]').forEach(b => {
    const action = () => {
      if (!v.final) return;
      stopPlay();
      pbState.node = Number(b.dataset.pbSelectNode);
      renderStep();
    };
    b.addEventListener('click', action);
    b.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        action();
      }
    });
  });
  host.querySelectorAll('[data-pb-stage]').forEach(b => b.addEventListener('click', () => {
    stopPlay();
    pbState.stage = Number(b.dataset.pbStage);
    renderStep();
  }));
}
