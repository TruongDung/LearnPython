"use strict";

function renderGreedyNumberPicture({ id, event, label, jumpTo, view, examples }) {
  const t = (vi, en) => lang === "vi" ? vi : en;
  const host = $("treeView");
  const jump = steps.findIndex((frame, i) => i > stepIndex && jumpTo(frame));
  host.innerHTML = `<section class="lookup-replay gn-viz" data-lesson="${id}" data-event="${event}">
    <nav class="replay-controls" aria-label="${t("Điều khiển minh họa", "Replay controls")}">
      ${pictureReplayButton(label, jump)}
      ${pictureReplayButton(t("Kết quả →", "Result →"), steps.length - 1, stepIndex === steps.length - 1)}
    </nav>
    ${view}
    ${pictureReplayExamples(examples.map(([name]) => name))}
  </section>`;
  pictureReplayBind(host, examples.map(([, input]) => () => { $("arrInput").value = JSON.stringify(input); }));
}

function greedyNumberPositions(length, around) {
  if (length <= 16) return Array.from({ length }, (_, i) => i);
  return [...new Set([0, 1, ...around, length - 2, length - 1])]
    .filter(i => i >= 0 && i < length).sort((a, b) => a - b);
}

function greedyNumberTiles(indices, render) {
  return indices.map((i, pos) => (pos && i - indices[pos - 1] > 1 ? "<i>…</i>" : "") + render(i)).join("");
}

function renderExpression3745(step) {
  const { event, index, indices, values, branch } = step.expression3745View;
  const [nums] = step.catalogLessonView.args;
  const t = (vi, en) => lang === "vi" ? vi : en;
  const [a, b, c] = values;
  const slots = ["a", "b", "c"];
  const shown = greedyNumberPositions(nums.length, [index - 1, index, index + 1, ...indices]);
  const tiles = greedyNumberTiles(shown, i => {
    const roles = slots.filter((_, j) => indices[j] === i);
    return `<span class="gn-tile ${roles.length ? "picked" : ""} ${i === index ? "focus" : ""}"><b>${nums[i]}</b><small>${i}</small>
      ${roles.length ? `<code>${roles.join(" / ")}</code>` : ""}</span>`;
  });
  const slot = (name, value, i, highlight) => `<div class="${highlight ? "gold" : i === 2 ? "blue" : "green"}">
    <small>${name} · ${i === 2 ? t("nhỏ nhất", "minimum") : t("lớn nhất", "maximum")}</small>
    <b>${value ?? "·"}</b>${indices[i] >= 0 ? `<small>nums[${indices[i]}]</small>` : ""}
  </div>`;
  const compare = event === "check-min" ? [c, "&lt;", "∞"] : event === "check-first" ? [a, "≥", "−∞"] :
    event === "check-second" ? [b, "&gt;", "−∞"] : null;
  const comparison = compare ? `<div class="gn-equation"><code>${nums[index]} ${compare[1]} ${compare[0] ?? compare[2]}</code>
    <b class="${branch ? "yes" : "no"}">${branch ? "✓" : "×"}</b></div>` : "";
  const result = step.final ? `<div class="replay-result">${a} + (${b}) − (${c}) = ${step.catalogLessonView.result}</div>` : "";
  renderGreedyNumberPicture({
    id: 3745, event, label: t("Ô tiếp →", "Next value →"), jumpTo: frame => frame.expression3745View?.event === "read",
    view: `<section class="replay-card"><header><b>nums</b></header><div class="gn-row replay-scroll">${tiles}</div>${comparison}</section>
      <div class="replay-chain gn-slots">${slot("a", a, 0, event === "set-first")}
      <span>+</span>${slot("b", b, 1, event === "set-first" || event === "set-second")}
      <span>−</span>${slot("c", c, 2, event === "set-min")}</div>${result}`,
    examples: [
      [t("Ví dụ", "Example"), [[1, 4, 2, 5]]],
      [t("Số âm", "Negative values"), [[-7, -2, -6, -3]]],
      [t("Đồng hạng", "Tied values"), [[5, 5, 5]]],
    ],
  });
}

function renderNegation3752(step) {
  const { event, value, total, need, reduction, branch } = step.negation3752View;
  const [n, target] = step.catalogLessonView.args;
  const t = (vi, en) => lang === "vi" ? vi : en;
  const negated = new Set(steps.slice(0, stepIndex + 1)
    .filter(frame => frame.negation3752View?.event === "negate").map(frame => frame.negation3752View.value));
  const cursor = value === null ? -1 : n - value;
  const shown = greedyNumberPositions(n, [cursor - 1, cursor, cursor + 1]);
  const tiles = greedyNumberTiles(shown, i => {
    const k = n - i;
    return `<span class="gn-tile ${negated.has(k) ? "negative" : ""} ${i === cursor ? "focus" : ""}">
      <b>${negated.has(k) ? "−" : "+"}${k}</b></span>`;
  });
  const row = `<section class="replay-card"><header><b>${t("Lớn → nhỏ", "Largest → smallest")}</b></header>
    <div class="gn-row replay-scroll">${tiles}</div></section>`;
  const formulas = {
    range: `|${target}| ≤ ${total}`,
    parity: `(${total} − (${target})) % 2 = 0`,
    need: `(${total} − (${target})) ÷ 2 = ${need}`,
    fit: `${value} ≤ ${need}`,
    negate: `+${value} → −${value}`,
    subtract: `${need + value} − ${value} = ${need}`,
  };
  const checking = ["range", "parity", "fit"].includes(event);
  const passes = event === "fit" ? branch : !branch;
  const equation = formulas[event] ? `<div class="gn-equation"><code>${formulas[event]}</code>
    ${checking ? `<b class="${passes ? "yes" : "no"}">${passes ? "✓" : "×"}</b>` : ""}</div>` : "";
  let result = "";
  if (step.final) {
    const answer = step.catalogLessonView.result;
    if (answer.length) {
      const sorted = greedyNumberTiles(greedyNumberPositions(answer.length, [2, 3, 4]), i =>
        `<span class="gn-tile ${answer[i] < 0 ? "negative" : ""}"><b>${answer[i]}</b></span>`);
      result = `<section class="replay-card gn-answer"><header><b>${t("Đáp án", "Answer")}</b><code>Σ = ${target}</code></header>
        <div class="gn-row replay-scroll">${sorted}</div></section>`;
    } else {
      result = `<div class="replay-result gn-fail">[] · ${event === "out-of-range"
        ? t("target ngoài khoảng", "Target out of range") : t("Độ chênh lẻ", "Odd difference")}</div>`;
    }
  }
  renderGreedyNumberPicture({
    id: 3752, event, label: t("Đổi dấu tiếp →", "Next sign flip →"), jumpTo: frame => frame.negation3752View?.event === "negate",
    view: `<div class="replay-chain gn-slots">
      <div class="blue"><small>Σ</small><b>${total === null ? "·" : total - reduction}</b></div>
      <div class="gold"><small>need</small><b>${need ?? "·"}</b></div>
      <div class="green"><small>target</small><b>${target}</b></div>
    </div>${row}${equation}${result}`,
    examples: [
      [t("Ví dụ", "Example"), [3, 0]],
      [t("Nhiều lần đổi", "Multiple flips"), [6, -3]],
      [t("Sai tính chẵn lẻ", "Wrong parity"), [3, 1]],
      [t("Ngoài khoảng", "Out of range"), [3, 8]],
    ],
  });
}
