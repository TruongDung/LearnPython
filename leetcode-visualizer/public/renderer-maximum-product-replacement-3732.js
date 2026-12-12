"use strict";

function renderMaximumProduct3732(step) {
  const v = step.product3732View;
  const [nums] = step.catalogLessonView.args;
  const t = (vi, en) => lang === "vi" ? vi : en;
  const tail = nums.length - 1;
  const pairs = [[0, 1], [tail - 1, tail], [0, tail]];
  const focused = { "left-pair": 0, "right-pair": 1, left: 0, right: 1, across: 2 }[v.event];
  const pair = pairs[v.winner ?? focused] ?? [];
  const third = step.final ? v.sorted.findIndex((_, i) => !pair.includes(i)) : -1;
  const format = number => number < 0 ? "−" + Math.abs(number) : String(number);

  function row(values, highlight) {
    const shown = values.length <= 10 ? values.map((_, i) => i) : [0, 1, 2, 3, tail - 2, tail - 1, tail];
    return shown.map((i, pos) =>
      (pos && i > shown[pos - 1] + 1 ? "<i>…</i>" : "") +
      `<span class="mp3732-tile ${highlight && pair.includes(i) ? "kept" : ""}${highlight && i === third ? " replaced" : ""}">
        <b>${format(values[i])}</b><small>${i}</small></span>`).join("");
  }

  const cards = [
    [t("Hai số đầu", "First two"), "+", v.candidates[0]],
    [t("Hai số cuối", "Last two"), "+", v.candidates[1]],
    [t("Hai đầu", "Opposite ends"), "−", v.candidates[2]],
  ].map(([label, sign, product], index) => {
    const [a, b] = pairs[index];
    const ready = index === 0 ? v.event !== "sort" :
      !["sort", "left-pair"].includes(v.event);
    return `<div class="mp3732-choice ${focused === index ? "active" : ""}${v.winner === index ? " winner" : ""}">
      <header><b>${label}</b></header>
      <div class="mp3732-factors"><b>${ready ? format(v.sorted[a]) : "·"}</b><i>×</i>
        <b>${ready ? format(v.sorted[b]) : "·"}</b><i>×</i><b class="replacement">${v.limit === null ? "·" : sign + v.limit}</b></div>
      <strong>${product === null ? "—" : format(product)}${v.winner === index ? " ✓" : ""}</strong>
    </div>`;
  }).join("");

  const replacement = v.winner === 2 ? -v.limit : v.limit;
  const final = step.final ? `<div class="replay-result mp3732-result"><span>${format(v.sorted[third])} → ${format(replacement)}</span>
    <strong>${format(step.catalogLessonView.result)}</strong></div>` : "";
  const jump = events => steps.findIndex((frame, i) => i > stepIndex && events.includes(frame.product3732View?.event));
  const examples = [
    [t("Trái dấu", "Opposite signs"), [-5, 7, 0]],
    [t("Toàn dương", "All positive"), [3, 8, 2, 7]],
    [t("Toàn âm", "All negative"), [-9, -1, -4, -7]],
    [t("Toàn 0", "All zeros"), [0, 0, 0]],
  ];
  const host = $("treeView");
  host.innerHTML = `<section class="lookup-replay mp3732-viz" data-event="${v.event}">
    <nav class="replay-controls" aria-label="${t("Điều khiển minh họa", "Replay controls")}">
      ${pictureReplayButton(t("Tích tiếp →", "Next product →"), jump(["left", "right", "across"]))}
      ${pictureReplayButton(t("Kết quả →", "Result →"), steps.length - 1, step.final)}
    </nav>
    <section class="replay-card mp3732-array">
      <header><b>${t("Ban đầu", "Original")}</b></header><div class="mp3732-row replay-scroll">${row(nums, false)}</div>
      <header><b>${t("Sau sắp xếp", "Sorted")}</b></header><div class="mp3732-row replay-scroll">${row(v.sorted, true)}</div>
    </section>
    <div class="mp3732-choices">${cards}</div>
    ${final}
    ${pictureReplayExamples(examples.map(([label]) => label))}
  </section>`;
  pictureReplayBind(host, examples.map(([, nums]) => () => { $("arrInput").value = JSON.stringify([nums]); }));
}
