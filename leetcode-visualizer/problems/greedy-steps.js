'use strict';
const { define, parseArguments } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });
const integer = (x, low, high) => Number.isInteger(x) && x >= low && x <= high;
const array = (a, low, high) => Array.isArray(a) && a.length && a.every(x => integer(x, low, high));

function attach(lesson, spec) {
  const { id } = lesson;
  const code = [...(spec.imports ? [spec.imports, ''] : []), 'class Solution:', '    def ' + spec.signature + ':'];
  const captions = new Map();
  for (const [source, vi, en] of spec.lines) captions.set(code.push('        ' + source), bi(vi, en));
  const sample = lesson.__catalog?.sample ?? spec.sample;
  const trace = define(id, lesson.title.en, 'greedy', sample, null, code.join('\n'), {
    teaching: lesson.__catalog?.teaching, traceOptions: {maxEvents: 2000},
  });
  function read(input, params) {
    const args = spec.parse ? spec.parse(input, params) : parseArguments(input, lesson.__catalog);
    if (!spec.valid(...args)) throw new Error('#' + id + ' · ' + spec.error);
    return args;
  }
  Object.assign(lesson, {
    statement: spec.statement, approach: [spec.approach], code, debugMode: 'line-by-line',
    complexity: {time: spec.time || 'O(n)', space: spec.space || 'O(n)'},
    liveArgs: read,
    builder(input, params) {
      const args = read(input, params);
      const run = trace.builder(JSON.stringify(args));
      if (spec.parse) run.original = args[0];
      for (const step of run.steps) {
        const {line, source, branch} = step.catalogLessonView;
        const end = source.trimStart().startsWith('for ') && !branch;
        const title = end ? bi('Kết thúc vòng lặp', 'Loop complete') : captions.get(line);
        step.title = bi('Dòng ' + line + ' · ' + title.vi, 'Line ' + line + ' · ' + title.en);
        step.greedyLineView = { id, end };
      }
      return run;
    },
  });
}

