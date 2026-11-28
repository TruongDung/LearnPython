'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), {spawnSync} = require('node:child_process');
const p = require('../problems').SUPPORTED[2234];
const official = [[[1,3,1,1],7,6,12,1], [[2,4,5,3],10,5,2,6]];
const cases = [...official, [[7,8],3,6,12,1], [[1],0,4,2,5], [[1,1,1],3,3,8,2], [[1,9,2],0,4,5,3], [[1,1],3,1,7,4], [Array(12).fill(1),1e10,100000,100000,100000]];
function brute([values,budget,target,full,partial]) {
  let best = 0;
  function allocate(i, left, complete, minimum) {
    if (i === values.length) { best = Math.max(best, complete * full + (minimum === Infinity ? 0 : minimum * partial)); return; }
    for (let add = 0; add <= Math.min(left, Math.max(0, target - values[i])); add++) {
      const value = values[i] + add;
      allocate(i + 1, left - add, complete + (value >= target), value < target ? Math.min(minimum, value) : minimum);
    }
  }
  allocate(0, budget, 0, Infinity); return best;
}

test('2234 unchanged Python agrees with independent exhaustive planting allocations', () => {
  const args = [...official];
  function arrays(length, prefix = []) {
    if (!length) { for (let target = 1; target <= 4; target++) for (let budget = 0; budget <= 5; budget++) for (let full = 1; full <= 3; full++) for (let partial = 1; partial <= 3; partial++) args.push([[...prefix],budget,target,full,partial]); return; }
    for (let value = 1; value <= 3; value++) arrays(length - 1, [...prefix,value]);
  }
  for (let n = 1; n <= 3; n++) arrays(n);
  let seed = 2234; const rand = max => { seed = (Math.imul(seed,1664525) + 1013904223) >>> 0; return seed % max; };
  for (let i = 0; i < 250; i++) args.push([Array.from({length:4 + rand(3)},()=>1 + rand(7)),rand(9),1 + rand(6),1 + rand(8),1 + rand(8)]);
  const script = 'import json,sys\nfrom bisect import bisect_right\nsource,args=json.load(sys.stdin)\nexec(source)\nprint(json.dumps([Solution().maximumBeauty(*a) for a in args]))';
  const result = spawnSync('python',['-c',script],{input:JSON.stringify([p.code.join('\n'),args]),encoding:'utf8',maxBuffer:4e6});
  assert.equal(result.status,0,result.stderr);
  const answers = JSON.parse(result.stdout);
  args.forEach((input,i)=>assert.equal(answers[i],brute(input),JSON.stringify(input)));
  assert.equal(args.length,8676);
});

test('2234 real line traces produce feasible pictures and commit only executed results', () => {
  for (const args of cases) {
    const run = p.builder(JSON.stringify(args));
    if (args[1] < 100) assert.equal(run.answer,brute(args));
    let best = null, trial = null;
    for (const step of run.steps) {
      const v = step.catalogLessonView, g = v.garden2234, x = v.locals;
      assert.equal(v.source,p.code[v.line - 1]); assert.equal(v.trace.truncated,false);
      assert.equal(v.result !== null,v.final);
      for (const witness of [g.trial,g.best,...g.alternatives].filter(Boolean)) {
        const [original,budget,target,full,partial] = args;
        assert.ok(witness.after.every((n,i)=>n >= original[i]));
        assert.deepEqual(witness.added,witness.after.map((n,i)=>n - original[i]));
        assert.equal(witness.used,witness.added.reduce((a,b)=>a + b,0));
        assert.ok(witness.used <= budget); assert.equal(witness.remaining + witness.used,budget);
        const incomplete = witness.after.filter(n=>n < target), complete = original.length - incomplete.length;
        assert.equal(witness.minimum,incomplete.length ? Math.min(...incomplete) : 0);
        assert.equal(witness.score,complete * full + witness.minimum * partial);
        assert.equal(witness.partialSpent + witness.fullSpent,witness.used);
      }
      if (v.line === 19 && v.branch === true) trial = null;
      if (v.line === 21) { trial = g.trial; assert.equal(trial.minimum,x.minIncomplete); }
      assert.deepEqual(g.trial,trial);
      if (v.line === 22 || v.final) best = g.best;
      assert.deepEqual(g.best,best);
      if (g.best && !v.final) assert.equal(g.best.score,x.ans);
      if (v.final) assert.equal(g.best.score,run.answer);
    }
    assert.ok(JSON.stringify(run).length < 1e6);
  }
});

test('2234 bilingual rendering is reversible, bounded and never embeds a second debugger', () => {
  const ctx = vm.createContext({});
  vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-gardens-2234.js'),'utf8'),ctx);
  for (const args of cases) {
    const run = p.builder(JSON.stringify(args)), saved = JSON.stringify(run);
    for (const step of run.steps) for (const lang of ['vi','en']) {
      const v = step.catalogLessonView, html = ctx.renderGardens2234(v,lang);
      assert.doesNotMatch(html,/NaN|undefined|\[object Object\]|iv-source|iv-debug|data-code-line|<button/);
      assert.match(html,/data-guided-id="2234"/);
      assert.equal(html.includes('data-garden-result='),v.final);
      assert.equal((html.match(/data-garden-id=/g) || []).length,args[0].length);
      assert.ok(html.length < 35000);
      assert.equal(ctx.renderGardens2234(v,lang),html);
    }
    const first = ctx.renderGardens2234(run.steps[0].catalogLessonView,'vi');
    ctx.renderGardens2234(run.steps.at(-1).catalogLessonView,'vi');
    assert.equal(ctx.renderGardens2234(run.steps[0].catalogLessonView,'vi'),first);
    assert.equal(JSON.stringify(run),saved);
  }
});

test('2234 rejects unsupported inputs and loads its pictures before the shared dispatcher', () => {
  for (const args of [[[],5,6,2,3],[Array(13).fill(1),5,6,2,3],[[0],5,6,2,3],[[1.1],5,6,2,3],[[1],-1,6,2,3],[[1],1e10+1,6,2,3],[[1],5,0,2,3],[[1],5,6,0,3]]) assert.throws(()=>p.builder(JSON.stringify(args)),/2234|12/);
  const index = fs.readFileSync(require.resolve('../public/index.html'),'utf8');
  for (const asset of ['gardens-2234.css','renderer-gardens-2234.js','illustrated-lessons.css','renderer-illustrated-lessons.js','guided-scenes.css','renderer-guided-scenes.js','catalog-lessons.css','renderer-catalog-lessons.js']) {
    const tag = index.match(new RegExp('<(?:script|link)\\b[^>]*(?:src|href)="' + asset.replaceAll('.','\\.') + '[^>]*>'))?.[0];
    assert.ok(tag,asset); assert.ok(tag.match(/data-problem-ids="([^"]+)"/)[1].split(/\s+/).includes('2234'),asset);
  }
  assert.ok(index.indexOf('src="renderer-gardens-2234.js') < index.indexOf('src="renderer-illustrated-lessons.js'));
  const css = fs.readFileSync(require.resolve('../public/gardens-2234.css'),'utf8');
  assert.match(css,/\[data-theme="light"\]/); assert.match(css,/@media\(max-width:600px\)/);
  assert.equal(p.__catalog.engine,'wasm');
});
