'use strict';

const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), { spawnSync } = require('node:child_process');
const p = require('../problems/hamster-buckets-2086')[2086], python = process.env.PYTHON || 'python3';
const cases = ['H..H', '.H.H.', '.HHH.', '.HH.', 'H.H.H', '...', 'H', '.', 'HH', '.H', 'H.', 'HH.', '.HH', 'H.H', 'H.HH.H', '.H..H.HH...H..H.H.'];
const cache = new Map(), run = s => { if (!cache.has(s)) cache.set(s, p.builder(s)); return cache.get(s); };

function oracle(s) {
  const empty = [...s].flatMap((c, i) => c === '.' ? [i] : []);
  let best = Infinity;
  for (let mask = 0; mask < 2 ** empty.length; mask++) {
    const buckets = empty.filter((_, j) => mask >> j & 1);
    if (buckets.length >= best) continue;
    if ([...s].every((c, i) => c !== 'H' || buckets.includes(i - 1) || buckets.includes(i + 1))) best = buckets.length;
  }
  return Number.isFinite(best) ? best : -1;
}

test('2086 registers the picture debugger, supports all input forms, and returns official answers', () => {
  assert.equal(require('../problems').SUPPORTED[2086], p);
  assert.equal(p.sourceLanguage, 'python');
  assert.equal(p.debugMode, 'line-by-line');
  assert.equal(p.liveEditorDisabled, false);
  for (const [s, expected] of [['H..H', 2], ['.H.H.', 1], ['.HHH.', -1]]) assert.equal(run(s).answer, expected);
  for (const input of ['.H.H.', '".H.H."', '[".H.H."]', ['.H.H.']]) {
    assert.equal(p.builder(input).answer, 1);
    assert.deepEqual(p.liveArgs(input), ['.H.H.']);
  }
});

test('greedy Python equals exhaustive minimum bucket placement on every H/dot string through length nine and random length eighteen', () => {
  const inputs = [];
  for (let n = 1; n <= 9; n++) for (let mask = 0; mask < 2 ** n; mask++) inputs.push(Array.from({ length: n }, (_, i) => mask >> i & 1 ? 'H' : '.').join(''));
  let seed = 2086;
  for (let trial = 0; trial < 100; trial++) inputs.push(Array.from({ length: 18 }, () => { seed = seed * 48271 % 2147483647; return seed % 2 ? 'H' : '.'; }).join(''));
  const r = spawnSync(python, ['-c', "import json,sys\np=json.load(sys.stdin);ns={};exec(p['code'],ns)\nprint(json.dumps([ns['Solution']().minimumBuckets(s) for s in p['inputs']]))"], { input: JSON.stringify({ code: p.code.join('\n'), inputs }), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), inputs.map(oracle));
});

test('every pictured bucket and feeding arrow follows real assignments; future choices are hidden and reuse creates no bucket', () => {
  for (const s of cases) {
    const r = run(s); assert.equal(r.answer, oracle(s));
    assert.equal(r.steps.filter(s => s.final).length, 1); assert.ok(r.steps.at(-1).final);
    let previousBuckets = 0;
    r.steps.forEach((step, index) => {
      const v = step.hamsterBuckets2086View, state = v.state;
      assert.equal(v.source, p.code[v.line - 1].trim());
      assert.deepEqual(v.street, v.x.street || [...s]);
      assert.ok(v.street.every((c, i) => c === s[i] || c === 'B' && s[i] === '.'));
      assert.deepEqual(v.buckets, v.street.flatMap((c, i) => c === 'B' ? [i] : []));
      assert.deepEqual(v.fed, v.street.flatMap((c, i) => c === 'H' && (v.street[i - 1] === 'B' || v.street[i + 1] === 'B') ? [i] : []));
      const placements = state.history.filter(h => h.action === 'right' || h.action === 'left');
      assert.deepEqual(v.buckets.slice().sort((a, b) => a - b), placements.map(h => h.target).sort((a, b) => a - b));
      assert.equal(v.buckets.length - previousBuckets, ['right', 'left'].includes(v.decision) ? 1 : 0);
      previousBuckets = v.buckets.length;
      assert.ok(state.history.every(h => h.step <= index)); assert.ok(state.checks.every(c => c.step <= index));
      assert.equal(new Set(state.processed).size, state.processed.length);
      for (const h of state.history) if (h.action !== 'fail') assert.ok(v.fed.includes(h.at));
      for (const c of state.checks) assert.equal(c.result, r.steps[c.step].hamsterBuckets2086View.condition);
      if (!v.final) assert.equal(v.answer, null);
    });
    const end = r.steps.at(-1).hamsterBuckets2086View;
    if (r.answer >= 0) { assert.equal(end.buckets.length, r.answer); assert.equal(end.fed.length, [...s].filter(c => c === 'H').length); }
  }
  const shared = run('.H.H.').steps.find(s => s.hamsterBuckets2086View.decision === 'right').hamsterBuckets2086View;
  assert.deepEqual(shared.buckets, [2]); assert.deepEqual(shared.fed, [1, 3]); assert.deepEqual(shared.state.processed, [1]);
  const reused = run('.H.H.').steps.find(s => s.hamsterBuckets2086View.decision === 'reuse').hamsterBuckets2086View;
  assert.deepEqual(reused.buckets, [2]); assert.equal(reused.state.target, 2);
  const failed = run('.HHH.').steps.at(-1).hamsterBuckets2086View;
  assert.equal(failed.state.failed, 2); assert.deepEqual(failed.buckets, [0]); assert.equal(failed.answer, -1);
});

