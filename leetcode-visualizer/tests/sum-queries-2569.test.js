'use strict';

const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  vm = require('node:vm'),
  {
    spawnSync
  } = require('node:child_process');
const p = require('../problems/sum-queries-2569')[2569],
  {
    SUPPORTED
  } = require('../problems'),
  python = '/opt/homebrew/bin/python3',
  j = JSON.stringify,
  cache = new Map();
const host = {
    innerHTML: '',
    querySelectorAll: () => []
  },
  ctx = vm.createContext({
    lang: 'vi',
    $: () => host,
    escapeHtml: x => String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
  });
vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-dp-tree-picture-batch.js'), 'utf8'), ctx);
const cases = JSON.parse(vm.runInContext('JSON.stringify(PB_PRESETS[2569])', ctx));
cases.push([[0, 0], [9, 8], [[2, 1000000, 0], [3, 0, 0], [1, 0, 1], [2, 2, 0], [3, 0, 0]]], [[1], [7], [[1, 0, 0], [1, 0, 0], [2, 5, 0], [3, 0, 0]]], [[1, 0], [0, 2], [[1, 0, 1], [2, 3, 0]]]);
function naive([first, second, queries]) {
  const bits = first.slice(),
    values = second.slice(),
    answer = [],
    history = [];
  for (const [k, a, b] of queries) {
    if (k === 1) for (let i = a; i <= b; i++) bits[i] ^= 1;
    if (k === 2) for (let i = 0; i < bits.length; i++) values[i] += a * bits[i];
    if (k === 3) answer.push(values.reduce((sum, v) => sum + v, 0));
    history.push({
      bits: bits.slice(),
      values: values.slice(),
      total: values.reduce((sum, v) => sum + v, 0)
    });
  }
  return {
    answer,
    history
  };
}
const run = a => {
  const key = j(a);
  if (!cache.has(key)) cache.set(key, p.builder(key));
  return cache.get(key);
};
test('2569 registers its real Python source and agrees with naive array operations, including repeats and no outputs', () => {
  assert.equal(SUPPORTED[2569], p);
  assert.equal(p.liveEditorDisabled, false);
  assert.equal(p.debugMode, 'line-by-line');
  assert.deepEqual(p.builder(p.defaultInput).answer, [3]);
  const inputs = [...cases];
  let seed = 13;
  const rand = n => (seed = seed * 48271 % 2147483647) % n;
  for (let t = 0; t < 60; t++) {
    const n = 1 + rand(7),
      a = Array.from({
        length: n
      }, () => rand(2)),
      b = Array.from({
        length: n
      }, () => rand(20)),
      q = [];
    for (let i = 0; i < 8; i++) {
      const kind = 1 + rand(3),
        l = rand(n);
      q.push(kind === 1 ? [1, l, l + rand(n - l)] : kind === 2 ? [2, rand(11), 0] : [3, 0, 0]);
    }
    inputs.push([a, b, q]);
  }
  const r = spawnSync(python, ['-c', "import json,sys\np=json.load(sys.stdin);ns={};exec(p['code'],ns)\nprint(json.dumps([ns['Solution']().handleQuery(*a) for a in p['cases']]))"], {
    input: j({
      code: p.code.join('\n'),
      cases: inputs
    }),
    encoding: 'utf8'
  });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), inputs.map(a => naive(a).answer));
  for (const a of cases) {
    const result = run(a);
    assert.deepEqual(result.answer, naive(a).answer);
    assert.equal(result.steps.filter(s => s.final).length, 1);
    assert.ok(result.steps.at(-1).final);
  }
});
test('logical bits and conceptual nums2 match stored root counts and lazy descendants at completed queries', () => {
  let sawPending = false;
  for (const args of cases) {
    const result = run(args),
      expected = naive(args);
    for (const step of result.steps) {
      const v = step.pictureBatchView;
      if (!v.final) assert.equal(v.answer, null);
      assert.equal(v.source, p.code[v.line - 1].trim());
      if (v.x.lazy?.some(Boolean)) sawPending = true;
      if (!['flip(1, 0, n - 1, a, b)', 'total += a * ones[1]', 'answer.append(total)'].includes(v.source)) continue;
      const at = v.state.queryIndex,
        ref = expected.history[at],
        x = v.x;
      assert.deepEqual(v.state.bits, ref.bits);
      assert.deepEqual(v.state.values, ref.values);
      assert.equal(x.total, ref.total);
      assert.equal(x.ones[1], ref.bits.reduce((s, b) => s + b, 0));
      function check(node, lo, hi, carry) {
        if (lo === hi) {
          assert.equal(x.ones[node] ^ (carry ? 1 : 0), ref.bits[lo]);
          return;
        }
        const mid = lo + hi >> 1,
          raw = x.ones[node * 2] + x.ones[node * 2 + 1];
        assert.equal(x.ones[node], x.lazy[node] ? hi - lo + 1 - raw : raw);
        check(node * 2, lo, mid, carry !== x.lazy[node]);
        check(node * 2 + 1, mid + 1, hi, carry !== x.lazy[node]);
      }
      check(1, 0, args[0].length - 1, false);
      assert.equal(v.state.history.length, at + 1);
    }
  }
  assert.ok(sawPending);
});
test('every line, local, branch and scope matches standalone CPython, including deferred pushes', () => {
  const payload = cases.map(a => ({
    code: p.code.join('\n'),
    method: 'handleQuery',
    args: a,
    maxEvents: 16000,
    failOnTruncate: true
  }));
  const r = spawnSync(python, ['-c', "import json,sys,runpy\nf=runpy.run_path('problems/picture-trace.py')['picture_trace']\nprint(json.dumps([json.loads(f(p)) for p in json.load(sys.stdin)]))"], {
    input: j(payload),
    encoding: 'utf8',
    maxBuffer: 32e6
  });
  assert.equal(r.status, 0, r.stderr);
  JSON.parse(r.stdout).forEach((ref, i) => {
    const actual = run(cases[i]);
    assert.deepEqual(actual.answer, ref.answer);
    assert.deepEqual(actual.steps.map(s => ({
      line: s.codeLines[0],
      scope: s.pictureBatchView.scope,
      branch: s.pictureBatchView.condition,
      locals: Object.fromEntries(s.vars.map(v => [v.name, v.value]))
    })), ref.events.map(e => ({
      line: e.line,
      scope: e.scope,
      branch: e.branch,
      locals: e.locals
    })));
  });
});
test('the tree, query history, both themes and bilingual reverse playback render valid immutable snapshots', () => {
  for (const a of cases) {
    const result = run(a),
      saved = j(result);
    for (const lang of ['vi', 'en']) {
      ctx.lang = lang;
      for (const step of [...result.steps].reverse()) {
        ctx.renderDpTreePictureBatch(step);
        assert.match(host.innerHTML, /data-lesson="2569"/);
        assert.match(host.innerHTML, new RegExp('data-source-line="' + step.codeLines[0] + '"'));
        assert.doesNotMatch(host.innerHTML, /undefined|NaN|Infinity|object Object/);
      }
    }
    assert.equal(j(result), saved);
  }
  const html = fs.readFileSync(require.resolve('../public/index.html'), 'utf8');
  for (const asset of ['dp-tree-picture-batch.css', 'renderer-dp-tree-picture-batch.js', 'trie-picture-ui.css', 'trie-picture-ui.js', 'dp-picture-refresh.css']) assert.match(html, new RegExp(asset.replaceAll('.', '\\.') + '[^>]+data-problem-ids="[^"]*\\b2569\\b'));
});
test('visual validation is strict while live code supports 100000 entries/queries and exact values above 2^53', () => {
  for (const a of [null, [], [[1], [0, 1], [[3, 0, 0]]], [[2], [1], [[3, 0, 0]]], [[1], [0], [[1, 0, 1]]], [[1], [0], [[2, 1, 1]]], [[1], [0], [[3, 1, 0]]], [[1], [0], []]]) assert.throws(() => p.builder(j(a)), /2569/);
  const n = 100000,
    first = Array(n).fill(1),
    second = Array(n).fill(0);
  second[0] = 1;
  const a = [first, second, [...Array.from({
      length: 99999
    }, () => [2, 1000000, 0]), [3, 0, 0]]],
    b = [first, second, [...Array.from({
      length: 99998
    }, (_, i) => [1, i, i]), [2, 7, 0], [3, 0, 0]]];
  assert.equal(p.liveArgs(j(a))[2].length, 100000);
  assert.throws(() => p.builder(j(a)), /2569/);
  const r = spawnSync(python, ['-c', "import json,sys\np=json.load(sys.stdin);ns={};exec(p['code'],ns)\nprint(json.dumps([[str(v) for v in ns['Solution']().handleQuery(*a)] for a in p['cases']]))"], {
    input: j({
      code: p.code.join('\n'),
      cases: [a, b]
    }),
    encoding: 'utf8',
    maxBuffer: 8e6
  });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), [[(1n + 100000n * 1000000n * 99999n).toString()], ['15']]);
});
