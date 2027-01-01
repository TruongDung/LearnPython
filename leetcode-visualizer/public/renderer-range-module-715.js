function renderRangeModuleView(step) {
  const host = $("treeView");
  const expanded = host.querySelector?.(".rm715-pictures details")?.open;
  host.innerHTML = range715Board(step.rangeModuleView, lang);
  const details = host.querySelector?.(".rm715-pictures details");
  if (details && expanded) details.open = true;
  center715Board(host);
  if (typeof pictureReplayButton !== "function" || !step.rangeModuleView.operations.length) return;
  const next = predicate => steps.findIndex((s, index) => index > stepIndex && predicate(s.rangeModuleView));
  const end = next(v => v.phase === "applied" || v.phase === "result");
  const call = next(v => v.callIndex > step.rangeModuleView.callIndex);
  const query = next(v => v.phase === "result");
  host.insertAdjacentHTML("beforeend", `<nav class="rm715-jumps">
    ${pictureReplayButton(lang === "vi" ? "Xong lệnh" : "Finish call", end)}
    ${pictureReplayButton(lang === "vi" ? "Lệnh tiếp" : "Next call", call)}
    ${pictureReplayButton(lang === "vi" ? "Truy vấn tiếp" : "Next query", query)}
  </nav>`);
  pictureReplayBind(host, []);
}

const center715Board = host => {
  for (const box of host.querySelectorAll?.(".rm715-scroll") ?? []) {
    const focus = box.querySelector("[data-focus]");
    if (!focus) continue;
    const rect = focus.getBoundingClientRect(), outer = box.getBoundingClientRect();
    box.scrollLeft += rect.left - outer.left + (rect.width - outer.width) / 2;
  }
};

