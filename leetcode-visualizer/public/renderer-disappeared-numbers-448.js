function renderDisappearedNumbers448View(step) {
  const view = step.disappearedNumbers448View;
  const host = $("treeView");
  const text = (vi, en) => lang === "vi" ? vi : en;
  const marking = view.phase === "mark";
  const completeMarks = ["collect", "done"].includes(view.phase);
  const n = view.nums.length;
  const statusAt = value => value < 0 ? "seen" : completeMarks ? "missing" : "unmarked";
  const width = Math.max(n * 48, 144);
  const pitch = width / n;
  const center = i => (i + 0.5) * pitch;
  const active = view.target ?? view.current;
  const cells = view.nums.map((value, i) => {
    const classes = ["dn448-cell", statusAt(value)];
    if (i === view.current) classes.push("current");
    if (i === view.target) classes.push("target");
    if (view.event === "mark-negative" && i === view.target) classes.push("changed");
    const pointer = [i === view.current ? "i" : "", i === view.target ? "index" : ""].filter(Boolean).join("/");
    return '<div class="' + classes.join(" ") + '" data-index="' + i + '" data-value="' + value + '">' +
      '<small>' + (pointer || '&nbsp;') + '</small><strong>' + value + '</strong>' +
      '<span>[' + i + ']</span></div>';
  }).join("");
  let arrow = "";
  if (marking && view.target !== null) {
    const from = center(view.current);
    const to = center(view.target);
    const path = from === to ? 'M' + (from - 10) + ',31 Q' + from + ',-15 ' + (to + 10) + ',31' :
      'M' + from + ',31 Q' + ((from + to) / 2) + ',-20 ' + to + ',31';
    arrow = '<svg class="dn448-arrow" viewBox="0 0 ' + width + ' 34" width="' + width +
      '" height="34" aria-hidden="true"><defs><marker id="dn448-arrowhead" markerWidth="7" markerHeight="7" ' +
      'refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6Z"/></marker></defs><path d="' + path +
      '" marker-end="url(#dn448-arrowhead)"/></svg>';
  }
  const domain = view.nums.map((value, i) => {
    const status = statusAt(value);
    const icon = status === "seen" ? "✓" : status === "missing" ? "×" : "·";
    return '<span class="dn448-number ' + status + (i === active ? ' active' : '') +
      '" data-number="' + (i + 1) + '" data-status="' + status + '"><b>' + (i + 1) +
      '</b><small aria-hidden="true">' + icon + '</small></span>';
  }).join("");
  const tile = (label, value, tone = "") => '<div class="dn448-tile ' + tone + '"><small>' +
    label + '</small><b>' + (value ?? "·") + '</b></div>';
  let flow = "";
  if (!completeMarks) {
    const changedSource = view.event === "mark-negative" && view.current === view.target;
    const read = view.current === null ? null : changedSource ? view.targetBefore : view.nums[view.current];
    const after = view.target === null ? null : view.nums[view.target];
    const sign = view.event === "mark-negative" ? view.targetBefore + " → " + after : after;
    flow = [
      tile("nums[i]", read, "read"),
      tile("|nums[i]|", view.value, "read"),
      tile("value − 1", view.target, "target"),
      tile("nums[index]", sign, view.event === "mark-negative" || view.accepted === false ? "seen" : "target"),
    ].join('<span aria-hidden="true">→</span>');
    if (view.accepted === false) {
      flow += '<div class="dn448-duplicate" aria-label="' +
        text("Đã âm → giữ nguyên (số trùng)", "Already negative → keep unchanged (duplicate)") +
        '">↻ ' + text("Trùng · giữ dấu", "Duplicate · keep sign") + '</div>';
    }
  } else if (view.current !== null) {
    const value = view.nums[view.current];
    flow = [tile("nums[i]", value, "read"), tile("> 0 ?", view.accepted === null ? null : view.accepted ? "✓" : "×",
      view.accepted ? "missing" : ""), tile("i + 1", view.accepted ? view.current + 1 : null, "missing")].join(
        '<span aria-hidden="true">→</span>');
  }
  const answer = view.missing === null ? '<code>·</code>' :
    view.missing.map(value => '<b class="dn448-output">' + value + '</b>').join("") ||
    '<code>[]</code>' + (step.final ? '<small>' + text("Không có số bị thiếu", "No missing numbers") + '</small>' : "");
  const frames = typeof steps === "undefined" ? [] : steps;
  const cursor = typeof stepIndex === "undefined" ? -1 : stepIndex;
  const find = (event, after = -1, test = () => true) => frames.findIndex((frame, i) => {
    const v = frame.disappearedNumbers448View;
    return i > after && v?.event === event && test(v);
  });
  const button = (label, index, pressed = false) => '<button type="button" data-dn448-step="' + index +
    '"' + (index < 0 ? ' disabled' : '') + (pressed ? ' aria-current="step"' : '') + '>' + label + '</button>';
  host.innerHTML = '<section class="dn448-viz" aria-label="' + text("Đánh dấu và tìm số thiếu", "Mark and find missing numbers") + '">' +
    '<nav class="dn448-steps">' + button(text("Đánh dấu", "Mark"), find("read"), !completeMarks) +
    button(text("Tìm số thiếu", "Collect"), find("init-missing"), view.phase === "collect") +
    button(text("Kết quả", "Result"), find("return"), step.final) + '</nav>' +
    '<section class="dn448-board"><div class="dn448-scroll"><div class="dn448-track" style="width:' + width +
    'px;--pitch:' + pitch + 'px"><div class="dn448-arrow-space">' + arrow + '</div><div class="dn448-array">' +
    cells + '</div><div class="dn448-domain" aria-label="' + text("Các số từ 1 đến n", "Numbers from 1 to n") + '">' +
    domain + '</div></div></div><div class="dn448-legend"><span class="seen">✓ ' + text("Đã có", "Present") +
    '</span><span class="' + (completeMarks ? 'missing">× ' + text("Bị thiếu", "Missing") :
      'unmarked">· ' + text("Chưa đánh dấu", "Unmarked")) + '</span></div></section>' +
    (flow ? '<div class="dn448-flow">' + flow + '</div>' : '') +
    '<section class="dn448-results"><strong>missing</strong>' + answer + '</section>' +
    '<nav class="dn448-steps">' + button(text("Dòng tiếp →", "Next line →"), cursor >= 0 && cursor + 1 < frames.length ? cursor + 1 : -1) +
    button(text("Đổi dấu →", "Flip sign →"), find("mark-negative", cursor)) +
    button(text("Số trùng →", "Duplicate →"), find("mark-check", cursor, v => v.accepted === false)) +
    button(text("Thêm số →", "Append →"), find("append-missing", cursor)) + '</nav>' +
    '<nav class="dn448-steps dn448-examples">' +
    [text("Mẫu", "Sample"), text("Toàn số trùng", "All duplicates"), text("Đủ số", "Complete"), text("Một ô", "Single cell")]
      .map((label, i) => '<button type="button" data-dn448-example="' + i + '">' + label + '</button>').join("") +
    '</nav></section>';
  host.querySelectorAll?.("[data-dn448-step]").forEach(control => {
    control.onclick = () => {
      stopPlay();
      stepIndex = Number(control.dataset.dn448Step);
      renderStep();
    };
  });
  host.querySelectorAll?.("[data-dn448-example]").forEach(control => {
    control.onclick = () => {
      const examples = [[4,3,2,7,8,2,3,1], [3,3,3], [2,3,1,4], [1]];
      $("arrInput").value = examples[Number(control.dataset.dn448Example)].join(",");
      runViz();
    };
  });
  const scroll = host.querySelector(".dn448-scroll");
  if (scroll && active !== null) {
    const span = Math.abs((view.current ?? active) - active) * pitch;
    const focus = span + 2 * pitch < scroll.clientWidth ? (center(view.current ?? active) + center(active)) / 2 : center(active);
    scroll.scrollLeft = Math.max(0, focus - scroll.clientWidth / 2);
  }
}
