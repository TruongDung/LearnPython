"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");
const problem = require("../problems").SUPPORTED[516];

function isSubsequence(candidate, source) {
  let index = 0;
  for (const char of source) {
    if (candidate[index] === char) index++;
  }
  return index === candidate.length;
}

function makeRenderer(language = "vi") {
  const host = { innerHTML: "", querySelectorAll: () => [] };
  const context = { lang: language, $: () => host };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(require.resolve("../public/renderer-lps-516.js"), "utf8"), context);
  return { host, render: (step) => context.renderLps516(step) };
}

test("516 interval DP computes the LPS length and reconstructs a valid example", () => {
  const inputs = ["bbbab", "cbbd", "a", "abc", ""];
  for (let size = 1; size <= 6; size++) {
    for (let mask = 0; mask < 2 ** size; mask++) {
      inputs.push(Array.from({ length: size }, (_, index) => (mask >> index) & 1 ? "b" : "a").join(""));
    }
  }

  for (const s of inputs) {
    const result = problem.builder(s);
    const view = result.steps.at(-1).lps516View;
    assert.equal(view.phase, "result");
    assert.equal(view.value, result.answer);
    assert.equal(view.sequence.length, result.answer);
    assert.equal(view.sequence, view.sequence.split("").reverse().join(""));
    assert.ok(isSubsequence(view.sequence, s));
    assert.equal(view.positions.length, result.answer);
    assert.equal(view.positions.map((index) => s[index]).join(""), view.sequence);
  }
  assert.equal(problem.builder("bbbab").answer, 4);
  assert.equal(problem.builder("cbbd").answer, 2);
});

test("516 trace and illustration distinguish matched ends from the two skip choices", () => {
  const result = problem.builder("cbbd");
  const phases = new Set(result.steps.map((step) => step.lps516View.phase));
  assert.ok(phases.has("base"));
  assert.ok(phases.has("match"));
  assert.ok(phases.has("wrap"));
  assert.ok(phases.has("mismatch"));
  assert.ok(phases.has("chosen"));

  const renderer = makeRenderer();
  for (const step of result.steps) {
    renderer.render(step);
    assert.match(renderer.host.innerHTML, /l516-viz/);
    assert.doesNotMatch(renderer.host.innerHTML, /undefined|NaN|Infinity/);
  }
  assert.match(renderer.host.innerHTML, /l516-answer/);

  const wrapStep = result.steps.find((step) => step.lps516View.phase === "wrap");
  renderer.render(wrapStep);
  assert.match(renderer.host.innerHTML, /l516-pair-letter/);
  const chosenStep = result.steps.find((step) => step.lps516View.phase === "chosen");
  renderer.render(chosenStep);
  assert.match(renderer.host.innerHTML, /l516-choice selected/);
});

test("516 visualization escapes input and is registered as a lazy problem asset", () => {
  const result = problem.builder("<ab>");
  const renderer = makeRenderer("en");
  renderer.render(result.steps[0]);
  assert.doesNotMatch(renderer.host.innerHTML, /<ab>/);
  assert.match(renderer.host.innerHTML, /&lt;/);

  const html = fs.readFileSync(require.resolve("../public/index.html"), "utf8");
  const script = fs.readFileSync(require.resolve("../public/script.js"), "utf8");
  assert.match(html, /lps-516\.css[^>]*data-problem-ids="516"/);
  assert.match(html, /renderer-lps-516\.js[^>]*data-problem-ids="516"/);
  assert.match(script, /Boolean\(step\.lps516View\).*renderLps516/);
});
