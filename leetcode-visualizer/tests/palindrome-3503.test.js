'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { SUPPORTED } = require('../problems');
const samples = [
  ['abcde','ecdba',5], ['ab','cccba',7], ['a','a',2], ['b','aaaa',4],
  ['abc','def',1], ['abca','xyz',1], ['abba','cd',4], ['aaa','aaa',6],
];
const word = (s,t,{a,b,c,d}) => s.slice(a,b) + t.slice(c,d);
const isPalindrome = s => s === [...s].reverse().join('');

function substrings(s) {
  const out = [''];
  for (let l = 0; l < s.length; l++) {
    for (let r = l+1; r <= s.length; r++) out.push(s.slice(l,r));
  }
  return out;
}

for (const id of [3503,3504]) {
  const lesson = SUPPORTED[id];
  const build = (s,t) => lesson.builder(JSON.stringify([s,t]));

  test(id + ' matches exhaustive substring joins, including one-sided and even palindromes', () => {
    const strings = ['a','b','ab','ba','aa','aba','abb','bba','aab','bab'];
    for (const s of strings) for (const t of strings) {
      const all = substrings(s).flatMap(a => substrings(t).map(b => a+b));
      const expected = Math.max(...all.filter(isPalindrome).map(p => p.length));
      const { steps, answer } = build(s,t);
      assert.equal(answer, expected);
      const final = steps.at(-1).palindrome3503View;
      assert.equal(word(s,t,final.selection).length, answer);
      assert.ok(isPalindrome(word(s,t,final.selection)));
    }
  });

  test(id + ' shows only executed table writes and links every best to its exact update', () => {
    for (const [s,t,expected] of samples) {
      const { steps, answer } = build(s,t);
      assert.equal(answer, expected);
      const a = Array(s.length+1).fill(0), b = Array(t.length+1).fill(0);
      let best = 0;
      steps.forEach((step, at) => {
        const { line, locals: x, source } = step.catalogLessonView;
        const { winner, selection, start, end, l, r } = step.palindrome3503View;
        assert.equal(lesson.code[line-1], source);
        assert.deepEqual(step.codeLines,[line]);
        if (line === 20) a[l] = Math.max(a[l],r-l+1);
        if (line === 22) b[r+1] = Math.max(b[r+1],r-l+1);
        if (line >= 4) assert.deepEqual(start, a);
        if (line >= 5) assert.deepEqual(end, b);
        if ([23,34].includes(line)) {
          const text = word(s,t,selection);
          assert.equal(text.length, x.length);
          assert.ok(isPalindrome(text));
          best = Math.max(best, text.length);
        }
        assert.equal(winner?.length ?? 0, best);
        if (winner) {
          assert.ok(winner.at <= at);
          assert.equal(word(s,t,winner), word(s,t,steps[winner.at].palindrome3503View.selection));
        }
      });
    }
  });

  test(id + ' replays all branches in both languages, including failed center tests', () => {
    const host = {querySelectorAll: () => []};
    const ctx = vm.createContext({$: () => host});
    for (const name of ['picture-replay-controls','renderer-palindrome-3503']) {
      vm.runInContext(fs.readFileSync(require.resolve('../public/' + name + '.js'),'utf8'), ctx);
    }
    for (const [s,t,expected] of samples) {
      const {steps} = build(s,t);
      ctx.steps = steps;
      for (const lang of ['en','vi']) {
        ctx.lang = lang;
        for (let at = steps.length-1; at >= 0; at--) {
          ctx.stepIndex = at;
          ctx.renderPalindrome3503(steps[at]);
          const html = host.innerHTML;
          assert.doesNotMatch(html, /undefined|NaN|null|object Object/);
          const view = steps[at].palindrome3503View;
          if (view.selection) assert.equal((html.match(/<path /g)||[]).length, Math.floor(word(s,t,view.selection).length/2));
          if (steps[at].final) assert.ok(html.includes('return ' + expected));
          if (steps[at].codeLines[0] === (id === 3504 ? 17 : 16)) assert.match(html,/pm-math bad/);
        }
      }
    }
  });

  test(id + ' validates input strings before display or live editing', () => {
    for (const text of ['', 'a'.repeat(31), 42, 'aB', '<b>']) {
      assert.throws(() => build(text,'ab'));
      assert.throws(() => lesson.liveArgs(JSON.stringify(['ab',text])));
    }
  });
}

test('3504 reads the previous row before overwriting only the active cell', () => {
  for (const [s,t] of samples) {
    const { steps } = SUPPORTED[3504].builder(JSON.stringify([s,t]));
    let row;
    for (const step of steps) {
      const { line, locals:x } = step.catalogLessonView;
      if (line === 10) row = Array(x.size).fill(false);
      if (line === 14) assert.equal(x.inner, x.r-x.l < 2 || row[x.r-1]);
      if (line === 15) row[x.r] = isPalindrome(x.text.slice(x.l,x.r+1));
      if (line === 25) row = Array(t.length+1).fill(0);
      if (line === 28) assert.equal(x.pairs, s[x.i] === t[x.j] ? row[x.j+1]+1 : 0);
      if (line === 29) row[x.j] = x.pairs;
      if (line >= 10 && !step.final) assert.deepEqual(step.palindrome3503View.row,row);
    }
  }
});
