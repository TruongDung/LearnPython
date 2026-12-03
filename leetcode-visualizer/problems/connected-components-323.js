'use strict';

const base = require('./union-find')[323];
const {runTrace} = require('./wasm-picture-trace');
const bi = (vi, en) => ({vi, en});
const copy = value => JSON.parse(JSON.stringify(value));
const SOURCES = {
  1: `class Solution:
    def countComponents(self, n, edges):
        parent = list(range(n))
        size = [1] * n
        components = n

        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x

        for index, (a, b) in enumerate(edges):
            ra = find(a)
            rb = find(b)
            if ra != rb:
                if size[ra] < size[rb]:
                    ra, rb = rb, ra
                parent[rb] = ra
                size[ra] += size[rb]
                components -= 1
        return components`,
  2: `class Solution:
    def countComponents(self, n, edges):
        graph = [[] for _ in range(n)]
        for a, b in edges:
            graph[a].append(b)
            graph[b].append(a)
        visited = [False] * n
        components = 0
        for start in range(n):
            if visited[start]:
                continue
            components += 1
            stack = [start]
            visited[start] = True
            while stack:
                node = stack.pop()
                for nei in graph[node]:
                    if not visited[nei]:
                        visited[nei] = True
                        stack.append(nei)
        return components`,
};

function parse(input, params = {}, live = false) {
  let n = Number(params.n ?? 5), edges = input;
  try {
    if (typeof input === 'string') {
      const raw = input.trim();
      edges = !raw ? [] : raw.startsWith('[') ? JSON.parse(raw)
        : raw.split(';').map(edge => edge.split(',').map(v => v.trim() === '' ? NaN : Number(v)));
    }
    if (Array.isArray(edges) && edges.length === 2 && Number.isInteger(edges[0]) && Array.isArray(edges[1])) {
      [n, edges] = edges;
    }
  } catch (_) {
    throw new TypeError('#323: nhập a,b;a,b hoặc [n,edges] / enter a,b;a,b or [n,edges].');
  }
  const maxN = live ? 100000 : 12, maxE = live ? 200000 : 24;
  if (!Number.isInteger(n) || n < 1 || n > maxN || !Array.isArray(edges) || edges.length > maxE
    || edges.some(edge => !Array.isArray(edge) || edge.length !== 2
      || edge.some(v => !Number.isInteger(v) || v < 0 || v >= n) || edge[0] === edge[1])) {
    throw new RangeError(`#323: 1 ≤ n ≤ ${maxN}, ≤${maxE} cạnh, đỉnh 0…n−1 / edges with vertices 0…n−1.`);
  }
  const keys = edges.map(([a, b]) => `${Math.min(a, b)},${Math.max(a, b)}`);
  if (new Set(keys).size !== keys.length) throw new RangeError('#323: cạnh không trùng nhau / edges must be unique.');
  return [n, copy(edges)];
}

function groupsFrom(parent, labels, n, mode) {
  if (mode === 1 && !parent) return [];
  const groups = new Map();
  for (let node = 0; node < n; node++) {
    let root = mode === 1 ? node : labels[node];
    if (root === null) continue;
    if (mode === 1) while (parent[root] !== root) root = parent[root];
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(node);
  }
  return [...groups].map(([root, members]) => ({root, members, key: members[0]})).sort((a, b) => a.key - b.key);
}