function attachSegments(lessons) {
  attach(lessons[3897], {
    signature: 'maxValue(self, nums1, nums0)', time: 'O(n log n + n log M)',
    valid: (a,b) => array(a,0,1e4) && array(b,0,1e4) && a.length === b.length &&
      a.every((x,i) => x+b[i] > 0) && a.reduce((sum,x,i) => sum+x+b[i],0) <= 2e5,
    error: 'Hai mảng cùng độ dài, mỗi đoạn 1–20000 bit. / Equal arrays, counts 0–10000, nonempty segments, ≤200000 bits.',
    statement: bi('Mỗi đoạn gồm các bit 1 rồi đến bit 0. Xếp các đoạn để số nhị phân lớn nhất, trả phần dư theo 10⁹ + 7.',
      'Each block has ones then zeros. Arrange blocks for the largest binary number and return it modulo 10⁹ + 7.'),
    approach: bi('Đoạn toàn 1 đi trước. Sau đó ưu tiên nhiều bit 1, nếu bằng nhau thì ít bit 0 hơn. M là số bit lớn nhất mỗi loại trong một đoạn.',
      'All-one blocks first. Then prefer more ones, breaking ties by fewer zeros. M is the largest run length.'),
    lines: [
      ['mod = 10**9 + 7','Tạo các đoạn bit','Build binary blocks'],
      ['order = []','Khởi tạo thứ tự','Start an empty order'],
      ['for i, (a, b) in enumerate(zip(nums1, nums0)):', 'Đọc số bit 1 và 0','Read ones and zeros'],
      ['    order.append((b > 0, -a, b, i))','Ưu tiên đoạn toàn 1','Prioritize all-one blocks'],
      ['order.sort()', 'Xếp các đoạn lớn trước','Sort the blocks'],
      ['ans = 0','Bắt đầu ghép','Start concatenating'],
      ['for _, _, _, i in order:', 'Chọn đoạn tiếp theo','Pick the next block'],
      ['    ones = pow(2, nums1[i], mod)', 'Tính 2 mũ số bit 1','Compute the shift for ones'],
      ['    ans = (ans * ones + ones - 1) % mod', 'Nối các bit 1','Append ones'],
      ['    zeros = pow(2, nums0[i], mod)', 'Tính 2 mũ số bit 0','Compute the shift for zeros'],
      ['    ans = ans * zeros % mod', 'Nối các bit 0','Append zeros'],
      ['return ans','Giá trị sau khi lấy dư','Return the remainder'],
    ],
  });

  attach(lessons[3914], {
    signature: 'minOperations(self, nums)', space: 'O(1)',
    valid: nums => array(nums,1,1e9), error: 'Nhập [[…]] với số nguyên 1…10⁹. / Use [[…]] with integers in 1…10⁹.',
    statement: bi('Tăng một đoạn thêm x với chi phí x. Tìm tổng chi phí nhỏ nhất để mảng không giảm.',
      'Raise a subarray by x at cost x. Minimize the total cost to make the array non-decreasing.'),
    approach: bi('Mỗi chỗ giảm cần bù đúng phần hụt. Nâng cả đoạn từ đó đến cuối để giữ nguyên các chênh lệch sau.',
      'Cover each drop by raising the entire suffix. Later differences stay unchanged.'),
    lines: [
      ['cost = 0','Chưa nâng cột nào','No raises yet'],
      ['for i in range(1, len(nums)):', 'So hai cột kề nhau','Compare neighbors'],
      ['    drop = nums[i-1] - nums[i]', 'Tính độ hụt','Measure the drop'],
      ['    if drop > 0:', 'Cần nâng đoạn sau?', 'Raise the suffix?'],
      ['        cost += drop','Cộng đúng phần hụt','Pay for this drop'],
      ['return cost','Chi phí tối thiểu','Minimum cost'],
    ],
  });

  attach(lessons[3919], {
    signature: 'minCost(self, nums, queries)', time: 'O(n + q)', space: 'O(n + q)',
    valid: (a,q) => array(a,-1e9,1e9) && a.length >= 2 && a.every((x,i) => !i || x > a[i-1]) &&
      Array.isArray(q) && q.length && q.every(p => array(p,0,a.length-1) && p.length === 2),
    error: 'Mảng tăng nghiêm ngặt và cặp chỉ số hợp lệ. / Use a strictly increasing array and valid index pairs.',
    statement: bi('Đi tới ô gần nhất tốn 1, hòa chọn bên trái. Các bước khác tính theo độ chênh. Tìm phí nhỏ nhất cho mỗi truy vấn.',
      'The nearest neighbor costs 1, ties go left. Other moves cost the absolute difference. Find the minimum for each query.'),
    approach: bi('Tính hai hàng tổng tích lũy. Chọn hàng theo hướng đi rồi trừ hai đầu đoạn.',
      'Build one prefix sum per direction. Subtract the two endpoints in the chosen row.'),
    lines: [
      ['n = len(nums)', 'Đặt các điểm trên đường','Place the stops'],
      ['right = [0]', 'Tổng đi phải →','Rightward prefix →'],
      ['left = [0]', '← Tổng đi trái','← Leftward prefix'],
      ['for i in range(1, n):', 'Xét một cạnh','Visit an edge'],
      ['    gap = nums[i] - nums[i-1]', 'Đo khoảng cách','Measure the gap'],
      ['    prev = nums[i-1] - nums[i-2] if i > 1 else float("inf")', 'So với cạnh trái','Check the previous gap'],
      ['    nxt = nums[i+1] - nums[i] if i+1 < n else float("inf")', 'So với cạnh phải','Check the next gap'],
      ['    go = 1 if gap < prev else gap','Phí đi phải →','Rightward cost →'],
      ['    back = 1 if gap <= nxt else gap','← Phí đi trái','← Leftward cost'],
      ['    right.append(right[-1] + go)','Cộng phí đi phải','Accumulate rightward cost'],
      ['    left.append(left[-1] + back)','Cộng phí đi trái','Accumulate leftward cost'],
      ['ans = []','Chuẩn bị truy vấn','Start queries'],
      ['for l, r in queries:', 'Chọn điểm đầu và cuối','Choose endpoints'],
      ['    if l < r:', 'Đi sang phải?', 'Moving right?'],
      ['        ans.append(right[r] - right[l])','Trừ hai tổng đi phải','Subtract rightward prefixes'],
      ['    else:', 'Đi trái hoặc đứng yên','Move left or stay'],
      ['        ans.append(left[l] - left[r])','Trừ hai tổng đi trái','Subtract leftward prefixes'],
      ['return ans','Chi phí mỗi đường đi','Cost per route'],
    ],
  });

  attach(lessons[3927], {
    signature: 'minArraySum(self, nums)', time: 'O(n + M log M)',
    valid: a => array(a,1,1e5), error: 'Mỗi số từ 1 đến 10⁵. / Values must be integers in [1, 10⁵].',
    statement: bi('Thay một số bằng ước của nó có trong mảng. Tìm tổng nhỏ nhất.',
      'Replace a value by one of its divisors in the array. Minimize the sum.'),
    approach: bi('Duyệt các ước tăng dần. Mỗi bội chỉ nhận ước đầu tiên. M là giá trị lớn nhất.',
      'Try divisors in ascending order. Assign each multiple only once. M is the largest value.'),
    lines: [
      ['pending = set(nums)', 'Gom các số khác nhau','Collect distinct values'],
      ['limit = max(nums)', 'Mốc lớn nhất','Largest value'],
      ['best = {}','Tạo bảng thay thế','Start the replacement map'],
      ['for d in sorted(pending):','Thử ước từ nhỏ đến lớn','Try the next divisor'],
      ['    if d not in pending:', 'Đã có ước nhỏ hơn?', 'Already assigned?'],
      ['        continue','Bỏ qua bội đã xử lý','Skip this multiple'],
      ['    hits = pending.intersection(range(d, limit+1, d))','Tìm bội còn chờ','Find unassigned multiples'],
      ['    for x in sorted(hits):','Chọn một bội','Choose a multiple'],
      ['        best[x] = d','Gán ước nhỏ nhất','Assign the smallest divisor'],
      ['    pending -= hits','Bỏ các số đã gán','Remove assigned values'],
      ['total = 0','Bắt đầu cộng','Start summing'],
      ['for i, x in enumerate(nums):','Xét từng ô gốc','Read the original cell'],
      ['    total += best[x]','Cộng giá trị thay thế','Add the replacement'],
      ['return total','Tổng nhỏ nhất','Minimum sum'],
    ],
  });

  attach(lessons[3974], {
    signature: 'maxSum(self, nums, k, mul)', time: 'O(n log n)',
    valid: (a,k,m) => array(a,1,1e5) && integer(k,1,a.length) && integer(m,1,1e5),
    error: 'Nhập [nums, k, mul], 1 ≤ k ≤ n. / Values and mul must be in [1, 100000].',
    statement: bi('Chọn đúng k số. Mỗi lượt cộng số đó hoặc tích với mul, rồi giảm mul đi 1.',
      'Pick exactly k numbers. Add the number or its product with mul, then decrease mul by one.'),
    approach: bi('Ghép số lớn nhất với hệ số lớn nhất. Khi mul ≤ 1, cộng trực tiếp.',
      'Match the largest number to the largest multiplier. Add directly once mul ≤ 1.'),
    lines: [
      ['order = sorted(nums, reverse=True)','Xếp từ lớn đến nhỏ','Sort largest first'],
      ['total = 0','Tổng ban đầu','Start at zero'],
      ['for i in range(k):','Lấy số lớn nhất còn lại','Take the largest remaining value'],
      ['    factor = max(1, mul)','Chọn hệ số có lợi','Choose the better factor'],
      ['    gain = order[i] * factor','Tính điểm lượt này','Calculate this gain'],
      ['    total += gain','Cộng điểm','Add the gain'],
      ['    mul -= 1','Giảm hệ số','Decrease the multiplier'],
      ['return total','Tổng lớn nhất','Maximum sum'],
    ],
  });
  attach(lessons[3993], {
    signature: 'maximumValue(self, n, s, m)', time: 'O(1)', space: 'O(1)',
    valid: (n,s,m) => integer(n,1,1e9) && integer(s,1,1e9) && integer(m,1,1e5),
    error: 'Nhập [n, s, m]. / Use n, s in [1, 10⁹], m in [1, 10⁵].',
    statement: bi('Dãy dài n bắt đầu từ s, tăng giảm xen kẽ, mỗi bước lệch tối đa m. Tìm đỉnh cao nhất.',
      'Start at s and alternate up and down for n values with each step at most m. Maximize the peak.'),
    approach: bi('Lên m, xuống 1. Chỉ tính các bước xuống trước đỉnh cuối.',
      'Rise by m and drop by one. Count only the descents before the last peak.'),
    lines: [
      ['if n == 1:', 'Chỉ một điểm?', 'Only one point?'],
      ['    return s','Đỉnh là điểm đầu','The start is the peak'],
      ['ups = n // 2','Đếm bước lên','Count rises'],
      ['downs = ups - 1','Đếm bước xuống trước đỉnh','Count drops before the peak'],
      ['peak = s + ups * m - downs','Gộp các bước','Combine the steps'],
      ['return peak','Đỉnh cao nhất','Maximum peak'],
    ],
  });
  attach(lessons[3994], {
    signature: 'minAdjacentSwaps(self, nums, a, b)', space: 'O(1)',
    valid: (nums,a,b) => array(nums,1,1e9) && integer(a,1,1e9) && integer(b,a+1,1e9),
    error: 'Nhập [nums, a, b]. / Use positive integers ≤ 10⁹ and a < b.',
    statement: bi('Đổi hai ô kề nhau để xếp theo ba nhóm < a, [a,b], > b. Trả số lần đổi ít nhất theo modulo 10⁹ + 7.',
      'Use adjacent swaps to partition into < a, [a,b], > b. Return the fewest swaps modulo 10⁹ + 7.'),
    approach: bi('Mỗi ô phải đi qua các ô thuộc nhóm lớn hơn đứng trước nó.',
      'Each value must cross earlier values from higher groups.'),
    lines: [
      ['counts = [0, 0, 0]','Tạo ba nhóm','Start three groups'],
      ['swaps = 0','Chưa đổi ô nào','Start with zero swaps'],
      ['for i, x in enumerate(nums):','Chọn ô tiếp theo','Select the next cell'],
      ['    group = 0 if x < a else 1 if x <= b else 2','Chọn nhóm','Classify the value'],
      ['    cross = sum(counts[group+1:])','Đếm các ô cần vượt','Count cells to cross'],
      ['    swaps += cross','Cộng số lần đổi kề','Add adjacent swaps'],
      ['    counts[group] += 1','Tăng số ô trong nhóm','Update the group size'],
      ['return swaps % 1_000_000_007','Số lần đổi ít nhất','Minimum adjacent swaps'],
    ],
  });
}

