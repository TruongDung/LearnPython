"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const catalog = require("../problems").SUPPORTED;
const scripts = ["problem-hints", "learn-mode", "learn-two-sum-1", "learn-islands-200"].map(name =>
  fs.readFileSync(require.resolve(`../public/${name}.js`), "utf8"));

function lesson(id, input = catalog[id].defaultInput, params = {}, result) {
  const problem = catalog[id];
  const panel = {
    dataset: {}, prepend(header) { this.header = header; }, append(footer) { this.footer = footer; },
    scrollIntoView() {}, toggleAttribute() {}, removeAttribute() {},
  };
  const document = {
    createElement() {
      return {
        addEventListener(_, fn) { this.click = fn; },
        querySelector() { return null; },
      };
    },
  };
  const { answer, steps } = result || problem[params.approach > 1 ? "builder" + params.approach : "builder"](input, params);
  const context = vm.createContext({
    window: {}, document, $: () => panel, steps, stepIndex: 0, answerValue: answer,
    lang: "vi", liveMode: false, problemData: problem, pick: field => field?.[context.lang] ?? field,
    escapeHtml: value => String(value).replaceAll("<", "&lt;"),
    stopPlay() {}, setCodeSnippetBlurred() {}, highlightPython: line => line,
    renderStep() { return context.window.learnMode.render(); },
  });
  for (const script of scripts) vm.runInContext(script, context);
  context.window.learnMode.start(input, params);
  context.renderStep();
  function click(action, value) {
    panel.header.click({ target: { closest: () => ({ dataset: { action, value } }) } });
  }
  return { context, panel, click, html: () => panel.header.innerHTML + panel.footer.innerHTML };
}

test("Two Sum keeps its interactive four-step lesson and exact Python lines", () => {
  const { context, click, html, panel } = lesson(1, "2,7,11,15", { target: 9 });
  const line = () => context.steps[context.stepIndex].lessonPictureView.line;
  assert.equal(line(), 5);
  assert.match(html(), /Bước 1 \/ 4/);
  assert.doesNotMatch(html(), /def twoSum/);
  click("guess", "11");
  assert.match(html(), /2 \+ 11 = 13/);
  click("guess", "7");
  assert.match(html(), /Đúng rồi/);
  click("next");
  assert.equal(line(), 8);
  assert.match(html(), /2 → 0/);
  click("debug");
  assert.equal(panel.dataset.studyMode, "debug");
  assert.equal(line(), 8);
  click("learn");
  click("next");
  assert.equal(line(), 6);
  click("code");
  assert.match(html(), /class="active"><small>6<\/small>\s+if complement in seen/);
  click("next");
  assert.equal(line(), 7);
  assert.match(html(), /\[1, 0\]/);
  click("debug-start");
  assert.equal(line(), 3);
  click("learn");
  click("reset");
  assert.equal(line(), 5);
  assert.doesNotMatch(html(), /Đúng rồi/);
});

test("duplicates, negative values and missing pairs use the solver's indices", () => {
  for (const [input, target, answer] of [["3,3", 6, "[1, 0]"], ["-5,7,3", -2, "[2, 0]"], ["3,4", 6, "[]"]]) {
    const { context, html, click } = lesson(1, input, { target });
    context.lang = "en";
    for (let i = 0; i < context.steps.length; i++) click("next");
    assert.ok(html().includes(">" + answer + "</strong>"));
    assert.match(html(), /Restart/);
    assert.doesNotMatch(html(), /undefined|NaN/);
    click("prev");
    assert.doesNotMatch(html(), /Restart/);
  }
});

test("Learn walks a real trace, including custom jumps and switching to Debug between milestones", () => {
  const { context, panel, html, click } = lesson(5, "babad", { approach: 1 });
  assert.match(html(), /bao nhiêu ký tự/);
  const guess = html().match(/data-value="(\d+)"[^>]*>3<\/button>/)[1];
  click("guess", guess);
  assert.match(html(), /Đúng rồi/);
  click("next");
  click("next");
  const milestone = context.stepIndex;
  assert.ok(milestone > 1);
  click("debug");
  assert.equal(context.stepIndex, milestone);
  context.stepIndex++;
  click("learn");
  assert.equal(context.stepIndex, milestone + 1);
  context.stepIndex = context.steps.length - 1;
  context.renderStep();
  assert.match(html(), /<code>bab<\/code>/);
  click("reset");
  assert.match(html(), /Bước 1 \/ 8/);
  context.liveMode = true;
  assert.equal(context.renderStep(), false);
  assert.equal(panel.header.hidden, true);
  assert.equal(panel.dataset.studyMode, undefined);
});

