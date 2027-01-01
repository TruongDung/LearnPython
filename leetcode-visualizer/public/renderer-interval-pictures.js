// Learn and Debug share the same geometry, including on custom inputs.
function renderCalendar729View(step) {
  const host = $("treeView");
  host.innerHTML = calendar729Board(step.calendar729View, lang);
  centerIntervals(host);
  if (typeof pictureReplayButton !== "function") return;
  const next = test => steps.findIndex((s, i) => i > stepIndex && test(s.calendar729View));
  intervalJumps(host, [
    [lang === "vi" ? "Kết quả lệnh" : "Call result", next(v => ["accepted", "rejected"].includes(v.phase))],
    [lang === "vi" ? "Lịch tiếp" : "Next booking", next(v => v.currentCall > step.calendar729View.currentCall)],
  ]);
}

const centerIntervals = host => {
  for (const strip of host.querySelectorAll?.(".iv-scroll") ?? []) {
    const item = strip.querySelector("[data-focus]");
    if (!item || strip.scrollWidth <= strip.clientWidth) continue;
    const box = item.getBoundingClientRect();
    strip.scrollLeft += box.left - strip.getBoundingClientRect().left + (box.width - strip.clientWidth) / 2;
  }
};

const intervalJumps = (host, buttons) => {
  host.insertAdjacentHTML("beforeend", `<nav class="iv-jumps">${buttons.map(([label, index]) =>
    pictureReplayButton(label, index)).join("")}</nav>`);
  pictureReplayBind(host, []);
};

const intervalQuiz = (question, options, guess, answer, t) => `<div class="iv-quiz">
  <strong>${question}</strong>
  <div>${options.map(([value, text]) => `<button type="button" data-action="guess" data-value="${value}"
    aria-pressed="${guess === value}" data-study-state="${guess !== value ? "" : value === answer ? "correct" : "invalid"}">${text}</button>`).join("")}</div>
  <small role="status">${guess === undefined ? "" : guess === answer ? t("✓ Chính xác", "✓ Correct") : t("Thử lại nhé", "Try again")}</small>
</div>`;

