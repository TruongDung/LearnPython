'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const {runTrace} = require('../problems/wasm-picture-trace');
const lesson = require('../problems').SUPPORTED[1961];
const build = args=>lesson.builder(JSON.stringify(args));
const cases = [
  ['iloveleetcode',['i','love','leetcode','apples'],'match'],
  ['ilov',['i','love','code'],'extra'],
  ['ilove',['i','live','code'],'mismatch'],
  ['ilovecode',['i','love'],'exhausted'],
  ['aa',['a','a','a'],'match'],
  ['abc',[],'exhausted'],
  ['<img>',['<img>'],'match'],
];

test('1961 follows Python line by line and only consumes a word on +=',()=>{
  assert.equal(lesson.debugMode,'line-by-line');
  for (const [s,words,result] of cases) {
    const {answer,steps} = build([s,words]);
    const trace = runTrace({code:lesson.code.join('\n'),method:'isPrefixString',args:[s,words]});
    assert.deepEqual(steps.map(step=>step.codeLines),trace.events.map(e=>[e.line]));
    assert.equal(answer,result==='match');
    assert.equal(steps.at(-1).prefix1961View.phase,result);
    let consumed = 0;
    steps.forEach((step,j)=>{
      const {line,locals,branch} = step.catalogLessonView;
      const {count,index} = step.prefix1961View;
      for (const [key,value] of Object.entries(trace.events[j].locals)) assert.deepEqual(locals[key],value);
      if (line===5) consumed++;
      assert.equal(count,consumed);
      assert.equal(locals.prefix,words.slice(0,count).join(''));
      if (line===4) assert.equal(index,branch?count:null);
      if (index!=null) assert.equal(words[index],locals.word);
      assert.equal(step.final,j===steps.length-1);
    });
  }
});

test('1961 accepts exactly the whole-word boundaries, including repeated words',()=>{
  for (const words of [['a','bc','de'],['aa','aa','b'],['b','b','ba']]) {
    const joined = words.join('');
    const valid = words.map((_,i)=>words.slice(0,i+1).join(''));
    for (let i=1;i<=joined.length;i++) {
      const s = joined.slice(0,i);
      assert.equal(build([s,words]).answer,valid.includes(s));
      assert.equal(build([s+'x',words]).answer,false);
    }
  }
});

test('1961 validates both the editor and replay inputs',()=>{
  for (const args of [[3,['abc']],['abc','abc'],['abc',['a',null]]]) {
    assert.throws(()=>build(args));
    assert.throws(()=>lesson.liveArgs(JSON.stringify(args)));
  }
});

test('1961 replays in both directions without changing the trace or exposing raw HTML',()=>{
  const host = {querySelectorAll:()=>[],querySelector:()=>null};
  const ctx = vm.createContext({$:()=>host});
  const source = name=>fs.readFileSync(require.resolve('../public/'+name+'.js'),'utf8');
  const core = source('app-core');
  vm.runInContext(core.slice(core.indexOf('function escapeHtml('),core.indexOf('function shouldUseLineByLineDebug(')),ctx);
  vm.runInContext(source('picture-replay-controls'),ctx);
  vm.runInContext(source('renderer-prefix-string-1961'),ctx);
  for (const [s,words] of cases) {
    const {steps} = build([s,words]);
    const before = JSON.stringify(steps);
    ctx.steps = steps;
    for (const lang of ['vi','en']) {
      ctx.lang = lang;
      for (const i of [...steps.keys(),...Array.from(steps.keys()).reverse()]) {
        ctx.stepIndex = i;
        ctx.renderPrefixString1961(steps[i]);
        const html = host.innerHTML;
        assert.doesNotMatch(html,/<img>|undefined|NaN|\[object Object\]/);
        const {prefix} = steps[i].catalogLessonView.locals;
        assert.equal(html.includes('ps-col ') && html.includes(' wrong '),!s.startsWith(prefix));
        assert.equal(html.includes('return '),steps[i].final);
        if (steps[i].codeLines[0]===5) assert.ok(html.includes('data-replay-step="'+i+'"'));
      }
    }
    assert.equal(JSON.stringify(steps),before);
  }
});