test("follow selected approach, escape custom input and handle a single step", () => {
  const result = { answer: "<script>", steps: [{ codeBlock: 3, codeLines: [3], final: true }] };
  const { context, click, html } = lesson(5, "<script> hello", { approach: 3 }, result);
  assert.doesNotMatch(html(), /<script>/);
  click("code");
  assert.ok(html().includes(catalog[5].code3[2]));
  context.lang = "en";
  click("next");
  assert.match(html(), /Result/);
  assert.match(html(), /&lt;script>/);
  click("prev");
  assert.match(html(), /Step 1 \/ 2/);
});

test("Cashier supplies a real trace for the sample bills", () => {
  const { answer, steps } = catalog[1357].builder(catalog[1357].defaultInput);
  assert.deepEqual(answer, [100, 200, 150]);
  assert.ok(steps.length > 1 && steps.at(-1).final);
});

test("questions have one correct option and support different result types", () => {
  const { context } = lesson(5, "abc", {}, { steps: [{}], answer: "a" });
  for (const value of [1, -2, 0, 2.5, false, null, [], [1,2], "[1,2]", "abc", { search: true }]) {
    const { options, expected } = context.learnQuestion(value, (vi, en) => en);
    assert.equal(options.length, new Set(options).size);
    assert.ok(options.length >= 2 && options.includes(expected));
  }
  assert.equal(context.learnQuestion("😊", x => x).expected, "1");
});

test("every catalog entry and selectable approach can open the shared lesson in either language", () => {
  const { context, html, click } = lesson(5, "abc", {}, { steps: [{}], answer: "a" });
  for (const problem of Object.values(catalog).filter(p => Number.isInteger(p.id))) {
    context.problemData = problem;
    const options = problem.extraParams?.find(p => p.key === "approach")?.options || [{value: 1}];
    for (const {value} of options) {
      const codeBlock = Number(value);
      context.steps = [{ codeLines: [1], codeBlock }, { codeLines: [2], codeBlock, final: true }];
      context.stepIndex = 0;
      context.answerValue = 0;
      context.window.learnMode.start(problem.defaultInput, { approach: value });
      for (const lang of ["vi","en"]) {
        context.lang = lang;
        assert.ok(context.renderStep(), problem.id);
        assert.match(html(), /data-action="guess"/);
        assert.ok(html().includes(problem.sourceLanguage === "javascript" ? "JavaScript" : "Python"), String(problem.id));
      }
      click("next");
      assert.ok(html().includes("Idea"));
      click("next");
      assert.match(html(), /<code>0<\/code>/);
    }
  }
});

test("200 shows the input map, highlights only one island and explains common guesses", () => {
  const { context, click, html } = lesson(200);
  assert.match(html(), /Có bao nhiêu đảo trên bản đồ/);
  assert.doesNotMatch(html(), /11000\|11000/);
  assert.equal(html().match(/data-action="island"/g).length, 7);
  assert.equal(html().match(/class="isle-water"/g).length, 13);
  click("island", "1");
  assert.equal(html().match(/is-selected/g).length, 4);
  click("island", "2");
  assert.equal(html().match(/is-selected/g).length, 1);
  click("guess", "7");
  assert.match(html(), /Đó là số ô đất/);
  click("guess", "1");
  assert.match(html(), /đường chéo/);
  context.lang = "en";
  click("guess", "3");
  assert.match(html(), /How many islands are on this map/);
  assert.match(html(), /Correct! 3 islands/);
  click("next");
  assert.match(html(), /Island A has 4 land tiles/);
  click("next");
  assert.match(html(), /Island B has 1 land tile/);
  click("next");
  assert.match(html(), /Island C has 2 land tiles/);
  click("next");
  assert.match(html(), /Result · 3 islands/);
  click("reset");
  assert.doesNotMatch(html(), /Correct!|is-selected/);
});

test("200 uses real trace positions for all five algorithms, including empty and diagonal maps", () => {
  const problem = catalog[200];
  for (let approach = 1; approach <= 5; approach++) {
    for (const [input, expected] of [["00|00", 0], ["10|01", 2], ["1,1|1,0", 1]]) {
      const result = problem.builder(input, { approach });
      const { context, click, html } = lesson(200, input, { approach }, result);
      assert.match(html(), new RegExp('data-action="guess" data-value="' + expected + '"'));
      click("guess", String(expected));
      assert.match(html(), /Đúng rồi/);
      click("code");
      let index = 0;
      while (index < result.steps.length - 1) {
        click("next");
        assert.ok(context.stepIndex > index);
        index = context.stepIndex;
        assert.match(html(), new RegExp('class="active"><small>' + result.steps[index].codeLines[0] + '</small>'));
      }
      assert.ok(html().includes("Kết quả · " + expected + " đảo"));
    }
  }
});
