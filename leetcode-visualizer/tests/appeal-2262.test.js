'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const lesson = require('../problems').SUPPORTED[2262];
const build = s => lesson.builder(JSON.stringify([s]));
const samples = ['abbca','code','aaaa','abc','abca','a','banana','abcabcabca'];

function dpValues(s) {
  return [...s].map((_,end)=>{
    let n = 0;
    for (let start=0;start<=end;start++) n += new Set(s.slice(start,end+1)).size;
    return n;
  });
}

test('2262 Python matches direct enumeration of all substrings',()=>{
  const words = [...samples];
  for (let mask=0; mask<64; mask++) {
    words.push(Array.from({length:6},(_,i)=>mask & (1<<i) ? 'b' : 'a').join(''));
  }
  for (const s of words) {
    const expected = dpValues(s);
    const {steps,answer} = build(s);
    let dp=0, ans=0;
    const lastSeen = {};
    for (const step of steps) {
      const {line,source,locals:x} = step.catalogLessonView;
      const {phase,i,prev,gain} = step.appeal2262View;
      assert.deepEqual(step.codeLines,[line]);
      assert.equal(source,lesson.code[line-1]);
      if (phase==='pick') {
        assert.equal(prev,lastSeen[s[i]] ?? -1);
        assert.equal(gain,i-prev);
      }
      if (phase==='gain') {
        dp += gain;
        assert.equal(dp,expected[i]);
      }
      if (phase==='sum') ans += dp;
      if (phase==='record') lastSeen[s[i]] = i;
      assert.equal(x.dp ?? 0,dp);
      assert.equal(x.ans,ans);
      if (i===null) assert.ok(step.vars.every(v=>!['i','c'].includes(v.name)));
    }
    assert.equal(answer,expected.reduce((a,b)=>a+b,0));
    assert.equal(answer,ans);
  }
});

test('2262 replays both languages, preserving jump targets',()=>{
  const host = {querySelectorAll:()=>[],querySelector:()=>null};
  const ctx = vm.createContext({$:()=>host});
  for (const name of ['picture-replay-controls','renderer-appeal-2262']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/'+name+'.js'),'utf8'),ctx);
  }
  for (const s of samples) {
    const {steps,answer} = build(s);
    const before = JSON.stringify(steps);
    ctx.steps = steps;
    for (const lang of ['vi','en']) {
      ctx.lang = lang;
      for (let at=steps.length-1;at>=0;at--) {
        ctx.stepIndex = at;
        ctx.renderAppeal2262(steps[at]);
        const html = host.innerHTML;
        const {phase,i,gain} = steps[at].appeal2262View;
        assert.doesNotMatch(html,/undefined|NaN|null|object Object/);
        assert.equal(html.includes('return '+answer),steps[at].final);
        assert.equal((html.match(/class="ap-row"/g)||[]).length,i===null?0:Math.min(7,i+1));
        if (phase==='gain') {
          assert.ok(html.includes('+'+gain),`gain badge at step ${at}`);
        }
        const targets = [...html.matchAll(/data-replay-step="(\d+)"\s+aria-label="s\[/g)];
        assert.equal(targets.length,s.length);
        targets.forEach((match,p)=>{
          const target = steps[Number(match[1])];
          assert.deepEqual(target.appeal2262View.phase,'sum');
          assert.equal(target.appeal2262View.i,p);
        });
      }
    }
    assert.equal(JSON.stringify(steps),before);
  }
});

test('2262 rejects invalid strings in the visualizer and live editor',()=>{
  for (const s of [null,'','aB','a b','<b>',1,['a']]) {
    assert.throws(()=>build(s));
    assert.throws(()=>lesson.liveArgs(JSON.stringify([s])));
  }
});
