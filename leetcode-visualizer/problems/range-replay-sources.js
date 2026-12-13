'use strict';
const bit = `class Fenwick:
    def __init__(self, n):
        self.bit = [0] * (n + 1)
    def add(self, i, delta):
        i += 1
        while i < len(self.bit):
            self.bit[i] += delta
            i += i & -i
    def prefix(self, i):
        total = 0
        while i > 0:
            total += self.bit[i]
            i -= i & -i
        return total

`;
const lazy = `class RangeAdd:
    def __init__(self, n):
        self.n = n
        self.low = [0] * (4 * n)
        self.high = [0] * (4 * n)
        self.lazy = [0] * (4 * n)
    def add(self, a, b, value, p=1, lo=0, hi=None):
        if hi is None:
            hi = self.n - 1
        if b < lo or hi < a:
            return
        if a <= lo and hi <= b:
            self.low[p] += value
            self.high[p] += value
            self.lazy[p] += value
            return
        mid = (lo + hi) // 2
        self.add(a, b, value, p * 2, lo, mid)
        self.add(a, b, value, p * 2 + 1, mid + 1, hi)
        self.low[p] = self.lazy[p] + min(self.low[p * 2], self.low[p * 2 + 1])
        self.high[p] = self.lazy[p] + max(self.high[p * 2], self.high[p * 2 + 1])
    def first_zero(self, end, p=1, lo=0, hi=None, carry=0):
        if hi is None:
            hi = self.n - 1
        if lo > end or self.low[p] + carry > 0 or self.high[p] + carry < 0:
            return -1
        if lo == hi:
            return lo
        mid = (lo + hi) // 2
        carry += self.lazy[p]
        found = self.first_zero(end, p * 2, lo, mid, carry)
        if found != -1:
            return found
        return self.first_zero(end, p * 2 + 1, mid + 1, hi, carry)

`;
const sources = {};
sources[3477] = `class Solution:
    def numOfUnplacedFruits(self, fruits, baskets):
        used = [False] * len(baskets)
        unplaced = 0
        for i, fruit in enumerate(fruits):
            placed = False
            for j, capacity in enumerate(baskets):
                if not used[j] and capacity >= fruit:
                    used[j] = True
                    placed = True
                    break
            if not placed:
                unplaced += 1
        return unplaced`;
sources[3479] = `class Solution:
    def numOfUnplacedFruits(self, fruits, baskets):
        size = 1
        while size < len(baskets):
            size *= 2
        tree = [0] * (2 * size)
        for j, capacity in enumerate(baskets):
            tree[size + j] = capacity
        for p in range(size - 1, 0, -1):
            tree[p] = max(tree[p * 2], tree[p * 2 + 1])
        unplaced = 0
        for i, fruit in enumerate(fruits):
            if tree[1] < fruit:
                unplaced += 1
                continue
            p = 1
            while p < size:
                if tree[p * 2] >= fruit:
                    p *= 2
                else:
                    p = p * 2 + 1
            j = p - size
            tree[p] = 0
            p //= 2
            while p:
                tree[p] = max(tree[p * 2], tree[p * 2 + 1])
                p //= 2
        return unplaced`;
sources[3480] = `class Solution:
    def maxSubarrays(self, n, conflictingPairs):
        ending = [[] for _ in range(n + 1)]
        for pair_id, (a, b) in enumerate(conflictingPairs):
            a, b = min(a, b), max(a, b)
            ending[b].append((a, pair_id))
        first = second = 0
        owner = -1
        base = 0
        gain = [0] * len(conflictingPairs)
        for right in range(1, n + 1):
            for left, pair_id in ending[right]:
                if left > first:
                    second, first, owner = first, left, pair_id
                elif left > second:
                    second = left
            base += right - first
            if owner != -1:
                gain[owner] += first - second
        return base + max(gain)`;
