"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const sources = {
  4132: `class Solution:
    def rearrangeArray(self, nums, k):
        nums.sort()
        total = 0

        for i, value in enumerate(nums):
            total += value
            if total != k:
                continue

            if i == len(nums) - 1 or nums[0] == nums[-1]:
                return []

            if value < nums[-1]:
                nums[i], nums[-1] = nums[-1], nums[i]
            else:
                nums[0], nums[i + 1] = nums[i + 1], nums[0]
            break

        return nums`,
  4133: `class Solution:
    def longestMirrorSubsequence(self, nums):
        n = len(nums)
        tables = []

        for side in (nums, nums[::-1]):
            rows = [[{0}] + [set() for _ in range(n // 2)]]

            for i, value in enumerate(side, 1):
                prev = rows[-1]
                row = [s.copy() for s in prev]
                for count in range(1, min(i, n // 2) + 1):
                    added = {s + value for s in prev[count - 1]}
                    row[count].update(added)
                rows.append(row)

            tables.append(rows)

        left, right = tables
        for length in range(n, 1, -1):
            half = length // 2
            gap = length % 2
            for cut in range(half, n - half - gap + 1):
                a = left[cut][half]
                b = right[n - cut - gap][half]
                common = a & b
                if common:
                    return length

        return 1`,
  4134: `class Solution:
    def simulateArray(self, nums, k):
        n = len(nums)
        for step in range(1, k + 1):
            updated = nums[:]

            for i in range(n):
                if i > 0 and nums[i] > nums[i - 1]:
                    updated[i] += 1
                if i + 1 < n and nums[i] <= nums[i + 1]:
                    updated[i] -= 1

            nums = updated

        return nums`,
  4135: `from collections import deque

class Solution:
    def minStepsToTarget(self, grid, target):
        m, n = len(grid), len(grid[0])
        moves = [(-1, 0), (0, 1), (1, 0), (0, -1)]
        start = tuple(target)
        queue = deque([(start, 0)])
        seen = {start}

        while queue:
            (r, c), steps = queue.popleft()
            for bit, (dr, dc) in enumerate(moves):
                if not grid[r][c] & (1 << bit):
                    continue

                cell = r + dr, c + dc
                x, y = cell
                if not (0 <= x < m and 0 <= y < n):
                    return steps + 1

                if cell not in seen:
                    seen.add(cell)
                    queue.append((cell, steps + 1))

        return -1`,
  4136: `class Solution:
    def minOperations(self, nums):
        parent = {x: x for x in nums}
        size = {x: 1 for x in nums}
        ans = 0

        def find(x):
            while x != parent[x]:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x

        for i in range(len(nums) // 2):
            a = find(nums[i])
            b = find(nums[-1 - i])
            if a == b:
                continue

            if size[a] < size[b]:
                a, b = b, a
            parent[b] = a
            size[a] += size[b]
            ans += 1

        return ans`,
  4137: `from heapq import heappop, heappush

class Solution:
    def sortArray(self, nums, pre, cost):
        start = tuple(nums)
        goal = tuple(range(len(nums)))
        best = {start: 0}
        heap = [(0, start)]

        while heap:
            paid, state = heappop(heap)
            if paid != best[state]:
                continue
            if state == goal:
                return paid

            for length, fee in zip(pre, cost):
                nxt = state[:length][::-1] + state[length:]
                total = paid + fee
                if total < best.get(nxt, float("inf")):
                    best[nxt] = total
                    heappush(heap, (total, nxt))

        return -1`,
  4138: `class Solution:
    def minOperations(self, nums, k):
        n = len(nums)
        if k == 0:
            return 0
        if 2 * k > n:
            return -1

        def chain(start, step, edges):
            prev = total = 0
            costs = [0]
            for j in range(edges):
                a = (start + j * step) % n
                b = (a + step) % n
                valley, peak = (a, b) if j % 2 == 0 else (b, a)
                need = max(0, nums[valley] + 1 - nums[peak])
                prev, total = total, max(total, prev + need)
                if j % 2:
                    costs.append(total)
            return costs, total

        if 2 * k == n:
            best = float("inf")
            for start in (0, 1):
                clockwise = chain(start, 1, n - 1)[1]
                reverse = chain(start, -1, n - 1)[1]
                best = min(best, max(clockwise, reverse))
            return best

        cost = []
        for start in range(n):
            costs, _ = chain(start, 1, 2 * k)
            cost.append(costs)

        best = float("inf")
        for start in range(min(n, 2 * k + 1)):
            dp = [0] + [float("inf")] * k
            for gap in range(n - 2 * k):
                nxt = [float("inf")] * (k + 1)
                for used in range(k + 1):
                    if dp[used] == float("inf"):
                        continue
                    pos = (start + gap + 2 * used) % n
                    for take in range(k - used + 1):
                        price = dp[used] + cost[pos][take]
                        if price < nxt[used + take]:
                            nxt[used + take] = price
                dp = nxt
            best = min(best, dp[k])
        return best`,
  4139: `class Solution:
    def longestGoodSubsequence(self, nums):
        n = len(nums)
        last = n - 1
        jumps = last // 2

        return jumps + 1`,
};

