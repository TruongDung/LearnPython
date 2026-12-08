"use strict";

const KE683_TEXT = Object.freeze({
  vi: Object.freeze({
    heading: "Bật bóng · giữ k ô trống",
    garden: "VỊ TRÍ TRONG VƯỜN",
    bloomOrder: "THỨ TỰ BẬT",
    gap: "k ô trống",
    day: "NGÀY",
    best: "NGÀY SỚM NHẤT",
    result: "Kết quả",
    unlit: "chưa bật",
    lit: "ngày",
    left: "TRÁI",
    right: "PHẢI",
    bestPair: "CẶP TỐT NHẤT",
    scan: "ĐANG KIỂM TRA",
    inside: "Ở GIỮA",
    blocker: "chặn",
    candidate: "ứng viên",
    none: "—",
    final: "Xét xong",
  }),
  en: Object.freeze({
    heading: "Light bulbs · keep k slots empty",
    garden: "GARDEN POSITIONS",
    bloomOrder: "BLOOM ORDER",
    gap: "empty slots",
    day: "DAY",
    best: "EARLIEST DAY",
    result: "Result",
    unlit: "off",
    lit: "day",
    left: "LEFT",
    right: "RIGHT",
    bestPair: "BEST PAIR",
    scan: "CHECKING",
    inside: "INSIDE",
    blocker: "blocks",
    candidate: "candidate",
    none: "—",
    final: "All checked",
  }),
});

