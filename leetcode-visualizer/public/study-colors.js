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
    invalid: "invalid rejected reject wrong error failed fail bad false no mismatch conflict blocked pruned pruned-branch forbidden impossible unsafe out-of-bounds tp-bad eliminated infeasible discarded expired out-of-range",
    best: "best optimal optimum winner maximum best-path best-cell best-pair best-window best-range ff695-best ff695-maximum p5-best best-so-far best-answer best-result best-span best-root best-subtree o964-result",
    correct: "correct confirmed valid accepted matched match found hit success pass good true yes solved kept keep checked complete tp-good lp-hit hp-checked chosen picked legal eligible feasible in-chain hp-state-success",
    current: "current active focus cursor pointer candidate checking comparing highlighted highlight hl reader writer mid endpoint front top selected mark active-branch tp-pointer-arrow current-window left-edge right-edge lp-wall-selected gs-now cur hot read probe cl-source tr-source tp-debug pd-source source-focus target-focus new-pick walker-a walker-b eof-cursor in-window working replay-hot swp-cursor br-bit-remove br-bit-carry o964-line r818-effect rf-step",
    visited: "visited seen saved stored collected known processed settled returned recorded counted used queued done past history written updated changed painted visited-branch lp-searched lp-seen-entry lp-written tp-cell-written explored discovered skipped cached consumed touched placed enqueued eof-filled",
  };
  // Only use bare names shared by renderers with the same meaning. For
  // example, "target" can also be a constant input or a destination node.
  const states = new Map();
  for (const [key,words] of Object.entries(groups)) {
    for (const name of words.split(" ")) states.set(name,key);
  }
  const rank = Object.keys(groups);
  // Namespaced states (e.g. cp741-memo-current) are common in older lessons.
  // Restrict suffixes to unambiguous states, not structural names like -top.
  const suffix = /-(current|active|visited|saved|rejected|invalid|best|winner|optimal|confirmed|matched|mismatch|failed|accepted|pruned|processed|settled|queued|correct|wrong|valid|conflict|explored|cached|chosen|discarded|cursor)$/;
  function classify(classes) {
    let result;
    for (const name of classes) {
      if (name.startsWith("phase-")) continue;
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
    // Some titles (e.g. Coin Change, Race Car) do not say "minimum".
    const implicit = [322, 621, 818, 939, 947, 964, 1926, 3171].includes(problem.id);
    if (implicit && answer === -1) return "correct";
    return best || optimum.test(problem.title?.en) || implicit ? "best" : "correct";
  }

  // These legacy names are local to a diagram. A color used to identify a
  // group or the value of a pixel must never become a state by itself.
  const scopedStates = {
    invalid: [
      ".ap-char.duplicate,.stu-cell.broken,.np-knight-move.outside,.cp741-picture-cell.thorn",
      ".rot1886-cell.different,.rot1886-angle.different,.dz1089-slot.dropped",
    ].join(","),
    best: [
      ".md1855-axis-cell.distance,.fh2078-scan-viz .fh2078-house:is(.endpoint,.between) .fh2078-road",
      ".si3946-total,.si3946-dp-cell.answer,.sc621-frequency.max",
      ".sor3171-result strong[data-best]:not([data-best=pending]),.pc-cell.violet,.pc-cell.purple",
    ].join(","),
    correct: [
      ".va2097-edge.closed,.replay-arrow.green,.tl-mapping.green,.rot1886-cell.same,.rot1886-angle.same",
      ".np-knight-move.inside,.stu-cell.student,.wf-chart.ranked .wf-row,.replay-cell.green",
      ".replay-chain .green,.pc-cell.green,.tl-node.green,.tl-chip.green,.tl-edge.green,.tl-cell.green",
      ".tl-card.green,.vw2063 .gain,.ap2262 .gain",
    ].join(","),
    current: [
      ".p118-cell.target,.b338-term.target,.b338-card.target,.tri1137-term.target,.tri1137-pool.target",
      ".np-square.origin,.cm1728-cell.actor,.sor3171-number.right,.replay-cell.gold,.replay-chain .gold",
      ".pc-cell.gold,.tl-node.amber,.tl-chip.amber,.tl-cell.amber,.tl-edge.amber,.gs-bar.gold",
      ".gs-cell.is-range,.vw2063 .check,.ap2262 .check,.vw2063 .last,.ap2262 .last",
      ".br-operation:not(.br-operation-idle)",
    ].join(","),
    visited: [
      ".replay-arrow.blue,.tl-mapping.blue,.p118-cell:not(.pending),.b338-term:not(.future)",
      ".tri1137-term:not(.future),.wf-row,.wf-stream .wf-token,.sc621-slot:not(.idle),.mes2178-stone.is-new",
      ".sor3171-number.inside,.replay-cell.blue,.replay-chain .blue,.pc-cell.blue,.tl-node.blue",
      ".tl-chip.blue,.tl-edge.blue,.tl-cell.blue,.gs-bar.blue,.vw2063 b.new,.ap2262 b.new,.ap2262 .prev",
    ].join(","),
  };
  function apply(root, problem = {}, step = {}, answer) {
    const result = answerState(problem,step,answer);
    // Only visit the current diagram. Leave mode buttons, editor themes,
    // navigation, and input data (pixel colors, groups, signs) alone.
    for (const el of root.querySelectorAll("[class],[aria-current=step],[data-best],[data-auto-state]")) {
      if (el.hasAttribute("data-study-state") && !el.hasAttribute("data-auto-state")) continue;
      const names = el.classList;
      let state = classify(names);
      if (el.matches) {
        if (el.matches(".cl-result,.mp-final,.swp-result,.rf-result,.replay-result,.vw-math.new,.ap2262 .ap-math.new")) state = result;
        else if (el.matches("[aria-current=step]")) state = "current";
        else if (!state) state = rank.find(key => el.matches(scopedStates[key]));
      }
      if (names.contains("tree-node") && names.contains("word") && !state) state = "correct";
      if (names.contains("gl-chip") && names.contains("gold")) state = "current";
      if (names.contains("bar") && names.contains("final")) state = "correct";
      if (names.contains("mp-tile") && names.contains("plus") && [60,166].includes(problem.id)) state = "visited";
      if (!state && (names.contains("route") || names.contains("is-answer") || names.contains("hp-state-answer"))) {
        state = step.final ? result : "current";
      }
      if (names.contains("tree-node") && problem.id === 767 && !state) state = "visited";
      if (names.contains("pb-block-chain") && problem.id === 2745) state = step.final ? "best" : "visited";
      if (names.contains("swp-now") && !step.final) state = "current";
      if (names.contains("dp-cell") && names.contains("path") && !state) state = "correct";
      if (names.contains("ts167-cell") && (names.contains("left") || names.contains("right")) && !state) state = "current";
      if (names.contains("ffp-cell") && names.contains("island") && Number(el.dataset.owner)>0 && !state) state = "visited";
      if (state && !el.closest("nav,.controls,.replay-examples,[role=tablist],.code-panel,.cl-legend")) {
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
