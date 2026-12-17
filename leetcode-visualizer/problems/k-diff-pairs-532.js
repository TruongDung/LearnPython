'use strict';

const bi = (vi, en) => ({ vi, en });
const captions = {
  3: bi('k âm?', 'Negative k?'),
  4: bi('Khoảng cách không thể âm', 'A distance cannot be negative'),
  6: bi('Tạo bảng tần suất', 'Start the frequency table'),
  7: bi('Đọc số tiếp theo', 'Read the next number'),
  8: bi('Tăng tần suất', 'Increment the frequency'),
  10: bi('Bắt đầu đếm cặp', 'Start counting pairs'),
  11: bi('Chọn một giá trị', 'Pick a distinct value'),
  12: bi('Cần hai số bằng nhau?', 'Looking for equal values?'),
  13: bi('Có hai vị trí khác nhau?', 'Two different positions?'),
  14: bi('Ghi nhận một cặp bằng nhau', 'Count one equal pair'),
  16: bi('Tính số cần tìm', 'Compute the partner'),
  17: bi('Có số cần tìm?', 'Is the partner present?'),
  18: bi('Ghi nhận một cặp', 'Count one pair'),
  20: bi('Số cặp phân biệt', 'Unique pair count'),
};

module.exports = function attachKDiffPairs(lesson) {
  const build = lesson.builder;
  const parse = lesson.liveArgs;
  function read(input) {
    const args = parse(input);
    const [nums, k] = args;
    if (!Array.isArray(nums) || !nums.every(Number.isSafeInteger) || !Number.isSafeInteger(k)) {
      throw new RangeError('Nhập [mảng số nguyên, k nguyên] / Enter [integer array, integer k].');
    }
    return args;
  }

  lesson.titleVi = bi('Đếm cặp có hiệu tuyệt đối bằng k', lesson.title.en);
  lesson.statement = bi('Chọn hai vị trí có |a − b| = k. Mỗi cặp giá trị chỉ đếm một lần.',
    'Count unique value pairs with |a − b| = k, using two different indices.');
  lesson.inputLabel = bi('[nums, k] · tối đa 80 số', '[nums, k] · up to 80 numbers');
  lesson.liveArgs = read;
  lesson.builder = input => {
    read(input);
    const run = build(input);
    const pairs = [];
    let processed = 0;
    run.steps.forEach((step, index) => {
      const { line, branch, locals } = step.catalogLessonView;
      const exhausted = (line === 7 || line === 11) && !branch;
      const scanning = line >= 11 && line <= 18 && !exhausted;
      const active = (line === 7 || line === 8) && !exhausted ? processed : null;
      if (line === 8) processed++;
      // Keep only pairs already counted by Python, with a link back to that line.
      if (line === 14 || line === 18) {
        pairs.push({ a: locals.x, b: line === 14 ? locals.x : locals.y, index });
      }
      const caption = exhausted ? bi('Hết lượt duyệt', 'Scan complete') : captions[line];
      step.title = bi(`Dòng ${line} · ${caption.vi}`, `Line ${line} · ${caption.en}`);
      step.kDiff532View = {
        active, processed, scanning, pairs: pairs.slice(),
        phase: step.final ? 'done' : line >= 10 ? 'search' : 'count',
      };
    });
    return run;
  };
};
