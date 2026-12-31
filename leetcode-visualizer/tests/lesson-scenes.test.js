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
  4132, 4133, 4134, 4135, 4136, 4137, 4138, 4139, 4140, 4141, 4142, 4143, 4144, 4145, 4146, 4147, 4148, 4149,
  4150, 4151, 4152, 4153, 4154, 4155, 4156, 2053, 2054, 2055, 2057, 2058, 2059, 2061, 2062, 2064, 2065, 2066, 2067, 2068, 2069, 2070, 2071, 2072, 2073, 2074, 2075, 2076, 2077, 2078, 4050, 9025, 1791, 2183, 4001, 4002, 4003, 4004, 4005, 4006, 3530, 4007,
  4008, 4010, 4011, 4012, 4013, 4014, 4015, 4016, 4017, 4018, 4019, 4020, 4021, 4022, 4023, 4024,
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
    const i = steps.findIndex((s) => s.walkView.line === 18);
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

test("4140 counts only equal sums at least d apart on the actual Python lines", () => {
  const p = SUPPORTED[4140];
  assert.equal(check(4140, [12, 21, 30, 3], { d: 1 }), 6);
  assert.equal(check(4140, [13, 23, 5, 31], { d: 2 }), 1);
  assert.equal(check(4140, [5], { d: 1 }), 0);
  assert.equal(check(4140, [1, 10, 100], { d: 3 }), 0);
  assert.equal(check(4140, [1000000000, 1, 10, 100, 1000, 1, 1, 1, 1], { d: 8 }), 1);
  const { answer, steps } = p.builder(p.defaultInput, { d: 2 });
  assert.equal(answer, 3);
  const states = (line) => steps.filter((s) => s.codeLines[0] === line).map((s) => s.walkView);
  assert.deepEqual(
    states(9).map((v) => v.freq),
    [{ 4: 1 }, { 4: 1, 5: 1 }, { 4: 1, 5: 2 }],
  );
  assert.deepEqual(
    states(12).map((v) => [v.j, v.matches, v.ans]),
    [
      [2, 0, 0],
      [3, 1, 0],
      [4, 2, 1],
    ],
  );
  assert.deepEqual(
    states(13).map((v) => v.ans),
    [0, 1, 3],
  );
  const board = lesson(steps, 4140);
  const start = board.board(board.frames[0], null, "vi");
  assert.match(start, /data-pair="1,2" data-study-state="invalid"/);
  assert.match(start, /data-pair="0,3" data-study-state="correct"/);
  const end = board.board(board.frames.at(-1), null, "en");
  assert.deepEqual(end.match(/data-pair="[^"]+"/g), [
    'data-pair="0,3"',
    'data-pair="1,4"',
    'data-pair="2,4"',
  ]);
  for (const [input, d] of [
    [[], 1],
    [[1, 2], 0],
    [[1, 2], 3],
    [[0], 1],
    [[1e9 + 1], 1],
    [[1, 2], 1.5],
  ])
    assert.throws(() => p.builder(input, { d }), RangeError);
});

test("4140 bounds the replay but preserves the full count beyond 32 bits", () => {
  const { answer, steps } = SUPPORTED[4140].builder(Array(100000).fill(99), { d: 1 });
  assert.equal(answer, 4999950000);
  assert.ok(steps.at(-1).walkView.skipped);
  assert.equal(steps.at(-1).walkView.ans, answer);
  assert.ok(steps.every((step) => step.walkView.columns.length <= 7));
});

test("4141 links values across a skipped index and updates the correct DP cell", () => {
  const p = SUPPORTED[4141];
  assert.equal(check(4141, [1, 4, 6, 10]), 3);
  assert.equal(check(4141, [4, 4]), 1);
  assert.equal(check(4141, [1, 2, 1]), 1);
  assert.equal(check(4141, [10, 7, 2]), 3);
  const { steps, answer } = p.builder([1, 4, 10, 9, 6]);
  assert.equal(answer, 4);
  const table = steps.find((s) => s.walkView.line === 15).walkView.sieve;
  assert.deepEqual(table, [0, 0, 1, 1, 0, 1, 0, 1, 0, 0]);
  const hit = steps.findIndex((s) => s.walkView.line === 21 && s.walkView.i === 3 && s.walkView.j === 1);
  assert.equal(steps[hit].walkView.gap, 5);
  assert.equal(steps[hit].walkView.valid, true);
  assert.equal(steps[hit].walkView.columns[3].length, 1);
  assert.equal(steps[hit + 1].walkView.columns[3].length, 3);
  const end = steps.at(-1).walkView;
  assert.deepEqual(
    end.edges.map((e) => [e.from, e.to, e.gap]),
    [
      [0, 1, 3],
      [1, 3, 5],
      [3, 4, 3],
    ],
  );
  assert.deepEqual(
    end.columns.map((c) => c.length),
    [1, 2, 1, 3, 4],
  );
  assert.throws(() => p.builder([1]), RangeError);
  assert.throws(() => p.builder([1, 10000001]), RangeError);
});

test("4141 retains a real witness and answer when replay is shortened", () => {
  const p = SUPPORTED[4141];
  const { steps, answer } = p.builder(Array.from({ length: 1000 }, (_, i) => 2 * i + 1));
  assert.equal(answer, 1000);
  assert.ok(steps.at(-1).walkView.skipped);
  assert.equal(steps.at(-1).walkView.edges.length, 5);
  assert.equal(steps.at(-1).walkView.columns.at(-1).length, 1000);
  assert.equal(p.builder([1, 10000000]).answer, 1);
});

test("2183 counts earlier GCD groups before inserting duplicates", () => {
  const p = SUPPORTED[2183];
  for (const [nums, k] of [
    [[1, 2, 3, 4, 5], 2],
    [[1, 2, 3, 4], 5],
    [[2, 2, 2], 4],
    [[2, 3, 4, 6], 6],
    [[6], 1],
    [[5, 6, 7, 8], 1],
    [[100000, 100000], 100000],
  ]) {
    const input = JSON.stringify([nums, k]);
    const expected = nums.reduce(
      (sum, x, i) => sum + nums.slice(0, i).filter((y) => (x * y) % k === 0).length,
      0,
    );
    assert.equal(check(2183, input), expected);
  }
  const { steps } = p.builder("[[2,2,2],4]");
  assert.deepEqual(
    steps.filter((s) => s.walkView.line === 14).map((s) => [s.walkView.i, s.walkView.count, s.walkView.ans]),
    [
      [1, 1, 1],
      [2, 2, 3],
    ],
  );
  for (const s of steps) {
    assert.equal(s.catalogLessonView.source, p.code[s.codeLines[0] - 1]);
    assert.equal(
      s.walkView.saved.length,
      s.walkView.groups.reduce((total, [, count]) => total + count, 0),
    );
  }
  const board = lesson(steps, 2183);
  const html = board.board(board.frames.at(-1), null, "vi");
  assert.deepEqual(html.match(/data-pair="[^"]+"/g), [
    'data-pair="0,1"',
    'data-pair="0,2"',
    'data-pair="1,2"',
  ]);
  assert.throws(() => p.builder("[[1,2],0]"), RangeError);
  assert.throws(() => p.builder("[[1,0],2]"), RangeError);
});

test("4142 counts distinct letters per side and keeps searching for the earliest cut", () => {
  const p = SUPPORTED[4142];
  const { steps, answer } = p.builder(p.defaultInput);
  assert.deepEqual(answer, [2, 1, -1, 0]);
  assert.deepEqual(check(4142, ["abcba", ["ac", "aa", "bb", "yz"]]), [-1, 0, 1, 0]);
  assert.deepEqual(check(4142, ["ab", ["ab", "aa", "yz"]]), [0, -1, 0]);
  const counts = steps.map((s) => s.walkView).filter((v) => v.line === 26);
  assert.deepEqual(
    counts.map((v) => [v.query, v.cut, v.left.join(""), v.right.join("")]),
    [
      ["ac", 1, "a", "bc"],
      ["ac", 2, "ab", "bc"],
      ["ab", 1, "a", "b"],
      ["ab", 0, "a", "ab"],
      ["cc", 1, "", "c"],
      ["cc", 2, "", "c"],
      ["cc", 3, "", "c"],
      ["dz", 1, "", ""],
      ["dz", 0, "", ""],
    ],
  );
  const board = lesson(steps, 4142);
  const render = (i) => board.board(board.frames[i], null, "vi");
  assert.match(render(0), /data-side="left" data-count="1"/);
  assert.match(render(0), /data-side="right" data-count="2"/);
  assert.match(render(2), /data-cut="2"/);
  assert.match(render(4), /data-ignored/);
  assert.match(render(10), /−1/);
  assert.match(render(12), /0 = 0/);
  const cached = p.builder(["aaaa", ["aa", "aa"]]).steps.map((s) => s.walkView);
  assert.deepEqual(
    cached.filter((v) => v.line === 32).map((v) => v.best),
    [1, 0],
  );
  assert.equal(cached.find((v) => v.line === 15).cut, 0);
  for (const input of [
    ["a", ["aa"]],
    ["ab", ["ba"]],
    ["ab", ["aaa"]],
    ["aB", ["az"]],
    ["aa", []],
  ])
    assert.throws(() => p.liveArgs(input), RangeError);
});

test("4142 matches direct enumeration and preserves all answers on truncated replays", () => {
  const p = SUPPORTED[4142],
    queries = ["aa", "ab", "ac", "bb", "bc", "cc", "az", "xz", "zz", "az"];
  for (const s of ["aa", "bbacabbza", "abcdefghijklmnopqrstuvwxyz", "abbc".repeat(150)]) {
    const expected = queries.map(([lo, hi]) => {
      const count = (part) => new Set([...part].filter((c) => lo <= c && c <= hi)).size;
      for (let i = 0; i < s.length - 1; i++) if (count(s.slice(0, i + 1)) === count(s.slice(i + 1))) return i;
      return -1;
    });
    const { steps, answer } = p.builder([s, queries]);
    assert.deepEqual(answer, expected);
    const last = steps.at(-1).walkView;
    assert.deepEqual(
      last.list.map((r) => r.result),
      expected.slice(0, 5),
    );
    if (s.length === 600) {
      assert.ok(last.skipped);
      assert.ok(steps.length <= 1201);
    }
  }
});

test("4143 shows the two-square opening and the one-move promotion tests on the matching Python lines", () => {
  const p = SUPPORTED[4143];
  const { steps, answer } = p.builder(p.defaultInput);
  assert.equal(answer, 6);
  const views = steps.map((s) => s.walkView);
  assert.deepEqual(
    views.filter((v) => v.line === 15).map((v) => [v.trail.at(-1), v.moves]),
    [
      [4, 1],
      [5, 2],
      [6, 3],
      [7, 4],
      [8, 5],
    ],
  );
  assert.deepEqual(
    views.filter((v) => !v.final && v.piece !== "pawn").map((v) => [v.piece, v.options[v.piece]]),
    [
      ["rook", false],
      ["bishop", false],
      ["knight", true],
    ],
  );
  assert.equal(views.at(-1).line, 27);
  const board = lesson(steps, 4143);
  const render = (i) => board.board(board.frames.at(i), null, "vi");
  assert.match(render(0), /data-target="6,2"/);
  assert.match(render(1), /↑ 2/);
  assert.match(render(-2), /Mã · 1 nước ✓/);
  assert.match(render(-1), /6 nước/);
  assert.doesNotMatch(render(-1), /data-landing="3"/);
});

test("4143 handles direct arrivals, immediate promotion and a target behind the pawn", () => {
  const p = SUPPORTED[4143];
  for (const [start, target, expected, piece] of [
    [[7, 4], [2, 8], 3, "queen"],
    [[8, 5], [6, 3], 1, "bishop"],
    [[3, 4], [6, 4], 3, "pawn"],
    [[2, 8], [3, 8], 1, "pawn"],
    [[2, 4], [4, 4], 1, "pawn"],
    [[2, 1], [8, 1], 5, "pawn"],
    [[2, 4], [1, 4], 6, "rook"],
    [[8, 5], [8, 1], 1, "rook"],
    [[8, 5], [8, 5], 0, "pawn"],
    [[2, 2], [2, 2], 0, "pawn"],
    [[8, 8], [7, 6], 1, "knight"],
    [[2, 1], [1, 8], 6, "bishop"],
    [[3, 1], [1, 7], 7, "queen"],
  ]) {
    assert.equal(check(4143, [start, target]), expected);
    const last = p.builder([start, target]).steps.at(-1).walkView;
    assert.equal(last.piece, piece);
    assert.equal(last.trail.length, last.moves + 1);
    assert.equal(last.trail.at(-1), piece === "pawn" ? target[0] : 8);
  }
  for (const invalid of [
    "bad",
    [
      [1, 2],
      [6, 2],
    ],
    [
      [2, 1],
      [9, 3],
    ],
    [
      [8, 0],
      [3, 3],
    ],
    [
      [2, 1],
      [1.5, 3],
    ],
    [[2, 1]],
  ])
    assert.throws(() => p.liveArgs(invalid), RangeError);
});

test("4144 expands one interval at a time and only adds its ratio on the next Python line", () => {
  const p = SUPPORTED[4144];
  const { answer, steps } = p.builder(p.defaultInput);
  assert.equal(answer, 10.5);
  const views = steps.map((s) => s.walkView);
  const sums = views.filter((v) => v.line === 13);
  assert.deepEqual(
    sums.map((v) => [v.left, v.right, v.mn, v.mx, v.ratio, v.sum]),
    [
      [0, 0, 1, 1, 1, 1],
      [0, 1, 1, 3, 3, 4],
      [0, 2, 1, 3, 3, 7],
      [1, 1, 3, 3, 1, 8],
      [1, 2, 2, 3, 1.5, 9.5],
      [2, 2, 2, 2, 1, 10.5],
    ],
  );
  for (const [i, v] of views.entries()) {
    if (v.line === 12) {
      assert.equal(v.cards[v.index].ratio, null);
      assert.equal(views[i + 1].line, 13);
      assert.equal(views[i + 1].sum, v.sum + v.ratio);
      assert.equal(views[i + 1].cards[v.index].ratio, v.ratio);
    }
  }
  const board = lesson(steps, 4144);
  assert.equal(board.frames.length, 8);
  const render = (i) => board.board(board.frames.at(i), null, "vi");
  assert.equal(render(0).match(/data-range=/g).length, 6);
  assert.match(render(5), /8 \+ 1.5 =/);
  assert.match(render(-1), /1 \+ 3 \+ 3 \+ 1 \+ 1.5 \+ 1/);
});

test("4144 covers singleton, ties, recurring decimals and the largest legal array", () => {
  const p = SUPPORTED[4144];
  assert.ok(Math.abs(check(4144, [3, 7]) - 13 / 3) < 1e-10);
  assert.equal(check(4144, [6, 6, 6, 6, 6]), 15);
  assert.equal(check(4144, [100]), 1);
  assert.equal(check(4144, [4, 2, 1]), 11);
  const nums = Array.from({ length: 100 }, (_, i) => ((i * 31) % 100) + 1);
  let total = 0;
  for (let i = 0; i < nums.length; i++)
    for (let end = i + 1; end <= nums.length; end++) {
      const part = nums.slice(i, end);
      total += Math.max(...part) / Math.min(...part);
    }
  const { steps, answer } = p.builder(nums);
  assert.ok(Math.abs(total - answer) < 1e-7);
  assert.ok(steps.length <= 1201);
  const last = steps.at(-1).walkView;
  assert.equal(last.skipped, true);
  assert.equal(last.done, 5050);
  assert.equal(last.sum, answer);
  assert.equal(last.cards.at(-1).ratio, 1);
  const board = lesson(steps, 4144);
  for (const frame of board.frames)
    assert.doesNotMatch(board.board(frame, null, "en"), /undefined|NaN|Infinity/);
  for (const bad of [[], [101], [0], [-1, 2], [2.5], Array(101).fill(2)])
    assert.throws(() => p.liveArgs(bad), RangeError);
});

