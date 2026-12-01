"use strict";

function renderLps516(step) {
  const view = step.lps516View;
  const vi = typeof lang !== "undefined" && lang === "vi";
  const t = (vietnamese, english) => vi ? vietnamese : english;
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
  const chars = view.s.split("");
  const active = Number.isInteger(view.i) && Number.isInteger(view.j);
  const charLabel = (char) => char === " " ? "␣" : char === "\n" ? "↵" : char;
  const cells = chars.map((char, index) => {
    const inRange = active && index >= view.i && index <= view.j;
    const endpoint = inRange && (index === view.i || index === view.j);
    const matched = endpoint && view.same === true && view.phase !== "mismatch";
    const selected = view.phase === "result" && Array.isArray(view.positions) && view.positions.includes(index);
    return `<div class="l516-letter ${inRange ? "in-range" : active ? "outside" : ""} ${endpoint ? "endpoint" : ""} ${matched ? "matched" : ""} ${selected ? "selected" : ""}">
      <small>${index}</small><b>${esc(charLabel(char))}</b>
    </div>`;
  }).join("");
  const interval = active
    ? `<div class="l516-bracket" style="grid-column:${view.i + 1} / ${view.j + 2}"><span>i=${view.i}</span><i></i><span>j=${view.j}</span></div>`
    : "";
  const status = view.phase === "result"
    ? t("Xong", "Done")
    : view.phase === "wrap"
      ? t("Ghép hai đầu", "Join the ends")
      : view.phase === "chosen"
        ? t("Giữ nhánh tốt hơn", "Keep the better branch")
        : view.phase === "base"
          ? t("Ô gốc", "Base case")
          : view.phase === "mismatch"
            ? t("Hai đầu khác", "Ends differ")
            : view.phase === "match"
              ? t("Hai đầu khớp", "Ends match")
              : t("Đang xét đoạn", "Inspecting range");

  let scene = `<div class="l516-hint">${t("Chọn hai đầu của đoạn", "Pick the two ends of the range")}</div>`;
  if (view.phase === "base") {
    scene = `<div class="l516-base"><span>${t("một ký tự", "one letter")}</span><b>→</b><strong>1</strong></div>`;
  } else if (view.phase === "match" || view.phase === "wrap") {
    const leftChar = Number.isInteger(view.i) ? charLabel(chars[view.i]) : "";
    const rightChar = Number.isInteger(view.j) ? charLabel(chars[view.j]) : "";
    const inner = view.inner ?? 0;
    const value = Number.isInteger(view.value) ? view.value : "?";
    scene = `<div class="l516-wrap">
      <div class="l516-pair">
        <b class="l516-pair-letter">${esc(leftChar)}</b><span class="l516-arc">↘</span>
        <span class="l516-middle">${t("đoạn giữa", "inside")}<b>${inner}</b></span>
        <span class="l516-arc">↙</span><b class="l516-pair-letter">${esc(rightChar)}</b>
      </div>
      <div class="l516-equation"><span>${inner}</span><b>+ 2</b><span>→</span><strong>${value}</strong></div>
    </div>`;
  } else if (view.phase === "mismatch" || view.phase === "chosen") {
    const selected = (choice) => view.choice === choice ? " selected" : "";
    scene = `<div class="l516-choices">
      <div class="l516-choice${selected("drop-left")}">
        <small>↘ ${t("bỏ trái", "drop left")} · ${esc(charLabel(chars[view.i] ?? ""))}</small>
        <b>${view.left ?? "·"}</b>
      </div>
      <span class="l516-or">∨</span>
      <div class="l516-choice${selected("drop-right")}">
        <small>↙ ${t("bỏ phải", "drop right")} · ${esc(charLabel(chars[view.j] ?? ""))}</small>
        <b>${view.right ?? "·"}</b>
      </div>
      ${Number.isInteger(view.value) ? `<strong class="l516-picked">→ ${view.value}</strong>` : ""}
    </div>`;
  } else if (view.phase === "setup") {
    scene = `<div class="l516-hint">${t("Đoạn ngắn → đoạn dài", "Short ranges → longer ranges")}</div>`;
  }

  let table = "";
  if (chars.length > 0 && chars.length <= 10 && step.grid?.dp) {
    const childCells = new Set(view.same === true
      ? [`${view.i + 1},${view.j - 1}`]
      : [`${view.i + 1},${view.j}`, `${view.i},${view.j - 1}`]);
    table = `<details class="l516-table">
      <summary>${t("Mở bảng tam giác", "Show the triangle table")}</summary>
      <div class="l516-table-scroll"><table><thead><tr><th>i＼j</th>${chars.map((char, index) => `<th>${index}<small>${esc(charLabel(char))}</small></th>`).join("")}</tr></thead>
      <tbody>${chars.map((char, i) => `<tr><th>${i}<small>${esc(charLabel(char))}</small></th>${chars.map((_, j) => {
        if (j < i) return `<td class="unused"></td>`;
        const value = step.grid.dp[i + 1]?.[j + 1] || 0;
        const classes = [
          active && i === view.i && j === view.j ? "current" : "",
          childCells.has(`${i},${j}`) && active ? "child" : "",
          value > 0 ? "filled" : "",
        ].filter(Boolean).join(" ");
        return `<td class="${classes}">${value > 0 ? value : "·"}</td>`;
      }).join("")}</tr>`).join("")}</tbody></table></div>
    </details>`;
  }

  const result = view.phase === "result"
    ? `<div class="l516-answer"><span>✨</span><b>${esc(view.sequence || "")}</b><strong>${view.value ?? 0}</strong></div>`
    : "";
  if (view.phase === "result") {
    scene = `<div class="l516-hint">${t("Ô xanh = dãy con được chọn", "Green tiles = chosen subsequence")}</div>`;
  }
  const host = typeof $ === "function" ? $("treeView") : document.getElementById("treeView");
  host.innerHTML = `<section class="l516-viz">
    <header class="l516-header"><span>#516 · ${t("Dãy con đối xứng", "Palindromic subsequence")}</span><strong>${status}</strong></header>
    <div class="l516-strip-scroll"><div class="l516-track" style="--l516-n:${Math.max(chars.length, 1)}">${cells}${interval}</div></div>
    <div class="l516-scene">${scene}</div>
    ${result}
    <div class="l516-legend"><span><i class="pair"></i>${t("cặp hai đầu", "matching ends")}</span><span><i class="range"></i>${t("đoạn đang xét", "current range")}</span></div>
    ${table}
  </section>`;
}
