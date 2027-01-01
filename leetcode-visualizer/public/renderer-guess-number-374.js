function guessNumber374Lesson(trace) {
  const firstCall = trace.find(step => step.guessNumber374View.phase === "call").guessNumber374View;
  const frames = [{ index: 0, kind: "predict" }];
  trace.forEach(({ guessNumber374View: v, final }, index) => {
    if (["call", "higher", "lower", "found"].includes(v.phase)) {
      frames.push({ index, kind: final ? "result" : "walk" });
    }
  });
  return {
    frames,
    goal: tr => firstCall.n === 1
      ? tr("Chỉ còn một số để đoán.", "There is just one possible number.")
      : tr(`Tìm số bí mật từ 1 đến ${firstCall.n} bằng cách chia đôi khoảng tìm kiếm.`,
        `Find the hidden number from 1 to ${firstCall.n} by halving the search range.`),
    board(frame, guess, language) {
      const prediction = frame.kind === "predict" ? { guess, midpoint: firstCall.mid } : null;
      return new GuessNumber374Visualizer({ language }).board(trace[frame.index].guessNumber374View, prediction);
    },
  };
}

class GuessNumber374Visualizer {
  constructor({ host, language = "en" }) {
    this.host = host;
    this.language = language;
  }

  t(vi, en) { return this.language === "vi" ? vi : en; }

  // Snapshots are taken before each Python line. While choosing a new midpoint
  // the previous guess still exists in locals, but belongs only in the history.
  board(v, prediction = null) {
    const current = ["init", "while", "mid"].includes(v.phase) ? null : v.mid;
    const feedback = current === null ? null : v.feedback;
    const exact = feedback === 0;
    const symbol = exact ? "=" : feedback === 1 ? "&lt;" : feedback === -1 ? "&gt;" : "?";
    const reply = feedback === 1 ? "+1" : feedback ?? "?";
    const guess = prediction?.guess ?? current;
    const call = current === null ? "guess(mid)" : `guess(${current > 999 ? "mid" : current}) = ${reply}`;
    return `<section class="gn374-viz" data-phase="${v.phase}">
      <div class="gn374-match">
        <div class="gn374-attempt">
          <small>${this.t("Số đoán", "Guess")}</small>
          <b${guess > 999 ? " data-long" : ""}>${guess ?? "–"}</b>
        </div>
        <div class="gn374-relation">
          <strong>${symbol}</strong>
          <span>${call}</span>
        </div>
        <div class="gn374-secret${exact ? " revealed" : ""}">
          <small>${this.t("Số bí mật", "Hidden number")}</small>
          <b${exact && current > 999 ? " data-long" : ""}>${exact ? current : "?"}</b>
        </div>
      </div>
      ${this.range(v, current, prediction)}
      <div class="gn374-action" role="status">${this.caption(v, prediction)}</div>
      ${this.history(v)}
    </section>`;
  }

  range(v, current, prediction) {
    const lo = v.lo ?? 1, hi = v.hi ?? v.n;
    const shrinking = v.nextLo !== undefined;
    const from = v.n <= 12 ? 1 : lo, to = v.n <= 12 ? v.n : hi;
    const count = to - from + 1;
    // Zoom into the live interval for large n. Only show representative cards.
    let ids;
    if (count <= (to > 999 ? 3 : to > 99 ? 6 : 12)) {
      ids = Array.from({ length: count }, (_, i) => from + i);
    } else if (prediction) {
      const middle = prediction.midpoint;
      ids = [middle - 1, middle, middle + 1];
    } else {
      ids = current === null ? [lo, hi] : [lo, current, hi];
    }
    const cells = ids.map((number, i) => {
      const previous = number < lo || number > hi;
      const cut = shrinking && (number < v.nextLo || number > v.nextHi);
      const selected = prediction?.guess === number;
      const hit = current === number && v.feedback === 0;
      const state = selected ? (number === prediction.midpoint ? "correct" : "invalid")
        : previous ? "" : cut ? "invalid" : hit ? (v.final ? "best" : "correct")
        : number === current ? "current" : "visited";
      const gap = number > ids[i - 1] + 1 ? '<i aria-hidden="true">…</i>' : "";
      const tag = prediction ? "button" : "b";
      const attrs = prediction
        ? `type="button" data-action="guess" data-value="${number}" aria-pressed="${selected}"` : "";
      return `${gap}<${tag} ${attrs} data-number="${number}" data-removed="${previous || cut}"
        ${state ? `data-study-state="${state}"` : ""} ${number === current ? "data-mid" : ""}>${number}</${tag}>`;
    }).join("");

    const left = 100 * (lo - from) / count, width = 100 * (hi - lo + 1) / count;
    const discard = shrinking ? 100 * ((v.nextLo - lo) + (hi - v.nextHi)) / (hi - lo + 1) : 0;
    return `<div class="gn374-range">
      <div class="gn374-labels">
        <span>${v.lo === null ? "1" : `lo = ${lo}`}</span>
        ${current === null ? "" : `<b>mid = ${current}</b>`}
        <span>${v.hi === null ? "n" : "hi"} = ${hi}</span>
      </div>
      <div class="gn374-track${to > 999 ? " gn374-wide" : ""}">${cells}</div>
      <div class="gn374-rail" aria-hidden="true">
        <div style="left:${left}%;width:${width}%">${shrinking
          ? `<i style="${v.phase === "higher" ? "left" : "right"}:0;width:${discard}%"></i>` : ""}</div>
      </div>
    </div>`;
  }