const topics = {
  array: bi("Mảng", "Array"),
  greedy: bi("Tham lam", "Greedy"),
  dp: bi("Quy hoạch động", "Dynamic Programming"),
  "union-find": bi("Union Find", "Union Find"),
  graph: bi("Đồ thị", "Graph"),
  math: bi("Toán học", "Math"),
  "prefix-sum": bi("Tổng tiền tố", "Prefix Sum"),
  sorting: bi("Sắp xếp", "Sorting"),
  simulation: bi("Mô phỏng", "Simulation"),
  bfs: bi("BFS", "BFS"),
  bitmask: bi("Mặt nạ bit", "Bitmask"),
  heap: bi("Hàng đợi ưu tiên", "Priority Queue"),
  dijkstra: bi("Dijkstra", "Dijkstra"),
  "circular-array": bi("Mảng vòng", "Circular Array"),
};
const topic = (key) => ({ key, ...topics[key] });
const lessons = {
  4132: {
    title: "Valid Prefix Sum Rearrangement",
    vi: "Sắp xếp để tổng tiền tố tránh k",
    difficulty: "medium",
    topics: ["greedy", "prefix-sum", "sorting", "array"],
    input: [[3, 1, 4, 2], 3],
    names: "[nums, k]",
    statement: bi(
      "Đổi thứ tự sao cho tổng của mọi đoạn bắt đầu từ đầu mảng đều khác k. Trả về [] nếu không thể.",
      "Reorder the array so every nonempty prefix avoids the sum k. Return [] if impossible.",
    ),
    approach: [
      bi(
        "Sau khi sắp tăng, tổng chỉ tăng. Chỉ cần xử lý lần chạm k.",
        "Positive values make prefix sums rise. Only one prefix can hit k.",
      ),
      bi(
        "Đổi số vừa cộng với số lớn nhất. Nếu chúng bằng nhau, đổi số đầu với số liền sau đoạn. Mức tăng trước điểm chạm nhỏ hơn bước cuối.",
        "Swap the last addend with the maximum. If tied, swap the first value with the next one outside the prefix. The earlier increase is smaller than the last step.",
      ),
      bi(
        "Nếu tổng cả mảng bằng k hoặc mọi số bằng nhau và đã chạm k, mọi hoán vị đều thất bại.",
        "A hit at the end or a hit with all equal values is unavoidable.",
      ),
    ],
    time: "O(n log n)",
    space: "O(n)",
    milestones: [3, 7, 12, 15, 17],
  },
  4133: {
    title: "Longest Mirror Subsequence",
    vi: "Dãy con có hai nửa bằng tổng dài nhất",
    difficulty: "hard",
    topics: ["dp", "array"],
    input: [4, -5, 9, 2, 3, -4],
    names: "nums",
    statement: bi(
      "Chọn dãy con dài nhất có tổng hai nửa bằng nhau. Bỏ qua phần tử giữa nếu độ dài lẻ.",
      "Find the longest subsequence with equal half sums. Ignore the middle element for odd lengths.",
    ),
    approach: [
      bi(
        "Từ mỗi đầu, lưu các tổng có thể tạo khi chọn đúng c số.",
        "From each end, store sums reachable with exactly c picks.",
      ),
      bi(
        "Thử độ dài từ lớn xuống. Chừa một ô giữa nếu lẻ rồi tìm tổng xuất hiện ở cả hai phía.",
        "Try longer lengths first. Reserve a center for odd lengths and intersect the two sets of sums.",
      ),
    ],
    time: "O(n² · S)",
    space: "O(n² · S)",
    note: bi(
      "S là số tổng khác nhau tối đa trong một ô DP.",
      "S bounds the number of distinct sums in one DP cell.",
    ),
    milestones: [15, 26, 27],
    summary: { tables: 0, rows: 0, prev: 0, row: 0 },
  },
  4134: {
    title: "K-Step Array Simulation",
    vi: "Mô phỏng mảng sau k lượt",
    difficulty: "easy",
    topics: ["array", "simulation"],
    input: [[3, 1, 2, 4, 2], 1],
    names: "[nums, k]",
    statement: bi(
      "Mỗi lượt, cộng 1 nếu lớn hơn số bên trái và trừ 1 nếu không lớn hơn số bên phải. Hai điều kiện độc lập. Trả về mảng sau k lượt.",
      "Add 1 if greater than the left neighbor and subtract 1 if at most the right neighbor. Apply both rules simultaneously for k rounds.",
    ),
    approach: [
      bi(
        "Đọc hàng nums, ghi hàng updated. Hai thay đổi có thể triệt tiêu nhau.",
        "Read nums and write to updated. Both changes can cancel out.",
      ),
      bi("Chỉ đổi hàng sau khi xét hết mọi ô.", "Switch rows only after the last cell."),
    ],
    time: "O(nk)",
    space: "O(n)",
    milestones: [5, 8, 9, 10, 11, 13],
  },
  4135: {
    title: "Minimum Steps to Target Cell",
    vi: "Số bước ít nhất để đến ô đích",
    difficulty: "medium",
    topics: ["graph", "bfs", "bitmask"],
    input: [
      [
        [3, 12, 0],
        [0, 3, 8],
      ],
      [1, 2],
    ],
    names: "[grid, target]",
    statement: bi(
      "Các cửa ↑ → ↓ ← tương ứng với bit 1, 2, 4, 8. Từ ngoài, tìm đường ngắn nhất đến đích. Vào lưới tốn một bước. Không tới được thì trả −1.",
      "Doors ↑ → ↓ ← use bits 1, 2, 4, 8. Find the shortest path from outside to the target, counting entry as one step. Return −1 if unreachable.",
    ),
    approach: [
      bi(
        "Các cửa mở hai chiều nên có thể tìm ngược từ đích.",
        "Doors work both ways, so start at the target.",
      ),
      bi(
        "BFS mở rộng từng lớp. Cửa đầu tiên ra ngoài cho đường ngắn nhất.",
        "BFS expands one layer at a time. The first exit gives the shortest route.",
      ),
    ],
    time: "O(mn)",
    space: "O(mn)",
    milestones: [9, 12, 17, 24],
    summary: { grid: 0, moves: 0, queue: 4, seen: 0 },
  },
  4136: {
    title: "Minimum Operations to Make Array Palindromic",
    vi: "Ít phép thay nhất để mảng đối xứng",
    difficulty: "medium",
    topics: ["union-find", "array"],
    input: [1, 2, 3, 3, 1, 4],
    names: "nums",
    statement: bi(
      "Một lần thay đổi mọi bản sao của x thành y. Cần ít nhất bao nhiêu lần để mảng đọc hai chiều như nhau?",
      "One operation replaces all copies of x with y. Minimize operations to make the array palindromic.",
    ),
    approach: [
      bi("Mỗi cặp đối xứng phải thuộc cùng nhóm giá trị.", "Mirror positions must belong to the same group."),
      bi(
        "Gộp hai nhóm khác nhau tốn một lần. Các cặp cùng nhóm đã khớp.",
        "Joining two different groups costs one operation. Pairs in the same group already match.",
      ),
    ],
    time: "O(n α(n))",
    space: "O(n)",
    milestones: [5, 16, 21, 23],
    summary: { size: 0 },
  },
  4137: {
    title: "Sort Array Using Prefix Reversals II",
    vi: "Lật đầu mảng với chi phí nhỏ nhất",
    difficulty: "hard",
    topics: ["graph", "dijkstra", "heap"],
    input: [
      [3, 2, 0, 1],
      [2, 3, 4],
      [2, 3, 7],
    ],
    names: "[nums, pre, cost]",
    statement: bi(
      "Lật pre[i] phần tử đầu tốn cost[i]. Tìm chi phí nhỏ nhất để sắp tăng hoặc trả −1 nếu không thể.",
      "Reverse the first pre[i] values for cost[i]. Find the cheapest way to sort or return −1 if impossible.",
    ),
    approach: [
      bi(
        "Mỗi hoán vị là một đỉnh. Mỗi cách lật là một cạnh có giá.",
        "Each permutation is a node. Each flip is a weighted edge.",
      ),
      bi(
        "Dijkstra luôn lấy trạng thái rẻ nhất ra trước. Dừng khi lấy ra mảng đã sắp xếp.",
        "Dijkstra pops the cheapest state first. Stop when the sorted state is popped.",
      ),
    ],
    time: "O(n! · n · (n + log(n!)))",
    space: "O(n! · n²)",
    milestones: [11, 20],
    summary: { heap: 4, best: 0 },
  },
  4138: {
    title: "Minimum Operations to Achieve at Least K Peaks II",
    vi: "Tạo ít nhất k đỉnh trên mảng vòng",
    premium: true,
    difficulty: "hard",
    topics: ["dp", "array", "circular-array"],
    input: [[1, 6, 9, 6, 2], 2],
    names: "[nums, k]",
    statement: bi(
      "Mỗi lần tăng hoặc giảm một số đi 1. Tạo ít nhất k đỉnh cao hơn cả hai hàng xóm trên vòng với ít lần nhất, hoặc trả −1.",
      "Raise or lower one value by 1 per move. Minimize moves to reach k strict peaks on a ring, or return −1.",
    ),
    approach: [
      bi(
        "Hai đỉnh cách nhau một ô có thể cùng hưởng lợi khi hạ ô giữa. Gom các đỉnh cách nhau 2 thành từng đoạn xen kẽ.",
        "Peaks two places apart can share a lowered valley. Group them into alternating runs.",
      ),
      bi(
        "Trên mỗi cạnh, bù phần còn thiếu sau khi trừ phần đã sửa ở đầu chung. Chi phí mới là max(total, prev + need).",
        "Each edge can reuse the previous edit at the shared endpoint. The new cost is max(total, prev + need).",
      ),
      bi(
        "Nếu n > 2k, cắt giữa hai ô không chọn. Mỗi đoạn dài 2t + 1 chứa t đỉnh. DP ghép n − 2k đoạn. Nếu n = 2k, thử hai cách xen kẽ và lấy chi phí lớn hơn của hai đường quanh cùng một đáy.",
        "For n > 2k, cut between two unselected cells. Combine n − 2k runs of length 2t + 1 with t peaks each. For n = 2k, try both parities and take the larger path cost around the same valley.",
      ),
    ],
    time: "O(nk³)",
    space: "O(nk)",
    milestones: [17, 27, 33, 49],
    summary: { cost: 0 },
  },
  4139: {
    title: "Longest Subsequence With Prime Differences I",
    vi: "Dãy con dài nhất có khoảng cách chỉ số nguyên tố",
    difficulty: "easy",
    topics: ["math", "array"],
    input: [12, 5, 10, 13, 15, 6],
    names: "nums",
    statement: bi(
      "Chọn nhiều phần tử nhất theo thứ tự sao cho khoảng cách chỉ số giữa hai lần chọn liên tiếp là số nguyên tố.",
      "Pick as many elements as possible in order, with prime gaps between consecutive indices.",
    ),
    approach: [
      bi(
        "Số nguyên tố nhỏ nhất là 2. Mỗi lần nhảy phải đi ít nhất 2 ô.",
        "The smallest prime is 2. Every jump needs at least two positions.",
      ),
      bi(
        "Chọn các chỉ số 0, 2, 4, … đạt đúng giới hạn. Tính cả ô xuất phát.",
        "Select indices 0, 2, 4, … to reach the bound. Count the starting point too.",
      ),
    ],
    time: "O(1)",
    space: "O(1)",
    milestones: [4, 5],
  },
};

