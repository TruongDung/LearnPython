'use strict';
const { runTrace } = require('./wasm-picture-trace');
const bi = (vi, en) => ({ vi, en }), clone = value => JSON.parse(JSON.stringify(value));
const tagCode = `class Solution:
    def catchMaximumAmountofPeople(self, team, dist):
        runners = [i for i, value in enumerate(team) if value == 0]
        catchers = [i for i, value in enumerate(team) if value == 1]
        i = j = answer = 0

        while i < len(runners) and j < len(catchers):
            runner = runners[i]
            catcher = catchers[j]
            gap = abs(runner - catcher)
            if gap <= dist:
                answer += 1
                i += 1
                j += 1
            elif runner < catcher:
                i += 1
            else:
                j += 1
        return answer`.split('\n');
const lightCode = `class Solution:
    def brightestPosition(self, lights):
        delta = {}
        for lamp, (position, radius) in enumerate(lights):
            left = position - radius
            stop = position + radius + 1
            delta[left] = delta.get(left, 0) + 1
            delta[stop] = delta.get(stop, 0) - 1

        active = best = 0
        answer = 0
        for x in sorted(delta):
            active += delta[x]
            if active > best:
                best = active
                answer = x
        return answer`.split('\n');
function decoded(input) {
  try { return typeof input === 'string' ? JSON.parse(input) : input; } catch (_) { return null; }
}
function parseTag(input, live = false) {
  const value = decoded(input), team = Array.isArray(value) ? value[0] : value?.team, dist = Array.isArray(value) ? value[1] : value?.dist;
  if (!Array.isArray(team) || !team.length || team.length > (live ? 100000 : 18) || team.some(v => v !== 0 && v !== 1) || !Number.isInteger(dist) || dist < 1 || dist > team.length) throw new RangeError('#1989: [team, dist] hoặc {team, dist}; team có 1–' + (live ? 100000 : 18) + ' số 0/1, 1 ≤ dist ≤ n / binary team and valid distance.');
  return [team.slice(), dist];
}
function parseLights(input, live = false) {
  let lights = decoded(input);
  if (lights && !Array.isArray(lights)) lights = lights.lights;
  if (Array.isArray(lights) && lights.length === 1 && Array.isArray(lights[0]?.[0])) lights = lights[0];
  if (!Array.isArray(lights) || !lights.length || lights.length > (live ? 100000 : 6) || lights.some(row => !Array.isArray(row) || row.length !== 2 || row.some(v => !Number.isInteger(v)) || Math.abs(row[0]) > 1e8 || row[1] < 0 || row[1] > 1e8)) throw new RangeError('#2021: lights hoặc [lights], 1–' + (live ? 100000 : 6) + ' đèn [position, radius], |position| ≤ 10^8, 0 ≤ radius ≤ 10^8 / valid lamps.');
  return lights.map(row => row.slice());
}
function replay(id, code, method, args, adapt) {
  const native = runTrace({ code: code.join('\n'), method, args, maxEvents: 1800, failOnTruncate: true });
  const steps = native.events.map((event, index) => {
    const source = code[event.line - 1].trim();
    const view = adapt(event, source, index);
    return { arr: [], highlight: [], mark: [], codeLines: [event.line], final: event.returning,
      title: bi('Dòng ' + event.line + ' · ' + source, 'Line ' + event.line + ' · ' + source), note: bi('', ''),
      vars: Object.entries(event.locals).map(([name, value]) => ({ name, value })),
      peopleLightsView: { ...view, id, x: clone(event.locals), source, line: event.line, scope: event.scope, condition: event.branch, final: event.returning, answer: event.returning ? native.answer : null }
    };
  });
  return { original: args, answer: native.answer, steps };
}
function tagBuilder(input) {
  const [team, dist] = parseTag(input), state = { current: null, history: [] };
  return replay(1989, tagCode, 'catchMaximumAmountofPeople', [team, dist], (event, source, index) => {
    const x = event.locals; let action = null;
    if (source.startsWith('while ')) state.current = null;
    if (source === 'runner = runners[i]') state.current = { runner: x.runner, catcher: null, gap: null, match: null };
    if (source === 'catcher = catchers[j]') state.current.catcher = x.catcher;
    if (source === 'gap = abs(runner - catcher)') state.current.gap = x.gap;
    if (source === 'if gap <= dist:') state.current.match = event.branch;
    if (source === 'answer += 1') action = 'match';
    if (source === 'i += 1' && state.current?.match === false) action = 'skip-runner';
    if (source === 'j += 1' && state.current?.match === false) action = 'skip-catcher';
    if (action) state.history.push({ ...state.current, action, step: index });
    return { team, dist, state: clone(state), action };
  });
}
function lightsBuilder(input) {
  const lights = parseLights(input), state = { starts: [], ends: [], history: [], chosen: false };
  return replay(2021, lightCode, 'brightestPosition', [lights], (event, source, index) => {
    const x = event.locals, delta = Object.fromEntries(x.delta?.__pairs__ || Object.entries(x.delta || {})); let action = null;
    if (source === 'delta[left] = delta.get(left, 0) + 1') { state.starts.push(x.lamp); action = 'start'; }
    if (source === 'delta[stop] = delta.get(stop, 0) - 1') { state.ends.push(x.lamp); action = 'stop'; }
    if (source === 'active += delta[x]') {
      state.history.push({ at: x.x, delta: delta[x.x], before: x.active - delta[x.x], active: x.active, step: index, improved: null, tie: false }); action = 'sweep';
    }
    if (source === 'if active > best:') {
      state.history.at(-1).improved = event.branch;
      state.history.at(-1).tie = !event.branch && x.active === x.best && x.best > 0;
    }
    if (source === 'answer = x') { state.chosen = true; action = 'best'; }
    return { lights, delta, state: clone(state), action };
  });
}
const debug = { __catalog: undefined, codeVi: undefined, codeEn: undefined, sourceLanguage: 'python', debugMode: 'line-by-line', liveEditorDisabled: false, inputKind: 'string', extraParams: [], premium: true };
module.exports = {
  1989: { ...require('./easy-1900-2000')[1989], ...debug, code: tagCode, builder: tagBuilder, liveArgs: input => parseTag(input, true), defaultInput: '[[0,1,0,1,0],3]',
    titleVi: bi('Ghép người đuổi với người chạy', 'Match catchers with runners'), inputLabel: bi('[team, dist] · 1–18 người, 0 chạy / 1 đuổi', '[team, dist] · 1–18 people, 0 runner / 1 catcher'),
    statement: bi('Mỗi người 1 bắt tối đa một người 0 trong khoảng cách dist. Mỗi người chỉ được ghép một lần.', 'Each 1 catches at most one 0 within dist. Each person participates in at most one pair.'),
    approach: [bi('Ghép hai vị trí chưa dùng bên trái nhất. Quá xa → bỏ vị trí nằm xa bên trái.', 'Pair the leftmost unused positions. If too far apart, skip the earlier position.')], complexity: { time: 'O(n)', space: 'O(n)' }, tags: [{ key: 'two-pointer', vi: 'Hai con trỏ', en: 'Two Pointers' }] },
  2021: { ...require('./sweep-difference-lessons')[2021], ...debug, code: lightCode, builder: lightsBuilder, liveArgs: input => [parseLights(input, true)], defaultInput: '[[-3,2],[1,2],[3,3]]',
    titleVi: bi('Tìm điểm sáng nhất bên trái', 'Find the leftmost brightest point'), inputLabel: bi('lights · tối đa 6 đèn [vị trí, bán kính]', 'lights · up to 6 lamps [position, radius]'),
    statement: bi('Mỗi đèn chiếu [position − radius, position + radius]. Đếm số đèn; hoà → chọn tọa độ nhỏ nhất.', 'Each lamp covers [position − radius, position + radius]. Count lamps; ties choose the smallest coordinate.'),
    approach: [bi('+1 ở đầu, −1 sau cuối. Gom sự kiện cùng tọa độ, quét tăng dần; chỉ đổi đáp án khi sáng hơn.', '+1 at the start, −1 after the end. Group equal coordinates and sweep in order; update only on a strict improvement.')], complexity: { time: 'O(n log n)', space: 'O(n)' } }
};
