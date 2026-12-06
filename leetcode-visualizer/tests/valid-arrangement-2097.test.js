'use strict';

const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), { spawnSync } = require('node:child_process');
const p = require('../problems/valid-arrangement-2097')[2097];
const python = process.env.PYTHON || 'python3';
const cases = [
  [[5, 1], [4, 5], [11, 9], [9, 4]],
  [[1, 3], [3, 2], [2, 1]],
  [[1, 2], [1, 3], [2, 1]],
  [[0, 1], [1, 0], [0, 2], [2, 3], [3, 0]],
  [[0, 1000000000]],
  Array.from({ length: 12 }, (_, i) => [i, i + 1]).reverse()
];
const cache = new Map();
const run = pairs => { const key = JSON.stringify(pairs); if (!cache.has(key)) cache.set(key, p.builder(pairs)); return cache.get(key); };
function valid(pairs, answer) {
  assert.equal(answer.length, pairs.length);
  assert.deepEqual(answer.map(String).sort(), pairs.map(String).sort());
  assert.ok(answer.every((pair, i) => !i || answer[i - 1][1] === pair[0]));
}
function oracle(pairs) {
  function visit(used, end) {
    if (used === (1 << pairs.length) - 1) return true;
    return pairs.some(([u, v], i) => !(used >> i & 1) && (end === null || u === end) && visit(used | 1 << i, v));
  }
  return visit(0, null);
}

test('2097 replaces the generic lesson, accepts both JSON forms, and solves every official example', () => {
  assert.equal(require('../problems').SUPPORTED[2097], p);
  assert.equal(p.sourceLanguage, 'python');
  assert.equal(p.debugMode, 'line-by-line');
  assert.equal(p.liveEditorDisabled, false);
  for (const pairs of cases) {
    valid(pairs, run(pairs).answer);
    assert.deepEqual(p.liveArgs(JSON.stringify([pairs])), [pairs]);
    assert.deepEqual(p.liveArgs(JSON.stringify(pairs)), [pairs]);
  }
  assert.deepEqual(run(cases[0]).answer, [[11, 9], [9, 4], [4, 5], [5, 1]]);
  assert.deepEqual(run(cases[2]).answer, [[1, 2], [2, 1], [1, 3]]);
});

