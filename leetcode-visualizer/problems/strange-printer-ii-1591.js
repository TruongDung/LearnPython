"use strict";

const bi = (vi, en) => ({ vi, en });
const { runTrace } = require("./wasm-picture-trace");
const CODE = `from collections import deque


class Solution:
    def isPrintable(self, grid):
        boxes = {}
        for r, row in enumerate(grid):
            for c, color in enumerate(row):
                if color not in boxes:
                    boxes[color] = [r, r, c, c]
                box = boxes[color]
                box[1] = r
                box[2] = min(box[2], c)
                box[3] = max(box[3], c)

        graph = {color: set() for color in boxes}
        indegree = {color: 0 for color in boxes}

        for color, (top, bottom, left, right) in boxes.items():
            for r in range(top, bottom + 1):
                for c in range(left, right + 1):
                    other = grid[r][c]
                    if other != color and other not in graph[color]:
                        graph[color].add(other)
                        indegree[other] += 1

        queue = deque(c for c in boxes if indegree[c] == 0)
        order = []

        while queue:
            color = queue.popleft()
            order.append(color)
            for nxt in graph[color]:
                indegree[nxt] -= 1
                if indegree[nxt] == 0:
                    queue.append(nxt)

        return len(order) == len(boxes)`.split("\n");

function parseGrid(input) {
  let grid;
  if (Array.isArray(input)) grid = input.map((row) => Array.isArray(row) ? row.map(Number) : []);
  else if (input && typeof input === "object") grid = input.grid;
  else if (typeof input === "string") {
    const source = input.trim();
    try { if (source.startsWith("[")) grid = JSON.parse(source); } catch (_) { /* parse the compact row format below */ }
    if (!grid) grid = source.split(/[;\n]+/).filter(Boolean).map((row) => row.split(/[\s,]+/).filter(Boolean).map(Number));
  }
  if (!Array.isArray(grid) || grid.length < 1 || grid.length > 8 || !Array.isArray(grid[0]) || grid[0].length < 1 || grid[0].length > 8
    || grid.some((row) => !Array.isArray(row) || row.length !== grid[0].length || row.some((color) => !Number.isInteger(color) || color < 1 || color > 60))
    || new Set(grid.flat()).size > 10) {
    throw new RangeError("#1591: Enter a 1–8 × 1–8 grid, use colors 1–60, and use at most 10 different colors (rows separated by ;, cells by ,).");
  }
  return grid.map((row) => [...row]);
}

function buildSteps(input) {
  const grid = parseGrid(input);
  const {events,answer} = runTrace({
    code:CODE.join("\n"),method:"isPrintable",args:[grid],captureFrames:false,
    summarizeLocals:{grid:0},
  });
  const steps = events.map(({line,locals,branch},index)=>{
    const source = CODE[line-1].trim();
    const final = index===events.length-1;
    const l = Object.fromEntries(Object.entries(locals).map(([name,val])=>[
      name,val?.__pairs__ ? Object.fromEntries(val.__pairs__) : val,
    ]));
    const boxes = Object.fromEntries(Object.entries(l.boxes).map(([color,[top,bottom,left,right]])=>
      [color,{top,bottom,left,right}]));
    const {graph={},indegree={},queue=[],order=[]} = l;
    const edges = Object.entries(graph).flatMap(([from,list])=>list.map(to=>({
      from:Number(from),to,status:order.includes(Number(from))?"done":"pending",
    })));
    const phase = final ? "result" : source==="order.append(color)" ? "print" :
      source.startsWith("indegree[other]") ? "edge" : source.startsWith("for color, (top") && branch ?
      "box" : source.startsWith("queue =") ? "ready" : "step";
    const activeColor = final || branch===false && source.startsWith("for ") ? null : l.color ?? null;
    const scanning = source.startsWith("for c") || source.startsWith("box") || source.startsWith("if color") ||
      source.includes("other") || source.startsWith("if other");
    const activeCell = scanning && l.c!=null && activeColor!=null && phase!=="box" ? {r:l.r,c:l.c} : null;
    const title = final ? bi("Kết quả","Result") : activeColor==null ?
      bi(`Dòng ${line}`,`Line ${line}`) : bi(`Màu ${activeColor}`,`Color ${activeColor}`);
    return {title,note:bi("",""),arr:[],mark:[],highlight:[],codeLines:[line],final,
      vars:Object.entries(l).map(([name,value])=>({name,value})),
      strangePrinterII1591View:{grid,h:grid.length,w:grid[0].length,boxes,graph,indegree,edges,
        phase,activeColor,activeCell,queue,order,answer:final ? answer : null}};
  });
  return {original:grid,answer,steps};
}

module.exports = { 1591: {
  id: 1591, slug: "strange-printer-ii", difficulty: "hard", category: { key: "graph", vi: "Đồ thị", en: "Graph" },
  tags: [{ key: "graph", vi: "Đồ thị", en: "Graph" }, { key: "topological-sort", vi: "Sắp xếp topo", en: "Topological Sort" }],
  title: bi("Strange Printer II", "Strange Printer II"), titleVi: bi("Máy in lạ II", "Strange Printer II"),
  statement: bi("Mỗi lượt tô một khung chữ nhật bằng một màu. Có thể tạo ra bảng màu này không?", "Each turn paints one color in a rectangle. Can the target picture be printed?"),
  defaultInput: "1,1,1,1;1,2,2,1;1,2,2,1", inputKind: "string", inputLabel: bi("bảng màu · hàng cách nhau ;", "color grid · rows separated by ;"),
  debugMode: "line-by-line", approach: [bi("Tìm khung nhỏ nhất của mỗi màu.", "Find the smallest box for every color."), bi("Nếu khung màu A che ô màu B, thì A phải in trước B.", "If A's box covers a B cell, print A before B."), bi("Chu trình nghĩa là không có thứ tự in hợp lệ.", "A cycle means no valid print order exists.")],
  complexity: { time: "O(C × H × W)", space: "O(C²)", note: bi("Giới hạn minh họa: 8×8, tối đa 10 màu.", "Visualization limit: 8×8, up to 10 colors.") },
  code: CODE, builder: buildSteps, liveArgs: (input) => [parseGrid(input)],
} };
