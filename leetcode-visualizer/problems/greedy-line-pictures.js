'use strict';

const { parseArguments } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });
const ints = (a, lo, hi) => Array.isArray(a) && a.length > 0 &&
  a.every(x => Number.isInteger(x) && lo <= x && x <= hi);
const equalArrays = (a, b, max) => ints(a, 1, max) && ints(b, 1, max) && a.length === b.length;

// Keep the displayed Python and its line captions together. The tracer determines
// which branches run and supplies the actual values used by each drawing.
function attachGreedyLinePictures(lessons, attach) {
  function add(id, spec) {
    const lesson = lessons[id];
    const code = [...(spec.imports ? [spec.imports, ''] : []), 'class Solution:', '    def ' + spec.signature + ':'];
    const lines = new Map();
    for (const [source, vi, en] of spec.lines) {
      lines.set(code.push('        ' + source), bi(vi, en));
    }
    const read = input => {
      const args = parseArguments(input, lesson.__catalog);
      if (!spec.valid(...args)) throw new Error(spec.error);
      return args;
    };
    const decorate = run => {
      for (const step of run.steps) {
        const { line, source, branch } = step.catalogLessonView;
        const end = source.trimStart().startsWith('for ') && !branch;
        const caption = end ? bi('Kết thúc vòng lặp', 'Loop complete') : lines.get(line);
        step.title = bi('Dòng ' + line + ' · ' + caption.vi, 'Line ' + line + ' · ' + caption.en);
        step.greedyLineView = { id, end };
      }
      return run;
    };
    attach(lesson, code, read, decorate, spec.statement, spec.approach,
      { time: 'O(n)', space: id === 3800 ? 'O(1)' : 'O(n)' }, { maxEvents: 1600 });
  }

  add(3785, {
    imports: 'from collections import Counter',
    signature: 'minSwaps(self, nums, forbidden)',
    valid: (a, b) => equalArrays(a, b, 1e9),
    error: 'Hai mảng cùng độ dài, mỗi số từ 1 đến 10⁹. / Use equal-length arrays of integers in [1, 10⁹].',
    statement: bi('Đổi chỗ ít lần nhất để mọi nums[i] khác forbidden[i]. Vô nghiệm trả −1.',
      'Minimize swaps so every nums[i] differs from forbidden[i]. Return −1 if impossible.'),
    approach: bi('Mỗi lần đổi sửa tối đa hai ô trùng, nhưng chỉ sửa được một ô của mỗi giá trị.',
      'One swap fixes at most two conflicts and at most one per value.'),
    lines: [
      ['n = len(nums)', 'So từng cột', 'Compare each column'],
      ['freq = Counter(nums) + Counter(forbidden)', 'Đếm trên cả hai hàng', 'Count both rows'],
      ['x = max(freq, key=freq.get)', 'Tìm số xuất hiện nhiều nhất', 'Find the most frequent value'],
      ['if freq[x] > n:', 'Có đủ chỗ cho x?', 'Enough slots for x?'],
      ['    return -1', 'Không đủ chỗ', 'Too few slots'],
      ['bad = Counter()', 'Gom ô trùng theo giá trị', 'Group conflicts by value'],
      ['total = 0', 'Bắt đầu đếm ô trùng', 'Start counting conflicts'],
      ['for i, x in enumerate(nums):', 'Xét cột i', 'Visit column i'],
      ['    if x == forbidden[i]:', 'Trùng số cấm?', 'Forbidden match?'],
      ['        bad[x] += 1', 'Thêm vào nhóm x', 'Add to group x'],
      ['        total += 1', 'Tăng số ô trùng', 'Count this conflict'],
      ['pairs = (total + 1) // 2', 'Mỗi lần sửa tối đa hai ô', 'At most two fixes per swap'],
      ['largest = max(bad.values(), default=0)', 'Nhóm trùng lớn nhất', 'Largest conflict group'],
      ['return max(pairs, largest)', 'Số lần đổi ít nhất', 'Minimum swaps'],
    ],
  });

  add(3796, {
    imports: 'from math import inf',
    signature: 'findMaxVal(self, n, restrictions, diff)',
    valid: (n, r, d) => Number.isInteger(n) && n >= 2 && ints(d, 1, 10) && d.length === n - 1 &&
      Array.isArray(r) && r.length > 0 && r.every(p => ints(p, 1, 1e6) && p.length === 2 && p[0] < n) &&
      new Set(r.map(p => p[0])).size === r.length,
    error: 'Nhập [n, [[i, trần], …], diff]. / Use distinct indices 1…n−1, caps 1…10⁶ and n−1 differences in 1…10.',
    statement: bi('Bắt đầu từ 0. Tìm đỉnh cao nhất khi mỗi bước lệch tối đa diff[i] và các cột có giới hạn riêng.',
      'Start at 0. Maximize the peak under the given ceilings and adjacent difference limits.'),
    approach: bi('Quét hai chiều. Mỗi cột không thể cao hơn cột bên cạnh cộng độ lệch cho phép.',
      'Sweep both ways. A height cannot exceed its neighbor plus the allowed difference.'),
    lines: [
      ['h = [inf] * n', 'Chưa giới hạn độ cao', 'Start without ceilings'],
      ['h[0] = 0', 'Cố định điểm đầu', 'Anchor the first point'],
      ['for i, cap in restrictions:', 'Xét mốc giới hạn', 'Read a ceiling'],
      ['    h[i] = cap', 'Đặt trần tại i', 'Set the ceiling at i'],
      ['for i in range(1, n):', 'Quét sang phải →', 'Sweep right →'],
      ['    limit = h[i-1] + diff[i-1]', 'Tính trần từ bên trái', 'Limit from the left'],
      ['    h[i] = min(h[i], limit)', 'Giữ mức thấp hơn', 'Keep the lower ceiling'],
      ['for i in range(n-2, -1, -1):', '← Quét sang trái', '← Sweep left'],
      ['    limit = h[i+1] + diff[i]', 'Tính trần từ bên phải', 'Limit from the right'],
      ['    h[i] = min(h[i], limit)', 'Hạ cột nếu vượt trần', 'Lower the column if needed'],
      ['return max(h)', 'Đỉnh cao nhất', 'Highest peak'],
    ],
  });

  add(3800, {
    signature: 'minimumCost(self, s, t, flipCost, swapCost, crossCost)',
    valid: (s, t, ...prices) => [s, t].every(x => typeof x === 'string' && /^[01]{1,80}$/.test(x)) &&
      s.length === t.length && ints(prices, 1, 1e9),
    error: 'Hai chuỗi bit dài bằng nhau (1–80), giá 1…10⁹. / Use equal binary strings (1–80 bits) and costs in [1, 10⁹].',
    statement: bi('Lật một bit, đổi hai bit cùng hàng hoặc đổi dọc một cột. Làm hai chuỗi bằng nhau với chi phí thấp nhất.',
      'Flip one bit, swap within a row or cross a column. Make both strings equal at minimum cost.'),
    approach: bi('Ghép hai cột lệch ngược chiều trước. Với hai cột cùng chiều, đổi dọc một cột rồi đổi ngang, hoặc lật cả hai.',
      'Pair opposite mismatches first. For a same-direction pair, cross then swap, or flip both.'),
    lines: [
      ['count = [0, 0]', 'Tạo hai nhóm lệch', 'Start two mismatch groups'],
      ['for i in range(len(s)):', 'Xét cột i', 'Visit column i'],
      ['    if s[i] != t[i]:', 'Hai bit khác nhau?', 'Different bits?'],
      ['        count[int(s[i])] += 1', 'Đếm theo bit trên', 'Count by top bit'],
      ['opposite = min(count)', 'Ghép 01 với 10', 'Pair 01 with 10'],
      ['left = abs(count[0] - count[1])', 'Đếm cột còn lại', 'Count remaining columns'],
      ['cost = opposite * min(swapCost, 2 * flipCost)', 'Đổi ngang hay lật hai lần?', 'Swap or flip twice?'],
      ['pair = min(crossCost + swapCost, 2 * flipCost)', 'Giá một cặp cùng chiều', 'Price of a same-direction pair'],
      ['cost += (left // 2) * pair', 'Cộng các cặp cùng chiều', 'Add same-direction pairs'],
      ['cost += (left % 2) * flipCost', 'Lật cột lẻ nếu có', 'Flip any unpaired bit'],
      ['return cost', 'Chi phí thấp nhất', 'Minimum cost'],
    ],
  });

  add(3810, {
    signature: 'minOperations(self, nums, target)',
    valid: (a, b) => equalArrays(a, b, 1e5),
    error: 'Hai mảng cùng độ dài, mỗi số từ 1 đến 10⁵. / Use equal-length arrays of integers in [1, 10⁵].',
    statement: bi('Chọn x để thay mọi ô có giá trị x bằng target tương ứng. Cần ít nhất bao nhiêu lượt?',
      'Choose x to replace every occurrence of x with its target. Minimize the number of turns.'),
    approach: bi('Chỉ đếm một lần cho mỗi giá trị gốc có ô cần sửa.',
      'Count each distinct starting value with a mismatch once.'),
    lines: [
      ['needed = set()', 'Tạo tập rỗng', 'Start an empty set'],
      ['for i, x in enumerate(nums):', 'Xét cột i', 'Visit column i'],
      ['    if x != target[i]:', 'Cần đổi ô này?', 'Does this cell need a change?'],
      ['        needed.add(x)', 'Mỗi giá trị chỉ tính một lần', 'Count each value once'],
      ['return len(needed)', 'Mỗi nhóm cần một lượt', 'One turn per group'],
    ],
  });

  add(3816, {
    imports: 'from collections import Counter',
    signature: 'lexSmallestAfterDeletion(self, s)',
    valid: s => typeof s === 'string' && /^[a-z]{1,80}$/.test(s),
    error: 'Nhập 1–80 chữ cái a–z. / Enter 1–80 lowercase letters.',
    statement: bi('Chỉ được xóa một chữ khi vẫn còn bản khác. Tìm chuỗi nhỏ nhất theo thứ tự từ điển.',
      'Delete a letter only if another copy remains. Find the lexicographically smallest string.'),
    approach: bi('Bỏ chữ lớn hơn ở đỉnh nếu còn bản khác. Cuối cùng rút ngắn phần đuôi khi còn xóa được.',
      'Pop larger letters while another copy remains. Then trim duplicate letters from the tail.'),
    lines: [
      ['count = Counter(s)', 'Đếm số bản còn lại', 'Count surviving copies'],
      ['stack = []', 'Tạo stack rỗng', 'Start an empty stack'],
      ['for i, c in enumerate(s):', 'Đọc chữ tiếp theo', 'Read the next letter'],
      ['    while stack and stack[-1] > c:', 'Đỉnh lớn hơn c?', 'Is the top larger than c?'],
      ['        if count[stack[-1]] == 1:', 'Đây là bản cuối?', 'Last copy?'],
      ['            break', 'Giữ bản cuối', 'Keep the last copy'],
      ['        removed = stack.pop()', 'Bỏ chữ lớn hơn', 'Pop the larger letter'],
      ['        count[removed] -= 1', 'Giảm số bản', 'Decrease the count'],
      ['    stack.append(c)', 'Đẩy c lên đỉnh', 'Push c onto the stack'],
      ['while stack and count[stack[-1]] > 1:', 'Có thể rút ngắn đuôi?', 'Can we shorten the tail?'],
      ['    removed = stack.pop()', 'Xóa chữ trùng ở cuối', 'Pop a duplicate suffix letter'],
      ['    count[removed] -= 1', 'Giảm số bản', 'Decrease the count'],
      ["return ''.join(stack)", 'Ghép các chữ còn lại', 'Join surviving letters'],
    ],
  });

  add(3854, {
    signature: 'makeParityAlternating(self, nums)',
    valid: a => ints(a, -1e9, 1e9),
    error: 'Nhập mảng số nguyên từ −10⁹ đến 10⁹. / Use integers in [−10⁹, 10⁹].',
    statement: bi('Mỗi lượt tăng hoặc giảm một ô đi 1. Xen kẽ chẵn lẻ với ít lượt nhất, rồi giảm khoảng cách max − min.',
      'Add or subtract 1 per move. Alternate parity in the fewest moves, then minimize max − min.'),
    approach: bi('Thử cả hai mẫu. Đẩy các ô sai lên 1 để tìm mức sàn cao nhất, rồi hạ từng ô sai nếu vẫn đạt sàn.',
      'Try both patterns. Raising all mismatches gives the highest possible floor. Lower each mismatch when the floor permits.'),
    lines: [
      ['best = [len(nums) + 1, 0]', 'Khởi tạo kết quả', 'Initialize the best result'],
      ['for start in (0, 1):', 'Chọn chẵn hoặc lẻ trước', 'Choose the starting parity'],
      ['    a = nums.copy()', 'Sao chép mảng', 'Copy the array'],
      ['    changed = []', 'Ghi vị trí cần sửa', 'Track mismatches'],
      ['    for i, x in enumerate(nums):', 'Xét ô i', 'Visit index i'],
      ['        if x % 2 != (start + i) % 2:', 'Sai chẵn lẻ?', 'Wrong parity?'],
      ['            changed.append(i)', 'Đánh dấu ô sai', 'Mark this mismatch'],
      ['            a[i] += 1', 'Thử tăng 1', 'Try adding 1'],
      ['    low = min(a)', 'Sàn cao nhất có thể', 'Highest possible floor'],
      ['    for i in changed:', 'Xét lại ô đã sửa', 'Revisit a changed cell'],
      ['        if nums[i] - 1 >= low:', 'Giảm 1 vẫn đạt sàn?', 'Is −1 still above or at the floor?'],
      ['            a[i] = nums[i] - 1', 'Chọn giảm thay vì tăng', 'Use −1 instead of +1'],
      ['    span = max(a) - low', 'Đo khoảng max − min', 'Measure max − min'],
      ['    best = min(best, [len(changed), span])', 'So số lượt rồi so khoảng', 'Compare moves, then range'],
      ['return best', 'Kết quả tốt nhất', 'Best result'],
    ],
  });

  add(3868, {
    imports: 'from collections import Counter',
    signature: 'minCost(self, nums1, nums2)',
    valid: (a, b) => equalArrays(a, b, 80000) && a.length >= 2,
    error: 'Hai mảng dài bằng nhau (2–80), giá trị 1…80000. / Use equal arrays (2–80) with values in [1, 80000].',
    statement: bi('Đổi trong hàng miễn phí. Đổi dọc cùng cột tốn 1. Làm hai hàng giống nhau với chi phí thấp nhất.',
      'Reorder each row for free. A vertical swap costs 1. Make the rows identical at minimum cost.'),
    approach: bi('Chênh lệch lẻ thì vô nghiệm. Mỗi lần đổi dọc giảm chênh lệch của một số dư và một số thiếu đi 2.',
      'An odd difference is impossible. A vertical swap reduces a surplus and a deficit by two each.'),
    lines: [
      ['balance = Counter(nums1)', 'Đếm hàng trên', 'Count the top row'],
      ['balance.subtract(nums2)', 'Trừ số lần ở hàng dưới', 'Subtract the bottom counts'],
      ['cost = 0', 'Chưa đổi dọc', 'Start with no vertical swaps'],
      ['for x, d in balance.items():', 'Xét độ lệch của x', 'Check the balance of x'],
      ['    if d % 2:', 'Chênh lệch lẻ?', 'Odd difference?'],
      ['        return -1', 'Không chia đều được', 'Cannot split evenly'],
      ['    if d > 0:', 'Hàng trên dư?', 'Surplus on top?'],
      ['        cost += d // 2', 'Chuyển một nửa phần chênh', 'Move half the difference'],
      ['return cost', 'Số lần đổi dọc ít nhất', 'Minimum vertical swaps'],
    ],
  });
}

module.exports = { attachGreedyLinePictures };