const integer = (x, lo, hi) => Number.isSafeInteger(x) && x >= lo && x <= hi;
const vector = (a, min, max, lo, hi) =>
  Array.isArray(a) && integer(a.length, min, max) && a.every((x) => integer(x, lo, hi));
function validMaze(grid, target) {
  if (!Array.isArray(grid) || !integer(grid.length, 1, 1000) || !vector(grid[0], 1, 1000, 0, 15))
    return false;
  const m = grid.length,
    n = grid[0].length;
  if (m * n > 100000 || !vector(target, 2, 2, 0, 999) || target[0] >= m || target[1] >= n) return false;
  return grid.every(
    (row, r) =>
      vector(row, n, n, 0, 15) &&
      row.every(
        (mask, c) =>
          (!r || !!(mask & 1) === !!(grid[r - 1][c] & 4)) && (!c || !!(mask & 8) === !!(row[c - 1] & 2)),
      ),
  );
}
function parse(id, input) {
  const lesson = lessons[id];
  const invalid = () => {
    throw new RangeError("#" + id + " · " + lesson.names + " · " + JSON.stringify(lesson.input));
  };
  let raw = input;
  if (typeof input === "string") {
    try {
      raw = JSON.parse(input.trim().startsWith("[") ? input : "[" + input + "]");
    } catch {
      invalid();
    }
  }
  const args = lesson.names === "nums" ? [raw] : raw;
  if (!Array.isArray(args) || args.length !== lesson.names.split(",").length || !Array.isArray(args[0]))
    invalid();
  const [a, b, c] = args,
    n = a.length;
  const allowed = {
    4132: () => vector(a, 1, 100000, 1, 1e9) && integer(b, 1, 1e14),
    4133: () => vector(a, 1, 50, -20, 20),
    4134: () => vector(a, 2, 100, 1, 100) && integer(b, 1, 100),
    4135: () => validMaze(a, b),
    4136: () => vector(a, 1, 100000, 1, 1e9),
    4137: () =>
      vector(a, 1, 8, 0, n - 1) &&
      new Set(a).size === n &&
      vector(b, 1, n, 1, n) &&
      new Set(b).size === b.length &&
      vector(c, b.length, b.length, 1, 1e5),
    4138: () => vector(a, 2, 100, -1e9, 1e9) && integer(b, 0, n),
    4139: () => vector(a, 2, 100, 1, 100),
  };
  if (!allowed[id]()) invalid();
  return args;
}

