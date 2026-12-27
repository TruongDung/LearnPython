"use strict";

const trace = require("../public/visit-all-trace-847");

const code = `from collections import deque

class Solution:
    def shortestPathLength(self, graph):
        n = len(graph)
        if n == 1:
            return 0
        full = (1 << n) - 1
        queue = deque()
        seen = set()
        for u in range(n):
            mask = 1 << u
            queue.append((u, mask, 0))
            seen.add((u, mask))
        while queue:
            u, mask, d = queue.popleft()
            for v in graph[u]:
                nxt = mask | (1 << v)
                if nxt == full:
                    return d + 1
                if (v, nxt) in seen:
                    continue
                seen.add((v, nxt))
                queue.append((v, nxt, d + 1))
        return -1`.split("\n");

const code2 = `class Solution:
    def shortestPathLength(self, graph):
        n = len(graph)
        if n == 1:
            return 0
        INF = float("inf")
        d = [[INF] * n for _ in range(n)]
        for u in range(n):
            d[u][u] = 0
            for v in graph[u]:
                d[u][v] = 1
        for k in range(n):
            for u in range(n):
                for v in range(n):
                    cost = d[u][k] + d[k][v]
                    if cost < d[u][v]:
                        d[u][v] = cost
        full = (1 << n) - 1
        dp = [[INF] * n for _ in range(1 << n)]
        for u in range(n):
            dp[1 << u][u] = 0
        for mask in range(1 << n):
            for u in range(n):
                if dp[mask][u] == INF:
                    continue
                for v in range(n):
                    if mask & (1 << v):
                        continue
                    nxt = mask | (1 << v)
                    cost = dp[mask][u] + d[u][v]
                    if cost < dp[nxt][v]:
                        dp[nxt][v] = cost
        ans = min(dp[full])
        return -1 if ans == INF else ans`.split("\n");

function parseAdjacency(input) {
  const rows = String(input ?? "").split("|").map((row) => row.trim());
  const n = rows.length;
  if (n < 1 || n > 12) throw new Error("Visualizer hỗ trợ graph từ 1 đến 12 nodes");
  return rows.map((row) => {
    if (!row) return [];
    const tokens = row.split(",").map((token) => token.trim());
    if (tokens.some((token) => token === "")) throw new Error("Adjacency row chứa neighbor rỗng");
    const neighbors = tokens.map(Number);
    if (neighbors.some((neighbor) => !Number.isInteger(neighbor) || neighbor < 0 || neighbor >= n)) {
      throw new Error(`Mỗi neighbor phải là số nguyên trong [0, ${n - 1}]`);
    }
    return [...new Set(neighbors)];
  });
}

function builder(input, params = {}) {
  const graph = parseAdjacency(input);
  const run = trace.run(graph, Number(params.approach) === 2 ? 2 : 1);
  // Avoid sending a full copy of the graph for every line in large runs.
  const large = run.total > 1600;
  return {
    adj: graph, answer: run.answer, visitAllReplay: large ? run.total : null,
    steps: large ? [run.step(0), run.step(run.total-1)]
      : Array.from({length:run.total}, (_,i)=>run.step(i)),
  };
}

module.exports = {code, code2, builder, debugMode:"line-by-line", allowEmptyInput:true};
