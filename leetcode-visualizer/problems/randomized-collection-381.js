'use strict';

const { runTrace } = require('./wasm-picture-trace');

const code = `import random
from collections import defaultdict

class RandomizedCollection:
    def __init__(self):
        self.values = []
        self.indices = defaultdict(set)

    def insert(self, val):
        is_new = val not in self.indices
        self.indices[val].add(len(self.values))
        self.values.append(val)
        return is_new

    def remove(self, val):
        if val not in self.indices:
            return False

        hole = self.indices[val].pop()
        last = len(self.values) - 1
        tail = self.values[last]

        if hole != last:
            self.values[hole] = tail
            self.indices[tail].remove(last)
            self.indices[tail].add(hole)

        self.values.pop()
        if not self.indices[val]:
            del self.indices[val]
        return True

    def getRandom(self):
        if not self.values:
            return None
        index = random.randrange(len(self.values))
        return self.values[index]`.split('\n');

const captions = {
  6: ['Mảng rỗng', 'Empty array'], 7: ['Bảng vị trí', 'Index map'],
  10: ['Giá trị mới?', 'New value?'], 11: ['Ghi vị trí mới', 'Record new index'],
  12: ['Thêm vào cuối', 'Append value'], 13: ['Trả kết quả', 'Return insertion status'],
  16: ['Thiếu giá trị?', 'Value absent?'], 17: ['Không có để xóa', 'Nothing to remove'],
  19: ['Lấy một vị trí', 'Take one slot'], 20: ['Vị trí cuối', 'Last index'],
  21: ['Giá trị cuối', 'Last value'], 23: ['Cần lấp chỗ trống?', 'Fill the hole?'],
  24: ['Chép ô cuối vào chỗ trống', 'Copy the last value into the hole'],
  25: ['Xóa vị trí cũ', 'Forget old index'], 26: ['Ghi vị trí mới', 'Record new index'],
  28: ['Bỏ ô cuối', 'Pop last slot'], 29: ['Hết bản sao?', 'No copies left?'],
  30: ['Xóa khóa rỗng', 'Delete empty key'], 31: ['Đã xóa một bản sao', 'Removed one copy'],
  34: ['Mảng rỗng?', 'Empty array?'], 35: ['Không có phần tử', 'No values'],
  36: ['Chọn đều một ô', 'Pick a uniform slot'], 37: ['Đọc ô đã chọn', 'Return selected value'],
};

function builder(input, params = {}) {
  const original = String(input || '').trim();
  const calls = original.split(/\s*[|;]\s*/).filter(Boolean).map(part => {
    const tokens = part.replace(/[(),]/g, ' ').trim().split(/\s+/);
    const name = tokens[0].toLowerCase();
    if (name === 'getrandom' && tokens.length === 1) return {method: 'getRandom', args: []};
    if (['insert', 'remove'].includes(name) && tokens.length === 2 && Number.isSafeInteger(Number(tokens[1]))) {
      return {method: name, args: [Number(tokens[1])]};
    }
    throw new Error('#381 · insert 1 | remove 1 | getRandom');
  });
  const seed = Number(params.seed ?? 11);
  if (!Number.isSafeInteger(seed) || !calls.length || calls.length > 16) {
    throw new Error('#381 · 1–16 thao tác, seed nguyên / Use 1–16 operations and an integer seed.');
  }
  const trace = runTrace({ code: code.join('\n') + '\nSolution = RandomizedCollection',
    method: 'insert', calls, args: [], randomSeed: seed, stateClasses: ['RandomizedCollection'] });
  const operations = calls.map(c => c.method + '(' + c.args.join(',') + ')');
  const results = [];
  const steps = trace.events.map(({ line, locals, returning, returned, scope, branch }, index) => {
    const activeOpIndex = scope === '__init__' ? -1 : results.length;
    if (returning && activeOpIndex >= 0) results.push(returned);
    const { self, ...vars } = locals;
    const values = self.values;
    const indexEntries = (self.indices?.__pairs__ ?? []).map(([value, slots]) =>
      ({value, indices: slots.slice().sort((a,b) => a-b)}));
    const invariantOk = indexEntries.every(e => e.indices.every(i => values[i] === e.value)) &&
      indexEntries.reduce((n, e) => n + e.indices.length, 0) === values.length;
    const [vi, en] = captions[line];
    return {
      arr: [], highlight: [], mark: [], final: index === trace.events.length - 1, codeLines: [line],
      title: {vi: 'Dòng ' + line + ' · ' + vi, en: 'Line ' + line + ' · ' + en}, note: {vi:'', en:''},
      vars: Object.entries({...vars, values, indices: Object.fromEntries(indexEntries.map(e => [e.value, e.indices]))})
        .map(([name, value]) => ({ name, value: JSON.stringify(value), rawValue: value })),
      randomizedCollection381View: {
        line, operations, activeOpIndex, results: results.slice(), values, indexEntries, invariantOk,
        ...vars, seed, branch, returning, result: returned,
      },
    };
  });
  return { original, answer: trace.answer, steps };
}

module.exports = { code, builder, debugMode: 'line-by-line' };