test("4145 distinguishes the nearest matching endpoint from a third occurrence", () => {
  const p = SUPPORTED[4145];
  const { answer, steps } = p.builder(p.defaultInput);
  assert.equal(answer, 3);
  const views = steps.map((s) => s.walkView);
  const added = views.filter((v) => v.line === 9);
  assert.deepEqual(
    added.map((v) => [v.left, v.right, v.older, v.ans]),
    [
      [0, 2, null, 1],
      [1, 3, null, 2],
      [2, 4, 0, 3],
    ],
  );
  for (const [i, v] of views.entries()) {
    if (v.line !== 9) continue;
    assert.equal(views[i - 1].ans + 1, v.ans);
    assert.equal(views[i + 1].line, 11);
    const last = (step) => step.vars.find((entry) => entry.name === "last").value;
    assert.equal(last(steps[i])[v.value], v.left);
    assert.equal(last(steps[i + 1])[v.value], v.right);
  }
  const board = lesson(steps, 4145);
  const render = (i) => board.board(board.frames.at(i), null, "vi");
  assert.match(render(0), /data-pair="2-4"/);
  assert.match(render(0), /data-rejected="0-4"/);
  assert.match(render(-3), /2 \+ 1 = 3/);
  assert.equal(render(-1).match(/data-accepted=/g).length, 3);
  assert.doesNotMatch(render(-1), /data-accepted="0-4"/);
});

test("4145 counts adjacent and overlapping pairs without restricting other values", () => {
  const p = SUPPORTED[4145];
  for (const nums of [
    [2, 2, 2],
    [1, 2, 3],
    [1],
    [1, 2, 2, 1],
    [2, 1, 1, 1, 2, 2, 1],
    [1000000000, 2, 1, 3, 1000000000, 4, 1000000000],
  ]) {
    let count = 0;
    for (let i = 0; i < nums.length; i++) {
      for (let j = i + 1; j < nums.length; j++) {
        if (nums[i] === nums[j] && !nums.slice(i + 1, j).includes(nums[i])) count++;
      }
    }
    assert.equal(check(4145, nums), count);
  }
  for (const bad of [[], [0], [1.1], [-1], [1000000001], Array(100001).fill(1)])
    assert.throws(() => p.liveArgs(bad), RangeError);
});

test("4145 bounds large replays and preserves the true final count and latest endpoints", () => {
  const p = SUPPORTED[4145];
  const nums = Array(100000).fill(1000000000);
  const { steps, answer } = p.builder(nums);
  assert.ok(steps.length <= 1201);
  assert.equal(answer, 99999);
  const last = steps.at(-1).walkView;
  assert.ok(last.skipped);
  assert.equal(last.ans, answer);
  assert.deepEqual(last.recent.at(-1), { left: 99998, right: 99999, x: 1000000000 });
  assert.equal(last.cells.at(-1).i, 99999);
  const board = lesson(steps, 4145);
  for (const frame of board.frames)
    assert.doesNotMatch(board.board(frame, null, "en"), /undefined|NaN|Infinity/);
});

test("4146 uses one penalty per turn and replays the maximizing path on the correct Python lines", () => {
  const p = SUPPORTED[4146];
  const { answer, steps } = p.builder(p.defaultInput);
  assert.equal(answer, 27);
  const views = steps.map((s) => s.walkView);
  assert.deepEqual(
    views.at(-1).columns.map((c) => [c.s, c.fee, c.total]),
    [
      [0, 0, 9],
      [0, 4, 13],
      [1, 1, 19],
      [0, 1, 27],
    ],
  );
  for (const v of views) {
    const column = v.columns.find((c) => c.i === v.turn);
    if ([15, 21].includes(v.line)) {
      assert.equal(column.total, v.score);
      assert.equal(v.score, v.prior + column.points[v.current] - v.fee);
      assert.equal(v.staying, v.line === 21);
    }
    if ([14, 20].includes(v.line)) assert.equal(column.total, null);
    if (v.line === 24) assert.equal(column.total, Math.max(...v.layerScores));
  }
  const board = lesson(steps, 4146);
  const render = (i) => board.board(board.frames.at(i), null, "vi");
  assert.match(render(0), /4 × k/);
  assert.match(render(3), /4 × 1/);
  assert.match(render(-1), /data-move="0-1"/);
  assert.match(render(-1), /data-move="1-0"/);
  assert.match(render(-1), /Tối đa = 27/);
});

test("4146 handles asymmetric switches, longer streaks, negative scores and free initial choice", () => {
  const cost = [
      [0, 9, 9],
      [9, 0, 9],
      [9, 9, 0],
    ],
    decay = [1, 1, 1];
  assert.equal(
    check(4146, [
      [
        [5, 1, 1],
        [1, 8, 1],
        [5, 1, 1],
      ],
      [
        [0, 2, 9],
        [9, 0, 9],
        [9, 9, 0],
      ],
      decay,
    ]),
    11,
  );
  const stay = [Array(3).fill([6, 2, 1]), cost, decay];
  assert.equal(check(4146, stay), 15);
  assert.deepEqual(
    SUPPORTED[4146]
      .builder(stay)
      .steps.at(-1)
      .walkView.columns.map((c) => c.fee),
    [0, 1, 2],
  );
  assert.equal(
    check(4146, [
      Array(2).fill([-1, -4, -4]),
      [
        [0, 5, 5],
        [5, 0, 5],
        [5, 5, 0],
      ],
      [3, 3, 3],
    ]),
    -5,
  );
  assert.equal(check(4146, [[[-7, -3, -2]], cost, decay]), -2);
  const p = SUPPORTED[4146];
  for (const args of [
    [[], cost, decay],
    [[[1, 2]], cost, decay],
    [[[1, 2, 3]], cost, [1, -1, 2]],
    [[[1, 2, 3]], [[1, 0, 0], cost[1], cost[2]], decay],
  ]) {
    assert.throws(() => p.liveArgs(args), RangeError);
  }
});

for (const id of [4146, 4152])
  test(`${id} matches exhaustive play, including ties and resetting a streak`, () => {
    const p = SUPPORTED[id];
    let seed = 4146;
    const random = (n) => (seed = (seed * 16807) % 2147483647) % n;
    const three = (f) => [0, 1, 2].map(f);
    for (let sample = 0; sample < 12; sample++) {
      const points = Array.from({ length: 2 + (sample % 5) }, () => three(() => random(15) - 7));
      const cost = three((a) => three((b) => (a === b ? 0 : random(9))));
      const decay = three(() => random(4));
      function brute(i, prev, run) {
        if (i === points.length) return 0;
        return Math.max(
          ...three((s) => {
            const fee = i === 0 ? 0 : prev === s ? run * decay[s] : cost[prev][s];
            return points[i][s] - fee + brute(i + 1, s, s === prev ? run + 1 : 1);
          }),
        );
      }
      const { answer, steps } = p.builder([points, cost, decay]);
      assert.equal(answer, brute(0, null, 0));
      for (const { walkView: v } of steps)
        if (v.score != null) assert.equal(v.columns.find((c) => c.i === v.turn).total, v.score);
      assert.equal(steps.at(-1).walkView.columns.at(-1).total, answer);
    }
  });

test("4146 retains the optimal suffix and 64-bit score after the replay cap", () => {
  const p = SUPPORTED[4146];
  const cost = [
    [0, 1e9, 1e9],
    [1e9, 0, 1e9],
    [1e9, 1e9, 0],
  ];
  const { answer, steps } = p.builder([
    Array(1000).fill([-100000, -100000, -100000]),
    cost,
    [100000, 100000, 100000],
  ]);
  const last = steps.at(-1).walkView;
  assert.ok(steps.length <= 1201 && last.skipped);
  assert.ok(answer < -(2 ** 31));
  assert.equal(last.columns.at(-1).i, 999);
  assert.equal(last.columns.at(-1).total, answer);
  assert.equal(last.answer, answer);
});

test("4147 partitions all subarrays into singleton and crossing groups exactly once", () => {
  const p = SUPPORTED[4147];
  const { steps, answer } = p.builder(p.defaultInput);
  assert.equal(answer, 19.5);
  const views = steps.map((s) => s.walkView);
  const merges = views.filter((v) => v.line === 43);
  assert.deepEqual(
    merges.map((v) => [v.left, v.mid, v.hi, v.part, v.total]),
    [
      [0, 0, 1, 3, 5],
      [2, 2, 3, 2, 4],
      [1, 1, 3, 3.5, 12.5],
      [0, 1, 3, 7, 19.5],
    ],
  );
  const seen = new Set();
  for (const v of views) {
    if (v.line === 5) seen.add([v.lo, v.hi].join("-"));
    if (v.line === 43) {
      assert.equal(v.group.length, v.hi - v.mid);
      for (const term of v.group) {
        const key = [v.left, term.end].join("-");
        assert.ok(!seen.has(key));
        seen.add(key);
      }
    }
    assert.equal(seen.size, v.done);
  }
  assert.equal(seen.size, 10);
  const board = lesson(steps, 4147);
  const render = (i) => board.board(board.frames.at(i), null, "vi");
  assert.equal(render(-1).match(/data-interval=/g).length, 10);
  assert.match(render(-3), /9 \+ 3.5 =/);
  assert.match(render(-1), /19.5/);
});

test("4147 agrees with direct enumeration, including ties and both mixed extrema cases", () => {
  const p = SUPPORTED[4147];
  assert.equal(check(4147, [1, 3, 2]), 10.5);
  assert.ok(Math.abs(check(4147, [3, 7]) - 13 / 3) < 1e-9);
  assert.equal(check(4147, [6, 6, 6, 6, 6]), 15);
  assert.equal(check(4147, [50000]), 1);
  let seed = 4147;
  for (let n = 2; n <= 17; n++) {
    const nums = Array.from({ length: n }, () => ((seed = (seed * 16807) % 2147483647) % 8) + 1);
    const { steps, answer } = p.builder(nums);
    let expected = 0;
    for (let l = 0; l < n; l++)
      for (let r = l; r < n; r++) {
        const part = nums.slice(l, r + 1);
        expected += Math.max(...part) / Math.min(...part);
      }
    assert.ok(Math.abs(answer - expected) < 1e-8);
    for (const { walkView: v } of steps) {
      if (v.line !== 43) continue;
      const sum = v.group.reduce((acc, { mx, mn, end }) => {
        const part = nums.slice(v.left, end + 1);
        assert.equal(mx, Math.max(...part));
        assert.equal(mn, Math.min(...part));
        return acc + mx / mn;
      }, 0);
      assert.ok(Math.abs(sum - v.part) < 1e-9);
    }
  }
  for (const bad of [[], [0], [3.2], [50001], Array(50001).fill(1)])
    assert.throws(() => p.liveArgs(bad), RangeError);
});

test("4147 bounds the table while retaining the full answer on 50,000 values", () => {
  const p = SUPPORTED[4147];
  const { steps, answer } = p.builder(Array(50000).fill(7));
  assert.equal(answer, 1250025000);
  assert.ok(steps.length <= 1201);
  const last = steps.at(-1).walkView;
  assert.ok(last.skipped);
  assert.equal(last.total, answer);
  assert.equal(last.done, last.count);
  assert.ok(steps.every((s) => s.walkView.cells.length <= 21));
  const board = lesson(steps, 4147);
  for (const f of board.frames) assert.doesNotMatch(board.board(f, null, "en"), /NaN|undefined|Infinity/);
});

test("4148 spends a slot before incrementing the score and skips the second b", () => {
  const p = SUPPORTED[4148];
  const { answer, steps } = p.builder(p.defaultInput);
  assert.equal(answer, 4);
  const views = steps.map((s) => s.walkView);
  const first = views.findIndex((v) => v.line === 10);
  assert.equal(views[first - 1].rules[0].remaining, 2);
  assert.equal(views[first].rules[0].remaining, 1);
  assert.equal(views[first].score, 0);
  assert.equal(views[first + 1].score, 1);
  assert.deepEqual(
    views.filter((v) => v.milestone).map((v) => [v.index, v.line, v.score]),
    [
      [0, 11, 1],
      [1, 11, 2],
      [2, 11, 3],
      [3, 8, 3],
      [4, 11, 4],
    ],
  );
  assert.deepEqual(views.at(-1).points, [1, 1, 1, 0, 1]);
  assert.deepEqual(
    views.at(-1).rules.map((r) => r.remaining),
    [0, 0, 2],
  );
  const board = lesson(steps, 4148);
  assert.equal(board.frames.length, 7);
  const render = (i) => board.board(board.frames.at(i), null, "vi");
  assert.match(render(4), /data-rule="b" data-remaining="0"/);
  assert.match(render(4), /Hết lượt/);
  assert.match(render(-1), /2 \+ 1 \+ 1 =/);
});

test("4148 distinguishes unlisted characters from exhausted limits and respects chars order", () => {
  const p = SUPPORTED[4148];
  assert.equal(check(4148, ["aba", "abc", [1, 2, 5]]), 2);
  assert.equal(check(4148, ["leetcode", "etc", [2, 1, 2]]), 4);
  assert.equal(check(4148, ["xyz", "ab", [1, 2]]), 0);
  assert.equal(check(4148, ["abba", "ba", [1, 2]]), 3);
  const { steps } = p.builder(["xaa", "a", [1]]);
  const board = lesson(steps, 4148);
  const render = (i) => board.board(board.frames[i], null, "en");
  assert.match(render(1), /Not listed/);
  assert.match(render(3), /No slots left/);
  assert.deepEqual(steps.at(-1).walkView.points, [0, 1, 0]);
  for (const bad of [
    "bad",
    ["", "a", [1]],
    ["a", "aa", [1, 2]],
    ["A", "a", [1]],
    ["a", "b", []],
    ["a", "b", [0]],
    ["a", "a", [101]],
    ["a".repeat(101), "a", [1]],
  ])
    assert.throws(() => p.liveArgs(bad), RangeError);
});

test("4148 replays every character at maximum input size", () => {
  const chars = "abcdefghijklmnopqrstuvwxyz";
  const { steps, answer } = SUPPORTED[4148].builder(["a".repeat(100), chars, Array(26).fill(100)]);
  assert.equal(answer, 100);
  assert.equal(steps.filter((s) => s.walkView.milestone).length, 100);
  assert.equal(steps.at(-1).walkView.rules[0].remaining, 0);
  assert.equal(steps.at(-1).walkView.rules[25].remaining, 100);
  assert.equal(steps.at(-1).codeLines[0], 13);
  const board = lesson(steps, 4148);
  assert.equal(board.board(board.frames.at(-1), null, "en").match(/data-rule=/g).length, 26);
});