function build(input, params = {}) {
  const args = parse(input, params), [n, edges] = args, mode = Number(params.approach ?? 1);
  if (mode !== 1 && mode !== 2) throw new RangeError('#323: approach = 1 hoặc 2 / approach must be 1 or 2.');
  const code = SOURCES[mode], source = code.split('\n');
  const trace = runTrace({code, method: 'countComponents', args, maxEvents: 30000, failOnTruncate: true});
  const state = {labels: Array(n).fill(null), history: [], merge: null, find: null, update: false, edge: null};
  let previousParent = null, previousScope = null;
  const steps = trace.events.map((event, index) => {
    const x = {...event.outer, ...event.locals}, line = event.line, statement = source[line - 1].trim();
    const final = event.returning && event.scope === 'countComponents';
    let change = null;
    state.update = false;
    if (mode === 1) {
      if (statement === 'for index, (a, b) in enumerate(edges):') {
        state.edge = event.branch ? x.index : null;
        state.merge = null;
        state.find = null;
      }
      if (event.scope === 'find') {
        if (previousScope !== 'find') state.find = {start: x.x, walk: [x.x], root: null};
        if (statement === 'parent[x] = parent[parent[x]]') {
          change = {node: x.x, from: previousParent[x.x], to: x.parent[x.x], kind: 'compress'};
          state.update = change.from !== change.to;
        }
        if (statement === 'x = parent[x]') state.find.walk.push(x.x);
        if (event.returning) state.find.root = event.returned;
      }
      if (statement === 'if ra != rb:' && !event.branch) {
        state.merge = {left: [x.a], right: [x.b], same: true, rootA: x.ra, rootB: x.rb};
        state.history.push({edge: x.index, a: x.a, b: x.b, merged: false, count: x.components, step: index});
        state.update = true;
      }
      if (statement === 'parent[rb] = ra') {
        const before = groupsFrom(previousParent, [], n, 1);
        state.merge = {left: before.find(g => g.root === x.ra).members, right: before.find(g => g.root === x.rb).members, same: false, rootA: x.ra, rootB: x.rb};
        change = {node: x.rb, from: previousParent[x.rb], to: x.ra, kind: 'merge'};
        state.update = true;
      }
      if (statement === 'components -= 1') {
        state.history.push({edge: x.index, a: x.a, b: x.b, merged: true, count: x.components, step: index});
        state.update = true;
      }
    } else {
      if (statement === 'visited[start] = True') {state.labels[x.start] = x.components - 1; state.update = true;}
      if (statement === 'visited[nei] = True') {state.labels[x.nei] = x.components - 1; state.update = true;}
      if (statement === 'while stack:' && !event.branch) {
        state.history.push({start: x.start, members: state.labels.flatMap((group, node) => group === x.components - 1 ? [node] : []), count: x.components, step: index});
        state.update = true;
      }
      if (statement === 'for nei in graph[node]:') {
        state.edge = event.branch ? edges.findIndex(([a, b]) => a === x.node && b === x.nei || b === x.node && a === x.nei) : null;
      }
      if (statement === 'node = stack.pop()') state.edge = null;
    }
    if (final) state.edge = null;
    const groups = groupsFrom(x.parent, state.labels, n, mode);
    previousParent = copy(x.parent ?? null);
    previousScope = event.scope;
    return {
      title: bi(`Dòng ${line} · ${statement}`, `Line ${line} · ${statement}`), note: bi('', ''),
      arr: [], highlight: [], mark: [], codeBlock: mode, codeLines: [line], final,
      vars: Object.entries(event.locals).map(([name, value]) => ({name, value})),
      components323View: {mode, n, edges, line, source: statement, scope: event.scope,
        condition: event.branch, returning: event.returning, returned: event.returned,
        x: copy(x), state: copy(state), change, groups, final, answer: final ? trace.answer : null},
    };
  });
  return {original: [n], answer: trace.answer, steps};
}

module.exports = {323: {
  ...base, code: SOURCES[1].split('\n'), code2: SOURCES[2].split('\n'), codeVi: undefined, codeEn: undefined,
  builder: build, liveArgs: (input, params) => parse(input, params, true),
  debugMode: 'line-by-line', sourceLanguage: 'python', liveEditorDisabled: false, allowEmptyInput: true,
  titleVi: bi('Đếm thành phần liên thông', 'Count connected components'),
  statement: bi('Mỗi nhóm gồm các đỉnh có đường đi tới nhau. Đếm cả đỉnh đứng riêng.', 'Each component contains vertices connected by a path. Count isolated vertices too.'),
  inputLabel: bi('Cạnh a,b;a,b hoặc JSON [n,edges] · n≤12, ≤24 cạnh', 'Edges a,b;a,b or JSON [n,edges] · n≤12, ≤24 edges'),
  extraParams: [
    {key: 'n', type: 'number', label: bi('n · số đỉnh', 'n · vertices'), default: 5, min: 1, max: 12},
    {...base.extraParams[1], options: [
      {value: '1', label: bi('1 · Union-Find', '1 · Union-Find')},
      {value: '2', label: bi('2 · DFS + stack', '2 · DFS + stack')},
    ]},
  ],
  codeLabel: bi('1 · Union-Find', '1 · Union-Find'), code2Label: bi('2 · DFS + stack', '2 · DFS + stack'),
  approach: [bi('Gộp hai nhóm khác nhau → giảm 1. DFS: mỗi lần bắt đầu ở đỉnh chưa thăm → thêm 1.', 'Merge distinct groups → subtract 1. DFS: start from an unseen vertex → add 1.')],
  complexity: {time: 'O((n+E) · α(n))', space: 'O(n)'},
  complexity2: {time: 'O(n+E)', space: 'O(n+E)'},
}};
