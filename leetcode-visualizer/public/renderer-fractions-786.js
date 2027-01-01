// Each row fixes the denominator. The matrix, heap and result rail use
// the same (numerator index, denominator index) identity throughout.
function fraction786Board(trace, index, language, quiz) {
  const t = (vi, en) => language === "vi" ? vi : en;
  const v = trace[index].catalogLessonView;
  const { line, branch, final } = v;
  const { arr, k, heap = [], i, j, rank } = v.locals;
  const n = arr.length;
  const key = (a, b) => a * n + b;
  const text = (a, b) => `${arr[a]}/${arr[b]}`;
  const queued = new Set(heap.map(([,a,b]) => key(a,b)));
  const popped = [];
  const ranks = new Map();
  // Read actual pop events up to this step, even when seeking backwards.
  for (let p = 0; p <= index; p++) {
    const event = trace[p].catalogLessonView;
    if (event.line !== 13) continue;
    const { i: a, j: b, rank: order } = event.locals;
    ranks.set(key(a,b), order);
    popped.push([a,b]);
  }
  const head = heap[0];
  const minimum = head && line >= 10 ? key(head[1], head[2]) : null;
  let focus = null;
  if (line >= 7 && line <= 9 && branch !== false) focus = key(0,j);
  if (line === 10 || line === 12) focus = minimum;
  if (line >= 13 && line <= 17) focus = key(i,j);
  if (line >= 18) focus = key(i+1,j);

  const fraction = (a, b) => `<span class="pf786-value" aria-label="${text(a,b)}">
    <span>${arr[a]}</span><span>${arr[b]}</span></span>`;

  const tile = (a, b) => {
    const id = key(a,b), order = ranks.get(id);
    const tone = final && order === k ? "best" : focus === id ? "current" :
      order ? "correct" : queued.has(id) ? "visited" : "";
    const top = arr[a], bottom = arr[b];
    const cuts = [];
    if (bottom <= 13) {
      for (let tick=0; tick<bottom; tick++) {
        cuts.push(`<path transform="rotate(${360*tick/bottom} 20 20)" d="M20 20 V2"/>`);
      }
    }
    return `<div class="pf786-tile" data-pair="${text(a,b)}" ${tone ? `data-study-state="${tone}"` : ""}
      ${focus === id ? "data-focus" : ""} title="arr[${a}] / arr[${b}] ≈ ${Number((top/bottom).toPrecision(6))}">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="18" class="pf786-disc"/>
        <circle cx="20" cy="20" r="9" class="pf786-slice" pathLength="1"
          stroke-dasharray="${top/bottom} 1" transform="rotate(-90 20 20)"/>
        <g class="pf786-cuts">${cuts.join("")}</g>
      </svg>${fraction(a,b)}
      ${order ? `<small>#${order}</small>` : queued.has(id) ? "<small>●</small>" : ""}
    </div>`;
  };

  // Window the large triangle around the active pair, without building n² SVGs.
  const windowStart = (at, length, count) => Math.max(0, Math.min(length-count, at - Math.floor(count/2)));
  const startRow = 1 + windowStart(focus == null ? 0 : focus % n - 1, n-1, 6);
  const rows = [];
  for (let b=startRow; b<Math.min(n,startRow+6); b++) {
    const at = focus != null && focus % n === b ? Math.floor(focus/n) : heap.find(e => e[2] === b)?.[1] ?? 0;
    const first = windowStart(at, b, 5);
    const tiles = [];
    for (let a=first; a<Math.min(b,first+5); a++) tiles.push(tile(a,b));
    rows.push(`<div class="pf786-row"><span class="pf786-den">/ ${arr[b]}</span>
      ${first ? "…" : ""}${tiles.join('<span class="pf786-arrow">→</span>')}${first+5 < b ? "…" : ""}</div>`);
  }

  const explanation = () => {
    if (quiz) return `<strong>${t(`Phân số nhỏ thứ ${k} là phân số nào?`, `Which fraction is #${k} in increasing order?`)}</strong>
      <div class="pf786-choices">${quiz.choices.map(([a,b]) => {
        const id = key(a,b);
        return `<button type="button" data-action="guess" data-value="${id}" aria-pressed="${id===quiz.guess}"
          data-study-state="${id !== quiz.guess ? "" : id === quiz.answer ? "correct" : "invalid"}">${fraction(a,b)}</button>`;
      }).join("")}</div>
      <small role="status">${quiz.guess === undefined ? "" : quiz.guess === quiz.answer ? t("✓ Chính xác", "✓ Correct") : t("Thử lại nhé", "Try again")}</small>`;
    switch (line) {
      case 3: return t("Mỗi hàng có cùng mẫu số", "One denominator per row");
      case 4: return t("Lấy số nhỏ nhất trước", "Smallest first");
      case 6: return "heap = [ ]";
      case 7: return branch ? `j = ${j}　·　/ ${arr[j]}` : t("Đã lấy đầu mỗi hàng", "All rows seeded");
      case 8: return `value = ${text(0,j)}`;
      case 9: return `${text(0,j)} → heap`;
      case 10: return `min → ${text(head[1],head[2])}`;
      case 12: return `#${rank}　←　min`;
      case 13: return `pop　${text(i,j)} → #${rank}`;
      case 14: return `${rank} ${branch ? "=" : "≠"} k　${branch ? "✓" : "…"}`;
      case 15: return `<b data-study-state="best">#${rank}　${text(i,j)}</b>`;
      case 17: return branch ? `${text(i,j)} → ${text(i+1,j)}` : t("Hết hàng", "End of row");
      case 18: return `nxt = ${text(i+1,j)}`;
      case 19: return `${text(i+1,j)} → heap`;
    }
  };
  const slots = popped.slice(-4).map(([a,b]) => {
    const order = ranks.get(key(a,b));
    return `<div data-study-state="${order === k ? "best" : "correct"}">
      <small>#${order}</small>${fraction(a,b)}</div>`;
  }).join("");
  const candidates = heap.slice(0,5).map(([,a,b], m) =>
    `<div data-study-state="${m === 0 && minimum !== null && !final ? "current" : "visited"}">${fraction(a,b)}</div>`).join("");
  return `<section class="pf786" data-line="${line}">
    <header><span>${t("Mẫu số", "Denominator")} ↓</span><span>${t("Tử số", "Numerator")} →</span><b>k = ${k}</b></header>
    <div class="pf786-layout">
      <div class="pf786-matrix">
        ${startRow > 1 ? "⋮" : ""}${rows.join("")}${startRow+6 < n ? "⋮" : ""}
      </div>
      <div class="pf786-info">
        ${quiz ? "" : `<div class="pf786-section"><small>${line >= 10 ? "Min-heap" : "heap"} · ${heap.length}</small>
          <div class="pf786-chips">${candidates || "∅"}${heap.length>5 ? `<small>+${heap.length-5}</small>` : ""}</div></div>
        <div class="pf786-section"><small>${t("Đã lấy", "Popped")} · ${popped.length} / ${k}</small>
          <div class="pf786-chips">${popped.length>4 ? "…" : ""}${slots || "—"}</div></div>`}
        <div class="pf786-action">${explanation()}</div>
      </div>
    </div>
  </section>`;
}

