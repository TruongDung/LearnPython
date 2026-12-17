'use strict';

const {parseArguments} = require('./catalog-lesson');
const bi = (vi,en)=>({vi,en});
const titles = {
  3:bi('Độ dài mảng','Array length'),
  4:bi('Khởi tạo d','Initialize d'),
  5:bi('Chọn hai số kề nhau','Pick adjacent numbers'),
  6:bi('Tính hiệu','Find the difference'),
  8:bi('Khởi tạo left','Initialize left'),
  9:bi('Quét sang phải →','Scan right →'),
  10:bi('Bắt đầu với hai số','Start with two numbers'),
  11:bi('Hai hiệu bằng nhau?','Equal differences?'),
  12:bi('Kéo dài đoạn trái','Extend the left run'),
  14:bi('Khởi tạo right','Initialize right'),
  15:bi('← Quét sang trái','← Scan left'),
  16:bi('Bắt đầu với hai số','Start with two numbers'),
  17:bi('Hai hiệu bằng nhau?','Equal differences?'),
  18:bi('Kéo dài đoạn phải','Extend the right run'),
  20:bi('Giữ nguyên mảng','Original array'),
  21:bi('Chọn ô để thay','Pick a position'),
  22:bi('Có hai số bên trái?','Two numbers on the left?'),
  23:bi('Nối vào cuối đoạn trái','Extend the left run'),
  24:bi('Có hai số bên phải?','Two numbers on the right?'),
  25:bi('Nối vào đầu đoạn phải','Extend the right run'),
  27:bi('Ô ở biên?','At an endpoint?'),
  28:bi('Không có đủ hai bên','Missing a neighbor'),
  29:bi('Hiệu giữa hai số bên cạnh','Gap between neighbors'),
  30:bi('Chia hết cho 2?','Divisible by two?'),
  31:bi('Bỏ qua vì hiệu lẻ','Skip the odd gap'),
  32:bi('Chia đôi để tìm công sai','Halve the gap'),
  33:bi('Bắt đầu với ba số','Start with three numbers'),
  34:bi('Cùng công sai bên trái?','Same step on the left?'),
  35:bi('Ghép đoạn trái','Join the left run'),
  36:bi('Cùng công sai bên phải?','Same step on the right?'),
  37:bi('Ghép đoạn phải','Join the right run'),
  38:bi('Ghép hai bên','Join both sides'),
  39:bi('Đoạn dài nhất','Longest run'),
};

// The Python loop only stores lengths. Recover an example for the current
// line without ever changing the array or looking ahead in the trace.
function candidate(line,x) {
  const {i,nums,d,left,right,ans} = x;
  if (line===20) {
    const end = left.indexOf(ans);
    return {start:end-ans+1,end,index:null,value:null};
  }
  if (line===23) return {start:i-left[i-1],end:i,index:i,value:nums[i-1]+d[i-1]};
  if (line===25) return {start:i,end:i+right[i+1],index:i,value:nums[i+1]-d[i+2]};
  if (line>=32 && line<=38) {
    // At line 32 a and b can still contain a previous iteration's lengths.
    return {start:i-(line===32?1:x.a),end:i+(line===32?1:x.b),index:i,value:nums[i-1]+x.step};
  }
  return null;
}

function attachArithmetic3872(lesson) {
  const build = lesson.builder;
  const read = input=>{
    const args = parseArguments(input,lesson.__catalog);
    const [nums] = args;
    if (!Array.isArray(nums) || !nums.length || !nums.every(Number.isSafeInteger))
      throw new RangeError('Nhập mảng số nguyên / Enter integers · [[9,7,5,10,1]]');
    // Both the trace and SVG labels must represent extrapolated values exactly.
    for (let i=1; i<nums.length; i++) {
      const delta = nums[i]-nums[i-1];
      const values = [delta,nums[i]+delta,nums[i-1]-delta];
      if (i>1) values.push(nums[i]-nums[i-2]);
      if (!values.every(Number.isSafeInteger)) throw new RangeError('Dùng số nhỏ hơn / Use smaller integers');
    }
    return args;
  };
  Object.assign(lesson,{
    titleVi:bi('Đoạn cấp số cộng dài nhất sau tối đa một lần thay số',lesson.title.en),
    statement:bi('Thay tối đa một số nguyên. Tìm đoạn liên tiếp dài nhất có các hiệu kề nhau bằng nhau.',
      'Change at most one integer. Find the longest contiguous run with equal differences.'),
    inputLabel:bi('Mảng · [nums]','Array · [nums]'),
    complexity:{time:'O(n)',space:'O(n)',note:bi('Ba mảng d, left, right.','Uses d, left and right.')},
    liveEditorDisabled:false,liveArgs:read,
    builder(input) {
      read(input);
      const run = build(input);
      let best = null;
      run.steps.forEach((s,j)=>{
        const {line,branch,locals:x} = s.catalogLessonView;
        const exhausted = [5,9,15,21].includes(line) && !branch;
        const phase = line<8?'d':line<14?'left':line<20?'right':s.final?'done':'try';
        const i = exhausted || [3,4,8,14,20,39].includes(line) ? null : x.i;
        const trial = candidate(line,x);
        if (trial && (!best || x.ans>best.end-best.start+1)) best = {...trial,at:j};
        s.arithmetic3872View = {phase,i,trial,best};
        const title = exhausted ? bi('Hết lượt quét','Scan complete') : titles[line];
        s.title = bi('Dòng '+line+' · '+title.vi,'Line '+line+' · '+title.en);
        s.vars = s.vars.filter(v=>v.name!=='self');
      });
      return run;
    },
  });
}

module.exports = {attachArithmetic3872};
