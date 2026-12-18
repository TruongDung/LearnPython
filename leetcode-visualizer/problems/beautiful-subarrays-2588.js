'use strict';

const { parseArguments } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });
const titles = {
  3: bi('Khởi tạo bộ đếm', 'Start the count'),
  4: bi('XOR của tiền tố rỗng', 'Empty prefix XOR'),
  5: bi('Lưu mốc đầu tiên', 'Record the first boundary'),
  7: bi('Chọn phần tử', 'Pick the next number'),
  8: bi('Cập nhật XOR tiền tố', 'Update prefix XOR'),
  9: bi('Tìm các mốc trùng XOR', 'Find equal prefix XORs'),
  10: bi('Cộng số đoạn mới', 'Count new subarrays'),
  11: bi('Lưu mốc mới', 'Record this boundary'),
  13: bi('Tổng số đoạn đẹp', 'Total beautiful subarrays'),
};

function attachBeautifulSubarrays(lesson) {
  const build = lesson.builder;
  function read(input) {
    const args = parseArguments(input, lesson.__catalog);
    const [nums] = args;
    if (!Array.isArray(nums) || !nums.length ||
        !nums.every(n => Number.isInteger(n) && n >= 0 && n <= 1_000_000)) {
      throw new RangeError('Cần mảng số nguyên từ 0 đến 10⁶ / Expected a nonempty array of integers from 0 to 10⁶.');
    }
    return args;
  }
  const guide = bi(lesson.__catalog.guideVi,
    'Equal prefix XORs enclose a zero-XOR subarray. Count earlier boundaries before saving the new one.');
  lesson.__catalog.teaching.en = guide.en;
  Object.assign(lesson, {
    titleVi: bi('Đếm số mảng con đẹp', lesson.title.en),
    statement: bi('Mỗi lượt, xóa cùng một bit 1 ở hai số khác nhau trong đoạn. Đếm các đoạn con có thể đưa hết về 0.',
      'Clear a shared 1-bit at two distinct positions per move. Count subarrays that can be reduced to all zeros.'),
    inputLabel: bi('[nums] · 1–80 phần tử', '[nums] · 1–80 elements'),
    approach: [guide],
    complexity: { time: 'O(n)', space: 'O(n)', note: bi('Một lượt duyệt và bảng tần suất XOR.', 'One pass and an XOR frequency map.') },
    liveEditorDisabled: false,
    liveArgs: read,
    builder(input) {
      read(input);
      const run = build(input);
      // Boundary b holds the executed XOR of nums[0:b]. Never expose future values.
      const boundaries = [];
      run.steps.forEach(step => {
        const { line, branch, locals } = step.catalogLessonView;
        const exhausted = line === 7 && !branch;
        const i = line >= 7 && line <= 11 && !exhausted ? locals.i : null;
        if (line === 4 || line === 8) boundaries.push(locals.prefix);
        const title = exhausted ? bi('Đã duyệt hết mảng', 'Scan complete') : titles[line];
        step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
        step.xor2588View = { i, boundaries: boundaries.slice() };
        step.vars = step.vars.filter(v => !['self', 'nums'].includes(v.name));
      });
      return run;
    },
  });
}

module.exports = { attachBeautifulSubarrays };
