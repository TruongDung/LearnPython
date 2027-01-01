"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const problem = require("../problems/disjoint-intervals-352");
const source = fs.readFileSync(require.resolve("../public/renderers-05.js"), "utf8");
const ui = vm.createContext({escapeHtml: String});
vm.runInContext(source.slice(source.indexOf("function stream352Axis("), source.indexOf("function renderDataStream352View(")), ui);

for (const approach of [1, 2]) {
  test(`352 approach ${approach} shares a stable axis and the same Python steps across Learn and Debug`, () => {
    const {steps, answer} = problem.builder(problem.defaultInput, {approach});
    const code = approach === 1 ? problem.code : problem.code2;
    const lesson = ui.stream352Lesson(steps);
    const axis = ui.stream352Axis(steps[0].dataStream352View.ops);
    assert.deepEqual([...axis.ticks], [1,2,3,4,5,6,7]);
    assert.deepEqual(answer.at(-1), [[1,3],[6,7]]);
    assert.equal(answer.length, 5);
    const first = lesson.frames[0];
    assert.match(lesson.board(first, 2, "vi"), /Chính xác/);
    assert.match(lesson.board(first, 2, "en"), /\[1, 3\]/);
    assert.match(lesson.board(first, 5, "en"), /Try again/);
    assert.doesNotMatch(lesson.board(first, undefined, "en"), /\[1, 3\]/);
    assert.equal(lesson.frames.at(-1).index, steps.length-1);
    assert.equal(lesson.frames.filter(f => steps[f.index].dataStream352View.event === "query").length, 5);
    for (const step of steps) {
      assert.equal(step.codeBlock, approach);
      assert.equal(step.codeLines.length, 1);
      assert.ok(code[step.codeLines[0]-1]?.trim());
      for (const language of ["vi", "en"]) {
        const html = ui.stream352Board(step, axis, language);
        assert.match(html, /--cols:7;/);
        assert.doesNotMatch(html, /undefined|NaN|Infinity/);
        const frame = lesson.frames.find(f => steps[f.index] === step);
        if (frame && frame !== first) assert.equal(lesson.board(frame, undefined, language), html);
        if (step.dataStream352View.event === "bridge") assert.match(html, /grid-row:2/);
        if (step.dataStream352View.event === "absorb") assert.match(html, /dsr352-pending/);
      }
    }
  });

  test(`352 approach ${approach} handles duplicates, empty queries and sparse values`, () => {
    const {steps, answer} = problem.builder("getIntervals()|addNum(-2)|addNum(10000)|addNum(-1)|addNum(-1)|getIntervals()", {approach});
    assert.deepEqual(answer, [[], [[-2,-1],[10000,10000]]]);
    const lesson = ui.stream352Lesson(steps);
    const last = lesson.board(lesson.frames.at(-1), undefined, "vi");
    assert.match(last, /--cols:4;/);
    assert.match(last, /…/);
    assert.ok(lesson.frames.some(frame => lesson.board(frame, undefined, "en").includes("Duplicate")));
    const init = ui.stream352Lesson(problem.builder("SummaryRanges()", {approach}).steps);
    assert.match(init.board(init.frames[0], 0, "en"), /Correct/);
    assert.match(init.board(init.frames.at(-1), undefined, "vi"), /∅/);
  });
}
