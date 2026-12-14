'use strict';
const {defineEasy} = require('./easy-lesson');
const bi = (vi, en) => ({vi, en});

const source = `class Solution:
    def countPyramids(self, grid):
        m, n = len(grid), len(grid[0])
        total = 0
        for direction in (1, -1):
            dp = [row[:] for row in grid]
            rows = range(m - 2, -1, -1) if direction == 1 else range(1, m)
            for r in rows:
                for c in range(1, n - 1):
                    if grid[r][c] == 0:
                        continue
                    next_row = r + direction
                    base = dp[next_row][c - 1:c + 2]
                    height = 1 + min(base)
                    dp[r][c] = height
                    total += height - 1
        return total`;

function parse(input) {
  let grid = input;
  if (typeof input === 'string') {
    try { grid = JSON.parse(input); } catch { grid = null; }
  }
  if (grid?.length === 1 && Array.isArray(grid[0]?.[0])) grid = grid[0];
  if (!Array.isArray(grid) || !grid.length || grid.length > 8 || !Array.isArray(grid[0]) ||
      !grid[0].length || grid[0].length > 11 ||
      grid.some(row => !Array.isArray(row) || row.length !== grid[0].length || row.some(cell => cell !== 0 && cell !== 1))) {
    throw new RangeError('Cần lưới chữ nhật 0/1, tối đa 8 × 11 / Enter a rectangular binary grid up to 8 × 11.');
  }
  return [grid];
}

module.exports = function pyramidLesson(entry) {
  const lesson = defineEasy(2088,entry.title,'dp',entry.sample,entry.expected,source,
    'Từ ba ô ở hàng kế, lấy chiều cao nhỏ nhất rồi cộng 1. Đỉnh cao h cho h − 1 hình.',
    'O(m × n)','O(m × n)',{difficulty:'hard', teachingMode:'guided',focus:['dp','base','height','total'],
      guide:'Take the shortest of three neighbors and add one. Height h gives h − 1 pyramids.'});
  lesson.statement = bi('Đếm mọi kim tự tháp ▲ và ▼ cao ít nhất 2, chỉ gồm ô 1.',
    'Count all ▲ and ▼ pyramids of height at least 2 made entirely of ones.');
  lesson.inputLabel = bi('Lưới 0/1 · tối đa 8 × 11','Binary grid · up to 8 × 11');
  lesson.defaultInput = JSON.stringify(entry.sample[0]);
  lesson.sourceLanguage = 'python';
  lesson.liveEditorDisabled = false;
  lesson.liveArgs = parse;
  const build = lesson.builder;
  lesson.builder = input => {
    const result = build(JSON.stringify(parse(input)));
    // Python retains old loop variables. Only expose a dependency after its
    // assignment in this iteration, while leaving debugger locals intact.
    let direction = null, row = null, col = null, base = null, height = null;
    let upright = 0, inverted = 0, initialized = false;
    const hits = [];
    result.steps.forEach((step, index) => {
      const {locals:x, branch, source:statement} = step.catalogLessonView;
      const line = statement.trim();
      let event = '';
      if (line.startsWith('for direction')) {
        direction = branch ? x.direction : null;
        initialized = false;
        if (branch) event = 'pass';
      }
      if (line.startsWith('dp =')) initialized = true;
      if (line.startsWith('for r ')) row = branch ? x.r : null;
      if (line.startsWith('for c ')) {
        col = branch ? x.c : null;
        base = height = null;
      }
      if (line.startsWith('base =')) base = x.base;
      if (line.startsWith('height =')) height = x.height;
      if (line.startsWith('total +=')) {
        if (direction === 1) upright = x.total;
        else inverted = x.total - upright;
        if (height > 1) {
          event = 'hit';
          hits.push({row,col,direction,height,index});
        }
      }
      step.pyramidView = {direction,initialized,row,col,base,height,upright,inverted,event,hits:[...hits]};
    });
    return result;
  };
  return lesson;
};
