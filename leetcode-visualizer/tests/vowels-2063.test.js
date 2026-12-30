'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const lesson = require('../problems').SUPPORTED[2063];
const build = word => lesson.builder(JSON.stringify([word]));
const samples = ['aba','abc','ltcd','aeiou','noosabasboosa','o','b','banana','aaaaaaaaaa'];

function endings(word) {
  return [...word].map((_,end)=>{
    let n = 0;
    for (let start=0;start<=end;start++) {
      n += (word.slice(start,end+1).match(/[aeiou]/g) ?? []).length;
    }
    return n;
  });
}

test('2063 Python matches direct enumeration of all substrings',()=>{
  const words = [...samples];
  for (let mask=0; mask<64; mask++) {
    words.push(Array.from({length:6},(_,i)=>mask & (1<<i) ? 'e' : 't').join(''));
  }
  for (const word of words) {
    const expected = endings(word);
    const {steps,answer} = build(word);
    let sum=0, ending=0;
    for (const step of steps) {
      const {line,source,locals:x} = step.catalogLessonView;
      const {phase,i} = step.vowels2063View;
      assert.deepEqual(step.codeLines,[line]);
      assert.equal(source,lesson.code[line-1]);
      if (phase==='add') {
        assert.ok('aeiou'.includes(word[i]));
        ending += i+1;
      }
      if (phase==='sum') {
        assert.equal(ending,expected[i]);
        sum += ending;
      }
      assert.equal(x.ending,ending);
      assert.equal(x.total ?? 0,sum);
      if (i===null) assert.ok(step.vars.every(v=>!['i','ch'].includes(v.name)));
    }
    assert.equal(answer,expected.reduce((a,b)=>a+b,0));
    assert.equal(answer,sum);
  }
});

test('2063 replays both languages, preserving individual writes and jump targets',()=>{
  const host = {querySelectorAll:()=>[],querySelector:()=>null};
  const ctx = vm.createContext({$:()=>host});
  for (const name of ['picture-replay-controls','renderer-vowels-2063']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/'+name+'.js'),'utf8'),ctx);
  }
  for (const word of samples) {
    const {steps,answer} = build(word);
    const before = JSON.stringify(steps);
    ctx.steps = steps;
    for (const lang of ['vi','en']) {
      ctx.lang = lang;
      for (let at=steps.length-1;at>=0;at--) {
        ctx.stepIndex = at;
        ctx.renderVowels2063(steps[at]);
        const html = host.innerHTML;
        const {phase,i} = steps[at].vowels2063View;
        assert.doesNotMatch(html,/undefined|NaN|null|object Object/);
        assert.equal(html.includes('return '+answer),steps[at].final);
        assert.equal((html.match(/class="vw-row"/g)||[]).length,i===null?0:Math.min(7,i+1));
        if (phase==='add') assert.equal((html.match(/>\+1<\/b>/g)||[]).length,Math.min(7,i+1));
        const targets = [...html.matchAll(/data-replay-step="(\d+)"\s+aria-label="word\[/g)];
        assert.equal(targets.length,word.length);
        targets.forEach((match,p)=>{
          const s = steps[Number(match[1])];
          assert.deepEqual(s.vowels2063View,{phase:'sum',i:p});
        });
      }
    }
    assert.equal(JSON.stringify(steps),before);
  }
});

test('2063 rejects invalid words in the visualizer and live editor',()=>{
  for (const w of [null,'','aB','a b','<b>',1,['a']]) {
    assert.throws(()=>build(w));
    assert.throws(()=>lesson.liveArgs(JSON.stringify([w])));
  }
});
