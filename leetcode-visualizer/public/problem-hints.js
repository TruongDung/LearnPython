"use strict";

// Each custom illustration is registered when its lazy renderer finishes loading.
const problemHintRenderers = new Map();
function registerProblemHint(id, render) {
  problemHintRenderers.set(id, render);
  if (Number(currentProblemId) === id) renderApproach();
}

// These lessons have one unnumbered explanation per option, in dropdown order.
// Other lessons use the same list for sequential steps, so length alone is ambiguous.
const orderedApproaches = new Set([5, 23, 63, 78, 174, 200, 359, 528, 547, 695, 994, 3732, 9009]);

// When a catalog entry contains only the title, give the reader a concrete
// question about the technique instead of repeating the title.
const topicQuestions = {
  "binary-search": ["Sau mỗi lần so sánh, có thể bỏ nửa nào mà vẫn giữ đáp án?", "Which half can you discard without losing the answer?"],
  "binary-tree": ["Mỗi nút cần thông tin gì từ hai cây con?", "What information does each node need from its children?"],
  "linked-list": ["Trước khi đổi liên kết, cần giữ lại nút nào để đi tiếp?", "Which node must you save before changing a link?"],
  "two-pointer": ["Khi dịch một con trỏ, những cặp nào có thể bỏ qua?", "Which pairs can you skip when one pointer moves?"],
  "union-find": ["Hai phần tử có cùng gốc chưa? Nếu chưa, hãy gộp hai nhóm.", "Do the two elements share a root? If not, merge their groups."],
  array: ["Sau khi xử lý một phần tử, thông tin nào cần giữ cho bước sau?", "What information should carry over to the next element?"],
  backtracking: ["Thử một lựa chọn. Khi quay lui, cần hoàn tác thay đổi nào?", "Try a choice. What must you undo before trying the next one?"],
  bitmask: ["Mỗi bit đại diện cho điều gì? Thử đổi một bit và xem trạng thái thay đổi ra sao.", "What does each bit represent? Try changing just one bit."],
  design: ["Sau mỗi thao tác, cần lưu gì để trả lời truy vấn kế tiếp?", "What must each operation save for the next query?"],
  dp: ["Bài toán con nhỏ nhất là gì? Trạng thái nào cần tính trước?", "What is the smallest subproblem? Which states must be ready first?"],
  graph: ["Từ đỉnh hiện tại có thể đi đâu? Khi nào cần thăm lại một đỉnh?", "Which neighbors can you reach, and when might you revisit a node?"],
  greedy: ["Ở bước này có thể chọn gì mà vẫn giữ được một lời giải tối ưu?", "Which choice at this step still allows an optimal solution?"],
  hashmap: ["Dùng gì làm khóa để tra cứu mà không phải duyệt lại?", "Which key lets you look up a value without scanning again?"],
  math: ["Thử vài giá trị nhỏ. Quy luật nào giúp tính trực tiếp kết quả?", "Try a few small values. Which pattern lets you compute the result directly?"],
  sliding: ["Khi nào cần thu hẹp cửa sổ? Khi bỏ phần tử bên trái, giá trị nào đổi?", "When must the window shrink? What changes as the left element leaves?"],
  sql: ["Mỗi hàng kết quả đại diện cho gì? Cần lọc hoặc nhóm theo cột nào?", "What should each result row represent? Which columns determine it?"],
  string: ["Khi đọc thêm một ký tự, cần nhớ gì về phần chuỗi đã duyệt?", "When reading a new character, what must you remember about the prefix?"],
  trie: ["Ký tự nào quyết định nhánh tiếp theo? Khi nào đã đi hết một từ?", "Which character selects the next branch? What marks a complete word?"],
};

