'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const lessons = require('../problems/guided-3000-4000');
const entries = require('../problems/guided-3000-4000.json');
const examples = require('./fixtures/guided-3000-4000-examples.json');

function renderer(steps) {
  const buttons = { '[data-prev]': {}, '[data-next]': {} };
  const panel = { querySelector: s => buttons[s] };
  const host = { querySelector: () => panel, querySelectorAll: () => [] };
  const ctx = vm.createContext({ $: () => host, steps });
  for (const file of ['picture-replay-controls', 'renderer-greedy-number-pictures', 'renderer-greedy-line-pictures']) {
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
