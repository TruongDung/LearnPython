'use strict';

const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  vm = require('node:vm'),
  {
    spawnSync
  } = require('node:child_process');
const lessons = require('../problems/recent-4125-4129'),
  {
    SUPPORTED
  } = require('../problems'),
  python = '/opt/homebrew/bin/python3',
  json = x => JSON.stringify(x),
  build = (id, a) => lessons[id].builder(json(a));
const inputs = {
  4125: [[19, 18, 18, 18, 91], [7], [10, 1], [12, 21, 22], [18, 18, 18], [100, 1]],
  4126: [[3, 1], [3, 2], [7, 3], [8, 1], [8, 7], [24, 12]],
  4127: [[[1, 5, 9], [2, 3, 4], 4, 2], [[1, 3, 5], [2, 6, 3], 2, 2], [[1, 3, 5], [2, 3, 2], 2, 2], [[1], [9], 100, 2], [[1, 2, 9, 10], [8, 3, 4, 7], 4, 3], [[1, 5, 9, 13], [2, 3, 4, 1], 4, 1]],
  4128: [[[1, 2, 3, 4, 5], [[2, 0, 2], [1, 2, 6], [2, 1, 3], [2, 3, 4]]], [[10, 20], [[1, 0, 5], [1, 1, 15]]], [[2, 3, 3, 6], [[2, 0, 3], [2, 3, 3], [1, 3, 4], [2, 0, 3], [2, 1, 3]]], [[5], [[2, 0, 0], [1, 0, 2], [2, 0, 0], [1, 0, 2], [2, 0, 0]]]],
  4129: [[3, 1, 12], [4, 120, 128], [3, 30, 40], [5, 1, 100], [3, 1, 24], [3, 1, 160], [100, 1, 160]]
};
const cache = new Map(),
  run = (id, a) => {
    const key = id + json(a);
    if (!cache.has(key)) cache.set(key, build(id, a));
    return cache.get(key);
  };
function bruteBoards([pos, rev, gap, boost]) {
  let best = 0;
  for (let mask = 0; mask < 2 ** pos.length; mask++) {
    const cities = pos.map((_, i) => i).filter(i => mask >> i & 1);
    for (const digital of [null, ...cities]) {
      if (cities.some((a, i) => cities.slice(i + 1).some(b => pos[b] - pos[a] < (a === digital || b === digital ? 2 : 1) * gap))) continue;
      const total = cities.reduce((s, i) => s + rev[i] * (i === digital ? boost : 1), 0);
      best = Math.max(best, total);
    }
  }
  return best;
}
function bruteProducts(k, l, r) {
  const found = new Map();
  function dfs(path, product, start) {
    if (path.length === k) {
      if (product >= l && product <= r) found.set(product, path);
      return;
    }
    for (let f = start; product * f <= r; f++) {
      if (product * f ** (k - path.length) > r) break;
      dfs([...path, f], product * f, f + 1);
    }
  }
  dfs([], 1, 1);
  return found;
}
function naiveQuery([a, queries]) {
  const nums = a.slice(),
    out = [];
  for (const [t, l, r] of queries) if (t === 1) nums[l] = r;else out.push(nums.slice(l, r + 1).reduce((s, x, i) => s + (i + 1) * x, 0));
  return out;
}
function pow(a, n) {
  let r = 1n;
  while (n--) {
    r = r * BigInt(a) % 1000000007n;
  }
  return Number(r);
}
function pythonCases(id, cases) {
  const p = lessons[id],
    method = {
      4125: 'findMirrorException',
      4126: 'countValidStrings',
      4127: 'maxRevenue',
      4128: 'rangeWeightedSum',
      4129: 'countKProducts'
    }[id],
    r = spawnSync(python, ['-c', "import json,sys\np=json.load(sys.stdin);ns={};exec(p['code'],ns)\nprint(json.dumps([getattr(ns['Solution'](),p['method'])(*a) for a in p['cases']]))"], {
      input: json({
        code: p.code.join('\n'),
        method,
        cases: id === 4125 ? cases.map(a => [a]) : cases
      }),
      encoding: 'utf8',
      maxBuffer: 64e6
    });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}
