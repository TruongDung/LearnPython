"use strict";

function renderFirstBad278(step) {
  const v = step.firstBad278View;
  const t = (vi, en) => lang === "vi" ? vi : en;
  const host = $("treeView");
  const status = (version) => version <= v.knownGood ? "good" :
    v.knownBad !== null && version >= v.knownBad ? "bad" : "unknown";
  const queried = new Set(v.queries.map(({ version }) => version));
  const anchors = v.n <= 12 ? Array.from({ length: v.n }, (_, i) => i + 1) :
    [...new Set([1, v.lo, v.mid, v.hi, v.knownGood, v.knownBad, v.n])]
      .filter(version => version >= 1).sort((a, b) => a - b);

  function tile(start, end = start) {
    const single = start === end;
    const inRange = start >= v.lo && end <= v.hi;
    const found = step.final && single && start === v.answer;
    const state = status(start) === status(end) ? status(start) : "unknown";
    const boundaries = [
      start === v.lo && "lo",
      start === v.mid && "mid",
      start === v.hi && "hi",
    ].filter(Boolean);
    const pointer = single && boundaries.length ? boundaries.join(" · ") : "&nbsp;";
    const mark = found ? "⚑" : state === "good" ? "✓" : state === "bad" ? "×" : "·";
    const cls = [
      "fb278-tile", state, !single && "gap", inRange && "in-range", found && "found",
      single && start === v.mid && "probe", single && queried.has(start) && "queried",
    ].filter(Boolean).join(" ");
    const value = single ? start : "···";
    const description = single ? start : `${start}–${end}`;
    const label = state === "good" ? t("Tốt", "Good") : state === "bad" ? t("Lỗi", "Bad") : t("Chưa rõ", "Unknown");
    return `<div class="${cls}" ${single ? `data-version="${start}"` : ""} role="img"
      aria-label="${description} · ${label}" title="${description} · ${label}">
      <small>${pointer}</small><b>${value}</b><span>${mark}</span>
    </div>`;
  }

  const versions = anchors.map((version, i) => {
    const previous = anchors[i - 1];
    return (version > previous + 1 ? tile(previous + 1, version - 1) : "") + tile(version);
  }).join("");
  const history = v.queries.slice(-8).map(({ version, bad }) =>
    `<span class="fb278-query ${bad ? "bad" : "good"}">${version} ${bad ? "×" : "✓"}</span>`).join("");
  let feedback = "";
  if (v.mid !== null) {
    const response = v.bad === null ? "?" : v.bad ? "True ×" : "False ✓";
    const outcome = v.bad === null ? "unknown" : v.bad ? "bad" : "good";
    let move = "";
    if (v.event === "left") move = "← hi = " + v.hi;
    if (v.event === "right") move = "lo = " + v.lo + " →";
    feedback = `<div class="fb278-feedback ${outcome}"><code>isBadVersion(${v.mid})</code><b>${response}</b>${move ? `<code>${move}</code>` : ""}</div>`;
  }
  const nextCall = steps.findIndex((frame, i) => i > stepIndex && frame.firstBad278View?.event === "call");
  const examples = [
    [t("Mẫu", "Sample"), 5, ""],
    [t("Lỗi từ đầu", "First is bad"), 8, 1],
    [t("Lỗi ở cuối", "Last is bad"), 8, 8],
    [t("2³¹ − 1 phiên bản", "2³¹ − 1 versions"), 2147483647, 1702766719],
  ];
  host.innerHTML = `<section class="lookup-replay fb278-viz" data-event="${v.event}">
    <nav class="replay-controls" aria-label="${t("Điều khiển minh họa", "Replay controls")}">
      ${pictureReplayButton(t("Gọi API tiếp →", "Next API call →"), nextCall)}
      ${pictureReplayButton(t("Kết quả →", "Result →"), steps.length - 1, step.final)}
    </nav>
    <section class="replay-card fb278-board">
      <header><b>${t("Phiên bản", "Versions")}</b><code>[${v.lo}, ${v.hi}]</code></header>
      <div class="replay-scroll fb278-scroll"><div class="fb278-track">${versions}</div></div>
      <div class="fb278-key"><span class="good">✓ ${t("Tốt", "Good")}</span>
        <span class="bad">× ${t("Lỗi", "Bad")}</span><span>· ${t("Chưa rõ", "Unknown")}</span></div>
    </section>
    ${feedback}
    <div class="fb278-history">
      <b>API · ${v.queries.length}</b>
      ${v.queries.length > 8 ? `<small>+${v.queries.length - 8}</small>` : ""}
      ${history}
    </div>
    ${step.final ? `<div class="replay-result">⚑ ${t("Phiên bản lỗi đầu tiên", "First bad version")} <strong>${v.answer}</strong></div>` : ""}
    ${pictureReplayExamples(examples.map(([label]) => label))}
  </section>`;

  const board = host.querySelector(".fb278-scroll");
  const focus = board?.querySelector(`[data-version="${v.answer ?? v.mid ?? v.lo}"]`);
  if (focus) board.scrollLeft = focus.offsetLeft + (focus.offsetWidth - board.clientWidth) / 2;
  pictureReplayBind(host, examples.map(([, n, bad]) => () => {
    $("arrInput").value = String(n);
    $("param-firstBad").value = String(bad);
  }));
}
