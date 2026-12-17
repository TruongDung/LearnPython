'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const {runTrace} = require('../problems/wasm-picture-trace');
const lesson = require('../problems').SUPPORTED[531];
const build = picture=>lesson.builder(JSON.stringify([picture]));

const examples = [
  ['WWB','WBW','BWW'], ['BBWW','WWBW','WWBW','WWWB'],
  ['WWBWW'], ['WWW','WWW'], ['B'], ['B','B'], ['BB','BB'],
  [['B','W','W'],['W','B','W']],
];

test('531 follows each executed statement, including separate row and column increments',()=>{
  assert.equal(lesson.debugMode,'line-by-line');
  for (const picture of examples) {
    const {steps,answer} = build(picture);
    const trace = runTrace({code:lesson.code.join('\n'),method:'findLonelyPixel',args:[picture]});
    assert.deepEqual(steps.map(s=>s.codeLines),trace.events.map(e=>[e.line]));
    let hits = 0;
    const rows = picture.map(()=>0);
    const cols = Array(picture[0].length).fill(0);
    steps.forEach((s,j)=>{
      const {line,locals,branch} = s.catalogLessonView;
      const {r,c} = s.pixel531View;
      assert.equal(s.final,j===steps.length-1);
      for (const [key,value] of Object.entries(trace.events[j].locals)) assert.deepEqual(locals[key],value);
      if ([6,7,12,13].includes(line) && !branch)assert.equal(c,null);
      if (line===9)rows[r]++;
      if (line===10)cols[c]++;
      if (line===20)hits++;
      if (locals.row_count)assert.deepEqual(locals.row_count,rows);
      if (locals.col_count)assert.deepEqual(locals.col_count,cols);
      assert.equal(locals.answer??0,hits);
    });
    assert.equal(answer,hits);
  }
});

test('531 agrees with a pairwise conflict check for all 2 × 3 pictures',()=>{
  for (let mask=0;mask<64;mask++) {
    const picture = [0,1].map(r=>[0,1,2].map(c=>mask & (1<<(3*r+c))?'B':'W').join(''));
    const black = Array.from({length:6},(_,i)=>i).filter(i=>mask & (1<<i));
    const lonely = black.filter(i=>black.every(j=>i===j || (i%3!==j%3 && Math.floor(i/3)!==Math.floor(j/3))));
    const {answer,steps} = build(picture);
    assert.equal(answer,lonely.length);
    assert.deepEqual(steps.filter(s=>s.codeLines[0]===20).map(({pixel531View:v})=>3*v.r+v.c),lonely);
  }
});

test('531 rejects empty or malformed pictures in both the viewer and editor',()=>{
  for (const p of [[],[''],['W','BW'],['x'],['WB',null],[['BW']],[['B',1]],['<img>']]) {
    assert.throws(()=>build(p));
    assert.throws(()=>lesson.liveArgs(JSON.stringify([p])));
  }
});

test('531 renders reversible per-cell links, conflict markers and only the answers already found',()=>{
  const host = {querySelectorAll:()=>[],querySelector:()=>null};
  const ctx = vm.createContext({$:()=>host});
  for (const name of ['picture-replay-controls','renderer-lonely-pixel-531']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/'+name+'.js'),'utf8'),ctx);
  }
  for (const picture of examples) {
    const {steps} = build(picture);
    ctx.steps = steps;
    const before = JSON.stringify(steps);
    for (const lang of ['vi','en']) {
      ctx.lang = lang;
      for (let j=steps.length-1;j>=0;j--) {
        ctx.stepIndex = j;
        const s = steps[j];
        ctx.renderLonelyPixel531(s);
        const html = host.innerHTML;
        assert.doesNotMatch(html,/NaN|undefined|\[object Object\]|<script/);
        const cells = [...html.matchAll(/class="px-cell ([^"]*)" data-replay-step="(\d+)"/g)];
        const {line,locals:x} = s.catalogLessonView;
        assert.equal(cells.length,x.rows*x.cols);
        assert.equal(cells.filter(m=>m[1].includes('pass')).length,x.answer??0);
        if (line===17 || line===19)assert.ok(cells.some(m=>m[1].includes('conflict')));
        cells.forEach((m,id)=>{
          const frame = steps[Number(m[2])];
          const {r,c} = frame.pixel531View;
          assert.equal(id,r*x.cols+c);
          assert.ok([15,17,19,20].includes(frame.codeLines[0]));
        });
      }
    }
    assert.equal(JSON.stringify(steps),before);
  }
});
