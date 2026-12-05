'use strict';

const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  vm = require('node:vm'),
  {
    spawnSync
  } = require('node:child_process');
const p = require('../problems/adjacent-removals-3561')[3561],
  {
    SUPPORTED
  } = require('../problems'),
  python = process.env.PYTHON || 'python3',
  alphabet = 'abcdefghijklmnopqrstuvwxyz';
const neighbors = (a, b) => alphabet[(alphabet.indexOf(a) + 1) % 26] === b || alphabet[(alphabet.indexOf(b) + 1) % 26] === a;
function oracle(s) {
  const ids = Array.from({
      length: s.length
    }, (_, i) => i),
    pairs = [],
    strings = [s];
  while (true) {
    let at = -1;
    for (let i = 0; i + 1 < ids.length; i++) if (neighbors(s[ids[i]], s[ids[i + 1]])) {
      at = i;
      break;
    }
    if (at < 0) break;
    pairs.push(ids.splice(at, 2));
    strings.push(ids.map(i => s[i]).join(''));
  }
  return {
    answer: strings.at(-1),
    pairs,
    strings
  };
}
const cases = ['abc', 'adcb', 'zadb', 'zaaz', 'aaaa', 'abcyz', 'a', 'z', 'az', 'za', 'cba', 'acac', 'abccba', 'azab', 'abab', 'yyzz', 'abcdefghijklmnopqrstuvwx'];
const cache = new Map(),
  run = s => {
    if (!cache.has(s)) cache.set(s, p.builder(s));
    return cache.get(s);
  };
