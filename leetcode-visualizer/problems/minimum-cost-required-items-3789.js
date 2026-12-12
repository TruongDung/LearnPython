'use strict';

const { runTrace } = require('./wasm-picture-trace');
const bi = (vi, en) => ({ vi, en });

const CODE = `class Solution:
    def minimumCost(self, cost1, cost2, costBoth, need1, need2):
        matched = min(need1, need2)
        cover = max(need1, need2)
        candidates = sorted(set([0, matched, cover]))
        best = None
        best_plan = None
        for both_count in candidates:
            only1 = max(need1 - both_count, 0)
            only2 = max(need2 - both_count, 0)
            total_cost = both_count * costBoth + only1 * cost1 + only2 * cost2
            if best is None or total_cost < best:
                best = total_cost
                best_plan = (both_count, only1, only2)
        return best`;

function parse(input) {
  let values = input;
  try {
    if (typeof values === 'string') {
      const text = values.trim();
      values = text.startsWith('[')
        ? JSON.parse(text)
        : text.split(/[,\s;]+/).filter(Boolean).map(Number);
    }
  } catch {
    values = null;
  }
  if (!Array.isArray(values) || values.length !== 5 ||
      values.some(value => !Number.isSafeInteger(value)) ||
      values.slice(0, 3).some(value => value < 1 || value > 1e6) ||
      values.slice(3).some(value => value < 0 || value > 1e9)) {
    throw new RangeError('3789: Enter cost1,cost2,costBoth,need1,need2 within the problem constraints.');
  }
  return [...values];
}

function tracePayload(input) {
  return {
    code: CODE,
    method: 'minimumCost',
    args: parse(input),
  };
}

function build(input) {
  const [cost1, cost2, costBoth, need1, need2] = parse(input);
  const code = CODE.split('\n');
  const native = runTrace({ code: CODE, method: 'minimumCost', args: [cost1, cost2, costBoth, need1, need2] });
  const matched = Math.min(need1, need2);
  const cover = Math.max(need1, need2);
  const quantities = [...new Set([0, matched, cover])].sort((a, b) => a - b);
  const plans = quantities.map(bothCount => ({
    bothCount,
    only1: null,
    only2: null,
    total1: null,
    total2: null,
    cost: null,
    status: 'pending',
    step: null,
  }));
  let active = null;
  let winner = null;
  const steps = native.events.map((event, index) => {
    const locals = event.locals;
    const source = code[event.line - 1].trim();
    const final = index === native.events.length - 1;
    const finalPlan = locals.best_plan ?? [0, 0, 0];
    let action = ['matched','cover','choices','init','initPlan'][event.line - 3];
    if (source === 'for both_count in candidates:') {
      active = event.branch ? locals.both_count : null;
      action = event.branch ? 'candidate' : 'compare';
    }
    if (source === 'only1 = max(need1 - both_count, 0)') action = 'remaining1';
    if (source === 'only2 = max(need2 - both_count, 0)') action = 'remaining2';
    if (source === 'total_cost = both_count * costBoth + only1 * cost1 + only2 * cost2') {
      action = 'cost';
      const plan = plans.find(item => item.bothCount === locals.both_count);
      Object.assign(plan, {
        only1: locals.only1,
        only2: locals.only2,
        total1: locals.both_count + locals.only1,
        total2: locals.both_count + locals.only2,
        cost: locals.total_cost,
        status: 'computed',
        step: index,
      });
    }
    if (action === 'remaining1' || action === 'remaining2') {
      const plan = plans.find(item => item.bothCount === active);
      if (action === 'remaining1') plan.only1 = locals.only1;
      else plan.only2 = locals.only2;
    }
    if (source.startsWith('if best')) action = 'test';
    if (source.startsWith('best_plan = (')) action = 'save';
    if (source === 'best = total_cost') {
      action = 'best';
      winner = locals.both_count;
      plans.forEach(plan => {
        if (plan.status === 'winner') plan.status = 'computed';
      });
      plans.find(plan => plan.bothCount === winner).status = 'winner';
    }
    if (final) {
      action = 'done';
      winner = finalPlan[0];
    }
    const candidate = active === null ? null : plans.find(plan => plan.bothCount === active);
    const view = {
      id: 3789,
      inputs: { cost1, cost2, costBoth, need1, need2 },
      matched,
      cover,
      candidates: plans.map(plan => ({ ...plan })),
      active,
      candidate: candidate ? { ...candidate } : null,
      winner,
      action,
      best: locals.best ?? null,
      branch: event.branch,
      source,
      line: event.line,
      answer: final ? native.answer : null,
      bestPlan: final ? [...finalPlan] : null,
      final,
    };
    const title = {
      matched: bi('Số cặp vừa đủ', 'Count matched pairs'),
      cover: bi('Số gói đủ cho cả hai', 'Bundles covering both needs'),
      choices: bi('Bỏ các mốc trùng', 'Remove duplicate counts'),
      init: bi('Chưa có giá tốt nhất', 'Initialize the best cost'),
      initPlan: bi('Chưa chọn phương án', 'Initialize the best plan'),
      candidate: bi(`Thử ${active} gói đôi`, `Try ${active} bundles`),
      compare: bi('Đã thử hết các mốc', 'All counts checked'),
      remaining1: bi('Bù phần thiếu của loại 1', 'Fill the gap for type 1'),
      remaining2: bi('Bù phần thiếu của loại 2', 'Fill the gap for type 2'),
      cost: bi('Tính tổng chi phí', 'Add up the cost'),
      test: event.branch ? bi('Chọn giá mới', 'Take this price') : bi('Giữ giá cũ', 'Keep the previous price'),
      best: bi('Cập nhật giá thấp nhất', 'Update the lowest cost'),
      save: bi('Lưu phương án', 'Save the plan'),
      done: bi('Chi phí tối thiểu', 'Minimum cost'),
    }[action];
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [event.line],
      final,
      title: bi(`Dòng ${event.line} · ${title.vi}`, `Line ${event.line} · ${title.en}`),
      note: bi('', ''),
      vars: Object.entries(locals).map(([name, value]) => ({ name, value, rawValue: value })),
      cost3789View: view,
    };
  });
  return { original: parse(input), answer: native.answer, steps };
}

