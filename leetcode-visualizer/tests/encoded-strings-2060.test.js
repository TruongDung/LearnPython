'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const lesson = require('../problems').SUPPORTED[2060];
const build = (a,b) => lesson.builder(JSON.stringify([a,b]));
const samples = [
  ['internationalization','i18n',true], ['l123e','44',true], ['a5b','c5b',false],
  ['12','9abc',true], ['a12b','a12c',false], ['1a2b','a2bb',true],
  ['aaa','2',false], ['1','2',false], ['x','x',true], ['999','999',true],
  ['2','ab',true], ['ab','2',true], ['9abc','12',true], ['123','6',true],
];

// Independent oracle: enumerate all partitions and compare the resulting patterns.
function expand(s) {
  if (!s) return [''];
  if (!Number(s[0])) return expand(s.slice(1)).map(rest => s[0]+rest);
  const out = [];
  for (let end=1; end<=s.length && Number(s[end-1]); end++) {
    for (const rest of expand(s.slice(end))) out.push('?'.repeat(Number(s.slice(0,end)))+rest);
  }
  return out;
}
function compatible(a,b) {
  return a.length===b.length && [...a].every((ch,i)=>ch==='?' || b[i]==='?' || ch===b[i]);
}

test('2060 matches all digit splits and letter alignments on small inputs', () => {
  const inputs = ['a','b','ab','1','11','2','12','a1','2b','b2a','1a1','12a','aa2','11b1'];
  for (const a of inputs) for (const b of inputs) {
    const expected = expand(a).some(l=>expand(b).some(r=>compatible(l,r)));
    assert.equal(build(a,b).answer,expected,a+' / '+b);
  }
});

function renderer() {
  const host = {querySelectorAll:()=>[]};
  const ctx = vm.createContext({$:()=>host});
  for (const name of ['picture-replay-controls','renderer-encoded-strings-2060']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/'+name+'.js'),'utf8'),ctx);
  }
  return {ctx,host};
}

test('2060 aligns the active DFS path, cache jumps and exact Python lines', () => {
  const {ctx} = renderer();
  let hits = 0;
  for (const [a,b,expected] of samples) {
    const {steps,answer} = build(a,b);
    assert.equal(answer,expected);
    const states = new Set();
    steps.forEach((step,at)=>{
      const {line,source,locals:x,frames} = step.catalogLessonView;
      const {entry,parent,states:visited,cachedAt} = step.encoded2060View;
      assert.deepEqual(step.codeLines,[line]);
      assert.equal(lesson.code[line-1],source);
      if (line === 9) {
        states.add([x.i,x.j,x.diff].join(','));
        assert.equal(entry,at);
      }
      assert.equal(visited,states.size);
      if (entry!==null) {
        const [l,r] = ctx.encoding2060Path(step);
        assert.equal(l.text.length-r.text.length,x.diff);
        assert.equal(l.parts.map(p=>p.token).join(''),a.slice(0,x.i));
        assert.equal(r.parts.map(p=>p.token).join(''),b.slice(0,x.j));
        assert.equal(steps[entry].catalogLessonView.frames.length,frames.length);
        if (parent!==null) assert.equal(steps[parent].catalogLessonView.frames.length,frames.length-1);
      }
      if (cachedAt!=null) {
        hits++;
        assert.ok(cachedAt<at);
        assert.ok(steps[cachedAt].catalogLessonView.returning);
        assert.equal(steps[cachedAt].catalogLessonView.returned,step.catalogLessonView.returned ?? step.catalogLessonView.branch);
      }
    });
    const leaf = steps[steps.at(-1).encoded2060View.leaf];
    assert.equal(leaf.catalogLessonView.returned,expected);
    if (expected) {
      const [l,r] = ctx.encoding2060Path(leaf);
      assert.ok(compatible(l.text,r.text));
      assert.equal(l.head,a.length);
      assert.equal(r.head,b.length);
    }
  }
  assert.ok(hits>0);
});

test('2060 supports reversible English and Vietnamese playback without mutating the trace', () => {
  const {ctx,host} = renderer();
  for (const [a,b,expected] of samples) {
    const {steps} = build(a,b);
    ctx.steps = steps;
    const before = JSON.stringify(steps);
    for (const lang of ['vi','en']) {
      ctx.lang = lang;
      for (let at=steps.length-1; at>=0; at--) {
        ctx.stepIndex = at;
        ctx.renderEncodedStrings2060(steps[at]);
        assert.doesNotMatch(host.innerHTML,/undefined|NaN|object Object/);
        assert.ok(host.innerHTML.includes('data-line="'+steps[at].codeLines[0]+'"'));
        if (steps[at].final) assert.ok(host.innerHTML.includes(expected?'return True':'return False'));
      }
    }
    assert.equal(JSON.stringify(steps),before);
  }
});

test('2060 rejects unsafe or invalid encodings and accepts length 40', () => {
  for (const invalid of ['','A','a0','1234','<b>','a'.repeat(41),null,1]) {
    assert.throws(()=>build(invalid,'a'));
    assert.throws(()=>lesson.liveArgs(JSON.stringify(['a',invalid])));
  }
  assert.equal(build('a'.repeat(40),'391').answer,true);
});
