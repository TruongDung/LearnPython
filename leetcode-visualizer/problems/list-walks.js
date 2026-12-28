"use strict";

function record(id, code, input) {
  const steps = [];
  function emit(line, view, vars, answer) {
    const final = answer !== undefined;
    const text = code[line - 1].trim();
    steps.push({
      arr: [],
      codeLines: [line],
      final,
      note: { vi: "", en: "" },
      title: final ? { vi: "Kết quả", en: "Result" } : { vi: text, en: text },
      vars: Object.entries(vars).map(([name, value]) => ({ name, value: value ?? "None" })),
      listWalk: { id, ...view, answer },
    });
  }
  return { emit, finish: (answer) => ({ input, steps, answer }) };
}

const cloneCode = `class Solution:
    def copyRandomList(self, head):
        copies = {}
        node = head
        while node:
            copies[node] = Node(node.val)
            node = node.next

        node = head
        while node:
            clone = copies[node]
            clone.next = copies.get(node.next)
            clone.random = copies.get(node.random)
            node = node.next

        return copies.get(head)`.split("\n");

function clone(input) {
  const { emit, finish } = record(138, cloneCode, input);
  const text = String(input).trim();
  const entries = !text || text === "[]" ? [] : text.split(",").map((pair) => pair.split(":").map(Number));
  if (
    entries.some(
      (pair) =>
        pair.length !== 2 || !pair.every(Number.isSafeInteger) || pair[1] < -1 || pair[1] >= entries.length,
    )
  )
    throw new Error("Use value:randomIndex pairs, e.g. 7:-1,13:0");
  const values = entries.map((pair) => pair[0]),
    random = entries.map((pair) => pair[1]),
    n = values.length;
  let index,
    copied = 0,
    linked = 0,
    assigned = 0,
    selected;
  const snap = (line, answer) =>
    emit(
      line,
      { values, random, index, copied, linked, assigned, selected },
      {
        "len(copies)": copied,
        ...(index !== undefined ? { node: index < n ? "#" + index : null } : {}),
        ...(selected !== undefined ? { clone: "′" + selected } : {}),
      },
      answer,
    );
  snap(3);
  index = 0;
  snap(4);
  while (true) {
    snap(5);
    if (index === n) break;
    copied++;
    snap(6);
    index++;
    snap(7);
  }
  index = 0;
  snap(9);
  while (true) {
    snap(10);
    if (index === n) break;
    selected = index;
    snap(11);
    linked++;
    snap(12);
    assigned++;
    snap(13);
    index++;
    snap(14);
  }
  snap(16, entries);
  return finish(entries);
}

const cycleCode = `class Solution:
    def hasCycle(self, head):
        slow = fast = head

        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next
            if slow is fast:
                return True

        return False`.split("\n");

function cycle(input, params = {}) {
  const { emit, finish } = record(141, cycleCode, input);
  const text = String(input)
    .trim()
    .replace(/^\[|\]$/g, "");
  const values = text ? text.split(",").map(Number) : [];
  const pos = Number(params.pos ?? -1);
  if (!values.every(Number.isSafeInteger) || !Number.isInteger(pos) || pos < -1 || pos >= values.length)
    throw new Error("Use integers and -1 ≤ pos < n");
  const next = (i) => (i + 1 < values.length ? i + 1 : pos);
  let slow = values.length ? 0 : -1,
    fast = slow;
  const label = (i) => (i < 0 ? null : "#" + i);
  const snap = (line, answer, path = []) => {
    const pointers = {
      slow: slow < 0 ? null : slow,
      fast: fast < 0 ? null : fast,
      phase: 1,
      moved: line === 6 ? "slow" : line === 7 ? "fast" : null,
      path: path.map((i) => (i < 0 ? null : i)),
      matched: (line === 8 || line === 9) && slow === fast,
    };
    emit(line, { values, pos, slow, fast, pointers, line }, { slow: label(slow), fast: label(fast) }, answer);
  };
  snap(3);
  while (true) {
    snap(5);
    if (fast < 0 || next(fast) < 0) break;
    const beforeSlow = slow,
      beforeFast = fast;
    slow = next(slow);
    snap(6, undefined, [beforeSlow, slow]);
    fast = next(next(fast));
    snap(7, undefined, [beforeFast, next(beforeFast), fast]);
    snap(8);
    if (slow === fast) {
      snap(9, true);
      return finish(true);
    }
  }
  snap(11, false);
  return finish(false);
}
module.exports = {
  138: { code: cloneCode, builder: clone, allowEmptyInput: true, debugMode: "line-by-line" },
  141: { code: cycleCode, builder: cycle, allowEmptyInput: true, debugMode: "line-by-line" },
};