test("4149 fills each new endpoint column after increasing or resetting run", () => {
  const p = SUPPORTED[4149];
  const { answer, steps } = p.builder(p.defaultInput);
  assert.equal(answer, 4);
  const views = steps.map((step) => step.walkView);
  assert.deepEqual(
    views.filter((v) => v.milestone).map((v) => [v.i, v.run, v.total]),
    [
      [0, 1, 1],
      [1, 2, 3],
      [2, 1, 4],
    ],
  );
  for (const [k, v] of views.entries()) {
    if (v.line !== 11) continue;
    assert.equal(views[k - 1].line, v.same ? 8 : 10);
    assert.equal(views[k - 1].total + v.run, v.total);
    assert.equal(views[k - 2].columns[v.i].run, null);
    assert.equal(views[k - 1].columns[v.i].run, v.run);
  }
  const board = lesson(steps, 4149);
  const render = (i) => board.board(board.frames.at(i), null, "vi");
  assert.match(render(2), /2 \/\/ 2 = 1/);
  assert.match(render(3), /2 \/\/ 5 = 0/);
  assert.match(render(-1), /1 \+ 2 \+ 1 =/);
  assert.match(render(-1), /data-interval="0-2" data-study-state="invalid"/);
  assert.match(render(-1), /data-interval="0-1" data-study-state="correct"/);
});
test("4149 matches direct floor division, including separated equal values", () => {
  assert.equal(check(4149, [1]), 1);
  assert.equal(check(4149, [4, 8]), 2);
  assert.equal(check(4149, [1, 2, 1]), 3);
  assert.equal(check(4149, [7, 7, 7, 7]), 10);
  const p = SUPPORTED[4149];
  for (let n = 2; n <= 16; n++) {
    const nums = Array.from({ length: n }, (_, i) => 1 + (Math.floor(i / ((n % 4) + 1)) % 3));
    let expected = 0;
    for (let i = 0; i < n; i++)
      for (let j = i; j < n; j++) {
        const part = nums.slice(i, j + 1);
        expected += Math.floor(Math.min(...part) / Math.max(...part));
      }
    assert.equal(p.builder(nums).answer, expected);
  }
  for (const input of [[], [-1], [0], [1.5], [1e9 + 1], Array(100001).fill(1)])
    assert.throws(() => p.liveArgs(input), RangeError);
});
test("4149 keeps the real total and suffix lengths on a capped replay", () => {
  const nums = Array(100000).fill(1e9);
  const { answer, steps } = SUPPORTED[4149].builder(nums);
  assert.equal(answer, 5000050000);
  const last = steps.at(-1).walkView;
  assert.ok(last.skipped && steps.length <= 1201);
  assert.equal(last.total, answer);
  assert.deepEqual(
    last.columns.map((c) => c.run),
    [99997, 99998, 99999, 100000],
  );
  const board = lesson(steps, 4149);
  for (const f of board.frames) assert.doesNotMatch(board.board(f, null, "en"), /undefined|NaN|Infinity/);
});

test("4150 narrows the ceiling, shows all valid predecessors and stores their sum on the next line", () => {
  const p = SUPPORTED[4150];
  const { steps, answer } = p.builder(p.defaultInput);
  assert.equal(answer, 5);
  const views = steps.map((s) => s.walkView);
  const cap = views.find((v) => v.line === 12);
  assert.equal(cap.columns[1].limit, 100);
  assert.equal(cap.columns[1].cap, 2);
  for (const [index, v] of views.entries()) {
    if (v.line !== 16) continue;
    const node = (view) => view.columns.find((c) => c.j === v.i).nodes.find((n) => n.v === v.value);
    assert.equal(
      v.ways,
      v.terms.reduce((a, b) => a + b, 0),
    );
    assert.equal(node(v).ways, null);
    assert.equal(views[index + 1].line, 17);
    assert.equal(node(views[index + 1]).ways, v.ways % 1000000007);
  }
  assert.deepEqual(views.at(-1).last, [2, 2, 1]);
  assert.deepEqual(
    views
      .at(-1)
      .paths.map((a) => a.join(""))
      .sort(),
    ["111", "112", "121", "122", "123"],
  );
  const board = lesson(steps, 4150);
  const render = (i) => board.board(board.frames.at(i), null, "vi");
  assert.match(render(2), /3…100/);
  assert.match(render(6), /data-edge="2-1-2"/);
  assert.match(render(6), /data-edge="2-2-2"/);
  assert.doesNotMatch(render(6), /data-edge="2-1-3"/);
  assert.match(render(-1), /2 \+ 2 \+ 1 =/);
});

test("4150 matches direct enumeration and shows valid example paths", () => {
  const p = SUPPORTED[4150];
  assert.equal(check(4150, [100, 1, 2]), 4);
  assert.equal(check(4150, [2, 100, 2]), 9);
  assert.equal(check(4150, [7]), 7);
  function enumerate(nums, i, previous) {
    if (i === nums.length) return 1;
    let ways = 0;
    for (let v = 1; v <= nums[i]; v++) {
      if (i === 0 || Math.abs(v - previous) <= 1) ways += enumerate(nums, i + 1, v);
    }
    return ways;
  }
  for (const nums of [
    [1],
    [1, 1, 1],
    [3, 3],
    [2, 100, 2],
    [1, 2, 4, 1, 5],
    [6, 4, 2, 3, 5, 2],
    [1, 2, 1, 3, 4, 4, 5],
  ]) {
    const { steps, answer } = p.builder(nums);
    assert.equal(answer, enumerate(nums, 0, 0));
    const { paths } = steps.at(-1).walkView;
    if (nums.length <= 6) assert.equal(paths.length, Math.min(10, answer));
    assert.equal(new Set(paths.map((a) => a.join(","))).size, paths.length);
    for (const path of paths) {
      assert.equal(path.length, nums.length);
      assert.ok(path.every((v, i) => v >= 1 && v <= nums[i] && (!i || Math.abs(v - path[i - 1]) <= 1)));
    }
  }
  for (const bad of [[], [-1], [0], [101], [1.2], Array(100001).fill(1)])
    assert.throws(() => p.liveArgs(bad), RangeError);
});

test("4150 returns the modular sum of the final column even after the replay cap", () => {
  const { answer, steps } = SUPPORTED[4150].builder(Array(100000).fill(2));
  // Every length-n string of 1s and 2s is legal.
  assert.equal(answer, Number(2n ** 100000n % 1000000007n));
  const last = steps.at(-1).walkView;
  assert.ok(last.skipped && steps.length <= 1201);
  assert.equal(last.i, 99999);
  assert.equal(last.answer, answer);
  assert.equal((last.last[0] + last.last[1]) % 1000000007, answer);
  const board = lesson(steps, 4150);
  for (const frame of board.frames)
    assert.doesNotMatch(board.board(frame, null, "en"), /NaN|undefined|Infinity/);
});

test("4151 links each crossed multiple to the exact set of ranges receiving a point", () => {
  const p = SUPPORTED[4151];
  const { answer, steps } = p.builder(p.defaultInput);
  assert.equal(answer, 16);
  const additions = steps.map((s) => s.walkView).filter((v) => v.line === 42);
  assert.deepEqual(
    additions.map((v) => [v.i, v.target, v.count, v.below, v.total]),
    [
      [0, 4, 4, 1, 13],
      [0, 6, 4, 3, 14],
      [2, 6, 4, 2, 16],
    ],
  );
  const board = lesson(steps, 4151);
  for (const frame of board.frames.slice(1)) {
    const v = steps[frame.index].walkView;
    const html = board.board(frame, null, "en");
    const scores = [...html.matchAll(/data-interval="(\d+-\d+)"[^>]*>[^]*?<text[^>]*>(\d+)<\/text>/g)];
    assert.equal(scores.length, 10);
    assert.equal(
      scores.reduce((sum, row) => sum + Number(row[2]), 0),
      v.total,
    );
    if (v.line === 42)
      assert.equal(
        (html.match(/data-interval="[\d-]+" data-study-state="correct"/g) || []).length,
        v.count - v.below,
      );
  }
  assert.ok(steps.every((s) => s.title?.vi && s.title.en));
  assert.throws(() => p.builder([5, 5]), RangeError);
  assert.throws(() => p.builder([0]), RangeError);
  assert.throws(() => p.builder([100001]), RangeError);
});

test("4151 matches direct floor division for the examples, both scan directions and capped traces", () => {
  const p = SUPPORTED[4151];
  assert.equal(check(4151, [2, 5, 3]), 8);
  assert.equal(check(4151, [2, 10]), 7);
  assert.equal(check(4151, [1]), 1);
  const capped = p.builder([1, 100000]);
  assert.equal(capped.answer, 100002);
  assert.ok(capped.steps.at(-1).walkView.skipped);
  assert.equal(capped.steps.at(-1).walkView.total, 100002);
  let seed = 4151;
  for (let k = 1; k <= 24; k++) {
    const values = new Set();
    while (values.size < 1 + (k % 9)) {
      seed = (seed * 16807) % 2147483647;
      values.add(1 + (seed % 32));
    }
    const nums = [...values];
    let expected = 0;
    for (let a = 0; a < nums.length; a++) {
      for (let b = a; b < nums.length; b++) {
        const range = nums.slice(a, b + 1);
        expected += Math.floor(Math.max(...range) / Math.min(...range));
      }
    }
    assert.equal(p.builder(nums).answer, expected);
    assert.equal(p.builder(nums.reverse()).answer, expected);
  }
});

test("4152 uses real deque starts and shows the cost of the winning route", () => {
  const p = SUPPORTED[4152];
  const { answer, steps } = p.builder(p.defaultInput);
  assert.ok(p.premium);
  assert.equal(answer, 27);
  assert.ok(steps.every((s) => s.title?.vi && s.title.en));
  const views = steps.map((s) => s.walkView);
  assert.deepEqual(
    views.at(-1).columns.map((c) => [c.s, c.fee, c.total]),
    [
      [0, 0, 9],
      [0, 4, 13],
      [1, 1, 19],
      [0, 1, 27],
    ],
  );
  const prune = views.find((v) => v.line === 28);
  assert.deepEqual(prune.lines, [
    [0, 0],
    [1, -8],
    [2, -11],
  ]);
  assert.deepEqual(prune.queue, [0]);
  assert.ok(prune.choices.some((c) => c.active && c.discarded));
  const board = lesson(steps, 4152);
  const html = (i) => board.board(board.frames.at(i), null, "vi");
  assert.match(html(0), /4 × k/);
  assert.match(html(3), /4 × 1/);
  assert.match(html(3), /data-start="0"/);
  assert.match(html(-1), /Tối đa = 27/);
  for (const v of views) {
    const active = v.choices.find((c) => c.active);
    if (active) assert.equal(active.score, v.columns.find((c) => c.i === v.turn).total);
    if (v.line === 42) {
      assert.equal(active.score, Math.max(...v.choices.map((c) => c.score)));
      assert.equal(v.base + v.start * v.x + v.value, active.score);
    }
  }
});

test("4152 handles free starts, zero decay, directed costs, negative points and full input size", () => {
  const p = SUPPORTED[4152];
  const free = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  assert.equal(check(4152, [[[-2, -1, -3]], free, [0, 0, 0]]), -1);
  assert.equal(
    check(4152, [
      [
        [5, 1, 1],
        [1, 8, 1],
        [5, 1, 1],
      ],
      [
        [0, 2, 9],
        [9, 0, 9],
        [9, 9, 0],
      ],
      [1, 1, 1],
    ]),
    11,
  );
  assert.equal(
    check(4152, [
      Array(3).fill([6, 2, 1]),
      [
        [0, 9, 9],
        [9, 0, 9],
        [9, 9, 0],
      ],
      [1, 1, 1],
    ]),
    15,
  );
  assert.equal(check(4152, [Array(4).fill([-2, -3, -4]), free, [0, 0, 0]]), -8);
  const args = [Array(100000).fill([100000, -100000, -100000]), free, [0, 1, 1]];
  assert.throws(() => p.liveArgs([[], free, [0, 0, 0]]), RangeError);
  assert.throws(() => SUPPORTED[4146].liveArgs(args), RangeError);
  const { steps, answer } = p.builder(args);
  assert.equal(answer, 10000000000);
  const v = steps.at(-1).walkView;
  assert.ok(v.skipped && v.final);
  assert.equal(Math.max(...v.layerScores), answer);
  const board = lesson(steps, 4152);
  assert.match(board.board(board.frames.at(-1), null, "en"), /Maximum = 10000000000/);
});

test("4153 charges the old level before moving and changes rate at 70", () => {
  const p = SUPPORTED[4153];
  const { steps, answer } = p.builder(p.defaultInput);
  assert.equal(answer, 71);
  const views = steps.map((s) => s.walkView);
  assert.ok(steps.every((s) => s.title?.vi && s.title.en));
  assert.deepEqual(
    views.filter((v) => v.line === 9).map((v) => [v.x, v.t, v.cost, v.blocked]),
    [
      [68, 9, 2, false],
      [69, 7, 2, false],
      [70, 5, 5, false],
      [71, 0, 5, true],
    ],
  );
  assert.deepEqual(
    views.filter((v) => v.paid || v.gained).map((v) => [v.line, v.x, v.t, v.spent]),
    [
      [12, 68, 7, 2],
      [13, 69, 7, 2],
      [12, 69, 5, 2],
      [13, 70, 5, 2],
      [12, 70, 0, 5],
      [13, 71, 0, 5],
    ],
  );
  const board = lesson(steps, 4153);
  for (const frame of board.frames) {
    const v = views[frame.index],
      html = board.board(frame, null, "vi");
    assert.ok(html.includes(`data-player="${v.x}"`));
    assert.ok(html.includes(`data-minutes="${v.t}"`));
    assert.equal((html.match(/data-level=/g) || []).length, 5);
  }
  assert.match(board.board(board.frames.at(-1), null, "en"), /data-level="72" data-study-state="invalid"/);
});

test("4153 stops at the time limit or level 100 and keeps both rates in sync with the input", () => {
  const p = SUPPORTED[4153];
  assert.equal(check(4153, [70], { fastRate: 2, slowRate: 5, t: 12 }), 72);
  assert.equal(check(4153, [69], { fastRate: 3, slowRate: 8, t: 2 }), 69);
  assert.equal(check(4153, [69], { fastRate: 3, slowRate: 8, t: 3 }), 70);
  assert.equal(check(4153, [69], { fastRate: 3, slowRate: 8, t: 11 }), 71);
  assert.equal(check(4153, [100]), 100);
  const { steps, answer } = p.builder([1], { fastRate: 1, slowRate: 1, t: 1000 });
  assert.equal(answer, 100);
  assert.equal(steps.at(-1).walkView.t, 901);
  assert.equal(steps.filter((s) => s.walkView.gained).length, 99);
  const board = lesson(steps, 4153);
  assert.ok(board.frames.some((f) => steps[f.index].walkView.x === 70));
  assert.doesNotMatch(board.board(board.frames.at(-1), null, "en"), /data-level="101"/);
  for (const [input, params] of [
    [[0]],
    [[101]],
    [[2, 3]],
    [[24], { fastRate: 3, slowRate: 2 }],
    [[1], { t: 0 }],
    [[1], { t: 1001 }],
  ])
    assert.throws(() => p.builder(input, params), RangeError);
});

test("4154 consumes one index on popleft, then computes the distance before updating the sum", () => {
  const p = SUPPORTED[4154];
  const { answer, steps } = p.builder(p.defaultInput);
  assert.equal(answer, 4);
  assert.ok(steps.every((s) => s.title?.vi && s.title.en));
  const views = steps.map((s) => s.walkView);
  const picks = views.filter((v) => v.line === 12);
  assert.deepEqual(
    picks.map((v) => [v.i, v.j, v.distance, v.total]),
    [
      [0, 1, null, 0],
      [1, 0, null, 1],
      [2, 3, null, 2],
      [3, 2, null, 3],
    ],
  );
  assert.deepEqual(picks[0].rows.find((r) => r.letter === "a").items, [2]);
  assert.deepEqual(
    views.filter((v) => v.line === 13).map((v) => v.distance),
    [1, 1, 1, 1],
  );
  assert.deepEqual(
    views.filter((v) => v.line === 14).map((v) => v.total),
    [1, 2, 3, 4],
  );
  const board = lesson(steps, 4154);
  const render = (i) => board.board(board.frames.at(i), null, "vi");
  assert.match(render(0), /1 \+ 1 = 2/);
  assert.match(render(0), /2 \+ 2 = 4/);
  assert.match(render(2), /data-queue="a-1"/);
  assert.match(render(-1), /data-pair="3-2"/);
  assert.match(render(-1), /Σ = 4/);
});

