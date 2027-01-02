"use strict";

// Prefer actual changes over loop bookkeeping. Keep the first and last states,
// then choose one representative update per interval in chronological order.
function learnFrames(trace) {
  const frames = [{ kind: "predict", index: 0 }];
  const count = Math.min(6, trace.length - 1);
  for (let i = 0; i < count; i++) {
    const from = Math.floor(i * (trace.length - 1) / count);
    const end = Math.floor((i + 1) * (trace.length - 1) / count);
    let index = from;
    let best = -1;
    for (let j = from; i > 0 && j < end; j++) {
      const change = learnChange(trace[j - 1], trace[j]);
      const score = change?.score ?? 0;
      if (score > best) {
        index = j;
        best = score;
      }
    }
    frames.push({ kind: "walk", index });
  }
  frames.push({ kind: "result", index: trace.length - 1 });
  return frames;
}

function learnChange(before, after) {
  if (!Array.isArray(before?.vars) || !Array.isArray(after?.vars)) return null;
  const previous = new Map(before.vars.map(item => [item.name, item.value]));
  let best = null;
  for (const { name, value } of after.vars) {
    if (!previous.has(name)) continue;
    let a = previous.get(name);
    let b = value;
    let key = name;
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) {
        key = `len(${name})`;
        a = a.length;
        b = b.length;
      } else {
        // Identify a changed cell in a flat array or small DP table.
        for (let depth = 0; depth < 2 && Array.isArray(a) && Array.isArray(b); depth++) {
          const ix = b.findIndex((item, k) => item !== a[k] &&
            (!Array.isArray(item) || item.some((v, c) => v !== a[k]?.[c])));
          if (ix < 0) break;
          key += `[${ix}]`;
          a = a[ix];
          b = b[ix];
        }
      }
    }
    if (a === b || [a,b].some(v => v == null || typeof v === "object" || String(v).length > 28)) continue;
    const score = /^(ans|answer|best|count|res|result|dp|min|max|total|sum|profit|distance|islands|ways)/i.test(name)
      ? 4 : key !== name ? 3 : /^[ijkrcxy]$/.test(name) ? 1 : 2;
    if (!best || best.score < score) best = { key, a, b, score };
  }
  return best;
}