sources[3410] = `class Solution:
    def maxSubarraySum(self, nums):
        # A nonempty all-nonpositive array cannot improve by deleting a value.
        if max(nums) <= 0:
            return max(nums)
        def merge(a, b):
            total = a[0] + b[0]
            prefix = max(a[1], a[0] + b[1])
            suffix = max(b[2], b[0] + a[2])
            best = max(a[3], b[3], a[2] + b[1])
            return total, prefix, suffix, best
        size = 1
        while size < len(nums):
            size *= 2
        tree = [(0, 0, 0, 0)] * (2 * size)
        for i, value in enumerate(nums):
            tree[size + i] = (value, max(0, value), max(0, value), max(0, value))
        for p in range(size - 1, 0, -1):
            tree[p] = merge(tree[p * 2], tree[p * 2 + 1])
        def update(i, value):
            p = size + i
            tree[p] = (value, max(0, value), max(0, value), max(0, value))
            p //= 2
            while p:
                tree[p] = merge(tree[p * 2], tree[p * 2 + 1])
                p //= 2
        positions = {}
        for i, value in enumerate(nums):
            if value < 0:
                positions.setdefault(value, []).append(i)
        answer = tree[1][3]
        for removed, indices in positions.items():
            for i in indices:
                update(i, 0)
            answer = max(answer, tree[1][3])
            for i in indices:
                update(i, nums[i])
        return answer`;
sources[3520] = `from bisect import bisect_left, bisect_right

${bit}class Solution:
    def minThreshold(self, nums, k):
        values = sorted(set(nums))
        def count(threshold):
            bit = Fenwick(len(values))
            total = 0
            for i, value in enumerate(nums):
                a = bisect_right(values, value)
                b = bisect_right(values, value + threshold)
                total += bit.prefix(b) - bit.prefix(a)
                bit.add(bisect_left(values, value), 1)
            return total
        low, high = 0, max(nums) - min(nums)
        if count(high) < k:
            return -1
        while low < high:
            mid = (low + high) // 2
            if count(mid) >= k:
                high = mid
            else:
                low = mid + 1
        return low`;
sources[3719] = `class Solution:
    def longestBalanced(self, nums):
        answer = 0
        for left in range(len(nums)):
            even = set()
            odd = set()
            for right in range(left, len(nums)):
                if nums[right] % 2 == 0:
                    even.add(nums[right])
                else:
                    odd.add(nums[right])
                if len(even) == len(odd):
                    answer = max(answer, right - left + 1)
        return answer`;
sources[3721] = `${lazy}class Solution:
    def longestBalanced(self, nums):
        tree = RangeAdd(len(nums))
        last = {}
        answer = 0
        for right, value in enumerate(nums):
            delta = 1 if value % 2 == 0 else -1
            left = last.get(value, -1) + 1
            tree.add(left, right, delta)
            last[value] = right
            start = tree.first_zero(right)
            if start != -1:
                answer = max(answer, right - start + 1)
        return answer`;
sources[3737] = `class Solution:
    def countMajoritySubarrays(self, nums, target):
        answer = 0
        for left in range(len(nums)):
            count = 0
            for right in range(left, len(nums)):
                if nums[right] == target:
                    count += 1
                if count * 2 > right - left + 1:
                    answer += 1
        return answer`;
sources[3739] = `${bit}class Solution:
    def countMajoritySubarrays(self, nums, target):
        n = len(nums)
        bit = Fenwick(2 * n + 3)
        balance = 0
        answer = 0
        bit.add(n + 1, 1)
        for right, value in enumerate(nums):
            balance += 1 if value == target else -1
            rank = balance + n + 1
            answer += bit.prefix(rank)
            bit.add(rank, 1)
        return answer`;
