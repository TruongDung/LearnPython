'use strict';

const { runTrace } = require('./wasm-picture-trace');
const program = [
  ['class Solution:'],
  ['    def minKBitFlips(self, nums, k):'],
  ['        started = [0] * len(nums)', 'Đánh dấu điểm bắt đầu', 'Initialize start markers'],
  ['        parity = answer = 0', 'Chưa lật bit nào', 'No flips yet'],
  ['        for i, x in enumerate(nums):', 'Đọc bit tiếp theo', 'Read the next bit'],
  ['            if i >= k:', 'Đã đi đủ k ô?', 'Moved k positions?'],
  ['                parity ^= started[i - k]', 'Bỏ ảnh hưởng của đoạn cũ', 'Expire the previous window'],
  ['            bit = x ^ parity', 'Tính bit sau các lần lật', 'Read the effective bit'],
  ['            if bit == 0:', 'Cần lật?', 'Flip needed?'],
  ['                if i + k > len(nums):', 'Đoạn vượt biên?', 'Past the end?'],
  ['                    return -1', 'Không đủ k ô', 'Not enough bits'],
  ['                started[i], parity = 1, parity ^ 1', 'Lật k bit', 'Flip k bits'],
  ['                answer += 1', 'Cộng một lần lật', 'Count the flip'],
  ['        return answer', 'Số lần lật ít nhất', 'Minimum flips'],
];
const code = program.map(([source]) => source);

function liveArgs(input, params = {}) {
  const k = Number(params.k ?? 3);
  if (!Array.isArray(input) || !input.length || input.some(x => x !== 0 && x !== 1) ||
      !Number.isSafeInteger(k) || k < 1) {
    throw new Error('#995 · Nhập các bit 0, 1 và k nguyên dương / Enter bits and a positive integer k.');
  }
  return [input, k];
}

function builder(input, params) {
  const [nums, k] = liveArgs(input, params);
  const trace = runTrace({code:code.join('\n'), method:'minKBitFlips', args:[nums,k],
    maxEvents:6000, failOnTruncate:true});
  const flips = [];
  const steps = trace.events.map(({ line, locals, branch, returning }, index) => {
    const { i, parity = 0, answer = 0, bit } = locals;
    const end = line === 5 && !branch;
    if (line === 12) flips.push({ start:i, step:index });
    const [, vi, en] = program[line-1];
    const vars = Object.entries(locals).filter(([name]) => name !== 'nums')
      .map(([name, value]) => ({name, value:JSON.stringify(value), rawValue:value}));
    return {
      title: {vi:'Dòng ' + line + ' · ' + (end ? 'Đã duyệt hết' : vi),
        en:'Line ' + line + ' · ' + (end ? 'End of input' : en)},
      arr:[], mark:[], highlight:[], note:{vi:'',en:''}, codeLines:[line], vars, final:returning,
      bitFlips995View: {
        nums, k, line, end, branch, parity, answer, i: end || line === 14 ? null : i ?? null,
        bit: line >= 8 && line <= 13 ? bit : null,
        flips:flips.slice(), result:returning ? trace.answer : null,
      },
    };
  });
  return {original:nums, k, answer:trace.answer, steps};
}

module.exports = {
  code, builder, liveArgs, debugMode:'line-by-line', defaultInput:[0,0,0,1,0,1,1,0],
  inputKind:'binary', inputLabel:{vi:'nums (0 hoặc 1)',en:'nums (0 or 1)'},
  extraParams:[{key:'k',label:{vi:'k (độ dài đoạn)',en:'k (window size)'},default:3,min:1}],
  title:{vi:'Minimum Number of K Consecutive Bit Flips',en:'Minimum Number of K Consecutive Bit Flips'},
  titleVi:{vi:'Số lần lật k bit liên tiếp ít nhất',en:'Minimum number of K consecutive bit flips'},
  statement:{vi:'Mỗi lần lật đúng k bit liên tiếp. Cần ít nhất bao nhiêu lần để toàn bộ thành 1? Trả về −1 nếu không thể.',
    en:'Flip exactly k consecutive bits at a time. Return the fewest flips to reach all ones, or −1 if impossible.'},
  approach:[{vi:'Đi từ trái sang phải. Nếu bit hiện tại là 0, phải lật từ chính ô này.',
    en:'Scan left to right. A zero forces a flip starting at this position.'}],
  complexity:{time:'O(n)',space:'O(n)',note:{vi:'Mỗi lần lật có hiệu lực trong k ô.',en:'Each flip affects k positions.'}},
};
