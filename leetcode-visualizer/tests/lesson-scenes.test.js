"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  vm = require("node:vm");
const { SUPPORTED } = require("../problems");
const code = fs.readFileSync(require.resolve("../public/renderer-lesson-scenes.js"), "utf8");
const host = {
  querySelectorAll() {
    return [];
  },
};
const ctx = {
  window: {},
  document: { getElementById: () => host },
  escapeHtml: (value) => String(value).replaceAll("<", "&lt;"),
};
vm.runInNewContext(code, ctx);
const { lesson, debug, supports } = ctx.window.lessonScenes;
const ids = [
  111, 112, 113, 115, 116, 117, 118, 119, 122, 123, 124, 125, 128, 129, 130, 131, 132, 134, 135, 136, 137,
  138, 139, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 4130, 4131,
  4132, 4133, 4134, 4135, 4136, 4137, 4138, 4139,
];
test("Difference Array includes range boundaries, sparse deltas, 2D and implicit variations exactly once", () => {
  const tagged = Object.values(SUPPORTED).filter((p) => p.tags?.some((t) => t.key === "difference-array"));
  assert.deepEqual(
    tagged.map((p) => p.id),
    [
      370, 995, 1094, 1109, 1526, 1589, 1674, 1854, 1893, 1943, 2015, 2021, 2237, 2381, 2536, 2772, 2848,
      2916, 3009, 3229, 3346, 3347, 3355, 3356, 3362, 3453, 3515, 3529, 3655, 3888, 3964, 4008,
    ],
  );
  for (const p of tagged)
    assert.deepEqual(
      p.tags.filter((t) => t.key === "difference-array"),
      [{ key: "difference-array", vi: "Mảng hiệu", en: "Difference Array" }],
    );
});

function check(id, input, params = {}) {
  const p = SUPPORTED[id],
    block = Number(params.approach) || 1;
  const { steps, answer } = (p["builder" + block] || p.builder)(input, params);
  assert.ok(supports(id, steps[0]));
  assert.equal(steps.filter((s) => s.final).length, 1);
  const snapshot = JSON.stringify(steps);
  const board = lesson(steps, id);
  assert.equal(board.frames.at(-1).index, steps.length - 1);
  const invalid = /undefined|NaN|\[object Object\]/;
  for (const lang of ["vi", "en"]) {
    for (const frame of board.frames) {
      const html = board.board(frame, null, lang);
      assert.doesNotMatch(html, invalid);
      assert.ok(html.includes('data-scene="' + id + '"'));
    }
    for (let i = steps.length - 1; i >= 0; i--) {
      const step = steps[i];
      const snippet = p[block === 1 ? "code" : "code" + block];
      assert.equal(step.codeLines.length, 1);
      for (const line of step.codeLines) assert.ok(snippet[line - 1]?.trim(), id + " line " + line);
      debug(step, id, lang, steps, i);
      assert.doesNotMatch(host.innerHTML, invalid);
    }
  }
  assert.equal(JSON.stringify(steps), snapshot);
  return answer;
}
for (const id of ids)
  test("Learn & Debug #" + id + " preserve trace order and render both languages", () => {
    const p = SUPPORTED[id];
    const params = Object.fromEntries((p.extraParams || []).map((q) => [q.key, q.default]));
    const variants = p.extraParams?.find((q) => q.key === "approach")?.options || [{}];
    for (const option of variants) check(id, p.defaultInput, { ...params, approach: option.value });
  });
