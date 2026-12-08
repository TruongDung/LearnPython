"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { SUPPORTED } = require("../problems");
const { readFrontendIndex, readFrontendJavaScript } = require("./helpers/frontend-source");

const problem = SUPPORTED[2256];
const RENDERER = fs.readFileSync(require.resolve("../public/renderer-minimum-average-difference-2256.js"), "utf8");
const CSS = fs.readFileSync(require.resolve("../public/minimum-average-difference-2256.css"), "utf8");

function render(step, language = "vi") {
  const host = { innerHTML: "" };
  const context = { lang: language, document: { getElementById: () => host } };
  vm.createContext(context);
  vm.runInContext(RENDERER, context);
  context.renderMinimumAverageDifference2256View(step);
  return host.innerHTML;
}

function bruteForce(nums) {
  let answer = 0;
  let best = Infinity;
  for (let i = 0; i < nums.length; i++) {
    const left = Math.floor(nums.slice(0, i + 1).reduce((sum, value) => sum + value, 0) / (i + 1));
    const rightNums = nums.slice(i + 1);
    const right = rightNums.length ? Math.floor(rightNums.reduce((sum, value) => sum + value, 0) / rightNums.length) : 0;
    const diff = Math.abs(left - right);
    if (diff < best) {
      best = diff;
      answer = i;
    }
  }
  return answer;
}

test("2256 uses an executed one-line trace and matches brute force, including ties and the empty right side", () => {
  assert.equal(problem.debugMode, "line-by-line");
  assert.equal(problem.defaultInput, "[2,5,3,9,5,3]");
  const cases = [
    [2, 5, 3, 9, 5, 3],
    [1],
    [1, 1, 1, 1],
    [8, 2, 4, 1],
    [0, 0, 0, 0],
    [1, 100000, 1, 100000],
  ];
  for (const nums of cases) {
    const { answer, steps } = problem.builder(nums);
    assert.equal(answer, bruteForce(nums));
    assert.equal(steps.filter((step) => step.final).length, 1);
    assert.ok(steps.every((step) => step.codeLines.length === 1));
    assert.ok(steps.some((step) => step.minAvgDiff2256View.event === "right-average"
      && step.minAvgDiff2256View.rightAvg === 0 && step.minAvgDiff2256View.i === nums.length - 1));
    assert.equal(steps.at(-1).minAvgDiff2256View.ans, answer);
    assert.equal(steps.at(-1).minAvgDiff2256View.i, nums.length - 1);
    assert.equal(steps.at(-1).minAvgDiff2256View.rightAvg, 0);
  }
  const defaultRun = problem.builder(problem.defaultInput);
  const seen = new Set(defaultRun.steps.map((step) => step.codeLines[0]));
  const nonBlank = problem.code.flatMap((line, index) => line.trim() ? [index + 1] : []);
  assert.deepEqual(nonBlank.filter((line) => !seen.has(line)), []);
  assert.ok(defaultRun.steps.some((step) => step.minAvgDiff2256View.event === "compare"
    && step.minAvgDiff2256View.condition === false));
});

test("2256 picture keeps the split, both averages and candidate history visible in both languages", () => {
  const { steps } = problem.builder(problem.defaultInput);
  const active = steps.find((step) => step.minAvgDiff2256View.event === "difference"
    && step.minAvgDiff2256View.i > 0 && step.minAvgDiff2256View.i < step.minAvgDiff2256View.nums.length - 1);
  const final = steps.at(-1);
  for (const language of ["vi", "en"]) {
    const html = render(active, language);
    assert.match(html, /class="ma2256-cell is-left"/);
    assert.match(html, /class="ma2256-cell is-current"/);
    assert.match(html, /class="ma2256-cell is-right"/);
    assert.match(html, /class="ma2256-formula is-left"/);
    assert.match(html, /class="ma2256-formula is-right"/);
    assert.match(html, /class="ma2256-candidate/);
    assert.match(html, new RegExp(`data-code-line="${active.codeLines[0]}"`));
    assert.doesNotMatch(html, /undefined|NaN|Infinity|object Object/);
    assert.match(render(final, language), /class="ma2256-answer"/);
  }
});

test("2256 rejects malformed or oversized picture inputs and registers theme-aware assets", () => {
  for (const input of ["", "nope", "[]", "[-1]", "[100001]", "[1.5]", JSON.stringify(Array(13).fill(1))]) {
    assert.throws(() => problem.builder(input), /2256/);
  }
  assert.deepEqual(problem.liveArgs("[2,5,3]"), [[2, 5, 3]]);
  const index = readFrontendIndex();
  assert.match(index, /minimum-average-difference-2256\.css\?v=minimum-average-difference-2256-v1" data-problem-ids="2256"/);
  assert.match(index, /renderer-minimum-average-difference-2256\.js\?v=minimum-average-difference-2256-v1" data-problem-ids="2256"/);
  assert.match(readFrontendJavaScript(), /step\.minAvgDiff2256View\), surface: "treeView", render: \(step\) => \{\s*renderMinimumAverageDifference2256View\(step\)/);
  assert.match(CSS, /\.ma2256-viz \{[^}]*--ma-bg:/s);
  assert.match(CSS, /\[data-theme="light"\] \.ma2256-viz \{[^}]*--ma-bg:/s);
  assert.match(CSS, /\[data-theme="light"\] #vizPanel:has\(\.ma2256-viz\) #codePanel \{[^}]*background: #fff/s);
});
