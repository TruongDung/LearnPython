'use strict';

const {parseArguments} = require('./catalog-lesson');
const bi = (vi,en)=>({vi,en});
const titles = {
  3:bi('Kích thước ảnh','Picture size'),
  4:bi('Khởi tạo bộ đếm hàng','Initialize row counts'),
  5:bi('Khởi tạo bộ đếm cột','Initialize column counts'),
  6:bi('Chọn hàng','Select row'),
  7:bi('Chọn cột','Select column'),
  8:bi('Ô đen?','Black pixel?'),
  9:bi('Cộng 1 vào hàng','Increment row'),
  10:bi('Cộng 1 vào cột','Increment column'),
  11:bi('Bắt đầu kiểm tra','Start checking'),
  12:bi('Chọn hàng','Select row'),
  13:bi('Chọn cột','Select column'),
  14:bi('Kiểm tra màu','Check color'),
  15:bi('Bỏ qua ô trắng','Skip white pixel'),
  16:bi('Kiểm tra hàng','Check row'),
  17:bi('Trùng hàng','Shared row'),
  18:bi('Kiểm tra cột','Check column'),
  19:bi('Trùng cột','Shared column'),
  20:bi('Ô đen cô đơn · +1','Lonely pixel · +1'),
  21:bi('Kết quả','Result'),
};

function readPixelArgs(input, catalog) {
  const args = parseArguments(input, catalog);
  const [picture] = args;
  const validRow = row=>typeof row==='string' ? /^[BW]+$/.test(row) :
    Array.isArray(row) && row.length>0 && row.every(v=>v==='B'||v==='W');
  if (!Array.isArray(picture) || !picture.length ||
      !picture.every(row=>validRow(row) && row.length===picture[0].length)) {
    throw new RangeError('Các hàng phải dài bằng nhau và chỉ gồm B, W / Use equal rows of B and W · ' + JSON.stringify(catalog.sample));
  }
  return args;
}

function attachLonelyPixel531(lesson) {
  const build = lesson.builder;
  const read = input=>readPixelArgs(input,lesson.__catalog);
  Object.assign(lesson,{
    statement:bi('Đếm ô đen duy nhất trên cả hàng và cột của nó.',
      'Count black pixels with no other black pixel in their row or column.'),
    inputLabel:bi('Ảnh · B đen, W trắng','Picture · B black, W white'),
    liveArgs:read,
    builder(input) {
      read(input);
      const run = build(input);
      for (const s of run.steps) {
        const {line,locals:x,branch} = s.catalogLessonView;
        const phase = line<11?'count':s.final?'done':'check';
        // Python retains loop variables after exhaustion. Only mark a pixel
        // while its column is being visited, including the last continue.
        const rowLoop = line===6 || line===12;
        const colLoop = line===7 || line===13;
        const exhausted = (rowLoop||colLoop) && !branch;
        const r = line<6 || line===11 || s.final || (rowLoop && exhausted) ? null : x.r;
        const c = r===null || rowLoop || exhausted ? null : x.c;
        const title = exhausted ? (rowLoop ? bi('Hết lượt quét','Scan complete') : bi('Hết hàng','Row complete')) : titles[line];
        s.title = bi('Dòng '+line+' · '+title.vi,'Line '+line+' · '+title.en);
        s.pixel531View = {phase,r,c};
        s.vars = s.vars.filter(v=>v.name!=='self' && v.name!=='picture');
      }
      return run;
    },
  });
}

module.exports = {attachLonelyPixel531,readPixelArgs};