function ke683Escape(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderKEmptySlots683(step) {
  const view = step && step.kEmptySlots683View;
  if (!view || !Array.isArray(view.bulbs) || !Array.isArray(view.dayAt)) return;
  const vi = typeof lang !== "undefined" && lang === "vi";
  const text = KE683_TEXT[vi ? "vi" : "en"];
  const bulbs = view.bulbs.slice(0, 12);
  const dayAt = view.dayAt.slice(0, bulbs.length);
  const left = Number.isInteger(view.left) && view.left >= 0 && view.left < bulbs.length ? view.left : null;
  const right = Number.isInteger(view.right) && view.right >= 0 && view.right < bulbs.length ? view.right : null;
  const bestLeft = Number.isInteger(view.bestLeft) && view.bestLeft >= 0 && view.bestLeft < bulbs.length ? view.bestLeft : null;
  const bestRight = Number.isInteger(view.bestRight) && view.bestRight >= 0 && view.bestRight < bulbs.length ? view.bestRight : null;
  const pictureLeft = view.final && bestLeft !== null ? bestLeft : left;
  const pictureRight = view.final && bestRight !== null ? bestRight : right;
  const index = Number.isInteger(view.index) && view.index >= 0 && view.index < bulbs.length ? view.index : null;
  const violation = view.event === "check-interior" && view.violation === true;
  const cells = bulbs.map((_, position) => {
    const lit = dayAt[position] > 0;
    const classes = [
      "ke683-cell",
      lit ? "is-lit" : "is-off",
      position === pictureLeft ? "is-left" : "",
      position === pictureRight ? "is-right" : "",
      position === index ? "is-scan" : "",
      position === index && violation ? "is-blocker" : "",
      (view.valid === true || view.final) && (position === pictureLeft || position === pictureRight) ? "is-valid" : "",
    ].filter(Boolean).join(" ");
    const marker = position === pictureLeft ? text.left : position === pictureRight ? text.right
      : position === index ? text.inside : "";
    return `<div class="${classes}" data-position="${position + 1}" data-day="${dayAt[position]}">
      <small>${position + 1}</small><span class="ke683-bulb" aria-hidden="true">${lit ? "✦" : "○"}</span>
      <b>${lit ? `${text.day} ${dayAt[position]}` : text.unlit}</b><em>${marker || "&nbsp;"}</em>
    </div>`;
  }).join("");
  const order = bulbs.map((position, offset) => {
    const active = view.day === offset + 1;
    const lit = offset < Math.max(0, bulbs.length - dayAt.filter((day) => day === 0).length);
    return `<span class="ke683-order${lit ? " is-lit" : ""}${active ? " is-current" : ""}" data-order-day="${offset + 1}"><small>${offset + 1}</small><b>${position}</b></span>`;
  }).join("");
  const candidates = (Array.isArray(view.candidates) ? view.candidates : []).map((candidate) =>
    `<span class="ke683-candidate${candidate.day === view.answer ? " is-best" : ""}" data-candidate="${candidate.left},${candidate.right}"><small>${candidate.left + 1}↔${candidate.right + 1}</small><b>${candidate.day}</b></span>`).join("");
  const dayAtLeft = pictureLeft === null ? null : dayAt[pictureLeft];
  const dayAtRight = pictureRight === null ? null : dayAt[pictureRight];
  const noInterior = pictureLeft !== null && pictureRight !== null && pictureRight - pictureLeft === view.k + 1;
  const difference = dayAtLeft === null || dayAtRight === null ? text.none : Math.max(dayAtLeft, dayAtRight);
  const currentTitle = step.title && typeof step.title === "object" ? (vi ? step.title.vi : step.title.en) : step.title;
  const line = Number.isInteger(view.line) ? view.line : 1;
  const host = $("treeView");
  if (!host) return;

  host.innerHTML = `<section class="ke683-viz" data-line="${line}" data-event="${ke683Escape(view.event || "")}">
    <header class="ke683-head"><div><small>LEETCODE 683</small><h2>${text.heading}</h2></div><span class="ke683-k">k = ${view.k}</span></header>
    <section class="ke683-garden"><header><b>${text.garden}</b><span>${text.gap}: <strong>${view.k}</strong></span></header><div class="ke683-cells" style="--ke-count:${bulbs.length}">${cells}</div></section>
    <section class="ke683-window"><header><b>${view.final ? text.bestPair : text.scan}</b><span>${pictureLeft === null ? text.none : `L ${pictureLeft + 1}`} <i>↔</i> ${pictureRight === null ? text.none : `R ${pictureRight + 1}`}</span></header>
      <div class="ke683-math"><span>${text.day} L <b>${dayAtLeft ?? text.none}</b></span><i>↔</i><span>${text.day} R <b>${dayAtRight ?? text.none}</b></span><strong>= ${difference}</strong></div>
      <div class="ke683-verdict${view.event === "check-interior" ? violation ? " is-blocked" : " is-clear" : ""}">${index === null ? text.none : `${text.inside}: ${index + 1}`} ${view.event === "check-interior" ? violation ? `✕ ${text.blocker}` : "✓" : noInterior && pictureLeft !== null ? `✓ ${text.candidate}` : ""}</div>
    </section>
    <section class="ke683-blooms"><header><b>${text.bloomOrder}</b><span>${view.day === null ? text.none : `${text.day} ${view.day}`}</span></header><div class="ke683-order-list">${order}</div></section>
    <section class="ke683-history"><header><b>${text.best}</b><strong>${view.answer ?? "∞"}</strong></header><div class="ke683-candidates">${candidates || `<span class="ke683-none">${text.none}</span>`}</div></section>
    <footer class="ke683-foot"><span class="ke683-now" data-source-line="${line}" data-code-line="${line}" aria-current="step"><b>L${line}</b><span>${ke683Escape(currentTitle)}</span></span>${view.final ? `<span class="ke683-result"><small>${text.result}</small><b>${view.answer ?? -1}</b></span>` : ""}</footer>
    ${view.final ? `<div class="ke683-done">${text.final} · ${view.answer ?? -1}</div>` : ""}
  </section>`;
}

if (typeof ORDERED_RENDERER_REGISTRY !== "undefined"
  && Array.isArray(ORDERED_RENDERER_REGISTRY)
  && !ORDERED_RENDERER_REGISTRY.some((entry) => String(entry.render).includes("renderKEmptySlots683"))) {
  ORDERED_RENDERER_REGISTRY.unshift({
    predicate: (step) => Boolean(step.kEmptySlots683View),
    surface: "treeView",
    render: (step) => renderKEmptySlots683(step),
  });
}
