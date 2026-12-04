'use strict';

const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  vm = require('node:vm'),
  {
    spawnSync
  } = require('node:child_process');
const lessons = require('../problems/dp-tree-picture-batch'),
  {
    SUPPORTED
  } = require('../problems'),
  python = '/opt/homebrew/bin/python3',
  json = JSON.stringify,
  mod = 1000000007n;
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
const presets = Object.fromEntries(Object.entries(JSON.parse(vm.runInContext('JSON.stringify(PB_PRESETS)', ctx))).filter(([id]) => lessons[id])),
  cache = new Map();
function input(id, a) {
  if (id === 2646) return {
    input: a,
    params: {}
  };
  if (id === 2681 || id === 2741 || id === 2746 || id === 2750 || id === 2684 || id === 2713) return {
    input: a,
    params: {}
  };
  return {
    input: a,
    params: {}
  };
}
const run = (id, a) => {
  const p = input(Number(id), a),
    key = id + json(p);
  if (!cache.has(key)) cache.set(key, lessons[id].builder(json(p.input), p.params));
  return cache.get(key);
};
function powerOracle(a) {
  let total = 0n;
  for (let mask = 1; mask < 2 ** a.length; mask++) {
    const subset = a.filter((_, i) => mask >> i & 1);
    total = (total + BigInt(Math.min(...subset)) * BigInt(Math.max(...subset)) ** 2n) % mod;
  }
  return Number(total);
}
function boardOracle([n, edges, price, trips]) {
  const g = Array.from({
      length: n
    }, () => []),
    usage = Array(n).fill(0);
  for (const [a, b] of edges) {
    g[a].push(b);
    g[b].push(a);
  }
  for (const [a, b] of trips) {
    const q = [[a]],
      seen = new Set([a]);
    while (q.length) {
      const p = q.shift(),
        v = p.at(-1);
      if (v === b) {
        p.forEach(v => usage[v]++);
        break;
      }
      for (const to of g[v]) if (!seen.has(to)) {
        seen.add(to);
        q.push([...p, to]);
      }
    }
  }
  let best = Infinity;
  for (let mask = 0; mask < 2 ** n; mask++) {
    if (edges.some(([a, b]) => mask >> a & 1 && mask >> b & 1)) continue;
    best = Math.min(best, price.reduce((s, v, i) => s + v * usage[i] * (mask >> i & 1 ? .5 : 1), 0));
  }
  return best;
}
function gridOracle(mat, sameLine = false) {
  const rows = mat.length,
    cols = mat[0].length;
  function dfs(r, c) {
    let best = sameLine ? 1 : 0;
    for (let rr = 0; rr < rows; rr++) for (let cc = 0; cc < cols; cc++) if ((sameLine ? rr === r || cc === c : cc === c + 1 && Math.abs(rr - r) <= 1) && mat[rr][cc] > mat[r][c]) best = Math.max(best, 1 + dfs(rr, cc));
    return best;
  }
  return Math.max(...mat.flatMap((row, r) => row.map((_, c) => sameLine || c === 0 ? dfs(r, c) : -1)));
}
function wordsOracle(s, dict, pos = 0) {
  if (pos === s.length) return 0;
  let best = 1 + wordsOracle(s, dict, pos + 1);
  for (const w of dict) if (s.startsWith(w, pos)) best = Math.min(best, wordsOracle(s, dict, pos + w.length));
  return best;
}
function flipOracle(s) {
  const n = s.length,
    size = 1 << n,
    dist = Array(size).fill(Infinity),
    start = parseInt(s, 2);
  dist[start] = 0;
  const todo = new Set([start]);
  while (todo.size) {
    let at = [...todo].reduce((a, b) => dist[a] <= dist[b] ? a : b);
    todo.delete(at);
    if (at === 0 || at === size - 1) return dist[at];
    for (let k = 1; k <= n; k++) for (const mask of [(1 << k) - 1, (1 << k) - 1 << n - k]) {
      const next = at ^ mask;
      if (dist[next] > dist[at] + k) {
        dist[next] = dist[at] + k;
        todo.add(next);
      }
    }
  }
}
function permOracle(a) {
  let result = 0;
  function dfs(path) {
    if (path.length === a.length) {
      result++;
      return;
    }
    for (let i = 0; i < a.length; i++) if (!path.includes(i) && (!path.length || a[i] % a[path.at(-1)] === 0 || a[path.at(-1)] % a[i] === 0)) dfs([...path, i]);
  }
  dfs([]);
  return result;
}
function paintOracle(cost, time) {
  let best = Infinity;
  for (let mask = 0; mask < 2 ** cost.length; mask++) {
    let value = 0,
      covered = 0;
    for (let i = 0; i < cost.length; i++) if (mask >> i & 1) {
      value += cost[i];
      covered += 1 + time[i];
    }
    if (covered >= cost.length) best = Math.min(best, value);
  }
  return best;
}
function blocksOracle(x, y, z) {
  const memo = new Map();
  function dfs(a, b, c, tail) {
    const key = [a, b, c, tail].join();
    if (memo.has(key)) return memo.get(key);
    let best = 0;
    for (const [word, count] of [['AA', a], ['BB', b], ['AB', c]]) if (count && !/AAA|BBB/.test(tail + word)) best = Math.max(best, 2 + dfs(a - (word === 'AA'), b - (word === 'BB'), c - (word === 'AB'), (tail + word).slice(-2)));
    memo.set(key, best);
    return best;
  }
  return dfs(x, y, z, '');
}
function concatOracle(words) {
  let states = new Set([words[0]]);
  for (const w of words.slice(1)) {
    const next = new Set();
    for (const s of states) {
      next.add(s + (s.at(-1) === w[0] ? w.slice(1) : w));
      next.add(w + (w.at(-1) === s[0] ? s.slice(1) : s));
    }
    states = next;
  }
  return Math.min(...[...states].map(s => s.length));
}
function cutsOracle(a) {
  let count = 0;
  for (let mask = 0; mask < 2 ** (a.length - 1); mask++) {
    let ones = 0,
      ok = true;
    for (let i = 0; i < a.length; i++) {
      ones += a[i];
      if (i === a.length - 1 || mask >> i & 1) {
        if (ones !== 1) {
          ok = false;
          break;
        }
        ones = 0;
      }
    }
    if (ok) count++;
  }
  return count;
}
function jumpOracle(a, t) {
  function dfs(i) {
    if (i === a.length - 1) return 0;
    let best = -1;
    for (let j = i + 1; j < a.length; j++) if (Math.abs(a[j] - a[i]) <= t) {
      const tail = dfs(j);
      if (tail >= 0) best = Math.max(best, tail + 1);
    }
    return best;
  }
  return dfs(0);
}
function arraysOracle(a, b) {
  let best = 1;
  for (let mask = 0; mask < 2 ** a.length; mask++) {
    let length = 1;
    for (let i = 1; i < a.length; i++) {
      const v = mask >> i & 1 ? b[i] : a[i],
        prev = mask >> i - 1 & 1 ? b[i - 1] : a[i - 1];
      length = v >= prev ? length + 1 : 1;
      best = Math.max(best, length);
    }
  }
  return best;
}
function parityOracle(a, x) {
  let best = -Infinity;
  for (let mask = 0; mask < 2 ** (a.length - 1); mask++) {
    let score = a[0],
      last = 0;
    for (let i = 1; i < a.length; i++) if (mask >> i - 1 & 1) {
      score += a[i] - (a[i] % 2 === a[last] % 2 ? 0 : x);
      last = i;
    }
    best = Math.max(best, score);
  }
  return best;
}
function powersOracle(n, x) {
  const p = [];
  for (let i = 1; i ** x <= n; i++) p.push(i ** x);
  const memo = new Map();
  function dfs(i, left) {
    if (left === 0) return 1;
    if (left < 0 || i === p.length) return 0;
    const key = i + ',' + left;
    if (!memo.has(key)) memo.set(key, Number((BigInt(dfs(i + 1, left)) + BigInt(dfs(i + 1, left - p[i]))) % mod));
    return memo.get(key);
  }
  return dfs(0, n);
}
function resetOracle(a, b, x) {
  if (a.reduce((s, v) => s + v, 0) <= x) return 0;
  let states = [a];
  for (let time = 1; time <= a.length; time++) {
    const next = new Map();
    for (const state of states) {
      const grown = state.map((v, i) => v + b[i]);
      for (let i = 0; i < a.length; i++) {
        const choice = grown.slice();
        choice[i] = 0;
        if (choice.reduce((s, v) => s + v, 0) <= x) return time;
        next.set(json(choice), choice);
      }
    }
    states = [...next.values()];
  }
  return -1;
}
function splitOracle(a, m) {
  const sums = [0];
  a.forEach(v => sums.push(sums.at(-1) + v));
  function dfs(l, r) {
    if (l === r) return true;
    for (let k = l; k < r; k++) if ((k === l || sums[k + 1] - sums[l] >= m) && (k + 1 === r || sums[r + 1] - sums[k + 1] >= m) && dfs(l, k) && dfs(k + 1, r)) return true;
    return false;
  }
  return dfs(0, a.length - 1);
}
function oracle(id, a) {
  switch (Number(id)) {
    case 2646:
      return boardOracle(a);
    case 2681:
      return powerOracle(a);
    case 2684:
      return gridOracle(a);
    case 2707:
      return wordsOracle(...a);
    case 2712:
      return flipOracle(a);
    case 2713:
      return gridOracle(a, true);
    case 2719:
      {
        let count = 0;
        for (let i = +a[0]; i <= +a[1]; i++) {
          const s = [...String(i)].reduce((s, d) => s + Number(d), 0);
          if (s >= a[2] && s <= a[3]) count++;
        }
        return count;
      }
    case 2741:
      return permOracle(a);
    case 2742:
      return paintOracle(...a);
    case 2745:
      return blocksOracle(...a);
    case 2746:
      return concatOracle(a);
    case 2750:
      return cutsOracle(a);
    case 2770:
      return jumpOracle(...a);
    case 2771:
      return arraysOracle(...a);
    case 2786:
      return parityOracle(...a);
    case 2787:
      return powersOracle(...a);
    case 2801:
      {
        let count = 0;
        for (let i = +a[0]; i <= +a[1]; i++) {
          const s = String(i);
          if ([...s].every((d, j) => !j || Math.abs(Number(d) - Number(s[j - 1])) === 1)) count++;
        }
        return count;
      }
    case 2809:
      return resetOracle(...a);
    case 2811:
      return splitOracle(...a);
  }
}
// Keep brute-force cases small: these explore actual choices, paths and schedules.
const random = {};
let seed = 123;
const rand = n => (seed = seed * 48271 % 2147483647) % n;
for (const id of Object.keys(lessons)) random[id] = [];
for (let t = 0; t < 18; t++) {
  let n = 2 + rand(4),
    a = Array.from({
      length: n
    }, () => 1 + rand(7)),
    b = Array.from({
      length: n
    }, () => 1 + rand(5));
  random[2646].push([n, Array.from({
    length: n - 1
  }, (_, j) => [j + 1, rand(j + 1)]), a.map(v => v * 2), [[rand(n), rand(n)], [rand(n), rand(n)]]]);
  random[2681].push(a);
  const mat = [a.slice(0, 2), b.slice(0, 2)];
  random[2684].push(mat);
  random[2713].push(mat);
  random[2707].push(['abcab'.slice(0, 2 + rand(4)), ['a', 'ab', 'bc']]);
  random[2712].push(Array.from({
    length: n
  }, () => String(rand(2))).join(''));
  random[2719].push(['1', String(20 + rand(90)), 1 + rand(5), 10]);
  random[2741].push([...new Set([1, 2, ...a])].slice(0, 5));
  random[2742].push([a, b]);
  random[2745].push([1 + rand(3), 1 + rand(3), 1 + rand(3)]);
  random[2746].push(Array.from({
    length: 3
  }, () => ['a', 'ab', 'bc', 'aa', 'ba'][rand(5)]));
  random[2750].push(a.map(v => v % 2));
  random[2770].push([a, rand(5)]);
  random[2771].push([a, b]);
  random[2786].push([a, 1 + rand(9)]);
  random[2787].push([1 + rand(18), 1 + rand(3)]);
  random[2801].push(['1', String(20 + rand(130))]);
  random[2809].push([a.slice(0, 3), b.slice(0, 3), rand(12)]);
  random[2811].push([a, 1 + rand(10)]);
}
function pythonRun(cases) {
  const payload = Object.entries(cases).map(([id, inputs]) => ({
    id,
    code: lessons[id].code.join('\n'),
    method: lessons[id].code.find(l => l.trim().startsWith('def ')).match(/def (\w+)/)[1],
    args: inputs.map(a => lessons[id].liveArgs(json(a)))
  }));
  const r = spawnSync(python, ['-c', "import json,sys\nout={}\nfor p in json.load(sys.stdin):\n ns={};exec(p['code'],ns)\n out[p['id']]=[getattr(ns['Solution'](),p['method'])(*a) for a in p['args']]\nprint(json.dumps(out))"], {
    input: json(payload),
    encoding: 'utf8',
    maxBuffer: 64e6
  });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}
