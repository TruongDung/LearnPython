'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const {SUPPORTED} = require('../problems');
const {runTrace} = require('../problems/wasm-picture-trace');
const lesson = SUPPORTED[192];
const sample = 'the day is sunny the the\nthe sunny is is';
const cases = [
  [sample,[['the',4],['is',3],['sunny',2],['day',1]]],
  ['sun rain wind\nrain sun',[['rain',2],['sun',2],['wind',1]]],
  ['   blue   sky\n\nblue\tblue   sky  ',[['blue',3],['sky',2]]],
  ['b a A b',[['b',2],['A',1],['a',1]]],
  ['word '.repeat(12)+'a a',[['word',12],['a',2]]],
  ['  \t\n',[]],['',[]],
];

test('192 counts each occurrence on its own Python line and sorts only after collecting pairs',()=>{
  assert.equal(lesson.debugMode,'line-by-line');
  for (const [text,expected] of cases) {
    const run = lesson.builder(text);
    assert.deepEqual(run.answer,expected);
    const trace = runTrace({code:lesson.code.join('\n'),method:'frequency',args:[text]});
    assert.deepEqual(run.steps.map(s=>s.codeLines),trace.events.map(e=>[e.line]));
    let seen = 0;
    const counts = new Map();
    run.steps.forEach((step,j)=>{
      const v = step.frequency192View;
      const e = trace.events[j];
      const {line,locals:x} = step.catalogLessonView;
      for (const [key,value] of Object.entries(e.locals))assert.deepEqual(x[key],value);
      if (line===6) {
        assert.equal(v.active,seen++);
        counts.set(x.word,(counts.get(x.word)??0)+1);
        assert.deepEqual(x.counts,Object.fromEntries(counts));
      } else if (line===5) assert.equal(v.active,e.branch?seen:null);
      assert.equal(v.processed,seen);
      if (line===8)assert.deepEqual(x.pairs,[...counts]);
      if (v.ranked)assert.deepEqual(x.pairs,expected);
    });
    assert.equal(run.steps.at(-1).final,true);
  }
});

test('192 preserves prior JSON inputs and accepts plain text in both modes',()=>{
  assert.deepEqual(lesson.liveArgs(lesson.defaultInput),[sample]);
  for (const [text,expected] of cases) {
    const input = JSON.stringify([text]);
    assert.deepEqual(lesson.liveArgs(input),[text]);
    assert.deepEqual(lesson.builder(input).answer,expected);
    assert.deepEqual(lesson.builder2(input).answer,expected);
  }
  assert.throws(()=>lesson.builder('[123]'),TypeError);
  assert.throws(()=>lesson.builder2('["a","b"]'));
});

test('192 shows each Shell command in order, separating adjacent counts from numeric sorting',()=>{
  for (const [text,expected] of cases) {
    const {steps,answer} = lesson.builder2(text);
    assert.deepEqual(answer,expected);
    assert.equal(steps.length,lesson.code2.length);
    steps.forEach((s,j)=>{
      assert.equal(s.codeBlock,2);
      assert.deepEqual(s.codeLines,[j+1]);
      assert.equal(s.final,j===5);
    });
  }
  const rows = lesson.builder2('  x x\na  x ').steps.map(s=>s.frequency192View.output);
  assert.deepEqual(rows,[['','x','x','a','x'],['x','x','a','x'],['a','x','x','x'],
    [['a',1],['x',3]],[['x',3],['a',1]],[['x',3],['a',1]]]);
});

test('192 safely renders each step, links repeated tokens to distinct counts and supports reverse replay',()=>{
  const host = {innerHTML:'',querySelectorAll:()=>[]};
  const core = fs.readFileSync(require.resolve('../public/app-core.js'),'utf8');
  const ctx = vm.createContext({$:()=>host,problemData:lesson});
  vm.runInContext(core.slice(core.indexOf('function escapeHtml('),core.indexOf('function shouldUseLineByLineDebug(')),ctx);
  for (const file of ['picture-replay-controls','renderer-word-frequency-192']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/'+file+'.js'),'utf8'),ctx);
  }
  for (const build of [lesson.builder,lesson.builder2]) {
    for (const text of [sample,'','<img> __proto__ toString <img> <script>']) {
      const {steps} = build(text);
      const before = JSON.stringify(steps);
      ctx.steps = steps;
      for (const lang of ['vi','en']) {
        ctx.lang = lang;
        for (const s of [...steps].reverse()) {
          ctx.renderWordFrequency192(s);
          assert.doesNotMatch(host.innerHTML,/<script|<img|undefined|NaN|\[object Object\]/);
          if (build===lesson.builder) {
            const tokens = [...host.innerHTML.matchAll(/data-replay-step="(\d+)" aria-label=/g)];
            assert.equal(tokens.length,s.catalogLessonView.locals.words.length);
            tokens.forEach((m,j)=>assert.equal(steps[m[1]].frequency192View.processed,j+1));
          }
        }
      }
      assert.equal(JSON.stringify(steps),before);
    }
  }
});