const calendar729Board = (v, language, quiz) => {
  const t = (vi, en) => language === "vi" ? vi : en;
  const { bookings, current, currentCall, calendar, compared, phase, intersection, results } = v;
  const fmt = ([s, e]) => `[${s}, ${e})`;
  const [start, end] = current ?? [];
  const [s, e] = calendar[compared]?.range ?? [];
  const added = phase === "append" || phase === "accepted";
  const slots = [...new Set(bookings.flat())].sort((a, b) => a - b);
  const spacing = Math.max(36, String(slots.at(-1) ?? 0).length * 8 + 12);
  const span = slots.at(-1) - slots[0];
  // Keep proportional spacing unless it would crowd adjacent tick labels.
  const compressed = slots.some((x, i) => i && (x - slots[i - 1]) * (slots.length - 1) * 2 < span);
  const x = value => 100 * (compressed ? slots.indexOf(value) / (slots.length - 1) : (value - slots[0]) / span);
  const calls = bookings.map((pair, i) => {
    const tone = i < results.length ? results[i] ? "correct" : "invalid" : i === currentCall ? "current" : "";
    return `<span data-study-state="${tone}" ${i === currentCall ? 'data-focus aria-current="step"' : ""}>${fmt(pair)} ${i < results.length ? results[i] ? "✓" : "×" : ""}</span>`;
  }).join("");
  const bar = ([a, b], row, state, focus = false) =>
    `<i class="iv-bar" data-study-state="${state}" style="left:${x(a)}%;width:${x(b) - x(a)}%;top:${row * 48 + 40}px"
      title="${fmt([a,b])}" ${focus ? "data-focus" : ""}></i>`;
  const saved = calendar.map(({ range, callIndex }, i) => callIndex === currentCall ? ""
    : bar(range, 0, i === compared && !quiz && phase === "select" ? "current" : "visited")).join("");
  const chart = `<div class="iv-chart">
    <div class="iv-labels"><span>${t("Đã đặt", "Booked")}</span><span>${t("Đề nghị", "Request")}</span><span>${t("Sau đó", "After")}</span></div>
    <div class="iv-scroll"><div class="iv-axis" style="min-width:${spacing * slots.length}px;padding-inline:${spacing/2}px">
      <div>${slots.map(n => `<span style="left:${x(n)}%">${n}</span>`).join("")}
      ${saved}
      ${current ? bar(current, 1, added ? "correct" : "current", !intersection) : ""}
      ${intersection ? bar(intersection, 1, "invalid", true) : ""}
      ${quiz ? '<b class="iv-question">?</b>' : calendar.map(({range,callIndex}) => bar(range, 2, callIndex === currentCall ? "correct" : "visited")).join("")}
      </div></div></div>
    </div>`;
  const hint = () => {
    if (quiz) return intervalQuiz(t(`Nhận lịch ${fmt(current)} được không?`, `Can we book ${fmt(current)}?`),
      [[1,t("Nhận", "Accept")], [0,t("Từ chối", "Reject")]], quiz.guess, quiz.answer, t);
    if (!current) return t("Lịch trống", "Empty calendar");
    if (phase === "select") return `${fmt([s, e])}  ∩  ${fmt(current)} = ?`;
    if (phase === "exhausted") return t("Không có lịch trùng", "No overlap");
    if (phase === "decision") {
      const test = v.checkEnd === null ? `${start} &lt; ${e} ✗` : `${start} &lt; ${e} ✓  ∧  ${s} &lt; ${end} ${v.checkEnd ? "✓" : "✗"}`;
      const touch = start === e || end === s;
      return `<span>${test}</span><b data-study-state="${intersection ? "invalid" : "correct"}">${intersection ? "∩ " + fmt(intersection)
        : touch ? t("Chỉ chạm tại ", "Touch at ") + Math.max(start,s) : "∩ = ∅"}</b>`;
    }
    if (phase === "append") return `<b data-study-state="correct">+ ${fmt(current)}</b>`;
    const text = intersection ? t("Trùng ", "Overlap ") + fmt(intersection) : t("Đã đặt ", "Booked ") + fmt(current);
    return `<b data-study-state="${added ? "correct" : "invalid"}">${text} → ${added ? "True" : "False"}</b>`;
  };
  return `<section class="iv-board" aria-label="My Calendar I" data-phase="${phase}">
    <div class="iv-scroll iv-calls">${calls || "∅"}</div>
    <div class="iv-plot"><strong>${current ? `book(${start}, ${end})` : "MyCalendar()"}</strong>
    ${chart}<small>● ${t("Tính điểm đầu", "Start included")}　○ ${t("Bỏ điểm cuối", "End excluded")}${compressed ? t(" · Trục rút gọn", " · Compressed axis") : ""}</small></div>
    <div class="iv-summary">${hint()}</div>
  </section>`;
};

function calendar729Lesson(trace) {
  const calls = trace[0].calendar729View.bookings.length;
  const predict = Math.min(1, calls - 1);
  const preview = trace.findIndex(({ calendar729View: v }) => v.currentCall === predict);
  const frames = calls ? [{ index: preview, kind: "predict" }] : [];
  trace.forEach(({ calendar729View: v, final }, index) => {
    if (index < preview) return;
    const compare = v.phase === "decision" && (v.overlap || v.compared === v.calendar.length - 1);
    if (final || compare || ["accepted", "rejected"].includes(v.phase)) {
      frames.push({ index, kind: final ? "result" : "walk" });
    }
  });
  return {
    frames, center: centerIntervals, snapToMilestones: true,
    goal: tr => tr("Hai lịch có thể chạm đầu mút, nhưng không được trùng giờ.",
      "Bookings can touch at an endpoint, but cannot overlap."),
    board: (frame, guess, language) => calendar729Board(trace[frame.index].calendar729View, language,
      frame.kind === "predict" ? { guess, answer: Number(trace.at(-1).calendar729View.results[predict]) } : null),
  };
}

function renderDistance719View(step) {
  const host = $("treeView");
  host.innerHTML = distance719Board(step.catalogLessonView, lang);
  centerIntervals(host);
  if (typeof pictureReplayButton !== "function") return;
  const next = (...lines) => steps.findIndex((s, i) => i > stepIndex && lines.includes(s.catalogLessonView.line));
  intervalJumps(host, [
    [lang === "vi" ? "Đếm cặp" : "Count pairs", next(11)],
    [lang === "vi" ? "Thu hẹp" : "Narrow range", next(13, 15)],
    [lang === "vi" ? "mid tiếp" : "Next mid", next(6)],
  ]);
}

