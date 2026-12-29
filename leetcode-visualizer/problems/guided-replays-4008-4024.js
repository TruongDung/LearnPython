"use strict";

const bi = (vi, en) => ({ vi, en });
const list = (a, min = 1, max = 1e9) =>
  Array.isArray(a) && a.length > 0 && a.every((x) => Number.isInteger(x) && x >= min && x <= max);
const triples = (qs, check) =>
  Array.isArray(qs) &&
  qs.every((q) => Array.isArray(q) && q.length === 3 && q.every(Number.isSafeInteger) && check(...q));
function isTree(n, edges) {
  if (!Number.isInteger(n) || n < 1 || !Array.isArray(edges) || edges.length !== n - 1) return false;
  const seen = new Set([0]);
  if (!edges.every((e) => list(e, 0, n - 1) && e.length === 2)) return false;
  // A connected graph with n - 1 edges is a tree.
  for (let pass = 1; pass < n; pass++)
    for (const [a, b] of edges) {
      if (seen.has(a)) seen.add(b);
      if (seen.has(b)) seen.add(a);
    }
  return seen.size === n;
}
const floors = (n, requests) => Number.isInteger(n) && n > 0 && list(requests, 0, n - 1);
const letters = (s) => typeof s === "string" && /^[a-z]+$/.test(s);
const lessons = {
  4008: [
    "O(m + n log(S + 1))",
    "O(n)",
    (a, q) => list(a) && triples(q, (l, r, v) => l >= 0 && l <= r && r < a.length && v > 0 && v <= 1e9),
    bi(
      "Tìm sức ban đầu nhỏ nhất để thắng lần lượt. Điểm cộng chỉ dùng để xét thắng. Sau trận, trừ sức của quái và giữ tối thiểu 0.",
      "Find the least starting power to beat the monsters in order. Bonuses only help pass the check. Subtract the monster’s cost and stop at zero.",
    ),
    bi(
      "Đánh dấu +v ở l, −v ở r + 1 rồi cộng dồn để biết điểm cộng mỗi trận.",
      "Mark +v at l and −v at r + 1. Prefix sums give each fight’s bonus.",
    ),
    bi(
      "Thắng thì thử ít sức hơn. Thua thì tăng cận dưới. S là tổng sức của n quái, m là số lần tăng sức.",
      "Try less power after a win and increase the lower bound after a loss. S sums n monster costs, m counts boosts.",
    ),
  ],
  4010: [
    "O(n² log M)",
    "O(1)",
    (a) => list(a, 1, 1e5) && a.length >= 2,
    bi(
      "Chọn hai vị trí khác nhau. Chia cả hai số cho ƯCLN rồi tìm tích lớn nhất.",
      "Choose distinct positions. Divide both numbers by their GCD and maximize the product.",
    ),
    bi("Chỉ xét j > i để mỗi cặp xuất hiện một lần.", "Only try j > i to visit each pair once."),
    bi(
      "Mỗi nhóm có g đơn vị. Nhân số nhóm của hai hàng. M là số lớn nhất.",
      "Each group holds g units. Multiply the two group counts. M is the largest number.",
    ),
  ],
  4011: [
    "O(n²)",
    "O(1)",
    (nums, a, b) => list(nums, 1, 1000) && list([a, b], 1, 1000),
    bi(
      "Đếm các đoạn liên tiếp có ít nhất một số lẻ và tỉ lệ chẵn/lẻ ≤ a/b.",
      "Count contiguous ranges with at least one odd number and even/odd ≤ a/b.",
    ),
    bi(
      "Giữ đầu trái, thêm từng số vào bên phải. Số chẵn bằng độ dài trừ số lẻ.",
      "Fix the left end and extend right. Subtract the odd count from the length to get the even count.",
    ),
    bi(
      "Nhân chéo để so sánh chính xác. Không đếm đoạn toàn chẵn.",
      "Cross-multiply to compare exactly. Skip all-even ranges.",
    ),
  ],
  4012: [
    "O(n + m log(n + 1))",
    "O(n)",
    (a, b) => list(a) && list(b),
    bi(
      "Làm lần lượt từng việc. Cuối ca, đếm cả việc đang dở. Xong hết thì bỏ thời gian dư và bắt đầu lại ở ca sau.",
      "Work in order. Count partial tasks as unfinished. Once all finish, discard unused time and restart next shift.",
    ),
    bi(
      "Cộng dồn thời gian để có mốc hoàn thành của n việc.",
      "Prefix sums give the finish times of n tasks.",
    ),
    bi(
      "Ở mỗi ca trong m ca, tìm mốc đầu tiên lớn hơn thời gian đã làm.",
      "For each of m shifts, binary search for the first finish time beyond the work done.",
    ),
  ],
  4014: [
    "O(n log n + m log m)",
    "O(n + m)",
    (a, b) => list(a, 1, 1e5) && list(b, 1, 100),
    bi(
      "Một món tối đa một mã, mỗi mã dùng một lần. Tìm tổng tiền nhỏ nhất.",
      "Use each coupon at most once and at most one per item. Minimize the bill.",
    ),
    bi(
      "Ghép món đắt nhất với phần trăm giảm lớn nhất.",
      "Match the largest discount to the most expensive item.",
    ),
    bi(
      "Cộng theo đơn vị 1/100 rồi chia một lần để tránh làm tròn từng món.",
      "Accumulate hundredths and divide once to avoid rounding each item.",
    ),
  ],
  4015: [
    "O(n)",
    "O(n)",
    (a, b) =>
      list(b, 1, 1e6) &&
      Array.isArray(a) &&
      a.length === b.length &&
      a[0] === -1 &&
      isTree(
        a.length,
        a.slice(1).map((p, i) => [p, i + 1]),
      ),
    bi(
      "Tầng sâu nhất có hệ số 1. Mỗi tầng đi lên tăng hệ số thêm 1. Tính tổng giá trị các nút sau khi nhân hệ số.",
      "Weight the deepest level by 1 and add 1 per level toward the root. Sum the weighted node values.",
    ),
    bi("Duyệt theo chiều rộng và lưu tổng của mỗi tầng.", "Use BFS to store each level sum."),
    bi("Đọc ngược các tổng và nhân lần lượt với 1, 2, 3…", "Read the sums backward and multiply by 1, 2, 3…"),
  ],
  4017: [
    "O(nq)",
    "O(1)",
    (a, q) =>
      list(a, 0) &&
      triples(
        q,
        (k, l, r) => l >= 0 && l < a.length && (k === 1 ? l <= r && r < a.length : k === 2 && r >= 0),
      ),
    bi(
      "Truy vấn 1 đếm đoạn con chứa đỉnh bên trong [l, r]. Truy vấn 2 đổi một giá trị.",
      "Query 1 counts subarrays containing an interior peak in [l, r]. Query 2 changes a value.",
    ),
    bi(
      "Khi đầu phải là i + 1, chỉ cần nhớ đỉnh cuối cùng đã gặp.",
      "For right endpoint i + 1, remember the latest peak.",
    ),
    bi(
      "Có last − left cách đặt đầu trái trước đỉnh. Bản minh họa quét từng truy vấn, phù hợp dữ liệu nhỏ.",
      "There are last − left starts before that peak. This teaching version scans each query for small inputs.",
    ),
  ],
  4018: [
    "O(n²)",
    "O(n)",
    (n, e, g) => list(g, 0) && g.length === n && isTree(n, e),
    bi(
      "Cộng khoảng cách giữa từng cặp nút cùng nhóm. Mỗi cạnh dài một đơn vị.",
      "Sum distances between pairs in the same group. Each edge has length one.",
    ),
    bi(
      "Dùng BFS từ từng nút để xem khoảng cách tăng theo từng cạnh.",
      "Run BFS from each node to see distance increase one edge at a time.",
    ),
    bi(
      "Chỉ cộng khi node > start để mỗi cặp được tính một lần. Bản minh họa dành cho cây nhỏ.",
      "Only add when node > start so pairs count once. This demonstration is for small trees.",
    ),
  ],
  4019: [
    "O(n)",
    "O(n)",
    (s, k) => letters(s) && Number.isInteger(k) && k >= 0,
    bi(
      "Gặp hai chữ giống nhau cách nhau tối đa k vị trí, bỏ chữ sau. Trả chuỗi còn lại.",
      "When equal letters are at most k positions apart, discard the later one. Return the remaining string.",
    ),
    bi("Dùng độ dài chuỗi đã giữ làm vị trí tiếp theo.", "The retained string length is the next position."),
    bi("Chỉ cập nhật vị trí cuối khi giữ chữ.", "Update the last position only for retained letters."),
  ],
  4020: [
    "O(m)",
    "O(1)",
    floors,
    bi(
      "Từ tầng 0, đi theo thứ tự m yêu cầu. Tổng số tầng đã đi là bao nhiêu?",
      "Start at floor 0 and follow m requests in order. How many floors are traveled?",
    ),
    bi("Lấy trị tuyệt đối của chênh lệch tầng.", "Take the absolute difference between floors."),
    bi("Mỗi điểm đến là điểm xuất phát của lượt sau.", "Each destination becomes the next starting point."),
  ],
  4021: [
    "O(n²)",
    "O(1)",
    letters,
    bi(
      "Mỗi bước xoay trái một chữ hoặc tăng một chữ, z quay về a. Cần ít nhất mấy bước để chuỗi đối xứng?",
      "Each step rotates left by one or increments one letter, wrapping z to a. Minimize steps to a palindrome.",
    ),
    bi("Thử từng vị trí đầu chuỗi sau khi xoay.", "Try each starting point after rotation."),
    bi(
      "Với mỗi cặp đối xứng, chọn chiều ngắn hơn trên vòng chữ cái.",
      "For each mirrored pair, use the shorter distance around the alphabet.",
    ),
  ],
  4022: [
    "O(log k)",
    "O(log k)",
    (k) => Number.isSafeInteger(k) && k >= 1 && k <= 1e15,
    bi(
      "Ghép 1…9, 19…10, 20…29, 39…30… Tìm chữ số thứ k, tính từ 1.",
      "Join 1…9, 19…10, 20…29, 39…30… Find digit k, counting from 1.",
    ),
    bi(
      "Bỏ qua các khối có cùng số chữ số. Mỗi khối đầy đủ có 10 số.",
      "Skip blocks of equal digit length. Each full block holds 10 numbers.",
    ),
    bi(
      "Khối chẵn tăng, khối lẻ giảm. Dùng phần dư để lấy chữ số.",
      "Even blocks ascend and odd blocks descend. The remainder selects the digit.",
    ),
  ],
  4023: [
    "O(m²)",
    "O(m²)",
    (n, start, a) =>
      floors(n, a) && Number.isInteger(start) && start >= 0 && start < n && new Set(a).size === a.length,
    bi(
      "Các yêu cầu đến cùng lúc. Mỗi giây, mỗi yêu cầu còn chờ mất 1 điểm. Tìm tổng phạt nhỏ nhất.",
      "Requests arrive together. Each waiting request costs one point per second. Minimize the total penalty.",
    ),
    bi(
      "Sắp xếp các tầng. Từ đoạn đã phục vụ, thử tầng gần nhất ở mỗi phía.",
      "Sort floors. Extend the served interval to the next stop on either side.",
    ),
    bi(
      "Chi phí chặng bằng quãng đường nhân số yêu cầu còn chờ. Ghi nhớ hai đầu đoạn và vị trí thang.",
      "Multiply distance by waiting requests. Cache the served interval and the elevator’s side.",
    ),
  ],
  4024: [
    "O(n)",
    "O(1)",
    (drones, target) =>
      list(target, -25, 25) && target.length === 2 &&
      triples(drones, (x, y, r) => Math.abs(x) <= 25 && Math.abs(y) <= 25 && r >= 1 && r <= 100) &&
      drones.length > 0,
    bi(
      "Mỗi drone có tọa độ (x, y) và tầm bay r. Trả chỉ số drone gần nhất đủ tầm đến đích. Nếu bằng nhau, chọn chỉ số nhỏ hơn. Không có thì trả −1.",
      "Each drone has coordinates (x, y) and range r. Return the nearest drone index that can reach the target. Prefer the lower index on ties. Return −1 if none qualify.",
    ),
    bi(
      "Đếm số ô ngang và dọc. Cộng hai số để được khoảng cách Manhattan.",
      "Count horizontal and vertical steps. Their sum is the Manhattan distance.",
    ),
    bi(
      "Bỏ qua drone ngoài tầm. Duyệt theo chỉ số tăng dần và chỉ đổi lựa chọn khi gần hơn.",
      "Skip out-of-range drones. Scan in index order and replace the choice only for a shorter distance.",
    ),
  ],
};