sources[3768] = `from bisect import bisect_left

${bit}class Solution:
    def minInversionCount(self, nums, k):
        values = sorted(set(nums))
        bit = Fenwick(len(values))
        inversions = 0
        answer = float('inf')
        for right, value in enumerate(nums):
            rank = bisect_left(values, value)
            inversions += min(right, k - 1) - bit.prefix(rank + 1)
            bit.add(rank, 1)
            if right >= k - 1:
                answer = min(answer, inversions)
                left = right - k + 1
                old_rank = bisect_left(values, nums[left])
                bit.add(old_rank, -1)
                inversions -= bit.prefix(old_rank)
        return answer`;
sources[3605] = `from math import gcd

class Solution:
    def minStable(self, nums, maxC):
        n = len(nums)
        table = [nums[:]]
        width = 1
        while width * 2 <= n:
            row = [gcd(table[-1][i], table[-1][i + width]) for i in range(n - width * 2 + 1)]
            table.append(row)
            width *= 2
        def range_gcd(left, right):
            level = (right - left + 1).bit_length() - 1
            return gcd(table[level][left], table[level][right - (1 << level) + 1])
        def possible(length):
            changes = 0
            covered = -1
            for right in range(length, n):
                left = right - length
                if left > covered and range_gcd(left, right) >= 2:
                    covered = right
                    changes += 1
            return changes <= maxC
        low, high = 0, n
        while low < high:
            mid = (low + high) // 2
            if possible(mid):
                high = mid
            else:
                low = mid + 1
        return low`;
sources[3624] = `${bit}class Solution:
    def popcountDepth(self, nums, queries):
        def depth(value):
            chain = [value]
            while value != 1:
                value = value.bit_count()
                chain.append(value)
            return len(chain) - 1
        trees = [Fenwick(len(nums)) for _ in range(6)]
        depths = []
        for i, value in enumerate(nums):
            d = depth(value)
            depths.append(d)
            trees[d].add(i, 1)
        answer = []
        for query in queries:
            if query[0] == 1:
                _, left, right, k = query
                answer.append(trees[k].prefix(right + 1) - trees[k].prefix(left))
            else:
                _, i, value = query
                trees[depths[i]].add(i, -1)
                depths[i] = depth(value)
                nums[i] = value
                trees[depths[i]].add(i, 1)
        return answer`;
sources[3777] = `${bit}class Solution:
    def minDeletions(self, s, queries):
        chars = list(s)
        bit = Fenwick(len(chars))
        for i in range(1, len(chars)):
            bit.add(i, int(chars[i] == chars[i - 1]))
        answer = []
        for query in queries:
            if query[0] == 1:
                j = query[1]
                for i in (j, j + 1):
                    if 0 < i < len(chars):
                        bit.add(i, -int(chars[i] == chars[i - 1]))
                chars[j] = 'B' if chars[j] == 'A' else 'A'
                for i in (j, j + 1):
                    if 0 < i < len(chars):
                        bit.add(i, int(chars[i] == chars[i - 1]))
            else:
                _, left, right = query
                answer.append(bit.prefix(right + 1) - bit.prefix(left + 1))
        return answer`;
sources[3515] = `${bit}class Solution:
    def treeQueries(self, n, edges, queries):
        graph = [[] for _ in range(n + 1)]
        for u, v, weight in edges:
            graph[u].append((v, weight))
            graph[v].append((u, weight))
        parent = [0] * (n + 1)
        tin = [0] * (n + 1)
        tout = [0] * (n + 1)
        distance = [0] * (n + 1)
        weight_to_parent = [0] * (n + 1)
        timer = 0
        stack = [(1, 0, False)]
        while stack:
            u, par, exiting = stack.pop()
            if exiting:
                tout[u] = timer - 1
                continue
            parent[u] = par
            tin[u] = timer
            timer += 1
            stack.append((u, par, True))
            for v, weight in reversed(graph[u]):
                if v != par:
                    distance[v] = distance[u] + weight
                    weight_to_parent[v] = weight
                    stack.append((v, u, False))
        bit = Fenwick(n + 1)
        answer = []
        for query in queries:
            if query[0] == 1:
                _, u, v, weight = query
                child = u if parent[u] == v else v
                delta = weight - weight_to_parent[child]
                bit.add(tin[child], delta)
                bit.add(tout[child] + 1, -delta)
                weight_to_parent[child] = weight
            else:
                node = query[1]
                answer.append(distance[node] + bit.prefix(tin[node] + 1))
        return answer`;
