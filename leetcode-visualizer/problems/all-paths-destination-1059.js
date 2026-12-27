"use strict";

const bi = (vi, en) => ({ vi, en });

const { runTrace } = require("./wasm-picture-trace");

const CODE = `class Solution:
    def leadsToDestination(self, n, edges, source, destination):
        graph = [[] for _ in range(n)]
        for u, v in edges:
            graph[u].append(v)

        color = [0] * n

        def dfs(node):
            if not graph[node]:
                return node == destination
            if color[node] == 1:
                return False
            if color[node] == 2:
                return True

            color[node] = 1
            for nxt in graph[node]:
                if not dfs(nxt):
                    return False

            color[node] = 2
            return True

        return dfs(source)`.split("\n");

function parseEdges(input) {
  if (Array.isArray(input)) return input.map((edge) => Array.isArray(edge) ? edge.map(Number) : []);
  if (typeof input !== "string") throw new RangeError("#1059: Enter directed edges such as 0>1, 0>2.");
  if (!input.trim() || input.trim()==="[]") return [];
  return input.split(/[;,]/).map((part) => {
    const match = /^\s*(\d+)\s*(?:->|>|-)\s*(\d+)\s*$/.exec(part);
    return match ? [Number(match[1]), Number(match[2])] : [];
  });
}

function parseInput(input, params = {}) {
  let edgesInput = input;
  if (input && !Array.isArray(input) && typeof input === "object") {
    edgesInput = input.edges;
    params = { ...params, n: input.n ?? params.n, source: input.source ?? params.source, destination: input.destination ?? params.destination };
  }
  const n = Number(params.n ?? 4);
  const source = Number(params.source ?? 0);
  const destination = Number(params.destination ?? Math.max(0, n - 1));
  const edges = parseEdges(edgesInput);
  if (!Number.isInteger(n) || n < 1 || n > 10 || !Number.isInteger(source) || !Number.isInteger(destination)
    || source < 0 || source >= n || destination < 0 || destination >= n
    || edges.length > 24 || edges.some((edge) => edge.length !== 2 || edge.some((node) => !Number.isInteger(node) || node < 0 || node >= n))) {
    throw new RangeError("#1059: Use 1–10 nodes, valid source/destination, and up to 24 directed edges.");
  }
  return { n, edges: edges.map(([u, v]) => [u, v]), source, destination };
}

function liveArgs(input,params) {
  const {n,edges,source,destination} = parseInput(input,params);
  return [n,edges,source,destination];
}

function buildSteps(input,params) {
  const args = liveArgs(input,params);
  const [n,pairs,source,destination] = args;
  const {events,answer} = runTrace({code:CODE.join("\n"),method:"leadsToDestination",args});
  const edges = pairs.map(([u,v],index)=>({u,v,index}));
  let witness = [], failureWitness = [];
  const steps = events.map((event,i)=>{
    const {line,locals:l,outer,frames,branch,returning,returned} = event;
    const text = CODE[line-1].trim();
    const stack = frames.filter(f=>f.name==="dfs").map(f=>f.locals.node);
    const final = i===events.length-1;
    const activeNode = stack.at(-1) ?? null;
    const cycle = text==="return False" && stack.slice(0,-1).includes(activeNode);
    const leaf = text==="return node == destination";
    if (leaf && returned) witness = stack;
    if (returning && !returned && !failureWitness.length) failureWitness = stack;
    const phase = final ? "done" : cycle ? "cycle" : leaf ? "leaf" :
      returning ? returned ? "good":"fail" : text.startsWith("for nxt") && branch ? "branch" :
      text==="color[node] = 1" ? "visit" : "step";
    const color = [...(outer.color ?? Array(n).fill(0))];
    if (returning && !final) color[activeNode]=returned?2:3;
    const [u,v] = phase==="branch" ? [activeNode,l.nxt] : stack.length ? stack.slice(-2) : [l.u,l.v];
    const activeEdge = edges.find(e=>e.u===u && e.v===v) ?? null;
    const vars = Object.entries({...l,color:outer.color,stack}).filter(([,value])=>value!=null).map(([name,value])=>({name,value}));
    const title = final ? bi("Kết quả","Result") : activeNode!=null ? bi(`dfs(${activeNode})`,`dfs(${activeNode})`) : bi("Dựng đồ thị","Build graph");
    return {title,note:bi("",""),arr:[],highlight:[],mark:[],vars,final,codeLines:[line],
      allPathsDestination1059View:{n,source,destination,edges,activeNode,activeEdge,phase,stack,color,
        witness,failureWitness,answer:final?answer:null}};
  });
  return {original:{n,edges:pairs,source,destination},answer,steps};
}

module.exports = { 1059: {
  id: 1059, slug: "all-paths-from-source-lead-to-destination", difficulty: "medium", category: { key: "graph", vi: "Đồ thị", en: "Graph" },
  tags: [{ key: "graph", vi: "Đồ thị", en: "Graph" }, { key: "depth-first-search", vi: "DFS", en: "Depth-First Search" }, { key: "memoization", vi: "Ghi nhớ trạng thái", en: "Memoization" }],
  title: bi("All Paths from Source Lead to Destination", "All Paths from Source Lead to Destination"),
  titleVi: bi("Mọi đường từ nguồn có tới đích?", "Do all source paths reach the destination?"),
  statement: bi("Kiểm tra mọi đường đi bắt đầu từ source có kết thúc ở destination không.", "Check whether every path starting at source ends at destination."),
  allowEmptyInput: true, defaultInput: "0>1,0>2,1>3,2>3", inputKind: "string", inputLabel: bi("cạnh có hướng · u>v", "directed edges · u>v"),
  extraParams: [{ key: "n", label: bi("n · số nút (0…n−1)", "n · nodes (0…n−1)"), default: 4, min: 1, max: 10 }, { key: "source", label: bi("source", "source"), default: 0, min: 0, max: 9 }, { key: "destination", label: bi("destination", "destination"), default: 3, min: 0, max: 9 }],
  debugMode: "line-by-line",
  approach: [bi("DFS đánh dấu nút đang thăm và đã xác minh.", "DFS marks nodes as visiting or verified."), bi("Ngõ cụt sai đích hoặc cạnh quay lại đang thăm thì thất bại.", "A wrong dead end or a back edge means failure.")],
  complexity: { time: "O(V + E)", space: "O(V + E)", note: bi("Tối đa 10 nút để sơ đồ DFS luôn rõ.", "Limited to 10 nodes so the DFS graph stays readable.") },
  code: CODE, builder: buildSteps, liveArgs,
} };
