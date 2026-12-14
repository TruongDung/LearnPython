'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {runTrace}=require('../problems/wasm-picture-trace');
const lesson=require('../problems').SUPPORTED[1044];
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(require.resolve('../public/renderers-05.js'),'utf8'),ctx);

function longest(text) {
  for(let length=text.length-1;length>0;length--) {
    const seen=new Set();
    for(let i=0;i+length<=text.length;i++) {
      const word=text.slice(i,i+length);
      if(seen.has(word))return word;
      seen.add(word);
    }
  }
  return '';
}

test('1044 follows executed Python lines, including each window, without changing snapshots',()=>{
  assert.equal(lesson.debugMode,'line-by-line');
  for(const s of ['banana','abcabc','aaaaa','abcd','a','','<img><img>']){
    const run=lesson.builder(s);
    const trace=runTrace({code:lesson.code.join('\n'),method:'longestDupSubstring',args:lesson.liveArgs(s)});
    assert.deepEqual(run.steps.map(step=>step.codeLines),trace.events.map(record=>[record.line]));
    const before=JSON.stringify(run);
    run.steps.forEach((step,index)=>{
      const v=step.longestDupView;
      const event=trace.events[index];
      assert.deepEqual(Object.fromEntries(step.vars.map(({name,value})=>[name,value])),{...event.outer,...event.locals});
      assert.equal(v.answer,step.final?run.answer:null);
      for(const w of v.windows){
        assert.ok(w.index<=index);
        let hash=0;
        for (const ch of s.slice(w.start,w.start+v.trial.length))hash=(hash*26+ch.charCodeAt(0)-96+1000000007)%1000000007;
        assert.equal(w.hash,hash);
      }
      for(const language of ['vi','en']){
        const html=ctx.longestDuplicateHTML(v,language);
        assert.doesNotMatch(html,/undefined|NaN|object Object|<script|<img/);
        if(s==='banana' && v.final){
          assert.match(html,/class="both"/);
          assert.match(html,/\[1…3\]/);
          assert.match(html,/\[3…5\]/);
        }
      }
    });
    assert.equal(JSON.stringify(run),before);
    assert.equal(run.answer,longest(s));
  }
});

test('1044 rejects same-hash mismatches and preserves the previous best on a failed probe',()=>{
  // The two seven-letter windows differ in their base-26 value by exactly the modulus.
  const run=lesson.builder('aaaaaaadgehtyt');
  const collision=run.steps.find(step=>step.longestDupView.event==='collision').longestDupView;
  assert.equal(collision.matched,false);
  assert.equal(collision.previous,0);
  assert.equal(collision.start,7);
  assert.equal(run.answer,'aaaaaa');
  const last=lesson.builder('banana').steps.at(-1).longestDupView;
  assert.deepEqual(last.history.map(h=>[h.length,h.found]),[[3,true],[4,false]]);
  assert.deepEqual(last.best,{previous:1,start:3,length:3});
});

test('1044 agrees with exhaustive substring enumeration on generated strings',()=>{
  let seed=1044;
  const next=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  for(let i=0;i<36;i++){
    const text=Array.from({length:2+next()%14},()=>String.fromCharCode(97+next()%3)).join('');
    assert.equal(lesson.builder(text).answer,longest(text));
  }
  assert.equal(lesson.builder('a'.repeat(64)).answer,'a'.repeat(63));
  assert.throws(()=>lesson.builder('a'.repeat(65)),RangeError);
});
