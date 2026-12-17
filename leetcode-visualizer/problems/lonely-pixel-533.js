'use strict';

const { readPixelArgs } = require('./lonely-pixel-531');
const bi = (vi, en) => ({ vi, en });
const captions = {
  3: bi('Kích thước ảnh', 'Picture size'),
  4: bi('Khởi tạo bộ đếm hàng', 'Initialize row counts'),
  5: bi('Khởi tạo bộ đếm cột', 'Initialize column counts'),
  6: bi('Tạo bảng mẫu hàng', 'Start the row pattern table'),
  8: bi('Chọn hàng', 'Select a row'),
  9: bi('Đọc mẫu hàng', 'Read the row pattern'),
  10: bi('Đếm các hàng giống nhau', 'Count matching rows'),
  11: bi('Chọn cột', 'Select a column'),
  12: bi('Ô đen?', 'Black pixel?'),
  13: bi('Tăng số ô đen trên hàng', 'Increment row count'),
  14: bi('Tăng số ô đen trên cột', 'Increment column count'),
  16: bi('Bắt đầu kiểm tra', 'Start checking'),
  17: bi('Chọn hàng', 'Select a row'),
  18: bi('Đọc mẫu hàng', 'Read the row pattern'),
  19: bi('Tra số hàng giống nhau', 'Look up matching rows'),
  20: bi('Chọn ô', 'Select a pixel'),
  21: bi('Kiểm tra màu', 'Check the color'),
  22: bi('Bỏ qua ô trắng', 'Skip white pixel'),
  23: bi('Kiểm tra hàng', 'Check row count'),
  24: bi('Sai số ô đen trên hàng', 'Row count mismatch'),
  25: bi('Kiểm tra cột', 'Check column count'),
  26: bi('Sai số ô đen trên cột', 'Column count mismatch'),
  27: bi('Các hàng có giống nhau?', 'Are the rows identical?'),
  28: bi('Các hàng khác nhau', 'Row patterns differ'),
  29: bi('Ô hợp lệ · +1', 'Valid pixel · +1'),
  31: bi('Kết quả', 'Result'),
};
const verdicts = { 22:'white', 24:'row', 26:'column', 28:'pattern', 29:'pass' };

function attachLonelyPixel533(lesson) {
  const build = lesson.builder;
  function read(input) {
    const args = readPixelArgs(input, lesson.__catalog);
    if (!Number.isSafeInteger(args[1]) || args[1] < 1) {
      throw new RangeError('target phải là số nguyên dương / Use a positive integer target.');
    }
    return args;
  }

  lesson.statement = bi(
    'Hàng và cột của ô đen đều phải có đúng target ô đen. Các hàng có ô đen trong cột đó phải giống hệt nhau.',
    'The row and column must each contain target black pixels. All rows with a black pixel in that column must be identical.'
  );
  lesson.inputLabel = bi('[ảnh, target] · B đen, W trắng', '[picture, target] · B black, W white');
  lesson.liveArgs = read;
  lesson.builder = input => {
    read(input);
    const run = build(input);
    let registered = 0;
    for (const step of run.steps) {
      const { line, locals, branch } = step.catalogLessonView;
      const phase = step.final ? 'done' : line < 16 ? 'count' : 'check';
      const rowLoop = line === 8 || line === 17;
      const colLoop = line === 11 || line === 20;
      const exhausted = (rowLoop || colLoop) && !branch;
      // Python retains r and c after each loop, even when no cell is selected.
      const row = line >= 8 && line !== 16 && !step.final && !(rowLoop && exhausted);
      const cell = (line >= 11 && line <= 14 || line >= 20 && line <= 29) && !exhausted;
      if (line === 10) registered++;
      const title = exhausted
        ? rowLoop ? bi('Hết lượt quét', 'Scan complete') : bi('Hết hàng', 'Row complete')
        : captions[line];
      step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
      step.pixel533View = {
        phase, registered, r: row ? locals.r : null, c: cell ? locals.c : null,
        verdict: verdicts[line] || null,
      };
      step.vars = step.vars.filter(v => v.name !== 'self' && v.name !== 'len(picture)');
    }
    return run;
  };
}

module.exports = { attachLonelyPixel533 };