test("Leaves, duplicates, sparse levels and missing children", () => {
  for (const approach of [1, 2]) {
    assert.equal(check(111, "1,null,2,null,3", { approach }), 3);
    assert.equal(check(111, "[]", { approach }), 0);
  }
  assert.equal(check(112, "1,2", { target: 1 }), false);
  assert.equal(check(112, "1,null,-1", { target: 0 }), true);
  assert.deepEqual(check(113, "1,2,2", { target: 3 }), [
    [1, 2],
    [1, 2],
  ]);
  assert.deepEqual(check(113, SUPPORTED[113].defaultInput), [
    [5, 4, 11, 2],
    [5, 8, 4, 5],
  ]);
  assert.deepEqual(check(117, "1,2,3,4,null,null,5"), ["1 → #", "2 → 3 → #", "4 → 5 → #"]);
});
test("List rewiring and linear scans handle boundary cases", () => {
  assert.deepEqual(check(138, "4:1,4:0"), [
    [4, 1],
    [4, 0],
  ]);
  assert.equal(check(141, "2,2", { pos: -1 }), false);
  assert.equal(check(141, "2", { pos: 0 }), true);
  assert.deepEqual(check(143, "1,2,3,4"), [1, 4, 2, 3]);
  assert.deepEqual(check(148, [2, -1, 2]), [-1, 2, 2]);
  assert.equal(check(125, "!!!"), true);
  assert.equal(check(125, "a<b"), false);
  assert.equal(check(139, "catsandog", { wordDict: "cats,dog,sand,and,cat" }), false);
  assert.equal(check(150, ["-7", "3", "/"]), -2);
  assert.equal(check(122, [8, 7, 6], { approach: 2 }), 0);
});

test("157 clears the previous take on reading and stops at EOF or n", () => {
  for (const [file, n] of [
    ["", 6],
    ["abc", 9],
    ["abcdef", 0],
    ["abcdefg", 5],
    ["a  b", 4],
  ]) {
    assert.equal(check(157, JSON.stringify([file, n])), file.slice(0, n));
  }
  const p = SUPPORTED[157],
    { steps } = p.builder(p.defaultInput);
  const i = steps.findLastIndex((step) => step.codeLines[0] === 7);
  debug(steps[i], 157, "vi", steps, i);
  assert.doesNotMatch(host.innerHTML, /data-study-state="correct"/);
  debug(steps.at(-1), 157, "vi", steps, steps.length - 1);
  assert.equal(host.innerHTML.match(/data-study-state="correct"/g).length, 2);
});

test("4130 handles both transfer directions, time zero and maximum queues", () => {
  for (const [a, c, minutes] of [
    [9, 15, 5],
    [6, 16, 5],
    [7, 3, 0],
    [0, 0, 0],
    [0, 11, 0],
    [0, 12, 5],
    [100, 100, 60],
    [100, 7, 0],
    [100, 8, 5],
  ]) {
    assert.equal(check(4130, JSON.stringify([a, c])), minutes);
    const { steps } = SUPPORTED[4130].builder(JSON.stringify([a, c]));
    for (const step of steps) {
      const v = step.catalogLessonView,
        bag = v.bag;
      if (bag.forAdults == null) continue;
      assert.equal(bag.forKids + bag.forAdults, Math.min(12, bag.kids + bag.adults));
      assert.equal(bag.forKids, Math.min(bag.kids, 8 + Math.max(0, 4 - bag.adults)));
      if (step.final) assert.equal(bag.kids, bag.forKids);
    }
  }
  for (const bad of ["[-1,5]", "[2,101]", "[1.5,0]", "[null,0]"])
    assert.throws(() => SUPPORTED[4130].builder(bad), RangeError);
});

test("115 retains every update at 32 × 32 and keeps earlier rows immutable", () => {
  const s = "a".repeat(32);
  const run = SUPPORTED[115].builder(s, { t: s });
  const expanded = ctx.window.lessonScenes.expandRows(run.steps);
  assert.equal(expanded.filter((step) => step.codeLines[0] === 10).length, 1024);
  const v = expanded.at(-1).studyNativeView;
  assert.equal(v.trace.truncated, false);
  assert.equal(v.locals.dp[32][32], run.answer);
  assert.equal(v.locals.dp[32][16], 601080390);
  const first = expanded.find((step) => step.codeLines[0] === 10).studyNativeView;
  assert.equal(first.locals.dp[1][1], 1);
  assert.equal(first.locals.dp[2][1], 0);
  assert.equal(first.locals.dp[32][32], 0);
  assert.equal(run.steps.at(-1).studyNativeView.locals.dp, undefined);
});

