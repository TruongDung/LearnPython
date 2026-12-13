let structureReplayFocus = {id: null, person: null};
function renderStructureReplay(step) {
  const v = step.structureReplay, host = $('treeView'), t = (vi, en) => lang === 'vi' ? vi : en;
  const e = value => escapeHtml(String(value ?? '—'));
  const python = value => value === true ? 'True' : value === false ? 'False' : Array.isArray(value) ? `[${value.map(python).join(', ')}]` : String(value ?? 'None');
  const names = {call: t('Gọi thao tác', 'Call'), check: t('Kiểm tra', 'Check'), locate: t('Tìm vị trí', 'Locate'), tail: t('Lấy phần tử cuối', 'Read tail'),
    replace: t('Lấp chỗ trống', 'Fill the hole'), map: t('Sửa vị trí', 'Update index'), pop: 'pop()', draw: t('Chọn ngẫu nhiên', 'Random draw'),
    append: 'append()', copy: t('Sao chép', 'Copy'), range: t('Vùng được chọn', 'Choice range'), swap: t('Đổi chỗ', 'Swap'), reset: 'reset()',
    return: '↩ return', step: 'Python', sort: t('Sắp xếp', 'Sort'), select: t('Chọn người', 'Select person'), insert: t('Chèn tại k', 'Insert at k'),
    idle: t('CPU nghỉ', 'CPU idle'), enqueue: t('Vào heap', 'Enqueue'), pick: t('Chọn task', 'Pick task'), run: t('CPU chạy', 'CPU runs'), record: 'order.append', done: '✓', cycle: '↻'};
  const later = event => steps.findIndex((s, i) => i > stepIndex && s.structureReplay?.event === event);
  const presets = {
    380: [[t('Lấp chỗ trống', 'Fill the hole'), 'insert 10 | insert 20 | insert 30 | remove 10 | getRandom'],
      [t('Xóa cuối', 'Remove tail'), 'insert 10 | insert 20 | remove 20 | getRandom'], [t('Trùng / thiếu', 'Duplicate / missing'), 'insert 1 | insert 1 | remove 9 | remove 1']],
    384: [[t('5 phần tử', '5 elements'), '1,2,3,4,5'], [t('2 phần tử', '2 elements'), '10,20'], [t('1 phần tử', '1 element'), '7']],
    406: [[t('Ví dụ mẫu', 'Example'), '[[7,0],[4,4],[7,1],[5,0],[6,1],[5,2]]'], [t('Cùng chiều cao', 'Equal heights'), '[[5,2],[5,0],[5,1]]'], [t('Cao = 0', 'Zero height'), '[[0,0],[2,0],[1,1]]']],
    1834: [[t('Ví dụ mẫu', 'Example'), '[[1,2],[2,4],[3,2],[4,1]]'], [t('Hòa thời gian', 'Tie by index'), '[[7,2],[7,2],[7,1]]'],
      [t('CPU không ngắt', 'No preemption'), '[[1,8],[2,1],[3,2]]'], [t('CPU nghỉ', 'Idle gap'), '[[2,2],[10,1]]']],
  }[v.id];
  const events = {380: ['replace', 'map', 'draw', 'return'], 384: ['draw', 'swap', 'reset'], 406: ['select', 'insert'], 1834: ['enqueue', 'pick', 'run']}[v.id];
  const controls = `<header><b>#${v.id}</b><small>${t('Dòng', 'Line')} ${v.line} · ${names[v.event] || v.event}</small></header><div class="sr-buttons">${presets.map(([label], i) => `<button type="button" data-sr-preset="${i}">${label}</button>`).join('')}</div><div class="sr-buttons">${events.map(event => `<button type="button" data-sr-event="${event}"${later(event) < 0 ? ' disabled' : ''}>${names[event]} →</button>`).join('')}</div>`;
  const cells = (array, opts = {}) => `<div class="sr-cells">${array.map((value, index) => `<span class="sr-cell ${opts.active?.includes(index) ? 'current' : ''} ${opts.fixed?.includes(index) ? 'good' : ''} ${opts.muted?.includes(index) ? 'muted' : ''}"><small>[${index}]</small><b>${e(value)}</b>${opts.labels?.[index] ? `<small>${e(opts.labels[index])}</small>` : ''}</span>`).join('') || '∅'}</div>`;
  const panel = (label, body, side = '') => `<section class="sr-panel"><header><b>${label}</b><small>${side}</small></header>${body}</section>`;
  let body = '';
  if (v.id === 380 || v.id === 384) {
    const opLabel = op => Array.isArray(op) ? `${op[0]}(${op.slice(1).join(',')})` : `${op}()`;
    body += panel(t('Các thao tác', 'Calls'), `<div class="sr-calls">${v.operations.map((op, i) => `<span class="${i === v.opIndex ? 'current' : i < v.opIndex ? 'good' : ''}">${e(opLabel(op))}</span>`).join('')}</div>`, `seed = ${v.seed}`);
    if (v.id === 384) body += panel(t('Mảng gốc', 'Original'), cells(v.original), t('reset() khôi phục bản sao', 'reset() returns a copy'));
    const fixed = v.id === 384 ? v.fixed : [];
    const labels = v.values.map((_, i) => v.id === 384 ? i === v.i ? 'i' : i === v.j ? 'j' : fixed.includes(i) ? '✓' : '' : i === v.i ? 'i' : i === v.j ? 'last' : '');
    body += panel(v.id === 380 ? 'self.values' : 'values', cells(v.values, {active: [v.i, v.j], fixed, labels}));
    if (v.id === 380) {
      if (v.move && ['replace', 'map', 'pop', 'return'].includes(v.event) && v.scope === 'remove') {
        body += `<div class="sr-equation"><b>[${v.move.from}]</b><span>→</span><b>[${v.move.to}]</b><span>${e(v.move.value)}</span></div>`;
      }
      body += panel('self.index[value] → position', `<div class="sr-map">${v.mapping.map(([value, index]) => `<article class="${value === v.val || index === v.i ? 'current' : ''}"><b>${e(value)}</b><span>→ [${index}]</span></article>`).join('') || '∅'}</div>`);
      if (v.event === 'draw' || v.scope === 'getRandom') body += `<div class="sr-equation"><span>0 ≤ i &lt; ${v.values.length}</span><b>i = ${e(v.i)}</b><span>→ ${e(v.values[v.i])}</span><small>P = 1/${v.values.length}</small></div>`;
      if (['replace', 'map', 'pop'].includes(v.event)) body += `<small>${t('Đang cập nhật mảng và bảng vị trí; hoàn tất khi return.', 'Array and map are being updated; both are consistent when the call returns.')}</small>`;
    } else {
      const eligible = v.i === null ? [] : v.values.map((_, i) => i).filter(i => i <= v.i);
      body += `<div class="sr-equation"><span>${t('Chọn đều', 'Uniform choice')}</span><b>j ∈ [0, ${v.i === null?'i':v.i}]</b><span>${v.j === null ? '…' : `j = ${v.j}`}</span></div>`;
      if (v.i !== null) body += cells(eligible.map(i => i), {labels: eligible.map(() => `1/${v.i + 1}`)});
      if (v.event === 'swap') body += `<div class="sr-equation"><b>values[${v.i}]</b><span>⇄</span><b>values[${v.j}]</b><small>${t('Vị trí i được cố định', 'Position i is fixed')}</small></div>`;
    }
    if (v.returned !== null && v.scope !== 'run') body += `<div class="sr-return">↩ ${e(python(v.returned))}</div>`;
    body += panel('answer', `<div class="sr-calls">${v.outputs.map(value => `<span>${e(python(value))}</span>`).join('') || '∅'}</div>`);
  } else if (v.id === 406) {
    if (structureReplayFocus.id !== 406) structureReplayFocus = {id: 406, person: null};
    const person = structureReplayFocus.person === null ? v.selected : v.queue[structureReplayFocus.person];
    const personIndex = person ? v.queue.findIndex(p => p[0] === person[0] && p[1] === person[1]) : -1;
    const max = Math.max(1, ...v.sorted.map(p => p[0]));
    const people = (array, selectable = false) => `<div class="sr-people">${array.map(([h, k], i) => {
      const counted = personIndex >= 0 && selectable && i < personIndex && h >= person[0];
      const current = person && person[0] === h && person[1] === k;
      const height = 32 + 65 * h / max;
      return `<${selectable ? 'button type="button"' : 'article'} class="sr-person ${current ? 'current' : ''} ${counted ? 'good' : ''}"${selectable ? ` data-sr-person="${i}"` : ''}><small>[${i}]</small><div class="sr-person-shape" style="height:${height}px"><svg viewBox="0 0 36 80" preserveAspectRatio="none"><circle cx="18" cy="9" r="7"/><path d="M18 18V48M4 32L18 20L32 32M18 48L6 76M18 48L30 76"/></svg></div><b>${h}</b><small>k=${k}</small><span>${counted ? '●' : current ? '▼' : ''}</span></${selectable ? 'button' : 'article'}>`;
    }).join('') || '∅'}</div>`;
    body += panel('h ↓ · k ↑', people(v.sorted));
    if (v.selected) body += `<div class="sr-equation"><b>[${v.selected.join(', ')}]</b><span>→ queue.insert(</span><b>${v.selected[1]}</b><span>, …)</span></div>`;
    body += panel(t('Hàng hiện tại · bấm một người để đếm', 'Queue · click a person to count'), people(v.queue, true));
    if (personIndex >= 0) {
      const count = v.queue.slice(0, personIndex).filter(p => p[0] >= person[0]).length;
      body += `<div class="sr-equation"><b>${count}</b><span>${t('người cao ≥', 'people ≥')} ${person[0]}</span><b>k = ${person[1]} ${count === person[1] ? '✓' : '…'}</b></div>`;
    }
    if (v.shift.length) body += panel(t('Dịch sang phải', 'Shift right'), `<div class="sr-calls">${v.shift.map(s => `<span>[${s.person.join(',')}] : [${s.from}] → [${s.to}]</span>`).join('')}</div>`);
  } else {
    const pending = new Set(v.pending.slice(v.pointer).map(row => row[2]));
    const queued = new Set(v.heap.map(row => row[1]));
    body += panel(t('Task đến → heap → CPU', 'Arrival → heap → CPU'), `<div class="sr-task-list">${v.nodes.map(n => `<article class="${v.selected?.id === n.id ? 'current' : v.order.includes(n.id) ? 'good' : ''}"><b>T${n.id}</b><span>→ t=${n.arrival}</span><span>⌛ ${n.duration}</span><small>${v.selected?.id === n.id ? 'CPU' : v.order.includes(n.id) ? '✓' : queued.has(n.id) ? 'heap' : n.arrival <= v.time && pending.has(n.id) ? t('đã đến · chờ push', 'arrived · awaiting push') : t('chưa đến', 'future')}</small></article>`).join('')}</div>`);
    body += `<div class="sr-equation"><span>time</span><b>${v.time}</b>${v.selected ? `<span>CPU</span><b>T${v.selected.id}</b><small>[${v.selected.start}, ${v.selected.end ?? v.selected.start + v.selected.duration})</small>` : '<span>CPU ∅</span>'}</div>`;
    const heap = v.heap, width = Math.max(300, heap.length * 60), height = 50 + Math.ceil(Math.log2(heap.length + 1)) * 75;
    const pos = i => {const depth = Math.floor(Math.log2(i + 1)), slot = i - (2 ** depth - 1); return {x: (slot + .5) * width / 2 ** depth, y: 32 + depth * 75};};
    const heapEdges=heap.slice(1).map((_,i)=>{const p=pos(i+1),parent=pos(Math.floor(i/2));return`<path d="M${parent.x} ${parent.y}L${p.x} ${p.y}"/>`;}).join('');
    const graph = heap.length ? `<div class="sr-scroll"><svg viewBox="0 0 ${width} ${height}" style="min-width:${width}px;height:${Math.min(340,height)}px" role="img" aria-label="Min heap (processing time, index)">${heapEdges}${heap.map((row, i) => {
      const p = pos(i);
      return `<g class="${i === 0 ? 'good' : ''}"><rect x="${p.x - 30}" y="${p.y - 20}" width="60" height="40" rx="10"/><text x="${p.x}" y="${p.y - 2}" text-anchor="middle">T${row[1]}</text><text class="sr-heap-key" x="${p.x}" y="${p.y + 12}" text-anchor="middle">(${row[0]},${row[1]})</text></g>`;
    }).join('')}</svg></div>` : '<div class="sr-empty">∅</div>';
    body += panel(t('Heap thật · nhỏ nhất ở gốc', 'Actual heap · minimum at root'), graph, '(processing, index)');
    if (v.choice) body += `<div class="sr-equation"><span>heappop</span><b>(${v.choice.popped.join(', ')})</b><span>→ T${v.choice.popped[1]}</span></div>`;
    body += panel(t('Timeline CPU · không ngắt task', 'CPU timeline · no preemption'), `<div class="sr-timeline">${v.timeline.map(row => `<span class="${row.kind === 'idle' ? 'muted' : 'good'}"><small>${row.start} → ${row.end}</small><b>${row.kind === 'idle' ? '☾' : `T${row.id}`}</b></span>`).join('') || '∅'}</div>`, t('Ô không theo tỉ lệ', 'Tiles are not to scale'));
    body += panel('order', cells(v.order));
  }
  host.innerHTML = `<section class="sr-viz" data-sr-id="${v.id}">${controls}${body}${v.final ? '<div class="sr-complete">✓</div>' : ''}<code class="sr-source">${e(v.source)}</code></section>`;
  const jump = index => {if (index >= 0) {stepIndex = index; renderStep();}};
  host.querySelectorAll?.('button').forEach(button => button.addEventListener('keydown', event => {if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();}));
  host.querySelectorAll?.('[data-sr-preset]').forEach(button => button.addEventListener('click', () => {
    $('arrInput').value = presets[Number(button.dataset.srPreset)][1]; structureReplayFocus.person = null; runViz();
  }));
  host.querySelectorAll?.('[data-sr-event]').forEach(button => button.addEventListener('click', () => jump(later(button.dataset.srEvent))));
  host.querySelectorAll?.('[data-sr-person]').forEach(button => button.addEventListener('click', () => {structureReplayFocus = {id: 406, person: Number(button.dataset.srPerson)}; renderStep();}));
}
