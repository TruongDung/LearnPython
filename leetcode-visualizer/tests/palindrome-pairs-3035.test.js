'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {runTrace} = require('../problems/wasm-picture-trace');
const lesson = require('../problems').SUPPORTED[3035];
const build = words=>lesson.builder(JSON.stringify([words]));
const host = {querySelector:()=>null,addEventListener(){}};
const ctx = vm.createContext({window:{},document:{getElementById:()=>host},$:()=>host});
vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-palindrome-pairs-3035.js'),'utf8'),ctx);
const ui = ctx.window.pairs3035;
const examples = [
  [['abbb','ba','aa'],3], [['abc','ab'],2], [['cd','ef','a'],1],
  [['aa','ab','bc','de'],2], [['aaa','a'],2], [['a','b','c'],3],
  [['ab','cd'],0], [['aabbcc','dd','ef'],2], [['abcdefghij','a','b'],2],
];

test('3035 follows each Python line, spending pairs before incrementing ans',()=>{
  for (const [words,expected] of examples) {
    const {steps,answer} = build(words);
    const trace = runTrace({code:lesson.code.join('\n'),method:'maxPalindromesAfterOperations',args:[words]});
    assert.equal(answer,expected);
    assert.deepEqual(steps.map(s=>s.codeLines),trace.events.map(e=>[e.line]));
    steps.forEach((s,i)=>{
      const {line,locals:x} = s.catalogLessonView;
      const {active,filled,short} = s.pairs3035View;
      const {rows,pool,spent} = ui.layout(s);
      for (const [key,v] of Object.entries(trace.events[i].locals)) assert.deepEqual(x[key],v);
      assert.equal(s.final,i===steps.length-1);
      if (line>=6) assert.equal(pool.length-spent,x.pairs);
      if (active!=null) assert.equal(rows[active].source.length,x.size);
      if (short) assert.ok(x.pairs<x.need);
      if (line===13) assert.equal(filled,x.ans+1);
      if (line===14) assert.equal(filled,x.ans);
    });
  }
});

test('3035 final drawing preserves every character and word length, including split pairs',()=>{
  const sorted = letters=>[...letters].sort().join('');
  for (const [words,expected] of examples) {
    const {rows} = ui.layout(build(words).steps.at(-1));
    const result = Array(words.length);
    for (const {slots,id} of rows) {
      result[id] = slots.join('');
      assert.equal(result[id].length,words[id].length);
    }
    assert.equal(sorted(result.join('')),sorted(words.join('')));
    assert.equal(result.filter(w=>w===[...w].reverse().join('')).length,expected);
  }
});

test('3035 matches exhaustive subset selection for small arrays',()=>{
  for (let n=0;n<32;n++) {
    const words = ['a','ba','bbb','abbc','ca'].filter((_,i)=>n&(1<<i)).concat('abd');
    const counts = {};
    for (const c of words.join('')) counts[c]=(counts[c]||0)+1;
    const pairs = Object.values(counts).reduce((s,c)=>s+Math.floor(c/2),0);
    let best = 0;
    for (let mask=0;mask<2**words.length;mask++) {
      const group=words.filter((_,i)=>mask&(1<<i));
      if (group.reduce((s,w)=>s+Math.floor(w.length/2),0)<=pairs) best=Math.max(best,group.length);
    }
    assert.equal(build(words).answer,best);
  }
});

test('3035 Learn and Debug replay reversibly with valid inputs in both languages',()=>{
  for (const bad of [[],[null],[''],['A'],['<img>'],'abc']) assert.throws(()=>build(bad));
  for (const [words] of examples) {
    const {steps} = build(words);
    const snapshot = JSON.stringify(steps), learn = ui.lesson(steps);
    for (const lang of ['vi','en']) {
      const initial=learn.board(learn.frames[0],null,lang);
      learn.move('0');
      assert.match(learn.board(learn.frames[0],null,lang),/aria-pressed="true"/);
      learn.reset();
      assert.equal(learn.board(learn.frames[0],null,lang),initial);
      for (const frame of learn.frames) assert.doesNotMatch(learn.board(frame,null,lang),/undefined|NaN/);
      for (const step of [...steps,...steps.slice().reverse()]) {
        ui.debug(step,lang);
        assert.doesNotMatch(host.innerHTML,/undefined|NaN|\[object Object\]/);
        assert.equal(host.innerHTML.includes('One arrangement')||host.innerHTML.includes('Một cách xếp'),step.final);
      }
    }
    assert.equal(JSON.stringify(steps),snapshot);
  }
});
