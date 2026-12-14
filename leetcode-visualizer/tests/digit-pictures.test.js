'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {SUPPORTED} = require('../problems');
const {runTrace} = require('../problems/wasm-picture-trace');
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-digit-pictures.js'), 'utf8'), ctx);

for (const id of [273,564]) {
  test(id + ' follows the actual Python statements and renders both languages without mutating steps', () => {
    const lesson = SUPPORTED[id];
    const run = lesson.builder(lesson.defaultInput);
    const trace = runTrace({method:lesson.__catalog.method, args:lesson.__catalog.sample, code:lesson.code.join('\n')});
    assert.equal(run.answer, trace.answer);
    assert.deepEqual(run.steps.map(s=>s.codeLines), trace.events.map(e=>[e.line]));
    const before = JSON.stringify(run);
    for (const [i, step] of run.steps.entries()) {
      const v = step.catalogLessonView;
      assert.equal(v.source, lesson.code[v.line - 1]);
      for (const [key, value] of Object.entries(trace.events[i].locals)) assert.deepEqual(v.locals[key],value);
      for (const lang of ['vi','en']) {
        const html = ctx.digitPicturesHTML(step,lang);
        assert.match(html, /data-dg-jump/);
        assert.doesNotMatch(html, /undefined|NaN|object Object|<script/);
      }
    }
    assert.equal(JSON.stringify(run),before);
    assert.deepEqual(lesson.liveArgs(lesson.defaultInput),lesson.__catalog.sample);
    assert.deepEqual(lesson.liveArgs(JSON.stringify(lesson.__catalog.sample)),lesson.__catalog.sample);
  });
}

test('564 tries nearby mirrors, skips the input and breaks ties downwards', () => {
  const pal = n => String(n) === [...String(n)].reverse().join('');
  for (const n of [1,2,9,10,11,12,22,98,99,100,101,121,128,191,199,999,1000,1001,1221,9999,10000,12345,99009]) {
    let gap = 1;
    while (!pal(n-gap) && !pal(n+gap)) gap++;
    const run = SUPPORTED[564].builder(String(n));
    const view = run.steps.at(-1).digitView;
    assert.equal(run.answer,String(pal(n-gap) ? n-gap : n+gap));
    assert.equal(view.excluded,pal(n));
    assert.equal(view.gaps[n],undefined);
    assert.deepEqual(view.mirrors.map(m=>m.shift),[-1,0,1]);
    for (const [number,distance] of Object.entries(view.gaps)) {
      assert.ok(pal(number));
      assert.equal(Number(distance),Math.abs(Number(number)-n));
    }
  }
  const tie = SUPPORTED[564].builder('1000');
  assert.match(ctx.digitPicturesHTML(tie.steps.at(-1),'vi'),/chọn số nhỏ hơn/);
});

test('564 keeps large candidates and differences exact through JSON', () => {
  for (const [input, expected] of [['999999999999999999','1000000000000000001'],['100000000000000000','99999999999999999']]) {
    const run = SUPPORTED[564].builder(input), step = JSON.parse(JSON.stringify(run.steps.at(-1)));
    assert.equal(run.answer,expected);
    assert.equal(String(step.catalogLessonView.locals.best[1]),expected);
    assert.ok(ctx.digitPicturesHTML(step,'en').includes(expected));
    for (const [n,gap] of Object.entries(step.digitView.gaps)) {
      const diff = BigInt(n) - BigInt(input);
      assert.equal(BigInt(gap), diff < 0n ? -diff : diff);
    }
  }
});

test('273 spells teens, tens, hundreds and nonempty scales exactly once', () => {
  for (const [num,expected] of [[0,'Zero'],[10,'Ten'],[19,'Nineteen'],[20,'Twenty'],[40,'Forty'],[101,'One Hundred One'],
    [110,'One Hundred Ten'],[1000,'One Thousand'],[1000019,'One Million Nineteen'],[1000100000,'One Billion One Hundred Thousand'],
    [2147483647,'Two Billion One Hundred Forty Seven Million Four Hundred Eighty Three Thousand Six Hundred Forty Seven']]) {
    const run = SUPPORTED[273].builder(String(num));
    assert.equal(run.answer,expected);
    const view = run.steps.at(-1).digitView;
    assert.equal(view.done.length,num ? 4 : 0);
    if (num) assert.equal(view.groups.flatMap(g=>g.parts.map(p=>p.word)).join(' '),expected);
    for (const step of run.steps.filter(s=>s.digitView.event==='word')) {
      assert.deepEqual(step.digitView.parts.map(p=>p.word),step.catalogLessonView.locals.parts);
    }
  }
});

test('273 shows hundreds, tens and units and keeps 10–19 together', () => {
  for (const [input,terms] of [['345',[300,40,5]],['315',[300,15]],['19',[19]],['900',[900]]]) {
    const steps=SUPPORTED[273].builder(input).steps;
    const writing=steps.findLast(s=>s.digitView.event==='word');
    const html=ctx.digitPicturesHTML(writing,'vi');
    assert.deepEqual(Array.from(html.matchAll(/role="img" aria-label="(\d+)"/g),match=>Number(match[1])),terms);
    assert.match(html,/dg-lookup/);
    assert.ok(html.includes(writing.digitView.parts.at(-1).word));
  }
});

test('273 keeps draft words separate until the group is appended and supports replaying skipped groups', () => {
  const run = SUPPORTED[273].builder('1000019');
  const split = run.steps.find(s=>s.digitView.count===1);
  const writing = run.steps.findLast(s=>s.digitView.event==='word');
  const skipped = run.steps.find(s=>s.digitView.group===2 && s.digitView.event==='group');
  assert.match(ctx.digitPicturesHTML(split,'en'),/1,000,019 ÷ 1,000,000/);
  assert.match(ctx.digitPicturesHTML(writing,'en'),/dg-draft.*Nineteen/);
  assert.match(ctx.digitPicturesHTML(skipped,'vi'),/000 → ∅ Bỏ qua/);
  const final = ctx.digitPicturesHTML(run.steps.at(-1),'en');
  assert.doesNotMatch(final,/dg-draft/);
  assert.equal(final.match(/data-dg-group=/g).length,4);
});

test('273 highlights actual lookup indices for hundreds, tens, teens, units and scales', () => {
  for (const [input,table,index,word] of [['345','small',3,'Three'],['345','tens',4,'Forty'],
    ['345','small',5,'Five'],['315','small',15,'Fifteen'],['1000','labels',2,'Thousand']]) {
    const steps=SUPPORTED[273].builder(input).steps;
    const step=steps.find(s=>s.digitView.event==='word' && s.digitView.parts.at(-1).word.startsWith(word));
    const html=ctx.digitPicturesHTML(step,'vi');
    assert.ok(html.includes(table+'['+index+']'));
    assert.ok(html.includes('<span class="dg-active"><small>['+index+']</small>'+word+'</span>'));
    assert.equal(step.catalogLessonView.locals[table][index],word);
  }
});

test('invalid numbers are rejected consistently by the viewer and editor', () => {
  for (const [id, invalid] of [[273,['2147483648','-1','1.5','[1,2]']],[564,['0','01','1000000000000000000','<img>']]]) {
    for (const input of invalid) {
      assert.throws(()=>SUPPORTED[id].builder(input),RangeError);
      assert.throws(()=>SUPPORTED[id].liveArgs(input),RangeError);
    }
  }
});
