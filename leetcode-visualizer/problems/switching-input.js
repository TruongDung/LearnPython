"use strict";

function parseSwitching(input, id, limit) {
  const fail = () => {
    throw new RangeError(`#${id} · [events, transitionCost, decay] · n × 3, 3 × 3, 3 · 1 ≤ n ≤ ${limit}`);
  };
  let args = input;
  if (typeof input === "string") {
    try {
      args = JSON.parse(input);
    } catch {
      fail();
    }
  }
  const row = (a, min, max) =>
    Array.isArray(a) && a.length === 3 && a.every((x) => Number.isInteger(x) && x >= min && x <= max);
  if (!Array.isArray(args) || args.length !== 3) fail();
  const [events, cost, decay] = args;
  if (
    !Array.isArray(events) ||
    events.length < 1 ||
    events.length > limit ||
    !events.every((r) => row(r, -100000, 100000)) ||
    !Array.isArray(cost) ||
    cost.length !== 3 ||
    !cost.every((r, i) => row(r, 0, 1e9) && r[i] === 0) ||
    !row(decay, 0, 100000)
  )
    fail();
  return args;
}

const sample = [
  [
    [9, 2, 1],
    [8, 3, 1],
    [2, 7, 1],
    [9, 2, 1],
  ],
  [
    [0, 1, 6],
    [1, 0, 6],
    [6, 6, 0],
  ],
  [4, 1, 1],
];

module.exports = { parseSwitching, sample };
