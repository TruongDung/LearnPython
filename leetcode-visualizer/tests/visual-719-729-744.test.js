'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const vm = require('node:vm');
const { SUPPORTED } = require('../problems');
const host = {};
const ui = vm.createContext({ $: () => host });
vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-interval-pictures.js'), 'utf8'), ui);
const build = (id, input) => SUPPORTED[id].builder(JSON.stringify(input));
const bookings = [[10,20],[15,25],[20,30],[0,10],[25,27],[30,1000000000]];

test('729 follows Python control flow and the actual calendar after every line', () => {
  const python = `import json, sys
scope = {}
exec(compile(${JSON.stringify(SUPPORTED[729].code.join('\n'))}, 'calendar729.py', 'exec'), scope)
events = []
def trace(frame, event, arg):
    if frame.f_code.co_filename == 'calendar729.py' and event == 'line':
        events.append(frame.f_lineno)
    return trace
sys.settrace(trace)
calendar = scope['MyCalendar']()
for start, end in json.load(sys.stdin):
    calendar.book(start, end)
sys.settrace(None)
print(json.dumps(events))`;
  const run = spawnSync('python3', ['-c', python], { input: JSON.stringify(bookings), encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  const { steps } = build(729, bookings);
  assert.deepEqual(steps.map(s => s.codeLines), JSON.parse(run.stdout).map(line => [line]));
  const saved = [];
  for (const { calendar729View: v } of steps) {
    if (v.phase === 'append') saved.push(v.current);
    assert.deepEqual(v.calendar.map(c => c.range), saved);
    if (v.checkStart === false) assert.equal(v.checkEnd, null);
  }
  assert.deepEqual(steps.filter(s => s.calendar729View.phase === 'rejected')
    .map(s => s.calendar729View.intersection), [[15,20],[25,27]]);
});

test('719 counts each pair by right endpoint and highlights a real pair at the answer', () => {
  for (const [nums,k] of [[[1,3,1],1], [[8,1,6,1],4], [[2,2,2],3], [[0,1000000],1], [[4,1,7,4],6]]) {
    const { steps, answer } = build(719, [nums,k]);
    const distances = nums.flatMap((x, i) => nums.slice(0, i).map(y => Math.abs(x-y))).sort((a,b) => a-b);
    assert.equal(answer, distances[k-1]);
    for (const {catalogLessonView: v, codeLines} of steps) {
      assert.equal(v.source, SUPPORTED[719].code[codeLines[0] - 1]);
      if (!v.source.includes('count +=')) continue;
      const {nums: sorted, right, left, count, mid} = v.locals;
      const pairs = sorted.slice(0, right).filter(n => sorted[right] - n <= mid);
      assert.equal(right - left, pairs.length);
      assert.equal((ui.distance719Board(v, 'en').match(/data-pair=/g) ?? []).length, pairs.length);
      assert.equal(count, (v.oldValues.count ?? count) + pairs.length);
    }
    const v = steps.at(-1).catalogLessonView;
    const [i,j] = ui.distance719Pair(v.locals.nums, answer);
    assert.ok(i < j);
    assert.equal(v.locals.nums[j] - v.locals.nums[i], answer);
    assert.match(ui.distance719Board(v, 'vi'), new RegExp(`data-pair="${i}-${j}"`));
  }
  for (const invalid of [[[],1], [[1,3],2], [[1,2],0], [[0,1],1.5]]) {
    assert.throws(() => build(719, invalid));
  }
});

test('719 and 729 reuse the same pictures on Learn and Debug milestones in both languages', () => {
  for (const [id,input] of [[719,[[1,3,1],1]],[729,bookings],[729,[]],[729,[[0,1]]]]) {
    const { steps } = build(id,input);
    const lesson = id === 719 ? ui.distance719Lesson(steps) : ui.calendar729Lesson(steps);
    assert.equal(lesson.frames.at(-1).index, steps.length - 1);
    assert.equal(lesson.frames.at(-1).kind, 'result');
    for (const lang of ['vi','en']) {
      ui.lang = lang;
      for (const step of steps) {
        (id === 719 ? ui.renderDistance719View : ui.renderCalendar729View)(step);
        assert.doesNotMatch(host.innerHTML, /NaN|undefined|Infinity/);
      }
      for (const frame of lesson.frames) {
        const html = lesson.board(frame, undefined, lang);
        if (frame.kind === 'predict') assert.match(html, /data-action="guess"/);
        else {
          (id === 719 ? ui.renderDistance719View : ui.renderCalendar729View)(steps[frame.index]);
          assert.equal(host.innerHTML, html);
        }
      }
    }
  }
});

test('744 highlights the first strictly larger letter, or wraps past n to index zero', () => {
  const cases = [
    [['c', 'f', 'j'], 'j'], [['c', 'f', 'j'], 'a'], [['a', 'a', 'c', 'd', 'f'], 'a'],
    [['b', 'd', 'd', 'g'], 'c'], [['a', 'b'], 'z'],
  ];
  for (const [letters, target] of cases) {
    const { answer, steps } = build(744, [letters, target]);
    const index = letters.findIndex(c => c > target);
    assert.equal(answer, letters[Math.max(0, index)]);
    const lesson = ui.letter744Lesson(steps);
    const result = lesson.frames.at(-1);
    assert.equal(result.index, steps.length - 1);
    assert.equal(result.kind, 'result');
    for (const lang of ['vi', 'en']) {
      ui.lang = lang;
      for (const step of steps) {
        const v = step.catalogLessonView;
        assert.equal(v.source, SUPPORTED[744].code[step.codeLines[0] - 1]);
        ui.renderLetter744View(step);
        assert.match(host.innerHTML, new RegExp(`data-line="${v.line}"`));
        assert.doesNotMatch(host.innerHTML, /undefined|NaN/);
      }
      assert.equal(host.innerHTML, lesson.board(result, undefined, lang));
      assert.equal(host.innerHTML.includes('<path'), index === -1);
      assert.match(host.innerHTML, new RegExp(`data-study-state="best">${answer}</b>`));
      const quiz = lesson.board(lesson.frames[0], answer.charCodeAt(0), lang);
      assert.match(quiz, /aria-pressed="true" data-study-state="correct"/);
    }
  }
  for (const invalid of [[[], 'a'], [['b', 'a'], 'a'], [['a', 'b'], 'abc'], [['<i>'], 'c']]) {
    assert.throws(() => build(744, invalid));
  }
});
