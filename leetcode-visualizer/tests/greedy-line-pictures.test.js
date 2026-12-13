'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { SUPPORTED: lessons } = require('../problems');
const entries = require('../problems/guided-3000-4000.json').concat(require('../problems/guided-4000-5000.json'));
const examples = require('./fixtures/guided-3000-4000-examples.json').concat(require('./fixtures/guided-4000-5000-examples.json'));

function renderer(steps) {
  const buttons = { '[data-prev]': {}, '[data-next]': {} };
  const panel = { querySelector: s => buttons[s] };
  const host = { querySelector: () => panel, querySelectorAll: () => [] };
  const ctx = vm.createContext({ $: () => host, steps });
  for (const file of ['picture-replay-controls', 'renderer-greedy-number-pictures', 'renderer-greedy-steps', 'renderer-greedy-line-pictures']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/' + file + '.js'), 'utf8'), ctx);
  }
  return (stepIndex, lang) => {
    panel.innerHTML = '';
    Object.assign(ctx, {stepIndex, lang});
    ctx.renderGreedyLinePicture(steps[stepIndex]);
    return { html: host.innerHTML + panel.innerHTML, panel, buttons };
  };
}

const edgeCases = {
  3897: [[[[1,0,3,2],[2,2,1,0]], 0b11_1110_100_00], [[[0,0],[2,3]], 0]],
  3914: [[[[8,3,6,2,1]], 10], [[[5]],0]],
  3919: [[[[1,4,7],[[1,0],[1,2],[1,1]]],[1,3,0]]],
  3927: [[[[6,3,1,6]],4]],
  3974: [[[[2,1,7],3,1],10]],
  3993: [[[1,8,3],8], [[7,2,3],9], [[1000000000,1,1],2]],
  3994: [[[[5,4,3,2,1],2,4],7]],
  4025: [[[8,[5],[1,8,12]],0]],
  4026: [[['a','abc'],0], [['abc','aabbcc'],3]],
  3785: [[[[2,2,2,3,4,5],[2,2,2,4,5,3]],3], [[[3,1,2],[3,1,2]],2]],
  3796: [[[6,[[5,1]],[3,2,2,1,1]],5]],
  3800: [[['1111','0000',5,2,1],6], [['01','10',5,1,4],1]],
  3810: [[[[2,2],[2,2]],0]],
  3816: [[['abbb'],'ab'], [['cbacb'],'acb']],
  3854: [[[[3,3,3,3]],[2,1]], [[[0,1,0]],[0,1]]],
  3868: [[[[1,1,2,2],[3,3,4,4]],2]],
};

for (const key of Object.keys(edgeCases)) {
  const id = Number(key);
  test('#' + id + ' replays every Python line in both languages and reaches the expected result', () => {
    const lesson = lessons[id];
    const entry = entries.find(e => e.id === id);
    const extra = examples.find(e => e.id === id).examples;
    for (const [args, expected] of [[entry.sample,entry.expected], ...extra.map(e => [e.args,e.expected]), ...edgeCases[id]]) {
      const run = lesson.builder(JSON.stringify(args));
      assert.deepEqual(run.answer, expected, JSON.stringify(args));
      const render = renderer(run.steps);
      const before = JSON.stringify(run.steps);
      for (const lang of ['vi','en']) {
        run.steps.forEach((step, index) => {
          const { html, panel, buttons } = render(index, lang);
          assert.equal(step.catalogLessonView.source, lesson.code[step.codeLines[0]-1]);
          assert.match(html, new RegExp('data-lesson="' + id + '"'));
          assert.doesNotMatch(html, /undefined|NaN|\[object Object\]/);
          assert.equal(html.includes('gl-answer'), step.final);
          if (panel.innerHTML) {
            const last = panel.innerHTML;
            assert.ok(last.includes('Σ ' + expected + '<'));
            assert.doesNotMatch(last, /symbol bad/);
            buttons['[data-prev]'].onclick();
            assert.notEqual(panel.innerHTML, last);
            buttons['[data-next]'].onclick();
            assert.equal(panel.innerHTML, last);
          }
        });
      }
      assert.equal(JSON.stringify(run.steps),before);
    }
  });
}

test('greedy picture inputs reject invalid shapes, values and excessive string lengths', () => {
  const invalid = {3785:[[1],[1,2]],3796:[2,[[2,1]],[1]],3800:['11','x1',1,2,3],
    3810:[[1,2],[1]],3816:['z'.repeat(81)],3854:[[1.5]],3868:[[1],[2]]};
  for (const [id,args] of Object.entries(invalid)) assert.throws(() => lessons[id].builder(JSON.stringify(args)));
});

for (const [id,input,params,expected] of [
  [55,[2,3,1,1,4],{},true], [55,[3,2,1,0,4],{},false], [55,[0],{},true],
  [134,[1,2,3,4,5],{cost:'3,4,5,1,2'},3], [134,[2,3,4],{cost:'3,4,3'},-1],
  [179,[3,30,34,5,9],{},'9534330'], [179,[121,12],{},'12121'], [179,[0,0],{},'0'],
  [1844,'["a1c1e1"]',{},'abcdef'], [1844,'["q9"]',{},'qz'], [1844,'["a"]',{},'a'],
  [9003,[2,2],{customers:3},5], [9003,[0,1,1],{customers:5},2], [9003,[0,0],{customers:0},0],
  [9004,[7,9,6,3],{},'9736'], [9004,[4,8,4,4],{},'4844'], [9004,[7,7,7],{},null],
]) {
  test('#' + id + ' traces ' + JSON.stringify(input), () => {
    const lesson = lessons[id];
    const run = lesson.builder(input,params);
    assert.deepEqual(run.answer,expected);
    const render = renderer(run.steps);
    run.steps.forEach((step,i) => {
      assert.equal(step.catalogLessonView.source,lesson.code[step.codeLines[0]-1]);
      for (const lang of ['vi','en']) {
        const { html } = render(i,lang);
        assert.doesNotMatch(html,/undefined|NaN/);
        assert.equal(html.includes('gl-answer'),step.final);
      }
    });
  });
}
test('848 updates only the visited suffix, including wraparound and full turns', () => {
  const lesson = lessons[848];
  assert.equal(lesson.difficulty, 'medium');
  for (const [s, shifts] of [['abc',[3,5,9]],['xyz',[1,2,3]],['az',[25,1]],['abc',[1e9,0,26]],['z',[0]]]) {
    const run = lesson.builder(JSON.stringify([s,shifts]));
    const expected = [...s];
    for (const [j,delta] of shifts.entries()) {
      for (let i=0;i<=j;i++) expected[i]=String.fromCharCode(97+(expected[i].charCodeAt(0)-97+delta)%26);
    }
    assert.equal(run.answer,expected.join(''));
    const draw = renderer(run.steps);
    for (const [index,step] of run.steps.entries()) {
      const {line, locals} = step.catalogLessonView;
      assert.deepEqual(step.codeLines,[line]);
      if (line===9) assert.deepEqual(locals.answer,[...s.slice(0,locals.i),...expected.slice(locals.i)]);
      for(const lang of ['vi','en']) {
        const {html} = draw(index,lang);
        assert.doesNotMatch(html,/NaN|undefined/);
        assert.equal(html.includes('gs-alphabet'),!step.final);
      }
    }
  }
  for (const bad of [['a',[]],['A',[1]],['abc',[2]],['z',[-1]]]) {
    assert.throws(()=>lesson.builder(JSON.stringify(bad)));
  }
});
test('1844 is classified as easy', () => assert.equal(lessons[1844].difficulty,'easy'));
