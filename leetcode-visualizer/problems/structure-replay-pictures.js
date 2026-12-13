'use strict';
const {runTrace} = require('./wasm-picture-trace');
const setBase = require('./hashmap')[380];
const queueBase = require('./queue-reconstruction-406')[406];
const cpuBase = require('./sweep-scheduling-lessons')[1834];
const bi = (vi, en) => ({vi, en});
const copy = value => JSON.parse(JSON.stringify(value));
const setCode = `import random

class RandomizedSet:
    def __init__(self):
        self.values = []
        self.index = {}

    def insert(self, val):
        if val in self.index:
            return False
        self.index[val] = len(self.values)
        self.values.append(val)
        return True

    def remove(self, val):
        if val not in self.index:
            return False
        remove_index = self.index[val]
        last = self.values[-1]
        self.values[remove_index] = last
        self.index[last] = remove_index
        self.values.pop()
        del self.index[val]
        return True

    def getRandom(self):
        i = random.randrange(len(self.values))
        return self.values[i]

# Example caller
class Solution:
    def run(self, operations, seed):
        random.seed(seed)
        obj = RandomizedSet()
        answer = []
        for operation in operations:
            if operation[0] == "insert":
                result = obj.insert(operation[1])
            elif operation[0] == "remove":
                result = obj.remove(operation[1])
            else:
                result = obj.getRandom()
            answer.append(result)
        return answer`.split('\n');
const shuffleCode = `import random

class Solution:
    def __init__(self, nums):
        self.original = nums[:]

    def reset(self):
        return self.original[:]

    def shuffle(self):
        values = self.original[:]
        for i in range(len(values) - 1, 0, -1):
            j = random.randrange(i + 1)
            values[i], values[j] = values[j], values[i]
        return values

# Example caller: keep the LeetCode class above.
ShuffleArray = Solution
class Solution:
    def run(self, nums, operations, seed):
        random.seed(seed)
        obj = ShuffleArray(nums)
        answer = []
        for operation in operations:
            if operation == "shuffle":
                result = obj.shuffle()
            else:
                result = obj.reset()
            answer.append(result)
        return answer`.split('\n');