// Some dropdowns name a technique without providing a separate explanation.
// Use the option's English identifier for matching in both interface languages.
const methodQuestions = [
  [/rolling|optimized.*o\(1\)/i, "Giá trị nào của bước trước phải được giữ lại trước khi ghi đè?", "Which previous values must you keep before overwriting them?"],
  [/binary search|lowerbound|bisect/i, ...topicQuestions["binary-search"]],
  [/union.find|\bDSU\b/i, ...topicQuestions["union-find"]],
  [/backtrack/i, ...topicQuestions.backtracking],
  [/bitmask/i, ...topicQuestions.bitmask],
  [/trie/i, ...topicQuestions.trie],
  [/memo|cache/i, "Đầu vào nào xác định một bài toán con để có thể dùng lại kết quả?", "Which arguments identify a subproblem so its result can be reused?"],
  [/dijkstra/i, "Khi lấy một trạng thái ra, làm sao biết chi phí của nó còn là tốt nhất?", "When you take a state out, how can you tell whether its cost is still the best known?"],
  [/heap|priority queue/i, "Phần tử nào cần nằm ở đỉnh để luôn chọn được ứng viên tiếp theo?", "Which candidate should stay at the top so you can pick the next one?"],
  [/\bBFS\b/i, "Theo dõi một lớp của hàng đợi. Những trạng thái nào sẽ được thêm vào lớp sau?", "Trace one queue layer. Which states will enter the next layer?"],
  [/\bDFS\b/i, "Theo một nhánh đến điểm dừng. Khi quay lại, còn nhánh nào chưa xét?", "Follow one branch until it stops. Which branches remain when you return?"],
  [/\bDP\b|dynamic programming/i, ...topicQuestions.dp],
  [/hash map|hashset|dictionary/i, ...topicQuestions.hashmap],
  [/two pointers/i, ...topicQuestions["two-pointer"]],
  [/greedy/i, ...topicQuestions.greedy],
  [/sort(ing)?\b/i, "Sau khi sắp xếp, những phần tử nào có thể so sánh trực tiếp?", "After sorting, which elements can you compare directly?"],
  [/brute force/i, "Hãy liệt kê các ứng viên trên một ví dụ nhỏ rồi kiểm tra từng ứng viên.", "List the candidates for a small example and test each one."],
];

