"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { spawnSync } = require("node:child_process");
const { test } = require("node:test");
const { SUPPORTED } = require("../problems");

const problem = SUPPORTED[542];

function render(steps, step, language = "vi") {
  const treeView = { innerHTML: "", querySelectorAll: () => [] };
  const context = {
    lang: language,
    steps,
    stepIndex: steps.indexOf(step),
    $: id => {
      assert.equal(id, "treeView");
      return treeView;
    },
    pick: value => typeof value === "object" ? value[language] : value,
    escapeHtml: value => String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;",
    })[char]),
  };
  vm.createContext(context);
  for (const file of ["picture-replay-controls.js", "renderer-requested-visualizations.js"]) {
    vm.runInContext(fs.readFileSync(require.resolve("../public/" + file), "utf8"), context);
  }
  context.renderMatrix542View(step);
  return treeView.innerHTML;
}

test("542 returns the nearest-zero distance for representative matrices", () => {
  const cases = [
    [problem.defaultInput, [[0, 0, 0], [0, 1, 0], [1, 2, 1]]],
    ["0", [[0]]],
    ["0,0|0,0", [[0, 0], [0, 0]]],
    ["1,1,1|1,0,1|1,1,1", [[2, 1, 2], [1, 0, 1], [2, 1, 2]]],
    ["0,1,1,1", [[0, 1, 2, 3]]],
    ["1,1,1|0,1,1", [[1, 2, 3], [0, 1, 2]]],
  ];
  for (const [input, expected] of cases) assert.deepEqual(problem.builder(input).answer, expected);
});

test("542 trace follows one executable line and exposes source, wave, and result scenes", () => {
  const run = problem.builder(problem.defaultInput);
  const operations = new Set(run.steps.map(step => step.matrix542View?.operation));
  for (const operation of ["source-check", "source-enqueue", "dequeue", "neighbor-check", "distance-update", "neighbor-enqueue", "return"]) {
    assert.ok(operations.has(operation), operation);
  }
  for (const step of run.steps) {
    assert.equal(step.codeLines.length, 1);
    assert.ok(problem.code[step.codeLines[0] - 1]?.trim());
    assert.ok(step.matrix542View);
  }
  assert.deepEqual(run.steps[0].matrix542View.waves, []);
  const final = run.steps.at(-1).matrix542View;
  assert.equal(final.phase, "result");
  assert.equal(final.knownCount, final.totalCells);
  assert.equal(final.neighbor, null);
  assert.deepEqual(final.waves.map(wave => [wave.distance, wave.reached]), [[0, 5], [1, 3], [2, 1]]);
});

test("542 locks every newly discovered distance to current distance plus one", () => {
  const updates = problem.builder(problem.defaultInput).steps.filter(step => step.matrix542View.operation === "distance-update");
  assert.ok(updates.length > 0);
  for (const step of updates) {
    const view = step.matrix542View;
    const [or, oc] = view.origin;
    const [nr, nc] = view.neighbor;
    assert.equal(view.cells[nr][nc].distance, view.cells[or][oc].distance + 1);
    assert.deepEqual(view.discovered, view.neighbor);
    assert.deepEqual(view.route[0], view.neighbor);
    assert.deepEqual(view.route[1], view.origin);
    assert.equal(view.route.length, view.cells[nr][nc].distance + 1);
    assert.ok(view.cells[view.route.at(-1)[0]][view.route.at(-1)[1]].isSource);
    for (let i = 1; i < view.route.length; i++) {
      const [r, c] = view.route[i - 1];
      const [prevRow, prevCol] = view.route[i];
      assert.equal(Math.abs(r - prevRow) + Math.abs(c - prevCol), 1);
      assert.equal(view.cells[r][c].distance, view.cells[prevRow][prevCol].distance + 1);
    }
  }
});

test("542 displayed Python agrees with the visualizer", () => {
  const inputs = [problem.defaultInput, "0", "0,0|0,0", "1,1,1|1,0,1|1,1,1", "0,1,1,1", "1,1,1|0,1,1"];
  const payload = inputs.map(input => {
    const matrix = input.split("|").map(row => row.split(",").map(Number));
    return [matrix, problem.builder(input).answer];
  });
  const source = `${problem.code.join("\n")}\nimport json, sys\nfor matrix, expected in json.load(sys.stdin):\n    assert Solution().updateMatrix(matrix) == expected`;
  const execution = spawnSync("python3", ["-c", source], { encoding: "utf8", input: JSON.stringify(payload) });
  assert.equal(execution.status, 0, execution.stderr);
});

test("542 renderer is picture-first and bilingual", () => {
  const run = problem.builder(problem.defaultInput);
  const frames = [
    run.steps.find(step => step.matrix542View.operation === "source-enqueue"),
    run.steps.find(step => step.matrix542View.operation === "distance-update"),
    run.steps.at(-1),
  ];
  for (const language of ["vi", "en"]) {
    for (const frame of frames) {
      const html = render(run.steps, frame, language);
      assert.match(html, /m542-viz/);
      assert.equal((html.match(/m542-grid/g) || []).length, 2);
      assert.match(html, /m542-waves/);
      assert.match(html, /m542-grid/);
      assert.match(html, /m542-queue/);
      assert.match(html, /data-replay-example/);
      assert.doesNotMatch(html, /\?\?\?|undefined|NaN|object Object/);
    }
  }
});

test("542 keeps the target empty until the assignment line and shows the route after it", () => {
  const run = problem.builder("0,1,1,1");
  const fill = run.steps.findIndex(step => step.matrix542View.operation === "distance-update");
  const before = run.steps[fill - 1];
  assert.equal(before.matrix542View.cells[0][1].distance, null);
  assert.doesNotMatch(render(run.steps, before, "en"), /m542-status filled/);
  assert.match(render(run.steps, run.steps[fill], "en"), /0 \+ 1 → 1/);
  assert.match(render(run.steps, run.steps[fill], "en"), /Shortest path to zero/);
  const invalid = problem.builder("1,1|1,1");
  assert.match(render(invalid.steps, invalid.steps[0], "en"), /at least one zero/);
});

test("542 uses responsive theme-aware styling and compact interview copy", () => {
  const css = fs.readFileSync(require.resolve("../public/requested-visualizations.css"), "utf8");
  const renderer = fs.readFileSync(require.resolve("../public/renderer-requested-visualizations.js"), "utf8");
  assert.match(css, /\.m542-viz\s*\{/);
  assert.match(css, /@container m542 \(max-width: 360px\)/);
  assert.match(css, /body:has\(\.m542-viz\) #stepNote \{ display: none; \}/);
  assert.match(css, /\[data-theme="light"\] \.requested-viz/);
  assert.match(css, /var\(--rv-panel\)/);
  assert.match(renderer, /function renderMatrix542View\(step\)/);
  const html = fs.readFileSync(require.resolve("../public/index.html"), "utf8");
  for (const asset of ["trie-picture-ui.css", "trie-picture-ui.js", "picture-replay-controls.js"]) {
    const declaration = html.split("\n").find(line => line.includes(asset + "?"));
    assert.ok(declaration.match(/data-problem-ids="([^"]+)"/)[1].split(" ").includes("542"));
  }
  assert.equal(problem.approach.length, 1);
  assert.equal(problem.complexity.time, "O(rows·cols)");
});
