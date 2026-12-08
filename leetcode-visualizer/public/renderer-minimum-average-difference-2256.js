"use strict";

const MA2256_COPY = Object.freeze({
  vi: Object.freeze({
    heading: "Hai trung bình → độ lệch",
    left: "TRÁI · gồm i",
    right: "PHẢI",
    average: "TB nguyên",
    difference: "ĐỘ LỆCH",
    candidate: "Các vị trí đã thử",
    best: "NHỎ NHẤT",
    answer: "ĐÁP ÁN",
    empty: "—",
    result: "Đã xét mọi vị trí",
  }),
  en: Object.freeze({
    heading: "Two averages → difference",
    left: "LEFT · includes i",
    right: "RIGHT",
    average: "FLOOR AVG",
    difference: "DIFFERENCE",
    candidate: "Checked indices",
    best: "MINIMUM",
    answer: "ANSWER",
    empty: "—",
    result: "Every index checked",
  }),
});

function ma2256Escape(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function ma2256RenderNumber(value, empty) {
  return value === null || value === undefined ? empty : ma2256Escape(value);
}

function renderMinimumAverageDifference2256View(step) {
  const raw = step && step.minAvgDiff2256View;
  if (!raw || !Array.isArray(raw.nums)) return;
  const nums = raw.nums.filter((value) => Number.isSafeInteger(value)).slice(0, 12);
  if (!nums.length) return;
  const vi = typeof lang !== "undefined" && lang === "vi";
  const copy = MA2256_COPY[vi ? "vi" : "en"];
  const i = Number.isSafeInteger(raw.i) && raw.i >= 0 && raw.i < nums.length ? raw.i : null;
  const line = Number.isSafeInteger(raw.line) && raw.line > 0 ? raw.line : 1;
  const cells = nums.map((value, index) => {
    const side = i === null ? "" : index < i ? " is-left" : index === i ? " is-current" : " is-right";
    return `<div class="ma2256-cell${side}" data-index="${index}"><small>${index}</small><b>${value}</b></div>`;
  }).join("");
  const leftCount = i === null ? null : i + 1;
  const rightCount = i === null ? null : nums.length - i - 1;
  const left = `<article class="ma2256-formula is-left"><small>${copy.left}</small><div class="ma2256-equation"><b>${ma2256RenderNumber(raw.prefix, copy.empty)}</b><i>÷ ${ma2256RenderNumber(leftCount, copy.empty)}</i><strong>${ma2256RenderNumber(raw.leftAvg, copy.empty)}</strong></div><em>${copy.average}</em></article>`;
  const right = `<article class="ma2256-formula is-right"><small>${copy.right}</small><div class="ma2256-equation"><b>${ma2256RenderNumber(raw.rightSum, copy.empty)}</b><i>÷ ${ma2256RenderNumber(rightCount, copy.empty)}</i><strong>${ma2256RenderNumber(raw.rightAvg, copy.empty)}</strong></div><em>${copy.average}</em></article>`;
  const candidates = Array.isArray(raw.candidates) ? raw.candidates.slice(0, nums.length) : [];
  const history = candidates.map((candidate) => {
    const index = Number.isSafeInteger(candidate.i) ? candidate.i : -1;
    const accepted = candidate.accepted === true ? " is-best" : candidate.accepted === false ? " is-skipped" : "";
    return `<span class="ma2256-candidate${accepted}${index === i ? " is-active" : ""}" data-candidate="${index}"><small>${index}</small><b>${ma2256Escape(candidate.diff)}</b></span>`;
  }).join("");
  const condition = typeof raw.condition === "boolean"
    ? `<span class="ma2256-check ${raw.condition ? "is-true" : "is-false"}">${raw.condition ? "✓" : "×"}</span>` : "";
  const best = raw.best === undefined ? copy.empty : ma2256Escape(raw.best);
  const answer = raw.ans === undefined || raw.ans === null ? copy.empty : ma2256Escape(raw.ans);
  const nowText = step.title && typeof step.title === "object"
    ? (vi ? step.title.vi : step.title.en)
    : step.title;
  const final = raw.final === true || step.final === true;

  const host = document.getElementById("treeView");
  if (!host) return;
  host.innerHTML = `<section class="ma2256-viz" data-line="${line}" data-event="${ma2256Escape(raw.event || "")}">
    <header class="ma2256-head"><div><small>LEETCODE 2256</small><h2>${copy.heading}</h2></div><span class="ma2256-position">${i === null ? copy.empty : `i = ${i}`}</span></header>
    <div class="ma2256-array" role="img" aria-label="${ma2256Escape(nums.join(", "))}"><div class="ma2256-cells" style="--ma-count:${nums.length}">${cells}</div></div>
    <div class="ma2256-sides">${left}<div class="ma2256-compare"><span>${copy.difference}</span><b>${ma2256RenderNumber(raw.diff, copy.empty)}</b>${condition}</div>${right}</div>
    <section class="ma2256-history"><header><b>${copy.candidate}</b><span>${copy.best} <strong>${best}</strong></span></header><div class="ma2256-candidates">${history || `<span class="ma2256-empty">${copy.empty}</span>`}</div></section>
    <footer class="ma2256-foot"><span class="ma2256-now" data-source-line="${line}" data-code-line="${line}" aria-current="step"><b>L${line}</b><span>${ma2256Escape(nowText)}</span></span>${final ? `<span class="ma2256-answer"><small>${copy.answer}</small><b>${answer}</b></span>` : ""}</footer>
    ${final ? `<div class="ma2256-result">${copy.result} · i = ${answer}</div>` : ""}
  </section>`;
}