function center786(host) {
  const box = host.querySelector?.(".pf786-matrix");
  const tile = box?.querySelector("[data-focus]");
  if (!tile || box.scrollWidth <= box.clientWidth) return;
  const rect = tile.getBoundingClientRect();
  box.scrollLeft += rect.left - box.getBoundingClientRect().left + (rect.width - box.clientWidth)/2;
}

function fraction786Lesson(trace) {
  const { arr, k } = trace[0].catalogLessonView.locals;
  const frames = [{index:0,kind:"predict"}];
  const last = trace.at(-1).catalogLessonView;
  const { i, j } = last.locals;
  const answer = i * arr.length + j;
  const choices = [[i,j]];
  trace.forEach(({catalogLessonView:v},index) => {
    const { line, locals, final } = v;
    const visible = locals.rank <= 4 || locals.rank >= k-1;
    if (final || line === 10 || (visible && (line === 13 || line === 19 || (line === 17 && !v.branch)))) {
      frames.push({index, kind: final ? "result" : "walk"});
    }
    if (line === 13 && locals.rank === k-1) choices.push([locals.i,locals.j]);
  });
  // Mix neighboring fractions with a distractor without comparing floating point values.
  for (let b = 1; b < arr.length && choices.length < 3; b++) {
    for (let a = 0; a < b && choices.length < 3; a++) {
      if (!choices.some(([x,y]) => x === a && y === b)) choices.push([a,b]);
    }
  }
  choices.sort(([a,b],[x,y]) => b-y || a-x);
  return {
    frames, center:center786,
    goal: tr => tr("Mỗi lần lấy phân số nhỏ nhất, thêm phân số kế tiếp cùng hàng.",
      "Take the smallest fraction, then add the next fraction in its row."),
    board: (frame, guess, language) => fraction786Board(trace, frame.index, language,
      frame.kind === "predict" ? {choices, answer, guess} : null),
  };
}

function renderFraction786View(step) {
  const host = $("treeView");
  host.innerHTML = fraction786Board(steps, stepIndex, lang);
  center786(host);
  if (typeof pictureReplayButton !== "function") return;
  const next = line => steps.findIndex((s,i) => i > stepIndex && s.catalogLessonView.line === line);
  host.insertAdjacentHTML("beforeend", `<nav class="pf786-jumps">
    ${pictureReplayButton(lang === "vi" ? "Lấy nhỏ nhất" : "Pop minimum", next(13))}
    ${pictureReplayButton(lang === "vi" ? "Thêm vào heap" : "Push next", next(19))}
  </nav>`);
  pictureReplayBind(host, []);
}