// A witness for the final distance, even if the last probe was too small.
function distance719Pair(nums, distance) {
  let left = 0;
  for (let right = 1; right < nums.length; right++) {
    while (left < right && nums[right] - nums[left] > distance) left++;
    if (left < right && nums[right] - nums[left] === distance) return [left, right];
  }
  return [];
}

function distance719Board(v, language, quiz) {
  const t = (vi, en) => language === "vi" ? vi : en;
  const { line, locals, branch, final } = v;
  const nums = locals.nums.map(Number);
  const k = Number(locals.k), limit = nums.at(-1) - nums[0];
  const { low = 0, high = limit, mid, count } = locals;
  const scan = (line === 8 && branch) || [9, 10, 11].includes(line);
  const [left, right] = final ? distance719Pair(nums, v.returned)
    : scan ? [locals.left, locals.right] : quiz ? [0, nums.length - 1] : [];
  const distance = nums[right] - nums[left];
  const invalid = scan && distance > mid;
  const tally = line === 11;
  const width = Math.max(60, ...nums.map(n => String(n).length * 11 + 24));
  const x = i => (i + 0.5) * width;
  const arcs = [];
  const drawPair = (i, j, height, color) => {
    arcs.push(`<path d="M${x(i)},54 Q${(x(i)+x(j))/2},${54-2*height} ${x(j)},54"
      stroke="var(--${color}-line)" data-pair="${i}-${j}"><title>${nums[j]} − ${nums[i]} = ${nums[j]-nums[i]}</title></path>`);
  };
  const showAll = quiz && nums.length <= 5;
  if (showAll) {
    for (let j = 1; j < nums.length; j++) {
      for (let i = 0; i < j; i++) drawPair(i, j, 48 * (j - i) / right, "current");
    }
  } else if (left < right) {
    const color = final ? "best" : tally ? "correct" : invalid ? "invalid" : "current";
    // Wide windows show a sample of the fan. The counters always use the full window.
    const stride = tally ? Math.ceil((right - left) / 12) : right - left;
    for (let i = left; i < right; i += stride) {
      const height = 12 + 36 * (right - i) / (right - left);
      drawPair(i, right, height, color);
    }
  }
  const tiles = nums.map((num, i) => {
    const edge = i === left || i === right;
    const tone = final ? edge ? "best" : "" : edge && !quiz ? invalid && i === left ? "invalid" : tally ? "correct" : "current"
      : i > left && i < right && scan ? tally ? "correct" : "visited" : "";
    const pointer = left === right ? "L · R" : i === left ? "L" : "R";
    return `<div ${i === right && !quiz ? "data-focus" : ""}><b data-study-state="${tone}">${num}</b>
      <small>${i}</small><strong>${edge && scan ? pointer : ""}</strong></div>`;
  }).join("");
  const probing = line >= 6 && line <= 15;
  const test = count >= k;
  const pct = n => 100 * n / (limit || 1);
  const meter = `<div class="iv-meter">
    <div><span>low <b>${low}</b></span>${probing ? `<b data-study-state="current">mid = ${mid}</b>` : t("Khoảng cách", "Distance")}<span>high <b>${high}</b></span></div>
    <div class="iv-track"><i style="left:${pct(low)}%;width:${pct(high-low)}%"></i>${probing ? `<em style="left:${pct(mid)}%"></em>` : ""}</div></div>`;
  const explain = () => {
    if (quiz) return intervalQuiz(t(`Khoảng cách nhỏ thứ ${k} là bao nhiêu?`, `Which distance is #${k} in sorted order?`),
      quiz.options, quiz.guess, quiz.answer, t);
    if (final) return `<b data-study-state="best">#${k} → ${v.returned}</b>`;
    if (line === 3) return t("Sắp xếp từ nhỏ đến lớn", "Sort in ascending order");
    if (line === 4) return `${nums.at(-1)} − ${nums[0]} = ${limit}`;
    if (line === 5) return `${low} &lt; ${high} ${branch ? "✓" : "✗"}`;
    if (line === 6) return `⌊(${low} + ${high}) / 2⌋ = ${mid}`;
    if (line === 7) return "count = 0　·　L = 0";
    if (line === 8) return branch ? `R → ${right}` : t("Đã xét hết mảng", "End of array");
    if (line === 10) return `L　${left - 1} → ${left}`;
    if (line === 9) return invalid ? t("Quá xa → dịch L", "Too far → move L") : t("Trong giới hạn", "Within range");
    if (tally) return `<span>R − L = ${right} − ${left}</span><b data-study-state="correct">+${right - left} ${t("cặp", right - left === 1 ? "pair" : "pairs")}</b><span>count　${count - (right - left)} → ${count}</span>`;
    return `<b data-study-state="${test ? "correct" : "invalid"}">${count} ${test ? "≥" : "&lt;"} ${k}</b> → ${test ? "high = " + mid : "low = " + (mid + 1)}`;
  };
  const formula = showAll ? nums.length * (nums.length - 1) / 2 + t(" cặp số", nums.length === 2 ? " pair" : " pairs")
    : left === undefined ? t("Mảng đã sắp xếp", "Sorted array")
    : `${nums[right]} − ${nums[left]} = ${distance}${scan ? (invalid ? " > " : " ≤ ") + mid : ""}`;
  return `<section class="iv-board" aria-label="Pair distance" data-line="${line}">
    <div class="iv-top"><strong>${formula}</strong><span>${probing && line !== 6 ? `count = ${count} · ` : ""}k = ${k}</span></div>
    <div class="iv-plot iv-scroll"><div class="iv-numbers" style="width:${width * nums.length}px">
      <svg height="54" width="100%" fill="none" stroke-width="3" aria-hidden="true">${arcs.join("")}</svg>
      ${tiles}</div></div>
    ${quiz ? "" : meter}
    <div class="iv-summary">${explain()}</div>
  </section>`;
}

