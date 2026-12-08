"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { SUPPORTED } = require("../problems");
const lesson = require("../problems/k-empty-slots-683");
const { readFrontendIndex, readFrontendJavaScript } = require("./helpers/frontend-source");

const problem = SUPPORTED[683];
const RENDERER = fs.readFileSync(require.resolve("../public/renderer-k-empty-slots-683.js"), "utf8");
const CSS = fs.readFileSync(require.resolve("../public/k-empty-slots-683.css"), "utf8");

function render(step, language = "vi") {
  const host = { innerHTML: "" };
  const context = {
    lang: language,
    $: (id) => id === "treeView" ? host : null,
    stepIndex: 0,
    steps: [step],
  };
  vm.createContext(context);
  vm.runInContext(RENDERER, context);
  context.renderKEmptySlots683(step);
  return host.innerHTML;
}

function bruteForce(bulbs, k) {
  const dayAt = new Array(bulbs.length).fill(0);
  bulbs.forEach((position, index) => { dayAt[position - 1] = index + 1; });
  for (let day = 1; day <= bulbs.length; day += 1) {
    for (let left = 0; left + k + 1 < bulbs.length; left += 1) {
      const right = left + k + 1;
      if (Math.max(dayAt[left], dayAt[right]) > day) continue;
      if (dayAt.slice(left + 1, right).every((bloomDay) => bloomDay > day)) return day;
    }
  }
  return -1;
}

function permutations(values) {
  if (values.length < 2) return [values];
  return values.flatMap((value, index) =>
    permutations([...values.slice(0, index), ...values.slice(index + 1)]).map((rest) => [value, ...rest]));
}

test("683 registry runs the day-at scan and returns the first matching bloom day", () => {
  assert.equal(problem, lesson[683]);
  assert.equal(problem.id, 683);
  assert.equal(problem.difficulty, "hard");
  assert.equal(problem.debugMode, "line-by-line");
  assert.equal(problem.builder(problem.defaultInput).answer, 2);

  const inputs = [
    [[1, 3, 2], 1],
    [[1, 2, 3], 1],
    [[1, 4, 2, 3], 1],
    [[4, 1, 3, 2], 2],
    [[2, 1], 1],
  ];
  for (const [bulbs, k] of inputs) {
    const result = problem.builder([bulbs, k]);
    assert.equal(result.answer, bruteForce(bulbs, k), JSON.stringify([bulbs, k]));
    assert.equal(result.steps.at(-1).kEmptySlots683View.answer, result.answer === -1 ? null : result.answer);
    assert.ok(result.steps.every((step) => step.codeLines.length === 1));
  }
  const best = problem.builder(problem.defaultInput).steps.at(-1).kEmptySlots683View;
  assert.deepEqual([best.bestLeft, best.bestRight], [0, 2]);
});

test("683 matches chronological simulation for every permutation through 6 bulbs", () => {
  for (let n = 2; n <= 6; n += 1) {
    for (const bulbs of permutations(Array.from({ length: n }, (_, index) => index + 1))) {
      for (let k = 1; k < n; k += 1) {
        assert.equal(problem.builder([bulbs, k]).answer, bruteForce(bulbs, k), JSON.stringify([bulbs, k]));
      }
    }
  }
});

test("683 emits line-accurate picture frames for both invalid gaps and valid endpoint pairs", () => {
  const cases = [
    problem.builder(problem.defaultInput),
    problem.builder([[1, 2, 3], 1]),
    problem.builder([[1, 4, 2, 3], 1]),
  ];
  const nonBlankLines = problem.code.flatMap((line, index) => line.trim() ? [index + 1] : []);
  const visited = new Set(cases.flatMap((run) => run.steps.map((step) => step.codeLines[0])));
  assert.deepEqual(nonBlankLines.filter((line) => !visited.has(line)), []);

  for (const run of cases) {
    const views = run.steps.map((step) => step.kEmptySlots683View);
    assert.ok(views.some((view) => view.event === "check-interior"));
    for (const language of ["vi", "en"]) {
      for (const step of run.steps) {
        const html = render(step, language);
        assert.match(html, /class="ke683-viz"/);
        assert.match(html, new RegExp(`data-code-line="${step.codeLines[0]}"`));
        assert.equal((html.match(/data-position=/g) || []).length, step.kEmptySlots683View.bulbs.length);
        assert.doesNotMatch(html, /undefined|NaN|Infinity|object Object|<script|<img/);
      }
    }
  }
  assert.ok(cases[1].steps.some((step) => step.kEmptySlots683View.event === "check-interior" && step.kEmptySlots683View.violation));
  assert.ok(cases[0].steps.at(-1).final);
  const finalHtml = render(cases[0].steps.at(-1));
  assert.match(finalHtml, /CẶP TỐT NHẤT/);
  assert.match(finalHtml, /class="ke683-cell[^"]*is-left[^"]*is-valid" data-position="1"/);
  assert.match(finalHtml, /class="ke683-cell[^"]*is-right[^"]*is-valid" data-position="3"/);
});

test("683 validates permutations, input parameters, asset wiring, and both code themes", () => {
  for (const input of ["", "nope", "[]", "[[1,1,2],1]", "[[1,2,3],0]", "[[1,2,3],3]", "[[1,2,3],1.2]", "[[1],1]"]) {
    assert.throws(() => problem.builder(input), /683/);
  }
  assert.deepEqual(problem.liveArgs("[[1,3,2],1]"), [[1, 3, 2], 1]);
  const index = readFrontendIndex();
  assert.match(index, /k-empty-slots-683\.css\?v=k-empty-slots-683-v1" data-problem-ids="683"/);
  assert.match(index, /renderer-k-empty-slots-683\.js\?v=k-empty-slots-683-v4" data-problem-ids="683"/);
  assert.match(readFrontendJavaScript(), /step\.kEmptySlots683View\), surface: "treeView", render: \(step\) => \{\s*renderKEmptySlots683\(step\)/);
  assert.match(CSS, /\.ke683-viz \{[^}]*--ke-bg:/s);
  assert.match(CSS, /\[data-theme="light"\] \.ke683-viz \{[^}]*--ke-bg:/s);
  assert.match(CSS, /\[data-theme="light"\] #vizPanel:has\(\.ke683-viz\) #codePanel \{[^}]*background: #fff/s);
  const context = vm.createContext({ ORDERED_RENDERER_REGISTRY: [] });
  vm.runInContext(RENDERER, context);
  assert.ok(context.ORDERED_RENDERER_REGISTRY.some((entry) => entry.predicate(problem.builder(problem.defaultInput).steps[0])));
});