test('five lessons register native line debuggers, final answers and official examples', () => {
  for (const [id, cases] of Object.entries(inputs)) {
    assert.equal(SUPPORTED[id], lessons[id]);
    assert.equal(lessons[id].debugMode, 'line-by-line');
    assert.equal(lessons[id].liveEditorDisabled, false);
    for (const a of cases) {
      const saved = json(a),
        r = run(id, a);
      assert.equal(json(a), saved);
      assert.equal(r.steps.filter(s => s.final).length, 1);
      assert.ok(r.steps.at(-1).final);
      assert.deepEqual(r.steps.at(-1).recent412xView.answer, r.answer);
      for (const s of r.steps) if (!s.final) assert.equal(s.recent412xView.answer, null);
    }
  }
  assert.equal(run(4125, inputs[4125][0]).answer, 18);
  assert.equal(run(4126, [3, 1]).answer, 16250);
  assert.equal(run(4126, [3, 2]).answer, 16900);
  assert.equal(run(4127, inputs[4127][0]).answer, 10);
  assert.equal(run(4127, inputs[4127][1]).answer, 12);
  assert.deepEqual(run(4128, inputs[4128][0]).answer, [14, 26, 14]);
  assert.deepEqual(run(4128, inputs[4128][1]).answer, []);
  assert.deepEqual(run(4128, inputs[4128][2]).answer, [41, 6, 33, 21]);
  assert.equal(run(4129, [3, 1, 12]).answer, 4);
  assert.equal(run(4129, [4, 120, 128]).answer, 3);
});
test('4125 handles leading zeros, duplicate values and every valid subset of 1..12', () => {
  const cases = [];
  for (let mask = 1; mask < 2 ** 12; mask++) {
    const a = Array.from({
        length: 12
      }, (_, i) => i + 1).filter((_, i) => mask >> i & 1),
      set = new Set(a),
      bad = a.filter(n => !set.has(Number(String(n).split('').reverse().join(''))));
    if (bad.length <= 1) cases.push(a);
  }
  const actual = pythonCases(4125, cases);
  actual.forEach((v, i) => {
    const a = cases[i],
      set = new Set(a);
    assert.equal(v, a.find(n => !set.has(Number(String(n).split('').reverse().join('')))) ?? -1);
  });
  for (const a of inputs[4125]) for (const step of run(4125, a).steps) {
    const v = step.recent412xView;
    v.state.history.forEach(h => assert.equal(h.found, a.includes(h.reverse)));
  }
});
test('4126 equals exhaustive 26-letter enumeration for n=3 and chain multiplication through n=24', () => {
  for (const k of [1, 2]) {
    let count = 0;
    for (let a = 0; a < 26; a++) for (let b = 0; b < 26; b++) for (let c = 0; c < 26; c++) {
      const s = [a, b, c];
      if (s.every((x, i) => i + k >= 3 || x !== s[i + k])) count++;
    }
    assert.equal(run(4126, [3, k]).answer, count);
  }
  const cases = [];
  for (let n = 2; n <= 24; n++) for (let k = 1; k < n; k++) cases.push([n, k]);
  const results = pythonCases(4126, cases);
  results.forEach((answer, i) => {
    const [n, k] = cases[i];
    let product = 1n;
    for (let root = 0; root < k; root++) for (let j = root; j < n; j += k) product = product * BigInt(j === root ? 26 : 25) % 1000000007n;
    assert.equal(answer, Number(product));
  });
  assert.equal(pythonCases(4126, [[100000, 99999]])[0], Number(BigInt(pow(26, 99999)) * 25n % 1000000007n));
});
test('4127 agrees with exhaustive subset and digital selection, and each witness obeys both distance rules', () => {
  const cases = [];
  let seed = 17;
  const rand = n => (seed = seed * 48271 % 2147483647) % n;
  for (let t = 0; t < 90; t++) {
    const n = 1 + rand(7);
    let pos = 0;
    cases.push([Array.from({
      length: n
    }, () => pos += 1 + rand(5)), Array.from({
      length: n
    }, () => 1 + rand(10)), 1 + rand(6), 1 + rand(4)]);
  }
  pythonCases(4127, cases).forEach((a, i) => assert.equal(a, bruteBoards(cases[i])));
  for (const args of inputs[4127]) {
    const [pos, rev, gap, boost] = args,
      r = run(4127, args);
    assert.equal(r.answer, bruteBoards(args));
    for (const step of r.steps) {
      const v = step.recent412xView;
      for (const plan of [...v.state.history, ...(v.state.bestPlan ? [v.state.bestPlan] : [])]) {
        assert.equal(plan.total, plan.cities.reduce((s, i) => s + rev[i] * (i === plan.digital ? boost : 1), 0));
        plan.cities.forEach((a, i) => plan.cities.slice(i + 1).forEach(b => assert.ok(pos[b] - pos[a] >= (a === plan.digital || b === plan.digital ? 2 : 1) * gap)));
      }
    }
  }
});
test('4128 agrees with naive updates and weighted sums; Fenwick cells cover their binary ranges after initialization and updates', () => {
  const cases = [];
  for (let n = 1; n <= 12; n++) for (let round = 0; round < 5; round++) {
    const a = Array.from({
        length: n
      }, (_, i) => 1 + (i * 7 + round) % 20),
      q = [];
    for (let i = 0; i < 8; i++) q.push(i % 3 === 0 ? [1, i % n, 1 + (i + round) % 8] : [2, i % n, Math.min(n - 1, i % n + round)]);
    cases.push([a, q]);
  }
  assert.deepEqual(pythonCases(4128, cases), cases.map(naiveQuery));
  for (const args of inputs[4128]) {
    const r = run(4128, args);
    assert.deepEqual(r.answer, naiveQuery(args));
    for (const s of r.steps) {
      const v = s.recent412xView,
        x = v.x;
      if (v.source === 'nums[l] = r' || v.source === 'answer = []') {
        for (const name of ['a', 'b']) for (let i = 1; i < x[name].length; i++) {
          const from = i - (i & -i),
            expected = x.nums.slice(from, i).reduce((sum, v, j) => sum + v * (name === 'b' ? from + j + 1 : 1), 0);
          assert.equal(x[name][i], expected);
        }
      }
      if (['prefix', 'add'].includes(v.scope)) {
        assert.ok(['a', 'b'].includes(v.state.bitName));
        assert.deepEqual(x.bit, x[v.state.bitName]);
      }
      for (const h of v.state.history) assert.equal(h.result, naiveQuery([h.nums, [h.query]])[0]);
    }
  }
});
test('4129 equals exhaustive distinct-factor enumeration and does not double count repeated products', () => {
  const cases = [];
  for (let k = 3; k <= 6; k++) for (const [l, r] of [[1, 30], [13, 64], [100, 160]]) cases.push([k, l, r]);
  pythonCases(4129, cases).forEach((answer, i) => assert.equal(answer, bruteProducts(...cases[i]).size));
  for (const a of inputs[4129]) {
    const r = run(4129, a);
    assert.equal(r.answer, bruteProducts(...a).size);
    for (const s of r.steps) {
      const v = s.recent412xView,
        unique = new Set();
      for (const h of v.state.history) {
        assert.equal(h.factors.length, a[0]);
        assert.ok(h.factors.every((f, i) => !i || f > h.factors[i - 1]));
        assert.equal(h.factors.reduce((p, f) => p * f, 1), h.value);
        assert.ok(h.value >= a[1] && h.value <= a[2]);
        assert.equal(h.first, !unique.has(h.value));
        unique.add(h.value);
      }
      if (Array.isArray(v.x.found)) assert.equal(v.x.found.length, unique.size);
    }
  }
  const final = run(4129, [3, 1, 160]).steps.at(-1).recent412xView;
  assert.ok(final.state.history.some(h => !h.first));
});
test('actual source lines, branches, scopes and locals match standalone CPython for all five lessons', () => {
  const ids = Object.keys(inputs),
    payload = ids.map(id => ({
      code: lessons[id].code.join('\n'),
      method: {
        4125: 'findMirrorException',
        4126: 'countValidStrings',
        4127: 'maxRevenue',
        4128: 'rangeWeightedSum',
        4129: 'countKProducts'
      }[id],
      args: Number(id) === 4125 ? [inputs[id][0]] : inputs[id][0],
      maxEvents: 12000,
      failOnTruncate: true
    }));
  const r = spawnSync(python, ['-c', "import json,sys,runpy\nf=runpy.run_path('problems/picture-trace.py')['picture_trace']\nprint(json.dumps([json.loads(f(p)) for p in json.load(sys.stdin)]))"], {
    cwd: require('node:path').join(__dirname, '..'),
    input: json(payload),
    encoding: 'utf8',
    maxBuffer: 32e6
  });
  assert.equal(r.status, 0, r.stderr);
  JSON.parse(r.stdout).forEach((ref, i) => {
    const actual = run(ids[i], inputs[ids[i]][0]);
    assert.deepEqual(actual.answer, ref.answer);
    assert.deepEqual(actual.steps.map(s => ({
      line: s.codeLines[0],
      scope: s.recent412xView.scope,
      branch: s.recent412xView.condition,
      locals: Object.fromEntries(s.vars.map(v => [v.name, v.value]))
    })), ref.events.map(e => ({
      line: e.line,
      scope: e.scope,
      branch: e.branch,
      locals: e.locals
    })));
  });
});
test('all diagrams and presets render in both languages, replay backward immutably and keep their highlighted source line', () => {
  const host = {
      innerHTML: '',
      querySelectorAll: () => []
    },
    ctx = vm.createContext({
      lang: 'vi',
      $: () => host,
      escapeHtml: x => String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
    });
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-recent-4125-4129.js'), 'utf8'), ctx);
  const presets = vm.runInContext('r412Presets', ctx);
  for (const [id, cases] of Object.entries(presets)) for (const a of cases) {
    const r = run(id, a),
      saved = json(r);
    for (const lang of ['vi', 'en']) {
      ctx.lang = lang;
      for (const s of [...r.steps].reverse()) {
        ctx.renderRecent412x(s);
        assert.match(host.innerHTML, new RegExp(`data-source-line="${s.codeLines[0]}"`));
        assert.doesNotMatch(host.innerHTML, /undefined|NaN|Infinity|object Object/);
      }
    }
    assert.equal(json(r), saved);
  }
});
test('visual bounds reject oversized cases while live accepts official bounds, and lazy assets include all lessons', () => {
  for (const id of Object.keys(lessons)) {
    assert.throws(() => build(id, 'bad'), new RegExp(id));
    assert.throws(() => build(id, null), new RegExp(id));
    assert.throws(() => build(id, []), new RegExp(id));
  }
  assert.throws(() => build(4125, [18, 19]), /4125/);
  assert.throws(() => build(4126, [3, 3]), /4126/);
  assert.throws(() => build(4127, [[1, 1], [2, 3], 2, 2]), /4127/);
  assert.throws(() => build(4128, [[1], [[2, 0, 1]]]), /4128/);
  assert.throws(() => build(4129, [2, 1, 10]), /4129/);
  assert.throws(() => build(4129, [3, 1, 161]), /4129/);
  assert.deepEqual(lessons[4129].liveArgs('[100,1,1000000]'), [100, 1, 1000000]);
  assert.deepEqual(lessons[4126].liveArgs('[100000,99999]'), [100000, 99999]);
  const html = fs.readFileSync(require.resolve('../public/index.html'), 'utf8');
  for (const id of Object.keys(lessons)) for (const asset of ['recent-4125-4129.css', 'renderer-recent-4125-4129.js', 'dp-picture-refresh.css', 'trie-picture-ui.css', 'trie-picture-ui.js', 'requested-picture-lessons.css']) assert.match(html, new RegExp(asset.replaceAll('.', '\\.') + '[^>]+data-problem-ids="[^"]*\\b' + id + '\\b'));
});