sources[3569] = `from collections import defaultdict
from sortedcontainers import SortedList
from math import isqrt

${lazy}class Solution:
    def maximumCount(self, nums, queries):
        limit = max(max(nums), max(value for _, value in queries))
        prime = [True] * (limit + 1)
        prime[0] = prime[1] = False
        for p in range(2, isqrt(limit) + 1):
            if prime[p]:
                for multiple in range(p * p, limit + 1, p):
                    prime[multiple] = False
        positions = defaultdict(SortedList)
        tree = RangeAdd(len(nums) - 1)
        distinct = 0
        def change(value, index, inserting):
            nonlocal distinct
            if not prime[value]:
                return
            indices = positions[value]
            if len(indices) >= 2:
                tree.add(indices[0], indices[-1] - 1, -1)
            if inserting:
                if not indices:
                    distinct += 1
                indices.add(index)
            else:
                indices.remove(index)
                if not indices:
                    distinct -= 1
            if len(indices) >= 2:
                tree.add(indices[0], indices[-1] - 1, 1)
        for index, value in enumerate(nums):
            change(value, index, True)
        answer = []
        for index, value in queries:
            change(nums[index], index, False)
            nums[index] = value
            change(value, index, True)
            answer.append(distinct + tree.high[1])
        return answer`;
sources[3691] = `from heapq import heappush, heappop

class Solution:
    def maxTotalValue(self, nums, k):
        n = len(nums)
        mins = [nums[:]]
        maxs = [nums[:]]
        width = 1
        while width * 2 <= n:
            mins.append([min(mins[-1][i], mins[-1][i + width]) for i in range(n - 2 * width + 1)])
            maxs.append([max(maxs[-1][i], maxs[-1][i + width]) for i in range(n - 2 * width + 1)])
            width *= 2
        def value(left, right):
            level = (right - left + 1).bit_length() - 1
            offset = right - (1 << level) + 1
            return max(maxs[level][left], maxs[level][offset]) - min(mins[level][left], mins[level][offset])
        heap = []
        for left in range(n):
            heappush(heap, (-value(left, n - 1), left, n - 1))
        answer = 0
        for _ in range(k):
            negative, left, right = heappop(heap)
            answer -= negative
            if right > left:
                heappush(heap, (-value(left, right - 1), left, right - 1))
        return answer`;
sources[3762] = `from bisect import bisect_left

class Solution:
    def minOperations(self, nums, k, queries):
        values = sorted(set(nums))
        # Persistent nodes: [left child, right child, count, sum].
        nodes = [[0, 0, 0, 0]]
        def insert(old, lo, hi, rank, value):
            p = len(nodes)
            nodes.append(nodes[old][:])
            nodes[p][2] += 1
            nodes[p][3] += value
            if lo != hi:
                mid = (lo + hi) // 2
                side = int(rank > mid)
                if side == 0:
                    nodes[p][0] = insert(nodes[old][0], lo, mid, rank, value)
                else:
                    nodes[p][1] = insert(nodes[old][1], mid + 1, hi, rank, value)
            return p
        roots = [0]
        for value in nums:
            roots.append(insert(roots[-1], 0, len(values) - 1, bisect_left(values, value), value))
        def lower_half(a, b, lo, hi, count):
            if lo == hi:
                return values[lo], count * values[lo]
            mid = (lo + hi) // 2
            left_count = nodes[nodes[b][0]][2] - nodes[nodes[a][0]][2]
            if count <= left_count:
                return lower_half(nodes[a][0], nodes[b][0], lo, mid, count)
            median, subtotal = lower_half(nodes[a][1], nodes[b][1], mid + 1, hi, count - left_count)
            return median, subtotal + nodes[nodes[b][0]][3] - nodes[nodes[a][0]][3]
        bad = [0]
        sums = [0]
        for i, value in enumerate(nums):
            bad.append(bad[-1] + int(i > 0 and value % k != nums[i - 1] % k))
            sums.append(sums[-1] + value)
        answer = []
        for left, right in queries:
            if bad[right + 1] != bad[left + 1]:
                answer.append(-1)
                continue
            length = right - left + 1
            count = (length + 1) // 2
            median, low_sum = lower_half(roots[left], roots[right + 1], 0, len(values) - 1, count)
            total = sums[right + 1] - sums[left]
            cost = median * count - low_sum + total - low_sum - median * (length - count)
            answer.append(cost // k)
        return answer`;
