const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const problem = require("../problems/binary-search")[1201];

test("LeetCode 1201 renders its count and binary-search steps as a number-line visual", () => {
  const rendererSource = fs.readFileSync(require.resolve("../public/renderers-06.js"), "utf8");
  const host = { innerHTML: "" };
  const context = {
    lang: "vi",
    $: () => host,
    escapeHtml: value => String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[char]),
  };
  vm.createContext(context);
  vm.runInContext(rendererSource, context);

  const run = problem.builder(problem.defaultInput, { a: 2, b: 3, c: 5 });
  assert.equal(run.answer, 4);
  for (const language of ["vi", "en"]) {
    context.lang = language;
    for (const step of run.steps) {
      context.renderMultiplesIeView(step);
      assert.match(host.innerHTML, /mie1201-numberline/);
      assert.match(host.innerHTML, /mie1201-range/);
      assert.match(host.innerHTML, /mie1201-venn/);
      assert.match(host.innerHTML, /mie1201-viz/);
      assert.doesNotMatch(host.innerHTML, /NaN|undefined|Infinity/);
    }
  }

  context.lang = "vi";
  const overlapRun = problem.builder(5, { a: 2, b: 3, c: 5 });
  const overlapStep = overlapRun.steps.find(step =>
    step.multiplesIeView.event === "count" && step.multiplesIeView.mid === 6
  );
  assert.ok(overlapStep);
  context.renderMultiplesIeView(overlapStep);
  assert.match(host.innerHTML, /overlap-2/);
  assert.match(host.innerHTML, /A∩B/);
  assert.match(host.innerHTML, /mie1201-track/);
  assert.match(host.innerHTML, /mie1201-venn/);
  assert.match(host.innerHTML, /1 → 6/);
  assert.match(host.innerHTML, /count\(6\)/);
  assert.match(host.innerHTML, /<span>5 \/ 5<\/span>/);
  assert.match(host.innerHTML, /mie1201-count-meter/);
});
