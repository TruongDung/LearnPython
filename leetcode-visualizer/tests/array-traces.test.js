'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const { SUPPORTED: lessons } = require('../problems');

function renderAll(id, run) {
  const host = { querySelectorAll: () => [] };
  const ctx = vm.createContext({ steps: run.steps, $: () => host });
  for (const file of ['picture-replay-controls', 'renderer-array-traces']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/' + file + '.js'), 'utf8'), ctx);
  }
  const render = {321:ctx.renderMaximum321,381:ctx.renderRandomizedCollection381View,548:ctx.renderEqualSplit548}[id];
  const before = JSON.stringify(run);
  for (const lang of ['vi','en']) run.steps.forEach((step, stepIndex) => {
    Object.assign(ctx,{lang,stepIndex});
    render(step);
    assert.equal(step.codeLines.length, 1);
    assert.ok(lessons[id].code[step.codeLines[0]-1].trim());
    assert.ok(host.innerHTML.includes('data-line="' + step.codeLines[0] + '"'));
    assert.doesNotMatch(host.innerHTML, /undefined|NaN|\[object Object\]/);
  });
  assert.equal(JSON.stringify(run), before);
  assert.equal(run.steps.filter(s => s.final).length, 1);
  assert.ok(run.steps.at(-1).final);
}

for (const id of [321,381,548]) test('#' + id + ' replays every line in both languages', () => {
  const p = lessons[id];
  assert.equal(p.debugMode,'line-by-line');
  assert.equal(p.difficulty,'hard');
  renderAll(id, p.builder(p.defaultInput));
});

test('#321 compares suffixes and preserves digit origins', () => {
  const p = lessons[321];
  const run = p.builder('6,7', {nums2:'6,0,4',k:5});
  assert.deepEqual(run.answer,[6,7,6,0,4]);
  assert.deepEqual(run.steps.at(-1).maximum321View.bestOrigins,['A','A','B','B','B']);
  renderAll(321,run);
  const sample = p.builder(p.defaultInput);
  assert.deepEqual(sample.answer,[9,8,6,5,3]);
  assert.equal(sample.steps.at(-1).maximum321View.winningSplit,2);
  assert.throws(()=>p.builder('11,2'),/321/);
  assert.throws(()=>p.builder('1',{nums2:'2',k:3}),/321/);
  const options = (a,b,k) => {
    if (!k) return [''];
    const out = [];
    for (let i=0;i<a.length;i++) for (const tail of options(a.slice(i+1),b,k-1)) out.push(a[i]+tail);
    for (let j=0;j<b.length;j++) for (const tail of options(a,b.slice(j+1),k-1)) out.push(b[j]+tail);
    return out;
  };
  for (const [a,b] of [[[0,0],[0,0]], [[5,5,2],[5,7]], [[3,9],[8,9]], [[9],[9,9,1]]]) {
    for (let k=1;k<=a.length+b.length;k++) {
      assert.equal(p.builder(a.join(','),{nums2:b.join(','),k}).answer.join(''),options(a,b,k).sort().at(-1));
    }
  }
});

test('#381 keeps every duplicate addressable, including when the tail has the removed value', () => {
  const p = lessons[381];
  for (const input of [p.defaultInput, 'insert 7 | insert 3 | insert 7 | remove 7 | getRandom',
    'insert -3 | remove -3 | remove -3 | getRandom', 'insert 0 | insert 1 | remove 1 | getRandom']) {
    const run = p.builder(input,{seed:42});
    assert.deepEqual(run.answer,p.builder(input,{seed:42}).answer);
    renderAll(381,run);
    for (const {randomizedCollection381View:v} of run.steps) {
      if (v.returning) {
        assert.ok(v.invariantOk);
        if (v.index != null) assert.equal(v.result,v.values[v.index]);
      }
    }
  }
  assert.deepEqual(p.builder('insert(7);insert(7);remove(7);getRandom').answer,[true,false,true,7]);
  assert.throws(()=>p.builder('insert abc'),/381/);
});

test('#548 matches all possible cut triples and displays a valid witness', () => {
  const p = lessons[548];
  for (const a of [[1,2,1,2,1,2,1], [1,2,1,2,1,2,2], [1,2,8,3,7,2,1,5,3], [-1,0,-1,2,-1,0,-1], [0,0,0], Array(9).fill(0)]) {
    const run = p.builder(JSON.stringify([a]));
    const sum = (l,r) => a.slice(l,r).reduce((n,x)=>n+x,0);
    const equal = (i,j,k) => new Set([sum(0,i),sum(i+1,j),sum(j+1,k),sum(k+1)]).size === 1;
    let possible = false;
    for (let i=1;i<a.length;i++) for (let j=i+2;j<a.length;j++) for(let k=j+2;k<a.length-1;k++) possible ||= equal(i,j,k);
    assert.equal(run.answer,possible);
    const {i,j,k} = run.steps.at(-1).equalSplit548View;
    if (possible) assert.ok(i>0 && j>i+1 && k>j+1 && k<a.length-1 && equal(i,j,k));
    renderAll(548,run);
  }
});
