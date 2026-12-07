'use strict';

const base = require('./guided-4000-5000')[4009];
const { runTrace } = require('./wasm-picture-trace');
const bi = (vi, en) => ({ vi, en });
const visualLimit = 12;

const code = `from functools import cache

class Solution:
    def run(self, demand, fuel):
        @cache
        def assign(i, remaining, busy):
            if i == len(demand):
                return 0, 0

            amount = demand[i]
            best = (0, 0)
            for pump in range(2):
                if remaining[pump] < amount:
                    continue

                wait = busy[pump]
                rest = list(remaining)
                rest[pump] -= amount

                # Move the clock to this car's start.
                next_busy = [max(0, t - wait) for t in busy]
                next_busy[pump] = amount
                served, worst = assign(
                    i + 1, tuple(rest), tuple(next_busy)
                )

                candidate = (served + 1, max(wait, worst))
                if (candidate[0], -candidate[1]) > (best[0], -best[1]):
                    best = candidate
            return best

        served, worst = assign(0, tuple(fuel), (0, 0))
        return worst if served else -1`.split('\n');

function parse(input, limit) {
  let data = input;
  if (typeof input === 'string') {
    try { data = JSON.parse(input); } catch (_) { data = null; }
  }
  const { demand, fuel } = Array.isArray(data)
    ? { demand: data[0], fuel: data[1] }
    : data || {};
  const bounded = (value, max, min) => Number.isInteger(value) && value >= min && value <= max;
  if (!Array.isArray(demand) || !demand.length || demand.length > limit
    || !demand.every(value => bounded(value, 20, 1))
    || !Array.isArray(fuel) || fuel.length !== 2 || !fuel.every(value => bounded(value, 50, 0))) {
    throw new RangeError(`#4009: [demand, fuel] · 1–${limit} cars (1–20), two fuel amounts (0–50).`);
  }
  return [demand.slice(), fuel.slice()];
}

const stateKey = ({ i, remaining, busy }) => JSON.stringify([i, remaining, busy]);

function makeStop(car, pump, amount, allowed, wait) {
  const start = allowed + wait;
  return { car, pump, amount, allowed, wait, start, end: start + amount };
}

function callSchedule(frames) {
  let allowed = 0;
  return frames.map(({ locals: { i, pump, amount, wait } }) => {
    const stop = makeStop(i, pump, amount, allowed, wait);
    allowed = stop.start;
    return stop;
  });
}

function bestSchedule(fuel, choices, demand) {
  let state = { i: 0, remaining: fuel, busy: [0, 0] };
  let allowed = 0;
  const plan = [];
  for (let choice = choices.get(stateKey(state)); choice; choice = choices.get(stateKey(state))) {
    const stop = makeStop(state.i, choice.pump, demand[state.i], allowed, choice.wait);
    plan.push(stop);
    allowed = stop.start;
    state = { i: state.i + 1, remaining: choice.rest, busy: choice.next_busy };
  }
  return plan;
}

function builder(input) {
  const [demand, fuel] = parse(input, visualLimit);
  const trace = runTrace({
    code: code.join('\n'), method: 'run', args: [demand, fuel],
    maxEvents: 12000, failOnTruncate: true
  });
  const choices = new Map(), branches = new Map();
  const steps = trace.events.map(event => {
    const source = code[event.line - 1].trim();
    const inAssignment = event.scope === 'assign';
    const x = event.locals;
    const final = event.scope === 'run' && event.returning;
    const key = inAssignment ? stateKey(x) : null;
    const options = branches.get(key) || [null, null];
    let focus = null;
    let action = null;
    let plan = [];
    let best = null;

    if (inAssignment) {
      plan = callSchedule(event.frames.filter(frame => frame.name === 'assign').slice(0, -1));
      if (source === 'for pump in range(2):' && event.branch) focus = x.pump;
      if (source === 'if remaining[pump] < amount:') {
        action = 'check';
        focus = x.pump;
        if (event.branch) options[focus] = { blocked: true };
      }
      if (source === 'wait = busy[pump]') {
        action = 'wait';
        focus = x.pump;
        options[focus] = { wait: x.wait };
      }
      if (source.startsWith('candidate =')) {
        action = 'compare';
        focus = x.pump;
        options[focus] = { wait: x.wait, score: x.candidate.slice() };
      }
      if (x.pump !== undefined && !event.returning && source !== 'for pump in range(2):') focus = x.pump;
      if (source === 'best = candidate') {
        action = 'choose';
        choices.set(key, {
          pump: x.pump, wait: x.wait, rest: x.rest, next_busy: x.next_busy
        });
      }
      if (event.returning) action = 'return';
      branches.set(key, options);
      best = event.returning ? event.returned : x.best ?? null;
    } else if (x.served !== undefined) {
      plan = bestSchedule(fuel, choices, demand);
      best = [x.served, x.worst];
    }

    const allowed = plan.at(-1)?.start ?? 0;
    const remaining = inAssignment ? x.remaining : fuel.map((amount, pump) =>
      amount - plan.reduce((used, stop) => used + (stop.pump === pump ? stop.amount : 0), 0));
    const busy = inAssignment ? x.busy : [0, 1].map(pump =>
      Math.max(0, (plan.findLast(stop => stop.pump === pump)?.end ?? 0) - allowed));
    const selected = focus === null ? null : options[focus];
    const trial = selected && selected.wait !== undefined
      ? makeStop(x.i, focus, x.amount, allowed, selected.wait) : null;
    const view = {
      demand, fuel, remaining, busy, plan, allowed, trial, focus, options: options.slice(),
      best, chosen: choices.get(key)?.pump ?? null,
      index: inAssignment ? x.i : plan.length, action, depth: inAssignment ? event.frames.length - 1 : 0,
      line: event.line, source, scope: event.scope, condition: event.branch,
      final, answer: final ? trace.answer : null
    };
    if (inAssignment && event.returning) branches.delete(key);
    return {
      arr: [], highlight: [], mark: [], codeLines: [event.line], final,
      title: bi(`Dòng ${event.line} · ${source}`, `Line ${event.line} · ${source}`),
      note: bi('', ''), vars: Object.entries(x).map(([name, value]) => ({ name, value })),
      refueling4009View: view
    };
  });
  return { original: demand, answer: trace.answer, steps };
}

module.exports = { 4009: {
  ...base, __catalog: undefined, code, code2: undefined, code2Label: undefined,
  builder, liveArgs: input => parse(input, 50), liveEditorDisabled: false,
  defaultInput: '[[6,8,4,6,5],[16,13]]',
  titleVi: bi('Giảm thời gian chờ ở hai vòi', 'Minimize waiting at two pumps'),
  inputLabel: bi('[demand, fuel] · tối đa 12 xe / 12.000 bước', '[demand, fuel] · up to 12 cars / 12,000 steps'),
  statement: bi('Xe sau được phép bắt đầu khi xe trước bắt đầu bơm. Nếu cả hai vòi thiếu xăng, dừng hàng xe.', 'The next car is allowed when the previous car starts. If neither pump has enough fuel, the queue stops.'),
  approach: [bi('Thử cả hai vòi. Ưu tiên nhiều xe hơn, sau đó chọn thời gian chờ lớn nhất nhỏ hơn.', 'Try both pumps. Prefer more cars, then a smaller maximum wait.')],
  complexity: {
    time: 'O(n · F · D)', space: 'O(n · F · D)',
    note: bi('F là lượng xăng ban đầu của vòi 0, D là nhu cầu lớn nhất.', 'F is pump 0’s initial fuel and D is the largest demand.')
  }
} };