test('validation agrees with exhaustive trail search on all nonempty three-node directed graphs', () => {
  const edges = [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]], accepted = [];
  for (let mask = 1; mask < 64; mask++) {
    const pairs = edges.filter((_, i) => mask >> i & 1);
    if (oracle(pairs)) { assert.deepEqual(p.liveArgs(pairs), [pairs]); accepted.push(pairs); }
    else assert.throws(() => p.liveArgs(pairs), /2097/);
  }
  let seed = 2097;
  for (let trial = 0; trial < 100; trial++) {
    const pairs = [], seen = new Set(); let u = trial % 7;
    for (let i = 0; i < 12; i++) {
      const choices = Array.from({ length: 7 }, (_, v) => v).filter(v => v !== u && !seen.has(u + ',' + v));
      if (!choices.length) break;
      seed = seed * 48271 % 2147483647;
      const v = choices[seed % choices.length]; pairs.push([u, v]); seen.add(u + ',' + v); u = v;
    }
    accepted.push(pairs.slice().reverse());
  }
  const r = spawnSync(python, ['-c', "import json,sys\np=json.load(sys.stdin);ns={};exec(p['code'],ns)\nprint(json.dumps([ns['Solution']().validArrangement(a) for a in p['cases']]))"], { input: JSON.stringify({ code: p.code.join('\n'), cases: accepted }), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  JSON.parse(r.stdout).forEach((answer, i) => valid(accepted[i], answer));
});

test('edge states, live stack, backtracking order and reverse operation remain synchronized at every source event', () => {
  for (const pairs of cases) {
    const r = run(pairs);
    assert.equal(r.steps.filter(s => s.final).length, 1);
    assert.ok(r.steps.at(-1).final);
    for (const step of r.steps) {
      const v = step.arrangement2097View, { state, x } = v;
      assert.equal(v.source, p.code[v.line - 1].trim());
      for (const key of ['built', 'used', 'closed']) {
        assert.equal(new Set(state[key]).size, state[key].length);
        assert.ok(state[key].every(id => Number.isInteger(id) && id >= 0 && id < pairs.length));
      }
      assert.ok(state.used.every(id => state.built.includes(id)));
      assert.ok(state.closed.every(id => state.used.includes(id)));
      assert.ok(state.history.every(h => h.step <= r.steps.indexOf(step)));
      if (x.path) assert.equal(x.path.length, state.history.filter(h => h.action === 'backtrack').length);
      if (x.stack && v.source !== 'v = graph[u].pop()') assert.equal(state.edgeStack.length, x.stack.length);
      if (x.stack?.length && v.source !== 'v = graph[u].pop()') state.edgeStack.forEach((id, i) => {
        if (i) assert.deepEqual(pairs[id], [x.stack[i - 1], x.stack[i]]);
        else assert.equal(id, null);
      });
      if (state.reversed) {
        const collected = state.history.filter(h => h.action === 'backtrack').map(h => h.node);
        assert.deepEqual(x.path, collected.reverse());
        assert.deepEqual(state.closed.slice().reverse().map(id => pairs[id]), x.path.slice(1).map((node, i) => [x.path[i], node]));
      }
      if (x.answer) assert.deepEqual(x.answer, x.path.slice(0, x.answer.length).map((node, i) => [node, x.path[i + 1]]));
      if (!v.final) assert.equal(v.answer, null);
    }
    const end = r.steps.at(-1).arrangement2097View;
    assert.equal(end.state.used.length, pairs.length);
    assert.equal(end.state.closed.length, pairs.length);
    assert.equal(end.x.stack.length, 0);
    assert.equal(end.x.path.length, pairs.length + 1);
  }
  const branch = run(cases[2]).steps;
  const deadEnd = branch.find(s => s.arrangement2097View.action === 'backtrack').arrangement2097View;
  assert.deepEqual(deadEnd.x.path, [3]);
  assert.deepEqual(deadEnd.x.stack, [1]);
  assert.deepEqual(deadEnd.state.closed, [1]);
});

test('physical source lines, locals and branches exactly match standalone CPython', () => {
  const r = spawnSync(python, ['-c', "import json,sys,runpy\nf=runpy.run_path('problems/picture-trace.py')['picture_trace']\nprint(json.dumps([json.loads(f(p)) for p in json.load(sys.stdin)]))"], {
    input: JSON.stringify(cases.slice(0, 5).map(pairs => ({ code: p.code.join('\n'), method: 'validArrangement', args: [pairs], maxEvents: 2000, failOnTruncate: true }))), encoding: 'utf8', maxBuffer: 8e6
  });
  assert.equal(r.status, 0, r.stderr);
  JSON.parse(r.stdout).forEach((ref, i) => {
    const actual = run(cases[i]);
    assert.deepEqual(actual.answer, ref.answer);
    assert.deepEqual(actual.steps.map(s => ({ line: s.codeLines[0], locals: s.arrangement2097View.x, branch: s.arrangement2097View.condition })), ref.events.map(e => ({ line: e.line, locals: e.locals, branch: e.branch })));
  });
});

test('both language renderers replay safely without mutation or future history', () => {
  const host = { innerHTML: '', querySelectorAll: () => [] };
  const ctx = vm.createContext({ lang: 'vi', $: () => host, escapeHtml: s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;') });
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-valid-arrangement-2097.js'), 'utf8'), ctx);
  for (const pairs of cases) {
    const r = run(pairs), saved = JSON.stringify(r);
    for (const language of ['vi', 'en']) {
      ctx.lang = language;
      for (const step of r.steps.slice().reverse()) {
        ctx.renderValidArrangement2097(step);
        assert.match(host.innerHTML, new RegExp('data-source-line="' + step.codeLines[0] + '"'));
        assert.doesNotMatch(host.innerHTML, /undefined|NaN|Infinity|\[object Object\]|<script|<img/);
        assert.equal((host.innerHTML.match(/data-pair-id=/g) || []).length, pairs.length);
        assert.equal(host.innerHTML.includes('class="va2097-trail reversed"'), step.arrangement2097View.state.reversed);
      }
    }
    assert.equal(JSON.stringify(r), saved);
  }
});

test('visual errors are explicit and live source handles the full 100000-edge chain iteratively', () => {
  for (const input of ['', null, [], 1, [[1, 1]], [[-1, 2]], [[1, 1e9 + 1]], [[1, 2], [1, 2]], [[1, 2], [3, 4]], [[1, 2], [1, 3]], [[0, 1], [1, 0], [2, 3], [3, 2]], 'oops']) assert.throws(() => p.builder(input), /2097/);
  assert.throws(() => p.builder(Array.from({ length: 13 }, (_, i) => [i, i + 1])), /2097/);
  const pairs = Array.from({ length: 100000 }, (_, i) => [i, i + 1]).reverse();
  assert.equal(p.liveArgs(pairs)[0].length, 100000);
  assert.throws(() => p.liveArgs([...pairs, [100000, 100001]]), /2097/);
  const r = spawnSync(python, ['-c', "import json,sys\nns={};exec(json.load(sys.stdin),ns)\na=ns['Solution']().validArrangement([[i,i+1] for i in range(99999,-1,-1)])\nassert len(a)==100000 and all(e==[i,i+1] for i,e in enumerate(a))\nprint('100000 edges passed')"], { input: JSON.stringify(p.code.join('\n')), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

test('lazy assets, independent code themes, layout, and legacy registry overrides are wired', () => {
  const html = fs.readFileSync(require.resolve('../public/index.html'), 'utf8');
  for (const asset of ['valid-arrangement-2097.css', 'renderer-valid-arrangement-2097.js', 'dp-picture-refresh.css', 'trie-picture-ui.css', 'trie-picture-ui.js', 'requested-picture-lessons.css']) assert.match(html, new RegExp(asset.replaceAll('.', '\\.') + '[^>]+data-problem-ids="[^"]*\\b2097\\b'));
  for (const file of ['app-core.js', 'trie-picture-ui.js']) assert.match(fs.readFileSync(require.resolve('../public/' + file), 'utf8'), /\b2097\b/);
  assert.match(fs.readFileSync(require.resolve('../public/script.js'), 'utf8'), /renderValidArrangement2097\(step\)/);
  assert.match(fs.readFileSync(require.resolve('./guided-2000-3000.test.js'), 'utf8'), /require\('\.\.\/problems\/valid-arrangement-2097'\)/);
});
