// Use the trace's per-gap counts while searching. The last probe can fail,
// so reconstruct the final layout from the feasible upper bound instead.
function gas774Layout(v) {
  const { stations, k, needs, high } = v.locals;
  const gaps = stations.slice(1).map((x, i) => x - stations[i]);
  const additions = gaps.map((d, i) => v.final ? Math.ceil(d / high) - 1
    : v.line >= 11 ? needs[i] : 0);
  if (v.final) {
    // Tied optima may leave spare stations. Splitting a gap again is always safe.
    const spare = k - additions.reduce((a, b) => a + b, 0);
    const lengths = gaps.map((d, i) => d / (additions[i] + 1));
    additions[lengths.indexOf(Math.max(...lengths))] += spare;
  }
  return { gaps, additions };
}

function gas774Number(value) {
  return String(Number(value.toPrecision(8)));
}

function gas774Road(stations, gaps, additions, tone, t) {
  const largest = Math.max(...gaps);
  const span = stations.at(-1) - stations[0];
  const pad = Math.max(34, String(stations.at(-1)).length * 5 + 6);
  const widths = gaps.map(gap => Math.max(150, gap * 480 / span));
  const points = [pad];
  widths.forEach(w => points.push(points.at(-1) + w));
  const width = points.at(-1) + pad;
  const pumps = stations.map((value, i) => `<g transform="translate(${points[i]} 0)">
    <text y="20" fill="var(--visited-ink)">${value}</text>
    <g fill="none" stroke="var(--visited-ink)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
      <rect x="-12" y="30" width="20" height="27" rx="3" fill="var(--visited-bg)"/>
      <rect x="-8" y="34" width="12" height="9" rx="1" fill="var(--visited-line)" stroke="none"/>
      <path d="M-15 58 H11 M8 45 h4 v6 a3 3 0 0 0 6 0 V39 l-5 -5 M18 42 l-4 -3 v-4"/>
    </g>
    <circle cy="80" r="7" fill="var(--visited-line)" stroke="var(--tool-bg)" stroke-width="2"/>
  </g>`).join("");
  const segments = gaps.map((gap, i) => {
    const n = additions[i], parts = n + 1, w = widths[i], length = gap / parts;
    const dense = n > 0 && w / parts < 21;
    const color = tone === "best" || n ? tone : gap === largest ? "current" : "visited";
    const markers = [];
    // Render individual stops only while they fit. A count replaces dense markers.
    if (!dense) {
      for (let j = 1; j <= n; j++) {
        markers.push(`<g transform="translate(${w*j/parts} 0)" data-new-stop>
          <path d="M0 58 V76" stroke="var(--${tone}-line)" stroke-width="2"/>
          <circle cy="48" r="10" fill="var(--${tone}-bg)" stroke="var(--${tone}-line)" stroke-width="2"/>
          <path d="M-4 48 H4 M0 44 V52" stroke="var(--${tone}-ink)" stroke-width="2.5" stroke-linecap="round"/>
          <circle cy="80" r="5" fill="var(--${tone}-line)" stroke="var(--tool-bg)" stroke-width="2"/>
        </g>`);
      }
    } else {
      markers.push(`<text x="${w/2}" y="53" fill="var(--${tone}-ink)">+${n}</text>`);
    }
    const label = n ? `${gap} ÷ ${parts}` : String(gap);
    const lengthLabel = String(Number(length.toPrecision(5)));
    return `<g transform="translate(${points[i]} 0)" data-added="${n}">
      ${markers.join("")}
      <path d="M3 99 v6 H${w-3} v-6" fill="none" stroke="var(--${color}-line)" stroke-width="2"/>
      <text x="${w/2}" y="126" fill="var(--tool-ink)">${label}</text>
      ${n ? `<text x="${w/2}" y="149" fill="var(--${color}-ink)">${Number(lengthLabel) === length ? "=" : "≈"} ${lengthLabel}</text>` : ""}
    </g>`;
  }).join("");
  const minWidth = gaps.length <= 2 ? 0 : width * .72;
  return `<div class="gs774-road"><svg viewBox="0 0 ${width} 158" style="min-width:${minWidth}px"
    role="img" aria-label="${t("Trạm hiện có", "Existing stations")} ${stations.join(", ")} · ${t("Thêm theo đoạn", "Added per gap")} ${additions.join(", ")}">
    <rect x="5" y="68" width="${width-10}" height="24" rx="8" fill="var(--tool-muted)"/>
    <path d="M10 80 H${width-10}" stroke="var(--tool-bg)" stroke-dasharray="10 7" stroke-width="2"/>
    ${segments}${pumps}
  </svg></div>`;
}