test("4154 matches exhaustive pairings, including multiple optima", () => {
  const p = SUPPORTED[4154];
  assert.equal(check(4154, "abc", { t: "bac" }), 2);
  assert.equal(check(4154, "aab", { t: "aba" }), 2);
  assert.equal(check(4154, "aabb", { t: "bbaa" }), 8);
  assert.equal(check(4154, "a", { t: "a" }), 0);
  assert.equal(check(4154, "aabbccddeeffgg", { t: "ggffeeddccbbaa" }), 96);
  for (const [s, t] of [
    ["", ""],
    ["a", "bb"],
    ["abc", "aac"],
    ["A", "A"],
  ])
    assert.throws(() => p.builder(s, { t }), RangeError);
  const s = "ababaa";
  for (let a = 0; a < s.length; a++) {
    for (let b = a + 1; b < s.length; b++) {
      const t = Array.from(s, (_, i) => (i === a || i === b ? "b" : "a")).join("");
      function search(i, used) {
        if (i === s.length) return 0;
        let best = Infinity;
        for (let j = 0; j < t.length; j++) {
          if (s[i] === t[j] && !(used & (1 << j)))
            best = Math.min(best, Math.abs(i - j) + search(i + 1, used | (1 << j)));
        }
        return best;
      }
      assert.equal(p.builder(s, { t }).answer, search(0, 0));
    }
  }
});

test("4154 retains the full score and last matches for 500000 characters", () => {
  const a = "a".repeat(250000),
    b = "b".repeat(250000);
  const { steps, answer } = SUPPORTED[4154].builder(a + b, { t: b + a });
  assert.equal(answer, 125000000000);
  const end = steps.at(-1).walkView;
  assert.ok(end.skipped && end.final);
  assert.equal(end.total, answer);
  assert.deepEqual(
    end.cells.map((c) => c.match),
    [249993, 249994, 249995, 249996, 249997, 249998, 249999],
  );
});

test("4155 reveals AND, then GCD, then the verdict on their own Python lines", () => {
  const p = SUPPORTED[4155];
  const { steps, answer } = p.builder(p.defaultInput);
  assert.equal(answer, 4);
  assert.ok(steps.every((s) => s.title?.vi && s.title.en));
  const views = steps.map((s) => s.walkView);
  const byLine = (line) => views.find((v) => v.line === line && v.right === 1);
  assert.equal(byLine(12).mask, null);
  assert.equal(byLine(13).mask, 2);
  assert.equal(byLine(13).common, null);
  assert.equal(byLine(14).common, 2);
  assert.equal(byLine(14).checked, false);
  assert.equal(byLine(16).total, 2);
  assert.equal(byLine(17).total, 3);
  assert.deepEqual(
    views.at(-1).history.map((r) => [r.lo, r.right, r.mask, r.common]),
    [
      [0, 0, 2, 2],
      [1, 1, 6, 6],
      [0, 1, 2, 2],
      [2, 2, 3, 3],
      [1, 2, 2, 3],
      [0, 2, 2, 1],
    ],
  );
  const board = lesson(steps, 4155);
  const html = (i) => board.board(board.frames.at(i), null, "vi");
  assert.match(html(3), /2 = 2/);
  assert.equal((html(3).match(/data-unit="2"/g) || []).length, 4);
  assert.match(html(5), /2 ≠ 3/);
  assert.equal((html(-1).match(/data-result=/g) || []).length, 6);
});

test("4155 counts every start of merged groups and agrees with enumeration", () => {
  assert.equal(check(4155, [1, 3, 7]), 5);
  assert.equal(check(4155, [4, 4, 4]), 6);
  assert.equal(check(4155, [1000000000, 1000000000]), 3);
  assert.equal(check(4155, [1]), 1);
  const p = SUPPORTED[4155];
  const merged = p
    .builder([4, 4, 4])
    .steps.map((s) => s.walkView)
    .find((v) => v.line === 17 && v.right === 2);
  assert.deepEqual([merged.lo, merged.hi, merged.size, merged.total], [0, 1, 2, 6]);
  for (const input of [[], [1, 0], [2.5], [1000000001]]) assert.throws(() => p.builder(input), RangeError);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  let seed = 4155;
  for (let sample = 0; sample < 24; sample++) {
    const nums = Array.from(
      { length: (sample % 9) + 1 },
      () => 1 + ((seed = (seed * 16807) % 2147483647) % 16),
    );
    let count = 0;
    for (let right = 0; right < nums.length; right++) {
      let mask = -1,
        g = 0;
      for (let i = right; i >= 0; i--) {
        mask &= nums[i];
        g = gcd(g, nums[i]);
        if (mask === g) count++;
      }
    }
    const { steps, answer } = p.builder(nums);
    assert.equal(answer, count);
    for (const { walkView: v } of steps)
      if (v.line === 25 && v.groupCount <= 4)
        assert.equal(
          v.groups.reduce((sum, r) => sum + r[2], 0),
          v.right + 1,
        );
  }
});

test("4155 keeps the full count for 100000 equal values after a capped trace", () => {
  const { steps, answer } = SUPPORTED[4155].builder(Array(100000).fill(7));
  assert.equal(answer, 5000050000);
  const end = steps.at(-1).walkView;
  assert.ok(end.skipped && end.final);
  assert.equal(end.total, answer);
  assert.deepEqual(end.groups, [[7, 7, 100000]]);
  const board = lesson(steps, 4155);
  assert.match(board.board(board.frames.at(-1), null, "en"), /Σ = 5000050000/);
});

test("4156 filters by both endpoints and writes query answers in input order", () => {
  const p = SUPPORTED[4156];
  const { steps, answer } = p.builder(p.defaultInput);
  assert.deepEqual(answer, [4, 2, 3]);
  assert.ok(steps.every((s) => s.title?.vi && s.title.en));
  const views = steps.map((s) => s.walkView);
  assert.deepEqual(
    views.filter((v) => v.line === 44).map((v) => [v.q, v.r, v.total, v.excluded]),
    [
      [2, 1, 3, 0],
      [0, 2, 4, 0],
      [1, 2, 4, 2],
    ],
  );
  assert.deepEqual(
    views.at(-1).cards.map((c) => c.value),
    answer,
  );
  const board = lesson(steps, 4156);
  const query = board.frames.find((f) => views[f.index].q === 1 && views[f.index].line === 44);
  const html = board.board(query, null, "vi");
  assert.match(html, /data-range="0-1" data-inside="false"/);
  assert.match(html, /data-range="1-2" data-inside="true"/);
  assert.match(html, /Q1 \[1,2\] → 2/);
  assert.doesNotMatch(html, /NaN|undefined/);
  for (const { walkView: v, vars } of steps) {
    if (v.nodes.length === 0) continue;
    const state = Object.fromEntries(vars.map((a) => [a.name, a.value]));
    for (const node of v.nodes) {
      assert.equal(node.delta, state.change[node.i]);
      assert.equal(node.weight, state.weighted[node.i]);
    }
  }
});

test("4156 agrees with direct enumeration for all query slices and repeated queries", () => {
  const p = SUPPORTED[4156];
  assert.deepEqual(check(4156, [1, 3, 7], { queries: "[[0,2],[1,2]]" }), [5, 2]);
  assert.deepEqual(
    check(4156, [4, 4, 4], {
      queries: [
        [0, 2],
        [1, 1],
        [1, 2],
      ],
    }),
    [6, 1, 3],
  );
  assert.deepEqual(
    check(4156, [1000000000], {
      queries: [
        [0, 0],
        [0, 0],
      ],
    }),
    [1, 1],
  );
  assert.deepEqual(
    check(4156, [1, 2, 4, 8, 16], {
      queries: [
        [0, 0],
        [1, 1],
        [0, 4],
        [2, 4],
      ],
    }),
    [1, 1, 5, 3],
  );
  for (const queries of [[], [[1, 0]], [[0, 3]], [[0]], [[0, 1.2]], "[invalid]"])
    assert.throws(() => p.builder(p.defaultInput, { queries }), RangeError);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  let seed = 4156;
  for (let k = 0; k < 18; k++) {
    const nums = Array.from({ length: 2 + (k % 9) }, () => 1 + ((seed = (seed * 16807) % 2147483647) % 12));
    const queries = [],
      expected = [];
    for (let left = nums.length - 1; left >= 0; left--) {
      for (let right = nums.length - 1; right >= left; right--) {
        queries.push([left, right]);
        let count = 0;
        for (let a = left; a <= right; a++) {
          let mask = -1,
            divisor = 0;
          for (let b = a; b <= right; b++) {
            mask &= nums[b];
            divisor = gcd(divisor, nums[b]);
            if (mask === divisor) count++;
          }
        }
        expected.push(count);
      }
    }
    assert.deepEqual(p.builder(nums, { queries }).answer, expected);
  }
});

test("4156 preserves large answers when the trace ends before the queries", () => {
  const n = 100000;
  const nums = Array(n).fill(7);
  const queries = Array.from({ length: n }, (_, i) => [i, n - 1]);
  const { steps, answer } = SUPPORTED[4156].builder(nums, { queries });
  assert.equal(answer.length, n);
  assert.equal(answer[0], 5000050000);
  assert.equal(answer[1], 4999950000);
  assert.equal(answer.at(-1), 1);
  const v = steps.at(-1).walkView;
  assert.ok(v.final && v.skipped);
  assert.deepEqual(v.allAnswers, answer);
});

test("4001 uses one column per time, including ties, gaps and both tails", () => {
  const p = SUPPORTED[4001];
  for (const args of [
    [[[1, 5], [3, 1]], [[2, 2]]],
    [[[1, 2], [2, 3]], [[1, 7], [8, 1]]],
    [[], [[5, 3]]],
    [[[7, 0]], []],
    [[[1, 5]], [[1000000000, 2]]],
  ]) {
    const input = JSON.stringify(args);
    const { steps, answer } = p.builder(input);
    const times = [...new Set(args.flat().map(([time]) => time))].sort((a, b) => a - b);
    assert.deepEqual(answer, times.map(time => [
      time, args.reduce((s, data) => s + (data.find(([k]) => k >= time)?.[1] ?? 0), 0),
    ]));
    const board = lesson(steps, 4001);
    assert.equal(board.frames.length, times.length + 2);
    for (const [k, step] of steps.entries()) {
      debug(step, 4001, "vi", steps, k);
      const { locals, line } = step.catalogLessonView;
      assert.ok(host.innerHTML.includes('data-line="' + line + '"'));
      assert.equal((host.innerHTML.match(/>\?<\/text>/g) || []).length, times.length - (locals.ans?.length || 0));
      assert.doesNotMatch(host.innerHTML, /undefined|NaN|Infinity/);
    }
    for (const [k, frame] of board.frames.slice(1, -1).entries()) {
      const html = board.board(frame, null, "en");
      assert.ok(html.includes(">t = " + times[k] + "</b>"));
      assert.ok(html.includes(">" + answer[k][1] + "</b>"));
    }
  }
  for (const input of ["[[1],[]]", "[[[3,2],[2,1]],[]]", "[null,[]]"]) {
    assert.throws(() => p.builder(input), /time, value/);
  }
});

test("4002 counts even products for all small ordered splits, including the early return", () => {
  const p = SUPPORTED[4002];
  for (let n = 1; n <= 9; n++) {
    const expected = Array(n + 1).fill(0);
    function visit(left, count, product) {
      if (!left && product % 2 === 0) expected[count]++;
      for (let x = 1; x <= left; x++) visit(left - x, count + 1, product * x);
    }
    visit(n, 0, 1);
    for (let k = 1; k <= n; k++) {
      const { steps, answer } = p.builder(JSON.stringify([n, k]));
      assert.equal(answer, expected[k], `n=${n}, k=${k}`);
      const lessonFrames = lesson(steps, 4002).frames;
      const lines = Array.from(lessonFrames, frame => steps[frame.index].codeLines[0]);
      assert.deepEqual(lines, (n-k) % 2 ? [5,6,17,18,19,20] : [5,6,17,18,19,22,23,24]);
      for (const step of steps) {
        const v = step.catalogLessonView;
        assert.equal(v.source, p.code[v.line-1]);
        if (v.line === 15) {
          const target = v.locals.pairs == null ? "ways" : "odd";
          assert.equal(v.returned, steps.at(-1).catalogLessonView.locals[target]);
        }
      }
    }
  }
});

test("4002 renders the six splits without leaking the answer, and bounds large drawings", () => {
  const p = SUPPORTED[4002];
  const {steps} = p.builder("[5,3]");
  const board = lesson(steps, 4002);
  const start = board.board(board.frames[0], null, "vi");
  assert.equal((start.match(/<circle /g) || []).length, 30);
  assert.doesNotMatch(start, /✓|✕|data-study-state="best"/);
  const end = board.board(board.frames.at(-1), null, "vi");
  assert.equal((end.match(/✓/g) || []).length, 3);
  assert.equal((end.match(/✕/g) || []).length, 3);
  assert.match(end, /data-study-state="best">3</);
  assert.equal(check(4002, "[500000,2]"), 249999);
  assert.equal(check(4002, "[500000,500000]"), 0);
  for (const input of ["[3,4]", "[1,0]", "[2.5,1]", "[500001,1]"]) {
    assert.throws(() => p.builder(input), /500000/);
  }
});

test("4003 Learn follows the exact parity states, including waits, fees and a single cell", () => {
  const p = SUPPORTED[4003];
  for (const [input, answer] of [["0",1], ["5,3;1,4",8], ["0,7;3,2",7], ["8,0,9;7,4,1",12]]) {
    const run = p.builder(input);
    assert.equal(run.answer, answer);
    const route = run.steps.at(-1).floodBatchView.state.route;
    const board = lesson(run.steps, 4003);
    const frames = board.frames.slice(1,-1);
    assert.equal(frames.length, route.length);
    let total = 1;
    frames.forEach((frame,i) => {
      const v = run.steps[frame.index].floodBatchView;
      assert.deepEqual(frame.trail, route.slice(0,i+1));
      assert.equal(v.answer, null);
      assert.ok(i === 0 || frame.index > frames[i-1].index);
      const [r,c,par] = route[i];
      if (i) {
        const [a,b,prev] = route[i-1];
        const delta = r-a+c-b;
        assert.equal(par, 1-prev);
        assert.equal(v.source.line, delta === 0 ? 27 : 23);
        if (delta !== 0) total += (r+1)*(c+1);
        if (delta === 0 || (delta > 0) !== Boolean(prev)) total += v.originalGrid[a][b];
      }
      assert.equal(v.locals.dist[r][c][par], total);
      assert.doesNotMatch(board.board(frame,null,"vi"), /undefined|NaN/);
    });
    assert.equal(total, answer);
  }
});

test("4004 applies only complete transfers, counts reverse edges and keeps balances consistent", () => {
  const p = SUPPORTED[4004];
  for (const [input, answer] of [
    [[-3,-3,5],-1], [[0],0], [[2,-2],2], [[-2,0,2,0],4], [[4,-1,-2],3], [[1,-1,0,1,0,0,-1],3],
  ]) {
    const run = p.builder(JSON.stringify([input]));
    const board = lesson(run.steps,4004);
    assert.equal(run.answer,answer);
    let total = 0, reversed = false;
    const balance = input.slice();
    for (const {catalogLessonView:v} of run.steps) {
      const {line,ring:{path,amounts},locals:x} = v;
      if (line === 64) {
        for (const {from,to,cost} of path) {
          assert.ok([1,input.length-1].includes(Math.abs(from-to)));
          reversed ||= cost < 0;
          total += cost*x.push_flow;
          balance[from] -= x.push_flow;
          balance[to] += x.push_flow;
        }
      }
      if (line === 65) assert.equal(x.total_cost, total);
      assert.deepEqual(amounts,balance);
    }
    if (input.length === 7) assert.ok(reversed);
    if (answer >= 0) assert.ok(balance.every(x=>x>=0));
    for(const f of board.frames) assert.doesNotMatch(board.board(f,null,"en"),/undefined|NaN/);
  }
});