test("4131 handles wraparound and resets the shift and output between words", () => {
  const p = SUPPORTED[4131];
  assert.equal(check(4131, "abc#1"), "zab");
  assert.equal(check(4131, "az#2 bcd#27"), "yx abc");
  assert.equal(check(4131, "a#26 az#52 a#1000000000"), "a az o");
  const { steps } = p.builder("az#2 bcd#27");
  const frames = steps.map((s) => s.messageView);
  assert.deepEqual(
    frames.filter((v) => v.line === 14).map((v) => v.output),
    ["y", "yx", "yx a", "yx ab", "yx abc"],
  );
  assert.deepEqual(
    frames.filter((v) => v.line === 8).map((v) => v.shift),
    [2, 1],
  );
  assert.deepEqual(
    frames.filter((v) => v.line === 13).map((v) => v.dest),
    [24, 23, 0, 1, 2],
  );
  debug(steps[0], 4131, "vi", steps, 0);
  assert.equal(host.innerHTML.match(/<circle /g).length, 26);
  assert.doesNotMatch(host.innerHTML, /data-study-state=""/);
  for (const value of ["ab#0", "A#3", "a#01", "a#1000000001", "a#2  b#3", " b#3", "a"])
    assert.throws(() => p.builder(value), RangeError);
  const long = p.builder("a".repeat(99998) + "#1");
  assert.equal(long.answer, "z".repeat(99998));
  assert.equal(long.steps.at(-1).messageView.truncated, true);
  assert.equal(long.steps.at(-1).codeLines[0], 18);
});

test("142 uses ListNode identity at the exact add, advance, membership and return lines", () => {
  const p = SUPPORTED[142];
  const input = "[[7,7,7],1]";
  assert.equal(check(142, input), 1);
  const { steps } = p.builder(input);
  const states = steps.map((s) => s.catalogLessonView);
  assert.deepEqual(
    states.map((v) => v.line),
    [3, 4, 5, 6, 9, 10, 5, 6, 9, 10, 5, 6, 9, 10, 5, 6, 7],
  );
  assert.deepEqual(
    states.filter((v) => v.line === 9).map((v) => v.cycle.seen),
    [[0], [0, 1], [0, 1, 2]],
  );
  assert.deepEqual(
    states.filter((v) => v.line === 10).map((v) => v.cycle.node),
    [1, 2, 1],
  );
  assert.deepEqual(
    states.filter((v) => v.line === 6).map((v) => v.cycle.hit),
    [false, false, false, true],
  );
  assert.equal(states.at(-1).returned.id, states[6].locals.node.id);
  const board = lesson(steps, 142);
  for (const lang of ["vi", "en"]) {
    const hit = board.board(board.frames.at(-2), null, lang);
    assert.match(hit, /data-study-state="correct"[^>]*data-index="1"/);
    assert.match(hit, /data-study-state="correct"[^>]*data-member="1"/);
    assert.doesNotMatch(hit, /slow|fast|Floyd/);
    const end = board.board(board.frames.at(-1), null, lang);
    assert.match(end, /data-study-state="best"[^>]*data-index="1"/);
  }
  for (const [values, pos] of [
    [[], -1],
    [[5], -1],
    [[5], 0],
    [[3, 3], 0],
    [[1, 2, 3], -1],
    [[0, 1, 2, 3], 3],
  ]) {
    assert.equal(check(142, JSON.stringify([values, pos])), pos);
  }
  for (const value of ["[[1],1]", "[[1],-2]", "[[],0]", "[[1],0.5]"])
    assert.throws(() => p.builder(value), RangeError);
});

test("141 draws one circular arc per cycle edge and tracks both hops of fast", () => {
  for (const pos of [-1, 0, 1, 2, 3]) {
    const { steps, answer } = SUPPORTED[141].builder("3,2,0,-4", { pos });
    assert.equal(answer, pos >= 0);
    const board = lesson(steps, 141);
    const html = board.board(board.frames[0], null, "vi");
    assert.equal((html.match(/ A[\d.]+ [\d.]+ 0 [01] 1 /g) || []).length, pos < 0 ? 0 : 4 - pos);
    assert.equal(html.includes('data-index="none"'), pos < 0);
    const jumps = steps.filter((s) => s.codeLines[0] === 7).map((s) => s.listWalk.pointers.path);
    assert.deepEqual(jumps[0], [0, 1, 2]);
    assert.deepEqual(jumps[1], [2, 3, pos < 0 ? null : pos]);
    assert.equal(steps.at(-1).listWalk.pointers.matched, answer);
  }
});

