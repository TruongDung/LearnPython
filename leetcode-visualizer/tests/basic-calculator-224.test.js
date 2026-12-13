'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const lesson = require('../problems').SUPPORTED[224];

test('#224 handles signs, multi-digit operands, nested groups and spaces', () => {
  assert.equal(lesson.difficulty, 'hard');
  assert.equal(lesson.debugMode, 'line-by-line');
  for (const [input, expected] of [
    [lesson.defaultInput, 10], ['(1+(4+5+2)-3)+(6+8)', 23], ['-(3-8)', 5],
    ['123 - 45 + 6', 84], [' 2-1 + 2 ', 3], ['42', 42], ['(1)-(2)', -1],
    ['- ( - ( -2 ))', -2], ['1-(-5+2)', 4], ['0', 0], ['2147483647', 2147483647],
  ]) {
    const { answer, steps } = lesson.builder(input);
    assert.equal(answer, expected, input);
    assert.equal(steps.at(-1).calculator224View.answer, expected);
    assert.equal(steps.filter(s => s.final).length, 1);
    assert.deepEqual(lesson.liveArgs(input), [input]);
    const visits = steps.map(s => s.calculator224View).filter(v => v.line === 5 && !v.end);
    assert.equal(visits.map(v => v.locals.ch).join(''), input);
    for (const { calculator224View: v, codeLines } of steps) {
      assert.deepEqual(codeLines, [v.line]);
      assert.ok(lesson.code[v.line - 1]);
    }
  }
  for (const input of ['', '()', '1 2', '2(1)', '1+', '1--2', '2*3', '<b>', '(1', '1)']) {
    assert.throws(() => lesson.builder(input), /224/);
  }
});

test('#224 saves the correct sign and pops the innermost group first', () => {
  const { steps } = lesson.builder(lesson.defaultInput);
  const at = line => steps.filter(s => s.codeLines[0] === line).map(s => s.calculator224View.locals);
  assert.deepEqual(at(13).map(v => v.stack), [[[12,-1]], [[12,-1],[5,-1]]]);
  assert.deepEqual(at(17).map(v => [v.outer, v.op, v.inner, v.stack.length]), [[5,-1,3,1],[12,-1,2,0]]);
  assert.deepEqual(at(18).map(v => v.result), [2,10]);
});

test('#224 renders every line and links each character to its own calculation', () => {
  const host = { querySelectorAll: () => [], querySelector: () => ({ querySelector: () => null }) };
  const ctx = vm.createContext({ $: () => host });
  for (const file of ['picture-replay-controls', 'renderer-basic-calculator-224']) {
    vm.runInContext(fs.readFileSync(require.resolve('../public/' + file + '.js'), 'utf8'), ctx);
  }
  for (const input of [lesson.defaultInput, ' 12 - (-7) ', '-(3-8)']) {
    const { steps } = lesson.builder(input);
    for (const lang of ['vi','en']) steps.forEach((step, stepIndex) => {
      Object.assign(ctx, { steps, stepIndex, lang });
      ctx.renderCalculator224(step);
      const html = host.innerHTML;
      assert.doesNotMatch(html, /undefined|NaN|\[object Object\]/);
      assert.equal(html.includes('bc-equation done'), step.final);
      const tape = html.split('class="bc-tape">')[1].split('</div>')[0];
      const targets = Array.from(tape.matchAll(/data-replay-step="(\d+)"/g), m => steps[m[1]].calculator224View.locals.i);
      assert.deepEqual(targets, Array.from(input, (_,i) => i));
      if (step.codeLines[0] === 18 && input === '-(3-8)') assert.match(html, /0 − \(-5\) = <strong>5/);
    });
  }
});