function seedValue(params) {
  const raw = params.seed ?? 7;
  if (!['string', 'number'].includes(typeof raw) || String(raw).trim() === '' || !Number.isInteger(Number(raw)) || Number(raw) < 0 || Number(raw) > 2147483647) {
    throw new RangeError('seed: use an integer from 0 to 2147483647.');
  }
  return Number(raw);
}
function setOperations(input) {
  let operations = input;
  if (typeof input === 'string') {
    try {
      operations = input.trim().startsWith('[') ? JSON.parse(input) : input.split(/[|;]/).map(token => {
        const [name, ...args] = token.replace(/[(),]/g, ' ').trim().split(/\s+/);
        return [name.toLowerCase() === 'getrandom' ? 'getRandom' : name.toLowerCase(), ...args.map(Number)];
      });
    } catch { operations = null; }
  }
  if (!Array.isArray(operations) || !operations.length || operations.length > 24) throw new RangeError('380: use 1–24 operations: insert 10 | remove 10 | getRandom.');
  const active = new Set();
  for (const op of operations) {
    if (!Array.isArray(op) || !['insert', 'remove', 'getRandom'].includes(op[0])) throw new RangeError('380: invalid operation.');
    if (op[0] === 'getRandom') {
      if (op.length !== 1 || active.size === 0) throw new RangeError('380: getRandom requires a nonempty set.');
    } else {
      if (op.length !== 2 || !Number.isInteger(op[1]) || op[1] < -2147483648 || op[1] > 2147483647) throw new RangeError('380: insert/remove need one 32-bit integer.');
      if (op[0] === 'insert') active.add(op[1]); else active.delete(op[1]);
    }
  }
  return copy(operations);
}
function shuffleInput(input, params) {
  let nums = input;
  if (typeof nums === 'string') {
    try { nums = nums.trim().startsWith('[') ? JSON.parse(nums) : nums.split(',').map(v => v.trim() ? Number(v) : NaN); }
    catch { nums = null; }
  }
  if (Array.isArray(nums) && nums.length === 1 && Array.isArray(nums[0])) nums = nums[0];
  if (!Array.isArray(nums) || !nums.length || nums.length > 12 || new Set(nums).size !== nums.length || nums.some(v => !Number.isInteger(v) || Math.abs(v) > 1e6)) {
    throw new RangeError('384: use 1–12 distinct integers from −10⁶ to 10⁶.');
  }
  const operations = String(params.operations ?? 'shuffle,reset,shuffle').split(/[,|]/).map(v => v.trim());
  if (!operations.length || operations.length > 8 || operations.some(op => !['shuffle', 'reset'].includes(op))) throw new RangeError('384: operations must be shuffle or reset (up to 8 calls).');
  return [[...nums], operations];
}
function buildRandom(id, input, params = {}) {
  const seed = seedValue(params), code = id === 380 ? setCode : shuffleCode;
  const config = id === 380 ? [setOperations(input)] : shuffleInput(input, params);
  const operations = id === 380 ? config[0] : config[1];
  const trace = runTrace({code: code.join('\n'), method: 'run', args: [...config, seed], stateClasses: ['RandomizedSet', 'Solution']});
  let state = {}, opIndex = -1, values = [], i = null, j = null, fixed = [], move = null;
  const steps = trace.events.map((record, stepIndex) => {
    const x = record.locals, source = code[record.line - 1].trim(), final = stepIndex === trace.events.length - 1;
    let event = 'step';
    if (source === 'for operation in operations:' && record.branch) {
      opIndex++; i = j = null; fixed = []; move = null; event = 'call';
    }
    if (record.scope !== 'run' && x.self) state = x.self;
    if (id === 380) {
      values = [...(state.values ?? [])];
      if (source.startsWith('if val ')) event = 'check';
      if (source === 'remove_index = self.index[val]') { i = x.remove_index; event = 'locate'; }
      if (source === 'last = self.values[-1]') { j = values.length - 1; event = 'tail'; }
      if (source === 'self.values[remove_index] = last') { move = {from: values.length - 1, to: x.remove_index, value: x.last}; event = 'replace'; }
      if (source.startsWith('self.index[') || source === 'del self.index[val]') event = 'map';
      if (source === 'self.values.pop()') event = 'pop';
      if (source === 'i = random.randrange(len(self.values))') { i = x.i; event = 'draw'; }
      if (source === 'self.values.append(val)') { i = values.length - 1; event = 'append'; }
    } else if (record.scope === 'shuffle') {
      values = [...(x.values ?? [])];
      if (source === 'values = self.original[:]') { event = 'copy'; fixed = []; }
      if (source.startsWith('for i in range(')) { i = record.branch ? x.i : null; j = null; event = 'range'; }
      if (source === 'j = random.randrange(i + 1)') { i = x.i; j = x.j; event = 'draw'; }
      if (source === 'values[i], values[j] = values[j], values[i]') {
        event = 'swap'; fixed.push(x.i); move = {from: x.j, to: x.i};
      }
      if (record.returning) { fixed = values.map((_, index) => index); i = j = null; }
    } else if (id === 384 && record.scope === 'reset' && record.returning) {
      values = [...record.returned]; event = 'reset'; i = j = null; fixed = [];
    } else if (id === 384 && record.scope === '__init__') values = [...(state.original ?? [])];
    if (record.returning && ['insert', 'remove', 'getRandom', 'shuffle', 'reset'].includes(record.scope)) event = record.scope === 'reset' ? 'reset' : 'return';
    const view = {id, line: record.line, source, scope: record.scope, event, branch: record.branch, opIndex, operations,
      operation: operations[opIndex] ?? null, seed, values, mapping: state.index?.__pairs__ ?? [], original: id === 384 ? config[0] : [],
      i, j, fixed, move, val: x.val ?? null, returned: record.returning ? record.returned : null,
      outputs: record.outer.answer ?? [], final, answer: final ? trace.answer : null};
    return {arr: [], codeLines: [record.line], final, title: bi(`Dòng ${record.line} · ${record.scope}`, `Line ${record.line} · ${record.scope}`),
      note: bi('', ''), vars: Object.entries(x).map(([name, value]) => ({name, value})), structureReplay: copy(view)};
  });
  return {original: config, answer: trace.answer, steps};
}

function buildCpu(input) {
  const run = cpuBase.builder(input);
  let selected = null, previousTime = 0, previousHeap = [];
  const timeline = [];
  run.steps.forEach((step, index) => {
    const old = step.sweepStudyView, x = old.state, source = old.source, time = x.time ?? 0;
    let event = 'step', choice = null;
    if (source === 'while i < len(pending) or available:') { selected = null; event = 'cycle'; }
    if (source === 'time = max(time, pending[i][0])' && time > previousTime) { event = 'idle'; timeline.push({kind: 'idle', start: previousTime, end: time}); }
    if (source === 'heapq.heappush(available, (duration, index))') event = 'enqueue';
    if (source === 'duration, index = heapq.heappop(available)') {
      event = 'pick'; selected = {id: x.index, start: time, duration: x.duration, end: null};
      choice = {before: copy(previousHeap), popped: [x.duration, x.index]};
    }
    if (source === 'time += duration') {
      event = 'run'; selected.end = time;
      timeline.push({kind: 'task', id: x.index, start: selected.start, end: time, step: index});
    }
    if (source === 'order.append(index)') event = 'record';
    step.structureReplay = copy({id: 1834, nodes: old.original.tasks.map(([arrival, duration], id) => ({id, arrival, duration})),
      line: old.line, source, event: step.final ? 'done' : event, time, selected, heap: x.available ?? [],
      pending: x.pending ?? [], pointer: x.i ?? 0, order: x.order ?? [], timeline, choice, final: step.final, answer: step.final ? run.answer : null});
    previousTime = time; previousHeap = copy(x.available ?? []);
  });
  return run;
}