function attachRoutes(lessons) {
  attach(lessons[4025], {
    signature: 'minPenalty(self, period, lights, arrivalTime)', time: 'O(n + m)', space: 'O(1)',
    valid: (p,l,a) => integer(p,2,1e9) && array(l,1,p-1) && array(a,1,1e9),
    error: 'Nhập [period, lights, arrivalTime]. / Use 0 < green < period and positive arrival times ≤ 10⁹.',
    statement: bi('Các đèn cùng lúc chuyển xanh. Chọn đèn cho mỗi xe để thời gian chờ lâu nhất là nhỏ nhất.',
      'Lights turn green together. Assign each car to minimize the longest wait.'),
    approach: bi('Chọn đèn xanh lâu nhất cho mọi xe. Khi gặp đỏ, chờ tới đầu chu kỳ sau.',
      'Use the longest green phase for every car. On red, wait until the next cycle.'),
    lines: [
      ['green = max(lights)','Chọn đèn xanh lâu nhất','Pick the longest green'],
      ['worst = 0','Chưa có xe chờ','No waiting yet'],
      ['for i, time in enumerate(arrivalTime):','Xe tiếp theo','Next car'],
      ['    r = time % period','Đặt xe vào chu kỳ','Locate the car in the cycle'],
      ['    if r < green:', 'Còn xanh?', 'Still green?'],
      ['        wait = 0','Đi ngay','Go now'],
      ['    else:', 'Gặp đèn đỏ','Red light'],
      ['        wait = period - r','Chờ đến lần xanh sau','Wait for green'],
      ['    worst = max(worst, wait)','Cập nhật thời gian chờ lâu nhất','Update longest wait'],
      ['return worst','Thời gian chờ tối ưu','Optimal wait'],
    ],
  });
  attach(lessons[4026], {
    signature: 'maximumGap(self, skill, station)', time: 'O(n + m)',
    valid: (s,t) => {
      if (![s,t].every(x => typeof x === 'string' && /^[a-z]{1,80}$/.test(x))) return false;
      let i = 0;
      for (const c of t) if (s[i] === c) i++;
      return i === s.length;
    },
    error: 'skill phải là dãy con của station. / Use lowercase letters, 1–80 characters, skill a subsequence of station.',
    statement: bi('Ghép từng kỹ năng với một trạm cùng chữ theo thứ tự. Tối đa hóa khoảng cách giữa hai người liên tiếp.',
      'Match skills to stations in order. Maximize the distance between consecutive workers.'),
    approach: bi('Ghép từ phải để tìm trạm muộn nhất, từ trái để tìm trạm sớm nhất. Thử từng vị trí tách.',
      'Match from the right for latest positions and from the left for earliest ones. Try every split.'),
    lines: [
      ['n = len(skill)','Đếm người','Count workers'],
      ['late = [None] * n','Tạo hàng trạm muộn','Start latest positions'],
      ['j = len(station) - 1','Bắt đầu từ phải','Start at the right'],
      ['for i in range(n-1, 0, -1):','← Ghép từ cuối','← Match from the end'],
      ['    while station[j] != skill[i]:','Trạm khớp kỹ năng?', 'Matching station?'],
      ['        j -= 1','Lùi một trạm','Move left'],
      ['    late[i] = j','Lưu trạm muộn nhất','Save latest match'],
      ['    j -= 1','Lùi sang trạm trước','Move left'],
      ['best = 0','Khoảng cách ban đầu','Initial gap'],
      ['j = 0','Bắt đầu từ trái','Start at the left'],
      ['for i in range(n-1):','Ghép từ đầu →','Match from the start →'],
      ['    while station[j] != skill[i]:','Trạm khớp kỹ năng?', 'Matching station?'],
      ['        j += 1','Tiến một trạm','Move right'],
      ['    gap = late[i+1] - j','Đo khoảng cách','Measure the gap'],
      ['    best = max(best, gap)','Giữ khoảng lớn nhất','Keep the widest gap'],
      ['    j += 1','Tiến sang trạm tiếp','Move right'],
      ['return best','Khoảng cách lớn nhất','Maximum gap'],
    ],
  });
}