function gas774Board(v, language, quiz) {
  const t = (vi, en) => language === "vi" ? vi : en;
  const { line, final, locals } = v;
  const { stations, k, iteration, low, high, mid, required } = locals;
  const { gaps, additions } = gas774Layout(v);
  const maxGap = Math.max(...gaps);
  const test = line >= 10 && !final;
  const compared = line >= 14 && !final;
  const fits = required <= k;
  const tone = final ? "best" : !compared ? "current" : fits ? "correct" : "invalid";
  const fmt = gas774Number;
  const pct = n => 100 * n / maxGap;
  const focus = final ? high : test ? mid : quiz ? quiz.limit : maxGap;
  const caption = final ? t("Tối ưu", "Optimal") : test ? "mid" : quiz ? t("Giới hạn", "Limit") : t("Dài nhất", "Longest");
  // Preserve which side of a rounded limit we are testing near convergence.
  const rounded = Number(fmt(focus));
  const op = rounded === focus ? "=" : final ? "≈" : rounded > focus ? "&lt;" : "&gt;";
  const meter = low === undefined ? "" : `<div class="gs774-meter">
    <div><span title="${low}">low　${fmt(low)}</span>
      <small>${iteration === undefined ? "" : `${iteration+1} / 50`}</small>
      <span title="${high}">high　${fmt(high)}</span></div>
    <div class="gs774-track">
      <i style="left:${pct(low)}%;width:${pct(high - low)}%"></i>
      ${test || final ? `<em style="left:${pct(focus)}%;background:var(--${tone}-line)"></em>` : ""}
    </div></div>`;
  const detail = () => {
    if (quiz) {
      const options = [quiz.answer - 1, quiz.answer, quiz.answer + 1];
      return `<strong>${t(`Để mỗi đoạn dài tối đa ${quiz.limit}, cần thêm ít nhất mấy trạm?`,
        `How many new stations keep every gap at most ${quiz.limit}?`)}</strong>
        <div class="gs774-choices">${options.map(n => `<button type="button" data-action="guess" data-value="${n}"
          aria-pressed="${n === quiz.guess}" data-study-state="${n !== quiz.guess ? "" : n === quiz.answer ? "correct" : "invalid"}">${n}</button>`).join("")}</div>
        <small role="status">${quiz.guess === undefined ? "" : quiz.guess === quiz.answer ? t("✓ Chính xác", "✓ Correct") : t("Thử lại nhé", "Try again")}</small>`;
    }
    if (final) return `<span>${t("Đã thêm", "Added")} ${k} / ${k}</span>
      <b data-study-state="best">max ${op} ${fmt(high)}</b>`;
    if (line === 3) return t("Ghép các trạm liền kề", "Pair neighboring stations");
    if (line === 4) return t("ceil làm tròn lên", "ceil rounds up");
    if (line === 6) return `${stations[1]} − ${stations[0]} = ${gaps[0]}`;
    if (line === 7) return `0 ≤ mid ≤ ${maxGap}`;
    if (line === 9) return v.branch ? t("Thử điểm giữa", "Try the midpoint") : t("Xong 50 vòng", "50 rounds complete");
    if (line === 10) return `(${fmt(low)} + ${fmt(high)}) ÷ 2`;
    if (line === 11) {
      const i = gaps.indexOf(maxGap);
      return `⌈${gaps[i]} ÷ mid⌉ − 1 = ${additions[i]}`;
    }
    if (line === 12) return `${additions.length <= 6 ? additions.join(" + ") : "required"} = ${required}`;
    const action = line === 14 ? fits ? t("Đủ trạm", "Fits") : t("Thiếu trạm", "Over budget")
      : fits ? "high ← mid" : "low ← mid";
    return `<b data-study-state="${tone}">${required} ${fits ? "≤" : ">"} ${k} ${fits ? "✓" : "×"}</b><span>${action}</span>`;
  };
  return `<section class="gs774-board" data-line="${line}">
    <div class="gs774-top">
      <b data-study-state="${tone}" title="${focus}">${caption} ${op} ${fmt(focus)}</b>
      <span>${test && line >= 12 ? `${t("Cần", "Need")} ${required}　·　` : ""}k = ${k}</span>
    </div>
    ${gas774Road(stations, gaps, additions, tone, t)}
    <div class="gs774-legend"><span>● ${t("Có sẵn", "Existing")}</span><span style="color:var(--${tone}-ink)">⊕ ${t("Thêm mới", "New")}</span></div>
    ${meter}<div class="gs774-detail">${detail()}</div>
  </section>`;
}

function gas774Lesson(trace) {
  const frames = [{ index: 0, kind: "predict" }];
  const first = trace.find(s => s.catalogLessonView.line === 12).catalogLessonView.locals;
  trace.forEach(({ catalogLessonView: v }, index) => {
    const round = v.locals.iteration;
    if (v.final || (round === 0 && v.line === 11) ||
        ([15, 17].includes(v.line) && (round < 4 || round === 9 || round === 24))) {
      frames.push({ index, kind: v.final ? "result" : "walk" });
    }
  });
  return {
    frames,
    goal: tr => tr("Đặt thêm k trạm để thu ngắn đoạn đường dài nhất.",
      "Add k stations to make the longest gap as short as possible."),
    board: (frame, guess, language) => gas774Board(trace[frame.index].catalogLessonView, language,
      frame.kind === "predict" ? { guess, limit: first.mid, answer: first.required } : null),
  };
}

function renderGas774View(step) {
  const host = $("treeView");
  host.innerHTML = gas774Board(step.catalogLessonView, lang);
  if (typeof pictureReplayButton !== "function") return;
  const next = (...lines) => steps.findIndex((s, i) => i > stepIndex && lines.includes(s.catalogLessonView.line));
  host.insertAdjacentHTML("beforeend", `<nav class="gs774-jumps">
    ${pictureReplayButton(lang === "vi" ? "Đếm trạm" : "Count stations", next(12))}
    ${pictureReplayButton(lang === "vi" ? "Vòng tiếp" : "Next round", next(10))}
  </nav>`);
  pictureReplayBind(host, []);
}
