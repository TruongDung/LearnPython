"use strict";

const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const problem = require("../problems").SUPPORTED[9014];

function renderer() {
  const element = { innerHTML: "" };
  const context = {
    lang: "en", $: () => element,
    escapeHtml: (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;"),
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.resolve(__dirname, "../public/renderer-requested-visualizations.js"), "utf8"), context);
  return { context, element };
}

test("9014 exposes a new user's daily set before the union mutation and deduplicates videos", () => {
  const run = problem.builder("ann:A,ann:A||ann:A");
  const firstAdd = run.steps.find((step) => step.loyal9014View.operation === "per-day-add").loyal9014View;
  assert.deepEqual(firstAdd.users[0].day1, ["A"]);
  assert.deepEqual(firstAdd.users[0].union, []);
  const firstUnion = run.steps.find((step) => step.loyal9014View.operation === "union-add").loyal9014View;
  assert.deepEqual(firstUnion.users[0].union, ["A"]);
  const final = run.steps.at(-1).loyal9014View.users[0];
  assert.equal(final.presentBoth, true);
  assert.equal(final.distinctCount, 1);
  assert.equal(final.qualifies, false);
  assert.equal(final.reason, "needs-two-distinct");
  assert.deepEqual(run.answer, []);
});

test("9014 delays the verdict and answer until their respective instructions", () => {
  const run = problem.builder("ann:A,bob:A,bob:B||ann:B,cam:C");
  assert.deepEqual(run.answer, ["ann"]);
  const { context, element } = renderer();
  for (const language of ["en", "vi"]) {
    context.lang = language;
    for (const step of run.steps) {
      const view = step.loyal9014View;
      context.renderLoyal9014View(step);
      assert.doesNotMatch(element.innerHTML, /NaN|undefined|rv-loyal-table|rv-log-flow/);
      if (view.activeUser === "ann" && view.phase === "evaluate") {
        const row = view.users.find((user) => user.user === "ann");
        if (view.operation === "check-days") {
          assert.equal(row.presentBoth, true);
          assert.equal(row.distinctEnough, null);
        }
        if (["check-days", "check-distinct"].includes(view.operation)) {
          assert.equal(row.qualifies, null);
          assert.doesNotMatch(element.innerHTML, /lc-verdict lc-pass/);
          assert.deepEqual(view.answer, []);
        }
        if (view.operation === "loyal-check") {
          assert.equal(row.qualifies, true);
          assert.deepEqual(view.answer, []);
        }
        if (view.operation === "answer-append") assert.deepEqual(view.answer, ["ann"]);
      }
      if (view.phase === "done") {
        assert.match(element.innerHTML, /rv-loyal-answer done/);
        assert.doesNotMatch(element.innerHTML, /rv-loyal-current|rv-loyal-logs/);
        assert.equal(view.users.find((row) => row.user === "bob").reason, "missing-day");
      }
    }
  }
});

test("9014 keeps long names, current records and large answers accessible", () => {
  const names = Array.from({ length: 12 }, (_, i) => i === 0 ? "<user&name>" : `long_user_${i}_abcdefghijklmnopqrst`);
  const run = problem.builder(`${names.map((user) => `${user}:A`).join(",")}||${names.map((user) => `${user}:B`).join(",")}`);
  const { context, element } = renderer();
  for (const step of run.steps) {
    context.renderLoyal9014View(step);
    if (step.loyal9014View.current) assert.match(element.innerHTML, /rv-loyal-record active/);
    assert.doesNotMatch(element.innerHTML, /<user&name>/);
  }
  assert.equal(run.answer.length, 12);
  assert.match(element.innerHTML, /\+4 users/);
  assert.match(element.innerHTML, /&lt;user&amp;name&gt;/);
  for (const user of names.slice(1)) assert.ok(element.innerHTML.includes(user));
});

const sample = "ann:A,ann:B,bob:A||ann:B,ann:C,cam:D";

test("9014 watches expose the daily and combined sets on their own instructions", () => {
  const { context } = renderer();
  const { steps } = problem.builder(sample);
  vm.runInContext("loyal9014", context).addWatches(steps);
  const read = (i, name) => steps[i].vars.find(v => v.name === name)?.rawValue;
  assert.equal(read(2, "all_videos"), undefined);
  assert.deepEqual(read(6, "per_day")[0].ann, ["A"]);
  assert.equal(read(6, "all_videos").ann, undefined);
  assert.deepEqual(read(7, "all_videos").ann, ["A"]);
  assert.deepEqual(read(18, "per_day")[1].ann, ["B"]);
  assert.deepEqual(read(18, "all_videos").ann, ["A", "B"]);
});

