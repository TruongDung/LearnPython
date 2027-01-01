function guessCost375Lesson(trace) {
  const result = trace.at(-1).guessCost375View;
  const { n } = result;
  const opening = new Map();
  const frames = [{ index: 0, kind: "predict" }];
  // Show how small intervals are solved, then compare opening moves on [1,n].
  trace.forEach(({ guessCost375View: v, final }, index) => {
    const { lo, hi, pick } = v.focus;
    const full = lo === 1 && hi === n;
    if (full && v.phase === "min") opening.set(pick, v);
    const sample = lo === 1 && v.phase === "min" && (
      hi === 2 || (hi === 3 && pick === 2) ||
      (full && [1, Math.ceil(n / 2), result.focus.pick].includes(pick))
    );
    if (final || sample || (v.phase === "save" && (full || (lo === 1 && hi === 2)))) {
      frames.push({ index, kind: final ? "result" : "walk" });
    }
  });
  return {
    frames,
    goal: tr => tr("Đoán sai số x mất $x. Cần bao nhiêu tiền để chắc chắn thắng?",
      "A wrong guess x costs $x. What budget guarantees a win?"),
    board(frame, guess, language) {
      const renderer = new GuessCost375Visualizer({ language });
      if (frame.kind !== "predict") return renderer.board(trace[frame.index].guessCost375View);
      // Preview only the selected move, never the precomputed best or other trials.
      const trial = opening.get(guess) ?? opening.get(Math.ceil(n / 2)) ?? result;
      return renderer.board(trial, true);
    },
  };
}

class GuessCost375Visualizer {
  constructor({ host, language = "en" }) {
    this.host = host;
    this.language = language;
  }

  t(vi, en) { return this.language === "vi" ? vi : en; }
  money(value) { return value == null ? "?" : value === "∞" ? "∞" : `$${value}`; }
  range(lo, hi) { return lo > hi ? "∅" : lo === hi ? String(lo) : `${lo}–${hi}`; }

  rail(v, lo, hi, pick, interactive) {
    const n = v.n;
    const ids = n <= 12 ? Array.from({ length: n }, (_, i) => i + 1)
      : interactive ? [1, 2, Math.ceil(n / 4), Math.ceil(n / 2), Math.ceil(3 * n / 4), n - 1, n]
      : [...new Set([1, lo, pick, hi, n].filter(Number.isInteger))].sort((a, b) => a - b);
    const cards = ids.map((x, i) => {
      const tag = interactive ? "button" : "b";
      const state = x === pick ? ((v.final || v.phase === "save") && !interactive ? "best" : "current")
        : x < lo || x > hi ? "" : "visited";
      const attrs = interactive ? `type="button" data-action="guess" data-value="${x}" aria-pressed="${x === pick}"` : "";
      const gap = x > ids[i - 1] + 1 ? "<i>…</i>" : "";
      return `${gap}<${tag} ${attrs} ${state ? `data-study-state="${state}"` : ""}>${x}</${tag}>`;
    }).join("");
    return `<div class="gc375-track">${cards}</div>`;
  }

  fork(v) {
    const { lo, hi, pick } = v.focus;
    const reading = v.phase === "read-left" || v.phase === "read-right";
    const branch = (from, to, cost, other, direction) => {
      const isRight = direction === "→";
      const waiting = reading && isRight && v.phase === "read-left";
      const active = reading && !waiting && (isRight || v.phase === "read-left");
      const heavy = !reading && from <= to && cost > 0 && cost >= other;
      const tone = active ? "current" : heavy ? "invalid" : "";
      return `<div class="gc375-child" ${tone ? `data-study-state="${tone}"` : ""}>
        <small>${direction} ${this.range(from, to)}</small><b>${this.money(waiting ? null : cost)}</b></div>`;
    };
    const total = v.final ? v.answer : v.total;
    const equation = reading
      ? (v.phase === "read-left" ? `left ← dp[${lo}][${pick - 1}]` : `right ← dp[${pick + 1}][${hi}]`)
      : `$${pick} + max(${this.money(v.left)}, ${this.money(v.right)}) =
        <b data-study-state="${v.final ? "best" : "current"}">${this.money(total)}</b>`;
    return `<div class="gc375-fork">
      <div class="gc375-pick"><span>${this.t("Đoán", "Guess")}</span>
        <b data-study-state="${v.final ? "best" : "current"}">${pick}</b>
        <span>${this.t("Sai mất", "Miss costs")} $${pick}</span>
      </div>
      <svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
        <path d="M150 0V21 M50 21V16Q50 9 57 9H243Q250 9 250 16V21"/>
        <path d="M46 17l4 5 4-5 M146 17l4 5 4-5 M246 17l4 5 4-5"/>
      </svg>
      <div class="gc375-branches">
        ${branch(lo, pick - 1, v.left, v.right, "←")}
        <div class="gc375-child" data-study-state="correct"><small>✓ ${this.t("Đúng", "Hit")}</small><b>$0</b></div>
        ${branch(pick + 1, hi, v.right, v.left, "→")}
      </div>
      <div class="gc375-equation">${equation}</div>
    </div>`;
  }

