"use strict";

function renderHIndex275(step) {
  const { lo, hi, mid, papers, passes, event } = step.hIndex275View;
  const [citations] = step.catalogLessonView.args;
  const n = citations.length;
  const h = step.catalogLessonView.result;
  const t = (vi, en) => lang === "vi" ? vi : en;
  const threshold = step.final ? h : papers;
  const suffix = step.final ? lo : papers == null ? null : mid;
  const thresholdHeight = 100 * (threshold ?? 0) / Math.max(1, n);
  const limited = citations.some(value => value > n);
  const columns = [...citations, null].map((count, i) => {
    const sentinel = i === n;
    const focus = step.final ? i === lo : i === (mid ?? lo);
    const suffixCell = !sentinel && suffix !== null && i >= suffix;
    const classes = [
      "hi275-column", sentinel && "sentinel", focus && "focus", i === mid && "probe",
      lo !== null && i < lo && "below", hi !== null && !sentinel && i >= hi && "sufficient",
      suffixCell && "suffix", step.final && suffixCell && "selected",
    ].filter(Boolean).join(" ");
    const pointers = lo !== null && i === lo && i === hi ? ["lo=hi"] :
      [i === lo ? "lo" : "", i === mid ? "mid" : "", i === hi ? "hi" : ""].filter(Boolean);

    return `<div class="${classes}" data-paper="${i}" role="img" aria-label="${sentinel ? "n = " + n : "citations[" + i + "] = " + count}">
      <span class="hi275-pointer">${pointers.join(" · ") || "&nbsp;"}</span>
      <strong class="hi275-value">${sentinel ? "—" : count}${!sentinel && count > n ? "<sup>↑</sup>" : ""}</strong>
      <div class="hi275-track">
        ${sentinel ? '<span class="hi275-boundary"></span>' :
          `<span class="hi275-bar" style="--hi275-bar:${100 * Math.min(count, n) / Math.max(1, n)}%"></span>`}
        ${suffixCell && threshold > 0 ? '<span class="hi275-threshold"></span>' : ""}
      </div>
      <small>${sentinel ? "n = " + n : i}</small>
    </div>`;
  }).join("");

  let comparison = "";
  if (papers !== null) {
    const cite = citations[mid];
    const operator = passes === null ? "?" : passes ? "≥" : "<";
    const status = passes === null ? "" : passes ? " ✓" : " ×";
    const compareClass = passes === true ? "passed" : passes === false ? "failed" : "";
    let movement = "";
    if (event === "left") movement = "← hi = " + mid;
    if (event === "right") movement = "lo = " + (mid + 1) + " →";
    comparison = `<div class="hi275-comparison ${compareClass}">
      <span><small>citations[mid]</small><b>${cite}</b></span><strong>${operator}</strong>
      <span><small>n − mid</small><b>${papers}${status}</b></span>
      ${movement ? `<code>${movement}</code>` : ""}
    </div>`;
  }

  const nextCheck = steps.findIndex((frame, i) => i > stepIndex && frame.hIndex275View?.event === "compare");
  const examples = [
    [t("Mẫu", "Sample"), [0, 1, 3, 5, 6]],
    [t("Toàn 0", "All zeros"), [0, 0, 0, 0]],
    [t("Mọi bài đều đạt", "All papers qualify"), [4, 5, 5, 6]],
    [t("Trích dẫn trùng", "Tied citations"), [1, 2, 2, 2, 5, 5]],
  ];
  const range = lo == null ? "" : `<span>[${lo}, ${hi})</span>`;
  const legend = [
    threshold > 0 ? `<span>┄ ${t("Ngưỡng", "Threshold")} ${threshold}</span>` : "",
    limited ? `<span>↑ ${t("Trích dẫn vượt n", "Citations above n")}</span>` : "",
  ].filter(Boolean).join("");
  const host = $("treeView");
  host.innerHTML = `<section class="lookup-replay hi275-viz" data-event="${event}">
    <nav class="replay-controls" aria-label="${t("Điều khiển minh họa", "Replay controls")}">
      ${pictureReplayButton(t("So sánh tiếp →", "Next comparison →"), nextCheck)}
      ${pictureReplayButton(t("Kết quả →", "Result →"), steps.length - 1, step.final)}
    </nav>
    <section class="replay-card hi275-board">
      <header><b>citations</b>${range}</header>
      <div class="replay-scroll hi275-scroll"><div class="hi275-chart" style="--hi275-threshold:${thresholdHeight}%">${columns}</div></div>
      ${legend ? `<div class="hi275-legend">${legend}</div>` : ""}
    </section>
    ${comparison}
    ${step.final ? `<div class="replay-result">h = ${n} − ${lo} = ${h}</div>` : ""}
    ${pictureReplayExamples(examples.map(([label]) => label))}
  </section>`;

  const board = host.querySelector(".hi275-scroll");
  const focus = board?.querySelector(".focus");
  if (focus) board.scrollLeft = focus.offsetLeft + (focus.offsetWidth - board.clientWidth) / 2;
  pictureReplayBind(host, examples.map(([, values]) => () => { $("arrInput").value = JSON.stringify([values]); }));
}
