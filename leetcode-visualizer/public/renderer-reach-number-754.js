// The trace counts jumps. Construct one concrete walk solely for the picture.
function reach754Walk(target, count) {
  const sign = target < 0 ? -1 : 1;
  let remaining = (count * (count + 1) / 2 - Math.abs(target)) / 2;
  const reversed = new Set();
  // Every amount up to 1+...+i can be formed from distinct jumps 1..i.
  for (let i = count; i > 0 && remaining; i--) {
    if (i <= remaining) {
      reversed.add(i);
      remaining -= i;
    }
  }
  const positions = [0];
  for (let i = 1; i <= count; i++) {
    positions.push(positions[i - 1] + sign * (reversed.has(i) ? -i : i));
  }
  return { positions, reversed };
}

function reach754Board(v, count, language, quiz) {
  const t = (vi, en) => language === "vi" ? vi : en;
  const target = v.args[0], sign = target < 0 ? -1 : 1;
  const { steps = 0, total = 0, gap } = v.locals;
  const { line, final } = v;
  const signed = n => n > 0 ? "+" + n : String(n);
  const forward = i => sign * i * (i + 1) / 2;
  const { positions, reversed } = reach754Walk(target, count);
  const position = i => final ? positions[i] : forward(i);
  const pending = line === 7;
  const landed = pending ? steps - 1 : steps;
  const check = line === 6 || line === 9;
  const ready = check && gap >= 0 && gap % 2 === 0;
  const current = position(landed);
  const tone = final ? "best" : ready ? "correct" : check && gap > 0 ? "invalid" : "current";
  const jumps = [];
  const first = count <= 7 ? 1 : Math.max(1, steps - 4);
  for (let i = first; i <= steps; i++) {
    jumps.push({ i, from: position(i - 1), to: position(i), back: final && reversed.has(i),
      preview: pending && i === steps });
  }
  if (quiz && target !== 0) {
    for (const to of [-1, 1]) jumps.push({ i: 1, from: 0, to, back: to < 0, preview: true });
  }

  // Keep a fixed scale on short walks. Longer walks show the last jumps on a compressed axis.
  const lo = Math.min(-1, forward(count), ...positions);
  const hi = Math.max(1, forward(count), ...positions);
  const compressed = hi - lo > 12;
  const ticks = compressed ? [...new Set([0, target, current, ...jumps.flatMap(j => [j.from, j.to])])].sort((a,b) => a-b)
    : Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const width = Math.max(520, ticks.length * (compressed ? 84 : 44));
  const pad = compressed ? 48 : 26;
  const x = n => pad + (width - 2 * pad) * ticks.indexOf(n) / Math.max(1, ticks.length - 1);
  const axis = ticks.map(n => {
    const here = n === current, goal = n === target;
    const color = here ? tone : goal ? "best" : n === 0 ? "visited" : "";
    return `<g transform="translate(${x(n)} 98)" class="rn-tick" data-value="${n}">
      ${goal ? '<circle r="13" fill="none" stroke="var(--best-line)" stroke-width="2"/>' : ""}
      <circle r="${here ? 8 : 4}" fill="var(--${color ? color + "-line" : "tool-muted"})"/>
      <text y="32" fill="var(--${color ? color + "-ink" : "tool-muted"})">${n}</text>
    </g>`;
  }).join("");

  const arcs = jumps.map(({ i, from, to, back, preview }) => {
    const a = x(from), b = x(to), dir = Math.sign(to - from);
    const y = back ? 138 : 84;
    const nested = final && jumps.some(j => !j.back && j.i !== i &&
      Math.min(j.from, j.to) >= Math.min(from, to) && Math.max(j.from, j.to) <= Math.max(from, to));
    const dy = back ? 31 : nested ? -60 : -Math.min(48, 18 + Math.abs(b - a) * .16);
    const color = preview ? "current" : final ? back ? "correct" : "visited" : i === landed ? tone : "visited";
    return `<g class="rn-arc" data-jump="${to - from}" transform="translate(0 ${y})">
      <path d="M${a} 0 Q${(a+b)/2} ${dy*2} ${b} 0" stroke="var(--${color}-line)"
        ${preview ? 'stroke-dasharray="5 5"' : ""}/>
      <path d="M-5 -8 L0 0 L5 -8" transform="translate(${b} 0) rotate(${Math.atan2(-dir * Math.abs(b-a), -4*dy)*180/Math.PI})"
        stroke="var(--${color}-line)"/>
      <text x="${(a+b)/2}" y="${dy + (back ? 20 : -8)}" fill="var(--${color}-ink)">${signed(to - from)}</text>
    </g>`;
  }).join("");

  const detail = () => {
    if (quiz) {
      // The first triangular sum that reaches the goal needs at most two more jumps for parity.
      const minimum = Math.ceil((Math.sqrt(1 + 8 * Math.abs(target)) - 1) / 2);
      const options = [minimum, minimum + 1, minimum + 2];
      return `<strong>${t(`Ít nhất mấy bước để đến ${target}?`, `Fewest jumps to reach ${target}?`)}</strong>
        <div class="rn-choices">${options.map(n => `<button type="button" data-action="guess" data-value="${n}"
          aria-pressed="${quiz.guess === n}" data-study-state="${quiz.guess === n ? n === count ? "correct" : "invalid" : ""}">${n}</button>`).join("")}</div>
        <small role="status">${quiz.guess === undefined ? "" : quiz.guess === count ? t("✓ Chính xác", "✓ Correct") : t("Thử lại nhé", "Try again")}</small>`;
    }
    if (final) {
      const change = [...reversed].reverse().map(i => `${signed(sign * i)} → ${signed(-sign * i)}`).join("　");
      const equation = count <= 7
        ? ["0", ...jumps.map(j => signed(j.to - j.from))].join(" ")
        : String(sign * total) + (gap ? " " + signed(-sign * gap) : "");
      return `<strong>${change || t("Đến đúng đích", "Exact landing")}</strong>
        <span>${equation} = ${target}</span>
        <b data-study-state="best">${steps} ${t("bước", steps === 1 ? "jump" : "jumps")}</b>`;
    }
    if (line === 3) return target < 0 ? t(`Đi sang trái · |${target}| = ${-target}`, `Move left · |${target}| = ${-target}`)
      : t("Xuất phát từ 0", "Start at 0");
    if (line === 4) return "total = 0　·　steps = 0";
    if (pending) return `${t("Bước", "Jump")} ${steps}　·　${current} → ${position(steps)}`;
    if (line === 8) return `total = ${total - steps} + ${steps} = ${total}`;
    const status = gap < 0 ? t(`Còn thiếu ${-gap}`, `${-gap} short`)
      : gap === 0 ? t("Đúng đích", "Exact landing")
      : gap % 2 ? t("Dư lẻ · đi tiếp", "Odd surplus · continue")
      : t(`Dư chẵn · đổi hướng ${gap / 2} đơn vị`, `Even surplus · reverse ${gap / 2} units`);
    return `<span>${total} − ${Math.abs(target)} = ${gap}</span><b data-study-state="${tone}">${status}</b>`;
  };
  const description = jumps.map(j => signed(j.to - j.from)).join(" ");
  return `<section class="rn-board" data-line="${line}" data-position="${current}">
    <div class="rn-head"><b data-study-state="best">◎ ${t("Đích", "Goal")} ${target}</b>
      <span>${quiz ? "±1, ±2, ±3, …" : `steps = ${steps}　·　total = ${total}`}</span></div>
    <div class="rn-plot">
      <svg viewBox="0 0 ${width} 200" role="img" aria-label="${description} → ${current}">
        <path d="M10 98 H${width-10}" stroke="var(--tool-muted)" stroke-width="1.5"/>
        ${axis}${arcs}
      </svg>
    </div>
    ${compressed ? `<small>${t("Trục rút gọn", "Compressed axis")}${first > 1 ? t(` · Từ bước ${first}`, ` · From jump ${first}`) : ""}</small>` : ""}
    <div class="rn-detail">${detail()}</div>
  </section>`;
}

