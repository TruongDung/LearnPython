"use strict";

// Both modes read the very same post-statement snapshot. The pending digit
// belongs to s until the subtraction, even after it has been appended.
function digitSumBoard4000(v, t, predict = false, controls = "") {
  const used = v.target - v.remaining;
  const selected = v.transfer?.amount ?? 0;
  const group = (length, draw) => Array.from({ length }, (_, i) => draw(i)).join("");
  const dots = group(Math.ceil(v.target / 9), (block) => {
    const start = block * 9;
    const units = group(Math.min(9, v.target - start), (j) => {
      const k = start + j;
      const tone = k >= v.capacity ? "overflow" : k < used ? "used" : k < used + selected ? "picked" : "";
      return `<i class="ds4000-dot" data-unit="${tone}"></i>`;
    });
    return `<span>${units}</span>`;
  });
  const slots = group(v.n, (i) => {
    const committed = i < v.digits.length;
    const pending = !committed && v.transfer?.position === i;
    const digit = committed ? v.digits[i] : pending ? selected : null;
    const pips = group(9, (j) => `<i class="${j < digit ? "filled" : ""}"></i>`);
    return `<article class="ds4000-slot ${v.position === i ? "active" : ""} ${committed ? "committed" : ""} ${pending ? "pending" : ""}" data-digit-position="${i}" data-committed="${committed}" ${committed ? 'data-study-state="correct"' : ""}>
      <small>×${10 ** (v.n - i - 1)}</small>
      <strong>${digit ?? "?"}</strong>
      <div class="ds4000-nine" aria-hidden="true">${pips}</div>
    </article>`;
  });

  function caption() {
    if (v.final) {
      const failed = v.result === -1;
      const check = failed ? `${v.target} > ${v.n} × 9` : `${v.digits.join(" + ") || 0} = ${v.target}`;
      return `<section class="ds4000-result ${failed ? "impossible" : ""}" data-result="${v.result}">
        <span>${failed ? t("Không thể", "Impossible") : t("Số lớn nhất", "Largest integer")}</span>
        <strong>${v.result}</strong><span>${check}</span></section>`;
    }
    const c = v.change;
    if (c?.kind === "append") return `answer = ${c.before} × 10 + ${c.digit} = ${c.after}`;
    if (c?.kind === "subtract") return `s = ${c.before} − ${c.digit} = ${c.after}`;
    if (v.transfer) return `min(9, ${v.remaining}) = ${selected}`;
    if (predict) return t("Mỗi ô tối đa 9 chấm", "Up to 9 dots per slot");
    if (v.line === 3) return `${v.target} ${v.branch ? ">" : "≤"} ${v.n} × 9 = ${v.capacity}`;
    if (v.line === 5) return "answer = 0";
    return v.position === null ? t("Đã hết ô", "No slots left") : `position = ${v.position}`;
  }

  const state = v.final ? (v.result === -1 ? "invalid" : "best") : v.line === 9 ? "correct" : "current";
  return `<section class="lookup-replay ds4000-viz" data-digit-sum="4000">
    <header class="ds4000-head">
      <span>${t("Tổng", "Target")} <b>${v.target}</b></span>
      <div class="ds4000-pool" aria-hidden="true">${dots || "∅"}</div>
      <span>${t("Còn", "Left")} <b>${v.remaining}</b></span>
    </header>
    <div class="ds4000-flow">${t("Điền từ trái sang phải", "Fill from left to right")} →</div>
    <div class="ds4000-slots">${slots || "∅"}</div>
    <div class="ds4000-equation" data-code-line="${v.line}" aria-current="step" data-study-state="${state}">${caption()}</div>
    ${controls}
  </section>`;
}

function digitSumLesson4000(trace) {
  const { n, target } = trace[0].digitSum4000View;
  const frames = [];
  trace.forEach((step, index) => {
    if (!index || step.final || [7, 9].includes(step.digitSum4000View.line))
      frames.push({ index, kind: step.final ? "result" : index ? "walk" : "predict" });
  });
  return {
    frames,
    snapToMilestones: true,
    goal: (t) =>
      t(
        `Với tối đa ${n} chữ số có tổng bằng ${target}, số lớn nhất là bao nhiêu?`,
        `What is the largest number with at most ${n} digits adding up to ${target}?`,
      ),
    board: (frame, guess, language) =>
      digitSumBoard4000(
        trace[frame.index].digitSum4000View,
        (vi, en) => (language === "vi" ? vi : en),
        frame.kind === "predict",
      ),
  };
}

function renderLargestDigitSum4000(step) {
  const v = step.digitSum4000View,
    host = $("treeView");
  if (!v || !host) return;
  const t = (vi, en) => (lang === "vi" ? vi : en);
  const examples = [
    [t("Ba chữ số", "Three digits"), 3, 20],
    [t("Đuôi 0", "Trailing zero"), 2, 9],
    [t("Vừa đủ", "Exact fit"), 5, 45],
    [t("Vượt tổng", "Overflow"), 2, 23],
  ];
  const nav = typeof pictureReplayButton === "function" && typeof steps !== "undefined";
  let controls = "";
  if (nav) {
    const next = steps.findIndex((frame, i) => i > stepIndex && frame.digitSum4000View.line === 7);
    controls =
      `<nav class="replay-controls">${pictureReplayButton(t("Chữ số tiếp →", "Next digit →"), next)}${pictureReplayButton(t("Kết quả →", "Result →"), steps.length - 1, v.final)}</nav>` +
      pictureReplayExamples(examples.map(([name]) => name));
  }
  host.innerHTML = digitSumBoard4000(v, t, false, controls);
  if (nav)
    pictureReplayBind(
      host,
      examples.map(([, n, s]) => () => {
        $("arrInput").value = n;
        $("param-s").value = s;
      }),
    );
}