test('all 19 lessons register live Python and match independent exhaustive oracles on examples and random cases', () => {
  assert.equal(Object.keys(lessons).length, 19);
  for (const [id, p] of Object.entries(lessons)) {
    assert.equal(SUPPORTED[id], p);
    assert.equal(p.debugMode, 'line-by-line');
    assert.equal(p.liveEditorDisabled, false);
  }
  const cases = {};
  for (const id of Object.keys(lessons)) cases[id] = [...presets[id], ...random[id]];
  const outputs = pythonRun(cases);
  for (const [id, answers] of Object.entries(outputs)) answers.forEach((answer, i) => assert.equal(answer, oracle(id, cases[id][i]), id + ' ' + json(cases[id][i])));
});
test('every picture is an immutable snapshot with one actual Python line, a single final and no future answer', () => {
  for (const [id, examples] of Object.entries(presets)) for (const args of examples) {
    const r = run(id, args);
    assert.equal(r.answer, oracle(id, args));
    assert.equal(r.steps.filter(s => s.final).length, 1);
    assert.ok(r.steps.at(-1).final);
    for (const s of r.steps) {
      const v = s.pictureBatchView;
      assert.equal(v.source, lessons[id].code[v.line - 1].trim());
      if (!v.final) assert.equal(v.answer, null);
    }
    assert.deepEqual(r.steps.at(-1).pictureBatchView.answer, r.answer);
  }
});
test('source lines, scopes, branches and locals agree exactly with standalone CPython for all 19 defaults', () => {
  const payload = Object.entries(lessons).map(([id, p]) => ({
    code: p.code.join('\n'),
    method: p.code.find(l => l.trim().startsWith('def ')).match(/def (\w+)/)[1],
    args: p.liveArgs(p.defaultInput),
    maxEvents: 22000,
    failOnTruncate: true
  }));
  const r = spawnSync(python, ['-c', "import json,sys,runpy\nf=runpy.run_path('problems/picture-trace.py')['picture_trace']\nprint(json.dumps([json.loads(f(p)) for p in json.load(sys.stdin)]))"], {
    cwd: require('path').join(__dirname, '..'),
    input: json(payload),
    encoding: 'utf8',
    maxBuffer: 64e6
  });
  assert.equal(r.status, 0, r.stderr);
  JSON.parse(r.stdout).forEach((reference, i) => {
    const [id, p] = Object.entries(lessons)[i],
      actual = p.builder(p.defaultInput);
    assert.equal(actual.answer, reference.answer);
    assert.deepEqual(actual.steps.map(s => ({
      line: s.codeLines[0],
      scope: s.pictureBatchView.scope,
      branch: s.pictureBatchView.condition,
      locals: Object.fromEntries(s.vars.map(v => [v.name, v.value]))
    })), reference.events.map(e => ({
      line: e.line,
      scope: e.scope,
      branch: e.branch,
      locals: e.locals
    })), id);
  });
});
test('all presets render every frame in Vietnamese and English, including reverse replay, without invalid values', () => {
  for (const [id, examples] of Object.entries(presets)) for (const args of examples) {
    const r = run(id, args),
      saved = json(r);
    for (const lang of ['vi', 'en']) {
      ctx.lang = lang;
      for (const step of [...r.steps].reverse()) {
        ctx.renderDpTreePictureBatch(step);
        assert.match(host.innerHTML, new RegExp(`data-source-line="${step.codeLines[0]}"`));
        assert.doesNotMatch(host.innerHTML, /undefined|NaN|Infinity|object Object/, id + ' line ' + step.codeLines[0]);
      }
    }
    assert.equal(json(r), saved);
  }
});
test('reconstructed tree discounts, string joins, DP paths, painting choices and reset schedules are valid native witnesses', () => {
  for (const [id, examples] of Object.entries(presets)) for (const args of examples) {
    const r = run(id, args),
      v = r.steps.at(-1).pictureBatchView,
      x = v.x,
      s = v.state;
    switch (Number(id)) {
      case 2646:
        {
          const [n, edges, price] = args,
            discount = new Set(x.discount);
          assert.ok(edges.every(([a, b]) => !discount.has(a) || !discount.has(b)));
          assert.equal(price.reduce((sum, p, i) => sum + p * x.usage[i] * (discount.has(i) ? .5 : 1), 0), r.answer);
          assert.equal(s.history.length, args[3].length);
          break;
        }
      case 2712:
        assert.ok([...s.bits].every(ch => ch === s.bits[0]));
        assert.equal(s.history.reduce((sum, h) => sum + h.price, 0), r.answer);
        break;
      case 2713:
        {
          let last = s.bestEnd,
            path = [];
          while (last !== null) {
            path.unshift(s.cells[last]);
            last = s.cells[last].prev;
          }
          assert.equal(path.length, r.answer);
          assert.ok(path.every((p, i) => !i || args[p.row][p.col] > args[path[i - 1].row][path[i - 1].col] && (p.row === path[i - 1].row || p.col === path[i - 1].col)));
          for (const step of r.steps) {
            const z = step.pictureBatchView;
            if (z.state.phase === 'pending') for (const c of Object.values(z.state.cells).filter(c => !c.committed)) if (c.prev) assert.ok(args[c.row][c.col] > args[z.state.cells[c.prev].row][z.state.cells[c.prev].col]);
          }
          break;
        }
      case 2742:
        {
          const [cost, time] = args,
            plan = s.plans[cost.length];
          assert.equal(new Set(plan).size, plan.length);
          assert.equal(plan.reduce((sum, i) => sum + cost[i], 0), r.answer);
          assert.ok(plan.reduce((sum, i) => sum + 1 + time[i], 0) >= cost.length);
          break;
        }
      case 2746:
        for (const [key, word] of Object.entries(s.plans)) {
          assert.deepEqual(JSON.parse(key), [word[0], word.at(-1)]);
          const item = x.dp.__pairs__.find(([pair]) => json(pair) === key);
          assert.equal(word.length, item[1]);
        }
        break;
      case 2770:
        {
          const plan = s.plans[args[0].length - 1];
          if (r.answer < 0) assert.equal(plan, null);else {
            assert.equal(plan.length - 1, r.answer);
            assert.equal(plan[0], 0);
            assert.equal(plan.at(-1), args[0].length - 1);
            assert.ok(plan.every((p, i) => !i || p > plan[i - 1] && Math.abs(args[0][p] - args[0][plan[i - 1]]) <= args[1]));
          }
          break;
        }
      case 2771:
        assert.equal(s.best.length, r.answer);
        assert.ok(s.best.every(([row, col], i) => !i || col === s.best[i - 1][1] + 1 && args[row][col] >= args[s.best[i - 1][0]][s.best[i - 1][1]]));
        break;
      case 2786:
        {
          const num = value => value === '−∞' ? -Infinity : value,
            p = num(x.best[0]) >= num(x.best[1]) ? 0 : 1,
            plan = s.plans[p];
          assert.equal(plan[0], 0);
          let score = args[0][0];
          for (let j = 1; j < plan.length; j++) score += args[0][plan[j]] - (args[0][plan[j]] % 2 === args[0][plan[j - 1]] % 2 ? 0 : args[1]);
          assert.equal(score, r.answer);
          break;
        }
      case 2809:
        for (const h of s.history) {
          assert.equal(new Set(h.plan).size, h.plan.length);
          const rem = args[0].map((value, i) => {
            const j = h.plan.indexOf(i);
            return j < 0 ? value + h.seconds * args[1][i] : (h.seconds - j - 1) * args[1][i];
          }).reduce((a, b) => a + b, 0);
          assert.equal(rem, h.remaining);
        }
        break;
    }
  }
});
test('strict visual limits and all lazy theme/debug assets include all requested ids', () => {
  const html = fs.readFileSync(require.resolve('../public/index.html'), 'utf8');
  for (const [id, p] of Object.entries(lessons)) {
    assert.throws(() => p.builder(null), new RegExp(id));
    for (const asset of ['dp-tree-picture-batch.css', 'renderer-dp-tree-picture-batch.js', 'dp-picture-refresh.css', 'trie-picture-ui.css', 'trie-picture-ui.js', 'requested-picture-lessons.css']) assert.match(html, new RegExp(asset.replaceAll('.', '\\.') + '[^>]+data-problem-ids="[^"]*\\b' + id + '\\b'));
  }
  assert.throws(() => run(2646, [3, [[0, 1], [0, 1]], [2, 2, 2], [[0, 2]]]), /2646/);
  assert.throws(() => run(2741, [2, 2]), /2741/);
  assert.throws(() => run(2801, ['1', '0']), /2801/);
  assert.throws(() => run(2771, [[1], [1, 2]]), /2771/);
});
test('live code handles official maximum sizes, large integers and 100-digit bounds', () => {
  const n = 100000,
    ones = Array(n).fill(1),
    cases = {
      2646: [[50, Array.from({
        length: 49
      }, (_, i) => [i, i + 1]), Array(50).fill(1000), Array.from({
        length: 100
      }, () => [0, 49])]],
      2681: [Array(n).fill(1000000000)],
      2684: [Array.from({
        length: 100
      }, () => Array.from({
        length: 1000
      }, (_, i) => i + 1))],
      2707: [['abc'.repeat(16) + 'ab', ['abc', 'ab']]],
      2712: ['01'.repeat(50000)],
      2713: [Array.from({
        length: n
      }, (_, i) => [i])],
      2719: [['1', '10000000000000000000000', 1, 400]],
      2741: [Array.from({
        length: 14
      }, (_, i) => 2 ** i)],
      2742: [[Array(500).fill(1), Array(500).fill(1)]],
      2745: [[50, 50, 50]],
      2746: [Array(1000).fill('a')],
      2750: [ones],
      2770: [[Array(1000).fill(0), 0]],
      2771: [[Array.from({
        length: n
      }, (_, i) => i + 1), ones]],
      2786: [[Array(n).fill(1000000), 1000000]],
      2787: [[300, 1]],
      2801: [['1', '9'.repeat(100)]],
      2809: [[Array(1000).fill(1), Array(1000).fill(0), 0]],
      2811: [[Array(100).fill(1), 200]]
    };
  let factorial = 1n,
    power = 1n;
  for (let i = 1; i <= 14; i++) factorial = factorial * BigInt(i) % mod;
  for (let i = 0; i < n; i++) power = power * 2n % mod;
  let ways = [0n, ...Array(9).fill(1n)],
    stepCount = 9n;
  for (let length = 2; length <= 100; length++) {
    const next = Array.from({
      length: 10
    }, (_, d) => (ways[d - 1] ?? 0n) + (ways[d + 1] ?? 0n));
    ways = next;
    stepCount += ways.reduce((a, b) => a + b, 0n);
  }
  const expected = {
    2646: 3750000,
    2681: Number((power - 1n) * 1000000000n ** 3n % mod),
    2684: 999,
    2707: 0,
    2712: 2500000000,
    2713: n,
    2719: Number(10n ** 22n % mod),
    2741: Number(factorial),
    2742: 250,
    2745: 300,
    2746: 1,
    2750: 1,
    2770: 999,
    2771: n,
    2786: 100000000000,
    2787: powersOracle(300, 1),
    2801: Number(stepCount % mod),
    2809: 1000,
    2811: false
  };
  const actual = pythonRun(cases);
  for (const [id, answer] of Object.entries(expected)) assert.equal(actual[id][0], answer, id);
});