sources[3841] = `class Solution:
    def palindromePath(self, n, edges, s, queries):
        graph = [[] for _ in range(n)]
        for u, v in edges:
            graph[u].append(v)
            graph[v].append(u)
        chars = list(s)
        parent = [0] * n
        depth = [0] * n
        tin = [0] * n
        tout = [0] * n
        masks = [0] * n
        timer = 0
        stack = [(0, 0, False)]
        while stack:
            u, par, exiting = stack.pop()
            if exiting:
                tout[u] = timer - 1
                continue
            parent[u] = par
            masks[u] = (masks[par] if u else 0) ^ (1 << (ord(chars[u]) - 97))
            tin[u] = timer
            timer += 1
            stack.append((u, par, True))
            for v in reversed(graph[u]):
                if v != par:
                    depth[v] = depth[u] + 1
                    stack.append((v, u, False))
        up = [parent[:]]
        for level in range(1, n.bit_length()):
            up.append([up[-1][up[-1][u]] for u in range(n)])
        def lca(u, v):
            if depth[u] < depth[v]:
                u, v = v, u
            difference = depth[u] - depth[v]
            for level in range(len(up)):
                if difference >> level & 1:
                    u = up[level][u]
            if u == v:
                return u
            for level in range(len(up) - 1, -1, -1):
                if up[level][u] != up[level][v]:
                    u, v = up[level][u], up[level][v]
            return parent[u]
        bit = [0] * (n + 2)
        def toggle(i, mask):
            i += 1
            while i < len(bit):
                bit[i] ^= mask
                i += i & -i
        def path_mask(u):
            mask = masks[u]
            i = tin[u] + 1
            while i:
                mask ^= bit[i]
                i -= i & -i
            return mask
        answer = []
        for query in queries:
            parts = query.split()
            u = int(parts[1])
            if parts[0] == 'update':
                delta = (1 << (ord(chars[u]) - 97)) ^ (1 << (ord(parts[2]) - 97))
                toggle(tin[u], delta)
                toggle(tout[u] + 1, delta)
                chars[u] = parts[2]
            else:
                v = int(parts[2])
                ancestor = lca(u, v)
                mask = path_mask(u) ^ path_mask(v) ^ (1 << (ord(chars[ancestor]) - 97))
                answer.append(mask.bit_count() <= 1)
        return answer`;
sources[2424] = `class LUPrefix:
    def __init__(self, n):
        self.uploaded = set()
        self.prefix = 0
    def upload(self, video):
        self.uploaded.add(video)
        while self.prefix + 1 in self.uploaded:
            self.prefix += 1
    def longest(self):
        return self.prefix

# Example caller
class Solution:
    def run(self, n, operations):
        obj = LUPrefix(n)
        answer = []
        for operation in operations:
            if operation[0] == 'upload':
                obj.upload(operation[1])
                answer.append(None)
            else:
                answer.append(obj.longest())
        return answer`;
module.exports = {sources, bit, lazy};
