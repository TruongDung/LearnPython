'use strict';

const base = require('./guided-2000-3000')[2097];
const { runTrace } = require('./wasm-picture-trace');
const bi = (vi, en) => ({ vi, en });
const clone = value => JSON.parse(JSON.stringify(value));
const code = `class Solution:
    def validArrangement(self, pairs):
        graph = {}
        balance = {}

        for u, v in pairs:
            graph.setdefault(u, []).append(v)
            balance[u] = balance.get(u, 0) + 1
            balance[v] = balance.get(v, 0) - 1

        start = pairs[0][0]
        for node in balance:
            if balance[node] == 1:
                start = node
                break

        stack = [start]
        path = []
        while stack:
            u = stack[-1]
            if graph.get(u):
                v = graph[u].pop()
                stack.append(v)
            else:
                path.append(stack.pop())

        path.reverse()
        answer = []
        for i in range(len(path) - 1):
            answer.append([path[i], path[i + 1]])
        return answer`.split('\n');

function parse(input, live = false) {
  const fail = () => { throw new RangeError('#2097: nhập pairs hoặc [pairs], ' + (live ? '1–100000' : '1–12') + ' cạnh khác nhau [u,v], 0 ≤ u,v ≤ 10^9, u ≠ v; phải ghép được đường đi / distinct directed edges forming one valid arrangement.'); };
  let pairs = input;
  try { if (typeof pairs === 'string') pairs = JSON.parse(pairs); } catch (_) { fail(); }
  if (Array.isArray(pairs) && pairs.length === 1 && Array.isArray(pairs[0]?.[0])) pairs = pairs[0];
  if (!Array.isArray(pairs) || !pairs.length || pairs.length > (live ? 100000 : 12)) fail();
  const balance = new Map(), neighbors = new Map(), seen = new Set();
  for (const pair of pairs) {
    if (!Array.isArray(pair) || pair.length !== 2 || pair.some(n => !Number.isInteger(n) || n < 0 || n > 1e9) || pair[0] === pair[1]) fail();
    const [u, v] = pair, key = u + ',' + v;
    if (seen.has(key)) fail();
    seen.add(key);
    balance.set(u, (balance.get(u) || 0) + 1);
    balance.set(v, (balance.get(v) || 0) - 1);
    if (!neighbors.has(u)) neighbors.set(u, []);
    if (!neighbors.has(v)) neighbors.set(v, []);
    neighbors.get(u).push(v);
    neighbors.get(v).push(u);
  }
  let plus = 0, minus = 0;
  for (const delta of balance.values()) {
    if (Math.abs(delta) > 1) fail();
    if (delta === 1) plus++;
    if (delta === -1) minus++;
  }
  if (!((plus === 0 && minus === 0) || (plus === 1 && minus === 1))) fail();
  const queue = [pairs[0][0]], reached = new Set(queue);
  for (let head = 0; head < queue.length; head++) for (const v of neighbors.get(queue[head])) if (!reached.has(v)) { reached.add(v); queue.push(v); }
  if (reached.size !== neighbors.size) fail();
  return pairs.map(pair => pair.slice());
}

function builder(input) {
  const pairs = parse(input), nodes = [...new Set(pairs.flat())];
  const native = runTrace({ code: code.join('\n'), method: 'validArrangement', args: [pairs], maxEvents: 2000, failOnTruncate: true });
  const byPair = new Map(pairs.map(([u, v], id) => [u + ',' + v, id]));
  const state = { built: [], used: [], closed: [], edgeStack: [], history: [], activeEdge: null, reversed: false };
  const steps = native.events.map((event, index) => {
    const x = event.locals, line = event.line, source = code[line - 1].trim(), final = event.returning;
    let action = null;
    if (source === 'for u, v in pairs:' && event.branch) state.activeEdge = byPair.get(x.u + ',' + x.v);
    if (source === 'graph.setdefault(u, []).append(v)') {
      state.activeEdge = byPair.get(x.u + ',' + x.v);
      state.built.push(state.activeEdge);
      action = 'build';
    }
    if (source === 'start = pairs[0][0]') state.activeEdge = null;
    if (source === 'stack = [start]') { state.edgeStack = [null]; state.activeEdge = null; }
    if (source === 'v = graph[u].pop()') {
      state.activeEdge = byPair.get(x.u + ',' + x.v);
      state.used.push(state.activeEdge);
      action = 'take';
    }
    if (source === 'stack.append(v)') state.edgeStack.push(state.activeEdge);
    if (source === 'path.append(stack.pop())') {
      state.activeEdge = state.edgeStack.pop();
      if (state.activeEdge !== null) state.closed.push(state.activeEdge);
      action = 'backtrack';
    }
    if (source === 'path.reverse()') { state.reversed = true; state.activeEdge = null; action = 'reverse'; }
    if (source.startsWith('answer.append(')) { state.activeEdge = byPair.get(x.path[x.i] + ',' + x.path[x.i + 1]); action = 'answer'; }
    if (action) state.history.push({ action, edge: state.activeEdge, node: action === 'backtrack' ? x.path.at(-1) : null, step: index });
    const phase = line < 11 ? 'build' : line < 17 ? 'start' : line < 27 ? 'walk' : line === 27 ? 'reverse' : 'answer';
    return {
      arr: [], highlight: [], mark: [], codeLines: [line], final,
      title: bi('Dòng ' + line + ' · ' + source, 'Line ' + line + ' · ' + source),
      note: bi('', ''), vars: Object.entries(x).map(([name, value]) => ({ name, value })),
      arrangement2097View: { pairs, nodes, x: clone(x), line, source, scope: event.scope, condition: event.branch, phase, action, state: clone(state), final, answer: final ? native.answer : null }
    };
  });
  return { original: pairs, answer: native.answer, steps };
}

module.exports = { 2097: {
  ...base, __catalog: undefined, code, codeVi: undefined, codeEn: undefined, builder,
  liveArgs: input => [parse(input, true)], sourceLanguage: 'python', debugMode: 'line-by-line', liveEditorDisabled: false,
  inputKind: 'string', defaultInput: '[[1,2],[1,3],[2,1]]', extraParams: [],
  titleVi: bi('Ghép các cặp thành một đường đi', 'Join every pair into one trail'),
  inputLabel: bi('pairs hoặc [pairs] · 1–12 cạnh có hướng', 'pairs or [pairs] · 1–12 directed edges'),
  statement: bi('Ghép mọi cặp đúng một lần: cuối cặp trước = đầu cặp sau.', 'Use every pair exactly once: the previous end equals the next start.'),
  approach: [bi('Chọn đầu có out − in = 1; đi bằng stack. Hết cạnh → thu nút; đảo path rồi ghép cặp.', 'Start where out − in = 1; walk with a stack. At a dead end, collect nodes; reverse path and join pairs.')],
  complexity: { time: 'O(E + V)', space: 'O(E + V)' },
  tags: [{ key: 'eulerian-path', vi: 'Đường đi Euler', en: 'Eulerian Path' }, { key: 'stack', vi: 'Ngăn xếp', en: 'Stack' }, { key: 'dfs', vi: 'DFS', en: 'DFS' }]
} };