  chart(v) {
    const { lo, hi, pick } = v.focus;
    const costs = new Map(v.candidates.map(c => [c.pick, c.cost]));
    const ids = hi - lo < 10 ? Array.from({ length: hi - lo + 1 }, (_, i) => lo + i) : [...costs.keys()];
    const peak = Math.max(1, ...costs.values());
    const bars = ids.map((x, i) => {
      const cost = costs.get(x);
      const state = x === v.selected ? "best" : x === pick && v.phase === "min" ? "current" : "visited";
      return `${x > ids[i - 1] + 1 ? "<i>…</i>" : ""}<div data-pick="${x}">
        <small>${cost ?? "·"}</small>
        <span style="height:${cost ? 38 * cost / peak : 2}px;background:var(--${state}-line)"></span>
        <b>${x}</b></div>`;
    }).join("");
    const best = v.phase === "min"
      ? `min(${this.money(v.best)}, ${this.money(v.total)})`
      : `best = ${this.money(v.best)}`;
    return `<div class="gc375-chart">
      <div class="gc375-label"><span>${this.t("Chi phí tối đa", "Worst-case cost")} ($)</span>
        <b data-study-state="best">${best}</b></div>
      <div class="gc375-bars">${bars}</div>
    </div>`;
  }

  table(v, lo, hi, pick) {
    const cells = v.table.map((row, i) => `<tr><th>${v.indices[i]}</th>${row.map(c => {
      const active = c.lo === lo && c.hi === hi;
      const used = pick != null && ((c.lo === lo && c.hi === pick - 1) || (c.lo === pick + 1 && c.hi === hi));
      const state = active ? (v.final ? "best" : "current") : used ? "correct" : c.ready ? "visited" : "";
      if (c.lo > c.hi) return "<td></td>";
      return `<td ${state ? `data-study-state="${state}"` : ""}>${c.ready ? c.value : "·"}</td>`;
    }).join("")}</tr>`).join("");
    return `<table class="gc375-table" aria-label="dp[lo][hi]">
      <thead><tr><th>↘</th>${v.indices.map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${cells}</tbody>
    </table>`;
  }

  proof(v) {
    const path = v.worstPath.map(({ pick, paid }) =>
      `<b data-study-state="${paid ? "invalid" : "correct"}">${pick} ${paid ? "✗" : "✓"}<small>$${paid}</small></b>`
    ).join("<span>→</span>");
    return `<div class="gc375-proof">
      <small>${this.t("Một lượt chơi tốn nhất", "One worst-case game")}</small>
      <div>${path}</div>
    </div>`;
  }

