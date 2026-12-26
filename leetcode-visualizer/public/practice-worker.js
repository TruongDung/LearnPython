"use strict";

// A fresh worker per run keeps a stuck program off the UI thread. The page
// owns the time limit and terminates the worker when the learner switches modes.
async function pythonRunner(tracer, code, prelude = "") {
  const indexURL = new URL("./practice-python/", self.location.href).href;
  importScripts(indexURL + "pyodide.js");
  const py = await loadPyodide({ indexURL });
  const imports = (prelude || "") + "\n" + code;
  const packages = /\b(?:pandas|pd)\b/.test(imports) ? ["pandas"] : /\bnumpy\b/.test(imports) ? ["numpy"] : [];
  if (/\bsqlite3\b/.test(imports)) packages.push("sqlite3");
  if (packages.length) await py.loadPackage(packages);
  if (/\b(?:sortedcontainers|SortedList|SortedDict|SortedSet)\b/.test(imports)) {
    const wheel = "sortedcontainers-2.4.0-py2.py3-none-any.whl";
    const response = await fetch("vendor/" + wheel);
    if (!response.ok) throw new Error("SortedContainers unavailable");
    py.FS.writeFile("/tmp/" + wheel, new Uint8Array(await response.arrayBuffer()));
    py.runPython(`import sys\nsys.path.insert(0, '/tmp/${wheel}')`);
    prelude = (prelude || "") + "\nfrom sortedcontainers import SortedList, SortedSet, SortedDict";
  }
  py.runPython(tracer);
  py.globals.set("practice_code", code);
  return (test, method, id) => {
    py.globals.set("practice_input", JSON.stringify([method, test.args, test.design, test.oracle, id, prelude]));
    return JSON.parse(py.runPython("__viz_run_trace(practice_code, *json.loads(practice_input))"));
  };
}

// Use the catalog's example invocation, including callbacks and simulated time.
async function javascriptRun(code, args, harness) {
  const timers = new Map();
  let now = 0, counter = 0;
  class Clock extends Date {
    constructor(...values) { super(...(values.length ? values : [now])); }
    static now() { return now; }
  }
  const schedule = repeat => (fn, delay = 0, ...values) => {
    const id = ++counter;
    const ms = Math.max(repeat ? 1 : 0, Number(delay) || 0);
    timers.set(id, { id, at:now+ms, repeat:repeat && ms, invoke:()=>fn(...values) });
    return id;
  };
  const clear = id => timers.delete(id);
  const invoke = new Function("args","Date","setTimeout","clearTimeout","setInterval","clearInterval",
    `${code}\nreturn (async () => { ${harness || "return solve(...args);"} })();`);
  let settled = false, value, failure;
  invoke(args,Clock,schedule(false),clear,schedule(true),clear).then(
    result => { value = result; settled = true; },
    error => { failure = error; settled = true; });
  for (let tick = 0; tick < 10000; tick++) {
    await new Promise(resolve => setTimeout(resolve,0));
    if (settled) {
      if (failure) throw failure;
      return value;
    }
    const next = [...timers.values()].sort((a,b)=> a.at-b.at || a.id-b.id)[0];
    if (!next) throw new Error("Unresolved Promise");
    now = next.at;
    if (next.repeat) next.at += next.repeat;
    else timers.delete(next.id);
    next.invoke();
  }
  throw new Error("Timer limit exceeded");
}

self.onmessage = async ({ data }) => {
  const { code, javascript, tracer, tests, id, method } = data;
  try {
    const run = javascript
      ? test => javascriptRun(code, test.args, data.harness)
      : await pythonRunner(tracer, code, data.prelude);
    for (const [index, test] of tests.entries()) {
      self.postMessage({ type: "running", index });
      try {
        const value = await run(test, method, id);
        self.postMessage({ type: "result", index, value: JSON.stringify(value) ?? "undefined" });
      } catch (error) {
        const message = String(error.message || error).split('File "<usercode>", ').at(-1).trim();
        self.postMessage({ type: "result", index, error: message.slice(-800) });
      }
    }
    self.postMessage({ type: "done" });
  } catch (error) {
    self.postMessage({ type: "error", error: String(error.message || error) });
  }
};