function distance719Lesson(trace) {
  const answer = Number(trace.at(-1).catalogLessonView.returned);
  const nums = trace[0].catalogLessonView.locals.nums;
  const span = nums.at(-1) - nums[0];
  const choices = new Set([answer, 0, span, Math.floor(span / 2), 1, 2]);
  const options = [...choices].slice(0, 3).sort((a, b) => a - b).map(n => [n, n]);
  const frames = [{ index: 0, kind: "predict" }];
  trace.forEach(({ catalogLessonView: v }, index) => {
    const { line, locals: { right, left }, final } = v;
    const example = (line === 9 && v.branch) || (line === 11 && right > left);
    if (final || [7, 13, 15].includes(line) || (example && frames.length < 16)) {
      frames.push({ index, kind: final ? "result" : "walk" });
    }
  });
  return {
    frames, center: centerIntervals,
    goal: tr => tr("Đếm các cặp cách nhau không quá mid. Đủ k cặp thì thử giảm mid.",
      "Count pairs at most mid apart. If there are at least k, try a smaller distance."),
    board: (frame, guess, language) => distance719Board(trace[frame.index].catalogLessonView, language,
      frame.kind === "predict" ? { guess, options, answer } : null),
  };
}

function renderLetter744View(step) {
  const host = $("treeView");
  host.innerHTML = letter744Board(step.catalogLessonView, lang);
  centerIntervals(host);
  if (typeof pictureReplayButton !== "function") return;
  const next = (...lines) => steps.findIndex((s, i) => i > stepIndex && lines.includes(s.catalogLessonView.line));
  intervalJumps(host, [
    [lang === "vi" ? "So sánh" : "Compare", next(6)],
    [lang === "vi" ? "Dịch biên" : "Move bound", next(7, 9)],
    [lang === "vi" ? "Kết quả" : "Result", next(10)],
  ]);
}

