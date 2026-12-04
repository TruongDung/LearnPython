'use strict';

const {
  runTrace
} = require('./wasm-picture-trace');
const bi = (vi, en) => ({
    vi,
    en
  }),
  copy = x => JSON.parse(JSON.stringify(x));
const SOURCES = {
  2646: `class Solution:
    def minimumTotalPrice(self, n, edges, price, trips):
        graph = [[] for _ in range(n)]
        for u, v in edges:
            graph[u].append(v)
            graph[v].append(u)
        usage = [0] * n
        path = []

        def visit(node, parent, target):
            path.append(node)
            if node == target:
                for vertex in path:
                    usage[vertex] += 1
                return True
            for child in graph[node]:
                if child != parent and visit(child, node, target):
                    return True
            path.pop()
            return False

        for trip_index, (start, end) in enumerate(trips):
            path = []
            visit(start, -1, end)

        cost = [[0, 0] for _ in range(n)]

        def solve(node, parent):
            full = usage[node] * price[node]
            half = usage[node] * (price[node] // 2)
            for child in graph[node]:
                if child == parent:
                    continue
                child_full, child_half = solve(child, node)
                full += min(child_full, child_half)
                half += child_full
            cost[node] = [full, half]
            return full, half

        full, half = solve(0, -1)
        answer = min(full, half)
        discount = []

        def choose(node, parent, parent_half):
            take = not parent_half and cost[node][1] < cost[node][0]
            if take:
                discount.append(node)
            for child in graph[node]:
                if child != parent:
                    choose(child, node, take)

        choose(0, -1, False)
        return answer`,
  2681: `class Solution:
    def sumOfPower(self, nums):
        nums = sorted(nums)
        mod = 10**9 + 7
        prefix = 0
        answer = 0
        for i, value in enumerate(nums):
            contribution = value * value * (value + prefix) % mod
            answer = (answer + contribution) % mod
            prefix = (2 * prefix + value) % mod
        return answer`,
  2684: `class Solution:
    def maxMoves(self, grid):
        rows, cols = len(grid), len(grid[0])
        dp = [[0] * cols for _ in range(rows)]
        for col in range(cols - 2, -1, -1):
            for row in range(rows):
                for neighbor in (row - 1, row, row + 1):
                    if 0 <= neighbor < rows:
                        if grid[neighbor][col + 1] > grid[row][col]:
                            candidate = 1 + dp[neighbor][col + 1]
                            dp[row][col] = max(dp[row][col], candidate)
        return max(dp[row][0] for row in range(rows))`,
  2707: `class Solution:
    def minExtraChar(self, s, dictionary):
        words = set(dictionary)
        n = len(s)
        dp = [0] + [n] * n
        previous = [-1] * (n + 1)
        picked = [False] * (n + 1)
        for end in range(1, n + 1):
            dp[end] = dp[end - 1] + 1
            previous[end] = end - 1
            for start in range(end):
                word = s[start:end]
                if word in words and dp[start] < dp[end]:
                    dp[end] = dp[start]
                    previous[end] = start
                    picked[end] = True
        return dp[n]`,
  2712: `class Solution:
    def minimumCost(self, s):
        n = len(s)
        cost = 0
        for i in range(1, n):
            if s[i] != s[i - 1]:
                flip = min(i, n - i)
                cost += flip
        return cost`,
  2713: `class Solution:
    def maxIncreasingCells(self, mat):
        rows, cols = len(mat), len(mat[0])
        row_best = [0] * rows
        col_best = [0] * cols
        groups = {}
        for row in range(rows):
            for col in range(cols):
                groups.setdefault(mat[row][col], []).append((row, col))
        answer = 0
        for value in sorted(groups):
            pending = []
            for row, col in groups[value]:
                length = 1 + max(row_best[row], col_best[col])
                pending.append((row, col, length))
            for row, col, length in pending:
                row_best[row] = max(row_best[row], length)
                col_best[col] = max(col_best[col], length)
                answer = max(answer, length)
        return answer`,
  2719: `from functools import cache

class Solution:
    def count(self, num1, num2, min_sum, max_sum):
        mod = 10**9 + 7

        def count_up_to(bound):
            @cache
            def dfs(position, total, tight):
                if total > max_sum:
                    return 0
                if position == len(bound):
                    return int(min_sum <= total <= max_sum)
                limit = int(bound[position]) if tight else 9
                ways = 0
                for digit in range(limit + 1):
                    ways += dfs(position + 1, total + digit,
                                tight and digit == limit)
                return ways % mod
            return dfs(0, 0, True)

        upper = count_up_to(num2)
        lower = count_up_to(str(int(num1) - 1))
        return (upper - lower) % mod`,
  2741: `class Solution:
    def specialPerm(self, nums):
        mod = 10**9 + 7
        n = len(nums)
        dp = [[0] * n for _ in range(1 << n)]
        for i in range(n):
            dp[1 << i][i] = 1
        for mask in range(1, 1 << n):
            for last in range(n):
                if dp[mask][last] == 0:
                    continue
                for next_index in range(n):
                    if mask >> next_index & 1:
                        continue
                    if nums[last] % nums[next_index] != 0 and nums[next_index] % nums[last] != 0:
                        continue
                    next_mask = mask | (1 << next_index)
                    dp[next_mask][next_index] = (dp[next_mask][next_index] + dp[mask][last]) % mod
        return sum(dp[-1]) % mod`,
  2742: `class Solution:
    def paintWalls(self, cost, time):
        n = len(cost)
        dp = [float("inf")] * (n + 1)
        dp[0] = 0
        for i in range(n):
            cover = time[i] + 1
            for painted in range(n, -1, -1):
                if dp[painted] == float("inf"):
                    continue
                destination = min(n, painted + cover)
                candidate = dp[painted] + cost[i]
                if candidate < dp[destination]:
                    dp[destination] = candidate
        return dp[n]`,
  2745: `class Solution:
    def longestString(self, x, y, z):
        pairs = min(x, y)
        extra = int(x != y)
        blocks = 2 * pairs + extra + z
        return 2 * blocks`,
  2746: `class Solution:
    def minimizeConcatenatedLength(self, words):
        dp = {(words[0][0], words[0][-1]): len(words[0])}
        for i in range(1, len(words)):
            word = words[i]
            next_dp = {}
            for (first, last), length in dp.items():
                back = length + len(word) - int(last == word[0])
                key = (first, word[-1])
                next_dp[key] = min(next_dp.get(key, float("inf")), back)
                front = length + len(word) - int(word[-1] == first)
                key = (word[0], last)
                next_dp[key] = min(next_dp.get(key, float("inf")), front)
            dp = next_dp
        return min(dp.values())`,
  2750: `class Solution:
    def numberOfGoodSubarraySplits(self, nums):
        mod = 10**9 + 7
        answer = 1
        previous = -1
        for i, value in enumerate(nums):
            if value == 1:
                if previous != -1:
                    gap = i - previous
                    answer = answer * gap % mod
                previous = i
        return answer if previous != -1 else 0`,
  2770: `class Solution:
    def maximumJumps(self, nums, target):
        n = len(nums)
        dp = [-1] * n
        dp[0] = 0
        for end in range(1, n):
            for start in range(end):
                if dp[start] == -1:
                    continue
                difference = nums[end] - nums[start]
                if -target <= difference <= target:
                    dp[end] = max(dp[end], dp[start] + 1)
        return dp[-1]`,
  2771: `class Solution:
    def maxNonDecreasingLength(self, nums1, nums2):
        a = b = best = 1
        for i in range(1, len(nums1)):
            next_a = next_b = 1
            if nums1[i] >= nums1[i - 1]:
                next_a = max(next_a, a + 1)
            if nums1[i] >= nums2[i - 1]:
                next_a = max(next_a, b + 1)
            if nums2[i] >= nums1[i - 1]:
                next_b = max(next_b, a + 1)
            if nums2[i] >= nums2[i - 1]:
                next_b = max(next_b, b + 1)
            a, b = next_a, next_b
            best = max(best, a, b)
        return best`,
  2786: `class Solution:
    def maxScore(self, nums, x):
        best = [float("-inf")] * 2
        best[nums[0] % 2] = nums[0]
        for i in range(1, len(nums)):
            parity = nums[i] % 2
            same = best[parity]
            switch = best[1 - parity] - x
            previous = parity if same >= switch else 1 - parity
            best[parity] = nums[i] + max(same, switch)
        return max(best)`
};
function parse(id, input, params = {}, live = false) {
  const fail = message => {
    throw new RangeError('#' + id + ': ' + message);
  };
  const read = value => {
    if (value === undefined) return null;
    if (typeof value !== 'string') return copy(value);
    try {
      return JSON.parse(value);
    } catch (_) {
      return value;
    }
  };
  const list = value => {
    const a = read(value);
    if (Array.isArray(a)) return a;
    if (typeof a === 'string' && /^-?\d+(?:\s*,\s*-?\d+)*$/.test(a.trim())) return a.split(',').map(Number);
    return null;
  };
  const int = (v, l, h) => Number.isInteger(v) && v >= l && v <= h;
  const vector = (a, l, h, lo, hi) => Array.isArray(a) && a.length >= lo && a.length <= hi && a.every(v => int(v, l, h));
  let a = read(input);
  if (id === 2787) {
    const pair = Array.isArray(a) ? a : [a, Number(params.x ?? 2)];
    if (pair.length !== 2 || !int(pair[0], 1, live ? 300 : 40) || !int(pair[1], 1, 5)) fail('[n,x] hoặc n và x; n ≤ ' + (live ? 300 : 40));
    return pair;
  }
  if (id === 2801) {
    if (!Array.isArray(a) || a.length !== 2 || !a.every(v => typeof v === 'string' && /^[1-9]\d{0,99}$/.test(v)) || BigInt(a[0]) > BigInt(a[1]) || (live ? BigInt(a[1]) >= 10n ** 100n : BigInt(a[1]) > 999n)) fail('[low,high] dạng chuỗi; hình high ≤ 999 / string bounds');
    return a;
  }
  if (id === 2809) {
    if (!Array.isArray(a) || a.length !== 3 || !vector(a[0], 1, 1000, 1, live ? 1000 : 8) || !vector(a[1], 0, 1000, a[0].length, a[0].length) || !int(a[2], 0, 1000000)) fail('[nums1,nums2,x] · n ≤ ' + (live ? 1000 : 8));
    return a;
  }
  if (id === 2811) {
    if (!Array.isArray(a) || a.length !== 2 || !vector(a[0], 1, 100, 1, live ? 100 : 12) || !int(a[1], 1, 200)) fail('[nums,m] · n ≤ ' + (live ? 100 : 12));
    return a;
  }
  if (id === 2646) {
    let n, edges, price, trips;
    if (Array.isArray(a) && a.length === 4 && typeof a[0] === 'number') [n, edges, price, trips] = a;else {
      edges = a;
      price = list(params.price ?? '[2,2,10,6]');
      trips = read(params.trips ?? '[[0,3],[2,1],[2,3]]');
      n = price?.length;
    }
    if (typeof edges === 'string' && edges.trim() && !edges.trim().startsWith('[')) edges = edges.split(';').map(e => e.split(',').map(Number));
    if (!vector(price, 2, 1000, 1, live ? 50 : 12) || price.some(v => v % 2) || n !== price.length || !Array.isArray(edges) || edges.length !== n - 1 || !Array.isArray(trips) || !trips.length || trips.length > (live ? 100 : 8) || ![...edges, ...trips].every(p => Array.isArray(p) && p.length === 2 && p.every(v => int(v, 0, n - 1)))) fail('price chẵn 2–1000; n ≤ ' + (live ? 50 : 12) + ', trips ≤ ' + (live ? 100 : 8) + ' / even prices; valid edges/trips required');
    const parents = Array.from({
        length: n
      }, (_, i) => i),
      root = i => {
        while (i !== parents[i]) i = parents[i];
        return i;
      };
    for (const [u, v] of edges) {
      const x = root(u),
        y = root(v);
      if (x === y) fail('edges phải là cây / edges must form a tree');
      parents[x] = y;
    }
    return [n, edges, price, trips];
  }
  if (id === 2742) {
    let cost, time;
    if (Array.isArray(a) && a.length === 2 && Array.isArray(a[0]) && Array.isArray(a[1])) [cost, time] = a;else {
      cost = list(a);
      time = list(params.time ?? '1,2,3,2');
    }
    if (!vector(cost, 1, 1000000, 1, live ? 500 : 10) || !vector(time, 1, 500, cost?.length, cost?.length)) fail('cost/time cùng độ dài, n ≤ ' + (live ? 500 : 10) + ' / matching arrays');
    return [cost, time];
  }
  if ([2681, 2741, 2746, 2750].includes(id)) {
    if (Array.isArray(a) && a.length === 1 && Array.isArray(a[0])) a = a[0];
    if (id === 2746) {
      if (!Array.isArray(a) || !a.length || a.length > (live ? 1000 : 6) || !a.every(w => typeof w === 'string' && /^[a-z]+$/.test(w) && w.length <= (live ? 50 : 8))) fail('words: tối đa ' + (live ? 1000 : 6) + ' từ chữ thường / lowercase words');
    } else {
      const maxN = id === 2741 ? live ? 14 : 5 : id === 2681 ? live ? 100000 : 7 : live ? 100000 : 24;
      if (!vector(a, id === 2750 ? 0 : 1, id === 2750 ? 1 : 1000000000, id === 2741 ? 2 : 1, maxN) || id === 2741 && new Set(a).size !== a.length) fail('nums hợp lệ; n ≤ ' + maxN + ' / valid nums required');
    }
    return [a];
  }
  if (id === 2712) {
    if (Array.isArray(a) && a.length === 1) a = a[0];
    if (typeof a !== 'string' || !a.length || a.length > (live ? 100000 : 24) || !/^[01]+$/.test(a)) fail('s: 1–' + (live ? 100000 : 24) + ' bit');
    return [a];
  }
  if ([2684, 2713].includes(id)) {
    if (typeof a === 'string' && /^[\d\s,;|\-]+$/.test(a) && a.trim()) a = a.split(/[;|]/).map(row => row.split(',').map(v => v.trim() ? Number(v) : NaN));
    if (Array.isArray(a) && a.length === 1 && Array.isArray(a[0]?.[0])) a = a[0];
    const rows = a?.length,
      cols = a?.[0]?.length,
      min = id === 2684 ? 2 : 1;
    if (!Array.isArray(a) || !int(rows, min, live ? id === 2684 ? 1000 : 100000 : 5) || !int(cols, min, live ? id === 2684 ? 1000 : 100000 : 6) || rows * cols > (live ? 100000 : 24) || !a.every(row => vector(row, id === 2684 ? 1 : -100000, id === 2684 ? 1000000 : 100000, cols, cols))) fail('ma trận chữ nhật, hình ≤ 5×6 và 24 ô / rectangular matrix; visual limit 24 cells');
    return [a];
  }
  if (id === 2707) {
    if (!Array.isArray(a) || a.length !== 2 || typeof a[0] !== 'string' || !a[0].length || a[0].length > (live ? 50 : 16) || !/^[a-z]+$/.test(a[0]) || !Array.isArray(a[1]) || !a[1].length || a[1].length > (live ? 50 : 8) || new Set(a[1]).size !== a[1].length || !a[1].every(w => typeof w === 'string' && /^[a-z]+$/.test(w) && w.length <= 50)) fail('[s,dictionary] · s ≤ ' + (live ? 50 : 16) + ', dictionary ≤ ' + (live ? 50 : 8));
    return a;
  }
  if (id === 2719) {
    if (!Array.isArray(a) || a.length !== 4 || !a.slice(0, 2).every(v => typeof v === 'string' && /^[1-9]\d{0,22}$/.test(v)) || BigInt(a[0]) > BigInt(a[1]) || BigInt(a[1]) > (live ? 10000000000000000000000n : 999n) || !int(a[2], 1, 400) || !int(a[3], a[2], 400)) fail('[num1,num2,min_sum,max_sum]; num là chuỗi; hình ≤ 999 / bounds are strings, visual upper bound 999');
    return a;
  }
  if (id === 2745) {
    if (!Array.isArray(a) || a.length !== 3 || !a.every(v => int(v, 1, live ? 50 : 6))) fail('[x,y,z] · mỗi số 1–' + (live ? 50 : 6) + ' / each number');
    return a;
  }
  if (id === 2770) {
    if (!Array.isArray(a) || a.length !== 2 || !vector(a[0], -1000000000, 1000000000, 2, live ? 1000 : 12) || !int(a[1], 0, 2000000000)) fail('[nums,target] · n ≤ ' + (live ? 1000 : 12));
    return a;
  }
  if (id === 2771) {
    let first, second;
    if (Array.isArray(a) && a.length === 2 && Array.isArray(a[0])) [first, second] = a;else {
      first = list(a);
      second = list(params.nums2 ?? '1,2,1');
    }
    if (!vector(first, 1, 1000000000, 1, live ? 100000 : 12) || !vector(second, 1, 1000000000, first?.length, first?.length)) fail('nums1/nums2 cùng độ dài, n ≤ ' + (live ? 100000 : 12) + ' / matching arrays');
    return [first, second];
  }
  if (id === 2786) {
    if (!Array.isArray(a) || a.length !== 2 || !vector(a[0], 1, 1000000, 2, live ? 100000 : 12) || !int(a[1], 1, 1000000)) fail('[nums,x] · n ≤ ' + (live ? 100000 : 12));
    return a;
  }
  fail('Đầu vào không hợp lệ / invalid input');
}
const CONFIG = {
  2646: ['minimumTotalPrice', 'Minimize the Total Price of the Trips', 'minimize-the-total-price-of-the-trips', 'hard', 'binary-tree', '[[0,1],[1,2],[1,3]]', 'edges · n ≤ 12, trips ≤ 8', 'Mỗi chuyến đi theo đường duy nhất. Giảm nửa giá ở các nút không kề nhau để tổng chi phí nhỏ nhất.', 'Each trip follows its unique path. Halve prices at non-adjacent nodes to minimize the total.', 'O(n · trips + n)', 'O(n)'],
  2681: ['sumOfPower', 'Power of Heroes', 'power-of-heroes', 'hard', 'dp', '[2,1,4]', 'nums · n ≤ 7', 'Tổng min × max² của mọi nhóm không rỗng, modulo 10⁹+7.', 'Sum min × max² over all nonempty groups, modulo 10⁹+7.', 'O(n log n)', 'O(n)'],
  2684: ['maxMoves', 'Maximum Number of Moves in a Grid', 'maximum-number-of-moves-in-a-grid', 'medium', 'dp', '[[2,4,3,5],[5,4,9,3],[3,4,2,11],[10,9,13,15]]', 'grid · ≤ 5×6, ≤ 24 ô/cells', 'Bắt đầu ở cột 0; đi chéo lên, ngang hoặc chéo xuống sang phải, tới số lớn hơn. Tối đa bao nhiêu bước?', 'Start in column 0; move right-up, right or right-down to a larger number. Maximize moves.', 'O(rows · cols)', 'O(rows · cols)'],
  2707: ['minExtraChar', 'Extra Characters in a String', 'extra-characters-in-a-string', 'medium', 'dp', '["leetscode",["leet","code","leetcode"]]', '[s,dictionary] · |s| ≤ 16', 'Chọn các từ không chồng nhau trong s. Tối thiểu số ký tự còn thừa.', 'Choose non-overlapping dictionary words in s. Minimize leftover characters.', 'O(n³ + Σ|word|)', 'O(n + Σ|word|)'],
  2712: ['minimumCost', 'Minimum Cost to Make All Characters Equal', 'minimum-cost-to-make-all-characters-equal', 'medium', 'dp', '["0011"]', 's hoặc/or [s] · ≤ 24 bit', 'Lật prefix hoặc suffix, trả phí theo độ dài. Làm mọi bit giống nhau với chi phí nhỏ nhất.', 'Flip a prefix or suffix, paying its length. Make every bit equal at minimum cost.', 'O(n)', 'O(1)'],
  2713: ['maxIncreasingCells', 'Maximum Strictly Increasing Cells in a Matrix', 'maximum-strictly-increasing-cells-in-a-matrix', 'hard', 'dp', '3,1;3,4', 'mat · ≤ 5×6, ≤ 24 ô/cells', 'Nhảy tới số lớn hơn trong cùng hàng hoặc cột. Tìm số ô tối đa trên đường đi.', 'Jump to a larger value in the same row or column. Maximize visited cells.', 'O(N log N)', 'O(N)'],
  2719: ['count', 'Count of Integers', 'count-of-integers', 'hard', 'dp', '["1","12",1,8]', '[num1,num2,min_sum,max_sum] · num2 ≤ 999', 'Đếm các số trong đoạn có tổng chữ số nằm trong [min_sum,max_sum], modulo 10⁹+7.', 'Count integers in the range with digit sum in [min_sum,max_sum], modulo 10⁹+7.', 'O(D · S · 10)', 'O(D · S)'],
  2741: ['specialPerm', 'Special Permutations', 'special-permutations', 'medium', 'dp', '[2,3,6]', 'nums phân biệt/distinct · 2–5 số/numbers', 'Đếm hoán vị mà hai số kề nhau luôn có một số chia hết cho số kia. Modulo 10⁹+7.', 'Count permutations where each adjacent pair has one number divisible by the other. Modulo 10⁹+7.', 'O(n² · 2ⁿ)', 'O(n · 2ⁿ)'],
  2742: ['paintWalls', 'Painting the Walls', 'painting-the-walls', 'hard', 'dp', '[1,2,3,2]', 'cost · n ≤ 10', 'Thợ trả phí sơn tường i với cost[i], time[i]. Trong thời gian đó, thợ miễn phí sơn một tường mỗi đơn vị.', 'A paid painter takes time[i] and cost[i] for wall i. Meanwhile the free painter paints one wall per time unit.', 'O(n²)', 'O(n)'],
  2745: ['longestString', 'Construct the Longest New String', 'construct-the-longest-new-string', 'medium', 'dp', '[2,5,1]', '[x,y,z] · mỗi số/each ≤ 6', 'Dùng tối đa x khối AA, y khối BB, z khối AB. Ghép dài nhất, không có AAA hoặc BBB.', 'Use up to x AA, y BB and z AB blocks. Maximize length without AAA or BBB.', 'O(1)', 'O(1)'],
  2746: ['minimizeConcatenatedLength', 'Decremental String Concatenation', 'decremental-string-concatenation', 'medium', 'dp', '["aa","ab","bc"]', 'words · ≤ 6 từ/words, ≤ 8 chữ/letters', 'Lần lượt ghép mỗi từ vào đầu hoặc cuối. Nếu hai chữ ở chỗ nối giống nhau, xoá một chữ. Tối thiểu độ dài.', 'In order, join each word at either end. Equal letters at a join merge into one. Minimize final length.', 'O(n · 26² + Σ|word|)', 'O(26²)'],
  2750: ['numberOfGoodSubarraySplits', 'Ways to Split Array Into Good Subarrays', 'ways-to-split-array-into-good-subarrays', 'medium', 'dp', '[0,1,0,0,1]', 'nums · ≤ 24 bit', 'Cắt mảng thành các đoạn, mỗi đoạn có đúng một số 1. Đếm số cách modulo 10⁹+7.', 'Split the array into segments containing exactly one 1 each. Count ways modulo 10⁹+7.', 'O(n)', 'O(1)'],
  2770: ['maximumJumps', 'Maximum Number of Jumps to Reach the Last Index', 'maximum-number-of-jumps-to-reach-the-last-index', 'medium', 'dp', '[[1,3,6,4,1,2],2]', '[nums,target] · n ≤ 12', 'Nhảy i → j với i < j và |nums[j]−nums[i]| ≤ target. Tối đa số bước tới cuối; không tới được → −1.', 'Jump i → j with i < j and |nums[j]−nums[i]| ≤ target. Maximize jumps to the end; unreachable → −1.', 'O(n²)', 'O(n)'],
  2771: ['maxNonDecreasingLength', 'Longest Non-decreasing Subarray From Two Arrays', 'longest-non-decreasing-subarray-from-two-arrays', 'medium', 'dp', '[2,3,1]', 'nums1 · n ≤ 12', 'Mỗi chỉ số chọn từ nums1 hoặc nums2. Tìm đoạn liên tiếp không giảm dài nhất.', 'At each index choose from nums1 or nums2. Maximize a contiguous non-decreasing segment.', 'O(n)', 'O(1)'],
  2786: ['maxScore', 'Visit Array Positions to Maximize Score', 'visit-array-positions-to-maximize-score', 'medium', 'dp', '[[2,3,6,1,9,2],5]', '[nums,x] · n ≤ 12', 'Bắt đầu tại 0, chỉ nhảy sang phải. Cộng giá trị ghé qua; đổi chẵn/lẻ trừ x. Tối đa điểm.', 'Start at index 0 and move right. Add visited values; changing parity costs x. Maximize score.', 'O(n)', 'O(1)']
};
function observe(id, s, e, x, source, index, args) {
  let update = false;
  if (id === 2646) {
    if (source === 'path.append(node)') s.phase = 'trips';
    if (source === 'visit(start, -1, end)') {
      s.history.push({
        trip: x.trip_index,
        path: copy(x.path),
        usage: copy(x.usage),
        step: index
      });
      update = true;
    }
    if (source === 'usage[vertex] += 1') update = true;
    if (source === 'full = usage[node] * price[node]') {
      s.phase = 'dp';
      s.combine = null;
    }
    if (source === 'child_full, child_half = solve(child, node)') s.combine = {
      node: x.node,
      child: x.child,
      full: x.child_full,
      half: x.child_half,
      beforeFull: x.full,
      beforeHalf: x.half
    };
    if (source === 'cost[node] = [full, half]') {
      s.done.push(x.node);
      update = true;
    }
    if (source.startsWith('take =')) {
      s.phase = 'choose';
      update = true;
    }
    if (source === 'discount.append(node)') update = true;
  }
  if (id === 2681) {
    if (source.startsWith('contribution =')) s.current = {
      ...s.current,
      contribution: x.contribution
    };
    if (source === 'for i, value in enumerate(nums):' && e.branch) s.current = {
      i: x.i,
      value: x.value,
      before: x.prefix
    };
    if (source.startsWith('answer = (answer + contribution)')) {
      s.current = {
        ...s.current,
        contribution: x.contribution,
        answer: x.answer,
        step: index
      };
      s.history.push(copy(s.current));
      update = true;
    }
    if (source === 'prefix = (2 * prefix + value) % mod' && s.history.length) s.history.at(-1).after = x.prefix;
  }
  if (id === 2684) {
    if (source === 'dp = [[0] * cols for _ in range(rows)]') s.done = args[0].map((_, r) => [r, args[0][0].length - 1]);
    if (source.startsWith('if grid[neighbor]')) {
      s.current = {
        row: x.row,
        col: x.col,
        neighbor: x.neighbor,
        valid: e.branch,
        step: index
      };
      update = true;
    }
    if (source.startsWith('dp[row][col] =')) update = true;
    if (source.startsWith('for neighbor in ') && e.branch === false) s.done.push([x.row, x.col]);
  }
  if (id === 2707) {
    if (source === 'word = s[start:end]') s.current = {
      start: x.start,
      end: x.end,
      word: x.word,
      match: null
    };
    if (source === 'if word in words and dp[start] < dp[end]:') {
      s.current = {
        start: x.start,
        end: x.end,
        word: x.word,
        match: args[1].includes(x.word),
        improves: e.branch,
        step: index
      };
      update = true;
    }
    if (source === 'picked[end] = True') s.history.push({
      ...s.current,
      step: index,
      cost: x.dp[x.end]
    });
  }
  if (id === 2712 && source === 'cost += flip') {
    const i = x.i,
      n = args[0].length,
      left = i <= n - i ? 0 : i,
      right = i <= n - i ? i - 1 : n - 1,
      before = s.bits,
      chars = [...s.bits];
    for (let j = left; j <= right; j++) chars[j] = chars[j] === '0' ? '1' : '0';
    s.bits = chars.join('');
    s.current = {
      boundary: i,
      left,
      right,
      before,
      after: s.bits,
      price: x.flip,
      cost: x.cost,
      step: index
    };
    s.history.push(copy(s.current));
    update = true;
  }
  if (id === 2713) {
    if (source === 'pending = []') s.phase = 'pending';
    if (source === 'pending.append((row, col, length))') {
      const prev = x.row_best[x.row] >= x.col_best[x.col] ? s.rowHead[x.row] : s.colHead[x.col];
      s.cells[x.row + ',' + x.col] = {
        row: x.row,
        col: x.col,
        length: x.length,
        prev: prev ?? null,
        committed: false
      };
      update = true;
    }
    if (source === 'row_best[row] = max(row_best[row], length)') {
      s.phase = 'commit';
      const prev = s.rowHead[x.row];
      if (!prev || s.cells[prev].length < x.length) s.rowHead[x.row] = x.row + ',' + x.col;
    }
    if (source === 'col_best[col] = max(col_best[col], length)') {
      const prev = s.colHead[x.col];
      if (!prev || s.cells[prev].length < x.length) s.colHead[x.col] = x.row + ',' + x.col;
    }
    if (source === 'answer = max(answer, length)') {
      s.cells[x.row + ',' + x.col].committed = true;
      if (s.bestEnd === null || s.cells[s.bestEnd].length < x.length) s.bestEnd = x.row + ',' + x.col;
      update = true;
    }
  }
  if ([2719, 2801].includes(id) && e.scope === 'dfs' && e.returning) {
    s.history.push({
      bound: x.bound,
      position: x.position,
      total: x.total ?? null,
      previous: x.previous ?? null,
      started: x.started ?? null,
      tight: x.tight,
      ways: e.returned,
      step: index
    });
    update = true;
  }
  if (id === 2741 && source.startsWith('dp[next_mask][next_index] =')) {
    s.current = {
      mask: x.mask,
      last: x.last,
      next: x.next_index,
      nextMask: x.next_mask,
      ways: x.dp[x.mask][x.last],
      after: x.dp[x.next_mask][x.next_index],
      step: index
    };
    s.history.push(copy(s.current));
    update = true;
  }
  if (id === 2742) {
    if (source === 'dp[0] = 0') s.plans[0] = [];
    if (source === 'dp[destination] = candidate') {
      s.plans[x.destination] = [...s.plans[x.painted], x.i];
      s.current = {
        from: x.painted,
        to: x.destination,
        i: x.i,
        cost: x.candidate,
        plan: copy(s.plans[x.destination]),
        step: index
      };
      s.history.push(copy(s.current));
      update = true;
    }
  }
  if (id === 2746) {
    const key = a => JSON.stringify(a);
    if (source.startsWith('dp = {(words[0]')) s.plans[key([args[0][0][0], args[0][0].at(-1)])] = args[0][0];
    if (source === 'next_dp = {}') s.nextPlans = {};
    if (source.startsWith('next_dp[key] =')) {
      const old = s.plans[key([x.first, x.last])],
        back = source.endsWith('back)'),
        word = x.word,
        joined = back ? old + (x.last === word[0] ? word.slice(1) : word) : word + (word.at(-1) === x.first ? old.slice(1) : old),
        k = key(x.key);
      if (s.nextPlans[k] === undefined || joined.length < s.nextPlans[k].length) s.nextPlans[k] = joined;
      s.current = {
        i: x.i,
        word,
        old,
        joined,
        back,
        overlap: back ? x.last === word[0] : word.at(-1) === x.first,
        key: x.key,
        length: joined.length,
        step: index
      };
      update = true;
    }
    if (source === 'dp = next_dp') {
      s.plans = copy(s.nextPlans);
      s.history.push({
        i: x.i,
        plans: copy(s.plans),
        step: index
      });
    }
  }
  if (id === 2750) {
    if (source === 'answer = answer * gap % mod') {
      s.history.push({
        left: x.previous,
        right: x.i,
        gap: x.gap,
        answer: x.answer,
        step: index
      });
      update = true;
    }
    if (source === 'previous = i') {
      s.ones.push(x.i);
      update = true;
    }
  }
  if (id === 2770) {
    if (source === 'dp[0] = 0') s.plans[0] = [0];
    if (source === 'dp[end] = max(dp[end], dp[start] + 1)') {
      if (!s.plans[x.end] || s.plans[x.end].length < x.dp[x.end] + 1) s.plans[x.end] = [...s.plans[x.start], x.end];
      s.current = {
        start: x.start,
        end: x.end,
        valid: true,
        step: index
      };
      update = true;
    }
    if (source === 'if -target <= difference <= target:') {
      s.current = {
        start: x.start,
        end: x.end,
        valid: e.branch,
        step: index
      };
      update = true;
    }
  }
  if (id === 2771) {
    if (source === 'a = b = best = 1') {
      s.a = [[0, 0]];
      s.b = [[1, 0]];
      s.best = [[0, 0]];
    }
    if (source === 'next_a = next_b = 1') {
      s.nextA = [[0, x.i]];
      s.nextB = [[1, x.i]];
    }
    for (const name of ['a', 'b']) if (source.startsWith('next_' + name + ' = max(')) {
      const from = source.includes(', a + 1)') ? 'a' : 'b',
        target = name === 'a' ? 'nextA' : 'nextB';
      if (x['next_' + name] > s[target].length) s[target] = [...s[from], [name === 'a' ? 0 : 1, x.i]];
      update = true;
    }
    if (source === 'a, b = next_a, next_b') {
      s.a = copy(s.nextA);
      s.b = copy(s.nextB);
    }
    if (source === 'best = max(best, a, b)') {
      if (x.best > s.best.length) s.best = copy(x.a >= x.b ? s.a : s.b);
      s.history.push({
        i: x.i,
        a: x.a,
        b: x.b,
        best: x.best,
        step: index
      });
    }
  }
  if (id === 2786) {
    if (source === 'best[nums[0] % 2] = nums[0]') s.plans[args[0][0] % 2] = [0];
    if (source === 'best[parity] = nums[i] + max(same, switch)') {
      s.plans[x.parity] = [...s.plans[x.previous], x.i];
      s.current = {
        i: x.i,
        parity: x.parity,
        previous: x.previous,
        same: x.same,
        switch: x.switch,
        score: x.best[x.parity],
        step: index
      };
      s.history.push(copy(s.current));
      update = true;
    }
  }
  if (id === 2787 && source.startsWith('dp[total] =')) {
    s.current = {
      power: x.power,
      total: x.total,
      from: x.total - x.power,
      ways: x.dp[x.total],
      step: index
    };
    update = true;
  }
  if (id === 2809) {
    if (source === 'dp = [0] * (n + 1)') {
      s.plans[0] = [];
      s.values = Array(x.n + 1).fill(0);
    }
    if (source === 'dp[seconds] = max(dp[seconds], candidate)') {
      if (!s.plans[x.seconds] || x.dp[x.seconds] > s.values[x.seconds]) s.plans[x.seconds] = [...s.plans[x.seconds - 1], x.index];
      s.values = copy(x.dp);
      update = true;
    }
    if (source === 'if remaining <= x:') {
      s.history.push({
        seconds: x.seconds,
        remaining: x.remaining,
        pass: e.branch,
        plan: copy(s.plans[x.seconds] ?? []),
        step: index
      });
      update = true;
    }
  }
  if (id === 2811 && source === 'if nums[i] + nums[i + 1] >= m:') {
    s.current = {
      i: x.i,
      sum: x.nums[x.i] + x.nums[x.i + 1],
      valid: e.branch,
      step: index
    };
    s.history.push(copy(s.current));
    update = true;
  }
  return update;
}
function builder(id, input, params = {}) {
  const args = parse(id, input, params),
    config = CONFIG[id],
    code = SOURCES[id].split('\n'),
    trace = runTrace({
      code: SOURCES[id],
      method: config[0],
      args: copy(args),
      maxEvents: 22000,
      failOnTruncate: true
    }),
    state = {
      history: [],
      current: null,
      phase: ''
    };
  if (id === 2646) state.done = [];
  if (id === 2684) state.done = [];
  if (id === 2712) state.bits = args[0];
  if (id === 2713) Object.assign(state, {
    cells: {},
    rowHead: {},
    colHead: {},
    bestEnd: null
  });
  if ([2742, 2770, 2786, 2809].includes(id)) state.plans = Array(id === 2786 ? 2 : args[0].length + 1).fill(null);
  if (id === 2746) Object.assign(state, {
    plans: {},
    nextPlans: {}
  });
  if (id === 2750) state.ones = [];
  const steps = trace.events.map((event, index) => {
    const x = copy({
        ...event.outer,
        ...event.locals
      }),
      source = code[event.line - 1].trim(),
      final = event.returning && event.scope === config[0],
      update = observe(id, state, event, x, source, index, args);
    const view = {
      id,
      args: copy(args),
      line: event.line,
      source,
      scope: event.scope,
      condition: event.branch,
      x,
      state: copy(state),
      final,
      answer: final ? trace.answer : null,
      update
    };
    if ([2719, 2801].includes(id)) view.stack = event.frames.filter(f => f.name === 'dfs').map(f => copy(f.locals));
    return {
      arr: [],
      highlight: [],
      mark: [],
      codeLines: [event.line],
      title: bi('Dòng ' + event.line + ' · ' + source, 'Line ' + event.line + ' · ' + source),
      note: bi('', ''),
      vars: Object.entries(event.locals).map(([name, value]) => ({
        name,
        value
      })),
      final,
      pictureBatchView: view
    };
  });
  return {
    original: copy(args[0]),
    answer: trace.answer,
    steps
  };
}
Object.assign(SOURCES, {
  2787: `class Solution:
    def numberOfWays(self, n, x):
        mod = 10**9 + 7
        powers = []
        base = 1
        while base ** x <= n:
            powers.append(base ** x)
            base += 1
        dp = [0] * (n + 1)
        dp[0] = 1
        for power in powers:
            for total in range(n, power - 1, -1):
                dp[total] = (dp[total] + dp[total - power]) % mod
        return dp[n]`,
  2801: `from functools import cache

class Solution:
    def countSteppingNumbers(self, low, high):
        mod = 10**9 + 7

        def count_up_to(bound):
            @cache
            def dfs(position, previous, tight, started):
                if position == len(bound):
                    return int(started)
                limit = int(bound[position]) if tight else 9
                ways = 0
                for digit in range(limit + 1):
                    next_tight = tight and digit == limit
                    if not started and digit == 0:
                        ways += dfs(position + 1, -1, next_tight, False)
                    elif not started or abs(digit - previous) == 1:
                        ways += dfs(position + 1, digit, next_tight, True)
                return ways % mod
            return dfs(0, -1, True, False)

        upper = count_up_to(high)
        lower = count_up_to(str(int(low) - 1))
        return (upper - lower) % mod`,
  2809: `class Solution:
    def minimumTime(self, nums1, nums2, x):
        n = len(nums1)
        initial, growth_sum = sum(nums1), sum(nums2)
        jobs = sorted(zip(nums2, nums1, range(n)))
        dp = [0] * (n + 1)
        for count, (growth, value, index) in enumerate(jobs, 1):
            for seconds in range(count, 0, -1):
                candidate = dp[seconds - 1] + value + seconds * growth
                dp[seconds] = max(dp[seconds], candidate)
        for seconds in range(n + 1):
            remaining = initial + seconds * growth_sum - dp[seconds]
            if remaining <= x:
                return seconds
        return -1`,
  2811: `class Solution:
    def canSplitArray(self, nums, m):
        if len(nums) <= 2:
            return True
        for i in range(len(nums) - 1):
            if nums[i] + nums[i + 1] >= m:
                return True
        return False`
});
Object.assign(CONFIG, {
  2787: ['numberOfWays', 'Ways to Express an Integer as Sum of Powers', 'ways-to-express-an-integer-as-sum-of-powers', 'medium', 'dp', '10', 'n · ≤ 40', 'Đếm cách viết n thành tổng các luỹ thừa bậc x của những số nguyên dương khác nhau. Modulo 10⁹+7.', 'Count representations of n as a sum of x-th powers of distinct positive integers. Modulo 10⁹+7.', 'O(n · n^(1/x))', 'O(n)'],
  2801: ['countSteppingNumbers', 'Count Stepping Numbers in Range', 'count-stepping-numbers-in-range', 'hard', 'dp', '["1","11"]', '[low,high] · high ≤ 999', 'Đếm số trong [low,high] mà hai chữ số kề nhau chênh đúng 1. Modulo 10⁹+7.', 'Count numbers in [low,high] whose adjacent digits differ by exactly 1. Modulo 10⁹+7.', 'O(D · 10²)', 'O(D · 10)'],
  2809: ['minimumTime', 'Minimum Time to Make Array Sum At Most x', 'minimum-time-to-make-array-sum-at-most-x', 'hard', 'dp', '[[1,2,3],[1,2,3],4]', '[nums1,nums2,x] · n ≤ 8', 'Mỗi giây, nums1[i] tăng nums2[i]; sau đó được đặt một phần tử về 0. Tìm thời gian ít nhất để tổng ≤ x.', 'Each second nums1[i] grows by nums2[i]; then reset one element to 0. Minimize time until the sum is at most x.', 'O(n²)', 'O(n)'],
  2811: ['canSplitArray', 'Check if it is Possible to Split Array', 'check-if-it-is-possible-to-split-array', 'medium', 'dp', '[[2,2,1],4]', '[nums,m] · n ≤ 12', 'Tách thành từng phần tử; mỗi phần tạo ra phải có độ dài 1 hoặc tổng ≥ m.', 'Split down to single elements; each resulting part must have length 1 or sum at least m.', 'O(n)', 'O(1)']
});
const extra = {
  2646: [{
    key: 'price',
    type: 'string',
    label: bi('price chẵn theo nút', 'even price per node'),
    default: '[2,2,10,6]'
  }, {
    key: 'trips',
    type: 'string',
    label: bi('trips [start,end]', 'trips [start,end]'),
    default: '[[0,3],[2,1],[2,3]]'
  }],
  2742: [{
    key: 'time',
    type: 'string',
    label: bi('time · dấu phẩy', 'time · comma separated'),
    default: '1,2,3,2'
  }],
  2771: [{
    key: 'nums2',
    type: 'string',
    label: bi('nums2 · dấu phẩy', 'nums2 · comma separated'),
    default: '1,2,1'
  }]
};
extra[2787] = [{
  key: 'x',
  type: 'number',
  min: 1,
  max: 5,
  default: 2,
  label: bi('x · số mũ', 'x · exponent')
}];
const GUIDES = {
2646: ['Đếm lượt ghé → DP giữ giá / giảm nửa.', 'Count visits → full-price / half-price tree DP.'],
2681: ['Sắp xếp → gom tổng min theo max.', 'Sort → accumulate minimum sums for each maximum.'],
2684: ['DP cột phải → chọn bước sang số lớn hơn.', 'Right-to-left DP → move to a larger neighbor.'],
2707: ['DP prefix → bỏ một chữ hoặc ghép một từ.', 'Prefix DP → skip one letter or use a word.'],
2712: ['Mỗi ranh giới khác bit → lật phía ngắn hơn.', 'At each bit boundary → flip the shorter side.'],
2713: ['Gom ô bằng nhau → tính pending → cập nhật hàng/cột.', 'Group equal values → compute pending → update row/column bests.'],
2719: ['Digit DP → F(num2) − F(num1−1).', 'Digit DP → F(num2) − F(num1−1).'],
2741: ['Bitmask đã dùng + số cuối → thử số tiếp theo.', 'Used bitmask + last value → try the next number.'],
2742: ['Một lựa chọn trả phí phủ 1 + time tường.', 'One paid choice covers 1 + time walls.'],
2745: ['Ghép cặp AA/BB, thêm AB và tối đa một khối dư.', 'Pair AA/BB, add AB and at most one unmatched block.'],
2746: ['Chỉ giữ độ dài tốt nhất theo chữ đầu/cuối.', 'Keep the minimum length for each first/last character pair.'],
2750: ['Nhân số vị trí cắt giữa các số 1 liên tiếp.', 'Multiply cut choices between consecutive ones.'],
2770: ['DP từ trái → chỉ nối các vị trí tới được.', 'Left-to-right DP → extend reachable positions.'],
2771: ['Hai độ dài: kết thúc bằng nums1 hoặc nums2.', 'Two lengths: end with nums1 or nums2.'],
2786: ['Giữ điểm tốt nhất theo chẵn/lẻ.', 'Keep the best score for each parity.'],
2787: ['0/1 knapsack → cập nhật tổng từ lớn về nhỏ.', '0/1 knapsack → update sums from high to low.'],
2801: ['Digit DP: chữ số trước, tight và đã bắt đầu.', 'Digit DP: previous digit, tight and started.'],
2809: ['Sắp theo tốc độ tăng → DP số lần reset.', 'Sort by growth rate → DP by reset count.'],
2811: ['n ≤ 2 hoặc có cặp kề tổng ≥ m.', 'n ≤ 2 or an adjacent pair sums to at least m.']
};
const entries = {};
for (const [key, c] of Object.entries(CONFIG)) {
  const id = Number(key);
  entries[id] = {
    id,
    title: bi(c[1], c[1]),
    titleVi: bi(c[1], c[1]),
    slug: c[2],
    difficulty: c[3],
    category: {
      key: c[4],
      vi: c[4] === 'dp' ? 'Quy hoạch động' : 'Cây nhị phân',
      en: c[4] === 'dp' ? 'Dynamic Programming' : 'Binary Tree'
    },
    statement: bi(c[7], c[8]),
    defaultInput: c[5],
    inputKind: 'string',
    inputLabel: bi(c[6], c[6]),
    extraParams: extra[id] ?? [],
    code: SOURCES[id].split('\n'),
    approach: [bi(...GUIDES[id])],
    complexity: {
      time: c[9],
      space: c[10]
    },
    debugMode: 'line-by-line',
    sourceLanguage: 'python',
    liveEditorDisabled: false,
    builder: (input, params) => builder(id, input, params),
    liveArgs: (input, params) => parse(id, input, params, true)
  };
}
module.exports = entries;
