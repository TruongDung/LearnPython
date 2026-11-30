"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { spawnSync } = require("node:child_process");
const problem = require("../problems").SUPPORTED[1357];
const { prepareDesignLiveRun } = require("../live-args");

test("1357 bundled lesson defines Cashier in an isolated Python namespace", () => {
  const python = "import json\ncode=json.loads(" + JSON.stringify(JSON.stringify(problem.code.join("\n"))) +
    ")\nnamespace={}\nexec(code, namespace)\ncashier=namespace['Cashier'](3, 50, [1, 2], [100, 200])\n" +
    "assert [cashier.getBill(*args) for args in [([1], [1]), ([2], [1]), ([1, 2], [1, 1])]] == [100, 200, 150]\n";
  const run = spawnSync(process.env.PYTHON || "python", ["-c", python], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
});

test("1357 live visualization constructs Cashier and executes each bill", () => {
  const design = prepareDesignLiveRun(problem, problem.defaultInput);
  assert.deepEqual(design, {
    className: "Cashier",
    constructorArgs: [3, 50, [1, 2], [100, 200]],
    operations: [
      { name: "getBill", args: [[1], [1]] },
      { name: "getBill", args: [[2], [1]] },
      { name: "getBill", args: [[1, 2], [1, 1]] },
    ],
  });

  const source = fs.readFileSync(require.resolve("../public/live-editor.js"), "utf8");
  const tracer = vm.runInNewContext(source.match(/const TRACER_PY = (`[\s\S]*?`);/)[1]);
  const python = tracer + "\nimport json\npayload=json.loads(" + JSON.stringify(JSON.stringify({
    code: problem.code.join("\n"),
    design,
  })) + ")\nprint(json.dumps(__viz_run_trace(payload['code'], 'Cashier', [], payload['design'])['result']))";
  const run = spawnSync(process.env.PYTHON || "python", ["-c", python], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  assert.deepEqual(JSON.parse(run.stdout), [100, 200, 150]);
});
