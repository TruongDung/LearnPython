'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { spawnSync } = require('node:child_process');
const lesson = require('../problems/disjoint-squares-4016')[4016];

function allOnes(mat, row, col, side) {
  for (let r = row; r < row + side; r++) {
    for (let c = col; c < col + side; c++) if (mat[r]?.[c] !== 1) return false;
  }
  return true;
}

function brute(mat) {
  const m = mat.length, n = mat[0].length;
  for (let side = Math.min(m, n); side > 0; side--) {
    const positions = [];
    for (let r = 0; r + side <= m; r++) {
      for (let c = 0; c + side <= n; c++) {
        if (!allOnes(mat, r, c, side)) continue;
        if (positions.some(([a, b]) => Math.abs(a - r) >= side || Math.abs(b - c) >= side)) return side * side;
        positions.push([r, c]);
      }
    }
  }
  return 0;
}

const examples = [
  [[1,1,1,0],[1,1,1,1],[0,0,1,1]],
  [[1,1],[1,1],[0,0],[1,1],[1,1]],
  [[0,1],[1,0]],
  [[0,0],[0,1]],
  [[1,0,1]],
  [[1],[0],[1]],
  [[1,1,1],[1,1,1],[1,1,1]],
  [[0]]
];

test('4016 Python agrees with an independent search and handles a 500×500 matrix', () => {
  let seed = 4016;
  const random = n => { seed = seed * 48271 % 2147483647; return seed % n; };
  const cases = [...examples];
  for (let i = 0; i < 200; i++) {
    const rows = 1 + random(7), cols = 1 + random(7);
    cases.push(Array.from({ length: rows }, () => Array.from({ length: cols }, () => Number(random(5) > 0))));
  }
  const expected = cases.map(brute);
  cases.push(Array.from({ length: 500 }, () => Array(500).fill(1)));
  expected.push(250 ** 2);
  const program = "import json,sys\np=json.load(sys.stdin); ns={}; exec(p['code'],ns)\nprint(json.dumps([ns['Solution']().maxArea(mat) for mat in p['cases']]))";
  const python = spawnSync(process.env.PYTHON || 'python3', ['-c', program], {
    input: JSON.stringify({ code: lesson.code.join('\n'), cases }), encoding: 'utf8'
  });
  assert.equal(python.status, 0, python.stderr);
  assert.deepEqual(JSON.parse(python.stdout), expected);
});

test('4016 replay draws legal equal squares on the correct sides in original coordinates', () => {
  assert.equal(require('../problems').SUPPORTED[4016], lesson);
  assert.deepEqual(lesson.liveArgs(JSON.stringify([examples[0]])), [examples[0]]);
  assert.deepEqual(lesson.liveArgs(JSON.stringify(examples[0])), [examples[0]]);
  assert.throws(() => lesson.builder('[[1],[0,1]]'), RangeError);
  for (const mat of examples) {
    const result = lesson.builder(mat);
    assert.equal(result.answer, brute(mat));
    assert.equal(result.steps.filter(step => step.final).length, 1);
    for (const step of result.steps) {
      const v = step.disjointSquares4016View;
      assert.equal(v.source, lesson.code[v.line - 1].trim());
      assert.deepEqual(step.codeLines, [v.line]);
      if (v.values) assert.ok(v.values.every(x => x >= 0), 'all dependencies are ready');
      if (v.action === 'cell') {
        const [r, c] = v.active;
        const index = v.axis === 'row' ? r * mat[0].length + c : c * mat.length + r;
        const size = parseInt(v.table[index], 36);
        const shift = v.phase === 'prefix' ? size - 1 : 0;
        assert.equal(size, mat[r][c] ? 1 + Math.min(...v.values) : 0);
        assert.ok(!size || allOnes(mat, r - shift, c - shift, size));
      }
      if (!step.final) assert.equal(v.answer, null);
      if (!v.cut?.side) {
        assert.equal(v.pair.length, 0);
        continue;
      }
      const [a, b] = v.pair;
      const coordinate = v.cut.axis;
      assert.equal(a.side, v.cut.side);
      assert.equal(a.side, b.side);
      assert.ok(a[coordinate] + a.side <= v.cut.at && b[coordinate] >= v.cut.at);
      assert.ok(allOnes(mat, a.row, a.col, a.side) && allOnes(mat, b.row, b.col, b.side));
      if (step.final) assert.equal(a.side ** 2, v.answer);
    }
  }
});
