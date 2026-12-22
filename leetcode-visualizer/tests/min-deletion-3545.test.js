'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const lesson = require('../problems').SUPPORTED[3545];
const build = (s,k) => lesson.builder(JSON.stringify([s,k]));
const cases = [
  ['abracadabra',2], ['abc',2], ['aabb',2], ['yyyzzzz',1], ['abacabad',2],
  ['zzzaabbcc',1], ['a',26], ['aaaaaaaaaabbbc',1], ['abac',3],
];

// Exhaustively choose the set of letters to keep, independent of frequency sorting.
function optimum(s,k) {
  const letters = [...new Set(s)];
  let best = s.length;
  for (let mask=0;mask<2**letters.length;mask++) {
    const keep = letters.filter((_,i)=>mask & (1<<i));
    if (keep.length<=k) best = Math.min(best,[...s].filter(c=>!keep.includes(c)).length);
  }
  return best;
}

test('3545 matches exhaustive choices, including ties and early returns',()=>{
  for (let a=1;a<=3;a++) for (let b=1;b<=3;b++) for (let c=1;c<=3;c++) {
    const s = 'c'.repeat(c)+'a'.repeat(a)+'b'.repeat(b);
    for (const k of [1,2,3,4]) assert.equal(build(s,k).answer,optimum(s,k));
  }
});

test('3545 trace changes a count or removes a group only when the Python write runs',()=>{
  for (const [s,k] of cases) {
    const {steps,answer} = build(s,k);
    const freq = {}, removed = new Set();
    let scanned = 0;
    for (const step of steps) {
      const {line,source,locals:x} = step.catalogLessonView;
      const v = step.deletion3545View;
      assert.equal(source,lesson.code[line-1]);
      assert.deepEqual(step.codeLines,[line]);
      if (v.index!==null) assert.equal(x.ch,s[v.index]);
      if (line===5) {
        const ch = s[scanned++];
        freq[ch] = (freq[ch]??0)+1;
      }
      if (line===14) removed.add(x.ch);
      assert.deepEqual(x.freq,freq);
      assert.equal(v.scanned,scanned);
      assert.equal(v.removed,removed.size);
      assert.equal(x.deleted??0,[...s].filter(ch=>removed.has(ch)).length);
      if (x.order) assert.deepEqual(x.order,Object.keys(freq).sort((a,b)=>freq[a]-freq[b]));
    }
    assert.equal(scanned,s.length);
    assert.ok(new Set([...s].filter(ch=>!removed.has(ch))).size<=k);
    assert.equal(answer,optimum(s,k));
    assert.equal(steps.at(-1).codeLines[0],answer ? 16 : 9);
  }
});

test('3545 replay labels each bar, jumps to actual writes and preserves previous frames',()=>{
  const host = {querySelectorAll:()=>[]};
  const ctx = vm.createContext({$:()=>host});
  for (const name of ['picture-replay-controls','renderer-min-deletion-3545']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/'+name+'.js'),'utf8'),ctx);
  }
  for (const [s,k] of cases) {
    const {steps} = build(s,k);
    const before = JSON.stringify(steps);
    ctx.steps = steps;
    for (const lang of ['vi','en']) {
      ctx.lang = lang;
      for (let at=steps.length-1;at>=0;at--) {
        ctx.stepIndex = at;
        ctx.renderMinDeletion3545(steps[at]);
        const html = host.innerHTML;
        const x = steps[at].catalogLessonView.locals;
        assert.doesNotMatch(html,/undefined|NaN|null|object Object/);
        assert.equal(html.includes('class="md-kept"'),steps[at].final);
        if (steps[at].final && steps[at].deletion3545View.removed <= 1) {
          assert.ok(html.includes('return '+steps[at].catalogLessonView.result));
        }
        const bars = [...html.matchAll(/data-replay-step="(\d+)" data-letter="(.)" data-freq="(\d+)"/g)];
        assert.equal(bars.length,new Set(s).size);
        for (const [,target,ch,count] of bars) {
          assert.equal(Number(count),x.freq[ch]??0);
          const dest = steps[Number(target)];
          assert.equal(dest.catalogLessonView.locals.ch,ch);
          assert.equal(dest.deletion3545View.phase,x.order?.slice(0,x.extra).includes(ch)?'remove':'count');
        }
      }
    }
    assert.equal(JSON.stringify(steps),before);
  }
});

test('3545 validates inputs before rendering or live editing',()=>{
  for (const input of [['abc',0],['a',27],['a',1.5],['',2],['A',1],['<img>',2],[42,2]]) {
    assert.throws(()=>build(...input));
    assert.throws(()=>lesson.liveArgs(JSON.stringify(input)));
  }
});