function buildQueue(input) {
  const people = queueBase.liveArgs(input)[0];
  if (people.length < 1 || people.length > 24) throw new RangeError('406: use 1–24 people in the visual demo.');
  queueBase.builder(input); // Validate that the attributes can form a queue.
  const trace = runTrace({code: queueBase.code.join('\n'), method: 'reconstructQueue', args: [people]});
  let queue = [], selected = null, shift = [];
  const steps = trace.events.map((record, index) => {
    const x = record.locals, source = queueBase.code[record.line - 1].trim(), final = index === trace.events.length - 1;
    let event = 'step';
    if (source.startsWith('people.sort(')) event = 'sort';
    if (source === 'for h, k in people:') { selected = record.branch ? [x.h, x.k] : null; shift = []; event = record.branch ? 'select' : 'loop-end'; }
    if (source === 'queue.insert(k, [h, k])') { event = 'insert'; shift = queue.slice(x.k).map((person, i) => ({person, from: x.k + i, to: x.k + i + 1})); }
    queue = copy(x.queue ?? []);
    return {arr: [], codeLines: [record.line], final, title: bi(`Dòng ${record.line}`, `Line ${record.line}`), note: bi('', ''),
      vars: Object.entries(x).map(([name, value]) => ({name, value})),
      structureReplay: copy({id: 406, line: record.line, source, event: final ? 'done' : event, sorted: x.people ?? [], queue, selected, shift, final, answer: final ? trace.answer : null})};
  });
  return {original: people, answer: trace.answer, steps};
}

const seedParam = {key: 'seed', type: 'number', label: bi('Seed · lặp lại cùng ví dụ random', 'Seed · replay the same random example'), default: 7, min: 0, max: 2147483647};
module.exports = {
  380: {...setBase, debugMode: 'line-by-line', code: setCode, extraParams: [seedParam],
    defaultInput: 'insert 10 | insert 20 | insert 30 | remove 10 | getRandom | insert 20 | remove 99',
    inputLabel: bi('1–24 thao tác · insert 10 | remove 10 | getRandom', '1–24 operations · insert 10 | remove 10 | getRandom'),
    approach: [bi('Mảng ↔ vị trí. Xóa: chép cuối vào chỗ trống → sửa vị trí → pop.', 'Array ↔ position. Remove: copy the tail into the hole → update position → pop.')],
    builder: (input, params) => buildRandom(380, input, params), liveArgs: (input, params = {}) => [setOperations(input), seedValue(params)]},
  384: {id: 384, difficulty: 'medium', slug: 'shuffle-an-array', category: {key: 'array', vi: 'Mảng', en: 'Array'},
    tags: [{key: 'design', vi: 'Thiết kế', en: 'Design'}, {key: 'randomized', vi: 'Ngẫu nhiên', en: 'Randomized'}],
    title: bi('Shuffle an Array', 'Shuffle an Array'), titleVi: bi('Trộn mảng và khôi phục', 'Shuffle and reset'),
    statement: bi('shuffle(): mọi hoán vị có xác suất bằng nhau. reset(): trả mảng ban đầu.', 'shuffle(): every permutation is equally likely. reset(): return the original array.'),
    inputKind: 'string', defaultInput: '1,2,3,4,5', inputLabel: bi('1–12 số nguyên khác nhau', '1–12 distinct integers'),
    extraParams: [seedParam, {key: 'operations', type: 'string', label: bi('Các lần gọi', 'Calls'), default: 'shuffle,reset,shuffle'}],
    debugMode: 'line-by-line', code: shuffleCode,
    approach: [bi('Chọn j đều trong [0,i] → đổi chỗ → cố định vị trí i.', 'Choose j uniformly in [0,i] → swap → fix position i.')],
    complexity: {time: 'O(n) / shuffle or reset', space: 'O(n)'},
    builder: (input, params) => buildRandom(384, input, params),
    prepareLiveDesign: (input, params = {}) => ({className:'Solution',constructorArgs:[],operations:[{name:'run',args:[...shuffleInput(input,params),seedValue(params)]}],resultMode:'last'})},
  406: {...queueBase, debugMode: 'line-by-line', builder: buildQueue,
    inputLabel: bi('1–24 người · [[h,k], ...]', '1–24 people · [[h,k], ...]')},
  1834: {...cpuBase, builder: buildCpu},
};
