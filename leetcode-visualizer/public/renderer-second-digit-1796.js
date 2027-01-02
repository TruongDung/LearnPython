// The same two slots are used for prediction, replay and the return value.
function secondDigit1796Board(v, language, quiz) {
  const t = (vi,en) => language === "vi" ? vi : en;
  const { locals, line, branch, oldValues, final } = v;
  const { first, second, digit, i, char } = locals;
  const s = v.args[0];
  const exhausted = final || (line === 5 && !branch);
  const cursor = exhausted ? -1 : i;
  const promoted = line === 11 && second >= 0;
  const duplicate = line === 12 && !branch && (digit === first || digit === second);
  const skip = line === 7 || (line === 6 && branch) || (line === 12 && !branch);
  const tone = state => state ? ` data-study-state="${state}"` : "";
  const value = n => n < 0 ? "—" : n;
  const tiles = [...s].map((ch,j) => {
    const current = j === cursor;
    const scanned = exhausted || j < cursor;
    const ranked = scanned && (Number(ch) === first || Number(ch) === second);
    const state = current ? (skip ? "invalid" : "current") : ranked ? "visited" : "";
    return `<div class="d1796-char"${tone(state)}${current ? " data-cursor" : ""}${scanned && !ranked ? " data-muted" : ""}>
      <b>${ch}</b><small>${j}</small></div>`;
  }).join("");

  function title() {
    if (quiz) return t("Chữ số nào lớn thứ hai?", "Which digit is second largest?");
    if (final) return second < 0 ? t("Không đủ hai chữ số khác nhau", "Fewer than two distinct digits")
      : t("Chữ số lớn thứ hai", "Second largest digit");
    if (line === 3) return t("Hai vị trí còn trống", "Both slots are empty");
    if (line === 5) return exhausted ? t("Đã duyệt hết chuỗi", "End of string") : `s[${i}] = “${char}”`;
    if (line === 6 || line === 7) return skip ? t(`Bỏ qua chữ “${char}”`, `Skip letter “${char}”`) : t("Là chữ số", "Digit found");
    if (line === 9) return `“${char}” → ${digit}`;
    if (line === 10) return `${digit} ${branch ? ">" : "≤"} ${first}`;
    if (line === 11) return t(`${first} lên hạng nhất`, `${first} takes first place`);
    if (line === 12) {
      if (duplicate) return t(`${digit} đã có · bỏ qua`, `${digit} already ranked · skip`);
      if (!branch) return t(`${digit} nhỏ hơn ${second} · bỏ qua`, `${digit} is below ${second} · skip`);
      return `${second} < ${digit} < ${first}`;
    }
    return t(`${second} lên hạng hai`, `${second} takes second place`);
  }

  function slot(name, rank, current) {
    const changed = v.changed.includes(name) && current >= 0;
    const state = final && rank === 2 ? "best" : changed ? "correct" : current >= 0 ? "visited" : "";
    const previous = oldValues[name];
    const showOld = changed && previous >= 0;
    return `<div class="d1796-slot" data-rank="${rank}"${tone(state)}>
      <small>${rank === 1 ? t("Lớn nhất", "Largest") : t("Lớn thứ hai", "Second largest")}</small>
      <strong>${showOld ? `<span>${previous} →</span>` : ""}${final && rank === 2 ? current : value(current)}</strong>
      <code>${name}</code></div>`;
  }
  const arrow = promoted ? `<div class="d1796-transfer" data-study-state="correct">
    <b>${second}</b><svg viewBox="0 0 50 16" aria-hidden="true"><path d="M2 8H47M40 1l7 7-7 7"/></svg></div>` : "";
  function footer() {
    if (quiz) {
      const choices = [...new Set([...s].filter(c => /[0-9]/.test(c)).map(Number))].sort((a,b) => a-b);
      choices.unshift(-1);
      if (choices.length === 1) choices.push(0,1);
      const buttons = choices.map(n => {
        const picked = quiz.guess === n;
        return `<button type="button" data-action="guess" data-value="${n}" aria-pressed="${picked}"${tone(picked ? n === quiz.answer ? "correct" : "invalid" : "")}>${n}</button>`;
      }).join("");
      const feedback = quiz.guess === undefined ? "" : quiz.guess === quiz.answer ? t("Chính xác!", "Correct!")
        : t("Chỉ tính mỗi chữ số một lần.", "Count each digit only once.");
      return `<div class="d1796-choices">${buttons}</div><div role="status">${feedback}</div>`;
    }
    return final ? `<strong class="d1796-return">return ${second}</strong>` : "";
  }
  return `<section class="d1796-viz">
    <div class="d1796-title">${title()}</div>
    <div class="d1796-strip">${tiles}</div>
    <div class="d1796-ranks">${slot("first",1,first)}<div>${arrow}</div>${slot("second",2,second)}</div>
    ${footer()}
  </section>`;
}

function center1796(host) {
  const strip = host.querySelector?.(".d1796-strip");
  const tile = strip?.querySelector("[data-cursor]");
  if (!tile) return;
  strip.scrollLeft += tile.getBoundingClientRect().left - strip.getBoundingClientRect().left
    + (tile.offsetWidth - strip.clientWidth)/2;
}

function secondDigit1796Lesson(trace) {
  const frames = [{index:0,kind:"predict"}];
  const answer = trace.at(-1).catalogLessonView.result;
  let skippedLetter = false, skippedDigit = false;
  trace.forEach(({catalogLessonView:v}, index) => {
    const letter = v.line === 7 && !skippedLetter;
    const ignored = v.line === 12 && !v.branch && !skippedDigit;
    if (letter) skippedLetter = true;
    if (ignored) skippedDigit = true;
    if (letter || ignored || v.line === 11 || v.line === 13 || v.final) {
      frames.push({index,kind:v.final ? "result" : "walk"});
    }
  });
  return {
    frames, center:center1796,
    goal: tr => tr("Mỗi chữ số chỉ tính một lần. Nếu không đủ hai chữ số khác nhau, trả về −1.",
      "Count each digit once. Return −1 if there are fewer than two distinct digits."),
    board: (frame,guess,language) => secondDigit1796Board(trace[frame.index].catalogLessonView,language,
      frame.kind === "predict" ? {guess,answer} : null),
  };
}

function renderSecondDigit1796View(step) {
  const host = $("treeView");
  host.innerHTML = secondDigit1796Board(step.catalogLessonView,lang);
  center1796(host);
  if (typeof pictureReplayButton !== "function") return;
  const next = (...lines) => steps.findIndex((s,i) => i > stepIndex && lines.includes(s.catalogLessonView.line));
  host.insertAdjacentHTML("beforeend",`<nav class="d1796-jumps">
    ${pictureReplayButton(lang === "vi" ? "Chữ số tiếp" : "Next digit",next(9))}
    ${pictureReplayButton(lang === "vi" ? "Đổi hạng" : "Update ranks",next(11,13))}
  </nav>`);
  pictureReplayBind(host,[]);
}
