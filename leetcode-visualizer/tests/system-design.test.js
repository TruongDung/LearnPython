"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const asset = (file) => fs.readFileSync(require.resolve("../public/" + file), "utf8");
const stages = vm.runInNewContext(asset("system-design/course.js") + "\nsystemDesignCourse");

test("System Design sits alongside the other three navigation links", () => {
  for (const page of ["index.html", "system-design.html"]) {
    const nav = asset(page).match(/<nav class="path-nav">([\s\S]*?)<\/nav>/)[1];
    const links = [...nav.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/^\.\//, ""));
    assert.deepEqual(links, ["#path", "#library", "complexity.html", "system-design.html"]);
  }
});

test("12 bilingual interview stages include a four-part diagram, exercise and official reading", () => {
  assert.equal(stages.length, 12);
  assert.equal(new Set(stages.map((s) => s.title[1])).size, 12);
  for (const stage of stages) {
    assert.equal(stage.flow.length, 4);
    for (const pair of [
      stage.title,
      stage.question,
      stage.task,
      stage.answer,
      ...stage.flow.map((node) => node.slice(2)),
    ]) {
      assert.equal(pair.length, 2);
      assert.ok(pair.every((text) => text.trim().length));
    }
    assert.equal(new URL(stage.ref[1]).protocol, "https:");
  }
  for (let i = 0; i < 10; i++) {
    const file = require.resolve("../public/system-design/0" + i + ".png");
    assert.equal(fs.readFileSync(file).subarray(1, 4).toString(), "PNG");
  }
});

test("Every roadmap topic opens bilingual theory and a worked ordering example", () => {
  const theory = vm.runInNewContext(asset("system-design/theory.js") + "\nsystemDesignTheory");
  const html = asset("system-design.html");
  assert.match(html, /defer src="system-design\/theory\.js[^"]*"[\s\S]*defer src="system-design\/page\.js/);
  assert.equal(theory.length, stages.length);
  const minimumCounts = [10, 10, 11, 11, 11, 13, 11, 13, 11, 4, 5, 6];
  for (const [i, entries] of theory.entries()) {
    assert.ok(entries.length >= minimumCounts[i], "Missing topic in stage " + (i + 1));
    for (const language of [0, 1]) {
      assert.equal(new Set(entries.map((e) => e.title[language])).size, entries.length);
    }
    for (const entry of entries) {
      for (const pair of [entry.title, entry.theory, entry.example]) {
        assert.equal(pair.length, 2);
        assert.ok(pair.every((s) => s.trim().length));
      }
      if (entry.ref) assert.equal(new URL(entry.ref[1]).protocol, "https:");
    }
    for (const [label, number] of Object.entries(stages[i].topics)) {
      assert.ok(Number.isInteger(number) && entries[number - 1], "Invalid topic shortcut " + label);
    }
  }
});