window.learnMode = (() => {
  const panel = $("vizPanel");
  const header = document.createElement("div");
  const footer = document.createElement("div");
  header.className = footer.className = "learn-ui";
  header.id = "learnHeader";
  footer.id = "learnFooter";
  header.hidden = footer.hidden = true;
  panel.prepend(header);
  panel.append(footer);

  const tr = (vi, en) => lang === "vi" ? vi : en;
  const esc = escapeHtml;
  const fmt = value => typeof value === "string" ? value : JSON.stringify(value) ?? "—";
  const icons = {
    catalog: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    learn: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
    debug: "M8 7h8a2 2 0 0 1 2 2v6a6 6 0 0 1-12 0V9a2 2 0 0 1 2-2ZM9 7V5a3 3 0 0 1 6 0v2M3 6l3 3m12 0 3-3M2 13h4m12 0h4M3 20l4-3m10 0 4 3M12 13v8",
    theme: "M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9ZM12 3a9 9 0 0 0 0 18Z",
    code: "m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
    next: "M4 12h16m-7-7 7 7-7 7",
    prev: "M20 12H4m7-7-7 7 7 7",
    reset: "M3 10a9 9 0 1 1 2 8M3 4v6h6",
    edit: "M4 20l4-1L21 6l-3-3L5 16zM14 7l3 3",
  };
  const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
  let run;
  let mode = "learn";
  let position = 0;
  let guess;
  let showCode = false;

  function start(input, params) {
    run?.practice?.stop();
    const defaultMode = window.roadmap?.defaultMode ?? "learn";
    const fresh = run?.id !== problemData.id || run.defaultMode !== defaultMode;
    if (fresh) mode = defaultMode;
    const twoSumSteps = problemData.id === 1 && typeof twoSumFrames === "function" && twoSumFrames(steps);
    const twoSum = Boolean(twoSumSteps?.length);
    const islands = steps[0]?.floodPicturesView?.id === 200 && typeof islandsLesson === "function"
      ? islandsLesson(steps) : null;
    const signal = problemData.id === 3894 && window.traffic3894;
    const lessons = {
      285: steps[0]?.inorderSuccessor285View && window.successor285Lesson,
      352: steps[0]?.dataStream352View && window.stream352Lesson,
      367: steps[0]?.sqrtBinaryView && window.square367Lesson,
      374: steps[0]?.guessNumber374View && window.guessNumber374Lesson,
      375: steps[0]?.guessCost375View && window.guessCost375Lesson,
      378: steps[0]?.pictureStudyView && window.matrix378Lesson,
      715: steps[0]?.rangeModuleView && window.range715Lesson,
      719: steps[0]?.catalogLessonView && window.distance719Lesson,
      729: steps[0]?.calendar729View && window.calendar729Lesson,
      744: steps[0]?.catalogLessonView && window.letter744Lesson,
      754: steps[0]?.catalogLessonView && window.reach754Lesson,
      774: steps[0]?.catalogLessonView && window.gas774Lesson,
      778: steps[0]?.swimDijkstra778View && window.swim778Lesson,
      875: steps[0]?.koko875View && window.koko875Lesson,
      1796: steps[0]?.catalogLessonView && window.secondDigit1796Lesson,
      852: steps[0]?.catalogLessonView && window.mountain852Lesson,
      826: steps[0]?.catalogLessonView && window.assign826Lesson,
      793: steps[0]?.catalogLessonView && window.factorial793Lesson,
      792: steps[0]?.matchSubseq792View && window.match792Lesson,
      786: steps[0]?.catalogLessonView && window.fraction786Lesson,
      4000: steps[0]?.digitSum4000View && window.digitSumLesson4000,
      207: steps[0]?.courseSchedule207View && window.graphStudio?.lesson,
      210: steps[0]?.topoView && window.topoGraphs?.lesson,
      269: steps[0]?.topoView && window.topoGraphs?.lesson,
      310: steps[0]?.floodBatchView && window.topoGraphs?.lesson,
      444: steps[0]?.topoView && window.topoGraphs?.lesson,
      228: steps[0]?.sweepStudyView && window.summaryRanges228?.lesson,
      460: steps[0]?.lfuCacheView && window.lfu460?.lesson,
      465: window.searchPictures?.accounts,
      488: window.searchPictures?.zuma,
      402: steps[0]?.removeKDigits402View && window.removeKDigitsLesson,
      133: steps[0]?.clone133View && window.graphStudio?.lesson,
      913: steps[0]?.hardProblemView?.catMouse913 && window.graphStudio?.lesson,
      1059: steps[0]?.allPathsDestination1059View && window.graphStudio?.lesson,
      1136: steps[0]?.topologyLessonView && window.graphStudio?.lesson,
      1203: steps[0]?.sortItemsGroups1203View && window.graphStudio?.lesson,
      1245: steps[0]?.diameter1245View && window.graphStudio?.lesson,
      1462: steps[0]?.course1462View && window.graphStudio?.lesson,
      1591: steps[0]?.strangePrinterII1591View && window.graphStudio?.lesson,
      631: steps[0]?.excel631View && window.excel631?.lesson,
      732: steps[0]?.calendarThreeView && window.calendar732?.lesson,
      759: steps[0]?.sweepStudyView && window.schedulePictures?.lesson,
      1229: steps[0]?.sweepStudyView && window.schedulePictures?.lesson,
      810: window.xorGame810?.lesson,
      851: steps[0]?.journeyView && window.loudRich851?.lesson,
      847: steps[0]?.visitAll847View && window.visitAllLesson,
      1109: steps[0]?.sweepStudyView && window.flightBookings1109?.lesson,
      1288: steps[0]?.covered1288View && window.coveredIntervals1288?.lesson,
      994: steps[0]?.rottingOrangesView && window.orangesLesson,
      1943: steps[0]?.sweepStudyView && window.painting1943?.lesson,
      2056: window.chess2056?.lesson,
      2530: steps[0]?.score2530View && window.score2530?.lesson,
      2330: steps[0]?.mirror2330View && window.mirror2330?.lesson,
      3066: steps[0]?.merge3066View && window.merge3066?.lesson,
      3035: steps[0]?.pairs3035View && window.pairs3035?.lesson,
      3055: steps[0]?.fraud3055View && window.fraud3055?.lesson,
      2208: steps[0]?.halve2208View && window.halve2208?.lesson,
      4041: window.subsetSum4041?.lesson,
      3964: window.roadLights3964?.lesson,
      4069: window.tradingSubsequence?.lesson,
      4110: window.tradingSubsequence?.lesson,
      9012: window.vending9012?.lesson,
      9013: steps[0]?.square9013View && window.square9013?.lesson,
      9014: steps[0]?.loyal9014View && window.loyal9014?.lesson,
    };
    const picture = window.lessonScenes?.supports(problemData.id,steps[0])
      ? window.lessonScenes.lesson(steps,problemData.id) : lessons[problemData.id]?.(steps);
    run = { id: problemData.id, defaultMode, trace: steps, input, inputText:$("arrInput").value, params, twoSum, islands, signal, picture,
      custom: twoSum || Boolean(islands || signal || picture),
      model: learnInputs(problemData, input, params, steps[0]?.catalogLessonView),
      frames: twoSum ? twoSumSteps : (islands || picture)?.frames.slice() ?? learnFrames(steps) };
    position = 0;
    guess = undefined;
    showCode = false;
    const saved = window.roadmap?.restore(run.id);
    if (saved) {
      // Keep the last tab on resume unless the learner changed their profile.
      // Older progress records predate profiles and used Learn as the default.
      if ((saved.defaultMode ?? "learn") === defaultMode) mode = saved.mode;
      stepIndex = Math.min(saved.index, steps.length - 1);
      if (run.frames[saved.position]?.index === stepIndex) position = saved.position;
    }
    if (mode === "debug" && (fresh || saved || defaultMode === "debug")) setCodeSnippetBlurred(false);
  }

  function toolbar() {
    const catalog = tr("Chọn bài khác", "Choose another problem");
    return `<div class="ts-toolbar">
      <button data-action="catalog" title="${catalog}" aria-label="${catalog}">${icon("catalog")}</button>
      <strong><span>#${problemData.id}</span> ${esc(pick(problemData.title))}</strong>
      <div class="ts-switch" role="group" aria-label="${tr("Chế độ học", "Study mode")}">
        <button data-action="learn" aria-pressed="${mode === "learn"}">${icon("learn")} Learn</button>
        <button data-action="debug" aria-pressed="${mode === "debug"}">${icon("debug")} Debug</button>
        <button data-action="practice" aria-pressed="${mode === "practice"}">${icon("code")} Practice</button>
      </div>
      <button data-action="theme" aria-label="${tr("Đổi sáng tối", "Toggle theme")}">${icon("theme")}</button>
    </div><div class="study-links">${window.studyTools?.links() || ""}
      ${window.roadmap?.lessonControls(run.id) || ""}</div>
      ${window.studyColors?.legend(lang === "vi") || ""}`;
  }

  function question() {
    return learnQuestion(problemData, run.model, answerValue, tr);
  }

  function predict() {
    const quiz = question();
    const { prompt, options, expected } = quiz;
    const correct = guess === expected;
    let feedback = guess === undefined ? tr("Chọn một đáp án để thử.", "Pick an answer to try.")
      : correct ? tr("Đúng rồi! Cùng xem vì sao.", "Correct! Let’s see why.")
        : tr("Chưa đúng. Thử lại hoặc xem cách làm.", "Try again or see how it works.");
    if (guess !== undefined && !correct && quiz.numeric && Number.isFinite(Number(guess))) {
      feedback = Number(guess) < Number(expected)
        ? tr("Nhỏ quá. Thử số lớn hơn nhé.", "Too small. Try a larger number.")
        : tr("Lớn quá. Thử số nhỏ hơn nhé.", "Too large. Try a smaller number.");
    }
    const optionText = n => n === "true" ? tr("Có", "Yes") : n === "false" ? tr("Không", "No") : esc(n);
    return `<div class="ts-board">
      <h2 aria-live="polite">${esc(prompt)}</h2>
      ${learnDiagram(run.model, quiz, tr, esc)}
      <div class="ts-choices">${options.map((n,i) => `<button data-action="guess" data-value="${i}"
        aria-pressed="${guess === n}" class="${guess === n ? (correct ? "good" : "wrong") : ""}">${optionText(n)}</button>`).join("")}</div>
      <div role="status" class="ts-feedback ${correct ? "good" : guess === undefined ? "" : "wrong"}">${feedback}</div>
    </div>`;
  }

  function content(frame, step, guide) {
    if (run.picture) return run.picture.board(frame,guess,lang);
    if (run.signal) return run.signal.board(step.catalogLessonView, lang, frame.kind, guess, answerValue);
    if (run.islands) return run.islands.board(frame, guess, tr);
    if (run.twoSum) return twoSumBoard(frame, guess, tr);
    if (frame.kind === "predict") return predict();
    if (frame.kind === "result") {
      const { expected, unit } = question();
      return `${steps.length === 1 ? `<div class="lm-summary">${esc(guide.idea)}</div>` : ""}
        <div class="lm-result" role="status" data-study-state="${window.studyColors?.answerState(problemData,step,answerValue) || "correct"}"><strong>${tr("Kết quả", "Result")}</strong>
        <code>${esc(fmt(answerValue) || '""')}</code>
        ${unit ? `<span>· ${esc(expected)} ${unit}</span>` : ""}</div>`;
    }
    const change = learnChange(steps[frame.index - 1], step);
    const title = String(pick(step.title) || "").replace(/^(?:L|Line |Dòng )\d+\s*[·:–-]?\s*/i, "");
    let explanation = title || pick(step.note);
    const view = step.catalogLessonView;
    if (position === 1) explanation = guide.idea;
    else if (view || title === guide.source[step.codeLines?.[0] - 1]?.trim()) {
      if (typeof view?.branch === "boolean") {
        explanation = view.branch ? tr("Điều kiện đúng", "Condition met") : tr("Điều kiện sai", "Condition not met");
      } else if (change) {
        explanation = tr("Giá trị vừa thay đổi", "What changed");
      } else {
        const names = view?.changed?.filter(name => name !== "self").slice(0, 3).join(", ");
        explanation = names ? tr(`Cập nhật ${names}`, `Update ${names}`)
          : tr("Quan sát các ô được đánh dấu.", "Look at the highlighted values.");
      }
    }
    const delta = !change ? "" : `<span class="lm-change" data-study-state="${/^best/i.test(change.key) ? "best" : "visited"}"><b>${esc(change.key)}</b>
      ${esc(JSON.stringify(change.a))} → <strong>${esc(JSON.stringify(change.b))}</strong></span>`;
    return `<div class="lm-summary" aria-live="polite"><span>${esc(explanation || "")}</span>${delta}</div>`;
  }

  function snippet(step, source, language) {
    const lines = new Set(step.codeLines || []);
    return `<pre class="ts-python"><code>${source.map((line, i) =>
      `<span${window.snippetGroupStart?.(source,i) ? " data-group-start" : ""} class="${lines.has(i + 1) ? "active" : ""}"><small>${i + 1}</small>${window.renderCodeLineHtml?.(line,language) ?? highlightPython(line)}</span>`).join("")}</code></pre>`;
  }

  function lesson() {
    const frame = run.frames[position];
    const last = position === run.frames.length - 1;
    const walk = !run.custom && position > 0;
    panel.toggleAttribute("data-walk", walk);
    stepIndex = frame.index;
    const step = steps[stepIndex];
    const selected = Number(run.params.approach) || step.codeBlock || 1;
    const guide = problemGuide(problemData, selected, lang);
    // Some options (e.g. #1472) switch the picture but share one implementation.
    if (!guide.source.length || (step.codeBlock && step.codeBlock !== selected)) {
      guide.source = problemGuide(problemData, step.codeBlock || 1, lang).source;
      if (!guide.source.length) guide.source = problemData.code;
    }
    const language = problemData.sourceLanguage || "python";
    // Catalog statements often contain only the title and input limits.
    const statement = problemData.premium ? "" : String(pick(problemData.statement) || "")
      .split(/(?<=\.)\s+(?:Nhập |Enter )|Nhập các tham số theo thứ tự|Enter arguments in order|JavaScript thực thi thật|Executes a SQLite adaptation/)[0].trim();
    const repeatsTitle = statement.replace(/\.$/, "") === pick(problemData.title);
    const goal = run.twoSum
      ? tr(`Tìm vị trí của hai số có tổng bằng <b>${frame.view.target}</b>.`, `Find two different indices whose values add up to <b>${frame.view.target}</b>.`)
      : run.islands ? run.islands.goal(tr) : run.picture?.goal ? run.picture.goal(tr) : esc(!statement || repeatsTitle ? guide.idea : statement);
    const edit = `<button data-action="edit" aria-label="${tr("Sửa đầu vào", "Edit input")}">${icon("edit")}</button>`;
    const next = position === 0 ? tr("Xem cách làm", "Show me how") : tr("Tiếp theo", "Next");
    const phase = last ? tr("Kết quả", "Result") : position === 0 ? tr("Dự đoán", "Predict")
      : position === 1 ? tr("Ý tưởng", "Idea") : tr("Minh họa", "Walkthrough");
    const codeButton = guide.source.length ? `<button data-action="code" aria-expanded="${showCode}">${icon("code")}
      ${showCode ? tr("Ẩn", "Hide") : tr("Xem", "Show")} ${language === "sql" ? "SQL" : language === "javascript" ? "JavaScript" : "Python"}</button>` : "";
    header.innerHTML = toolbar() + `<div class="ts-main">
      ${walk ? "" : `<div class="ts-goal">${goal} ${edit}</div>`}
      <div class="ts-progress" aria-hidden="true">${run.frames.map((_, i) => `<i class="${i <= position ? "filled" : ""}"></i>`).join("")}</div>
      <div class="ts-meta"><strong>${tr("Bước", "Step")} ${position + 1} / ${run.frames.length}${run.custom ? "" : " · " + phase}</strong>
        ${codeButton}</div>
      ${content(frame, step, guide)}
      ${showCode ? snippet(step, guide.source, language) : ""}
    </div>`;
    footer.innerHTML = `<div class="ts-actions">
      <button data-action="prev" ${position === 0 ? "disabled" : ""}>${icon("prev")} ${tr("Quay lại", "Back")}</button>
      ${last ? `<button data-action="reset">${icon("reset")} ${tr("Học lại", "Restart")}</button>` : ""}
      <button class="primary" data-action="${last ? "debug-start" : "next"}">${last ? tr("Debug từ đầu", "Start Debug") : next} ${icon("next")}</button>
    </div>`;
    run.picture?.center?.(header);
    const row = header.querySelector(".ts-python .active");
    if (row) row.closest("pre").scrollTop = Math.max(0, row.offsetTop - 85);
  }

  // Custom visualization controls and Debug can land between lesson milestones.
  function followTrace() {
    if (run.frames[position].index === stepIndex) return;
    position = run.frames.findIndex(frame => frame.index >= stepIndex);
    if (position < 0) position = run.frames.length - 1;
    if (!run.twoSum && !run.picture?.snapToMilestones && run.frames[position].index !== stepIndex) {
      run.frames.splice(position, 0, { kind: "walk", index: stepIndex });
    }
  }

  function render() {
    if (run?.trace !== steps || !steps.length) {
      header.hidden = footer.hidden = true;
      delete panel.dataset.studyMode;
      panel.removeAttribute("data-walk");
      return false;
    }
    const learning = mode === "learn";
    panel.dataset.studyMode = mode;
    header.hidden = false;
    footer.hidden = !learning;
    if (learning) {
      followTrace();
      lesson();
      window.roadmap?.record(run, mode, position, stepIndex);
    } else {
      window.roadmap?.record(run, mode, position, stepIndex);
      panel.removeAttribute("data-walk");
      header.innerHTML = toolbar();
      if (mode === "practice") {
        run.practice ??= createPracticeSession(problemData, run, answerValue);
        run.practice.mount(header, tr);
        return true;
      }
    }
    return learning;
  }

  function navigate(action, value, tile) {
    if (run?.trace !== steps) return;
    if (mode === "practice" && !["theme","learn","debug","catalog"].includes(action)) return;
    stopPlay();
    if (mode === "practice" && action !== "theme") run.practice.stop();
    switch (action) {
      case "practice":
        mode = "practice";
        break;
      case "learn":
        if (mode === "learn") return;
        mode = "learn";
        break;
      case "debug-start":
      case "debug":
        stepIndex = 0;
        position = 0;
        mode = "debug";
        setCodeSnippetBlurred(false);
        break;
      case "prev":
      case "next": {
        const next = position + (action === "next" ? 1 : -1);
        if (!run.frames[next]) return;
        position = next;
        stepIndex = run.frames[position].index;
        break;
      }
      case "island":
        run.islands.select(Number(value));
        break;
      case "guess":
        run.islands?.select(null);
        guess = run.custom ? Number(value) : question().options[Number(value)];
        break;
      case "code": showCode = !showCode; break;
      case "reset":
        guess = undefined;
        run.islands?.select(null);
        run.picture?.reset?.();
        if (!run.twoSum) run.frames = (run.islands || run.picture)?.frames.slice() ?? learnFrames(steps);
        position = 0;
        stepIndex = run.frames[0].index;
        break;
      case "catalog":
        if (!window.roadmap?.backToPath()) $("backToTopBtn").click();
        return;
      case "theme": $("themeToggle").click(); return;
      case "edit":
        $("arrInput").focus({ preventScroll: true });
        $("arrInput").scrollIntoView({ block: "center" });
        return;
      default: return;
    }
    renderStep();
    if (action === "debug" || action === "debug-start") {
      const code = $("codePanel");
      code.scrollTop = code.scrollLeft = 0;
    }
    const focus = action === "island" ? `[data-tile="${tile}"]`
      : action === "guess" ? `[data-action="guess"][data-value="${value}"]`
        : `[data-action="${action}"]:not(:disabled)`;
    (header.querySelector(focus) || footer.querySelector(focus) || footer.querySelector(".primary"))?.focus({ preventScroll: true });
    if (!["guess", "island", "code"].includes(action)) panel.scrollIntoView({ block: "start" });
    if (action === "code" && showCode) header.querySelector(".ts-python")?.scrollIntoView({ block: "nearest" });
  }

  for (const element of [header, footer]) {
    element.addEventListener("click", event => {
      const tile = event.target.closest("button");
      const move = tile?.dataset.pictureMove ?? tile?.dataset.xorMove;
      if (move !== undefined && run?.picture?.move) {
        run.picture.move(move);
        renderStep();
        return;
      }
      if (tile?.dataset.range !== undefined) return tryLearnRange(tile, run.model, tr);
      if (tile?.dataset.land !== undefined) return tryLearnIsland(tile, tr);
      if (tile?.dataset.coin !== undefined) return tryLearnCoin(tile, run.model, tr);
      if (tile?.dataset.queen !== undefined) return tryLearnQueen(tile, tr);
      const button = event.target.closest("button[data-action]");
      if (button) navigate(button.dataset.action, button.dataset.value, button.dataset.tile);
    });
  }
  function handleKey(event) {
    if (mode !== "learn") return;
    if (!["ArrowLeft", "ArrowRight", "F10"].includes(event.key)) return;
    event.preventDefault();
    navigate(event.key === "ArrowLeft" ? "prev" : "next");
  }
  function close() {
    run?.practice?.stop();
    run = null;
    mode = "learn";
    header.hidden = footer.hidden = true;
    delete panel.dataset.studyMode;
  }
  return { start, render, handleKey, close };
})();