function letter744Board(v, language, quiz) {
  const t = (vi, en) => language === "vi" ? vi : en;
  const { letters, target, left, right, mid } = v.locals;
  const { line, final, branch } = v;
  const n = letters.length;
  const wrap = left === n;
  const probe = line === 5 || line === 6;
  const focus = final ? left % n : probe ? mid : line === 9 ? right : left;
  const alphabet = Array.from("abcdefghijklmnopqrstuvwxyz", c => {
    const tone = final && c === v.returned ? "best" : c === target ? "current" : letters.includes(c) ? "visited" : "";
    return `<span${tone ? ` data-study-state="${tone}"` : ""}>${c}</span>`;
  }).join("");

  // right is exclusive. The extra slot represents n, never letters[n].
  const cells = [...letters, "∅"].map((c, i) => {
    const tone = final && i === focus ? "best" : probe && i === mid ? "current"
      : i < left ? "invalid" : i === right && i < n ? "correct" : i > right ? "visited" : "";
    const labels = [i === left && "L", i === right && "R"].filter(Boolean).join("·");
    return `<div ${i === focus ? "data-focus" : ""} ${i === n ? 'class="iv-end"' : ""}>
      <strong>${probe && i === mid ? "mid" : ""}</strong>
      <b data-study-state="${tone}">${c}</b>
      <small>${i === n ? "n = " : ""}${i}</small>
      <strong>${quiz ? "" : labels}</strong>
    </div>`;
  }).join("");
  const width = (n + 1) * 60;
  const arrow = final && wrap ? `<svg width="${width}" height="40" aria-hidden="true">
    <path d="M${width - 30},1 v10 q0,15 -15,15 H45 q-15,0 -15,-15 V3 M23,10 L30,3 37,10"
      fill="none" stroke="var(--best-line)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>` : "";
  const detail = () => {
    if (quiz) {
      const options = [...new Set(letters)].map(c => [c.charCodeAt(0), c]);
      return intervalQuiz(t(`Sau “${target}”, chọn chữ nào?`, `Which letter comes after “${target}”?`),
        options, quiz.guess, quiz.answer, t);
    }
    if (final) return `<span>${wrap ? `${left} % ${n} = 0　↶` : `letters[${left}]`}</span>
      <b data-study-state="best">${v.returned}</b>`;
    if (line === 3) return t("R nằm ngay sau chữ cuối.", "R starts just past the last letter.");
    if (line === 4) return `L ${left} ${branch ? "&lt;" : "="} R ${right} → ${branch ? t("Chia đôi", "Split") : t("Dừng", "Stop")}`;
    if (line === 5) return `mid = ⌊(${left} + ${right}) / 2⌋ = ${mid}`;
    if (line === 6) return `<b data-study-state="${branch ? "invalid" : "correct"}">${letters[mid]} ${branch ? "≤" : ">"} ${target}</b>
      <span>${branch ? t("Bỏ đến hết mid", "Discard through mid") : t("Giữ mid, tìm bên trái", "Keep mid, search left")}</span>`;
    if (line === 7) return `L　${v.oldValues.left} → ${left}${wrap ? t(" · Hết mảng", " · End of array") : ""}`;
    return `R　${v.oldValues.right} → ${right}　·　${letters[right]}`;
  };
  return `<section class="iv-board iv-letters" data-line="${line}" aria-label="${t("Tìm chữ kế tiếp", "Next greater letter")}">
    <div class="iv-top"><strong>target　<b data-study-state="current">${target}</b></strong>
      <span>${quiz ? "a → z ↶ a" : `[L, R) = [${left}, ${right})`}</span></div>
    <div class="iv-alpha">${alphabet}</div>
    <div class="iv-plot iv-scroll"><div class="iv-numbers" style="width:${width}px">${cells}${arrow}</div></div>
    <div class="iv-summary">${detail()}</div>
  </section>`;
}

function letter744Lesson(trace) {
  const frames = [{ index: 0, kind: "predict" }];
  trace.forEach(({ catalogLessonView: v }, index) => {
    if (v.final || [6, 7, 9].includes(v.line)) frames.push({ index, kind: v.final ? "result" : "walk" });
  });
  const answer = trace.at(-1).catalogLessonView.returned.charCodeAt(0);
  return {
    frames, center: centerIntervals,
    goal: tr => tr("Chọn chữ nhỏ nhất lớn hơn target. Nếu không có, quay về chữ đầu tiên.",
      "Pick the smallest letter greater than target. If none exists, wrap to the first letter."),
    board: (frame, guess, language) => letter744Board(trace[frame.index].catalogLessonView, language,
      frame.kind === "predict" ? { guess, answer } : null),
  };
}
