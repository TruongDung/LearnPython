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
  pictureReplayBind(host, examples.map(([, input]) => typeof input === "function" ? input : () => { $("arrInput").value = JSON.stringify(input); }));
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

function renderThreshold3763(step) {
  const v = step.threshold3763View;
  const [nums, thresholds] = step.catalogLessonView.args;
  const t = (vi, en) => lang === "vi" ? vi : en;
  const waiting = v.order.slice(v.waitingFrom);
  const [root, ...heapRest] = v.heap ?? [];
  const recent = v.picks.at(-1);
  const canEnter = index => v.step !== null && thresholds[index] <= v.step;
  const tile = (index, cls, footer) => `<span class="gn-tile ${cls}" data-index="${index}">
    <small>i=${index}</small><b>${nums[index]}</b>${footer ? `<small>${footer}</small>` : ""}
  </span>`;
  const row = (items, render) => greedyNumberTiles(greedyNumberPositions(items.length, []), i => render(items[i], i));
  const waitingTiles = row(waiting, index => tile(index,
    `${canEnter(index) ? "available" : "locked"} ${index === v.tested ? "focus" : ""}`, `${t("lượt", "turn")} ≥ ${thresholds[index]}`));
  const heapTiles = row(heapRest, index => tile(index, "picked", ""));
  const gateCheck = v.event === "gate" ? `<div class="gn-equation gn3763-gate">
    <code>${v.tested === null ? "i = n" : `${thresholds[v.tested]} ≤ ${v.step}`}</code>
    ${v.tested === null ? "" : `<b class="${v.branch ? "yes" : "no"}">${v.branch ? "✓" : "×"}</b>`}
  </div>` : "";
  const rootTile = root === undefined ? "" : tile(root,
    `top ${root === v.tested || v.event === "empty-check" ? "focus" : ""}`, "max");
  const stopped = step.final || (v.event === "empty-check" && v.branch);
  const heapBody = root === undefined ? `<span class="gn3763-empty${stopped ? " stop" : ""}">∅</span>` :
    `<div class="gn3763-root">${rootTile}</div>${heapTiles ? `<div class="gn-row replay-scroll">${heapTiles}</div>` : ""}`;
  const picks = row(v.picks, (index, i) => tile(index,
    `done ${v.event === "add" && index === recent ? "focus" : ""}`, `#${i + 1}`));
  const selected = v.popped === null ? "" :
    `<div class="gn-equation gn3763-gate"><code>${t("Vừa lấy", "Popped")}</code>${tile(v.popped, "top", "max")}</div>`;
  const addition = v.event === "add" ? `<div class="gn-equation"><code>${v.total - nums[recent]} + ${nums[recent]} = ${v.total}</code></div>` : "";
  const outcome = step.final ? `<div class="replay-result"><span>${t("Dừng · heap rỗng", "Stop · heap empty")}</span><strong>${v.total}</strong></div>` : "";
  renderGreedyNumberPicture({
    id: 3763, event: v.event, label: t("Lần lấy tiếp →", "Next pick →"), jumpTo: frame => frame.threshold3763View?.event === "pop",
    view: `<div class="replay-chain gn3763-score">
      <div class="blue"><small>${t("Lượt", "Turn")}</small><b>${v.step ?? "·"}</b></div>
      <div class="green"><small>${t("Tổng", "Total")}</small><b>${v.total ?? "·"}</b></div>
    </div>
    <div class="gn3763-flow">
      <section class="replay-card gn3763-wait">
        <header><b>${t("Chờ ngưỡng", "Waiting for threshold")}</b></header>
        <div class="gn-row replay-scroll">${waitingTiles || '<span class="gn3763-empty">∅</span>'}</div>
        ${gateCheck}
      </section>
      <span class="gn3763-arrow" aria-hidden="true"></span>
      <section class="replay-card gn3763-heap"><header><b>Max-heap</b></header>${heapBody}</section>
      <span class="gn3763-arrow" aria-hidden="true"></span>
      <section class="replay-card gn3763-picks">
        <header><b>${t("Đã cộng", "Added")}</b></header>
        <div class="gn-row replay-scroll">${picks || '<span class="gn3763-empty">∅</span>'}</div>
        ${selected}${addition}
      </section>
    </div>
    ${outcome}`,
    examples: [
      [t("Dừng giữa chừng", "Stop midway"), [[1, 10, 4, 2, 1, 6], [5, 1, 5, 5, 2, 2]]],
      [t("Chưa ô nào mở", "Nothing unlocked"), [[4, 1, 5, 2, 3], [3, 3, 2, 3, 3]]],
      [t("Lấy hết", "Pick all"), [[2, 6, 10, 13], [2, 1, 1, 1]]],
      [t("Hai số bằng nhau", "Tied values"), [[5, 5, 11, 4], [1, 1, 3, 4]]],
    ],
  });
}

