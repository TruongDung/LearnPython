"use strict";

// Shared vocabulary for state in a lesson. Diagrams may supply data-study-state
// directly. Legacy renderers use the equivalent class names below.
window.studyColors = (() => {
  const labels = {
    current: ["Đang xét", "Current"],
    correct: ["Đã xác nhận đúng", "Confirmed"],
    invalid: ["Không hợp lệ", "Invalid"],
    visited: ["Đã lưu / đã duyệt", "Saved / visited"],
    best: ["Kết quả tốt nhất", "Best result"],
  };
  const icons = {
    current: '<circle cx="8" cy="8" r="5.7"/><circle cx="8" cy="8" r="2" fill="currentColor"/>',
    correct: '<path d="M2.5 8.5 6 12l7.5-8"/>',
    invalid: '<path d="m3.5 3.5 9 9m0-9-9 9"/>',
    visited: '<path d="M3.5 2.5h9v11L8 10.2l-4.5 3.3Z"/>',
    best: '<path d="m8 1.5 2 4.1 4.5.6-3.3 3.2.8 4.5-4-2.1-4 2.1.8-4.5-3.3-3.2L6 5.6Z"/>',
  };
  function legend(vi) {
    return `<div class="state-key" role="list" aria-label="${vi?"Màu trạng thái":"State colors"}">${
      Object.entries(labels).map(([state,names])=>`<span role="listitem" data-study-state="${state}">
        <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[state]}</svg>${names[vi?0:1]}</span>`).join("")
    }</div>`;
  }

  // First match wins for combined states, e.g. a rejected candidate or a
  // confirmed palindrome which also holds the current record.
  const groups = {
    invalid: "invalid rejected reject wrong error failed fail bad false no mismatch conflict blocked pruned pruned-branch forbidden impossible unsafe out-of-bounds tp-bad",
    best: "best optimal optimum winner maximum best-path best-cell best-pair best-window best-range ff695-best ff695-maximum p5-best",
    correct: "correct confirmed valid accepted matched match found hit success pass good true yes solved kept keep checked complete tp-good lp-hit hp-checked",
    current: "current active focus cursor pointer candidate checking comparing highlighted highlight hl reader writer mid endpoint front top selected mark active-branch tp-pointer-arrow current-window left-edge right-edge lp-wall-selected gs-now",
    visited: "visited seen saved stored collected known processed settled returned recorded counted used queued done past history written updated changed painted visited-branch lp-searched lp-seen-entry lp-written tp-cell-written",
  };
  const states = new Map();
  for (const [key,words] of Object.entries(groups)) {
    for (const name of words.split(" ")) states.set(name,key);
  }
  const rank = Object.keys(groups);
  // Namespaced states (e.g. cp741-memo-current) are common in older lessons.
  // Restrict suffixes to unambiguous states, not structural names like -top.
  const suffix = /-(current|active|visited|saved|rejected|invalid|best|winner|optimal|confirmed|matched|mismatch|failed|accepted|pruned|processed|settled|queued|correct|wrong|valid|conflict)$/;
  function classify(classes) {
    let result;
    for (const name of classes) {
      const key = name.startsWith("is-") ? name.slice(3) : name;
      const state = states.get(key) || states.get(suffix.exec(key)?.[1]);
      if (state && (!result || rank.indexOf(state)<rank.indexOf(result))) result = state;
    }
    return result;
  }

  function answerState(problem,step,answer) {
    // A valid False/0 is still a correct answer. Reserve purple for optima.
    if (typeof answer === "boolean" || answer == null) return "correct";
    const best = step.vars?.some(v=>/^best(?:$|_|[A-Z])/.test(v.name?.en || v.name));
    const optimum = /\b(maximum|minimum|longest|shortest|largest|smallest|fewest|maximize|minimize)\b/i;
    return best || optimum.test(problem.title?.en) || (problem.id === 322 && answer >= 0) ? "best" : "correct";
  }

  function apply(root) {
    // Only visit the current diagram. Leave mode buttons, editor themes,
    // navigation, and input data (pixel colors, groups, signs) alone.
    for (const el of root.querySelectorAll("[class]")) {
      if (el.hasAttribute("data-study-state") && !el.hasAttribute("data-auto-state")) continue;
      const names = el.classList;
      let state = classify(names);
      if (names.contains("tree-node") && names.contains("word") && !state) state = "correct";
      if (names.contains("gl-chip") && names.contains("gold")) state = "current";
      if (names.contains("bar") && names.contains("final")) state = "correct";
      if (names.contains("dp-cell") && names.contains("path") && !state) state = "correct";
      if (names.contains("ts167-cell") && (names.contains("left") || names.contains("right")) && !state) state = "current";
      if (names.contains("ffp-cell") && names.contains("island") && Number(el.dataset.owner)>0 && !state) state = "visited";
      if (state && !el.closest("nav,.controls,.replay-examples,[role=tablist],.code-panel")) {
        el.dataset.studyState = state;
        el.dataset.autoState = "";
      } else if (el.hasAttribute("data-auto-state")) {
        delete el.dataset.studyState;
        delete el.dataset.autoState;
      }
    }
  }
  return { legend, apply, classify, answerState };
})();
