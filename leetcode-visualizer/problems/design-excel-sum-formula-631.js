"use strict";

const bi = (vi, en) => ({ vi, en });
const COLS = "ABCDEFGH";

const { runTrace } = require("./wasm-picture-trace");

const CODE = `from collections import Counter


class Excel:
    def __init__(self, height, width):
        self.values = {}
        self.formulas = {}

    def set(self, row, column, val):
        cell = column + str(row)
        self.formulas.pop(cell, None)
        self.values[cell] = val

    def get(self, row, column):
        cell = column + str(row)
        return self.evaluate(cell, {})

    def sum(self, row, column, numbers):
        cell = column + str(row)
        counts = Counter()

        for ref in numbers:
            first, _, last = ref.partition(":")
            last = last or first
            top = int(first[1:])
            bottom = int(last[1:])

            for r in range(top, bottom + 1):
                for c in range(ord(first[0]), ord(last[0]) + 1):
                    src = chr(c) + str(r)
                    counts[src] += 1

        self.formulas[cell] = counts
        return self.evaluate(cell, {})

    def evaluate(self, cell, memo):
        if cell in memo:
            return memo[cell]

        if cell not in self.formulas:
            memo[cell] = self.values.get(cell, 0)
            return memo[cell]

        total = 0
        for src, count in self.formulas[cell].items():
            value = self.evaluate(src, memo)
            total += value * count

        memo[cell] = total
        return total`.split("\n");

function parseCell(text, height, width) {
  const match = /^([A-H])([1-8])$/i.exec(String(text).trim());
  if (!match) throw new RangeError(`#631: Invalid cell ${text}. Use A1–H8.`);
  const col = COLS.indexOf(match[1].toUpperCase()); const row = Number(match[2]);
  if (row > height || col >= width) throw new RangeError(`#631: Cell ${text} is outside the ${height}×${COLS[width - 1]} sheet.`);
  return `${COLS[col]}${row}`;
}

function parseRef(text, height, width) {
  const parts = String(text).trim().split(":");
  if (parts.length > 2) throw new RangeError(`#631: Invalid range ${text}.`);
  const from = parseCell(parts[0], height, width);
  const to = parseCell(parts[1] ?? parts[0], height, width);
  const colA = COLS.indexOf(from[0]); const rowA = Number(from.slice(1));
  const colB = COLS.indexOf(to[0]); const rowB = Number(to.slice(1));
  const refs = [];
  for (let r = Math.min(rowA, rowB); r <= Math.max(rowA, rowB); r++) {
    for (let c = Math.min(colA, colB); c <= Math.max(colA, colB); c++) refs.push(`${COLS[c]}${r}`);
  }
  return refs;
}

function parseOperations(input, height, width) {
  if (Array.isArray(input)) input = input.join(";");
  if (typeof input !== "string" || !input.trim()) throw new RangeError("#631: Enter operations separated by ;.");
  const dependencies = new Map();
  const operations = input.split(";").map((part) => part.trim()).filter(Boolean).map((text) => {
    let match = /^set\s*\(\s*([A-H]\d+)\s*,\s*(-?\d+)\s*\)$/i.exec(text);
    if (match) {
      const cell = parseCell(match[1],height,width);
      const value = Number(match[2]);
      if (!Number.isSafeInteger(value)) throw new RangeError("#631: SET needs a safe integer.");
      dependencies.delete(cell);
      return {type:"set",cell,value,text};
    }
    match = /^get\s*\(\s*([A-H]\d+)\s*\)$/i.exec(text);
    if (match) return { type: "get", cell: parseCell(match[1], height, width), text };
    match = /^sum\s*\(\s*([A-H]\d+)\s*,\s*(.+)\)$/i.exec(text);
    if (match) {
      const cell = parseCell(match[1], height, width);
      const ranges = match[2].split(",").map(ref=>parseRef(ref,height,width));
      // Validate the current dependency graph before running recursive Python.
      const pending = new Set(ranges.flat());
      dependencies.set(cell,[...pending]);
      for (const src of pending) {
        if (src===cell) throw new RangeError(`#631: Circular formula at ${cell}.`);
        for (const next of dependencies.get(src) || []) pending.add(next);
      }
      const refs = ranges.map(range=>range.length===1 ? range[0] : `${range[0]}:${range.at(-1)}`);
      return { type: "sum", cell, refs, text };
    }
    throw new RangeError(`#631: Invalid operation: ${text}. Use Set(A1,2), Sum(B1,A1:A2), or Get(B1).`);
  });
  if (!operations.length || operations.length > 12) throw new RangeError("#631: Use 1–12 operations for a readable trace.");
  return operations;
}