test("4005 charges rows once, compares complete targets and shows a common multiple if it wins", () => {
  const p = SUPPORTED[4005];
  for (const [nums,answer,target] of [
    [[6,12,8],3,6], [[1,1],0,1], [[1,1,5],2,5], [[2,3,5],3,30],
    [[7,7,7],0,7], [[6,6,8],2,6], [[5,15,20],2,5], [[8,6,12,12,12,6],4,12],
  ]) {
    const run = p.builder(JSON.stringify([nums]));
    assert.equal(run.answer,answer);
    const board = lesson(run.steps,4005);
    const initial = board.board(board.frames[0],null,"vi");
    assert.doesNotMatch(initial, /data-cost="[012]"|data-study-state="best"/);
    let tested = 0;
    for (const [index,step] of run.steps.entries()) {
      const {line,locals:x,comparison} = step.catalogLessonView;
      if(line===23) tested++;
      assert.equal(comparison.scores.length,tested);
      debug(step,4005,"en",run.steps,index);
      const rows = [...host.innerHTML.matchAll(/data-cost="([012?])"/g)].map(m=>m[1]);
      assert.equal(rows.length,nums.length);
      if([14,17,19,21].includes(line)) {
        const sum = rows.reduce((total,cost)=>total+(Number(cost)||0),0);
        assert.equal(sum,x.cost);
        assert.equal(rows.filter(c=>c!=="?").length,x.i+1);
      }
      if(step.final) {
        const expected = nums.map(x=>x===target ? "0" : x%target===0 || target%x===0 ? "1" : "2");
        assert.deepEqual(rows,expected);
        assert.ok(host.innerHTML.includes(">"+target+"</text>"));
      }
    }
    assert.equal(board.board(board.frames[0],null,"vi"),initial);
  }
  for (const bad of ["[[]]", "[[0,2]]", "[[-1,3]]", "[[1.1,2]]", "[null]"]) {
    assert.throws(()=>p.builder(bad),/positive integer/);
  }
});

test("4006 moves each bit exactly once and counts only after the Python increment", () => {
  const p = SUPPORTED[4006];
  assert.deepEqual(p.liveArgs('["00101"]'),["00101"]);
  for (const s of ["0","1","00","00101","1110","1010","11000","10".repeat(50)]) {
    const {steps,answer} = p.builder(s);
    const board = lesson(steps,4006);
    const frames = board.frames.slice(1,-1);
    if (s.length <= 10) assert.equal(frames.length,s.length);
    let count = 0, diff = 0;
    for (const step of steps) {
      const {line,locals:x,branch} = step.catalogLessonView;
      if (line === 8 || line === 10) diff += s[x.i] === "1" ? 1 : -1;
      if (line === 13) count++;
      assert.equal(x.ans,count);
      assert.equal(x.diff ?? 0,diff);
      if (line === 12) assert.equal(branch,Math.abs(diff)<=1);
    }
    for (const frame of frames) {
      const {locals:x} = steps[frame.index].catalogLessonView;
      const html = board.board(frame,null,"vi");
      const source = [...html.matchAll(/data-bit-source="(\d+)"/g)].map(m=>Number(m[1]));
      const arranged = source.map(i=>s[i]).join("");
      assert.deepEqual(source.sort((a,b)=>a-b),Array.from({length:x.i+1},(_,i)=>i));
      assert.equal(!/(00|11)/.test(arranged),Math.abs(x.diff)<=1);
    }
    assert.equal(answer,count);
  }
  for (const s of ["","01x","1012","1".repeat(101),"[42]"]) assert.throws(()=>p.builder(s));
});

test("3530 separates the proposed order from committed profit and compares valid full paths", () => {
  const p = SUPPORTED[3530];
  const run = p.builder(p.defaultInput);
  const board = lesson(run.steps,3530);
  const end = run.steps.at(-1).topologyLessonView;
  assert.deepEqual(end.path[7],[0,2,1]);
  assert.deepEqual(end.alternative,{order:[0,1,2],profit:22});
  assert.equal(end.dp[7],25);
  for (const step of run.steps) {
    const v = step.topologyLessonView;
    if (!step.final) assert.equal(v.alternative,undefined);
    assert.ok(!Object.hasOwn(step.locals, "path"));
    if (v.line === 31 || v.line === 32) assert.equal(v.dp[v.next], v.previous);
    if (v.event === "improve") {
      assert.equal(v.dp[v.next], v.candidate);
      const order = v.path[v.next];
      assert.ok(v.edges.every(([a,b])=>!order.includes(b)|| (order.includes(a)&&order.indexOf(a)<order.indexOf(b))));
      assert.equal(order.reduce((sum,id,i)=>sum+(i+1)*v.score[id],0),v.candidate);
    }
  }
  assert.ok(board.frames.some(frame=>board.board(frame,null,"en").includes("Required first")));
  assert.equal(check(3530,"[]",{score:"[7]"}),7);
  assert.equal(check(3530,"[[2,0],[2,1]]",{score:"[3,3,2]"}),17);
  assert.equal(check(3530,"[[0,1],[1,2],[0,2]]",{score:"[3,2,1]"}),10);
});

test("4007 builds equal columns only when Python credits them and never reuses a plank", () => {
  const p = SUPPORTED[4007];
  for (const [stock, expected] of [
    [[1, 3, 2, 5, 7, 5, 4, 2, 1], 4],
    [[2, 3, 7], 1],
    [[1, 1, 2, 2, 2], 4],
    [[1000000000], 1],
    [[4, 4, 4, 4], 4],
  ]) {
    const { steps, answer } = p.builder(JSON.stringify(stock));
    assert.equal(answer, expected);
    for (const step of steps) {
      const { locals, fence, line } = step.catalogLessonView;
      const widths = new Map(locals.width?.__pairs__);
      assert.equal(fence.width, widths.get(fence.height) ?? 0);
      assert.equal(fence.best?.width ?? 0, Math.max(0, ...widths.values()));
      if (fence.added) assert.ok([10, 11, 15].includes(line));
      const available = [...stock];
      let columns = 0;
      for (const { parts, count } of fence.groups) {
        assert.ok(parts.length === 1 || parts.length === 2);
        assert.equal(parts.reduce((a, b) => a + b), fence.height);
        columns += count;
        for (let i = 0; i < count; i++)
          for (const part of parts) {
            const at = available.indexOf(part);
            assert.notEqual(at, -1);
            available.splice(at, 1);
          }
      }
      assert.equal(columns, fence.width);
    }
    assert.equal(steps.at(-1).catalogLessonView.fence.width, expected);
    if (stock.length === 9) {
      const board = lesson(steps, 4007);
      const widths = board.frames.map(f => steps[f.index].catalogLessonView.fence)
        .filter(f => f.height === 5 && f.added).map(f => f.width);
      assert.deepEqual([...widths], [1, 2, 4]);
      assert.match(board.board(board.frames.at(-1), null, "vi"), /Rộng 4/);
    }
  }
  for (const input of ["[]", "[0]", "[-1]", "[1.1]", "[1000000001]"]) assert.throws(() => p.builder(input));
});

test("4008 separates temporary bonuses from spent power", () => {
  const run = SUPPORTED[4008].builder("[[5,10,15],[[1,2,10],[1,2,5]]]");
  assert.equal(run.answer, 5);
  const wins = run.steps.map(s => s.catalogLessonView).filter(v => v.line === 16 && v.locals.mid === 5);
  assert.deepEqual(wins.map(v => [v.before, v.locals.bonus[v.locals.i], v.locals.power]), [
    [5, 0, 0], [0, 15, 0], [0, 15, 0],
  ]);
  assert.equal(check(4008, "[[7],[[0,0,9]]]"), 0);
});

test("4010–4014 cover ties, exact ratio boundaries, restart and spare coupons", () => {
  const pairs = SUPPORTED[4010].builder("[[5,5,5]]");
  assert.equal(pairs.answer, 1);
  assert.equal(pairs.steps.at(-1).catalogLessonView.best.j, 1);
  for (const [nums, a, b, count] of [[[2,2,1],2,1,3], [[2,4],1,1,0], [[1,2,1,2],1,1,7]]) {
    assert.equal(check(4011, JSON.stringify([nums,a,b])), count);
    assert.equal(check(4013, nums, {a,b}), count);
  }
  assert.deepEqual(check(4012, "[[4,2],[3,6,1]]"), [2,0,2]);
  assert.equal(check(4014, "[[100,70],[10,40,50]]"), 92);
});

test("4015–4019 show tree levels, cuts, peak updates, BFS distances and retained indices", () => {
  assert.equal(check(4015, "[[-1,2,0],[1,1,1]]"), 6);
  assert.equal(check(4016, "[[1,1],[1,1],[1,1],[1,1]]"), 4);
  assert.deepEqual(check(4017, "[[0,1,0,1,0],[[1,0,4],[2,1,0],[1,0,4]]]"), [5,3]);
  assert.equal(check(4018, "[3,[[0,1],[1,2]],[3,2,3]]"), 2);
  assert.throws(() => SUPPORTED[4018].builder("[3,[[0,1],[1,0]],[1,1,1]]"));
  const merged = SUPPORTED[4019].builder('["aabca",2]');
  assert.deepEqual(merged.steps.at(-1).catalogLessonView.removed, [1]);
  assert.equal(merged.answer, "abca");
});

test("4020–4023 handle repeated stops, wraparound, block transitions and optimal routes", () => {
  assert.equal(check(4020, "[3,[2,0,0]]"), 4);
  assert.equal(check(4021, '["az"]'), 1);
  assert.equal(check(4021, '["aab"]'), 1);
  for (const [k, digit] of [[9,9],[10,1],[11,9],[29,0],[30,2],[190,1]]) {
    assert.equal(check(4022, JSON.stringify([k])), digit);
  }
  for (const [input, expected] of [["[6,4,[1,5]]",6],["[8,3,[3,7,1]]",10],["[3,2,[2]]",0]]) {
    const run = SUPPORTED[4023].builder(input);
    const route = run.steps.at(-1).catalogLessonView.route;
    const cost = route.slice(1).reduce((sum,f,i) => sum + Math.abs(f-route[i])*(route.length-1-i),0);
    assert.equal(cost, expected);
    assert.equal(run.answer, expected);
  }
});

