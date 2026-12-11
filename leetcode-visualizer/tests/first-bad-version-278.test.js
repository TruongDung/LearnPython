"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { spawnSync } = require("node:child_process");
const { test } = require("node:test");
const problem = require("../problems").SUPPORTED[278];

const edgeCases = [[1, 1], [5, 4], [8, 1], [8, 8], [2147483647, 1702766719], [2147483647, 2147483647]];
const run = (n, firstBad) => problem.builder([n], { firstBad });

test("278 preserves the first bad version in the interval and only reveals API responses after each call", () => {
  const cases = [...edgeCases];
  for (let n = 1; n <= 16; n++) {
    for (let first = 1; first <= n; first++) cases.push([n, first]);
  }
  for (const [n, firstBad] of cases) {
    const result = run(n, firstBad);
    assert.equal(result.answer, firstBad);
    const calls = result.steps.filter(({ firstBad278View: v }) => v.event === "call");
    assert.ok(calls.length <= Math.ceil(Math.log2(n)));
    for (const [i, step] of result.steps.entries()) {
      const v = step.firstBad278View;
      assert.equal(step.codeLines.length, 1);
      assert.ok(problem.code[step.codeLines[0] - 1]?.trim());
      assert.ok(v.lo <= firstBad && firstBad <= v.hi);
      assert.equal(v.answer, step.final ? firstBad : null);
      if (v.event === "mid") assert.equal(v.bad, null);
      if (v.event === "call") {
        assert.equal(v.bad, v.mid >= firstBad);
        assert.equal(v.queries.length, result.steps[i - 1].firstBad278View.queries.length + 1);
      }
      if (!step.final && v.queries.length === 0) {
        assert.equal(v.knownGood, 0);
        assert.equal(v.knownBad, null);
      }
    }
  }
  assert.equal(problem.builder([2]).answer, 2);
  assert.throws(() => run(5, "6"), /\[1, n\]/);
});

test("278 displayed code and live editor run against configured judges", () => {
  const bundle = fs.readFileSync(require.resolve("../public/live-editor.js"), "utf8");
  const tracer = vm.runInNewContext(bundle.match(/const TRACER_PY = (`[\s\S]*?`);/)[1]);
  const program = tracer + `
import json, sys
payload = json.load(sys.stdin)
results = []
for case in payload["cases"]:
    result = __viz_run_trace(payload["code"], "firstBadVersion", case["args"], None, case["oracle"])
    results.append(result["result"])
print(json.dumps(results))
`;
  const cases = edgeCases.map(([n, firstBad]) => ({
    args: problem.liveArgs([n], { firstBad: String(firstBad) }),
    oracle: problem.liveOracle([n], { firstBad: String(firstBad) }),
  }));
  const result = spawnSync("python3", ["-c", program], {
    input: JSON.stringify({ code: problem.code.join("\n"), cases }), encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), edgeCases.map(([, firstBad]) => firstBad));
});

test("278 timeline bounds the number of tiles and paints only confirmed statuses", () => {
  const host = { innerHTML: "", querySelector: () => null, querySelectorAll: () => [] };
  const context = vm.createContext({ $: () => host });
  for (const file of ["picture-replay-controls.js", "renderer-first-bad-version-278.js"]) {
    vm.runInContext(fs.readFileSync(require.resolve("../public/" + file), "utf8"), context);
  }
  for (const lang of ["vi", "en"]) {
    context.lang = lang;
    for (const [n, firstBad] of edgeCases) {
      const { steps } = run(n, firstBad);
      context.steps = steps;
      steps.forEach((step, i) => {
        context.stepIndex = i;
        context.renderFirstBad278(step);
        assert.doesNotMatch(host.innerHTML, /NaN|undefined|\[object Object\]/);
        assert.ok((host.innerHTML.match(/class="fb278-tile/g) || []).length <= 13);
        assert.equal(host.innerHTML.includes('class="replay-result"'), step.final);
        if (i === 0 && n > 1) assert.doesNotMatch(host.innerHTML, /class="fb278-tile (?:good|bad)/);
      });
    }
  }
});
