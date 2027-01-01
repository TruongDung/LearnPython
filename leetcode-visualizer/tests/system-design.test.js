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
  const minimumCounts = [10, 17, 11, 11, 31, 13, 11, 26, 11, 4, 5, 6];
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

function designContext() {
  return vm.runInNewContext(
    ["course", "theory", "interview", "shortener", "checks", "search", "figures"]
      .map((name) => asset("system-design/" + name + ".js"))
      .join("\n") +
      "\n;({systemDesignTheory,designSearchIndex,findDesignMatches,designFigure,designChecks,shortenerTasks,shortenerStage})",
  );
}

test("Every theory topic renders a distinct diagram in both languages with valid icons", () => {
  const { systemDesignTheory, designFigure } = designContext();
  const shapes = vm.runInNewContext(
    "(" + asset("system-design/page.js").match(/const shapes = (\{[\s\S]*?\n  \});/)[1] + ")",
  );
  for (const vi of [true, false]) {
    const seen = new Set();
    for (const { figure } of systemDesignTheory.flat()) {
      const { svg } = designFigure(figure, vi, shapes);
      assert.match(svg, /^<svg .*<text .*<\/svg>$/);
      assert.doesNotMatch(svg, /undefined|NaN|\|/);
      assert.ok(!seen.has(svg), figure);
      seen.add(svg);
    }
  }
});

test("Search resolves bilingual keywords, examples, exercises, references and interview rounds", () => {
  const { designSearchIndex, findDesignMatches, systemDesignTheory } = designContext();
  for (const lang of [0, 1]) {
    const index = designSearchIndex(lang);
    const find = (query) => findDesignMatches(index, query);
    for (const [query, id, topic] of [
      ["dong ho logic", 6, 13],
      ["HÀNG   ĐỢI", 7, 1],
      ["cache-aside", 5, 8],
      ["CAP", 6, 2],
      ["ttl", 5, 9],
      ["p95", 12, 3],
      ["webRTC", 2, 15],
      ["SYN-ACK", 2, 12],
      ["FIFO", 7, 1],
      ["Hello Interview", 2, 11],
      ["networking essentials", 2, 11],
    ]) {
      const hit = find(query)[0];
      assert.equal(hit?.id, id, query);
      assert.equal(hit?.topic, topic, query);
    }
    assert.equal(find("CI/CD").filter((e) => e.id === 11).length, 2);
    assert.equal(find("flash sale")[0].round, 0);
    assert.ok(find("20.000").some((e) => e.round === 1));
    assert.ok(find("40 RPS").some((e) => e.exercise && e.id === 1));
    assert.equal(find("khongcoketqua").length, 0);
    assert.equal(find("  ").length, 0);
    assert.equal(find(".*[").length, 0);
    assert.equal(
      systemDesignTheory[1][10].ref[1],
      "https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials",
    );
  }
});

test("Temporal covers recovery, the ambiguous charge and a dedicated interview case", () => {
  const { systemDesignTheory, designSearchIndex, findDesignMatches, designFigure } = designContext();
  const architecture = stages[7];
  const start = architecture.topics.Temporal;
  const entries = systemDesignTheory[7].filter((entry) => entry.series === "Temporal");
  assert.equal(entries.length, 13);
  const introduction = systemDesignTheory[7][start - 1];
  assert.equal(introduction.ref[1], "https://www.hellointerview.com/learn/system-design/deep-dives/temporal");
  assert.equal(architecture.cases.Temporal.flow.length, 4);
  for (const lang of [0, 1]) {
    const index = designSearchIndex(lang);
    const results = findDesignMatches(index, "Temporal");
    assert.equal(results[0].topic, start);
    assert.equal(results.filter((hit) => hit.topic).length, entries.length);
    assert.equal(findDesignMatches(index, "hai thu tu den")[0].exercise, true);
    assert.ok(
      findDesignMatches(index, "deadline refund").some((hit) => hit.series === "Temporal" && hit.exercise),
    );
    const choice = introduction.comparison;
    assert.match(choice.example[lang], /pay-42/);
    assert.match(designFigure(choice.figure, lang === 0).labels, /pay-42/);
    assert.notEqual(
      designFigure(introduction.figure, lang === 0).labels,
      designFigure(choice.figure, lang === 0).labels,
    );
  }
});

test("Redis lessons, commands and comparison results are discoverable in both languages", () => {
  const { systemDesignTheory, designSearchIndex, findDesignMatches, designFigure } = designContext();
  const start = stages[4].topics.Redis;
  const entries = systemDesignTheory[4].filter((e) => e.series === "Redis");
  assert.equal(entries.length, 20);
  assert.equal(
    systemDesignTheory[4][start - 1].ref[1],
    "https://www.hellointerview.com/learn/system-design/deep-dives/redis",
  );
  assert.equal(stages[4].cases.Redis.flow.length, 4);
  for (const lang of [0, 1]) {
    const docs = designSearchIndex(lang);
    const find = (q) => findDesignMatches(docs, q);
    assert.equal(find("Redis")[0].topic, start);
    assert.equal(find("Redis").filter((hit) => hit.topic && hit.id === 5).length, entries.length);
    for (const [q, figure] of [
      ["HGET", "redisTypes"],
      ["ZINCRBY", "redisTop"],
      ["GEOSEARCH", "redisGeo"],
      ["xread streams", "redisSub"],
      ["BF.EXISTS", "redisBloom"],
      ["redis hot keys", "redisHot"],
    ]) {
      const hit = find(q)[0];
      assert.equal(systemDesignTheory[hit.id - 1][hit.topic - 1].figure, figure, q);
    }
    assert.equal(find("XREAD STREAMS")[0].alternate, true);
    assert.ok(find("additional reads").some((hit) => hit.series === "Redis" && hit.exercise));
    for (const entry of entries) {
      if (entry.comparison) {
        const alt = entry.comparison;
        assert.equal(alt.options.length, 2);
        assert.notEqual(
          designFigure(entry.figure, lang === 0).labels,
          designFigure(alt.figure, lang === 0).labels,
        );
      }
      for (const [command, result] of [...(entry.commands || []), ...(entry.comparison?.commands || [])]) {
        assert.ok(command.trim() && result.trim());
      }
    }
  }
});