function parseInput(input, params = {}) {
  const height = Number(params.H ?? input?.H ?? 4);
  const widthRaw = String(params.W ?? input?.W ?? "D").trim().toUpperCase();
  const width = COLS.indexOf(widthRaw) + 1;
  const operationsInput = input && typeof input === "object" && !Array.isArray(input)
    ? (input.operations ?? input.ops ?? "") : input;
  if (!Number.isInteger(height) || height < 1 || height > 8 || widthRaw.length !== 1 || width < 1 || width > 8) {
    throw new RangeError("#631: Set H from 1–8 and W to a column letter A–H.");
  }
  return { height, width, operations: parseOperations(operationsInput, height, width) };
}

function design({height, width, operations}) {
  return {
    className: "Excel", constructorArgs: [height, COLS[width-1]],
    operations: operations.map(({type,cell,value,refs}) => {
      const args = [Number(cell.slice(1)),cell[0]];
      if (type === "set") args.push(value);
      if (type === "sum") args.push(refs);
      return {name:type,args};
    }),
  };
}

function buildSteps(input,params) {
  const sheet = parseInput(input,params);
  const live = design(sheet);
  const {events} = runTrace({
    code: CODE.join("\n")+"\n\nSolution = Excel",
    constructorArgs: live.constructorArgs, method: "get", args: [],
    calls: live.operations.map(({name,args})=>({method:name,args})),
    captureFrames: false, maxEvents: 12000, failOnTruncate: true,
  });
  const outputs = [], stack = [];
  let current = -1;
  const steps = events.map((event,index) => {
    const {line,scope,locals,returning,returned,branch} = event;
    const source = CODE[line-1].trim();
    if (source === "cell = column + str(row)") current++;
    const op = sheet.operations[current];
    if (source === "if cell in memo:") stack.push(locals.cell);
    const complete = returning && ["sum","get","set"].includes(scope);
    if (complete && scope !== "set") outputs.push({type:scope,cell:op.cell,value:returned});
    const view = {
      current, line, scope, source, branch, returning, complete, stack:[...stack],
      ...(index===0 ? {sheet} : {}), ...(returning ? {returned} : {}),
    };
    if (scope==="evaluate" && returning) stack.pop();
    const vars = Object.entries(locals).filter(([key])=>key!=="_").map(([name,value])=>({name,value}));
    if (returning && returned!=null) vars.push({name:"return",value:returned});
    const title = op ? op.text : `Excel(${sheet.height}, "${live.constructorArgs[1]}")`;
    return {
      title:bi(title,title), note:bi("",""), vars, excel631View:view,
      codeLines:[line], arr:[], mark:[], highlight:[], final:index===events.length-1,
    };
  });
  return {original:sheet.operations.map(op=>op.text),answer:outputs,steps};
}

module.exports = { 631: {
  id: 631, premium: true, slug: "design-excel-sum-formula", difficulty: "hard", category: { key: "design", vi: "Thiết kế cấu trúc dữ liệu", en: "Design" },
  tags: [{ key: "design", vi: "Thiết kế", en: "Design" }, { key: "hash-table", vi: "Bảng băm", en: "Hash Table" }, { key: "graph", vi: "Đồ thị phụ thuộc", en: "Dependency Graph" }],
  title: bi("Design Excel Sum Formula", "Design Excel Sum Formula"), titleVi: bi("Thiết kế công thức SUM trong Excel", "Design Excel SUM formulas"),
  statement: bi("Đặt giá trị vào ô, cộng các ô tham chiếu và xem công thức cập nhật.", "Set cell values, sum referenced cells, and watch formulas update."),
  defaultInput: "Set(A1,2); Set(A2,3); Sum(B1,A1:A2); Get(B1); Set(A2,5); Get(B1)", inputKind: "string",
  inputLabel: bi("lệnh cách nhau bằng ;", "operations separated by ;"),
  extraParams: [{ key: "H", type: "number", label: bi("H · số hàng (1–8)", "H · rows (1–8)"), default: 4, min: 1, max: 8 }, { key: "W", type: "string", label: bi("W · cột cuối (A–H)", "W · last column (A–H)"), default: "D" }],
  debugMode: "line-by-line",
  approach: [bi("SET lưu số. SUM lưu địa chỉ ô.", "SET stores a value. SUM stores references."), bi("GET đọc lại từng ô nguồn và nhân với số lần xuất hiện.", "GET reads each source and multiplies by its count.")],
  complexity: { time: "O(cells + references)", space: "O(cells + references)", note: bi("Mỗi lần đọc chỉ tính mỗi ô một lần. Bảng tối đa 8×8.", "Each read evaluates a cell once. The sheet supports up to 8×8.") },
  code: CODE, builder: buildSteps, prepareLiveDesign: (input, params) => design(parseInput(input, params)),
} };
