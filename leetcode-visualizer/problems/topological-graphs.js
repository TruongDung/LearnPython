"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });

const algorithms = {
  210: {
    method: "findOrder",
    build: `    def findOrder(self, numCourses, prerequisites):
        graph = [[] for _ in range(numCourses)]
        indegree = [0] * numCourses

        for course, prereq in prerequisites:
            graph[prereq].append(course)
            indegree[course] += 1`,
    vertices: "range(numCourses)",
    finish: `        if len(order) != numCourses:
            return []
        return order`,
  },
  269: {
    method: "alienOrder",
    build: `    def alienOrder(self, words):
        indegree = {c: 0 for word in words for c in word}
        graph = {c: [] for c in indegree}

        for first, second in zip(words, words[1:]):
            if len(first) > len(second) and first.startswith(second):
                return ""

            for i in range(min(len(first), len(second))):
                a, b = first[i], second[i]
                if a != b:
                    if b not in graph[a]:
                        graph[a].append(b)
                        indegree[b] += 1
                    break`,
    vertices: "indegree",
    finish: `        if len(order) != len(indegree):
            return ""
        return "".join(order)`,
  },
  444: {
    method: "sequenceReconstruction",
    build: `    def sequenceReconstruction(self, nums, sequences):
        graph = {x: set() for x in nums}
        indegree = {x: 0 for x in nums}
        seen = set()

        for seq in sequences:
            seen.update(seq)
            for a, b in zip(seq, seq[1:]):
                if b not in graph[a]:
                    graph[a].add(b)
                    indegree[b] += 1

        if len(seen) != len(nums):
            return False`,
    vertices: "nums",
    finish: `        return order == nums`,
  },
};

function traced(id, liveArgs) {
  const { method, build, vertices, finish } = algorithms[id];
  const code = `from collections import deque


class Solution:
${build}

        queue = deque()
        for node in ${vertices}:
            if indegree[node] == 0:
                queue.append(node)

        order = []
        while queue:
${id === 444 ? "            if len(queue) != 1:\n                return False\n" : ""}            cur = queue.popleft()
            order.append(cur)

            for nxt in graph[cur]:
                indegree[nxt] -= 1
                if indegree[nxt] == 0:
                    queue.append(nxt)

${finish}`.split("\n");

  function builder(input, params) {
    const args = liveArgs(input, params);
    const summarizeLocals = {};
    if (id === 210 && args[0] > 26) Object.assign(summarizeLocals, {indegree: 16, queue: 16, order: 16});
    if (id === 210 && (args[0] > 26 || args[1].length > 48)) Object.assign(summarizeLocals, {prerequisites: 0, graph: 0});
    if (id === 269 && args[0].join("").length > 150) Object.assign(summarizeLocals, {words: 0, graph: 0});
    const { events, answer, trace } = runTrace({
      code: code.join("\n"), method, args, captureFrames: false, maxEvents: 2400, summarizeLocals,
    });
    const steps = events.map(({line, locals, branch}, index) => {
      const source = code[line - 1].trim();
      const final = index === events.length - 1;
      const vars = Object.entries(locals).map(([name, value]) => ({
        name, value: value?.__pairs__ ? Object.fromEntries(value.__pairs__) : value,
      }));
      return {
        title: final ? bi("Kết quả", "Result") : bi(`Dòng ${line}`, `Line ${line}`),
        note: bi("", ""), arr: [], highlight: [], mark: [], vars, codeLines: [line], final,
        topoView: {id, source, line, branch, locals: Object.fromEntries(vars.map(v => [v.name, v.value])),
          ...(index === 0 ? {args, truncated: !!trace?.truncated} : {}), ...(final ? {answer} : {})},
      };
    });
    const original = id === 444 ? {nums: args[0], sequences: args[1]} : args[id === 210 ? 1 : 0];
    return {original, answer, steps};
  }
  return {code, builder, liveArgs, debugMode: "line-by-line"};
}

function parseCourses(input, {n = 4} = {}) {
  n = Number(n);
  const raw = String(input).trim();
  const pairs = Array.isArray(input) ? input : raw.startsWith("[") ? JSON.parse(raw) :
    raw ? raw.split(",").map(pair => pair.trim().split(/\s*-\s*/).map(x => x === "" ? NaN : Number(x))) : [];
  if (!Number.isInteger(n) || n < 1 || n > 2000 || !Array.isArray(pairs) ||
      pairs.some(p => !Array.isArray(p) || p.length !== 2 || p.some(x => !Number.isInteger(x) || x < 0 || x >= n))) {
    throw new RangeError("#210 · 1 ≤ n ≤ 2000 · course-prereq · 0 ≤ course, prereq < n");
  }
  return [n, pairs];
}

function parseWords(input) {
  const raw = String(input).trim();
  const words = Array.isArray(input) ? input : raw.startsWith("[") ? JSON.parse(raw) : raw.split(/[,\s]+/);
  if (!Array.isArray(words) || !words.length || words.some(w => typeof w !== "string" || !/^[a-z]+$/.test(w))) {
    throw new RangeError("#269 · a–z · wrt,wrf,er,ett,rftt");
  }
  return [words];
}

const category = {key: "graph", vi: "Đồ thị", en: "Graph"};
module.exports = {
  210: {
    id: 210, slug: "course-schedule-ii", category, difficulty: "medium",
    title: bi("Course Schedule II", "Course Schedule II"), titleVi: bi("Lịch học II", "Course Schedule II"),
    statement: bi("Xếp đủ các môn theo điều kiện học trước. Có chu trình thì trả về [].",
      "Order all courses after their prerequisites. Return [] for a cycle."),
    inputKind: "string", inputLabel: bi("Môn-môn cần học trước", "Course-prerequisite"),
    defaultInput: "1-0,2-0,3-1,3-2", allowEmptyInput: true,
    extraParams: [{key: "n", label: bi("numCourses", "numCourses"), default: 4, min: 1, max: 2000}],
    approach: [
      bi("Cặp 1-0 tạo mũi tên 0 → 1.", "Pair 1-0 gives the arrow 0 → 1."),
      bi("Học môn có 0 điều kiện còn thiếu.", "Take a course with no unmet prerequisites."),
      bi("Giảm số điều kiện của từng môn kế tiếp.", "Remove one prerequisite from each successor."),
    ],
    complexity: {time: "O(V + E)", space: "O(V + E)"}, ...traced(210, parseCourses),
  },
  269: {
    id: 269, slug: "alien-dictionary", category, difficulty: "hard",
    title: bi("Alien Dictionary", "Alien Dictionary"), titleVi: bi("Từ điển người ngoài hành tinh", "Alien Dictionary"),
    statement: bi("Từ danh sách đã sắp xếp, tìm một bảng chữ cái phù hợp. Trả về \"\" nếu vô lý.",
      "Infer a possible alphabet from the sorted words. Return \"\" if impossible."),
    inputKind: "string", inputLabel: bi("Các từ cách nhau bằng dấu phẩy", "Comma-separated words"),
    defaultInput: "wrt,wrf,er,ett,rftt", extraParams: [],
    approach: [
      bi("So hai từ kề nhau đến chữ khác đầu tiên.", "Compare neighboring words up to the first difference."),
      bi("Từ dài đứng trước tiền tố của nó là sai.", "A word cannot precede its shorter prefix."),
      bi("Lấy lần lượt các chữ không còn mũi tên đi vào.", "Take letters with no incoming arrows."),
    ],
    complexity: {time: "O(S + V + E)", space: "O(V + E)", note: bi("S là tổng số ký tự.", "S counts all characters.")},
    ...traced(269, parseWords),
  },
  traced,
};
