// Auto-generated: do not edit headers manually.
// Monotonic Stack catalog additions.

const category = { key: "stack-queue", vi: "Stack & Queue", en: "Stack & Queue" };
const arrayTag = { key: "array", vi: "Mảng", en: "Array" };
const stringTag = { key: "string", vi: "Chuỗi", en: "String" };
const treeTag = { key: "tree", vi: "Cây", en: "Tree" };
const linkedListTag = { key: "linked-list", vi: "Linked List", en: "Linked List" };
const monoTag = { key: "monotonic-stack", vi: "Monotonic Stack", en: "Monotonic Stack" };
const premiumTag = { key: "premium", vi: "Premium", en: "Premium" };

const text = (vi, en = vi) => ({ vi, en });
const arrText = (arr) => `[${arr.join(", ")}]`;

function parseNums(value, label = "nums") {
  const nums = String(value ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map(Number);
  if (!nums.length || nums.some((num) => !Number.isInteger(num))) {
    throw new Error(`${label} must be a non-empty comma-separated list of integers.`);
  }
  return nums;
}

function parsePairs(value, label = "pairs") {
  const pairs = String(value ?? "")
    .split(";")
    .map((row) => row.trim())
    .filter(Boolean)
    .map((row) => row.split(",").map((part) => Number(part.trim())));
  if (!pairs.length || pairs.some((pair) => pair.length !== 2 || pair.some((num) => !Number.isInteger(num)))) {
    throw new Error(`${label} must use a,b;c,d format.`);
  }
  return pairs;
}

function parseMatrix(value, label = "matrix") {
  const matrix = String(value ?? "")
    .split(";")
    .map((row) => row.trim())
    .filter(Boolean)
    .map((row) => row.split(",").map((part) => Number(part.trim())));
  if (!matrix.length || matrix.some((row) => !row.length || row.some((num) => !Number.isInteger(num)))) {
    throw new Error(`${label} must use rows separated by semicolons.`);
  }
  return matrix;
}

function genericSteps({ nums, title, answer, note, vars = [], highlights = [], marks = [], sub = null }) {
  const arr = Array.isArray(nums) ? nums : [];
  const labels = sub || arr.map((_, index) => `[${index}]`);
  const steps = [
    {
      title: text("Nhận diện monotonic stack", "Identify the monotonic stack pattern"),
      arr: [...arr],
      sub: labels,
      highlight: [],
      mark: [],
      codeLines: [1],
      vars: [{ name: "n", value: arr.length }, ...vars],
      note: text("Ta giữ stack đơn điệu để mỗi phần tử chỉ vào/ra stack một lần.", "Keep a monotonic stack so each element enters and leaves the stack at most once."),
      stackView: {
        title: "Pattern trace",
        emptyLabel: "algorithm state shown in variables",
        items: [],
        input: [...arr],
        current: -1,
        inputLabel: "input values",
        expected: "",
        status: [
          { label: "n", value: arr.length },
          { label: "answer", value: Array.isArray(answer) ? arrText(answer) : answer },
        ],
      },
    },
  ];
  arr.forEach((value, index) => {
    steps.push({
      title: text(`Xét input[${index}] = ${value}`, `Inspect input[${index}] = ${value}`),
      arr: [...arr],
      sub: labels,
      highlight: [index],
      mark: marks,
      codeLines: [3, 4, 5],
      vars: [
        { name: "i", value: index },
        { name: "value", value },
        { name: "answer", value: Array.isArray(answer) ? arrText(answer) : answer },
        ...vars,
      ],
      note: text(
        "Step này cho thấy phần tử đang được thuật toán stack/greedy xử lý trong lượt quét chính.",
        "This step shows the element being processed by the stack/greedy algorithm during the main scan.",
      ),
      stackView: {
        title: "Input scan",
        emptyLabel: "see variables for compact state",
        items: arr.slice(0, index + 1).map((item, itemIndex) => ({ value: item, detail: `seen input[${itemIndex}]` })),
        input: [...arr],
        current: index,
        inputLabel: "input values",
        expected: value,
        status: [
          { label: "current", value: `${value} at ${index}` },
          { label: "processed", value: `${index + 1}/${arr.length}` },
          { label: "answer", value: Array.isArray(answer) ? arrText(answer) : answer },
        ],
      },
    });
  });
  steps.push({
    title,
    arr: [...arr],
    sub: labels,
    highlight: highlights,
    mark: marks,
    final: true,
    codeLines: [6, 7],
    vars: [{ name: "answer", value: Array.isArray(answer) ? arrText(answer) : answer }, ...vars],
    note,
    stackView: {
      title: "Final result",
      emptyLabel: "done",
      items: [],
      input: [...arr],
      current: -1,
      inputLabel: "input values",
      expected: "",
      status: [
        { label: "answer", value: Array.isArray(answer) ? arrText(answer) : answer },
        { label: "steps", value: steps.length + 1 },
      ],
    },
  });
  return steps;
}

function arrayBuilder(solver, noteFactory = null) {
  return (input, params = {}) => {
    const nums = parseNums(input);
    const answer = solver(nums, params);
    const note = noteFactory ? noteFactory(nums, answer, params) : text(`Kết quả = ${Array.isArray(answer) ? arrText(answer) : answer}.`, `Answer = ${Array.isArray(answer) ? arrText(answer) : answer}.`);
    return { original: nums, answer, steps: genericSteps({ nums, title: text("Kết quả", "Result"), answer, note }) };
  };
}

function finalPrices(nums) {
  const ans = [...nums], stack = [];
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && nums[stack.at(-1)] >= nums[i]) ans[stack.pop()] -= nums[i];
    stack.push(i);
  }
  return ans;
}

function buildSteps1475(input) {
  const prices = parseNums(input, "prices");
  if (prices.length > 14) throw new Error("Use up to 14 prices so the discount stack stays readable.");
  const answer = [...prices];
  const stack = [];
  const steps = [];

  const answerText = () => arrText(answer);
  const stackText = () => `[${stack.map((index) => `${index}:${prices[index]}`).join(", ")}]`;
  const priceSub = () => prices.map((price, index) => `i=${index} · price=${price} · final=${answer[index]}`);
  const stackItems = () => stack.map((index) => ({ value: prices[index], detail: `index ${index}` }));

  const snap = ({ title, line, note, current = -1, compare = -1, resolved = -1, final = false }) => {
    const top = stack.length ? stack.at(-1) : null;
    const highlight = [];
    if (current >= 0) highlight.push(current);
    if (compare >= 0 && compare !== current) highlight.push(compare);
    steps.push({
      title,
      arr: [...prices],
      sub: priceSub(),
      highlight,
      mark: resolved >= 0
        ? [resolved]
        : final
          ? answer.map((value, index) => value !== prices[index] ? index : -1).filter((index) => index >= 0)
          : [...stack],
      codeLines: Array.isArray(line) ? line : [line],
      vars: [
        { name: "i", value: current >= 0 ? current : "-" },
        { name: "price", value: current >= 0 ? prices[current] : "-" },
        { name: "stack", value: stackText() },
        { name: "answer", value: answerText() },
      ],
      note,
      final,
      stackView: {
        title: "Monotonic increasing stack (prices waiting for discount)",
        emptyLabel: "no price is waiting",
        items: stackItems(),
        input: [...prices],
        current,
        inputLabel: "prices scanned from left to right",
        expected: current >= 0 ? prices[current] : "",
        status: [
          { label: "current price", value: current >= 0 ? `${prices[current]} at index ${current}` : "-" },
          { label: "stack top", value: top == null ? "empty" : `${prices[top]} at index ${top}` },
          { label: "condition", value: top == null || current < 0 ? "-" : `${prices[top]} >= ${prices[current]}` },
          { label: "final prices", value: answerText() },
        ],
      },
    });
  };

  snap({
    title: text("Dòng 3: copy prices sang answer", "Line 3: copy prices into answer"),
    line: 3,
    note: text(
      "Ban đầu chưa biết discount của ai, nên final price tạm thời bằng giá gốc.",
      "Initially no discount is known, so each final price starts as the original price.",
    ),
  });
  snap({
    title: text("Dòng 4: stack rỗng", "Line 4: empty stack"),
    line: 4,
    note: text(
      "Stack lưu index của các món bên trái chưa tìm được món giảm giá đầu tiên ở bên phải. Giá trong stack tăng dần từ dưới lên trên.",
      "The stack stores left-side indices still waiting for their first discount to the right. Prices in the stack increase from bottom to top.",
    ),
  });

  for (let i = 0; i < prices.length; i++) {
    snap({
      title: text(`Dòng 5: xét prices[${i}] = ${prices[i]}`, `Line 5: read prices[${i}] = ${prices[i]}`),
      line: 5,
      current: i,
      note: text(
        `Món hiện tại có giá ${prices[i]}. Nó có thể là discount cho các món trước đó có giá >= ${prices[i]}.`,
        `The current item costs ${prices[i]}. It can discount earlier items whose price is >= ${prices[i]}.`,
      ),
    });

    while (stack.length && prices[stack.at(-1)] >= prices[i]) {
      const top = stack.at(-1);
      snap({
        title: text(`Dòng 6: ${prices[top]} >= ${prices[i]} nên có discount`, `Line 6: ${prices[top]} >= ${prices[i]}, discount found`),
        line: 6,
        current: i,
        compare: top,
        note: text(
          `Index ${top} đang chờ discount. Vì index ${i} là món đầu tiên bên phải có giá <= ${prices[top]}, ta dùng ${prices[i]} làm discount.`,
          `Index ${top} is waiting for a discount. Because index ${i} is the first price to the right that is <= ${prices[top]}, use ${prices[i]} as the discount.`,
        ),
      });
      const resolved = stack.pop();
      snap({
        title: text(`Dòng 7: pop index ${resolved}`, `Line 7: pop index ${resolved}`),
        line: 7,
        current: i,
        resolved,
        note: text(
          `Lấy index ${resolved} ra khỏi stack vì ta đã biết discount của nó.`,
          `Remove index ${resolved} from the stack because its discount is now known.`,
        ),
      });
      const before = answer[resolved];
      answer[resolved] = prices[resolved] - prices[i];
      snap({
        title: text(`Dòng 8: answer[${resolved}] = ${prices[resolved]} - ${prices[i]} = ${answer[resolved]}`, `Line 8: answer[${resolved}] = ${prices[resolved]} - ${prices[i]} = ${answer[resolved]}`),
        line: 8,
        current: i,
        resolved,
        note: text(
          `Final price của index ${resolved} đổi từ ${before} thành ${answer[resolved]}.`,
          `The final price at index ${resolved} changes from ${before} to ${answer[resolved]}.`,
        ),
      });
    }

    const topAfter = stack.at(-1);
    snap({
      title: text(
        topAfter == null ? "Dòng 6: dừng while vì stack rỗng" : `Dòng 6: dừng while vì ${prices[topAfter]} < ${prices[i]}`,
        topAfter == null ? "Line 6: stop while because stack is empty" : `Line 6: stop while because ${prices[topAfter]} < ${prices[i]}`,
      ),
      line: 6,
      current: i,
      compare: topAfter ?? -1,
      note: text(
        topAfter == null
          ? "Không còn món bên trái nào có thể dùng giá hiện tại làm discount."
          : `Đỉnh stack hiện có giá ${prices[topAfter]}, nhỏ hơn ${prices[i]}, nên giá hiện tại không thể giảm cho nó.`,
        topAfter == null
          ? "No earlier waiting item can use the current price as a discount."
          : `The stack top is ${prices[topAfter]}, smaller than ${prices[i]}, so the current price cannot discount it.`,
      ),
    });

    stack.push(i);
    snap({
      title: text(`Dòng 9: stack.append(${i})`, `Line 9: stack.append(${i})`),
      line: 9,
      current: i,
      note: text(
        `Index ${i} vào stack để chờ món đầu tiên bên phải có giá <= ${prices[i]}.`,
        `Index ${i} enters the stack and waits for the first future price <= ${prices[i]}.`,
      ),
    });
  }

  snap({
    title: text(`Dòng 10: return ${answerText()}`, `Line 10: return ${answerText()}`),
    line: 10,
    final: true,
    note: stack.length
      ? text(
          `Các index còn trong stack [${stack.join(", ")}] không có discount bên phải, nên giữ nguyên giá gốc.`,
          `Remaining stack indices [${stack.join(", ")}] have no discount to the right, so they keep their original prices.`,
        )
      : text("Mọi món đều đã được xét xong.", "Every item has been processed."),
  });

  return { original: prices, answer, steps };
}

function removeDuplicateLetters(input) {
  const s = String(input ?? "");
  const last = {};
  [...s].forEach((ch, i) => { last[ch] = i; });
  const stack = [], used = new Set();
  [...s].forEach((ch, i) => {
    if (used.has(ch)) return;
    while (stack.length && stack.at(-1) > ch && last[stack.at(-1)] > i) used.delete(stack.pop());
    stack.push(ch);
    used.add(ch);
  });
  return stack.join("");
}

function buildSteps316(input) {
  const s = String(input ?? "");
  if (!s || s.length > 18) throw new Error("Use a non-empty string up to 18 characters for the visualization.");
  const chars = [...s];
  const last = new Map();
  const stack = [];
  const used = new Set();
  const steps = [];
  chars.forEach((ch, i) => last.set(ch, i));

  const stackText = () => stack.join("") || "empty";
  const usedText = () => `{${[...used].sort().join(", ")}}`;
  const lastText = () => `{${[...last.entries()].map(([ch, i]) => `${ch}:${i}`).join(", ")}}`;
  const sub = () => chars.map((ch, i) => `${ch} @ ${i}${used.has(ch) ? " · used" : ""}`);
  const stackItems = () => stack.map((ch) => ({ value: ch, detail: `last=${last.get(ch)}` }));
  const snap = ({ title, line, note, current = -1, final = false, removed = "" }) => {
    const top = stack.length ? stack.at(-1) : "";
    steps.push({
      title,
      arr: chars.map((ch) => ch.charCodeAt(0)),
      sub: sub(),
      highlight: current >= 0 ? [current] : [],
      mark: stack.map((ch) => chars.findIndex((c, index) => c === ch && index <= last.get(ch))),
      codeLines: Array.isArray(line) ? line : [line],
      vars: [
        { name: "ch", value: current >= 0 ? chars[current] : "-" },
        { name: "stack", value: stackText() },
        { name: "used", value: usedText() },
        { name: "last", value: lastText() },
        ...(removed ? [{ name: "removed", value: removed }] : []),
      ],
      note,
      final,
      stackView: {
        title: "Monotonic character stack (smallest distinct result)",
        emptyLabel: "empty stack",
        items: stackItems(),
        input: chars,
        current,
        inputLabel: "s scanned left to right",
        expected: current >= 0 ? chars[current] : "",
        status: [
          { label: "current char", value: current >= 0 ? `${chars[current]} @ ${current}` : "-" },
          { label: "top", value: top || "empty" },
          { label: "used", value: usedText() },
          { label: "answer so far", value: stackText() },
        ],
      },
    });
  };

  snap({
    title: text("Dòng 3-5: last, stack, used", "Lines 3-5: last, stack, used"),
    line: [3, 4, 5],
    note: text(
      "last cho biết mỗi ký tự còn xuất hiện lại ở đâu. used đảm bảo mỗi ký tự chỉ nằm trong stack một lần.",
      "last tells where each character appears again. used ensures each character appears in the stack only once.",
    ),
  });

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    snap({
      title: text(`Dòng 6: i=${i}, ch='${ch}'`, `Line 6: i=${i}, ch='${ch}'`),
      line: 6,
      current: i,
      note: text(
        `Ta muốn stack nhỏ theo thứ tự từ điển, nhưng vẫn phải giữ đủ mỗi ký tự khác nhau.`,
        `We want a lexicographically small stack while still keeping every distinct character.`,
      ),
    });

    if (used.has(ch)) {
      snap({
        title: text(`Dòng 7-8: '${ch}' đã dùng, bỏ qua`, `Lines 7-8: '${ch}' is already used, skip`),
        line: [7, 8],
        current: i,
        note: text(
          `'${ch}' đã có trong stack, nếu thêm nữa sẽ vi phạm điều kiện mỗi ký tự đúng một lần.`,
          `'${ch}' is already in the stack; adding it again would break the exactly-once rule.`,
        ),
      });
      continue;
    }

    while (stack.length && ch < stack.at(-1) && i < last.get(stack.at(-1))) {
      const top = stack.at(-1);
      snap({
        title: text(`Dòng 9: '${ch}' < '${top}' và '${top}' còn xuất hiện sau`, `Line 9: '${ch}' < '${top}' and '${top}' appears later`),
        line: 9,
        current: i,
        note: text(
          `Pop '${top}' để '${ch}' đứng sớm hơn, vì '${top}' vẫn còn bản sao ở index ${last.get(top)}.`,
          `Pop '${top}' so '${ch}' can appear earlier, because '${top}' still appears again at index ${last.get(top)}.`,
        ),
      });
      const removed = stack.pop();
      used.delete(removed);
      snap({
        title: text(`Dòng 10: remove '${removed}' khỏi used`, `Line 10: remove '${removed}' from used`),
        line: 10,
        current: i,
        removed,
        note: text(
          `Sau khi pop, '${removed}' không còn trong stack nên xóa khỏi used để có thể thêm lại sau.`,
          `After popping, '${removed}' is no longer in the stack, so remove it from used so it can be added later.`,
        ),
      });
    }

    const topAfter = stack.at(-1);
    snap({
      title: text(
        !topAfter ? "Dòng 9: dừng while vì stack rỗng" : `Dòng 9: dừng while, không được pop '${topAfter}'`,
        !topAfter ? "Line 9: stop while because stack is empty" : `Line 9: stop while; cannot pop '${topAfter}'`,
      ),
      line: 9,
      current: i,
      note: text(
        !topAfter
          ? "Không còn ký tự nào trong stack để so sánh."
          : `Không pop '${topAfter}' vì một trong ba điều kiện sai: top không lớn hơn ch, hoặc top không còn xuất hiện phía sau.`,
        !topAfter
          ? "No character remains in the stack to compare."
          : `Do not pop '${topAfter}' because one of the three conditions is false: top is not larger, or top does not appear later.`,
      ),
    });

    stack.push(ch);
    used.add(ch);
    snap({
      title: text(`Dòng 11-12: push '${ch}' và add used`, `Lines 11-12: push '${ch}' and add used`),
      line: [11, 12],
      current: i,
      note: text(
        `Stack hiện là '${stackText()}'.`,
        `The stack is now '${stackText()}'.`,
      ),
    });
  }

  const answer = stack.join("");
  snap({
    title: text(`Dòng 13: return '${answer}'`, `Line 13: return '${answer}'`),
    line: 13,
    final: true,
    note: text(
      "Stack chứa mỗi ký tự khác nhau đúng một lần và nhỏ nhất theo thứ tự từ điển.",
      "The stack contains each distinct character exactly once and is lexicographically smallest.",
    ),
  });

  return { original: s, answer, steps };
}

function pattern132(nums) {
  let third = -Infinity;
  const stack = [];
  for (let i = nums.length - 1; i >= 0; i--) {
    if (nums[i] < third) return true;
    while (stack.length && nums[i] > stack.at(-1)) third = stack.pop();
    stack.push(nums[i]);
  }
  return false;
}

function shortestUnsorted(nums) {
  const stack = [];
  let left = nums.length, right = 0;
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && nums[stack.at(-1)] > nums[i]) left = Math.min(left, stack.pop());
    stack.push(i);
  }
  stack.length = 0;
  for (let i = nums.length - 1; i >= 0; i--) {
    while (stack.length && nums[stack.at(-1)] < nums[i]) right = Math.max(right, stack.pop());
    stack.push(i);
  }
  return right > left ? right - left + 1 : 0;
}

function buildSteps581(input) {
  const nums = parseNums(input, "nums");
  if (nums.length > 14) throw new Error("Use up to 14 numbers so the two stack passes stay readable.");
  const stack = [];
  const steps = [];
  let left = nums.length;
  let right = 0;
  let phase = "left pass";

  const stackText = () => `[${stack.map((index) => `${index}:${nums[index]}`).join(", ")}]`;
  const boundaryText = () => left === nums.length || right === 0 ? "not decided" : `[${left}, ${right}]`;
  const stackItems = () => stack.map((index) => ({ value: nums[index], detail: `index ${index}` }));
  const sub = () => nums.map((value, index) => {
    const inside = right > left && index >= left && index <= right ? "sort" : "";
    return `i=${index} · ${value}${inside ? ` · ${inside}` : ""}`;
  });
  const snap = ({ title, line, note, current = -1, compare = -1, resolved = -1, final = false }) => {
    const top = stack.length ? stack.at(-1) : null;
    const highlight = [];
    if (current >= 0) highlight.push(current);
    if (compare >= 0 && compare !== current) highlight.push(compare);
    steps.push({
      title,
      arr: [...nums],
      sub: sub(),
      highlight,
      mark: resolved >= 0
        ? [resolved]
        : right > left
          ? Array.from({ length: right - left + 1 }, (_, offset) => left + offset)
          : [...stack],
      codeLines: Array.isArray(line) ? line : [line],
      vars: [
        { name: "phase", value: phase },
        { name: "stack", value: stackText() },
        { name: "left", value: left === nums.length ? "n" : left },
        { name: "right", value: right },
        { name: "window", value: boundaryText() },
      ],
      note,
      final,
      stackView: {
        title: phase === "left pass"
          ? "Left pass: find earliest broken index"
          : "Right pass: find latest broken index",
        emptyLabel: "empty stack",
        items: stackItems(),
        input: [...nums],
        current,
        inputLabel: phase === "left pass"
          ? "scan left to right, stack keeps increasing indices"
          : "scan right to left, stack keeps decreasing indices",
        expected: current >= 0 ? nums[current] : "",
        status: [
          { label: "current", value: current >= 0 ? `${nums[current]} at ${current}` : "-" },
          { label: "stack top", value: top == null ? "empty" : `${nums[top]} at ${top}` },
          { label: "left", value: left === nums.length ? "n" : left },
          { label: "right", value: right },
        ],
      },
    });
  };

  snap({
    title: text("Dòng 3-4: khởi tạo left, right, stack", "Lines 3-4: initialize left, right, stack"),
    line: [3, 4],
    note: text(
      "Mục tiêu là tìm đoạn nhỏ nhất [left..right] mà nếu sort đoạn đó thì toàn mảng sẽ tăng không giảm.",
      "Goal: find the smallest window [left..right] such that sorting only that window makes the whole array nondecreasing.",
    ),
  });

  for (let i = 0; i < nums.length; i++) {
    snap({
      title: text(`Dòng 5: lượt trái, i=${i}, nums[i]=${nums[i]}`, `Line 5: left pass, i=${i}, nums[i]=${nums[i]}`),
      line: 5,
      current: i,
      note: text(
        "Lượt trái phát hiện phần tử lớn hơn nằm bên trái một số nhỏ hơn. Index bị pop có thể là biên trái cần sort.",
        "The left pass detects a larger value sitting before a smaller value. A popped index may be the left boundary of the sort window.",
      ),
    });
    while (stack.length && nums[stack.at(-1)] > nums[i]) {
      const top = stack.at(-1);
      snap({
        title: text(`Dòng 6: ${nums[top]} > ${nums[i]} nên pop`, `Line 6: ${nums[top]} > ${nums[i]}, so pop`),
        line: 6,
        current: i,
        compare: top,
        note: text(
          `nums[${top}] = ${nums[top]} đứng trước nums[${i}] = ${nums[i]} nhưng lớn hơn, nên index ${top} nằm trong vùng sai thứ tự.`,
          `nums[${top}] = ${nums[top]} is before nums[${i}] = ${nums[i]} but greater, so index ${top} belongs to the unsorted region.`,
        ),
      });
      const popped = stack.pop();
      left = Math.min(left, popped);
      snap({
        title: text(`Dòng 7-8: left = min(left, ${popped}) = ${left}`, `Lines 7-8: left = min(left, ${popped}) = ${left}`),
        line: [7, 8],
        current: i,
        resolved: popped,
        note: text(
          `Cập nhật left về index sớm nhất từng bị phá thứ tự.`,
          `Update left to the earliest index whose order was broken.`,
        ),
      });
    }
    stack.push(i);
    snap({
      title: text(`Dòng 9: push index ${i}`, `Line 9: push index ${i}`),
      line: 9,
      current: i,
      note: text(
        "Stack giữ các index có value tăng dần. Nếu số nhỏ hơn xuất hiện sau này, nó sẽ pop các index sai thứ tự.",
        "The stack keeps indices with increasing values. If a smaller number appears later, it will pop out-of-order indices.",
      ),
    });
  }

  stack.length = 0;
  phase = "right pass";
  snap({
    title: text("Dòng 10: reset stack cho lượt phải", "Line 10: reset stack for the right pass"),
    line: 10,
    note: text(
      "Lượt phải làm điều ngược lại: tìm phần tử nhỏ hơn nằm bên phải một số lớn hơn để xác định biên right.",
      "The right pass does the opposite: find a smaller value on the right of a larger value to determine the right boundary.",
    ),
  });

  for (let i = nums.length - 1; i >= 0; i--) {
    snap({
      title: text(`Dòng 11: lượt phải, i=${i}, nums[i]=${nums[i]}`, `Line 11: right pass, i=${i}, nums[i]=${nums[i]}`),
      line: 11,
      current: i,
      note: text(
        "Nếu nums[i] lớn hơn các phần tử đang chờ bên phải, các index đó cần nằm trong đoạn sort.",
        "If nums[i] is greater than waiting values to its right, those indices must be inside the sort window.",
      ),
    });
    while (stack.length && nums[stack.at(-1)] < nums[i]) {
      const top = stack.at(-1);
      snap({
        title: text(`Dòng 12: ${nums[top]} < ${nums[i]} nên pop`, `Line 12: ${nums[top]} < ${nums[i]}, so pop`),
        line: 12,
        current: i,
        compare: top,
        note: text(
          `nums[${i}] = ${nums[i]} đứng trước nums[${top}] = ${nums[top]} nhưng lớn hơn, nên index ${top} xác nhận biên phải có thể mở rộng.`,
          `nums[${i}] = ${nums[i]} is before nums[${top}] = ${nums[top]} but greater, so index ${top} can extend the right boundary.`,
        ),
      });
      const popped = stack.pop();
      right = Math.max(right, popped);
      snap({
        title: text(`Dòng 13: right = max(right, ${popped}) = ${right}`, `Line 13: right = max(right, ${popped}) = ${right}`),
        line: 13,
        current: i,
        resolved: popped,
        note: text(
          "Cập nhật right về index xa nhất bên phải bị phá thứ tự.",
          "Update right to the farthest right index whose order was broken.",
        ),
      });
    }
    stack.push(i);
    snap({
      title: text(`Dòng 14: push index ${i}`, `Line 14: push index ${i}`),
      line: 14,
      current: i,
      note: text(
        "Stack lượt phải giữ các index có value giảm dần khi nhìn từ phải sang trái.",
        "The right-pass stack keeps indices with decreasing values while scanning from right to left.",
      ),
    });
  }

  const answer = right > left ? right - left + 1 : 0;
  snap({
    title: text(`Dòng 16: return ${answer}`, `Line 16: return ${answer}`),
    line: 16,
    final: true,
    note: text(
      answer === 0
        ? "Không tìm thấy cặp sai thứ tự, mảng đã tăng không giảm."
        : `Sort đoạn [${left}..${right}] có độ dài ${answer}; mọi phần tử ngoài đoạn đã đúng vị trí tương đối.`,
      answer === 0
        ? "No broken pair was found, so the array is already nondecreasing."
        : `Sorting window [${left}..${right}] of length ${answer} fixes the array; everything outside already has correct relative order.`,
    ),
  });

  return { original: nums, answer, steps };
}

function maxBinaryTree(nums) {
  const stack = [];
  nums.forEach((value) => {
    const node = { val: value, left: null, right: null };
    while (stack.length && stack.at(-1).val < value) node.left = stack.pop();
    if (stack.length) stack.at(-1).right = node;
    stack.push(node);
  });
  while (stack.length > 1) stack.pop();
  return stack[0]?.val ?? null;
}

function maxChunks(nums) {
  let best = 0, chunks = 0;
  nums.forEach((num, i) => {
    best = Math.max(best, num);
    if (best === i) chunks++;
  });
  return chunks;
}

function buildSteps769(input) {
  const nums = parseNums(input, "arr");
  if (nums.length > 16) throw new Error("Use up to 16 values so the chunk trace stays readable.");
  let maxSoFar = -Infinity;
  let chunks = 0;
  const steps = [];
  const chunkEnds = [];

  const chunkText = () => chunkEnds.length ? chunkEnds.join(", ") : "none";
  const sub = () => nums.map((value, index) => `i=${index} · ${value}${chunkEnds.includes(index) ? " · cut" : ""}`);
  const snap = ({ title, line, note, current = -1, final = false }) => {
    steps.push({
      title,
      arr: [...nums],
      sub: sub(),
      highlight: current >= 0 ? [current] : [],
      mark: [...chunkEnds],
      codeLines: Array.isArray(line) ? line : [line],
      vars: [
        { name: "i", value: current >= 0 ? current : "-" },
        { name: "maxSoFar", value: maxSoFar === -Infinity ? "-∞" : maxSoFar },
        { name: "chunks", value: chunks },
        { name: "chunk ends", value: chunkText() },
      ],
      note,
      final,
      stackView: {
        title: "Permutation chunks by prefix maximum",
        emptyLabel: "no chunk cut yet",
        items: chunkEnds.map((index) => ({ value: index, detail: `chunk ends at ${index}` })),
        input: [...nums],
        current,
        inputLabel: "arr scanned left to right",
        expected: current >= 0 ? nums[current] : "",
        status: [
          { label: "current", value: current >= 0 ? `${nums[current]} at ${current}` : "-" },
          { label: "maxSoFar", value: maxSoFar === -Infinity ? "-∞" : maxSoFar },
          { label: "can cut?", value: current >= 0 ? `${maxSoFar} == ${current}` : "-" },
          { label: "chunks", value: chunks },
        ],
      },
    });
  };

  snap({
    title: text("Dòng 3-4: maxSoFar = -inf, chunks = 0", "Lines 3-4: maxSoFar = -inf, chunks = 0"),
    line: [3, 4],
    note: text(
      "Vì arr là permutation của 0..n-1, khi max prefix bằng đúng index i thì prefix [0..i] chứa đủ các số 0..i và có thể tách thành một chunk.",
      "Because arr is a permutation of 0..n-1, when the prefix max equals index i, prefix [0..i] contains exactly values 0..i and can be cut as a chunk.",
    ),
  });

  for (let i = 0; i < nums.length; i++) {
    snap({
      title: text(`Dòng 5: xét i=${i}, arr[i]=${nums[i]}`, `Line 5: read i=${i}, arr[i]=${nums[i]}`),
      line: 5,
      current: i,
      note: text("Cập nhật maximum của prefix đang xét.", "Update the maximum value in the current prefix."),
    });
    maxSoFar = Math.max(maxSoFar, nums[i]);
    snap({
      title: text(`Dòng 6: maxSoFar = ${maxSoFar}`, `Line 6: maxSoFar = ${maxSoFar}`),
      line: 6,
      current: i,
      note: text(`Prefix tới i=${i} cần chứa đủ các value từ 0 đến ${i}; điều này xảy ra khi maxSoFar == i.`, `The prefix through i=${i} must contain all values from 0 to ${i}; that happens when maxSoFar == i.`),
    });
    if (maxSoFar === i) {
      chunks += 1;
      chunkEnds.push(i);
      snap({
        title: text(`Dòng 7-8: maxSoFar == i, cắt chunk #${chunks}`, `Lines 7-8: maxSoFar == i, cut chunk #${chunks}`),
        line: [7, 8],
        current: i,
        note: text(`Sort riêng chunk kết thúc tại ${i}; nó sẽ khớp đoạn sorted tương ứng.`, `Sorting the chunk ending at ${i} matches the corresponding sorted segment.`),
      });
    } else {
      snap({
        title: text("Dòng 7: chưa cắt chunk", "Line 7: cannot cut yet"),
        line: 7,
        current: i,
        note: text(`maxSoFar=${maxSoFar} khác i=${i}, nên prefix còn thiếu/đang chứa value vượt ra ngoài đoạn này.`, `maxSoFar=${maxSoFar} differs from i=${i}, so the prefix is still missing values or contains values beyond this segment.`),
      });
    }
  }

  snap({
    title: text(`Dòng 9: return ${chunks}`, `Line 9: return ${chunks}`),
    line: 9,
    final: true,
    note: text(`Có thể chia tối đa ${chunks} chunk.`, `The maximum number of chunks is ${chunks}.`),
  });

  return { original: nums, answer: chunks, steps };
}

function carFleet(input, params = {}) {
  const cars = parsePairs(input, "cars");
  const target = Number(params.target ?? 12);
  const times = cars
    .map(([position, speed]) => [position, (target - position) / speed])
    .sort((a, b) => b[0] - a[0]);
  let fleets = 0, slowest = 0;
  times.forEach(([, time]) => {
    if (time > slowest) {
      fleets++;
      slowest = time;
    }
  });
  return fleets;
}

function stockSpan(input) {
  const prices = parseNums(input, "prices");
  const stack = [], answer = [];
  prices.forEach((price, i) => {
    while (stack.length && stack.at(-1)[0] <= price) stack.pop();
    answer.push(stack.length ? i - stack.at(-1)[1] : i + 1);
    stack.push([price, i]);
  });
  return { original: prices, answer, steps: genericSteps({ nums: prices, title: text("Stock spans", "Stock spans"), answer, note: text("Stack giảm dần theo giá; span nhảy về ngày có giá cao hơn gần nhất.", "The stack decreases by price; span jumps back to the nearest previous higher price.") }) };
}

function buildSteps901(input) {
  const prices = parseNums(input, "prices");
  if (prices.length > 16) throw new Error("Use up to 16 prices so the span stack stays readable.");
  const stack = [];
  const answer = [];
  const steps = [];

  const stackText = () => `[${stack.map(([price, index]) => `${price}@${index}`).join(", ")}]`;
  const answerText = () => arrText(answer);
  const sub = () => prices.map((price, index) => `day=${index} · price=${price} · span=${answer[index] ?? "?"}`);
  const stackItems = () => stack.map(([price, index]) => ({ value: price, detail: `day ${index}` }));
  const snap = ({ title, line, note, current = -1, resolved = null, span = null, final = false }) => {
    const top = stack.length ? stack.at(-1) : null;
    steps.push({
      title,
      arr: [...prices],
      sub: sub(),
      highlight: current >= 0 ? [current] : [],
      mark: resolved != null ? [resolved[1]] : [],
      codeLines: Array.isArray(line) ? line : [line],
      vars: [
        { name: "day", value: current >= 0 ? current : "-" },
        { name: "price", value: current >= 0 ? prices[current] : "-" },
        { name: "span", value: span ?? "-" },
        { name: "stack", value: stackText() },
        { name: "answer", value: answerText() },
      ],
      note,
      final,
      stackView: {
        title: "Monotonic decreasing price stack",
        emptyLabel: "no previous higher price",
        items: stackItems(),
        input: [...prices],
        current,
        inputLabel: "prices by day",
        expected: current >= 0 ? prices[current] : "",
        status: [
          { label: "current price", value: current >= 0 ? prices[current] : "-" },
          { label: "stack top", value: top ? `${top[0]} at day ${top[1]}` : "empty" },
          { label: "top <= current?", value: top && current >= 0 ? `${top[0]} <= ${prices[current]}` : "-" },
          { label: "answer", value: answerText() },
        ],
      },
    });
  };

  snap({
    title: text("Dòng 3-4: stack rỗng, answer rỗng", "Lines 3-4: empty stack and answer"),
    line: [3, 4],
    note: text("Stack giữ các ngày trước có giá lớn hơn giá hiện tại gần nhất.", "The stack keeps previous days that may be the nearest higher price."),
  });

  for (let i = 0; i < prices.length; i++) {
    const price = prices[i];
    snap({
      title: text(`Dòng 5: day ${i}, price=${price}`, `Line 5: day ${i}, price=${price}`),
      line: 5,
      current: i,
      note: text("Các ngày có giá <= hôm nay được tính vào span và không thể chặn ngày sau nữa.", "Days with price <= today are included in the span and cannot block future days."),
    });
    while (stack.length && stack.at(-1)[0] <= price) {
      const top = stack.at(-1);
      snap({
        title: text(`Dòng 6: ${top[0]} <= ${price}, pop day ${top[1]}`, `Line 6: ${top[0]} <= ${price}, pop day ${top[1]}`),
        line: 6,
        current: i,
        resolved: top,
        note: text(`Day ${top[1]} có giá không cao hơn hôm nay, nên nằm trong span của hôm nay.`, `Day ${top[1]}'s price is not higher than today, so it belongs inside today's span.`),
      });
      stack.pop();
    }
    const span = stack.length ? i - stack.at(-1)[1] : i + 1;
    answer.push(span);
    snap({
      title: text(`Dòng 8-9: span = ${span}, append vào answer`, `Lines 8-9: span = ${span}, append to answer`),
      line: [8, 9],
      current: i,
      span,
      note: text(
        stack.length
          ? `Giá cao hơn gần nhất còn lại ở day ${stack.at(-1)[1]}, nên span = ${i} - ${stack.at(-1)[1]}.`
          : `Không còn giá cao hơn bên trái, nên span phủ từ day 0 tới day ${i}.`,
        stack.length
          ? `The nearest remaining higher price is day ${stack.at(-1)[1]}, so span = ${i} - ${stack.at(-1)[1]}.`
          : `No higher price remains on the left, so the span covers day 0 through day ${i}.`,
      ),
    });
    stack.push([price, i]);
    snap({
      title: text(`Dòng 10: push [${price}, ${i}]`, `Line 10: push [${price}, ${i}]`),
      line: 10,
      current: i,
      span,
      note: text("Giữ hôm nay để làm mốc giá cao hơn cho các ngày sau.", "Keep today as a possible higher-price boundary for future days."),
    });
  }

  snap({
    title: text(`Dòng 11: return ${answerText()}`, `Line 11: return ${answerText()}`),
    line: 11,
    final: true,
    note: text("Mỗi span là số ngày liên tiếp gần nhất có giá <= ngày hiện tại.", "Each span is the number of consecutive recent days with price <= the current day."),
  });

  return { original: prices, answer, steps };
}

function sumSubarrayMins(nums) {
  const mod = 1000000007, stack = [];
  let ans = 0, dot = 0;
  nums.forEach((num) => {
    let count = 1;
    while (stack.length && stack.at(-1)[0] >= num) {
      const [value, span] = stack.pop();
      count += span;
      dot -= value * span;
    }
    stack.push([num, count]);
    dot += num * count;
    ans = (ans + dot) % mod;
  });
  return ans;
}

function maxWidthRamp(nums) {
  const stack = [];
  for (let i = 0; i < nums.length; i++) if (!stack.length || nums[i] < nums[stack.at(-1)]) stack.push(i);
  let ans = 0;
  for (let j = nums.length - 1; j >= 0; j--) {
    while (stack.length && nums[stack.at(-1)] <= nums[j]) ans = Math.max(ans, j - stack.pop());
  }
  return ans;
}

function buildSteps962(input) {
  const nums = parseNums(input, "nums");
  if (nums.length > 16) throw new Error("Use up to 16 numbers so the ramp stack stays readable.");
  const stack = [];
  const steps = [];
  let answer = 0;
  let phase = "build candidates";

  const stackText = () => `[${stack.map((index) => `${index}:${nums[index]}`).join(", ")}]`;
  const stackItems = () => stack.map((index) => ({ value: nums[index], detail: `index ${index}` }));
  const sub = () => nums.map((value, index) => `i=${index} · ${value}`);
  const snap = ({ title, line, note, current = -1, compare = -1, resolved = -1, final = false }) => {
    const top = stack.length ? stack.at(-1) : null;
    steps.push({
      title,
      arr: [...nums],
      sub: sub(),
      highlight: [current, compare].filter((index) => index >= 0),
      mark: resolved >= 0 ? [resolved] : [...stack],
      codeLines: Array.isArray(line) ? line : [line],
      vars: [
        { name: "phase", value: phase },
        { name: "answer", value: answer },
        { name: "stack", value: stackText() },
      ],
      note,
      final,
      stackView: {
        title: phase === "build candidates" ? "Candidate left indices with decreasing values" : "Scan right endpoints and resolve ramps",
        emptyLabel: "no candidate left index",
        items: stackItems(),
        input: [...nums],
        current,
        inputLabel: phase === "build candidates" ? "left endpoints" : "right endpoints",
        expected: current >= 0 ? nums[current] : "",
        status: [
          { label: "current", value: current >= 0 ? `${nums[current]} at ${current}` : "-" },
          { label: "stack top", value: top == null ? "empty" : `${nums[top]} at ${top}` },
          { label: "answer", value: answer },
          { label: "ramp check", value: top != null && current >= 0 ? `${nums[top]} <= ${nums[current]}` : "-" },
        ],
      },
    });
  };

  snap({
    title: text("Dòng 3-4: stack ứng viên, answer = 0", "Lines 3-4: candidate stack, answer = 0"),
    line: [3, 4],
    note: text("Chỉ index có value nhỏ hơn mọi value trước đó mới đáng làm left endpoint.", "Only indices with values smaller than all previous values are useful left endpoints."),
  });

  for (let i = 0; i < nums.length; i++) {
    const shouldPush = !stack.length || nums[i] < nums[stack.at(-1)];
    snap({
      title: text(`Dòng 5: xét left candidate i=${i}`, `Line 5: check left candidate i=${i}`),
      line: 5,
      current: i,
      note: text(
        shouldPush
          ? `${nums[i]} nhỏ hơn mọi candidate trước đó, push i=${i}.`
          : `${nums[i]} không nhỏ hơn candidate top, nên index này không giúp tạo ramp rộng hơn.`,
        shouldPush
          ? `${nums[i]} is smaller than every previous candidate, so push i=${i}.`
          : `${nums[i]} is not smaller than the candidate top, so this index cannot create a wider ramp.`,
      ),
    });
    if (shouldPush) stack.push(i);
    snap({
      title: text(shouldPush ? `Dòng 6: push ${i}` : "Dòng 6: không push", shouldPush ? `Line 6: push ${i}` : "Line 6: do not push"),
      line: shouldPush ? [6, 7] : 6,
      current: i,
      note: text(`Stack candidate hiện là ${stackText()}.`, `Candidate stack is now ${stackText()}.`),
    });
  }

  phase = "scan rights";
  snap({
    title: text("Dòng 8: bắt đầu quét j từ phải sang trái", "Line 8: scan j from right to left"),
    line: 8,
    note: text("Quét từ phải giúp ramp đầu tiên tìm được cho left candidate thường là rộng nhất.", "Scanning from the right lets a candidate left endpoint find its widest ramp first."),
  });

  for (let j = nums.length - 1; j >= 0; j--) {
    snap({
      title: text(`Dòng 8: j=${j}, nums[j]=${nums[j]}`, `Line 8: j=${j}, nums[j]=${nums[j]}`),
      line: 8,
      current: j,
      note: text("Nếu nums[left] <= nums[j], ta có ramp hợp lệ.", "If nums[left] <= nums[j], we have a valid ramp."),
    });
    while (stack.length && nums[stack.at(-1)] <= nums[j]) {
      const left = stack.at(-1);
      const width = j - left;
      answer = Math.max(answer, width);
      snap({
        title: text(`Dòng 9-10: ramp (${left}, ${j}) width=${width}`, `Lines 9-10: ramp (${left}, ${j}) width=${width}`),
        line: [9, 10],
        current: j,
        compare: left,
        resolved: left,
        note: text(`nums[${left}]=${nums[left]} <= nums[${j}]=${nums[j]}, cập nhật answer=${answer}.`, `nums[${left}]=${nums[left]} <= nums[${j}]=${nums[j]}, update answer=${answer}.`),
      });
      stack.pop();
      snap({
        title: text(`Dòng 11: pop left ${left}`, `Line 11: pop left ${left}`),
        line: 11,
        current: j,
        note: text("Vì đang quét j từ phải sang trái, left này đã thấy j xa nhất có thể; pop để khỏi xét lại.", "Because j scans right to left, this left endpoint has found its farthest possible j; pop it."),
      });
    }
  }

  snap({
    title: text(`Dòng 12: return ${answer}`, `Line 12: return ${answer}`),
    line: 12,
    final: true,
    note: text(`Maximum width ramp là ${answer}.`, `The maximum width ramp is ${answer}.`),
  });

  return { original: nums, answer, steps };
}

function bstPreorder(nums) {
  const stack = [];
  let lower = -Infinity;
  for (const value of nums) {
    if (value < lower) return "invalid preorder";
    while (stack.length && value > stack.at(-1)) lower = stack.pop();
    stack.push(value);
  }
  return "valid preorder";
}

function buildSteps255(input) {
  const preorder = parseNums(input, "preorder");
  if (preorder.length > 14) throw new Error("Use up to 14 values so the BST ancestor path stays readable.");
  if (new Set(preorder).size !== preorder.length) throw new Error("preorder values must be distinct.");

  const stack = [];
  const accepted = [];
  const lowerHistory = [];
  const steps = [];
  let lower = -Infinity;

  const snap = ({ phase, title, note, codeLines, current = -1, compared = null, popped = null, lowerBefore = lower, currentPops = [], valid = null, action = "", final = false }) => {
    const phaseIndex = phase === "rule" ? 0 : phase === "check" || phase === "reject" ? 1 : phase === "compare" || phase === "pop" ? 2 : 3;
    const related = [current, compared == null ? -1 : preorder.indexOf(compared), popped == null ? -1 : preorder.indexOf(popped)];
    steps.push({
      title,
      arr: [...preorder],
      sub: preorder.map((value, index) => `i=${index} · value=${value}`),
      highlight: related.filter((index, position) => index >= 0 && related.indexOf(index) === position),
      mark: [...accepted],
      codeLines: Array.isArray(codeLines) ? codeLines : [codeLines],
      final,
      vars: [
        { name: "value", value: current >= 0 ? preorder[current] : "-" },
        { name: "lower_bound", value: Number.isFinite(lower) ? lower : "-inf" },
        { name: "stack", value: arrText(stack) },
      ],
      note,
      bstPreorder255View: {
        phase,
        phaseIndex,
        preorder: [...preorder],
        stack: [...stack],
        accepted: [...accepted],
        lower: Number.isFinite(lower) ? lower : null,
        lowerBefore: Number.isFinite(lowerBefore) ? lowerBefore : null,
        lowerHistory: lowerHistory.map((item) => ({ ...item })),
        current,
        compared,
        popped,
        currentPops: [...currentPops],
        valid,
        action,
        explanation: note,
      },
    });
  };

  snap({
    phase: "rule",
    title: text("Preorder đi theo root, left, rồi right", "Preorder visits root, then left, then right"),
    note: text(
      "Stack là đường ancestor đang mở. lower_bound là root gần nhất mà ta đã đi sang nhánh phải; mọi value sau đó phải lớn hơn hàng rào này.",
      "The stack is the open ancestor path. lower_bound is the latest root whose right subtree we entered; every later value must stay above this barrier.",
    ),
    codeLines: [2, 3, 4],
    action: "Every future value must be > lower_bound",
  });

  for (let i = 0; i < preorder.length; i++) {
    const value = preorder[i];
    const currentPops = [];
    snap({
      phase: "check",
      title: text(`Kiểm tra preorder[${i}] = ${value}`, `Check preorder[${i}] = ${value}`),
      note: Number.isFinite(lower)
        ? text(`So sánh ${value} với lower_bound=${lower}.`, `Compare ${value} with lower_bound=${lower}.`)
        : text("Chưa có lower bound vì chưa rời nhánh trái của root nào.", "There is no lower bound yet because no root's left subtree has been closed."),
      codeLines: [5, 6],
      current: i,
      valid: value > lower,
      action: Number.isFinite(lower) ? `${value} ${value > lower ? ">" : "<"} ${lower}` : `${value} > -∞`,
    });

    if (value < lower) {
      snap({
        phase: "reject",
        title: text(`${value} < lower_bound ${lower}: preorder không hợp lệ`, `${value} < lower_bound ${lower}: invalid preorder`),
        note: text(
          `Ta đã đi vào nhánh phải của ${lower}, nên không thể quay lại gặp value nhỏ hơn ${lower}.`,
          `We already entered ${lower}'s right subtree, so a later value smaller than ${lower} cannot appear.`,
        ),
        codeLines: 7,
        current: i,
        valid: false,
        action: "return False",
        final: true,
      });
      return { original: preorder, answer: false, steps };
    }

    while (stack.length) {
      const top = stack.at(-1);
      snap({
        phase: "compare",
        title: text(`So sánh current ${value} với ancestor ${top}`, `Compare current ${value} with ancestor ${top}`),
        note: value > top
          ? text(`${value} > ${top}: nhánh trái của ${top} đã xong; pop để đi sang phải.`, `${value} > ${top}: ${top}'s left subtree is complete; pop it and move right.`)
          : text(`${value} < ${top}: current vẫn ở nhánh trái của ${top}; dừng pop.`, `${value} < ${top}: current remains in ${top}'s left subtree; stop popping.`),
        codeLines: 8,
        current: i,
        compared: top,
        currentPops,
        valid: true,
        action: `${value} ${value > top ? ">" : "<"} stack_top ${top}`,
      });
      if (value < top) break;

      const lowerBefore = lower;
      const removed = stack.pop();
      lower = removed;
      currentPops.push(removed);
      lowerHistory.push({ current: value, popped: removed, lower });
      snap({
        phase: "pop",
        title: text(`Pop ${removed}; lower_bound = ${removed}`, `Pop ${removed}; lower_bound = ${removed}`),
        note: text(
          `Đã đóng nhánh trái của ${removed}. Từ đây, mọi value phải > ${removed}.`,
          `${removed}'s left subtree is closed. From now on, every value must be > ${removed}.`,
        ),
        codeLines: 9,
        current: i,
        compared: removed,
        popped: removed,
        lowerBefore,
        currentPops,
        valid: true,
        action: `lower_bound: ${Number.isFinite(lowerBefore) ? lowerBefore : "-∞"} → ${lower}`,
      });
    }

    stack.push(value);
    accepted.push(i);
    snap({
      phase: "push",
      title: text(`Push ${value} vào ancestor path`, `Push ${value} onto the ancestor path`),
      note: currentPops.length
        ? text(`Sau khi leo qua [${currentPops.join(", ")}], ${value} mở path mới trong nhánh phải.`, `After climbing past [${currentPops.join(", ")}], ${value} opens a new path in the right subtree.`)
        : text(`${value} tiếp tục path đi xuống nhánh trái.`, `${value} continues the path down the left subtree.`),
      codeLines: 10,
      current: i,
      currentPops,
      valid: true,
      action: `stack.append(${value})`,
    });
  }

  snap({
    phase: "done",
    title: text("Không value nào rơi xuống dưới lower_bound", "No value fell below lower_bound"),
    note: text("Toàn bộ sequence tuân theo preorder của một BST.", "The entire sequence follows a valid BST preorder traversal."),
    codeLines: 11,
    valid: true,
    action: "return True",
    final: true,
  });
  return { original: preorder, answer: true, steps };
}

function nextGreaterNodes(nums) {
  const ans = Array(nums.length).fill(0), stack = [];
  nums.forEach((value, i) => {
    while (stack.length && nums[stack.at(-1)] < value) ans[stack.pop()] = value;
    stack.push(i);
  });
  return ans;
}

function buildSteps1019(input) {
  const values = parseNums(input, "head");
  if (values.length > 14) throw new Error("Use up to 14 linked-list nodes so the stack trace stays readable.");
  const answer = Array(values.length).fill(0);
  const stack = [];
  const steps = [];

  const stackLabel = () => `[${stack.map((index) => `${index}:${values[index]}`).join(", ")}]`;
  const answerLabel = () => arrText(answer);
  const nodeSub = () => values.map((_, index) => `node ${index} · ans=${answer[index]}`);
  const stackItems = () => stack.map((index) => ({ value: values[index], detail: `node ${index}` }));
  const linkedListText = () => values.map((value, index) => `${index}:${value}`).join(" -> ");

  const snap = ({ title, line, note, current = -1, compare = null, resolved = null, final = false }) => {
    const highlight = new Set();
    if (Number.isInteger(current) && current >= 0) highlight.add(current);
    if (Number.isInteger(compare) && compare >= 0) highlight.add(compare);
    steps.push({
      title,
      arr: [...values],
      sub: nodeSub(),
      highlight: [...highlight],
      mark: Number.isInteger(resolved)
        ? [resolved]
        : final
          ? answer.map((value, index) => value > 0 ? index : -1).filter((index) => index >= 0)
          : [...stack],
      codeLines: Array.isArray(line) ? line : [line],
      vars: [
        { name: "linked list", value: linkedListText() },
        { name: "stack", value: stackLabel() },
        { name: "answer", value: answerLabel() },
      ],
      note,
      final,
      stackView: {
        title: "Monotonic decreasing stack (nodes waiting for a greater value)",
        emptyLabel: "no node is waiting",
        items: stackItems(),
        input: [...values],
        current,
        inputLabel: "linked list values copied into an array",
        expected: current >= 0 ? values[current] : "",
        status: [
          { label: "current node", value: current >= 0 ? `${current}:${values[current]}` : "-" },
          { label: "stack top", value: stack.length ? `${stack.at(-1)}:${values[stack.at(-1)]}` : "empty" },
          { label: "answer", value: answerLabel() },
        ],
      },
    });
  };

  snap({
    title: text("Chuyển linked list thành array", "Copy linked list into an array"),
    line: [3, 4, 5, 6],
    note: text(
      "Linked list không truy cập index nhanh, nên ta copy value sang array để dùng stack theo index.",
      "A linked list has no fast index access, so copy node values into an array and store indices in the stack.",
    ),
  });

  snap({
    title: text("answer toàn 0, stack rỗng", "answer starts as all 0, stack is empty"),
    line: [7, 8],
    note: text(
      "0 nghĩa là node này chưa tìm thấy node lớn hơn ở bên phải.",
      "0 means this node has not found a greater node to its right yet.",
    ),
  });

  for (let i = 0; i < values.length; i++) {
    snap({
      title: text(`Đọc node ${i}: value = ${values[i]}`, `Read node ${i}: value = ${values[i]}`),
      line: 9,
      current: i,
      note: text(
        `Node hiện tại có thể là next greater cho các node nhỏ hơn đang nằm trên stack.`,
        `The current node may be the next greater value for smaller nodes waiting on the stack.`,
      ),
    });

    while (stack.length && values[stack.at(-1)] < values[i]) {
      const top = stack.at(-1);
      snap({
        title: text(`${values[top]} < ${values[i]} nên node ${top} được giải quyết`, `${values[top]} < ${values[i]}, so node ${top} is resolved`),
        line: 10,
        current: i,
        compare: top,
        note: text(
          `Vì node ${i} là node lớn hơn đầu tiên ta gặp sau node ${top}, đáp án của node ${top} chính là ${values[i]}.`,
          `Because node ${i} is the first greater node encountered after node ${top}, node ${top}'s answer is ${values[i]}.`,
        ),
      });
      const resolved = stack.pop();
      answer[resolved] = values[i];
      snap({
        title: text(`answer[${resolved}] = ${values[i]}`, `answer[${resolved}] = ${values[i]}`),
        line: 11,
        current: i,
        resolved,
        note: text(
          `Pop node ${resolved} khỏi stack vì nó đã có next greater.`,
          `Pop node ${resolved} from the stack because its next greater value is known.`,
        ),
      });
    }

    stack.push(i);
    snap({
      title: text(`Push node ${i} vào stack`, `Push node ${i} onto the stack`),
      line: 12,
      current: i,
      note: text(
        `Node ${i} chờ một node lớn hơn xuất hiện ở phía sau. Stack vẫn giảm dần theo value.`,
        `Node ${i} waits for a greater node later in the list. The stack remains decreasing by value.`,
      ),
    });
  }

  snap({
    title: text(`Return ${answerLabel()}`, `Return ${answerLabel()}`),
    line: 13,
    final: true,
    note: stack.length
      ? text(
          `Các node còn lại trong stack [${stack.join(", ")}] không có node lớn hơn ở bên phải nên giữ 0.`,
          `Nodes still in the stack [${stack.join(", ")}] have no greater node to the right, so they keep 0.`,
        )
      : text("Mọi node đều đã được giải quyết.", "Every node has been resolved."),
  });

  return { original: values, answer, steps };
}

function longestWPI(nums) {
  const prefix = [0];
  nums.forEach((h) => prefix.push(prefix.at(-1) + (h > 8 ? 1 : -1)));
  const stack = [];
  for (let i = 0; i < prefix.length; i++) if (!stack.length || prefix[i] < prefix[stack.at(-1)]) stack.push(i);
  let ans = 0;
  for (let j = prefix.length - 1; j >= 0; j--) while (stack.length && prefix[j] > prefix[stack.at(-1)]) ans = Math.max(ans, j - stack.pop());
  return ans;
}

function buildSteps1124(input) {
  const hours = parseNums(input, "hours");
  if (hours.length > 16) throw new Error("Use up to 16 days so the prefix stack stays readable.");
  const prefix = [0];
  const stack = [];
  const steps = [];
  let answer = 0;
  let phase = "prefix";

  const prefixText = () => arrText(prefix);
  const stackText = () => `[${stack.map((index) => `${index}:${prefix[index]}`).join(", ")}]`;
  const stackItems = () => stack.map((index) => ({ value: prefix[index], detail: `prefix index ${index}` }));
  const sub = () => hours.map((h, i) => `day=${i} · ${h}${h > 8 ? " tiring" : " ok"}`);
  const snap = ({ title, line, note, current = -1, compare = -1, resolved = -1, final = false }) => {
    const top = stack.length ? stack.at(-1) : null;
    steps.push({
      title,
      arr: [...hours],
      sub: sub(),
      highlight: current > 0 ? [current - 1] : current >= 0 && current < hours.length ? [current] : [],
      mark: resolved >= 0 ? [Math.max(0, resolved - 1)] : [],
      codeLines: Array.isArray(line) ? line : [line],
      vars: [
        { name: "phase", value: phase },
        { name: "prefix", value: prefixText() },
        { name: "stack", value: stackText() },
        { name: "answer", value: answer },
      ],
      note,
      final,
      stackView: {
        title: phase === "prefix" ? "Build score prefix (+1 tiring, -1 non-tiring)" : phase === "build stack" ? "Decreasing prefix minima stack" : "Resolve widest positive-score intervals",
        emptyLabel: "empty stack",
        items: stackItems(),
        input: phase === "prefix" ? [...hours] : [...prefix],
        current,
        inputLabel: phase === "prefix" ? "hours by day" : "prefix score indices",
        expected: phase === "prefix" ? (current > 0 ? hours[current - 1] : "") : (current >= 0 ? prefix[current] : ""),
        status: [
          { label: "current", value: phase === "prefix" ? (current > 0 ? `day ${current - 1}` : "-") : (current >= 0 ? `prefix ${current}:${prefix[current]}` : "-") },
          { label: "stack top", value: top == null ? "empty" : `${top}:${prefix[top]}` },
          { label: "answer", value: answer },
          { label: "check", value: top != null && current >= 0 && phase === "scan rights" ? `${prefix[current]} > ${prefix[top]}` : "-" },
        ],
      },
    });
  };

  snap({
    title: text("Dòng 3: prefix = [0]", "Line 3: prefix = [0]"),
    line: 3,
    note: text("Ngày mệt hours > 8 tính +1, ngày không mệt tính -1. Interval tốt khi prefix[j] > prefix[i].", "A tiring day hours > 8 counts +1, otherwise -1. An interval is well-performing when prefix[j] > prefix[i]."),
  });
  for (let i = 0; i < hours.length; i++) {
    const delta = hours[i] > 8 ? 1 : -1;
    prefix.push(prefix.at(-1) + delta);
    snap({
      title: text(`Dòng 4-5: day ${i}, delta=${delta}, prefix=${prefix.at(-1)}`, `Lines 4-5: day ${i}, delta=${delta}, prefix=${prefix.at(-1)}`),
      line: [4, 5],
      current: i + 1,
      note: text(`hours[${i}]=${hours[i]} ${hours[i] > 8 ? "mệt" : "không mệt"}, nên cộng ${delta}.`, `hours[${i}]=${hours[i]} is ${hours[i] > 8 ? "tiring" : "non-tiring"}, so add ${delta}.`),
    });
  }

  phase = "build stack";
  snap({
    title: text("Dòng 6: xây stack prefix giảm", "Line 6: build decreasing prefix stack"),
    line: 6,
    note: text("Chỉ prefix nhỏ kỷ lục mới đáng làm điểm bắt đầu i cho interval dài.", "Only record-low prefix values are useful start indices for long intervals."),
  });
  for (let i = 0; i < prefix.length; i++) {
    const shouldPush = !stack.length || prefix[i] < prefix[stack.at(-1)];
    if (shouldPush) stack.push(i);
    snap({
      title: text(shouldPush ? `Dòng 7-9: push prefix index ${i}` : `Dòng 7-8: không push index ${i}`, shouldPush ? `Lines 7-9: push prefix index ${i}` : `Lines 7-8: do not push index ${i}`),
      line: shouldPush ? [7, 8, 9] : [7, 8],
      current: i,
      note: text(
        shouldPush
          ? `prefix[${i}]=${prefix[i]} là mức thấp mới, có thể tạo interval tốt dài hơn về sau.`
          : `prefix[${i}]=${prefix[i]} không thấp hơn top, nên index sớm hơn/top tốt hơn cho độ dài.`,
        shouldPush
          ? `prefix[${i}]=${prefix[i]} is a new low and may make a longer interval later.`
          : `prefix[${i}]=${prefix[i]} is not lower than the top; an earlier/top index is better for width.`,
      ),
    });
  }

  phase = "scan rights";
  for (let j = prefix.length - 1; j >= 0; j--) {
    snap({
      title: text(`Dòng 11: j=${j}, prefix[j]=${prefix[j]}`, `Line 11: j=${j}, prefix[j]=${prefix[j]}`),
      line: 11,
      current: j,
      note: text("Nếu prefix[j] > prefix[i], đoạn days i..j-1 có nhiều ngày mệt hơn ngày không mệt.", "If prefix[j] > prefix[i], days i..j-1 have more tiring than non-tiring days."),
    });
    while (stack.length && prefix[j] > prefix[stack.at(-1)]) {
      const i = stack.at(-1);
      const width = j - i;
      answer = Math.max(answer, width);
      snap({
        title: text(`Dòng 12-13: interval (${i}, ${j}) dài ${width}`, `Lines 12-13: interval (${i}, ${j}) length ${width}`),
        line: [12, 13],
        current: j,
        compare: i,
        resolved: i,
        note: text(`prefix[${j}]=${prefix[j]} > prefix[${i}]=${prefix[i]}, cập nhật answer=${answer}.`, `prefix[${j}]=${prefix[j]} > prefix[${i}]=${prefix[i]}, update answer=${answer}.`),
      });
      stack.pop();
    }
  }

  snap({
    title: text(`Dòng 14: return ${answer}`, `Line 14: return ${answer}`),
    line: 14,
    final: true,
    note: text(`Longest well-performing interval có độ dài ${answer}.`, `The longest well-performing interval has length ${answer}.`),
  });

  return { original: hours, answer, steps };
}

function mctFromLeafValues(nums) {
  const stack = [Infinity];
  let cost = 0;
  nums.forEach((value) => {
    while (stack.at(-1) <= value) {
      const mid = stack.pop();
      cost += mid * Math.min(stack.at(-1), value);
    }
    stack.push(value);
  });
  while (stack.length > 2) cost += stack.pop() * stack.at(-1);
  return cost;
}

function countSubmatrices(input) {
  const mat = parseMatrix(input);
  const cols = mat[0].length;
  const heights = Array(cols).fill(0);
  let ans = 0;
  for (const row of mat) {
    for (let c = 0; c < cols; c++) heights[c] = row[c] ? heights[c] + 1 : 0;
    const stack = [];
    let rowSum = 0;
    for (let c = 0; c < cols; c++) {
      let count = 1;
      while (stack.length && stack.at(-1)[0] >= heights[c]) {
        const [h, span] = stack.pop();
        rowSum -= h * span;
        count += span;
      }
      stack.push([heights[c], count]);
      rowSum += heights[c] * count;
      ans += rowSum;
    }
  }
  return { original: mat.flat(), answer: ans, steps: genericSteps({ nums: mat.flat(), title: text("Đếm submatrix toàn 1", "Count all-ones submatrices"), answer: ans, note: text("Mỗi hàng biến thành histogram; stack tăng tính số rectangle kết thúc tại cột hiện tại.", "Each row becomes a histogram; an increasing stack counts rectangles ending at the current column.") }) };
}

function findLengthOfShortestSubarray(nums) {
  let right = nums.length - 1;
  while (right > 0 && nums[right - 1] <= nums[right]) right--;
  let ans = right;
  for (let left = 0; left < nums.length; left++) {
    if (left > 0 && nums[left - 1] > nums[left]) break;
    while (right < nums.length && nums[left] > nums[right]) right++;
    ans = Math.min(ans, right - left - 1);
  }
  return ans;
}

function mostCompetitive(nums, params = {}) {
  const k = Number(params.k ?? 2);
  const stack = [];
  nums.forEach((num, i) => {
    while (stack.length && stack.at(-1) > num && stack.length - 1 + nums.length - i >= k) stack.pop();
    if (stack.length < k) stack.push(num);
  });
  return stack;
}

function buildSteps1673(input, params = {}) {
  const nums = parseNums(input, "nums");
  const k = Number(params.k ?? 2);
  if (!Number.isInteger(k) || k < 1 || k > nums.length) throw new Error("k must be an integer from 1 to nums.length.");
  if (nums.length > 14) throw new Error("Use up to 14 numbers so the competitive stack stays readable.");
  const stack = [];
  const steps = [];
  let drop = nums.length - k;

  const stackText = () => arrText(stack);
  const sub = () => nums.map((num, index) => `i=${index} · ${num}`);
  const stackItems = () => stack.map((value, index) => ({ value, detail: `stack[${index}]` }));
  const snap = ({ title, line, note, current = -1, removed = null, final = false }) => {
    const top = stack.length ? stack.at(-1) : null;
    steps.push({
      title,
      arr: [...nums],
      sub: sub(),
      highlight: current >= 0 ? [current] : [],
      mark: [],
      codeLines: Array.isArray(line) ? line : [line],
      vars: [
        { name: "k", value: k },
        { name: "drop", value: drop },
        { name: "stack", value: stackText() },
        ...(removed != null ? [{ name: "removed", value: removed }] : []),
      ],
      note,
      final,
      stackView: {
        title: "Monotonic increasing stack (most competitive subsequence)",
        emptyLabel: "empty stack",
        items: stackItems(),
        input: [...nums],
        current,
        inputLabel: "nums scanned left to right",
        expected: current >= 0 ? nums[current] : "",
        status: [
          { label: "current num", value: current >= 0 ? nums[current] : "-" },
          { label: "top", value: top ?? "empty" },
          { label: "drop budget", value: drop },
          { label: "stack", value: stackText() },
        ],
      },
    });
  };

  snap({
    title: text(`Dòng 3-4: drop = n-k = ${drop}`, `Lines 3-4: drop = n-k = ${drop}`),
    line: [3, 4],
    note: text(
      `Ta được bỏ ${drop} phần tử để subsequence còn đúng độ dài k=${k}.`,
      `We may remove ${drop} elements so the remaining subsequence has length k=${k}.`,
    ),
  });

  for (let i = 0; i < nums.length; i++) {
    const num = nums[i];
    snap({
      title: text(`Dòng 5: xét nums[${i}] = ${num}`, `Line 5: read nums[${i}] = ${num}`),
      line: 5,
      current: i,
      note: text(
        "Nếu num nhỏ hơn đỉnh stack và vẫn còn quyền drop, đưa num lên sớm hơn sẽ tạo subsequence nhỏ hơn.",
        "If num is smaller than the stack top and we still have drop budget, placing num earlier makes the subsequence smaller.",
      ),
    });

    while (drop > 0 && stack.length && stack.at(-1) > num) {
      const top = stack.at(-1);
      snap({
        title: text(`Dòng 6: drop>0 và ${top} > ${num}`, `Line 6: drop>0 and ${top} > ${num}`),
        line: 6,
        current: i,
        note: text(
          `Có thể bỏ ${top} để ${num} đứng trước, làm kết quả cạnh tranh hơn.`,
          `We can remove ${top} so ${num} appears earlier, making the result more competitive.`,
        ),
      });
      const removed = stack.pop();
      drop -= 1;
      snap({
        title: text(`Dòng 7: pop ${removed}, drop = ${drop}`, `Line 7: pop ${removed}, drop = ${drop}`),
        line: 7,
        current: i,
        removed,
        note: text(
          `Đã dùng một quyền drop. Stack hiện là ${stackText()}.`,
          `Spent one drop. The stack is now ${stackText()}.`,
        ),
      });
    }

    stack.push(num);
    snap({
      title: text(`Dòng 8: push ${num}`, `Line 8: push ${num}`),
      line: 8,
      current: i,
      note: text(
        "Giữ num trong stack. Nếu stack dài hơn k ở cuối, ta lấy k phần tử đầu.",
        "Keep num in the stack. If the stack is longer than k at the end, take the first k values.",
      ),
    });
  }

  const answer = stack.slice(0, k);
  snap({
    title: text(`Dòng 9: return ${arrText(answer)}`, `Line 9: return ${arrText(answer)}`),
    line: 11,
    final: true,
    note: text(
      `Lấy k=${k} phần tử đầu của stack để có subsequence cạnh tranh nhất.`,
      `Take the first k=${k} stack values to get the most competitive subsequence.`,
    ),
  });

  return { original: nums, answer, steps };
}

function maxSumMinProduct(nums) {
  const prefix = [0];
  nums.forEach((num) => prefix.push(prefix.at(-1) + num));
  const stack = [];
  let best = 0;
  for (let i = 0; i <= nums.length; i++) {
    const cur = i === nums.length ? 0 : nums[i];
    while (stack.length && nums[stack.at(-1)] > cur) {
      const mid = stack.pop();
      const left = stack.length ? stack.at(-1) + 1 : 0;
      best = Math.max(best, nums[mid] * (prefix[i] - prefix[left]));
    }
    stack.push(i);
  }
  return best;
}

function subArrayRanges(nums) {
  const sum = (sign) => {
    const stack = [];
    let ans = 0;
    for (let i = 0; i <= nums.length; i++) {
      const cur = i === nums.length ? sign * Infinity : nums[i];
      while (stack.length && (sign === 1 ? nums[stack.at(-1)] < cur : nums[stack.at(-1)] > cur)) {
        const mid = stack.pop();
        const left = stack.length ? stack.at(-1) : -1;
        ans += nums[mid] * (mid - left) * (i - mid);
      }
      stack.push(i);
    }
    return ans;
  };
  return sum(1) - sum(-1);
}

function totalSteps(nums) {
  const stack = [];
  let ans = 0;
  nums.forEach((num) => {
    let days = 0;
    while (stack.length && stack.at(-1)[0] <= num) days = Math.max(days, stack.pop()[1]);
    days = stack.length ? days + 1 : 0;
    ans = Math.max(ans, days);
    stack.push([num, days]);
  });
  return ans;
}

function removeNodes(nums) {
  const stack = [];
  nums.forEach((num) => {
    while (stack.length && stack.at(-1) < num) stack.pop();
    stack.push(num);
  });
  return stack;
}

function buildSteps2289(input) {
  const nums = parseNums(input, "nums");
  if (nums.length > 14) throw new Error("Use up to 14 numbers so the days stack stays readable.");
  const stack = [];
  const steps = [];
  let answer = 0;

  const stackText = () => `[${stack.map((item) => `${item.value}:${item.days}d`).join(", ")}]`;
  const stackItems = () => stack.map((item) => ({ value: item.value, detail: `${item.days} step(s)` }));
  const sub = () => nums.map((value, index) => `i=${index} · ${value}`);
  const snap = ({ title, line, note, current = -1, compareTop = null, popped = null, days = null, final = false }) => {
    const top = stack.length ? stack.at(-1) : null;
    steps.push({
      title,
      arr: [...nums],
      sub: sub(),
      highlight: current >= 0 ? [current] : [],
      mark: final ? [] : stack.map((_, index) => index),
      codeLines: Array.isArray(line) ? line : [line],
      vars: [
        { name: "i", value: current >= 0 ? current : "-" },
        { name: "num", value: current >= 0 ? nums[current] : "-" },
        { name: "days", value: days ?? "-" },
        { name: "answer", value: answer },
        { name: "stack", value: stackText() },
        ...(popped ? [{ name: "popped", value: `${popped.value}:${popped.days}d` }] : []),
      ],
      note,
      final,
      stackView: {
        title: "Stack of survivors (value + removal step)",
        emptyLabel: "no previous survivor",
        items: stackItems(),
        input: [...nums],
        current,
        inputLabel: "scan left to right",
        expected: current >= 0 ? nums[current] : "",
        status: [
          { label: "current num", value: current >= 0 ? nums[current] : "-" },
          { label: "stack top", value: top ? `${top.value}, ${top.days} step(s)` : "empty" },
          { label: "while check", value: top && current >= 0 ? `${top.value} <= ${nums[current]}` : "-" },
          { label: "answer", value: answer },
        ],
      },
    });
  };

  snap({
    title: text("Dòng 3-4: stack rỗng, answer = 0", "Lines 3-4: empty stack, answer = 0"),
    line: [3, 4],
    note: text(
      "Mỗi phần tử trong stack là [value, days]: value này sẽ bị xóa sau bao nhiêu step, hoặc 0 nếu sống mãi tới lúc này.",
      "Each stack item is [value, days]: how many steps before this value is removed, or 0 if it survives so far.",
    ),
  });

  for (let i = 0; i < nums.length; i++) {
    let days = 0;
    snap({
      title: text(`Dòng 5-6: xét nums[${i}] = ${nums[i]}, days = 0`, `Lines 5-6: read nums[${i}] = ${nums[i]}, days = 0`),
      line: [5, 6],
      current: i,
      days,
      note: text(
        "days tạm thời là thời điểm nums[i] có thể bị xóa. Ta sẽ tăng nó dựa trên các phần tử nhỏ hơn hoặc bằng ở bên trái.",
        "days is the possible removal step for nums[i]. It will be updated from smaller-or-equal values on the left.",
      ),
    });

    while (stack.length && stack.at(-1).value <= nums[i]) {
      const top = stack.at(-1);
      snap({
        title: text(`Dòng 7: ${top.value} <= ${nums[i]} nên pop`, `Line 7: ${top.value} <= ${nums[i]}, so pop`),
        line: 7,
        current: i,
        days,
        compareTop: top,
        note: text(
          `${nums[i]} lớn hơn hoặc bằng ${top.value}, nên ${top.value} không thể là phần tử bên trái làm ${nums[i]} bị xóa. Nhưng days của nó vẫn ảnh hưởng dây chuyền.`,
          `${nums[i]} is greater than or equal to ${top.value}, so ${top.value} cannot delete ${nums[i]}. Its days still affect the chain reaction.`,
        ),
      });
      const removed = stack.pop();
      days = Math.max(days, removed.days);
      snap({
        title: text(`Dòng 8: days = max(days, ${removed.days}) = ${days}`, `Line 8: days = max(days, ${removed.days}) = ${days}`),
        line: 8,
        current: i,
        days,
        popped: removed,
        note: text(
          "Nếu phần tử bị pop chỉ biến mất sau nhiều vòng, nums[i] cũng phải chờ ít nhất lâu như vậy trước khi so được với phần tử lớn hơn bên trái.",
          "If the popped value disappears only after several rounds, nums[i] must wait at least that long before comparing with the larger value to the left.",
        ),
      });
    }

    const topAfter = stack.at(-1);
    days = stack.length ? days + 1 : 0;
    snap({
      title: text(
        stack.length ? `Dòng 9: còn ${topAfter.value} > ${nums[i]}, days = ${days}` : "Dòng 9: stack rỗng, days = 0",
        stack.length ? `Line 9: ${topAfter.value} > ${nums[i]} remains, days = ${days}` : "Line 9: stack empty, days = 0",
      ),
      line: 9,
      current: i,
      days,
      note: text(
        stack.length
          ? `${nums[i]} sẽ bị ${topAfter.value} ở bên trái xóa sau ${days} step.`
          : `${nums[i]} không có phần tử lớn hơn còn sống ở bên trái, nên nó không bị xóa.`,
        stack.length
          ? `${nums[i]} will be removed by the surviving larger left value ${topAfter.value} after ${days} step(s).`
          : `${nums[i]} has no surviving larger value to its left, so it is not removed.`,
      ),
    });

    answer = Math.max(answer, days);
    snap({
      title: text(`Dòng 10: answer = max(answer, ${days}) = ${answer}`, `Line 10: answer = max(answer, ${days}) = ${answer}`),
      line: 10,
      current: i,
      days,
      note: text(
        "answer là số step lớn nhất cần chờ trong toàn bộ mảng.",
        "answer is the largest removal step needed anywhere in the array.",
      ),
    });

    stack.push({ value: nums[i], days });
    snap({
      title: text(`Dòng 11: push [${nums[i]}, ${days}]`, `Line 11: push [${nums[i]}, ${days}]`),
      line: 11,
      current: i,
      days,
      note: text(
        `Đưa nums[${i}] vào stack cùng thời điểm bị xóa của nó.`,
        `Push nums[${i}] together with its removal step.`,
      ),
    });
  }

  snap({
    title: text(`Dòng 12: return ${answer}`, `Line 12: return ${answer}`),
    line: 12,
    final: true,
    note: text(
      `Sau ${answer} step, không còn cặp kề nhau nào có nums[i-1] > nums[i].`,
      `After ${answer} step(s), no adjacent pair remains with nums[i-1] > nums[i].`,
    ),
  });

  return { original: nums, answer, steps };
}

function buildSteps2487(input) {
  const values = parseNums(input, "head");
  if (values.length > 14) throw new Error("Use up to 14 linked-list nodes so the removal stack stays readable.");
  const stack = [];
  const steps = [];

  const stackText = () => `[${stack.join(", ")}]`;
  const stackItems = () => stack.map((value, index) => ({ value, detail: `kept position ${index}` }));
  const sub = () => values.map((value, index) => `node ${index} · ${value}`);
  const snap = ({ title, line, note, current = -1, removedValue = null, final = false }) => {
    const top = stack.length ? stack.at(-1) : null;
    steps.push({
      title,
      arr: [...values],
      sub: sub(),
      highlight: current >= 0 ? [current] : [],
      mark: [],
      codeLines: Array.isArray(line) ? line : [line],
      vars: [
        { name: "current node", value: current >= 0 ? `${current}:${values[current]}` : "-" },
        { name: "stack kept nodes", value: stackText() },
        ...(removedValue != null ? [{ name: "removed", value: removedValue }] : []),
      ],
      note,
      final,
      stackView: {
        title: "Kept nodes stack (remove smaller nodes when a bigger right node appears)",
        emptyLabel: "no kept node yet",
        items: stackItems(),
        input: [...values],
        current,
        inputLabel: "linked-list values scanned left to right",
        expected: current >= 0 ? values[current] : "",
        status: [
          { label: "current value", value: current >= 0 ? values[current] : "-" },
          { label: "stack top", value: top ?? "empty" },
          { label: "remove check", value: top != null && current >= 0 ? `${top} < ${values[current]}` : "-" },
          { label: "kept so far", value: stackText() },
        ],
      },
    });
  };

  snap({
    title: text("Dòng 3-4: stack rỗng, curr = head", "Lines 3-4: empty stack, curr = head"),
    line: [3, 4],
    note: text(
      "Stack giữ các node sẽ còn lại nếu chỉ xét prefix hiện tại. Khi gặp node lớn hơn, các node nhỏ hơn bên trái phải bị xóa.",
      "The stack stores nodes that would remain after scanning the current prefix. When a larger node appears, smaller left nodes must be removed.",
    ),
  });

  for (let i = 0; i < values.length; i++) {
    snap({
      title: text(`Dòng 5: xét node ${i}, value = ${values[i]}`, `Line 5: read node ${i}, value = ${values[i]}`),
      line: 5,
      current: i,
      note: text(
        `Nếu stack có node nhỏ hơn ${values[i]} ở đỉnh, node đó có một node lớn hơn ở bên phải nên phải xóa.`,
        `If the stack top is smaller than ${values[i]}, that top has a greater node to its right and must be removed.`,
      ),
    });

    while (stack.length && stack.at(-1) < values[i]) {
      const top = stack.at(-1);
      snap({
        title: text(`Dòng 6: ${top} < ${values[i]} nên xóa`, `Line 6: ${top} < ${values[i]}, so remove it`),
        line: 6,
        current: i,
        note: text(
          `Node value ${top} bị xóa vì node hiện tại ${values[i]} nằm bên phải và lớn hơn nó.`,
          `Node value ${top} is removed because the current node ${values[i]} is to its right and greater.`,
        ),
      });
      const removed = stack.pop();
      snap({
        title: text(`Dòng 7: pop ${removed}`, `Line 7: pop ${removed}`),
        line: 7,
        current: i,
        removedValue: removed,
        note: text(
          `Sau khi pop, tiếp tục kiểm tra đỉnh mới vì ${values[i]} cũng có thể xóa nhiều node liên tiếp.`,
          `After popping, keep checking the new top because ${values[i]} may remove several nodes in a row.`,
        ),
      });
    }

    const topAfter = stack.at(-1);
    snap({
      title: text(
        topAfter == null ? "Dòng 6: dừng while vì stack rỗng" : `Dòng 6: dừng while vì ${topAfter} >= ${values[i]}`,
        topAfter == null ? "Line 6: stop while because stack is empty" : `Line 6: stop while because ${topAfter} >= ${values[i]}`,
      ),
      line: 6,
      current: i,
      note: text(
        topAfter == null
          ? "Không còn node bên trái nào nhỏ hơn node hiện tại."
          : `Node ${topAfter} không bị xóa bởi ${values[i]} vì nó không nhỏ hơn node hiện tại.`,
        topAfter == null
          ? "No left node smaller than the current node remains."
          : `Node ${topAfter} is not removed by ${values[i]} because it is not smaller than the current node.`,
      ),
    });

    stack.push(values[i]);
    snap({
      title: text(`Dòng 8-9: push ${values[i]} rồi curr = curr.next`, `Lines 8-9: push ${values[i]}, then curr = curr.next`),
      line: [8, 9],
      current: i,
      note: text(
        `Giữ node ${values[i]} lại cho tới khi có node lớn hơn ở bên phải xuất hiện.`,
        `Keep node ${values[i]} unless a greater node appears to its right later.`,
      ),
    });
  }

  snap({
    title: text(`Dòng 10-16: nối lại list và return ${stackText()}`, `Lines 10-16: rebuild the list and return ${stackText()}`),
    line: [10, 11, 12, 13, 14, 15, 16],
    final: true,
    note: text(
      "Các value còn trong stack chính là linked list sau khi xóa node có node lớn hơn bên phải.",
      "Values left in the stack are the linked list after removing nodes that have a greater node to their right.",
    ),
  });

  return { original: values, answer: [...stack], steps };
}

function beautifulTowers(nums) {
  const n = nums.length;
  const calc = (arr) => {
    const res = Array(n).fill(0), stack = [];
    let sum = 0;
    for (let i = 0; i < n; i++) {
      let count = 1;
      while (stack.length && stack.at(-1)[0] > arr[i]) {
        const [h, c] = stack.pop();
        sum -= h * c;
        count += c;
      }
      stack.push([arr[i], count]);
      sum += arr[i] * count;
      res[i] = sum;
    }
    return res;
  };
  const left = calc(nums), right = calc([...nums].reverse()).reverse();
  return Math.max(...nums.map((height, i) => left[i] + right[i] - height));
}

function maxChunksII(nums) {
  const stack = [];
  nums.forEach((num) => {
    let mx = num;
    while (stack.length && stack.at(-1) > num) mx = Math.max(mx, stack.pop());
    stack.push(mx);
  });
  return stack.length;
}

function buildSteps768(input) {
  const nums = parseNums(input, "arr");
  if (nums.length > 16) throw new Error("Use up to 16 values so the chunk stack stays readable.");
  const stack = [];
  const steps = [];

  const stackText = () => arrText(stack);
  const stackItems = () => stack.map((value, index) => ({ value, detail: `chunk ${index + 1} max` }));
  const sub = () => nums.map((value, index) => `i=${index} · ${value}`);
  const snap = ({ title, line, note, current = -1, mx = null, removed = null, final = false }) => {
    steps.push({
      title,
      arr: [...nums],
      sub: sub(),
      highlight: current >= 0 ? [current] : [],
      mark: [],
      codeLines: Array.isArray(line) ? line : [line],
      vars: [
        { name: "mx", value: mx ?? "-" },
        { name: "stack chunk maxes", value: stackText() },
        ...(removed != null ? [{ name: "merged popped max", value: removed }] : []),
      ],
      note,
      final,
      stackView: {
        title: "Chunk stack (each item is a chunk maximum)",
        emptyLabel: "no chunk yet",
        items: stackItems(),
        input: [...nums],
        current,
        inputLabel: "arr scanned left to right",
        expected: current >= 0 ? nums[current] : "",
        status: [
          { label: "current", value: current >= 0 ? nums[current] : "-" },
          { label: "top chunk max", value: stack.length ? stack.at(-1) : "empty" },
          { label: "chunks", value: stack.length },
          { label: "mx being merged", value: mx ?? "-" },
        ],
      },
    });
  };

  snap({
    title: text("Dòng 3: stack chunk rỗng", "Line 3: empty chunk stack"),
    line: 3,
    note: text("Với duplicate, mỗi stack item là max của một chunk đã dựng.", "With duplicates, each stack item is the maximum of one chunk built so far."),
  });

  for (let i = 0; i < nums.length; i++) {
    let mx = nums[i];
    snap({
      title: text(`Dòng 4-5: xét arr[${i}] = ${nums[i]}, mx=${mx}`, `Lines 4-5: read arr[${i}] = ${nums[i]}, mx=${mx}`),
      line: [4, 5],
      current: i,
      mx,
      note: text("Tạm xem giá trị hiện tại bắt đầu một chunk mới.", "Temporarily treat the current value as the start of a new chunk."),
    });
    while (stack.length && stack.at(-1) > nums[i]) {
      const removed = stack.pop();
      mx = Math.max(mx, removed);
      snap({
        title: text(`Dòng 6-7: pop chunk max ${removed}, mx=${mx}`, `Lines 6-7: pop chunk max ${removed}, mx=${mx}`),
        line: [6, 7],
        current: i,
        mx,
        removed,
        note: text(`Vì chunk trước có max ${removed} > ${nums[i]}, current không thể tách riêng; phải merge chunk lại.`, `Because the previous chunk max ${removed} > ${nums[i]}, current cannot be separated; merge the chunks.`),
      });
    }
    stack.push(mx);
    snap({
      title: text(`Dòng 8: push merged max ${mx}`, `Line 8: push merged max ${mx}`),
      line: 8,
      current: i,
      mx,
      note: text(`Stack hiện có ${stack.length} chunk, mỗi chunk đại diện bằng max của nó.`, `The stack now has ${stack.length} chunk(s), each represented by its maximum.`),
    });
  }

  snap({
    title: text(`Dòng 9: return ${stack.length}`, `Line 9: return ${stack.length}`),
    line: 9,
    final: true,
    note: text(`Số chunk tối đa là số item còn trong stack: ${stack.length}.`, `The maximum chunk count is the number of items left in the stack: ${stack.length}.`),
  });

  return { original: nums, answer: stack.length, steps };
}

function oddEvenJump(nums) {
  const n = nums.length;
  const next = (order) => {
    const ans = Array(n).fill(-1), stack = [];
    order.forEach((i) => {
      while (stack.length && i > stack.at(-1)) ans[stack.pop()] = i;
      stack.push(i);
    });
    return ans;
  };
  const oddNext = next([...Array(n).keys()].sort((a, b) => nums[a] - nums[b] || a - b));
  const evenNext = next([...Array(n).keys()].sort((a, b) => nums[b] - nums[a] || a - b));
  const odd = Array(n).fill(false), even = Array(n).fill(false);
  odd[n - 1] = even[n - 1] = true;
  for (let i = n - 2; i >= 0; i--) {
    if (oddNext[i] !== -1) odd[i] = even[oddNext[i]];
    if (evenNext[i] !== -1) even[i] = odd[evenNext[i]];
  }
  return odd.filter(Boolean).length;
}

function buildSteps975(input) {
  const nums = parseNums(input, "arr");
  const n = nums.length;
  if (n < 1 || n > 9) throw new Error("Use 1 to 9 integers for this visualization.");
  const oddNext = Array(n).fill(-1);
  const evenNext = Array(n).fill(-1);
  const oddGood = Array(n).fill(false);
  const evenGood = Array(n).fill(false);
  const oddKnown = Array(n).fill(false);
  const evenKnown = Array(n).fill(false);
  const steps = [];
  const stages = [
    { vi: "1. Odd next", en: "1. Odd next" },
    { vi: "2. Even next", en: "2. Even next" },
    { vi: "3. DP từ phải", en: "3. DP from right" },
    { vi: "4. Đếm start", en: "4. Count starts" },
  ];
  const bits = (index) => index < 0 ? "—" : `${index}:${nums[index]}`;
  const snapshot = ({ phase, line, jumpType = null, order = [], stack = [], current = -1, popped = -1, action = "", final = false, answer = null, title, note }) => {
    const nextForType = jumpType === "odd" ? oddNext : jumpType === "even" ? evenNext : [];
    const stageIndex = ["odd-call", "odd-init", "odd-order", "odd-while", "odd-link", "odd-push", "odd-return", "odd-ready"].includes(phase) ? 0
      : ["even-call", "even-init", "even-order", "even-while", "even-link", "even-push", "even-return", "even-ready"].includes(phase) ? 1
        : ["dp-init", "terminal", "dp-loop", "odd-dp", "even-dp"].includes(phase) ? 2 : 3;
    steps.push({
      title,
      note,
      final,
      arr: [...nums],
      sub: nums.map((_, index) => index),
      highlight: current >= 0 ? [current] : [],
      mark: answer == null ? [] : oddGood.map((good, index) => good ? index : -1).filter((index) => index >= 0),
      codeLines: [line],
      vars: [
        { name: "current", value: bits(current) },
        { name: "stack", value: `[${stack.map(bits).join(", ")}]` },
        { name: "odd next", value: `[${oddNext.join(", ")}]` },
        { name: "even next", value: `[${evenNext.join(", ")}]` },
      ],
      oddEven975View: {
        nums: [...nums], oddNext: [...oddNext], evenNext: [...evenNext], oddGood: [...oddGood], evenGood: [...evenGood], oddKnown: [...oddKnown], evenKnown: [...evenKnown],
        stages, stageIndex, phase, jumpType, order: [...order], stack: [...stack], current, popped, action, answer,
        nextForType: [...nextForType],
      },
    });
  };

  snapshot({ phase: "setup", line: 1, title: text("Tạo lớp Solution", "Create the Solution class"), note: text("Bài toán cần đếm các index có thể tới cuối mảng khi jump đầu tiên là odd jump.", "The task is to count indices that can reach the end when the first jump is odd.") });
  snapshot({ phase: "setup", line: 2, title: text(`Nhận arr có ${n} phần tử`, `Receive arr with ${n} values`), note: text("Mỗi index vừa có một trạng thái odd vừa có một trạng thái even, vì lượt jump kế tiếp thay đổi.", "Each index has both an odd and an even state because the next jump type alternates.") });
  snapshot({ phase: "setup", line: 3, title: text(`n = ${n}`, `n = ${n}`), note: text("Odd jump chọn giá trị nhỏ nhất ≥ hiện tại; even jump chọn giá trị lớn nhất ≤ hiện tại. Nếu bằng nhau, chọn index nhỏ nhất.", "Odd jump chooses the smallest value ≥ current; even jump chooses the largest value ≤ current. Ties use the smallest index.") });

  const makeNext = (jumpType, order, target, callLine) => {
    const name = jumpType === "odd" ? "Odd" : "Even";
    const stack = [];
    snapshot({ phase: `${jumpType}-call`, line: 4, jumpType, order, stack, title: text(`${name}: gọi make_next`, `${name}: call make_next`), note: text("Dùng thứ tự sort để stack nối mỗi index với index bên phải hợp lệ gần nhất.", "Use a sorted order so the stack links each index to the nearest valid index on its right.") });
    snapshot({ phase: `${jumpType}-init`, line: 5, jumpType, order, stack, title: text(`${name}: nxt = [-1] × n, stack = []`, `${name}: nxt = [-1] × n, stack = []`), note: text("-1 nghĩa là chưa có điểm đến hợp lệ.", "-1 means that no valid destination has been found yet.") });
    for (const index of order) {
      snapshot({ phase: `${jumpType}-order`, line: 6, jumpType, order, stack, current: index, title: text(`${name}: xét index ${index} (value ${nums[index]})`, `${name}: inspect index ${index} (value ${nums[index]})`), note: text("Order đã sort theo value, rồi index, để bảo đảm đúng luật chọn jump.", "The order is sorted by value then index, which enforces this jump rule.") });
      while (stack.length) {
        const top = stack.at(-1);
        const willLink = index > top;
        snapshot({ phase: `${jumpType}-while`, line: 7, jumpType, order, stack, current: index, action: willLink ? `${index} > ${top}` : `${index} ≤ ${top}`, title: text(willLink ? `${index} ở bên phải ${top} → nối` : `${index} không ở bên phải ${top} → dừng pop`, willLink ? `${index} is right of ${top} → link` : `${index} is not right of ${top} → stop popping`), note: text(willLink ? "Index hiện tại là điểm đến đầu tiên hợp lệ của đỉnh stack." : "Không thể dùng index hiện tại để nối đỉnh stack.", willLink ? "The current index is the first valid destination for the stack top." : "The current index cannot link the stack top.") });
        if (!willLink) break;
        const from = stack.pop();
        target[from] = index;
        snapshot({ phase: `${jumpType}-link`, line: 8, jumpType, order, stack, current: index, popped: from, action: `${from} → ${index}`, title: text(`${name} next[${from}] = ${index}`, `${name} next[${from}] = ${index}`), note: text(`Từ index ${from} (value ${nums[from]}) sẽ nhảy đến ${index} (value ${nums[index]}).`, `Index ${from} (value ${nums[from]}) jumps to ${index} (value ${nums[index]}).`) });
      }
      stack.push(index);
      snapshot({ phase: `${jumpType}-push`, line: 9, jumpType, order, stack, current: index, title: text(`push ${index} vào stack`, `push ${index} onto stack`), note: text("Chờ một index lớn hơn xuất hiện ở bên phải để hoàn tất next jump.", "Wait for a larger index on the right to complete this next jump.") });
    }
    snapshot({ phase: `${jumpType}-return`, line: 10, jumpType, order, stack, title: text(`return ${name.toLowerCase()} next`, `return ${name.toLowerCase()} next`), note: text("Các index còn trên stack không có điểm đến hợp lệ.", "Indices left in the stack have no valid destination.") });
    snapshot({ phase: `${jumpType}-ready`, line: callLine, jumpType, order, stack, title: text(`${name} next đã sẵn sàng`, `${name} next is ready`), note: text(`next = [${target.join(", ")}].`, `next = [${target.join(", ")}].`) });
  };

  const oddOrder = Array.from({ length: n }, (_, index) => index).sort((left, right) => nums[left] - nums[right] || left - right);
  makeNext("odd", oddOrder, oddNext, 11);
  const evenOrder = Array.from({ length: n }, (_, index) => index).sort((left, right) => nums[right] - nums[left] || left - right);
  makeNext("even", evenOrder, evenNext, 12);

  snapshot({ phase: "dp-init", line: 13, title: text("Khởi tạo odd = False", "Initialize odd = False"), note: text("odd[i] nghĩa là bắt đầu tại i bằng odd jump có thể tới cuối.", "odd[i] means starting at i with an odd jump can reach the end.") });
  snapshot({ phase: "dp-init", line: 14, title: text("Khởi tạo even = False", "Initialize even = False"), note: text("even[i] lưu khả năng tới cuối khi lượt jump tiếp theo là even.", "even[i] stores whether the end is reachable when the next jump is even.") });
  oddGood[n - 1] = true;
  evenGood[n - 1] = true;
  oddKnown[n - 1] = true;
  evenKnown[n - 1] = true;
  snapshot({ phase: "terminal", line: 15, current: n - 1, title: text(`Index cuối ${n - 1} luôn tốt`, `Last index ${n - 1} is always good`), note: text("Đã đứng ở cuối mảng nên không cần nhảy nữa.", "Already at the end, so no jump is needed.") });
  for (let index = n - 2; index >= 0; index--) {
    snapshot({ phase: "dp-loop", line: 16, current: index, title: text(`DP tại index ${index}`, `DP at index ${index}`), note: text("Tính từ phải sang trái vì mọi điểm đến đều nằm bên phải.", "Compute right-to-left because every destination lies to the right.") });
    oddGood[index] = oddNext[index] !== -1 && evenGood[oddNext[index]];
    oddKnown[index] = true;
    snapshot({ phase: "odd-dp", line: 17, current: index, jumpType: "odd", action: oddNext[index] === -1 ? "no odd next" : `odd[${index}] = even[${oddNext[index]}]`, title: text(`odd[${index}] = ${oddGood[index]}`, `odd[${index}] = ${oddGood[index]}`), note: text(oddNext[index] === -1 ? "Không có odd jump hợp lệ." : `Odd jump đi đến ${oddNext[index]}, sau đó cần even[${oddNext[index]}] = ${evenGood[oddNext[index]]}.`, oddNext[index] === -1 ? "There is no valid odd jump." : `The odd jump goes to ${oddNext[index]}, then requires even[${oddNext[index]}] = ${evenGood[oddNext[index]]}.`) });
    evenGood[index] = evenNext[index] !== -1 && oddGood[evenNext[index]];
    evenKnown[index] = true;
    snapshot({ phase: "even-dp", line: 18, current: index, jumpType: "even", action: evenNext[index] === -1 ? "no even next" : `even[${index}] = odd[${evenNext[index]}]`, title: text(`even[${index}] = ${evenGood[index]}`, `even[${index}] = ${evenGood[index]}`), note: text(evenNext[index] === -1 ? "Không có even jump hợp lệ." : `Even jump đi đến ${evenNext[index]}, sau đó cần odd[${evenNext[index]}] = ${oddGood[evenNext[index]]}.`, evenNext[index] === -1 ? "There is no valid even jump." : `The even jump goes to ${evenNext[index]}, then requires odd[${evenNext[index]}] = ${oddGood[evenNext[index]]}.`) });
  }
  const answer = oddGood.filter(Boolean).length;
  snapshot({ phase: "done", line: 19, final: true, answer, title: text(`Có ${answer} start index tốt`, `${answer} good start indices`), note: text(`Chỉ các index có odd[i]=True mới có thể bắt đầu bằng odd jump và đi tới cuối.`, `Only indices with odd[i]=True can start with an odd jump and reach the end.`) });
  return { original: [...nums], answer, steps };
}

function minIncrementsTarget(nums) {
  let ans = nums[0] || 0;
  for (let i = 1; i < nums.length; i++) if (nums[i] > nums[i - 1]) ans += nums[i] - nums[i - 1];
  return ans;
}

function buildSteps1526(input) {
  const target = parseNums(input, "target");
  const n = target.length;
  if (n < 1 || n > 10 || target.some((value) => value < 0 || value > 12)) {
    throw new Error("Use 1 to 10 integers from 0 to 12 for this visualization.");
  }
  const contributions = Array(n).fill(null);
  const operationPlan = [];
  for (let start = 0; start < n; start++) {
    const previousHeight = start === 0 ? 0 : target[start - 1];
    for (let level = previousHeight + 1; level <= target[start]; level++) {
      let end = start;
      while (end + 1 < n && target[end + 1] >= level) end += 1;
      operationPlan.push({ start, end, level });
    }
  }
  const steps = [];
  let answer = 0;

  const snapshot = ({ phase, line, current = -1, previous = 0, delta = 0, action = "", final = false, title, note }) => {
    const phaseIndex = phase === "setup" ? 0 : ["loop", "check"].includes(phase) ? 1 : ["init", "add"].includes(phase) ? 2 : 3;
    steps.push({
      title,
      note,
      final,
      arr: [...target],
      sub: target.map((_, index) => `index ${index}`),
      highlight: current >= 0 ? [current] : [],
      mark: contributions.map((value, index) => value != null && index !== current ? index : -1).filter((index) => index >= 0),
      codeLines: [line],
      vars: [
        { name: "i", value: current >= 0 ? current : "—" },
        { name: "previous", value: current >= 0 ? previous : "—" },
        { name: "delta", value: current >= 0 ? delta : "—" },
        { name: "answer", value: answer },
      ],
      minIncrements1526View: {
        target: [...target], contributions: [...contributions], answer,
        phase, phaseIndex, current, previous, delta, action,
        operations: operationPlan.map((operation, index) => ({
          ...operation,
          index,
          known: contributions[operation.start] != null,
          active: operation.start === current && contributions[operation.start] != null,
        })),
      },
    });
  };

  snapshot({ phase: "setup", line: 1, title: text("Tạo lớp Solution", "Create the Solution class"), note: text("Mỗi operation chọn một subarray rồi tăng tất cả phần tử của nó thêm 1.", "Each operation chooses a subarray and increments every element in it by 1.") });
  snapshot({ phase: "setup", line: 2, title: text(`Nhận target có ${n} phần tử`, `Receive target with ${n} values`), note: text("Ta xây target từ mảng toàn số 0 và đếm số operation ít nhất.", "Build target from an all-zero array and count the fewest operations.") });
  answer = target[0];
  contributions[0] = target[0];
  snapshot({ phase: "init", line: 3, current: 0, previous: 0, delta: target[0], action: `answer = ${target[0]}`, title: text(`answer = target[0] = ${target[0]}`, `answer = target[0] = ${target[0]}`), note: text(`Cần ${target[0]} layer operation mới để nâng phần tử đầu từ 0 lên ${target[0]}.`, `Need ${target[0]} new operation layers to raise the first value from 0 to ${target[0]}.`) });

  for (let current = 1; current < n; current++) {
    const previous = target[current - 1];
    const delta = target[current] - previous;
    snapshot({ phase: "loop", line: 4, current, previous, delta, action: `i = ${current}`, title: text(`Xét target[${current}] = ${target[current]}`, `Inspect target[${current}] = ${target[current]}`), note: text("Các layer đang có có thể tiếp tục phủ index này; chỉ chiều cao vượt previous mới cần operation mới.", "Existing layers can continue through this index; only height above previous needs new operations.") });
    const isRise = target[current] > previous;
    if (!isRise) contributions[current] = 0;
    snapshot({ phase: "check", line: 5, current, previous, delta, action: `${target[current]} > ${previous} is ${isRise}`, title: text(isRise ? `${target[current]} > ${previous} → có rise` : `${target[current]} ≤ ${previous} → không thêm layer`, isRise ? `${target[current]} > ${previous} → a rise` : `${target[current]} ≤ ${previous} → no new layer`), note: text(isRise ? `Thiếu ${delta} layer ở index ${current}.` : "Các operation đã mở trước đó đủ để tạo chiều cao hiện tại; layer dư có thể kết thúc tại index trước.", isRise ? `${delta} new layers are missing at index ${current}.` : "Earlier operations already cover this height; extra layers can end at the previous index.") });
    if (isRise) {
      answer += delta;
      contributions[current] = delta;
      snapshot({ phase: "add", line: 6, current, previous, delta, action: `+${delta}`, title: text(`answer += ${delta} → ${answer}`, `answer += ${delta} → ${answer}`), note: text(`Bắt đầu ${delta} operation subarray mới tại index ${current}; chúng có thể kéo dài sang phải khi cần.`, `Start ${delta} new subarray operations at index ${current}; they can extend right when needed.`) });
    }
  }

  const last = n - 1;
  snapshot({ phase: "done", line: 7, current: last, previous: last > 0 ? target[last - 1] : 0, delta: last > 0 ? target[last] - target[last - 1] : target[0], final: true, title: text(`return ${answer}`, `return ${answer}`), note: text("Tổng mọi positive rise (kể cả target[0] so với 0) là số operation tối thiểu.", "The sum of all positive rises, including target[0] above 0, is the minimum number of operations.") });
  return { original: [...target], answer, steps };
}

function carFleetII(input) {
  const cars = parsePairs(input, "cars");
  const ans = Array(cars.length).fill(-1), stack = [];
  for (let i = cars.length - 1; i >= 0; i--) {
    const [p, s] = cars[i];
    while (stack.length) {
      const j = stack.at(-1);
      const [p2, s2] = cars[j];
      const t = (p2 - p) / (s - s2);
      if (s <= s2 || (ans[j] > 0 && t >= ans[j])) stack.pop();
      else break;
    }
    if (stack.length) {
      const j = stack.at(-1);
      ans[i] = (cars[j][0] - p) / (s - cars[j][1]);
    }
    stack.push(i);
  }
  return ans.map((v) => v < 0 ? -1 : Number(v.toFixed(5)));
}

function buildSteps1776(input) {
  const cars = parsePairs(input, "cars");
  const n = cars.length;
  if (n < 1 || n > 7 || cars.some(([position, speed], index) => position < 0 || speed < 1 || (index > 0 && position <= cars[index - 1][0]))) {
    throw new Error("Use 1 to 7 cars as position,speed with strictly increasing non-negative positions and positive speeds.");
  }
  const answer = Array(n).fill(-1);
  const resolved = Array(n).fill(false);
  const stack = [];
  const steps = [];
  const timeText = (value) => value < 0 || !Number.isFinite(value) ? "—" : Number(value.toFixed(3)).toString();

  const snapshot = ({ phase, line, current = -1, candidate = -1, potential = -1, reason = "", final = false, title, note }) => {
    const phaseIndex = ["setup", "init"].includes(phase) ? 0 : ["scan", "candidate", "speed-check", "pop-speed", "time", "time-check", "pop-time", "break", "collision", "push"].includes(phase) ? 1 : 2;
    steps.push({
      title,
      note,
      final,
      arr: cars.map(([position]) => position),
      sub: cars.map(([position, speed], index) => `car ${index} · p=${position} · v=${speed}`),
      highlight: [current, candidate].filter((index) => index >= 0),
      mark: resolved.map((known, index) => known ? index : -1).filter((index) => index >= 0),
      codeLines: [line],
      vars: [
        { name: "i", value: current >= 0 ? `car ${current}` : "—" },
        { name: "stack", value: `[${stack.map((index) => `C${index}`).join(", ")}]` },
        { name: "collision", value: `[${answer.map(timeText).join(", ")}]` },
      ],
      carFleet1776View: {
        cars: cars.map((car) => [...car]), answer: [...answer], resolved: [...resolved], stack: [...stack],
        phase, phaseIndex, current, candidate, potential, reason,
      },
    });
  };

  snapshot({ phase: "setup", line: 1, title: text("Tạo lớp Solution", "Create the Solution class"), note: text("Với mỗi xe, tìm thời điểm nó đụng fleet đầu tiên phía trước; không va chạm thì trả về −1.", "For each car, find when it hits the first fleet ahead; return −1 if it never collides.") });
  snapshot({ phase: "setup", line: 2, title: text(`Nhận ${n} xe theo position tăng dần`, `Receive ${n} cars in increasing position order`), note: text("Ta quét từ phải sang trái để collision time của các xe phía trước đã biết trước khi xét xe hiện tại.", "Scan right-to-left so collision times of front cars are known before processing the current car.") });
  snapshot({ phase: "init", line: 3, title: text(`n = ${n}`, `n = ${n}`), note: text("Index lớn hơn nghĩa là xe nằm xa hơn về phía trước trên đường.", "A larger index means a car is farther ahead on the road.") });
  snapshot({ phase: "init", line: 4, title: text("answer = [−1] × n", "answer = [−1] × n"), note: text("−1 là giá trị tạm thời: chưa biết hoặc không có collision.", "−1 is the temporary value for unknown or no collision.") });
  snapshot({ phase: "init", line: 5, title: text("stack = []", "stack = []"), note: text("Stack giữ những fleet phía trước vẫn có thể là collision đầu tiên của xe bên trái.", "The stack keeps front fleets that can still be the first collision for a car on the left.") });

  for (let current = n - 1; current >= 0; current--) {
    const [position, speed] = cars[current];
    snapshot({ phase: "scan", line: 6, current, title: text(`Quét car ${current} từ phải sang trái`, `Scan car ${current} from right to left`), note: text(`car ${current}: position ${position}, speed ${speed}.`, `car ${current}: position ${position}, speed ${speed}.`) });
    snapshot({ phase: "scan", line: 7, current, title: text(`position = ${position}, speed = ${speed}`, `position = ${position}, speed = ${speed}`), note: text("Chỉ xe hiện tại nhanh hơn fleet phía trước mới có thể bắt kịp nó.", "The current car must be faster than a front fleet to catch it.") });
    let handled = false;
    while (stack.length) {
      snapshot({ phase: "candidate", line: 8, current, candidate: stack.at(-1), title: text("Stack không rỗng → kiểm tra candidate", "Stack is non-empty → inspect candidate"), note: text("Đỉnh stack là fleet phía trước gần nhất còn có thể dùng.", "The stack top is the nearest remaining usable fleet ahead.") });
      const candidate = stack.at(-1);
      snapshot({ phase: "candidate", line: 9, current, candidate, title: text(`j = stack[-1] = car ${candidate}`, `j = stack[-1] = car ${candidate}`), note: text(`Candidate có position ${cars[candidate][0]}, speed ${cars[candidate][1]}.`, `The candidate has position ${cars[candidate][0]}, speed ${cars[candidate][1]}.`) });
      if (speed <= cars[candidate][1]) {
        snapshot({ phase: "speed-check", line: 10, current, candidate, reason: "too-slow", title: text(`${speed} ≤ ${cars[candidate][1]} → không thể bắt kịp`, `${speed} ≤ ${cars[candidate][1]} → cannot catch`), note: text("Xe hiện tại không nhanh hơn candidate; candidate không thể là collision của xe này hoặc xe nào xa hơn bên trái có tốc độ không phù hợp.", "The current car is not faster than the candidate, so this candidate cannot be its collision target.") });
        stack.pop();
        snapshot({ phase: "pop-speed", line: 11, current, candidate, reason: "too-slow", title: text(`pop car ${candidate}`, `pop car ${candidate}`), note: text("Bỏ candidate và thử fleet chậm hơn / xa hơn kế tiếp trên stack.", "Discard the candidate and try the next slower or farther fleet on the stack.") });
        snapshot({ phase: "pop-speed", line: 12, current, candidate, reason: "continue", title: text("continue while", "continue while"), note: text("Quay lại kiểm tra đỉnh stack mới.", "Go back to inspect the new stack top.") });
        continue;
      }
      const potential = (cars[candidate][0] - position) / (speed - cars[candidate][1]);
      snapshot({ phase: "time", line: 13, current, candidate, potential, title: text(`t = ${timeText(potential)}`, `t = ${timeText(potential)}`), note: text(`Nếu candidate giữ speed hiện tại, car ${current} sẽ bắt kịp sau ${timeText(potential)} đơn vị thời gian.`, `If the candidate keeps its speed, car ${current} catches it after ${timeText(potential)} time units.`) });
      const candidateCrashesFirst = answer[candidate] > 0 && potential >= answer[candidate];
      snapshot({ phase: "time-check", line: 14, current, candidate, potential, reason: candidateCrashesFirst ? "candidate-collides-first" : "valid", title: text(candidateCrashesFirst ? `${timeText(potential)} ≥ collision[j] ${timeText(answer[candidate])} → pop` : "Candidate vẫn còn trước khi ta chạm nó", candidateCrashesFirst ? `${timeText(potential)} ≥ collision[j] ${timeText(answer[candidate])} → pop` : "The candidate still exists when we reach it"), note: text(candidateCrashesFirst ? `car ${candidate} đã đụng fleet khác tại t=${timeText(answer[candidate])}, trước hoặc đúng lúc car ${current} tới; cần bỏ nó để tìm fleet sau va chạm.` : "Thời điểm bắt kịp xảy ra trước collision của candidate (hoặc candidate không bao giờ va chạm), nên đây là fleet đầu tiên hợp lệ.", candidateCrashesFirst ? `car ${candidate} collides with another fleet at t=${timeText(answer[candidate])}, before or when car ${current} arrives; discard it to find the post-collision fleet.` : "Catch-up happens before the candidate's own collision (or it never collides), so this is the first valid fleet.") });
      if (candidateCrashesFirst) {
        stack.pop();
        snapshot({ phase: "pop-time", line: 15, current, candidate, potential, reason: "candidate-collides-first", title: text(`pop car ${candidate}`, `pop car ${candidate}`), note: text("Candidate sẽ đổi thành fleet khác quá sớm, nên không còn là đích va chạm trực tiếp.", "The candidate joins another fleet too early, so it is no longer the direct collision target.") });
        snapshot({ phase: "pop-time", line: 16, current, candidate, potential, reason: "continue", title: text("continue while", "continue while"), note: text("Tìm candidate kế tiếp phía trước.", "Find the next candidate ahead.") });
        continue;
      }
      snapshot({ phase: "break", line: 17, current, candidate, potential, reason: "valid", title: text("break: tìm được collision đầu tiên", "break: first collision found"), note: text("Đỉnh stack hiện tại là fleet đầu tiên mà car hiện tại thực sự đụng.", "The current stack top is the first fleet the current car actually collides with.") });
      handled = true;
      break;
    }
    if (stack.length) {
      const candidate = stack.at(-1);
      snapshot({ phase: "collision", line: 18, current, candidate, title: text("Stack còn candidate", "A candidate remains on the stack"), note: text("Tính collision time với candidate này.", "Compute the collision time with this candidate.") });
      snapshot({ phase: "collision", line: 19, current, candidate, title: text(`j = car ${candidate}`, `j = car ${candidate}`), note: text("Dùng tốc độ và position của hai xe / fleet này.", "Use the positions and speeds of these two cars/fleets.") });
      const collisionTime = (cars[candidate][0] - position) / (speed - cars[candidate][1]);
      answer[current] = Number(collisionTime.toFixed(5));
      resolved[current] = true;
      snapshot({ phase: "collision", line: 20, current, candidate, potential: collisionTime, reason: "collision", title: text(`answer[${current}] = ${timeText(collisionTime)}`, `answer[${current}] = ${timeText(collisionTime)}`), note: text(`car ${current} sẽ đụng fleet có car ${candidate} ở t=${timeText(collisionTime)}.`, `car ${current} hits the fleet containing car ${candidate} at t=${timeText(collisionTime)}.`) });
    } else {
      resolved[current] = true;
    }
    stack.push(current);
    snapshot({ phase: "push", line: 21, current, candidate: handled ? stack.at(-2) : -1, title: text(`push car ${current} vào stack`, `push car ${current} onto stack`), note: text(answer[current] < 0 ? "Không có fleet chậm hơn hợp lệ phía trước, nên collision time là −1." : "Xe / fleet hiện tại trở thành candidate cho các xe phía sau bên trái.", answer[current] < 0 ? "No valid slower fleet remains ahead, so collision time is −1." : "This car/fleet now becomes a candidate for cars farther left.") });
  }

  snapshot({ phase: "done", line: 22, final: true, title: text("return answer", "return answer"), note: text("Mỗi answer[i] là thời điểm car i va chạm fleet đầu tiên phía trước, hoặc −1 nếu không va chạm.", "Each answer[i] is when car i collides with the first front fleet, or −1 if it never collides.") });
  return { original: cars.flat(), answer: [...answer], steps };
}

function maximumScore(nums, params = {}) {
  const k = Number(params.k ?? 3);
  let left = k, right = k, minVal = nums[k], ans = nums[k];
  while (left > 0 || right < nums.length - 1) {
    if (left === 0 || (right < nums.length - 1 && nums[right + 1] > nums[left - 1])) right++;
    else left--;
    minVal = Math.min(minVal, nums[left], nums[right]);
    ans = Math.max(ans, minVal * (right - left + 1));
  }
  return ans;
}

function canSeePersonsCount(nums) {
  const ans = Array(nums.length).fill(0), stack = [];
  for (let i = nums.length - 1; i >= 0; i--) {
    while (stack.length && nums[i] > stack.at(-1)) {
      ans[i]++;
      stack.pop();
    }
    if (stack.length) ans[i]++;
    stack.push(nums[i]);
  }
  return ans;
}

function buildSteps1944(input) {
  const heights = parseNums(input, "heights");
  if (heights.length > 12) throw new Error("Use at most 12 people so the queue stays readable.");
  const n = heights.length;
  const ans = Array(n).fill(0);
  const steps = [];

  const stackText = (st) => st.length ? `[${st.map((index) => `${index}:${heights[index]}`).join(", ")}]` : "[]";
  const ansText = () => `[${ans.join(", ")}]`;
  const makeSub = (cur, visible = []) =>
    heights.map((_, idx) => {
      if (idx === cur) return `i=${idx} ← current`;
      if (visible.includes(idx)) return `i=${idx} · visible now`;
      if (ans[idx] > 0) return `i=${idx} · sees=${ans[idx]}`;
      return `i=${idx}`;
    });

  function snap({ title, note, codeLines, phase = "rule", phaseIndex = 0, cur = -1, compared = -1, popped = -1, blocker = -1, visible = [], resolved = [], vars = [], final = false, stack: st }) {
    steps.push({
      title, note, codeLines,
      arr: [...heights],
      sub: makeSub(cur, visible),
      highlight: cur >= 0 && cur < n ? [cur] : [],
      mark: [...resolved],
      vars, final,
      visibleQueue1944View: {
        heights: [...heights],
        answer: [...ans],
        stack: [...st],
        resolved: [...resolved],
        visible: [...visible],
        phase,
        phaseIndex,
        current: cur,
        compared,
        popped,
        blocker,
        action: title,
        explanation: note,
      },
    });
  }

  const stack = [];
  const resolved = [];

  snap({
    title: text(`${n} người trong hàng, quét từ PHẢI sang TRÁI`, `${n} people in a queue, scan from RIGHT to LEFT`),
    note: text(
      "Person i nhìn thấy person j khi mọi người nằm giữa đều thấp hơn cả hai đầu mút. " +
      "Quét từ phải, dùng stack GIẢM DẦN lưu các người còn có thể bị nhìn thấy từ bên trái.",
      "Person i can see person j when everyone between them is shorter than both endpoints. " +
      "Scan right to left with a DECREASING stack of heights still visible from the left.",
    ),
    codeLines: [1, 2],
    vars: [{ name: "heights", value: `[${heights.join(", ")}]` }, { name: "n", value: n }],
    stack: [...stack],
  });

  snap({
    title: text("Khởi tạo stack rỗng + ans = [0,…,0]", "Initialize empty stack + ans = [0,…,0]"),
    note: text(
      "Stack lưu index người bên phải; chiều cao tại các index giảm dần từ đáy tới đỉnh. " +
      "ans[i] = số người person i nhìn thấy sang phải.",
      "The stack holds person indices; their heights decrease from bottom to top. " +
      "ans[i] = number of people that person i can see to the right.",
    ),
    codeLines: [3, 4],
    vars: [{ name: "stack", value: stackText(stack) }, { name: "ans", value: ansText() }],
    stack: [...stack],
  });

  for (let i = n - 1; i >= 0; i--) {
    const visible = [];
    snap({
      title: text(`i = ${i}: person ${i} cao ${heights[i]}`, `i = ${i}: person ${i} height ${heights[i]}`),
      note: text(
        `heights[${i}] = ${heights[i]}. Person ${i} nhìn qua các người bên phải. ` +
        `Stack hiện tại (từ đỉnh): ${stackText(stack)}.`,
        `heights[${i}] = ${heights[i]}. Person ${i} looks right. ` +
        `Current stack (top first): ${stackText(stack)}.`,
      ),
      codeLines: [5],
      phase: "select",
      phaseIndex: 1,
      cur: i,
      vars: [
        { name: "i", value: i },
        { name: "heights[i]", value: heights[i] },
        { name: "stack", value: stackText(stack) },
        { name: "ans", value: ansText() },
      ],
      stack: [...stack],
      resolved: [...resolved],
    });

    while (stack.length && heights[i] > heights[stack.at(-1)]) {
      const poppedIndex = stack.at(-1);
      snap({
        title: text(
          `${heights[i]} > ${heights[poppedIndex]}: person ${poppedIndex} thấp hơn`,
          `${heights[i]} > ${heights[poppedIndex]}: person ${poppedIndex} is shorter`,
        ),
        note: text(
          `Person ${poppedIndex} là người thấp hơn gần nhất còn lộ ra trên skyline. Person ${i} chắc chắn nhìn thấy họ.`,
          `Person ${poppedIndex} is the nearest shorter person still exposed on the skyline. Person ${i} definitely sees them.`,
        ),
        codeLines: [6],
        phase: "compare",
        phaseIndex: 2,
        cur: i,
        compared: poppedIndex,
        visible,
        vars: [
          { name: "current", value: `${i}:${heights[i]}` },
          { name: "stack top", value: `${poppedIndex}:${heights[poppedIndex]}` },
          { name: "comparison", value: `${heights[i]} > ${heights[poppedIndex]}` },
        ],
        stack: [...stack],
        resolved: [...resolved],
      });
      stack.pop();
      ans[i]++;
      visible.push(poppedIndex);
      snap({
        title: text(
          `Nhìn thấy person ${poppedIndex} → pop, ans[${i}] = ${ans[i]}`,
          `See person ${poppedIndex} → pop, ans[${i}] = ${ans[i]}`,
        ),
        note: text(
          `Pop person ${poppedIndex} vì chiều cao ${heights[poppedIndex]} không thể chặn person ${i}. Tiếp tục nhìn đỉnh stack mới.`,
          `Pop person ${poppedIndex} because height ${heights[poppedIndex]} cannot block person ${i}. Continue with the new stack top.`,
        ),
        codeLines: [6, 7, 8],
        phase: "pop",
        phaseIndex: 2,
        cur: i,
        compared: poppedIndex,
        popped: poppedIndex,
        visible,
        vars: [
          { name: "popped person", value: `${poppedIndex}:${heights[poppedIndex]}` },
          { name: `ans[${i}]`, value: ans[i] },
          { name: "stack", value: stackText(stack) },
        ],
        stack: [...stack],
        resolved: [...resolved],
      });
    }

    if (stack.length) {
      const blockerIndex = stack.at(-1);
      ans[i]++;
      visible.push(blockerIndex);
      snap({
        title: text(
          `Thấy blocker person ${blockerIndex} (${heights[blockerIndex]}) → ans[${i}] = ${ans[i]}`,
          `See blocker person ${blockerIndex} (${heights[blockerIndex]}) → ans[${i}] = ${ans[i]}`,
        ),
        note: text(
          `Person ${blockerIndex} cao ${heights[blockerIndex]} > ${heights[i]}. Person ${i} nhìn thấy người này, nhưng tầm nhìn dừng tại đây nên KHÔNG pop.`,
          `Person ${blockerIndex} has height ${heights[blockerIndex]} > ${heights[i]}. Person ${i} sees them, but the view stops here, so do NOT pop.`,
        ),
        codeLines: [9, 10],
        phase: "blocker",
        phaseIndex: 3,
        cur: i,
        compared: blockerIndex,
        blocker: blockerIndex,
        visible,
        vars: [
          { name: "blocker", value: `${blockerIndex}:${heights[blockerIndex]}` },
          { name: `ans[${i}]`, value: ans[i] },
          { name: "stack", value: stackText(stack) },
        ],
        stack: [...stack],
        resolved: [...resolved],
      });
    } else {
      snap({
        title: text(
          `Stack rỗng → person ${i} không thấy ai thêm (ans[${i}] = ${ans[i]})`,
          `Stack empty → person ${i} sees no one else (ans[${i}] = ${ans[i]})`,
        ),
        note: text(
          `Không còn ai bên phải người ${i}. ans[${i}] = tổng số người cao hơn đã bị pop = ${ans[i]}.`,
          `No one remains to the right of person ${i}. ans[${i}] = total shorter people popped = ${ans[i]}.`,
        ),
        codeLines: [9],
        phase: "blocker",
        phaseIndex: 3,
        cur: i,
        visible,
        vars: [{ name: `ans[${i}]`, value: ans[i] }, { name: "stack", value: "[]" }],
        stack: [...stack],
        resolved: [...resolved],
      });
    }

    stack.push(i);
    resolved.push(i);
    snap({
      title: text(`Push person ${i} (${heights[i]}) vào stack`, `Push person ${i} (${heights[i]}) onto the stack`),
      note: text(
        `Person ${i} đã được tính xong. Stack chỉ giữ skyline còn có thể được người bên trái nhìn thấy.`,
        `Person ${i} is resolved. The stack keeps only the skyline that people farther left may still see.`,
      ),
      codeLines: [11],
      phase: "push",
      phaseIndex: 4,
      cur: i,
      visible,
      vars: [
        { name: "push", value: heights[i] },
        { name: "stack", value: stackText(stack) },
        { name: "ans", value: ansText() },
      ],
      stack: [...stack],
      resolved: [...resolved],
    });
  }

  snap({
    title: text(`Kết quả: ans = [${ans.join(", ")}]`, `Result: ans = [${ans.join(", ")}]`),
    note: text(
      `ans[i] = số người person i nhìn thấy sang phải. ` +
      `Người cao hơn chặn tầm nhìn; người thấp hơn bị nhìn xuyên qua.`,
      `ans[i] = number of people person i can see to the right. ` +
      `Taller people block the view; shorter people are seen through.`,
    ),
    codeLines: [12],
    phase: "done",
    phaseIndex: 4,
    vars: [{ name: "ans", value: ansText() }],
    stack: [...stack],
    resolved: [...Array.from({ length: n }, (_, i) => i)],
    final: true,
  });

  return { original: heights, answer: ans, steps };
}

function validSubarraySize(nums, params = {}) {
  const threshold = Number(params.threshold ?? 6);
  const stack = [];
  for (let i = 0; i <= nums.length; i++) {
    const cur = i === nums.length ? 0 : nums[i];
    while (stack.length && nums[stack.at(-1)] > cur) {
      const mid = stack.pop();
      const left = stack.length ? stack.at(-1) : -1;
      const len = i - left - 1;
      if (nums[mid] > threshold / len) return len;
    }
    stack.push(i);
  }
  return -1;
}

function secondGreater(nums) {
  const first = [], second = [], ans = Array(nums.length).fill(-1);
  nums.forEach((num, i) => {
    while (second.length && nums[second.at(-1)] < num) ans[second.pop()] = num;
    const moved = [];
    while (first.length && nums[first.at(-1)] < num) moved.push(first.pop());
    while (moved.length) second.push(moved.pop());
    first.push(i);
  });
  return ans;
}

function maxSubsequenceNumber(nums, k) {
  const drop = nums.length - k, stack = [];
  let remain = drop;
  nums.forEach((num) => {
    while (remain && stack.length && stack.at(-1) < num) {
      stack.pop();
      remain--;
    }
    stack.push(num);
  });
  return stack.slice(0, k);
}

function createMaximumNumber(input, params = {}) {
  const nums1 = parseNums(input, "nums1");
  const nums2 = parseNums(params.nums2 ?? "9,1,2,5,8,3", "nums2");
  const k = Number(params.k ?? 5);
  const greater = (a, i, b, j) => {
    while (i < a.length && j < b.length && a[i] === b[j]) { i++; j++; }
    return j === b.length || (i < a.length && a[i] > b[j]);
  };
  const merge = (a, b) => {
    const out = [];
    let i = 0, j = 0;
    while (i < a.length || j < b.length) out.push(greater(a, i, b, j) ? a[i++] : b[j++]);
    return out;
  };
  let best = [];
  for (let i = Math.max(0, k - nums2.length); i <= Math.min(k, nums1.length); i++) {
    const candidate = merge(maxSubsequenceNumber(nums1, i), maxSubsequenceNumber(nums2, k - i));
    if (greater(candidate, 0, best, 0)) best = candidate;
  }
  return { original: nums1, answer: best, steps: genericSteps({ nums: nums1, title: text("Tạo số lớn nhất", "Create maximum number"), answer: best, note: text("Dùng monotonic stack để lấy subsequence lớn nhất từ từng mảng rồi merge tham lam.", "Use monotonic stacks to pick best subsequences from both arrays, then greedily merge.") }) };
}

function buildSteps321(input, params = {}) {
  const nums1 = parseNums(input, "nums1");
  const nums2 = parseNums(params.nums2 ?? "9,1,2,5,8,3", "nums2");
  const k = Number(params.k ?? 5);
  if (!Number.isInteger(k) || k < 1 || k > nums1.length + nums2.length) {
    throw new Error("k must be between 1 and nums1.length + nums2.length.");
  }
  if (nums1.length + nums2.length > 14) {
    throw new Error("Use up to 14 total digits so the visualization stays readable.");
  }

  const combined = [...nums1, ...nums2];
  const sourceSub = [
    ...nums1.map((_, index) => `nums1[${index}]`),
    ...nums2.map((_, index) => `nums2[${index}]`),
  ];
  const steps = [];
  let best = [];
  let activeStack = [];
  let stage = "";
  let currentCandidate = [];

  const labelSeq = (seq) => `[${seq.join(", ")}]`;
  const isGreater = (a, i, b, j) => {
    while (i < a.length && j < b.length && a[i] === b[j]) {
      i++;
      j++;
    }
    return j === b.length || (i < a.length && a[i] > b[j]);
  };
  const status = (extra = []) => [
    { label: "split", value: stage || "-" },
    { label: "stack", value: labelSeq(activeStack) },
    { label: "candidate", value: labelSeq(currentCandidate) },
    { label: "best", value: best.length ? labelSeq(best) : "[]" },
    ...extra,
  ];
  const addStep = ({ title, line, note, highlight = [], mark = [], stack = activeStack, extraStatus = [], final = false }) => {
    steps.push({
      title,
      arr: combined,
      sub: sourceSub,
      highlight,
      mark,
      codeLines: Array.isArray(line) ? line : [line],
      vars: [
        { name: "nums1", value: labelSeq(nums1) },
        { name: "nums2", value: labelSeq(nums2) },
        { name: "k", value: k },
        { name: "best", value: best.length ? labelSeq(best) : "[]" },
      ],
      note,
      final,
      stackView: {
        title: "Greedy monotonic stack / merge state",
        emptyLabel: "empty",
        input: combined,
        inputLabel: "nums1 followed by nums2",
        current: highlight.length ? highlight[0] : -1,
        expected: stack.length ? stack.at(-1) : "",
        items: stack.map((value, index) => ({ value, detail: `pos ${index}` })),
        status: status(extraStatus),
      },
    });
  };

  const pickMax = (nums, size, label, offset) => {
    const dropStart = nums.length - size;
    let drop = dropStart;
    const stack = [];
    activeStack = stack;
    addStep({
      title: text(`Chọn ${size} digit tốt nhất từ ${label}`, `Pick best ${size} digit(s) from ${label}`),
      line: [3, 4, 5],
      note: text(
        `Có thể bỏ tối đa ${dropStart} digit. Stack giữ subsequence lớn nhất theo thứ tự.`,
        `We may drop up to ${dropStart} digit(s). The stack keeps the lexicographically largest subsequence in order.`,
      ),
      extraStatus: [{ label: "drop left", value: drop }],
    });

    nums.forEach((digit, index) => {
      addStep({
        title: text(`${label}[${index}] = ${digit}`, `${label}[${index}] = ${digit}`),
        line: 6,
        highlight: [offset + index],
        stack,
        note: text(
          `Digit hiện tại có thể đẩy các digit nhỏ hơn phía trước ra khỏi stack nếu vẫn còn quyền bỏ.`,
          `The current digit can remove smaller previous digits if we still have drops left.`,
        ),
        extraStatus: [{ label: "drop left", value: drop }],
      });
      while (drop > 0 && stack.length && stack.at(-1) < digit) {
        const removed = stack.at(-1);
        addStep({
          title: text(`${removed} < ${digit} và còn drop`, `${removed} < ${digit} and drops remain`),
          line: 7,
          highlight: [offset + index],
          stack,
          note: text(
            `Pop ${removed}: bỏ digit nhỏ hơn bên trái giúp số tạo ra lớn hơn.`,
            `Pop ${removed}: removing the smaller left digit makes the final number larger.`,
          ),
          extraStatus: [{ label: "drop left", value: drop }],
        });
        stack.pop();
        drop--;
        addStep({
          title: text(`pop ${removed}, drop còn ${drop}`, `pop ${removed}, drop left ${drop}`),
          line: 8,
          highlight: [offset + index],
          stack,
          note: text(
            `Sau khi pop, thử tiếp với đỉnh stack mới.`,
            `After popping, compare the current digit with the new stack top.`,
          ),
          extraStatus: [{ label: "drop left", value: drop }],
        });
      }
      stack.push(digit);
      addStep({
        title: text(`Push ${digit}`, `Push ${digit}`),
        line: 9,
        highlight: [offset + index],
        stack,
        note: text(
          `Giữ ${digit} trong subsequence ứng viên của ${label}.`,
          `Keep ${digit} in ${label}'s candidate subsequence.`,
        ),
        extraStatus: [{ label: "drop left", value: drop }],
      });
    });

    const picked = stack.slice(0, size);
    activeStack = picked;
    addStep({
      title: text(`${label} chọn ${labelSeq(picked)}`, `${label} picks ${labelSeq(picked)}`),
      line: 10,
      stack: picked,
      note: text(
        `Nếu stack còn dài, chỉ lấy ${size} digit đầu vì subsequence cần đúng độ dài.`,
        `If the stack is longer, keep only the first ${size} digit(s) because the subsequence needs the exact length.`,
      ),
      extraStatus: [{ label: `${label} pick`, value: labelSeq(picked) }],
    });
    return picked;
  };

  const merge = (left, right) => {
    const result = [];
    let i = 0;
    let j = 0;
    currentCandidate = result;
    activeStack = [];
    addStep({
      title: text(`Merge ${labelSeq(left)} và ${labelSeq(right)}`, `Merge ${labelSeq(left)} and ${labelSeq(right)}`),
      line: [14, 15, 16],
      note: text(
        `Mỗi bước chọn suffix còn lại lớn hơn theo thứ tự từ điển.`,
        `At each step, choose the lexicographically larger remaining suffix.`,
      ),
      extraStatus: [{ label: "left", value: labelSeq(left) }, { label: "right", value: labelSeq(right) }],
    });
    while (i < left.length || j < right.length) {
      const takeLeft = isGreater(left, i, right, j);
      const digit = takeLeft ? left[i++] : right[j++];
      result.push(digit);
      activeStack = [...result];
      addStep({
        title: text(`Lấy ${digit} từ ${takeLeft ? "nums1-pick" : "nums2-pick"}`, `Take ${digit} from ${takeLeft ? "nums1-pick" : "nums2-pick"}`),
        line: takeLeft ? [17, 18, 19, 20] : [17, 21, 22, 23],
        stack: result,
        note: text(
          takeLeft
            ? `Suffix bên trái lớn hơn hoặc hòa nhưng tốt hơn, nên lấy digit bên trái.`
            : `Suffix bên phải lớn hơn, nên lấy digit bên phải.`,
          takeLeft
            ? `The left suffix is larger or wins the tie, so take from the left.`
            : `The right suffix is larger, so take from the right.`,
        ),
        extraStatus: [{ label: "merged", value: labelSeq(result) }],
      });
    }
    addStep({
      title: text(`Candidate = ${labelSeq(result)}`, `Candidate = ${labelSeq(result)}`),
      line: 24,
      stack: result,
      note: text(
        `Đây là số tốt nhất cho cách chia digit hiện tại.`,
        `This is the best number for the current split.`,
      ),
      extraStatus: [{ label: "candidate", value: labelSeq(result) }],
    });
    return result;
  };
  const pickQuiet = (nums, size) => {
    let drop = nums.length - size;
    const stack = [];
    nums.forEach((digit) => {
      while (drop > 0 && stack.length && stack.at(-1) < digit) {
        stack.pop();
        drop--;
      }
      stack.push(digit);
    });
    return stack.slice(0, size);
  };
  const mergeQuiet = (left, right) => {
    const result = [];
    let i = 0;
    let j = 0;
    while (i < left.length || j < right.length) {
      result.push(isGreater(left, i, right, j) ? left[i++] : right[j++]);
    }
    return result;
  };

  const minTake1 = Math.max(0, k - nums2.length);
  const maxTake1 = Math.min(k, nums1.length);
  addStep({
    title: text("Thử mọi cách chia k digit", "Try every split of k digits"),
    line: [25, 26],
    note: text(
      `Lấy i digit từ nums1 và ${k}-i digit từ nums2, với i từ ${minTake1} đến ${maxTake1}.`,
      `Take i digits from nums1 and ${k}-i digits from nums2, with i from ${minTake1} to ${maxTake1}.`,
    ),
  });

  const splitResults = [];
  for (let take1 = minTake1; take1 <= maxTake1; take1++) {
    const take2 = k - take1;
    const leftPick = pickQuiet(nums1, take1);
    const rightPick = pickQuiet(nums2, take2);
    const candidate = mergeQuiet(leftPick, rightPick);
    const improves = isGreater(candidate, 0, best, 0);
    if (improves) best = candidate;
    splitResults.push({ take1, take2, leftPick, rightPick, candidate, improves });
    currentCandidate = candidate;
    activeStack = candidate;
    stage = `nums1:${take1}, nums2:${take2}`;
    addStep({
      title: text(
        `Split ${take1}+${take2}: candidate ${labelSeq(candidate)}`,
        `Split ${take1}+${take2}: candidate ${labelSeq(candidate)}`,
      ),
      line: [26, 27, 28],
      stack: candidate,
      note: text(
        improves
          ? `Candidate này tốt hơn best hiện tại, nên tạm giữ làm best.`
          : `Candidate này không vượt qua best hiện tại.`,
        improves
          ? `This candidate beats the current best, so keep it as best for now.`
          : `This candidate does not beat the current best.`,
      ),
      extraStatus: [
        { label: "nums1 pick", value: labelSeq(leftPick) },
        { label: "nums2 pick", value: labelSeq(rightPick) },
        { label: "candidate", value: labelSeq(candidate) },
      ],
    });
  }

  const winning = splitResults.find((item) => item.candidate.length === best.length && item.candidate.every((digit, index) => digit === best[index])) || splitResults.at(-1);
  stage = `nums1:${winning.take1}, nums2:${winning.take2}`;
  currentCandidate = [];
  activeStack = [];
  addStep({
    title: text("Bung chi tiết split thắng", "Zoom into the winning split"),
    line: 26,
    note: text(
      `Split thắng là lấy ${winning.take1} digit từ nums1 và ${winning.take2} digit từ nums2.`,
      `The winning split takes ${winning.take1} digit(s) from nums1 and ${winning.take2} digit(s) from nums2.`,
    ),
    extraStatus: [{ label: "winning split", value: stage }],
  });
  const leftPick = pickMax(nums1, winning.take1, "nums1", 0);
  const rightPick = pickMax(nums2, winning.take2, "nums2", nums1.length);
  const candidate = merge(leftPick, rightPick);
  currentCandidate = candidate;
  activeStack = candidate;
  addStep({
    title: text(`${labelSeq(candidate)} là best cuối cùng`, `${labelSeq(candidate)} is the final best`),
    line: [27, 28],
    stack: candidate,
    note: text(
      `Candidate của split thắng khớp best sau khi so tất cả split.`,
      `The winning split's candidate matches the best after comparing every split.`,
    ),
    extraStatus: [{ label: "candidate", value: labelSeq(candidate) }],
  });

  currentCandidate = best;
  activeStack = best;
  addStep({
    title: text(`Return ${labelSeq(best)}`, `Return ${labelSeq(best)}`),
    line: 28,
    stack: best,
    final: true,
    note: text(
      `Sau khi thử mọi split hợp lệ, best là số lớn nhất độ dài ${k}.`,
      `After all valid splits, best is the largest number of length ${k}.`,
    ),
    extraStatus: [{ label: "answer", value: labelSeq(best) }],
  });

  return { original: { nums1, nums2, k }, answer: best, steps };
}

function smallestSubsequenceWithLetter(input, params = {}) {
  const s = String(input ?? "leet");
  const k = Number(params.k ?? 3);
  const letter = String(params.letter ?? "e")[0] || "e";
  const repetition = Number(params.repetition ?? 1);
  let remainLetter = [...s].filter((ch) => ch === letter).length;
  let needLetter = repetition;
  const stack = [];
  [...s].forEach((ch, i) => {
    while (stack.length && stack.at(-1) > ch && stack.length - 1 + s.length - i >= k && (stack.at(-1) !== letter || remainLetter > needLetter)) {
      if (stack.pop() === letter) needLetter++;
    }
    if (stack.length < k) {
      if (ch === letter) {
        stack.push(ch);
        needLetter--;
      } else if (k - stack.length > needLetter) stack.push(ch);
    }
    if (ch === letter) remainLetter--;
  });
  return stack.join("");
}

function buildSteps2030(input, params = {}) {
  const s = String(input ?? "leet");
  const k = Number(params.k ?? 3);
  const letter = String(params.letter ?? "e")[0] || "e";
  const repetition = Number(params.repetition ?? 1);
  if (!s || s.length > 18) throw new Error("Use a non-empty string up to 18 characters for the visualization.");
  if (!Number.isInteger(k) || k < 1 || k > s.length) throw new Error("k must be an integer from 1 to len(s).");
  const totalLetter = [...s].filter((ch) => ch === letter).length;
  if (!Number.isInteger(repetition) || repetition < 0 || repetition > k || repetition > totalLetter) {
    throw new Error("repetition must be between 0 and k, and no more than the number of letter occurrences.");
  }

  const chars = [...s];
  const stack = [];
  const steps = [];
  let remainLetter = totalLetter;
  let needLetter = repetition;

  const stackText = () => stack.join("") || "empty";
  const sub = () => chars.map((ch, index) => `${ch} @ ${index}${ch === letter ? " · letter" : ""}`);
  const stackItems = () => stack.map((ch, index) => ({ value: ch, detail: `stack[${index}]${ch === letter ? ", required" : ""}` }));
  const snap = ({ title, line, note, current = -1, removed = "", final = false }) => {
    const top = stack.length ? stack.at(-1) : "";
    steps.push({
      title,
      arr: chars.map((ch) => ch.charCodeAt(0)),
      sub: sub(),
      highlight: current >= 0 ? [current] : [],
      mark: [],
      codeLines: Array.isArray(line) ? line : [line],
      vars: [
        { name: "k", value: k },
        { name: "letter", value: letter },
        { name: "needLetter", value: needLetter },
        { name: "remainLetter", value: remainLetter },
        { name: "stack", value: stackText() },
        ...(removed ? [{ name: "removed", value: removed }] : []),
      ],
      note,
      final,
      stackView: {
        title: "Constrained monotonic stack (length k + required letter count)",
        emptyLabel: "empty stack",
        items: stackItems(),
        input: chars,
        current,
        inputLabel: "s scanned left to right",
        expected: current >= 0 ? chars[current] : "",
        status: [
          { label: "current char", value: current >= 0 ? `${chars[current]} @ ${current}` : "-" },
          { label: "top", value: top || "empty" },
          { label: "slots left", value: k - stack.length },
          { label: "need / remain", value: `${needLetter} / ${remainLetter}` },
        ],
      },
    });
  };

  snap({
    title: text("Dòng 3-5: đếm letter và khởi tạo stack", "Lines 3-5: count letters and initialize stack"),
    line: [3, 4, 5],
    note: text(
      `Cần kết quả dài k=${k} và chứa '${letter}' ít nhất ${repetition} lần. Ban đầu còn ${remainLetter} ký tự '${letter}' phía trước.`,
      `Need a result of length k=${k} containing '${letter}' at least ${repetition} times. Initially ${remainLetter} '${letter}' characters remain ahead.`,
    ),
  });

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    snap({
      title: text(`Dòng 6: i=${i}, ch='${ch}'`, `Line 6: i=${i}, ch='${ch}'`),
      line: 6,
      current: i,
      note: text(
        "Vẫn dùng stack tăng để nhỏ theo từ điển, nhưng mỗi pop/push phải đảm bảo đủ độ dài k và đủ số letter.",
        "Still use an increasing stack for lexicographic order, but every pop/push must preserve length k and required letters.",
      ),
    });

    while (
      stack.length &&
      stack.at(-1) > ch &&
      stack.length - 1 + chars.length - i >= k &&
      (stack.at(-1) !== letter || remainLetter > needLetter)
    ) {
      const top = stack.at(-1);
      snap({
        title: text(`Dòng 7: có thể pop '${top}' trước '${ch}'`, `Line 7: can pop '${top}' before '${ch}'`),
        line: 7,
        current: i,
        note: text(
          `Pop hợp lệ vì '${top}' > '${ch}', vẫn còn đủ ký tự để đạt length k, và nếu top là '${letter}' thì vẫn còn đủ '${letter}' phía sau.`,
          `The pop is valid because '${top}' > '${ch}', enough characters remain to reach length k, and if top is '${letter}', enough '${letter}' remain later.`,
        ),
      });
      const removed = stack.pop();
      if (removed === letter) needLetter += 1;
      snap({
        title: text(`Dòng 8-9: pop '${removed}'${removed === letter ? ", needLetter tăng" : ""}`, `Lines 8-9: pop '${removed}'${removed === letter ? ", needLetter increases" : ""}`),
        line: [8, 9],
        current: i,
        removed,
        note: text(
          removed === letter
            ? `Vừa pop một '${letter}', nên vẫn cần thêm ${needLetter} ký tự '${letter}' trong phần còn lại.`
            : `Pop '${removed}' để '${ch}' có cơ hội đứng sớm hơn.`,
          removed === letter
            ? `Popped one '${letter}', so the remaining result still needs ${needLetter} '${letter}' character(s).`
            : `Pop '${removed}' so '${ch}' can appear earlier.`,
        ),
      });
    }

    if (stack.length < k) {
      snap({
        title: text(`Dòng 10: stack còn chỗ (${stack.length}/${k})`, `Line 10: stack still has room (${stack.length}/${k})`),
        line: 10,
        current: i,
        note: text(
          "Chỉ khi stack chưa đủ k ký tự ta mới cân nhắc push ch hiện tại.",
          "Only when the stack has fewer than k characters do we consider pushing the current character.",
        ),
      });
      if (ch === letter) {
        stack.push(ch);
        needLetter -= 1;
        snap({
          title: text(`Dòng 11-13: push required letter '${ch}'`, `Lines 11-13: push required letter '${ch}'`),
          line: [11, 12, 13],
          current: i,
          note: text(
            `Push '${letter}' và giảm needLetter còn ${needLetter}.`,
            `Push '${letter}' and decrease needLetter to ${needLetter}.`,
          ),
        });
      } else if (k - stack.length > needLetter) {
        stack.push(ch);
        snap({
          title: text(`Dòng 14-15: push '${ch}' vì còn dư slot`, `Lines 14-15: push '${ch}' because there is a spare slot`),
          line: [14, 15],
          current: i,
          note: text(
            `Sau khi push '${ch}', vẫn còn ${k - stack.length} slot cho ${needLetter} ký tự '${letter}' bắt buộc.`,
            `After pushing '${ch}', ${k - stack.length} slot(s) remain for ${needLetter} required '${letter}' character(s).`,
          ),
        });
      } else {
        snap({
          title: text(`Dòng 14: skip '${ch}' để giữ slot cho '${letter}'`, `Line 14: skip '${ch}' to reserve slots for '${letter}'`),
          line: 14,
          current: i,
          note: text(
            `Không push '${ch}' vì mọi slot còn lại phải dành cho ${needLetter} ký tự '${letter}' bắt buộc.`,
            `Do not push '${ch}' because every remaining slot must be reserved for ${needLetter} required '${letter}' character(s).`,
          ),
        });
      }
    } else {
      snap({
        title: text("Dòng 10: stack đã đủ k, không push", "Line 10: stack already has k characters, do not push"),
        line: 10,
        current: i,
        note: text(
          "Stack đã đủ độ dài k, nên chỉ dùng các ký tự sau để xét pop nếu có lợi và hợp lệ.",
          "The stack already has length k, so later characters can only trigger valid pops.",
        ),
      });
    }

    if (ch === letter) {
      remainLetter -= 1;
      snap({
        title: text(`Dòng 16-17: đã đi qua một '${letter}', remainLetter = ${remainLetter}`, `Lines 16-17: passed one '${letter}', remainLetter = ${remainLetter}`),
        line: [16, 17],
        current: i,
        note: text(
          `Giảm số '${letter}' còn lại phía sau current index.`,
          `Decrease the number of '${letter}' characters remaining after the current index.`,
        ),
      });
    }
  }

  const answer = stack.join("");
  snap({
    title: text(`Dòng 18: return '${answer}'`, `Line 18: return '${answer}'`),
    line: 18,
    final: true,
    note: text(
      `Kết quả dài ${answer.length}, nhỏ nhất theo từ điển và chứa '${letter}' đủ yêu cầu.`,
      `The result has length ${answer.length}, is lexicographically smallest, and satisfies the '${letter}' requirement.`,
    ),
  });

  return { original: s, answer, steps };
}

function totalStrength(nums) {
  let ans = 0;
  for (let i = 0; i < nums.length; i++) {
    let mn = Infinity, sum = 0;
    for (let j = i; j < nums.length; j++) {
      mn = Math.min(mn, nums[j]);
      sum += nums[j];
      ans += mn * sum;
    }
  }
  return ans;
}

function buildSteps2281(input) {
  const strength = parseNums(input, "strength");
  if (strength.length > 7) throw new Error("Use up to 7 wizards so every owned subarray stays readable.");
  if (strength.some((value) => value < 1 || value > 1000000)) throw new Error("Each strength must be between 1 and 1,000,000 for this visualization.");

  const n = strength.length;
  const left = Array(n).fill(null);
  const right = Array(n).fill(null);
  const prefix = Array(n + 1).fill(null);
  const prefix2 = Array(n + 2).fill(null);
  const contributions = Array(n).fill(null);
  const stack = [];
  const steps = [];
  const mod = 1000000007;
  let total = 0;

  const snapshot = ({
    phase,
    codeLines,
    title,
    note,
    current = -1,
    compared = -1,
    popped = -1,
    prefixIndex = -1,
    ownedRanges = [],
    leftCount = null,
    rightCount = null,
    rightSums = null,
    leftSums = null,
    ownedSums = null,
    action = "",
    formula = "",
    final = false,
  }) => {
    const phaseIndex = phase === "left" ? 0
      : phase === "right" ? 1
        : phase === "prefix" ? 2
          : phase === "contribution" ? 3 : 4;
    steps.push({
      title,
      note,
      final,
      arr: [...strength],
      sub: strength.map((value, index) => `i=${index} · strength=${value} · L=${left[index] ?? "?"} · R=${right[index] ?? "?"}`),
      highlight: current >= 0 ? [current] : [],
      mark: stack.filter((index) => index !== current),
      codeLines: Array.isArray(codeLines) ? codeLines : [codeLines],
      vars: [
        { name: "i", value: current >= 0 ? current : "—" },
        { name: "stack", value: `[${stack.map((index) => `${index}:${strength[index]}`).join(", ")}]` },
        { name: "range", value: current >= 0 && left[current] != null && right[current] != null ? `[${left[current] + 1}, ${right[current] - 1}]` : "—" },
        { name: "answer", value: total },
      ],
      totalStrength2281View: {
        strength: [...strength],
        left: [...left],
        right: [...right],
        prefix: [...prefix],
        prefix2: [...prefix2],
        contributions: [...contributions],
        stack: [...stack],
        phase,
        phaseIndex,
        current,
        compared,
        popped,
        prefixIndex,
        ownedRanges: ownedRanges.map((range) => ({ ...range })),
        leftCount,
        rightCount,
        rightSums,
        leftSums,
        ownedSums,
        total,
        action,
        formula,
      },
    });
  };

  snapshot({
    phase: "left",
    codeLines: [1],
    title: text("Import", "Import"),
    note: text("Bắt đầu chạy hàm.", "Start the function."),
    action: "from itertools import accumulate",
  });
  for (const [line, title, action] of [
    [3, "class Solution", "class Solution:"],
    [4, "totalStrength", "def totalStrength(self, strength):"],
    [5, "MOD", "MOD = 10**9 + 7"],
    [6, "n", `n = ${n}`],
    [7, "left + stack", "left = [-1] * n · stack = []"],
  ]) {
    snapshot({
      phase: "left",
      codeLines: [line],
      title: text(title, title),
      note: text("—", "—"),
      action,
    });
  }
  snapshot({
    phase: "left",
    codeLines: [8],
    title: text("Biên nhỏ hơn bên trái", "Previous smaller boundary"),
    note: text("Pop ≥ để giữ biên trái < current.", "Pop ≥ so the left boundary is < current."),
    action: "left[i] = previous index with strength < strength[i]",
  });
  for (let i = 0; i < n; i++) {
    snapshot({
      phase: "left",
      codeLines: [8],
      current: i,
      compared: stack.at(-1) ?? -1,
      title: text(`Quét trái → phải tại i=${i}`, `Scan left → right at i=${i}`),
      note: text("Stack tăng dần theo strength và chứa candidate cho biên trái.", "The stack increases by strength and stores candidates for the left boundary."),
      action: `current = ${strength[i]}`,
    });
    while (stack.length && strength[stack.at(-1)] >= strength[i]) {
      const top = stack.at(-1);
      snapshot({
        phase: "left",
        codeLines: [9],
        current: i,
        compared: top,
        title: text(`${strength[top]} >= ${strength[i]} nên pop`, `${strength[top]} >= ${strength[i]}, so pop`),
        note: text(`Index ${top} không thể là previous strictly-smaller của index ${i}.`, `Index ${top} cannot be the previous strictly-smaller index for ${i}.`),
        action: `${strength[top]} ≥ ${strength[i]} → POP`,
      });
      const popped = stack.pop();
      snapshot({
        phase: "left",
        codeLines: [10],
        current: i,
        compared: popped,
        popped,
        title: text(`Pop index ${popped}`, `Pop index ${popped}`),
        note: text("Tiếp tục nhìn sâu hơn trong stack để tìm giá trị nhỏ hơn thật sự.", "Continue deeper in the stack to find a truly smaller value."),
        action: `stack.pop() → i=${popped}`,
      });
    }
    left[i] = stack.at(-1) ?? -1;
    snapshot({
      phase: "left",
      codeLines: [11],
      current: i,
      compared: stack.at(-1) ?? -1,
      title: text(`left[${i}] = ${left[i]}`, `left[${i}] = ${left[i]}`),
      note: text(left[i] < 0 ? "Không có giá trị nhỏ hơn ở bên trái, dùng sentinel -1." : `strength[${left[i]}]=${strength[left[i]]} là giá trị nhỏ hơn gần nhất.`, left[i] < 0 ? "There is no smaller value on the left, so use sentinel -1." : `strength[${left[i]}]=${strength[left[i]]} is the nearest smaller value.`),
      action: `left[${i}] = ${left[i]}`,
    });
    stack.push(i);
    snapshot({
      phase: "left",
      codeLines: [12],
      current: i,
      title: text(`Push index ${i}`, `Push index ${i}`),
      note: text("Current trở thành candidate biên trái cho các index phía sau.", "Current becomes a left-boundary candidate for later indices."),
      action: `push ${i}:${strength[i]}`,
    });
  }

  snapshot({
    phase: "right",
    codeLines: [13],
    title: text("Mảng right", "Right-boundary array"),
    note: text("Khởi tạo mọi biên phải bằng n.", "Initialize every right boundary to n."),
    action: `right = [${n}] * n`,
  });
  stack.length = 0;
  snapshot({
    phase: "right",
    codeLines: [14],
    title: text("Stack mới", "Fresh stack"),
    note: text("Bắt đầu lượt quét ngược.", "Start the reverse scan."),
    action: "stack = []",
  });
  snapshot({
    phase: "right",
    codeLines: [15],
    title: text("Biên nhỏ hơn hoặc bằng bên phải", "Next smaller-or-equal boundary"),
    note: text("Lần này chỉ pop khi top > current; giá trị bằng nhau được giữ để làm biên phải và tránh đếm trùng subarray.", "This pass pops only when top > current; equal values stay as right boundaries so subarrays are not counted twice."),
    action: "right[i] = next index with strength ≤ strength[i]",
  });
  for (let i = n - 1; i >= 0; i--) {
    snapshot({
      phase: "right",
      codeLines: [15],
      current: i,
      compared: stack.at(-1) ?? -1,
      title: text(`Quét phải → trái tại i=${i}`, `Scan right → left at i=${i}`),
      note: text("Stack tăng dần khi nhìn theo hướng quét ngược.", "The stack is increasing when viewed in the reverse scan direction."),
      action: `current = ${strength[i]}`,
    });
    while (stack.length && strength[stack.at(-1)] > strength[i]) {
      const top = stack.at(-1);
      snapshot({
        phase: "right",
        codeLines: [16],
        current: i,
        compared: top,
        title: text(`${strength[top]} > ${strength[i]} nên pop`, `${strength[top]} > ${strength[i]}, so pop`),
        note: text(`Index ${top} lớn hơn current nên không thể là next smaller-or-equal.`, `Index ${top} is larger than current, so it cannot be the next smaller-or-equal boundary.`),
        action: `${strength[top]} > ${strength[i]} → POP`,
      });
      const popped = stack.pop();
      snapshot({
        phase: "right",
        codeLines: [17],
        current: i,
        compared: popped,
        popped,
        title: text(`Pop index ${popped}`, `Pop index ${popped}`),
        note: text("Tiếp tục tìm index gần nhất có strength nhỏ hơn hoặc bằng.", "Continue searching for the nearest index with a smaller or equal strength."),
        action: `stack.pop() → i=${popped}`,
      });
    }
    if (stack.length && strength[stack.at(-1)] === strength[i]) {
      snapshot({
        phase: "right",
        codeLines: [16],
        current: i,
        compared: stack.at(-1),
        title: text("Strength bằng nhau: KEEP làm biên phải", "Equal strengths: KEEP as the right boundary"),
        note: text(`Index ${stack.at(-1)} nhận các subarray bên phải; index ${i} dừng trước nó để mỗi subarray chỉ có một owner.`, `Index ${stack.at(-1)} owns the right-side subarrays; index ${i} stops before it so every subarray has one owner.`),
        action: `${strength[stack.at(-1)]} = ${strength[i]} → KEEP`,
      });
    }
    right[i] = stack.at(-1) ?? n;
    snapshot({
      phase: "right",
      codeLines: [18],
      current: i,
      compared: stack.at(-1) ?? -1,
      title: text(`right[${i}] = ${right[i]}`, `right[${i}] = ${right[i]}`),
      note: text(right[i] === n ? `Không có smaller-or-equal bên phải, dùng sentinel n=${n}.` : `strength[${right[i]}]=${strength[right[i]]} chặn vùng sở hữu ở bên phải.`, right[i] === n ? `There is no smaller-or-equal value on the right, so use sentinel n=${n}.` : `strength[${right[i]}]=${strength[right[i]]} stops the ownership region on the right.`),
      action: `right[${i}] = ${right[i]}`,
    });
    stack.push(i);
    snapshot({
      phase: "right",
      codeLines: [19],
      current: i,
      title: text(`Push index ${i}`, `Push index ${i}`),
      note: text("Current trở thành candidate biên phải cho các index phía trước.", "Current becomes a right-boundary candidate for earlier indices."),
      action: `push ${i}:${strength[i]}`,
    });
  }

  stack.length = 0;
  prefix[0] = 0;
  snapshot({
    phase: "prefix",
    codeLines: [20],
    prefixIndex: 0,
    title: text("Bước 3A: prefix sum P", "Step 3A: prefix sum P"),
    note: text("P[k] là tổng k wizard đầu tiên; sum(l..r) = P[r+1] - P[l].", "P[k] is the sum of the first k wizards; sum(l..r) = P[r+1] - P[l]."),
    action: "P[0] = 0",
  });
  for (let i = 0; i < n; i++) {
    prefix[i + 1] = prefix[i] + strength[i];
    snapshot({
      phase: "prefix",
      codeLines: [20],
      current: i,
      prefixIndex: i + 1,
      title: text(`P[${i + 1}] = ${prefix[i + 1]}`, `P[${i + 1}] = ${prefix[i + 1]}`),
      note: text(`Cộng strength[${i}]=${strength[i]} vào prefix trước đó.`, `Add strength[${i}]=${strength[i]} to the previous prefix.`),
      action: `${prefix[i]} + ${strength[i]} = ${prefix[i + 1]}`,
      formula: `P[${i + 1}] = P[${i}] + strength[${i}] = ${prefix[i + 1]}`,
    });
  }

  prefix2[0] = 0;
  snapshot({
    phase: "prefix",
    codeLines: [21],
    prefixIndex: 0,
    title: text("Bước 3B: prefix-of-prefix PP", "Step 3B: prefix-of-prefix PP"),
    note: text("PP cho phép cộng nhanh nhiều giá trị P liên tiếp, chính là nhiều subarray sum cùng lúc.", "PP quickly sums consecutive P values, which represents many subarray sums at once."),
    action: "PP[0] = 0",
  });
  for (let k = 0; k <= n; k++) {
    prefix2[k + 1] = prefix2[k] + prefix[k];
    snapshot({
      phase: "prefix",
      codeLines: [21],
      prefixIndex: k + 1,
      title: text(`PP[${k + 1}] = ${prefix2[k + 1]}`, `PP[${k + 1}] = ${prefix2[k + 1]}`),
      note: text(`PP cộng thêm P[${k}]=${prefix[k]}.`, `PP adds P[${k}]=${prefix[k]}.`),
      action: `${prefix2[k]} + P[${k}](${prefix[k]}) = ${prefix2[k + 1]}`,
      formula: `PP[${k + 1}] = PP[${k}] + P[${k}] = ${prefix2[k + 1]}`,
    });
  }

  snapshot({
    phase: "contribution",
    codeLines: [22],
    title: text("Bước 4: tính contribution của từng minimum", "Step 4: compute each minimum's contribution"),
    note: text("Mỗi subarray được gán cho đúng một index minimum nhờ hai tie rule bất đối xứng.", "Each subarray is assigned to exactly one minimum index by the asymmetric tie rules."),
    action: "contribution = minimum × sum(all owned subarray sums)",
  });
  for (let i = 0; i < n; i++) {
    snapshot({
      phase: "contribution",
      codeLines: [23],
      current: i,
      title: text(`i = ${i}`, `i = ${i}`),
      note: text("Chọn minimum tiếp theo.", "Select the next minimum."),
      action: `for i=${i}, value=${strength[i]}`,
    });
    const l = left[i];
    const r = right[i];
    const leftCount = i - l;
    const rightCount = r - i;
    const ownedRanges = [];
    for (let start = l + 1; start <= i; start++) {
      for (let end = i; end < r; end++) {
        ownedRanges.push({ start, end, sum: prefix[end + 1] - prefix[start] });
      }
    }
    snapshot({
      phase: "contribution",
      codeLines: [24],
      current: i,
      ownedRanges,
      leftCount,
      rightCount,
      title: text(`Wizard i=${i} sở hữu ${leftCount}×${rightCount} subarray`, `Wizard i=${i} owns ${leftCount}×${rightCount} subarrays`),
      note: text(`Chọn start trong [${l + 1},${i}] và end trong [${i},${r - 1}].`, `Choose start in [${l + 1},${i}] and end in [${i},${r - 1}].`),
      action: `${leftCount} left choices × ${rightCount} right choices = ${ownedRanges.length}`,
      formula: `L=${l}, i=${i}, R=${r} → ${ownedRanges.length} owned subarrays`,
    });

    const rightSums = (prefix2[r + 1] - prefix2[i + 1]) * leftCount;
    snapshot({
      phase: "contribution",
      codeLines: [25],
      current: i,
      ownedRanges,
      leftCount,
      rightCount,
      rightSums,
      title: text(`Khối dương = ${rightSums}`, `Positive block = ${rightSums}`),
      note: text("Cộng các P[end+1] ở phía phải, rồi nhân số cách chọn start.", "Sum the right-side P[end+1] values, then multiply by the number of start choices."),
      action: `(PP[${r + 1}] - PP[${i + 1}]) × ${leftCount} = ${rightSums}`,
      formula: `rightBlock = (${prefix2[r + 1]} - ${prefix2[i + 1]}) × ${leftCount} = ${rightSums}`,
    });

    const leftSums = (prefix2[i + 1] - prefix2[l + 1]) * rightCount;
    snapshot({
      phase: "contribution",
      codeLines: [26],
      current: i,
      ownedRanges,
      leftCount,
      rightCount,
      rightSums,
      leftSums,
      title: text(`Khối trừ = ${leftSums}`, `Subtracted block = ${leftSums}`),
      note: text("Mỗi subarray sum là P[end+1] - P[start], nên phải trừ các P[start] ở phía trái.", "Every subarray sum is P[end+1] - P[start], so the left-side P[start] values must be subtracted."),
      action: `(PP[${i + 1}] - PP[${l + 1}]) × ${rightCount} = ${leftSums}`,
      formula: `leftBlock = (${prefix2[i + 1]} - ${prefix2[l + 1]}) × ${rightCount} = ${leftSums}`,
    });

    const ownedSums = rightSums - leftSums;
    const contribution = strength[i] * ownedSums;
    contributions[i] = contribution;
    snapshot({
      phase: "contribution",
      codeLines: [27],
      current: i,
      ownedRanges,
      leftCount,
      rightCount,
      rightSums,
      leftSums,
      ownedSums,
      title: text(`Contribution i=${i}: ${strength[i]} × ${ownedSums} = ${contribution}`, `Contribution i=${i}: ${strength[i]} × ${ownedSums} = ${contribution}`),
      note: text(`Tổng trực tiếp các owned subarray sum cũng bằng ${ownedRanges.reduce((sum, range) => sum + range.sum, 0)}.`, `Directly summing the owned subarray sums also gives ${ownedRanges.reduce((sum, range) => sum + range.sum, 0)}.`),
      action: `${strength[i]} × (${rightSums} - ${leftSums}) = ${contribution}`,
      formula: `contribution[${i}] = ${strength[i]} × ${ownedSums} = ${contribution}`,
    });
    total = (total + contribution) % mod;
    snapshot({
      phase: "contribution",
      codeLines: [28],
      current: i,
      ownedRanges,
      leftCount,
      rightCount,
      rightSums,
      leftSums,
      ownedSums,
      title: text(`answer = ${total}`, `answer = ${total}`),
      note: text("Cộng contribution vào tổng và lấy modulo 1,000,000,007.", "Add the contribution to the total modulo 1,000,000,007."),
      action: `answer = (answer + ${contribution}) mod MOD = ${total}`,
      formula: `answer = ${total}`,
    });
  }

  snapshot({
    phase: "done",
    codeLines: [29],
    final: true,
    title: text(`Return ${total}`, `Return ${total}`),
    note: text("Tổng contribution của mọi index bằng tổng sức mạnh của mọi subarray.", "The sum of every index contribution equals the total strength of all subarrays."),
    action: `return ${total}`,
    formula: `total strength = ${total}`,
  });
  return { original: [...strength], answer: total, steps };
}

function minimumVisitedCells(input) {
  const grid = parseMatrix(input);
  const rows = grid.length, cols = grid[0].length;
  const dist = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
  const queue = [[0, 0]];
  dist[0][0] = 1;
  for (let head = 0; head < queue.length; head++) {
    const [r, c] = queue[head];
    const jump = grid[r][c];
    for (let nc = c + 1; nc <= Math.min(cols - 1, c + jump); nc++) {
      if (dist[r][nc] === Infinity) {
        dist[r][nc] = dist[r][c] + 1;
        queue.push([r, nc]);
      }
    }
    for (let nr = r + 1; nr <= Math.min(rows - 1, r + jump); nr++) {
      if (dist[nr][c] === Infinity) {
        dist[nr][c] = dist[r][c] + 1;
        queue.push([nr, c]);
      }
    }
  }
  const answer = dist[rows - 1][cols - 1];
  return { original: grid.flat(), answer: answer === Infinity ? -1 : answer, steps: genericSteps({ nums: grid.flat(), title: text("Minimum visited cells", "Minimum visited cells"), answer: answer === Infinity ? -1 : answer, note: text("Với input nhỏ, BFS thử các bước nhảy sang phải/xuống; bản tối ưu dùng cấu trúc đơn điệu để bỏ ô đã xử lý.", "For small input, BFS tries right/down jumps; the optimized version uses monotonic structures to skip processed cells.") }) };
}

function maximumSumQueries(input, params = {}) {
  const nums1 = parseNums(input, "nums1");
  const nums2 = parseNums(params.nums2 ?? "2,3,4,5", "nums2");
  const queries = parsePairs(params.queries ?? "4,1;1,3;2,5", "queries");
  const answer = queries.map(([x, y]) => {
    let best = -1;
    for (let i = 0; i < nums1.length; i++) if (nums1[i] >= x && nums2[i] >= y) best = Math.max(best, nums1[i] + nums2[i]);
    return best;
  });
  return { original: nums1, answer, steps: genericSteps({ nums: nums1, title: text("Maximum sum queries", "Maximum sum queries"), answer, note: text("Bản tối ưu sort query và dùng stack đơn điệu trên các điểm Pareto.", "The optimized solution sorts queries and maintains a monotonic stack of Pareto-best points.") }) };
}

function buildSteps2736(input, params = {}) {
  const nums1 = parseNums(input, "nums1");
  const nums2 = parseNums(params.nums2 ?? "2,4,9,5", "nums2");
  const queries = parsePairs(params.queries ?? "4,1;1,3;2,5", "queries");
  if (nums1.length !== nums2.length) throw new Error("nums1 and nums2 must have the same length.");
  if (nums1.length > 8 || queries.length > 8) throw new Error("Use up to 8 points and 8 queries so the frontier stays readable.");

  const points = nums1
    .map((a, index) => ({ a, b: nums2[index], sum: a + nums2[index], index }))
    .sort((first, second) => second.a - first.a || second.b - first.b || first.index - second.index);
  const orderedQueries = queries
    .map(([x, y], index) => ({ x, y, index }))
    .sort((first, second) => second.x - first.x || first.index - second.index);
  const answers = Array(queries.length).fill(null);
  const pointStates = Array(nums1.length).fill("pending");
  const frontier = [];
  const steps = [];
  let pointCursor = 0;

  const snapshot = ({
    phase,
    codeLines,
    title,
    note,
    currentQuery = -1,
    currentPoint = -1,
    comparedEntry = null,
    poppedEntry = null,
    queryOrderPosition = -1,
    lo = -1,
    hi = -1,
    mid = -1,
    foundPosition = -1,
    action = "",
    formula = "",
    final = false,
  }) => {
    const phaseIndex = phase === "sort" ? 0
      : phase === "activate" ? 1
        : phase === "frontier" ? 2
          : phase === "search" ? 3 : 4;
    steps.push({
      title,
      note,
      final,
      arr: [...nums1],
      sub: nums1.map((value, index) => `i=${index} · (${value}, ${nums2[index]}) · sum=${value + nums2[index]}`),
      highlight: currentPoint >= 0 ? [currentPoint] : [],
      mark: frontier.map((entry) => entry.index),
      codeLines,
      vars: [
        { name: "query", value: currentQuery >= 0 ? `q${currentQuery} = [${queries[currentQuery].join(", ")}]` : "—" },
        { name: "point cursor", value: `${pointCursor}/${points.length}` },
        { name: "frontier", value: `[${frontier.map((entry) => `(${entry.b},${entry.sum})`).join(", ")}]` },
        { name: "answer", value: `[${answers.map((value) => value ?? "?").join(", ")}]` },
      ],
      maximumSumQueries2736View: {
        nums1: [...nums1],
        nums2: [...nums2],
        queries: queries.map((query) => [...query]),
        points: points.map((point) => ({ ...point })),
        orderedQueries: orderedQueries.map((query) => ({ ...query })),
        answers: [...answers],
        pointStates: [...pointStates],
        frontier: frontier.map((entry) => ({ ...entry })),
        phase,
        phaseIndex,
        currentQuery,
        currentPoint,
        comparedEntry: comparedEntry ? { ...comparedEntry } : null,
        poppedEntry: poppedEntry ? { ...poppedEntry } : null,
        queryOrderPosition,
        pointCursor,
        lo,
        hi,
        mid,
        foundPosition,
        action,
        formula,
      },
    });
  };

  snapshot({
    phase: "sort",
    codeLines: [1, 2, 3, 4],
    title: text("Bước 1: sort điểm và query theo x giảm dần", "Step 1: sort points and queries by descending x"),
    note: text("Khi xử lý query [x,y], mọi điểm đã kích hoạt đều chắc chắn có nums1 >= x.", "When query [x,y] is processed, every activated point already satisfies nums1 >= x."),
    action: `points by nums1 ↓ · queries by x ↓`,
  });
  snapshot({
    phase: "sort",
    codeLines: [5, 6, 7],
    title: text("Khởi tạo answer, frontier và point cursor", "Initialize answer, frontier, and point cursor"),
    note: text("Frontier sẽ chỉ giữ các điểm chưa bị điểm khác tốt hơn ở cả nums2 và tổng.", "The frontier keeps only points not beaten by another point in both nums2 and total sum."),
    action: "answer = [? ...] · frontier = [] · point = 0",
  });

  for (let queryPosition = 0; queryPosition < orderedQueries.length; queryPosition++) {
    const query = orderedQueries[queryPosition];
    snapshot({
      phase: "activate",
      codeLines: [9],
      currentQuery: query.index,
      queryOrderPosition: queryPosition,
      title: text(`Xử lý q${query.index} = [${query.x}, ${query.y}]`, `Process q${query.index} = [${query.x}, ${query.y}]`),
      note: text(`Chỉ kích hoạt point có nums1 >= ${query.x}; sau đó tìm nums2 >= ${query.y}.`, `Activate only points with nums1 >= ${query.x}; then search for nums2 >= ${query.y}.`),
      action: `need a ≥ ${query.x} and b ≥ ${query.y}`,
    });

    while (pointCursor < points.length && points[pointCursor].a >= query.x) {
      const point = points[pointCursor];
      pointStates[point.index] = "candidate";
      snapshot({
        phase: "activate",
        codeLines: [10, 11, 12],
        currentQuery: query.index,
        currentPoint: point.index,
        queryOrderPosition: queryPosition,
        title: text(`Kích hoạt point i=${point.index}: (${point.a}, ${point.b})`, `Activate point i=${point.index}: (${point.a}, ${point.b})`),
        note: text(`${point.a} >= query.x ${query.x}, nên point này đủ điều kiện theo trục nums1.`, `${point.a} >= query.x ${query.x}, so this point passes the nums1 constraint.`),
        action: `${point.a} ≥ ${query.x} · sum = ${point.a} + ${point.b} = ${point.sum}`,
        formula: `value = ${point.a} + ${point.b} = ${point.sum}`,
      });

      while (frontier.length && frontier.at(-1).sum <= point.sum) {
        const top = frontier.at(-1);
        snapshot({
          phase: "frontier",
          codeLines: [13],
          currentQuery: query.index,
          currentPoint: point.index,
          comparedEntry: top,
          queryOrderPosition: queryPosition,
          title: text(`${top.sum} <= ${point.sum}: point mới dominate đỉnh`, `${top.sum} <= ${point.sum}: the new point dominates the top`),
          note: text(`Point mới có tổng không nhỏ hơn; sau bước kiểm tra b, đỉnh cũ không thể cho đáp án tốt hơn.`, `The new point has no smaller sum; after the b-order check, the old top can never produce a better answer.`),
          action: `${top.sum} ≤ ${point.sum} → POP frontier top`,
        });
        const poppedEntry = frontier.pop();
        pointStates[poppedEntry.index] = "dominated";
        snapshot({
          phase: "frontier",
          codeLines: [14],
          currentQuery: query.index,
          currentPoint: point.index,
          comparedEntry: poppedEntry,
          poppedEntry,
          queryOrderPosition: queryPosition,
          title: text(`Loại point i=${poppedEntry.index} khỏi frontier`, `Remove point i=${poppedEntry.index} from the frontier`),
          note: text(`Không query nào cần giữ tổng ${poppedEntry.sum} khi đã có ứng viên tổng ${point.sum} tốt hơn.`, `No query needs sum ${poppedEntry.sum} once candidate sum ${point.sum} is available.`),
          action: `pop (b=${poppedEntry.b}, sum=${poppedEntry.sum})`,
        });
      }

      const top = frontier.at(-1);
      const shouldAppend = !top || top.b < point.b;
      snapshot({
        phase: "frontier",
        codeLines: [15],
        currentQuery: query.index,
        currentPoint: point.index,
        comparedEntry: top ?? null,
        queryOrderPosition: queryPosition,
        title: text(shouldAppend ? "Point mới mở rộng frontier theo nums2" : "Point mới bị dominate", shouldAppend ? "The new point extends the frontier by nums2" : "The new point is dominated"),
        note: text(shouldAppend ? `nums2 ${point.b} lớn hơn b cuối frontier, nên point này hữu ích cho query y lớn.` : `Đỉnh frontier đã có nums2 >= ${point.b} và tổng lớn hơn, nên bỏ point mới.`, shouldAppend ? `nums2 ${point.b} is larger than the frontier's last b, so this point helps queries with larger y.` : `The frontier top already has nums2 >= ${point.b} and a larger sum, so discard the new point.`),
        action: top ? `${top.b} ${shouldAppend ? "<" : ">="} ${point.b} → ${shouldAppend ? "APPEND" : "DISCARD"}` : "frontier empty → APPEND",
      });
      if (shouldAppend) {
        frontier.push({ ...point });
        pointStates[point.index] = "frontier";
        snapshot({
          phase: "frontier",
          codeLines: [16],
          currentQuery: query.index,
          currentPoint: point.index,
          queryOrderPosition: queryPosition,
          title: text(`Append (b=${point.b}, sum=${point.sum})`, `Append (b=${point.b}, sum=${point.sum})`),
          note: text("Trên frontier, b tăng dần còn sum giảm dần; đó là cấu trúc Pareto cần để binary search.", "Along the frontier, b increases while sum decreases; that Pareto structure supports binary search."),
          action: `frontier.push((${point.b}, ${point.sum}))`,
        });
      } else {
        pointStates[point.index] = "dominated";
      }
      pointCursor++;
      snapshot({
        phase: "activate",
        codeLines: [17],
        currentQuery: query.index,
        currentPoint: point.index,
        queryOrderPosition: queryPosition,
        title: text(`Di chuyển point cursor tới ${pointCursor}`, `Move the point cursor to ${pointCursor}`),
        note: text("Mỗi point chỉ được kích hoạt và xử lý frontier đúng một lần.", "Each point is activated and processed by the frontier exactly once."),
        action: `point = ${pointCursor}`,
      });
    }

    let lo = 0;
    let hi = frontier.length;
    snapshot({
      phase: "search",
      codeLines: [19],
      currentQuery: query.index,
      queryOrderPosition: queryPosition,
      lo,
      hi,
      title: text(`Binary search b đầu tiên >= ${query.y}`, `Binary search for the first b >= ${query.y}`),
      note: text("Frontier đã tăng theo b, nên có thể tìm vị trí đầu tiên thỏa query.y.", "The frontier is ordered by b, so we can find the first position satisfying query.y."),
      action: `lo = 0 · hi = ${hi}`,
    });
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      const moveRight = frontier[mid].b < query.y;
      snapshot({
        phase: "search",
        codeLines: [20, 21, 22],
        currentQuery: query.index,
        comparedEntry: frontier[mid],
        queryOrderPosition: queryPosition,
        lo,
        hi,
        mid,
        title: text(`So sánh frontier[${mid}].b = ${frontier[mid].b} với y = ${query.y}`, `Compare frontier[${mid}].b = ${frontier[mid].b} with y = ${query.y}`),
        note: text(moveRight ? "b còn nhỏ hơn y, loại nửa trái kể cả mid." : "b đã đủ lớn, giữ mid và tìm tiếp bên trái.", moveRight ? "b is still below y, so discard the left half through mid." : "b is large enough; keep mid and continue searching left."),
        action: `${frontier[mid].b} ${moveRight ? "<" : ">="} ${query.y} → ${moveRight ? "lo = mid + 1" : "hi = mid"}`,
      });
      if (moveRight) lo = mid + 1;
      else hi = mid;
      snapshot({
        phase: "search",
        codeLines: moveRight ? [23] : [24, 25],
        currentQuery: query.index,
        queryOrderPosition: queryPosition,
        lo,
        hi,
        mid,
        title: text(`Khoảng tìm kiếm còn [${lo}, ${hi})`, `Search range is now [${lo}, ${hi})`),
        note: text("Tiếp tục cho tới khi lo == hi.", "Continue until lo equals hi."),
        action: `lo=${lo} · hi=${hi}`,
      });
    }
    if (lo < frontier.length) answers[query.index] = frontier[lo].sum;
    else answers[query.index] = -1;
    snapshot({
      phase: "search",
      codeLines: [26, 27],
      currentQuery: query.index,
      comparedEntry: lo < frontier.length ? frontier[lo] : null,
      queryOrderPosition: queryPosition,
      lo,
      hi,
      foundPosition: lo < frontier.length ? lo : -1,
      title: text(`answer[q${query.index}] = ${answers[query.index]}`, `answer[q${query.index}] = ${answers[query.index]}`),
      note: text(lo < frontier.length ? `Frontier[${lo}] là point đầu tiên có b >= ${query.y}; vì sum giảm dần, đây cũng là tổng lớn nhất hợp lệ.` : "Không có point nào thỏa cả hai ngưỡng, nên đáp án là -1.", lo < frontier.length ? `Frontier[${lo}] is the first point with b >= ${query.y}; because sums decrease, it also has the maximum valid sum.` : "No point satisfies both thresholds, so the answer is -1."),
      action: lo < frontier.length ? `first b ≥ ${query.y} → sum ${answers[query.index]}` : `no b ≥ ${query.y} → -1`,
      formula: `answer[${query.index}] = ${answers[query.index]}`,
    });
  }

  snapshot({
    phase: "done",
    codeLines: [28],
    final: true,
    title: text(`Return [${answers.join(", ")}]`, `Return [${answers.join(", ")}]`),
    note: text("Dù query được xử lý offline theo x giảm dần, query_index đưa từng kết quả về đúng vị trí ban đầu.", "Although queries are processed offline by descending x, query_index restores every result to its original position."),
    action: `return [${answers.join(", ")}]`,
    formula: `answer = [${answers.join(", ")}]`,
  });
  return { original: [...nums1], answer: [...answers], steps };
}

function primeScore(num) {
  return primeFactors(num).length;
}

function primeFactors(num) {
  let x = num;
  const factors = [];
  for (let p = 2; p * p <= x; p++) {
    if (x % p === 0) {
      factors.push(p);
      while (x % p === 0) x /= p;
    }
  }
  if (x > 1) factors.push(x);
  return factors;
}

function maximumScoreAfterOperations(nums, params = {}) {
  let k = Number(params.k ?? 2);
  const scores = nums.map(primeScore);
  const left = Array(nums.length).fill(-1), right = Array(nums.length).fill(nums.length), stack = [];
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && scores[stack.at(-1)] < scores[i]) right[stack.pop()] = i;
    left[i] = stack.length ? stack.at(-1) : -1;
    stack.push(i);
  }
  const order = [...Array(nums.length).keys()].sort((a, b) => nums[b] - nums[a]);
  const mod = 1000000007n;
  const modPow = (base, exponent) => {
    let value = BigInt(base) % mod;
    let power = exponent;
    let result = 1n;
    while (power > 0) {
      if (power % 2 === 1) result = result * value % mod;
      value = value * value % mod;
      power = Math.floor(power / 2);
    }
    return result;
  };
  let ans = 1n;
  for (const i of order) {
    const count = (i - left[i]) * (right[i] - i);
    const take = Math.min(k, count);
    ans = ans * modPow(nums[i], take) % mod;
    k -= take;
    if (k === 0) break;
  }
  return Number(ans);
}

function buildSteps2818(input, params = {}) {
  const nums = parseNums(input, "nums");
  if (nums.length > 8) throw new Error("Use up to 8 numbers so every boundary and greedy choice stays readable.");
  if (nums.some((num) => num < 1)) throw new Error("nums must contain positive integers.");
  const totalSubarrays = nums.length * (nums.length + 1) / 2;
  const kInitial = Number(params.k ?? 2);
  if (!Number.isInteger(kInitial) || kInitial < 1 || kInitial > totalSubarrays) {
    throw new Error(`k must be an integer from 1 to ${totalSubarrays}.`);
  }

  const n = nums.length;
  const allFactors = nums.map(primeFactors);
  const scores = Array(n).fill(null);
  const knownFactors = Array(n).fill(null);
  const left = Array(n).fill(null);
  const right = Array(n).fill(null);
  const uses = Array(n).fill(null);
  const stack = [];
  const greedyHistory = [];
  const order = [...Array(n).keys()].sort((a, b) => nums[b] - nums[a] || a - b);
  const steps = [];
  const mod = 1000000007n;
  let kRemaining = kInitial;
  let answer = 1n;

  const modPow = (base, exponent) => {
    let value = BigInt(base) % mod;
    let power = exponent;
    let result = 1n;
    while (power > 0) {
      if (power % 2 === 1) result = result * value % mod;
      value = value * value % mod;
      power = Math.floor(power / 2);
    }
    return result;
  };

  const snapshot = ({
    phase,
    codeLines,
    title,
    note,
    current = -1,
    compared = -1,
    popped = -1,
    take = 0,
    answerBefore = answer,
    action = "",
    formula = "",
    final = false,
  }) => {
    const phaseIndex = phase === "prime" ? 0
      : phase === "boundary" ? 1
        : phase === "count" ? 2
          : phase === "greedy" ? 3 : 4;
    steps.push({
      title,
      note,
      final,
      arr: [...nums],
      sub: nums.map((value, index) => `i=${index} · value=${value} · score=${scores[index] ?? "?"}`),
      highlight: current >= 0 ? [current] : [],
      mark: stack.filter((index) => index !== current),
      codeLines,
      vars: [
        { name: "i", value: current >= 0 ? current : "—" },
        { name: "prime score", value: current >= 0 ? scores[current] ?? "?" : "—" },
        { name: "stack", value: `[${stack.join(", ")}]` },
        { name: "k remaining", value: kRemaining },
        { name: "answer", value: Number(answer) },
      ],
      maximizeScore2818View: {
        nums: [...nums],
        factors: knownFactors.map((items) => items ? [...items] : null),
        scores: [...scores],
        left: [...left],
        right: [...right],
        uses: [...uses],
        stack: [...stack],
        order: [...order],
        greedyHistory: greedyHistory.map((entry) => ({ ...entry })),
        phase,
        phaseIndex,
        current,
        compared,
        popped,
        take,
        kInitial,
        kRemaining,
        answer: Number(answer),
        answerBefore: Number(answerBefore),
        action,
        formula,
      },
    });
  };

  snapshot({
    phase: "prime",
    codeLines: [3, 5],
    title: text("Bước 1: prime score là gì?", "Step 1: what is a prime score?"),
    note: text("Prime score chỉ đếm các thừa số nguyên tố khác nhau, không đếm số lần lặp.", "Prime score counts distinct prime factors, not repeated copies."),
    action: "prime score = number of distinct prime factors",
  });
  for (let i = 0; i < n; i++) {
    knownFactors[i] = [...allFactors[i]];
    scores[i] = allFactors[i].length;
    const factorText = allFactors[i].length ? `{${allFactors[i].join(", ")}}` : "{}";
    snapshot({
      phase: "prime",
      codeLines: [5, 6, 7, 8, 9, 10, 11, 12, 13, 15],
      current: i,
      title: text(`nums[${i}] = ${nums[i]} có prime score ${scores[i]}`, `nums[${i}] = ${nums[i]} has prime score ${scores[i]}`),
      note: text(`${nums[i]} có các thừa số nguyên tố khác nhau ${factorText}, nên score = ${scores[i]}.`, `${nums[i]} has distinct prime factors ${factorText}, so score = ${scores[i]}.`),
      action: `${nums[i]} → ${factorText} → score ${scores[i]}`,
      formula: `primeScore(${nums[i]}) = |${factorText}| = ${scores[i]}`,
    });
  }

  snapshot({
    phase: "boundary",
    codeLines: [16, 17, 18],
    title: text("Bước 2: tìm vùng mà mỗi index được chọn", "Step 2: find the region controlled by each index"),
    note: text("Stack giữ prime score không tăng. Score bằng nhau không pop vì index bên trái thắng khi hòa.", "The stack keeps non-increasing prime scores. Equal scores stay because the leftmost index wins a tie."),
    action: "left uses ≥ · right uses >",
  });
  for (let i = 0; i < n; i++) {
    snapshot({
      phase: "boundary",
      codeLines: [20],
      current: i,
      compared: stack.at(-1) ?? -1,
      title: text(`Quét i = ${i}, score = ${scores[i]}`, `Scan i = ${i}, score = ${scores[i]}`),
      note: text("So sánh current với đỉnh stack để tìm next strictly greater prime score.", "Compare the current index with the stack top to find the next strictly greater prime score."),
      action: `inspect index ${i}`,
    });
    while (stack.length && scores[stack.at(-1)] < scores[i]) {
      const top = stack.at(-1);
      snapshot({
        phase: "boundary",
        codeLines: [21],
        current: i,
        compared: top,
        title: text(`${scores[top]} < ${scores[i]} nên phải pop`, `${scores[top]} < ${scores[i]}, so pop`),
        note: text(`Index ${i} là vị trí đầu tiên bên phải có prime score lớn hơn index ${top}.`, `Index ${i} is the first position to the right with a larger prime score than index ${top}.`),
        action: `${scores[top]} < ${scores[i]} → POP`,
      });
      const popped = stack.pop();
      right[popped] = i;
      snapshot({
        phase: "boundary",
        codeLines: [22],
        current: i,
        compared: popped,
        popped,
        title: text(`right[${popped}] = ${i}`, `right[${popped}] = ${i}`),
        note: text(`Vùng của index ${popped} dừng trước index ${i}.`, `The region controlled by index ${popped} stops before index ${i}.`),
        action: `pop ${popped}; right[${popped}] = ${i}`,
        formula: `right[${popped}] = ${i}`,
      });
    }
    const top = stack.at(-1);
    if (top != null) {
      snapshot({
        phase: "boundary",
        codeLines: [21],
        current: i,
        compared: top,
        title: text(scores[top] === scores[i] ? "Score bằng nhau: giữ index bên trái" : "Đỉnh stack có score lớn hơn: dừng pop", scores[top] === scores[i] ? "Equal scores: keep the earlier index" : "Stack top has a larger score: stop popping"),
        note: text(scores[top] === scores[i] ? `Index ${top} thắng mọi tie với index ${i}, nên nó là biên trái của i.` : `Index ${top} chặn vùng của index ${i} ở bên trái.`, scores[top] === scores[i] ? `Index ${top} wins every tie against index ${i}, so it becomes i's left boundary.` : `Index ${top} blocks index ${i}'s region on the left.`),
        action: `${scores[top]} ${scores[top] === scores[i] ? "=" : ">"} ${scores[i]} → KEEP`,
      });
    }
    left[i] = top ?? -1;
    snapshot({
      phase: "boundary",
      codeLines: [23],
      current: i,
      compared: top ?? -1,
      title: text(`left[${i}] = ${left[i]}`, `left[${i}] = ${left[i]}`),
      note: text("Biên trái là previous index có prime score lớn hơn hoặc bằng current.", "The left boundary is the previous index with a prime score greater than or equal to the current score."),
      action: `left[${i}] = ${left[i]}`,
      formula: `left[${i}] = previous score ≥ ${scores[i]} = ${left[i]}`,
    });
    stack.push(i);
    snapshot({
      phase: "boundary",
      codeLines: [24],
      current: i,
      title: text(`Push index ${i} vào stack`, `Push index ${i} onto the stack`),
      note: text("Index này chờ một prime score lớn hơn xuất hiện bên phải.", "This index now waits for a larger prime score on its right."),
      action: `push ${i}:${scores[i]}`,
    });
  }
  for (const index of stack) if (right[index] == null) right[index] = n;
  snapshot({
    phase: "boundary",
    codeLines: [20, 21, 22, 23, 24],
    title: text("Hoàn tất hai biên", "Both boundaries are complete"),
    note: text(`Các index còn trong stack không gặp score lớn hơn bên phải, nên right = n = ${n}.`, `Indices left in the stack never meet a larger score on the right, so right = n = ${n}.`),
    action: `unresolved right boundaries → ${n}`,
  });

  for (let i = 0; i < n; i++) {
    uses[i] = (i - left[i]) * (right[i] - i);
    snapshot({
      phase: "count",
      codeLines: [26],
      current: i,
      title: text(`Index ${i} được chọn bởi ${uses[i]} subarray`, `Index ${i} is selected by ${uses[i]} subarrays`),
      note: text(`${i - left[i]} cách chọn đầu trái × ${right[i] - i} cách chọn đầu phải.`, `${i - left[i]} left-end choices × ${right[i] - i} right-end choices.`),
      action: `${i - left[i]} × ${right[i] - i} = ${uses[i]}`,
      formula: `(${i} - ${left[i]}) × (${right[i]} - ${i}) = ${uses[i]}`,
    });
  }

  snapshot({
    phase: "greedy",
    codeLines: [27, 28],
    title: text("Bước 4: ưu tiên value lớn nhất", "Step 4: prioritize the largest value"),
    note: text("Mỗi index có uses[i] subarray riêng để dùng. Ta lấy các value lớn nhất trước.", "Each index owns uses[i] distinct subarrays. Consume the largest values first."),
    action: `order = [${order.map((i) => `${i}:${nums[i]}`).join(", ")}]`,
  });
  for (const i of order) {
    if (kRemaining === 0) break;
    const take = Math.min(kRemaining, uses[i]);
    snapshot({
      phase: "greedy",
      codeLines: [28, 29],
      current: i,
      take,
      title: text(`Xét value ${nums[i]} tại index ${i}`, `Inspect value ${nums[i]} at index ${i}`),
      note: text(`Có thể chọn value này tối đa ${uses[i]} lần; còn ${kRemaining} operation.`, `This value can be selected at most ${uses[i]} times; ${kRemaining} operations remain.`),
      action: `take = min(${kRemaining}, ${uses[i]}) = ${take}`,
      formula: `take = min(k=${kRemaining}, uses[${i}]=${uses[i]}) = ${take}`,
    });
    const before = answer;
    answer = answer * modPow(nums[i], take) % mod;
    kRemaining -= take;
    greedyHistory.push({ index: i, value: nums[i], capacity: uses[i], take, answerBefore: Number(before), answerAfter: Number(answer), kAfter: kRemaining });
    snapshot({
      phase: "greedy",
      codeLines: [30, 31, 32, 33],
      current: i,
      take,
      answerBefore: before,
      title: text(`Nhân ${nums[i]}^${take} → ${Number(answer)}`, `Multiply by ${nums[i]}^${take} → ${Number(answer)}`),
      note: text(`Đã dùng ${take} operation, còn k = ${kRemaining}. Mọi phép nhân đều lấy modulo 1,000,000,007.`, `Used ${take} operations; k = ${kRemaining} remains. Every multiplication is modulo 1,000,000,007.`),
      action: `${Number(before)} × ${nums[i]}^${take} mod MOD = ${Number(answer)}`,
      formula: `answer = ${Number(before)} × ${nums[i]}^${take} mod 1,000,000,007 = ${Number(answer)}`,
    });
  }

  snapshot({
    phase: "done",
    codeLines: [34],
    final: true,
    title: text(`Return ${Number(answer)}`, `Return ${Number(answer)}`),
    note: text("Đã dùng đủ k operation với các giá trị lớn nhất có thể chọn.", "All k operations have been spent on the largest selectable values."),
    action: `return ${Number(answer)}`,
    formula: `maximum score = ${Number(answer)}`,
  });
  return { original: [...nums], answer: Number(answer), steps };
}

function parseBuildingQueries2940(input, params = {}) {
  const heights = parseNums(input, "heights");
  const queries = parsePairs(params.queries ?? "0,1;0,3;2,4;3,4;2,2", "queries");
  if (heights.length > 16) throw new Error("Use at most 16 buildings so the visualization stays readable.");
  if (queries.length > 12) throw new Error("Use at most 12 queries so the visualization stays readable.");
  if (heights.some((height) => height < 1 || height > 1000000000)) {
    throw new Error("Each building height must be between 1 and 10^9.");
  }
  if (queries.some(([a, b]) => a < 0 || b < 0 || a >= heights.length || b >= heights.length)) {
    throw new Error(`Each query index must be between 0 and ${heights.length - 1}.`);
  }
  return { heights, queries };
}

function buildSteps2940(input, params = {}) {
  const { heights, queries } = parseBuildingQueries2940(input, params);
  const waiting = Array.from({ length: heights.length }, () => []);
  const answers = Array(queries.length).fill(null);
  const heap = [];
  const steps = [];
  const queryRecords = queries.map(([a, b], index) => {
    const left = Math.min(a, b);
    const right = Math.max(a, b);
    return {
      index, a, b, left, right,
      threshold: heights[left],
      state: "unseen",
      kind: null,
      answer: null,
    };
  });

  function snapshot({ phase, phaseIndex, event, codeLines, title, note, currentQuery = -1, currentBuilding = -1, comparedQuery = -1, operation = "", final = false }) {
    steps.push({
      title,
      note,
      codeLines,
      final,
      arr: [...heights],
      sub: heights.map((_, index) => `[${index}]`),
      highlight: currentBuilding >= 0 ? [currentBuilding] : [],
      mark: final ? answers.filter((value) => value >= 0) : [],
      vars: [
        { name: "building", value: currentBuilding >= 0 ? currentBuilding : "?" },
        { name: "height", value: currentBuilding >= 0 ? heights[currentBuilding] : "?" },
        { name: "heap", value: `[${heap.map((item) => `(>${item.threshold}, q${item.query})`).join(", ")}]` },
        { name: "answer", value: `[${answers.map((value) => value == null ? "?" : value).join(", ")}]` },
      ],
      buildingMeet2940View: {
        phase,
        phaseIndex,
        event,
        heights: [...heights],
        queries: queryRecords.map((record) => ({ ...record })),
        answers: [...answers],
        heap: heap.map((item) => ({ ...item })),
        waiting: waiting.map((list) => [...list]),
        currentQuery,
        currentBuilding,
        comparedQuery,
        operation,
        final,
      },
    });
  }

  snapshot({
    phase: "classify", phaseIndex: 0, event: "intro", codeLines: [5, 6, 7],
    title: text("Tách query dễ và query phải chờ", "Separate immediate and waiting queries"),
    note: text(
      "Sau khi đưa a về bên trái b: nếu a == b thì đã gặp nhau; nếu heights[a] < heights[b] thì Alice đi thẳng tới b. Các query còn lại phải tìm một tòa bên phải b cao hơn heights[a].",
      "After normalizing a to the left of b: a == b is already a meeting; if heights[a] < heights[b], Alice moves directly to b. Every remaining query needs a building right of b taller than heights[a].",
    ),
    operation: "easy query → answer now · hard query → wait at right endpoint",
  });

  for (const record of queryRecords) {
    const { index, left, right } = record;
    if (left === right) {
      answers[index] = right;
      record.answer = right;
      record.state = "answered";
      record.kind = "same";
      snapshot({
        phase: "classify", phaseIndex: 0, event: "same", codeLines: [9, 10, 11, 12, 13], currentQuery: index,
        title: text(`q${index}: đã ở cùng building ${right}`, `q${index}: already together at building ${right}`),
        note: text("Alice và Bob bắt đầu ở cùng một tòa nhà, nên đây chắc chắn là đáp án trái nhất.", "Alice and Bob start in the same building, so it is certainly the leftmost answer."),
        operation: `a = b = ${right} → answer[${index}] = ${right}`,
      });
    } else if (heights[left] < heights[right]) {
      answers[index] = right;
      record.answer = right;
      record.state = "answered";
      record.kind = "direct";
      snapshot({
        phase: "classify", phaseIndex: 0, event: "direct", codeLines: [9, 10, 11, 12, 13], currentQuery: index,
        title: text(`q${index}: gặp ngay tại building ${right}`, `q${index}: meet directly at building ${right}`),
        note: text(
          `Building ${right} nằm bên phải và cao hơn building ${left}, nên người ở ${left} đi thẳng tới ${right}; người còn lại đã đứng ở đó.`,
          `Building ${right} is to the right and taller than building ${left}, so the person at ${left} moves directly there while the other is already there.`,
        ),
        operation: `${heights[left]} < ${heights[right]} → answer[${index}] = ${right}`,
      });
    } else {
      record.state = "waiting";
      record.kind = "offline";
      waiting[right].push(index);
      snapshot({
        phase: "classify", phaseIndex: 0, event: "wait", codeLines: [14, 15], currentQuery: index,
        title: text(`q${index}: chờ sau building ${right}`, `q${index}: wait after building ${right}`),
        note: text(
          `Building ${right} không cao hơn building ${left}. Query này cần tòa đầu tiên k > ${right} với heights[k] > ${heights[left]}.`,
          `Building ${right} is not taller than building ${left}. This query needs the first k > ${right} with heights[k] > ${heights[left]}.`,
        ),
        operation: `waitAt[${right}].push((height > ${heights[left]}, q${index}))`,
      });
    }
  }

  snapshot({
    phase: "scan", phaseIndex: 1, event: "scan-start", codeLines: [17, 18],
    title: text("Quét building từ trái sang phải", "Scan buildings from left to right"),
    note: text("Heap giữ các query đã đi qua right endpoint nhưng vẫn đang chờ một tòa đủ cao.", "The heap stores queries whose right endpoint has been passed but which still wait for a tall-enough building."),
    operation: "heap key = required height · smallest requirement on top",
  });

  for (let building = 0; building < heights.length; building++) {
    const height = heights[building];
    snapshot({
      phase: "scan", phaseIndex: 1, event: "visit", codeLines: [18, 19], currentBuilding: building,
      title: text(`Xét building ${building}, height ${height}`, `Visit building ${building}, height ${height}`),
      note: text("Trước hết giải các query đang ở heap. Query mới kết thúc tại building này chỉ được kích hoạt sau đó, để đáp án luôn nằm strictly bên phải.", "Resolve the existing heap first. Queries ending at this building activate afterward, keeping every offline answer strictly to the right."),
      operation: `building=${building} · height=${height} · resolve while threshold < height`,
    });

    while (heap.length && heap[0].threshold < height) {
      const item = heap.shift();
      answers[item.query] = building;
      queryRecords[item.query].answer = building;
      queryRecords[item.query].state = "answered";
      snapshot({
        phase: "resolve", phaseIndex: 2, event: "resolve", codeLines: [19, 20, 21],
        currentBuilding: building, currentQuery: item.query, comparedQuery: item.query,
        title: text(`q${item.query} gặp nhau tại building ${building}`, `q${item.query} meets at building ${building}`),
        note: text(
          `${height} > ${item.threshold}, nên cả hai có thể tới building ${building}. Vì ta quét từ trái sang phải, đây là tòa hợp lệ đầu tiên.`,
          `${height} > ${item.threshold}, so both people can reach building ${building}. Because the scan is left-to-right, this is the first valid building.`,
        ),
        operation: `${height} > required ${item.threshold} → pop q${item.query} → answer=${building}`,
      });
    }

    for (const queryIndex of waiting[building]) {
      heap.push({ threshold: queryRecords[queryIndex].threshold, query: queryIndex });
      heap.sort((first, second) => first.threshold - second.threshold || first.query - second.query);
      queryRecords[queryIndex].state = "heap";
      snapshot({
        phase: "resolve", phaseIndex: 2, event: "activate", codeLines: [22, 23],
        currentBuilding: building, currentQuery: queryIndex,
        title: text(`Kích hoạt q${queryIndex} sau building ${building}`, `Activate q${queryIndex} after building ${building}`),
        note: text(
          `Từ building tiếp theo trở đi, q${queryIndex} sẽ được giải bởi tòa đầu tiên cao hơn ${queryRecords[queryIndex].threshold}.`,
          `Starting with the next building, q${queryIndex} will be resolved by the first height greater than ${queryRecords[queryIndex].threshold}.`,
        ),
        operation: `heappush((required=${queryRecords[queryIndex].threshold}, q${queryIndex}))`,
      });
    }
  }

  for (const record of queryRecords) {
    if (answers[record.index] != null) continue;
    answers[record.index] = -1;
    record.answer = -1;
    record.state = "unreachable";
  }

  snapshot({
    phase: "done", phaseIndex: 3, event: "done", codeLines: [24], final: true,
    title: text(`Trả về [${answers.join(", ")}]`, `Return [${answers.join(", ")}]`),
    note: text("Query còn trong heap không gặp tòa nào đủ cao ở bên phải nên nhận -1. Kết quả được giữ theo đúng thứ tự query ban đầu.", "Queries left in the heap found no tall-enough building to the right and receive -1. Answers remain in the original query order."),
    operation: `answer = [${answers.join(", ")}]`,
  });

  return { original: [...heights], queries: queries.map((query) => [...query]), answer: [...answers], steps };
}

function maxNonDecreasingLength(nums) {
  const n = nums.length;
  const prefix = [0];
  nums.forEach((num) => prefix.push(prefix.at(-1) + num));
  const dp = Array(n + 1).fill(0);
  const last = Array(n + 1).fill(0);
  const need = Array(n + 1).fill(0);
  const deque = [0];
  for (let i = 1; i <= n; i++) {
    while (deque.length > 1 && need[deque[1]] <= prefix[i]) deque.shift();
    const j = deque[0];
    dp[i] = dp[j] + 1;
    last[i] = prefix[i] - prefix[j];
    need[i] = prefix[i] + last[i];
    while (deque.length && need[deque.at(-1)] >= need[i]) deque.pop();
    deque.push(i);
  }
  return dp[n];
}

function buildSteps2945(input) {
  const nums = parseNums(input, "nums");
  if (nums.length > 12) throw new Error("Use up to 12 numbers so the DP table and deque stay readable.");
  if (nums.some((num) => num <= 0)) throw new Error("nums must contain positive integers.");

  const n = nums.length;
  const prefix = Array(n + 1).fill(null);
  const dp = Array(n + 1).fill(0);
  const last = Array(n + 1).fill(0);
  const need = Array(n + 1).fill(0);
  const parent = Array(n + 1).fill(-1);
  const deque = [];
  const steps = [];

  const snapshot = ({
    title,
    codeLines,
    note,
    phase,
    current = 0,
    processed = 0,
    chosen = -1,
    compare = -1,
    removed = -1,
    action = "",
    segment = null,
    partition = [],
    final = false,
  }) => {
    const highlight = segment
      ? Array.from({ length: segment.end - segment.start }, (_, offset) => segment.start + offset)
      : current > 0 ? [current - 1] : [];
    steps.push({
      title,
      arr: [...nums],
      sub: nums.map((value, index) => {
        const prefixIndex = index + 1;
        const dpText = prefixIndex <= processed ? dp[prefixIndex] : "_";
        return `i=${index} · P[${prefixIndex}]=${prefix[prefixIndex] ?? "_"} · dp=${dpText}`;
      }),
      highlight,
      mark: segment ? [segment.start, segment.end - 1] : [],
      codeLines: Array.isArray(codeLines) ? codeLines : [codeLines],
      vars: [
        { name: "i", value: current || "-" },
        { name: "prefix[i]", value: current >= 0 ? prefix[current] ?? "-" : "-" },
        { name: "chosen j", value: chosen >= 0 ? chosen : "-" },
        { name: "dp[i]", value: current >= 0 ? dp[current] : "-" },
        { name: "last[i]", value: current >= 0 ? last[current] : "-" },
        { name: "need[i]", value: current >= 0 ? need[current] : "-" },
        { name: "deque", value: `[${deque.join(", ")}]` },
      ],
      note,
      final,
      maxNonDecreasingView: {
        phase,
        nums: [...nums],
        prefix: [...prefix],
        dp: [...dp],
        last: [...last],
        need: [...need],
        deque: [...deque],
        current,
        processed,
        chosen,
        compare,
        removed,
        action,
        segment: segment ? { ...segment } : null,
        partition: partition.map((part) => ({ ...part, values: [...part.values] })),
      },
    });
  };

  prefix[0] = 0;
  snapshot({
    title: text("Bắt đầu prefix[0] = 0", "Start with prefix[0] = 0"),
    codeLines: 6,
    note: text(
      "prefix[i] là tổng i phần tử đầu. Tổng đoạn nums[j..i-1] sẽ bằng prefix[i] - prefix[j].",
      "prefix[i] is the sum of the first i values. Segment nums[j..i-1] has sum prefix[i] - prefix[j].",
    ),
    phase: "prefix",
  });

  for (let i = 1; i <= n; i++) {
    prefix[i] = prefix[i - 1] + nums[i - 1];
    snapshot({
      title: text(`prefix[${i}] = ${prefix[i - 1]} + ${nums[i - 1]} = ${prefix[i]}`, `prefix[${i}] = ${prefix[i - 1]} + ${nums[i - 1]} = ${prefix[i]}`),
      codeLines: 8,
      note: text(
        `Bây giờ mọi đoạn kết thúc trước index ${i} đều tính sum trong O(1).`,
        `Every segment ending before index ${i} can now get its sum in O(1).`,
      ),
      phase: "prefix",
      current: i,
    });
  }

  deque.push(0);
  snapshot({
    title: text("Khởi tạo deque với prefix rỗng j = 0", "Initialize the deque with empty prefix j = 0"),
    codeLines: 13,
    note: text(
      "Candidate 0 nghĩa là chưa tạo đoạn nào: dp[0] = last[0] = need[0] = 0.",
      "Candidate 0 means no segment exists yet: dp[0] = last[0] = need[0] = 0.",
    ),
    phase: "choose",
  });

  for (let i = 1; i <= n; i++) {
    snapshot({
      title: text(`Xử lý prefix i = ${i}, P[i] = ${prefix[i]}`, `Process prefix i = ${i}, P[i] = ${prefix[i]}`),
      codeLines: 14,
      note: text(
        "Ta cần tìm điểm cắt j sao cho đoạn mới có sum >= last[j]. Tương đương P[i] >= need[j].",
        "Find a cut j whose new segment sum is at least last[j]. Equivalently, P[i] >= need[j].",
      ),
      phase: "choose",
      current: i,
      processed: i - 1,
    });

    while (deque.length > 1 && need[deque[1]] <= prefix[i]) {
      const nextCandidate = deque[1];
      const removed = deque.shift();
      snapshot({
        title: text(`Pop front j=${removed}: j=${nextCandidate} cũng hợp lệ và cho dp không nhỏ hơn`, `Pop front j=${removed}: j=${nextCandidate} is also valid with no smaller dp`),
        codeLines: [15, 16],
        note: text(
          `need[${nextCandidate}] = ${need[nextCandidate]} <= P[${i}] = ${prefix[i]}. Candidate ${nextCandidate} nằm muộn hơn nên dp của nó không nhỏ hơn candidate ${removed}.`,
          `need[${nextCandidate}] = ${need[nextCandidate]} <= P[${i}] = ${prefix[i]}. The later candidate ${nextCandidate} has no smaller dp than ${removed}.`,
        ),
        phase: "choose",
        current: i,
        processed: i - 1,
        compare: nextCandidate,
        removed,
        action: "pop-front",
      });
    }

    const j = deque[0];
    snapshot({
      title: text(`Chọn j = ${j} ở FRONT`, `Choose j = ${j} at the FRONT`),
      codeLines: 17,
      note: text(
        `Đoạn mới là nums[${j}..${i - 1}], sum = P[${i}] - P[${j}] = ${prefix[i] - prefix[j]}.`,
        `The new segment is nums[${j}..${i - 1}], sum = P[${i}] - P[${j}] = ${prefix[i] - prefix[j]}.`,
      ),
      phase: "update",
      current: i,
      processed: i - 1,
      chosen: j,
      action: "choose",
      segment: { start: j, end: i, sum: prefix[i] - prefix[j], previousLast: last[j] },
    });

    dp[i] = dp[j] + 1;
    last[i] = prefix[i] - prefix[j];
    need[i] = prefix[i] + last[i];
    parent[i] = j;
    snapshot({
      title: text(`dp[${i}] = ${dp[i]}, last[${i}] = ${last[i]}, need[${i}] = ${need[i]}`, `dp[${i}] = ${dp[i]}, last[${i}] = ${last[i]}, need[${i}] = ${need[i]}`),
      codeLines: [18, 19, 20, 21],
      note: text(
        `Từ cách chia tối ưu của prefix ${j}, thêm đoạn sum ${last[i]}. need[${i}] là prefix nhỏ nhất ở tương lai để nối thêm một đoạn không giảm.`,
        `Extend the optimal partition of prefix ${j} with segment sum ${last[i]}. need[${i}] is the smallest future prefix that can append another nondecreasing segment.`,
      ),
      phase: "update",
      current: i,
      processed: i,
      chosen: j,
      action: "update",
      segment: { start: j, end: i, sum: last[i], previousLast: last[j] },
    });

    while (deque.length && need[deque.at(-1)] >= need[i]) {
      const removed = deque.pop();
      snapshot({
        title: text(`Pop rear j=${removed}: need ${need[removed]} >= ${need[i]}`, `Pop rear j=${removed}: need ${need[removed]} >= ${need[i]}`),
        codeLines: [22, 23],
        note: text(
          `Candidate i=${i} mới hơn, dp không nhỏ hơn và threshold need=${need[i]} dễ đạt hơn hoặc bằng. Vì vậy j=${removed} không còn hữu ích.`,
          `Candidate i=${i} is later, has no smaller dp, and its need=${need[i]} is no harder to reach. Candidate j=${removed} is dominated.`,
        ),
        phase: "deque",
        current: i,
        processed: i,
        chosen: j,
        removed,
        action: "pop-rear",
        segment: { start: j, end: i, sum: last[i], previousLast: last[j] },
      });
    }

    deque.push(i);
    snapshot({
      title: text(`Push i=${i} vào REAR`, `Push i=${i} at the REAR`),
      codeLines: 24,
      note: text(
        "Deque tiếp tục tăng theo need; FRONT là điểm cắt tốt nhất đang dùng được cho prefix tiếp theo.",
        "The deque remains increasing by need; FRONT is the best usable cut for the next prefix.",
      ),
      phase: "deque",
      current: i,
      processed: i,
      chosen: j,
      action: "push",
      segment: { start: j, end: i, sum: last[i], previousLast: last[j] },
    });
  }

  const partition = [];
  for (let end = n; end > 0;) {
    const start = parent[end];
    partition.push({ start, end, values: nums.slice(start, end), sum: prefix[end] - prefix[start] });
    end = start;
  }
  partition.reverse();
  snapshot({
    title: text(`Kết quả = ${dp[n]} đoạn`, `Result = ${dp[n]} segments`),
    codeLines: 25,
    note: text(
      `Một cách chia tối ưu có các tổng [${partition.map((part) => part.sum).join(", ")}], là dãy không giảm dài ${dp[n]}.`,
      `One optimal partition has sums [${partition.map((part) => part.sum).join(", ")}], a nondecreasing sequence of length ${dp[n]}.`,
    ),
    phase: "result",
    current: n,
    processed: n,
    chosen: parent[n],
    action: "result",
    partition,
    final: true,
  });

  return { original: nums, answer: dp[n], steps };
}

function oceanView(nums) {
  const ans = [];
  let tallest = -Infinity;
  for (let i = nums.length - 1; i >= 0; i--) {
    if (nums[i] > tallest) ans.push(i);
    tallest = Math.max(tallest, nums[i]);
  }
  return ans.reverse();
}

function maximumOfMinimums(nums) {
  const n = nums.length, ans = Array(n).fill(0), left = Array(n).fill(-1), right = Array(n).fill(n), stack = [];
  for (let i = 0; i < n; i++) {
    while (stack.length && nums[stack.at(-1)] >= nums[i]) right[stack.pop()] = i;
    left[i] = stack.length ? stack.at(-1) : -1;
    stack.push(i);
  }
  for (let i = 0; i < n; i++) ans[right[i] - left[i] - 2] = Math.max(ans[right[i] - left[i] - 2], nums[i]);
  for (let i = n - 2; i >= 0; i--) ans[i] = Math.max(ans[i], ans[i + 1]);
  return ans;
}

function buildSteps1950(input) {
  const nums = parseNums(input, "nums");
  if (nums.length > 12) throw new Error("Use up to 12 numbers so every boundary and window-size bucket stays readable.");
  if (nums.some((value) => value <= 0)) throw new Error("nums must contain positive integers.");

  const n = nums.length;
  const left = Array(n).fill(-1);
  const right = Array(n).fill(n);
  const leftKnown = Array(n).fill(false);
  const rightKnown = Array(n).fill(false);
  const answer = Array(n).fill(0);
  const stack = [];
  const steps = [];

  const stackText = () => `[${stack.map((index) => `${index}:${nums[index]}`).join(", ")}]`;
  const snap = ({
    phase,
    title,
    note,
    codeLines,
    current = -1,
    compared = -1,
    popped = -1,
    activeLength = 0,
    ownerRange = null,
    bucketBefore = null,
    sourceLength = 0,
    finalizedFrom = n + 1,
    action = "",
    final = false,
  }) => {
    const highlight = [current, compared, popped].filter((index, position, all) => index >= 0 && all.indexOf(index) === position);
    const phaseIndex = phase.startsWith("boundary") || phase === "rule"
      ? 0
      : phase.startsWith("bucket")
        ? 1
        : phase.startsWith("fill")
          ? 2
          : 3;
    steps.push({
      title,
      arr: [...nums],
      sub: nums.map((value, index) => {
        const l = leftKnown[index] ? left[index] : "?";
        const r = rightKnown[index] ? right[index] : "?";
        return `i=${index} · value=${value} · L=${l} · R=${r}`;
      }),
      highlight,
      mark: leftKnown.map((known, index) => known && rightKnown[index] ? index : -1).filter((index) => index >= 0),
      codeLines: Array.isArray(codeLines) ? codeLines : [codeLines],
      final,
      vars: [
        { name: "i", value: current >= 0 ? current : "-" },
        { name: "stack", value: stackText() },
        { name: "left", value: arrText(left.map((value, index) => leftKnown[index] ? value : "?")) },
        { name: "right", value: arrText(right.map((value, index) => rightKnown[index] ? value : "?")) },
        { name: "answer", value: arrText(answer) },
      ],
      note,
      maxMin1950View: {
        phase,
        phaseIndex,
        nums: [...nums],
        left: [...left],
        right: [...right],
        leftKnown: [...leftKnown],
        rightKnown: [...rightKnown],
        stack: [...stack],
        answer: [...answer],
        current,
        compared,
        popped,
        activeLength,
        ownerRange: ownerRange ? { ...ownerRange } : null,
        bucketBefore,
        sourceLength,
        finalizedFrom,
        action,
        explanation: note,
      },
    });
  };

  snap({
    phase: "rule",
    title: text("Mục tiêu: đáp án theo từng độ dài cửa sổ", "Goal: one answer for every window size"),
    note: text(
      "Mỗi nums[i] sẽ sở hữu khoảng lớn nhất mà nó vẫn là minimum. Độ dài khoảng đó cho biết bucket mà nums[i] có thể cập nhật.",
      "Each nums[i] owns the widest interval where it remains the minimum. That interval length identifies the bucket it can update.",
    ),
    codeLines: [2, 3, 4, 5],
    action: "span(i) = right[i] - left[i] - 1",
  });

  for (let i = 0; i < n; i++) {
    snap({
      phase: "boundary-select",
      title: text(`Xét i=${i}, nums[i]=${nums[i]}`, `Visit i=${i}, nums[i]=${nums[i]}`),
      note: text(
        "Stack tăng dần theo value. Ta loại các value lớn hơn hoặc bằng current vì current là biên nhỏ hơn gần nhất bên phải của chúng.",
        "The stack is increasing by value. Remove values greater than or equal to current because current is their nearest smaller boundary on the right.",
      ),
      codeLines: 6,
      current: i,
      action: `current = ${i}:${nums[i]}`,
    });

    while (stack.length) {
      const top = stack.at(-1);
      snap({
        phase: "boundary-compare",
        title: text(`So sánh stack top ${nums[top]} với current ${nums[i]}`, `Compare stack top ${nums[top]} with current ${nums[i]}`),
        note: nums[top] >= nums[i]
          ? text(`${nums[top]} ≥ ${nums[i]}, nên index ${top} phải rời stack.`, `${nums[top]} ≥ ${nums[i]}, so index ${top} must leave the stack.`)
          : text(`${nums[top]} < ${nums[i]}, nên index ${top} chính là previous smaller của i=${i}.`, `${nums[top]} < ${nums[i]}, so index ${top} is the previous smaller boundary for i=${i}.`),
        codeLines: 7,
        current: i,
        compared: top,
        action: `${nums[top]} ${nums[top] >= nums[i] ? "≥" : "<"} ${nums[i]}`,
      });
      if (nums[top] < nums[i]) break;

      const removed = stack.pop();
      right[removed] = i;
      rightKnown[removed] = true;
      snap({
        phase: "boundary-pop",
        title: text(`Pop index ${removed}; right[${removed}] = ${i}`, `Pop index ${removed}; right[${removed}] = ${i}`),
        note: text(
          `Index ${i} là vị trí đầu tiên bên phải có value ≤ nums[${removed}], nên khoảng của ${removed} không thể đi qua đây.`,
          `Index ${i} is the first position on the right with value ≤ nums[${removed}], so ${removed}'s interval cannot cross it.`,
        ),
        codeLines: 8,
        current: i,
        popped: removed,
        action: `right[${removed}] = ${i}`,
      });
    }

    left[i] = stack.length ? stack.at(-1) : -1;
    leftKnown[i] = true;
    snap({
      phase: "boundary-left",
      title: text(`left[${i}] = ${left[i]}`, `left[${i}] = ${left[i]}`),
      note: left[i] === -1
        ? text("Stack rỗng: không có phần tử nhỏ hơn ở bên trái, dùng biên giả -1.", "The stack is empty: there is no smaller value on the left, so use sentinel -1.")
        : text(`Đỉnh stack index ${left[i]} có value ${nums[left[i]]} < ${nums[i]}.`, `Stack top index ${left[i]} has value ${nums[left[i]]} < ${nums[i]}.`),
      codeLines: 9,
      current: i,
      compared: left[i],
      action: `left[${i}] = ${left[i]}`,
    });

    stack.push(i);
    snap({
      phase: "boundary-push",
      title: text(`Push index ${i} vào stack`, `Push index ${i} onto the stack`),
      note: text("Stack lại tăng dần; đỉnh là candidate gần nhất cho index tiếp theo.", "The stack is increasing again; its top is the nearest candidate for the next index."),
      codeLines: 10,
      current: i,
      action: `push ${i}:${nums[i]}`,
    });
  }

  stack.forEach((index) => { rightKnown[index] = true; });
  snap({
    phase: "boundary-done",
    title: text("Hoàn tất hai biên L và R", "Both L and R boundaries are ready"),
    note: text(
      `Các index còn trong stack không gặp value nhỏ hơn hoặc bằng ở bên phải, nên giữ biên giả R=n=${n}.`,
      `Indices still on the stack never meet a smaller-or-equal value on the right, so their sentinel boundary remains R=n=${n}.`,
    ),
    codeLines: [4, 8, 9, 10],
    action: "Every index now has L and R",
  });

  snap({
    phase: "bucket-init",
    title: text("Tạo một bucket cho mỗi window size", "Create one bucket for every window size"),
    note: text("answer[len-1] lưu minimum lớn nhất đã biết cho các cửa sổ dài len.", "answer[len-1] stores the largest known minimum for windows of length len."),
    codeLines: 11,
    action: `answer = ${arrText(answer)}`,
  });

  for (let i = 0; i < n; i++) {
    const size = right[i] - left[i] - 1;
    const ownerRange = { start: left[i] + 1, end: right[i] - 1, length: size };
    snap({
      phase: "bucket-span",
      title: text(`i=${i} làm minimum trên đoạn [${ownerRange.start}..${ownerRange.end}]`, `i=${i} is minimum on [${ownerRange.start}..${ownerRange.end}]`),
      note: text(
        `Hai biên ${left[i]} và ${right[i]} chặn nums[${i}]=${nums[i]}; độ dài lớn nhất là ${right[i]} - ${left[i]} - 1 = ${size}.`,
        `Boundaries ${left[i]} and ${right[i]} stop nums[${i}]=${nums[i]}; its maximum length is ${right[i]} - ${left[i]} - 1 = ${size}.`,
      ),
      codeLines: 13,
      current: i,
      activeLength: size,
      ownerRange,
      action: `size = ${right[i]} - (${left[i]}) - 1 = ${size}`,
    });

    const before = answer[size - 1];
    answer[size - 1] = Math.max(answer[size - 1], nums[i]);
    snap({
      phase: "bucket-write",
      title: text(`Bucket len=${size}: max(${before}, ${nums[i]}) = ${answer[size - 1]}`, `Bucket len=${size}: max(${before}, ${nums[i]}) = ${answer[size - 1]}`),
      note: text(
        `nums[${i}] là một candidate cho minimum lớn nhất của window dài ${size}.`,
        `nums[${i}] is a candidate for the largest minimum among windows of length ${size}.`,
      ),
      codeLines: 14,
      current: i,
      activeLength: size,
      ownerRange,
      bucketBefore: before,
      action: `answer[${size - 1}] = ${answer[size - 1]}`,
    });
  }

  snap({
    phase: "fill-start",
    title: text("Các bucket còn trống cần được lan truyền", "Missing buckets need right-to-left propagation"),
    note: text(
      "Nếu một value là minimum của cửa sổ dài hơn, nó cũng xuất hiện trong một cửa sổ ngắn hơn. Vì vậy lấy max với bucket ngay bên phải.",
      "If a value is the minimum of a longer window, it also belongs to a shorter window. Therefore take the maximum with the bucket immediately to the right.",
    ),
    codeLines: 15,
    finalizedFrom: n,
    action: "answer[len] = max(answer[len], answer[len + 1])",
  });

  for (let index = n - 2; index >= 0; index--) {
    const length = index + 1;
    const before = answer[index];
    const source = answer[index + 1];
    snap({
      phase: "fill-compare",
      title: text(`So sánh bucket len=${length} với len=${length + 1}`, `Compare bucket len=${length} with len=${length + 1}`),
      note: text(
        `Giữ candidate tốt hơn giữa ${before} và ${source}.`,
        `Keep the better candidate between ${before} and ${source}.`,
      ),
      codeLines: 16,
      activeLength: length,
      sourceLength: length + 1,
      finalizedFrom: length + 1,
      bucketBefore: before,
      action: `max(${before}, ${source})`,
    });
    answer[index] = Math.max(before, source);
    snap({
      phase: "fill-write",
      title: text(`answer cho window dài ${length} = ${answer[index]}`, `answer for window length ${length} = ${answer[index]}`),
      note: text(
        `Bucket len=${length} đã hoàn tất; tiếp tục dịch sang trái.`,
        `The len=${length} bucket is final; continue one position to the left.`,
      ),
      codeLines: 16,
      activeLength: length,
      sourceLength: length + 1,
      finalizedFrom: length,
      bucketBefore: before,
      action: `answer[${index}] = ${answer[index]}`,
    });
  }

  snap({
    phase: "done",
    title: text(`Kết quả = ${arrText(answer)}`, `Result = ${arrText(answer)}`),
    note: text("Vị trí j trong answer tương ứng window size j+1.", "Position j in answer corresponds to window size j+1."),
    codeLines: 17,
    finalizedFrom: 1,
    action: `return ${arrText(answer)}`,
    final: true,
  });

  return { original: nums, answer, steps };
}

function visiblePeopleGrid(input) {
  const grid = parseMatrix(input);
  const rows = grid.length, cols = grid[0].length;
  const ans = Array.from({ length: rows }, () => Array(cols).fill(0));
  for (let r = 0; r < rows; r++) {
    const stack = [];
    for (let c = cols - 1; c >= 0; c--) {
      while (stack.length && grid[r][c] > stack.at(-1)) { ans[r][c]++; stack.pop(); }
      if (stack.length) ans[r][c]++;
      stack.push(grid[r][c]);
    }
  }
  for (let c = 0; c < cols; c++) {
    const stack = [];
    for (let r = rows - 1; r >= 0; r--) {
      while (stack.length && grid[r][c] > stack.at(-1)) { ans[r][c]++; stack.pop(); }
      if (stack.length) ans[r][c]++;
      stack.push(grid[r][c]);
    }
  }
  return { original: grid.flat(), answer: ans.flat(), steps: genericSteps({ nums: grid.flat(), title: text("Visible people grid", "Visible people grid"), answer: ans.flat(), note: text("Áp dụng logic visible people bằng stack cho từng hàng và từng cột.", "Apply visible-people stack logic to every row and column.") }) };
}

function jumpGameVIII(nums) {
  return nums.length <= 1 ? 0 : "optimized monotonic graph DP";
}

function visibleMountains(input) {
  const peaks = parsePairs(input, "peaks");
  let count = 0;
  peaks.forEach(([x, y], i) => {
    const covered = peaks.some(([a, b], j) => j !== i && Math.abs(x - a) + y <= b);
    if (!covered) count++;
  });
  return { original: peaks.flat(), answer: count, steps: genericSteps({ nums: peaks.map((p) => p[1]), title: text("Visible mountains", "Visible mountains"), answer: count, note: text("Biến mỗi núi thành interval [x-y, x+y]; stack/sort loại interval bị che.", "Convert each mountain to [x-y, x+y]; sorting plus stack removes covered intervals.") }) };
}

function buildSteps2345(input) {
  const peaks = parsePairs(input, "peaks");
  if (peaks.length > 8) throw new Error("Use up to 8 mountains so every coverage interval stays readable.");
  if (peaks.some(([, y]) => y <= 0)) throw new Error("Every mountain height y must be positive.");

  const intervals = peaks.map(([x, y], index) => ({
    index,
    x,
    y,
    left: x - y,
    right: x + y,
  }));
  const frequencies = new Map();
  for (const interval of intervals) {
    const key = `${interval.left},${interval.right}`;
    frequencies.set(key, (frequencies.get(key) || 0) + 1);
  }
  const duplicateCounts = intervals.map((interval) => frequencies.get(`${interval.left},${interval.right}`));
  const sorted = [...intervals].sort((first, second) => first.left - second.left || second.right - first.right || first.index - second.index);
  const converted = Array(peaks.length).fill(false);
  const states = Array(peaks.length).fill("pending");
  const coveredBy = Array(peaks.length).fill(null);
  const steps = [];
  let farthestRight = null;
  let farthestOwner = -1;
  let visible = 0;

  const snapshot = ({
    phase,
    codeLines,
    title,
    note,
    current = -1,
    sortedPosition = -1,
    previousFarthest = farthestRight,
    action = "",
    formula = "",
    final = false,
  }) => {
    const phaseIndex = phase === "convert" ? 0
      : phase === "duplicates" ? 1
        : phase === "sort" ? 2
          : phase === "sweep" ? 3 : 4;
    steps.push({
      title,
      note,
      final,
      arr: peaks.map(([, y]) => y),
      sub: peaks.map(([x, y], index) => `i=${index} · peak=(${x},${y}) · interval=[${x - y},${x + y}]`),
      highlight: current >= 0 ? [current] : [],
      mark: states.map((state, index) => state === "visible" ? index : -1).filter((index) => index >= 0),
      codeLines,
      vars: [
        { name: "mountain", value: current >= 0 ? `i=${current} · (${peaks[current].join(",")})` : "—" },
        { name: "farthest right", value: farthestRight ?? "—" },
        { name: "cover owner", value: farthestOwner >= 0 ? `i=${farthestOwner}` : "—" },
        { name: "visible", value: visible },
      ],
      visibleMountains2345View: {
        peaks: peaks.map((peak) => [...peak]),
        intervals: intervals.map((interval) => ({ ...interval })),
        sorted: sorted.map((interval) => ({ ...interval })),
        converted: [...converted],
        duplicateCounts: [...duplicateCounts],
        states: [...states],
        coveredBy: [...coveredBy],
        phase,
        phaseIndex,
        current,
        sortedPosition,
        farthestRight,
        previousFarthest,
        farthestOwner,
        visible,
        action,
        formula,
      },
    });
  };

  snapshot({
    phase: "convert",
    codeLines: [1, 3, 4, 5],
    title: text("Bước 1: đổi mountain thành interval", "Step 1: convert each mountain into an interval"),
    note: text("Mountain có peak (x,y) chạm mặt đất tại x-y và x+y, nên toàn bộ vùng phủ là [x-y, x+y].", "A mountain with peak (x,y) meets the ground at x-y and x+y, so its full coverage is [x-y, x+y]."),
    action: "(x, y) → [x − y, x + y]",
  });
  for (const interval of intervals) {
    converted[interval.index] = true;
    snapshot({
      phase: "convert",
      codeLines: [5],
      current: interval.index,
      title: text(`Peak (${interval.x},${interval.y}) → [${interval.left},${interval.right}]`, `Peak (${interval.x},${interval.y}) → [${interval.left},${interval.right}]`),
      note: text(`Biên trái = ${interval.x}-${interval.y}=${interval.left}; biên phải = ${interval.x}+${interval.y}=${interval.right}.`, `Left = ${interval.x}-${interval.y}=${interval.left}; right = ${interval.x}+${interval.y}=${interval.right}.`),
      action: `(${interval.x}, ${interval.y}) → [${interval.left}, ${interval.right}]`,
      formula: `[x-y, x+y] = [${interval.left}, ${interval.right}]`,
    });
  }

  snapshot({
    phase: "duplicates",
    codeLines: [6],
    title: text("Bước 2: đếm mountain trùng nhau", "Step 2: count duplicate mountains"),
    note: text("Hai interval giống hệt nhau che phủ lẫn nhau, nên không interval nào trong nhóm duplicate được tính visible.", "Identical intervals cover one another, so no mountain in a duplicate group is counted as visible."),
    action: "frequency = Counter(intervals)",
  });
  for (const interval of intervals) {
    const count = duplicateCounts[interval.index];
    snapshot({
      phase: "duplicates",
      codeLines: [6],
      current: interval.index,
      title: text(`[${interval.left},${interval.right}] xuất hiện ${count} lần`, `[${interval.left},${interval.right}] appears ${count} time(s)`),
      note: text(count > 1 ? "Mountain này thuộc nhóm duplicate và sẽ không được cộng vào visible." : "Interval là duy nhất, nên vẫn có thể visible nếu không bị interval khác chứa.", count > 1 ? "This mountain belongs to a duplicate group and cannot be counted as visible." : "This interval is unique, so it can still be visible if no other interval contains it."),
      action: `frequency[(${interval.left},${interval.right})] = ${count}`,
    });
  }

  snapshot({
    phase: "sort",
    codeLines: [7],
    title: text("Bước 3: sort left tăng, right giảm", "Step 3: sort left ascending, right descending"),
    note: text("Nếu hai mountain có cùng left, mountain vươn xa hơn phải đứng trước để che mountain ngắn hơn ngay trong lúc sweep.", "If two mountains share the same left, the one reaching farther right must come first so it covers the shorter one during the sweep."),
    action: "sort key = (left ↑, right ↓)",
    formula: sorted.map((interval) => `[${interval.left},${interval.right}]`).join(" → "),
  });

  snapshot({
    phase: "sweep",
    codeLines: [8, 9],
    title: text("Bước 4: quét và giữ farthestRight", "Step 4: sweep while tracking farthestRight"),
    note: text("Sau khi sort, mọi interval trước current đều bắt đầu không muộn hơn current. Vì vậy chỉ cần biết biên phải xa nhất.", "After sorting, every previous interval starts no later than current. Therefore, only the farthest right endpoint is needed."),
    action: "visible = 0 · farthestRight = −∞",
  });
  for (let position = 0; position < sorted.length; position++) {
    const interval = sorted[position];
    const previousFarthest = farthestRight;
    const extendsRight = farthestRight == null || interval.right > farthestRight;
    snapshot({
      phase: "sweep",
      codeLines: [10, 11],
      current: interval.index,
      sortedPosition: position,
      previousFarthest,
      title: text(`Xét interval [${interval.left},${interval.right}]`, `Inspect interval [${interval.left},${interval.right}]`),
      note: text(extendsRight ? `right ${interval.right} vượt farthestRight ${farthestRight ?? "-∞"}, nên không bị interval trước chứa.` : `right ${interval.right} không vượt farthestRight ${farthestRight}; interval này bị che hoàn toàn.`, extendsRight ? `right ${interval.right} exceeds farthestRight ${farthestRight ?? "-∞"}, so no previous interval contains it.` : `right ${interval.right} does not exceed farthestRight ${farthestRight}; this interval is fully covered.`),
      action: `${interval.right} ${extendsRight ? ">" : "≤"} ${farthestRight ?? "−∞"}`,
      formula: `right=${interval.right} ${extendsRight ? ">" : "≤"} farthestRight=${farthestRight ?? "−∞"}`,
    });

    if (!extendsRight) {
      states[interval.index] = duplicateCounts[interval.index] > 1 ? "duplicate" : "covered";
      coveredBy[interval.index] = farthestOwner;
      snapshot({
        phase: "sweep",
        codeLines: [11],
        current: interval.index,
        sortedPosition: position,
        previousFarthest,
        title: text(`Mountain i=${interval.index} bị che bởi i=${farthestOwner}`, `Mountain i=${interval.index} is covered by i=${farthestOwner}`),
        note: text(duplicateCounts[interval.index] > 1 ? "Mountain trùng nhau che phủ lẫn nhau; duplicate không visible." : `Interval nằm trọn trong vùng đã phủ tới ${farthestRight}.`, duplicateCounts[interval.index] > 1 ? "Identical mountains cover one another; duplicates are not visible." : `The interval lies completely inside coverage ending at ${farthestRight}.`),
        action: duplicateCounts[interval.index] > 1 ? "DUPLICATE → not visible" : "COVERED → not visible",
      });
      continue;
    }

    if (duplicateCounts[interval.index] === 1) {
      visible++;
      states[interval.index] = "visible";
      snapshot({
        phase: "sweep",
        codeLines: [12, 13],
        current: interval.index,
        sortedPosition: position,
        previousFarthest,
        title: text(`Mountain i=${interval.index} visible: count = ${visible}`, `Mountain i=${interval.index} is visible: count = ${visible}`),
        note: text("Interval mở rộng vùng phủ và chỉ xuất hiện một lần, nên mountain này được nhìn thấy.", "The interval extends coverage and occurs once, so this mountain is visible."),
        action: `frequency = 1 → visible = ${visible}`,
      });
    } else {
      states[interval.index] = "duplicate";
      snapshot({
        phase: "sweep",
        codeLines: [12],
        current: interval.index,
        sortedPosition: position,
        previousFarthest,
        title: text(`Mountain i=${interval.index} mở rộng biên nhưng là duplicate`, `Mountain i=${interval.index} extends the boundary but is duplicated`),
        note: text(`Interval xuất hiện ${duplicateCounts[interval.index]} lần, nên các mountain giống nhau che phủ lẫn nhau.`, `The interval appears ${duplicateCounts[interval.index]} times, so the identical mountains cover one another.`),
        action: `frequency = ${duplicateCounts[interval.index]} → +0 visible`,
      });
    }
    farthestRight = interval.right;
    farthestOwner = interval.index;
    snapshot({
      phase: "sweep",
      codeLines: [14],
      current: interval.index,
      sortedPosition: position,
      previousFarthest,
      title: text(`farthestRight = ${farthestRight}`, `farthestRight = ${farthestRight}`),
      note: text(`Mountain i=${interval.index} hiện là interval vươn xa nhất sang phải.`, `Mountain i=${interval.index} now reaches farthest to the right.`),
      action: `farthestRight = ${interval.right}`,
      formula: `farthestRight: ${previousFarthest ?? "−∞"} → ${farthestRight}`,
    });
  }

  snapshot({
    phase: "done",
    codeLines: [15],
    final: true,
    title: text(`Return ${visible}`, `Return ${visible}`),
    note: text("Chỉ các interval duy nhất và mở rộng farthestRight mới được tính visible.", "Only unique intervals that extend farthestRight are counted as visible."),
    action: `return ${visible}`,
    formula: `visible mountains = ${visible}`,
  });
  return { original: peaks.flat(), answer: visible, steps };
}

function maximumLengthSemiDecreasing(nums) {
  const stack = [];
  for (let i = 0; i < nums.length; i++) if (!stack.length || nums[i] > nums[stack.at(-1)]) stack.push(i);
  let ans = 0;
  for (let j = nums.length - 1; j >= 0; j--) while (stack.length && nums[stack.at(-1)] > nums[j]) ans = Math.max(ans, j - stack.pop() + 1);
  return ans;
}

function maximalRangeMaximum(nums) {
  const n = nums.length, ans = Array(n).fill(0), stack = [];
  for (let i = 0; i <= n; i++) {
    const cur = i === n ? Infinity : nums[i];
    while (stack.length && nums[stack.at(-1)] < cur) {
      const mid = stack.pop();
      const left = stack.length ? stack.at(-1) : -1;
      ans[mid] = i - left - 1;
    }
    stack.push(i);
  }
  return ans;
}

function buildSteps2832(input) {
  const nums = parseNums(input, "nums");
  if (nums.length > 14) throw new Error("Use at most 14 numbers so the stack stays readable.");
  const n = nums.length;
  const steps = [];
  const ans = Array(n).fill(0);

  // ── helpers ──────────────────────────────────────────────────────────────
  const stackText = (st) =>
    st.length ? `[${st.map((idx) => `${idx}(${nums[idx]})`).join(", ")}]` : "[]";
  const ansText = () => `[${ans.join(", ")}]`;
  const makeSub = (st, cur) =>
    nums.map((_, idx) => {
      const inStack = st.includes(idx);
      const resolved = ans[idx] > 0;
      if (idx === cur && cur >= 0) return `i=${idx} ← current`;
      if (resolved) return `i=${idx} · range=${ans[idx]}`;
      if (inStack) return `i=${idx} · pending`;
      return `i=${idx}`;
    });

  // ── step helper ──────────────────────────────────────────────────────────
  function snap({ title, note, codeLines, cur = -1, resolved = [], vars = [], final = false, stack: st }) {
    const hlIdx = cur >= 0 && cur < n ? [cur] : [];
    steps.push({
      title,
      note,
      codeLines,
      arr: [...nums],
      sub: makeSub(st, cur),
      highlight: hlIdx,
      mark: [...resolved],
      vars,
      final,
    });
  }

  // ── initial step ─────────────────────────────────────────────────────────
  const stack = [];
  const resolved = [];

  snap({
    title: text(`Mảng có ${n} phần tử`, `Array of ${n} elements`),
    note: text(
      "Với mỗi index i, ta cần tìm range [l, r] lớn nhất sao cho nums[i] là MAXIMUM TUYỆT ĐỐI trong đó. " +
      "Dùng stack giảm dần: mỗi phần tử được pop khi có phần tử lớn hơn xuất hiện bên phải.",
      "For each index i, find the largest range [l, r] where nums[i] is the STRICT MAXIMUM. " +
      "Use a decreasing stack: a bar is popped when a larger bar appears to its right.",
    ),
    codeLines: [1, 2],
    vars: [{ name: "nums", value: `[${nums.join(", ")}]` }, { name: "n", value: n }],
    stack: [...stack],
  });

  snap({
    title: text("Khởi tạo stack rỗng + ans = [0, …, 0]", "Initialize empty stack + ans = [0, …, 0]"),
    note: text(
      "Stack lưu INDEX các phần tử còn chờ biết biên phải (theo thứ tự giảm dần giá trị). " +
      "ans[i] sẽ là độ dài range lớn nhất mà nums[i] là max.",
      "The stack stores INDICES of bars waiting for their right boundary (decreasing by value). " +
      "ans[i] will be the length of the largest range where nums[i] is the maximum.",
    ),
    codeLines: [3, 4],
    vars: [{ name: "stack", value: stackText(stack) }, { name: "ans", value: ansText() }],
    stack: [...stack],
  });

  // ── main loop: i = 0..n (i == n is the sentinel) ─────────────────────────
  for (let i = 0; i <= n; i++) {
    const cur = i === n ? Infinity : nums[i];
    const isSentinel = i === n;

    snap({
      title: isSentinel
        ? text("i = n: sentinel +∞ để flush stack còn lại", "i = n: sentinel +∞ to flush the remaining stack")
        : text(`i = ${i}: xét nums[${i}] = ${cur}`, `i = ${i}: process nums[${i}] = ${cur}`),
      note: isSentinel
        ? text(
            "Thêm sentinel +∞ vào cuối để buộc pop tất cả phần tử còn trong stack và tính ans cho chúng.",
            "Append a sentinel +∞ at the end to force-pop all remaining stack entries and compute their ans.",
          )
        : text(
            `nums[${i}] = ${cur}. Nếu nums[${i}] lớn hơn đỉnh stack thì đỉnh đó biết được biên PHẢI của nó.`,
            `nums[${i}] = ${cur}. If nums[${i}] is larger than the stack top, that top now knows its RIGHT boundary.`,
          ),
      codeLines: [5],
      cur: isSentinel ? -1 : i,
      vars: [
        { name: "i", value: isSentinel ? "n (sentinel)" : i },
        { name: "stack", value: stackText(stack) },
        { name: "ans", value: ansText() },
      ],
      stack: [...stack],
      resolved: [...resolved],
    });

    // pop loop
    while (stack.length && nums[stack.at(-1)] < cur) {
      const mid = stack.pop();
      const left = stack.length ? stack.at(-1) : -1;
      ans[mid] = i - left - 1;
      resolved.push(mid);

      snap({
        title: text(
          `Pop i=${mid} (val=${nums[mid]}): biên PHẢI = ${i - 1}, biên TRÁI = ${left}`,
          `Pop i=${mid} (val=${nums[mid]}): RIGHT boundary = ${i - 1}, LEFT boundary = ${left}`,
        ),
        note: text(
          `nums[${mid}]=${nums[mid]} < nums[${isSentinel ? "∞" : i}]=${isSentinel ? "∞" : cur}. ` +
          `Biên phải là ${i - 1} (index trước phần tử lớn hơn). ` +
          `Biên trái là ${left < 0 ? "-1 (hết mảng)" : `${left} (đỉnh stack còn lại)`}. ` +
          `ans[${mid}] = ${i} - ${left} - 1 = ${ans[mid]}.`,
          `nums[${mid}]=${nums[mid]} < nums[${isSentinel ? "∞" : i}]=${isSentinel ? "∞" : cur}. ` +
          `Right boundary is ${i - 1} (index before the larger bar). ` +
          `Left boundary is ${left < 0 ? "-1 (start of array)" : `${left} (remaining stack top)`}. ` +
          `ans[${mid}] = ${i} - ${left} - 1 = ${ans[mid]}.`,
        ),
        codeLines: [6, 7, 8],
        cur: isSentinel ? -1 : i,
        vars: [
          { name: `pop mid=${mid}`, value: nums[mid] },
          { name: `left boundary`, value: left < 0 ? "-1" : `${left} (val=${nums[left]})` },
          { name: `ans[${mid}]`, value: ans[mid] },
          { name: "stack", value: stackText(stack) },
          { name: "ans", value: ansText() },
        ],
        stack: [...stack],
        resolved: [...resolved],
      });
    }

    if (!isSentinel) {
      stack.push(i);
      snap({
        title: text(`Push i=${i} (val=${cur}) vào stack`, `Push i=${i} (val=${cur}) onto the stack`),
        note: text(
          `nums[${i}] = ${cur} không phá tính giảm dần của stack → push vào để chờ biên phải.`,
          `nums[${i}] = ${cur} does not break the decreasing order → push and wait for the right boundary.`,
        ),
        codeLines: [9],
        cur: i,
        vars: [
          { name: "push i", value: i },
          { name: "stack", value: stackText(stack) },
        ],
        stack: [...stack],
        resolved: [...resolved],
      });
    }
  }

  // ── final step ───────────────────────────────────────────────────────────
  snap({
    title: text(`Kết quả: ans = [${ans.join(", ")}]`, `Result: ans = [${ans.join(", ")}]`),
    note: text(
      `ans[i] = độ dài range lớn nhất mà nums[i] là max. Phần tử có giá trị lớn hơn có range rộng hơn.`,
      `ans[i] = length of the largest range where nums[i] is the maximum. Larger values have wider ranges.`,
    ),
    codeLines: [10],
    vars: [{ name: "ans", value: ansText() }],
    stack: [...stack],
    resolved: [...Array.from({ length: n }, (_, i) => i)],
    final: true,
  });

  return { original: nums, answer: ans, steps };
}

function validSubarrays(nums) {
  const stack = [];
  let ans = 0;
  for (const num of nums) {
    while (stack.length && stack.at(-1) > num) stack.pop();
    stack.push(num);
    ans += stack.length;
  }
  return ans;
}

function buildSteps1063(input) {
  const nums = parseNums(input, "nums");
  const n = nums.length;
  if (n < 1 || n > 10) throw new Error("Use 1 to 10 integers for this visualization.");
  const stack = [];
  const contributions = Array(n).fill(null);
  const steps = [];
  let answer = 0;

  const snapshot = ({ phase, line, current = -1, comparedIndex = -1, popped = -1, poppedThisRound = [], currentStarts = [], action = "", final = false, title, note }) => {
    const phaseIndex = ["setup", "scan"].includes(phase) ? 0
      : ["while", "pop"].includes(phase) ? 1
        : phase === "push" ? 2
          : phase === "count" ? 3
            : phase === "done" ? 4 : 0;
    steps.push({
      title,
      note,
      final,
      arr: [...nums],
      sub: nums.map((_, index) => `index ${index}`),
      highlight: current >= 0 ? [current] : [],
      mark: stack.filter((index) => index !== current),
      codeLines: [line],
      vars: [
        { name: "i", value: current >= 0 ? `${current} : ${nums[current]}` : "—" },
        { name: "stack top", value: comparedIndex >= 0 ? `${comparedIndex} : ${nums[comparedIndex]}` : "—" },
        { name: "stack", value: `[${stack.map((index) => `${index}:${nums[index]}`).join(", ")}]` },
        { name: "popped at i", value: `[${poppedThisRound.join(", ")}]` },
        { name: "answer", value: answer },
      ],
      validSubarrays1063View: {
        nums: [...nums], stack: [...stack], contributions: [...contributions], answer,
        phase, phaseIndex, current, comparedIndex, popped, poppedThisRound: [...poppedThisRound], currentStarts: [...currentStarts], action,
      },
    });
  };

  snapshot({ phase: "setup", line: 1, title: text("Tạo lớp Solution", "Create the Solution class"), note: text("Đếm các subarray mà phần tử đầu tiên là giá trị nhỏ nhất trong subarray.", "Count subarrays whose first element is the smallest value in that subarray.") });
  snapshot({ phase: "setup", line: 2, title: text(`Nhận nums có ${n} phần tử`, `Receive nums with ${n} values`), note: text("Ta quét từng right endpoint và đếm số left endpoint hợp lệ cho endpoint đó.", "Scan each right endpoint and count the valid left endpoints for it.") });
  snapshot({ phase: "setup", line: 3, title: text("Khởi tạo stack = []", "Initialize stack = []"), note: text("Stack lưu index theo giá trị không giảm; mỗi index trong stack là một left endpoint còn hợp lệ.", "The stack stores indices in non-decreasing value order; each is still a valid left endpoint.") });
  snapshot({ phase: "setup", line: 4, title: text("Khởi tạo answer = 0", "Initialize answer = 0"), note: text("answer sẽ cộng số valid subarray kết thúc tại từng index i.", "answer accumulates the valid subarrays ending at each index i.") });

  for (let current = 0; current < n; current++) {
    const poppedThisRound = [];
    snapshot({ phase: "scan", line: 5, current, comparedIndex: stack.at(-1) ?? -1, poppedThisRound, title: text(`Xét right endpoint i = ${current}`, `Inspect right endpoint i = ${current}`), note: text(`Mọi subarray mới đều kết thúc tại ${current} (value ${nums[current]}).`, `Every new subarray ends at ${current} (value ${nums[current]}).`) });
    while (true) {
      const top = stack.at(-1);
      const shouldPop = top != null && nums[top] > nums[current];
      snapshot({ phase: "while", line: 6, current, comparedIndex: top ?? -1, poppedThisRound, action: top == null ? "stack is empty" : `${nums[top]} > ${nums[current]} is ${shouldPop}`, title: text(shouldPop ? `nums[${top}] = ${nums[top]} > ${nums[current]} = ${nums[current]} → pop` : "Kiểm tra điều kiện pop", shouldPop ? `nums[${top}] = ${nums[top]} > ${nums[current]} = ${nums[current]} → pop` : "Check the pop condition"), note: text(top == null ? "Stack rỗng nên không còn left endpoint nào cần loại." : shouldPop ? `Index ${top} không thể là minimum của subarray kéo dài tới ${current}.` : `Đỉnh stack ${top} vẫn ≤ value hiện tại nên còn hợp lệ.`, top == null ? "The stack is empty, so no left endpoint remains to remove." : shouldPop ? `Index ${top} cannot be the minimum of a subarray extended to ${current}.` : `Stack top ${top} is still ≤ the current value, so it remains valid.`) });
      if (!shouldPop) break;
      const popped = stack.pop();
      poppedThisRound.push(popped);
      snapshot({ phase: "pop", line: 7, current, comparedIndex: popped, popped, poppedThisRound, action: `pop ${popped}:${nums[popped]}`, title: text(`pop index ${popped}`, `pop index ${popped}`), note: text(`Vì ${nums[popped]} > ${nums[current]}, subarray bắt đầu ở ${popped} sẽ không còn hợp lệ nếu kết thúc tại ${current}.`, `Because ${nums[popped]} > ${nums[current]}, a subarray starting at ${popped} is no longer valid when it ends at ${current}.`) });
    }
    stack.push(current);
    const currentStarts = [...stack];
    snapshot({ phase: "push", line: 8, current, poppedThisRound, currentStarts, action: `push ${current}:${nums[current]}`, title: text(`push index ${current}`, `push index ${current}`), note: text("Các index trong stack chính là các start index của valid subarray kết thúc tại i.", "Indices in the stack are exactly the start indices of valid subarrays ending at i.") });
    const contribution = stack.length;
    answer += contribution;
    contributions[current] = contribution;
    snapshot({ phase: "count", line: 9, current, poppedThisRound, currentStarts, action: `+${contribution}`, title: text(`answer += ${contribution} → ${answer}`, `answer += ${contribution} → ${answer}`), note: text(`${contribution} index trong stack tạo ${contribution} valid subarray kết thúc tại ${current}.`, `${contribution} indices in the stack create ${contribution} valid subarrays ending at ${current}.`) });
  }

  snapshot({ phase: "done", line: 10, final: true, title: text(`return ${answer}`, `return ${answer}`), note: text("Tổng các contribution chính là số valid subarray.", "The sum of all contributions is the number of valid subarrays.") });
  return { original: [...nums], answer, steps };
}

function maximumBooks(nums) {
  let best = 0;
  for (let r = 0; r < nums.length; r++) {
    let take = nums[r], sum = 0;
    for (let l = r; l >= 0 && take > 0; l--) {
      take = Math.min(take, nums[l]);
      sum += take;
      take--;
    }
    best = Math.max(best, sum);
  }
  return best;
}

function buildSteps3113(input) {
  const nums = parseNums(input, "nums");
  if (nums.length > 14) throw new Error("Use up to 14 numbers so every valid subarray stays readable.");
  const steps = [];
  const stack = [];
  const allRanges = [];
  let ans = 0;
  const codeLines = {
    init: [3, 4],
    loop: [5],
    pop: [6, 7],
    pushNew: [8, 9],
    mergeEqual: [10, 11],
    add: [12],
    done: [13],
  };
  const sub = nums.map((value, index) => `i=${index} · ${value}`);
  const stackText = () => `[${stack.map((entry) => `${entry.value}×${entry.count}`).join(", ")}]`;

  function snap(o) {
    const top = stack.length ? stack.at(-1) : null;
    const current = Number.isInteger(o.index) ? o.index : -1;
    steps.push({
      title: o.title,
      arr: [...nums],
      sub,
      highlight: current >= 0 ? [current] : [],
      mark: stack.flatMap((entry) => entry.indices || []),
      codeLines: o.codeLines || [],
      vars: [
        { name: "i", value: current >= 0 ? current : "-" },
        { name: "x", value: current >= 0 ? nums[current] : "-" },
        { name: "stack", value: stackText() },
        { name: "top", value: top ? `${top.value}×${top.count}` : "empty" },
        { name: "ans", value: ans },
        ...(o.vars || []),
      ],
      note: o.note,
      final: o.final || false,
      boundaryMaxView: {
        phase: o.phase || "rule",
        nums: [...nums],
        current,
        stack: stack.map((entry) => ({
          value: entry.value,
          count: entry.count,
          indices: [...entry.indices],
        })),
        popped: o.popped ? { ...o.popped, indices: [...o.popped.indices] } : null,
        equalStarts: [...(o.equalStarts || [])],
        newRanges: (o.newRanges || []).map((range) => ({ ...range, values: [...range.values] })),
        allRanges: allRanges.map((range) => ({ ...range, values: [...range.values] })),
        ansBefore: Number.isInteger(o.ansBefore) ? o.ansBefore : ans,
        added: Number.isInteger(o.added) ? o.added : 0,
        ansAfter: ans,
      },
    });
  }

  snap({
    title: text("Dòng 3-4: stack rỗng, ans = 0", "Lines 3-4: empty stack, ans = 0"),
    codeLines: codeLines.init,
    phase: "rule",
    note: text(
      "Mỗi phần tử tự tạo một subarray hợp lệ [i..i]. Stack giúp tìm thêm các biên trái bằng x mà không có số lớn hơn x nằm giữa.",
      "Every value creates a valid singleton [i..i]. The stack finds earlier equal left boundaries with no larger value between them.",
    ),
  });

  nums.forEach((x, i) => {
    snap({
      title: text(`Dòng 5: xét nums[${i}] = ${x}`, `Line 5: inspect nums[${i}] = ${x}`),
      index: i,
      codeLines: codeLines.loop,
      phase: "inspect",
      note: text(
        `Luôn có [${i}..${i}]. Bây giờ tìm các vị trí trước đó cũng bằng ${x} để tạo thêm subarray hợp lệ.`,
        `The singleton [${i}..${i}] always works. Now find earlier positions also equal to ${x} for more valid subarrays.`,
      ),
    });

    while (stack.length && stack.at(-1).value < x) {
      const removed = stack.pop();
      snap({
        title: text(`Dòng 6-7: pop ${removed.value} vì ${removed.value} < ${x}`, `Lines 6-7: pop ${removed.value} because ${removed.value} < ${x}`),
        index: i,
        codeLines: codeLines.pop,
        phase: "pop",
        popped: removed,
        vars: [{ name: "removed", value: `${removed.value}×${removed.count}` }],
        note: text(
          `${x} lớn hơn ${removed.value}. Các vị trí ${removed.indices.join(", ")} không thể ghép qua i=${i}, vì ${x} sẽ lớn hơn hai phần tử biên.`,
          `${x} is larger than ${removed.value}. Indices ${removed.indices.join(", ")} cannot pair across i=${i}, because ${x} would exceed both boundaries.`,
        ),
      });
    }

    if (!stack.length || stack.at(-1).value > x) {
      stack.push({ value: x, count: 1, indices: [i] });
      snap({
        title: text(`Dòng 8-9: push nhóm mới ${x}×1`, `Lines 8-9: push new group ${x}×1`),
        index: i,
        codeLines: codeLines.pushNew,
        phase: "push",
        equalStarts: [],
        newRanges: [{ start: i, end: i, values: [x] }],
        vars: [{ name: "new valid subarray", value: `[${i},${i}]` }],
        note: text(
          `Không còn value ${x} ở top, nên tạo nhóm mới. Lúc này chỉ có singleton [${i}..${i}].`,
          `No value ${x} remains on top, so start a new group. For now only singleton [${i}..${i}] is valid.`,
        ),
      });
    } else {
      const equalStarts = [...stack.at(-1).indices];
      stack.at(-1).count += 1;
      stack.at(-1).indices.push(i);
      const pendingRanges = [...equalStarts, i].map((start) => ({ start, end: i, values: nums.slice(start, i + 1) }));
      snap({
        title: text(`Dòng 10-11: gặp lại ${x}, tăng count`, `Lines 10-11: see ${x} again, increment count`),
        index: i,
        codeLines: codeLines.mergeEqual,
        phase: "match",
        equalStarts,
        newRanges: pendingRanges,
        vars: [{ name: "equal boundaries", value: stack.at(-1).count }],
        note: text(
          `Tìm thấy ${equalStarts.length} biên trái cùng bằng ${x} tại index ${equalStarts.join(", ")}. Cộng thêm singleton tại i=${i} nên count = ${stack.at(-1).count}.`,
          `Found ${equalStarts.length} equal left ${x} boundary at ${equalStarts.join(", ")}. Include the singleton at i=${i}, so count = ${stack.at(-1).count}.`,
        ),
      });
    }

    const newRanges = stack.at(-1).indices.map((start) => ({ start, end: i, values: nums.slice(start, i + 1) }));
    const ansBefore = ans;
    const added = newRanges.length;
    ans += added;
    allRanges.push(...newRanges);
    snap({
      title: text(`Dòng 12: ans = ${ansBefore} + ${added} = ${ans}`, `Line 12: ans = ${ansBefore} + ${added} = ${ans}`),
      index: i,
      codeLines: codeLines.add,
      phase: "count",
      equalStarts: stack.at(-1).indices.filter((start) => start !== i),
      newRanges,
      ansBefore,
      added,
      vars: [{ name: "new valid subarrays ending here", value: added }],
      note: text(
        `Các đoạn mới đều kết thúc tại i=${i}: ${newRanges.map((range) => `[${range.start}..${range.end}]`).join(", ")}.`,
        `Every new range ends at i=${i}: ${newRanges.map((range) => `[${range.start}..${range.end}]`).join(", ")}.`,
      ),
    });
  });

  snap({
    title: text(`Kết quả: ${ans}`, `Result: ${ans}`),
    codeLines: codeLines.done,
    phase: "result",
    ansBefore: ans,
    note: text("Mỗi phần tử được push một lần và pop tối đa một lần, nên O(n).", "Each element is pushed once and popped at most once, so the scan is O(n)."),
    final: true,
  });
  return { original: nums, answer: ans, steps };
}

function dominanceBounds3430(nums, wantMin) {
  const n = nums.length;
  const left = Array(n).fill(-1);
  const right = Array(n).fill(n);
  let stack = [];
  for (let i = 0; i < n; i++) {
    while (stack.length && (wantMin ? nums[stack.at(-1)] > nums[i] : nums[stack.at(-1)] < nums[i])) stack.pop();
    left[i] = stack.length ? stack.at(-1) : -1;
    stack.push(i);
  }
  stack = [];
  for (let i = n - 1; i >= 0; i--) {
    while (stack.length && (wantMin ? nums[stack.at(-1)] >= nums[i] : nums[stack.at(-1)] <= nums[i])) stack.pop();
    right[i] = stack.length ? stack.at(-1) : n;
    stack.push(i);
  }
  return { left, right };
}

function boundedPairCount(leftChoices, rightChoices, k) {
  let count = 0;
  for (let left = 1; left <= leftChoices; left++) {
    count += Math.max(0, Math.min(rightChoices, k - left + 1));
  }
  return count;
}

function compute3430(nums, k, wantMin) {
  const { left, right } = dominanceBounds3430(nums, wantMin);
  let total = 0;
  const rows = nums.map((value, i) => {
    const leftChoices = i - left[i];
    const rightChoices = right[i] - i;
    const count = boundedPairCount(leftChoices, rightChoices, k);
    const contribution = value * count;
    total += contribution;
    return { i, value, left: left[i], right: right[i], leftChoices, rightChoices, count, contribution };
  });
  return { total, rows };
}

function buildSteps3430(input, params = {}) {
  const nums = parseNums(input, "nums");
  if (nums.length > 14) throw new Error("Use up to 14 numbers so the contribution table stays readable.");
  const k = Math.max(1, Math.min(nums.length, Number(params.k) || 2));
  const minPart = compute3430(nums, k, true);
  const maxPart = compute3430(nums, k, false);
  const answer = minPart.total + maxPart.total;
  const steps = [];
  const sub = nums.map((value, index) => `i=${index} · ${value}`);
  const codeLines = {
    helper: [3, 4],
    bounds: [5, 6, 7, 8, 9, 10, 11, 12],
    count: [14, 15, 16, 17, 18, 19, 20],
    combine: [22, 23, 24, 25, 26, 27, 28, 29],
  };

  function tableRows(rows, current) {
    return rows.map((row) => ({
      value: row.value,
      detail: `i=${row.i} L=${row.left} R=${row.right} count=${row.count}${row.i === current ? " ← current" : ""}`,
    }));
  }

  function snap(o) {
    const rows = o.rows || [];
    steps.push({
      title: o.title,
      arr: [...nums],
      sub,
      highlight: Number.isInteger(o.index) ? [o.index] : [],
      mark: Number.isInteger(o.index) ? [o.index] : [],
      codeLines: o.codeLines || [],
      vars: [
        { name: "k", value: k },
        { name: "minSum", value: minPart.total },
        { name: "maxSum", value: maxPart.total },
        { name: "answer", value: answer },
        ...(o.vars || []),
      ],
      note: o.note,
      final: o.final || false,
      stackView: {
        title: o.stackTitle || "Contribution rows",
        emptyLabel: "no rows yet",
        items: tableRows(rows, o.index),
        input: [...nums],
        current: Number.isInteger(o.index) ? o.index : -1,
        inputLabel: "nums",
        expected: Number.isInteger(o.index) ? nums[o.index] : "",
        status: [
          { label: "mode", value: o.mode || "-" },
          { label: "k", value: k },
          { label: "partial", value: o.partial ?? "-" },
        ],
      },
    });
  }

  snap({
    title: text("Ý tưởng: cộng contribution của min và max", "Idea: add min and max contributions"),
    codeLines: codeLines.helper,
    vars: [{ name: "valid subarray length", value: `<= ${k}` }],
    note: text(
      "Mỗi index đóng góp value * số subarray dài không quá k mà nó là minimum, cộng thêm value * số subarray mà nó là maximum.",
      "Each index contributes value * the number of length-at-most-k subarrays where it is the minimum, plus the same idea for maximum.",
    ),
  });

  let runningMin = 0;
  minPart.rows.forEach((row) => {
    runningMin += row.contribution;
    snap({
      title: text(`MIN i=${row.i}: ${row.value} thống trị ${row.count} subarray`, `MIN i=${row.i}: ${row.value} owns ${row.count} subarrays`),
      index: row.i,
      rows: minPart.rows.slice(0, row.i + 1),
      mode: "minimum",
      partial: runningMin,
      codeLines: codeLines.bounds.concat(codeLines.count),
      vars: [
        { name: "prev smaller/equal", value: row.left },
        { name: "next smaller", value: row.right },
        { name: "left choices", value: row.leftChoices },
        { name: "right choices", value: row.rightChoices },
        { name: "bounded count", value: row.count },
        { name: "contribution", value: `${row.value} * ${row.count} = ${row.contribution}` },
      ],
      note: text(
        `Với minimum, biên trái dừng ở phần tử <= ${row.value}, biên phải dừng ở phần tử < ${row.value}. Chỉ đếm cặp left/right tạo độ dài <= k.`,
        `For minimum, the left boundary stops at <= ${row.value}, the right boundary stops at < ${row.value}. Count only left/right pairs whose length is <= k.`,
      ),
      stackTitle: "Minimum contribution rows",
    });
  });

  let runningMax = 0;
  maxPart.rows.forEach((row) => {
    runningMax += row.contribution;
    snap({
      title: text(`MAX i=${row.i}: ${row.value} thống trị ${row.count} subarray`, `MAX i=${row.i}: ${row.value} owns ${row.count} subarrays`),
      index: row.i,
      rows: maxPart.rows.slice(0, row.i + 1),
      mode: "maximum",
      partial: runningMax,
      codeLines: codeLines.bounds.concat(codeLines.count),
      vars: [
        { name: "prev greater/equal", value: row.left },
        { name: "next greater", value: row.right },
        { name: "left choices", value: row.leftChoices },
        { name: "right choices", value: row.rightChoices },
        { name: "bounded count", value: row.count },
        { name: "contribution", value: `${row.value} * ${row.count} = ${row.contribution}` },
      ],
      note: text(
        `Với maximum, biên trái dừng ở phần tử >= ${row.value}, biên phải dừng ở phần tử > ${row.value}. Cách tie-break này tránh đếm trùng khi có số bằng nhau.`,
        `For maximum, the left boundary stops at >= ${row.value}, the right boundary stops at > ${row.value}. This tie-break avoids double counting equal values.`,
      ),
      stackTitle: "Maximum contribution rows",
    });
  });

  snap({
    title: text(`Kết quả: ${minPart.total} + ${maxPart.total} = ${answer}`, `Result: ${minPart.total} + ${maxPart.total} = ${answer}`),
    codeLines: codeLines.combine,
    vars: [
      { name: "sum of minimums", value: minPart.total },
      { name: "sum of maximums", value: maxPart.total },
    ],
    note: text(
      "Bài hỏi tổng minimum + maximum trên mọi subarray có độ dài tối đa k.",
      "The problem asks for minimum + maximum over every subarray whose length is at most k.",
    ),
    final: true,
  });

  return { original: nums, answer, steps };
}

function buildStepsArrayHoppingScore(input, params = {}) {
  const nums = parseNums(input, "nums");
  if (nums.length < 2) throw new Error("nums must contain at least 2 numbers.");
  if (nums.length > 18) throw new Error("Use up to 18 numbers so the suffix-max trace stays readable.");
  const steps = [];
  const suffixLeaders = [];
  let ans = 0;
  let mx = 0;
  const sub = nums.map((value, index) => `i=${index} · ${value}`);
  const codeLines = { init: [3, 4], loop: [5], updateMax: [6], add: [7], done: [8] };

  function stackItems() {
    return suffixLeaders
      .slice()
      .reverse()
      .map((entry) => ({ value: entry.value, detail: `best landing from i<=${entry.fromIndex}` }));
  }

  function snap(o) {
    steps.push({
      title: o.title,
      arr: [...nums],
      sub,
      highlight: Number.isInteger(o.index) ? [o.index] : [],
      mark: suffixLeaders.map((entry) => entry.index),
      codeLines: o.codeLines || [],
      vars: [
        { name: "i", value: Number.isInteger(o.index) ? o.index : "-" },
        { name: "nums[i]", value: Number.isInteger(o.index) ? nums[o.index] : "-" },
        { name: "mx suffix", value: mx },
        { name: "ans", value: ans },
        ...(o.vars || []),
      ],
      note: o.note,
      final: o.final || false,
      stackView: {
        title: "Suffix maximum choices",
        emptyLabel: "no landing candidate yet",
        items: stackItems(),
        input: [...nums],
        current: Number.isInteger(o.index) ? o.index : -1,
        inputLabel: "nums",
        expected: Number.isInteger(o.index) ? nums[o.index] : "",
        status: [
          { label: "current suffix max", value: mx || "-" },
          { label: "score so far", value: ans },
          { label: "rule", value: "add best destination for each unit distance" },
        ],
      },
    });
  }

  snap({
    title: text("Dòng 3-4: ans = 0, mx = 0", "Lines 3-4: ans = 0, mx = 0"),
    codeLines: codeLines.init,
    note: text(
      "Score của một hop dùng value ở điểm đáp: (j - i) * nums[j]. Vì vậy với mỗi đơn vị khoảng cách, ta muốn đáp vào giá trị lớn nhất còn ở bên phải.",
      "A hop uses the destination value: (j - i) * nums[j]. So for each unit of distance, we want the largest value still available to the right.",
    ),
  });

  for (let i = nums.length - 1; i > 0; i--) {
    snap({
      title: text(`Dòng 5: xét điểm đáp ứng viên i=${i}`, `Line 5: inspect landing candidate i=${i}`),
      index: i,
      codeLines: codeLines.loop,
      note: text(
        `Ta quét từ phải sang trái. Sau khi xử lý i=${i}, mx là điểm đáp tốt nhất cho mọi vị trí ở bên trái i.`,
        `Scan from right to left. After processing i=${i}, mx is the best landing value for positions to its left.`,
      ),
    });

    const before = mx;
    mx = Math.max(mx, nums[i]);
    if (mx !== before) suffixLeaders.push({ index: i, value: nums[i], fromIndex: i - 1 });
    snap({
      title: text(`Dòng 6: mx = max(${before}, ${nums[i]}) = ${mx}`, `Line 6: mx = max(${before}, ${nums[i]}) = ${mx}`),
      index: i,
      codeLines: codeLines.updateMax,
      vars: [{ name: "new best landing?", value: mx !== before }],
      note: text(
        mx !== before
          ? `${nums[i]} trở thành suffix maximum mới. Những hop từ bên trái nên kéo tới cụm có value này nếu có thể.`
          : `${nums[i]} không vượt mx hiện tại, nên không thay đổi điểm đáp tốt nhất.`,
        mx !== before
          ? `${nums[i]} becomes the new suffix maximum. Hops from the left prefer this value when possible.`
          : `${nums[i]} does not beat the current mx, so the best landing value stays unchanged.`,
      ),
    });

    ans += mx;
    snap({
      title: text(`Dòng 7: ans += ${mx} → ${ans}`, `Line 7: ans += ${mx} → ${ans}`),
      index: i,
      codeLines: codeLines.add,
      vars: [{ name: "unit segment", value: `[${i - 1}, ${i}] contributes ${mx}` }],
      note: text(
        `Cộng mx cho đoạn đơn vị từ ${i - 1} sang ${i}. Gom các đoạn đơn vị có cùng max suffix tương đương với một hop dài tối ưu.`,
        `Add mx for the unit segment from ${i - 1} to ${i}. Grouping unit segments with the same suffix max is equivalent to an optimal long hop.`,
      ),
    });
  }

  snap({
    title: text(`Kết quả: ${ans}`, `Result: ${ans}`),
    codeLines: codeLines.done,
    vars: [{ name: "answer", value: ans }],
    note: text(
      "Tổng các suffix maximum từ index 1 đến n-1 chính là score tối đa.",
      "The sum of suffix maximums from index 1 to n-1 is the maximum score.",
    ),
    final: true,
  });
  return { original: nums, answer: ans, steps };
}

function buildSteps3359(input, params = {}) {
  const grid = parseMatrix(input, "grid");
  if (grid.length > 8 || grid[0].length > 8) throw new Error("Use a grid up to 8x8 so the matrix trace stays readable.");
  const k = Number(params.k) || 3;
  const rows = grid.length;
  const cols = grid[0].length;
  const dp = Array.from({ length: rows }, () => Array(cols).fill(0));
  const endpointAdds = Array.from({ length: rows }, () => Array(cols).fill(0));
  const stacks = Array.from({ length: cols }, () => [{ width: 0, row: -1, acc: 0 }]);
  const steps = [];
  let ans = 0;
  const codeLines = {
    init: [3, 4, 5, 6],
    loop: [7, 8],
    reset: [9, 10, 11],
    width: [13, 14, 15],
    pop: [16, 17],
    count: [18, 19, 20, 21],
    done: [22],
  };

  function stackText(col) {
    if (col < 0 || col >= cols) return "-";
    return stacks[col].map((item) => `w${item.width}@r${item.row}:acc${item.acc}`).join(" | ");
  }

  function endingCandidates(row, col) {
    if (row < 0 || col < 0 || dp[row][col] === 0) return [];
    const candidates = [];
    let minWidth = Infinity;
    for (let top = row; top >= 0; top--) {
      if (dp[top][col] === 0) break;
      minWidth = Math.min(minWidth, dp[top][col]);
      candidates.push({
        top,
        bottom: row,
        right: col,
        minWidth,
        choices: minWidth,
        rectangles: Array.from({ length: minWidth }, (_, offset) => ({
          top,
          bottom: row,
          left: col - offset,
          right: col,
        })),
      });
    }
    return candidates;
  }

  function snap(o) {
    const row = Number.isInteger(o.row) ? o.row : -1;
    const col = Number.isInteger(o.col) ? o.col : -1;
    const activeStack = col >= 0 ? stacks[col] : [];
    steps.push({
      title: o.title,
      arr: grid.flat(),
      codeLines: o.codeLines || [],
      highlight: [],
      mark: [],
      vars: [
        { name: "cell", value: row >= 0 && col >= 0 ? `(${row},${col}) = ${grid[row][col]}` : "-" },
        { name: "k", value: k },
        { name: "width dp", value: row >= 0 && col >= 0 ? dp[row][col] : "-" },
        { name: `stack col ${col}`, value: stackText(col) },
        { name: "ans", value: ans },
        ...(o.vars || []),
      ],
      note: o.note,
      final: o.final || false,
      sortedSubmatrixView: {
        phase: o.phase || "rule",
        grid: grid.map((values) => [...values]),
        widths: dp.map((values) => [...values]),
        endpointAdds: endpointAdds.map((values) => [...values]),
        k,
        current: row >= 0 && col >= 0 ? [row, col] : null,
        rowSegment: (o.rowSegment || []).map((cell) => [...cell]),
        activeColumn: col,
        columnWidths: col >= 0 ? dp.map((values) => values[col]) : [],
        stack: activeStack.map((item) => ({ ...item })),
        popped: o.popped ? { ...o.popped } : null,
        blocked: Boolean(o.blocked),
        canExtend: Boolean(o.canExtend),
        candidates: (o.candidates || []).map((candidate) => ({
          ...candidate,
          rectangles: candidate.rectangles.map((rectangle) => ({ ...rectangle })),
        })),
        formula: o.formula ? { ...o.formula } : null,
        added: Number.isInteger(o.added) ? o.added : 0,
        ansBefore: Number.isInteger(o.ansBefore) ? o.ansBefore : ans,
        ansAfter: ans,
      },
    });
  }

  snap({
    title: text("Dòng 3-6: chuẩn bị dp width và stack theo cột", "Lines 3-6: prepare width dp and one stack per column"),
    codeLines: codeLines.init,
    phase: "rule",
    note: text(
      "width[i][j] là độ dài suffix hợp lệ dài nhất trên hàng i, kết thúc tại cột j: mọi số <= k và không tăng từ trái sang phải.",
      "width[i][j] is the longest valid row suffix ending at column j: every value is <= k and values are non-increasing left to right.",
    ),
  });

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      snap({
        title: text(`Dòng 7-8: xét ô (${i},${j})`, `Lines 7-8: inspect cell (${i},${j})`),
        row: i,
        col: j,
        codeLines: codeLines.loop,
        phase: "inspect",
        note: text(
          `Trước hết kiểm tra ${grid[i][j]} <= k=${k}. Nếu hợp lệ, ta sẽ tính đoạn không tăng dài nhất kết thúc tại ô này.`,
          `First check ${grid[i][j]} <= k=${k}. If valid, compute the longest non-increasing row suffix ending here.`,
        ),
      });

      if (grid[i][j] > k) {
        stacks[j] = [{ width: 0, row: i, acc: 0 }];
        dp[i][j] = 0;
        snap({
          title: text(`Dòng 9-11: ${grid[i][j]} > k, reset cột ${j}`, `Lines 9-11: ${grid[i][j]} > k, reset column ${j}`),
          row: i,
          col: j,
          codeLines: codeLines.reset,
          phase: "reset",
          blocked: true,
          vars: [{ name: "reason", value: `${grid[i][j]} > ${k}` }],
          note: text(
            `Ô (${i},${j}) bị loại vì ${grid[i][j]} > ${k}. Không rectangle hợp lệ nào được đi qua hàng này tại cột phải ${j}, nên reset stack cột.`,
            `Cell (${i},${j}) is blocked because ${grid[i][j]} > ${k}. No valid rectangle can cross this row at right column ${j}, so reset the column stack.`,
          ),
        });
        continue;
      }

      dp[i][j] = 1;
      const canExtend = j > 0 && grid[i][j - 1] <= k && grid[i][j - 1] >= grid[i][j];
      if (canExtend) dp[i][j] += dp[i][j - 1];
      const width = dp[i][j];
      snap({
        title: text(`Dòng 13-15: width tại (${i},${j}) = ${width}`, `Lines 13-15: width at (${i},${j}) = ${width}`),
        row: i,
        col: j,
        rowSegment: Array.from({ length: width }, (_, t) => [i, j - t]),
        codeLines: codeLines.width,
        phase: "width",
        canExtend,
        vars: [{ name: "extend from left?", value: canExtend }],
        note: text(
          canExtend
            ? `Ô trái ${grid[i][j - 1]} >= ${grid[i][j]} và cũng <= k, nên width = width bên trái + 1 = ${width}.`
            : `Không thể nối với ô trái, nên chỉ có đoạn một ô và width = ${width}.`,
          canExtend
            ? `Left value ${grid[i][j - 1]} >= ${grid[i][j]} and is also <= k, so width = left width + 1 = ${width}.`
            : `Cannot extend from the left, so only the single cell remains and width = ${width}.`,
        ),
      });

      while (stacks[j].length && width < stacks[j].at(-1).width) {
        const removed = stacks[j].pop();
        snap({
          title: text(`Dòng 16-17: pop width ${removed.width}`, `Lines 16-17: pop width ${removed.width}`),
          row: i,
          col: j,
          codeLines: codeLines.pop,
          phase: "pop",
          rowSegment: Array.from({ length: width }, (_, t) => [i, j - t]),
          popped: removed,
          vars: [{ name: "removed", value: `w=${removed.width}, row=${removed.row}, acc=${removed.acc}` }],
          note: text(
            `Width mới ${width} nhỏ hơn ${removed.width}. Với mọi rectangle kéo xuống row ${i}, hàng hiện tại giới hạn chiều rộng còn ${width}, nên pop nhóm rộng hơn.`,
            `New width ${width} is smaller than ${removed.width}. Any rectangle extended to row ${i} is capped at width ${width}, so pop the wider group.`,
          ),
        });
      }

      const top = stacks[j].at(-1);
      const height = i - top.row;
      const newSubmatrices = width * height;
      const accumulated = top.acc + newSubmatrices;
      const candidates = endingCandidates(i, j);
      const ansBefore = ans;
      endpointAdds[i][j] = accumulated;
      ans += accumulated;
      stacks[j].push({ width, row: i, acc: accumulated });
      snap({
        title: text(`Dòng 18-21: cộng ${accumulated} submatrix`, `Lines 18-21: add ${accumulated} submatrices`),
        row: i,
        col: j,
        codeLines: codeLines.count,
        phase: "count",
        rowSegment: Array.from({ length: width }, (_, t) => [i, j - t]),
        candidates,
        ansBefore,
        added: accumulated,
        formula: {
          inherited: top.acc,
          width,
          height,
          block: newSubmatrices,
          added: accumulated,
        },
        vars: [
          { name: "height", value: `${i} - ${top.row} = ${height}` },
          { name: "new width * height", value: `${width} * ${height} = ${newSubmatrices}` },
          { name: "accumulated", value: `${top.acc} + ${newSubmatrices} = ${accumulated}` },
        ],
        note: text(
          `Có ${accumulated} rectangle mới có góc phải-dưới tại (${i},${j}). Mỗi cách chọn hàng trên cùng đóng góp min(width) từ hàng đó tới hàng ${i}.`,
          `There are ${accumulated} new rectangles with bottom-right corner (${i},${j}). Each top row contributes the minimum width from that row through ${i}.`,
        ),
      });
    }
  }

  snap({
    title: text(`Kết quả: ${ans}`, `Result: ${ans}`),
    codeLines: codeLines.done,
    phase: "result",
    ansBefore: ans,
    vars: [{ name: "answer", value: ans }],
    note: text("Đã cộng mọi submatrix hợp lệ theo điểm kết thúc dưới-phải.", "All valid submatrices have been counted by their bottom-right endpoint."),
    final: true,
  });

  return { original: grid, answer: ans, steps };
}

function simpleProblem({ id, difficulty, slug, name, viName, statement, defaultInput, inputKind = "string", inputLabel = null, tags = [arrayTag, monoTag], premium = false, solver, extraParams = [], complexity = null }) {
  return {
    id,
    difficulty,
    slug,
    premium,
    category,
    tags: premium ? [...tags, premiumTag] : tags,
    title: text(name),
    titleVi: text(viName || name, name),
    statement: text(statement.vi, statement.en),
    defaultInput,
    inputKind,
    inputLabel: inputLabel || text("nums (cách bởi ,)", "nums (comma separated)"),
    extraParams,
    approach: [
      text("Chọn hướng stack tăng/giảm theo câu hỏi: next greater, next smaller, hoặc span/range.", "Choose an increasing/decreasing stack based on the question: next greater, next smaller, or span/range."),
      text("Khi phần tử hiện tại phá tính đơn điệu, pop các phần tử đã tìm được biên/kết quả.", "When the current element breaks monotonicity, pop entries whose boundary/result is now known."),
    ],
    complexity: complexity || { time: "O(n)", space: "O(n)", note: text("Mỗi phần tử được push và pop nhiều nhất một lần.", "Each element is pushed and popped at most once.") },
    code: [
      "# Monotonic stack template used by this visualization",
      "stack = []",
      "for i, value in enumerate(nums):",
      "    while stack and current_value_resolves(stack[-1], value):",
      "        resolve(stack.pop(), value)",
      "    stack.append(i)",
      "return answer",
    ],
    builder: solver,
  };
}

module.exports = {
  1475: {
    id: 1475,
    difficulty: "easy",
    slug: "final-prices-with-a-special-discount-in-a-shop",
    category,
    tags: [arrayTag, monoTag],
    title: text("Final Prices With a Special Discount in a Shop"),
    titleVi: text("Giá cuối cùng sau giảm giá", "Final prices after special discount"),
    statement: text(
      "Với mỗi giá prices[i], tìm giá đầu tiên prices[j] ở bên phải sao cho j > i và prices[j] <= prices[i], rồi trừ prices[j]. Nếu không có thì giữ nguyên giá.",
      "For each prices[i], find the first prices[j] to its right with j > i and prices[j] <= prices[i], then subtract prices[j]. If none exists, keep the price unchanged.",
    ),
    defaultInput: "8,4,6,2,3",
    inputKind: "string",
    inputLabel: text("prices (cách bởi ,)", "prices (comma separated)"),
    extraParams: [],
    approach: [
      text("Copy prices sang answer; giá nào chưa có discount thì tạm giữ nguyên.", "Copy prices into answer; any item without a discount temporarily keeps its original price."),
      text("Duyệt trái sang phải, stack lưu index các giá chưa tìm được discount.", "Scan left to right; the stack stores indices whose discount has not been found."),
      text("Khi prices[i] <= prices[stack[-1]], prices[i] là discount đầu tiên cho index ở đỉnh stack.", "When prices[i] <= prices[stack[-1]], prices[i] is the first discount for the index at the stack top."),
    ],
    complexity: {
      time: "O(n)",
      space: "O(n)",
      note: text("Mỗi index được push một lần và pop nhiều nhất một lần.", "Each index is pushed once and popped at most once."),
    },
    code: [
      "class Solution:",
      "    def finalPrices(self, prices):",
      "        answer = prices[:]",
      "        stack = []",
      "        for i, price in enumerate(prices):",
      "            while stack and prices[stack[-1]] >= price:",
      "                j = stack.pop()",
      "                answer[j] = prices[j] - price",
      "            stack.append(i)",
      "        return answer",
    ],
    liveArgs: (input) => [parseNums(input, "prices")],
    builder: buildSteps1475,
  },
  316: {
    id: 316,
    difficulty: "medium",
    slug: "remove-duplicate-letters",
    category,
    tags: [stringTag, monoTag],
    title: text("Remove Duplicate Letters"),
    titleVi: text("Xóa chữ trùng để nhỏ nhất", "Remove duplicate letters for the smallest result"),
    statement: text(
      "Xóa ký tự trùng sao cho mỗi ký tự khác nhau xuất hiện đúng một lần và kết quả nhỏ nhất theo thứ tự từ điển.",
      "Remove duplicate letters so each distinct character appears exactly once and the result is lexicographically smallest.",
    ),
    defaultInput: "cbacdcbc",
    inputKind: "string",
    inputLabel: text("s", "s"),
    extraParams: [],
    approach: [
      text("Tính last index của mỗi ký tự để biết ký tự nào còn có thể thêm lại sau.", "Compute each character's last index to know whether it can be added again later."),
      text("Stack tăng theo thứ tự từ điển; pop top lớn hơn ch nếu top vẫn còn xuất hiện phía sau.", "Keep an increasing lexicographic stack; pop a larger top if it appears again later."),
      text("used đảm bảo mỗi ký tự chỉ xuất hiện một lần trong stack.", "used ensures each character appears only once in the stack."),
    ],
    complexity: { time: "O(n)", space: "O(k)", note: text("Mỗi ký tự được push/pop nhiều nhất một lần; k là số ký tự khác nhau.", "Each character is pushed/popped at most once; k is the number of distinct characters.") },
    code: [
      "class Solution:",
      "    def removeDuplicateLetters(self, s):",
      "        last = {ch: i for i, ch in enumerate(s)}",
      "        stack = []",
      "        used = set()",
      "        for i, ch in enumerate(s):",
      "            if ch in used:",
      "                continue",
      "            while stack and ch < stack[-1] and i < last[stack[-1]]:",
      "                used.remove(stack.pop())",
      "            stack.append(ch)",
      "            used.add(ch)",
      "        return ''.join(stack)",
    ],
    liveArgs: (input) => [String(input ?? "")],
    builder: buildSteps316,
  },
  456: simpleProblem({ id: 456, difficulty: "medium", slug: "132-pattern", name: "132 Pattern", viName: "Mẫu 132", statement: text("Kiểm tra có i < j < k sao cho nums[i] < nums[k] < nums[j].", "Check whether i < j < k exists with nums[i] < nums[k] < nums[j]."), defaultInput: "3,1,4,2", solver: arrayBuilder(pattern132) }),
  581: {
    id: 581,
    difficulty: "medium",
    slug: "shortest-unsorted-continuous-subarray",
    category,
    tags: [arrayTag, monoTag],
    title: text("Shortest Unsorted Continuous Subarray"),
    titleVi: text("Subarray ngắn nhất cần sort", "Shortest subarray that must be sorted"),
    statement: text(
      "Tìm độ dài đoạn liên tục ngắn nhất mà nếu sort đoạn đó thì toàn bộ mảng tăng không giảm.",
      "Find the shortest continuous subarray that, if sorted, makes the whole array nondecreasing.",
    ),
    defaultInput: "2,6,4,8,10,9,15",
    inputKind: "string",
    inputLabel: text("nums (cách bởi ,)", "nums (comma separated)"),
    extraParams: [],
    approach: [
      text("Lượt trái dùng stack tăng để tìm index sớm nhất bị một số nhỏ hơn bên phải phá thứ tự.", "The left pass uses an increasing stack to find the earliest index broken by a smaller value to its right."),
      text("Lượt phải dùng stack giảm để tìm index xa nhất bên phải bị một số lớn hơn bên trái phá thứ tự.", "The right pass uses a decreasing stack to find the farthest right index broken by a larger value to its left."),
      text("Nếu right > left thì đáp án là right-left+1; ngược lại mảng đã sorted.", "If right > left, the answer is right-left+1; otherwise the array is already sorted."),
    ],
    complexity: { time: "O(n)", space: "O(n)", note: text("Mỗi index được push/pop nhiều nhất một lần trong mỗi lượt.", "Each index is pushed/popped at most once in each pass.") },
    code: [
      "class Solution:",
      "    def findUnsortedSubarray(self, nums):",
      "        left, right = len(nums), 0",
      "        stack = []",
      "        for i, num in enumerate(nums):",
      "            while stack and nums[stack[-1]] > num:",
      "                j = stack.pop()",
      "                left = min(left, j)",
      "            stack.append(i)",
      "        stack = []",
      "        for i in range(len(nums) - 1, -1, -1):",
      "            while stack and nums[stack[-1]] < nums[i]:",
      "                j = stack.pop()",
      "                right = max(right, j)",
      "            stack.append(i)",
      "        return right - left + 1 if right > left else 0",
    ],
    liveArgs: (input) => [parseNums(input, "nums")],
    builder: buildSteps581,
  },
  654: simpleProblem({ id: 654, difficulty: "medium", slug: "maximum-binary-tree", name: "Maximum Binary Tree", viName: "Cây nhị phân maximum", statement: text("Dựng Maximum Binary Tree từ mảng distinct.", "Construct the Maximum Binary Tree from a distinct array."), defaultInput: "3,2,1,6,0,5", tags: [arrayTag, treeTag, monoTag], solver: arrayBuilder(maxBinaryTree, (nums, answer) => text(`Root của cây là ${answer}.`, `The tree root is ${answer}.`)) }),
  769: {
    id: 769,
    difficulty: "medium",
    slug: "max-chunks-to-make-sorted",
    category,
    tags: [arrayTag],
    title: text("Max Chunks To Make Sorted"),
    titleVi: text("Số chunk tối đa để sort", "Max chunks to make sorted"),
    statement: text("Chia permutation thành nhiều chunk nhất để sort từng chunk rồi ghép lại thành sorted.", "Split a permutation into the maximum number of chunks that sort independently into the sorted array."),
    defaultInput: "1,0,2,3,4",
    inputKind: "string",
    inputLabel: text("arr (permutation, cách bởi ,)", "arr (permutation, comma separated)"),
    extraParams: [],
    approach: [
      text("Vì arr là permutation 0..n-1, prefix [0..i] tách được khi max(prefix) == i.", "Because arr is a permutation of 0..n-1, prefix [0..i] can be cut when max(prefix) == i."),
      text("Mỗi lần maxSoFar == i, sort chunk hiện tại sẽ đặt đúng các số 0..i.", "Whenever maxSoFar == i, sorting the current chunk places exactly values 0..i."),
    ],
    complexity: { time: "O(n)", space: "O(1)", note: text("Một lượt quét, chỉ giữ maxSoFar và chunks.", "Single scan, keeping only maxSoFar and chunks.") },
    code: [
      "class Solution:",
      "    def maxChunksToSorted(self, arr):",
      "        max_so_far = -1",
      "        chunks = 0",
      "        for i, value in enumerate(arr):",
      "            max_so_far = max(max_so_far, value)",
      "            if max_so_far == i:",
      "                chunks += 1",
      "        return chunks",
    ],
    liveArgs: (input) => [parseNums(input, "arr")],
    builder: buildSteps769,
  },
  853: simpleProblem({ id: 853, difficulty: "medium", slug: "car-fleet", name: "Car Fleet", viName: "Đoàn xe", statement: text("Đếm số đoàn xe tới target.", "Count how many car fleets reach the target."), defaultInput: "10,2;8,4;0,1;5,1;3,3", inputLabel: text("cars (position,speed; ...)", "cars (position,speed; ...)"), extraParams: [{ key: "target", label: text("target", "target"), default: 12, min: 1 }], solver: (input, params) => { const cars = parsePairs(input); const answer = carFleet(input, params); return { original: cars.flat(), answer, steps: genericSteps({ nums: cars.map((p) => p[0]), title: text("Đếm fleet", "Count fleets"), answer, note: text("Duyệt xe từ gần target về xa; stack thời gian đến giữ các fleet chậm nhất.", "Scan cars from nearest to farthest; arrival times form the fleet stack.") }) }; } }),
  901: {
    id: 901,
    difficulty: "medium",
    slug: "online-stock-span",
    category,
    tags: [arrayTag, monoTag],
    title: text("Online Stock Span"),
    titleVi: text("Stock span online", "Online stock span"),
    statement: text("Mỗi giá mới trả về số ngày liên tiếp gần nhất có giá <= hôm nay.", "For each new price, return consecutive previous days with price <= today."),
    defaultInput: "100,80,60,70,60,75,85",
    inputKind: "string",
    inputLabel: text("prices", "prices"),
    extraParams: [],
    approach: [
      text("Stack giảm dần theo giá, lưu [price, day].", "Keep a decreasing stack of [price, day]."),
      text("Pop mọi ngày có price <= hôm nay vì chúng nằm trong span hôm nay.", "Pop every day whose price <= today's price because it belongs to today's span."),
      text("Sau khi pop, span là khoảng cách tới ngày có giá cao hơn gần nhất, hoặc i+1 nếu không có.", "After popping, span is the distance to the nearest higher price day, or i+1 if none exists."),
    ],
    complexity: { time: "O(n)", space: "O(n)", note: text("Mỗi price được push/pop nhiều nhất một lần.", "Each price is pushed/popped at most once.") },
    code: [
      "class Solution:",
      "    def stockSpans(self, prices):",
      "        stack = []",
      "        answer = []",
      "        for i, price in enumerate(prices):",
      "            while stack and stack[-1][0] <= price:",
      "                stack.pop()",
      "            span = i - stack[-1][1] if stack else i + 1",
      "            answer.append(span)",
      "            stack.append([price, i])",
      "        return answer",
    ],
    liveArgs: (input) => [parseNums(input, "prices")],
    builder: buildSteps901,
  },
  907: simpleProblem({ id: 907, difficulty: "medium", slug: "sum-of-subarray-minimums", name: "Sum of Subarray Minimums", viName: "Tổng minimum của mọi subarray", statement: text("Tính tổng min của mọi subarray.", "Return the sum of every subarray's minimum."), defaultInput: "3,1,2,4", solver: arrayBuilder(sumSubarrayMins) }),
  962: {
    id: 962,
    difficulty: "medium",
    slug: "maximum-width-ramp",
    category,
    tags: [arrayTag, monoTag],
    title: text("Maximum Width Ramp"),
    titleVi: text("Ramp rộng nhất", "Maximum width ramp"),
    statement: text("Tìm max j-i sao cho i<j và nums[i] <= nums[j].", "Find max j-i with i<j and nums[i] <= nums[j]."),
    defaultInput: "6,0,8,2,1,5",
    inputKind: "string",
    inputLabel: text("nums (cách bởi ,)", "nums (comma separated)"),
    extraParams: [],
    approach: [
      text("Lượt trái: stack lưu candidate left indices có value giảm dần.", "Left pass: stack stores candidate left indices with decreasing values."),
      text("Lượt phải: quét j từ phải sang trái; nếu nums[left] <= nums[j], cập nhật width.", "Right pass: scan j from right to left; if nums[left] <= nums[j], update width."),
      text("Khi left đã gặp j xa nhất của nó, pop left khỏi stack.", "Once a left index meets its farthest possible j, pop it from the stack."),
    ],
    complexity: { time: "O(n)", space: "O(n)", note: text("Mỗi index được push/pop nhiều nhất một lần.", "Each index is pushed/popped at most once.") },
    code: [
      "class Solution:",
      "    def maxWidthRamp(self, nums):",
      "        stack = []",
      "        answer = 0",
      "        for i, value in enumerate(nums):",
      "            if not stack or value < nums[stack[-1]]:",
      "                stack.append(i)",
      "        for j in range(len(nums) - 1, -1, -1):",
      "            while stack and nums[stack[-1]] <= nums[j]:",
      "                answer = max(answer, j - stack[-1])",
      "                stack.pop()",
      "        return answer",
    ],
    liveArgs: (input) => [parseNums(input, "nums")],
    builder: buildSteps962,
  },
  1008: simpleProblem({ id: 1008, difficulty: "medium", slug: "construct-binary-search-tree-from-preorder-traversal", name: "Construct BST from Preorder Traversal", viName: "Dựng BST từ preorder", statement: text("Dựng BST từ preorder traversal.", "Construct a BST from preorder traversal."), defaultInput: "8,5,1,7,10,12", tags: [arrayTag, treeTag, monoTag], solver: arrayBuilder(bstPreorder) }),
  1019: {
    id: 1019,
    difficulty: "medium",
    slug: "next-greater-node-in-linked-list",
    category,
    tags: [arrayTag, linkedListTag, monoTag],
    title: text("Next Greater Node In Linked List"),
    titleVi: text("Node lớn hơn kế tiếp trong linked list", "Next greater node in linked list"),
    statement: text(
      "Với mỗi node trong linked list, tìm giá trị node đầu tiên ở bên phải có value lớn hơn. Nếu không có thì trả về 0.",
      "For each node in a linked list, find the first node to its right with a greater value. Return 0 if none exists.",
    ),
    defaultInput: "2,1,5",
    inputKind: "string",
    inputLabel: text("linked list values (cách bởi ,)", "linked list values (comma separated)"),
    extraParams: [],
    approach: [
      text("Copy linked list sang array values để có index.", "Copy the linked list into a values array so we can use indices."),
      text("Stack giữ index của các node chưa tìm thấy node lớn hơn; value trên stack giảm dần.", "The stack stores indices of nodes still waiting for a greater node; stack values are decreasing."),
      text("Khi values[i] lớn hơn node ở đỉnh stack, values[i] là next greater đầu tiên của node đó.", "When values[i] is greater than the stack top node, values[i] is that node's first next greater value."),
    ],
    complexity: {
      time: "O(n)",
      space: "O(n)",
      note: text("Mỗi node được copy một lần, push một lần và pop nhiều nhất một lần.", "Each node is copied once, pushed once, and popped at most once."),
    },
    code: [
      "class Solution:",
      "    def nextLargerNodes(self, head):",
      "        values = []",
      "        while head:",
      "            values.append(head.val)",
      "            head = head.next",
      "        answer = [0] * len(values)",
      "        stack = []",
      "        for i, value in enumerate(values):",
      "            while stack and values[stack[-1]] < value:",
      "                answer[stack.pop()] = value",
      "            stack.append(i)",
      "        return answer",
    ],
    codeCsharp: [
      "public class Solution {",
      "    public int[] NextLargerNodes(ListNode head) {",
      "        List<int> values = new List<int>();",
      "        while (head != null) {",
      "            values.Add(head.val);",
      "            head = head.next;",
      "        }",
      "        int[] answer = new int[values.Count];",
      "        Stack<int> stack = new Stack<int>();",
      "        for (int i = 0; i < values.Count; i++) {",
      "            while (stack.Count > 0 && values[stack.Peek()] < values[i]) {",
      "                answer[stack.Pop()] = values[i];",
      "            }",
      "            stack.Push(i);",
      "        }",
      "        return answer;",
      "    }",
      "}",
    ],
    liveArgs: (input) => [{ __viz_type: "linked_list", values: parseNums(input, "head") }],
    builder: buildSteps1019,
  },
  1124: {
    id: 1124,
    difficulty: "medium",
    slug: "longest-well-performing-interval",
    category,
    tags: [arrayTag, monoTag],
    title: text("Longest Well-Performing Interval"),
    titleVi: text("Khoảng làm việc tốt dài nhất", "Longest well-performing interval"),
    statement: text("Ngày mệt là hours > 8; tìm interval dài nhất có ngày mệt nhiều hơn ngày không mệt.", "A tiring day has hours > 8; find the longest interval with more tiring than non-tiring days."),
    defaultInput: "9,9,6,0,6,6,9",
    inputKind: "string",
    inputLabel: text("hours", "hours"),
    extraParams: [],
    approach: [
      text("Đổi mỗi ngày thành +1 nếu hours>8, ngược lại -1; interval tốt khi tổng > 0.", "Convert each day to +1 if hours>8, otherwise -1; an interval is good when its sum > 0."),
      text("Dùng prefix; cần prefix[j] > prefix[i] để đoạn i..j-1 tốt.", "Use prefix sums; need prefix[j] > prefix[i] for interval i..j-1 to be good."),
      text("Stack lưu prefix minima giảm dần, rồi quét j từ phải để lấy width lớn nhất.", "The stack stores decreasing prefix minima, then scan j from the right to get the widest interval."),
    ],
    complexity: { time: "O(n)", space: "O(n)", note: text("Mỗi prefix index được push/pop nhiều nhất một lần.", "Each prefix index is pushed/popped at most once.") },
    code: [
      "class Solution:",
      "    def longestWPI(self, hours):",
      "        prefix = [0]",
      "        for h in hours:",
      "            prefix.append(prefix[-1] + (1 if h > 8 else -1))",
      "        stack = []",
      "        for i, score in enumerate(prefix):",
      "            if not stack or score < prefix[stack[-1]]:",
      "                stack.append(i)",
      "        answer = 0",
      "        for j in range(len(prefix) - 1, -1, -1):",
      "            while stack and prefix[j] > prefix[stack[-1]]:",
      "                answer = max(answer, j - stack.pop())",
      "        return answer",
    ],
    liveArgs: (input) => [parseNums(input, "hours")],
    builder: buildSteps1124,
  },
  1130: simpleProblem({ id: 1130, difficulty: "medium", slug: "minimum-cost-tree-from-leaf-values", name: "Minimum Cost Tree From Leaf Values", viName: "Cây chi phí nhỏ nhất từ leaf", statement: text("Ghép leaf để tổng non-leaf value nhỏ nhất.", "Combine leaves so the sum of non-leaf values is minimized."), defaultInput: "6,2,4", solver: arrayBuilder(mctFromLeafValues) }),
  1504: simpleProblem({ id: 1504, difficulty: "medium", slug: "count-submatrices-with-all-ones", name: "Count Submatrices With All Ones", viName: "Đếm submatrix toàn 1", statement: text("Đếm mọi submatrix chỉ chứa số 1.", "Count all submatrices containing only ones."), defaultInput: "1,0,1;1,1,0;1,1,0", inputLabel: text("mat (hàng cách ;)", "mat (rows separated by ;)"), solver: countSubmatrices }),
  1574: simpleProblem({ id: 1574, difficulty: "medium", slug: "shortest-subarray-to-be-removed-to-make-array-sorted", name: "Shortest Subarray to be Removed to Make Array Sorted", viName: "Xóa subarray ngắn nhất để mảng sorted", statement: text("Xóa một đoạn liên tục ngắn nhất để phần còn lại không giảm.", "Remove the shortest continuous segment so the remaining array is nondecreasing."), defaultInput: "1,2,3,10,4,2,3,5", solver: arrayBuilder(findLengthOfShortestSubarray) }),
  1673: {
    id: 1673,
    difficulty: "medium",
    slug: "find-the-most-competitive-subsequence",
    category,
    tags: [arrayTag, monoTag],
    title: text("Find the Most Competitive Subsequence"),
    titleVi: text("Subsequence cạnh tranh nhất", "Most competitive subsequence"),
    statement: text("Tìm subsequence độ dài k nhỏ nhất theo thứ tự từ điển.", "Find the lexicographically smallest subsequence of length k."),
    defaultInput: "3,5,2,6",
    inputKind: "string",
    inputLabel: text("nums (cách bởi ,)", "nums (comma separated)"),
    extraParams: [{ key: "k", label: text("k", "k"), default: 2, min: 1 }],
    approach: [
      text("drop = n-k là số phần tử được phép bỏ.", "drop = n-k is the number of elements we may remove."),
      text("Khi num nhỏ hơn top và còn drop, pop top để num đứng sớm hơn.", "When num is smaller than the top and drop remains, pop the top so num appears earlier."),
      text("Cuối cùng lấy k phần tử đầu của stack.", "Take the first k stack values at the end."),
    ],
    complexity: { time: "O(n)", space: "O(n)", note: text("Mỗi phần tử được push và pop nhiều nhất một lần.", "Each value is pushed and popped at most once.") },
    code: [
      "class Solution:",
      "    def mostCompetitive(self, nums, k):",
      "        drop = len(nums) - k",
      "        stack = []",
      "        for num in nums:",
      "            while drop and stack and stack[-1] > num:",
      "                stack.pop(); drop -= 1",
      "            stack.append(num)",
      "        return stack[:k]",
    ],
    liveArgs: (input, params) => [parseNums(input, "nums"), Number(params.k)],
    builder: buildSteps1673,
  },
  1856: simpleProblem({ id: 1856, difficulty: "medium", slug: "maximum-subarray-min-product", name: "Maximum Subarray Min-Product", viName: "Min-product lớn nhất", statement: text("Tối đa hóa min(subarray) * sum(subarray).", "Maximize min(subarray) * sum(subarray)."), defaultInput: "1,2,3,2", solver: arrayBuilder(maxSumMinProduct) }),
  2104: simpleProblem({ id: 2104, difficulty: "medium", slug: "sum-of-subarray-ranges", name: "Sum of Subarray Ranges", viName: "Tổng range của mọi subarray", statement: text("Tổng (max-min) của mọi subarray.", "Sum max-min over every subarray."), defaultInput: "1,2,3", solver: arrayBuilder(subArrayRanges) }),
  2289: {
    id: 2289,
    difficulty: "medium",
    slug: "steps-to-make-array-non-decreasing",
    category,
    tags: [arrayTag, monoTag],
    title: text("Steps to Make Array Non-decreasing"),
    titleVi: text("Số bước để mảng không giảm", "Steps to make array non-decreasing"),
    statement: text(
      "Mỗi step xóa đồng thời mọi nums[i] nếu nums[i-1] > nums[i]. Trả số step cần để mảng trở thành non-decreasing.",
      "In each step, simultaneously remove every nums[i] where nums[i-1] > nums[i]. Return the number of steps needed until the array is non-decreasing.",
    ),
    defaultInput: "5,3,4,4,7,3,6,11,8,5,11",
    inputKind: "string",
    inputLabel: text("nums (cách bởi ,)", "nums (comma separated)"),
    extraParams: [],
    approach: [
      text("Stack lưu cặp [value, days] cho các phần tử còn sống khi quét từ trái sang phải.", "The stack stores [value, days] for survivors while scanning left to right."),
      text("Pop các value <= num vì chúng không thể xóa num; days của chúng vẫn tạo độ trễ dây chuyền.", "Pop values <= num because they cannot remove num; their days still create chain-reaction delay."),
      text("Nếu còn value lớn hơn bên trái, num bị xóa sau max popped days + 1; nếu stack rỗng thì days = 0.", "If a larger left value remains, num is removed after max popped days + 1; if the stack is empty, days = 0."),
    ],
    complexity: { time: "O(n)", space: "O(n)", note: text("Mỗi phần tử được push và pop nhiều nhất một lần.", "Each element is pushed and popped at most once.") },
    code: [
      "class Solution:",
      "    def totalSteps(self, nums):",
      "        stack = []",
      "        answer = 0",
      "        for num in nums:",
      "            days = 0",
      "            while stack and stack[-1][0] <= num:",
      "                days = max(days, stack.pop()[1])",
      "            days = days + 1 if stack else 0",
      "            answer = max(answer, days)",
      "            stack.append([num, days])",
      "        return answer",
    ],
    liveArgs: (input) => [parseNums(input, "nums")],
    builder: buildSteps2289,
  },
  2487: {
    id: 2487,
    difficulty: "medium",
    slug: "remove-nodes-from-linked-list",
    category,
    tags: [linkedListTag, monoTag],
    title: text("Remove Nodes From Linked List"),
    titleVi: text("Xóa node có node lớn hơn bên phải", "Remove nodes with a greater node on the right"),
    statement: text(
      "Xóa mọi node trong linked list nếu bên phải nó tồn tại node có value lớn hơn.",
      "Remove every node in the linked list that has a greater value somewhere to its right.",
    ),
    defaultInput: "5,2,13,3,8",
    inputKind: "string",
    inputLabel: text("linked list values (cách bởi ,)", "linked list values (comma separated)"),
    extraParams: [],
    approach: [
      text("Quét values từ trái sang phải, stack giữ các node hiện vẫn được giữ lại.", "Scan values left to right; the stack stores nodes currently kept."),
      text("Khi gặp value lớn hơn đỉnh stack, đỉnh đó chắc chắn phải xóa vì có node lớn hơn ở bên phải.", "When the current value is greater than the stack top, that top must be removed because a greater node exists to its right."),
      text("Các value còn trong stack là linked list sau khi xóa.", "Values left in the stack form the linked list after removals."),
    ],
    complexity: { time: "O(n)", space: "O(n)", note: text("Mỗi node vào stack một lần và bị pop nhiều nhất một lần.", "Each node enters the stack once and is popped at most once.") },
    code: [
      "class Solution:",
      "    def removeNodes(self, head):",
      "        stack = []",
      "        curr = head",
      "        while curr:",
      "            while stack and stack[-1].val < curr.val:",
      "                stack.pop()",
      "            stack.append(curr)",
      "            curr = curr.next",
      "        dummy = ListNode(0)",
      "        tail = dummy",
      "        for node in stack:",
      "            tail.next = node",
      "            tail = node",
      "        tail.next = None",
      "        return dummy.next",
    ],
    liveArgs: (input) => [{ __viz_type: "linked_list", values: parseNums(input, "head") }],
    builder: buildSteps2487,
  },
  2865: simpleProblem({ id: 2865, difficulty: "medium", slug: "beautiful-towers-i", name: "Beautiful Towers I", viName: "Beautiful Towers I", statement: text("Chọn peak và giảm độ cao hai phía để tổng height lớn nhất.", "Choose a peak and lower both sides to maximize total height."), defaultInput: "5,3,4,1,1", solver: arrayBuilder(beautifulTowers) }),
  2866: simpleProblem({ id: 2866, difficulty: "medium", slug: "beautiful-towers-ii", name: "Beautiful Towers II", viName: "Beautiful Towers II", statement: text("Phiên bản lớn của Beautiful Towers dùng stack/prefix sum.", "Larger Beautiful Towers variant using stack/prefix sums."), defaultInput: "6,5,3,9,2,7", solver: arrayBuilder(beautifulTowers) }),
  768: {
    id: 768,
    difficulty: "hard",
    slug: "max-chunks-to-make-sorted-ii",
    category,
    tags: [arrayTag, monoTag],
    title: text("Max Chunks To Make Sorted II"),
    titleVi: text("Số chunk tối đa để sort II", "Max chunks to make sorted II"),
    statement: text("Chia mảng có duplicate thành nhiều chunk nhất để sort từng chunk rồi ghép lại sorted.", "Split an array with duplicates into the maximum number of chunks that sort independently."),
    defaultInput: "5,4,3,2,1",
    inputKind: "string",
    inputLabel: text("arr (cách bởi ,)", "arr (comma separated)"),
    extraParams: [],
    approach: [
      text("Stack lưu max của từng chunk hiện có.", "The stack stores the maximum value of each current chunk."),
      text("Nếu chunk trước có max > current, current không thể đứng ở chunk riêng; phải merge.", "If the previous chunk max > current, current cannot be a separate chunk; merge chunks."),
      text("Số item còn trong stack là số chunk tối đa.", "The number of items left in the stack is the maximum chunk count."),
    ],
    complexity: { time: "O(n)", space: "O(n)", note: text("Mỗi chunk max được push/pop nhiều nhất một lần.", "Each chunk max is pushed/popped at most once.") },
    code: [
      "class Solution:",
      "    def maxChunksToSorted(self, arr):",
      "        stack = []",
      "        for value in arr:",
      "            mx = value",
      "            while stack and stack[-1] > value:",
      "                mx = max(mx, stack.pop())",
      "            stack.append(mx)",
      "        return len(stack)",
    ],
    liveArgs: (input) => [parseNums(input, "arr")],
    builder: buildSteps768,
  },
  975: {
    id: 975,
    difficulty: "hard",
    slug: "odd-even-jump",
    category,
    tags: [arrayTag, monoTag, { key: "dynamic-programming", vi: "Quy hoạch động", en: "Dynamic Programming" }],
    title: text("Odd Even Jump"),
    titleVi: text("Nhảy lẻ chẵn", "Odd Even Jump"),
    statement: text(
      "Từ index i, odd jump đi tới index j > i có arr[j] nhỏ nhất nhưng ≥ arr[i]; even jump đi tới arr[j] lớn nhất nhưng ≤ arr[i]. Nếu hòa, chọn j nhỏ nhất. Đếm các start index đi được đến cuối.",
      "From index i, an odd jump goes to j > i with the smallest arr[j] that is ≥ arr[i]; an even jump goes to the largest arr[j] that is ≤ arr[i]. Break ties by the smallest j. Count starts that can reach the end.",
    ),
    defaultInput: "10,13,12,14,15",
    inputKind: "string",
    inputLabel: text("arr (cách bởi ,)", "arr (comma separated)"),
    extraParams: [],
    approach: [
      text("Sort index theo value tăng (odd) hoặc giảm (even), rồi dùng monotonic stack để tạo điểm đến next bên phải.", "Sort indices by increasing value (odd) or decreasing value (even), then use a monotonic stack to construct the next destination to the right."),
      text("oddNext[i] và evenNext[i] là chính xác điểm đến ưu tiên của mỗi loại jump; index còn lại trên stack không có điểm đến.", "oddNext[i] and evenNext[i] are the exact preferred destinations; indices left on the stack have no destination."),
      text("DP từ phải sang trái: odd[i] cần even[oddNext[i]], còn even[i] cần odd[evenNext[i]].", "DP right-to-left: odd[i] requires even[oddNext[i]], while even[i] requires odd[evenNext[i]]."),
    ],
    complexity: { time: "O(n log n)", space: "O(n)", note: text("Hai lần sort tốn O(n log n); mỗi index vào và ra stack nhiều nhất một lần.", "The two sorts cost O(n log n); every index enters and exits a stack at most once.") },
    code: [
      "class Solution:",
      "    def oddEvenJumps(self, arr):",
      "        n = len(arr)",
      "        def make_next(order):",
      "            nxt, stack = [-1] * n, []",
      "            for i in order:",
      "                while stack and i > stack[-1]:",
      "                    nxt[stack.pop()] = i",
      "                stack.append(i)",
      "            return nxt",
      "        odd_next = make_next(sorted(range(n), key=lambda i: (arr[i], i)))",
      "        even_next = make_next(sorted(range(n), key=lambda i: (-arr[i], i)))",
      "        odd = [False] * n",
      "        even = [False] * n",
      "        odd[-1] = even[-1] = True",
      "        for i in range(n - 2, -1, -1):",
      "            odd[i] = odd_next[i] != -1 and even[odd_next[i]]",
      "            even[i] = even_next[i] != -1 and odd[even_next[i]]",
      "        return sum(odd)",
    ],
    liveArgs: (input) => [parseNums(input, "arr")],
    builder: buildSteps975,
  },
  1526: {
    id: 1526,
    difficulty: "hard",
    slug: "minimum-number-of-increments-on-subarrays-to-form-a-target-array",
    category,
    tags: [arrayTag, { key: "greedy", vi: "Tham lam", en: "Greedy" }],
    title: text("Minimum Number of Increments on Subarrays to Form a Target Array"),
    titleVi: text("Số lần increment subarray ít nhất để tạo target", "Minimum Number of Increments on Subarrays to Form a Target Array"),
    statement: text(
      "Bắt đầu bằng mảng toàn số 0. Mỗi operation chọn một subarray rồi tăng toàn bộ phần tử của nó thêm 1. Tìm số operation ít nhất để tạo target.",
      "Start with an all-zero array. Each operation chooses a subarray and increments all its elements by 1. Find the fewest operations needed to form target.",
    ),
    defaultInput: "1,2,3,2,1",
    inputKind: "string",
    inputLabel: text("target (cách bởi ,)", "target (comma separated)"),
    extraParams: [],
    approach: [
      text("target[0] cần target[0] operation, vì chiều cao đầu tiên phải được xây từ 0.", "target[0] needs target[0] operations because the first height must be built from 0."),
      text("Từ i > 0, operation cũ có thể kéo dài từ i−1 sang i. Chỉ khi target[i] > target[i−1] mới cần mở layer mới.", "For i > 0, existing operations can extend from i−1 to i. Open new layers only when target[i] > target[i−1]."),
      text("Cộng mọi positive rise: target[0] + Σ max(0, target[i] − target[i−1]).", "Add every positive rise: target[0] + Σ max(0, target[i] − target[i−1])."),
    ],
    complexity: { time: "O(n)", space: "O(1)", note: text("Chỉ cần so sánh mỗi phần tử với phần tử đứng trước.", "Only compare each value with the preceding value.") },
    code: [
      "class Solution:",
      "    def minNumberOperations(self, target):",
      "        answer = target[0]",
      "        for i in range(1, len(target)):",
      "            if target[i] > target[i - 1]:",
      "                answer += target[i] - target[i - 1]",
      "        return answer",
    ],
    liveArgs: (input) => [parseNums(input, "target")],
    builder: buildSteps1526,
  },
  1776: {
    id: 1776,
    difficulty: "hard",
    slug: "car-fleet-ii",
    category,
    tags: [arrayTag, monoTag],
    title: text("Car Fleet II"),
    titleVi: text("Đoàn xe II", "Car Fleet II"),
    statement: text(
      "Cars được cho theo position tăng dần. Với mỗi car, trả về thời điểm nó va chạm fleet đầu tiên phía trước; nếu không va chạm, trả về −1.",
      "Cars are given in increasing position order. For each car, return when it collides with the first fleet ahead; return −1 if it never collides.",
    ),
    defaultInput: "1,2;2,1;4,3;7,2",
    inputKind: "string",
    inputLabel: text("cars (position,speed; ...)", "cars (position,speed; ...)"),
    extraParams: [],
    approach: [
      text("Quét từ phải sang trái. Stack chứa các fleet phía trước vẫn có thể là collision đầu tiên cho car bên trái.", "Scan right-to-left. The stack contains front fleets that can still be the first collision for a car on the left."),
      text("Pop candidate nếu car hiện tại không nhanh hơn candidate, vì không thể bắt kịp nó.", "Pop a candidate when the current car is not faster, because it cannot catch it."),
      text("Nếu current sẽ bắt candidate sau collision time của candidate, candidate đã nhập vào fleet khác quá sớm; pop tiếp. Candidate còn lại là collision đầu tiên.", "If current catches a candidate after that candidate's collision time, the candidate already joined another fleet; pop again. The remaining candidate is the first collision."),
    ],
    complexity: { time: "O(n)", space: "O(n)", note: text("Mỗi car được push một lần và pop nhiều nhất một lần.", "Each car is pushed once and popped at most once.") },
    code: [
      "class Solution:",
      "    def getCollisionTimes(self, cars):",
      "        n = len(cars)",
      "        answer = [-1.0] * n",
      "        stack = []",
      "        for i in range(n - 1, -1, -1):",
      "            position, speed = cars[i]",
      "            while stack:",
      "                j = stack[-1]",
      "                if speed <= cars[j][1]:",
      "                    stack.pop()",
      "                    continue",
      "                t = (cars[j][0] - position) / (speed - cars[j][1])",
      "                if answer[j] > 0 and t >= answer[j]:",
      "                    stack.pop()",
      "                    continue",
      "                break",
      "            if stack:",
      "                j = stack[-1]",
      "                answer[i] = (cars[j][0] - position) / (speed - cars[j][1])",
      "            stack.append(i)",
      "        return answer",
    ],
    liveArgs: (input) => [parsePairs(input, "cars")],
    builder: buildSteps1776,
  },
  1793: simpleProblem({ id: 1793, difficulty: "hard", slug: "maximum-score-of-a-good-subarray", name: "Maximum Score of a Good Subarray", viName: "Điểm lớn nhất của good subarray", statement: text("Subarray phải chứa k; score = min * length.", "The subarray must contain k; score = min * length."), defaultInput: "1,4,3,7,4,5", extraParams: [{ key: "k", label: text("k", "k"), default: 3, min: 0 }], solver: arrayBuilder(maximumScore) }),
  1944: {
    id: 1944,
    difficulty: "hard",
    slug: "number-of-visible-people-in-a-queue",
    category,
    tags: [arrayTag, monoTag],
    title: text("Number of Visible People in a Queue"),
    titleVi: text("Số người nhìn thấy trong hàng đợi", "Number of visible people in a queue"),
    statement: text(
      "Có n người đứng trong hàng. Person i nhìn thấy person j ở bên phải khi mọi người nằm giữa đều thấp hơn cả hai đầu mút. Với mỗi i, đếm số người nhìn thấy sang phải.",
      "There are n people in a queue. Person i can see person j to the right when everyone between them is shorter than both endpoints. Count how many people each person sees to the right.",
    ),
    defaultInput: "10,6,8,5,11,9",
    inputKind: "string",
    inputLabel: text("heights (cách bởi ,)", "heights (comma separated)"),
    extraParams: [],
    approach: [
      text(
        "Quét từ PHẢI sang TRÁI, dùng stack lưu index của skyline; chiều cao giảm dần từ đáy tới đỉnh.",
        "Scan RIGHT to LEFT using a stack of skyline indices; heights decrease from bottom to top.",
      ),
      text(
        "Với person i: pop mọi người thấp hơn (heights[i] > đỉnh stack) — mỗi lần pop là 1 người nhìn thấy trực tiếp.",
        "For person i: pop everyone shorter (heights[i] > stack top) — each pop counts as 1 directly visible person.",
      ),
      text(
        "Sau vòng pop, nếu stack còn người (cao hơn hoặc bằng), cộng thêm 1 — đây là người chặn tầm nhìn, vẫn nhìn thấy được nhưng không xuyên qua.",
        "After the pop loop, if someone taller/equal remains on the stack, add 1 more — this person blocks the view but is still visible.",
      ),
      text(
        "Push index i vào stack để luôn biết chính xác person nào đang ở skyline.",
        "Push index i so the stack always identifies the exact person on the skyline.",
      ),
    ],
    complexity: {
      time: "O(n)",
      space: "O(n)",
      note: text(
        "Mỗi người được push và pop tối đa một lần.",
        "Each person is pushed and popped at most once.",
      ),
    },
    code: [
      "class Solution:",
      "    def canSeePersonsCount(self, heights):",
      "        n = len(heights)",
      "        ans, stack = [0] * n, []",
      "        for i in range(n - 1, -1, -1):",
      "            while stack and heights[i] > heights[stack[-1]]:",
      "                ans[i] += 1",
      "                stack.pop()",
      "            if stack:",
      "                ans[i] += 1",
      "            stack.append(i)",
      "        return ans",
    ],
    liveArgs: (input) => [parseNums(input, "heights")],
    builder: buildSteps1944,
  },
  2334: simpleProblem({ id: 2334, difficulty: "hard", slug: "subarray-with-elements-greater-than-varying-threshold", name: "Subarray With Elements Greater Than Varying Threshold", viName: "Subarray vượt threshold biến đổi", statement: text("Tìm size k sao cho mọi phần tử trong subarray > threshold/k.", "Find a size k where every subarray element is greater than threshold/k."), defaultInput: "1,3,4,3,1", extraParams: [{ key: "threshold", label: text("threshold", "threshold"), default: 6, min: 0 }], solver: arrayBuilder(validSubarraySize) }),
  2454: simpleProblem({ id: 2454, difficulty: "hard", slug: "next-greater-element-iv", name: "Next Greater Element IV", viName: "Phần tử lớn hơn thứ hai", statement: text("Với mỗi index, tìm phần tử lớn hơn thứ hai ở bên phải.", "For each index, find the second greater element to its right."), defaultInput: "2,4,0,9,6", solver: arrayBuilder(secondGreater) }),
  321: {
    id: 321,
    difficulty: "hard",
    slug: "create-maximum-number",
    category,
    tags: [arrayTag, monoTag],
    title: text("Create Maximum Number"),
    titleVi: text("Tạo số lớn nhất", "Create maximum number"),
    statement: text(
      "Chọn tổng cộng k digit từ nums1 và nums2 để tạo số lớn nhất. Thứ tự tương đối của digit trong từng mảng phải được giữ nguyên.",
      "Choose k total digits from nums1 and nums2 to create the largest possible number. The relative order of digits from each array must be preserved.",
    ),
    defaultInput: "3,4,6,5",
    inputKind: "string",
    inputLabel: text("nums1 digits", "nums1 digits"),
    extraParams: [
      { key: "nums2", type: "string", label: text("nums2 digits", "nums2 digits"), default: "9,1,2,5,8,3" },
      { key: "k", label: text("k", "k"), default: 5, min: 1 },
    ],
    approach: [
      text("Thử mọi split: lấy i digit từ nums1 và k-i digit từ nums2.", "Try every split: take i digits from nums1 and k-i digits from nums2."),
      text("Với mỗi mảng, dùng monotonic stack để chọn subsequence lớn nhất đúng độ dài.", "For each array, use a monotonic stack to pick the largest subsequence of the exact length."),
      text("Merge hai subsequence bằng cách luôn chọn suffix còn lại lớn hơn theo thứ tự từ điển.", "Merge the two subsequences by always taking from the lexicographically larger remaining suffix."),
    ],
    complexity: {
      time: "O(k(m+n)^2)",
      space: "O(m+n)",
      note: text(
        "Có nhiều cách tối ưu/triển khai khác nhau; visualization dùng input nhỏ để thấy rõ pick + merge + compare.",
        "There are several optimized implementations; this visualization uses small inputs to make pick + merge + compare clear.",
      ),
    },
    code: [
      "class Solution:",
      "    def maxNumber(self, nums1, nums2, k):",
      "        def pick(nums, size):",
      "            drop = len(nums) - size",
      "            stack = []",
      "            for digit in nums:",
      "                while drop and stack and stack[-1] < digit:",
      "                    stack.pop(); drop -= 1",
      "                stack.append(digit)",
      "            return stack[:size]",
      "        def greater(a, i, b, j):",
      "            while i < len(a) and j < len(b) and a[i] == b[j]:",
      "                i += 1; j += 1",
      "            return j == len(b) or (i < len(a) and a[i] > b[j])",
      "        def merge(a, b):",
      "            ans = []",
      "            i = j = 0",
      "            while i < len(a) or j < len(b):",
      "                if greater(a, i, b, j):",
      "                    ans.append(a[i]); i += 1",
      "                else:",
      "                    ans.append(b[j]); j += 1",
      "            return ans",
      "        best = []",
      "        for i in range(max(0, k-len(nums2)), min(k, len(nums1)) + 1):",
      "            candidate = merge(pick(nums1, i), pick(nums2, k-i))",
      "            if greater(candidate, 0, best, 0): best = candidate",
      "        return best",
    ],
    codeCsharp: [
      "public class Solution {",
      "    public int[] MaxNumber(int[] nums1, int[] nums2, int k) {",
      "        List<int> best = new List<int>();",
      "        int start = Math.Max(0, k - nums2.Length);",
      "        int end = Math.Min(k, nums1.Length);",
      "        for (int i = start; i <= end; i++) {",
      "            var candidate = Merge(Pick(nums1, i), Pick(nums2, k - i));",
      "            if (Greater(candidate, 0, best, 0)) best = candidate;",
      "        }",
      "        return best.ToArray();",
      "    }",
      "    private List<int> Pick(int[] nums, int size) {",
      "        int drop = nums.Length - size;",
      "        List<int> stack = new List<int>();",
      "        foreach (int digit in nums) {",
      "            while (drop > 0 && stack.Count > 0 && stack[stack.Count - 1] < digit) {",
      "                stack.RemoveAt(stack.Count - 1);",
      "                drop--;",
      "            }",
      "            stack.Add(digit);",
      "        }",
      "        return stack.GetRange(0, size);",
      "    }",
      "    private bool Greater(List<int> a, int i, List<int> b, int j) {",
      "        while (i < a.Count && j < b.Count && a[i] == b[j]) { i++; j++; }",
      "        return j == b.Count || (i < a.Count && a[i] > b[j]);",
      "    }",
      "    private List<int> Merge(List<int> a, List<int> b) {",
      "        List<int> ans = new List<int>();",
      "        int i = 0, j = 0;",
      "        while (i < a.Count || j < b.Count) {",
      "            if (Greater(a, i, b, j)) ans.Add(a[i++]);",
      "            else ans.Add(b[j++]);",
      "        }",
      "        return ans;",
      "    }",
      "}",
    ],
    liveArgs: (input, params) => [parseNums(input, "nums1"), parseNums(params.nums2, "nums2"), Number(params.k)],
    builder: buildSteps321,
  },
  2030: {
    id: 2030,
    difficulty: "hard",
    slug: "smallest-k-length-subsequence-with-occurrences-of-a-letter",
    category,
    tags: [stringTag, monoTag],
    title: text("Smallest K-Length Subsequence With Occurrences of a Letter"),
    titleVi: text("Subsequence độ dài k nhỏ nhất có đủ ký tự", "Smallest k-length subsequence with required letters"),
    statement: text(
      "Tìm subsequence nhỏ nhất theo thứ tự từ điển, có độ dài k và chứa letter ít nhất repetition lần.",
      "Find the lexicographically smallest subsequence of length k that contains letter at least repetition times.",
    ),
    defaultInput: "leet",
    inputKind: "string",
    inputLabel: text("s", "s"),
    extraParams: [
      { key: "k", label: text("k", "k"), default: 3, min: 1 },
      { key: "letter", type: "string", label: text("letter", "letter"), default: "e" },
      { key: "repetition", label: text("repetition", "repetition"), default: 1, min: 1 },
    ],
    approach: [
      text("Stack tăng để kết quả nhỏ theo từ điển.", "Use an increasing stack to make the result lexicographically small."),
      text("Chỉ pop khi vẫn đủ ký tự để đạt length k và vẫn đủ letter bắt buộc.", "Pop only when enough characters remain to reach length k and enough required letters remain."),
      text("Khi không còn dư slot, skip ký tự thường để dành chỗ cho letter.", "When no spare slot remains, skip non-required characters to reserve space for letter."),
    ],
    complexity: { time: "O(n)", space: "O(k)", note: text("Mỗi ký tự được push/pop nhiều nhất một lần.", "Each character is pushed/popped at most once.") },
    code: [
      "class Solution:",
      "    def smallestSubsequence(self, s, k, letter, repetition):",
      "        remain = s.count(letter)",
      "        need = repetition",
      "        stack = []",
      "        for i, ch in enumerate(s):",
      "            while stack and stack[-1] > ch and len(stack)-1 + len(s)-i >= k and (stack[-1] != letter or remain > need):",
      "                removed = stack.pop()",
      "                if removed == letter: need += 1",
      "            if len(stack) < k:",
      "                if ch == letter:",
      "                    stack.append(ch)",
      "                    need -= 1",
      "                elif k - len(stack) > need:",
      "                    stack.append(ch)",
      "            if ch == letter:",
      "                remain -= 1",
      "        return ''.join(stack)",
    ],
    liveArgs: (input, params) => [String(input ?? ""), Number(params.k), String(params.letter ?? "e")[0] || "e", Number(params.repetition)],
    builder: buildSteps2030,
  },
  3113: {
    id: 3113,
    difficulty: "hard",
    slug: "find-the-number-of-subarrays-where-boundary-elements-are-maximum",
    category,
    tags: [arrayTag, monoTag],
    title: text("Find the Number of Subarrays Where Boundary Elements Are Maximum"),
    titleVi: text("Đếm subarray có hai biên là maximum", "Find the Number of Subarrays Where Boundary Elements Are Maximum"),
    statement: text(
      "Đếm số subarray mà phần tử đầu và phần tử cuối đều bằng maximum của subarray đó.",
      "Count subarrays whose first and last elements are both equal to the maximum element in that subarray.",
    ),
    defaultInput: "1,4,3,3,2",
    inputKind: "string",
    inputLabel: text("nums (cách bởi ,)", "nums (comma separated)"),
    approach: [
      text("Giữ stack giảm dần theo value; value nhỏ hơn số hiện tại bị pop vì đã bị số lớn hơn chắn.", "Keep a decreasing stack by value; smaller values are popped because the current larger value blocks them."),
      text("Mỗi entry lưu value và count số value bằng nhau còn sống trên stack.", "Each entry stores a value and how many equal values are still alive on the stack."),
      text("Khi gặp lại cùng value ở top, tăng count; count đó chính là số subarray hợp lệ kết thúc tại vị trí hiện tại.", "When the top has the same value, increment its count; that count is the number of valid subarrays ending at the current position."),
    ],
    complexity: { time: "O(n)", space: "O(n)", note: text("Mỗi phần tử được push một lần và pop tối đa một lần.", "Each element is pushed once and popped at most once.") },
    code: [
      "class Solution:",
      "    def numberOfSubarrays(self, nums):",
      "        stack = []",
      "        ans = 0",
      "        for x in nums:",
      "            while stack and stack[-1][0] < x:",
      "                stack.pop()",
      "            if not stack or stack[-1][0] > x:",
      "                stack.append([x, 1])",
      "            else:",
      "                stack[-1][1] += 1",
      "            ans += stack[-1][1]",
      "        return ans",
    ],
    liveArgs: (input) => [parseNums(input, "nums")],
    builder: buildSteps3113,
  },
  3430: {
    id: 3430,
    difficulty: "hard",
    slug: "maximum-and-minimum-sums-of-at-most-size-k-subarrays",
    category,
    tags: [arrayTag, monoTag],
    title: text("Maximum and Minimum Sums of at Most Size K Subarrays"),
    titleVi: text("Tổng max và min của subarray dài tối đa k", "Maximum and Minimum Sums of at Most Size K Subarrays"),
    statement: text(
      "Tính tổng min(subarray) + max(subarray) trên mọi subarray có độ dài không quá k.",
      "Compute the sum of min(subarray) + max(subarray) over all subarrays whose length is at most k.",
    ),
    defaultInput: "1,2,3",
    inputKind: "string",
    inputLabel: text("nums (cách bởi ,)", "nums (comma separated)"),
    extraParams: [{ key: "k", label: text("k (độ dài tối đa)", "k (maximum size)"), default: 2, min: 1 }],
    approach: [
      text("Tính riêng tổng contribution của minimum và maximum.", "Compute minimum and maximum contributions separately."),
      text("Dùng monotonic stack để tìm prev/next boundary nơi nums[i] còn là min hoặc max duy nhất theo tie-break.", "Use monotonic stacks to find prev/next boundaries where nums[i] owns the min or max role under a tie-break."),
      text("Với leftChoices và rightChoices, chỉ đếm các cặp tạo subarray có độ dài <= k.", "Given leftChoices and rightChoices, count only pairs that form subarrays of length <= k."),
    ],
    complexity: { time: "O(n)", space: "O(n)", note: text("Boundary dùng stack O(n); visualization đếm bounded pairs trực tiếp để dễ nhìn.", "Boundaries use O(n) stacks; the visualization counts bounded pairs directly for readability.") },
    code: [
      "class Solution:",
      "    def minMaxSubarraySum(self, nums, k):",
      "        def bounds(is_min):",
      "            left, right, stack = [-1] * len(nums), [len(nums)] * len(nums), []",
      "            for i, x in enumerate(nums):",
      "                while stack and ((nums[stack[-1]] > x) if is_min else (nums[stack[-1]] < x)): stack.pop()",
      "                left[i] = stack[-1] if stack else -1",
      "                stack.append(i)",
      "            stack = []",
      "            for i in range(len(nums) - 1, -1, -1):",
      "                while stack and ((nums[stack[-1]] >= nums[i]) if is_min else (nums[stack[-1]] <= nums[i])): stack.pop()",
      "                right[i] = stack[-1] if stack else len(nums)",
      "                stack.append(i)",
      "            return left, right",
      "        def count_pairs(a, b):",
      "            m = min(a, k)",
      "            full = max(0, min(m, k - b + 1))",
      "            total = full * b",
      "            t = m - full",
      "            total += t * (k + 1) - (full + 1 + m) * t // 2",
      "            return total",
      "        def calc(is_min):",
      "            left, right = bounds(is_min)",
      "            total = 0",
      "            for i, x in enumerate(nums):",
      "                a, b = i - left[i], right[i] - i",
      "                total += x * count_pairs(a, b)",
      "            return total",
      "        return calc(True) + calc(False)",
    ],
    liveArgs: (input, params) => [parseNums(input, "nums"), Number(params.k)],
    builder: buildSteps3430,
  },
  3205: {
    id: 3205,
    difficulty: "medium",
    slug: "maximum-array-hopping-score-i",
    category,
    tags: [arrayTag, monoTag, premiumTag],
    premium: true,
    title: text("Maximum Array Hopping Score I"),
    titleVi: text("Maximum Array Hopping Score I", "Maximum Array Hopping Score I"),
    statement: text(
      "Bắt đầu từ index 0, nhảy tới index lớn hơn cho tới cuối mảng. Điểm mỗi hop i→j là (j-i)*nums[j]. Tìm tổng điểm lớn nhất.",
      "Start at index 0 and hop to larger indices until reaching the end. Each hop i→j scores (j-i)*nums[j]. Find the maximum total score.",
    ),
    defaultInput: "1,5,8",
    inputKind: "string",
    inputLabel: text("nums (cách bởi ,)", "nums (comma separated)"),
    approach: [
      text("Vì điểm dùng value ở điểm đáp, mỗi đoạn khoảng cách nên trả bằng suffix maximum bên phải.", "Because the score uses the landing value, each unit distance should be paid by the suffix maximum to its right."),
      text("Quét từ phải sang trái, giữ mx = max(nums[i..n-1]) và cộng mx vào answer.", "Scan right to left, keep mx = max(nums[i..n-1]), and add mx to the answer."),
      text("Các đoạn liên tiếp có cùng mx có thể gộp thành một hop dài tối ưu.", "Consecutive unit segments with the same mx can be grouped into one optimal long hop."),
    ],
    complexity: { time: "O(n)", space: "O(1)", note: text("Chỉ cần một lượt quét từ phải qua trái.", "Only one right-to-left scan is needed.") },
    code: [
      "class Solution:",
      "    def maxScore(self, nums):",
      "        ans = 0",
      "        mx = 0",
      "        for i in range(len(nums) - 1, 0, -1):",
      "            mx = max(mx, nums[i])",
      "            ans += mx",
      "        return ans",
    ],
    liveArgs: (input) => [parseNums(input, "nums")],
    builder: buildStepsArrayHoppingScore,
  },
  3221: {
    id: 3221,
    difficulty: "medium",
    slug: "maximum-array-hopping-score-ii",
    category,
    tags: [arrayTag, monoTag, premiumTag],
    premium: true,
    title: text("Maximum Array Hopping Score II"),
    titleVi: text("Maximum Array Hopping Score II", "Maximum Array Hopping Score II"),
    statement: text(
      "Bắt đầu từ index 0, nhảy tới index lớn hơn cho tới cuối mảng. Điểm mỗi hop i→j là (j-i)*nums[j]. Tìm tổng điểm lớn nhất.",
      "Start at index 0 and hop to larger indices until reaching the end. Each hop i→j scores (j-i)*nums[j]. Find the maximum total score.",
    ),
    defaultInput: "4,5,2,8,9,1,3",
    inputKind: "string",
    inputLabel: text("nums (cách bởi ,)", "nums (comma separated)"),
    approach: [
      text("Bài II dùng cùng insight với 3205: điểm được quyết định bởi giá trị điểm đáp tốt nhất ở suffix.", "Problem II uses the same insight as 3205: the score is determined by the best landing value in the suffix."),
      text("Tổng tối ưu bằng tổng suffix maximum từ index 1 tới n-1.", "The optimal score equals the sum of suffix maximums from index 1 to n-1."),
      text("Có thể nhìn như monotonic stack các suffix leader hoặc đơn giản là biến mx khi quét ngược.", "This can be viewed as a monotonic stack of suffix leaders or simply as an mx variable in a reverse scan."),
    ],
    complexity: { time: "O(n)", space: "O(1)", note: text("Chỉ cần một lượt quét từ phải qua trái.", "Only one right-to-left scan is needed.") },
    code: [
      "class Solution:",
      "    def maxScore(self, nums):",
      "        ans = 0",
      "        mx = 0",
      "        for i in range(len(nums) - 1, 0, -1):",
      "            mx = max(mx, nums[i])",
      "            ans += mx",
      "        return ans",
    ],
    liveArgs: (input) => [parseNums(input, "nums")],
    builder: buildStepsArrayHoppingScore,
  },
  3359: {
    id: 3359,
    difficulty: "hard",
    slug: "find-sorted-submatrices-with-maximum-element-at-most-k",
    category,
    tags: [arrayTag, monoTag, premiumTag],
    premium: true,
    title: text("Find Sorted Submatrices With Maximum Element at Most K"),
    titleVi: text("Đếm sorted submatrix có max không quá k", "Find Sorted Submatrices With Maximum Element at Most K"),
    statement: text(
      "Đếm submatrix có mọi phần tử <= k và mỗi hàng trong submatrix được sắp theo thứ tự không tăng.",
      "Count submatrices where every element is <= k and each row inside the submatrix is sorted in non-increasing order.",
    ),
    defaultInput: "3,2,2,1;4,3,1,1;3,3,2,1",
    inputKind: "string",
    inputLabel: text("grid (hàng cách ;)", "grid (rows separated by ;)"),
    extraParams: [{ key: "k", label: text("k", "k"), default: 3, min: 1 }],
    approach: [
      text("Tính width[i][j] = suffix không tăng dài nhất trên hàng i, kết thúc tại (i,j), với mọi giá trị <= k.", "Compute width[i][j] = longest non-increasing row suffix ending at (i,j), with every value <= k."),
      text("Cố định góc phải-dưới (i,j): mỗi cách chọn hàng trên cùng đóng góp min(width) từ hàng đó tới i.", "Fix bottom-right corner (i,j): each top row contributes the minimum width from that row through i."),
      text("Stack tăng theo width gom nhanh các giá trị minimum đó để tổng thời gian là O(mn).", "An increasing width stack aggregates those minimums in O(mn) total time."),
      text("Nếu grid[i][j] > k thì reset stack của cột vì mọi submatrix đi qua ô đó đều invalid.", "If grid[i][j] > k, reset that column's stack because any submatrix crossing it is invalid."),
    ],
    complexity: { time: "O(mn)", space: "O(mn)", note: text("Mỗi ô vào/ra stack cột tối đa một lần.", "Each cell enters/leaves its column stack at most once.") },
    code: [
      "class Solution:",
      "    def countSubmatrices(self, grid, k):",
      "        m, n = len(grid), len(grid[0])",
      "        dp = [[0] * n for _ in range(m)]",
      "        stacks = [[(0, -1, 0)] for _ in range(n)]",
      "        ans = 0",
      "        for i in range(m):",
      "            for j in range(n):",
      "                if grid[i][j] > k:",
      "                    stacks[j] = [(0, i, 0)]",
      "                    continue",
      "                dp[i][j] = 1",
      "                if j and grid[i][j - 1] <= k and grid[i][j - 1] >= grid[i][j]:",
      "                    dp[i][j] += dp[i][j - 1]",
      "                width = dp[i][j]",
      "                while width < stacks[j][-1][0]:",
      "                    stacks[j].pop()",
      "                height = i - stacks[j][-1][1]",
      "                add = stacks[j][-1][2] + width * height",
      "                ans += add",
      "                stacks[j].append((width, i, add))",
      "        return ans",
    ],
    liveArgs: (input, params) => [parseMatrix(input, "grid"), Number(params.k)],
    builder: buildSteps3359,
  },
  2281: {
    id: 2281,
    difficulty: "hard",
    slug: "sum-of-total-strength-of-wizards",
    category,
    tags: [arrayTag, monoTag, { key: "prefix-sum", vi: "Prefix Sum", en: "Prefix Sum" }],
    title: text("Sum of Total Strength of Wizards"),
    titleVi: text("Tổng sức mạnh của các nhóm wizard", "Sum of Total Strength of Wizards"),
    statement: text(
      "Với mỗi subarray liên tiếp, total strength bằng giá trị nhỏ nhất nhân tổng các phần tử trong subarray. Tính tổng total strength của mọi subarray theo modulo 1,000,000,007.",
      "For every contiguous subarray, total strength is its minimum value multiplied by its element sum. Return the total over all subarrays modulo 1,000,000,007.",
    ),
    defaultInput: "1,3,1,2",
    inputKind: "string",
    inputLabel: text("strength (cách bởi ,)", "strength (comma separated)"),
    extraParams: [],
    approach: [
      text("Gán mỗi subarray cho đúng một index minimum: previous strictly-smaller ở trái, next smaller-or-equal ở phải.", "Assign each subarray to exactly one minimum index: previous strictly-smaller on the left and next smaller-or-equal on the right."),
      text("Với minimum i và biên (L,R), có (i-L)*(R-i) subarray do i sở hữu.", "For minimum i with boundaries (L,R), it owns (i-L)*(R-i) subarrays."),
      text("Prefix P tính một subarray sum; prefix-of-prefix PP cộng nhanh tất cả subarray sum do i sở hữu.", "Prefix P computes one subarray sum; prefix-of-prefix PP quickly sums every subarray sum owned by i."),
      text("Contribution của i là strength[i] nhân hiệu giữa khối prefix bên phải và khối prefix bên trái.", "Index i contributes strength[i] times the difference between the right and left prefix blocks."),
    ],
    complexity: {
      time: "O(n)",
      space: "O(n)",
      note: text("Mỗi index vào-ra hai stack tối đa một lần; các prefix và contribution đều được tính tuyến tính.", "Each index enters and leaves each stack at most once; prefixes and contributions are linear."),
    },
    codeLabel: text("Monotonic boundaries + prefix-of-prefix", "Monotonic boundaries + prefix-of-prefix"),
    code: [
      "from itertools import accumulate",
      "",
      "class Solution:",
      "    def totalStrength(self, strength):",
      "        MOD = 10**9 + 7",
      "        n = len(strength)",
      "        left, stack = [-1] * n, []",
      "        for i, value in enumerate(strength):",
      "            while stack and strength[stack[-1]] >= value:",
      "                stack.pop()",
      "            left[i] = stack[-1] if stack else -1",
      "            stack.append(i)",
      "        right = [n] * n",
      "        stack = []",
      "        for i in range(n - 1, -1, -1):",
      "            while stack and strength[stack[-1]] > strength[i]:",
      "                stack.pop()",
      "            right[i] = stack[-1] if stack else n",
      "            stack.append(i)",
      "        prefix = [0] + list(accumulate(strength))",
      "        prefix2 = [0] + list(accumulate(prefix))",
      "        answer = 0",
      "        for i, value in enumerate(strength):",
      "            left_i, right_i = left[i], right[i]",
      "            right_sums = (prefix2[right_i + 1] - prefix2[i + 1]) * (i - left_i)",
      "            left_sums = (prefix2[i + 1] - prefix2[left_i + 1]) * (right_i - i)",
      "            contribution = value * (right_sums - left_sums)",
      "            answer = (answer + contribution) % MOD",
      "        return answer",
    ],
    liveArgs: (input) => [parseNums(input, "strength")],
    builder: buildSteps2281,
  },
  2617: simpleProblem({ id: 2617, difficulty: "hard", slug: "minimum-number-of-visited-cells-in-a-grid", name: "Minimum Number of Visited Cells in a Grid", viName: "Số ô thăm ít nhất trong grid", statement: text("Từ mỗi ô được nhảy sang phải hoặc xuống tối đa grid[r][c] bước.", "From each cell, jump right or down up to grid[r][c] cells."), defaultInput: "3,4,2,1;4,2,3,1;2,1,0,0", inputLabel: text("grid (hàng cách ;)", "grid (rows separated by ;)"), solver: minimumVisitedCells }),
  2736: {
    id: 2736,
    difficulty: "hard",
    slug: "maximum-sum-queries",
    category,
    tags: [arrayTag, monoTag, { key: "binary-search", vi: "Tìm kiếm nhị phân", en: "Binary Search" }, { key: "sorting", vi: "Sắp xếp", en: "Sorting" }],
    title: text("Maximum Sum Queries"),
    titleVi: text("Query tổng lớn nhất", "Maximum Sum Queries"),
    statement: text(
      "Mỗi index i tạo point (nums1[i], nums2[i]). Với query [x,y], tìm tổng nums1[i]+nums2[i] lớn nhất trong các point có nums1[i] >= x và nums2[i] >= y; trả -1 nếu không có.",
      "Each index i forms a point (nums1[i], nums2[i]). For query [x,y], find the largest nums1[i]+nums2[i] among points with nums1[i] >= x and nums2[i] >= y; return -1 if none exists.",
    ),
    defaultInput: "4,3,1,2",
    inputKind: "string",
    inputLabel: text("nums1 (cách bởi ,)", "nums1 (comma separated)"),
    extraParams: [
      { key: "nums2", type: "string", label: text("nums2 (cách bởi ,)", "nums2 (comma separated)"), default: "2,4,9,5" },
      { key: "queries", type: "string", label: text("queries (x,y; ...)", "queries (x,y; ...)"), default: "4,1;1,3;2,5" },
    ],
    approach: [
      text("Ghép nums1[i], nums2[i] thành point (a,b,sum), rồi sort point theo a giảm dần.", "Combine nums1[i], nums2[i] into points (a,b,sum), then sort points by descending a."),
      text("Sort query theo x giảm dần. Trước mỗi query, kích hoạt mọi point có a >= x.", "Sort queries by descending x. Before each query, activate every point with a >= x."),
      text("Frontier đơn điệu chỉ giữ point Pareto hữu ích: b tăng dần và sum giảm dần; point bị dominate sẽ bị pop hoặc bỏ qua.", "The monotonic frontier keeps only useful Pareto points: b increases and sum decreases; dominated points are popped or skipped."),
      text("Binary search b đầu tiên >= y trên frontier; sum tại đó là đáp án lớn nhất. Ghi vào query_index để phục hồi thứ tự ban đầu.", "Binary search the first frontier b >= y; its sum is maximal. Write it to query_index to restore original order."),
    ],
    complexity: {
      time: "O((n + q) log(n + q))",
      space: "O(n + q)",
      note: text("Sort point/query, mỗi point vào-ra frontier tối đa một lần, và mỗi query binary search frontier.", "Sort points and queries, push/pop each point at most once, and binary search the frontier for every query."),
    },
    codeLabel: text("Offline queries + Pareto frontier + binary search", "Offline queries + Pareto frontier + binary search"),
    code: [
      "class Solution:",
      "    def maximumSumQueries(self, nums1, nums2, queries):",
      "        points = sorted(zip(nums1, nums2), reverse=True)",
      "        ordered_queries = sorted(((x, y, i) for i, (x, y) in enumerate(queries)), key=lambda item: -item[0])",
      "        answer = [-1] * len(queries)",
      "        frontier = []",
      "        point = 0",
      "",
      "        for x, y, query_index in ordered_queries:",
      "            while point < len(points) and points[point][0] >= x:",
      "                a, b = points[point]",
      "                value = a + b",
      "                while frontier and frontier[-1][1] <= value:",
      "                    frontier.pop()",
      "                if not frontier or frontier[-1][0] < b:",
      "                    frontier.append((b, value))",
      "                point += 1",
      "",
      "            lo, hi = 0, len(frontier)",
      "            while lo < hi:",
      "                mid = (lo + hi) // 2",
      "                if frontier[mid][0] < y:",
      "                    lo = mid + 1",
      "                else:",
      "                    hi = mid",
      "            if lo < len(frontier):",
      "                answer[query_index] = frontier[lo][1]",
      "        return answer",
    ],
    liveArgs: (input, params) => [parseNums(input, "nums1"), parseNums(params.nums2, "nums2"), parsePairs(params.queries, "queries")],
    builder: buildSteps2736,
  },
  2818: {
    id: 2818,
    difficulty: "hard",
    slug: "apply-operations-to-maximize-score",
    category,
    tags: [arrayTag, monoTag, { key: "greedy", vi: "Tham lam", en: "Greedy" }, { key: "math", vi: "Toán", en: "Math" }],
    title: text("Apply Operations to Maximize Score"),
    titleVi: text("Áp dụng thao tác để tối đa hóa score", "Apply Operations to Maximize Score"),
    statement: text(
      "Chọn tối đa k subarray chưa dùng. Trong mỗi subarray, lấy phần tử có nhiều thừa số nguyên tố khác nhau nhất; nếu hòa, lấy index nhỏ nhất. Nhân score với các phần tử được chọn để score lớn nhất.",
      "Choose up to k unused subarrays. From each one, select the element with the most distinct prime factors; ties go to the smallest index. Maximize the product of all selected values.",
    ),
    defaultInput: "8,3,9,3,8",
    inputKind: "string",
    inputLabel: text("nums (cách bởi ,)", "nums (comma separated)"),
    extraParams: [{ key: "k", label: text("Số operation k", "Number of operations k"), default: 2, min: 1 }],
    approach: [
      text("Tính prime score của mỗi số: số lượng thừa số nguyên tố khác nhau.", "Compute every value's prime score: its number of distinct prime factors."),
      text("Dùng stack prime score không tăng để tìm previous >= ở trái và next > ở phải. Bất đối xứng này xử lý luật index nhỏ nhất khi hòa.", "Use a non-increasing prime-score stack to find previous >= on the left and next > on the right. This asymmetry enforces the smallest-index tie rule."),
      text("Index i được chọn trong (i-left[i])*(right[i]-i) subarray.", "Index i is selected in (i-left[i])*(right[i]-i) subarrays."),
      text("Sort index theo nums[i] giảm dần, dùng tối đa số subarray của mỗi index cho tới khi hết k.", "Sort indices by nums[i] descending and consume each index's subarray capacity until k reaches zero."),
    ],
    complexity: {
      time: "O(n√M + n log n)",
      space: "O(n)",
      note: text("Mỗi số được phân tích tới căn bậc hai; sau đó quét stack tuyến tính và sort các index theo value.", "Factor each value up to its square root, then scan a linear stack and sort indices by value."),
    },
    codeLabel: text("Prime score + monotonic stack + greedy", "Prime score + monotonic stack + greedy"),
    code: [
      "class Solution:",
      "    def maximumScore(self, nums, k):",
      "        MOD = 10**9 + 7",
      "",
      "        def prime_score(value):",
      "            score, factor = 0, 2",
      "            while factor * factor <= value:",
      "                if value % factor == 0:",
      "                    score += 1",
      "                    while value % factor == 0:",
      "                        value //= factor",
      "                factor += 1",
      "            return score + (value > 1)",
      "",
      "        scores = [prime_score(value) for value in nums]",
      "        n = len(nums)",
      "        left, right = [-1] * n, [n] * n",
      "        stack = []",
      "",
      "        for i in range(n):",
      "            while stack and scores[stack[-1]] < scores[i]:",
      "                right[stack.pop()] = i",
      "            left[i] = stack[-1] if stack else -1",
      "            stack.append(i)",
      "",
      "        uses = [(i - left[i]) * (right[i] - i) for i in range(n)]",
      "        answer = 1",
      "        for i in sorted(range(n), key=lambda i: -nums[i]):",
      "            take = min(k, uses[i])",
      "            answer = answer * pow(nums[i], take, MOD) % MOD",
      "            k -= take",
      "            if k == 0:",
      "                break",
      "        return answer",
    ],
    liveArgs: (input, params) => [parseNums(input, "nums"), Number(params.k)],
    builder: buildSteps2818,
  },
  2940: {
    id: 2940,
    difficulty: "hard",
    slug: "find-building-where-alice-and-bob-can-meet",
    category,
    tags: [arrayTag, monoTag, { key: "heap", vi: "Heap", en: "Heap" }, { key: "offline-query", vi: "Query offline", en: "Offline Query" }],
    title: text("Find Building Where Alice and Bob Can Meet"),
    titleVi: text("Tìm tòa nhà Alice và Bob có thể gặp nhau", "Find Building Where Alice and Bob Can Meet"),
    statement: text(
      "heights[i] là chiều cao building i. Một người chỉ có thể đi từ i sang j khi i < j và heights[i] < heights[j]. Với mỗi query [a,b], tìm index nhỏ nhất của building mà Alice và Bob đều có thể tới; trả về -1 nếu không tồn tại.",
      "heights[i] is the height of building i. A person can move from i to j only when i < j and heights[i] < heights[j]. For each query [a,b], find the smallest building index both Alice and Bob can reach, or -1 if none exists.",
    ),
    defaultInput: "6,4,8,5,2,7",
    inputKind: "string",
    inputLabel: text("heights (tối đa 16 số)", "heights (up to 16 values)"),
    extraParams: [{ key: "queries", type: "string", label: text("queries dạng a,b; c,d (tối đa 12)", "queries as a,b; c,d (up to 12)"), default: "0,1;0,3;2,4;3,4;2,2" }],
    approach: [
      text("Chuẩn hóa mỗi query để a ≤ b.", "Normalize every query so a ≤ b."),
      text("Nếu a == b hoặc heights[a] < heights[b], đáp án là b ngay.", "If a == b or heights[a] < heights[b], the answer is immediately b."),
      text("Query còn lại cần building đầu tiên k > b có heights[k] > heights[a]; gắn query vào waitAt[b].", "Every remaining query needs the first k > b with heights[k] > heights[a]; attach it to waitAt[b]."),
      text("Quét building từ trái sang phải. Min-heap giữ threshold của query đã kích hoạt; height hiện tại giải mọi threshold nhỏ hơn nó.", "Scan buildings left-to-right. A min-heap stores thresholds of activated queries; the current height resolves every smaller threshold."),
    ],
    complexity: {
      time: "O((n + q) log q)",
      space: "O(n + q)",
      note: text("Mỗi query được đưa vào và lấy khỏi heap nhiều nhất một lần.", "Each query enters and leaves the heap at most once."),
    },
    code: [
      "from heapq import heappush, heappop",
      "",
      "class Solution:",
      "    def leftmostBuildingQueries(self, heights, queries):",
      "        n = len(heights)",
      "        wait_at = [[] for _ in range(n)]",
      "        answer = [-1] * len(queries)",
      "",
      "        for query_index, (a, b) in enumerate(queries):",
      "            if a > b:",
      "                a, b = b, a",
      "            if a == b or heights[a] < heights[b]:",
      "                answer[query_index] = b",
      "            else:",
      "                wait_at[b].append((heights[a], query_index))",
      "",
      "        heap = []",
      "        for building, height in enumerate(heights):",
      "            while heap and heap[0][0] < height:",
      "                _, query_index = heappop(heap)",
      "                answer[query_index] = building",
      "            for item in wait_at[building]:",
      "                heappush(heap, item)",
      "        return answer",
    ],
    liveArgs: (input, params) => {
      const parsed = parseBuildingQueries2940(input, params);
      return [parsed.heights, parsed.queries];
    },
    builder: buildSteps2940,
  },
  2945: {
    id: 2945,
    difficulty: "hard",
    slug: "find-maximum-non-decreasing-array-length",
    category,
    tags: [
      arrayTag,
      monoTag,
      { key: "dynamic-programming", vi: "Quy hoạch động", en: "Dynamic Programming" },
      { key: "prefix-sum", vi: "Prefix Sum", en: "Prefix Sum" },
    ],
    title: text("Find Maximum Non-decreasing Array Length"),
    titleVi: text("Độ dài mảng không giảm lớn nhất", "Find Maximum Non-decreasing Array Length"),
    statement: text(
      "Có thể thay một subarray bằng tổng của nó. Hãy chia nums thành nhiều đoạn liên tiếp nhất sao cho tổng các đoạn tạo thành một dãy không giảm.",
      "You may replace any subarray by its sum. Partition nums into as many contiguous segments as possible so their sums form a nondecreasing sequence.",
    ),
    defaultInput: "4,3,2,6",
    inputKind: "string",
    inputLabel: text("nums (cách bởi ,)", "nums (comma separated)"),
    approach: [
      text("prefix[i] cho tổng i phần tử đầu; sum của đoạn j..i-1 là prefix[i] - prefix[j].", "prefix[i] stores the first i values; segment j..i-1 has sum prefix[i] - prefix[j]."),
      text("dp[i] là số đoạn lớn nhất cho prefix i; last[i] là tổng đoạn cuối trong cách chia đó.", "dp[i] is the maximum segment count for prefix i; last[i] is the final segment sum in that partition."),
      text("Để nối từ j tới i, cần prefix[i] - prefix[j] >= last[j], hay prefix[i] >= need[j] = prefix[j] + last[j].", "To extend j to i, require prefix[i] - prefix[j] >= last[j], or prefix[i] >= need[j] = prefix[j] + last[j]."),
      text("Deque giữ candidate tăng theo need. Pop FRONT để chọn candidate hợp lệ mới nhất; pop REAR khi candidate mới dominate candidate cũ.", "The deque keeps candidates increasing by need. Pop FRONT to choose the latest valid candidate; pop REAR when the new candidate dominates an older one."),
    ],
    complexity: {
      time: "O(n)",
      space: "O(n)",
      note: text("Mỗi prefix index được push một lần và pop khỏi deque tối đa một lần.", "Each prefix index is pushed once and removed from the deque at most once."),
    },
    codeLabel: text("DP + prefix sum + monotonic deque", "DP + prefix sum + monotonic deque"),
    code: [
      "from collections import deque",
      "",
      "class Solution:",
      "    def findMaximumLength(self, nums):",
      "        n = len(nums)",
      "        prefix = [0] * (n + 1)",
      "        for i, value in enumerate(nums, 1):",
      "            prefix[i] = prefix[i - 1] + value",
      "        dp = [0] * (n + 1)",
      "        last = [0] * (n + 1)",
      "        need = [0] * (n + 1)",
      "        parent = [-1] * (n + 1)",
      "        q = deque([0])",
      "        for i in range(1, n + 1):",
      "            while len(q) > 1 and need[q[1]] <= prefix[i]:",
      "                q.popleft()",
      "            j = q[0]",
      "            dp[i] = dp[j] + 1",
      "            last[i] = prefix[i] - prefix[j]",
      "            need[i] = prefix[i] + last[i]",
      "            parent[i] = j",
      "            while q and need[q[-1]] >= need[i]:",
      "                q.pop()",
      "            q.append(i)",
      "        return dp[n]",
    ],
    liveArgs: (input) => [parseNums(input, "nums")],
    builder: buildSteps2945,
  },
  255: {
    id: 255,
    difficulty: "medium",
    slug: "verify-preorder-sequence-in-binary-search-tree",
    category,
    tags: [arrayTag, treeTag, monoTag, premiumTag],
    premium: true,
    title: text("Verify Preorder Sequence in Binary Search Tree"),
    titleVi: text("Kiểm tra preorder của BST", "Verify Preorder Sequence in Binary Search Tree"),
    statement: text(
      "Cho một dãy số nguyên phân biệt. Kiểm tra dãy có thể là preorder traversal của một binary search tree hay không.",
      "Given a sequence of distinct integers, determine whether it can be the preorder traversal of a binary search tree.",
    ),
    defaultInput: "5,2,1,3,6",
    inputKind: "string",
    inputLabel: text("preorder (cách bởi ,)", "preorder (comma separated)"),
    extraParams: [],
    approach: [
      text("Stack lưu đường ancestor hiện tại từ root xuống node gần nhất.", "The stack stores the current ancestor path from the root to the nearest node."),
      text("Khi current lớn hơn stack top, ta đã rời left subtree của top; pop top và dùng nó làm lower_bound mới.", "When current is greater than the stack top, top's left subtree is complete; pop top and make it the new lower_bound."),
      text("Nếu một value sau đó nhỏ hơn lower_bound, nó quay lại phía trái của subtree đã đóng nên preorder không hợp lệ.", "If a later value is smaller than lower_bound, it returns to the left side of a closed subtree, so the preorder is invalid."),
    ],
    complexity: { time: "O(n)", space: "O(n)", note: text("Mỗi value được push một lần và pop nhiều nhất một lần.", "Each value is pushed once and popped at most once.") },
    code: [
      "class Solution:",
      "    def verifyPreorder(self, preorder):",
      "        lower_bound = float('-inf')",
      "        stack = []",
      "        for value in preorder:",
      "            if value < lower_bound:",
      "                return False",
      "            while stack and value > stack[-1]:",
      "                lower_bound = stack.pop()",
      "            stack.append(value)",
      "        return True",
    ],
    liveArgs: (input) => [parseNums(input, "preorder")],
    builder: buildSteps255,
  },
  1762: simpleProblem({ id: 1762, difficulty: "medium", slug: "buildings-with-an-ocean-view", name: "Buildings With an Ocean View", viName: "Tòa nhà nhìn ra biển", statement: text("Premium: trả index các tòa nhà cao hơn mọi tòa bên phải.", "Premium: return indices taller than every building to their right."), defaultInput: "4,2,3,1", premium: true, solver: arrayBuilder(oceanView) }),
  1950: {
    id: 1950,
    difficulty: "medium",
    slug: "maximum-of-minimum-values-in-all-subarrays",
    category,
    tags: [arrayTag, monoTag, premiumTag],
    title: text("Maximum of Minimum Values in All Subarrays"),
    titleVi: text("Maximum của minimum theo mọi độ dài", "Maximum of Minimum Values in All Subarrays"),
    statement: text(
      "Với mỗi độ dài window từ 1 đến n, lấy minimum của từng subarray có độ dài đó rồi trả về minimum lớn nhất.",
      "For every window length from 1 through n, take each subarray minimum and return the largest of those minimums.",
    ),
    defaultInput: "10,20,50,10,70,30",
    inputKind: "string",
    inputLabel: text("nums (cách bởi ,)", "nums (comma separated)"),
    extraParams: [],
    premium: true,
    approach: [
      text("Dùng stack tăng để tìm previous smaller L và next smaller-or-equal R cho mỗi index.", "Use an increasing stack to find previous-smaller L and next-smaller-or-equal R for every index."),
      text("nums[i] là minimum trên khoảng lớn nhất [L+1..R-1], có độ dài R-L-1.", "nums[i] is the minimum on its widest interval [L+1..R-1], whose length is R-L-1."),
      text("Cập nhật bucket của độ dài đó, sau đó lan truyền từ window dài về ngắn để lấp mọi bucket.", "Update that length's bucket, then propagate from longer windows to shorter windows to fill every bucket."),
    ],
    complexity: {
      time: "O(n)",
      space: "O(n)",
      note: text("Mỗi index được push và pop tối đa một lần; hai vòng còn lại đều tuyến tính.", "Each index is pushed and popped at most once; both remaining passes are linear."),
    },
    code: [
      "class Solution:",
      "    def findMaximums(self, nums):",
      "        n = len(nums)",
      "        left, right = [-1] * n, [n] * n",
      "        stack = []",
      "        for i in range(n):",
      "            while stack and nums[stack[-1]] >= nums[i]:",
      "                right[stack.pop()] = i",
      "            left[i] = stack[-1] if stack else -1",
      "            stack.append(i)",
      "        answer = [0] * n",
      "        for i, value in enumerate(nums):",
      "            size = right[i] - left[i] - 1",
      "            answer[size - 1] = max(answer[size - 1], value)",
      "        for i in range(n - 2, -1, -1):",
      "            answer[i] = max(answer[i], answer[i + 1])",
      "        return answer",
    ],
    liveArgs: (input) => [parseNums(input, "nums")],
    builder: buildSteps1950,
  },
  2282: simpleProblem({ id: 2282, difficulty: "medium", slug: "number-of-people-that-can-be-seen-in-a-grid", name: "Number of People That Can Be Seen in a Grid", viName: "Số người nhìn thấy trong grid", statement: text("Premium: đếm người nhìn thấy sang phải và xuống dưới trong grid.", "Premium: count visible people to the right and downward in a grid."), defaultInput: "3,1,4;2,5,1;6,2,3", inputLabel: text("heights grid", "heights grid"), premium: true, solver: visiblePeopleGrid }),
  2297: simpleProblem({ id: 2297, difficulty: "medium", slug: "jump-game-viii", name: "Jump Game VIII", viName: "Jump Game VIII", statement: text("Premium: bài graph/DP dùng stack đơn điệu để dựng cạnh nhảy hữu ích.", "Premium: graph/DP problem using monotonic stacks to build useful jump edges."), defaultInput: "3,2,4,4,1", premium: true, solver: arrayBuilder(jumpGameVIII) }),
  2345: {
    id: 2345,
    difficulty: "medium",
    premium: true,
    slug: "finding-the-number-of-visible-mountains",
    category,
    tags: [arrayTag, monoTag, { key: "sorting", vi: "Sắp xếp", en: "Sorting" }, premiumTag],
    title: text("Finding the Number of Visible Mountains"),
    titleVi: text("Đếm số mountain nhìn thấy", "Finding the Number of Visible Mountains"),
    statement: text(
      "Mỗi peak (x,y) tạo một mountain có hai sườn dốc 45°. Một mountain visible nếu không có mountain khác che phủ toàn bộ nó. Đếm số mountain visible; các mountain trùng nhau che phủ lẫn nhau.",
      "Each peak (x,y) forms a mountain with 45-degree sides. A mountain is visible when no other mountain completely covers it. Count visible mountains; identical mountains cover one another.",
    ),
    defaultInput: "2,2;6,3;5,4",
    inputKind: "string",
    inputLabel: text("peaks (x,y; ...)", "peaks (x,y; ...)"),
    extraParams: [],
    approach: [
      text("Đổi peak (x,y) thành interval mặt đất [x-y, x+y]. Mountain A che B đúng khi interval A chứa interval B.", "Convert peak (x,y) into ground interval [x-y, x+y]. Mountain A covers B exactly when A's interval contains B's interval."),
      text("Đếm frequency của interval để loại tất cả mountain trùng nhau.", "Count interval frequencies so every duplicated mountain can be excluded."),
      text("Sort theo left tăng; nếu left bằng nhau thì right giảm để mountain rộng hơn đứng trước.", "Sort by ascending left; for equal left, sort by descending right so the wider mountain comes first."),
      text("Quét farthestRight: right <= farthestRight nghĩa là bị che; right lớn hơn chỉ visible khi interval xuất hiện đúng một lần.", "Sweep farthestRight: right <= farthestRight means covered; a larger right is visible only when its interval occurs once."),
    ],
    complexity: {
      time: "O(n log n)",
      space: "O(n)",
      note: text("Sort các interval; Counter và lượt sweep đều tuyến tính.", "Sort the intervals; frequency counting and the sweep are linear."),
    },
    codeLabel: text("Interval sorting + farthest-right sweep", "Interval sorting + farthest-right sweep"),
    code: [
      "from collections import Counter",
      "",
      "class Solution:",
      "    def visibleMountains(self, peaks):",
      "        intervals = [(x - y, x + y) for x, y in peaks]",
      "        frequency = Counter(intervals)",
      "        intervals.sort(key=lambda interval: (interval[0], -interval[1]))",
      "        visible = 0",
      "        farthest_right = float('-inf')",
      "        for left, right in intervals:",
      "            if right > farthest_right:",
      "                if frequency[(left, right)] == 1:",
      "                    visible += 1",
      "                farthest_right = right",
      "        return visible",
    ],
    liveArgs: (input) => [parsePairs(input, "peaks")],
    builder: buildSteps2345,
  },
  2832: {
    id: 2832,
    difficulty: "medium",
    premium: true,
    slug: "maximal-range-that-each-element-is-maximum-in-it",
    category,
    tags: [arrayTag, monoTag, premiumTag],
    title: text("Maximal Range That Each Element Is Maximum in It"),
    titleVi: text("Range lớn nhất mà mỗi phần tử là maximum", "Maximal range where each element is the maximum"),
    statement: text(
      "Cho mảng nums. Với mỗi index i, trả về độ dài range [l, r] lớn nhất sao cho nums[i] là phần tử lớn nhất trong nums[l..r]. Kết quả là mảng ans có ans[i] = độ dài range đó.",
      "Given an array nums. For each index i, return the length of the largest range [l, r] such that nums[i] is the maximum element in nums[l..r]. Return array ans where ans[i] is that length.",
    ),
    defaultInput: "1,5,4,3,6",
    inputKind: "string",
    inputLabel: text("nums (cách bởi ,)", "nums (comma separated)"),
    extraParams: [],
    approach: [
      text(
        "Dùng stack GIẢM DẦN lưu index (theo giá trị giảm). Mỗi phần tử được pop khi có phần tử LỚN HƠN xuất hiện bên phải.",
        "Use a DECREASING stack of indices (by value). A bar is popped when a LARGER bar appears to its right.",
      ),
      text(
        "Khi pop index mid: biên PHẢI = index hiện tại - 1; biên TRÁI = đỉnh stack còn lại (hoặc -1 nếu stack rỗng). ans[mid] = right - left boundary.",
        "When popping index mid: RIGHT boundary = current index - 1; LEFT boundary = remaining stack top (or -1 if empty). ans[mid] = right - left boundary.",
      ),
      text(
        "Thêm sentinel +∞ ở cuối (i = n) để flush hết stack và tính ans cho các phần tử chưa được giải quyết.",
        "Append a sentinel +∞ at the end (i = n) to flush the stack and compute ans for all unresolved entries.",
      ),
    ],
    complexity: {
      time: "O(n)",
      space: "O(n)",
      note: text(
        "Mỗi index được push và pop tối đa một lần → O(n) tổng thể.",
        "Each index is pushed and popped at most once → O(n) overall.",
      ),
    },
    code: [
      "class Solution:",
      "    def maximalRange(self, nums):",
      "        n = len(nums)",
      "        ans, stack = [0] * n, []",
      "        for i in range(n + 1):",
      "            cur = nums[i] if i < n else float('inf')",
      "            while stack and nums[stack[-1]] < cur:",
      "                mid = stack.pop()",
      "                left = stack[-1] if stack else -1",
      "                ans[mid] = i - left - 1",
      "            if i < n:",
      "                stack.append(i)",
      "        return ans",
    ],
    liveArgs: (input) => [parseNums(input, "nums")],
    builder: buildSteps2832,
  },
  2863: simpleProblem({ id: 2863, difficulty: "medium", slug: "maximum-length-of-semi-decreasing-subarrays", name: "Maximum Length of Semi-Decreasing Subarrays", viName: "Subarray semi-decreasing dài nhất", statement: text("Premium: tìm subarray dài nhất có đầu lớn hơn cuối.", "Premium: find the longest subarray whose first value is greater than its last value."), defaultInput: "7,6,5,8,4", premium: true, solver: arrayBuilder(maximumLengthSemiDecreasing) }),
  1063: {
    id: 1063,
    difficulty: "hard",
    slug: "number-of-valid-subarrays",
    category,
    tags: [arrayTag, monoTag, premiumTag],
    premium: true,
    title: text("Number of Valid Subarrays"),
    titleVi: text("Số lượng valid subarray", "Number of Valid Subarrays"),
    statement: text(
      "Đếm subarray không rỗng sao cho phần tử đầu tiên là giá trị nhỏ nhất của toàn bộ subarray.",
      "Count non-empty subarrays where the first element is the smallest value in the entire subarray.",
    ),
    defaultInput: "1,4,2,5,3",
    inputKind: "string",
    inputLabel: text("nums (cách bởi ,)", "nums (comma separated)"),
    extraParams: [],
    approach: [
      text("Với mỗi right endpoint i, valid subarray được xác định bởi các left endpoint có nums[left] ≤ mọi value tới i.", "For each right endpoint i, valid subarrays are determined by left endpoints whose nums[left] is ≤ every value through i."),
      text("Giữ index trong monotonic stack không giảm. Khi current nhỏ hơn đỉnh, đỉnh không thể tiếp tục là minimum nên bị pop.", "Keep indices in a non-decreasing monotonic stack. When current is smaller than the top, that top can no longer remain the minimum, so pop it."),
      text("Sau khi push i, từng index trong stack tạo đúng một valid subarray kết thúc ở i; cộng len(stack).", "After pushing i, every index in the stack creates exactly one valid subarray ending at i; add len(stack)."),
    ],
    complexity: { time: "O(n)", space: "O(n)", note: text("Mỗi index được push đúng một lần và pop nhiều nhất một lần.", "Each index is pushed once and popped at most once.") },
    code: [
      "class Solution:",
      "    def validSubarrays(self, nums):",
      "        stack = []",
      "        answer = 0",
      "        for i, value in enumerate(nums):",
      "            while stack and nums[stack[-1]] > value:",
      "                stack.pop()",
      "            stack.append(i)",
      "            answer += len(stack)",
      "        return answer",
    ],
    liveArgs: (input) => [parseNums(input, "nums")],
    builder: buildSteps1063,
  },
  2355: simpleProblem({ id: 2355, difficulty: "hard", slug: "maximum-number-of-books-you-can-take", name: "Maximum Number of Books You Can Take", viName: "Số sách tối đa có thể lấy", statement: text("Premium: chọn đoạn sách, mỗi bước sang trái lấy ít hơn ít nhất 1 quyển.", "Premium: choose a book segment where moving left takes at least one fewer book each shelf."), defaultInput: "8,5,2,7,9", premium: true, solver: arrayBuilder(maximumBooks) }),
};

require('./maximum-sum-queries-2736').attach(module.exports[2736]);