function attachInterview(lessons) {
  attach(lessons[9003], {
    imports: 'import heapq', signature: 'totalRevenue(self, vmStock, m)', time: 'O(n + m log n)',
    sample: [[2,2],3], parse: (input,params) => [input, Number(params?.customers ?? 3)],
    valid: (a,m) => array(a,0,Number.MAX_SAFE_INTEGER) && integer(m,0,30) && Math.max(...a)*m <= Number.MAX_SAFE_INTEGER,
    error: 'Kho không âm, 0–30 khách. / Use nonnegative stock and 0–30 customers within safe integer limits.',
    statement: bi('Mỗi khách thuê loại máy còn nhiều nhất. Giá bằng số máy trước khi cho thuê.',
      'Rent from the largest stock. The price is the quantity before the rental.'),
    approach: bi('Dùng heap với số âm. Lấy loại nhiều nhất, thu tiền, giảm kho rồi đưa lại nếu còn máy.',
      'Use negative stock in a heap. Pop the largest, collect payment, decrement and reinsert if available.'),
    lines: [
      ['heap = [(-q,i) for i,q in enumerate(vmStock) if q]', 'Bỏ kho rỗng','Skip empty stocks'],
      ['heapq.heapify(heap)','Đưa kho lớn nhất lên đỉnh','Put the largest stock on top'],
      ['revenue = 0','Khởi tạo doanh thu','Start at zero'],
      ['for customer in range(m):','Khách tiếp theo','Next customer'],
      ['    if not heap:', 'Hết máy?', 'Sold out?'],
      ['        break','Hết máy, dừng thuê','Stop when empty'],
      ['    neg, i = heapq.heappop(heap)','Chọn kho lớn nhất','Pop the largest stock'],
      ['    price = -neg','Chốt giá trước khi giảm','Set the rental price'],
      ['    revenue += price','Thu tiền','Collect payment'],
      ['    if price > 1:', 'Kho còn máy?', 'Any machines left?'],
      ['        heapq.heappush(heap, (1-price, i))','Trả kho đã giảm về heap','Reinsert updated stock'],
      ['return revenue','Tổng doanh thu','Total revenue'],
    ],
  });
  attach(lessons[9004], {
    signature: 'second_largest(self, digits)', time: 'O(n log n)',
    sample: [[7,9,6,3]], parse: input => [input],
    valid: a => array(a,0,9) && a.length >= 2, error: 'Nhập ít nhất hai chữ số. / Enter at least two digits.',
    statement: bi('Dùng mỗi chữ số đúng một lần. Tìm số lớn nhì phân biệt, hoặc None nếu không có.',
      'Use each digit once. Find the second-largest distinct arrangement, or None.'),
    approach: bi('Xếp giảm dần, giảm chữ số ngoài cùng bên phải có thể giảm rồi tối đa hóa phần đuôi.',
      'Sort descending, lower the rightmost possible digit, then maximize the suffix.'),
    lines: [
      ['a = sorted(digits, reverse=True)','Xếp thành số lớn nhất','Build the largest number'],
      ['i = len(a) - 2','Bắt đầu từ phải','Start on the right'],
      ['while i >= 0 and a[i] <= a[i+1]:','Có thể giảm chữ số này?', 'Can this digit decrease?'],
      ['    i -= 1','Dịch trái','Move left'],
      ['if i < 0:', 'Không còn cách xếp khác?', 'No other permutation?'],
      ['    return None','Các chữ số giống nhau','All digits are equal'],
      ['j = len(a) - 1','Tìm chữ số nhỏ hơn','Find a smaller digit'],
      ['while a[j] >= a[i]:','So hai chữ số','Compare digits'],
      ['    j -= 1','Dịch sang trái','Move left'],
      ['a[i], a[j] = a[j], a[i]','Đổi hai chữ số','Swap the two digits'],
      ['a[i+1:] = reversed(a[i+1:])','Đảo đuôi để được lớn nhất','Reverse to maximize the suffix'],
      ["return ''.join(map(str, a))",'Số lớn nhì','Second-largest number'],
    ],
  });
}