  caption(v, prediction) {
    if (prediction) {
      const { guess, midpoint } = prediction;
      if (guess === undefined) {
        if (v.n === 1) return this.t("Chọn số 1", "Choose 1");
        if (v.n % 2) return this.t("Chọn số ở giữa", "Pick the middle number");
        return this.t("Chọn số nhỏ hơn trong hai số ở giữa.", "Pick the lower of the two middle numbers.");
      }
      return guess === midpoint
        ? `<b data-study-state="correct">✓ mid = ${guess}</b>`
        : `<b data-study-state="invalid">${this.t("Chưa ở giữa", "Not the midpoint")} · ${guess < midpoint ? "→" : "←"}</b>`;
    }
    switch (v.phase) {
      case "init": return this.t("Bắt đầu với cả dải số", "Start with every number");
      case "while": return `${v.lo} ≤ ${v.hi} · ${this.t("Còn", "Remaining")} ${v.hi - v.lo + 1}`;
      case "mid": return `mid = ${v.lo} + (${v.hi} − ${v.lo}) // 2`;
      case "call": return `mid = ${v.lo} + (${v.hi} − ${v.lo}) // 2 = ${v.mid}`;
      case "check-equal": return v.feedback === 0
        ? `<b data-study-state="correct">✓ ${this.t("Đoán đúng", "Correct guess")}</b>`
        : `${v.feedback} ≠ 0 · ${this.t("Chưa trúng", "Try again")}`;
      case "check-direction": return v.feedback === 1
        ? this.t("Số bí mật lớn hơn →", "The hidden number is higher →")
        : this.t("← Số bí mật nhỏ hơn", "← The hidden number is lower");
      case "higher": return `${this.t("Tìm bên phải", "Search right")} → <b data-study-state="current">lo = ${v.mid} + 1 = ${v.nextLo}</b>`;
      case "lower": return `← ${this.t("Tìm bên trái", "Search left")} <b data-study-state="current">hi = ${v.mid} − 1 = ${v.nextHi}</b>`;
      case "found": return `<b data-study-state="best">✓ ${this.t("Tìm thấy", "Found")} ${v.answer}</b>`;
    }
  }

  history(v) {
    const items = v.history.slice(-4).map(({ number, feedback }) =>
      `<b data-study-state="${feedback === 0 ? "correct" : "visited"}">${number} ${feedback === 0 ? "✓" : feedback === 1 ? "→" : "←"}</b>`
    ).join("");
    return `<div class="gn374-history"><span>${this.t("Lượt đoán", "Guesses")} · ${v.calls}</span>
      ${v.calls > 4 ? "…" : ""}${items}</div>`;
  }

  render(step) {
    if (step.guessNumber374View) this.host.innerHTML = this.board(step.guessNumber374View);
  }
}

function renderGuessNumber374View(step) {
  new GuessNumber374Visualizer({ host: $("treeView"), language: lang }).render(step);
}
