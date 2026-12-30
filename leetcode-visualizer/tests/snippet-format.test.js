"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { SUPPORTED } = require("../problems");
const { snippetLines } = require("../problems/snippet-format");

test("spacing distinguishes operators, argument defaults, slices, literals and comments", () => {
  const code = [
    "def f(x:int=1,y=0)->bool:",
    "    val=x[1:i+2]",
    "",
    '    return f"a,b={val}"=="a=b" and -x!=y # a,b',
  ];
  assert.deepEqual(snippetLines({ code }, "code"), [
    "def f(x: int = 1, y=0) -> bool:",
    "    val = x[1:i + 2]",
    "",
    '    return f"a,b={val}" == "a=b" and -x != y  # a,b',
  ]);
  for (const other of [["def unfinished("], ["SELECT a,b FROM t"], ["https://example.org/"]]) {
    assert.equal(snippetLines({ code: other }, "code"), other);
  }
});

test("all approaches keep the lesson 5 format, source tokens and Debug coordinates", t => {
  let blocks = 0, rows = 0;
  const changed = [];
  for (const problem of Object.values(SUPPORTED)) {
    for (const key of Object.keys(problem)) {
      if (!/^code([2-7]|Vi|En|Csharp)?$/.test(key) || !problem[key]?.length) continue;
      const before = problem[key];
      const label = `#${problem.id} ${key}`;
      const after = snippetLines(problem, key);
      blocks++;
      rows += after.length;
      assert.equal(after.length, before.length, label);
      assert.deepEqual(snippetLines({ ...problem, [key]: after.slice() }, key), after, label);
      after.forEach((line, i) => {
        assert.equal(line.match(/^\s*/)[0], before[i].match(/^\s*/)[0], label);
        assert.doesNotMatch(line, /^[ ]*\t/, label);
      });
      if (problem.id === 5 || problem.sourceLanguage === "javascript" || key === "codeCsharp") {
        assert.deepEqual(after, before, label);
      }
      if (after !== before) changed.push([label, before.join("\n"), after.join("\n")]);
    }
  }
  t.diagnostic(`${blocks} blocks, ${rows} lines, ${changed.length} reformatted Python samples`);
  // Ignore horizontal offsets, but keep token text (including comments), line
  // numbers, and the line span of each statement and expression.
  const check = `
import ast, io, json, sys, tokenize
def signature(source):
    tokens = [(t.type, t.string, t.start[0], t.end[0])
              for t in tokenize.generate_tokens(io.StringIO(source).readline)]
    tree = ast.parse(source)
    spans = [(n.lineno, n.end_lineno) for n in ast.walk(tree) if hasattr(n, "lineno")]
    return tokens, ast.dump(tree), spans
for label, before, after in json.load(sys.stdin):
    if signature(before) != signature(after):
        raise ValueError(label)
`;
  const result = spawnSync(process.env.PYTHON || "python3", ["-X", "utf8", "-W", "ignore", "-c", check], {
    input: JSON.stringify(changed), encoding: "utf8",
  });
  assert.equal(result.status, 0, result.error?.message || result.stderr);
});
