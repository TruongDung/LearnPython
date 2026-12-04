'use strict';

const base = require('./array-range-queries')[2569],
  {
    runTrace
  } = require('./wasm-picture-trace');
const bi = (vi, en) => ({
    vi,
    en
  }),
  clone = value => JSON.parse(JSON.stringify(value)),
  code = base.code;
function parse(input, params = {}, live = false) {
  const fail = () => {
    throw new RangeError('#2569: nums1/nums2 cùng độ dài, n ≤ ' + (live ? 100000 : 12) + ', queries ≤ ' + (live ? 100000 : 8) + '; [1,l,r], [2,p,0], [3,0,0] / matching arrays and valid queries required.');
  };
  const read = x => {
    if (typeof x !== 'string') return x === undefined ? null : clone(x);
    try {
      return JSON.parse(x);
    } catch (_) {
      return x;
    }
  };
  const list = x => {
    const a = read(x);
    return typeof a === 'string' && /^\d+(?:\s*,\s*\d+)*$/.test(a.trim()) ? a.split(',').map(Number) : a;
  };
  let a = read(input),
    nums1,
    nums2,
    queries;
  if (Array.isArray(a) && a.length === 3 && Array.isArray(a[0]) && Array.isArray(a[1]) && Array.isArray(a[2])) [nums1, nums2, queries] = a;else {
    nums1 = list(a);
    nums2 = list(params.nums2 ?? '0,0,0');
    queries = read(params.queries ?? '1,1,1;2,1,0;3,0,0');
    if (typeof queries === 'string') queries = queries.split(';').map(row => row.split(',').map(v => v.trim() ? Number(v) : NaN));
  }
  const integer = (v, l, r) => Number.isInteger(v) && v >= l && v <= r,
    n = nums1?.length;
  if (!Array.isArray(nums1) || !n || n > (live ? 100000 : 12) || !nums1.every(v => integer(v, 0, 1)) || !Array.isArray(nums2) || nums2.length !== n || !nums2.every(v => integer(v, 0, 1000000000)) || !Array.isArray(queries) || !queries.length || queries.length > (live ? 100000 : 8) || !queries.every(q => Array.isArray(q) && q.length === 3 && [1, 2, 3].includes(q[0]) && (q[0] === 1 ? integer(q[1], 0, n - 1) && integer(q[2], q[1], n - 1) : q[0] === 2 ? integer(q[1], 0, 1000000) && q[2] === 0 : q[1] === 0 && q[2] === 0))) fail();
  return [nums1, nums2, queries];
}
function builder(input, params = {}) {
  const args = parse(input, params),
    trace = runTrace({
      code: code.join('\n'),
      method: 'handleQuery',
      args: clone(args),
      maxEvents: 16000,
      failOnTruncate: true
    }),
    state = {
      history: [],
      queryIndex: -1,
      bits: [...args[0]],
      values: [...args[1]],
      nodes: {},
      ready: [],
      phase: 'build',
      active: []
    };
  const steps = trace.events.map((event, index) => {
    const x = clone({
        ...event.outer,
        ...event.locals
      }),
      source = code[event.line - 1].trim(),
      final = event.returning && event.scope === 'handleQuery';
    let update = false;
    if (['build', 'push', 'flip'].includes(event.scope)) {
      state.nodes[x.node] = {
        lo: x.lo,
        hi: x.hi
      };
      state.active = event.frames.filter(f => ['build', 'push', 'flip'].includes(f.name)).map(f => f.locals.node);
    } else state.active = [];
    if (source === 'ones[node] = nums1[lo]' || source === 'ones[node] = ones[2 * node] + ones[2 * node + 1]') {
      if (!state.ready.includes(x.node)) state.ready.push(x.node);
      update = true;
    }
    if (event.scope === 'flip' && source === 'ones[node] = (hi - lo + 1) - ones[node]') {
      for (let i = x.lo; i <= x.hi; i++) state.bits[i] ^= 1;
      update = true;
    }
    if (source === 'ones[child] = (b - a + 1) - ones[child]' || source === 'lazy[node] = not lazy[node]' || source === 'lazy[child] = not lazy[child]' || source === 'lazy[node] = False') update = true;
    if (source === 'build(1, 0, n - 1)') state.phase = 'queries';
    if (source === 'for kind, a, b in queries:' && event.branch) {
      state.queryIndex++;
      update = true;
    }
    const completed = source === 'flip(1, 0, n - 1, a, b)' || source === 'total += a * ones[1]' || source === 'answer.append(total)';
    if (source === 'total += a * ones[1]') for (let i = 0; i < state.values.length; i++) state.values[i] += x.a * state.bits[i];
    if (completed) {
      state.history.push({
        index: state.queryIndex,
        query: clone(args[2][state.queryIndex]),
        bits: [...state.bits],
        values: [...state.values],
        total: x.total,
        step: index
      });
      update = true;
    }
    const view = {
      id: 2569,
      args: clone(args),
      line: event.line,
      source,
      scope: event.scope,
      condition: event.branch,
      x,
      state: clone(state),
      final,
      answer: final ? trace.answer : null,
      update
    };
    return {
      arr: [],
      highlight: [],
      mark: [],
      codeLines: [event.line],
      title: bi('Dòng ' + event.line + ' · ' + source, 'Line ' + event.line + ' · ' + source),
      note: bi('', ''),
      vars: Object.entries(event.locals).map(([name, value]) => ({
        name,
        value
      })),
      final,
      pictureBatchView: view
    };
  });
  return {
    original: [...args[0]],
    answer: trace.answer,
    steps
  };
}
module.exports = {
  2569: {
    ...base,
    code,
    codeVi: undefined,
    codeEn: undefined,
    debugMode: 'line-by-line',
    sourceLanguage: 'python',
    liveEditorDisabled: false,
    inputKind: 'string',
    inputLabel: bi('nums1 · ≤ 12 bit', 'nums1 · up to 12 bits'),
    statement: bi('Lật đoạn nums1. Cộng p·nums1 vào nums2. Trả tổng nums2 khi gặp truy vấn loại 3.', 'Flip a range in nums1. Add p·nums1 to nums2. Report the sum of nums2 for type 3 queries.'),
    approach: [bi('Segment tree đếm bit 1; lazy lưu lệnh lật chưa đẩy xuống. Tổng nums2 tăng p × ones[1].', 'A segment tree counts ones; lazy stores flips pending on children. The nums2 total grows by p × ones[1].')],
    complexity: {
      time: 'O(n + q log n)',
      space: 'O(n)'
    },
    builder,
    liveArgs: (input, params) => parse(input, params, true)
  }
};