test("Each beginner lesson has three illustrated steps, a bilingual check and a matching advanced topic", () => {
  const { systemDesignTheory, shortenerTasks } = designContext();
  const topics = [...systemDesignTheory, shortenerTasks];
  const { designBasics, guideImage } = vm.runInNewContext(
    asset("system-design/basics.js") + "\n;({designBasics,guideImage})",
  );
  const shapes = vm.runInNewContext(
    "(" + asset("system-design/page.js").match(/const shapes = (\{[\s\S]*?\n  \});/)[1] + ")",
  );
  assert.equal(designBasics.length, stages.length + 1);
  for (const [index, { name, title, steps, quiz, figure }] of designBasics.entries()) {
    assert.equal(topics[index].filter((entry) => entry.figure === figure).length, 1, figure);
    assert.equal(steps.length, 3);
    assert.equal(quiz.answers.length, 2);
    assert.ok([0, 1].includes(quiz.correct));
    for (const pair of [
      name,
      title,
      quiz.question,
      quiz.why,
      ...quiz.answers,
      ...steps.flatMap((s) => [s.label, s.explain]),
    ]) {
      assert.equal(pair.length, 2);
      assert.ok(pair.every((text) => text.trim().length > 0));
    }
    for (const step of steps) {
      const art = guideImage(step.image, (key) => shapes[key]);
      assert.ok(art && !art.includes("undefined"), step.image);
    }
    for (const lang of [0, 1]) {
      assert.notEqual(quiz.answers[0][lang], quiz.answers[1][lang]);
      assert.equal(new Set(steps.map((step) => step.explain[lang])).size, 3);
    }
  }
});

test("Each of the 156 topics has a unique bilingual prediction and a diagram with three reveal stages", () => {
  const { designChecks, systemDesignTheory, designFigure, shortenerTasks } = designContext();
  const entries = systemDesignTheory.flat();
  assert.equal(entries.length, 156);
  assert.equal(Object.keys(designChecks).length, entries.length);
  const prompts = new Set();
  for (const entry of [...entries, ...shortenerTasks]) {
    const check = designChecks[entry.figure] ?? entry;
    assert.ok([0, 1].includes(check.correct), entry.figure);
    assert.equal(check.choices.length, 2);
    for (const lang of [0, 1]) {
      const prompt = check.prompt[lang];
      assert.ok(prompt.trim() && !prompts.has(prompt), entry.figure);
      prompts.add(prompt);
      const choices = check.choices.map((c) => c[lang].trim());
      assert.ok(choices.every(Boolean) && choices[0] !== choices[1], entry.figure);
      const { svg } = designFigure(entry.figure, lang === 0);
      for (const n of [1, 2, 3]) assert.ok(svg.includes('data-layer="' + n + '"'), entry.figure);
    }
  }
});
test("Stage 13 uses the shared lesson layout and has six searchable URL Shortener exercises", () => {
  const { shortenerTasks, shortenerStage, designSearchIndex, findDesignMatches } = designContext();
  assert.doesNotMatch(asset("system-design.html"), /id="exerciseMenu"/);
  assert.equal(shortenerStage.flow.length, 4);
  assert.deepEqual(Object.values(shortenerStage.topics), [1, 2, 3, 4, 5, 6]);
  assert.equal(shortenerTasks.length, 6);
  for (const lang of [0, 1]) {
    for (const field of ["title", "question", "task", "answer"]) assert.ok(shortenerStage[field][lang].trim());
    for (const task of shortenerTasks)
      assert.ok(task.theory[lang] && task.why[lang] && task.detail && task.title[lang]);
    const index = designSearchIndex(lang);
    for (const query of ["rut gon url", "URL shortener"]) {
      const hit = findDesignMatches(index, query)[0];
      assert.equal(hit.shortener, true);
      assert.equal(hit.exercise, true);
    }
  }
});
test("Short links keep their original destination on conflict, fill the cache, and expire even after a hit", () => {
  const create = vm.runInNewContext(asset("system-design/shortener.js") + "\ncreateShortenerSimulation");
  const codes = ["taken", "fresh"];
  const model = create(() => codes.shift());
  const url = "https://shop.example/menu";
  assert.equal(model.visit("taken").status, 404);
  assert.equal(model.create(url, "taken").status, 201);
  assert.equal(model.create(url + "/other", "taken").status, 409);
  assert.equal(model.visit("taken").hit, false);
  const second = model.visit("taken");
  assert.equal(second.hit, true);
  assert.equal(second.status, 302);
  assert.equal(second.url, url);
  assert.equal(model.create(url + "/other").code, "fresh");
  assert.ok(model.expire("taken"));
  assert.equal(model.visit("taken").status, 410);
  assert.equal(model.visit("fresh").url, url + "/other");
  const collision = create(() => "same");
  assert.equal(collision.create(url).status, 201);
  assert.equal(collision.create(url + "/other").status, 503);
});
