"use strict";
const {runTrace} = require("./wasm-picture-trace");

const code = `class Solution:
    def cloneGraph(self, node):
        if not node:
            return None

        visited = {}

        def dfs(curr):
            if curr in visited:
                return visited[curr]

            clone = Node(curr.val)
            visited[curr] = clone

            for nei in curr.neighbors:
                copy = dfs(nei)
                clone.neighbors.append(copy)

            return clone

        return dfs(node)`.split("\n");

// Node is supplied by the judge. Distinct representations keep references readable in the debugger.
const prelude = `class Node:
    def __init__(self, val, original=False):
        self.val = val
        self.original = original
        self.neighbors = []

    def __repr__(self):
        return str(self.val) + ("" if self.original else "'")

def _viz_args(args):
    n, edges, start = args
    nodes = {i: Node(i, True) for i in range(1, n + 1)}
    for u, v in edges:
        nodes[u].neighbors.append(nodes[v])
        nodes[v].neighbors.append(nodes[u])
    return [nodes.get(start)]

def _viz_answer(root):
    pending = [root] if root else []
    graph = {}
    for node in pending:
        if node.val not in graph:
            graph[node.val] = sorted(x.val for x in node.neighbors)
            pending.extend(node.neighbors)
    return [graph[i] for i in sorted(graph)]`;

function liveArgs(input,{n=4,start=1}={}) {
  n=Number(n);
  start=Number(start);
  const raw = String(input??"").trim();
  const edges = Array.isArray(input) ? input : !raw ? [] : raw.startsWith("[") ? JSON.parse(raw) :
    raw.split(";").filter(x=>x.trim()).map(pair=>pair.split(",").map(Number));
  const valid = x=>Number.isInteger(x) && x>=1 && x<=n;
  if (!Number.isInteger(n) || n<0 || n>100 || n && !valid(start) || !Array.isArray(edges) ||
      edges.some(e=>!Array.isArray(e) || e.length!==2 || !e.every(valid) || e[0]===e[1])) {
    throw new RangeError("#133 · 0 ≤ n ≤ 100 · 1 ≤ start, u, v ≤ n");
  }
  const unique = [...new Map(edges.map(e=>[[...e].sort().join(),e])).values()];
  const seen = new Set(n ? [start] : []);
  for (const u of seen) for (const [a,b] of unique) {
    if (u===a) seen.add(b);
    if (u===b) seen.add(a);
  }
  if (seen.size!==n) throw new RangeError("#133: Use a connected graph.");
  return [{__viz_type:"graph_node",n,edges:unique,start}];
}

function builder(input,params) {
  const [{n,edges,start}] = liveArgs(input,params);
  const {events,answer} = runTrace({
    code:code.join("\n"),method:"cloneGraph",prelude,args:[n,edges,start],
    captureFrames:false,summarizeLocals:{visited:0},maxEvents:10000,failOnTruncate:true,
  });
  const steps = events.map(({line,locals,branch},index)=>{
    const source = code[line-1].trim();
    const final = index===events.length-1;
    const event = final?"result":source.startsWith("clone =")?"create":source.startsWith("visited[")?"save":
      source.startsWith("return visited")?"reuse":source.includes(".append")?"link":"step";
    const vars = Object.entries(locals).map(([name,value])=>({name,value}));
    return {title:{vi:`Dòng ${line}`,en:`Line ${line}`},note:{vi:"",en:""},arr:[],mark:[],highlight:[],
      vars,final,codeLines:[line],clone133View:{event,branch,curr:Number(locals.curr)||null,nei:Number(locals.nei)||null,
        ...(index===0?{n,edges,start}:{})}};
  });
  return {original:{n,edges,start},n,edges,start,answer,steps};
}
module.exports={code,builder,liveArgs,allowEmptyInput:true,debugMode:"line-by-line"};
