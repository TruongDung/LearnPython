'use strict';

const base = require('./guided-4000-5000')[4016];
const { runTrace } = require('./wasm-picture-trace');
const bi = (vi, en) => ({ vi, en });

const code = `class Solution:
    def maxArea(self, mat):
        def scan(grid, step):
            m, n = len(grid), len(grid[0])
            sizes = [[0] * (n + 2) for _ in range(m + 2)]
            limits = [0] * (m + 2)
            for r in range(1, m + 1)[::step]:
                limits[r] = limits[r - step]
                for c in range(1, n + 1)[::step]:
                    if grid[r - 1][c - 1]:
                        a = sizes[r - step][c]
                        b = sizes[r][c - step]
                        d = sizes[r - step][c - step]
                        sizes[r][c] = side = 1 + min(a, b, d)
                        limits[r] = max(limits[r], side)
            return limits

        def split(grid):
            above = scan(grid, 1)
            below = scan(grid, -1)
            best = 0
            for cut in range(1, len(grid)):
                side = min(above[cut], below[cut + 1])
                best = max(best, side * side)
            return best

        horizontal = split(mat)
        transposed = list(zip(*mat))
        vertical = split(transposed)
        return max(horizontal, vertical)`.split('\n');

function parse(input, visual) {
  let matrix = input;
  if (typeof matrix === 'string') {
    try { matrix = JSON.parse(matrix); } catch (_) { matrix = null; }
  }
  if (matrix?.mat) matrix = matrix.mat;
  if (Array.isArray(matrix) && matrix.length === 1 && Array.isArray(matrix[0]?.[0])) matrix = matrix[0];
  const limit = visual ? 80 : 500;
  const cols = Array.isArray(matrix?.[0]) ? matrix[0].length : 0;
  if (!Array.isArray(matrix) || !matrix.length || matrix.length > limit || !cols || cols > limit
    || (visual && matrix.length * cols > 650)
    || !matrix.every(row => Array.isArray(row) && row.length === cols && row.every(cell => cell === 0 || cell === 1))) {
    throw new RangeError(visual
      ? '#4016: cần ma trận 0/1 hình chữ nhật, ≤80 hàng/cột và ≤650 ô / rectangular 0/1 matrix, up to 80 rows/columns and 650 cells.'
      : '#4016: rectangular 0/1 matrix, 1–500 rows and columns.');
  }
  return matrix.map(row => row.slice());
}

const originalCell = (axis, r, c) => axis === 'row' ? [r, c] : [c, r];

function findPair(tables, rows, cols, axis, cut, side) {
  if (!side) return [];
  const square = (table, start, end, reverse) => {
    for (let r = start; r < end; r++) {
      for (let c = 0; c < cols; c++) {
        if (table[r * cols + c] < side) continue;
        const shift = reverse ? 0 : side - 1;
        const [row, col] = originalCell(axis, r - shift, c - shift);
        return { row, col, side };
      }
    }
  };
  return [
    square(tables[1], 0, cut, false),
    square(tables[-1], cut, rows, true)
  ];
}