function attachClassic(lessons) {
  const list = a => typeof a === 'string' ? a.split(',').map(x => x.trim() ? Number(x) : NaN) : a;
  attach(lessons[55], {
    signature: 'canJump(self, nums)', space: 'O(1)',
    sample: [[2,3,1,1,4]], parse: input => [list(input)],
    valid: a => array(a,0,1e5),
    error: 'Mỗi bước nhảy từ 0 đến 10⁵. / Use jump lengths from 0 to 100000.',
    statement: bi('Bắt đầu ở ô 0. Mỗi ô cho biết độ dài nhảy tối đa. Có tới ô cuối được không?',
      'Start at index 0. Each cell gives the maximum jump length. Can you reach the end?'),
    approach: bi('Giữ chỉ số xa nhất có thể tới. Nếu i vượt mốc này, không thể đi tiếp.',
      'Track the farthest reachable index. Stop if i goes beyond it.'),
    lines: [
      ['farthest = 0','Bắt đầu ở ô 0','Start at index 0'],
      ['for i, jump in enumerate(nums):','Xét ô tiếp theo','Visit the next cell'],
      ['    if i > farthest:', 'Ô này ngoài tầm?', 'Out of reach?'],
      ['        return False', 'Kẹt trước ô này', 'Blocked before this cell'],
      ['    reach = i + jump', 'Thử nhảy xa nhất', 'Try the longest jump'],
      ['    farthest = max(farthest, reach)', 'Cập nhật tầm nhảy', 'Update the reachable range'],
      ['    if farthest >= len(nums) - 1:', 'Đã tới đích?', 'Can we reach the goal?'],
      ['        return True', 'Tới được đích', 'Goal reachable'],
    ],
  });
  attach(lessons[134], {
    signature: 'canCompleteCircuit(self, gas, cost)', space: 'O(1)',
    sample: [[1,2,3,4,5],[3,4,5,1,2]], parse: (input,params) => [list(input),list(params?.cost ?? lessons[134].extraParams[0].default)],
    valid: (gas,cost) => array(gas,0,1e4) && array(cost,0,1e4) && gas.length === cost.length,
    error: 'gas và cost phải dài bằng nhau, giá trị 0…10000. / Use equal-length arrays with values 0…10000.',
    statement: bi('Đổ gas[i] rồi tốn cost[i] để tới trạm kế. Xuất phát ở đâu để đi hết một vòng?',
      'Fill up with gas[i] and spend cost[i] to reach the next stop. Where can you start a full circuit?'),
    approach: bi('Nếu bình âm, bỏ cả đoạn vừa thử và bắt đầu ở trạm kế.',
      'If the tank goes negative, skip the failed stretch and restart at the next station.'),
    lines: [
      ['if sum(gas) < sum(cost):','Có đủ xăng cho cả vòng?', 'Enough fuel for a full lap?'],
      ['    return -1','Thiếu xăng','Insufficient fuel'],
      ['start = 0','Thử từ trạm 0','Try station zero'],
      ['tank = 0','Bình rỗng','Start with an empty tank'],
      ['for i in range(len(gas)):', 'Dừng tại trạm i','Visit station i'],
      ['    tank += gas[i]','Đổ xăng','Fill the tank'],
      ['    tank -= cost[i]','Trừ xăng đi trạm kế','Pay for the next leg'],
      ['    if tank < 0:', 'Thiếu xăng?', 'Tank below zero?'],
      ['        start = i + 1','Bỏ đoạn vừa thử','Skip the failed stretch'],
      ['        tank = 0','Thử lại với bình rỗng','Restart empty'],
      ['return start','Trạm xuất phát','Starting station'],
    ],
  });
  attach(lessons[179], {
    imports: 'from functools import cmp_to_key',
    signature: 'largestNumber(self, nums)', time: 'O(n log n)',
    sample: [[3,30,34,5,9]], parse: input => [list(input)],
    valid: nums => array(nums,0,1e9),
    error: 'Mỗi số từ 0 đến 10⁹. / Use integers from 0 to 10⁹.',
    statement: bi('Dùng tất cả các số, ghép thành chuỗi có giá trị lớn nhất.',
      'Use every number to build the largest possible concatenation.'),
    approach: bi('So hai cách ghép a+b và b+a. Cách lớn hơn quyết định số đứng trước.',
      'Compare a+b and b+a. The larger concatenation determines which number goes first.'),
    lines: [
      ['def compare(a, b):','So hai cách ghép','Compare two orders'],
      ['    ab = a + b','Ghép a trước','Put a first'],
      ['    ba = b + a','Ghép b trước','Put b first'],
      ['    return (ab < ba) - (ab > ba)','Chọn chuỗi lớn hơn','Prefer the larger concatenation'],
      ['parts = list(map(str, nums))','Đổi số thành chuỗi','Convert to strings'],
      ['order = sorted(parts, key=cmp_to_key(compare))','Xếp xong các số','Finish sorting'],
      ["if order[0] == '0':",'Toàn số 0?', 'All zeros?'],
      ["    return '0'",'Chỉ giữ một số 0','Keep one zero'],
      ["return ''.join(order)",'Ghép thành số lớn nhất','Join the largest number'],
    ],
  });
}

