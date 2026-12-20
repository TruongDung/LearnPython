'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const lesson = require('../problems').SUPPORTED[2255];
const build = (words,s) => lesson.builder(JSON.stringify([words,s]));
const cases = [
  [['a','b','c','ab','bc','abc'],'abc'],
  [['a','a','aa','a'],'aa'],
  [['car','cart','cat','ca'],'cat'],
  [['apple','apps','pp'],'app'],
  [['','🎯','🎯ab','🎯abc','🎯x'],'🎯ab'],
  [[], 'abc'], [['','a'],''], [['<img>','<img>','&'],'<img>'],
];

test('2255 matches startsWith and counts only complete words at their Python increment', () => {
  for (const [words,s] of cases) {
    const {steps,answer} = build(words,s);
    const accepted = words.flatMap((w,i)=>s.startsWith(w)?[i]:[]);
    assert.equal(answer,accepted.length);
    const seen = [];
    for (const step of steps) {
      const {line,locals,source} = step.catalogLessonView;
      const {phase,i,j,matched} = step.prefix2255View;
      assert.deepEqual(step.codeLines,[line]);
      assert.equal(source,lesson.code[line-1]);
      if (phase==='count') seen.push(i);
      assert.equal(locals.count,seen.length);
      if (i!==null) assert.deepEqual([...s].slice(0,matched),[...words[i]].slice(0,matched));
      if (j===null) assert.ok(step.vars.every(v=>!['j','ch'].includes(v.name)));
      if (phase==='stop') assert.notEqual([...words[i]][j],[...s][j]);
      if (phase==='long') assert.ok([...words[i]].length>[...s].length);
    }
    assert.deepEqual(seen,accepted);
  }
});

test('2255 renders both languages without future counts or unescaped user markup', () => {
  const host = {querySelectorAll:()=>[],querySelector:()=>null};
  const ctx = vm.createContext({$:()=>host});
  const source = name=>fs.readFileSync(require.resolve('../public/'+name+'.js'),'utf8');
  const core = source('app-core');
  vm.runInContext(core.slice(core.indexOf('function escapeHtml('),core.indexOf('function shouldUseLineByLineDebug(')),ctx);
  vm.runInContext(source('picture-replay-controls'),ctx);
  vm.runInContext(source('renderer-count-prefixes-2255'),ctx);
  for (const [words,s] of cases) {
    const {steps,answer} = build(words,s);
    const before = JSON.stringify(steps);
    ctx.steps = steps;
    for (const lang of ['vi','en']) {
      ctx.lang = lang;
      for (let at=steps.length-1;at>=0;at--) {
        ctx.stepIndex = at;
        ctx.renderCountPrefixes2255(steps[at]);
        const html = host.innerHTML;
        assert.doesNotMatch(html,/undefined|NaN|<img>|object Object/);
        const {count} = steps[at].catalogLessonView.locals;
        assert.equal((html.match(/class="pass"[^>]*>\s*<small>/g)||[]).length,count);
        assert.equal(html.includes('return '+answer),steps[at].final);
        if (steps[at].prefix2255View.phase==='stop') assert.match(html,/fail cursor/);
        if (steps[at].final) assert.match(html,/cp-results/);
      }
    }
    assert.equal(JSON.stringify(steps),before);
  }
});

test('2255 handles 100 repeated entries and validates both input paths', () => {
  assert.equal(build(Array(100).fill('abcdefghij'),'abcdefghij').answer,100);
  for (const args of [[['a',3],'a'],['a','a'],[['a'],1],[['a'.repeat(1001)],'a']]) {
    assert.throws(()=>build(...args));
    assert.throws(()=>lesson.liveArgs(JSON.stringify(args)));
  }
});