function problemGuide(problem, selected, language) {
  const text = item => typeof item === "string" ? item : item?.[language] || item?.en || item?.vi || "";
  const method = problem.extraParams?.find(param => param.key === "approach");
  const choice = method?.options.find(option => Number(option.value) === selected);
  const notes = problem.approach || [];
  const category = text(problem.category);
  const title = text(problem.title);
  const label = text(choice?.label);
  let main = [], more = [];
  if (!choice) {
    main = notes.map(text).filter(line => line && line !== title);
  } else if (orderedApproaches.has(Number(problem.id))) {
    main = [text(notes[selected - 1])];
  } else {
    for (const item of notes) {
      const match = /^(?:approach\s+|c[áa]ch\s+|\[A)(\d+)\b/i.exec(item.en || text(item));
      if (!match) more.push(text(item));
      else if (Number(match[1]) === selected) main.push(text(item));
    }
  }
  const question = topicQuestions[problem.category?.key]?.[language === "vi" ? 0 : 1];
  const technique = methodQuestions.find(([pattern]) => pattern.test(choice?.label?.en || ""));
  const methodQuestion = technique?.[language === "vi" ? 1 : 2];
  const idea = main.shift() || methodQuestion || label || question || category || title;
  const details = [...main, ...more].filter(line => line && line !== idea);
  const source = selected > 1 ? problem["code" + selected] :
    (language === "vi" ? problem.codeVi : problem.codeEn) || problem.code;
  return { idea, details, question: methodQuestion || question, source: source || [], mixed: Boolean(choice && more.length) };
}

// Keep examples tied to the selected implementation. Never run user code in a hint.
function problemHintSteps(source, language) {
  const vi = language === "vi";
  const prompts = {
    loop: vi ? "Mỗi vòng lặp xét phần tử nào? Khi nào vòng lặp dừng?" : "What does each iteration visit? When does the loop stop?",
    test: vi ? "Thử tìm một đầu vào làm điều kiện này đúng và một đầu vào làm nó sai." : "Try one input that satisfies this condition and one that does not.",
    update: vi ? "Sau dòng này, giá trị nào thay đổi? Bước tiếp theo cần giá trị đó để làm gì?" : "What changes here? How will the next step use that value?",
    result: vi ? "Thử tính kết quả của dòng này với ví dụ trong ô nhập." : "What would this line return for the sample input?",
    query: vi ? "Những hàng nào còn lại sau bước này?" : "Which rows remain after this operation?",
    other: vi ? "Theo dõi giá trị đầu vào của dòng này ở ví dụ mẫu." : "Trace the values used on this line for the sample input.",
  };
  const found = new Map();
  source.forEach((line, index) => {
    const code = String(line).trim();
    if (!code || /^(?:#|\/\/|--|(?:class|def|import|from|function|async def)\s)/.test(code)) return;
    let kind = "other";
    if (/^(for|while)\b/.test(code)) kind = "loop";
    else if (/^(if|elif|case)\b/.test(code)) kind = "test";
    else if (/^return\b/.test(code)) kind = "result";
    else if (/^(select|where|join|group by|having|order by)\b/i.test(code)) kind = "query";
    else if (/\b(?:append|push|add|pop|update)\(|[+*\-/^|&]=|\]\s*=(?!=)/.test(code)) kind = "update";
    if (found.has(kind)) return;
    let prompt = prompts[kind];
    const loop = /^for (.+?) in (.+):$/.exec(code);
    const condition = /^(?:if|elif|while) (.+?):(?:\s|$)/.exec(code);
    const change = /^([\w.]+(?:\[[^\]]+\])*)\s*([+*\-/^|&]?=)(?!=)/.exec(code);
    if (loop && code.length < 100) prompt = vi
      ? "Thử hai lượt đầu. " + loop[1] + " lần lượt nhận giá trị nào từ " + loop[2] + "?"
      : "Trace two iterations. Which values does " + loop[1] + " take from " + loop[2] + "?";
    else if (condition && code.length < 100) prompt = vi
      ? "Khi nào " + condition[1] + " đúng? Thử đổi một giá trị để đi sang nhánh còn lại."
      : "When is " + condition[1] + " true? Change one value to take the other branch.";
    else if (change && kind === "update") prompt = vi
      ? "So sánh " + change[1] + " trước và sau phép cập nhật. Bước nào sẽ dùng giá trị mới?"
      : "Compare " + change[1] + " before and after the update. Which step needs the new value?";
    found.set(kind, { line: index + 1, code, prompt });
  });
  if (found.size > 1) found.delete("other");
  return [...found.values()].slice(0, 4);
}

function renderGuideHint(host, guide, language) {
  const vi = language === "vi";
  const steps = problemHintSteps(guide.source, language);
  if (!guide.details.length && !steps.length) return;
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "guide-toggle";
  toggle.textContent = "💡 Hint";
  const body = document.createElement("div");
  body.id = "guideHintBody";
  toggle.setAttribute("aria-controls", body.id);
  const add = (tag, value, parent = body) => {
    const el = document.createElement(tag);
    el.textContent = value;
    parent.appendChild(el);
    return el;
  };

  if (guide.details.length) {
    const parent = guide.mixed ? add("details", "") : body;
    if (guide.mixed) add("summary", vi ? "Ghi chú về các cách giải" : "Notes across approaches", parent);
    for (const detail of guide.details) add("p", detail, parent);
  }
  if (steps.length) {
    const prompt = add("p", "");
    const section = add("details", "");
    const summary = add("summary", "", section);
    const code = add("code", "", section);
    const controls = add("div", "");
    controls.className = "guide-controls";
    controls.hidden = steps.length === 1;
    const prev = add("button", vi ? "← Lùi" : "← Back", controls);
    const counter = add("small", "", controls);
    const next = add("button", vi ? "Tiếp →" : "Next →", controls);
    prev.type = next.type = "button";
    const showStep = index => {
      host.hintIndex = index;
      const step = steps[index];
      prompt.textContent = step.prompt;
      summary.textContent = (vi ? "Xem dòng " : "Show line ") + step.line;
      code.textContent = step.code;
      counter.textContent = (index + 1) + " / " + steps.length;
      prev.disabled = index === 0;
      next.disabled = index === steps.length - 1;
    };
    prev.onclick = () => showStep(host.hintIndex - 1);
    next.onclick = () => showStep(host.hintIndex + 1);
    showStep(Math.min(host.hintIndex || 0, steps.length - 1));
  }
  const setOpen = open => {
    host.hintOpen = open;
    body.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.onclick = () => setOpen(body.hidden);
  setOpen(Boolean(host.hintOpen));
  host.append(toggle, body);
}