const range715Board = (v, language, lesson = null) => {
  const t = (vi, en) => language === "vi" ? vi : en;
  const { phase, points, before, operations, coordinates, i, j, replacement } = v;
  const prediction = lesson?.predict ? lesson : null;
  const current = v.current ?? (prediction ? operations[0] : null);
  const [method, left, right] = current ?? [];
  const query = method === "queryRange", adding = method === "addRange";
  const resolved = phase === "applied" || phase === "result";
  const verdict = phase === "result" ? v.results[v.callIndex] : null;
  const requested = current ? `[${left}, ${right})` : "∅";
  const label = query ? t("Hỏi", "Query") : adding ? t("Thêm", "Add") : t("Xóa", "Remove");
  const ops = operations.map(([name, l, r], index) => {
    const result = v.results[index];
    const selected = index === v.callIndex || (prediction && index === 0);
    const tone = selected && !resolved ? "current" : result === true ? "correct"
      : result === false ? "invalid" : result === null ? "visited" : "";
    const sign = name === "addRange" ? "+" : name === "removeRange" ? "−" : "?";
    return `<span title="${name}(${l}, ${r})" ${tone ? `data-study-state="${tone}"` : ""} ${selected ? 'data-focus aria-current="step"' : ""}>
      <i>${index + 1}</i>${sign}<em> [${l}, ${r})</em>${result === true ? " ✓" : result === false ? " ×" : ""}</span>`;
  }).join("");

  // Keep one scale for the entire trace. Compress long gaps only when needed.
  const count = coordinates.length - 1;
  const span = coordinates.at(-1) - coordinates[0];
  const compressed = span > count * 2;
  const digits = Math.max(...coordinates.map(n => String(n).length));
  const unit = Math.max(17, digits * 8 + 2);
  const at = new Map(coordinates.map((n, index) => [n, 100 * (compressed ? index / count : (n - coordinates[0]) / span)]));
  const x = value => at.get(value);
  const ticks = coordinates.slice(1, -1).map(n => `<line x1="${x(n)}%" x2="${x(n)}%" y1="24" y2="159"/>
    <text x="${x(n)}%" y="16">${n}</text>`).join("");
  const covered = (list, n) => list.some((a, index) => !(index % 2) && a <= n && n < list[index + 1]);
  function track(list, row, y) {
    const request = row === "request";
    const cells = coordinates.slice(0, -1).map((a, index) => {
      const b = coordinates[index + 1], on = covered(list, a);
      const inside = !!current && left <= a && b <= right;
      const gap = row === "now" && verdict === false && inside && !on;
      const hit = row === "now" && verdict !== null && inside && on;
      const change = row === "now" && phase === "applied" && on !== covered(before, a);
      const tone = request && inside ? "ask" : gap ? "gap" : hit || (change && on) ? "matched-part"
        : change ? "cut" : on ? "tracked" : "";
      return `<rect class="rm715-cell ${tone}" x="${x(a)}%" y="${y - 7}" width="${x(b) - x(a)}%" height="14"
        data-segment-left="${a}" data-segment-right="${b}" data-covered="${on}" data-requested="${inside}"><title>[${a}, ${b})</title></rect>
        ${gap || (change && !on) ? `<text class="rm715-cross" x="${(x(a) + x(b)) / 2}%" y="${y + 5}">×</text>` : ""}`;
    }).join("");
    const ends = request && current ? [left, right] : list;
    const caps = ends.map((value, index) => `<circle class="rm715p-cap ${index % 2 ? "open" : "closed"}"
      cx="${x(value)}%" cy="${y}" r="5"/>`).join("");
    return `<g data-coverage-row="${row}">${cells}${caps}</g>`;
  }
  const chart = `<div class="rm715-plot">
    <div class="rm715-labels"><span>${t("Trước", "Before")}</span><b>${current ? label : "—"}</b><span>${t("Hiện tại", "Now")}</span></div>
    <div class="rm715-scroll" tabindex="0" role="region" aria-label="${t("Trục số", "Number line")}">
      <div style="min-width:${(compressed ? count : span) * unit + digits * 9 + 10}px;padding:0 ${digits * 4.5 + 5}px">
        <svg class="rm715-axis" width="100%" height="165" role="img" aria-label="${points.length ? JSON.stringify(points) : "points = []"}">
          ${ticks}${track(before, "before", 44)}${track([], "request", 92)}${track(points, "now", 140)}
          ${current ? `<rect data-focus x="${x(left)}%" width="${x(right)-x(left)}%" height="1" fill="none"/>` : ""}
        </svg>
      </div>
    </div>
  </div>`;

  const pairs = points.filter((_, index) => index % 2 === 0);
  const nearest = pairs.findIndex((_, index) => points[2 * index + 1] >= left);
  const intervals = pairs.map((value, index) =>
    `<b data-study-state="visited" ${index === (nearest < 0 ? pairs.length - 1 : nearest) ? "data-focus" : ""}>[${value}, ${points[2 * index + 1]})</b>`).join("");
  const status = verdict === null ? "" : `<b data-study-state="${verdict ? "correct" : "invalid"}">${verdict ? "✓ True" : "× False"}</b>`;
  const legend = `<div class="rm715-key">
    <span>● ${t("Lấy đầu trái", "Include left")}</span><span>○ ${t("Bỏ đầu phải", "Exclude right")}</span>
    ${compressed ? `<span>${t("Trục nén", "Compressed axis")}</span>` : ""}
  </div>`;

  function endpoints() {
    const list = phase === "applied" ? before : points;
    const cards = [...list, null].map((value, index) => {
      const marker = index === i && i === j ? "i,j" : index === i ? "i" : index === j ? "j" : "";
      const replaced = replacement !== null && i <= index && index < j;
      const tone = replaced ? "invalid" : marker ? "current" : "visited";
      return `<span ${index === (v.binary?.variable === "j" ? j : i) ? "data-focus" : ""}><small>${marker ? `${marker}=${index}` : index}</small>
        <b data-study-state="${tone}">${value ?? "∅"}</b></span>`;
    }).join("");
    return `<div class="rm715-endpoints"><small>${phase === "applied" ? t("Trước", "Before") : "points"}</small>
      <div class="rm715-scroll">${cards}</div></div>`;
  }

  function detail() {
    if (!operations.length) return t("Chưa có lệnh", "No operations");
    if (prediction) {
      const { guess } = prediction;
      const buttons = [left, right].map(n => `<button type="button" data-action="guess" data-value="${n}"
        aria-pressed="${guess === n}" ${guess === n ? `data-study-state="${n === left ? "correct" : "invalid"}"` : ""}>${n}</button>`).join("");
      return `<strong>${t("Điểm nào thuộc", "Which point belongs to")} ${requested}?</strong>
        ${buttons}${guess == null ? "" : guess === left ? "✓" : "×"}`;
    }
    if (lesson && (resolved || v.binary?.variable === "i")) {
      if (!resolved) return query ? t("Cả đoạn có được phủ không?", "Is the entire range covered?")
        : adding ? t("Thêm đoạn màu vàng", "Add the yellow range") : t("Xóa đoạn màu vàng", "Remove the yellow range");
      if (query) {
        if (verdict) return `${t("Phủ kín", "Fully covered")} ${status}`;
        const start = i % 2 === 0 ? left : points[i];
        const end = Math.min(right, points[i + (i % 2)] ?? right);
        return `${t("Thiếu", "Missing")} [${start}, ${end}) ${status}`;
      }
      return t(`Số đoạn ${before.length / 2} → ${points.length / 2}`, `Intervals ${before.length / 2} → ${points.length / 2}`);
    }
    if (v.binary) {
      const { variable, lo, target, side } = v.binary;
      return `<span>${t("Số mốc", "Endpoints")} ${side === "left" ? "&lt;" : "≤"} ${target}</span>
        → <b data-study-state="current">${variable} = ${lo}</b>`;
    }
    if (query) {
      return `<span>${i} ${i === j ? "=" : "≠"} ${j} ${i === j ? "✓" : "×"}</span>
        ${i === j ? `<span>${i} % 2 = ${i % 2} ${i % 2 ? "✓" : "×"}</span>` : ""} → ${status}`;
    }
    if (replacement === null) return "points = []";
    const offset = v.line - (adding ? 10 : 25);
    const boundary = JSON.stringify(replacement);
    if (offset === 1 || offset === 3) {
      const value = offset === 1 ? i : j;
      const pass = value % 2 === (adding ? 0 : 1);
      return `<b data-study-state="${pass ? "correct" : "invalid"}">${offset === 1 ? "i" : "j"} % 2 = ${value % 2} ${pass ? "✓" : "×"}</b>
        <span>boundary = ${boundary}</span>`;
    }
    return `<span>${resolved ? `points[${i}:${j}] ←` : "boundary ="}</span>
      <b data-study-state="${resolved ? "correct" : "current"}">${boundary}</b>`;
  }
  const debug = !lesson && v.current;
  return `<section class="rm715-pictures" aria-label="Range Module #715" data-phase="${phase}"
    ${query ? `data-query-verdict="${verdict ?? "pending"}"` : ""}
    ${replacement !== null ? `data-boundary="${JSON.stringify(replacement)}"` : ""}>
    <div class="rm715-scroll rm715-ops">${ops || "∅"}</div>
    <div class="rm715-head"><strong>${current ? `${label} ${requested}` : "Range Module"}</strong>
      <small>${lesson ? (v.callIndex < 0 ? "" : `${v.callIndex + 1} / ${operations.length}`) : `${t("Dòng", "Line")} ${v.line}`}</small></div>
    ${chart}${legend}
    <div class="rm715-scroll rm715-ranges">${intervals || t("∅ Chưa phủ đoạn nào", "∅ No coverage")}</div>
    ${debug ? endpoints() : ""}
    <div class="rm715-detail" role="status">${detail()}</div>
    ${debug ? `<details><summary>${t("Vì sao?", "Why?")}</summary>${escapeHtml(v.explanation[language])}</details>` : ""}
  </section>`;
};

function range715Lesson(trace) {
  const frames = [{ index: 0, kind: "predict" }];
  trace.forEach(({ rangeModuleView: v, final }, index) => {
    if (index && (v.phase === "applied" || v.phase === "result" || v.binary?.variable === "i")) {
      frames.push({ index, kind: final ? "result" : "walk" });
    }
  });
  return {
    frames,
    goal: tr => tr("Theo dõi các đoạn. Truy vấn chỉ đúng khi cả đoạn được phủ.",
      "Track the intervals. A query succeeds only if the entire range is covered."),
    board: (frame, guess, language) => range715Board(trace[frame.index].rangeModuleView, language,
      { predict: frame.kind === "predict", guess }),
    center: center715Board,
  };
}
