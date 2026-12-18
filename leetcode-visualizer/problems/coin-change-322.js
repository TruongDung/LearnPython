'use strict';

const { runTrace } = require('./wasm-picture-trace');
const bi = (vi, en) => ({ vi, en });
const code = `class Solution:
    def coinChange(self, coins, amount):
        dp = [float("inf")] * (amount + 1)
        dp[0] = 0

        for i in range(1, amount + 1):
            for coin in coins:
                if coin > i:
                    continue
                prev = i - coin
                candidate = dp[prev] + 1
                if candidate < dp[i]:
                    dp[i] = candidate

        if dp[amount] == float("inf"):
            return -1
        return dp[amount]`.split('\n');

const titles = {
  3: bi('Khởi tạo bảng', 'Initialize the table'),
  4: bi('Tổng 0 cần 0 xu', 'Zero needs no coins'),
  6: bi('Chọn số tiền', 'Pick an amount'),
  7: bi('Thử đồng xu', 'Try a coin'),
  8: bi('Xu quá lớn?', 'Coin too large?'),
  9: bi('Bỏ qua xu này', 'Skip this coin'),
  10: bi('Tính số tiền còn thiếu', 'Find the remainder'),
  11: bi('Thêm một xu', 'Add one coin'),
  12: bi('Ít xu hơn?', 'Fewer coins?'),
  13: bi('Cập nhật số xu ít nhất', 'Save the new minimum'),
  15: bi('Có đổi được không?', 'Is the target reachable?'),
  16: bi('Không đổi được', 'No solution'),
  17: bi('Số xu ít nhất', 'Fewest coins'),
};

function buildSteps322(coins, { amount = 11 } = {}) {
  if (!Array.isArray(coins) || !coins.length || coins.length > 12 ||
      !coins.every(c => Number.isInteger(c) && c > 0 && c <= 2147483647)) {
    throw new RangeError('Nhập 1–12 mệnh giá nguyên dương / Enter 1–12 positive integer coins (≤ 2³¹ − 1).');
  }
  if (!Number.isInteger(amount) || amount < 0 || amount > 10000) {
    throw new RangeError('Số tiền phải là số nguyên từ 0 đến 10000 / Use an integer amount from 0 to 10000.');
  }
  // Trace scalar changes only. The renderer replays successful writes to reconstruct
  // the table and winning coins without copying every combination into every step.
  const trace = runTrace({
    code: code.join('\n'), method: 'coinChange', args: [coins, amount],
    summarizeLocals: { dp: 0, coins: 0 }, maxEvents: 15000, failOnTruncate: true,
  });
  let slot = -1;
  const steps = trace.events.map(({ line, branch, locals: x }, at) => {
    const final = at === trace.events.length - 1;
    const endAmount = line === 7 && !branch;
    const endLoop = line === 6 && !branch;
    if (line === 6) slot = -1;
    if (line === 7 && branch) slot++;
    const trial = line >= 7 && line <= 13 && !endAmount;
    const currentIndex = line === 3 ? null : line === 4 ? 0 :
      endLoop || line >= 15 ? amount : x.i;
    const title = endLoop ? bi('Đã duyệt hết bảng', 'Table complete') :
      endAmount ? bi('Đã thử hết xu', 'All coins tried') : titles[line];
    const vars = { amount };
    if (line >= 6 && line <= 13 && !endLoop) vars.i = x.i;
    if (trial) vars.coin = x.coin;
    if (trial && line >= 10) vars.prev = x.prev;
    if (trial && line >= 11) vars.candidate = x.candidate;
    if (final) vars.return = trace.answer;
    return {
      title: bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`),
      arr: [], highlight: [], mark: [], note: bi('', ''), codeLines: [line], final,
      vars: Object.entries(vars).map(([name,value]) => ({ name, value })),
      coinChangeView: {
        coins, amount, currentIndex, branch,
        coinIndex: trial ? slot : null, currentCoin: vars.coin ?? null,
        sourceIndex: vars.prev ?? null, candidate: vars.candidate ?? null,
        answer: final ? trace.answer : null,
      },
    };
  });
  return { original: coins.slice(), answer: trace.answer, steps };
}

module.exports = { code, buildSteps322 };
