'use strict';

const {
  runTrace
} = require('./wasm-picture-trace');
const bi = (vi, en) => ({
    vi,
    en
  }),
  copy = x => JSON.parse(JSON.stringify(x));
const sources = {
  4129: `class Solution:
    def countKProducts(self, k, l, r):
        minimum = 1
        for factor in range(1, k + 1):
            minimum *= factor
            if minimum > r:
                return 0

        found = set()
        path = [1]

        def search(start, count, product):
            if count == 1:
                low = max(start, (l + product - 1) // product)
                high = r // product
                for factor in range(low, high + 1):
                    value = product * factor
                    found.add(value)
                return

            factor = start
            while True:
                minimum = product
                for offset in range(count):
                    minimum *= factor + offset
                if minimum > r:
                    break
                path.append(factor)
                search(factor + 1, count - 1, product * factor)
                path.pop()
                factor += 1

        search(2, k - 1, 1)
        return len(found)`,
  4125: `class Solution:
    def findMirrorException(self, nums):
        seen = set(nums)
        for value in nums:
            reverse = int(str(value)[::-1])
            if reverse not in seen:
                return value
        return -1`,
  4126: `class Solution:
    def countValidStrings(self, n, k):
        mod = 10**9 + 7

        def power(base, exponent):
            result = 1
            while exponent > 0:
                if exponent & 1:
                    result = result * base % mod
                base = base * base % mod
                exponent //= 2
            return result

        roots = power(26, k)
        rest = power(25, n - k)
        return roots * rest % mod`,
  4127: `from bisect import bisect_left, bisect_right

class Solution:
    def maxRevenue(self, positions, revenue, gap, boost):
        n = len(positions)
        left = [0] * (n + 1)
        for i in range(n):
            j = bisect_right(positions, positions[i] - gap, 0, i)
            left[i + 1] = max(left[i], left[j] + revenue[i])

        right = [0] * (n + 1)
        for i in range(n - 1, -1, -1):
            j = bisect_left(positions, positions[i] + gap, i + 1)
            right[i] = max(right[i + 1], revenue[i] + right[j])

        best = left[n]
        for i in range(n):
            l = bisect_right(positions, positions[i] - 2 * gap, 0, i)
            r = bisect_left(positions, positions[i] + 2 * gap, i + 1)
            candidate = left[l] + boost * revenue[i] + right[r]
            best = max(best, candidate)
        return best`,
  4128: `class Solution:
    def rangeWeightedSum(self, nums, queries):
        n = len(nums)
        a = [0] + nums[:]
        b = [0] + [(i + 1) * v for i, v in enumerate(nums)]
        for i in range(1, n + 1):
            parent = i + (i & -i)
            if parent <= n:
                a[parent] += a[i]
                b[parent] += b[i]

        def add(bit, index, delta):
            while index <= n:
                bit[index] += delta
                index += index & -index

        def prefix(bit, index):
            total = 0
            while index > 0:
                total += bit[index]
                index -= index & -index
            return total

        answer = []
        for query in queries:
            kind, l, r = query
            if kind == 1:
                delta = r - nums[l]
                add(a, l + 1, delta)
                add(b, l + 1, (l + 1) * delta)
                nums[l] = r
            else:
                plain = prefix(a, r + 1) - prefix(a, l)
                weighted = prefix(b, r + 1) - prefix(b, l)
                result = weighted - l * plain
                answer.append(result)
        return answer`
};
function parse(id, input, live = false) {
  let a;
  try {
    a = typeof input === 'string' ? JSON.parse(input) : copy(input);
  } catch (_) {
    throw new RangeError('#' + id + ': JSON không hợp lệ / invalid JSON');
  }
  const fail = msg => {
      throw new RangeError('#' + id + ': ' + msg);
    },
    int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  if (id === 4129) {
    if (!Array.isArray(a) || a.length !== 3 || !int(a[0], 3, 100) || !int(a[1], 1, live ? 1000000 : 160) || !int(a[2], a[1], live ? 1000000 : 160)) fail('[k,l,r]: 3 ≤ k ≤ 100, 1 ≤ l ≤ r ≤ ' + (live ? 1000000 : 160));
    return a;
  }
  if (id === 4125) {
    if (Array.isArray(a) && a.length === 1 && Array.isArray(a[0])) a = a[0];
    if (!Array.isArray(a) || !a.length || a.length > (live ? 100 : 20) || !a.every(v => int(v, 1, 100))) fail('nums: 1–' + (live ? 100 : 20) + ' số, mỗi số 1–100 / numbers, each 1–100');
    const set = new Set(a),
      bad = [...set].filter(v => !set.has(Number(String(v).split('').reverse().join(''))));
    if (bad.length > 1) fail('Tối đa một giá trị ngoại lệ / at most one distinct exception');
    return [a];
  }
  if (id === 4126) {
    if (!Array.isArray(a) || a.length !== 2 || !int(a[0], 2, live ? 100000 : 24) || !int(a[1], 1, a[0] - 1)) fail('[n,k]: 2 ≤ n ≤ ' + (live ? 100000 : 24) + ', 1 ≤ k < n');
    return a;
  }
  if (id === 4127) {
    if (!Array.isArray(a) || a.length !== 4) fail('[positions,revenue,gap,boost]');
    const [p, v, g, b] = a;
    if (!Array.isArray(p) || !p.length || p.length > (live ? 100000 : 12) || !Array.isArray(v) || p.length !== v.length || !p.every((x, i) => int(x, 1, 100000) && (!i || x > p[i - 1])) || !v.every(x => int(x, 1, 100000)) || !int(g, 1, 100000) || !int(b, 1, 100000)) fail('positions tăng nghiêm ngặt; n ≤ ' + (live ? 100000 : 12) + '; revenue, gap, boost: 1–100000 / strictly increasing positions');
    return a;
  }
  if (id === 4128) {
    if (!Array.isArray(a) || a.length !== 2) fail('[nums,queries]');
    const [nums, queries] = a;
    if (!Array.isArray(nums) || !nums.length || nums.length > (live ? 100000 : 12) || !nums.every(v => int(v, 1, 100000)) || !Array.isArray(queries) || !queries.length || queries.length > (live ? 100000 : 8) || !queries.every(q => Array.isArray(q) && q.length === 3 && [1, 2].includes(q[0]) && int(q[1], 0, nums.length - 1) && (q[0] === 1 ? int(q[2], 1, 100000) : int(q[2], q[1], nums.length - 1)))) fail('nums ≤ ' + (live ? 100000 : 12) + ', queries ≤ ' + (live ? 100000 : 8) + '; [1,index,value] hoặc/or [2,l,r]');
    return a;
  }
}
function build(id, input) {
  const args = parse(id, input),
    code = sources[id].split('\n'),
    method = {
      4125: 'findMirrorException',
      4126: 'countValidStrings',
      4127: 'maxRevenue',
      4128: 'rangeWeightedSum',
      4129: 'countKProducts'
    }[id],
    trace = runTrace({
      code: sources[id],
      method,
      args: copy(args),
      maxEvents: 12000,
      failOnTruncate: true
    });
  const state = {
    history: [],
    current: null,
    phase: '',
    leftPlans: [[]],
    rightPlans: [],
    bestPlan: null,
    queryIndex: -1,
    path: []
  };
  if (id === 4127) state.rightPlans[args[0].length] = [];
  const steps = trace.events.map((e, index) => {
    const x = {
        ...e.outer,
        ...e.locals
      },
      source = code[e.line - 1].trim(),
      final = e.returning && e.scope === method;
    let update = false;
    if (id === 4129) {
      if (source === 'path.append(factor)' || source === 'path.pop()') update = true;
      if (source === 'found.add(value)') {
        const factors = [...x.path, x.factor];
        state.current = {
          value: x.value,
          factors,
          first: !state.history.some(h => h.value === x.value),
          step: index
        };
        state.history.push({
          ...state.current
        });
        update = true;
      }
    }
    if (id === 4125) {
      if (source === 'reverse = int(str(value)[::-1])') state.current = {
        value: x.value,
        reverse: x.reverse,
        found: null
      };
      if (source === 'if reverse not in seen:') {
        state.current = {
          value: x.value,
          reverse: x.reverse,
          found: !e.branch,
          step: index
        };
        state.history.push({
          ...state.current
        });
        update = true;
      }
    }
    if (id === 4126) {
      if (e.scope === 'power' && source === 'result = 1') {
        state.phase = x.base === 26 ? 'roots' : 'rest';
        state.path = [];
      }
      if (e.scope === 'power' && source === 'result = result * base % mod') {
        state.path.push({
          base: x.base,
          result: x.result,
          exponent: x.exponent,
          step: index
        });
        update = true;
      }
    }
    if (id === 4127) {
      if (source.startsWith('left[i + 1] =')) {
        state.phase = 'left';
        state.leftPlans[x.i + 1] = x.left[x.i + 1] === x.left[x.i] ? [...state.leftPlans[x.i]] : [...state.leftPlans[x.j], x.i];
        update = true;
      }
      if (source.startsWith('right[i] =')) {
        state.phase = 'right';
        state.rightPlans[x.i] = x.right[x.i] === x.right[x.i + 1] ? [...state.rightPlans[x.i + 1]] : [x.i, ...state.rightPlans[x.j]];
        update = true;
      }
      if (source === 'best = left[n]') {
        state.phase = 'digital';
        state.bestPlan = {
          cities: [...state.leftPlans[x.n]],
          digital: null,
          total: x.best
        };
      }
      if (source.startsWith('candidate =')) {
        state.current = {
          i: x.i,
          l: x.l,
          r: x.r,
          total: x.candidate,
          cities: [...state.leftPlans[x.l], x.i, ...state.rightPlans[x.r]],
          digital: x.i,
          step: index
        };
        state.history.push({
          ...state.current
        });
        update = true;
      }
      if (source === 'best = max(best, candidate)' && x.candidate > state.bestPlan.total) state.bestPlan = copy(state.current);
    }
    if (id === 4128) {
      if (source === 'for query in queries:' && e.branch) {
        state.queryIndex++;
        state.path = [];
        state.current = null;
      }
      if (source === 'kind, l, r = query') {
        state.prefixCalls = 0;
        state.bitName = 'a';
        state.path = [];
        state.phase = x.kind === 1 ? 'update' : 'query';
        state.current = {
          query: x.query,
          index: state.queryIndex
        };
        update = true;
      }
      if (source === 'total = 0') {
        state.path = [];
        state.bitName = state.prefixCalls++ < 2 ? 'a' : 'b';
      }
      if (source === 'delta = r - nums[l]') {
        state.path = [];
        state.bitName = 'a';
      }
      if (source === 'add(a, l + 1, delta)') {
        state.path = [];
        state.bitName = 'b';
      }
      if (source === 'total += bit[index]' || source === 'bit[index] += delta') {
        if (source.startsWith('bit') && state.path.length && x.index <= state.path.at(-1).index) state.path = [];
        state.path.push({
          index: x.index,
          value: x.bit[x.index],
          from: x.index - (x.index & -x.index),
          to: x.index - 1,
          step: index
        });
        update = true;
      }
      if (source === 'answer.append(result)') {
        state.history.push({
          query: copy(x.query),
          nums: copy(x.nums),
          result: x.result,
          plain: x.plain,
          weighted: x.weighted,
          step: index
        });
        update = true;
      }
    }
    const view = {
      id,
      args: copy(args),
      line: e.line,
      scope: e.scope,
      source,
      condition: e.branch,
      x: copy(x),
      state: copy(state),
      final,
      answer: final ? trace.answer : null,
      update
    };
    return {
      arr: [],
      highlight: [],
      mark: [],
      title: bi('Dòng ' + e.line + ' · ' + source, 'Line ' + e.line + ' · ' + source),
      note: bi('', ''),
      codeLines: [e.line],
      vars: Object.entries(e.locals).map(([name, value]) => ({
        name,
        value
      })),
      final,
      recent412xView: view
    };
  });
  return {
    original: copy(args[0]),
    answer: trace.answer,
    steps
  };
}
const config = {
  4129: {
    title: 'Count K-Products in Range',
    slug: 'count-k-products-in-range',
    category: 'backtracking',
    difficulty: 'hard',
    label: bi('[k,l,r] · r ≤ 160; chạy code: r ≤ 10⁶', '[k,l,r] · r ≤ 160; live code: r ≤ 10⁶'),
    input: [3, 1, 12],
    statement: bi('Đếm các số trong [l,r] viết được thành tích k số nguyên dương khác nhau. Mỗi giá trị chỉ đếm một lần.', 'Count numbers in [l,r] that are products of k distinct positive integers. Count each value once.'),
    approach: bi('Luôn có thể dùng thừa số 1: gộp thừa số nhỏ nhất với lớn nhất nếu cần. Duyệt tăng dần k−1 thừa số còn lại; cắt nhánh bằng tích nhỏ nhất và dùng tập hợp khử trùng.', 'A factor 1 is always possible: merge the smallest and largest factors if needed. Enumerate the other k−1 factors in increasing order; prune by the minimum product and deduplicate products with a set.'),
    time: 'O(k · T + M)',
    space: 'O(r−l+1 + k)'
  },
  4125: {
    title: 'Find the Mirror Exception',
    slug: 'find-the-mirror-exception',
    category: 'hashmap',
    difficulty: 'easy',
    label: bi('nums · tối đa 20 số', 'nums · up to 20 numbers'),
    input: [19, 18, 18, 18, 91],
    statement: bi('Tìm giá trị có số đảo ngược không xuất hiện trong nums. Không có → −1.', 'Find the value whose digit reversal is absent from nums. None → −1.'),
    approach: bi('Tạo tập hợp rồi kiểm tra số đảo của từng phần tử.', 'Build a set, then check the digit reversal of each element.'),
    time: 'O(n · d)',
    space: 'O(n)'
  },
  4126: {
    title: 'Count Valid K-Distance Strings',
    slug: 'count-valid-k-distance-strings',
    category: 'math',
    difficulty: 'medium',
    label: bi('[n,k] · n ≤ 24', '[n,k] · n ≤ 24'),
    input: [7, 3],
    statement: bi('Đếm chuỗi chữ thường: hai vị trí cách nhau k phải khác nhau. Modulo 10⁹+7.', 'Count lowercase strings: positions k apart must differ. Modulo 10⁹+7.'),
    approach: bi('k đầu chuỗi có 26 lựa chọn; n−k vị trí còn lại có 25. Dùng luỹ thừa nhị phân.', 'Each of k chain roots has 26 choices; the other n−k positions have 25. Use binary exponentiation.'),
    time: 'O(log n)',
    space: 'O(1)'
  },
  4127: {
    title: 'Maximum Billboard Revenue',
    slug: 'maximum-billboard-revenue',
    category: 'dp',
    difficulty: 'medium',
    label: bi('[positions,revenue,gap,boost] · n ≤ 12', '[positions,revenue,gap,boost] · n ≤ 12'),
    input: [[1, 5, 9], [2, 3, 4], 4, 2],
    statement: bi('Biển thường cách nhau ≥ gap. Tối đa một biển digital: thu boost lần, cách mọi biển khác ≥ 2·gap.', 'Normal billboards need gap separation. At most one digital billboard earns boost times revenue and needs 2·gap separation from every other billboard.'),
    approach: bi('DP trái/phải cho biển thường; thử mỗi thành phố làm digital và nối hai phía an toàn.', 'Prefix/suffix DP for normal billboards; try each city as digital and join its safe sides.'),
    time: 'O(n log n)',
    space: 'O(n)'
  },
  4128: {
    title: 'Weighted Range Sum Queries',
    slug: 'weighted-range-sum-queries',
    category: 'array',
    difficulty: 'hard',
    label: bi('[nums,queries] · n ≤ 12, queries ≤ 8', '[nums,queries] · n ≤ 12, queries ≤ 8'),
    input: [[1, 2, 3, 4, 5], [[2, 0, 2], [1, 2, 6], [2, 1, 3], [2, 3, 4]]],
    statement: bi('[1,i,v]: gán nums[i]=v. [2,l,r]: tính tổng nums[l]+2·nums[l+1]+…', '[1,i,v]: set nums[i]=v. [2,l,r]: sum nums[l]+2·nums[l+1]+…'),
    approach: bi('Hai cây Fenwick lưu nums[i] và (i+1)·nums[i]. Kết quả = tổng trọng số toàn cục − l·tổng thường.', 'Two Fenwick trees store nums[i] and (i+1)·nums[i]. Result = global weighted sum − l·plain sum.'),
    time: 'O(n + q log n)',
    space: 'O(n)'
  }
};
const entries = {};
for (const [id, c] of Object.entries(config)) {
  const number = Number(id);
  entries[id] = {
    id: number,
    slug: c.slug,
    difficulty: c.difficulty,
    category: {
      key: c.category,
      vi: c.category === 'dp' ? 'Quy hoạch động' : c.category === 'math' ? 'Toán học' : c.category === 'hashmap' ? 'Bảng băm' : c.category === 'backtracking' ? 'Quay lui' : 'Mảng',
      en: c.category
    },
    title: bi(c.title, c.title),
    titleVi: bi(c.title, c.title),
    statement: c.statement,
    inputKind: 'string',
    defaultInput: JSON.stringify(c.input),
    inputLabel: c.label,
    extraParams: [],
    debugMode: 'line-by-line',
    sourceLanguage: 'python',
    liveEditorDisabled: false,
    code: sources[id].split('\n'),
    builder: input => build(number, input),
    liveArgs: input => parse(number, input, true),
    approach: [c.approach],
    complexity: {
      time: c.time,
      space: c.space,
      ...(number === 4129 ? {
        note: bi('T: số tiền tố được duyệt; M: số tích được sinh (kể cả trùng).', 'T: visited factor prefixes; M: generated products, including duplicates.')
      } : {})
    }
  };
}
module.exports = entries;