test("4024 follows the Python distance, skips unreachable drones and keeps the earlier tie", () => {
  const p = SUPPORTED[4024];
  const input = "[[[2,1,5],[4,4,5],[6,6,8]],[5,5]]";
  const { steps } = p.builder(input);
  const board = lesson(steps, 4024);
  const snapshots = board.frames.map(f => board.board(f, null, "vi"));
  assert.doesNotMatch(snapshots[0], /★|↔/);
  assert.ok(snapshots.some(html => html.includes("↔ 3 + ↕ ? = ?")));
  assert.ok(snapshots.some(html => html.includes("↔ 3 + ↕ 4 = 7") && html.includes("> 5 ×")));
  assert.ok(snapshots.some(html => html.includes("Bằng nhau") && html.includes("★ #1")));
  assert.match(snapshots.at(-1), /★ #1/);
  assert.deepEqual(steps.filter(s => s.codeLines[0] === 16).map(s => s.catalogLessonView.locals.ans), [1]);
  assert.equal(check(4024, input), 1);
  assert.equal(check(4024, "[[[4,4,5]],[8,6]]"), -1);
  assert.equal(check(4024, "[[[-25,-25,100]],[25,25]]"), 0);
  assert.equal(check(4024, "[[[1,1,3],[1,1,1]],[1,1]]"), 0);
  assert.throws(() => p.builder("[[[0,1,0]],[1,1]]"));
  assert.throws(() => p.builder("[[],[1,1]]"));
});

test("2053 counts each occurrence and ranks only singletons in input order", () => {
  const p = SUPPORTED[2053];
  const { steps, answer } = p.builder(p.defaultInput);
  const board = lesson(steps, 2053);
  assert.equal(answer, "a");
  assert.match(board.goal((vi) => vi), /thứ 2/);
  const trace = steps.map(step => step.catalogLessonView);
  const counted = trace.filter(v => v.line === 5);
  assert.deepEqual(counted.map(v => v.distinct.index), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(counted[1].locals.freq, {d: 1, b: 1});
  assert.deepEqual(counted.at(-1).locals.freq, {d: 1, b: 2, c: 2, a: 1});
  assert.deepEqual(trace.filter(v => v.line === 9).map(v => v.distinct.index), [1, 2, 3, 4]);
  assert.deepEqual(trace.filter(v => v.line === 11).map(v => v.distinct.picked), [[0], [0, 5]]);
  assert.equal(trace.at(-1).locals.k, 0);
  assert.doesNotMatch(board.board(board.frames[0], null, "en"), /data-study-state="best"/);
  assert.match(board.board(board.frames.at(-1), null, "en"), /"a"/);
  assert.equal(check(2053, '[["aaa","aa","a"],1]'), "aaa");
  assert.equal(check(2053, '[["x","x","z"],2]'), "");
  assert.equal(check(2053, '[["a","a","b","b","c","c","d"],3]'), "");
  assert.equal(check(2053, '[["zz","a","bb","c","bb","zz","q"],2]'), "c");
  assert.throws(() => p.builder('[["a"],0]'));
});

test("2054 keeps the timeline, heap and scores in sync with each Python line", () => {
  const p = SUPPORTED[2054];
  const { steps } = JSON.parse(JSON.stringify(p.builder(p.defaultInput)));
  const lines = steps.map((s) => s.codeLines[0]);
  assert.deepEqual([...new Set(lines)], [6, 7, 8, 9, 11, 12, 16, 17, 18, 13, 14, 20]);
  for (const step of steps) {
    const v = step.twoEvents2054View;
    assert.equal(step.source.text, p.code[step.codeLines[0] - 1]);
    assert.equal(v.answer.score, step.locals.answer ?? 0);
    assert.equal(v.bestPast?.value ?? 0, step.locals.best_ended ?? 0);
    assert.deepEqual(v.heap.map((e) => [e.end, e.value]), step.locals.heap ?? []);
  }
  const trial = steps.findLast((s) => s.source.line === 16);
  assert.equal(trial.twoEvents2054View.candidate.score, 4);
  assert.equal(trial.twoEvents2054View.answer.score, 3);
  const board = lesson(steps, 2054);
  const clash = board.frames.find((f) => {
    const v = steps[f.index].twoEvents2054View;
    return v.event === "stop-overlap" && v.heapTop.end === v.events[v.currentIndex].start;
  });
  const html = board.board(clash, null, "vi");
  assert.match(html, /4 = 4/);
  assert.match(html, /data-study-state="invalid"/);
  assert.equal(check(2054, "1,2,5;2,3,6"), 6);
  assert.equal(check(2054, "1,2,5;1,2,1;1,2,5;3,3,6"), 11);
  assert.equal(check(2054, "1,1,2;1000000000,1000000000,1000000"), 1000002);
  assert.equal(check(2054, Array.from({ length: 12 }, (_, i) => [i + 1, i + 1, i + 1])), 23);
});

test("2055 shows only the current candle bounds and committed query results", () => {
  const p = SUPPORTED[2055];
  const { steps, answer } = p.builder('["*|**|*|*",[[0,7],[0,3],[2,3],[1,4],[1,4]]]');
  assert.deepEqual(answer, [3, 0, 0, 2, 2]);
  const board = lesson(steps, 2055);
  const views = steps.map(s => s.catalogLessonView);
  assert.deepEqual(views.at(-1).plates.spans, [[1,6], null, null, [1,4], [1,4]]);
  for (const v of views) {
    assert.equal(v.source, p.code[v.line - 1]);
    assert.equal(v.plates.spans.length, v.locals.ans.length);
  }
  const render = (q, line) => {
    const frame = board.frames.find(f => views[f.index].plates.query === q && views[f.index].line === line);
    return board.board(frame, null, "en");
  };
  assert.match(render(0, 19), /3 plates/);
  assert.doesNotMatch(render(1, 9), /3 plates|Last 6/);
  assert.match(render(1, 14), /Fewer than 2 candles/);
  assert.match(render(2, 10), /First ∅/);
  assert.deepEqual(check(2055, '["|||",[[0,2],[1,1]]]'), [0,0]);
  assert.deepEqual(check(2055, '["***",[[0,2]]]'), [0]);
  assert.deepEqual(check(2055, JSON.stringify(["|" + "*".repeat(1998) + "|", [[0,1999],[0,1998]]])), [1998,0]);
  for (const input of ['["|a|",[[0,2]]]','["|*|",[[2,1]]]','["|*|",[[0,3]]]','["*",[]]'])
    assert.throws(() => p.builder(input), /2055/);
});

test("2055 agrees with directly counting plates between candles for every range", () => {
  const p = SUPPORTED[2055];
  for (const s of ["|", "*", "**|**|***|", "|**||*|", "****", "||*||*|*|"]) {
    const queries = [], counts = [];
    for (let i = 0; i < s.length; i++) {
      for (let j = i; j < s.length; j++) {
        queries.push([i, j]);
        const range = s.slice(i, j + 1);
        const inside = range.slice(range.indexOf("|") + 1, range.lastIndexOf("|"));
        counts.push(range.includes("|") ? inside.split("*").length - 1 : 0);
      }
    }
    assert.deepEqual(p.builder(JSON.stringify([s, queries])).answer, counts);
  }
});

test("2057 compares the units digit and returns the first index, not its value", () => {
  const p = SUPPORTED[2057];
  const { steps, answer } = p.builder(p.defaultInput);
  assert.equal(answer, 10);
  const views = steps.map((s) => s.catalogLessonView);
  const comparisons = views.filter((v) => v.line === 5);
  assert.deepEqual(
    comparisons.map((v) => v.locals.i),
    Array.from({ length: 11 }, (_, i) => i),
  );
  for (const v of views) {
    assert.equal(v.source, p.code[v.line - 1]);
    if (v.line === 5) {
      const { i, digit, value } = v.locals;
      assert.equal(digit, i % 10);
      assert.equal(v.branch, digit === value);
    }
  }
  const board = lesson(steps, 2057);
  const render = (i) => board.board(board.frames.at(i), null, "vi");
  assert.doesNotMatch(render(0), /data-study-state="best"|✓/);
  assert.match(render(-2), /10 % 10/);
  assert.match(render(-2), /✓/);
  assert.match(render(-1), /i = 10/);
  assert.equal(check(2057, "[[0,1,2]]"), 0);
  assert.equal(check(2057, "[[4,3,2,1]]"), 2);
  assert.equal(check(2057, "[[9]]"), -1);
  const missed = p.builder("[[1,2,3]]");
  assert.deepEqual(
    missed.steps.slice(-2).map((s) => s.codeLines[0]),
    [3, 8],
  );
  assert.equal(missed.answer, -1);
  for (const input of ["[[]]", "[[10]]", "[[-1]]", "[[0.5]]", '[["2"]]'])
    assert.throws(() => p.builder(input), /2057/);
});
test("2057 keeps the matching comparison in Learn for long inputs", () => {
  const p = SUPPORTED[2057];
  const nums = Array.from({ length: 80 }, (_, i) => (i + 1) % 10);
  assert.equal(check(2057, JSON.stringify([nums])), -1);
  nums[78] = 8;
  const run = p.builder(JSON.stringify([nums]));
  const board = lesson(run.steps, 2057);
  const match = run.steps[board.frames.at(-2).index].catalogLessonView;
  assert.equal(match.line, 5);
  assert.equal(match.locals.i, 78);
  assert.equal(match.branch, true);
  assert.equal(run.answer, 78);
});

test("2058 follows the real pointers and updates the rulers only at their Python assignments", () => {
  const p = SUPPORTED[2058];
  const { steps, answer } = p.builder(p.defaultInput);
  assert.deepEqual(answer, [1, 3]);
  const views = steps.map((s) => s.criticalPoints2058View);
  for (const s of steps) {
    const v = s.criticalPoints2058View;
    assert.equal(s.source.text, p.code[v.line - 1]);
    assert.equal(s.locals.curr.id, "0:" + v.current);
    assert.equal(s.locals.prev.id, "0:" + (v.current - 1));
    assert.equal(v.maxDistance, s.locals.span ?? null);
    assert.equal(v.minDistance, Number.isFinite(s.locals.best) ? s.locals.best : null);
  }
  assert.deepEqual(
    views.filter((v) => v.line === 13 && v.branch).map((v) => v.current),
    [2, 4, 5],
  );
  assert.deepEqual(
    views.filter((v) => v.line === 17).map((v) => v.closest),
    [null, [2, 4]],
  );
  assert.deepEqual(
    views.filter((v) => v.line === 18).map((v) => v.closest),
    [
      [2, 4],
      [4, 5],
    ],
  );
  const board = lesson(steps, 2058);
  const html = board.board(board.frames.at(-1), null, "vi");
  assert.match(html, /min 1/);
  assert.match(html, /max 3/);
  assert.doesNotMatch(board.board(board.frames[0], null, "en"), /min 1|max 3/);
});
test("2058 excludes endpoints, equal neighbors and single critical points", () => {
  for (const nums of [
    [3, 1],
    [1, 2, 3],
    [1, 3, 2],
    [1, 2, 2, 1],
    [3, 3, 3],
  ])
    assert.deepEqual(check(2058, nums), [-1, -1]);
  assert.deepEqual(check(2058, "1,3,1,3,1"), [1, 2]);
  assert.deepEqual(check(2058, [1, 3, 2, 2, 3, 2, 2, 2, 7]), [3, 3]);
  const p = SUPPORTED[2058];
  assert.deepEqual(p.liveArgs([4, 3]), [{ __viz_type: "linked_list", values: [4, 3] }]);
  assert.throws(() => p.builder([1]), /two integers/);
  for (let trial = 0; trial < 45; trial++) {
    const nums = Array.from({ length: (trial % 14) + 2 }, (_, i) => (i * i + trial * i + 3) % 7);
    const points = nums.flatMap((b, i) => ((b - nums[i - 1]) * (b - nums[i + 1]) > 0 ? [i] : []));
    const gaps = points.flatMap((a, i) => points.slice(i + 1).map((b) => b - a));
    const expected = gaps.length ? [Math.min(...gaps), Math.max(...gaps)] : [-1, -1];
    assert.deepEqual(p.builder(nums).answer, expected);
  }
});

test("2059 separates equal results from different operations and preserves queue order", () => {
  const p = SUPPORTED[2059];
  const { steps, answer } = p.builder(p.defaultInput);
  assert.equal(answer, 2);
  const views = steps.map((s) => s.numberBfs2059View);
  for (const step of steps) {
    assert.equal(step.source.text, p.code[step.codeLines[0] - 1]);
    const v = step.numberBfs2059View;
    if (v.incoming) assert.equal(v.incoming.value, v.current);
    if (v.phase === "candidate") assert.equal(v.candidate.status, "checking");
  }
  const first = views.find((v) => v.phase === "moves-end");
  assert.deepEqual(
    first.moves.map((m) => [m.op, m.value, m.status]),
    [
      ["+", 4, "queued"],
      ["−", 0, "queued"],
      ["^", 0, "seen"],
    ],
  );
  assert.deepEqual(first.queue, [
    { value: 4, depth: 1 },
    { value: 0, depth: 1 },
  ]);
  assert.deepEqual(
    views.at(-1).path.map((e) => e.value),
    [2, 0, 12],
  );
  const board = lesson(steps, 2059);
  assert.match(
    board.goal((vi, en) => en),
    /2 to 12/,
  );
  const result = board.board(board.frames.at(-1), null, "en");
  assert.match(result, /− 2/);
  assert.match(result, /\+ 12/);
  assert.doesNotMatch(result, /omitted/);
});
test("2059 handles XOR, external goals, no moves and truncated traces", () => {
  assert.equal(check(2059, [5], { start: 3, goal: 6 }), 1);
  assert.equal(check(2059, [0], { start: 1, goal: 1 }), 0);
  assert.equal(check(2059, [0], { start: 1, goal: 2 }), -1);
  assert.equal(check(2059, [3, 5, 7], { start: 0, goal: -4 }), 2);
  assert.equal(check(2059, [1000], { start: 1000, goal: 2000 }), 1);
  const long = SUPPORTED[2059].builder([1], { start: 0, goal: 85 });
  const last = long.steps.at(-1).numberBfs2059View;
  assert.equal(last.omitted, true);
  assert.equal(last.path.length, 86);
  assert.equal(last.path.at(-1).value, 85);
  const board = lesson(long.steps, 2059);
  assert.match(board.board(board.frames.at(-1), null, "en"), /Intermediate steps omitted/);
});

test("2061 keeps the room fixed and separates a clean cell from a repeated heading", () => {
  const p = SUPPORTED[2061];
  const { steps, answer } = p.builder(p.defaultInput);
  assert.equal(answer, 7);
  const views = steps.map((s) => s.catalogLessonView);
  const clean = new Set(),
    seen = new Set();
  for (const [index, v] of views.entries()) {
    const { r, c, d, cleaned = [], seen: states = [] } = v.locals;
    assert.equal(v.source, p.code[v.line - 1]);
    assert.deepEqual(v.args[0], JSON.parse(p.defaultInput)[0]);
    if (v.line === 9) assert.equal(v.branch, !seen.has([r, c, d].join()));
    if (v.line === 10) seen.add([r, c, d].join());
    if (v.line === 11) clean.add([r, c].join());
    if (v.line === 20) {
      const prev = views[index - 1].locals;
      assert.deepEqual([r, c, d], [prev.r, prev.c, (prev.d + 1) % 4]);
    }
    assert.equal(states.length, seen.size);
    assert.equal(cleaned.length, clean.size);
  }
  assert.ok(views.at(-2).robot.repeated);
  assert.equal(views.filter((v) => v.robot.fresh).length, 7);
  assert.equal(views.filter((v) => v.robot.arrival && !v.robot.fresh).length, 2);
  assert.deepEqual(views.at(-1).robot.corners, [
    [0, 0],
    [0, 2],
    [2, 2],
    [2, 0],
  ]);
  const board = lesson(steps, 2061);
  const render = (f) => board.board(f, null, "en");
  assert.ok(board.frames.some((f) => render(f).includes("+0")));
  assert.match(render(board.frames.at(-1)), /Repeat \(2, 2\) ↓/);
  assert.equal(new Set(board.frames.map((f) => render(f).match(/viewBox="[^"]+"/)[0])).size, 1);
});
test("2061 turns in place when boxed in and never counts revisits twice", () => {
  const p = SUPPORTED[2061];
  const trapped = p.builder("[[[0]]]");
  assert.deepEqual(
    trapped.steps.filter((s) => s.codeLines[0] === 20).map((s) => s.catalogLessonView.locals.d),
    [1, 2, 3, 0],
  );
  assert.equal(check(2061, "[[[0]]]"), 1);
  assert.equal(check(2061, "[[[0,1],[1,0]]]"), 1);
  assert.equal(check(2061, "[[[0,0,0,0]]]"), 4);
  assert.equal(check(2061, "[[[0,1,0],[0,0,0],[1,0,0]]]"), 2);
  assert.equal(check(2061, "[[[0,0,0],[0,0,0],[0,0,0]]]"), 8);
  for (const invalid of ["[[]]", "[[[1]]]", "[[[0,0],[0]]]", "[[[0,2]]]"])
    assert.throws(() => p.builder(invalid), /2061/);
});

test("2062 links each vowel to its latest index and commits each substring on the addition line", () => {
  const p = SUPPORTED[2062];
  const { steps, answer } = p.builder(p.defaultInput);
  assert.equal(answer, 2);
  const views = steps.map((step) => step.catalogLessonView);
  for (const v of views) {
    assert.equal(v.source, p.code[v.line - 1]);
    assert.equal(v.matches.length, Math.min(4, v.locals.ans ?? 0));
  }
  const updates = views.filter((v) => v.line === 13);
  assert.equal(updates.at(-2).locals.last.u, 4);
  assert.equal(updates.at(-1).locals.last.u, 5);
  assert.deepEqual(updates.at(-1).matches, [[0, 4]]);
  assert.deepEqual(views.at(-1).matches, [
    [0, 4],
    [0, 5],
  ]);
  const scene = lesson(steps, 2062);
  assert.doesNotMatch(scene.board(scene.frames[0], null, "vi"), /data-substring/);
  const final = scene.board(scene.frames.at(-1), null, "vi");
  assert.match(final, /data-substring="0-4"/);
  assert.match(final, /data-substring="0-5"/);
  assert.match(final, /Tổng 2/);
});
test("2062 handles repeated starts, consonant boundaries and a bounded result preview", () => {
  const p = SUPPORTED[2062];
  for (const [word, expected] of [
    ["aeiou", 1],
    ["unicornarihan", 0],
    ["aaeiou", 2],
    ["aabeiou", 0],
    ["aeioubaeiou", 2],
    ["cuaieuouac", 7],
    ["uuaeiou", 5],
    ["aeiou".repeat(20), 4656],
  ]) {
    assert.equal(check(2062, JSON.stringify([word])), expected);
  }
  const reset = p.builder('["aeioubaeiou"]').steps.find((s) => s.codeLines[0] === 10).catalogLessonView;
  assert.deepEqual(reset.locals.last, {});
  assert.equal(reset.locals.left, 6);
  assert.equal(reset.locals.ans, 1);
  const multiple = p.builder('["aaeiou"]').steps.at(-1).catalogLessonView;
  assert.deepEqual(multiple.matches, [
    [0, 5],
    [1, 5],
  ]);
  const last = p.builder('["cuaieuouac"]').steps.at(-1).catalogLessonView;
  assert.equal(last.matches.length, 4);
  for (const invalid of ['[""]', '["ABC"]', '["abc1"]', "[null]"])
    assert.throws(() => p.builder(invalid), /2062/);
});
test("2064 counts stores one product at a time and redraws the winning cap after a failed trial", () => {
  const p = SUPPORTED[2064];
  const { steps, answer } = p.builder(p.defaultInput);
  assert.equal(answer, 3);
  const views = steps.map((s) => s.catalogLessonView);
  assert.deepEqual(
    views.filter((v) => v.line === 14).map((v) => [v.locals.cap, v.locals.needed]),
    [
      [6, 3],
      [3, 6],
      [2, 9],
    ],
  );
  const first = views.findIndex((v) => v.line === 11);
  assert.deepEqual(views[first].distribution, { groups: [2], index: 0 });
  assert.equal(views[first].locals.needed, 0);
  assert.equal(views[first + 1].locals.needed, 2);
  assert.deepEqual(views.at(-1).distribution.groups, [4, 2]);
  const scene = lesson(steps, 2064);
  const board = (i) => scene.board(scene.frames.at(i), null, "vi");
  assert.doesNotMatch(board(0), /data-load="\d/);
  assert.match(board(-2), /9 > 6/);
  assert.deepEqual(
    [...board(-1).matchAll(/data-load="(\d+)"/g)].map((m) => +m[1]),
    [3, 3, 3, 2, 3, 3],
  );
  assert.match(board(-1), /6 ≤ 6/);
});
test("2064 handles spare stores, single-cap inputs, large batches and invalid quantities", () => {
  for (const [input, expected] of [
    ["[5,[1,1]]", 1],
    ["[7,[15,10,10]]", 5],
    ["[3,[5,5,5]]", 5],
    ["[1,[100000]]", 100000],
    ["[100000,[100000]]", 1],
  ]) {
    assert.equal(check(2064, input), expected);
  }
  const p = SUPPORTED[2064];
  const { steps } = p.builder("[100000,[100000]]");
  const scene = lesson(steps, 2064);
  const final = scene.board(scene.frames.at(-1), null, "en");
  assert.match(final, /× 99999/);
  assert.equal(final.match(/data-load=/g).length, 2);
  for (const input of ["[1,[2,2]]", "[2,[0]]", "[3,[1.5]]", "[1,[100001]]"])
    assert.throws(() => p.builder(input), /2064/);
});
test("2065 shows the return budget, backtracking and each record, without counting revisits twice", () => {
  const p = SUPPORTED[2065],
    { steps } = p.builder(p.defaultInput);
  const scene = lesson(steps, 2065);
  assert.match(
    scene.goal((vi) => vi),
    /49 giây/,
  );
  const frames = Array.from(scene.frames, (f) => ({
    v: steps[f.index].pathTripsView,
    html: scene.board(f, null, "en"),
  }));
  assert.ok(frames.length < steps.length);
  assert.doesNotMatch(frames[0].html, /★ 75/);
  assert.deepEqual(
    frames.filter(({ v }) => v.phase === "best").map(({ v }) => v.score),
    [0, 32, 75],
  );
  const late = frames.find(({ v }) => v.phase === "prune" && v.candidate.node === 2);
  assert.match(late.html, /10 \+ 15 \+ 25 = 50 > 49s/);
  assert.match(late.html, /data-study-state="invalid"/);
  assert.ok(frames.some(({ html }) => html.includes("Revisit") && html.includes(">+0<")));
  assert.ok(frames.some(({ html }) => html.includes("Backtrack")));
  const end = frames.at(-1);
  assert.match(end.html, /0 → 1 → 0 → 3 → 0/);
  assert.match(end.html, /0 \+ 32 \+ 43 = 75/);
  assert.match(end.html, /40 \/ 49s/);
  assert.deepEqual(
    steps.find((s) => s.pathTripsView.source.text === "distance[nxt] = new_time").pathTripsView.scalars,
    { node: 0, time: 0, nxt: 1, cost: 10, new_time: 10 },
  );
  assert.ok(steps.every((s) => !s.title.en.includes("undefined") && !s.title.vi.includes("undefined")));
});
test("2065 handles isolated nodes, exact deadlines and outdated heap entries", () => {
  assert.equal(check(2065, [7, 99], { edges: [], maxTime: 30 }), 7);
  assert.equal(check(2065, [8, 12], { edges: [[0, 1, 10]], maxTime: 20 }), 20);
  assert.equal(
    check(2065, [1, 2, 3], {
      edges: [
        [0, 1, 30],
        [0, 2, 10],
        [2, 1, 10],
      ],
      maxTime: 40,
    }),
    6,
  );
});
test("1791 compares just two edges and shows each branch on its own source line", () => {
  const p = SUPPORTED[1791];
  for (const [edges, branch, answer] of [
    [
      [
        [1, 2],
        [2, 3],
        [4, 2],
      ],
      9,
      2,
    ],
    [
      [
        [1, 2],
        [3, 1],
      ],
      7,
      1,
    ],
    [
      [
        [4, 2],
        [4, 3],
        [1, 4],
      ],
      7,
      4,
    ],
    [Array.from({ length: 18 }, (_, i) => [i + 2, 1]), 9, 1],
  ]) {
    const input = JSON.stringify([edges]);
    assert.equal(check(1791, input), answer);
    const { steps } = p.builder(input);
    assert.deepEqual(
      steps.map((s) => s.codeLines[0]),
      [3, 4, 6, branch, 11],
    );
    const scene = lesson(steps, 1791);
    const first = scene.board(scene.frames[0], null, "vi");
    assert.doesNotMatch(first, /data-study-state="best"/);
    const end = scene.board(scene.frames.at(-1), null, "vi");
    assert.match(end, /data-study-state="best"/);
    if (edges.length > 12) assert.match(end, /\+6/);
  }
  for (const input of ["[[[1,1],[1,2]]]", "[[[1,2],[3,4],[2,3]]]", "[[[1,2],[2,1]]]", "[[]]"])
    assert.throws(() => p.builder(input), /1791/);
});
test("2066 walks SQL clauses on actual SQLite results, with separate ordered balances", () => {
  const p = SUPPORTED[2066];
  assert.equal(p.sourceLanguage, "sql");
  const { steps, answer } = p.builder(p.defaultInput);
  assert.deepEqual(answer, p.__catalog.expected);
  assert.deepEqual(
    [...new Set(steps.map((s) => s.codeLines[0]))].sort((a, b) => a - b),
    p.code.map((_, i) => i + 1),
  );
  const views = steps.map((s) => s.catalogLessonView);
  for (const v of views) assert.equal(v.source, p.code[v.line - 1]);
  assert.deepEqual(
    views.filter((v) => v.line === 9).map((v) => v.locals.before),
    [0, 2000, 1000, 0, 7000],
  );
  assert.deepEqual(views[0].ledger.balances, []);
  assert.deepEqual(views.at(-1).ledger.balances, [2000, 1000, 4000, 7000, 0]);
  const { Transactions: rows } = JSON.parse(p.defaultInput)[0];
  const input = (transactions) => JSON.stringify([{ Transactions: transactions }]);
  assert.deepEqual(check(2066, input([...rows].reverse())), answer);
  assert.deepEqual(check(2066, input([])), []);
  assert.throws(() => p.builder(input([rows[0], rows[0]])), /2066/);
  assert.throws(() => p.builder(input([{ ...rows[0], day: "2021-02-29" }])), /2066/);
  assert.throws(() => p.builder(input([{ ...rows[0], type: "Deposit123" }])), /2066/);
});
test("2067 checks exact frequencies after sliding and preserves positional matches", () => {
  const p = SUPPORTED[2067],
    { steps, answer } = p.builder(p.defaultInput);
  assert.equal(answer, 3);
  const views = steps.map((s) => s.catalogLessonView);
  assert.deepEqual(
    views.filter((v) => v.line === 7).map((v) => v.locals.width),
    [3, 6, 9],
  );
  assert.deepEqual(views.at(-1).matches, [
    [0, 2],
    [3, 8],
    [0, 8],
  ]);
  assert.deepEqual(views.find((v) => v.line === 29).matches, [[0, 2]]);
  const scene = lesson(steps, 2067);
  assert.match(
    scene.goal((vi) => vi),
    /3 lần/,
  );
  assert.doesNotMatch(scene.board(scene.frames[0], null, "en"), /data-substring/);
  const end = scene.board(scene.frames.at(-1), null, "en");
  assert.match(end, /data-substring="3-8"/);
  assert.match(end, /Total 3/);
});

test("2067 handles overcounts, overlaps, short inputs and larger alphabets", () => {
  const p = SUPPORTED[2067];
  for (const [s, count] of [
    ["aaaa", 2],
    ["abba", 1],
    ["aabaabb", 2],
    ["aaa", 4],
    ["a", 1],
    ["abcdefghijklm", 1],
    ["ab".repeat(15), 2],
  ]) {
    const input = JSON.stringify([s, count]);
    const matches = [];
    for (let i = 0; i < s.length; i++) {
      const freq = {};
      for (let j = i; j < s.length; j++) {
        freq[s[j]] = (freq[s[j]] ?? 0) + 1;
        if (Object.values(freq).every((x) => x === count)) matches.push([i, j]);
      }
    }
    assert.equal(check(2067, input), matches.length);
    const { steps } = p.builder(input);
    for (const step of steps) {
      const { line, locals: l, branch } = step.catalogLessonView;
      if (line !== 28) continue;
      const actual = {};
      for (const ch of s.slice(l.left, l.right + 1)) actual[ch] = (actual[ch] ?? 0) + 1;
      assert.equal(l.matched, Object.values(actual).filter((n) => n === count).length);
      assert.equal(
        branch,
        matches.some(([a, b]) => a === l.left && b === l.right && b - a + 1 === l.width),
      );
    }
    matches.sort(([a, b], [c, d]) => b - a - (d - c) || a - c);
    assert.deepEqual(steps.at(-1).catalogLessonView.matches, matches.slice(-5));
  }
  for (const invalid of ['["",1]', '["A",1]', '["ab",0]', '["ab",1.5]', "[42,3]"])
    assert.throws(() => p.builder(invalid), /2067/);
});
test("2068 updates each table on its own line and stops at the first excessive gap", () => {
  const p = SUPPORTED[2068];
  const { steps, answer } = p.builder(p.defaultInput);
  assert.equal(answer, false);
  const views = steps.map((s) => s.catalogLessonView);
  const first = views.findIndex((v) => v.line === 8);
  assert.deepEqual(views[first].locals.first, { a: 1 });
  assert.deepEqual(views[first].locals.second, {});
  assert.deepEqual(views[first + 1].locals.second, { b: 1 });
  const checks = views.filter((v) => v.line === 16);
  assert.deepEqual(
    checks.map((v) => [v.locals.ch, v.locals.x, v.locals.y, v.locals.gap, v.branch]),
    [["a", 4, 0, 4, true]],
  );
  assert.equal(views.at(-1).line, 17);
  const scene = lesson(steps, 2068);
  assert.doesNotMatch(scene.board(scene.frames[0], null, "vi"), /False|True/);
  const end = scene.board(scene.frames.at(-1), null, "en");
  assert.match(end, /\|4 − 0\| = 4 > 3/);
  assert.match(end, /False/);
  assert.doesNotMatch(end, /✓ 2/);
});
test("2068 treats three as valid and checks letters missing from either word", () => {
  const p = SUPPORTED[2068];
  for (const [a, b, answer] of [
    ["aaa", "bbb", true],
    ["aaaabbbb", "bbbbaaaa", true],
    ["abcd", "zzzz", false],
    ["zzzz", "abcd", false],
    ["abcdeef", "abaaacc", true],
    ["x", "x", true],
    ["abcdefghijklmnopqrstuvwxyz", "zyxwvutsrqponmlkjihgfedcba", true],
  ]) {
    const input = JSON.stringify([a, b]);
    assert.equal(check(2068, input), answer);
    const { steps } = p.builder(input);
    const compared = steps.map((s) => s.catalogLessonView).filter((v) => v.line === 16);
    for (const { locals, branch } of compared) {
      const gap = Math.abs(a.split(locals.ch).length - b.split(locals.ch).length);
      assert.equal(locals.gap, gap);
      assert.equal(branch, gap > 3);
    }
    if (answer) assert.equal(compared.length, new Set(a + b).size);
  }
  for (const invalid of ['["",""]', '["a","aa"]', '["A","b"]', '["x",1]'])
    assert.throws(() => p.builder(invalid), /2068/);
});
test("2069 follows the cells of each short move and turns after arriving at a corner", () => {
  const p = SUPPORTED[2069];
  const { steps, answer } = p.builder(p.defaultInput);
  assert.deepEqual(answer, p.__catalog.expected);
  assert.doesNotMatch(p.code.join("\n"), /class Solution/);
  assert.ok(steps.every((s) => s.catalogLessonView.source === p.code[s.codeLines[0] - 1]));
  const scene = lesson(steps, 2069);
  const walk = Array.from(scene.frames)
    .filter((f) => f.distance > 0)
    .map((f) => {
      const html = scene.board(f, null, "en");
      return html.match(/data-position="([^"]+)" data-direction="([^"]+)"/).slice(1);
    });
  assert.deepEqual(walk, [
    ["1,0", "East"],
    ["2,0", "East"],
    ["3,0", "East"],
    ["4,0", "East"],
    ["5,0", "East"],
    ["5,1", "North"],
    ["5,2", "North"],
    ["4,2", "West"],
    ["3,2", "West"],
    ["2,2", "West"],
    ["1,2", "West"],
  ]);
  const preview = steps.find((s) => s.codeLines[0] === 12).catalogLessonView;
  assert.equal(preview.locals.d, 2);
  assert.deepEqual(preview.locals.pos, [0, 0]);
});
test("2069 preserves direction at all corners, across whole laps and on repeated queries", () => {
  const p = SUPPORTED[2069];
  for (const [width, height, moves] of [
    [6, 3, [5, 2, 5, 2, 14, 1]],
    [2, 2, [4, 1, 2, 1, 100000]],
    [100, 99, [99, 98, 99, 98, 100000]],
  ]) {
    const ops = ["Robot", "getPos", "getDir"],
      args = [[width, height], [], []];
    const expected = [null, [0, 0], "East"];
    let x = 0,
      y = 0,
      d = 0;
    const directions = [
      [1, 0, "East"],
      [0, 1, "North"],
      [-1, 0, "West"],
      [0, -1, "South"],
    ];
    for (const num of moves) {
      for (let j = 0; j < num; j++) {
        const nx = x + directions[d][0],
          ny = y + directions[d][1];
        if (nx < 0 || nx >= width || ny < 0 || ny >= height) d = (d + 1) % 4;
        x += directions[d][0];
        y += directions[d][1];
      }
      ops.push("step", "getPos", "getDir", "getDir");
      args.push([num], [], [], []);
      expected.push(null, [x, y], directions[d][2], directions[d][2]);
    }
    assert.deepEqual(check(2069, JSON.stringify([ops, args])), expected);
  }
  assert.deepEqual(check(2069, '[["Robot"],[[2,2]]]'), [null]);
  for (const input of [
    '[["Robot"],[[1,2]]]',
    '[["Robot","step"],[[2,2],[0]]]',
    '[["Robot","bad"],[[2,2],[]]]',
    '[["Robot","getDir"],[[2,2]]]',
  ])
    assert.throws(() => p.builder(input), /2069/);
});

test("2070 keeps answers in input order and marks the best item, even when cheaper", () => {
  const p = SUPPORTED[2070];
  const input = { items: [[5, 2], [2, 8], [4, 1], [2, 5]], queries: [5, 1, 2, 5] };
  for (const approach of [1, 2, 3]) {
    assert.deepEqual(check(2070, input, { approach }), [8, 0, 8, 8]);
    const { steps } = (approach === 1 ? p.builder : p["builder" + approach])(input);
    const board = lesson(steps, 2070);
    const placed = board.frames.filter(({ index }) =>
      /^(place-answer|no-affordable-item)/.test(steps[index].mostBeautifulItem2070View.event),
    );
    assert.equal(placed.length, input.queries.length);
    for (const frame of placed) {
      const v = steps[frame.index].mostBeautifulItem2070View;
      const html = board.board(frame, null, "en");
      assert.match(html, /Budget → Beauty/);
      if (v.activeQuery.value === 1) {
        assert.doesNotMatch(html, />★</);
        assert.match(html, /1 → 0/);
      } else {
        assert.match(html, /data-study-state="best"[^>]*>8<\/text>\s*<text[^>]*>★</);
      }
    }
    const lines = new Set(steps.map((s) => s.codeLines[0]));
    const code = approach === 1 ? p.code : p["code" + approach];
    code.forEach((line, i) => {
      if (line.trim() && line.trim() !== "else:") assert.ok(lines.has(i + 1), line);
    });
  }
});

test("2071 follows pool indices, resets pills, and restores the best feasible assignment", () => {
  const p = SUPPORTED[2071];
  const observed = new Set();
  for (const [args, expected] of [
    [[[3, 2, 1], [0, 3, 3], 1, 1], 3],
    [[[5, 4], [0, 0, 0], 1, 5], 1],
    [[[10, 15, 30], [0, 10, 10, 10, 10], 3, 10], 2],
    [[[8, 9], [1, 2], 2, 5], 0],
    [[[0, 0, 2], [0, 0], 0, 0], 2],
    [[[1000000000], [0], 1, 1000000000], 1],
  ]) {
    const input = JSON.stringify(args);
    assert.equal(check(2071, input), expected);
    const { steps } = p.builder(input);
    const [, , pills, strength] = args;
    const views = steps.map((s) => s.catalogLessonView);
    for (const { assignment: a, locals, line } of views) {
      observed.add(line);
      const { pairs, count } = a;
      if (line === 9) {
        assert.equal(a.left, pills);
        assert.deepEqual(pairs, []);
      }
      if (a.candidate != null) assert.equal(locals.workers[a.candidate], locals.pool[locals.j]);
      assert.equal(new Set(pairs.map((p) => p.worker)).size, pairs.length);
      pairs.forEach(({ task, worker, boosted }, i) => {
        assert.equal(task, count - 1 - i);
        assert.ok(worker >= locals.workers.length - count);
        const power = locals.workers[worker];
        assert.ok(power + (boosted ? strength : 0) >= locals.tasks[task]);
        assert.equal(boosted, power < locals.tasks[task]);
      });
      if (line !== 24) assert.equal(a.left, pills - pairs.filter((p) => p.boosted).length);
    }
    const final = views.at(-1).assignment;
    assert.equal(final.count, expected);
    assert.equal(final.pairs.length, expected);
    assert.equal(final.candidate, null);
    assert.equal(final.task, null);
    assert.ok(final.left >= 0);
  }
  p.code.forEach((line, i) => {
    if (i > 3 && line.trim() && line.trim() !== "else:") assert.ok(observed.has(i + 1), line);
  });
  for (const input of ["[[],[1],1,1]", "[[1],[],0,0]", "[[-1],[0],0,1]", "[[1],[1],2,1]", "[[1],[0],1,0.5]"])
    assert.throws(() => p.builder(input), /2071/);
});

test("2072 walks the SQL query in logical order and counts students, including equal scores", () => {
  const p = SUPPORTED[2072];
  assert.equal(p.sourceLanguage, "sql");
  assert.equal(p.code.join("\n"), p.__catalog.reference);
  const rows = (scores) => scores.map((score, i) => ({ student_id: i + 1, score }));
  const lines = new Set();
  for (const [ny, ca, winner, resultLine] of [
    [[90, 90, 89], [100], "New York University", 13],
    [[null, 89], [90], "California University", 15],
    [[100], [90], "No Winner", 16],
    [[], [], "No Winner", 16],
    [[], [91, 93, 89, 92, 90, 89], "California University", 15],
  ]) {
    const input = JSON.stringify([{ NewYork: rows(ny), California: rows(ca) }]);
    assert.deepEqual(check(2072, input), [{ winner }]);
    const { steps } = p.builder(input);
    const views = steps.map((step) => step.catalogLessonView);
    assert.deepEqual(views.slice(-2).map((v) => v.line), [resultLine, 17]);
    assert.equal(views.some((v) => v.line === 14), resultLine !== 13);
    const counts = [ny, ca].map((scores) => scores.filter((n) => n >= 90).length);
    assert.deepEqual(views.at(-1).tally.totals, counts);
    assert.deepEqual(views.at(-1).tally.scanned, [ny.length, ca.length]);
    for (const v of views) {
      lines.add(v.line);
      assert.equal(v.source, p.code[v.line - 1]);
      if (![13, 15, 16, 17].includes(v.line)) assert.equal(v.locals.winner, undefined);
      if (v.tally.index === null) continue;
      const { school, index } = v.tally;
      const scores = school ? ca : ny;
      const filtering = [4, 9].includes(v.line);
      if (filtering) assert.equal(v.branch, scores[index] >= 90);
      const included = scores.slice(0, index + (filtering ? 0 : 1));
      assert.equal(v.tally.totals[school], included.filter((n) => n >= 90).length);
    }
    const scene = lesson(steps, 2072);
    const start = scene.board(scene.frames[0], null, "vi");
    assert.doesNotMatch(start, /New York University|California University|No Winner/);
    const end = scene.board(scene.frames.at(-1), null, "en");
    assert.ok(end.includes(winner));
    if (ca.length > 4) assert.match(end, /data-student="1-5"/);
  }
  assert.equal(lines.size, p.code.length);
  const duplicate = { student_id: 1, score: 90 };
  for (const tables of [{ NewYork: [] }, { NewYork: [duplicate, duplicate], California: [] },
    { NewYork: [{ student_id: 1, score: "90" }], California: [] }])
    assert.throws(() => p.builder(JSON.stringify([tables])), /2072/);
});

test("2073 stops the queue at k and the Python trace counts the same sales by person", () => {
  const p = SUPPORTED[2073];
  for (const [tickets, k, expected] of [
    [[2,3,2], 2, 6], [[5,1,1,1], 0, 8], [[3,1,4], 1, 2], [[1], 0, 1], [[1,3,5,2], 1, 8],
    [[100,100,100], 1, 299],
  ]) {
    const input = JSON.stringify([tickets, k]);
    assert.equal(check(2073, input), expected);
    const { steps } = p.builder(input);
    const frames = lesson(steps, 2073).frames.filter(f => f.queue);
    const last = frames.at(-1).queue;
    assert.equal(last.buyer, k);
    assert.equal(last.time, expected);
    assert.equal(last.remaining[k], 0);
    assert.ok(!last.order.includes(k));
    if (expected <= 18) assert.equal(frames.length, expected + 1);
    else assert.ok(frames.some(f => f.queue.skipped));
    const totals = tickets.map((n, i) => n - last.remaining[i]);
    assert.deepEqual(steps.at(-1).catalogLessonView.tickets.seconds, totals);
    for (const { catalogLessonView: v } of steps) {
      assert.equal(v.source, p.code[v.line - 1]);
      assert.equal(v.tickets.seconds.reduce((a,b) => a + b, 0), v.locals.ans);
      if (v.line === 10) assert.equal(v.tickets.limit, tickets[k] - 1);
    }
  }
  for (const bad of ["[[],0]", "[[0],0]", "[[1],1]", "[[101],0]", "[[1],-1]"])
    assert.throws(() => p.builder(bad), /2073/);
});

test("2074 measures the final group and preserves node identity through each splice", () => {
  const p = SUPPORTED[2074];
  const executed = new Set();
  for (const values of [[1], [2,2], [1,2,3,4,5], [0,4,4,0,2,1,7,0], [1,2,3,4,5,6,7,8,9],
    JSON.parse(p.defaultInput)[0]]) {
    const input = JSON.stringify([values]);
    const order = [], lengths = [];
    for (let size = 1; order.length < values.length; size++) {
      const group = values.map((_, i) => i).slice(order.length, order.length + size);
      lengths.push(group.length);
      order.push(...(group.length % 2 ? group : group.reverse()));
    }
    assert.deepEqual(check(2074, input), order.map(i => values[i]));
    const { steps } = p.builder(input);
    const views = steps.map(s => s.catalogLessonView);
    assert.deepEqual(views.at(-1).group.order, order);
    assert.deepEqual(views.filter(v => v.line === 14).map(v => v.locals.length), lengths);
    for (const v of views) {
      executed.add(v.line);
      assert.equal(v.source, p.code[v.line - 1]);
      const g = v.group;
      assert.equal(g.order.length, values.length - Number([18,19].includes(v.line)));
      assert.equal(new Set(g.order).size, g.order.length);
      if (v.line === 14) {
        assert.equal(g.actual, v.locals.length);
        assert.equal(v.branch, g.actual % 2 === 0);
      }
      if (v.line === 18 || v.line === 19) assert.ok(!g.order.includes(g.move));
      if (v.line === 19) assert.equal(g.moveNext, g.order[g.start]);
      if (v.line === 20) assert.equal(g.order[g.start], g.move);
    }
    const scene = lesson(steps, 2074);
    for (const frame of scene.frames) {
      const html = scene.board(frame, null, "vi");
      const ids = [...html.matchAll(/data-node="(\d+)"/g)].map(m => Number(m[1]));
      assert.equal(ids.length, values.length);
      assert.equal(new Set(ids).size, ids.length);
      if (frame.kind === "result") assert.deepEqual(ids, order);
    }
  }
  p.code.forEach((line, i) => {
    if (i > 1 && line.trim() && line.trim() !== "else:") assert.ok(executed.has(i + 1), line);
  });
  for (const bad of ["[[]]", "[[1,null,2]]", "[[1.5]]", "[3]"]) assert.throws(() => p.builder(bad), /2074/);
});

test("2075 follows the top-row diagonals and trims only the trailing spaces", () => {
  const p = SUPPORTED[2075];
  const executed = new Set();
  for (const [text, rows, expected] of [
    ["ch   ie   pr", 3, "cipher"],
    ["iveo    eed   l te   olc", 4, "i love leetcode"],
    ["ab  cd", 2, "acbd"],
    [" a  b   ", 1, " a  b"],
    ["a  ", 3, "a"],
    ["      ", 3, ""],
    ["", 1, ""],
  ]) {
    const input = JSON.stringify([text, rows]);
    assert.equal(check(2075, input), expected);
    const { steps } = p.builder(input);
    const scene = lesson(steps, 2075);
    const indices = [];
    for (const step of steps) {
      const v = step.catalogLessonView;
      executed.add(v.line);
      assert.equal(v.source, p.code[v.line - 1]);
      if (v.line !== 10) continue;
      const { row, start } = v.diagonal;
      const { col, index, letters, cols } = v.locals;
      assert.equal(col, start + row);
      assert.equal(index, row * cols + col);
      assert.equal(letters.at(-1), text[index]);
      indices.push(index);
    }
    assert.equal(new Set(indices).size, indices.length);
    assert.equal(indices.map(i => text[i]).join("").trimEnd(), expected);
    assert.ok(scene.frames.every(f => [3, 10, 12, 13].includes(steps[f.index].codeLines[0])));
    if (text === "ch   ie   pr") {
      assert.deepEqual(indices, [0, 5, 10, 1, 6, 11, 2, 7, 3]);
      const html = scene.board(scene.frames.at(-1), null, "vi");
      assert.equal((html.match(/data-cell="[^"]+" data-study-state="invalid"/g) || []).length, 3);
      assert.match(html, />cipher<\/b>/);
    }
  }
  p.code.forEach((line, i) => {
    if (i > 1 && line.trim()) assert.ok(executed.has(i + 1), line);
  });
  for (const input of ['["ab",0]', '["abc",2]', '["a!",1]', '[null,3]'])
    assert.throws(() => p.builder(input), /2075/);
});

test("2076 follows the outer request through find, then joins or shows the forbidden connection", () => {
  const p = SUPPORTED[2076];
  const { steps } = p.builder(p.defaultInput);
  const scene = lesson(steps, 2076);
  assert.deepEqual(Array.from(scene.frames, f => steps[f.index].codeLines[0]), [28, 38, 43, 30, 38, 41, 44]);
  for (const [i, step] of steps.entries()) {
    const v = step.catalogLessonView;
    const { index, decision, blocked } = v.friends;
    assert.equal(v.line, step.codeLines[0]);
    assert.equal(v.source.trim(), p.code[v.line - 1].trim());
    if (v.line === 33) {
      assert.equal(decision, null);
      assert.equal(blocked, false);
      debug(step, 2076, "en", steps, i);
      assert.match(host.innerHTML, /Can they be friends/);
    }
    if (v.line === 21 && v.locals.u === 0 && index === 1) {
      debug(step, 2076, "en", steps, i);
      assert.match(host.innerHTML, /2 ↔ 1 \?/);
      assert.deepEqual(v.friends.restriction, [0, 1]);
    }
    if (v.line === 41) assert.equal(decision, index === 0);
    if (v.final) assert.equal(index, -1);
  }
  assert.match(scene.board(scene.frames.at(-2), null, "vi"), /0 ↔ 2 ↔ 1/);
  assert.deepEqual(check(2076, "[5,[[1,4],[0,3]],[[0,1],[2,3],[1,0],[2,1],[4,1]]]"),
    [true, true, true, false, false]);
  assert.deepEqual(check(2076, "[8,[],[[0,1],[1,0],[7,1],[1,2],[5,6],[4,5],[0,4],[4,7]]]"),
    Array(8).fill(true));
  assert.deepEqual(check(2076, "[9,[[8,7]],[[0,8],[7,0]]]"), [true, false]);
  for (const input of ["[3,[[0,3]],[]]", "[2,[],[[0,0]]]", "[3,[],[[0]]]"])
    assert.throws(() => p.builder(input), /2076/);
});

test("2077 counts increasing triangles once and marks the missing corridor", () => {
  const p = SUPPORTED[2077];
  const { steps } = p.builder(p.defaultInput);
  const scene = lesson(steps, 2077);
  const executed = new Set();
  const found = [];
  for (const [i, step] of steps.entries()) {
    const v = step.catalogLessonView;
    const { path, triangles } = v.maze;
    assert.equal(v.line, step.codeLines[0]);
    assert.equal(v.source, p.code[v.line - 1]);
    executed.add(v.line);
    if (v.line === 11 && !v.branch) assert.equal(path.length, 2);
    if (v.line === 12 && !v.branch) {
      debug(step, 2077, "vi", steps, i);
      assert.deepEqual(path, [1, 2, 5]);
      assert.match(host.innerHTML, /5 — 1 ×/);
      assert.match(host.innerHTML, /stroke-dasharray/);
    }
    if (v.line === 13) {
      assert.ok(path[0] < path[1] && path[1] < path[2]);
      found.push(path);
    }
    assert.equal(v.locals.ans ?? 0, found.length);
    assert.deepEqual(triangles, found);
  }
  assert.deepEqual(found, [[1, 2, 4], [1, 3, 4]]);
  p.code.forEach((line, i) => {
    if (i > 1 && line.trim()) assert.ok(executed.has(i + 1), line);
  });
  const frames = scene.frames.map(f => scene.board(f, null, "vi"));
  assert.doesNotMatch(frames[0], /△|ans =/);
  assert.match(frames.at(-1), /△ 1·3·4/);
  assert.equal(check(2077, "[4,[[1,2],[2,3],[3,4],[4,1]]]"), 0);
  assert.equal(check(2077, "[4,[[2,1],[3,1],[3,2],[4,1],[4,3],[2,4]]]"), 4);
  assert.equal(check(2077, "[1000,[[1,2],[3,4],[5,6],[7,8],[9,10],[1000,9],[10,1000]]]"), 1);
  assert.equal(check(2077, "[1,[]]"), 0);
  for (const input of ["[3,[[0,2]]]", "[2,[[1,1]]]", "[3,[[1,4]]]", "[3,[[1]]]"])
    assert.throws(() => p.builder(input), /2077/);
});

test("2078 shows both best distances on a tie and keeps the ends of long streets", () => {
  for (const approach of [1, 2]) {
    const p = SUPPORTED[2078];
    const { steps } = (approach === 1 ? p.builder : p.builder2)(p.defaultInput);
    const scene = lesson(steps, 2078);
    const html = scene.board(scene.frames.at(-1), null, "vi");
    assert.match(html, /data-pair="0-3" data-study-state="best"/);
    assert.match(html, /data-pair="3-6" data-study-state="best"/);
    assert.equal(check(2078, [0, 100], { approach }), 1);
    const street = [...Array(99).fill(0), 100];
    assert.equal(check(2078, street, { approach }), 99);
    assert.match(host.innerHTML, /data-house="99" data-color="100"/);
  }
});

test("9025 starts after warm-up and displays returned IDs in order for each approach", () => {
  const p = SUPPORTED[9025];
  for (const approach of [1, 2, 3]) {
    const { steps } = (p["builder" + approach] || p.builder)("2 | 1:3, 2:3, 3:4 | 1");
    const scene = lesson(steps, 9025);
    assert.equal(steps[scene.frames[0].index].yt9025View.event, "call");
    const initial = scene.board(scene.frames[0], null, "vi");
    assert.match(initial, /data-video="3"/);
    assert.doesNotMatch(initial, /#1/);
    const result = scene.board(scene.frames.at(-1), null, "en");
    assert.match(result, /#1  ▶ 3.*#2  ▶ 1/s);
    assert.deepEqual(check(9025, "2 | | A, B, A", { approach }), [["A"], ["B", "A"], ["A", "B"]]);
  }
});

test("4050 removes only the last rest day", () => {
  for (const n of [1, 2, 9, 60]) {
    const { steps, answer } = SUPPORTED[4050].builder([n]);
    const scene = lesson(steps, 4050);
    const html = scene.board(scene.frames.at(-1), null, "en");
    const days = [...html.matchAll(/data-points="(\d+)"/g)].map(m => Number(m[1]));
    assert.equal(days.length, answer + 1);
    assert.equal(days.at(-1), 0);
    assert.equal(days.reduce((a, b) => a + b), n);
    assert.equal((html.match(/data-points="0" data-study-state="invalid"/g) || []).length, 1);
  }
});