module.exports = (lesson) => {
  const spec = lessons[lesson.id];
  if (!spec) return;
  const [time, space, valid, statement, ...approach] = spec;
  delete lesson.code2;
  delete lesson.code2Label;
  Object.assign(lesson, { statement, approach, complexity: { time, space } });
  const build = lesson.builder,
    parse = lesson.liveArgs;
  lesson.liveArgs = (input) => {
    const args = parse(input);
    if (!valid(...args))
      throw new Error(`#${lesson.id} · Dữ liệu không hợp lệ / Invalid input · ${lesson.defaultInput}`);
    return args;
  };
  lesson.builder = (input) => {
    lesson.liveArgs(input);
    const run = build(input);
    const choices = new Map();
    let removed = [];
    let best = null,
      index = -1,
      previous = 0,
      lastMove = 0;
    for (const step of run.steps) {
      const v = step.catalogLessonView;
      const { line, branch, locals: x } = v;
      step.vars = step.vars.filter((item) => item.name !== "self" && item.name !== "drelvanito");
      step.title = bi(`Dòng ${line} · ${v.source.trim()}`, `Line ${line} · ${v.source.trim()}`);
      switch (lesson.id) {
        case 4008:
          if (line === 14) previous = x.power;
          if (line === 23) best = x.mid;
          v.before = previous;
          v.best = best;
          break;
        case 4010:
          if (line === 14 && x.score > (best?.score ?? 0))
            best = { i: x.i, j: x.j, g: x.g, left: x.left, right: x.right, score: x.score };
          v.best = best;
          break;
        case 4012:
          if (line === 10 && branch) {
            index++;
            previous = x.done;
          }
          v.shift = index;
          v.before = previous;
          break;
        case 4017:
          if (line === 4 && branch) {
            index++;
            previous = x.nums[x.left];
          }
          v.query = index;
          v.before = previous;
          break;
        case 4019:
          if (line === 9) removed = [...removed, x.i];
          v.removed = removed;
          break;
        case 4020:
          if (line === 6 && branch) {
            index++;
            lastMove = x.position;
          }
          v.move = index;
          v.from = lastMove;
          break;
        case 4021:
          if (line === 15 && x.t < (best?.cost ?? Infinity)) best = { k: x.k, cost: x.t };
          v.best = best;
          break;
        case 4023: {
          // Record which recursive branch actually lowered the optimum for each interval.
          const key = [x.left, x.right, x.side].join();
          if ((line === 20 || line === 25) && x.best < (choices.get(key)?.cost ?? Infinity))
            choices.set(key, { cost: x.best, left: line === 20 });
          if (v.final) {
            let l = x.origin, r = l, side = 0;
            v.route = [x.start];
            while (r - l + 1 < x.points.length) {
              const choice = choices.get([l, r, side].join());
              side = choice.left ? 0 : 1;
              v.route.push(x.points[choice.left ? --l : ++r]);
            }
          }
          break;
        }
      }
    }
    return run;
  };
};