// Recover an example for each matching sum, without adding teaching-only
// variables to the learner's Python implementation.
function mirrorPicks(nums, cut, gap, half, target) {
  function pick(start, end) {
    const ways = Array.from({ length: half + 1 }, () => new Map());
    ways[0].set(0, []);
    for (let i = start; i < end; i++) {
      for (let c = Math.min(half, i - start + 1); c > 0; c--) {
        for (const [sum, path] of ways[c - 1]) {
          const next = sum + nums[i];
          if (!ways[c].has(next)) ways[c].set(next, [...path, i]);
        }
      }
    }
    return ways[half].get(target);
  }
  return [...pick(0, cut), ...pick(cut + gap, nums.length)];
}

// On an alternating path, put the unmet part of each constraint on the
// next endpoint. A lowered valley can thus satisfy two consecutive edges.
function editRun(nums, start, edges, firstPeak = false) {
  const edited = nums.slice(),
    n = nums.length;
  for (let i = 0; i < edges; i++) {
    const a = (start + i) % n,
      b = (a + 1) % n;
    if (Boolean(i % 2) === firstPeak) edited[b] = Math.max(edited[b], edited[a] + 1);
    else edited[b] = Math.min(edited[b], edited[a] - 1);
  }
  return edited;
}
function closedRing(nums, start, answer) {
  // An optimum can leave one vertex untouched. Shift the full ring until
  // some edit is zero, then try that vertex as the beginning of the path.
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    const firstPeak = i % 2 !== start;
    const a = editRun(nums, i, n - 1, firstPeak);
    const last = (i + n - 1) % n;
    a[last] = firstPeak ? Math.min(a[last], a[i] - 1) : Math.max(a[last], a[i] + 1);
    if (a.reduce((s, x, j) => s + Math.abs(x - nums[j]), 0) === answer) return a;
  }
}

