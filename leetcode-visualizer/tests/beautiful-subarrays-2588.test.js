'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const lesson = require('../problems').SUPPORTED[2588];
const build = nums => lesson.builder(JSON.stringify([nums]));
const examples = [
  [JSON.parse(lesson.defaultInput)[0], 2],
  [[1,10,4], 0], [[5,5,5,5], 4], [[0,0,0], 6],
  [[0], 1], [[1_000_000,1_000_000], 1],
];

// Check the original pair-removal condition separately at each bit position.
function beautifulEndingAt(nums, end) {
  const bits = Array(20).fill(0);
  const starts = [];
  for (let j = end; j >= 0; j--) {
    for (let bit = 0; bit < bits.length; bit++) bits[bit] += (nums[j] >> bit) & 1;
    if (bits.every(count => count % 2 === 0)) starts.unshift(j);
  }
  return starts;
}

test('2588 matches bit pairing on every length-four array over {0,1,2}', () => {
  for (let mask = 0; mask < 81; mask++) {
    const nums = Array.from({length: 4}, (_, i) => Math.floor(mask / 3 ** i) % 3);
    const { steps, answer } = build(nums);
    const hits = steps.filter(step => step.codeLines[0] === 10);
    let count = 0;
    assert.equal(hits.length, nums.length);
    hits.forEach((step, i) => {
      const starts = beautifulEndingAt(nums, i);
      const { boundaries } = step.xor2588View;
      assert.deepEqual(boundaries.flatMap((x,b) => b <= i && x === boundaries[i+1] ? [b] : []), starts);
      const { matches, ans } = step.catalogLessonView.locals;
      assert.equal(matches, starts.length);
      count += starts.length;
      assert.equal(ans, count);
    });
    assert.equal(answer, count);
  }
});

test('2588 counts prior boundaries before storing the current one and resets the loop cursor', () => {
  for (const [nums, expected] of [...examples, [Array(80).fill(0),3240]]) {
    const { steps, answer } = build(nums);
    assert.equal(answer, expected);
    const prefix = [];
    const freq = new Map();
    for (const step of steps) {
      const { line, source, locals: x, branch } = step.catalogLessonView;
      assert.deepEqual(step.codeLines, [line]);
      assert.equal(lesson.code[line-1], source);
      if (line === 4 || line === 8) prefix.push(x.prefix);
      assert.deepEqual(step.xor2588View.boundaries, prefix);
      if (line === 5) freq.set(0, 1);
      if (line === 9) assert.equal(x.matches, freq.get(x.prefix) || 0);
      if (line === 11) freq.set(x.prefix, x.matches + 1);
      if (x.freq) assert.deepEqual(new Map(x.freq.__pairs__), freq);
      if (line === 7 && !branch || step.final) assert.equal(step.xor2588View.i, null);
    }
    assert.equal(steps.at(-1).catalogLessonView.trace.truncated, false);
  }
});

test('2588 replays all examples backwards in VI/EN and selects a different left boundary', () => {
  const host = { querySelector: () => null, querySelectorAll: () => [] };
  const ctx = vm.createContext({ $: () => host });
  for (const name of ['picture-replay-controls','renderer-beautiful-subarrays-2588']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/' + name + '.js'), 'utf8'), ctx);
  }
  for (const [nums, answer] of examples) {
    const { steps } = build(nums);
    ctx.steps = steps;
    const before = JSON.stringify(steps);
    for (const lang of ['vi','en']) {
      ctx.lang = lang;
      for (let at = steps.length - 1; at >= 0; at--) {
        ctx.stepIndex = at;
        const s = steps[at];
        ctx.renderBeautifulSubarrays2588(s);
        const html = host.innerHTML;
        assert.doesNotMatch(html, /undefined|Infinity|NaN|object Object/);
        assert.ok(html.includes(`data-line="${s.codeLines[0]}"`));
        if (s.final) {
          assert.ok(html.includes('return ' + answer));
          const results = html.match(/class="bx-results">(.*?)<\/div>/)?.[1] || '';
          const targets = [...results.matchAll(/data-replay-step="(\d+)"/g)].map(m => +m[1]);
          assert.deepEqual(targets, steps.flatMap((v,k) => v.codeLines[0] === 10 && v.catalogLessonView.locals.matches ? [k] : []));
        }
        if (s.codeLines[0] !== 10) continue;
        const end = s.xor2588View.i;
        for (const start of beautifulEndingAt(nums, end)) {
          ctx.renderBeautifulSubarrays2588(s, start);
          assert.ok(host.innerHTML.includes(`[${start}…${end}]`));
          const ones = nums.slice(start, end+1).map(n => n.toString(2)).join('').replaceAll('0','').length;
          assert.equal((host.innerHTML.match(/class="bx-wire"/g) || []).length, ones/2);
        }
      }
    }
    assert.equal(JSON.stringify(steps), before);
  }
});

test('2588 rejects invalid data before visualization or live execution', () => {
  for (const nums of [[], '100', [1.1], [-1], [true], [1000001], Array(81).fill(0)]) {
    assert.throws(() => build(nums));
    assert.throws(() => lesson.liveArgs(JSON.stringify([nums])));
  }
});
