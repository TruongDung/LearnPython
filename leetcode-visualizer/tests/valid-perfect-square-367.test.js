"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { test } = require("node:test");
const problem = require("../problems").SUPPORTED[367];

test("367 binary search handles perfect and non-perfect squares", () => {
  const cases = [
    [1, true],
    [4, true],
    [16, true],
    [14, false],
    [2147395600, true],
    [2147483647, false],
  ];

  for (const [num, expected] of cases) {
    assert.equal(problem.builder([num]).answer, expected, `num=${num}`);
  }

  for (let num = 1; num <= 500; num++) {
    const root = Math.floor(Math.sqrt(num));
    assert.equal(problem.builder([num]).answer, root * root === num, `num=${num}`);
  }
});

test("367 trace highlights one matching Python line per debug step", () => {
  assert.equal(problem.debugMode, "line-by-line");
  for (const num of [1, 14, 16, 2147395600, 2147483647]) {
    const run = problem.builder([num]);
    assert.equal(run.steps.filter((step) => step.final).length, 1);
    for (const step of run.steps.filter((entry) => entry.sqrtBinaryView.event === "compute-square")) {
      assert.equal(step.sqrtBinaryView.comparison, null);
    }
    for (const step of run.steps) {
      assert.equal(step.codeLines.length, 1);
      assert.ok(step.codeLines[0] >= 3 && step.codeLines[0] <= problem.code.length);
      assert.equal(typeof problem.code[step.codeLines[0] - 1], "string");
    }
    assert.doesNotThrow(() => JSON.stringify(run));
  }
});

test("367 rejects invalid inputs instead of silently changing them", () => {
  for (const num of [0, -1, 1.5, 2147483648, Number.NaN, "not a number"]) {
    assert.throws(() => problem.builder([num]), /num must be an integer/);
  }
});

test("367 visualization renders every step in Vietnamese and English", () => {
  const host = { innerHTML: "" };
  const context = {
    $: () => host,
    escapeHtml: String,
    lang: "vi",
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(require.resolve("../public/renderers-02.js"), "utf8"), context);

  for (const language of ["vi", "en"]) {
    context.lang = language;
    for (const num of [14, 16, 2147483647]) {
      for (const step of problem.builder([num]).steps) {
        context.step = JSON.parse(JSON.stringify(step));
        vm.runInContext("renderSqrtBinaryView(step)", context);
        assert.match(host.innerHTML, /sqrt-binary-viz/);
        assert.doesNotMatch(host.innerHTML, /undefined|NaN|Infinity/);
      }
    }
  }
});

test("367 visits the equality check on every iteration, including misses", () => {
  const lines = num => problem.builder([num]).steps.map(step => step.codeLines[0]);
  assert.deepEqual(lines(1), [3, 4, 5, 6, 7, 8]);
  assert.deepEqual(lines(16), [3, 4, 5, 6, 7, 9, 12, 4, 5, 6, 7, 8]);
  assert.deepEqual(lines(2), [3, 4, 5, 6, 7, 9, 10, 4, 5, 6, 7, 9, 12, 4, 13]);
  const miss = problem.builder([16]).steps[4];
  assert.deepEqual(miss.vars, [{ name: "square == num", value: false }]);
  assert.equal(miss.sqrtBinaryView.comparison, null);
});

test("367 Learn and Debug share the same tiles, range and exact square", () => {
  const host = {};
  const context = vm.createContext({ $: () => host, escapeHtml: String, lang: "en" });
  vm.runInContext(fs.readFileSync(require.resolve("../public/renderers-02.js"), "utf8"), context);
  for (const num of [1, 14, 16, 2147395600, 2147483647]) {
    const { steps, answer } = problem.builder([num]);
    const { board, frames } = context.square367Lesson(steps);
    assert.equal(frames[0].kind, "predict");
    assert.equal(frames.at(-1).kind, "result");
    assert.match(board(frames[0], Number(answer), "en"), /Correct ✓/);
    assert.match(board(frames[0], Number(!answer), "en"), /Try again/);
    for (const frame of frames.slice(1)) {
      const step = steps[frame.index];
      const view = step.sqrtBinaryView;
      context.renderSqrtBinaryView(step);
      assert.equal(board(frame, undefined, "en"), host.innerHTML);
      assert.doesNotMatch(host.innerHTML, /null|undefined|NaN|Infinity/);
      if (view.square !== null) assert.ok(host.innerHTML.includes(String(BigInt(view.mid) ** 2n)));
      if (view.event.startsWith("move-")) assert.match(host.innerHTML, /data-cut/);
    }
    if (num === 14) {
      assert.equal(host.innerHTML.match(/sq367-gap/g).length, 2);
      assert.match(host.innerHTML, /3² &lt; 14 &lt; 4² · False/);
    }
    if (num === 16) assert.equal(host.innerHTML.match(/<rect /g).length, 32);
  }
});