test("9014 Learn lets learners test a customer and replay the two checks without changing Debug", () => {
  const { context } = renderer();
  const { steps } = problem.builder(sample);
  const original = JSON.stringify(steps);
  const lesson = vm.runInContext("loyal9014", context).lesson(steps);
  const { frames } = lesson;
  const display = (frame, lang = "en") => lesson.board(frame, null, lang);
  assert.equal(frames[0].kind, "predict");
  assert.equal(frames.at(-1).index, steps.length - 1);
  assert.equal(frames.at(-1).kind, "result");
  assert.match(display(frames[0]), /Pick a customer/);
  assert.match(display(frames[0], "vi"), /Chọn một khách/);
  lesson.move("0");
  assert.match(display(frames[0]), /lc-verdict lc-pass/);
  lesson.move("1");
  assert.match(display(frames[0]), /lc-verdict lc-fail/);
  lesson.reset();
  assert.doesNotMatch(display(frames[0]), /lc-verdict/);
  let last = -1;
  for (const frame of frames) {
    assert.ok(frame.index > last);
    last = frame.index;
    assert.ok(display(frame).includes('data-source-line="' + steps[last].debugLine + '"'));
  }
  const events = frames.map(frame => steps[frame.index].loyal9014View.operation);
  assert.equal(events.filter(op => op === "union-add").length, 6);
  assert.ok(events.includes("check-days") && events.includes("check-distinct"));
  const replay = frames.find(frame => steps[frame.index].loyal9014View.duplicate);
  assert.match(display(replay), /Repeat · \+0/);
  assert.match(display(frames.at(-1)), /✓ ann/);
  assert.equal(JSON.stringify(steps), original);
});

test("9014 Debug matches Python line events, scalar locals, sets and answer after each instruction", () => {
  const runs = [sample, "ann:A,ann:A||ann:A", "ann:A,ann:B||bob:C,bob:D",
    "ann:A,bob:C,cam:D||ann:B,bob:D,cam:D", "\uE000:A,😀:B||😀:C,\uE000:D"].map(input => problem.builder(input));
  const python = `
import json, sys
data = json.load(sys.stdin)
source = compile(data["code"], "<9014>", "exec")
results = []
for days in data["cases"]:
    rows, pending, ns = [], {}, {}
    def snapshot(frame, line):
        local = frame.f_locals
        names = ("day", "user", "video", "answer", "present_both", "enough_videos")
        values = {k: local[k] for k in names if k in local}
        if "answer" in values:
            values["answer"] = list(values["answer"])
        daily = local.get("per_day", [{}, {}])
        merged = local.get("all_videos", {})
        users = sorted(set(daily[0]) | set(daily[1]) | set(merged))
        sets = [[u, sorted(daily[0].get(u, ())), sorted(daily[1].get(u, ())), sorted(merged.get(u, ()))] for u in users]
        rows.append([line, values, sets])

    # A Python line event fires before execution. Read the previous instruction's result here.
    def trace(frame, event, arg):
        if frame.f_code.co_filename != "<9014>":
            return None
        if event == "line":
            if frame in pending:
                snapshot(frame, pending[frame])
            pending[frame] = frame.f_lineno
        elif event == "return":
            snapshot(frame, pending.pop(frame))
        return trace

    sys.settrace(trace)
    exec(source, ns)
    answer = ns["loyal"](*days)
    sys.settrace(None)
    results.append([answer, rows])
print(json.dumps(results))
`;
  const result = spawnSync(process.env.PYTHON || "python3", ["-X", "utf8", "-c", python], {
    input: JSON.stringify({ code: problem.code.join("\n"), cases: runs.map(run => run.original) }), encoding: "utf8",
  });
  assert.equal(result.status, 0, result.error?.message || result.stderr);
  const expected = JSON.parse(result.stdout);
  runs.forEach((run, i) => {
    const rows = run.steps.map(step => {
      const view = step.loyal9014View;
      assert.deepEqual(step.codeLines, [step.debugLine]);
      assert.equal(view.source, problem.code[step.debugLine - 1]);
      return [step.debugLine, Object.fromEntries(step.vars.map(v => [v.name, v.value])),
        view.users.map(row => [row.user, row.day1, row.day2, row.union])];
    });
    assert.deepEqual([run.answer, rows], expected[i]);
  });
});
