function renderMatchReplacement2301View(step) {
  const view = step.matchReplacement2301View;
  const text = (vi, en) => lang === "vi" ? vi : en;
  const bool = value => value === null || value === undefined ? "—" : value ? "True" : "False";
  const before = Object.fromEntries(view.beforeVars.map(entry => [entry.name, entry.value]));
  const after = Object.fromEntries(step.vars.map(entry => [entry.name, entry.value]));
  const format = value => value === undefined ? "—" : typeof value === "boolean" ? bool(value) : JSON.stringify(value);
  const variables = ["start", "j", "old", "new", "matched"].map(name => `<article class="${JSON.stringify(before[name]) !== JSON.stringify(after[name]) ? "changed" : ""}"><small>${name}</small><span>${escapeHtml(format(before[name]))} → <b>${escapeHtml(format(after[name]))}</b></span></article>`).join("");
  const debug = `<section class="mr2301-debug" data-line="${view.line}"><header><strong>${text("DEBUG TỪNG DÒNG", "LINE-BY-LINE DEBUG")}</strong><span>L${view.line}</span></header><pre><code>${escapeHtml(view.source.trim())}</code></pre><div class="mr2301-vars">${variables}</div><small>${text("TRƯỚC → SAU · — chưa gán", "BEFORE → AFTER · — not set")}</small><div class="mr2301-next">${view.nextLine === null ? `${text("TRẢ VỀ", "RETURN")} ${bool(view.answer)}` : `L${view.nextLine}<code>${escapeHtml(view.nextSource.trim())}</code>`}</div></section>`;
  function row(isSub) {
    const cells = [...view.s].map((char, index) => {
      const offset = view.start === null ? -1 : index - view.start;
      const inWindow = view.start !== null && offset >= 0 && offset < view.sub.length;
      const status = inWindow ? view.statuses[offset] : "";
      const active = inWindow && offset === view.j;
      return `<span class="mr2301-cell${inWindow ? ` window ${status}` : ""}${active ? " active" : ""}${isSub && !inWindow ? " blank" : ""}" data-index="${index}"><small>${active ? `j=${view.j} ↓` : inWindow && offset === 0 ? "start ↓" : "&nbsp;"}</small><b>${isSub ? inWindow ? escapeHtml(view.sub[offset]) : "&nbsp;" : escapeHtml(char)}</b><small>${isSub ? inWindow ? `[${offset}]` : "&nbsp;" : `[${index}]`}</small></span>`;
    }).join("");
    return `<div class="mr2301-row"><strong>${isSub ? "sub" : "s"}</strong><div class="mr2301-cells">${cells}</div></div>`;
  }
  const mappings = view.allowed.map(([old, next]) => `<span class="mr2301-edge${view.pair?.old === old && view.pair?.new === next && view.pair.permitted !== null || view.buildingPair?.[0] === old && view.buildingPair?.[1] === next ? " used" : ""}"><b>${escapeHtml(old)}</b> → <b>${escapeHtml(next)}</b></span>`).join("");
  const pair = view.pair;
  const relation = !pair || pair.exact === null ? "?" : pair.exact ? "=" : pair.permitted ? "→" : "↛";
  const decision = !pair || pair.rejected === null ? text("SO SÁNH", "COMPARE")
    : pair.exact ? text("GIỮ", "KEEP") : pair.permitted ? text("THAY", "REPLACE") : text("CHẶN", "BLOCK");
  const actionMark = view.event === "check" ? pair.rejected ? "✕" : pair.exact ? "=" : "→"
    : view.event === "window" ? "▱" : view.event === "return" ? view.answer ? "✓" : "✕" : "·";
  const check = pair ? `<div class="mr2301-comparison ${pair.rejected === true ? "failed" : pair.rejected === false ? "passed" : ""}"><div class="mr2301-pair-diagram"><span><small>sub[${view.j}]</small><b>${escapeHtml(pair.old)}</b></span><i>${relation}</i><span><small>s[${view.start + view.j}]</small><b>${escapeHtml(pair.new)}</b></span></div><strong class="mr2301-decision">${decision}</strong>${pair.rejected === null ? "" : `<code>old != new and (old, new) not in allowed → ${bool(pair.rejected)}</code>`}</div>` : `<p class="mr2301-wait">${text("Chưa đọc cặp mới.", "No pair yet.")}</p>`;
  const history = view.history.map(entry => `<article class="${entry.matched ? "passed" : "failed"}"><span>start = ${entry.start}</span><code>${escapeHtml(entry.window)}</code><strong>${entry.matched ? "✓" : `✗ j=${entry.failedAt}`}</strong></article>`).join("");
  const witness = view.answer === true ? `<section class="mr2301-result passed"><strong>True · start = ${view.start}</strong><div><code>${escapeHtml(view.sub)}</code> → <code>${escapeHtml(view.s.slice(view.start, view.start + view.sub.length))}</code></div><p>${[...view.sub].map((char, index) => char === view.s[view.start + index] ? `[${index}] ${char} = ${char}` : `[${index}] ${char} → ${view.s[view.start + index]}`).join(" · ")}</p></section>` : view.answer === false ? `<section class="mr2301-result failed"><strong>False</strong><p>${text("Đã thử tất cả cửa sổ. Không có cửa sổ khớp mọi ký tự.", "Every window has been tried. None matches every character.")}</p></section>` : "";
  $("treeView").innerHTML = `<section class="mr2301-viz" aria-label="${text("Mô phỏng thay ký tự 2301", "2301 character replacement simulation")}"><header class="mr2301-heading"><div><small>2301</small><h3>${text("Trượt sub · so ký tự", "Slide sub · compare")}</h3></div><span>${view.answer === null ? `start = ${view.start ?? "—"}` : bool(view.answer)}</span></header><div class="mr2301-action" data-event="${view.event}" aria-label="${escapeHtml(pick(step.title))}"><strong aria-hidden="true">${actionMark}</strong><p>${escapeHtml(pick(step.note))}</p></div>${debug}<section class="mr2301-alignment"><header><strong>S / SUB</strong><span>${view.start === null ? "—" : `s[${view.start}:${view.start + view.sub.length}]`} · m=${view.sub.length}</span></header><div class="mr2301-strips">${row(false)}${row(true)}</div><div class="mr2301-legend"><span class="exact">= ${text("GIỮ", "KEEP")}</span><span class="mapped">→ ${text("THAY", "MAP")}</span><span class="failed">✕ ${text("SAI", "FAIL")}</span><span class="current">${text("j hiện tại", "current j")}</span></div></section>${check}<section class="mr2301-mappings"><header><strong>${text("CÁC CẶP ĐƯỢC PHÉP", "ALLOWED PAIRS")}</strong><span>· ${view.allowed.length}</span></header><div>${view.buildingPair ? `<span class="mr2301-edge used">${text("ĐANG XÉT", "NOW")}: ${escapeHtml(view.buildingPair[0])} → ${escapeHtml(view.buildingPair[1])}</span>` : ""}${mappings || `<span class="mr2301-empty">∅</span>`}</div><footer><span>old → new</span><span>${text("một chiều", "one-way")}</span><span>${text("không nối tiếp", "no chaining")}</span></footer></section><section class="mr2301-history"><header><strong>${text("CỬA SỔ ĐÃ XÉT", "WINDOWS")}</strong><span>${text("6 gần nhất", "last 6")}</span></header><div>${history || `<p>${text("—", "—")}</p>`}</div></section>${witness}</section>`;
  const strip = $("treeView").querySelector(".mr2301-strips");
  const target = strip?.querySelector(".active") || strip?.querySelector(".window");
  if (target) {
    const offset = target.getBoundingClientRect().left - strip.getBoundingClientRect().left + strip.scrollLeft;
    strip.scrollLeft = Math.max(0, offset - strip.clientWidth / 2 + target.offsetWidth / 2);
  }
}