test("142 Floyd distinguishes the meeting point from the cycle entry on the executed Python lines", () => {
  const p = SUPPORTED[142];
  const { steps, answer } = p.builder2(p.defaultInput);
  assert.equal(answer, 1);
  assert.ok(steps.every((s) => s.codeBlock === 2));
  assert.deepEqual(
    steps.map((s) => s.codeLines[0]),
    [3, 5, 6, 7, 9, 5, 6, 7, 9, 5, 6, 7, 9, 10, 12, 13, 14, 12, 16],
  );
  const pointers = steps.map((s) => s.catalogLessonView.pointers);
  assert.deepEqual(
    pointers.filter((v) => v.matched).map((v) => [v.phase, v.slow, v.fast]),
    [
      [1, 3, 3],
      [2, 1, 1],
    ],
  );
  assert.deepEqual(
    pointers.filter((v) => v.moved === "fast").map((v) => v.path),
    [
      [0, 1, 2],
      [2, 3, 1],
      [1, 2, 3],
      [3, 1],
    ],
  );
  assert.deepEqual(pointers.find((v) => v.reset).path, [3, 0]);
  const board = lesson(steps, 142);
  for (const frame of board.frames) {
    const html = board.board(frame, null, "en");
    assert.match(html, /ls-round/);
    assert.doesNotMatch(html, /node_seen/);
  }
  for (let n = 0; n <= 5; n++) {
    for (let pos = -1; pos < n; pos++) {
      const input = JSON.stringify([Array(n).fill(7), pos]);
      assert.equal(check(142, input, { approach: 2 }), pos);
    }
  }
});

test("4132 skips the forbidden prefix even when the colliding value is the maximum", () => {
  for (const [a, k, expected] of [
    [[1, 2, 3], 6, []],
    [[2, 2, 2], 4, []],
    [[1, 3, 3], 4, [3, 3, 1]],
    [[3, 1, 4, 2], 5, [1, 2, 3, 4]],
    [[3, 1, 4, 2], 3, [1, 4, 3, 2]],
  ])
    assert.deepEqual(check(4132, JSON.stringify([a, k])), expected);
  const { practiceMatches } = vm.runInNewContext(
    fs.readFileSync(require.resolve("../public/practice.js"), "utf8") + "\n;({practiceMatches})",
  );
  const judge = (actual) => practiceMatches(4132, [[1, 2, 3], 3], [1, 3, 2], actual);
  assert.equal(judge([2, 3, 1]), true);
  assert.equal(judge([1, 2, 3]), false);
  assert.equal(judge([2, 3, 3]), false);
});

test("4133 mirror witness preserves order, ignores the center and supports negative sums", () => {
  for (const [a, expected] of [
    [[1, 2, 1, 2], 4],
    [[1, 2, 3], 1],
    [[0], 1],
    [[4, -5, 9, 2, 3, -4], 5],
    [[-2, 7, -2], 3],
  ]) {
    const input = JSON.stringify(a);
    assert.equal(check(4133, input), expected);
    const { picks, local } = SUPPORTED[4133].builder(input).steps.at(-1).walkView;
    if (expected === 1) continue;
    assert.equal(picks.length, 2 * local.half);
    const sum = (ids) => ids.reduce((s, i) => s + a[i], 0);
    assert.equal(sum(picks.slice(0, local.half)), sum(picks.slice(local.half)));
    assert.ok(picks[local.half] - picks[local.half - 1] > local.gap);
  }
});

test("4134 always reads the original row, even when both rules apply", () => {
  assert.deepEqual(check(4134, "[[1,1,2,2],2]"), [-1, -1, 2, 2]);
  const { steps } = SUPPORTED[4134].builder("[[1,2,3],1]");
  assert.deepEqual(
    steps
      .filter((s) => [9, 11].includes(s.walkView.line) && s.walkView.local.i === 1)
      .map((s) => s.walkView.local.updated[1]),
    [3, 2],
  );
  assert.deepEqual(steps.at(-1).walkView.source, [1, 2, 3]);
  const long = SUPPORTED[4134].builder("[[1,2,3,4,5,6],100]");
  assert.ok(long.steps.at(-1).walkView.skipped);
  assert.deepEqual(long.answer, [-99, 2, 3, 4, 5, 106]);
});