test('physical source lines, local variables and condition values match standalone CPython', () => {
  const r = spawnSync(python, ['-c', "import json,sys,runpy\nf=runpy.run_path('problems/picture-trace.py')['picture_trace']\nprint(json.dumps([json.loads(f(p)) for p in json.load(sys.stdin)]))"], {
    input: JSON.stringify(cases.map(s => ({ code: p.code.join('\n'), method: 'minimumBuckets', args: [s], maxEvents: 1000, failOnTruncate: true }))), encoding: 'utf8', maxBuffer: 8e6
  });
  assert.equal(r.status, 0, r.stderr);
  JSON.parse(r.stdout).forEach((ref, i) => {
    const actual = run(cases[i]); assert.equal(actual.answer, ref.answer);
    assert.deepEqual(actual.steps.map(s => ({ line: s.codeLines[0], locals: s.hamsterBuckets2086View.x, branch: s.hamsterBuckets2086View.condition })), ref.events.map(e => ({ line: e.line, locals: e.locals, branch: e.branch })));
  });
});

test('both languages render immutable reversible pictures with the exact feeding links and only recorded choices', () => {
  const host = { innerHTML: '', querySelectorAll: () => [], querySelector: () => null };
  const ctx = vm.createContext({ lang: 'vi', $: () => host, escapeHtml: s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;') });
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-hamster-buckets-2086.js'), 'utf8'), ctx);
  for (const s of cases) {
    const r = run(s), saved = JSON.stringify(r);
    for (const language of ['vi', 'en']) {
      ctx.lang = language;
      for (const step of r.steps.slice().reverse()) {
        const v = step.hamsterBuckets2086View;
        ctx.renderHamsterBuckets2086(step);
        assert.match(host.innerHTML, new RegExp('data-source-line="' + v.line + '"'));
        assert.doesNotMatch(host.innerHTML, /undefined|NaN|Infinity|\[object Object\]|<script|<img/);
        assert.equal((host.innerHTML.match(/data-cell=/g) || []).length, s.length);
        assert.equal((host.innerHTML.match(/data-hb2086-go=/g) || []).length, v.state.history.length);
        assert.equal(host.innerHTML.includes('class="hb2086-result'), step.final);
        const links = v.buckets.flatMap(bucket => [bucket - 1, bucket + 1].filter(i => v.street[i] === 'H').map(i => `${bucket}-${i}`));
        assert.deepEqual([...host.innerHTML.matchAll(/data-feeding="([^"]+)"/g)].map(m => m[1]), links);
      }
    }
    assert.equal(JSON.stringify(r), saved);
  }
});

test('visual inputs are bounded and the live Python source handles all 100000-character boundary patterns', () => {
  for (const input of ['', null, [], 12, ['H', '.'], 'h', 'B', '<script>', ' H ', 'H'.repeat(19), '[']) assert.throws(() => p.builder(input), /2086/);
  assert.deepEqual(p.liveArgs('H'.repeat(100000)), ['H'.repeat(100000)]); assert.throws(() => p.liveArgs('H'.repeat(100001)), /2086/);
  const inputs = ['.'.repeat(100000), 'H'.repeat(100000), 'H.'.repeat(50000), '.HH.'.repeat(25000)];
  const r = spawnSync(python, ['-c', "import json,sys\np=json.load(sys.stdin);ns={};exec(p['code'],ns)\nprint(json.dumps([ns['Solution']().minimumBuckets(s) for s in p['inputs']]))"], { input: JSON.stringify({ code: p.code.join('\n'), inputs }), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr); assert.deepEqual(JSON.parse(r.stdout), [0, -1, 25000, 50000]);
});

test('lazy picture assets, code theme, responsive layout and existing registry overrides are preserved', () => {
  const html = fs.readFileSync(require.resolve('../public/index.html'), 'utf8');
  for (const asset of ['hamster-buckets-2086.css', 'renderer-hamster-buckets-2086.js', 'dp-picture-refresh.css', 'trie-picture-ui.css', 'trie-picture-ui.js', 'requested-picture-lessons.css']) assert.match(html, new RegExp(asset.replaceAll('.', '\\.') + '[^>]+data-problem-ids="[^"]*\\b2086\\b'));
  for (const file of ['app-core.js', 'trie-picture-ui.js']) assert.match(fs.readFileSync(require.resolve('../public/' + file), 'utf8'), /\b2086\b/);
  assert.match(fs.readFileSync(require.resolve('../public/script.js'), 'utf8'), /renderHamsterBuckets2086\(step\)/);
  assert.match(fs.readFileSync(require.resolve('./guided-2000-3000.test.js'), 'utf8'), /require\('\.\.\/problems\/hamster-buckets-2086'\)/);
  assert.equal(require('../problems').SUPPORTED[2097], require('../problems/valid-arrangement-2097')[2097]);
});
