'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { runTrace } = require('../problems/wasm-picture-trace');
const lesson = require('../problems').SUPPORTED[533];
const build = args => lesson.builder(JSON.stringify(args));

const examples = [
  JSON.parse(lesson.defaultInput),
  [['BBW','BWB','WBB'],2],
  [['BBWW','BBWW','WWBB','WWBB'],2],
  [[['W','B'],['B','W']],1],
  [['WWW'],1], [['B','B'],2], [['B'],1],
];

// Compare the rows sharing each column directly, without grouping by pattern.
function validCells(picture, target) {
  const hits = [];
  picture.forEach((row, r) => {
    if ([...row].filter(v => v === 'B').length !== target) return;
    [...row].forEach((value, c) => {
      if (value !== 'B') return;
      const shared = picture.filter(p => p[c] === 'B');
      if (shared.length === target && shared.every(p => String(p) === String(row))) hits.push([r,c]);
    });
  });
  return hits;
}

test('533 counts exactly the qualifying pixels for every 2 × 3 image at targets 1 and 2', () => {
  for (let mask = 0; mask < 64; mask++) {
    const picture = [0,1].map(r => [0,1,2].map(c => mask & (1 << (r*3+c)) ? 'B' : 'W').join(''));
    for (const target of [1,2]) {
      const { steps, answer } = build([picture,target]);
      const expected = validCells(picture,target);
      const hits = steps.map(s => s.pixel533View).filter(v => v.verdict === 'pass');
      assert.deepEqual(hits.map(v => [v.r,v.c]), expected);
      assert.equal(answer, expected.length);
    }
  }
});

test('533 follows the Python trace, clears exhausted cursors and shows only completed updates', () => {
  for (const args of examples) {
    const { steps, answer } = build(args);
    const trace = runTrace({ code: lesson.code.join('\n'), method: 'findBlackPixel', args });
    assert.deepEqual(steps.map(s => s.codeLines[0]), trace.events.map(e => e.line));
    const picture = args[0];
    const rows = picture.map(() => 0), cols = Array(picture[0].length).fill(0);
    const copies = {};
    let hits = 0;
    for (const s of steps) {
      const { r, c, verdict } = s.pixel533View;
      const { line, branch, locals } = s.catalogLessonView;
      if ([8,11,17,20].includes(line) && !branch) assert.equal(c, null);
      if (line === 10) {
        const key = [...picture[r]].join('');
        copies[key] = (copies[key] || 0) + 1;
      }
      if (line === 13) rows[r]++;
      if (line === 14) cols[c]++;
      if (verdict === 'pass') hits++;
      if (locals.row_count) assert.deepEqual(locals.row_count, rows);
      if (locals.col_count) assert.deepEqual(locals.col_count, cols);
      if (locals.copies) assert.deepEqual(locals.copies, copies);
      assert.equal(locals.answer ?? 0, hits);
    }
    assert.equal(answer, validCells(...args).length);
  }
});

test('533 replays every pixel in both languages and marks differences between conflicting rows', () => {
  const host = {querySelector: () => null, querySelectorAll: () => []};
  const ctx = vm.createContext({$: () => host});
  for (const name of ['picture-replay-controls','renderer-lonely-pixel-533']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/' + name + '.js'), 'utf8'), ctx);
  }
  for (const args of examples) {
    const { steps } = build(args);
    ctx.steps = steps;
    const original = JSON.stringify(steps);
    for (const lang of ['vi','en']) {
      ctx.lang = lang;
      for (let i = steps.length - 1; i >= 0; i--) {
        ctx.stepIndex = i;
        ctx.renderLonelyPixel533(steps[i]);
        const { locals } = steps[i].catalogLessonView;
        const cells = [...host.innerHTML.matchAll(/class="lp-pixel ([^"]+)" data-replay-step="(\d+)"/g)];
        assert.doesNotMatch(host.innerHTML, /undefined|NaN|<script|object Object/);
        assert.equal(cells.length, locals.rows * locals.cols);
        assert.equal(cells.filter(m => m[1].includes('pass')).length, locals.answer ?? 0);
        cells.forEach((m, id) => {
          const { r, c, verdict } = steps[m[2]].pixel533View;
          assert.ok(verdict);
          assert.equal(r * locals.cols + c, id);
        });
        if (steps[i].pixel533View.verdict === 'pattern') {
          assert.match(host.innerHTML, /lp-comparison/);
          assert.ok(cells.some(m => m[1].includes('conflict')));
        }
      }
    }
    assert.equal(JSON.stringify(steps), original);
  }
});

test('533 validates both the replay and live editor inputs', () => {
  for (const args of [[[],1],[['BB','W'],1],[['BX'],1],[['B'],0],[['W'],1.5]]) {
    assert.throws(() => build(args));
    assert.throws(() => lesson.liveArgs(JSON.stringify(args)));
  }
});
