'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {runTrace}=require('../problems/wasm-picture-trace');
const lesson=require('../problems').SUPPORTED[1397];
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(require.resolve('../public/renderers-02.js'),'utf8'),ctx);

function enumerate(lower,upper,evil) {
  const word=[...lower];
  let count=0;
  for(;;) {
    const text=word.join('');
    if(!text.includes(evil))count++;
    if(text===upper)return count;
    let i=word.length-1;
    while(word[i]==='z')word[i--]='a';
    word[i]=String.fromCharCode(word[i].charCodeAt(0)+1);
  }
}

const examples=[['aa','da','b'],['aa','ad','ab'],['aaab','aaac','aab'],['abc','abc','bc']];

test('1397 keeps Python lines, variables, branch replays and cache links in sync',()=>{
  assert.equal(lesson.debugMode,'line-by-line');
  const seen=new Set();
  for(const [lower,s2,evil] of examples) {
    const run=lesson.builder(lower,{s2,evil});
    const trace=runTrace({code:lesson.code.join('\n'),method:'findGoodStrings',
      args:lesson.liveArgs(lower,{s2,evil}),maxEvents:15000,failOnTruncate:true});
    assert.deepEqual(run.steps.map(step=>step.codeLines),trace.events.map(e=>[e.line]));
    const before=JSON.stringify(run);
    run.steps.forEach((step,index)=>{
      const v=step.goodStrings1397View;
      seen.add(v.event);
      assert.deepEqual(Object.fromEntries(step.vars.map(({name,value})=>[name,value])),trace.events[index].locals);
      assert.equal(v.pos,v.prefix.length);
      const processed=v.prefix+(v.consumed?v.ch:'');
      assert.ok(processed.endsWith(evil.slice(0,v.k??v.matched)));
      if(v.event==='fallback')assert.equal(v.k,v.lps[v.fallback-1]);
      if(v.event==='reuse'){
        assert.ok(Number.isInteger(v.reuseIndex)&&v.reuseIndex<index);
        const cached=run.steps[v.reuseIndex].goodStrings1397View;
        assert.ok(['valid','store'].includes(cached.event));
        assert.equal(cached.total,v.ways);
        assert.equal(cached.pos,v.pos+1);
        assert.equal(cached.matched,v.k);
      }
      for(const [ch,count,at] of v.counts){
        assert.ok(at<=index);
        const replay=run.steps[at].goodStrings1397View;
        assert.equal(replay.event,count===null?'block':'add');
        assert.equal(replay.prefix+replay.ch,v.prefix+ch);
        assert.equal(replay.ways,count);
      }
      if(v.event!=='valid')assert.equal(v.total,v.counts.reduce((sum,row)=>sum+(row[1]??0),0));
      for(const language of ['vi','en']){
        const html=ctx.goodStrings1397HTML(v,language);
        assert.doesNotMatch(html,/undefined|NaN|object Object|<script/);
        if(v.final&&lower==='aa'&&s2==='da')assert.match(html,/25 \+ 0 \+ 25 \+ 1 = <b>51<\/b>/);
      }
    });
    assert.equal(JSON.stringify(run),before);
  }
  for(const event of ['reuse','add','block','fallback','valid','done'])assert.ok(seen.has(event));
});

test('1397 matches inclusive enumeration, including overlapping forbidden patterns',()=>{
  for(const [s1,s2,evil] of [...examples,['a','z','a'],['a','a','aa'],['z','z','z'],['gx','gz','x'],
    ['az','be','az'],['aaa','czz','aa'],['aaaa','abab','aba'],['ababa','abbac','abab'],['zzzzza','zzzzzz','az']]){
    assert.equal(lesson.builder(s1,{s2,evil}).answer,enumerate(s1,s2,evil));
  }
});

test('1397 covers the full demo range without truncation and rejects invalid inputs',()=>{
  const run=lesson.builder('aaaaaa',{s2:'zzzzzz',evil:'a'});
  assert.equal(run.answer,25**6);
  assert.equal(run.steps.at(-1).goodStrings1397View.total,run.answer);
  for(const [s1,s2,evil] of [['aa','a','b'],['b','a','a'],['a','z',''],['A','b','a'],
    ['a','z','abcde'],['aaaaaaa','zzzzzzz','b'],['a','z','<b>']]){
    assert.throws(()=>lesson.builder(s1,{s2,evil}),RangeError);
  }
});