test("4135 counts the step through the boundary and rejects mismatched doors", () => {
  const p = SUPPORTED[4135];
  assert.equal(check(4135, "[[[6,12],[3,9]],[1,1]]"), -1);
  for (const bit of [1, 2, 4, 8]) assert.equal(check(4135, JSON.stringify([[[bit]], [0, 0]])), 1);
  const { steps, answer } = p.builder(p.defaultInput);
  assert.equal(answer, 4);
  assert.deepEqual(steps.at(-1).walkView.route, [
    [-1, 0],
    [0, 0],
    [0, 1],
    [1, 1],
    [1, 2],
  ]);
  assert.throws(() => p.builder("[[[2,0]],[0,0]]"), RangeError);
});

test("4136 merges values globally and 4137 reconstructs the minimum-cost path", () => {
  assert.equal(check(4136, "[1,1,2,2]"), 1);
  assert.equal(check(4136, "[3,4,3]"), 0);
  assert.equal(check(4136, "[1,2,3,3,1,4]"), 2);
  assert.equal(check(4137, "[[2,1,0],[2,1],[5,8]]"), -1);
  assert.equal(check(4137, "[[0],[1],[1]]"), 0);
  const p = SUPPORTED[4137],
    { steps, answer } = p.builder(p.defaultInput);
  assert.equal(answer, 9);
  assert.deepEqual(
    steps.at(-1).walkView.route.map((m) => [m.length, m.fee]),
    [
      [4, 7],
      [2, 2],
    ],
  );
  assert.equal(check(4137, "[[0,1,3,2],[2,3,4],[1,1,9]]"), 12);
  assert.throws(() => p.builder("[[0,0],[1],[2]]"), RangeError);
});

test("4137 draws all choices before the first heap pop and connects the winning flips", () => {
  const p = SUPPORTED[4137];
  const { steps } = p.builder(p.defaultInput);
  const board = lesson(steps, 4137);
  for (const lang of ["vi", "en"]) {
    for (const frame of board.frames.slice(0, 2)) {
      const html = board.board(frame, null, lang);
      assert.match(html, /data-flip="2" data-cost="2" data-next="2,3,0,1"/);
      assert.match(html, /data-flip="3" data-cost="3" data-next="0,2,3,1"/);
      assert.match(html, /data-flip="4" data-cost="7" data-next="1,0,2,3"/);
    }
    const end = board.board(board.frames.at(-1), null, lang);
    assert.deepEqual(end.match(/data-flip="\d+"/g), ['data-flip="4"', 'data-flip="2"']);
    assert.equal(end.match(/<path /g).length, 8);
    assert.match(end, /7 \+ 2 = 9/);
    const i = steps.findIndex(s => s.walkView.line === 18);
    debug(steps[i], 4137, lang, steps, i);
    assert.equal(host.innerHTML.match(/<path /g).length, 4);
  }
});

test("4138 edits shared valleys and respects the closing edge of even and odd rings", () => {
  const p = SUPPORTED[4138];
  assert.equal(p.premium, true);
  assert.deepEqual(p.builder(p.defaultInput).steps.at(-1).walkView.preview, [1, 6, 5, 6, 2]);
  for (const [a, k, expected] of [
    [[3, 7, 3], 2, -1],
    [[2, 1, 2], 1, 1],
    [[1, 6, 9, 6, 2], 2, 4],
    [[1, 2], 0, 0],
    [[5, 5], 1, 1],
    [[0, 0, 0, 0], 2, 2],
    [[3, 1, 2, 4, 5, 4], 3, 5],
    [[6, 1, 4, 1, 0, 1, 0], 2, 0],
  ]) {
    const input = JSON.stringify([a, k]);
    const { answer, steps } = p.builder(input);
    assert.equal(answer, expected, input);
    if (answer < 0 || !k) continue;
    const { preview } = steps.at(-1).walkView;
    assert.ok(preview.filter((x, i) => x > preview.at(i - 1) && x > preview[(i + 1) % a.length]).length >= k);
    assert.equal(
      preview.reduce((s, x, i) => s + Math.abs(x - a[i]), 0),
      answer,
    );
  }
});

test("4139 counts the starting index, regardless of the values", () => {
  assert.equal(check(4139, "[100,1]"), 1);
  assert.equal(check(4139, "[8,8,8,8,8]"), 3);
  assert.equal(check(4139, "[12,5,10,13,15,6]"), 3);
});
