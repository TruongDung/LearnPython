class SwimRising778Visualizer {
  constructor({ host, language = "en" }) {
    this.host = host;
    this.language = language;
  }

  t(vi, en) { return this.language === "vi" ? vi : en; }
  coord(cell) { return cell ? `(${cell[0]}, ${cell[1]})` : "—"; }

  grid(v, level) {
    const size = 68, left = 24, top = 22;
    const width = left + size * v.cols.length + 4, height = top + size * v.rows.length + 4;
    const route = v.final ? v.path : v.trail || [];
    const path = new Set(route.map(([r,c]) => r * v.n + c));
    const p = ["bounds","max","compare","update","push"].includes(v.phase) ? v.probe : null;
    const rejected = p?.newTime != null && p.oldBest !== "∞" && p.newTime >= p.oldBest;
    const labels = (values, horizontal) => values.map((n, i) => {
      const gap = i && n > values[i-1] + 1;
      return `<text class="sr778-axis" x="${horizontal ? left + (i+.5)*size : 11}" y="${horizontal ? 16 : top + (i+.5)*size + 5}">${gap ? "…" : ""}${n}</text>`;
    }).join("");

    const cells = v.cells.flatMap((row, ri) => row.map((cell, ci) => {
      const { r, c, height: h, best, queued, settled } = cell;
      const current = !v.final && v.current?.[0] === r && v.current?.[1] === c;
      const probe = p?.inside && p.r === r && p.c === c;
      const wet = level !== null && h <= level;
      const onPath = path.has(r * v.n + c);
      const bottleneck = onPath && h === v.answer;
      const start = r === 0 && c === 0, end = r === v.n-1 && c === v.n-1;
      const endpoint = start && end ? "S/T" : start ? "S" : end ? "T" : "";
      const tone = current ? "current" : probe ? rejected ? "invalid" : p.newTime == null ? "current" : "correct"
        : onPath ? v.final ? "best" : "correct" : settled || queued ? "visited" : "";
      const classes = [wet ? "wet" : "dry", queued && "queued", settled && "settled",
        current && "current", probe && "probe", onPath && "path", bottleneck && "bottleneck"].filter(Boolean).join(" ");
      const hill = 50 - Math.round(25 * h / Math.max(1, v.n*v.n - 1));
      return `<g class="sr778-cell ${classes}" transform="translate(${left+ci*size} ${top+ri*size})"
        data-r="${r}" data-c="${c}" data-best="${best ?? "?"}" data-study-state="${tone}">
        <title>${this.coord([r,c])} · h = ${h} · best = ${best ?? "?"} · ${wet ? this.t("ngập", "wet") : this.t("khô", "dry")}</title>
        <g><rect class="surface" x="4" y="4" width="60" height="60" rx="11"/>
        ${wet ? '<path class="sr778-wave" d="M8 48 q6 -5 13 0 t13 0 t13 0 t13 0 v5 q0 7 -7 7 H15 q-7 0 -7 -7Z"/>'
          : `<path class="sr778-hill" d="M8 58 L26 ${hill+7} L36 48 L44 ${hill} L60 58Z"/>`}
        <rect class="halo" x="4" y="4" width="60" height="60" rx="11"/>
        ${endpoint ? `<text class="sr778-endpoint" x="11" y="20">${endpoint}</text>` : ""}
        ${bottleneck ? '<text class="sr778-star" x="51" y="22">★</text>' :
          queued && !v.final ? '<circle cx="53" cy="15" r="4" class="sr778-dot"/>' :
          settled && !onPath ? '<path class="sr778-tick" d="M45 15 l4 4 8 -9"/>' : ""}
        <text class="sr778-elevation" x="34" y="43" font-size="${h > 999 ? 19 : h > 99 ? 21 : 25}">${h}</text></g>
      </g>`;
    })).join("");

    // Connect actual adjacent cells only. Cropped maps may omit an entire span.
    const link = (from, to, color) => {
      const [r,c] = from, [nr,nc] = to;
      const ri = v.rows.indexOf(r), ci = v.cols.indexOf(c);
      if (ri < 0 || ci < 0 || !v.rows.includes(nr) || !v.cols.includes(nc)) return "";
      const dx = nc-c, dy = nr-r;
      const x = left + (ci+.5)*size + dx*size/2, y = top + (ri+.5)*size + dy*size/2;
      return `<path class="sr778-path-link" transform="translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})"
        d="M-10 0 H8 M2 -5 L8 0 2 5" stroke="var(--${color}-ink)"/>`;
    };
    const links = route.slice(1).map((cell,i) => link(route[i], cell, v.final ? "best" : "correct")).join("");
    const attempt = p?.inside ? link(v.current, [p.r,p.c], rejected ? "invalid" : "current") : "";
    return `<div class="sr778-map">
      <svg viewBox="0 0 ${width} ${height}" style="max-width:${Math.min(390, width*1.4)}px" role="img"
        aria-label="${this.t("Bản đồ độ cao từ S đến T", "Elevation map from S to T")}">
        ${labels(v.rows,false)}${labels(v.cols,true)}${cells}${links}${attempt}
      </svg>
      ${v.cropped ? `<small>… ${this.t("Lưới rút gọn", "Condensed grid")}</small>` : ""}
    </div>`;
  }

  action(v) {
    const t = (vi,en) => this.t(vi,en);
    const p = v.probe, here = this.coord(v.current);
    switch (v.phase) {
      case "size": return `${v.n} × ${v.n}　 S → T`;
      case "best": return "best ← ∞";
      case "start": return `best[0][0] ← ${v.cells[0][0].height}`;
      case "seed": return `heap ← (${v.cells[0][0].height}, 0, 0)`;
      case "directions": return "↓　↑　→　←";
      case "while": return `heap · ${v.heap.length}`;
      case "pop": return `pop → ${this.coord(v.heap[0].slice(1))}`;
      case "stale": return `t = ${v.level}　·　best = ${v.cells[v.rows.indexOf(v.current[0])][v.cols.indexOf(v.current[1])].best}`;
      case "skip-stale": return t("Bỏ bản ghi cũ", "Skip stale entry");
      case "target": return `${here} ${v.current.every(n => n === v.n-1) ? "=" : "≠"} T`;
      case "direction": return t("Xét hướng tiếp theo", "Next direction");
      case "neighbor": return `${here}　${v.locals.dr ? v.locals.dr > 0 ? "↓" : "↑" : v.locals.dc > 0 ? "→" : "←"}`;
      case "bounds": return p.inside ? `${here} → ${this.coord([p.r,p.c])}` :
        `<b data-study-state="invalid">${this.coord([p.r,p.c])} × ${t("Ngoài lưới", "Outside")}</b>`;
      case "max": return `max(${v.level}, ${p.height}) = ?`;
      case "compare": {
        const better = p.oldBest === "∞" || p.newTime < p.oldBest;
        return `max(${v.level}, ${p.height}) = ${p.newTime}
          <b data-study-state="${better ? "correct" : "invalid"}">${p.newTime} ${better ? "&lt;" : "≥"} ${p.oldBest} ${better ? "✓" : "×"}</b>`;
      }
      case "update": return `best[${p.r}][${p.c}] ← ${p.newTime}`;
      case "push": return `push (${p.newTime}, ${p.r}, ${p.c})`;
      case "found": return `<b data-study-state="best">S → T　·　t = ${v.answer}</b>`;
    }
  }

  heap(v) {
    const entries = v.heap.map(([time,r,c],index) => ({time,r,c,index}))
      .sort((a,b) => a.time-b.time || a.r-b.r || a.c-b.c);
    return `<div class="sr778-heap">
      <small>Min-heap · ${entries.length}</small>
      <div>${entries.slice(0,4).map(({time,r,c,index},i) =>
        `<span data-heap-index="${index}" data-study-state="${i === 0 ? "current" : "visited"}">
          <b>${time}</b><small>(${r},${c})</small></span>`).join("") || "∅"}
        ${entries.length > 4 ? `<small>+${entries.length-4}</small>` : ""}</div>
    </div>`;
  }

  quiz({guess, answer, choices}) {
    const feedback = guess === undefined ? "" : guess === answer ? this.t("✓ S → T ở mực thấp nhất", "✓ Earliest crossing")
      : guess < answer ? this.t("S ↛ T · Nước còn thấp", "S ↛ T · Too low")
      : this.t("S → T · Thử mức thấp hơn", "S → T · Try lower");
    return `<div class="sr778-quiz"><strong>${this.t("Mực nước thấp nhất để bơi từ S tới T?", "Lowest water level from S to T?")}</strong>
      <div>${choices.map(value => `<button type="button" data-action="guess" data-value="${value}" aria-pressed="${guess===value}"
        data-study-state="${guess !== value ? "" : guess === answer ? "correct" : "invalid"}">${value}</button>`).join("")}</div>
      <small role="status">${feedback}</small></div>`;
  }

  board(v, quiz) {
    const level = quiz ? quiz.guess ?? null : v.level;
    const pct = 100 * (level ?? 0) / Math.max(1,v.n*v.n-1);
    const proof = v.final ? `<div class="sr778-proof">
      ${v.answer > 0 ? `<b data-study-state="invalid">t = ${v.answer-1}　S ↛ T</b>` : ""}
      <b data-study-state="correct">t = ${v.answer}　S → T</b>
      <details><summary>★ max(h) = ${v.answer}　·　${v.path.length} ${this.t("ô", "cells")}</summary>
        <div>${v.path.map(([r,c,h]) => `<span title="(${r}, ${c})">${h}</span>`).join(" → ")}</div>
      </details>
    </div>` : "";
    return `<section class="sr778-viz" aria-label="778 Swim in Rising Water" data-phase="${v.phase}" data-line="${v.source.line}">
      ${this.grid(v, level)}
      <div class="sr778-panel">
        <div class="sr778-level">
          <strong>${this.t("Mực nước","Water level")}</strong>
          <b data-study-state="${v.final ? "best" : "visited"}">t = ${level ?? "?"}</b>
          <div><i style="width:${pct}%"></i></div>
        </div>
        ${quiz ? this.quiz(quiz) : `<div class="sr778-action">${this.action(v)}</div>${v.final ? proof : this.heap(v)}`}
        <div class="sr778-key"><span>≈ ${this.t("Đã ngập","Wet")}</span>${!quiz && !v.final ? "<span>● Heap</span>" : ""}
          <span>→ ${this.t("Đường đi","Route")}</span></div>
      </div>
      ${v.trace.truncated ? `<small class="sr778-notice">${v.trace.omitted} ${this.t("dòng đã lược trên lưới lớn","line events omitted on this large grid")}</small>` : ""}
    </section>`;
  }

  render(step) {
    this.host.innerHTML = this.board(step.swimDijkstra778View);
  }
}

