'use strict';

const { define, parseArguments } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });

function attachPermutation(lesson) {
  const entry = lesson.__catalog;
  const code = [
    'class Solution:',
    '    def buildArray(self, nums):',
    '        answer = []',
    '        for i in range(len(nums)):',
    '            index = nums[i]',
    '            value = nums[index]',
    '            answer.append(value)',
    '        return answer',
  ];
  const traced = define(1920, entry.title, 'array', entry.sample, entry.expected, code.join('\n'),
    { teaching: entry.teaching });
  const read = input => {
    const args = parseArguments(input, entry);
    const [nums] = args;
    if (!Array.isArray(nums) || !nums.length || new Set(nums).size !== nums.length ||
        nums.some(value => !Number.isInteger(value) || value < 0 || value >= nums.length)) {
      throw new Error('1920: nums phải là hoán vị 0…n−1 / nums must be a permutation of 0…n−1.');
    }
    return args;
  };
  Object.assign(lesson, {
    code, liveArgs: read, difficulty: 'easy',
    statement: bi('Tạo answer[i] = nums[nums[i]]. nums là hoán vị 0…n−1.',
      'Build answer[i] = nums[nums[i]]. nums is a permutation of 0…n−1.'),
    approach: [bi('Lấy chỉ số → đọc giá trị → ghi kết quả.', 'Read the index → read the value → write the result.')],
  });
  lesson.builder = input => {
    const run = traced.builder(JSON.stringify(read(input)));
    const writes = [];
    for (const [position, step] of run.steps.entries()) {
      const { line, locals: { nums, i, index, value, answer }, branch } = step.catalogLessonView;
      const phase = step.final ? 'done' : line === 4 && !branch ? 'loopEnd' :
        ({ 3: 'init', 4: 'select', 5: 'index', 6: 'value', 7: 'write' })[line];
      if (phase === 'write') writes.push(position);
      step.arrayLookupView = {
        id: 1920, line, phase, nums, answer, writes: [...writes],
        i: phase === 'init' || phase === 'loopEnd' || step.final ? null : i,
        index: line >= 5 && !step.final ? index : null,
        value: line >= 6 && !step.final ? value : null,
      };
      const label = {
        init: bi('Mảng kết quả rỗng', 'Empty output'), select: bi('Chọn i', 'Select i'),
        index: bi('Đọc chỉ số', 'Read index'), value: bi('Đọc giá trị', 'Read value'),
        write: bi('Ghi kết quả', 'Write result'), loopEnd: bi('Đã đọc hết', 'End of loop'),
        done: bi('Hoàn tất', 'Complete'),
      }[phase];
      step.title = bi(`Dòng ${line} · ${label.vi}`, `Line ${line} · ${label.en}`);
    }
    return run;
  };
}

function attachReplacement(lesson) {
  const build = lesson.builder;
  const entry = lesson.__catalog;
  const read = input => {
    const args = parseArguments(input, entry);
    const [nums, operations] = args;
    const valid = value => Number.isSafeInteger(value) && value > 0;
    if (!Array.isArray(nums) || !nums.length || nums.some(value => !valid(value)) ||
        new Set(nums).size !== nums.length || !Array.isArray(operations)) {
      throw new Error('2295: nums cần các số nguyên dương khác nhau / nums must contain distinct positive integers.');
    }
    const present = new Set(nums);
    for (const pair of operations) {
      if (!Array.isArray(pair) || pair.length !== 2 || !pair.every(valid) ||
          !present.has(pair[0]) || present.has(pair[1])) {
        throw new Error('2295: Mỗi phép đổi cần giá trị cũ có mặt và giá trị mới chưa có / Each operation needs a present old value and an absent new value.');
      }
      present.delete(pair[0]);
      present.add(pair[1]);
    }
    return args;
  };
  lesson.liveArgs = read;
  lesson.tags = [...(lesson.tags ?? []), { key: 'hash-table', vi: 'Bảng băm', en: 'Hash Table' }];
  lesson.statement = bi('Mỗi phép [cũ, mới] thay giá trị cũ bằng giá trị mới tại cùng một ô.',
    'Each [old, new] operation replaces the old value in its current cell.');
  lesson.approach = [bi('Tra ô trong bảng băm → đổi số → chuyển khóa sang số mới.',
    'Find the cell in the hash map → replace the value → move the key.')];
  lesson.complexity = { time: 'O(n + m)', space: 'O(n)', note: bi('m là số phép đổi.', 'm is the number of operations.') };
  lesson.builder = input => {
    const args = read(input);
    const run = build(JSON.stringify(args));
    const starts = [];
    let active = null;
    for (const [position, step] of run.steps.entries()) {
      const { line, source, locals, branch } = step.catalogLessonView;
      const code = source.trim();
      let phase = 'map';
      if (code.startsWith('for original,')) {
        phase = branch ? 'select' : 'loopEnd';
        if (branch) {
          active = starts.length;
          starts.push(position);
        } else {
          active = null;
        }
      } else if (code.startsWith('index =')) phase = 'lookup';
      else if (code.startsWith('nums[index]')) phase = 'write';
      else if (code.startsWith('del ')) phase = 'remove';
      else if (code.startsWith('numToIndex[replaced]')) phase = 'insert';
      else if (step.final) {
        phase = 'done';
        active = null;
      }
      const dictionary = locals.numToIndex;
      const map = dictionary.__pairs__ ?? Object.entries(dictionary).map(([key, index]) => [Number(key), index]);
      step.arrayLookupView = {
        id: 2295, line, phase, nums: locals.nums, operations: args[1], map,
        active, index: active !== null && phase !== 'select' ? locals.index : null,
      };
      const label = {
        map: bi('Lập bảng băm', 'Build hash map'), select: bi('Chọn phép đổi', 'Select operation'),
        lookup: bi('Tìm ô', 'Find cell'), write: bi('Đổi giá trị', 'Replace value'),
        remove: bi('Xóa khóa cũ', 'Remove old key'), insert: bi('Thêm khóa mới', 'Insert new key'),
        loopEnd: bi('Hết phép đổi', 'End of operations'), done: bi('Hoàn tất', 'Complete'),
      }[phase];
      step.title = bi(`Dòng ${line} · ${label.vi}`, `Line ${line} · ${label.en}`);
    }
    for (const step of run.steps) step.arrayLookupView.starts = starts;
    return run;
  };
}

module.exports = { attachPermutation, attachReplacement };