function reach754Lesson(trace) {
  const count = trace.at(-1).catalogLessonView.returned;
  const frames = [{ index: 0, kind: "predict" }];
  trace.forEach(({ catalogLessonView: v }, index) => {
    if (v.final || (v.line === 6 && v.locals.steps > 0 && (v.locals.steps <= 3 || v.locals.steps > count - 4))) {
      frames.push({ index, kind: v.final ? "result" : "walk" });
    }
  });
  return {
    frames,
    goal: tr => tr("Bước thứ i dài i đơn vị. Đổi hướng bước i làm vị trí thay đổi 2i.",
      "Jump i moves i units. Reversing it changes the landing point by 2i."),
    board: (frame, guess, language) => reach754Board(trace[frame.index].catalogLessonView, count,
      language, frame.kind === "predict" ? { guess } : null),
  };
}

function renderReach754View(step) {
  const host = $("treeView");
  host.innerHTML = reach754Board(step.catalogLessonView, steps.at(-1).catalogLessonView.returned, lang);
  if (typeof pictureReplayButton !== "function") return;
  const next = line => steps.findIndex((s, i) => i > stepIndex && s.catalogLessonView.line === line);
  host.insertAdjacentHTML("beforeend", `<nav class="rn-jumps">
    ${pictureReplayButton(lang === "vi" ? "Bước nhảy tiếp" : "Next jump", next(8))}
    ${pictureReplayButton(lang === "vi" ? "Kiểm tra" : "Check", next(6))}
    ${pictureReplayButton(lang === "vi" ? "Kết quả" : "Result", next(10))}
  </nav>`);
  pictureReplayBind(host, []);
}