  board(v, preview = false) {
    const { n, phase, focus, locals } = v;
    const trial = ["read-left", "read-right", "max", "min"].includes(phase);
    const starting = phase === "init" || (phase === "length" && !locals.length);
    const changing = ["interval", "length", "right"].includes(phase);
    const lo = phase === "right" ? locals.lo : changing && !v.completed ? 1 : focus.lo ?? 1;
    const hi = phase === "right" ? lo + locals.length - 1 : changing && !v.completed ? n : focus.hi ?? n;
    const pick = trial || v.final ? focus.pick : phase === "save" ? v.selected : null;
    const title = preview && n > 1 ? this.t("Thử chọn số đầu tiên", "Try a first guess")
      : v.final ? this.t("Ngân sách tối thiểu", "Minimum budget")
      : starting ? this.t("Khởi tạo bảng", "Initialize table") : `dp[${lo}][${hi}]`;
    const header = `<div class="gc375-label"><strong>${title}</strong>
      ${v.final ? `<b data-study-state="best">${this.money(v.answer)}</b>` : `<span>[${lo}, ${hi}]</span>`}
    </div>`;
    let content;
    if (n === 1 && (v.final || preview)) {
      content = `<div class="gc375-action"><b data-study-state="correct">1 ✓ $0</b> ${this.t("Đoán đúng miễn phí", "Correct guesses are free")}</div>`;
    } else if (trial || v.final) {
      content = this.fork(v);
      if (!preview && v.final) content += this.proof(v);
      if (!preview && phase === "min") content += this.chart(v);
    } else if (phase === "init") {
      const row = locals._;
      const blocks = Array.from({ length: Math.min(n + 2, 12) }, (_, i) =>
        `<i ${row != null && i <= row ? 'data-study-state="visited"' : ""}></i>`).join("");
      content = `<div class="gc375-init">${blocks}</div>
        <div class="gc375-action">${n + 2} × ${n + 2} · ${this.t("Hàng", "Row")} ${row == null ? 0 : row + 1} / ${n + 2}</div>`;
    } else {
      const label = {
        length: this.t("Tăng độ dài đoạn", "Increase interval length"),
        interval: `length = ${locals.length}`,
        right: `hi = ${lo} + ${locals.length} − 1 = ${hi}`,
        reset: "best ← ∞",
        pick: `${this.t("Đã thử", "Tried")} ${v.candidateCount} / ${hi - lo + 1}`,
        save: `dp[${lo}][${hi}] ← ${this.money(v.best)}`,
      }[phase];
      content = `<div class="gc375-action"><b data-study-state="${phase === "save" ? "best" : "current"}">${label}</b></div>`;
      if (phase === "save" || phase === "pick") content += this.chart(v);
    }
    if (!preview && v.table) {
      const table = this.table(v, lo, hi, pick);
      const name = n <= 10 ? "dp[lo][hi]" : this.t("dp · một số ô", "dp · selected cells");
      content += changing || phase === "reset" ? table : `<details><summary>${name}</summary>${table}</details>`;
    }
    const notice = !preview && v.trace.truncated ? `<small class="gc375-notice">
      ${this.t("Đã lược", "Skipped")} ${v.trace.omitted} ${this.t("bước ở giữa", "intermediate steps")}
    </small>` : "";
    return `<section class="gc375-viz" data-phase="${phase}">
      ${header}${this.rail(v, lo, hi, pick, preview && n > 1)}${content}${notice}
    </section>`;
  }

  render(step) {
    if (step.guessCost375View) this.host.innerHTML = this.board(step.guessCost375View);
  }
}

function renderGuessCost375View(step) {
  const host = $("treeView");
  const wasOpen = host.querySelector(".gc375-viz details")?.open;
  new GuessCost375Visualizer({ host, language: lang }).render(step);
  const details = host.querySelector(".gc375-viz details");
  if (details && wasOpen) details.open = true;
  if (step.guessCost375View.n === 1) return;
  const jump = (phase, full = false) => steps.findIndex((entry, i) => {
    const v = entry.guessCost375View;
    return (full || i > stepIndex) && v.phase === phase && (!full || (v.focus.lo === 1 && v.focus.hi === v.n));
  });
  host.insertAdjacentHTML("beforeend", `<nav class="gc375-jumps">
    ${pictureReplayButton(lang === "vi" ? "Lượt thử tiếp" : "Next guess", jump("read-left"))}
    ${pictureReplayButton(lang === "vi" ? "Lưu đoạn" : "Save interval", jump("save"))}
    ${pictureReplayButton(`[1, ${step.guessCost375View.n}]`, jump("read-left", true))}
  </nav>`);
  pictureReplayBind(host, []);
}