module.exports = {
  3789: {
    id: 3789,
    slug: 'minimum-cost-to-acquire-required-items',
    difficulty: 'medium',
    category: { key: 'math', vi: 'Toán học', en: 'Math' },
    tags: [{ key: 'greedy', vi: 'Tham lam', en: 'Greedy' }],
    title: bi('Minimum Cost to Acquire Required Items', 'Minimum Cost to Acquire Required Items'),
    titleVi: bi('Chi phí tối thiểu để mua đủ vật phẩm', 'Minimum cost to acquire required items'),
    statement: bi('Mua lẻ từng loại hoặc mua gói đôi gồm cả hai. Tìm chi phí thấp nhất để mua đủ nhu cầu.',
      'Buy singles or bundles containing one of each type. Meet both needs at minimum cost.'),
    inputKind: 'string',
    defaultInput: '3,2,1,3,2',
    inputLabel: bi('cost1,cost2,costBoth,need1,need2', 'cost1,cost2,costBoth,need1,need2'),
    debugMode: 'line-by-line',
    code: CODE.split('\n'),
    builder: build,
    liveArgs: input => parse(input),
    tracePayload,
    allowEmptyInput: false,
    approach: [bi('Giữa hai mốc, mỗi gói đôi làm chi phí thay đổi một lượng cố định. Chỉ cần thử 0, min và max của hai nhu cầu.',
      'Each bundle changes the cost by a fixed amount between breakpoints. Try zero, the smaller need and the larger need.')],
    complexity: { time: 'O(1)', space: 'O(1)', note: bi('So sánh tối đa ba phương án.', 'Compare at most three candidate plans.') },
    visualizationLimits: { completeTrace: true },
  },
};