function builder(input) {
  const mat = parse(input, true);
  const tiles = mat.map(row => row.join(''));
  const trace = runTrace({
    code: code.join('\n'), method: 'maxArea', args: [mat], maxEvents: 21000, failOnTruncate: true,
    summarizeLocals: { mat: 0, grid: 0, sizes: 0, transposed: 0 }
  });
  const makeTables = () => ({ 1: Array(mat.length * mat[0].length).fill(-1), [-1]: Array(mat.length * mat[0].length).fill(-1) });
  const passes = {
    row: { tables: makeTables(), best: null },
    col: { tables: makeTables(), best: null }
  };
  const steps = trace.events.map(event => {
    const x = event.locals, outer = event.outer;
    const source = code[event.line - 1].trim();
    const final = event.scope === 'maxArea' && event.returning;
    const axis = outer.horizontal === undefined ? 'row' : 'col';
    const pass = passes[axis];
    const rows = axis === 'row' ? mat.length : mat[0].length;
    const cols = axis === 'row' ? mat[0].length : mat.length;
    const view = {
      tiles, axis, phase: 'setup', active: null, neighbors: [], values: null, size: null, table: null,
      cut: null, pair: [], horizontal: outer.horizontal ?? null, vertical: outer.vertical ?? null,
      line: event.line, source, scope: event.scope, condition: event.branch,
      action: null, answer: final ? trace.answer : null
    };

    if (event.scope === 'scan') {
      view.phase = x.step === 1 ? 'prefix' : 'suffix';
      const table = pass.tables[x.step];
      const isCell = source.startsWith('for c ') ? event.branch
        : /^(if grid|a =|b =|d =|sizes\[r\]\[c\] =|limits\[r\] = max)/.test(source);
      if (isCell) {
        const r = x.r - 1, c = x.c - 1, delta = x.step;
        const write = source.startsWith('sizes[r][c] =');
        if (write) table[r * cols + c] = x.side;
        else if (source.startsWith('if grid') && event.branch === false) table[r * cols + c] = 0;
        view.active = originalCell(axis, r, c);
        view.size = table[r * cols + c] < 0 ? null : table[r * cols + c];
        if (mat[view.active[0]][view.active[1]]) {
          const neighbors = [[r - delta, c], [r, c - delta], [r - delta, c - delta]];
          const inside = ([a, b]) => a >= 0 && a < rows && b >= 0 && b < cols;
          view.neighbors = neighbors.filter(inside).map(([a, b]) => originalCell(axis, a, b));
          view.values = neighbors.map(cell => inside(cell) ? table[cell[0] * cols + cell[1]] : 0);
        }
        if (write || (source.startsWith('if grid') && event.branch === false)) view.action = 'cell';
      }
      // One character per cell keeps a full-length step-by-step replay compact.
      view.table = table.map(value => value < 0 ? '.' : value.toString(36)).join('');
    }
    if (event.scope === 'split' && x.cut !== undefined
      && (source.startsWith('side = min') || source.startsWith('best = max') || event.branch)) {
      const side = source.startsWith('for cut') ? null : x.side;
      const pair = findPair(pass.tables, rows, cols, axis, x.cut, side);
      view.phase = 'cut';
      view.cut = { axis, at: x.cut, before: x.above[x.cut], after: x.below[x.cut + 1], side };
      view.pair = pair;
      if (source.startsWith('side = min')) view.action = 'cut';
      if (source.startsWith('best = max') && side * side > (pass.best?.area ?? 0)) {
        pass.best = { cut: view.cut, pair, area: side * side };
      }
    }
    if (final) {
      const best = outer.horizontal >= outer.vertical ? passes.row.best : passes.col.best;
      view.phase = 'result';
      view.cut = best?.cut ?? null;
      view.pair = best?.pair ?? [];
    }

    return {
      arr: [], highlight: [], mark: [], codeLines: [event.line], final,
      title: bi(`Dòng ${event.line} · ${source}`, `Line ${event.line} · ${source}`), note: bi('', ''),
      vars: Object.entries(x).map(([name, value]) => ({ name, value })),
      disjointSquares4016View: view
    };
  });
  return { original: mat, answer: trace.answer, steps };
}

module.exports = { 4016: {
  ...base, __catalog: undefined, code, code2: undefined, code2Label: undefined,
  builder, liveArgs: input => [parse(input, false)], liveEditorDisabled: false,
  defaultInput: '[[[1,1,1,0],[1,1,1,1],[0,0,1,1]]]',
  titleVi: bi('Hai hình vuông cùng cỡ', 'Two equal squares'),
  inputLabel: bi('[mat] hoặc mat · ma trận 0/1, tối đa 650 ô', '[mat] or mat · 0/1 matrix, up to 650 cells'),
  statement: bi('Tìm hai hình vuông toàn số 1, cùng cạnh, không chung ô. Trả diện tích của một hình.', 'Find two equally sized all-one squares without shared cells. Return the area of one square.'),
  approach: [bi('Tính cạnh lớn nhất ở hai phía của mỗi đường cắt. Chuyển vị để thử đường cắt dọc.', 'Find the largest side on each side of a cut. Transpose to try vertical cuts.')],
  complexity: { time: 'O(m · n)', space: 'O(m · n)' }
} };
