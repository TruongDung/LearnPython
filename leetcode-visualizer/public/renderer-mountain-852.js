// Keep the full mountain fixed while the search window contracts.
function mountain852Board(view, language, quiz) {
  const t = (vi,en) => language === "vi" ? vi : en;
  const { line, locals, branch, final, oldValues } = view;
  const { arr, left, right, mid } = locals;
  const n = arr.length;
  const low = Math.min(...arr);
  const high = Math.max(...arr);
  const probe = line === 6 || line === 8;
  const narrowed = line === 9 || line === 11;
  const focus = probe ? mid + .5 : quiz ? quiz.guess ?? 0 : (left + right) / 2;
  const x = i => (i + .5) * 100 / n;
  const y = value => 83 - 60 * (value - low) / (high - low);
  const tone = state => state ? ` data-study-state="${state}"` : "";
  const chip = (text, state) => `<b class="mt852-chip"${tone(state)}>${text}</b>`;
  const xy = arr.map((value,i) => `${x(i)},${y(value)}`);
  const mountain = arr.map((value,i) => `${x(i)}% ${y(value)}%`).join(",");
  const columns = arr.map((value,i) => {
    const outside = i < left || i > right;
    const picked = quiz && quiz.guess === i;
    const current = probe && (i === mid || i === mid+1);
    const moved = (line === 9 && i === left) || (line === 11 && i === right);
    const state = picked ? (i === quiz.answer ? "correct" : "invalid")
      : final && i === left ? "best" : current ? "current"
      : moved || left === right && i === left ? "correct"
      : outside ? "" : "visited";
    const index = quiz
      ? `<button class="mt852-index" type="button" data-action="guess" data-value="${i}" aria-pressed="${!!picked}"
          aria-label="${t("Chỉ số","Index")} ${i} · arr[${i}] = ${value}"${tone(state)}>${i}</button>`
      : `<b class="mt852-index"${tone(state)}>${i}</b>`;
    const label = quiz ? "" : left === right && i === left ? "L=R" : i === left ? "L" : i === right ? "R" : "";
    return `<div class="mt852-col" data-index="${i}"${outside ? " data-outside" : ""}${current ? " data-probe" : ""}>
      <div class="mt852-guide" style="top:${y(value)}%"${tone(state)}>
        <span class="mt852-value">${value}</span><i></i>
      </div>
      ${index}<small>${label}</small>
    </div>`;
  }).join("");

  function title() {
    if (quiz) return t("Chọn chỉ số đỉnh núi", "Select the peak index");
    if (final) return t("Chỉ số đỉnh", "Peak index") + " " + chip(left,"best");
    if (line === 3) return t("Xét toàn bộ dãy", "Start with the full array");
    if (line === 5) return left === right ? "left = right" : `left < right · ${left} < ${right}`;
    if (line === 6) return `mid = ⌊(${left} + ${right}) / 2⌋ = ${chip(mid,"current")}`;
    if (line === 8) return branch ? t("↗ Dốc lên · đỉnh ở bên phải mid", "↗ Uphill · peak to the right of mid")
      : t("↘ Dốc xuống · mid vẫn có thể là đỉnh", "↘ Downhill · mid could be the peak");
    return line === 9 ? `left = mid + 1 = ${chip(left,"correct")}` : `right = mid = ${chip(right,"correct")}`;
  }
  function detail() {
    if (quiz) {
      const feedback = quiz.guess === undefined ? t("Chọn một ô bên dưới đồ thị.", "Pick an index below the graph.")
        : quiz.guess === quiz.answer ? t("Đúng rồi!", "Correct!") + ` · arr[${quiz.guess}] = ${high}`
        : t("Hãy tìm điểm cao nhất.", "Look for the highest point.");
      return `<span role="status">${feedback}</span>`;
    }
    if (final) return `arr[${left}] = ${arr[left]}`;
    if (probe) {
      const compare = line === 6 ? "?" : branch ? "&lt;" : "&gt;";
      return `<span>arr[${mid}]</span> ${chip(arr[mid],"current")} <strong>${compare}</strong>
        ${chip(arr[mid+1],"current")} <span>arr[${mid+1}]</span>`;
    }
    if (narrowed) {
      const prevL = oldValues.left ?? left, prevR = oldValues.right ?? right;
      return `[${prevL}, ${prevR}] → ${chip(`[${left}, ${right}]`,"correct")}`;
    }
    return `L = ${left} · R = ${right}`;
  }

  const width = Math.max(32, String(high).length * 9 + 12) * n;
  return `<section class="mt852">
    <div class="mt852-title">${title()}</div>
    <div class="mt852-scroll" data-center="${x(focus)}">
      <div class="mt852-plot" style="min-width:${width}px">
        <div class="mt852-fill" style="clip-path:polygon(${x(0)}% 100%,${mountain},${x(n-1)}% 100%)"></div>
        <div class="mt852-window" style="left:${100*left/n}%;width:${100*(right-left+1)/n}%"></div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline class="mt852-outline" points="${xy.join(" ")}"/>
          <polyline class="mt852-kept" points="${xy.slice(left,right+1).join(" ")}"/>
          ${probe ? `<polyline class="mt852-slope" points="${xy[mid]} ${xy[mid+1]}"/>` : ""}
        </svg>
        ${columns}
      </div>
    </div>
    <div class="mt852-detail">${detail()}</div>
  </section>`;
}

function center852(host) {
  const pane = host.querySelector?.(".mt852-scroll");
  if (pane) pane.scrollLeft = pane.scrollWidth * Number(pane.dataset.center) / 100 - pane.clientWidth / 2;
}

function mountain852Lesson(trace) {
  const answer = trace.at(-1).catalogLessonView.result;
  const frames = [{index:0,kind:"predict"}];
  trace.forEach(({catalogLessonView:v},index) => {
    if (v.final || [6,8,9,11].includes(v.line)) frames.push({index,kind:v.final ? "result" : "walk"});
  });
  return {
    frames, center:center852,
    goal: tr => tr("Tìm chỉ số của số lớn nhất. Chỉ số bắt đầu từ 0.",
      "Find the index of the largest value. Indices start at 0."),
    board: (frame,guess,language) => mountain852Board(trace[frame.index].catalogLessonView,language,
      frame.kind === "predict" ? {guess,answer} : null),
  };
}

function renderMountain852View(step) {
  const host = $("treeView");
  host.innerHTML = mountain852Board(step.catalogLessonView,lang);
  center852(host);
  if (typeof pictureReplayButton !== "function") return;
  const next = (...lines) => steps.findIndex((s,i) => i > stepIndex && lines.includes(s.catalogLessonView.line));
  host.insertAdjacentHTML("beforeend",`<nav class="mt852-jumps">
    ${pictureReplayButton(lang === "vi" ? "So sánh" : "Compare",next(8))}
    ${pictureReplayButton(lang === "vi" ? "Thu hẹp" : "Narrow",next(9,11))}
  </nav>`);
  pictureReplayBind(host,[]);
}