function attachShift(lesson) {
  attach(lesson, {
    signature: 'replaceDigits(self, s)',
    valid: s => typeof s === 'string' && s.length > 0 && s.length <= 100 &&
      [...s].every((c,i) => i%2 ? /[0-9]/.test(c) && s.charCodeAt(i-1)+Number(c) <= 122 : /[a-z]/.test(c)),
    error: 'Nhập ["a1c1e1"]. / Alternate lowercase letters and digits. Shifts must not exceed z.',
    statement: bi('Thay mỗi chữ số bằng chữ đứng trước nó dịch sang phải bấy nhiêu bước.',
      'Replace each digit by the preceding letter shifted forward by that many positions.'),
    approach: bi('Đọc từng cặp chữ và số. Cộng bước dịch vào mã chữ rồi đổi lại thành ký tự.',
      'Read each letter and digit pair. Add the shift to its character code, then convert back.'),
    lines: [
      ['chars = list(s)','Tách thành các ô','Split the string'],
      ['for i in range(1, len(chars), 2):','Chọn ô chữ số','Pick the next digit'],
      ['    letter = chars[i-1]','Đọc chữ bên trái','Read the previous letter'],
      ['    shift = int(chars[i])','Đọc số bước','Read the shift'],
      ['    code = ord(letter) + shift','Dịch mã chữ','Shift the character code'],
      ['    chars[i] = chr(code)','Thay chữ số','Replace the digit'],
      ["return ''.join(chars)",'Ghép các ô','Join the characters'],
    ],
  });
}

