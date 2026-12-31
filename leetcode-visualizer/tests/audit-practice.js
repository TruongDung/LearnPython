"use strict";

// npm run audit:practice [-- 300 3408 ...] runs the displayed Python samples
// against the same examples and comparison rules as the Practice tab.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { loadPyodide } = require("pyodide");
const { SUPPORTED } = require("../problems");
const { snippetLines } = require("../problems/snippet-format");
const { prepareDesignLiveRun, prepareGenericLiveArgs } = require("../live-args");

const read = name => fs.readFileSync(path.join(__dirname, "../public", name), "utf8");
const context = vm.createContext({});
vm.runInContext(read("practice.js"), context);
const tracer = vm.runInNewContext(read("live-editor.js").match(/const TRACER_PY = (`[\s\S]*?`);/)[1]);

function example(problem, approach) {
  const params = Object.fromEntries((problem.extraParams || []).map(p => [p.key, p.default]));
  if (approach !== undefined) params.approach = approach;
  const block = Number(params.approach) || 1;
  const input = problem.inputKind === "string" || Array.isArray(problem.defaultInput)
    ? structuredClone(problem.defaultInput)
    : String(problem.defaultInput).split(",").map(Number);
  const build = problem["builder" + block] || problem.builder;
  const {answer, steps} = build(input, params);
  let call;
  if (problem.liveArgs) {
    const { method, prelude, harness } = problem.__catalog || {};
    call = { args:problem.liveArgs(input,params), oracle:problem.liveOracle?.(input,params), method, prelude, harness };
  } else {
    const design = prepareDesignLiveRun(problem, input, params, block);
    if (design) call = { design, args:[] };
    else call = { args:prepareGenericLiveArgs(problem,input,params,block) };
  }
  const displayed = { ...problem, code: snippetLines(problem, "code") };
  if (block > 1) displayed["code" + block] = snippetLines(problem, "code" + block);
  return context.practiceSpec(displayed, { input, params, trace:steps }, call, answer);
}

async function main() {
  const ids = process.argv.slice(2).map(Number);
  const problems = Object.values(SUPPORTED).filter(p => p.id && p.sourceLanguage !== "javascript" &&
    (!ids.length || ids.includes(p.id)));
  if (!problems.length || ids.some(id => !problems.some(p => p.id === id))) throw Error("Unknown Python problem");
  const py = await loadPyodide({ packageCacheDir: path.resolve(__dirname, "../public/vendor") + path.sep });
  await py.loadPackage(["pandas", "sqlite3", "sortedcontainers"]);
  py.runPython(tracer);
  let cases = 0, failures = 0;
  for (const problem of problems) {
    const options = problem.extraParams?.find(p => p.key === "approach")?.options;
    const variants = options?.map(o => o.value) || [undefined];
    // Some lessons display a second Python block beside the first.
    if (!options && problem.code2?.some(line => /^(class|def) /.test(line))) variants.push(2);
    for (const variant of variants) {
      try {
        const spec = example(problem, variant);
        let prelude = spec.prelude || "";
        if (/\b(?:sortedcontainers|SortedList|SortedDict|SortedSet)\b/.test(prelude + "\n" + spec.source)) {
          prelude += "\nfrom sortedcontainers import SortedList, SortedSet, SortedDict";
        }
        py.globals.set("source", context.practiceProgram(spec, spec.source));
        py.globals.set("starter", context.practiceProgram(spec, spec.starter));
        py.runPython('compile(starter, "<starter>", "exec"); None');
        for (const test of spec.cases) {
          const {args, design, oracle} = context.practiceCall(spec, test);
          py.globals.set("sample", JSON.stringify([spec.method,args,design,oracle,spec.id,prelude]));
          const actual = JSON.parse(py.runPython("__viz_run_trace(source, *json.loads(sample))"));
          if (!context.practiceMatches(spec.id, args, JSON.parse(test.expected), actual, design)) {
            throw Error(`Expected ${test.expected}, got ${JSON.stringify(actual)}`);
          }
          cases++;
        }
      } catch (error) {
        failures++;
        console.error(`#${problem.id} approach ${variant ?? 1}: ${error.message}`);
      }
    }
  }
  console.log(`${problems.length} Python problems, ${cases} tests passed, ${failures} approaches failed`);
  if (failures) process.exitCode = 1;
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