function pictures(id, args, answer) {
  const [nums, k] = args;
  const parents = new Map(),
    previous = new Map();
  let plan, nextPlan, winner, swap, reading, original;
  return (event, final, skipped) => {
    const { line, branch, locals } = event;
    const l = { ...event.outer, ...locals };
    const v = { id, line, branch, args, local: l, final, skipped };
    if (final) v.answer = answer;
    if (id === 4132) {
      if (line === 15) swap = [l.i, nums.length - 1];
      if (line === 17) swap = [0, l.i + 1];
      v.swap = swap;
    }
    if (id === 4133) {
      if (line === 7) reading = l["len(tables)"];
      v.reverse = reading === 1;
      if (line === 28 || (line === 27 && branch))
        v.picks = mirrorPicks(nums, l.cut, l.gap, l.half, l.common[0]);
      if (line === 30) v.picks = [0];
    }
    if (id === 4134) {
      if (line === 5) original = l.nums;
      v.source = skipped ? nums : original || l.nums;
    }
    if (id === 4135) {
      if (line === 9) parents.set(String(k), null);
      if (line === 23) parents.set(String(l.cell), [l.r, l.c]);
      v.seen = Array.from(parents.keys());
      if (final && answer > 0 && !skipped) {
        v.route = [l.cell];
        for (let p = [l.r, l.c]; p; p = parents.get(String(p))) v.route.push(p);
      }
    }
    if (id === 4137) {
      if (line === 21) previous.set(String(l.nxt), { before: l.state, fee: l.fee, length: l.length });
      if (final && answer >= 0 && !skipped) {
        v.route = [];
        for (let state = l.goal; previous.has(String(state));) {
          const move = previous.get(String(state));
          v.route.unshift({ ...move, state });
          state = move.before;
        }
      }
    }
    if (id === 4138) {
      if (line === 27 && Math.max(l.clockwise, l.reverse) === l.best)
        winner = closedRing(nums, l.start, l.best);
      if (line === 37) plan = [nums];
      if (line === 39) nextPlan = [];
      if (line === 47) nextPlan[l.used + l.take] = editRun(plan[l.used], l.pos, 2 * l.take);
      if (line === 48) plan = nextPlan;
      if (line === 49 && l.dp[k] === l.best) winner = plan[k];
      if (line === 17 && l.step === 1) v.preview = editRun(nums, l.start, l.j + 1);
      if (line === 33) v.preview = editRun(nums, l.start, 2 * k);
      if (line === 45 || line === 46 || line === 47) v.preview = editRun(plan[l.used], l.pos, 2 * l.take);
      if (line === 27 || line === 49 || (final && !skipped)) v.preview = winner;
    }
    return v;
  };
}

