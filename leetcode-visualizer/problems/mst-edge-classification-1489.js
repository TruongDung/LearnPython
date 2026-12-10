'use strict';

const { define } = require('./catalog-lesson');
const bi = (vi, en) => ({ vi, en });
const SOURCE = `class Solution:
    def findCriticalAndPseudoCriticalEdges(self, n, edges):
        order = sorted(range(len(edges)), key=lambda e: edges[e][2])
        def mst(skip=None, force=None):
            parent = list(range(n))
            chosen = []
            weight = 0
            def find(node):
                while node != parent[node]:
                    parent[node] = parent[parent[node]]
                    node = parent[node]
                return node
            scan = order if force is None else [force] + order
            for edge in scan:
                if edge == skip or edge in chosen:
                    continue
                u, v, cost = edges[edge]
                root_u, root_v = find(u), find(v)
                if root_u != root_v:
                    parent[root_u] = root_v
                    chosen.append(edge)
                    weight += cost
                    if len(chosen) == n - 1:
                        break
            return weight if len(chosen) == n - 1 else None
        base = mst()
        critical, pseudo = [], []
        for candidate in range(len(edges)):
            without = mst(skip=candidate)
            if without is None or without > base:
                critical.append(candidate)
                continue
            with_edge = mst(force=candidate)
            if with_edge == base:
                pseudo.append(candidate)
        return [critical, pseudo]`;

function attachMstClassification(lesson) {
  const parse = lesson.liveArgs;
  const read = (input, params) => {
    const [n, edges] = parse(input, params);
    if (!Number.isInteger(n) || n < 1 || n > 12 || edges.length > 30) {
      throw new Error('1489: tối đa 12 đỉnh và 30 cạnh / up to 12 vertices and 30 edges.');
    }
    const adjacency = Array.from({ length: n }, () => []);
    for (const [u, v, weight] of edges) {
      if (u < 0 || u >= n || v < 0 || v >= n || u === v ||
          !Number.isSafeInteger(weight) || Math.abs(weight) > Number.MAX_SAFE_INTEGER / n) {
        throw new Error('1489: cạnh không hợp lệ / invalid edge.');
      }
      adjacency[u].push(v);
      adjacency[v].push(u);
    }
    const seen = new Set([0]);
    for (const u of seen) for (const v of adjacency[u]) seen.add(v);
    if (seen.size < n) throw new Error('1489: đồ thị gốc phải liên thông / the original graph must be connected.');
    return [n, edges];
  };
  const traced = define(1489, lesson.title.en, 'graph', [1, []], [[], []], SOURCE, {
    traceOptions: { maxEvents: 32000 },
  });
  lesson.code = traced.code;
  lesson.liveArgs = read;
  lesson.debugMode = 'line-by-line';
  lesson.approach = [
    bi('Bỏ cạnh → MST nặng hơn hoặc đứt → critical.', 'Remove an edge → heavier or disconnected MST → critical.'),
    bi('Ép cạnh → MST vẫn bằng mốc → pseudo-critical.', 'Force an edge → same MST weight → pseudo-critical.'),
  ];
  lesson.complexity = {
    time: 'O(E² · n)', space: 'O(n + E)',
    note: bi('Sắp xếp một lần, rồi chạy Kruskal cho mỗi phép thử.',
      'Sort once, then run Kruskal for each test.'),
  };
  lesson.builder = (input, params) => {
    const [n, edges] = read(input, params);
    const run = traced.builder(JSON.stringify([n, edges]));
    let baseTree = null, candidate = null, inspected = null;
    let mode = 'base', current = null, without = null, withEdge = null;
    for (const [position, step] of run.steps.entries()) {
      const { source, line, locals, branch, returned } = step.catalogLessonView;
      const code = source.trim();
      let event = 'step';
      if (code.startsWith('for candidate') && branch) {
        candidate = locals.candidate;
        mode = 'remove';
        without = null;
        withEdge = null;
        current = null;
        inspected = null;
        event = 'candidate';
      }
      if (code === 'parent = list(range(n))') {
        current = null;
        inspected = null;
        mode = locals.force !== null ? 'force' : locals.skip !== null ? 'remove' : 'base';
        event = mode;
      }
      if (code.startsWith('for edge in scan') && branch) inspected = locals.edge;
      if (Array.isArray(locals.chosen)) {
        current = { chosen: locals.chosen, weight: locals.weight ?? 0, parent: locals.parent };
      }
      if (code === 'weight += cost') event = 'take';
      if (code.startsWith('return weight')) {
        inspected = null;
        current = { ...current, weight: returned, complete: true };
        if (mode === 'base') baseTree = current;
      }
      if (code === 'without = mst(skip=candidate)') {
        without = { ...current };
        event = 'compareRemove';
      }
      if (code === 'with_edge = mst(force=candidate)') {
        withEdge = { ...current };
        event = 'compareForce';
      }
      if (code.endsWith('.append(candidate)') || (code === 'if with_edge == base:' && !branch)) {
        event = 'classify';
      }
      if (step.final) event = 'done';
      step.mstClassificationView = {
        n, edges: position === 0 ? edges : undefined,
        baseTree, current, mode, candidate, inspected, without, withEdge, event, line,
        critical: locals.critical ?? [], pseudo: locals.pseudo ?? [],
      };
      delete step.catalogLessonView;
      step.vars = step.vars
        .filter(({ name }) => !['self', 'edges', 'scan', 'order'].includes(name))
        .map(({ name, value }) => ({ name, value }));
      const label = {
        base: bi('MST gốc', 'Baseline MST'), remove: bi('Bỏ cạnh', 'Remove edge'), force: bi('Ép cạnh', 'Force edge'),
        candidate: bi('Chọn cạnh', 'Select edge'), take: bi('Cộng trọng số', 'Add edge weight'),
        compareRemove: bi('So sánh khi bỏ', 'Compare removal'), compareForce: bi('So sánh khi ép', 'Compare forced edge'),
        classify: bi('Phân loại cạnh', 'Classify edge'), done: bi('Kết quả', 'Result'),
        step: bi('Kruskal', 'Kruskal'),
      }[event];
      step.title = bi(`Dòng ${line} · ${label.vi}`, `Line ${line} · ${label.en}`);
    }
    return run;
  };
}

module.exports = { attachMstClassification };
