'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), { spawnSync } = require('node:child_process');
const lessons = require('../problems/people-and-lights-pictures'), python = process.env.PYTHON || 'python3';
const samples = {
  1989: [[[0, 1, 0, 1, 0], 3], [[0, 0, 0, 1], 1], [[1, 1, 1, 0], 1], [[1], 1], [[0], 1], [[0, 1], 1]],
  2021: [[[-3, 2], [1, 2], [3, 3]], [[1, 0], [0, 1]], [[1, 2]], [[0, 1], [2, 1], [1, 0]], [[-2, 0], [-2, 0], [5, 0]], [[-100000000, 100000000], [100000000, 100000000]]]
};
const cache = new Map(), run = (id, input) => { const key = JSON.stringify([id, input]); if (!cache.has(key)) cache.set(key, lessons[id].builder(input)); return cache.get(key); };
function nativeAnswers(id, cases) {
  const p = lessons[id], method = id === 1989 ? 'catchMaximumAmountofPeople' : 'brightestPosition';
  const r = spawnSync(python, ['-c', "import json,sys\np=json.load(sys.stdin);ns={};exec(p['code'],ns);f=getattr(ns['Solution'](),p['method'])\nprint(json.dumps([f(*a) for a in p['args']]))"], { input: JSON.stringify({ code: p.code.join('\n'), method, args: id === 1989 ? cases : cases.map(lights => [lights]) }), encoding: 'utf8', maxBuffer: 8e6 });
  assert.equal(r.status, 0, r.stderr); return JSON.parse(r.stdout);
}
function matching([team, dist]) {
  const catchers = team.flatMap((v, i) => v ? [i] : []), runners = team.flatMap((v, i) => v ? [] : [i]);
  const memo = new Map();
  function visit(c, mask) {
    if (c === catchers.length) return 0;
    const key = c + ',' + mask; if (memo.has(key)) return memo.get(key);
    let best = visit(c + 1, mask);
    runners.forEach((r, i) => { if (!(mask >> i & 1) && Math.abs(r - catchers[c]) <= dist) best = Math.max(best, 1 + visit(c + 1, mask | 1 << i)); });
    memo.set(key, best); return best;
  }
  return visit(0, 0);
}
function brightness(lights) {
  const left = Math.min(...lights.map(([p, r]) => p - r)), right = Math.max(...lights.map(([p, r]) => p + r));
  let best = -1, answer = left;
  for (let x = left; x <= right; x++) { const value = lights.filter(([p, r]) => Math.abs(p - x) <= r).length; if (value > best) { best = value; answer = x; } }
  return answer;
}
test('1989: all short binary inputs and distances match exhaustive maximum bipartite matching', () => {
  const cases = [];
  for (let n = 1; n <= 7; n++) for (let mask = 0; mask < 2 ** n; mask++) for (let dist = 1; dist <= n; dist++) cases.push([Array.from({ length: n }, (_, i) => mask >> i & 1), dist]);
  assert.deepEqual(nativeAnswers(1989, cases), cases.map(matching));
  assert.equal(run(1989, samples[1989][0]).answer, 2);
});
test('2021: grouped endpoints, inclusive radii and leftmost ties match direct illumination counts', () => {
  let seed = 2021; const cases = samples[2021].slice(0, 5);
  for (let trial = 0; trial < 180; trial++) cases.push(Array.from({ length: 1 + trial % 6 }, () => { seed = seed * 48271 % 2147483647; const p = seed % 13 - 6; seed = seed * 48271 % 2147483647; return [p, seed % 5]; }));
  assert.deepEqual(nativeAnswers(2021, cases), cases.map(brightness));
  assert.deepEqual(samples[2021].slice(0, 3).map(c => run(2021, c).answer), [-1, 1, -1]);
  assert.equal(run(2021, samples[2021][5]).answer, 0);
});
test('1989: matched people are never reused; skipped people are unreachable by every later opposite pointer', () => {
  for (const input of samples[1989]) {
    const result = run(1989, input);
    for (const [index, step] of result.steps.entries()) {
      const v = step.peopleLightsView, matches = v.state.history.filter(h => h.action === 'match');
      assert.equal(matches.length, v.x.answer || 0);
      assert.equal(new Set(matches.flatMap(h => [h.runner, h.catcher])).size, matches.length * 2);
      for (const h of v.state.history) {
        assert.ok(h.step <= index); assert.equal(h.gap, Math.abs(h.runner - h.catcher));
        if (h.action === 'match') { assert.equal(input[0][h.runner], 0); assert.equal(input[0][h.catcher], 1); assert.ok(h.gap <= input[1]); }
        else if (h.action === 'skip-runner') assert.ok(h.runner < h.catcher - input[1]);
        else assert.ok(h.catcher < h.runner - input[1]);
      }
    }
    assert.equal(result.answer, matching(input));
  }
});
test('2021: delta pictures contain only executed endpoint updates and bars exactly equal swept prefixes', () => {
  for (const lights of samples[2021]) {
    const result = run(2021, lights);
    for (const [index, step] of result.steps.entries()) {
      const v = step.peopleLightsView, expected = {};
      for (const lamp of v.state.starts) { const key = lights[lamp][0] - lights[lamp][1]; expected[key] = (expected[key] || 0) + 1; }
      for (const lamp of v.state.ends) { const key = lights[lamp][0] + lights[lamp][1] + 1; expected[key] = (expected[key] || 0) - 1; }
      assert.deepEqual(v.delta, expected);
      for (const h of v.state.history) {
        assert.ok(h.step <= index); assert.equal(h.before + h.delta, h.active);
        assert.equal(h.active, lights.filter(([p, r]) => Math.abs(p - h.at) <= r).length);
        assert.equal(h.delta, v.delta[h.at]);
      }
      // best changes one physical line before answer; retain that real intermediate state.
      if (v.state.chosen && v.source !== 'best = active') { assert.equal(v.x.best, lights.filter(([p, r]) => Math.abs(p - v.x.answer) <= r).length); }
    }
  }
  assert.ok(run(2021, samples[2021][0]).steps.some(s => s.peopleLightsView.state.history.some(h => h.tie && h.delta === 0)));
});
for (const id of [1989, 2021]) test(`${id}: Python source lines, branches and locals agree with standalone CPython`, () => {
  const p = lessons[id], payloads = samples[id].map(input => ({ code: p.code.join('\n'), method: id === 1989 ? 'catchMaximumAmountofPeople' : 'brightestPosition', args: id === 1989 ? input : [input], maxEvents: 1800, failOnTruncate: true }));
  const r = spawnSync(python, ['-c', "import json,sys,runpy\nf=runpy.run_path('problems/picture-trace.py')['picture_trace']\nprint(json.dumps([json.loads(f(p)) for p in json.load(sys.stdin)]))"], { input: JSON.stringify(payloads), encoding: 'utf8', maxBuffer: 8e6 });
  assert.equal(r.status, 0, r.stderr);
  JSON.parse(r.stdout).forEach((ref, i) => {
    const actual = run(id, samples[id][i]); assert.deepEqual(actual.answer, ref.answer);
    assert.deepEqual(actual.steps.map(s => ({ line: s.codeLines[0], locals: s.peopleLightsView.x, branch: s.peopleLightsView.condition })), ref.events.map(e => ({ line: e.line, locals: e.locals, branch: e.branch })));
    assert.equal(actual.steps.filter(s => s.final).length, 1);
  });
});
test('both picture types render every frame safely in VI/EN and reverse playback never mutates history', () => {
  const host = { innerHTML: '', querySelectorAll: () => [] }, ctx = vm.createContext({ lang: 'vi', $: () => host, escapeHtml: s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;') });
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-people-and-lights-pictures.js'), 'utf8'), ctx);
  for (const id of [1989, 2021]) for (const input of samples[id]) {
    const result = run(id, input), saved = JSON.stringify(result);
    for (const language of ['vi', 'en']) { ctx.lang = language; for (const step of result.steps.slice().reverse()) {
      ctx.renderPeopleLightsPictures(step);
      assert.doesNotMatch(host.innerHTML, /undefined|NaN|Infinity|\[object Object\]|<script|<img/);
      assert.match(host.innerHTML, new RegExp('data-source-line="' + step.codeLines[0] + '"'));
      assert.equal(host.innerHTML.includes('class="plp-result"'), step.final);
    } }
    assert.equal(JSON.stringify(result), saved);
  }
});
test('input forms, strict visual bounds, full live limits and registry integration remain valid', () => {
  const { SUPPORTED } = require('../problems');
  for (const id of [1989, 2021]) { assert.equal(SUPPORTED[id], lessons[id]); assert.equal(lessons[id].liveEditorDisabled, false); }
  assert.deepEqual(lessons[1989].liveArgs({ team: [0, 1], dist: 1 }), [[0, 1], 1]);
  for (const input of [samples[2021][0], [samples[2021][0]], { lights: samples[2021][0] }]) assert.deepEqual(lessons[2021].liveArgs(input), [samples[2021][0]]);
  for (const input of ['', null, {}, [[2], 1], [[0, 1], 0], [[0], 2], [Array(19).fill(0), 1]]) assert.throws(() => lessons[1989].builder(input), /1989/);
  for (const input of ['', null, {}, [], [[0, -1]], [[1e8 + 1, 0]], Array(7).fill([0, 1])]) assert.throws(() => lessons[2021].builder(input), /2021/);
  const team = Array.from({ length: 100000 }, (_, i) => i % 2), lights = Array(100000).fill([0, 0]);
  assert.equal(lessons[1989].liveArgs([team, 1])[0].length, 100000); assert.equal(lessons[2021].liveArgs(lights)[0].length, 100000);
  assert.deepEqual(nativeAnswers(1989, [[team, 1]]), [50000]); assert.deepEqual(nativeAnswers(2021, [lights]), [0]);
  const html = fs.readFileSync(require.resolve('../public/index.html'), 'utf8');
  for (const asset of ['people-and-lights-pictures.css', 'renderer-people-and-lights-pictures.js', 'dp-picture-refresh.css', 'trie-picture-ui.css', 'trie-picture-ui.js', 'requested-picture-lessons.css']) for (const id of [1989, 2021]) assert.match(html, new RegExp(asset.replaceAll('.', '\\.') + '[^>]+data-problem-ids="[^"]*\\b' + id + '\\b'));
});