test('3561 registers the dedicated Python debugger, handles official examples and preserves input formats', () => {
  assert.equal(SUPPORTED[3561], p);
  assert.equal(p.debugMode, 'line-by-line');
  assert.equal(p.liveEditorDisabled, false);
  assert.equal(p.sourceLanguage, 'python');
  for (const [input, result] of [['abc', 'c'], ['adcb', ''], ['zadb', 'db']]) assert.equal(run(input).answer, result);
  for (const input of ['abc', '"abc"', '["abc"]', ['abc']]) {
    assert.deepEqual(p.liveArgs(input), ['abc']);
    assert.equal(p.builder(input).answer, 'c');
  }
  assert.equal(p.builder(p.defaultInput).answer, '');
});
test('Python equals literal leftmost removal on every abcyz string through length six plus random full-alphabet inputs', () => {
  const inputs = [],
    letters = 'abcyz';
  for (let n = 1; n <= 6; n++) for (let number = 0; number < letters.length ** n; number++) {
    let value = number;
    inputs.push(Array.from({
      length: n
    }, () => {
      const ch = letters[value % letters.length];
      value = Math.floor(value / letters.length);
      return ch;
    }).join(''));
  }
  let seed = 31;
  for (let t = 0; t < 300; t++) {
    let s = '';
    for (let i = 0; i < 16; i++) {
      seed = seed * 48271 % 2147483647;
      s += alphabet[seed % 26];
    }
    inputs.push(s);
  }
  const r = spawnSync(python, ['-c', "import json,sys\np=json.load(sys.stdin);ns={};exec(p['code'],ns)\nprint(json.dumps([ns['Solution']().resultingString(s) for s in p['inputs']]))"], {
    input: JSON.stringify({
      code: p.code.join('\n'),
      inputs
    }),
    encoding: 'utf8',
    maxBuffer: 16e6
  });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), inputs.map(s => oracle(s).answer));
});
test('every stack operation preserves order and removes exactly the next leftmost pair, including wraparound and cascades', () => {
  for (const s of cases) {
    const r = run(s),
      ref = oracle(s);
    assert.equal(r.answer, ref.answer);
    assert.equal(r.steps.filter(s => s.final).length, 1);
    assert.ok(r.steps.at(-1).final);
    for (const step of r.steps) {
      const v = step.adjacentRemovals3561View,
        state = v.state;
      assert.equal(v.source, p.code[v.line - 1].trim());
      assert.deepEqual(state.stackIds.map(i => s[i]), v.x.stack);
      assert.ok(state.stackIds.every((id, i) => !i || id > state.stackIds[i - 1]));
      assert.ok(state.stackIds.every((id, i) => !i || !neighbors(s[state.stackIds[i - 1]], s[id])));
      assert.equal(new Set(state.removed).size, state.removed.length);
      assert.equal(state.removed.length, state.history.length * 2);
      assert.deepEqual(state.history.map(pair => [pair.left, pair.right]), ref.pairs.slice(0, state.history.length));
      const remaining = Array.from({
        length: s.length
      }, (_, i) => i).filter(i => !state.removed.includes(i));
      assert.deepEqual(v.remaining, remaining);
      assert.equal(v.remaining.map(i => s[i]).join(''), ref.strings[state.history.length]);
      if (v.checking && state.current.match) {
        assert.deepEqual([state.current.left, state.current.right], ref.pairs[state.history.length]);
        const left = v.remaining.indexOf(state.current.left);
        assert.equal(v.remaining[left + 1], state.current.right);
      }
      if (!v.final) assert.equal(v.answer, null);
    }
    const final = r.steps.at(-1).adjacentRemovals3561View;
    assert.equal(final.state.actions.length, s.length);
    assert.equal(final.state.removed.length + final.state.stackIds.length, s.length);
    assert.equal(new Set([...final.state.removed, ...final.state.stackIds]).size, s.length);
    assert.equal(final.x.stack.join(''), r.answer);
    assert.equal(r.answer.length, s.length - 2 * ref.pairs.length);
  }
  const cascade = run('adcb').steps.at(-1).adjacentRemovals3561View;
  assert.deepEqual(cascade.state.history.map(h => [h.left, h.right]), [[1, 2], [0, 3]]);
  assert.ok(run('zaaz').steps.some(step => step.adjacentRemovals3561View.state.current?.difference === 25));
});
test('every physical source line, branch, local and result agrees with standalone CPython', () => {
  const payload = cases.map(s => ({
    code: p.code.join('\n'),
    method: 'resultingString',
    args: [s],
    maxEvents: 1000,
    failOnTruncate: true
  }));
  const r = spawnSync(python, ['-c', "import json,sys,runpy\nf=runpy.run_path('problems/picture-trace.py')['picture_trace']\nprint(json.dumps([json.loads(f(p)) for p in json.load(sys.stdin)]))"], {
    input: JSON.stringify(payload),
    encoding: 'utf8',
    maxBuffer: 16e6
  });
  assert.equal(r.status, 0, r.stderr);
  JSON.parse(r.stdout).forEach((ref, i) => {
    const actual = run(cases[i]);
    assert.equal(actual.answer, ref.answer);
    assert.deepEqual(actual.steps.map(s => ({
      line: s.codeLines[0],
      scope: s.adjacentRemovals3561View.scope,
      branch: s.adjacentRemovals3561View.condition,
      locals: Object.fromEntries(s.vars.map(v => [v.name, v.value]))
    })), ref.events.map(e => ({
      line: e.line,
      scope: e.scope,
      branch: e.branch,
      locals: e.locals
    })));
  });
});
test('bilingual pictures replay immutably, expose only past removals, and distinguish a missing top from a mismatch', () => {
  const host = {
      innerHTML: '',
      querySelectorAll: () => []
    },
    ctx = vm.createContext({
      lang: 'vi',
      $: () => host,
      escapeHtml: x => String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
    });
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-adjacent-removals-3561.js'), 'utf8'), ctx);
  for (const s of cases) {
    const r = run(s),
      saved = JSON.stringify(r);
    for (const language of ['vi', 'en']) {
      ctx.lang = language;
      for (const step of [...r.steps].reverse()) {
        ctx.renderAdjacentRemovals3561(step);
        assert.match(host.innerHTML, new RegExp('data-source-line="' + step.codeLines[0] + '"'));
        assert.doesNotMatch(host.innerHTML, /undefined|NaN|Infinity|object Object|<script|<img/);
        assert.equal(host.innerHTML.includes('ar3561-result'), step.final);
        assert.equal((host.innerHTML.match(/data-ar3561-go=/g) || []).length, step.adjacentRemovals3561View.state.history.length);
      }
    }
    assert.equal(JSON.stringify(r), saved);
  }
});
test('visual bounds are strict, live supports 100000 characters, and large linear scans preserve exact results', () => {
  for (const input of ['', null, [], ['a', 'b'], 4, 'UP', 'a b', '<script>', 'a'.repeat(25), '[']) assert.throws(() => p.builder(input), /3561/);
  assert.deepEqual(p.liveArgs('a'.repeat(100000)), ['a'.repeat(100000)]);
  assert.throws(() => p.liveArgs('a'.repeat(100001)), /3561/);
  const inputs = ['a'.repeat(100000), 'ab'.repeat(50000), 'z'.repeat(50000) + 'a'.repeat(50000), 'ac'.repeat(50000)],
    r = spawnSync(python, ['-c', "import json,sys\np=json.load(sys.stdin);ns={};exec(p['code'],ns)\nprint(json.dumps([ns['Solution']().resultingString(s) for s in p['inputs']]))"], {
      input: JSON.stringify({
        code: p.code.join('\n'),
        inputs
      }),
      encoding: 'utf8',
      maxBuffer: 2e6
    });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), [inputs[0], '', '', inputs[3]]);
});
test('the renderer, responsive source layout and independent code themes are lazily wired without changing other lesson registrations', () => {
  const html = fs.readFileSync(require.resolve('../public/index.html'), 'utf8');
  for (const asset of ['adjacent-removals-3561.css', 'renderer-adjacent-removals-3561.js', 'dp-picture-refresh.css', 'trie-picture-ui.css', 'trie-picture-ui.js', 'requested-picture-lessons.css']) assert.match(html, new RegExp(asset.replaceAll('.', '\\.') + '[^>]+data-problem-ids="[^"]*\\b3561\\b'));
  for (const file of ['app-core.js', 'trie-picture-ui.js']) assert.match(fs.readFileSync(require.resolve('../public/' + file), 'utf8'), /\b3561\b/);
  const legacy = require('../problems/guided-3000-4000'),
    special = {
      ...require('../problems/stone-removal-game-3360'),
      ...require('../problems/routes-bits-pictures'),
      ...require('../problems/first-matching-3884'),
      3561: p
    };
  for (const [id, q] of Object.entries(legacy)) assert.equal(SUPPORTED[id], special[id] ?? q);
});