function renderBinarySwaps3781(step) {
  const v = step.binarySwap3781View;
  const [nums, s] = step.catalogLessonView.args;
  const t = (vi, en) => lang === "vi" ? vi : en;
  const active = !["exhausted", "result"].includes(v.event) ? v.i : -1;
  const chosen = new Set(v.chosen);
  const last = v.chosen.at(-1);
  const [root, ...rest] = v.heap;
  const positions = step.final ? nums.map((_, i) => i) :
    greedyNumberPositions(nums.length, [active - 1, active, active + 1, root, last, v.taking ?? -1]);
  const slots = greedyNumberTiles(positions, i => {
    const status = [
      active === i ? "current" : "",
      i <= v.i ? "prefix" : "",
      chosen.has(i) ? "chosen" : "",
    ].join(" ");
    return `<div class="bs3781-column ${status}" data-index="${i}">
      <small>${i}</small><b class="bs3781-number">${nums[i]}</b><span class="bs3781-bit ${s[i] === "1" ? "one" : ""}">${s[i]}</span>
      ${step.final ? `<span class="bs3781-bit new ${chosen.has(i) ? "one" : ""}">${v.finalBits[i]}</span>` : ""}
    </div>`;
  });
  const tile = (i, cls = "") => `<span class="gn-tile ${cls}" data-index="${i}"><small>i=${i}</small><b>${nums[i]}</b></span>`;
  const heapTiles = greedyNumberTiles(greedyNumberPositions(rest.length, []), i => tile(rest[i], "picked"));
  const rootTile = root === undefined ? "∅" : tile(root, "bs3781-top");
  const score = v.score ?? "·";
  const math = v.event === "check" ? `<div class="gn-equation"><code>${v.bit} ${v.branch ? "= 1" : "≠ 1"}</code>
    <b class="${v.branch ? "yes" : ""}">${v.branch ? t("Lấy max", "Take max") : t("Giữ heap", "Keep heap")}</b></div>` :
    v.event === "add" ? `<div class="gn-equation"><code>${score - nums[last]} + ${nums[last]} = ${score}</code></div>` : "";
  const picked = greedyNumberTiles(greedyNumberPositions(v.chosen.length, []), i => tile(v.chosen[i], "bs3781-done"));
  const taking = v.taking === null ? "" : `<div class="gn-equation"><code>${t("Vừa lấy", "Popped")}</code>${tile(v.taking, "bs3781-top")}</div>`;
  renderGreedyNumberPicture({
    id: 3781, event: v.event, label: t("Lần chọn tiếp →", "Next pick →"),
    jumpTo: frame => frame.binarySwap3781View?.event === "take",
    view: `<div class="bs3781-summary">
      <div class="gn-equation"><code>01</code><span>→</span><b>10</b></div>
      <div class="replay-chain"><div class="green"><small>${t("Điểm", "Score")}</small><b>${score}</b></div></div>
    </div>
    <section class="replay-card bs3781-array">
      <div class="bs3781-labels" aria-hidden="true"><small>i</small><b>nums</b><span>s</span>
      ${step.final ? `<span>${t("Tối ưu", "Best")}</span>` : ""}</div>
      <div class="bs3781-grid replay-scroll">${slots}</div>
    </section>
    <div class="bs3781-detail">
      <section class="replay-card"><header><b>Max-heap</b></header>
        <div class="gn-row replay-scroll">${rootTile}${heapTiles}</div>${v.event === "check" ? math : ""}</section>
      <section class="replay-card"><header><b>${t("Đã chọn", "Selected")}</b></header>
        <div class="gn-row replay-scroll">${picked || "∅"}</div>${taking}${v.event === "add" ? math : ""}</section>
    </div>
    ${step.final ? `<div class="replay-result bs3781-result"><code>${v.finalBits}</code><strong>${score}</strong></div>` : ""}`,
    examples: [
      [t("Dời hai bit 1", "Move two ones"), [[2, 1, 5, 2, 3], "01010"]],
      [t("Không đi sang phải", "Cannot move right"), [[1, 2, 100, 90], "1000"]],
      [t("Điểm bằng nhau", "Tied points"), [[5, 5, 5, 1], "0011"]],
      [t("Toàn bit 0", "All zeros"), [[4, 7, 2, 9], "0000"]],
    ],
  });
}
