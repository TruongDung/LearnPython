'use strict';

const bi = (vi,en) => ({vi,en});

function parse(input) {
  let grid = input;
  if (typeof input === 'string') {
    try { grid = JSON.parse(input); } catch { grid = null; }
  }
  if (grid?.length === 1 && Array.isArray(grid[0]?.[0])) grid = grid[0];
  if (!Array.isArray(grid) || !grid.length || grid.length > 7 ||
      !Array.isArray(grid[0]) || !grid[0].length || grid[0].length > 7 ||
      grid.some(row => !Array.isArray(row) || row.length !== grid[0].length ||
        row.some(n => !Number.isInteger(n) || n < 1 || n > 100000))) {
    throw new RangeError('Nhập lưới chữ nhật / Enter a rectangular grid · 1×1 – 7×7 · 1 ≤ grid[r][c] ≤ 100000.');
  }
  return [grid];
}

module.exports = function attach(lesson) {
  const build = lesson.builder;
  lesson.defaultInput = JSON.stringify(lesson.__catalog.sample[0]);
  lesson.inputLabel = bi('Lưới số nguyên dương · tối đa 7 × 7','Positive integer grid · up to 7 × 7');
  lesson.statement = bi('Tìm 3 tổng viền hình thoi lớn nhất, không trùng nhau.',
    'Find the three largest distinct rhombus border sums.');
  lesson.approach = [bi(lesson.__catalog.guideVi,
    'One cell also counts. Add before moving so each corner is counted once.')];
  lesson.complexity.note = bi('k là số tổng khác nhau.','k is the number of distinct sums.');
  lesson.liveArgs = parse;
  lesson.builder = input => {
    const args = parse(input), result = build(JSON.stringify(args));
    // A set discards the coordinates. Keep the first border for each sum so
    // a rank can jump back to the exact statement that inserted it.
    const witnesses = new Map();
    let singleRow = -1, shape = null, path = [], cursor = null, move = null, ranks = [];
    result.steps.forEach((step,index) => {
      const {source,locals:x,branch} = step.catalogLessonView;
      const line = source.trim();
      let event = '', duplicate = false;
      if (line === 'for row in grid:') singleRow = branch ? singleRow+1 : -1;
      if (line === 'sums.update(row)') {
        x.row.forEach((value,col) => {
          if (!witnesses.has(value)) witnesses.set(value,{top:singleRow,col,size:0,index,value});
        });
        event = 'singles';
      }
      if (line.startsWith('for col in')) {
        shape = branch ? {top:x.top,col:x.col,size:x.size} : null;
        path = [];
        cursor = move = null;
        if (shape) event = 'start';
      }
      if (line.startsWith('r, c =')) cursor = [x.r,x.c];
      if (line === 'for dr, dc in moves:') move = branch ? [x.dr,x.dc] : null;
      if (line === 'total += grid[r][c]') {
        path = [...path,[x.r,x.c]];
        event = 'cell';
      }
      if (line === 'sums.add(total)') {
        duplicate = witnesses.has(x.total);
        if (!duplicate) witnesses.set(x.total,{...shape,index,value:x.total,path});
        event = 'save';
      }
      if (event === 'save' || event === 'singles') {
        ranks = [...x.sums].sort((a,b)=>b-a).slice(0,3).map(value=>witnesses.get(value));
      }
      step.rhombusView = {singleRow,shape,path,cursor,move,ranks,event,duplicate};
    });
    return result;
  };
};