function swim778Lesson(trace) {
  const last = trace.at(-1).swimDijkstra778View;
  const answer = last.answer;
  const frames = [{ index: 0, kind: "predict" }];
  const visits = [];
  trace.forEach(({ swimDijkstra778View: v }, index) => {
    if (v.phase === "target") visits.push(index);
  });
  const stride = Math.max(1, Math.ceil(visits.length / 18));
  visits.forEach((index, i) => {
    if (i % stride === 0 || i === visits.length - 1) frames.push({index, kind:"walk"});
    if (i === 0 && visits.length > 1) {
      // Show both initial choices before the heap selects the cheaper one.
      for (let j = index + 1; j < visits[1]; j++) {
        const v = trace[j].swimDijkstra778View;
        if (v.phase === "compare" || v.phase === "pop") frames.push({index:j, kind:"walk"});
      }
    }
  });
  frames.push({index:trace.length-1, kind:"result"});
  const choices = Array.from({length: 3}, (_, i) => Math.max(0, answer-1) + i);
  return {
    frames,
    goal: tr => tr("Bơi theo 4 hướng qua các ô có độ cao ≤ t.", "Swim in four directions through cells of height ≤ t."),
    board(frame, guess, language) {
      const renderer = new SwimRising778Visualizer({language});
      const view = trace[frame.index].swimDijkstra778View;
      if (frame.kind !== "predict") return renderer.board(view);
      const preview = guess >= answer ? { ...view, trail:last.path } : view;
      return renderer.board(preview, {guess, answer, choices});
    },
  };
}

function renderSwimRising778View(step) {
  const host = $("treeView");
  new SwimRising778Visualizer({host, language:lang}).render(step);
  if (typeof pictureReplayButton !== "function") return;
  const next = phase => steps.findIndex((s,i) => i > stepIndex && s.swimDijkstra778View.phase === phase);
  host.insertAdjacentHTML("beforeend", `<nav class="sr778-jumps">
    ${pictureReplayButton(lang === "vi" ? "So sánh" : "Compare", next("compare"))}
    ${pictureReplayButton(lang === "vi" ? "Thêm vào heap" : "Push", next("push"))}
    ${pictureReplayButton(lang === "vi" ? "Ô tiếp theo" : "Next cell", next("target"))}
  </nav>`);
  pictureReplayBind(host, []);
}