const actions = {
  4132: [
    [3, "Sắp tăng dần", "Sort ascending"],
    [7, "Cộng vào tổng", "Add to the prefix"],
    [8, "So sánh với k", "Compare with k"],
    [15, "Đổi với số lớn nhất", "Swap with the maximum"],
    [17, "Đổi số đầu", "Swap the first value"],
  ],
  4133: [
    [7, "Tạo bảng tổng", "Start a sum table"],
    [13, "Thêm một số", "Include one number"],
    [14, "Lưu các tổng mới", "Save reachable sums"],
    [26, "Tìm tổng chung", "Intersect sums"],
  ],
  4134: [
    [5, "Sao chép hàng", "Copy the row"],
    [8, "So với bên trái", "Check the left"],
    [10, "So với bên phải", "Check the right"],
    [13, "Chốt lượt", "Commit the round"],
  ],
  4135: [
    [9, "Bắt đầu ở đích", "Start at the target"],
    [12, "Lấy ô đầu hàng", "Dequeue a cell"],
    [14, "Kiểm tra cửa", "Check a door"],
    [19, "Đã ra ngoài?", "Outside the grid?"],
    [24, "Thêm vào hàng đợi", "Enqueue a cell"],
  ],
  4136: [
    [13, "Xét cặp đối xứng", "Compare mirror positions"],
    [16, "Cùng nhóm?", "Same group?"],
    [21, "Gộp hai nhóm", "Join groups"],
    [23, "Tính một lần thay", "Count a replacement"],
  ],
  4137: [
    [11, "Lấy chi phí nhỏ nhất", "Pop the lowest cost"],
    [18, "Lật đoạn đầu", "Reverse the prefix"],
    [20, "Đường này rẻ hơn?", "Cheaper path?"],
    [22, "Lưu đường đi", "Queue the route"],
  ],
  4138: [
    [16, "Mức còn thiếu", "Required gap"],
    [17, "Dùng chung một lần chỉnh", "Reuse the shared edit"],
    [33, "Lưu giá từng đoạn", "Save run costs"],
    [47, "Ghép đoạn", "Combine runs"],
    [49, "So sánh điểm cắt", "Compare cuts"],
  ],
  4139: [
    [4, "Chỉ số cuối", "Last index"],
    [5, "Nhảy mỗi lần 2 ô", "Jump by two"],
  ],
};
function build(id, input) {
  const args = parse(id, input),
    lesson = lessons[id],
    code = sources[id];
  const size = id === 4135 ? args[0].length * args[0][0].length : args[0].length;
  if (size > 100) throw new RangeError("#" + id + " · Learn / Debug ≤ 100 · Practice");
  const method = code.match(/def (\w+)\(self/)[1];
  const summary = { ...lesson.summary };
  if (id === 4133) Object.assign(summary, { left: 0, right: 0 });
  const { events, answer, trace } = runTrace({
    code,
    method,
    args,
    engine: "native",
    maxEvents: 1200,
    summarizeLocals: summary,
  });
  const picture = pictures(id, args, answer);
  const lines = code.split("\n");
  const steps = events.map((event, index) => {
    const { line, branch } = event;
    const final = index === events.length - 1,
      skipped = final && trace.truncated;
    const view = picture(event, final, skipped);
    let milestone = lesson.milestones.includes(line);
    if (id === 4133 && line === 27) milestone = branch;
    if (id === 4137 && line === 20) milestone = branch || view.local.paid === 0;
    if (id === 4138 && line === 17) milestone = view.local.start === 0 && view.local.step === 1;
    if (id === 4138 && line === 49) milestone = view.local.dp[args[1]] === view.local.best;
    const title = actions[id].find((a) => a[0] === line);
    const statement = lines[line - 1].trim();
    const vars = Object.entries(view.local).map(([name, value]) => ({
      name,
      value: value?.__pairs__ ? Object.fromEntries(value.__pairs__) : value,
      rawValue: value,
    }));
    return {
      arr: [],
      codeLines: [line],
      codeBlock: 1,
      vars,
      final,
      title: final ? bi("Kết quả", "Result") : title ? bi(title[1], title[2]) : bi(statement, statement),
      note: skipped
        ? bi(
            "Đã lược bớt bước giữa. Kết quả dùng toàn bộ đầu vào.",
            "Middle steps omitted. The result uses the full input.",
          )
        : bi("", ""),
      walkView: { ...view, milestone },
    };
  });
  return { original: input, answer, steps };
}
for (const [key, lesson] of Object.entries(lessons)) {
  const id = Number(key);
  const cap = [4132, 4135, 4136].includes(id) ? " · Learn / Debug ≤ 100" : "";
  const label = lesson.names + cap;
  module.exports[id] = {
    id,
    slug: lesson.title.toLowerCase().replaceAll(" ", "-"),
    title: bi(lesson.title, lesson.title),
    titleVi: bi(lesson.vi, lesson.title),
    difficulty: lesson.difficulty,
    premium: !!lesson.premium,
    category: topic(lesson.topics[0]),
    tags: lesson.topics.slice(1).map(topic),
    inputKind: "string",
    inputLabel: bi(label, label),
    defaultInput: JSON.stringify(lesson.input),
    extraParams: [],
    statement: lesson.statement,
    approach: lesson.approach,
    complexity: {
      time: lesson.time,
      space: lesson.space,
      note:
        lesson.note ||
        bi(
          "Nhiều hơn 1.200 bước, hình chuyển tới kết quả cuối.",
          "After 1,200 steps the replay jumps to the full result.",
        ),
    },
    code: sources[id].split("\n"),
    debugMode: "line-by-line",
    liveArgs: (input) => parse(id, input),
    builder: (input) => build(id, input),
  };
}