function attachShiftingLetters(lesson) {
  attach(lesson, {
    signature: 'shiftingLetters(self, s, shifts)',
    valid: (s, shifts) => typeof s === 'string' && /^[a-z]+$/.test(s) &&
      array(shifts,0,1e9) && shifts.length === s.length,
    error: 'Nhập ["abc",[3,5,9]]. / Use lowercase letters and one shift in [0, 10⁹] per letter.',
    statement: bi('Mỗi shifts[i] dịch các chữ từ đầu đến i. Sau z là a.',
      'Each shifts[i] moves letters 0 through i forward. After z comes a.'),
    approach: bi('Quét từ phải qua trái để cộng các lượt dịch tác động lên từng chữ. Cứ 26 bước lại về chữ cũ.',
      'Scan right to left to accumulate each letter’s shifts. Every 26 steps returns to the same letter.'),
    lines: [
      ['answer = list(s)','Tách các chữ','Split the letters'],
      ['total = 0','Bắt đầu với 0 bước','Start with zero shifts'],
      ['for i in range(len(s)-1, -1, -1):','← Chọn chữ bên trái','← Scan right to left'],
      ['    total = (total + shifts[i]) % 26','Cộng bước dịch, bỏ vòng đủ 26','Add the shift, discard full turns'],
      ["    pos = ord(s[i]) - ord('a')",'Tìm vị trí chữ gốc','Locate the original letter'],
      ['    dest = (pos + total) % 26','Đi tới chữ mới','Move around the alphabet'],
      ["    answer[i] = chr(ord('a') + dest)",'Ghi chữ mới','Write the shifted letter'],
      ["return ''.join(answer)",'Ghép chuỗi kết quả','Join the shifted letters'],
    ],
  });
}

module.exports = { attachSegments, attachRoutes, attachInterview, attachClassic, attachShift, attachShiftingLetters };
